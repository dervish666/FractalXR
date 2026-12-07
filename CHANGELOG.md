# Changelog

All notable changes to FractalXR are documented here. Format based on
[Keep a Changelog](https://keepachangelog.com/); this project follows semantic versioning.

## [Unreleased]

### GROUND far-field shimmer, 2026-11-25

- The ground's far field shimmers less: under a sub-pixel drift the default look's flicker score falls from 8.9 to 3.5 on the Julia field and from 4.4 to 2.3 on the Mandelbrot (`tools/ground_flicker.sh`). Each clipmap texel holds one escape-time sample, and near the set the fractal's detail is finer than a far texel, so neighbouring far texels were unrelated draws: inside the set, just outside, any band of the palette. Where the level is picked by the pixel's footprint, a texel is a pixel or less, and every movement of the head landed each pixel on a different draw. `ground.gdshader` now has a far filter (`far_filter`, on by default) that works only there:
  - where the 12 texels round a pixel disagree (the spread of their palette phase, or a mix of inside and outside), the pixel takes their cubic B-spline mean, averaged in palette space: the palette at the mean phase, faded toward the whole ramp's mean as the phases spread. Averaging the counts first and taking the palette of that drew smooth false bands through the ramp;
  - the grain bump fades where its own slopes are rough (it kept the same steepness at every distance, so far away it was a normal map with no mipmaps), and the light dims by how rough it was (Toksvig), which holds the far field within a few percent of its old brightness;
  - the relief normal, the specular and TERRAIN's contour ink fade with the disagreement (COAST keeps its own contour ink);
  - GLOBE's vault reads the clipmap through the same filter where its far orbit is unsettled.
- Resolved detail keeps its own value, and so does everything nearer, where the window forces texels several pixels wide. `tools/ground_flicker.sh` measures it off against on: the flat look's flicker falls from 3.4 to 1.6 (Julia) and from 1.9 to 1.0 (Mandelbrot), the mean brightness over the shared ground stays within 1.5% in the default look and 3% in the flat one, and the near ground keeps over 93% of its gradient energy. On the Mac at 2x scale the frame costs 13 to 18% more in a view that is mostly far field. The Quest's frame time and how it looks in the headset are untested.

## [0.10.0] - 2026-11-25

The first SideQuest Early Access build, release-signed with a new key (`fractalxr`, made
2026-11-25). Installs signed with the debug key, such as v0.10.0-preview.1, have to be
uninstalled once. Everything since 0.9.0 is below, newest first. The headline changes:

- TREE grows fractal undergrowth (bushes, ferns, sedge, fungi and moss) at the trees' feet, and
  a tree you plant grows its own bed with it.
- GROUND's SPHERE tile bends the floor into a bowl round you, or a globe with infinity overhead.
- Four physical finishes (opal, verdigris, frost, velvet) join STYLE, for 12 styles in all.
- IFS has 20 sculptures, with five-sided tubes and shared joints on the frame shapes.
- The pinned wrist menu docks a card's controls on a panel beside it.
- A tracked boot scene draws before the main scene loads (launch timing is untested on the Quest).

### Wrist menu dock and undock, 2026-11-22

- With the menu pinned, an open card shows DOCK left and DOCK right beside BACK. DOCK moves that card's controls onto a panel of their own beside the main one (same size, 12 mm gap, folded 24 degrees toward you) and returns the main panel to its cards. The docked panel has UNDOCK on its inner edge. One card per side.
- Docked controls are the same widgets, so they change the scene live; the ray hit test (`_hit_any`) takes the nearest of the main panel and the docks. Pressing a docked card on the main panel flashes the dock rather than opening it twice.
- Worn on the wrist, docks are freed and remembered; pinning again brings them back. A mode change keeps a docked card the new mode has (showing its tiles), swaps a docked picture page for the new mode's, and sends anything else home.
- Each dock is two quad layers (two meshes on the desktop) and two viewports that render for two frames after a change and are otherwise off. `menu_shot.sh` has a dock check (`DOCK_ONLY=1` runs it alone): idle docks render 0 of 90 frames, and the counts return to the main panel's own after the last UNDOCK. Reach, legibility and layer cost on the Quest are untested.

### Wrist menu tile fixes, 2026-11-22

- A tile shows only where it does something.
  - BULB hides COVER, OPACITY, STEADY, FIT SPLATS and BREATHE while SURFACE is solid, marched or fly, which hide the cloud. ADAPT shows only on plain splats with FIT SPLATS off, the one case where `splat.gdshader` reads the density grid. BREATHE waits until STEADY lets points move. DRIFT hides in FLY.
  - FLAME shows SIZE and AA with SPLAT off and OPACITY with it on. ADAPT leaves FLAME, whose isotropic splats never read the density grid.
- BULB's SPLAT becomes COVER ("0.9x", hint "How much of the surface the splats cover"), a builder of its own in `shared_items.gd`. FLAME's SPLAT keeps its meaning, off and then a size.
- SKY takes in SKY PICK as one list (`main.gd` `_step_sky`): off, live, the pre-rendered skies, MANDEL. Any rung but off picks that sky and turns the mode's switch on. Off turns it off and keeps the pick. The tile reads the sky's name, or live, mandel, baking or no flame. In BULB the step goes past live until a flame has been baked in FLAME, since BULB's cloud holds a bulb and the live rung read "no flame" over an empty sky.
- Readings and hints:
  - HOME reads "Back where it started" in every mode, GROUND's start view included, so `menu_shot.sh` no longer excuses HOME from one hint per label.
  - TREE's SPIN says "Turns your tree slowly" and LEAVES says "Leaves on every tree".
  - IFS LEVELS reads "3 · breathing" when MOTION's live rebuild stops short of the rung on the slider. The proposal's longer wording was cut off at the slider row's 173 px.
  - DETAIL reads "0.35x locked" on the marched bulb. WALK reads on or off.
- DETAIL joins FOVEA and GLOW behind MORE in every mode. GROUND's SHARPEST moves up to the first page of LOOK to make room. With all three behind MORE, GLOW ran 66 px into the bar.
- The comfort tunnel now runs during an IFS DIVE step at table size as well as room size, and during GROUND's two-hand zoom. The zoom asks for the WALK tunnel by the spread's rate in e-folds a second against the stick's full 0.9, eased over 0.1 s, with nothing below 15% so two still hands cannot flicker it. A one-hand drag moves the floor 1:1 and stays untunnelled.
- Checks. `menu_shot.sh` gains a states check (83 checks, `STATES_ONLY=1` runs it with the vocabulary check), `logic_check.sh` gains `ground zoom tunnel`, and `ifs_family_shot.sh`'s vignette check wants the tunnel at table size. How the new tunnels feel and whether the readings are legible at arm's length are untested on the Quest.

### Fractal forest undergrowth, 2026-11-22

- TREE gains a fractal undergrowth layer (`scripts/tree/tree_undergrowth.gd`), toggled by `UNDERGROWTH` on TREE > LOOK (default on). Six unit-frame variants at two LOD tiers (0 full, 1 compact) are computed on a worker thread at boot (`TreeUndergrowth.prewarm()`, warning via `push_warning` if the main-thread fallback ever runs) and shared across near trees the way `TreeLitter` shares fallen leaves, with zero per-tree buffer uploads and zero builds during WALK. One deterministic pass per variant emits both tiers so every stem and leaf in LOD 1 is an exact geometric subset of LOD 0 in the same place, while `COLOR.a` flags LOD 1 persistence (`1` kept, `0` LOD 0 only).
- Each bed places five recursive fractal plant families round the trunk inside radius 1.0 m (scaled to each tree's height, capped at 1.0 on the hero for a knee-high bed and up to 1.14 on avenue trees so rows keep at least 2.4 m of open walkway; `undergrowth_shot.sh` measures 2.93 m and asserts over 2 m):
  - low wide multi-stemmed recursive woody bushes shifted in hue off the trunk with soft foliage clusters
  - Barnsley-inspired arching recursive fern rosettes with swept curved two-segment pinnae and acute sub-leaflets
  - recursively tillering golden-angle fountain sedge tussocks with slender weeping grass blades
  - recursively budding woodland fungi clusters with 10-sided dome caps, downward-normal flared gill rings (`taper > 1`) and stipe buds
  - recursively budded flat moss-cushion floor pads spanning the root flare into the gaps between plants (scalloped discs in `tree_leaf.gdshader` with a hard rim, a brighter lip and warped pile mottling that flattens to its mean once it would span under about 5 pixels), crowned with delicate dichotomous coral-lichen sprigs
- Undergrowth stems and foliage share the parent tree's branch and leaf materials (`tree.gdshader`, `tree_leaf.gdshader`) via an `undergrowth` instance uniform (patch reference height), an `undergrowth_presence` instance uniform (0 to 1 eased over 0.8 s in `FractalTree.tick()`), and a per-plant hue offset in `COLOR.g`. Undergrowth sits slightly beneath the canopy ramp so tree crowns stay visually on top, counter-rotates against the hero's ambient spin (`FractalTree.undergrowth_fixed`), and follows the theme palette, `palette_phase`, `colour_cycle`, `BARK`, `LEAVES`, `WIND` (still when off), fog, `LANTERN` and all 12 `STYLE` modes.
- Transition pops are suppressed by three shader and script mechanisms:
  - LOD 0-only stems and leaves (`COLOR.a < 0.5`) fold down over 6.6 to 7.6 m ahead of the 7.8/9.0 m distance swap, and over 0.8 s (`undergrowth_lod0`, eased in `FractalTree.tick()`) when the budget moves a bed between LOD 0 and LOD 1. The tree swaps the MultiMesh only while that weight is 0, so the swap itself changes no visible pixels; a budget change shows as the LOD 0-only plants folding away or growing back over 0.8 s
  - whole beds fold into the floor over 10.0 to 14.0 m inside the 14.2/15.2 m `UNDERGROWTH_FAR` cut
  - grants and revocations ease `undergrowth_presence` over 0.8 s, keeping revoked beds drawn and counted until presence reaches 0 (manual toggle off, `release()` into the far batch and WALK `_recycle()` remain instantaneous)
- `Forest._lod_items()` reserves a LOD 1 floor for the nearest 4 trees (up to 1150 instances, shrinking linearly to 0 between a budget of 7800 and `BUDGET_MIN` 6000) right after every tree's coarsest form is reserved, before trees take extra detail, so COUNT 250, COUNT 500 and throttled Quest budgets still keep a near forest floor (3 grove beds one governor step under the grove's own tree cost, 4 at COUNT 500 one and two steps down); extra beds and LOD 0 upgrades come from remaining headroom (`UNDERGROWTH_BUDGET_MAX = 6400`). The pass counts each bed at the tier it draws, so a bed easing out or down costs its drawn tier for up to about 1.3 s (the 0.8 s ease, plus one 0.5 s pass when a bed easing down is then revoked) and tree detail is never cut to pay for it. In GROVE it ranks by distance from the hero with sticky holders, grants new beds only to growing trees (`grow_rate > 0`), keeps withering holders drawn until they ease out, and limits beds to the hero plus up to 4 inner trees at least 1.05 m tall and 0.72 m apart. In AVENUE and WALK it applies sticky rank, distance and budget hysteresis, clears beds on `_recycle()`, and draws none in `FarForest`. `tools/thumb_bake.gd` turns undergrowth off while baking tree species gallery tiles. Verified on Mac renders via `tools/undergrowth_shot.sh` and `tools/tree_check.sh`; Quest stereo, comfort and frame time are untested.
- Trees you plant now get a bed of their own, and it grows up with them. Before, a planted tree in GROVE almost never got one. GROVE ranked beds by distance from the hero (planted trees stand 1.8 to 2.4 m out, the inner holders under 1.1 m) and capped them at 4, so the cap was always full of inner trees, with budget to spare; a planted tree beside a bed was also crowded out by the 0.72 m spacing. Planted trees are 1.5 m or taller, so the 1.05 m height floor never excluded them. In AVENUE they competed with the avenue trees by distance, and at 8.7 and 12.2 m lost to nearer ones. Now `Forest._lod_items()` puts planted trees first at every stage, in GROVE and AVENUE alike:
  - each one adds a bed and its LOD 1 cost to the floor, so all 12 stand on it at the start budget (24000) and the farthest lose theirs first as the budget shrinks, before any inner grove or avenue tree gets one; at `BUDGET_MIN` the reserved floor reaches zero, so a bed there comes only from headroom the trees leave after taking their detail (after CLEAR, one planted tree at 6000 can still buy its bed that way)
  - a fresh planted bed takes LOD 1 at its own cost, without the 300-instance hysteresis margin, when a held sown bed off the floor would otherwise keep that headroom. Below about 6360 the floor rounds down to no beds, and at 6300 with 400 instances of headroom the margin alone let a sown holder keep its 231 while the planted tree beside it needed 531. Whether a holder could still keep it is asked again for each planted bed, against the cap and the spacing as they stand, so once one planted tree has crowded the holder out the next pays the margin like any fresh bed (on a 0.5x grove with 462 to 761 of headroom a second planted tree waived it against the holder the first had just displaced)
  - they are ranked by distance from your eye with the sticky bonus, tiered at 7.8/9.0 m and cut at 14.2/15.2 m like avenue beds, and sit outside the grove's 4-bed and the avenue's 16-bed caps (PLANT_MAX bounds them). Past 14.0 m, where `undergrowth_fade` has folded a bed into the floor, a planted bed keeps its slot through the deadband only from headroom left after every sown bed, and never stands on the floor, which tree detail pays for. It counts as showing again only inside 13.5 m (`UNDERGROWTH_FOLD_IN`). Before, 12 planted at 14.1 m reserved 2772 instances of beds nobody could see ahead of the sown beds you could; with no sown bed near they still took 924 of the floor, and on a 13 m ring round your eye at 7800 a 15 cm bob of the head across 14.0 m swung the floor between 924 and 2772 and up to 4 trees' detail with it. Now that floor holds 0 through the bob
  - an inner grove bed within 0.72 m of a planted tree gives way and eases out; spacing still holds between sown beds and against planted ones, never among planted. Against a planted tree the gap is measured on the world floor, times the larger of the two trees' world scales. A grove grabbed down to 0.25x still yields to a full-size tree planted 0.5 m from a holder (its frame read that as 2 m), and a tree planted before the shrink, which shrank with it, crowds the same beds it did at 1x
  - LOD 0 upgrades go to planted beds first, inside the same `UNDERGROWTH_BUDGET_MAX`, so 12 planted at the 40000 ceiling draw 4 at LOD 0 and 8 at LOD 1, and at 24000 with 28 trees all 12 draw LOD 1 because the trees take the headroom first, as before. Every planted bed that shows gets its LOD 1 before any gets LOD 0. For the LOD 0 upgrade alone, a planted bed already drawing LOD 0 ranks one more 1.2 m sticky bonus ahead, so a 15 cm lean no longer swaps two planted beds straddling the last upgrade (the old holder drew LOD 0 through its 0.8 s ease down while the new one grew it), and a bed dropping out of LOD 0 past 9.0 m no longer takes the only LOD 1 slot from a nearer one (at 6293 with 291 of headroom the farther kept it, and the nearer then needed its 531 margin to come back)
  - the hero's bed, the inner grove's cap, rank, spacing and succession are unchanged; WALK still sows over every planted tree, and planting again after standing still grows a bed
- A planted tree's bed grows with it (`FractalTree.undergrowth_grows`, set by `plant_at()`). The bed node's scale and its `undergrowth` shader height follow `_ug_grow()`: 3% until 0.5 s after the sprout, then a smoothstep to full size over the tree's `grow_s`, so the trunk leads and the bed is whole about 0.4 s after the last branches (before the leaves finish at `grow_s + 2`). The plants' own birth times still stagger them on top. Measured on a 6.2 s birch, bed size against tree progress: 1% at 10%, 11% at 25%, 47% at 55%, 87% at 85%, whole at 6.57 s; its on-screen pixels 0%, 0%, 15%, 73%. REGROW restarts it with the tree. Sown beds and the hero's are full size as before. `tools/planted_shot.sh` checks all of this.
- `tools/planted_shot.sh` gains a budget-order pass (`PS_ONLY=order` runs it alone, about 45 s): the LOD 0 pair under a lean, BUDGET_MIN on 12 planted trees that are short of detail there (the old 28-tree fixture already cost 7302 at its coarsest, so 6000 left no detail to lose), a sweep of 6000 to 6360 with one fresh planted tree against held sown beds, the 0.25x grove both ways, the avenue's 16-bed cap from 10 m above a COUNT 60 path with 22 sown candidates (from the ground at COUNT 30 at most ten stood inside the cut), 12 folded planted beds against the sown beds that show and the floor they leave as it was, the LOD 1 handoff at a floor rounded to no beds, 12 planted on a ring round you at 14.0 m with head sway and settled on both sides of the fold (the trees give up detail for the floor inside 13.5 m, none past 14.0 m), and a second planted tree after one has crowded a holder out on a 0.5x grove (at 1x the 16-tree grove costs over 6600 whole wherever both planted beds show, past what a floor rounded to no beds allows). The 0.25x check now plants beside a holder before the shrink and requires the holder to stay bare. Its pass totals now come from what the MultiMesh nodes draw, visible nodes and their drawn instance counts, instead of the allocator's own cost table, which still agreed with itself with every bed's leaves hidden; each bed node counts on its own, so foliage left showing over hidden stems is counted too (stems, leaves and cost).

### GROUND on a sphere, 2026-11-22

- GROUND gains a `SPHERE` tile on SCENE (off, bowl, globe; default off) that bends the existing
  radial mesh onto a sphere round you by inverse stereographic projection from the zenith in
  `ground.gdshader`'s `vertex()`. A plane point at radius r from the nadir lands at angle φ from
  it, with r = H tan(φ/2), H being the plane radius that lands on the equator. No new compute
  fill or texture is added.
  - `bowl` stops the map at the equator, with a 2 m sphere radius, H = 45 m and rim fog from
    0.90 of H into the sky.
  - `globe` carries the same map on over the top. The whole plane wraps round you and its point
    at infinity sits straight overhead, the Riemann sphere. It keeps the bowl's 2 m radius and
    45 m horizon, and draws no sky. MANDEL SKY and the other skies stay hidden in GROUND while it
    is on, their SKY and SKY GLOW tiles hide, and SPHERE back to off or bowl brings them back.
- How the globe fills the sphere:
  - The radial mesh's 320 m now stands for the whole plane. Mesh radius r maps to plane radius
    r / (1 - r / 320), so the outer ring lands on the zenith. From 50 degrees above the horizon
    up, each vertex's direction comes from H / plane radius, which stays finite to the top.
  - The clipmap runs two stages coarser than the zoom asks for (`GLOBE_STAGE_BIAS`). Level 0
    becomes 6 to 12 mm, still finer than the 17 mm a Quest pixel covers at the nadir, and the
    coarsest level reaches 700 to 1400 m of plane, 3.6 to 7.3 degrees from the zenith.
    `relief_unit` keeps HEIGHT and RIDGES the same in metres and `iter_floor()` goes by the
    zoom's own stage, so the floor looks as it does in the bowl.
  - Past the data the fragment works the escape count itself (`globe_far()` over
    `near_escape()`), crossfaded in between 360 and 600 m of plane radius (14 to 8.6 degrees
    from the zenith). That edge follows the coarsest finished level's reach, so while new levels
    fill it closes in rather than showing a hole. At home the region is the far exterior, which
    escapes in under ten iterations and matches the stored data to a mean of 0.0003.
    - The budget is 32 iterations once the coarsest level is in and 8 while it is missing
      (`FractalGround.GLOBE_REFILL_ITER`, sent as `globe_far_iter`). During a refill the far
      fill covers the whole sphere, and every pixel on the set used to run all 32. Eight draws
      the outline, and the levels replace it as they land.
    - When the coarsest level lands the budget climbs from 8 to 32 over 2 s
      (`GLOBE_ITER_RAMP_S`), a sixth of an iteration a frame at 72 Hz and never more than two
      frames' worth in one tick, so a hitch cannot jump it. The shader takes the budget as a
      float, and an orbit that escapes on the newest step blends from the unsettled exterior to
      its own band over that step. At 64x in seahorse valley a point 1200 m out whose orbit
      escapes at 20 used to cross its whole refill-to-settled distance (0.56) in the landing
      frame. Its largest step is now 0.07.
    - An orbit the budget cannot settle never draws as the set's inside, so HOLLOW cannot cut it
      out of the vault. The pixel keeps the clipmap where any level holds it and otherwise draws
      as exterior at the budget's count. On MANDELBROT the main cardioid and the period-2 bulb
      count as settled by their closed-form tests. TERRAIN draws that exterior on a whole
      contour line at any budget and the art styles read it as distant, so it does not flash
      each time the climbing budget crosses a whole count.
    - Where the clipmap holds the set's inside or a count past the budget, the clipmap stands
      alone. So does it where float32 cannot place the far fill's point within a pixel (deep
      zooms, where the clipmap runs df32 or perturbed). That test now runs before the cap skips
      the clipmap, so in the cap a rounded orbit no longer replaces valid data. At 2^22x by
      -2.00000013 float32 rounds the point in 30 m steps, and the far fill drew the contours
      there as broken stairs. Past the data at those zooms the cap is the budget's exterior
      colour, one flat tone round the zenith.
    - The cap where the fade is complete reads no clipmap level unless its orbit comes back
      unsettled, and a pixel that fails the window check reads none. An unsettled pixel takes
      the finest level that holds it, faded toward the exterior colour over the last 4 texels or
      6 pixels inside that level's window, whichever is wider. At 64x straight up the clipmap
      used to stop dead there, cream beside dark violet in neighbouring pixels.
    - The upper half maps a direction to the plane as H xz (1 + y) / |xz|², which keeps its
      precision to the zenith. The old H xz / max(1 - y, 1e-6) folded the last 0.08 degrees
      back toward the nadir. The plane radius stops growing at 32768 fractal units
      (`GLOBE_FAR_C`), so the zenith pixel, which has no azimuth, takes the colour round it.
  - A family or JULIA change on the globe drops every level, the coarsest included
    (`invalidate(true)`), so the far fill shows the new set until its levels land. The flat
    floor and the bowl keep the old coarsest level while it refills in place, and entering the
    globe drops a level still holding the old set. The globe's two-stage shift would make it
    level 6 and readable: a bowl JULIA change at 64x, then the globe before the refill ended,
    drew the old Mandelbrot overhead and let HOLLOW cut its cardioid. Relief normals
    and their curvature go flat in the share of a pixel that comes from the far fill.
  - Relief displacement and its shading fade to flat between 20 and 50 degrees above the
    horizon, so COAST, HEIGHT and BUMP do not hang overhead. The vault is lit in the plane's own
    frame, as the floor is, so the sun falls the same way on both halves.
  - There is no rim fog, horizon veil or distance fog, so the plane runs on through the equator.
