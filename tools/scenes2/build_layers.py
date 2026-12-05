"""Turn Pixel Lab clips into clean scene layers (only the parts meant to move).

Each layer = the changed pixels of a clip, kept only inside its allowed mask,
so drift and glitches outside it never reach the scene. Output: per-layer
frame folders under assets/v2/scenes2/<scene>/layers/<name>/NN.png (full canvas,
transparent), plus layers.json with fps and frame count.
Usage: python3 tools/scenes2/build_layers.py <gen_dir>
"""
import sys, os, glob, json
import numpy as np
from PIL import Image

G = sys.argv[1]
ROOT = os.path.join(os.path.dirname(__file__), '..', '..', 'assets', 'v2', 'scenes2')

def load(p): return np.asarray(Image.open(p).convert('RGBA')).astype(np.int16)

def frames(prefix):
    fs = sorted(glob.glob(f'{G}/fr/{prefix}_*.png'))
    return [load(f) for f in fs[1:]]  # index 0 is the unchanged input

def boxes_mask(shape, boxes):
    m = np.zeros(shape[:2], bool)
    for x0, y0, x1, y1 in boxes: m[y0:y1, x0:x1] = True
    return m

def write_layer(scene, name, base, ox, oy, clip, allow, fps, extra_reject=None, force=None, fade=None):
    H, W = base.shape[:2]
    out = os.path.join(ROOT, scene, 'layers', name); os.makedirs(out, exist_ok=True)
    for f in glob.glob(out + '/*.png'): os.remove(f)
    h, w = clip[0].shape[:2]
    bcrop = base[oy:oy+h, ox:ox+w]
    for i, fr in enumerate(clip):
        diff = np.abs(fr[..., :3] - bcrop[..., :3]).sum(2)
        keep = allow & (diff > 24)
        if extra_reject is not None: keep &= ~extra_reject(fr, bcrop)
        if force is not None: keep |= allow & force(fr, bcrop)
        lay = np.zeros((H, W, 4), np.uint8)
        sub = lay[oy:oy+h, ox:ox+w]
        sub[keep, :3] = fr[keep, :3]; sub[keep, 3] = 255
        if fade is not None: sub[..., 3] = (sub[..., 3] * fade).astype(np.uint8)  # soft edge where the crop cuts open water
        if name == 'water':  # ripple rings in the hole came out beige; make them icy blue
            warm = keep & (fr[..., 0] > fr[..., 2])
            sub[warm, :3] = (150, 190, 232)
        Image.fromarray(lay).save(f'{out}/{i:02d}.png')
    return {'name': name, 'frames': len(clip), 'fps': fps}

def bright_yellow(fr, b):
    r, g, bl = fr[..., 0], fr[..., 1], fr[..., 2]
    nr, ng, nb = b[..., 0], b[..., 1], b[..., 2]
    return (r > 190) & (g > 140) & (bl < 130) & ~((nr > 170) & (ng > 120))

def save_meta(scene, layers, extra):
    d = os.path.join(ROOT, scene); os.makedirs(d, exist_ok=True)
    json.dump({'layers': layers, **extra}, open(f'{d}/layers.json', 'w'), indent=1)

# ---------- speakeasy ----------
sp = load(f'{G}/speak_fixed.png')
bar = frames('bar')
# boxes (crop coords, crop origin 276,0): only the people may move
people = [(22, 82, 52, 124), (3, 98, 37, 162), (35, 98, 67, 162),  # fox lady has her own layer below
         
          (122, 100, 168, 170), (68, 165, 168, 252)]
L = [write_layer('speakeasy', 'bar_crowd', sp, 276, 0, bar,
                 boxes_mask(bar[0].shape, people), 8, bright_yellow)]
fox = frames('fox')  # her own sip loop; the crowd clip turned her head human (crop origin 294,40)
L.append(write_layer('speakeasy', 'fox_lady', sp, 294, 40, fox, boxes_mask(fox[0].shape, [(44, 44, 90, 128)]), 8))
save_meta('speakeasy', L, {'size': [456, 256]})

# ---------- fjord (version C: the longship floats clear of the cliff, moored to a jetty) ----------
fj = load(f'{G}/fjord_c.png')
fire = frames('ffire'); h, w = fire[0].shape[:2]
yy, xx = np.mgrid[0:h, 0:w]
fire_allow = ((xx - 34) ** 2 + ((yy - 38) * 1.2) ** 2) < 26 ** 2
sky = frames('fsky')
def sky_reject(fr, b):  # keep aurora greens and small shifts, drop odd blobs
    d = np.abs(fr[..., :3] - b[..., :3]).sum(2)
    green = fr[..., 1] > fr[..., 0] + 8
    return ~(green | (d < 60))
