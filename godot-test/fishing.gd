# Test 1: Smudge fishing off the Roman Dock at sunset. He casts back over his shoulder, the float lands
# with a splash and bobs, he gets bored and yawns, something nibbles, it bites (he gasps), he heaves
# (gritted teeth), and whatever comes up flies onto the pier with a light in its rarity colour. Crates
# and chests rattle and pop open. He cheers every catch.
# Everything is at the scene's own pixel size (448 x 252); the camera shows the whole scene at 2x.
extends Node2D

const T = preload("res://common.gd")
const ZOOM := 2.0
const SEAT := Vector2(215, 166)              # where he sits, on the near edge of the pier
const SM := SEAT - Vector2(65, 102)          # top-left of his 160 x 128 frames
const LANTERN := Vector2(78, 98)             # top-left of the lantern post (64 x 64)
const CAST_TO := Vector2(330, 222)           # where the float lands
const PILE := [Vector2(308, 160), Vector2(334, 152), Vector2(288, 150)]
const CAM := Vector2(224, 126)          # the whole scene, at its own proportions
const RARITY := {"common": Color("#c9cfdc"), "uncommon": Color("#3ecf6b"), "rare": Color("#4a8dff"), "epic": Color("#b06bff")}
# what comes up, in order (a fixed list so the recording always shows a chest and a crate).
# [art, name, rarity, opens into]. Names and rarities from data/rules.json, except the chest (test only).
const CATCHES := [
	["carp", "Golden Carp", "common", ""],
	["chest", "Sunken Chest", "rare", "chest_open"],
	["lamp", "Oil Lamp", "uncommon", ""],
	["eel", "Rift Eel", "common", ""],
	["rift", "Rift Crate", "rare", "rift_open"],
	["denarius", "Silver Denarius", "common", ""],
]

var meta: Dictionary
var sheets := {}
var smudge: Sprite2D
var anim := "idle"
var fi := 0
var acc := 0.0
var fps := 10.0
var looping := true
signal anim_done
signal frame_reached(n)

var line: Line2D
var bob: Sprite2D
var float_pos := Vector2.ZERO
var float_mode := "hang"      # hang (under the rod tip), fly, water, dip, loot
var line_to: Node2D = null    # while a catch is flying, the line follows it
var t := 0.0
var lantern_light: PointLight2D
var ui: CanvasLayer
var font: FontFile
var snd := {}
var pile_items := []

class Ripple extends Node2D:
	var r := 1.0
	var life := 1.2
	var age := 0.0
	var big := 1.0
	func _process(d):
		age += d
		r += d * 9.0 * big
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
	cm.color = T.shade(Color(0.78, 0.72, 0.8))
	add_child(cm)

	var cam := Camera2D.new(); cam.zoom = Vector2(ZOOM, ZOOM); cam.position = CAM; add_child(cam)
	var dock := T.lit("dock.png", "dock_n.png")
	var bg := Sprite2D.new(); bg.centered = false; bg.texture = dock; add_child(bg)
	# the water: the same picture again, only where the water is, with moving rows and sun glints
	var water := Sprite2D.new(); water.centered = false; water.texture = dock
	var sm := ShaderMaterial.new(); sm.shader = load("res://water.gdshader")
	sm.set_shader_parameter("mask", T.tex("dock_water.png"))
	water.material = sm; add_child(water)

	var lan := Sprite2D.new(); lan.centered = false; lan.position = LANTERN; lan.texture = T.tex("lantern.png"); add_child(lan)

	# a soft shadow where he sits
	var sh := Sprite2D.new(); sh.texture = T.glow_tex(64); sh.modulate = Color(0, 0, 0, 0.45); sh.scale = Vector2(0.7, 0.12); sh.position = SEAT + Vector2(-4, 0); add_child(sh)

	for n in meta.keys():
		sheets[n] = T.lit("fish_%s.png" % n, "fish_%s_n.png" % n)
	smudge = Sprite2D.new(); smudge.centered = false; smudge.position = SM; add_child(smudge)
	play("idle", 6, true)

	line = Line2D.new(); line.width = 1.0; line.antialiased = false; line.default_color = Color(0.95, 0.92, 0.85, 0.75); add_child(line)
	bob = Sprite2D.new(); bob.texture = T.tex("float.png"); bob.centered = false; add_child(bob)

	# lights: the low sun behind the town on the left, the lantern beside him, a cool sky fill from the
	# right, and warm light bouncing up off the water onto his front
	T.light(self, Vector2(10, 80), Color(1.0, 0.62, 0.32), 1.2, 2.6, 30)
	lantern_light = T.light(self, LANTERN + Vector2(40, 30), Color(1.0, 0.72, 0.38), 1.5, 0.75, 30)
	T.light(self, Vector2(460, 20), Color(0.55, 0.65, 1.0), 0.45, 2.6, 40)
	T.light(self, SEAT + Vector2(60, 10), Color(1.0, 0.78, 0.58), 1.6, 0.75, 70)

	ui = CanvasLayer.new(); ui.layer = 1; add_child(ui)
	T.specks(ui, Rect2(0, 0, 300, 330), 14, Color(1.6, 1.3, 0.55, 1), 5.0, 14.0, Vector2.ZERO, 2)          # fireflies by the shore
	T.specks(ui, Rect2(0, 0, 896, 330), 16, Color(1.1, 0.9, 0.7, 0.5), 6.0, 9.0, Vector2.ZERO, 2)      # dust in the sunset

	for n in ["plop", "whoosh", "catch", "sparkle", "unlock", "blip"]:
		snd[n] = T.sound(self, n, -4.0)
	var amb := T.sound(self, "amb_dock", -10.0); amb.stream.loop = true; amb.play()
	run()