- From the centre the radius does not change the picture, only H and the bowl's fog do. The
  radius sets stereo depth. Both options use 2 m, since the 2 m bowl worked on the headset and a
  40 m basin was too much; on the globe it puts the vault 2 m from your eyes.
- Bowl relief displaces inward by the local conformal scale (clamped, and tapered to zero at the
  equator). Normals for relief, bump, COAST waves, the physical finishes and LANTERN rotate by
  the rational tangent frame `sphere_frame()`, which only the sphere path computes.
- The bowl's rim fades into `fog_colour`, or, with MANDEL on SKY PICK, into the sky's own horizon
  colour at the same azimuth, so the two halves meet without a dark ring. `MandelSky._feed_rim()`
  hands the sky's data texture and view to `ground.gdshader`'s `sky_rim_colour()`, one fetch on
  the fogged rim pixels. The sky shader is unchanged.
- The sphere's centre holds still in the world while the head moves within 0.55 m sideways and
  0.3 m up or down, then follows the head (exponential, rate 4 per second) until within 0.05 m
  and 0.03 m. A head turn no longer swings the sphere round with the neck. A translucent glass
  disc (`ground_stand.gdshader`, two triangles at y = 0, 0.75 m radius) sits on that centre,
  shrinks when a tall eye height leaves less floor inside the bowl, and hides on the flat floor
  and in passthrough.
- Trigger glides aim by ray-sphere intersection (`FractalGround.ray_to_plane()`). In the bowl a
  ray that hits the wall glides there instead of zooming the sky. On the globe every ray hits
  the floor, overhead included, and glides that way under the usual limits (6 m of surface at
  1.5 m/s). Above the horizon the hit uses the shader's reciprocal form, so a ray 0.0001 rad
  off the zenith lands 900 km out on its own bearing. A ray at the zenith itself has no bearing
  and returns no hit, so its trigger does nothing. Grab and stick movement scale by plane metres per surface metre at the nadir (11.25
  on both), so the floor stays under the hand, and the WALK vignette scales by the optic flow
  (0.8). Stick zoom, grip zoom and smooth turn keep their tunnel. NEAR, MIRROR, BEACONS, TOUR
  and ORBIT turn off and hide their tiles, and the right stick click no longer toggles the
  hidden orbit.
- Cost on the Mac, measured as frame time at 2x render scale because Mac GPU timestamps read 0.
  The bowl matches the flat floor. The settled globe runs 1.5 to 1.7 times it, level and looking
  60 degrees up, since the ground's fragment covers the upper half where the flat floor draws
  one sky fetch. During a refill the globe ran 2.55 times flat level and 1.89 times at 60
  degrees before the 8-iteration budget, and 1.33 and 1.48 times after. With the budget ramp,
  the window-edge fade and the precision gate, two runs read the settled globe at 1.48 and 1.46
  times level and 1.56 and 1.58 at 60 degrees, and the refill at 1.38 and 1.36 level and 1.50
  and 1.48 at 60 degrees. Quest frame time is unmeasured.
- With SPHERE off the flat floor renders as before. A flat shot before and after a bowl and globe
  round trip differs by a mean of 0.0009, the same as refilling the floor in place with nothing
  changed (0.0008), since the fill is not bit-repeatable on the set's edge.
- SPHERE keeps its setting on leaving GROUND but does nothing there, since the other modes do not
  draw the ground and the sky reads none of its state. Verified on Mac renders in
  `tools/mandel_sky_shot.sh`. Quest stereo, comfort and frame time are untested.

### Physical finishes, 2026-11-22

- STYLE gains four ALU-only finishes in SOLID, MARCHED, FLY (SPIRES and VAULT), GROUND, TREE and
  IFS (indices 9 to 12, leaving styles 1 to 8 unchanged):
  - `opal` (9), dark midnight-indigo potch body with smoky Tyndall scattering, replaced inside
    crossed integer-cycle Bragg domains by squared cosine spectral fire, plus glass clearcoat.
  - `verdigris` (10), satin antique brown-bronze ridges with chalky pale sage mineral patina
    in AO crevices (keyed only on AO and whole-number `film_key` cycles, with joint weathering
    in IFS and rain-streak weathering in TREE) and a darkened cuprite margin between them.
  - `frost` (11), dark clear glacial sapphire-teal facing the eye, backlit transmission, two
    crossed sixth-power crystal-plane facets, icy Fresnel reflection, chalky white rime on
    grazing edges and ridges, and sharp specular highlights.
  - `velvet` (12), deep royal crimson-burgundy dye gently tinted by the palette (1.25x chroma
    cap), inverted-Fresnel light-trapping core, bounded microfiber grazing sheen with no
    specular hot spot, and a whole-number `film_key` nap wave.
- `_sync_glow()` enables Glow only for styles 1, 4 and 6 on GROUND, BULB and IFS, so styles 9
  to 12 keep Glow off there (saving the blur pass) and keep FLY's world sky. Verified on Mac
  renders across SOLID, MARCHED, FLY (SPIRES and VAULT), GROUND, TREE and IFS; Quest stereo
  and frame time are untested.

### Visual upgrades V1-V12, 2026-11-21

Written by Gemini Neon without a headset, then reviewed by a four-model council and fixed.
Everything here is from Mac renders; none of it has been checked on a Quest. Details and
the review's changes: `docs/visual-roadmap.md`.

- STYLE gains four finishes: iridescent, magma, jade and chrome, in SOLID, MARCHED, FLY,
  GROUND, TREE and IFS. SOLID and MARCHED bulbs now take STYLE too.
- FLY's SPIRES and VAULT get a gradient sky with a sun, and fog that follows it.
- IFS gets metallic shading and, with MOTION on, a slow light pulse along the generations.
- GROUND COAST's sea moves, and a SUN tile (GROUND, SCENE) turns the light once every six minutes. It shows only where the sun lights the ground: under RELIEF other than flat, BUMP, or a finish.
- TREE gets drifting petals (PETALS, LOOK) and fog down the avenue.
- LANTERN (LOOK; SCENE in GROUND), off by default: a soft light from the controller in hand,
  a quarter on a hand-sized SOLID bulb, rising to full strength as FLY shrinks you into it, and
  full in SPIRES and VAULT.
- GALAXY cools and dims distant flame a little.
- In the headset, a mode switch fades in from dark.
- SKY's hue follows CYCLE, keeping its brightness.
- IFS gains seven shapes: MONOLITH, PAGODA, ORBIT, CATHEDRAL, FERN, SNOWFLAKE, CRYSTAL.
- Fixed before release: FLY and SOLID drew black (a shader that did not compile), GROUND's
  LOOK page hid FOVEA and GLOW under the bar, the petals drew in every mode, and MIRROR's
  ceiling shaded its sea and LANTERN as if seen from below.

### Sky and coast, 2026-11-18

- RELIEF on GROUND gains COAST: the contour lines become heights. Each line out from the
  set's edge climbs a step (the count falls by one each time the distance to the set
  doubles), so the open exterior rises into hills and uplands, every pocket between
  filaments is a hill with its ridge down the middle, and the filaments themselves lie flat
  as a beach beside the set's dark sea. Picking COAST with HEIGHT flat lifts HEIGHT to 1x.
  tools/coast_shot.sh renders it against TERRAIN. Untested on a headset.
- SKY PICK on GROUND gains MANDEL: the current family over the whole sky, with the plane on
  the Riemann sphere and infinity under your feet, coloured by the ground's palette. Point
  above the horizon and hold a trigger to zoom the sky there, right in and left out; HOME
  resets it. A SKY GLOW tile sets its brightness. While the trigger is held the sky refills
  at low resolution every few frames, then at 3k once you stop, so a zoom no longer smears.
  The zoom stops at about 1000x (float32).
- BULB SOLID gains PIXEL (off by default): per-pixel normals, crevice shading and trap colour
  from the distance estimate on top of the mesh, optionally a short march. It looks clearly
  better, but Mac timings scale to about 20 ms a frame on the Quest at grid 128. Unmeasured
  on a headset.

### FLY spike, 2026-11-17

- GROUND gains NEAR (look card, off by default): where a texel of the ground's data spans
  several pixels near the set, the fragment works out its own escape count, up to that many
  iterations, instead of stretching the texel. Float32 zooms only; deep views keep the data.
  Off, 128, 256 or 512. Frame cost on the Quest is unmeasured. tools/near_shot.sh compares
  it with NEAR off.
- STYLE on GROUND is redrawn from the fractal itself: contour lines on the iteration bands
  at a step that widens where they crowd (they used to vanish there), the set's edge from the
  stored distance estimate, and the orbit trap inside the set. Neon glows along the contours,
  toon cels the theme's palette, pencil hatches along the contours by the picture's tone, and
  circuit runs copper traces along them round a chip-filled set. Before, pencil and circuit
  drew a generic pattern on a flat plane that ignored the set.
- Turning is smooth again by default: right stick X turns about your head at up to 90° a
  second. The scene card's TURN tile (behind MORE, every mode) brings back the 30° snaps.