sh, sw = sky[0].shape[:2]
sb = fj[0:sh, 200:200+sw]
sky_allow = (sb[..., :3].mean(2) > 75) & (np.mgrid[0:sh, 0:sw][0] < 60)
water = frames('fwater'); wh, ww = water[0].shape[:2]
wb = fj[90:90+wh, 200:200+ww].astype(int)
lum = wb[..., :3].mean(2)
waterish = (lum < 95) & (wb[..., 2] >= wb[..., 0])
excl = boxes_mask(water[0].shape, [(0, 0, 116, 82)])          # the boat (its own layer)
hole = boxes_mask(water[0].shape, [(201, 68, 244, 90)]) & (lum < 120)
water_allow = (waterish & ~excl) | hole
def boat_rig_layer():
    # the boat rocks by moving the real boat art (tools/scenes2/boat_rig.py); the AI clips redrew it
    # each frame and left ghost edges. The old clip (frock4) is no longer used.
    import subprocess
    subprocess.run([sys.executable, os.path.join(os.path.dirname(os.path.abspath(__file__)), 'boat_rig.py'),
                    f'{G}/fjord_c.png', os.path.join(ROOT, '..', '..', '..', 'art', 'scenes2', 'fjord', 'boat_free_plate.png'),
                    os.path.join(ROOT, 'fjord', 'layers', 'boat'), '40'], check=True)
    return {'name': 'boat', 'frames': 40, 'fps': 10}
rock = frames('frock4')  # frock2 colour-corrected and snapped to the base palette   # 40-frame slow rock; the whole boat moves, stern included
boat_allow = boxes_mask(rock[0].shape, [(2, 0, 176, 118)]) & ~boxes_mask(rock[0].shape, [(0, 94, 70, 120)])  # jetty stays put
def boat_reject(fr, b):
    """Drop clip pixels that are just water over base water (they made a pale box by the stern)
    and the pink specks the clip leaves on the water."""
    fr = fr[..., :3].astype(int); b = b[..., :3].astype(int)
    pink = (fr[..., 0] > fr[..., 1] + 35) & (fr[..., 0] > 140) & (b.mean(2) < 90)
    wet = lambda a: (a[..., 2] > a[..., 0] + 4) & (a.mean(2) < 110)
    low = np.mgrid[0:fr.shape[0], 0:fr.shape[1]][0] > 40
    return pink | (wet(fr) & wet(b) & low)
def boat_force(fr, b):
    """Where the base shows hull but the clip shows water, take the clip, so the old stern
    doesn't stay behind as a ghost when the boat rocks away from it."""
    fr = fr[..., :3].astype(int); b = b[..., :3].astype(int)
    hull = (b[..., 0] >= b[..., 2] - 4) & (b.mean(2) < 120)
    wet = (fr[..., 2] > fr[..., 0] + 4) & (fr.mean(2) < 110)
    low = np.mgrid[0:fr.shape[0], 0:fr.shape[1]][0] > 40
    return hull & wet & low
L = [write_layer('fjord', 'water', fj, 200, 90, water, water_allow, 8),
     boat_rig_layer(),
     write_layer('fjord', 'aurora', fj, 200, 0, sky, sky_allow, 4, sky_reject),
     write_layer('fjord', 'fire', fj, 56, 162, fire, fire_allow, 12)]
save_meta('fjord', L, {'size': [456, 256]})

# ---------- archive (quiet) ----------
ar = load(f'{G}/archive_a.png')
circ = frames('acircle')  # pulse with rising teal light; crop origin 142,150
circ_allow = boxes_mask(circ[0].shape, [(0, 0, 150, 106)])  # not the desk or the book pile on the right
L = [write_layer('archive', 'circle', ar, 142, 150, circ, circ_allow, 6)]
save_meta('archive', L, {'size': [456, 256]})

# ---------- dock (busy across the bay) ----------
dk = load(f'{G}/dock_a.png')
def teal(b):  # sea pixels only, so the jetty, posts and rocks never move
    r, g, bl = b[..., 0].astype(int), b[..., 1].astype(int), b[..., 2].astype(int)
    return (bl > r + 15) & (g > r)
