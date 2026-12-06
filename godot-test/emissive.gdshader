// Draws only the parts of the Archive that give off their own light (the circle's lines and the candle
// flames), brighter than white so the glow picks them up. The masks come from tools/prep.py.
shader_type canvas_item;
render_mode unshaded;
// the room is darkened to about half, so these are boosted to come out bright
uniform sampler2D circle : filter_nearest;
uniform sampler2D flames : filter_nearest;
uniform float power = 0.5;
uniform float flicker = 1.0;

void fragment() {
	vec4 c = texture(TEXTURE, UV);
	float a = texture(circle, UV).r;
	float f = texture(flames, UV).r;
	vec3 col = (c.rgb * a * (0.9 + power) + c.rgb * f * 1.5 * flicker) * 1.9;
	COLOR = vec4(col, max(a, f));
}