- VIGNETTE (scene card, behind MORE): full, light or off for the comfort tunnel.
- FLY is far faster: up to 6 m/s and 2.5 clearances a second (was 1 m/s and 0.8), shrink
  at 1.5 octaves a second (was 0.7). A FLY SPEED tile scales both: gentle, normal, fast,
  rocket. TURN, VIGNETTE and FLY SPEED persist across launches.
- SURFACE gains "fly" in BULB: the SOLID 192 mesh plus finer meshes stacked round the head
  as you shrink into the shape, up to ten levels, each half the size and twice the detail.
  Right stick flies along the right hand's ray, slower near walls, never closer than 12 cm;
  left stick shrinks you about your head. Untested on a headset.
- FLY's WORLD tile adds SPIRES: an endless honeycomb of spires and arches (a hyperbolic
  honeycomb in the upper half-space, our own DE) under a blue sky with a warm sun and fog.
- WORLD also offers VAULT: a scale 2.39 Mandelbox, entered just off its outer surface.
  Near-neutral stone lit by a warm sun and a blue sky, with a faint lamp at the eye.
- FLY's STYLE tile (SPIRES and VAULT) adds neon: near-black bodies drawn in glowing contour
  lines from the orbit trap, cyan silhouettes and creases, under a black sky.
- STYLE also offers toon (flat colours in two light steps, ink outlines, a cartoon sky),
  pencil (graphite hatching on paper, crossed in the shade) and circuit (copper traces, pads
  and the odd lit LED on a green board). Patterns stick to the fractal and keep their size
  on screen as you shrink.
- STYLE is now a tile in GROUND, TREES and IFS too, one setting across modes. GROUND's
  neon glows along its topographic lines; IFS frames get outlines and per-frame colour.
  Strokes and traces on GROUND lie in world metres: they hold still as you walk and slide
  during a zoom. Pencil trees draw without leaves (the leaves add light, and paper is white).
- GROUND's Mandelbrot gains BEACONS: light pillars on the small copies of the set
  (minibrots) near you, found by Newton's method from each region's period. Trigger on one
  glides you there and zooms until it stands a few metres ahead, stopping first at the
  halfway depth where its Julia-like decorations are richest. TOUR does it by itself, slowly,
  waiting for the ground to fill at each stop. A trip raises the iteration count to 24 times
  its minibrot's period (up to 16384), and the fill now stops iterating a point once its
  orbit settles on a cycle, so a minibrot's black interior costs a fraction of the count.
  Past about 2000x the df32 fill cannot keep up with those counts on the Mac (7% in six
  minutes at 16384); perturbation is the next step.
- GROUND's deep Mandelbrot fills by perturbation: each texel iterates its difference from one
  reference orbit, in plain float32, 25-35x less GPU work than df32. A tour stop at 3.2
  million x and 16384 iterations now fills in 53 s on the Mac, where the same kind of stop
  reached 7% in six minutes. A trip pins its minibrot's nucleus as the reference.
  The other families stay on df32: the folded ones cannot perturb, and the cubic and quartic
  lose too many digits in float32. Perturbation is grainier than df32 on the most chaotic
  texels (the ones the exact count itself changes under a 1e-5 texel nudge); side by side
  the frames look the same.
- The fill's cycle check scales with the texel. A fixed tolerance called 291 of 1024
  outside texels inside round one deep minibrot, eating its decorations.
- Quitting during a beacon scan no longer aborts.

### Startup, 2026-11-13

- A tiny boot scene draws a world-locked loading label and rotating quad before requesting
  the main scene in the background. It keeps the loading view through content setup and a
  draw with the destination camera, then frees itself without restarting OpenXR.
- Main reads the current XR focus and environment blend at handover, requests the refresh
  rate immediately as well as on session start, and retains the first-focus timestamp.
  Direct main-scene harnesses retain their own loading path.
- Meta's OS splash remains enabled in the APK. The owner currently sees no icon in sideloaded
  debug launches. Quest launch timing and compositor handover still need a fresh-install check.
- Mobile skips an unused flam3 compute-pipeline compile before the first loading frame.
- Wrist-menu and help composition layers attach through the XR origin to avoid Godot 4.7.2's
  global-transform reads before tree entry. Panels retain their world poses and visibility.
- Debug and release exports require the OS splash metadata and the exact PNG asset in the APK.

### IFS sculptures, 2026-11-13

- Beam ends now meet shared vertex nodes. On the cube, tetrahedron, octahedron and pyramid
  frames, five-sided tubes replace square beams, with smooth normals and filtered procedural
  bands. The sculptural seeds (MONOLITH to CRYSTAL) keep their flat-faced blocks. Mirrored
  copies draw both sides.
- Eight new sculptures: a Sierpinski tetrahedron, square pyramid, octahedron flake, Menger frame
  sponge, Jerusalem cube, 3D Vicsek, Cantor dust and Mosely snowflake. With the seven from V1 to
  V12 the gallery holds 20, the new eight after them so a saved sculpture reopens as itself.
  Mirror masks avoid duplicate copies on symmetry planes. Every shape keeps editing and DIVE.
- EVOLVE controls slow contraction breathing, twisting and radial drift. It pauses for edits and
  DIVE. Sculptures open 32 cm wide, centred 60 cm away. The gallery atlas has been rebaked.

### Store readiness, 2026-11-13

- System dash and session shutdown hide pointers, release grabs and stop locomotion. Snap turn
  waits for a tracked controller to report a centred stick after focus or tracking returns.
  Focus loss cancels an IFS handle drag immediately. Colour cycling continues.
- The first-launch controls card waits for focus and returns if the system dash interrupted it.
- APK exports require head tracking. Release exports reject debug certificates and require a
  verified v2 signature. Startup focus and placement timings appear in release logs.
- Store upload checklists cover every mode. The Quest privacy policy lives at `/privacy.html`.

### Council review, 2026-11-05/06
A three-model review (Claude Opus 5.5, GPT-6.1 Sol, Claude Fable 5.1) scored the native app on
eight categories and fixed what held each one under 8.5. Nothing here has been on the headset yet.

- **Controls.** X is "home" in every mode and never destroys work: in IFS it recentres, and
  RESET keeps the sculpt it replaces (mirrors, STRETCH, LEVELS) as one UNDO. A trigger on a hand
  that is gripping is ignored. DRIFT pauses while you hold something or point at the menu, and
  now tours every flame. The help card, the menu and the world take input in that order, so
  nothing moves behind an open card or the system dash.
- **Comfort.** GROUND, the grove, inside GALAXY and a room-size IFS sculpture all turn in 30°
  snaps on the right stick, and stick walking, zoom, push and scale bring up the comfort tunnel,
  as does GALAXY's grow. A ground glide is capped at 6 m and 1.5 m/s and stops when the card or
  dash opens. The grove stays level when pushed or grabbed. A stick pushed during a grab no
  longer snaps on release.
- **First minute.** Every GROUND family opens on its own structure instead of a blank plain.
  TREE opens 5.5 m back so the whole crown shows. "Wrist up for the menu" is on every mode's
  card, and the card only counts as seen after you dismiss it. A startup failure shows a message
  in the headset instead of an empty void. The app reopens in the mode, specimens, theme, CYCLE,
  passthrough, PACE and menu pin you left.
- **Menu words.** One word, one meaning: SURFACE picks how a bulb is drawn (splats, lines,
  solid, marched) and OPACITY is what SOLID used to be; MIRROR, LEVELS, STRETCH, STEADY (higher
  is steadier), HOME, BY RULE; toggles named for what ON does; THEME reads "auto · Ember",
  BRIGHT in words. TREE MAKE is trimmed, with FLOOR and BARK on LOOK. MORE is a visible pill
  with a count. A hint line under the title explains the tile you rest the ray on. ADAPT, AA,
  FOVEA and GLOW are debug builds only. Labels are 17 px.
- **Gallery.** Bulb pictures are baked from a pose and palette that tell them apart.
- **Performance.** The splat guard works from the display's refresh rate: it cuts when frames
  stay under 0.8x refresh or a quarter of the last 30 run slow, ignores a lone stall, leaves
  splats alone while a bulb is drawn marched or solid, and cuts once per dip.
- **Developers.** The menu lives in `godot/scripts/menu/`, one file per mode, and `menu_shot.sh`
  fails on a label that means two things. `logic_check.sh` covers resume, the guard, snap turns,
  RESET/UNDO and input owners. Harness watchdogs kill only their own run. `godot/README.md`
  describes the current app and every tool.

### Added
- **FLOOR: something under the trees, in theme (off by default).** A stepper on TREE's MAKE
  card: off, fractal ground, fallen leaves, ground + leaves. It replaces the ROOTS prototype
  (never released, now deleted with `scripts/tree/tree_roots.gd`), which the headset judged a
  failure: the roots never met the trunks, and they all ran one way.
  - *Fractal ground*: a faint Kaliset filigree in the theme's colours on the floor under the
    grove or the avenue, added to the void, so the black between the lines stays black and in
    passthrough the lines lie on your real floor. It slides with the trees as you walk and has
    faded out by 26 m. The pattern is baked once, the first time the ground shows, into a
    mipmapped tile (`scripts/tree/forest_floor.gd`; 5.9 ms on the Mac, so a frame or two):
    computed per pixel it measured 0.37 ms for a frame of floor on the M1 Pro, which would be a
    few milliseconds on the Quest, and the mipmaps fade the distant lines without shimmer.
  - *Fallen leaves*: glowing discs round every trunk, thick against the bark and thinning out
    to the crown's reach on every side, in the tree's own leaf colour and outline (petals under
    a sakura, sparkles under a crystal). They fall in over the 2 s after a canopy is out and go
    first when a tree withers. Six shared shapes, scaled to each crown
    (`scripts/tree/tree_litter.gd`), so a WALK recycle carries them and builds nothing. Only the
    16 nearest trees within 14 m carry them, one draw each, and they shrink away from 9 m so
    nothing pops.
  - Cost at COUNT 500 standing, both on with BARK veins (`godot/tools/avenue_shot.sh`): +17
    draws (litter on 16 trees, the ground 1), +6.6k triangles, no change in script time. The
    ground filling the whole frame added 0.07-0.15 ms of GPU on the M1 Pro across runs
    (`godot/tools/tree_look_shot.sh`); a guess for the Quest is 0.5-1 ms looking down the
    avenue, unmeasured.
- **BARK: fractal wood (spike, plain by default).** A stepper on TREE's MAKE card: plain,
  fractal veins (a 3D Kaliset, cellular and lit from inside) or julia lace (the San Marco Julia
  set's chain of bulbs round the wood). Mapped along each branch from the tree's base and round
  its circumference, so it wraps with no seam, runs on unbroken into the next segment, never
  slides as the tree sways or you move, and leaves thin twigs smooth. It fades to the plain
  bark's colour between about 7 and 18 m on the Quest (by the pixel footprint, per eye), so the
  distance never shimmers. It modulates the tree's own palette ramp, so new themes and cycling
  palettes reach it for free. The far batch (COUNT 120 and up) stays plain. Cost is per
  fragment of near wood: with a baobab trunk filling 41% of the frame on the M1 Pro, veins
  added 0.07-0.17 ms and julia 0.10-0.23 ms over plain (the Mac's GPU clock wanders between
  runs). Guessed at 3x slower per pixel on the Quest: about 0.5 ms down the avenue, and up to
  2-3 ms standing with a trunk filling the view. Unmeasured on the headset.
- **CYCLE: the colours move.** A new tile on the COLOUR card, beside THEME and in every mode,
  scrolls the palette through each fractal's colour ramp: off, slow (a full cycle in 120 s,
  about one palette stop every 15 s), medium (48 s), fast (20 s), and slow + themes, which
  also cross-fades to another theme every minute over 20 s. FLAME and BULB splats scroll each
  point's palette coordinate, LINES sends the colour up the stacked rings, SOLID scrolls the
  orbit trap its vertices already carried (no bake change), the marched surface its own,
  GROUND gets Fractint-style cycling along the escape count, TREE adds it to every tree's
  palette phase so the avenue's colour rolls along the rows (BARK, the fallen leaves and FLOOR's
  ground roll with it), and IFS adds it on top of its own slow scroll. The pre-rendered skies
  are baked colour and stay put. In FLAME, BULB and GROUND it moves hue and keeps each point's brightness, so a
  bulb does not dim to a purple blob halfway round; TREE and IFS move along their phase as
  they already did. Turning it off glides the colour home over a few seconds.
  One shader global, `colour_cycle`, set once a frame; off by default, and at 0 every shader
  takes its old path, so nothing changes until it is turned on. With the head still, slow
  changes 0.03% of the flame's light a frame (fast 0.17%), against the 5.8% head drift already
  causes (`flame_flicker.sh`). `godot/tools/cycle_shot.sh` checks the clock, shoots a six-phase
  strip per mode, runs a control that must fail and times every mode off against on.
- **Seven more themes**, appended so every existing theme keeps its number: Autumn, Lagoon,
  Sakura, Patina, Peacock, Jungle and Abyss, heavier on greens, earths and metals than the
  first nineteen, for the trees as much as the flames. Shared with the web build through
  `src/flame/palettes.ts`, so its Recolor and the breeder pick them up too.
- **Sharper SKY, and three pre-rendered ones.** SKY PICK (SCENE, every mode) chooses the live
  bake or Ember, Nautilus or Geode, skies baked on the Mac through the same bake at 8192 wide
  with 2.1 billion samples and shipped as 2048-a-face cubemaps (ETC2 with mipmaps on the
  headset, 16.8 MB of VRAM for the one on show, 24.9 MB of the APK for all three). They need
  no bake, so they also hang behind BULB before any flame has been baked; picking one switches
  SKY on. Their colours are baked in. SKY RES (FLAME > SCENE, under MORE) sets the live bake
  to 2.5k, 4k (the new default, was 2.5k) or 6k across, re-baking the flame on show. The live
  bake is a frame count, so on the headset it takes 2.8 s, 6.9 s or 15.4 s at 72 Hz; its
  memory is 25 + 38 MB, 64 + 96 MB or 144 + 216 MB (sky plus the accumulator while baking).
  The live sky's zenith no longer blends in the nadir row (bilinear filtering wrapped v).
  `tools/sky_bake.sh` measures the live bake and makes the offline ones, `tools/sky_cube.py`
  turns them into presets and `tools/sky_compare.py` checks a preset against the equirect it
  came from, down a face edge and into a corner included. Headset not tried.
- **LINES patterns and widths.** BULB > LOOK gains PATTERN (rings, grid, cross) and, under
  MORE, WIDTH (normal, thin, hair), both showing only while LINES is on. A grid adds a second
  set of slice planes across x, a cross a third across z; the particles split evenly between
  the sets and every set is coloured by height, so the bulb reads as one net. On Citadel's
  flat faces the grid and cross draw what rings could not (its top and bottom read blank as
  rings). Splitting the points leaves fewer per plane, so grid and cross stop at 24 planes a
  set: on Classic a grid at 48 kept only 20-25% of its points in closed loops (24: 100%) and
  a cross at 48 3-15% (24: 88-98%). WIDTH is 0.05, 0.03 or 0.02 of the plane gap; the
  stroke's reach along its ring no longer shrinks with the width, so thin lines close as
  well as normal ones. Desktop fill: thin is 0.7x and hair 0.58x of normal. Grid and cross at
  normal width are 0.97-1.0x of rings on Classic and up to 1.26x on Citadel (they draw the
  faces rings leave empty), all under the rings-24 rung that was already shipped. Headset not
  tried. `tools/line_shot.sh` takes patterns and widths, `tools/line_check.py` checks
  closure per set, and `menu_shot.sh` shoots the LOOK card with LINES on.
