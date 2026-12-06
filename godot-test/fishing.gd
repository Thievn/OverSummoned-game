# Test 1: Smudge fishing off the Roman Dock at sunset. He casts, the float bobs, something nibbles, he
# pulls, and whatever comes up (a fish, a crate, a coin...) flies onto the pier with its own light.
# Loot names and rarities are the game's own (data/rules.json, the dock's loot list).
extends Node2D

const T = preload("res://common.gd")
const SM := Vector2(520, 230)          # where Smudge's sprite sits (top-left corner)
const LANTERN := Vector2(330, 190)     # the lantern post
const CAST_TO := Vector2(772, 414)     # where the float lands
const PILE := [Vector2(482, 276), Vector2(456, 290), Vector2(506, 262)]
const CAM := Vector2(620, 330)          # the camera looks here, at 2x
const RARITY := {"common": Color("#c9cfdc"), "uncommon": Color("#3ecf6b"), "rare": Color("#4a8dff"), "epic": Color("#b06bff")}
# what comes up, in order (a fixed list so the recording always shows a crate)
const CATCHES := [
	["bath_carp", "Golden Carp", "common"],
	["x_crate", "Rift Crate", "rare"],
	["bath_lamp", "Oil Lamp", "uncommon"],
	["bath_coin", "Silver Denarius", "common"],
	["bath_wreath", "Laurel Wreath", "rare"],
]

var meta: Dictionary
var sheets := {}
var smudge: Sprite2D
var anim := "idle"
var fi := 0
var acc := 0.0
var fps := 10.0
var looping := true
var stop_at := -1
signal anim_done
signal frame_reached(n)

var line: Line2D
var bob: Sprite2D
var float_pos := Vector2.ZERO
var float_mode := "hang"      # hang (under the rod tip), fly, water, loot, none
var line_to: Node2D = null    # while a catch is flying, the line follows it
var t := 0.0
var lantern_light: PointLight2D
var ui: CanvasLayer
var font: FontFile
var snd := {}
var pile_items := []

class Ripple extends Node2D:
	var r := 2.0
	var life := 1.2
	var age := 0.0
	var big := 1.0
	func _process(d):
		age += d
		r += d * 18.0 * big
		if age > life:
			queue_free()
		queue_redraw()
	func _draw():
		var a := 1.0 - age / life
		var pts := PackedVector2Array()
		for i in 25:
			var ang := TAU * i / 24.0
			pts.append(Vector2(round(cos(ang) * r), round(sin(ang) * r * 0.32)))
		draw_polyline(pts, Color(0.85, 0.95, 1.0, 0.75 * a), 1.0)

func _ready() -> void:
	meta = JSON.parse_string(FileAccess.get_file_as_string("res://art/fish.json"))
	font = T.font()
	T.environment(self, 0.8)
	var cm := CanvasModulate.new()
	cm.color = Color(0.8, 0.74, 0.82)
	add_child(cm)

	var cam := Camera2D.new(); cam.zoom = Vector2(2, 2); cam.position = CAM; add_child(cam)
	var bg := Sprite2D.new(); bg.centered = false; bg.texture = T.tex("dock.png"); add_child(bg)
	# the water: the same picture again, only where the water is, with moving bands and sun glints
	var water := Sprite2D.new(); water.centered = false; water.texture = bg.texture
	var sm := ShaderMaterial.new(); sm.shader = load("res://water.gdshader")
	sm.set_shader_parameter("mask", T.tex("dock_water.png"))
	water.material = sm; add_child(water)

	var lan := Sprite2D.new(); lan.centered = false; lan.position = LANTERN; lan.texture = T.lit("lantern.png", "lantern.png"); add_child(lan)
	lan.texture.normal_texture = null

	# a soft shadow where he sits
	var sh := Sprite2D.new(); sh.texture = T.glow_tex(64); sh.modulate = Color(0, 0, 0, 0.5); sh.scale = Vector2(1.1, 0.25); sh.position = SM + Vector2(78, 103); add_child(sh)

	for n in meta.keys():
		sheets[n] = T.lit("fish_%s.png" % n, "fish_%s_n.png" % n)
	smudge = Sprite2D.new(); smudge.centered = false; smudge.position = SM; add_child(smudge)
	play("idle", 8, true)

	line = Line2D.new(); line.width = 1.0; line.antialiased = false; line.default_color = Color(0.95, 0.92, 0.85, 0.8); add_child(line)
	bob = Sprite2D.new(); bob.texture = T.tex("float.png"); bob.centered = false; add_child(bob)

	# lights: the low sun behind the town, the lantern beside him, a cool sky fill from the right
	T.light(self, Vector2(40, 170), Color(1.0, 0.62, 0.32), 1.1, 5.0, 60)
	lantern_light = T.light(self, LANTERN + Vector2(90, 82), Color(1.0, 0.72, 0.38), 1.6, 1.6, 70)
	T.light(self, Vector2(900, 40), Color(0.55, 0.65, 1.0), 0.35, 5.0, 80)
	# warm light bouncing up off the water onto his face and front
	T.light(self, SM + Vector2(140, 95), Color(1.0, 0.76, 0.55), 1.35, 0.8, 90)

	ui = CanvasLayer.new(); ui.layer = 1; add_child(ui)
	T.specks(ui, Rect2(0, 0, 260, 300), 16, Color(1.6, 1.3, 0.55, 1), 5.0, 10.0)          # fireflies by the shore
	T.specks(ui, Rect2(0, 0, 896, 300), 18, Color(1.1, 0.9, 0.7, 0.5), 6.0, 6.0)      # dust in the sunset

	for n in ["plop", "whoosh", "catch", "sparkle", "unlock", "blip"]:
		snd[n] = T.sound(self, n, -4.0)
	var amb := T.sound(self, "amb_dock", -10.0); amb.stream.loop = true; amb.play()
	run()

