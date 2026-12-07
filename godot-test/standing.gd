# Test 2: Smudge standing on the summoning circle in the Archive. Every light here comes from something
# in the picture: the hanging lanterns, the candles and the circle under his feet. The candles flicker,
# the circle breathes, and every few seconds it flares and lights him from below.
# Everything is at the scene's own pixel size (448 x 252); the camera shows the whole room at 2x.
extends Node2D

const T = preload("res://common.gd")
const ZOOM := 2.0
const CAM := Vector2(224, 126)
const FEET := Vector2(225, 189)
const LANTERNS := [Vector2(224, 22), Vector2(131, 71), Vector2(384, 71)]
const CANDLES := [Vector2(100, 57), Vector2(66, 94), Vector2(119, 121), Vector2(316, 97), Vector2(342, 121), Vector2(416, 95)]
const CIRCLE := Vector2(225, 177)

var smudge: Sprite2D
var fi := 0
var acc := 0.0
var t := 0.0
var warm := []
var circle_light: PointLight2D
var glow_mat: ShaderMaterial
var flare := 0.0
var next_flare := 3.0
var snd_summon: AudioStreamPlayer
var ui: CanvasLayer

func _ready() -> void:
	T.environment(self, 0.9)
	var cm := CanvasModulate.new(); cm.color = T.shade(Color(0.6, 0.56, 0.68)); add_child(cm)
	var cam := Camera2D.new(); cam.zoom = Vector2(ZOOM, ZOOM); cam.position = CAM; add_child(cam)
	var bg := Sprite2D.new(); bg.centered = false; bg.texture = T.lit("archive.png", "archive_n.png"); add_child(bg)

	# the glowing parts, under Smudge: the circle's lines and the candle flames
	var glow := Sprite2D.new(); glow.centered = false; glow.texture = T.tex("archive.png")
	glow_mat = ShaderMaterial.new(); glow_mat.shader = load("res://emissive.gdshader")
	glow_mat.set_shader_parameter("circle", T.tex("archive_circle.png"))
	glow_mat.set_shader_parameter("flames", T.tex("archive_flames.png"))
	glow.material = glow_mat; add_child(glow)
	# his shadow, then Smudge (approved pixel Smudge C, 8-frame idle with a blink, at the room's pixel size)
	var sh := Sprite2D.new(); sh.texture = T.glow_tex(64); sh.modulate = Color(0, 0, 0, 0.55); sh.scale = Vector2(0.75, 0.17); sh.position = FEET; add_child(sh)
	smudge = Sprite2D.new(); smudge.centered = false; smudge.texture = T.lit("stand.png", "stand_n.png"); smudge.hframes = 8
	smudge.position = FEET - Vector2(50, 92); add_child(smudge)

	for p in LANTERNS:
		warm.append([T.light(self, p, Color(1.0, 0.7, 0.36), 1.4, 1.0, 40), 1.4, randf() * 10.0])
	for p in CANDLES:
		warm.append([T.light(self, p, Color(1.0, 0.75, 0.42), 0.9, 0.4, 25), 0.9, randf() * 10.0])
	circle_light = T.light(self, CIRCLE, Color(0.3, 1.0, 0.9), 1.2, 0.8, 15)
	# soft warm light in front of him: the lanterns' glow bouncing back off the room
	T.light(self, FEET + Vector2(-10, -55), Color(1.0, 0.8, 0.6), 0.85, 0.55, 90)
	circle_light.scale = Vector2(1.0, 0.55)

	ui = CanvasLayer.new(); ui.layer = 1; add_child(ui)
	T.specks(ui, Rect2(250, 330, 400, 60), 24, Color(0.5, 1.6, 1.4, 1), 3.0, 30.0, Vector2(0, -18), 2)   # motes rising off the circle
	T.specks(ui, Rect2(60, 20, 780, 320), 20, Color(1.2, 1.0, 0.7, 0.45), 7.0, 6.0, Vector2.ZERO, 2)                 # dust in the lamplight

	snd_summon = T.sound(self, "summon", -8.0)
	var amb := T.sound(self, "amb_archive", -10.0); amb.stream.loop = true; amb.play()

func _process(d: float) -> void:
	t += d
	acc += d
	if acc > 1.0 / 7.0:
		acc -= 1.0 / 7.0
		fi = (fi + 1) % 8
		smudge.frame = fi
	for w in warm:
		var ph: float = w[2]
		w[0].energy = T.lk() * w[1] * (1.0 + 0.1 * sin(t * 11.0 + ph) + 0.07 * sin(t * 23.0 + ph * 2.0))
	# the circle breathes, and now and then flares
	next_flare -= d
	if next_flare <= 0.0:
		next_flare = 6.5
		flare = 1.0
		snd_summon.play()
		burst()
	flare = max(0.0, flare - d * 0.7)
	var breathe := 0.5 + 0.5 * sin(t * 1.8)
	circle_light.energy = (1.0 + 0.35 * breathe + 3.0 * flare) * T.lk()
	glow_mat.set_shader_parameter("power", 0.35 + 0.25 * breathe + 1.4 * flare)
	glow_mat.set_shader_parameter("flicker", 1.0 + 0.12 * sin(t * 17.0))

func burst() -> void:
	var p := CPUParticles2D.new()
	p.position = (CIRCLE - CAM) * ZOOM + Vector2(448, 252); p.one_shot = true; p.explosiveness = 0.8; p.amount = 50; p.lifetime = 1.6
	p.emission_shape = CPUParticles2D.EMISSION_SHAPE_RECTANGLE; p.emission_rect_extents = Vector2(220, 40)
	p.direction = Vector2(0, -1); p.spread = 15; p.gravity = Vector2(0, -30)
	p.initial_velocity_min = 30; p.initial_velocity_max = 110
	p.scale_amount_min = 2; p.scale_amount_max = 2
	var r := Gradient.new(); r.set_color(0, Color(0.6, 2.0, 1.8, 1)); r.set_color(1, Color(0.4, 1.2, 1.1, 0))
	p.color_ramp = r
	ui.add_child(p); p.emitting = true
	get_tree().create_timer(2.5).timeout.connect(p.queue_free)
