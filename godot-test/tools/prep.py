# Prepares the art for the Godot lighting test (godot-test/). Run from the repo root:
#   python3 godot-test/tools/clean_frames.py   (once, cleans Pixel Lab's fishing frames)
#   python3 godot-test/tools/prep.py
# Everything it writes goes in godot-test/art/. Nothing here draws anything: it only cuts and lays out
# art that already exists. Every piece is kept at the scenes' own pixel size (one art pixel is one scene
# pixel), so nothing in the scene has bigger or smaller pixels than anything else. Godot's camera does the
# zooming.
#
# Normal maps (which way each pixel faces, so Godot's lights shade the art) come from Pixel Lab's normal-map
# tool and are kept in art2/pixel/smudge/fishing3/normals/.
import json, os, shutil
import numpy as np
from PIL import Image

ROOT = os.getcwd()
OUT = os.path.join(ROOT, 'godot-test', 'art')
F3 = os.path.join(ROOT, 'art2', 'pixel', 'smudge', 'fishing3')
NRM = os.path.join(F3, 'normals')

# start clean, but keep the font
for f in os.listdir(OUT):
    if f != 'cinzel.woff2':
        os.remove(os.path.join(OUT, f))


def save(img, name):
    img.save(os.path.join(OUT, name))


def sheet(frames):
    w, h = frames[0].size
    s = Image.new('RGBA', (w * len(frames), h), (0, 0, 0, 0))
    for i, f in enumerate(frames):
        s.paste(f, (i * w, 0))
    return s


def fix_normal(n, diffuse):
    """Pixel Lab's map, with its alpha matched to the art (so no stray edge pixels get lit)."""
    a = np.asarray(n.convert('RGBA')).copy()
    d = np.asarray(diffuse.convert('RGBA'))
    a[:, :, 3] = np.where(d[:, :, 3] > 0, 255, 0)
    a[d[:, :, 3] == 0, :3] = (128, 128, 255)
    return Image.fromarray(a, 'RGBA')


# --- the scenes, at their own size (448 x 252)
for name, src in (('dock', 'dock_out.png'), ('archive', 'archive_out.png')):
    im = Image.open(os.path.join(ROOT, 'art', 'scenes-full', src)).convert('RGBA')
    save(im, name + '.png')
    save(fix_normal(Image.open(os.path.join(NRM, name + '.png')), im), name + '_n.png')

dock = Image.open(os.path.join(OUT, 'dock.png'))
hsv = np.asarray(dock.convert('HSV')).astype(float)
rgb = np.asarray(dock)[:, :, :3].astype(float)
water = (hsv[:, :, 0] > 100) & (hsv[:, :, 0] < 150) & (hsv[:, :, 1] > 60) & (rgb[:, :, 2] > 70)
water[:70, :] = False
save(Image.fromarray((water * 255).astype(np.uint8), 'L'), 'dock_water.png')

arch = np.asarray(Image.open(os.path.join(OUT, 'archive.png'))).astype(int)
r, g, b = arch[:, :, 0], arch[:, :, 1], arch[:, :, 2]
circle = (g > 150) & (b > 140) & (r < 140)
flame = (r > 225) & (g > 190) & (b < 200)
save(Image.fromarray((circle * 255).astype(np.uint8), 'L'), 'archive_circle.png')
save(Image.fromarray((flame * 255).astype(np.uint8), 'L'), 'archive_flames.png')

# --- Smudge fishing: cleaned Pixel Lab frames (160 x 128 each), one strip per animation
meta = json.load(open(os.path.join(F3, 'clean', 'fish.json')))
for name, m in meta.items():
    frames = [Image.open(os.path.join(F3, 'clean', name, '%02d.png' % i)).convert('RGBA') for i in range(m['n'])]
    s = sheet(frames)
    save(s, 'fish_%s.png' % name)
    save(fix_normal(Image.open(os.path.join(NRM, name + '.png')), s), 'fish_%s_n.png' % name)
json.dump(meta, open(os.path.join(OUT, 'fish.json'), 'w'))

# the float: the little red bob Pixel Lab drew in the bite animation
bite = np.asarray(Image.open(os.path.join(F3, 'raw', 'bite', '05.png')).convert('RGBA')).copy()
fl = bite[69:77, 131:139].copy()
dark = fl[:, :, :3].max(2) < 75
fl[:, :2][dark[:, :2]] = 0           # the line's last pixels at its left
save(Image.fromarray(fl, 'RGBA').crop(Image.fromarray(fl, 'RGBA').getbbox()), 'float.png')

# --- Smudge standing: his approved idle (Smudge C), reduced to the Archive's pixel size
st = Image.open(os.path.join(F3, 'stand_half_sheet.png')).convert('RGBA')
save(st, 'stand.png')
save(fix_normal(Image.open(os.path.join(NRM, 'stand.png')), st), 'stand_n.png')

# --- loot (Pixel Lab, 32 x 32), each with its normal map
LOOT = ['carp', 'carp_flop', 'denarius', 'coins', 'lamp', 'wreath', 'chest', 'chest_open', 'rift', 'rift_open',
        'boot', 'eel', 'amphora', 'pearl', 'ring', 'bottle']
ln = Image.open(os.path.join(NRM, 'loot.png'))
for i, n in enumerate(LOOT):
    im = Image.open(os.path.join(F3, 'loot', n + '.png')).convert('RGBA')
    save(im, 'loot_%s.png' % n)
    save(fix_normal(ln.crop((i * 32, 0, i * 32 + 32, 32)), im), 'loot_%s_n.png' % n)

# --- the lantern post (Pixel Lab, 64 x 64, already the scene's pixel size)
shutil.copy(os.path.join(ROOT, 'art2', 'pixel', 'smudge', 'fishing2', 'lantern_post.png'), os.path.join(OUT, 'lantern.png'))
print('done', len(os.listdir(OUT)), 'files')
