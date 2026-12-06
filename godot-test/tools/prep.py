# Prepares the art for the Godot lighting test (godot-test/). Run from the repo root:
#   python3 godot-test/tools/prep.py
# Everything it writes goes in godot-test/art/. Nothing here draws a character: it only cuts, scales and
# measures art that already exists, and works out "normal maps" (which way each pixel faces) from the
# sprite's own shape so Godot's lights can shade it.
import json, os
import numpy as np
from PIL import Image

ROOT = os.getcwd()
OUT = os.path.join(ROOT, 'godot-test', 'art')
os.makedirs(OUT, exist_ok=True)
FISH = os.path.join(ROOT, 'art2', 'pixel', 'smudge', 'fishing2')


def box_blur(a, r):
    if r <= 0:
        return a
    k = 2 * r + 1
    p = np.pad(a, r, mode='edge')
    c = p.cumsum(0); c = np.vstack([np.zeros((1, c.shape[1])), c]); a1 = (c[k:] - c[:-k]) / k
    c = a1.cumsum(1); c = np.hstack([np.zeros((c.shape[0], 1)), c]); return (c[:, k:] - c[:, :-k]) / k


def normal_map(img, depth=5, strength=2.2):
    """A rounded 'pillow' height from the distance to the sprite's edge, plus a little of the art's own
    light and dark, turned into an OpenGL-style normal map (green = up), which is what Godot reads."""
    a = np.asarray(img)[:, :, 3] > 8
    rgb = np.asarray(img)[:, :, :3].astype(float).mean(2) / 255
    d = np.zeros(a.shape); cur = a.copy()
    for i in range(depth):
        d += cur
        n = cur.copy()
        n[1:, :] &= cur[:-1, :]; n[:-1, :] &= cur[1:, :]; n[:, 1:] &= cur[:, :-1]; n[:, :-1] &= cur[:, 1:]
        cur = n
    h = np.sqrt(d / depth)
    h = box_blur(h, 1) * 0.8 + box_blur(rgb * a, 1) * 0.25
    gx = np.zeros_like(h); gy = np.zeros_like(h)
    gx[:, 1:-1] = h[:, 2:] - h[:, :-2]; gy[1:-1, :] = h[2:, :] - h[:-2, :]
    nx, ny, nz = -gx * strength, gy * strength, np.ones_like(h)
    l = np.sqrt(nx * nx + ny * ny + nz * nz)
    n = np.stack([nx / l, ny / l, nz / l], 2) * 0.5 + 0.5
    out = (n * 255).astype(np.uint8)
    out = np.dstack([out, (a * 255).astype(np.uint8)])
    out[~a] = (128, 128, 255, 0)
    return Image.fromarray(out, 'RGBA')


def sheet(frames):
    w, h = frames[0].size
    s = Image.new('RGBA', (w * len(frames), h), (0, 0, 0, 0))
    for i, f in enumerate(frames):
        s.paste(f, (i * w, 0))
    return s


def strip_line(f):
    """Pixel Lab drew a bit of fishing line on a few frames. Godot draws the real line, so take those
    thin pale pixels off (only out past his paws, where nothing else is pale)."""
    a = np.asarray(f).copy(); r, g, b, al = [a[:, :, i].astype(int) for i in range(4)]
    mx = np.maximum(np.maximum(r, g), b); mn = np.minimum(np.minimum(r, g), b)
    pale = (al > 0) & (mx > 150) & (mx - mn < 60)
    pale[:, :130] = False
    a[pale] = 0
    return Image.fromarray(a, 'RGBA')


def rod_tip(f):
    a = np.asarray(f).astype(int)
    rod = (a[:, :, 3] > 8) & (a[:, :, 0] > a[:, :, 2] + 20)
    ys, xs = np.nonzero(rod[:, 100:]); xs = xs + 100
    i = np.argmax(xs - 0.6 * ys)
    return [int(xs[i]), int(ys[i])]