- **SOLID (spike): the bulb as a lit sculpture.** BULB > LOOK > SURFACE now runs on past the
  march steps to `solid 128`, `solid 192` and `solid 256`. The headset meshes the bulb from
  its own distance estimate (surface nets on a grid of that many cells, four compute passes
  in `bulb.glsl`, so the DE still exists once for compute), bakes six-ray ambient occlusion,
  a soft shadow from one key light and the orbit-trap colour into every vertex, and draws it
  as an ordinary opaque mesh with MSAA 4x. The splats stay up while it grows (about 1.3 s at
  192, 2.9 s at 256, the tile counts it up), then it takes their place. Picking it re-homes
  the bulb to the Mandelbulber test render's framing, 35 cm across at 0.7 m, and turns DRIFT
  and SPIN off, since the light is baked in and turns with the shape. On THEME "preset" it
  wears a bronze, gold and magenta palette taken from that render. Desktop numbers, shots
  and the kill-criteria call are from `godot/tools/solid_shot.sh`; the headset has not seen it.

### Changed
- **WALK is gentler on the stomach.** At 1.0 m/s the avenue gave mild VR sickness, so:
  - PACE on TREE's MAKE card picks 0.5, 0.75 or 1.0 m/s, default 0.75. Optic flow, the thing
    that drives vection, scales with speed.
  - The ease to and from the pace is 0.4 s, down from 1 s. Meta's locomotion guidance is to keep
    acceleration events brief: the inner ear feels acceleration, not steady speed.
  - The walk has its own tunnel, tighter and earlier than the dive's: it starts closing at the
    edge of the view the moment you move and is shut by half the pace, clear to 29 degrees and
    darkest by 49. Measured on a 96-degree field (`godot/tools/comfort_shot.sh`) it takes 95% of
    the light at the top and bottom edges and 92% at the sides, against the old tunnel's 50% and
    43%.
  - A rest frame sits in the dark of that tunnel: a faint latitude and longitude lattice in the
    theme's colour, fixed to the room at infinity, so it turns with your head and never moves
    with the walk. Meta's guidance calls it an independent visual background; a static rest
    frame cut sickness in Cao, Jerald and Kopper (IEEE VR 2018).
  - The right stick pushed forward now glides like the trigger, under the same pace, ease and
    tunnel. In WALK it used to shove the whole avenue at 1.5 m/s with no tunnel; the stick's
    smooth turn and the left stick's scaling are off while walking. The help card says so.
- **DIVE dims the edges of the view at room size.** The avenue walk's tunnel vignette now
  also follows a dive step at room size, where the beams fly past your face: it eases in and
  out with the step's own half-second ease and clears when the step stops. Table size leaves
  the view alone, since the sculpture moves in front of you there.
- **SKY works in FLAME and BULB.** The baked flame sky now hangs behind the live flame too, so
  baking flame A and moving on to flame B puts B in front of A's sky. The points are additive
  with no depth test and draw after the sky, so the flame lands on top: on the desktop the
  flame's pixels came out at 0.375 mean luminance (0.236 with the sky off) against 0.096 for
  the sky around it. BULB gets its own SKY switch, off until pressed there, whatever the other
  modes have on: the splats were measured at 13.9 ms, at the line already, and the baked sky
  adds one texture fetch per background pixel (under 1 ms, a guess). Passthrough still wins
  in every mode. `flame_scale_shot.sh` adds sky and no-sky pairs over the flame and the bulb.
- **The help card knows WALK and DIVE.** TREE's trigger callouts add "WALK: hold to glide"
  and IFS's add "DIVE: hold, eye a copy", the small second-job line the sticks already use.
  A three-line trigger block rises half a line per extra line so it clears the stick's label.
- **Choose a fractal by its picture.** Every mode's chooser (flame presets, bulbs, ground
  families, the 13 tree species, IFS shapes) is now a full-width card showing the current
  fractal's picture, and inside it a page of picture buttons, one per entry, the current one
  framed in the mode's hue. Twelve at most to a page, with PREV/NEXT (and the right stick)
  past that. The pictures are baked once through the real engine by `godot/tools/thumb_bake.sh`
  into one atlas; nothing renders at runtime. The SET, tree SHAPE and IFS SHAPE carousels
  are gone, replaced by the galleries.
- **EXIT is no longer hidden in a card.** A fixed bar along the bottom of the wrist menu
  carries EXIT (still a hold), PASSTHRU and HELP at every level; the APP card is gone. The
  top-level cards grow into the panel's height instead of leaving the bottom third empty.
- **The floating menu stays where it is put.** The menu button sends the panel from the wrist
  to one fixed spot, low and to the right of your view and within reach, worked out from
  where you are looking at that moment. It no longer chases your gaze, and the panel no
  longer opens floating on the next launch: it always starts on the wrist.
- **The wrist menu is a zoomable panel of real controls with real depth.** Two
  composition layers 12 mm apart: the glass behind (facet silhouette, the live palette
  as a spine, title, breadcrumb, footer, and a soft shadow under every control) and the
  controls in front, so in stereo they sit proud of the glass with true parallax rather
  than a painted bevel. The top level is a handful of big cards, one per section plus the
  flame gallery as its own, each showing its live state (values, or the palette as a
  bar). Pressing a card zooms into it: the cards swell around the pressed one and fade,
  the front plane comes 6 mm toward you, and the card's controls unfold where it was.
  Back is the edge button or the other hand's trigger. Inside, every control is the
  thing it does: switches that flip (DRIFT, SPIN, GLOW, JULIA, PASSTHRU...), sliders with
  detents you drag with the trigger held while the fractal follows (SOLID, BRIGHT,
  EXPOSURE, DETAIL, SIZE, SURFACE...), carousels with the actual palettes as swatches
  (the flame gallery, THEME), buttons with a press, and EXIT as a hold-to-confirm ring.
  Long tails sit behind MORE. The mode rail runs across the top at every level. The frame
  takes a signature hue per mode (ember, violet, teal, leaf, ice) that sweeps in over
  0.4 s. Haptics on hover, press, each detent and the hold. Budget: two layers, the back
  one rendering only when something on it changes, no per-frame allocations.
- **The menu can leave the arm.** The menu button flies the panel off the forearm to a
  lazy-follow float half a metre out and a little below the eye line. It stays put while
  you look around and eases back in front of you over half a second once your heading
  drifts past 38 degrees; grip on it to move it, and that becomes its resting spot.
  Press again and it flies home. Pinned, either hand's ray drives it. Worn or pinned is
  remembered across sessions.
- **One meaning per controller button, in every mode.** A and B were already prev/next;
  now X is home, Y is the next colour theme, the left menu button pins the wrist menu
  open, left stick click is passthrough and right stick click is the mode's ambient
  motion. Only the triggers belong to the mode (prev/next flame or bulb, glide, regrow
  and plant, sculpt a handle). Everything the old per-mode buttons did (exposure, leaves,
  julia, reseed, depth, brightness, stability) is still a tile. The right menu button was
  bound to DETAIL and never fired: on a Quest it is the system button. The help card
  shows the new scheme, with the menu button drawn and each stick's click named.

### Fixed
- **Scrubbing a menu tile with the stick no longer moves the world.** Only the right stick's
  sideways push was handed to the menu; a diagonal push still shoved the flame or zoomed and
  panned the ground, and with the panel floated the left hand could point and its stick
  walked or scaled the world. While a ray is on a tile that scrubs, both sticks belong to the
  menu, in every mode. Native build.
- **Leaving SOLID gives back DRIFT, spin and THEME.** Entering SOLID switches all three off;
  they used to stay off afterwards. Anything you changed while SOLID was up is kept. Native
  build.
- **GALAXY with flame SPLAT: splats fade near your face.** The point path already faded inside
  0.6 m; splats did not, and the nearest ones swelled to fill the view. They now fade over the
  same distance and a fully faded splat is not drawn. Native build.
- A SOLID build that fails now frees its 30-160 MB of GPU scratch, as does turning SOLID off.
  Native build.
- A saved favourite whose transforms are malformed is skipped on load instead of crashing the
  session on the first FAVES morph. WebXR build.
- **The flame flickers far less while you look at it.** Each point's brightness used to
  depend on where its centre fell inside a pixel: full at the middle, fading out, and nothing
  at all in the corners (a fifth of all positions). A Quest head is never still, so every
  point re-rolled its brightness every frame, and each eye rolled its own. Points are now
  drawn as a half-pixel square that lands on the pixels it overlaps in proportion, so a point
  is equally bright wherever it falls and slides between pixels instead of jumping. Average
  brightness is unchanged and glow is untouched. On a desktop stand-in for the headset (the
  Quest's pixel density, a one-degree-a-second head drift, `godot/tools/flame_flicker.sh`)
  the share of the flame's light that changes from one frame to the next fell from 14.3% to
  5.8% with the cloud still, and from 16.6% to 9.2% mid-transition. A new AA tile under
  FLAME > LOOK > MORE sets the square (0.5 px; 0 is crisper and hops, 1 smoother and softer)
  and has the old kernel as "old", to compare in the headset.
- **Transitions start and land without a fizz.** A transition moved a sixth of the cloud
  every frame from its first frame to its last, then iterated every particle every frame for
  half a second as it landed: the most flicker the flame made, just as the shape stops
  moving. The chaos game now moves fewer particles while the genome moves slowly, one
  twenty-fourth a frame at either end rising to a sixth through the middle, taken in turn so
  no particle falls further behind the shape than before, and the landing settles at one
  twenty-fourth a frame with the framing held still. On the flicker harness the first and
  last tenth of a transition went from 9.2% and 10.8% of the light changing per frame to 6.3%
  and 6.4%, and the landing from 18% to 2.7%.
- **BRIGHT's bottom two detents do something.** The point shader's brightness was floored at
  0.05, so 0.01, 0.02 (the default) and 0.05 all drew at 0.05 and the first two clicks of
  BRIGHT changed nothing. The floor is gone and the default is now 0.05, the value that was
  really drawing, so the flame you open on is unchanged. Below it, 0.01 and 0.02 now draw
  dimmer for real. The label reads 0.050 at start instead of 0.020. GALAXY still lifts the
  default to 0.12.
- **A flame morph costs a fraction of what it did.** Every morph frame rebuilt the
  in-between genome as Dictionaries, re-encoded it, applied the palette twice when a theme
  blend ran alongside, and restyled the whole wrist menu each time; on the headset that was
  most of a 12-15 ms `proc_ms`. The morph is now decomposed once at its start and sampled
  into a reused flat buffer, the palette is applied at most once a frame, the menu restyles
  at most every 100 ms (the last colour always lands), and the morph finishes on the
  authored genome rather than an interpolated copy. `tools/morph_cost.sh` times it and
  checks the new path encodes the same 224 floats as the old one.
- Changing DETAIL, entering GROUND, ENTER or the marcher no longer throws a burst of
  "All textures in a framebuffer should be the same size" errors. The eye buffer size is
  now committed between frames, so the render buffers and the OpenXR swapchains agree.
- Passthrough works in builds made from a git worktree. The Meta vendors plugin is
  gitignored, so those APKs shipped without alpha blend and every passthrough request was
  refused; `tools/build.sh` now copies the plugin from the main checkout or stops. The
  refusal log line prints the offered blend modes.
- The wrist menu opens on its cards. A fresh panel read as already zoomed into a card,
  so the cards faded out and an empty level showed.
- The wrist menu no longer goes blank for good a few seconds after opening a card. The
  zoom pivot compounded every frame until it overflowed to NaN, which hid the cards in
  every mode until restart.
- The menu's back plane keeps one swapchain. It used to create a new one on every redraw,
  several a second while the panel was up.
- The first-launch help card is now hidden the moment the session loses focus, as the
  wrist menu already was; an open card drew over the Quest system menu.
- Grip in GROUND no longer drags the hidden flame along with the field, so the flame
  comes back where it was left.
- Scrubbing a wrist-menu dial with the right stick in GROUND no longer also turns the
  terrain.
- A trigger pulled with the ray on the wrist panel but between tiles is swallowed, rather
  than stepping the gallery behind the panel.

### Added
- **COUNT: up to 500 trees.** A slider on TREE's MAKE card with five steps, 30, 60, 120, 250
  and 500 (`STEPS` in `forest.gd`). It starts at 30, which sows exactly the avenue and grove
  it always did; moving it sows the layout on show again at the new size.
  - The avenue gains rows behind the first, 2.6 m further out each and looser (5.35 m, 7.95 m
    and on), then length: 60 is two rows a side to 50 m, 120 three to 70 m, 250 four to 108 m,
    500 six to 144 m. Along a row trunks stay 3-4 m apart, so crowns keep clear and the closest
    two trunks anywhere measured 1.76 m at 500. WALK's pool and its sprouting distance grow
    with the length (516 trees sprouting at 72 m at 500). The grove grows outward at the same
    density, 16 to 90 trees: the default copse exactly as before, with the extra trees rim-high
    saplings around it, kept 0.6 m in front of you.
  - Builds left the main thread. `FractalTree.compute()` is pure and runs on the worker pool
    (16 handed over a frame); the main thread only uploads a finished buffer, one a frame.
    From 250 up, a species' trees share six library shapes, so the 500 avenue computes 78
    shapes once (167 ms wall on the pool) and the walk computes none. A sowing makes the two
    rows by the path on the press (0.8 ms at 500, 1.2 ms for the walk's pool; all 500 at once
    was 5 ms) and one row a frame after; removed trees are freed 48 a frame.
  - From 120 up, the 40 trees largest on screen are drawn whole and every other avenue tree goes
    to a far batch (`far_forest.gd`): per species one branch MultiMesh and one leaf
    MultiMesh, each tree's trunk and first whole levels and a sample of its leaves (drawn
    larger to keep LOD 3's glow) composed into the avenue's frame once. Growth, colour by
    height, palette phase and per-tree hue ride in the instance, so the wave still rolls out
    through the far trees. At most 26 draws for 448 far trees. A tree crossing the line moves
    in a frame, and a frame spends at most 1 ms placing trees.
  - The instance budget starts higher at the bigger steps (28k, 32k, 40k, 48k; ceilings up to
    64k) and the governor still pulls it down on a hot GPU. A forest tick now writes a tree's
    uniforms only when it moved or is still growing.
  - Measured on an Apple M1 Pro, mono 1280x800, standing avenue grown, `avenue_shot.sh`
    (main script per frame avg/max; the forest's own tick max; instances drawn of the budget;
    draws counted from the scene; triangles in view): 30: 0.35/1.37 ms, 0.46 ms, 16.9k of 24k,
    58 draws, 128k tris. 60: 0.39/1.97, 0.58, 27.9k of 28k, 110, 215k. 120: 0.45/2.44, 1.86,
    32.0k of 32k, 106, 189k. 250: 0.51/3.60, 2.70, 39.9k of 40k, 106, 246k. 500: 0.62/4.81,
    1.91, 47.9k of 48k, 106, 292k; walking at 500: 1.08/2.57 ms, forest 2.16 ms. One frame in
    2,862 at 500 passed 4 ms of script, none at any other step. The Mac was shared with other
    work throughout (load average 6-15). None of this is a headset number; the guess is the
    Quest at 2-3x the Mac's script time, 60 and 120 probably safe, 250 and 500 try it and see.
- **LINES: a bulb as stacked contour rings (spike, T-49).** A LINES tile on BULB > LOOK
  steps off / 24 / 48 / 96 rings. Each particle snaps to the nearest of that many horizontal
  planes and Newton-projects inside it, so the shell becomes a stack of closed rings, like a
  topographic model. The rings are cut from the bulb inflated by 0.3 of the ring spacing,
  which rounds off crinkles finer than the rings can show: cut from the true surface they
  read as worms from every angle but side-on. Each splat is drawn as a thin stroke along its
  ring, coloured by height, with back faces faded so the far side does not show through the
  gaps. Same 147k particles, bake and sort; at 48 rings the splats rasterise about a fifth of
  the pixels they do as a shell. Not yet seen on the headset. `godot/tools/line_shot.sh`
  renders LINES against splats from three angles and dumps the particles for
  `godot/tools/line_check.py` (ring closure and a fill model).
- **TREE avenues.** Two new entries in TREE's MAKE card, beside SOW. AVENUE sows two rows
  of trees from your feet to 50 m down the way you face, 2.5-3 m either side of the path
  and 3-4 m apart. They sprout as a wave rolling away from you, and each crown's colour
  steps along the theme with distance, so a colour wave rolls down the rows too. The hero
  steps out of the path; SOW brings it and the grove back. MIX picks the species: the
  mixed bag, or the SPECIES tile's one kind for the whole avenue ("sakura rows").
  WALK makes the avenue endless: hold either trigger and it glides toward you at 1.0 m/s,
  easing in and out over a second, level and straight, and letting go stops it.
  You never move; the rows do. Trees sprout as they come within 25 m, wither once they
  are behind you, and by 5 m behind they are moved to the far end and regrown. A pool of
  30 trees is built once when WALK starts and never rebuilt, so the walk itself adds no
  build cost. A tunnel vignette darkens the edges of the view while you glide and clears
  when you stop (`scripts/xr/comfort_vignette.gd`, written so another mode can reuse it).
  WALK off keeps the avenue where you stopped and lets its far end grow in. On the
  desktop, G stands in for the held trigger. `godot/tools/avenue_shot.sh` checks and
  shoots both from the viewer's position.
- **IFS DIVE: fly into a copy of the sculpture, for ever.** Turn DIVE on (MAKE card) and hold
  either trigger: the sculpture swells slowly about a still point near where you look until
  the copy you were looking at is the size and in the place the hero was, then that copy
  becomes the hero and the next step begins inside it. Each step is a pure radial expansion
  with no turn, eased in and out over half a second, at 0.12 octaves a second (a FRAMES step
  takes about 13 s). The frames being left behind darken and dissolve in the first 40% of
  the step; the copy's own frames glide from their colours as a child to their colours as the
  hero, so the re-root changes nothing on screen. No rebuild during a step: the motion is the
  grab target's transform, the dissolve a flag written once into the hero's buffer, the
  re-root a transform swap, and only the new deepest generation grows in. The echoes stay put
  as the fixed reference. A grip mid-step carries the step with your hand; any edit, SHAPE,
  DETAIL or MOTION press puts the step back; DEPTH returns to 1x, because a stretched
  sculpture is not a copy of its children. RESET puts the pose back.
- **IFS SIZE room: stand inside the sculpture.** The LOOK card's SIZE tile switches between
  the tabletop and room size, where the sculpture's centre (its clearest point, checked per
  preset) sits at your eyes and its lowest beam on the floor, about 3.2 m across for a
  standing eye and never under 2.4 m. Room size and the dive draw with a second shader that cuts away any
  beam within 0.3 m of the eye, so nothing passes through your head; the tabletop shader is
  unchanged and pays nothing for it.
