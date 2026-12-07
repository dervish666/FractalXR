#!/usr/bin/env bash
# GROUND's far-field flicker: tools/ground_flicker.gd captures each condition with a sub-pixel
# drift, tools/flicker_metric.py scores what changed besides the drift. Needs numpy and Pillow.
#   tools/ground_flicker.sh [--only=<substring>]
set -uo pipefail
source "$(dirname "$0")/env.sh"
OUT="$PROJ/.spike-out/ground_flicker"
LOG="$OUT/ground_flicker.log"
mkdir -p "$OUT"
# The metric needs numpy and Pillow; PYTHON picks an interpreter that has them.
PY="${PYTHON:-python3}"
case " $* " in *" --cost "*) ;; *)
	"$PY" -c "import numpy, PIL" 2>/dev/null || { echo "GROUNDFLICKER FAIL $PY needs numpy and Pillow"; exit 1; } ;;
esac
"$GODOT" $GODOT_FLAGS --headless --import >/dev/null 2>&1 || true
FIXED="--fixed-fps 72"
case " $* " in *" --cost "*) FIXED="" ;; esac
"$GODOT" $GODOT_FLAGS --rendering-method mobile --resolution 1280x800 --position 0,0 \
	$FIXED --script tools/ground_flicker.gd -- "$@" > "$LOG" 2>&1 &
PID=$!
# Own only this child. pkill -f on the project path would take out any other run in flight.
( sleep 900; kill -9 "$PID" 2>/dev/null ) >/dev/null 2>&1 &
WATCHDOG=$!
trap 'set +e; kill "$WATCHDOG" 2>/dev/null; kill -9 "$PID" 2>/dev/null; true' EXIT
wait "$PID"
RC=$?
kill "$WATCHDOG" 2>/dev/null; wait "$WATCHDOG" 2>/dev/null || true
# Both reaped: their PIDs can be recycled while the metric runs, so the trap must not signal them.
trap - EXIT
grep -a "GROUNDFLICKER\|SCRIPT ERROR\|SHADER ERROR\|Parse Error" "$LOG" || { tail -20 "$LOG"; exit 1; }
grep -aq "SCRIPT ERROR\|SHADER ERROR\|Parse Error" "$LOG" && RC=1
case " $* " in *" --cost "*)
	grep -aq "GROUNDFLICKER cost" "$LOG" || RC=1
	exit $RC ;;
esac
grep -aq "GROUNDFLICKER PASS" "$LOG" || RC=1
"$PY" "$PROJ/tools/flicker_metric.py" "$OUT" | grep -a "FLICKERMETRIC" || RC=1
# The verdict, per scene and look, on the off and on captures:
# - the unfiltered capture must flicker (sigma 0.5) by 1.0 or more, or there was nothing to cut
#   and the pair proves nothing;
# - the filter must cut that flicker to two thirds or less;
# - the mean brightness, over the pixels both captures count as ground, within 6% below to 8%
#   above the unfiltered;
# - the near ground (the frame's bottom 15% above the border, where texels are drawn a pixel
#   or more wide) must keep 0.8 or more of the unfiltered's gradient energy, so a filter that
#   flattens the picture cannot pass on a low flicker score;
# - 0.97 or more of the unfiltered's ground pixels must still count as ground, so a filter that
#   blacks out part of the frame cannot pass on the pixels it left.
"$PY" - "$OUT" <<'PYEOF' || RC=1
import json, os, sys
import numpy as np
root = sys.argv[1]
scores = {r['name']: r for r in json.load(open(os.path.join(root, 'scores.json')))}
BASE, CUT, LUM, KEEP, NEAR, SURV = 1.0, 0.667, (0.94, 1.08), 0.8, 0.85, 0.97


def grad(m):
    g = np.zeros_like(m)
    g[:, 1:] += np.abs(np.diff(m, axis=1))
    g[1:, :] += np.abs(np.diff(m, axis=0))
    return g


bad = 0
pairs = 0
for name in sorted(scores):
    if not name.endswith('_on'):
        continue
    off = name[:-3] + '_off'
    if off not in scores:
        continue
    pairs += 1
    a, b = scores[off], scores[name]
    ma = np.load(os.path.join(root, off, 'mean_s0.npy')).astype(np.float64)
    mb = np.load(os.path.join(root, name, 'mean_s0.npy')).astype(np.float64)
    moff = np.load(os.path.join(root, off, 'mask.npy'))
    shared = moff & np.load(os.path.join(root, name, 'mask.npy'))
    surv = shared.sum() / max(int(moff.sum()), 1)
    near = shared.copy()
    near[:int(NEAR * near.shape[0]), :] = False
    if shared.sum() < 5000 or near.sum() < 5000:
        bad += 1
        print('GROUNDFLICKER %-10s FAIL shared mask %d px, near %d px' % (name[:-3], shared.sum(), near.sum()))
        continue
    cut = b['flicker_s0.5'] / max(a['flicker_s0.5'], 1e-9)
    lum = mb[shared].mean() / max(ma[shared].mean(), 1e-9)
    ga = grad(ma)[near].mean()
    keep = grad(mb)[near].mean() / max(ga, 1e-9)
    why = []
    if a['flicker_s0.5'] < BASE:
        why.append('no baseline')
    if cut > CUT:
        why.append('cut')
    if not LUM[0] <= lum <= LUM[1]:
        why.append('mean')
    if keep < KEEP:
        why.append('detail')
    if surv < SURV:
        why.append('coverage')
    bad += bool(why)
    print('GROUNDFLICKER %-10s %s flicker %.2f -> %.2f (x%.2f), mean x%.3f, near detail x%.3f, ground kept x%.3f' % (
        name[:-3], 'FAIL ' + ','.join(why) if why else 'ok', a['flicker_s0.5'], b['flicker_s0.5'],
        cut, lum, keep, surv))
print('GROUNDFLICKER %s pairs=%d' % ('VERDICT PASS' if bad == 0 and pairs > 0 else 'VERDICT FAIL', pairs))
sys.exit(1 if bad or not pairs else 0)
PYEOF
exit $RC
