extends SceneTree

## Temporal flicker of GROUND's far field through the real main scene. A Quest head is never
## still, so each condition holds the eye where it is and drifts the picture a fraction of a
## pixel a frame with a frustum offset (no parallax, the clipmap and its level choice do not
## move), captures FRAMES frames to .spike-out/ground_flicker/<name>/, and
## tools/flicker_metric.py shifts each frame back and scores whatever else changed. A ground
## filtered down to what the screen can resolve scores near zero; one whose texels hold
## detail finer than a pixel sparkles, and scores high.
##
## The window is 1280x800 at a 48.7 degree vertical field of view, the Quest 3 eye buffer's
## density at DETAIL 1.0 (as flame_flicker.gd). Mono, so stereo is argued, not measured.
##
## Two scenes, each standing on the floor and looking out to the horizon: the Mandelbrot from
## outside the cardioid, and the Julia twin of its default seed, whose filaments fill the far
## field the way the headset showed it. Per scene, the default look and the flat look (no
## relief, no texture: colour alone), each with the far filter (ground.gdshader far_filter)
## off and on. ground_flicker.sh passes when the filter cuts each look's flicker by at least
## a third, keeps the mean brightness within a few percent and keeps the near ground's detail
## (the verdict in ground_flicker.sh lists the thresholds).
##
##   tools/ground_flicker.sh [--only=<substring>]
##   tools/ground_flicker.sh --cost   (frame time off against on instead, see _cost())

const OUT := "res://.spike-out/ground_flicker"
const FRAMES := 24
const FOV := 48.7
const DRIFT := Vector2(0.23, 0.16)

## Every condition starts from DEFAULT, the material's own look (main.gd's first rung of each
## GROUND tile), so one condition never leaks into the next.
const DEFAULT := {"relief_mode": 3, "bump_strength": 1.0, "texture_strength": 0.6, "far_filter": 1.0}
const FLAT := {"relief_mode": 0, "bump_strength": 0.0, "texture_strength": 0.0}
const CONDITIONS := [
	["off", {"far_filter": 0.0}],
	["on", {}],
	["flat_off", {"far_filter": 0.0, "flat": true}],
	["flat_on", {"flat": true}],
]
const SCENES := [
	# name, julia, centre, eye pitch and yaw in degrees
	["m", false, Vector2(-0.55, 0.62), -14.0, 0.0],
	["j", true, Vector2(0.0, 0.55), -14.0, 0.0],
]

var _cam: Camera3D
var _px_near := 0.0
var _index: Array = []
var _fails := 0


func _init() -> void:
	var only := ""
	var cost := false
	for a in OS.get_cmdline_user_args():
		if a.begins_with("--only="):
			only = a.substr(7)
		elif a == "--cost":
			cost = true
	DirAccess.make_dir_recursive_absolute(ProjectSettings.globalize_path(OUT))
	var main = (load("res://main.tscn") as PackedScene).instantiate()
	root.add_child(main)
	for i in 40:
		await process_frame
	main._set_mode("ground")
	main.help.close()
	main.orbit_on = false
	main.orbit.visible = false
	main.guide.set_tour(false)
	main.guide.enabled = false   # BEACONS pulse, and their pillars stand in the far field
	main.left_hand.position = Vector3(-0.3, 1.0, -0.2)
	main.left_hand.rotation_degrees = Vector3(0.0, 0.0, 180.0)
	main.right_hand.position = Vector3(0.3, 0.6, 0.2)
	_cam = main.xr_camera
	_cam.position = Vector3(0.0, 1.6, 0.0)
	_cam.projection = Camera3D.PROJECTION_FRUSTUM
	_cam.size = 2.0 * _cam.near * tan(deg_to_rad(FOV) * 0.5)
	_cam.frustum_offset = Vector2.ZERO
	_px_near = _cam.size / root.get_viewport().get_visible_rect().size.y

	if cost:
		var cost_ok: bool = await _cost(main)
		quit(0 if cost_ok else 1)
		return

	for sc in SCENES:
		var sname: String = sc[0]
		var wanted := false
		for c in CONDITIONS:
			if only == "" or ("%s_%s" % [sname, c[0]]).contains(only):
				wanted = true
		if not wanted:
			continue
		main.ground.set_julia(bool(sc[1]))
		main.ground.centre = sc[2]
		main.ground.invalidate()
		_cam.rotation_degrees = Vector3(float(sc[3]), float(sc[4]), 0.0)
		if not await _settled(main):
			_fails += 1
			print("GROUNDFLICKER %s FAIL the fill did not finish (progress %.3f)" % [sname,
				main.ground.progress()])
		for c in CONDITIONS:
			var name := "%s_%s" % [sname, c[0]]
			if only != "" and not name.contains(only):
				continue
			for k in DEFAULT:
				main.ground.set_look(StringName(k), DEFAULT[k])
			for k in c[1]:
				if k == "flat":
					for f in FLAT:
						main.ground.set_look(StringName(f), FLAT[f])
				else:
					main.ground.set_look(StringName(k), c[1][k])
			for i in 4:
				await process_frame
			await _capture(main, name)

	var f := FileAccess.open("%s/index.json" % OUT, FileAccess.WRITE)
	f.store_string(JSON.stringify({"conditions": _index, "drift": [DRIFT.x, DRIFT.y]}, "  "))
	f.close()
	print("GROUNDFLICKER %s conditions=%d" % ["PASS" if _fails == 0 else "FAIL", _index.size()])
	quit(0 if _fails == 0 else 1)