# ---------------------------------------------------------------- Smudge's frames
func play(name: String, speed := 10.0, loop := false) -> void:
	anim = name; fi = 0; acc = 0.0; fps = speed; looping = loop
	smudge.texture = sheets[name]; smudge.hframes = int(meta[name].n); smudge.frame = 0

func tip() -> Vector2:
	var p = meta[anim].tip[fi]
	return SM + Vector2(p[0], p[1])

func _process(d: float) -> void:
	t += d
	acc += d
	if acc >= 1.0 / fps:
		acc -= 1.0 / fps
		var last := int(meta[anim].n) - 1
		if fi < last:
			fi += 1; frame_reached.emit(fi)
		elif looping:
			fi = 0
		else:
			play("idle", 6, true)
			anim_done.emit()
		smudge.frame = fi
	# the lantern flickers
	lantern_light.energy = (1.5 + 0.18 * sin(t * 13.0) + 0.12 * sin(t * 31.0 + 1.0)) * T.lk()
	# the float
	match float_mode:
		"hang":
			float_pos = tip() + Vector2(round(sin(t * 1.3)), 16)
		"water":
			float_pos.y = CAST_TO.y + round(sin(t * 2.4) * 0.6)
	bob.visible = float_mode in ["hang", "fly", "water", "dip"]
	bob.position = (float_pos - Vector2(3, 1)).round()
	var end := float_pos
	if line_to != null:
		end = line_to.position
	draw_line_to(tip(), end, 6.0 if float_mode == "water" else 2.0)

func draw_line_to(a: Vector2, b: Vector2, slack: float) -> void:
	var pts := PackedVector2Array()
	var c := (a + b) / 2 + Vector2(0, slack)
	for i in 17:
		var k := i / 16.0
		pts.append(((1 - k) * (1 - k) * a + 2 * (1 - k) * k * c + k * k * b).round())
	line.points = pts

# ---------------------------------------------------------------- effects
func ripple(at: Vector2, big := 1.0) -> void:
	var r := Ripple.new(); r.position = at.round(); r.big = big; r.life = 1.0 + big * 0.5; add_child(r)

func splash(at: Vector2, n := 14, power := 1.0) -> void:
	var p := CPUParticles2D.new()
	p.position = at; p.one_shot = true; p.explosiveness = 1.0; p.amount = n; p.lifetime = 0.8
	p.direction = Vector2(0, -1); p.spread = 35; p.gravity = Vector2(0, 210)
	p.initial_velocity_min = 25 * power; p.initial_velocity_max = 60 * power
	p.scale_amount_min = 1; p.scale_amount_max = 1
	p.color = Color(0.85, 0.95, 1.0, 0.9)
	add_child(p); p.emitting = true
	get_tree().create_timer(1.5).timeout.connect(p.queue_free)

func burst(at: Vector2, col: Color, n := 30) -> void:
	var p := CPUParticles2D.new()
	p.position = scr(at); p.one_shot = true; p.explosiveness = 0.9; p.amount = n; p.lifetime = 1.1
	p.direction = Vector2(0, -1); p.spread = 70
	p.initial_velocity_min = 90; p.initial_velocity_max = 300; p.gravity = Vector2(0, 420)
	p.scale_amount_min = 2; p.scale_amount_max = 2
	p.color = col
	ui.add_child(p); p.emitting = true
	get_tree().create_timer(2.0).timeout.connect(p.queue_free)

func scr(w: Vector2) -> Vector2:
	return (w - CAM) * ZOOM + Vector2(448, 252)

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

func loot_sprite(art: String) -> Sprite2D:
	var s := Sprite2D.new(); s.texture = T.lit("loot_%s.png" % art, "loot_%s_n.png" % art)
	return s