# --- the dock and the archive, at 2x so one scene pixel is two screen pixels
dock = Image.open(os.path.join(ROOT, 'art', 'scenes-full', 'dock_out.png')).convert('RGBA')
dock2 = dock.resize((dock.width * 2, dock.height * 2), Image.NEAREST); dock2.save(os.path.join(OUT, 'dock.png'))
# where the water is: blue-green pixels below the far shore line
hsv = np.asarray(dock.convert('HSV')).astype(float)
rgb = np.asarray(dock)[:, :, :3].astype(float)
water = (hsv[:, :, 0] > 100) & (hsv[:, :, 0] < 150) & (hsv[:, :, 1] > 60) & (rgb[:, :, 2] > 70)
water[:70, :] = False
m = Image.fromarray((water * 255).astype(np.uint8), 'L').resize(dock2.size, Image.NEAREST)
m.save(os.path.join(OUT, 'dock_water.png'))
arch = Image.open(os.path.join(ROOT, 'art', 'scenes-full', 'archive_out.png')).convert('RGBA')
arch.resize((arch.width * 2, arch.height * 2), Image.NEAREST).save(os.path.join(OUT, 'archive.png'))

# --- Smudge fishing (Pixel Lab, from his real side drawing; raw frames in art2/pixel/smudge/fishing2/raw)
meta = {}
for name in ['idle', 'yawn', 'bite', 'reel', 'cheer', 'cast']:
    d = os.path.join(FISH, 'raw', name)
    frames = [strip_line(Image.open(os.path.join(d, f)).convert('RGBA')) for f in sorted(os.listdir(d))]
    sheet(frames).save(os.path.join(OUT, 'fish_%s.png' % name))
    sheet([normal_map(f) for f in frames]).save(os.path.join(OUT, 'fish_%s_n.png' % name))
    meta[name] = {'n': len(frames), 'w': frames[0].width, 'h': frames[0].height, 'tip': [rod_tip(f) for f in frames]}
json.dump(meta, open(os.path.join(OUT, 'fish.json'), 'w'))

# the float, cut from the first sitting pose (before the line was taken off)
sit = Image.open(os.path.join(FISH, 'sit_a.png')).convert('RGBA')
fl = sit.crop((160, 118, 190, 144)); fl = fl.crop(fl.getbbox()); fl.save(os.path.join(OUT, 'float.png'))

# --- Smudge standing (approved pixel Smudge C, 8-frame idle with a blink)
st = Image.open(os.path.join(ROOT, 'art2', 'pixel', 'smudge', 'v2', 'smudge_idle_200_sheet.png')).convert('RGBA')
frames = [st.crop((i * 200, 0, i * 200 + 200, 200)) for i in range(st.width // 200)]
sheet(frames).save(os.path.join(OUT, 'stand.png'))
sheet([normal_map(f, depth=7) for f in frames]).save(os.path.join(OUT, 'stand_n.png'))

# --- loot: the game's painted icons, shrunk to 24 px pixel art and doubled to match the scene's pixels
LOOT = ['bath_carp', 'bath_coin', 'x_crate', 'x_crate_open', 'bath_lamp', 'bath_wreath', 'bath_eel', 'j_dock_7', 'bath_scroll']
for n in LOOT:
    im = Image.open(os.path.join(ROOT, 'assets', 'v2', 'loot', n + '.webp')).convert('RGBA')
    im = im.crop(im.getbbox()); s = 26 if n.startswith('x_crate') else 22
    r = s / max(im.size); im = im.resize((max(1, round(im.width * r)), max(1, round(im.height * r))), Image.LANCZOS)
    a = im.getchannel('A').point(lambda v: 255 if v > 110 else 0)
    q = im.convert('RGB').quantize(24, method=Image.MEDIANCUT).convert('RGB'); q.putalpha(a)
    q.resize((q.width * 2, q.height * 2), Image.NEAREST).save(os.path.join(OUT, 'loot_%s.png' % n))
# glowing parts (lit from inside, so they stay bright in the dark): the summoning circle and the candle flames
a2 = np.asarray(arch.resize((arch.width * 2, arch.height * 2), Image.NEAREST)).astype(int)
r, g, b = a2[:, :, 0], a2[:, :, 1], a2[:, :, 2]
circle = (g > 150) & (b > 140) & (r < 140)
flame = (r > 225) & (g > 190) & (b < 200)
Image.fromarray((circle * 255).astype(np.uint8), 'L').save(os.path.join(OUT, 'archive_circle.png'))
Image.fromarray((flame * 255).astype(np.uint8), 'L').save(os.path.join(OUT, 'archive_flames.png'))
lan = Image.open(os.path.join(FISH, 'lantern_post.png')).convert('RGBA')
lan.resize((128, 128), Image.NEAREST).save(os.path.join(OUT, 'lantern.png'))
print('done', sorted(os.listdir(OUT)))