sea = frames('dwater'); quay = frames('dquay'); tree = frames('dtree')
sb_ = dk[110:110+sea[0].shape[0], 232:232+sea[0].shape[1]]
qb = dk[40:40+quay[0].shape[0], 220:220+quay[0].shape[1]]
qy = np.mgrid[0:qb.shape[0], 0:qb.shape[1]][0]
tb = dk[20:20+tree[0].shape[0], 10:10+tree[0].shape[1]]
L = [write_layer('dock', 'quay', dk, 220, 40, quay, (qy < 70) | teal(qb), 8),
     write_layer('dock', 'sea', dk, 232, 110, sea, teal(sb_), 10),
     write_layer('dock', 'tree', dk, 10, 20, tree, np.mgrid[0:tb.shape[0], 0:tb.shape[1]][0] < 100, 4)]
save_meta('dock', L, {'size': [456, 256]})

# ---------- black forest (quiet) ----------
bf = load(f'{G}/blackforest_a.png')
bl = frames('bleft'); br = frames('bright')   # crop origins (60,0) and (236,0), 176x130
yy, xx = np.mgrid[0:130, 0:176]
def orange_streak(fr, b):  # the left clip paints red streaks on the cottage
    fr = fr[..., :3].astype(int); b = b[..., :3].astype(int)
    return (fr[..., 0] > fr[..., 1] + 50) & ~(b[..., 0] > b[..., 1] + 50)
bl_allow = ((yy < 26) | (xx > 150)) & ~boxes_mask((130, 176), [(30, 26, 150, 130)])  # sky, smoke and trees; never the cottage
br_allow = ~boxes_mask((130, 176), [(58, 70, 128, 130)])                             # everything but the well itself
L = [write_layer('blackforest', 'left', bf, 60, 0, bl, bl_allow, 10, orange_streak),
     write_layer('blackforest', 'right', bf, 236, 0, br, br_allow, 10, orange_streak)]
save_meta('blackforest', L, {'size': [456, 256]})

# ---------- outback (quiet) ----------
ob = load(f'{G}/outback_a.png')
ot = frames('otree'); oh = frames('ohoriz')   # crop origins (0,0) 236x150 and (256,40) 200x90
def pale(a): a = a[..., :3].astype(int); return (a.min(2) > 150) & (a.max(2) - a.min(2) < 50)
def trunk(fr, b): return pale(fr) | pale(b)      # keep the pale trunk still so it never detaches
ty = np.mgrid[0:150, 0:236][0]
hy, hx = np.mgrid[0:90, 0:200]
L = [write_layer('outback', 'gum', ob, 0, 0, ot, ty < 80, 4, trunk)]
# the horizon clip (ohoriz) recoloured the big rock, so it isn't used
save_meta('outback', L, {'size': [456, 256]})

# ---------- bondi (version B: rebuilt so the beach jobs make sense) ----------
# bondi_b2 = bondi_b with the swimmers, the surfer and the tower flag painted out (Pixel Lab inpaint),
# so open water sits under all of them; each comes back as its own animated layer on top.
bd = load(f'{G}/bondi_b2.png')
orig = load(f'{G}/bondi_b.png')
# Sea: two chained clips from the empty sea, base -> wave state (bbseaD1) -> base (bbseaD2), so the
# waves run one way round the loop. Single clips pinned start = end (bosea, bbseaA/B/C) pulled the
# tide right out in their second half, so they're not used.
sea = frames('bbseaL')                       # origin (240,64) 216x144, 16 frames
def wetish(a):  # water or foam, not dry sand
    a = a[..., :3].astype(int); r, g, bl = a[..., 0], a[..., 1], a[..., 2]
    return ((bl > r + 10) & (a.max(2) > 80)) | ((a.min(2) > 200) & (bl >= r - 8))   # dark blue-black outlines are not water
def sandish(a):
    a = a[..., :3].astype(int); r, g, bl = a[..., 0], a[..., 1], a[..., 2]
    return (r >= g) & (g >= bl) & (r - bl > 30) & (g > 0.55 * r)
from scipy import ndimage as _nd
sy, sx = np.mgrid[0:144, 0:216]
_w = _nd.binary_fill_holes(_nd.binary_closing(wetish(bd[64:208, 240:456]), np.ones((3, 3)), iterations=2))
_lab, _ = _nd.label(_w)
the_sea = _lab == (np.bincount(_lab.ravel())[1:].argmax() + 1)
sea_allow = _nd.binary_dilation(the_sea, np.ones((3, 3)), iterations=2) & (sy > 8)
def sea_reject(fr, b):
    out = ~wetish(fr) & ~wetish(b)                       # never redraw dry sand or the tower
    out |= ~wetish(fr) & ~sandish(fr)                    # odd colours (clip glitches) never land on the water
    out |= ~wetish(fr) & wetish(b) & (sx + 2 * sy > 380) # bottom-right: sea runs on below the crop, tide stays in
    out |= ~wetish(b) & tower                            # nothing ever paints over the lifeguard tower
    return out