- **IFS LAYOUT family: echoes where the sculpture's own maps put its relatives.** The LOOK
  card's LAYOUT tile switches the echoes from the seeded scatter to the hero's family: its
  siblings in its parent, its parent's siblings in the grandparent, up to an ancestor about
  twenty times the hero, with each ancestor's own frame drawn dim around them. The room is
  then literally the next generations out, and in room size you stand in one corner of
  something tens of metres across. The layout keeps the echo comfort rules (HEAD_CLEAR, the
  sight cone, nothing underfoot) and family echoes hold still. Switching LAYOUT, or changing
  SHAPE while on family, folds the echoes away and grows the new layout back. `godot/tools/ifs_family_shot.sh`
  captures all three; `godot/tools/ifs_check.sh` checks the family is exact to the maps, the
  dive lands to a micron and never rebuilds, and room size starts clear of the clip sphere.
- **The flame at scale: GALAXY, ECHOES and a flame SKY.** Three tiles on FLAME's SCENE card,
  and SKY on the SCENE card in every mode (so IFS and GROUND now have a SCENE card).
  - **GALAXY** grows the living flame round you over 8 s, to an RMS radius of 6 m (about
    24 m across) with its centre 3 m ahead and 0.4 m below the eyes, so the dense middle is
    never at the head. Spin and drift go off on the way in and come back on the way out
    (a spin turned back on inside runs at a quarter rate, level), points within 0.6 m of the
    eye fade out, and per-point brightness rises to at least 0.12, because from inside the
    same particles cover three times the screen. Press again to shrink back to arm's length
    over the same 8 s; X or CENTRE puts it back at once; a grip takes over mid-grow.
  - **ECHOES** (off, four, eight) hangs copies of the living flame round the room, lanterns
    3 m out to giants 20-40 m out, under the IFS echoes' comfort rules: 1.2 m clear of the
    head, clear of the floor, out of a 28 degree cone round the line to the hero, and still.
    Each echo is the hero's own point material on a smaller vertex buffer, reading a
    block-strided sample of the live particles, so morphs and palettes reach every echo for
    free. All echoes together draw at most 262,144 points, a quarter of the hero's 1.05M;
    one out of view is culled. They hide with the flame (bulb, splats, other modes, GALAXY).
  - **TO SKY** bakes the flame on show into a 2560x1280 HDR equirect, seen from the flame's
    own centre, and **SKY** hangs it behind GROUND, TREE and IFS (not FLAME, not BULB, and
    passthrough wins). The bake runs 65,536 walkers through the unchanged `chaos.glsl`,
    splats 24M samples by direction over about 200 frames, then resolves them with flam3
    log-density, the curve the live flame on Quest never gets. Static once baked, it fades
    in over 2 s. It is compute on the RenderingDevice with no viewport or camera, so the XR
    stereo camera cannot pick it up: the job `renderer.xr.enabled` did in the web build.
  - Desktop cost, three runs on an Apple M1 Pro through MoltenVK, mono 1280x800
    (`tools/flame_scale_cost.sh`; under Metal neither GPU timer reports anything): hero draw
    2.2 / 3.3-3.4 / 4.1-4.5 ms at 629K / 1.05M / 1.47M points, so linear in points; ECHOES
    0 to +0.3 ms, inside the run-to-run noise of about 0.3 ms; GALAXY 2.8-3.1 ms against the
    hero's 3.3-3.4 from the same particles; the bake 0.3-0.6 ms of GPU a frame for 198 frames,
    plus two one-time frames of 10-15 ms; the sky in steady state inside the noise. None of
    this is a headset number. Guesses from README phase 2, which found the Quest's point draw
    vertex-bound: echoes add about a quarter of the hero's draw (their share of its points),
    GALAXY draws about what the hero does, and the bake adds 3-5 ms a frame for about 3 s.
    Shots and checks: `tools/flame_scale_shot.sh`.
- **TREE grows a forest.** Entering TREE sows a grove of 16 trees around the hero's trunk,
  0.75-1.6 m out, tall inside and knee-high at the rim, sprouting one after another from
  the hero outward over about 15 s. Thirteen species now, on the SHAPE tile and in the
  grove: oak, pine, willow, coral, birch, poplar, palm, acacia, sakura, baobab, spiral,
  crystal, thorn. The generator learned a curving bare trunk (palm, baobab), pinnate
  fronds (palm), a tilt that widens toward the crown (acacia), kinks (thorn, sakura), a
  fixed per-level turn (spiral at the golden angle, crystal at sixty degrees) and a leader
  on every branch (spiral). Each species has its own leaf outline (disc, five-petal
  blossom, needle star, sparkle), colour pulled from the theme toward its own, bark tint
  and growth time, and every forest tree varies its angles, height, twist and colour by
  seed. Every 45 s or so one grove tree withers back into the ground and a seedling of
  another species takes root elsewhere in the ring. The planting ring names the species
  the trigger will grow, in its colour, and each pull draws the next from a shuffled bag
  (`_toggle_plant_mix()` plants the SHAPE species instead). CLEAR empties the forest;
  REGROW, or entering TREE, sows a new grove into an empty one. The four original
  species build the same geometry byte for byte; oak keeps its colours exactly, while
  pine, willow and coral now lean toward their own.
- **The forest fits a budget it measures.** Grove trees are capped at 450-1,400 branches
  by thinning their outermost level evenly, and built one per frame just before they
  sprout. A LOD drops outer twig levels and a share of the leaves, largest-on-screen
  first, against an instance budget that shrinks when the GPU passes 85% of the frame
  and grows back under 65%, so thermal throttling thins the far trees instead of the
  frame rate. The `[perf]` line carries `forest_vis=` and `budget=`.
- **The echoes live their own lives.** Each echo now spins, wanders, swells, drifts along
  the palette and every few minutes swaps shape, folding back into its parents and growing
  another preset from the root, each on its own seeded clock. All of it runs in the IFS
  vertex shader off one `echo_t` uniform, so the CPU writes nothing per echo per frame.
  Placement charges every echo for its full motion reach, so the head, floor, sight-cone
  and overlap rules hold at every moment. The ladder is now few, many, lots, swarm, host
  (16/40/96/192/288) and opens on LOTS. MOTION off freezes the echoes too.

### Changed
- **IFS edits land in place.** Release, UNDO, cancel and the DETAIL and DEPTH steps no
  longer collapse and regrow the sculpture and every echo; a step that adds a generation
  grows only that one. Breathing rebuilds every second frame (527 to 248 us a tick on the
  Mac), and the echo layout is cached, so a recentre at 288 echoes costs 1.2 ms.