# ---------------------------------------------------------------- Smudge's frames
func play(name: String, speed := 10.0, loop := false, upto := -1) -> void:
	anim = name; fi = 0; acc = 0.0; fps = speed; looping = loop; stop_at = upto
	smudge.texture = sheets[name]; smudge.hframes = int(meta[name].n); smudge.frame = 0

func tip() -> Vector2:
	var p = meta[anim].tip[fi]
	return SM + Vector2(p[0], p[1])

func _process(d: float) -> void:
	t += d
	acc += d
	if acc >= 1.0 / fps:
		acc -= 1.0 / fps
		var last := int(meta[anim].n) - 1 if stop_at < 0 else stop_at
		if fi < last:
			fi += 1; frame_reached.emit(fi)
		elif looping:
			fi = 0
		else:
			var was := anim
			play("idle", 8, true)
			anim_done.emit()
		smudge.frame = fi
	# the lantern flickers
	lantern_light.energy = 1.6 + 0.18 * sin(t * 13.0) + 0.12 * sin(t * 31.0 + 1.0)
	# the float
	match float_mode:
		"hang":
			float_pos = tip() + Vector2(2 * sin(t * 1.3), 34)
		"water":
			float_pos.y = CAST_TO.y + round(sin(t * 2.4) * 1.0)
	bob.visible = float_mode in ["hang", "fly", "water", "dip"]
	bob.position = (float_pos - Vector2(bob.texture.get_width() / 2.0, 1)).round()
	var end := float_pos
	if line_to != null:
		end = line_to.position
	draw_line_to(tip(), end, 10.0 if float_mode == "water" else 3.0)

func draw_line_to(a: Vector2, b: Vector2, slack: float) -> void:
	var pts := PackedVector2Array()
	var c := (a + b) / 2 + Vector2(0, slack)
	for i in 13:
		var k := i / 12.0
		pts.append(((1 - k) * (1 - k) * a + 2 * (1 - k) * k * c + k * k * b).round())
	line.points = pts

# ---------------------------------------------------------------- effects
func ripple(at: Vector2, big := 1.0) -> void:
	var r := Ripple.new(); r.position = at.round(); r.big = big; r.life = 1.0 + big * 0.5; add_child(r)

func splash(at: Vector2, n := 14, power := 1.0) -> void:
	var p := CPUParticles2D.new()
	p.position = at; p.one_shot = true; p.explosiveness = 1.0; p.amount = n; p.lifetime = 0.8
	p.direction = Vector2(0, -1); p.spread = 35; p.gravity = Vector2(0, 420)
	p.initial_velocity_min = 50 * power; p.initial_velocity_max = 120 * power
	p.scale_amount_min = 2; p.scale_amount_max = 2
	p.color = Color(0.85, 0.95, 1.0, 0.9)
	add_child(p); p.emitting = true
	get_tree().create_timer(1.5).timeout.connect(p.queue_free)

func burst(at: Vector2, col: Color) -> void:
	var p := CPUParticles2D.new()
	p.position = scr(at); p.one_shot = true; p.explosiveness = 0.9; p.amount = 30; p.lifetime = 1.1
	p.direction = Vector2(0, -1); p.spread = 70; p.gravity = Vector2(0, 160)
	p.initial_velocity_min = 80; p.initial_velocity_max = 260; p.gravity = Vector2(0, 320)
	p.scale_amount_min = 4; p.scale_amount_max = 4
	p.color = col
	ui.add_child(p); p.emitting = true
	get_tree().create_timer(2.0).timeout.connect(p.queue_free)

func scr(w: Vector2) -> Vector2:
	return (w - CAM) * 2 + Vector2(448, 252)

func wait(s: float) -> void:
	await get_tree().create_timer(s).timeout

func arc(node: Node2D, from: Vector2, to: Vector2, height: float, time: float) -> void:
	var tw := create_tween()
	tw.tween_method(func(k): node.position = (from.lerp(to, k) - Vector2(0, height * 4 * k * (1 - k))).round(), 0.0, 1.0, time)
	await tw.finished

