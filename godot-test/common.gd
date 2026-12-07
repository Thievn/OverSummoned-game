# Shared helpers for the two test scenes. Art is loaded straight from the PNG files at start-up, so the
# project runs the moment it is opened, with no import step.
extends RefCounted

static func tex(path: String) -> ImageTexture:
	var img := Image.load_from_file(ProjectSettings.globalize_path("res://art/" + path))
	return ImageTexture.create_from_image(img)

# A sprite sheet with its normal map, so 2D lights shade it as if it had shape.
static func lit(path: String, normal: String) -> CanvasTexture:
	var c := CanvasTexture.new()
	c.diffuse_texture = tex(path)
	c.normal_texture = tex(normal)
	c.specular_color = Color(1, 0.9, 0.8)
	c.specular_shininess = 0.35
	return c

# A soft round light shape.
static func glow_tex(size := 256, hard := 0.0) -> GradientTexture2D:
	var g := Gradient.new()
	g.set_color(0, Color(1, 1, 1, 1))
	g.set_color(1, Color(1, 1, 1, 0))
	if hard > 0.0:
		g.add_point(hard, Color(1, 1, 1, 0.6))
	var t := GradientTexture2D.new()
	t.gradient = g
	t.fill = GradientTexture2D.FILL_RADIAL
	t.fill_from = Vector2(0.5, 0.5)
	t.fill_to = Vector2(1.0, 0.5)
	t.width = size
	t.height = size
	return t

# Godot has two ways of drawing. Forward+ (the full one) keeps colours brighter than white and blooms them;
# Compatibility (older graphics cards, and every web export) clips them, so the same lights wash the
# picture out. Lights are toned down there so both look alike.
static func lk() -> float:
	return 0.55 if RenderingServer.get_rendering_device() == null else 1.0   # no rendering device = Compatibility

# How dark the scene's shade is: Forward+ needs less, or it comes out muddy next to Compatibility.
static func shade(c: Color) -> Color:
	if RenderingServer.get_rendering_device() == null:
		return c
	return c.lerp(Color(1, 1, 1), 0.55)

static func light(parent: Node, pos: Vector2, col: Color, energy: float, scale: float, height := 40.0) -> PointLight2D:
	var l := PointLight2D.new()
	l.texture = glow_tex()
	l.position = pos
	l.color = col
	l.energy = energy * lk()
	l.texture_scale = scale
	l.height = height
	parent.add_child(l)
	return l

static func sound(parent: Node, name: String, vol := 0.0) -> AudioStreamPlayer:
	var p := AudioStreamPlayer.new()
	p.stream = AudioStreamOggVorbis.load_from_file(ProjectSettings.globalize_path("res://sfx/" + name + ".ogg"))
	p.volume_db = vol
	parent.add_child(p)
	return p

static func font() -> FontFile:
	var f := FontFile.new()
	f.load_dynamic_font(ProjectSettings.globalize_path("res://art/cinzel.woff2"))
	return f

# The glow on bright things (lights, the circle, rare loot). Only works with the Forward+ or Mobile renderer.
static func environment(parent: Node, strength := 0.9) -> void:
	var e := Environment.new()
	e.background_mode = Environment.BG_CANVAS
	e.background_canvas_max_layer = 2
	e.glow_enabled = true
	e.glow_intensity = strength
	e.glow_strength = 1.0
	e.glow_bloom = 0.04
	e.glow_hdr_threshold = 1.1
	e.glow_blend_mode = Environment.GLOW_BLEND_MODE_SCREEN
	e.set_glow_level(0, 1.0)
	e.set_glow_level(1, 1.0)
	e.set_glow_level(2, 0.6)
	e.set_glow_level(3, 0.3)
	var w := WorldEnvironment.new()
	w.environment = e
	parent.add_child(w)

# Small square specks drifting about: fireflies, dust, sparks.
# px: the size of one speck in screen pixels (match it to the camera zoom so specks are one scene pixel)
static func specks(parent: Node, rect: Rect2, amount: int, col: Color, life := 4.0, vel := 8.0, grav := Vector2.ZERO, px := 2) -> CPUParticles2D:
	var p := CPUParticles2D.new()
	p.amount = amount
	p.lifetime = life
	p.preprocess = life
	p.emission_shape = CPUParticles2D.EMISSION_SHAPE_RECTANGLE
	p.emission_rect_extents = rect.size / 2
	p.position = rect.position + rect.size / 2
	p.direction = Vector2(0, -1)
	p.spread = 180
	p.initial_velocity_min = vel * 0.3
	p.initial_velocity_max = vel
	p.gravity = grav
	p.scale_amount_min = px
	p.scale_amount_max = px
	var r := Gradient.new()
	r.set_color(0, Color(col.r, col.g, col.b, 0))
	r.add_point(0.25, col)
	r.add_point(0.75, col)
	r.set_color(r.get_point_count() - 1, Color(col.r, col.g, col.b, 0))
	p.color_ramp = r
	parent.add_child(p)
	return p