tower = (sx < 68) & (sy > 52)                         # the tower's box inside the sea crop
fade = np.clip(np.minimum((143 - sy) / 14, sx / 12), 0, 1) * np.clip((sy - 8) / 8, 0, 1)

# People in the water: Pixel Lab animations of the sprites cut from the original art.
def sprite_layer(name, clip, x, y, fps, path=lambda i, n: (0, 0)):
    H, W = bd.shape[:2]
    out = os.path.join(ROOT, 'bondi', 'layers', name); os.makedirs(out, exist_ok=True)
    for f in glob.glob(out + '/*.png'): os.remove(f)
    n = len(clip)
    for i, fr in enumerate(clip):
        dx, dy = path(i, n)
        lay = Image.new('RGBA', (W, H), (0, 0, 0, 0))
        a = fr.astype(np.uint8).copy(); a[..., 3] = np.where(a[..., 3] > 127, 255, 0)
        lay.alpha_composite(Image.fromarray(a), (x + dx, y + dy))
        lay.save(f'{out}/{i:02d}.png')
    return {'name': name, 'frames': n, 'fps': fps}
import math
surfer = frames('bbsurfer') * 2              # 16 frames: two crouches per carve
def carve(i, n):                             # rides along the wave face and back (the crest runs down-right)
    t = 2 * math.pi * i / n
    return (round(5 * math.sin(t)), round(2 * math.sin(t)))
far = np.zeros((24, 24, 4), np.int16); far[:, :] = 0
fz = orig[82:94, 292:310]; fm = ~wetish(fz)
far = np.zeros(fz.shape[:2] + (4,), np.int16); far[fm, :3] = fz[fm, :3]; far[fm, 3] = 255
far_clip = [far if i % 4 < 2 else np.roll(far, 1, axis=0) for i in range(8)]   # two far heads bobbing

# Flag: from the clip of the original, only real flag and pole pixels (water never comes along).
def flag_reject(fr, b):   # water is bright; the pole and outlines are dark blue-grey, so keep those
    return (wetish(fr) & (fr[..., :3].max(2) > 150)) | (np.abs(fr[..., :3] - b[..., :3]).sum(2) < 60)
flag = frames('bbflag')                      # origin (200,50) 132x132
fl_allow = boxes_mask((132, 132), [(48, 40, 76, 72)])

# Far crowd: only the people, umbrellas and the beach flag move; big smears from the clip are dropped.
crowd = frames('bbcrowd')                    # origin (134,56) 132x68
cb = bd[56:124, 134:266]
_c = cb[..., :3].astype(int)
_sand = (_c[..., 0] > 190) & (_c[..., 1] > 140) & (_c[..., 2] > 80) & (_c[..., 2] < 150) & (_c[..., 0] - _c[..., 2] > 60)
cr_allow = boxes_mask((68, 132), [(46, 32, 60, 50), (54, 32, 82, 52), (68, 26, 86, 42), (72, 18, 132, 36), (89, 38, 100, 52)]) \
    & _nd.binary_dilation(~_sand, np.ones((3, 3)))
def crowd_reject(fr, b):
    ch = (np.abs(fr[..., :3] - b[..., :3]).sum(2) > 24) & cr_allow
    lab, n = _nd.label(ch); sz = np.bincount(lab.ravel()); sz[0] = 0
    return np.isin(lab, np.where(sz > 70)[0])

L = [write_layer('bondi', 'sea', bd, 240, 64, sea, sea_allow, 8, sea_reject, fade=fade),
     sprite_layer('far_swimmers', far_clip, 292, 82, 4),
     sprite_layer('swimmers', frames('bbpair'), 274, 89, 4),
     sprite_layer('swimmer', frames('bbright'), 362, 99, 8),
     sprite_layer('surfer', surfer, 314, 87, 8, carve),
     write_layer('bondi', 'flag', bd, 200, 50, flag, fl_allow, 8, flag_reject),
     write_layer('bondi', 'crowd', bd, 134, 56, crowd, cr_allow, 8, crowd_reject)]
save_meta('bondi', L, {'size': [456, 256]})

# ---------- vault (busy outside the window) ----------
vt = load(f'{G}/vault_a.png')
win = frames('vawin')   # origin (170,30) 132x132
L = [write_layer('vault', 'canal', vt, 170, 30, win, boxes_mask((132, 132), [(27, 21, 99, 110)]), 6)]
save_meta('vault', L, {'size': [456, 256]})
print('ok')