func label(text: String, sub: String, col: Color, at: Vector2) -> void:
	var box := VBoxContainer.new(); box.alignment = BoxContainer.ALIGNMENT_CENTER
	for s in [[text, 26, Color(1, 0.95, 0.85)], [sub, 16, col]]:
		var l := Label.new(); l.text = s[0]
		l.add_theme_font_override("font", font); l.add_theme_font_size_override("font_size", s[1])
		l.add_theme_color_override("font_color", s[2]); l.add_theme_color_override("font_outline_color", Color(0.1, 0.05, 0.02))
		l.add_theme_constant_override("outline_size", 8); l.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		box.add_child(l)
	ui.add_child(box)
	at = scr(at)
	box.position = at + Vector2(-80, -10); box.size = Vector2(160, 60); box.modulate.a = 0
	var tw := create_tween()
	tw.tween_property(box, "modulate:a", 1.0, 0.2)
	tw.parallel().tween_property(box, "position:y", at.y - 60, 0.5).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT)
	tw.tween_interval(1.6)
	tw.tween_property(box, "modulate:a", 0.0, 0.4)
	tw.tween_callback(box.queue_free)

# ---------------------------------------------------------------- one catch after another
func run() -> void:
	await wait(1.2)
	var i := 0
	while true:
		await one_catch(CATCHES[i % CATCHES.size()], i)
		i += 1

func one_catch(c: Array, i: int) -> void:
	# cast: the float leaves the rod tip on the forward flick and lands out on the water
	play("cast", 11)
	await frame_reached
	await frame_reached
	await frame_reached
	await frame_reached
	snd.whoosh.play()
	float_mode = "fly"
	var from := float_pos
	var fly := Node2D.new(); add_child(fly)
	var tw := create_tween()
	tw.tween_method(func(k): float_pos = (from.lerp(CAST_TO, k) - Vector2(0, 90 * 4 * k * (1 - k))).round(), 0.0, 1.0, 0.75)
	await tw.finished
	fly.queue_free()
	float_mode = "water"; snd.plop.play()
	splash(CAST_TO + Vector2(0, 4), 10, 0.7); ripple(CAST_TO + Vector2(0, 6), 1.2)
	await wait(0.35); ripple(CAST_TO + Vector2(0, 6), 0.8)
	# waiting; every other time he gets bored and yawns
	await wait(1.4)
	if i % 2 == 0:
		play("yawn", 7); await anim_done
	await wait(0.6)
	# nibbles
	for k in 2:
		snd.blip.play()
		float_mode = "dip"; float_pos.y = CAST_TO.y + 3; ripple(CAST_TO + Vector2(0, 6), 0.5)
		await wait(0.18); float_mode = "water"
		await wait(0.55)
	# the bite: the float goes under, he jolts and grabs the rod
	float_mode = "dip"; float_pos.y = CAST_TO.y + 7; bob.modulate.a = 0.45
	splash(CAST_TO + Vector2(0, 5), 8, 0.6); ripple(CAST_TO + Vector2(0, 6), 1.6)
	play("bite", 12, false, 5); await anim_done
	# the pull: he yanks, and the catch flies out of the water
	play("reel", 12)
	for k in 8:
		await frame_reached
	bob.modulate.a = 1.0
	var item := Sprite2D.new(); item.texture = T.tex("loot_%s.png" % c[0]); item.position = CAST_TO
	var col: Color = RARITY[c[2]]
	var glow := T.light(item, Vector2.ZERO, col, 0.9 if c[2] != "common" else 0.45, 0.7, 30)
	add_child(item)
	float_mode = "loot"; line_to = item
	snd.catch.play(); splash(CAST_TO, 22, 1.2); ripple(CAST_TO + Vector2(0, 6), 2.0)
	var spin := create_tween(); spin.tween_property(item, "rotation", TAU, 0.9)
	var land: Vector2 = PILE[i % PILE.size()]
	await arc(item, CAST_TO, land, 150, 0.9)
	item.rotation = 0
	line_to = null; float_mode = "hang"
	# a little bounce where it lands
	var b := create_tween(); b.tween_property(item, "position:y", land.y - 6, 0.08); b.tween_property(item, "position:y", land.y, 0.1)
	if c[0] == "x_crate":
		# a crate: it rattles, then pops open with a burst of light
		for k in 6:
			item.rotation = 0.12 if k % 2 == 0 else -0.12
			await wait(0.07)
		item.rotation = 0
		snd.unlock.play()
		item.texture = T.tex("loot_x_crate_open.png")
		burst(land + Vector2(0, -12), Color(1.8, 1.4, 0.5, 1))
		var fl := create_tween(); fl.tween_property(glow, "energy", 3.0, 0.08); fl.tween_property(glow, "energy", 0.9, 0.6)
		glow.color = Color(1.0, 0.8, 0.4)
	elif c[2] != "common":
		burst(land + Vector2(0, -8), Color(col.r * 1.6, col.g * 1.6, col.b * 1.6, 1))
	snd.sparkle.play()
	label(c[1], c[2].capitalize(), col, land + Vector2(0, -26))
	play("cheer", 10); await anim_done
	# keep the last two finds on the pier, fade the oldest
	pile_items.append(item)
	if pile_items.size() > 2:
		var old: Sprite2D = pile_items.pop_front()
		var f := create_tween(); f.tween_property(old, "modulate:a", 0.0, 0.5); f.tween_callback(old.queue_free)
	await wait(0.8)