## Frame time with the filter off and on, alternating, on the Julia scene. The Mac reports no
## GPU time (viewport_get_measured_render_time_gpu reads 0) and at 1x its frame is CPU-bound,
## so this renders at 2x scale with vsync off and reads wall-clock frame time: a ratio for the
## far field's shading cost, not a Quest number. False when the fill never finished.
func _cost(main) -> bool:
	DisplayServer.window_set_vsync_mode(DisplayServer.VSYNC_DISABLED)
	Engine.max_fps = 0
	root.get_viewport().scaling_3d_scale = 2.0
	var sc: Array = SCENES[1]
	main.ground.set_julia(bool(sc[1]))
	main.ground.centre = sc[2]
	main.ground.invalidate()
	_cam.rotation_degrees = Vector3(float(sc[3]), float(sc[4]), 0.0)
	if not await _settled(main):
		print("GROUNDFLICKER FAIL the fill did not finish (progress %.3f)" % main.ground.progress())
		return false
	for k in DEFAULT:
		main.ground.set_look(StringName(k), DEFAULT[k])
	var ms := {0.0: [], 1.0: []}
	for round in 4:
		for ff in [0.0, 1.0]:
			main.ground.set_look(&"far_filter", ff)
			for i in 20:
				await process_frame
			var t0 := Time.get_ticks_usec()
			for i in 200:
				await process_frame
			ms[ff].append(float(Time.get_ticks_usec() - t0) / 200000.0)
	ms[0.0].sort()
	ms[1.0].sort()
	var off: float = (ms[0.0][1] + ms[0.0][2]) * 0.5
	var on: float = (ms[1.0][1] + ms[1.0][2]) * 0.5
	print("GROUNDFLICKER cost frame ms at 2x scale: off %.2f, on %.2f (x%.2f), rounds off %s on %s" % [
		off, on, on / maxf(off, 1e-6), str(ms[0.0]), str(ms[1.0])])
	return true


## Waits for every level to fill, then two seconds more for the floor reference, which lags the
## viewer, to settle. With half a second the first condition of a scene scored differently from
## the same look captured later. False when the fill did not finish in 600 frames.
func _settled(main) -> bool:
	var filled := false
	for i in 600:
		await process_frame
		if i > 30 and main.ground.progress() > 0.999:
			filled = true
			break
	for i in 150:
		await process_frame
	return filled


func _capture(main, name: String) -> void:
	var dir := "%s/%s" % [OUT, name]
	DirAccess.make_dir_recursive_absolute(ProjectSettings.globalize_path(dir))
	var shifts: Array = []
	var lit := 0
	var bad_png := 0
	var repeats := 0
	var seen := {}
	for t in FRAMES:
		var sh := DRIFT * float(t)
		# Positive offset.x moves the window right, so the picture moves left; offset.y up
		# moves it down in image rows. Content shift in image pixels is (sh.x, sh.y).
		_cam.frustum_offset = Vector2(-sh.x, sh.y) * _px_near
		await process_frame
		var img := root.get_viewport().get_texture().get_image()
		if img.save_png("%s/f%03d.png" % [dir, t]) != OK:
			bad_png += 1
		# Under the drift no two frames are the same picture. A repeat is a renderer that stopped
		# presenting (seen once on the Mac mid-run), and the metric would score a still frame.
		var hsh := hash(img.get_data())
		if seen.has(hsh):
			repeats += 1
		seen[hsh] = true
		shifts.append([sh.x, sh.y])
		if t == 0:
			lit = _lit(img)
	_cam.frustum_offset = Vector2.ZERO
	var meta := {"name": name, "frames": FRAMES, "drift": [DRIFT.x, DRIFT.y], "shifts": shifts,
		"fov": FOV, "progress": main.ground.progress()}
	var f := FileAccess.open("%s/meta.json" % dir, FileAccess.WRITE)
	f.store_string(JSON.stringify(meta, "  "))
	f.close()
	_index.append(name)
	var ok: bool = lit > 20000 and main.ground.progress() > 0.99 and bad_png == 0 and repeats == 0
	if not ok:
		_fails += 1
	print("GROUNDFLICKER %s %s lit=%d progress=%.3f png_errors=%d repeated_frames=%d" % [name,
		"ok" if ok else "FAIL", lit, main.ground.progress(), bad_png, repeats])


## Pixels brighter than black: a frame the ground did not draw into is the sky alone.
func _lit(img: Image) -> int:
	var n := 0
	for y in range(0, img.get_height(), 2):
		for x in range(0, img.get_width(), 2):
			var c := img.get_pixel(x, y)
			if c.r + c.g + c.b > 0.05:
				n += 4
	return n
