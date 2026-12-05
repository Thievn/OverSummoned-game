"""Render a scene's preview loop (base + clip layers + vfx + light flicker) to mp4/webp.

The game will play the layers live; this preview is only for looking at it.
Usage: python3 tools/scenes2/render_preview.py <scene> <vfx_dir>
"""
import sys, os, json, glob, math, subprocess, random
import numpy as np
from PIL import Image

scene, VFX = sys.argv[1], sys.argv[2]
HERE = os.path.dirname(os.path.abspath(__file__))
D = os.path.join(HERE, '..', '..', 'assets', 'v2', 'scenes2', scene)
base = Image.open(f'{D}/base.png').convert('RGBA')
W, H = base.size
meta = json.load(open(f'{D}/layers.json'))
layers = [(l, [Image.open(f) for f in sorted(glob.glob(f"{D}/layers/{l['name']}/*.png"))]) for l in meta['layers']]

def sheet(name):
    j = json.load(open(f'{VFX}/{name}.json')); im = Image.open(f'{VFX}/{name}.png').convert('RGBA')
    fr = [im.crop((f['frame']['x'], f['frame']['y'], f['frame']['x'] + f['frame']['w'], f['frame']['y'] + f['frame']['h'])) for f in j['frames']]
    return fr

def glow(img, cx, cy, r, colour, amount):
    a = np.asarray(img).astype(float)
    yy, xx = np.mgrid[0:H, 0:W]
    f = np.clip(1 - np.hypot(xx - cx, (yy - cy) * 1.3) / r, 0, 1) ** 2 * amount
    a[..., :3] += f[..., None] * np.array(colour)
    return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))

FPS, N = 24, 96  # 4 second loop
vfx = []
if scene == 'fjord':
    snow = sheet('fjord-snowfall'); emb = sheet('fjord-campfire-embers')
    vfx.append(lambda t: [(snow[int(t * 8) % len(snow)], (x, y)) for x in (0, 160, 320) for y in (0, 120, 240)])
    vfx.append(lambda t: [(emb[int(t * 8) % len(emb)], (90 - 24, 204 - 79))])
    lights = [(90, 198, 46, (60, 30, 5), 0.5, 7.0)]
elif scene == 'archive':
    lights = [(151, 30, 26, (70, 45, 10), 0.6, 6.0), (229, 28, 26, (70, 45, 10), 0.6, 7.7), (331, 28, 26, (70, 45, 10), 0.6, 8.9),
              (93, 80, 16, (60, 35, 8), 0.6, 9.4), (210, 120, 14, (60, 35, 8), 0.6, 10.1), (79, 186, 14, (60, 35, 8), 0.6, 8.3),
              (230, 188, 70, (0, 45, 40), 0.5, 1.57)]
elif scene == 'dock':
    lights = []
elif scene == 'blackforest':
    lights = [(107, 106, 18, (70, 40, 8), 0.6, 7.1), (370, 104, 22, (70, 45, 10), 0.7, 9.3)]
elif scene == 'outback':
    lights = []
elif scene == 'bondi':
    lights = []
elif scene == 'vault':
    lights = [(160, 86, 30, (70, 45, 10), 0.6, 7.4), (426, 196, 30, (70, 45, 10), 0.6, 8.6), (92, 140, 26, (60, 38, 8), 0.5, 5.9)]
else:
    gl = sheet('safe-crack-glint')
    def g(t):
        k = int((t - 0.3) * 10)
        return [(gl[k], (172 - 28, 128 - 22))] if 0 <= k < len(gl) else []
    # the safe glint is Smudge's tumbler click; it only plays while he's picking the lock, so not in the empty-scene preview
    if os.environ.get('SHOW_GLINT'): vfx.append(g)
    lights = [(214, 130, 38, (20, 60, 10), 0.5, 5.0), (303, 58, 22, (70, 45, 10), 0.6, 9.0),
              (370, 50, 22, (70, 45, 10), 0.6, 7.3), (428, 62, 24, (70, 45, 10), 0.6, 8.1)]

tmp = f'/tmp/claude-0/s/271025500033/scratchpad/frames/{scene}'; os.makedirs(tmp, exist_ok=True)
for f in glob.glob(tmp + '/*.png'): os.remove(f)
rnd = random.Random(3)
noise = [rnd.random() for _ in range(N)]
for i in range(N):
    t = i / FPS
    c = base.copy()
    for (l, frs) in layers:
        c.alpha_composite(frs[int(t * l['fps']) % len(frs)])
    for (cx, cy, r, col, amp, sp) in lights:
        k = 0.65 + amp * (0.5 + 0.5 * math.sin(t * sp)) * 0.6 + 0.15 * noise[(i + cx) % N]
        c = glow(c, cx, cy, r, col, k)
    for fn in vfx:
        for (im, pos) in fn(t): c.alpha_composite(im, pos) if pos[0] >= 0 and pos[1] >= 0 else c.paste(im, pos, im)
    c.convert('RGB').resize((W * 4, H * 4), Image.NEAREST).save(f'{tmp}/{i:03d}.png')  # 4x: the video's half-size colour blocks line up with whole pixels (3x smeared the reds)
out = os.path.join(D, f'{scene}_preview.mp4')
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-framerate', str(FPS), '-i', f'{tmp}/%03d.png', '-c:v', 'libx264',
                '-pix_fmt', 'yuv420p', '-crf', '14', '-movflags', '+faststart', out], check=True)
Image.open(f'{tmp}/000.png').save(os.path.join(D, f'{scene}_poster.webp'), quality=88)
print(scene, os.path.getsize(out) // 1024, 'KB')
