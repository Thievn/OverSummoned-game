// The dock's water: drawn over the painting only where the water is (mask). Rows of pixels slide one
// scene-pixel sideways in slow bands, and glints of sunset light wink on and off. Works on the scene's
// own pixel grid (448 x 252), so it stays crisp pixel art.
shader_type canvas_item;
uniform sampler2D mask : filter_nearest;
uniform vec2 grid = vec2(448.0, 252.0);

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }

void fragment() {
	vec2 p = floor(UV * grid);
	float m = texture(mask, UV).r;
	float wob = sin(p.y * 0.9 + TIME * 1.4 + sin(p.x * 0.06 + TIME * 0.4) * 2.0);
	vec2 uv2 = UV + vec2(step(0.55, wob) / grid.x, 0.0);
	vec4 c = texture(TEXTURE, uv2);
	if (texture(mask, uv2).r < 0.5) { c = texture(TEXTURE, UV); }
	// glints: brighter toward the sun (left) and near the horizon
	float tq = floor(TIME * 4.0 + hash(p) * 4.0);
	float g = step(0.9965, hash(p + vec2(tq * 13.0, tq * 7.0)));
	float toward_sun = 0.25 + 1.6 * (1.0 - UV.x) * (1.0 - UV.x);
	c.rgb += vec3(1.0, 0.8, 0.55) * g * 2.6 * toward_sun;
	// slow bands of light rolling across
	float band = smoothstep(0.92, 1.0, sin(p.y * 0.55 - TIME * 1.8 + p.x * 0.04));
	c.rgb += vec3(1.0, 0.78, 0.55) * band * 0.12;
	COLOR = vec4(c.rgb, c.a * m);
}