- **The `[perf]` line splits script, render CPU and GPU time.** `cpu_ms` was
  `Performance.TIME_PROCESS`, which in Godot 4.7.2 also wraps the render sync and draw,
  fence waits included, so a GPU-bound frame read as CPU. It is renamed `loop_max_ms`, and
  `proc_ms`/`proc_max_ms` (main.gd's `_process` timed end to end) and `rcpu_ms` (the
  render thread's measured CPU) join it. The frozen `soak.sh` prefix is unchanged.
- The wrist footer and the IFS frame and triangle counts show only in debug builds.
- **The ambient spin turns the hero on its own trunk; the forest stands still.** Spinning
  the cloud orbited every planted tree around the hero and swept trunks through the viewer.
  Wind now crosses a grove as one gust, reaching each tree a little later the further
  downwind it stands, and a planted tree no longer gets its own wind direction from its yaw.
- Tree branches are 12 triangles, not 24: the cylinder's middle ring bent each segment
  under wind by well under a millimetre. Pine's hero drops from 496k to 263k triangles.
- **The ground zooms 512 times deeper: 8.4e6x, up from 16,384x.** `STAGE_MAX` goes from
  13 to 22, which is where df32 itself runs out: at stage 22 every escape-time family stays
  within 0.11 of a texel of a 64-bit reference on four spots each, and at stage 23 Buffalo
  and Celtic are 0.6-0.9 out. Julia is the soft spot, 0.23-0.38 of a texel at stage 22,
  on texels whose count changes when the point moves by df32's own rounding, so it reads
  as grain rather than blocks. Getting there took two fixes the old range never needed.
  The viewer's position was a `Vector2`, which in Godot is float32: at stage 22 its step
  is seven metres of floor and a centimetre's walk did not move it at all, so it is now two
  64-bit floats. And absolute texel indices pass int32 around stage 16, so every stored
  window and queued tile now counts from an anchor near the viewer, placed on a grid that
  keeps each texel's torus slot, so re-anchoring re-labels the stack and never recomputes
  it. `tools/orbit_check.sh` gains DEEPCHECK for all of this, with controls: a metre's
  walk at stage 22 moves a metre (float32: 0 m), and zooming the whole range out and back
  keeps every stored window on its fractal point to 2e-8 of a texel.
- **Iterations rise with depth.** Deep spots need far more than the default 256: at the
  seahorse valley the whole floor is "inside" and black from stage 16. From stage 10 the
  fill runs at least 512, doubling every three stages to 4096 at stage 19; ITER still
  raises it further, and the tile reads "2048 deep" when the floor is what is running.
  Shallower than stage 10 nothing changes.
- **ITER 4096 keeps its fractions.** The ground's level textures stored the smooth
  iteration count as a half float, which past 2048 is two counts apart, so every count
  above 2048 lost the fraction that the terraces, contour lines and grain are drawn from.
  Each texel is now four packed 16-bit uints, the count as a whole float32, the distance
  as a half, the texture as 15 bits and the inside flag as one. Still 8 bytes a texel, so
  the stack is the same 72 MiB (288 MiB on RENDER) where RGBA32F would have doubled it.
  `tools/ground_check.sh` measures it: of the texels counting between 2048 and 4096 whose
  fraction is well defined, 99.6% now store within 0.05 of the 64-bit count, against 2.2%
  through a half float.
- **Deep zoom on the ground stays sharp past 1000x.** Each texel's fractal coordinate used
  to be its absolute texel index times the texel size in float32, and past about 1000x
  neighbouring texels landed on the same number: 2x2 blocks at 2048x, and at 8192x
  float32 got between 3% and 53% of a boundary patch's texels right, by family. Deep levels now iterate in two-float
  (df32) arithmetic, about 46 bits against 24, with the fractal origin handed over as
  hi/lo pairs worked out in 64-bit GDScript. The df32 variant is a separate compiled
  version of `ground.glsl`, chosen per dispatch only when a rect's coordinate over its
  texel size passes 2^22, one zoom stage before float32 starts pairing neighbours, so the
  float32 fill at shallow zoom is the same shader and measured the same (4.7 ms against
  4.9 ms for a 1024x1024 fill on the desktop). All eight families and Julia are checked
  against a 64-bit CPU port by the new `tools/ground_check.sh`: at 1.3e5x df32 is within
  0.05 of a texel on every family (0.14 on the Julia patch), where float32 is 1.4 to 34
  texels out. The fill charges a df32 texel as three float32 ones against its per-frame
  budget, raises that charge if a deep fill still overruns with the budget at its floor,
  and fills thin df32 strips as 16-row blocks so a workgroup is not mostly idle.
  `tools/ground_deep_shot.sh` captures a boundary spot at any stage for a before and after.
- **ECHOES reaches further.** MANY (40) now opens by default, a new LOTS rung places 96, and
  the largest echoes grow to about nine times the sculpture, 25 to 40 metres out, so the far
  room reads as scenery rather than more of the same small copies. Each rung still adds
  echoes around the smaller one without moving any.
- **ECHOES fills the room with the sculpture.** A new tile in IFS mode (few, many, off; few
  by default) scatters 16 or 40 view-only copies of the sculpture around and above you,
  anchored where the mode opened or last recentred, so a grab moves the one on the table and
  leaves the room put. Their widths follow a power law from 0.2x to 2x the sculpture, a few
  large ones further out among many small ones nearer in, so the room reads as one more
  generation of the same fractal. Each echo is a prefix of the sculpture's own instance
  buffer, written by the same rebuild, drawn with the same seed mesh and the same material,
  so every edit, breath, morph and palette change reaches all of them at no extra cost. An
  echo draws at most two generations whatever DETAIL is at: 616 frames for all 40 on FRAMES,
  1,096 on STAR, next to the 585 or more the sculpture draws itself. A per-echo palette
  offset moves colour outward through the room and far echoes are dimmer. Nothing comes
  within 1.2 m of your head or 0.3 m of the floor, and nothing sits in the line to the
  sculpture.
- **The IFS sculpture is alive.** It had five shapes and none of them did anything, which
  next to the tree's growth and the flame's drift made it read as a still life. Three things
  move now. The palette drifts through the whole sculpture, one full traverse every 50
  seconds, from a ramp texture the shader samples at a mix of recursion level and radial
  distance, so a frame's colour says both how deep it is and how far out it sits. Every full
  rebuild grows in: each generation scales up out of its parent's origin over 0.6 s,
  staggered 0.18 s per level and a little further for the outermost frames, so the structure
  unfolds from the middle rather than appearing. MOTION breathes it, the contraction over a
  30 second cycle and the twist turning a full circle every 60, both of which compound with
  every generation so the visible movement is in the outer frames. Breathing is an offset
  applied when the geometry is built and never written to the rule, so MOTION off is the
  shape you banked, to the byte; a captured handle stops the clock dead rather than fighting
  your hand. The colour and the grow-in are shader uniforms over a still buffer and cost
  nothing per frame. Breathing rebuilds, but at the rung a drag already rebuilds at, which
  measured 0.48 ms for 585 frames and 0.13 ms for 157 on the desktop.
- **SHAPE morphs between sculptures instead of cutting.** Stepping SHAPE, or A and B,
  interpolates the contraction, the offset and the twist of every child map from the rule you
  are on to the rule you are going to, over two seconds, and lands on the new preset's own
  table entry byte for byte. Where the two rules have different numbers of children the
  shorter one repeats its last map, so the branching factor is the destination's from the
  first frame. Where the seed frame differs, cube to tetrahedron, the two cross-fade. Stepping again part way through retargets from
  the shape as it is rather than snapping back to where it set off. The mirrors, the depth
  and the undo still reset the instant you step, because those are yours and fading them for
  two seconds would read as lag.
- **`shaders/ifs.gdshader`.** The frames were drawn by an unshaded StandardMaterial3D tinted
  per instance; they now have their own spatial shader, which is what makes the colour and
  the grow-in free. The axis shade moved out of vertex colour into the UV, because a
  MultiMesh multiplies the instance colour into the vertex one and the instance colour is
  carrying the parent origin the grow-in grows out of.
- **Five sculptures in IFS instead of one.** SHAPE steps FRAMES, TETRA, STAR, CROSS and
  TWIST, and so do A and B. FRAMES is the rule that was already there, unchanged to the
  bit. TETRA and CROSS are built from tetrahedron frames, STAR from octahedron frames,
  TWIST from cube frames with a 34 degree turn folded into each child so the corner chains
  spiral. Every preset carries its own opening rung, so each one arrives between 585 and
  1,885 frames whatever its branching factor. Changing shape resets the mirrors, the depth
  and the undo the way RESET does, and deliberately leaves the tabletop pose alone: where
  you put the sculpture is yours, not the preset's. The two mirror planes still apply on
  top of every preset, so all five are sculptable by the same two handles.
- **Back-face culling is on for the IFS.** IFS-1 measured no visible difference from it,
  and the measurement holds: the frames are closed beams shaded by axis rather than by
  facing, so a mirrored frame drawing its far faces looks like the same frame. Culling now
  saves that fill. `ifs_check.sh` grew a winding check with a reversed-triangle control,
  because a wrong winding is invisible until culling is on and then deletes half the shape.
- **Sculpting the IFS by hand.** EDIT puts up two outlined mirror-plane guides, PLANE A with
  a continuous border and PLANE B with a dashed one, plus a labelled ring on the front and
  back of the sculpture. Point or reach at a grab target, hold the trigger, and the plane
  translates along its normal with your hand and turns with your wrist, clamped to 0.3
  construction units of offset and 30 degrees of tilt. The rings stretch the shape front to
  back about its own centre, between 0.08x and 2x. The geometry rebuilds on every frame of a
  drag; detail 4 previews at detail 3 and rebuilds at 4 on release, because a detail-4 rebuild
  measured 15 ms on the Quest, more than a frame. UNDO is one step back to where the last completed edit started, and RESET clears it.
  Only one handle is edited at a time and the second controller is ignored while it is held.
- **Input ownership is resolved once per frame**, in this order: lost focus or tracking, the
  help card, the wrist menu, a captured edit, a new handle pick, then world grab. The editor
  pass runs before `WorldGrab.update`, so an edit that starts this frame suspends the grab in
  the same frame rather than a frame late, and the trigger it took cannot also step a preset
  or activate a tile. Losing tracking, losing focus, hovering a wrist tile or changing mode
  all cancel an unfinished edit, put the parameters back to where the drag started, and
  require the trigger to be released before anything can be captured again.
- **A fifth mode: IFS.** A finite assembly of mirrored cube frames arrives 0.6 m wide,
  0.8 m in front of you, and stays put. Two mirror planes and a pair of contracting corner
  maps generate eight children per level; DETAIL steps the recursion 1 to 4 (9 to 4,681
  frames), DEPTH stretches the result front to back without changing the count, and RESET
  returns both along with the tabletop pose. Grip moves it, two grips scale it. The
  particle cloud is hidden and, more to the point, not dispatched: `ifs_mode` returns
  before the chaos game, before `_sync_iteration()` and before the bulb clock, and the
  ambient spin is off because a shape you are about to reach into has to hold still.
  Sculpting the planes is the next milestone; the triggers do nothing here yet.
- **`ifs_mode_shot.sh`, an integration check for the mode rather than the geometry.** It
  drives the real main scene and asserts what a capture cannot show: that the cloud's
  dispatch counter really stops (with flame mode as the control, because a zero from a
  counter that never moves is not evidence), that the trigger cannot walk the flame
  gallery from IFS, that the sculpture measures 0.6 m across with its near face half a
  metre from the eyes, and that flame/tree, bulb and ground all come back with their own
  settings after a trip through IFS.
- **`WorldGrab.suspended`.** Set it and `update()` drops the grabbing set and stops moving
  the target; clear it and the next frame recaptures from the current pose, so a still-held
  grip does not snap the world by however far the hand travelled. Nothing uses it yet.
  `ifs_check.sh` exercises the whole path through a registered fake XR controller tracker.
- **Eight escape-time families on the ground, not one.** SET now cycles Mandelbrot,
  Burning Ship, Tricorn, Celtic, Perpendicular, Buffalo, Cubic and Quartic, and JULIA
  toggles the z0/c swap on whichever of them is showing, so all sixteen are reachable.
  Everything past Mandelbrot folds the plane with an abs or a conjugate before squaring,
  so there is no true derivative: the folded value goes through the quadratic derivative
  anyway, which is what every published Burning Ship distance estimate does. It is right
  away from the fold lines and only feeds the `ridges` relief mode. The smooth iteration
  count that drives the colour is exact for all eight, including the base change for the
  higher powers (a cubic triples |z| per step, and subtracting a base-2 log from it puts
  a visible stair in every colour band).
- **`ground_shot.sh` sweeps all eight families and measures each one.** It is the only
  thing in the repo that compiles and runs `ground.glsl` at all: `shader_check.sh` handles
  spatial `.gdshader` files only, so until now a broken ground compute shader would have
  reached the headset unchecked.

### Fixed
- **BULB, GROUND, FLAME no longer brings the flame back as a frozen ball of seeds.** The
  settle countdown ran down in ground, tree and IFS, which never iterate the cloud.
- **A bulb switch measures and bakes the new bulb, not the last one.** A source
  generation now tags each measurement and bake; one that describes the previous source is
  dropped, and the bake bins against the target framing rather than the eased one.
- **A frozen or baked bulb holds no raw seeds.** Reseeding stops for the last frames of
  the settle and through the bake, as the flame's settle already did.
- **A bulb load keeps the chosen colour theme** instead of showing its own palette under
  the theme's swatch.
- **Bulb splats are the size SPLAT and COVERAGE ask for.** Surface-aligned splats took the
  cloud's scale twice, so at the 0.55 toy scale they drew at 0.55x.
- **The cloud stops simulating under the marcher.** With SURFACE on, a settled bulb
  freezes and a pending bake waits until the particles are shown again.
- **The quaternion DE reads 0 at the origin** in `march.gdshader` and `bulb.glsl`, as
  `BulbSource.de` already did, instead of inf or NaN. `de_check` samples the origin now.
- **The godot/tools harnesses report a pass as a pass.** Their EXIT trap's `kill` of an
  already-reaped watchdog failed under `set -e` in macOS bash 3.2 and turned exit 0 into 1.
- **No more flashes of the wrong terrain while zooming or walking on the ground.** The
  shader trusted every level's whole window, but a pan strip or a level a zoom step had
  just made sat queued for the fill with its slots still holding texels from the far side
  of the window or another scale, and the finest levels, the ones at your feet, were
  filled last. Worst of all, crossing one of the iteration floor's steps (stages 10, 13,
  16, 19, 22) rebuilt every level, and with nothing marked complete the floor drew the
  coarsest level mid-fill. The host now hands the shader each level's filled rectangle and
  the shader steps up to the next coarser filled level where the one it wants is still
  queued: a patch a level blurrier for a moment, never one of somewhere else. Windows
  re-centre at half the old slack, so a new strip starts 24 texels beyond reach instead of
  at it. An iteration step refills in place behind the old picture instead of rebuilding.
  `tools/ground_fill.sh` poisons every queued slot and paints any pixel that reads one:
  at a Quest-like fill rate the old code showed them in 168 of 216 frames of a walk at
  ITER 4096 and on the whole floor across a zoom's iteration step; now in none.
- **The fill aims for 2 ms of GPU a frame, down from 3.5.** Ground mode drew in 12.4-12.8
  ms of a 13.9 ms frame with the fill idle, so 3.5 ms more had nowhere to go.
- **The orbit trace follows the hand anywhere and at any depth.** Its culling box sat
  round the room's origin, so pointing more than a metre or so away hid it, and the point
  under the hand went through a float32 `Vector2`, a metre and a half of floor a step at
  stage 18.
- **Julia seeds keep 64 bits**, so "Julia here" at depth seeds from where you stand
  rather than from the nearest float32. Leaving ground mode with a grip held no longer
  drags the next visit's fresh ground by the hand's travel in between.
- **The selftest's ground check reads the packed level format.** It still decoded four
  half floats after the stack moved to packed 16-bit uints, and failed on an inside
  texel's distance sentinel (-40) as if it were the inside flag. The fill was right.
- **The ground fill no longer runs away on a Mac.** Metal hands back GPU timestamps that
  are all zero, the fill read that as free and grew its budget to 2M texels a frame, and
  deep df32 fills at ITER 4096 stalled the GPU long enough to drop fences and leave garbage
  tiles. A zero-width timestamp is now no reading, and without one the budget holds where
  it starts. The Quest returns real timestamps and is unaffected.
- **Ground lighting follows the map through a twist.** The relief normal was built along the
  fractal's axes and never turned back to the world's, so after a rotation the hillshade and
  highlights turned with the terrain against a fixed light. It also no longer jumps in a
  ring where the detail level changes: the normal fades to the next level's over the last
  quarter before the switch.
- **The cubic and quartic grounds have their orbit texture.** It bounded |z| with a square
  for every family, which pinned it flat on the two higher powers.
- **Marched bulb edges no longer light wrongly.** The surface normal read screen-space
  derivatives after a discard, which leaves them undefined beside a missed pixel.
- **The pine's trunk is one trunk.** Each trunk segment tapered to half the radius the
  next one started at, so it read as stacked cones. Branch and leaf flutter now follow
  position rather than branch, so joints stay joined in the wind.
- Smaller maths: Julia-mode distance estimates no longer add a derivative term that only a
  point-as-c set has (no current preset was affected), the splat footprint no longer points
  45 degrees off when its covariance is nearly diagonal, and the desktop tone map accepts
  only the colour buffer format it can actually bind.
- **The displaced ground no longer bobs as you look around.** With HEIGHT above 0 the bumps
  rose and fell with every turn of the head. Turning moves the eye as well as pointing it,
  about 9 cm round the neck, and the ground followed the eye in two ways: the floor
  reference re-levelled the whole field to the height under wherever the eye had got to,
  and each vertex picked the level it sampled its height from by distance from the eye, so
  the same world point was resampled at another level after every glance. The floor
  reference now holds still until you have moved 30 cm from it, then follows as before,
  and the displaced height picks its level by distance from that reference, half a level
  coarser than the mesh spacing. Measured with a fixed camera painting the displaced height
  (`tools/ground_turn.sh`), a turn about the neck moved the surface 9-21 mm on average
  before (up to 50 mm once the old reference lag settled) and 2-3 mm after; turning with the eye on the pivot moves nothing, before
  or after. The tallest single-texel spikes along the filaments come out lower, since a
  field that holds still cannot carry detail finer than the mesh; the lit relief still
  shows every texel.
- **A SHAPE morph runs through to the new sculpture instead of reloading it.** Landing called a
  full rebuild, and every full rebuild restarts the grow-in, so the shape that had just
  arrived collapsed into its parents and regrew over about a second: in a capture the lit
  pixels dropped from ~4800 to 0 on the landing frame. The seed frame also swapped at the
  halfway point in a single frame. Now the two seed frames cross-fade for the whole morph,
  the outgoing one shrinking into each frame's centre while the incoming one grows, and the
  landing rebuilds without a grow-in. A morph that animates at a shallower rung than it lands
  on (anything into or out of STAR) grows in only the generation it adds, out of the frames
  already there, and the palette no longer jumps a third of a turn when the rung changes: a
  shader gain holds each frame's colour and eases to the new normalisation over half a
  second. The preset step also no longer draws one frame at the full rung before the morph
  takes over.
- **The Mandelbox cloud is no longer mostly reseeded to noise.** Raising the Mandelbox bailout
  to 1e4 for the marcher also moved the escape flag that decides whether a particle is
  interior, and shell points rarely reach |z|=100 in ten folds; 74-90% of the cloud was
  reset to random ball points every update. The flag keeps the old threshold of 36 while
  the distance keeps the far bailout.
- **A flame loaded after a bulb no longer stays a ball of seeds.** With the default frozen
  stability it never got a converge window, so it never iterated.
- **Entering bulb mode no longer stalls.** It built the splat index at the flame's million-
  plus count before shrinking to the bulb's 147K; the count now shrinks first, and the
  index is grown once and sliced rather than rebuilt per count change.
- **A frozen flame no longer keeps half-converged dust.** The last five settle frames
  reseed nothing, so every point that gets frozen has had at least twenty iterations
  (native and web).
- **Bulbs are hand-sized as intended.** BULB_TOY_SCALE was overwritten by the recenter that
  followed it and had never applied.
- **ORBIT follows the ground's formula.** It always traced z^2+c, wrong for seven of the
  eight families.
- Smaller state fixes: a bulb's framing is no longer cached under the selected flame preset;
  a bake no longer reads a density grid a measure pass re-binned mid-bake, and no longer
  survives a source change; a button held while the help card closes no longer fires; and
  `soak.sh` no longer dies on a generated flame's name.
- **Less per-frame work across modes.** A morph or theme blend recolours only what is on
  screen (it used to restyle every tree, the ground, the orbit and the folded wrist panel
  every frame); the IFS sculpture stops reallocating its instance buffer twice a frame
  while breathing; a hidden particle cloud (under the marcher, ground, tree or IFS) skips
  its depth sort; RENDER's 302MB ground stack is released on leaving ground mode; bulb
  projection takes four distance evaluations per step instead of five; ground relief
  reuses its centre texels instead of fetching them twice. Button edges, the hidden HUD
  and the sort's push constants no longer allocate every frame.
- The staggered chaos and bulb dispatches no longer update up to 255 particles of the
  next slab twice.
- **A and B are previous and next, in every mode.** They had been four unrelated tuning
  dials (particle count in flame, coverage in bulb, orbit toggle in ground, leaves in
  tree), so there was nothing to learn once. They now step the gallery the mode is of:
  the flame, the bulb, the terrain style, the tree species. Everything they used to do is
  still on the wrist menu, and the stick clicks took the toggles worth a thumb.
- **Tree species was on right-stick X with a 0.65 dead zone** when every other stick in
  the app uses 0.15, and it was gated off entirely whenever the wrist panel was showing.
  It read as a dead control. Species is on A/B now and right-stick X turns the grove, the
  same as it turns the cloud in every other mode.
- **The ground's filled interior is no longer invisible.** `inside_colour` was a fixed
  (0.03, 0.02, 0.05), near enough to black that in passthrough the set read as a hole
  punched in the room rather than as the solid it is. It now comes from the theme's
  darkest stop lifted toward the next one and floored, so it stays the darkest thing on
  the ground without being nothing.