# ---------------------------------------------------------------- one catch after another
func run() -> void:
	await wait(1.5)
	var i := 0
	while true:
		await one_catch(CATCHES[i % CATCHES.size()], i)
		i += 1

func one_catch(c: Array, i: int) -> void:
	# cast: rod back over his shoulder, then the forward whip throws the float out onto the water
	play("cast", 10)
	while fi < 8:
		await frame_reached
	snd.whoosh.play()
	float_mode = "fly"
	var from := float_pos
	var tw := create_tween()
	tw.tween_method(func(k): float_pos = (from.lerp(CAST_TO, k) - Vector2(0, 45 * 4 * k * (1 - k))).round(), 0.0, 1.0, 0.75)
	await tw.finished
	float_mode = "water"; snd.plop.play()
	splash(CAST_TO + Vector2(0, 2), 10, 0.7); ripple(CAST_TO + Vector2(0, 3), 1.2)
	await wait(0.35); ripple(CAST_TO + Vector2(0, 3), 0.8)
	if anim == "cast":
		await anim_done
	# waiting; every other time he gets bored and yawns
	await wait(1.6)
	if i % 2 == 0:
		play("yawn", 7); await anim_done
		await wait(0.5)
	# nibbles
	for k in 2:
		snd.blip.play()
		float_mode = "dip"; float_pos.y = CAST_TO.y + 2; ripple(CAST_TO + Vector2(0, 3), 0.5)
		await wait(0.18); float_mode = "water"
		await wait(0.6)
	# the bite: the float goes under, he gasps and grabs the rod
	float_mode = "dip"; float_pos.y = CAST_TO.y + 4; bob.modulate.a = 0.45
	splash(CAST_TO + Vector2(0, 2), 8, 0.6); ripple(CAST_TO + Vector2(0, 3), 1.6)
	play("bite", 10); await anim_done
	# the pull: teeth gritted, he heaves, and at the top of the yank the catch flies out of the water
	play("reel", 9)
	while fi < 7:
		await frame_reached
	bob.modulate.a = 1.0
	var item := loot_sprite(c[0]); item.position = CAST_TO
	var col: Color = RARITY[c[2]]
	var glow := T.light(item, Vector2.ZERO, col, 0.9 if c[2] != "common" else 0.5, 0.35, 20)
	add_child(item)
	float_mode = "loot"; line_to = item
	snd.catch.play(); splash(CAST_TO, 22, 1.2); ripple(CAST_TO + Vector2(0, 3), 2.0)
	var spin := create_tween(); spin.tween_property(item, "rotation", TAU, 0.9)
	var land: Vector2 = PILE[i % PILE.size()]
	await arc(item, CAST_TO, land, 75, 0.9)
	item.rotation = 0
	line_to = null; float_mode = "hang"
	if anim == "reel":
		await anim_done
	play("cheer", 9)
	# a little bounce where it lands
	var b := create_tween(); b.tween_property(item, "position:y", land.y - 3, 0.08); b.tween_property(item, "position:y", land.y, 0.1)
	if c[3] != "":
		# a chest or a crate: it rattles, then pops open with a burst of light
		await wait(0.2)
		for k in 6:
			item.rotation = 0.12 if k % 2 == 0 else -0.12
			await wait(0.07)
		item.rotation = 0
		snd.unlock.play()
		item.texture = T.lit("loot_%s.png" % c[3], "loot_%s_n.png" % c[3])
		var gold: bool = c[0] == "chest"
		var bc := Color(1.8, 1.4, 0.5, 1) if gold else Color(0.6, 1.8, 1.7, 1)
		burst(land + Vector2(0, -8), bc, 40)
		glow.color = Color(1.0, 0.8, 0.4) if gold else Color(0.4, 1.0, 0.95)
		var fl := create_tween(); fl.tween_property(glow, "energy", 3.0 * T.lk(), 0.08); fl.tween_property(glow, "energy", 1.0 * T.lk(), 0.6)
		if gold:
			# a handful of coins hops out of the chest
			var coins := loot_sprite("coins"); add_child(coins)
			arc(coins, land + Vector2(0, -6), land + Vector2(18, 4), 22, 0.5)
			pile_items.append(coins)
	elif c[2] != "common":
		burst(land + Vector2(0, -6), Color(col.r * 1.6, col.g * 1.6, col.b * 1.6, 1))
	snd.sparkle.play()
	label(c[1], c[2].capitalize(), col, land + Vector2(0, -16))
	await anim_done
	# keep the last two finds on the pier, fade the older ones
	pile_items.append(item)
	while pile_items.size() > 2:
		var old: Sprite2D = pile_items.pop_front()
		var f := create_tween(); f.tween_property(old, "modulate:a", 0.0, 0.5); f.tween_callback(old.queue_free)
	await wait(0.8)