### Changed
- **The eye-buffer DETAIL tile is hidden in IFS mode**, where DETAIL means a recursion
  rung. Two tiles reading DETAIL on one wrist panel is worse than losing the eye-buffer
  step in the one mode that draws a few hundred opaque instances, and the right menu
  button still steps it there.
- **The mode strip has five segments.** GROUND keeps its full label: the capture shows the
  strip fitting at 760 px with no wrap and no squeeze.
- **The distance stops shimmering.** The orbit texture and the specular are damped where
  the iteration bands crowd tighter than a pixel, measured as `fwidth` of the count,
  which is what the contour fade has always used. The first attempt derived it from
  `dFdx` of the level-0 texel offset instead; at grazing angles near the horizon that
  derivative runs away, the damping saturated everywhere at once, and the entire ground
  rendered as one flat plane. The comment in `ground.gdshader` says so, because the
  broken version looks more principled than the one that works.
- **Specular on the ground 0.25 -> 0.12.** Broad glossy patches read as wet rock.
- **The clipmap interpolates with smooth weights instead of linearly.** Close to your
  feet the pixel is finer than the finest texel that exists, and linearly mixing two
  escape counts draws the diamond facets that read as blockiness. The smooth weights
  carry no more information; they are just C1 at the texel boundaries, so the facet edges
  go. Both `sample_level` and `relief_heights` use them, or the normal and the colour
  disagree about where the surface is.

### Fixed
- **The trigger no longer walks the flame gallery behind your back in bulb mode.** Both
  triggers fell through to `_morph_to_preset`, which advanced `preset_idx` and set up a
  morph that `_tick_morph` then discarded because bulbs cannot morph. Nothing moved, so
  it looked like a dead button; leaving bulb mode then loaded whichever flame you had
  silently skipped to. They now step the bulb gallery, which is what the card says and
  what the wrist menu already did.

### Changed
- **The wrist panel is a dark instrument again.** The ground was a 45% tint of the
  palette and every value string was drawn in the accent, so a flame menu showed
  twenty-odd bright strings at the same volume and none of them told you anything.
  The panel and tiles are near-neutral with an 8-10% tint, values read in neutral ink,
  and the accent is spent only on the selected mode and whatever the ray is on. The
  palette still shows, in the ribbon under the title.
- **Selection and hover stopped looking identical.** Both were "accent border over a
  lifted fill", so pointing at GROUND made it look like the mode you were in and the
  mode you were actually in vanished. Selection is now a fill with a 3 px border;
  hover is an outline with a much smaller fill change. The 14 px glow behind every
  hovered and selected tile is gone: it bloomed across the panel and read as the whole
  thing lighting up rather than one control being pointed at.
- **Values and section headers are bigger** (16 -> 18 and 12 -> 13), paid for out of
  the gaps between rows rather than out of the tiles, because a tile's rectangle is its
  hit target.
- **The controls card matches the wrist panel.** Same Space Grotesk, same ink. It had
  been drawing in the system font on its own blue-grey palette.
- **The controls card tells the truth per mode.** Bulb had no branch at all and was
  showing the flame card with "Flame mode shown" under it. Ground and tree were being
  told their grips would "scale and fly through", which is the flame behaviour: ground
  grips drag and zoom the field, tree grips move the whole grove. "Pull either trigger
  to begin" now sits above the mode note instead of under it.
- **Tree canopies keep their leaves.** Leaf gain 0.6 -> 0.25 and the leaf colour spans
  the top three palette stops instead of the top two. Measured on a fixed forest and
  camera, white-clipped pixels fall from 3.4% of lit pixels to 0.2% while lit coverage
  falls only 6%: the clusters stop merging into flat white without the canopy going dim.
- **Branch colour runs smoothly from trunk to tip.** It was keyed to the integer
  recursion level, which drew the tree in hard bands of colour. It is now 70% normalised
  height and 30% level, computed from the undeformed, ungrown position so wind and
  growth cannot slide the palette along the trunk.
- **Trunks are visible against the void.** The darkest palette stop is near-black in most
  themes and the trunk sat on it under a 0.25 ambient floor, so canopies hung in mid-air.
  The stop is lifted 20% toward the next one.
- **Bulb splats are lit by their own normals.** The cloud already fetches a normal to
  orient each disc; using it for one diffuse term as well turns a uniformly bright mass
  into a solid with folds in it. World-space key, so the light stays with the scene
  through head movement and grab, and identical in both eyes. RGB only: silhouette,
  opacity and sort order are untouched. `splat_light = 0` restores the old look exactly.

### Added
- **A ring on the floor where the next tree will take root.** Drawn from exactly the hit
  `_plant_tree_at` would be given, under exactly the conditions the trigger plants under.
  At capacity the ring goes away and the wrist panel says `forest full · CLEAR to replant`.
- **The capture tools stopped lying.** `menu_shot` drove a hand-written fixture with three
  mode segments where the app has four and a tree-only CLEAR tile in the flame layout;
  every judgement made from those images was a judgement about the fixture. It now drives
  the real `main.tscn` through all four modes and three palettes, and fails when a visible
  tile's rectangle leaves the 760x980 panel. `card_shot` captures all four modes and fails
  when a drawn string is wider than the space it was given. Both prove their own check can
  fail before reporting a pass. The geometry check earned its keep immediately: the type-size
  increase above pushed PASSTHRU, HELP and EXIT 27 px off the bottom of the flame panel.

## [0.9.0] - 2026-09-12

The first release that is mostly the native Quest build. Web entries are unchanged in
substance; the version fields in `package.json` and `godot/export_presets.cfg` now move
together (the APK had sat at 0.1.0, build code 1, since the first export).

### Added
- **CI parses every GDScript and compiles every spatial shader** on push and PR, with a
  broken control in each step so a silent pass is impossible. The GPU self-test still needs a
  real RenderingDevice and stays a laptop step (`godot/tools/selftest.sh`).
- **Bulb mode opens as a toy.** Entry now puts the bulb hand-sized (0.55 m radius) just over a
  metre ahead and a little below the eyes instead of 2.1x around you. Sam: "a lot better when
  it's smaller and in front of the user, like something to be played with." Grab still scales it.
- **Marcher interior groundwork (desktop only).** `_enter_inside()` puts your head in the shape's
  roomiest hollow at walking scale, turned so the nearest wall is ahead, and switches to the
  raymarched surface. It is not on the headset menu: measured at 85-103 ms GPU per frame at 48
  steps on a 0.6x eye buffer (every pixel of both eyes marching), and full-res 96 steps faulted
  the GPU. It needs a quarter-res pass with reprojection before it is a feature. The hollows
  come from a CPU port of the five distance estimates
  (`BulbSource.de`, cross-checked against the shader's own code by `tools/de_check.sh`) and a
  dev tool, `tools/rooms.sh`, that precomputes each bulb's true extent and best enclosed room
  into `data/rooms.json`. The marcher now starts its rays at the measured extent (the seed
  bound of the scale-2 Mandelbox sat well inside it, which painted a ball of noise), walks out
  of solid when the head is in a wall, stops iterating below the pixel footprint, keeps its
  cover mesh inside the far plane at any scale, and has a 160-step SURFACE tier.
- **TREE mode: a fractal tree as real geometry.** A fourth segment on the mode strip. Oak,
  pine, willow and coral shapes from recursive branching into a MultiMesh of tapered
  cylinders, with glowing leaf discs at the tips; it grows from the base over six seconds and
  bends in one wind field by height, all in the shaders. SHAPE, DEPTH, WIND, LEAVES, SEED and
  REGROW tiles; the right trigger reseeds, the left regrows; grab, scale and SPIN apply as
  they do to the cloud. Takes the theme palette.
- **ORBIT (ground mode): the orbit of the point under your hand.** Point at the floor and
  the iteration z -> z^2 + c from that spot hangs in the air as a chain of beads, climbing a
  little per step: inside the set it circles and settles, outside it flies off to the bailout.
  Julia mode iterates from the point with the ground's constant. 64-bit on the CPU, so it
  stays honest past the texture's zoom limit. ORBIT tile to switch it off.

### Changed
- **Optimisation pass (native build), from the 2026-09-12 audit.** The splat mesh is four
  indexed corners per particle instead of six loose vertices, so the covariance build and eigen
  solve run a third fewer times (pixel-identical: diffed against a before render, inside
  run-to-run noise). The ground relief fetches one 4x4 texel block for the centre and the four
  gradient samples instead of five separate bilinears, 24 fetches down to 16 per pixel with
  relief on (pixel-identical, diffed with the trace off). The wrist menu re-reads its tile values
  at 8 Hz and on hover change instead of every frame, restyles mode tiles only when their state
  flips, and stops animating once folded. The orbit trace links are a MultiMesh of thin
  cylinders instead of an ImmediateMesh rebuilt every frame. The invisible HUD label no longer
  has its text built. A FOVEA tile (off, fixed 1, 2, 3) joins GLOW as a measurement instrument;
  the default stays off until the headset says otherwise.

### Fixed
- **Bulb mode refuses to start on an empty bulb list** instead of indexing it every frame.
- **DETAIL changed on the ground now survives leaving ground mode**; before, the flame's saved
  value was restored blindly.
- **A tracking dropout no longer fires a phantom press** when the hand comes back.
- **Tree depth +2 no longer degrades to a single strand**: the branch cap now truncates the
  deepest level evenly (breadth-first build).
- **The first-run card says which mode it describes** and names the four modes.
- **The perf log line only prints in debug builds.**
- **Cloud setup failures are loud.** Every compute pass (measure, density, bake, sort) records
  a message and stops setup, so a broken shader is a line on screen and in the self-test
  (`SELFTEST detail: measure.glsl failed to compile`) instead of a cascade of invalid-RID errors.
- **Dev tools**: every shot harness now clears its watchdog on any exit (a failed run used to
  leave a pkill that killed the next run four minutes later); `tools/soak.sh` parses the current
  perf line format (it had been producing a CSV of raw log lines under nine empty columns).
- **Web: ENTER MR failures show on the button** ("MR UNAVAILABLE") instead of a silent catch.
- **Web: missing assets return 404** instead of the flames page with a 200; the four pages are
  independent static entries, so the SPA fallback bought nothing and hid broken asset paths.
- **Web: the wrist menu and controls guide take the bulb's palette in bulb mode**; they wore an
  unseen flame's accent. A lost WebGL context now says so instead of freezing on the last frame.
  A failed splat sampler terminates its siblings. The dev server refuses to move off 5173 (the
  headset loop is `adb reverse` on that port). The zoom app's sway honours reduced motion and
  its controls legend passes AA contrast. `npm audit fix` cleared the six dev-only advisories.
- Removed dead code: `_cycle_mode`, `tone_on`.
- **Mandelbox distance estimate bailed out too early.** At |z| > 6 the estimate was not a
  lower bound (97% of sampled points had solid within the promised radius); it bails at
  |z| > 100 now in the compute shader, the marcher and the CPU port alike.
- **Ground mode in the native build: stand on the fractal.** MODE now cycles flame, bulb,
  ground. A Mandelbrot or Julia set is the floor and runs to the horizon: crisp at your feet,
  smooth in the distance, and the frame cost does not depend on zoom or iteration count. It is
  a GPU clipmap (eight 512-texel levels, each twice the scale of the last, all centred under
  you) filled by a compute port of the web zoomer's escape-time core, coloured Frax-style at
  sample time: palette (THEME and BANDS apply), FREQ, HUE, orbit TEXTURE, RELIEF (terraces from
  iteration count or ridges from distance, lit), SET (Mandelbrot or Julia), JULIA from here,
  ITER, HOME. Left stick walks, right stick zooms about your feet. Float32, so useful zoom ends
  around 1e5; perturbation is the follow-up. The self-test fills a stack and checks two points.

- **Ground mode: turning, grabbing, gliding, RENDER, and an honest status line.** Right stick X
  turns the world about you (Y still zooms), left stick walks. Grip drags the world with the hand
  and twists it with the wrist; two hands also zoom by their spread. Point a controller at the
  ground and pull the trigger to glide there. RENDER doubles the level size to 2048 and sets 4096
  iterations for a still that is sharp into the middle distance, and the menu status counts the
  fill in ("rendering 34%" until "sharp"). The menu title shows the set and zoom factor, and the
  flame's morph and drift pause while you are on the ground instead of ticking underneath.
- **Ground mode: sharper, deeper, bumpier, with a sky.** The finest texel is 1.5mm (was 3) with a
  ninth level to keep the horizon; ground mode runs the full eye buffer (DETAIL 1.0x on entry,
  restored on exit) since it draws in ~6ms; ITER goes to 4096 with the fill budget scaled by the
  count so deep settings sharpen over more frames instead of stalling one; relief normals come from
  neighbouring texels of the sampled level rather than screen derivatives, so slopes have
  per-texel detail that coarsens with distance like terrain, and a BUMP dial adds grain from the
  orbit texture; SKY mirrors the ground overhead at 3, 8 or 30m for the cost of one more plane.

### Changed
- **Native build: the self-inflicted stalls are gone.** A flame morph rebuilt the genome
  storage buffer and its uniform set every frame (`FlameSource.set_preset`); it now rewrites
  the buffer in place. Every bulb switch recompiled the compute pipeline; compiled shaders are
  now shared per path for the life of the process and a switch swaps the genome into the
  existing source. Every measurement, density and bake readback was a synchronous
  `buffer_get_data`, a full GPU drain each time; all three are `buffer_get_data_async` now.
  The wrist menu and controls card SubViewports rendered every frame whether shown or not;
  they sleep when hidden. A frozen cloud no longer dispatches an empty compute pass, and a
  converged framing no longer re-sends its uniforms every frame.
- **The fps guard no longer flinches at hitches.** It cut splat size on any single frame under
  24fps, so the stalls above (all CPU-side) made it shrink the cloud for three seconds after
  every bulb switch. It now needs six slow frames in a row, cuts by the smoothed rate, and
  ignores frames over 100ms.
- **OpenXR housekeeping.** The 72Hz request is retried on `session_begun` (the rate list is
  usually empty before it); a system recenter recenters the cloud; drift, spin and the guard
  pause while the Quest dash covers the app.
- **Honest colour comment.** The shaders' "measured live" colour centring was never wired up;
  the fixed 4/3 stretch that actually shipped is now a named constant, and the dead histogram
  reader is gone. The look is unchanged.
- The bulb iterator evaluated one distance estimate per particle per frame that the first
  projection step immediately recomputed; it no longer does.
- **Bulb splats are sized by coverage.** The headset's own bake measured a mean neighbour axis of
  0.014 cloud units against a default splat sigma of 0.006: each splat was 43% of the size it
  needed to merge with its neighbours, which is why the surface read as discs whatever the
  opacity or order. In bulb mode SPLAT is now a coverage dial (0.9x of each splat's own baked
  axis by default, the WebXR builder's A_SCALE) instead of millimetres. The quad is trimmed
  from 2.83 to 2.24 sigma to pay for it in fill.
- **Bulb splats are depth-sorted.** A GPU counting sort by view depth runs every frame in
  splat mode and the vertex shader draws back-to-front through the resulting permutation.
  This was the largest remaining difference from the WebXR build's renderer, and the reason
  no opacity setting could make a bulb read as solid: "over" compositing is order-dependent.
  The self-test verifies the permutation is complete.
- **Staggered iteration now actually saves GPU time.** MOTION 1/n and the morph's 1/6 picked
  particles by `idx % n`, which leaves most of every SIMD wave idle while the rest run the full
  loop: the headset measured 1/6 of the cloud at 3ms against 4.4ms for all of it. Particles are
  now iterated in contiguous slabs and only a slab's worth of workgroups is dispatched.
- **Palette lookup is branchless** in both point shaders (a mix chain instead of a dynamically
  indexed local array, which Adreno spills to scratch).
- **Bulb switches morph.** A new bulb now starts from the old bulb's particles instead of a fresh
  ball of seeds, so the shell projects onto the new surface over the settle: a real shape-to-shape
  transition, and the previous bake's splat sizes stay live until the new bake lands. The old
  seed-ball collapse was also the most expensive thing the renderer drew (30fps for a second).
- **The wrist menu shows only the current mode's controls.** Every tile is tagged flame, cloud
  (flame and bulb), bulb, ground or all, and a section whose tiles are all hidden drops out with
  its header. Thirty-five tiles across three modes had become a wall.
- **GLOW toggle in LOOK**, so the cost of the post chain can be measured on the wrist menu
  instead of guessed at. The menu panel is taller to make room for it and EXIT.
- **Switching bulbs keeps your grab.** Every bulb switch reset the cloud's scale (and with it
  where it sat), throwing away however you had placed it. Only entering bulb mode now sets the
  inside-the-surface scale.

### Added
- **EXIT in the wrist menu** (its own section at the bottom). Two presses within four seconds:
  the first arms it and the tile says so, because the menu is a ray and a trigger and one
  stray pull should not end the session.
- **The Quest build is ready to be a real app.** Package `uk.fractalxr.app`, label FractalXR,
  Quest 3/3S only, `INTERNET` permission dropped, and launcher icons baked from a real engine
  render instead of the placeholder circle. `godot/tools/build.sh release` produces a
  release-signed APK from a keystore made by `godot/tools/keystore.sh`; the build prints the
  signing certificate afterwards, because a debug-signed APK on a store listing is a bug and
  not a detail. The whole path is written down in `SIDEQUEST.md`.
- **A first-launch controls card in the native build.** A drawn schematic of both controllers
  with what each button does, floating where you are looking, dismissed by either trigger and
  shown once ever (`user://state.cfg`). `HELP` in the wrist menu brings it back. Nobody was
  going to discover the wrist-turn gesture on their own.
- **An icon and store-art pipeline from the real engine.** `npm run art` renders any preset at
  1024px with the glow's own alpha (`/icon.html?names=…`); `godot/tools/make_icons.py` frames it
  on the bright core and writes every Android icon size, and `make_store_art.py` composes the
  SideQuest listing card and background. Screenshots and the trailer stay a headset job.
- **The three modes are now one site with mode switching.** The landing page explains what
  FractalXR is and links all three modes (flames / relief zoom / splat); the zoom and splat
  pages carry a corner nav back to the others. In-headset, the zoomer and splat viewer get a
  MODE ▸ HUD button *and* thumbstick-click to cycle flames → zoom → splat (leaving the page,
  session ends and the next mode opens flat), and the main app's wrist menu gains a VISIT
  section (ZOOM / SPLAT) since every face button there is already spoken for.

### Fixed
- **Splat viewer: two-grip grab now grows the sculpture toward you** instead of swinging it
  around a ~2m lever arm (the splat was double-placed, once inside its rig and once by the
  rig itself). Grabs are also one frame of controller lag tighter.
- **Splat viewer: stick Y resizes about the sculpture's centre**, and a new INSIDE button
  centres it on your head at 5× so you can jump straight in.
- **Splat viewer: the HUD no longer reads as flipped** when you zoom in past its plane — it
  yaws to track your head instead of showing its mirrored back.

## [0.8.1] - 2026-06-21

### Changed
- **Dome thumbnails are now transparent-backed and larger.** They were opaque black squares that
  read as floating cards; now each thumbnail carries an alpha channel derived from the fractal's own
  glow (plus a soft border vignette so even edge-filling forms like the Mandelboxes don't clip to a
  square), so the fractals dissolve into the void — and into your real room in passthrough. Tiles are
  also much bigger and on a slightly wider dome. (Re-bake with `npm run bake` after preset changes.)

### Added
- **Dome gallery — a planetarium of variation stills.** Open it from the wrist menu (EXPLORE →
  DOME) and all 34 built-in variations (13 flames + 21 bulbs) ring you on a 360° dome as still
  thumbnails. Point the laser at one and pull the trigger: it blooms into the live animated fractal,
  zooms toward you, and the rest fade away. Reuses the existing morph paths, so activating a tile is
  the same smooth melt as the preset chips — picking a bulb tile from flame mode switches engines
  automatically. Each tile billboards to face you; the dome and the wrist menu are mutually exclusive.
- **Offline thumbnail baker** (`npm run bake`, dev-only). Renders every preset to a still through the
  real engine and composes a single atlas (`public/thumbs.png`) the dome loads as one texture — so the
  gallery costs nothing to show in-headset. Re-run it whenever the presets change.

## [0.7.0] - 2026-06-19

### Added
- **Sierpinski tetrahedron (Pyramid)** — a fifth bulb formula: the classic 3D Sierpinski gasket
  pyramid with its recursive triangular holes. It's the KIFS machinery with a *tetrahedral* fold
  (where the existing Lattice uses a cubic one), so it reuses all the same params (no new uniforms)
  and the two rotation angles bend it into organic tetra forms. Three presets — **Pyramid** (the
  pure tetrahedron), **Tetra**, **Stellated** — plus random/morph support.

## [0.6.4] - 2026-06-19

### Changed
- **Bulbs now show much more of the colour palette.** The orbit-trap colour coordinate concentrated
  ~50% of particles in the mid-palette (green/yellow), starving the violet and red ends — so any
  palette looked low-variety on a bulb. Measured the distribution across Mandelbulb/KIFS/Quaternion
  and added a histogram-equalising `smoothstep` remap that spreads the dense middle across the whole
  palette, so a Rainbow bulb actually reads as a rainbow. (Flames were already full-range; unchanged.)

## [0.6.3] - 2026-06-17

### Added
- **5 wild full-spectrum colour themes** — **Rainbow** (violet→blue→green→yellow→red), **Prism**
  (bright pastel spectrum), **Vaporwave** (indigo/hot-pink/cyan), **Acid** (clashing neon), and
  **Iridescent** (oil-slick sheen). Bigger hue travel than the existing mostly-tonal themes; reach
  them via Recolor (or the right-stick palette step) and they turn up on random flames/bulbs. They
  show fullest on flames (whose colour coordinate spans the whole palette).

## [0.6.2] - 2026-06-17

### Fixed
- **Resizing a bulb then mutating/randomising no longer snaps it back to a huge default size.**
  The per-bulb framing (apparent size) is now applied as a *ratio* on top of your grab-scale rather
  than overwriting it — so mutate keeps your size exactly, and a formula/size change eases smoothly
  to the new size instead of jumping.

### Changed
- **Bulbs jump between formula types far less.** Auto-cycle and the randomise button now usually stay
  in the current family (Mandelbulb/Mandelbox/KIFS/Quaternion), which melts smoothly, instead of
  constantly reseed-jumping to a different formula. Mutate already stays in-family; cross-formula
  changes still happen, just occasionally rather than every other pick.

## [0.6.1] - 2026-06-17

### Changed
- **"Enter MR" now goes straight to mixed reality** — an immersive-ar session opens with
  passthrough already on (the room visible), instead of starting in the black void and waiting
  for a manual PASSTHRU toggle. VR is unchanged (still opens in the void); the PASSTHRU cell still
  flips room/void mid-session.

## [0.6.0] - 2026-06-16

Faster preset browsing.

### Changed
- **Presets are now a floating side panel** to the right of the menu instead of a full-panel
  takeover, and it **stays open when you pick a variant** — so you can audition several in a row
  without reopening it. Ray-point + trigger to pick; ✕ Close (or reopening PRESETS) dismisses it.

### Added
- **Left-thumbstick shortcut with the menu closed**: left/right cycles through the active gallery's
  presets, up = flame / down = bulb mode. Quick browsing without opening the menu at all.



### Fixed
- **Wrist menu glitching on flame↔bulb switch** — the previous (ghosted) menu showed through and
  taps landed on the wrong buttons. The new sectioned menu has different heights per mode, so the
  panel canvas now resizes on a mode switch — but resizing a canvas doesn't reliably reallocate its
  GPU `CanvasTexture`, leaving a stale/misscaled panel whose drawn buttons no longer matched their
  (correctly-resized) hit-targets. The texture is now recreated whenever the panel height changes.



A fourth bulb family — smooth where the others are spiky.

### Added
- **Quaternion Julia** — a fourth DE formula (`z → z² + c`, sliced to 3D at w=0) alongside
  Mandelbulb / Mandelbox / KIFS. Smooth, organic, swirling forms — soft and shell-like where the
  Mandelbulb is spiky and the KIFS is faceted. Analytic Green's-function distance estimate, no new
  uniforms (the constant `c` reuses the Julia-C slot; it rides the existing bulb projection path).
  Four presets (**Quaternion, Mercury, Cobalt, Halcyon**) + full random / mutate / morph; the
  living breath orbits `c`, and ~20% of randomly generated bulbs are now quaternion Julias.



Wrist-menu clarity pass.

### Changed
- **Wrist menu regrouped into labelled sections** — `CREATE` (randomize / mutate / cross-breed /
  auto), `EXPLORE` (presets / mode / recolor), `TUNE` (the value cyclers), and `KEEP` (favourites),
  instead of one dense grab-bag. **Exit VR** moved to its own system row so it's no longer a
  stray-tap neighbour of the cyclers, and the cells got more room.
- **Variant chips moved into a `PRESETS ▸` popup** — picking the EXPLORE → Presets cell opens a
  grid of every flame/bulb variant (+ Back); choosing one applies it and returns. Reclaims the two
  rows the chips used to occupy.
- **PASSTHRU now only appears in an MR (immersive-ar) session**, on the system row — it's
  meaningless in VR/desktop, so it no longer takes a permanent slot (which also widens the rows).

### Added
- **`SPLAT` cycler in the TUNE row** (Full / ¾ / ½) — the v0.3.1 splat-resolution overdraw lever is
  now adjustable in-headset with the controller, no console needed.
- **Thumbstick controls in the help card** — `LEFT STICK` (move the menu cursor · click to open)
  and `RIGHT STICK` (step colour · morph speed), which were previously undocumented.



A splat-overdraw lever for on-device tuning.

### Added
- **Sub-resolution splat target** (`window.fractal.setSplatScale(s)`, default 1 = unchanged).
  The additive point cloud can render into a fraction-res HDR target (¼ the fill/bandwidth at
  0.5 — and the additive glow is the real overdraw cost on the mobile tiler) that the tone-map
  upscales through a Linear filter. The glow is low-frequency so it softens rather than aliases.
  Set it in the browser console *before* Enter VR (in-session console isn't reachable), like
  `setScale`. Desktop-verified on the canvas path; the per-eye XR viewport scaling is the bit to
  A/B on-device. The HDR target's filter is now Linear (identical at 1:1).



Seven new flame variations — the create-space just got a lot bigger.

### Added
- **7 new flame variations** (`horseshoe`, `handkerchief`, `disc`, `spiral`, `hyperbolic`,
  `cylinder`, `eyefish`) joining the original five. Each is a classic flam3 form adapted to
  3D; `eyefish` scales the full vector so it counts as a z-injector. They multiply
  combinatorially through the existing randomize / mutate / cross-breed / morph pipeline —
  no new UI, just dramatically more variety in **Create**. The variation set went from 5 to 12.

### Fixed
- **Older saved favourites survive a growing variation set.** Loading a favourite saved before
  a variation existed now backfills the missing weights to 0 (and the encoder defaults absent
  keys), instead of feeding `NaN` into the GPU and corrupting the flame.



A third fractal family joins the bulb engine.

### Added
- **Kaleidoscopic IFS (KIFS)** — a new distance-estimated formula alongside Mandelbulb and
  Mandelbox: conditional tetrahedral plane folds wrapped in two rotations, then a scale toward
  an offset. The two fold-angles + offset + scale span a huge space of cathedral / tree /
  lattice / snowflake forms. Four curated presets (**Lattice, Cathedral, Snowflake, Thornwood**),
  plus full random / mutate / morph support — ~30% of randomly generated bulbs are now KIFS.
- **Living kaleidoscope** — the two fold-angles breathe in quadrature on settled KIFS, so the
  whole structure slowly turns. KIFS angles also lerp within the family, so morphing between two
  KIFS genomes melts the kaleidoscope continuously (cross-formula morphs reseed onto the new
  surface as before).



A performance pass — measure first, then optimise.

### Changed
- **Bulb mode is smoother**: the Mandelbulb/Mandelbox iterator was computing a distance-estimator
  gradient twice near the end of each particle's update; it now reuses the projection gradient for
  the tangent shimmer, cutting ~20% of the bulb DE cost with an identical look. (Flames untouched.)
- The simulation pass restores the renderer's scissor-test state instead of forcing it off every
  frame.

### Added
- Developer GPU-timing instrumentation (`EXT_disjoint_timer_query`) surfacing per-pass cost
  (sim / splat / tone) in the menu HUD and `window.fractal.gpu()`, plus live tuning levers
  (`setScale` / `setFoveation` / `setProjSteps` / `setIterations`). Desktop-only — Quest WebXR
  blocks timer queries — but it redirected this pass from the wrong bottleneck to the right one.

## [0.1.1] - 2026-06-15

Quick-win pass from the first codebase audit — bug fixes, the desktop/landing experience, and a CI gate.

### Fixed
- **Open wrist menu no longer re-uploads its full canvas to the GPU every frame.** The live fps readout was baked into the menu's redraw dirty-check, so an open menu repainted ~3.7 MB/frame and could itself trip particle-shedding. The perf line now refreshes on a throttle, out of the structural check.
- **Corrupted/old-schema saved favourites no longer crash the session.** `loadFavorites` now validates each entry's shape and drops malformed ones instead of detonating in the morph pipeline on the next "Faves" press.
- **Deleting a favourite after saving now targets the right one** (the save no longer leaves a stale "current favourite" index).

### Added
- **WebGL2 fallback message** — visitors on browsers/devices without WebGL2 get a readable explanation instead of a silent black screen.
- **`prefers-reduced-motion` support** — ambient auto-rotation is off by default for users who request reduced motion (re-enableable from the menu).
- **Open Graph / Twitter-card meta + a branded preview image** so shared links unfurl with a title, description and image. Added a favicon and a `_headers` file (nosniff / referrer-policy / frame-ancestors).
- **CI build workflow** (`.github/workflows/build.yml`) running `tsc --noEmit && vite build` on every push/PR, plus a `typecheck` script and a Node `engines` field.

### Changed
- Dropped `maximum-scale=1, user-scalable=no` from the viewport so the landing page allows pinch-zoom.

## [0.1.0] - 2026-06-14

### Added
- **Bulb mode** — a second attractor family alongside the flames: Mandelbulb and
  Mandelbox point clouds, reachable via the wrist-menu **MODE** toggle (or `m` on desktop),
  with a 10-bulb gallery and the breeding controls repurposed (randomize / mutate / flip-kind).
- **Bulb-to-bulb morphing** — the parametric analog of the flame melt. Same-formula
  transitions interpolate the distance-estimator parameters so the cloud chases a continuously
  deforming isosurface; cross-formula (bulb↔box) transitions reform with an eased size and
  palette crossfade. Auto-cycle melts through the gallery.
- **Mode-aware wrist menu** — in bulb mode the preset chips become the bulb gallery, the
  flame-only favourites (Save / Faves / Delete) are hidden, and Cross-breed relabels to Flip.
- **Pointer-hand thumbstick controls** — flick left/right to step the palette, up/down to
  change morph speed, without opening the menu.

### Fixed
- **Particle count decaying to the floor** — the adaptive-quality guard's recovery threshold
  was unreachable under vsync, so any transient frame hitch shed particles permanently and
  ratcheted the count down to the 20% minimum over a session. It now recovers while holding
  refresh, and the session runs at 72 Hz for the largest frame budget (fullest cloud).
- Recoloring mid-morph now heads toward the morph destination instead of freezing at the
  half-morphed midpoint.
- Menu cursor navigation follows the menu hand regardless of controller enumeration order.

### Changed
- The XR session now targets 72 Hz (favouring particle density) instead of the maximum
  supported refresh rate.
