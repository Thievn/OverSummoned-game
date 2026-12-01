"""Generate DragonBones 5.5 data (skeleton JSON + texture atlas) for The Fortune Engine.
Hand-authored armatures: Lever, Smudge, Runes, CoinBurst.  Output works with the official
DragonBonesJS runtime and can be imported into DragonBones Pro (Import > DragonBones data)."""
import json, math, os, random
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage as ndi

import os as _os
ROOT = _os.path.dirname(_os.path.dirname(_os.path.abspath(__file__)))
SRC = _os.environ.get('HOLOPIX_SRC', _os.path.join(ROOT, 'holopix-src'))  # original Holopix PNGs, not in the repo
ART = f'{ROOT}/art'
OUT_RT = f'{ROOT}/public/assets/db'
OUT_PRO = f'{ROOT}/dragonbones'
for d in (OUT_RT, OUT_PRO, f'{OUT_PRO}/library'):
    os.makedirs(d, exist_ok=True)
NAME = 'FortuneEngine'
FPS = 30

def bbox_crop(im, pad=2):
    a = np.array(im)[..., 3]
    ys, xs = np.where(a > 6)
    return im.crop((max(0, xs.min() - pad), max(0, ys.min() - pad), xs.max() + pad + 1, ys.max() + pad + 1))

def scale_to_h(im, h):
    s = h / im.height
    return im.resize((max(1, round(im.width * s)), h), Image.LANCZOS)

tex = {}   # name -> PIL image
# ---------- Lever: split into plate / arm / hub ----------
lever = Image.open(f'{ART}/lever.png')
L = np.array(lever)
H_, W_ = L.shape[:2]
yy, xx = np.mgrid[0:H_, 0:W_]
PIV = (122, 371)
arm_mask = (xx >= 106) & (yy < 340)
hub_mask = ((xx - 125) / 60.0) ** 2 + ((yy - 372) / 54.0) ** 2 <= 1.0
def masked(mask):
    a = L.copy(); a[..., 3] = (a[..., 3] * mask).astype(np.uint8); return Image.fromarray(a)
plate = masked(~arm_mask)
arm_im = masked(arm_mask)
hub_im = masked(hub_mask)
parts = {}
for nm, im in [('lever_plate', plate), ('lever_arm', arm_im), ('lever_hub', hub_im)]:
    a = np.array(im)[..., 3]; ys, xs = np.where(a > 6)
    x0, y0, x1, y1 = xs.min(), ys.min(), xs.max() + 1, ys.max() + 1
    tex[nm] = im.crop((x0, y0, x1, y1))
    parts[nm] = ((x0 + x1) / 2 - PIV[0], (y0 + y1) / 2 - PIV[1])   # centre relative to pivot

# ---------- Smudge: idle (wild symbol, full res), cheer, grumpy ----------
sheet = Image.open(f'{SRC}/symbols_sheet.png').convert('RGB')
import importlib.util
spec = importlib.util.spec_from_file_location('ka', f'{ROOT}/tools/key_assets.py')
# re-key the wild cell at full resolution (reuse key() without running the module's main body)
src = open(f'{ROOT}/tools/key_assets.py').read().split('def load(n):')[0]
ns = {}; exec(src, ns)
W, H = sheet.size
cell = np.array(sheet)[H // 2:H, int(3 * W / 5):int(4 * W / 5)]
idle = Image.fromarray(ns['crop'](ns['key'](cell, minfrac=0.04, t_bg=11), pad=2)[0])
tex['smudge_idle'] = scale_to_h(bbox_crop(idle), 330)
tex['smudge_cheer'] = scale_to_h(bbox_crop(Image.open(f'{ART}/smudge_cheer.png')), 350)
tex['smudge_grumpy'] = scale_to_h(bbox_crop(Image.open(f'{ART}/smudge_grumpy.png')), 335)

# ---------- FX ----------
tex['rune_circle'] = Image.open(f'{ART}/fx_runes.png').resize((420, round(420 * 523 / 532)), Image.LANCZOS)
tex['coin_burst'] = Image.open(f'{ART}/fx_coins.png').resize((400, round(400 * 533 / 501)), Image.LANCZOS)
# single coin cut from Smudge's cheer art
ch = np.array(Image.open(f'{ART}/smudge_cheer.png'))
win = ch[174 - 45:174 + 45, 141 - 45:141 + 45].copy()
lab, n = ndi.label(win[..., 3] > 20)
sizes = ndi.sum(np.ones_like(lab), lab, range(1, n + 1)); big = 1 + int(np.argmax(sizes))
m = ndi.binary_dilation(lab == big, iterations=2)
win[..., 3] = (win[..., 3] * m).astype(np.uint8)
tex['coin'] = bbox_crop(Image.fromarray(win)).resize((64, 64), Image.LANCZOS)

def radial(size, rgb, power=2.0):
    y, x = np.mgrid[0:size, 0:size]; r = np.hypot(x - size / 2, y - size / 2) / (size / 2)
    a = np.clip(1 - r, 0, 1) ** power
    arr = np.zeros((size, size, 4), np.uint8); arr[..., :3] = rgb; arr[..., 3] = (a * 255).astype(np.uint8)
    return Image.fromarray(arr)
tex['glow_teal'] = radial(256, (64, 230, 210), 1.8)
tex['glow_gold'] = radial(256, (255, 200, 90), 1.6)
# star sparkle
sp = Image.new('RGBA', (96, 96), (0, 0, 0, 0)); d = ImageDraw.Draw(sp)
d.polygon([(48, 0), (54, 42), (96, 48), (54, 54), (48, 96), (42, 54), (0, 48), (42, 42)], fill=(255, 240, 190, 255))
tex['sparkle'] = sp.filter(ImageFilter.GaussianBlur(1.2))

# ---------- pack atlas (simple shelf packer) ----------
order = sorted(tex, key=lambda k: -tex[k].height)
AW = 2048; x = y = shelf = 0; pos = {}
for k in order:
    w, h = tex[k].size
    if x + w + 2 > AW: x = 0; y += shelf + 2; shelf = 0
    pos[k] = (x, y); x += w + 2; shelf = max(shelf, h)
AH = 1 << math.ceil(math.log2(y + shelf))
atlas = Image.new('RGBA', (AW, AH), (0, 0, 0, 0))
sub = []
for k in order:
    atlas.paste(tex[k], pos[k]); w, h = tex[k].size
    sub.append({'name': k, 'x': pos[k][0], 'y': pos[k][1], 'width': w, 'height': h})
    tex[k].save(f'{OUT_PRO}/library/{k}.png')
atlas.save(f'{OUT_RT}/{NAME}_tex.png', optimize=True)
tex_json = {'name': NAME, 'imagePath': f'{NAME}_tex.png', 'width': AW, 'height': AH, 'SubTexture': sub}

# ---------- helpers for authoring ----------
def disp(name, x=0, y=0, sx=1, sy=1, rot=0):
    d = {'name': name}
    t = {}
    if x: t['x'] = round(x, 2)
    if y: t['y'] = round(y, 2)
    if sx != 1: t['scX'] = sx
    if sy != 1: t['scY'] = sy
    if rot: t['skX'] = rot; t['skY'] = rot
    if t: d['transform'] = t
    return d

def frames(keys, total, kind):
    """keys: list of (frame, value, easing). Builds a DragonBones timeline array."""
    out = []
    for i, (f, v, e) in enumerate(keys):
        dur = (keys[i + 1][0] - f) if i + 1 < len(keys) else 0
        fr = {'duration': dur}
        if e is not None and dur: fr['tweenEasing'] = e
        if kind == 'tr': fr['x'], fr['y'] = v
        elif kind == 'rot': fr['rotate'] = v
        elif kind == 'sc': fr['x'], fr['y'] = v
        elif kind == 'col': fr['value'] = {'aM': v} if v != 100 else {}
        elif kind == 'disp': fr['value'] = v
        out.append(fr)
    tail = total - keys[-1][0]
    out[-1]['duration'] = tail
    return out

def bone_tl(name, tr=None, rot=None, sc=None, total=0):
    b = {'name': name}
    if tr: b['translateFrame'] = frames(tr, total, 'tr')
    if rot: b['rotateFrame'] = frames(rot, total, 'rot')
    if sc: b['scaleFrame'] = frames(sc, total, 'sc')
    return b

def slot_tl(name, col=None, disp_=None, total=0):
    s = {'name': name}
    if col: s['colorFrame'] = frames(col, total, 'col')
    if disp_: s['displayFrame'] = frames(disp_, total, 'disp')
    return s

def anim(name, total, bones=(), slots=(), loop=False):
    a = {'duration': total, 'playTimes': 0 if loop else 1, 'fadeInTime': 0.1, 'name': name}
    if bones: a['bone'] = list(bones)
    if slots: a['slot'] = list(slots)
    return a

def armature(name, bones, slots, skin_slots, anims, aabb, default):
    return {'type': 'Armature', 'frameRate': FPS, 'name': name, 'aabb': aabb,
            'bone': bones, 'slot': slots, 'skin': [{'name': '', 'slot': skin_slots}],
            'animation': anims, 'defaultActions': [{'gotoAndPlay': default}]}

arms = []
# ===== Lever =====  origin = pivot (hub centre)
total = 28
pull = anim('pull', total, bones=[
    bone_tl('arm', rot=[(0, 0, 1), (5, 44, -1), (8, 52, 1), (14, 52, 1), (21, -8, 1), (25, 3, 1), (28, 0, None)],
            sc=[(0, (1, 1), 1), (5, (1, 0.84), 1), (14, (1, 0.84), 1), (21, (1, 1.04), 1), (28, (1, 1), None)], total=total)],
    slots=[slot_tl('hub', col=[(0, 100, 0), (6, 100, 0), (28, 100, None)], total=total)])
idle_l = anim('idle', 60, bones=[bone_tl('arm', rot=[(0, 0, 2), (30, -1.5, 2), (60, 0, None)], total=60)], loop=True)
pw, ph = tex['lever_plate'].size
arms.append(armature('Lever',
    bones=[{'name': 'root'}, {'name': 'arm', 'parent': 'root'}],
    slots=[{'name': 'plate', 'parent': 'root'}, {'name': 'arm', 'parent': 'arm'}, {'name': 'hub', 'parent': 'root'}],
    skin_slots=[{'name': 'plate', 'display': [disp('lever_plate', *parts['lever_plate'])]},
                {'name': 'arm', 'display': [disp('lever_arm', *parts['lever_arm'])]},
                {'name': 'hub', 'display': [disp('lever_hub', *parts['lever_hub'])]}],
    anims=[idle_l, pull], aabb={'x': -PIV[0], 'y': -PIV[1], 'width': lever.width, 'height': lever.height}, default='idle'))

# ===== Smudge =====  origin = feet (bottom centre)
def sd(name):
    w, h = tex[name].size; return disp(name, 0, -h / 2)
idle = anim('idle', 48, bones=[bone_tl('body', tr=[(0, (0, 0), 2), (24, (0, -9), 2), (48, (0, 0), None)],
                                         sc=[(0, (1.03, 0.97), 2), (24, (0.99, 1.02), 2), (48, (1.03, 0.97), None)], total=48)],
            slots=[slot_tl('smudge', disp_=[(0, 0, None)], total=48)], loop=True)
cheer = anim('cheer', 48, bones=[bone_tl('body',
        tr=[(0, (0, 0), 1), (6, (0, -30), -1), (12, (0, 0), 1), (17, (0, -18), -1), (22, (0, 0), 1), (26, (0, -12), -1), (30, (0, 0), None), (48, (0, 0), None)],
        rot=[(0, 0, 0), (6, -5, 0), (12, 4, 0), (17, -3, 0), (22, 2, 0), (30, 0, None)],
        sc=[(0, (0.9, 1.1), 1), (6, (1.06, 0.96), 1), (12, (1.12, 0.88), 1), (15, (0.97, 1.04), 1), (22, (1.08, 0.93), 1), (26, (1, 1), None)], total=48)],
        slots=[slot_tl('smudge', disp_=[(0, 1, None)], total=48)])
grumpy = anim('grumpy', 48, bones=[bone_tl('body',
        tr=[(0, (0, 0), 1), (8, (0, 6), 2), (48, (0, 4), None)],
        rot=[(0, 0, 2), (10, -4, 2), (18, 3.5, 2), (26, -2.5, 2), (34, 1.5, 2), (42, 0, None)],
        sc=[(0, (1, 1), 1), (8, (1.05, 0.94), 2), (20, (1.02, 0.98), 2), (48, (1, 1), None)], total=48)],
        slots=[slot_tl('smudge', disp_=[(0, 2, None)], total=48)])
jp_keys_tr = [(0, (0, 0), 1)]; jp_keys_sc = [(0, (0.9, 1.1), 1)]
for i in range(4):
    f = 2 + i * 14; jp_keys_tr += [(f + 5, (0, -40 + i * 5), -1), (f + 12, (0, 0), 1)]
    jp_keys_sc += [(f + 5, (1.05, 0.97), 1), (f + 12, (1.14, 0.86), 1)]
jp_keys_tr.append((72, (0, 0), None)); jp_keys_sc.append((72, (1, 1), None))
jackpot = anim('jackpot', 72, bones=[bone_tl('body', tr=jp_keys_tr, sc=jp_keys_sc,
        rot=[(0, 0, 0), (8, -8, 0), (16, 8, 0), (24, -8, 0), (32, 8, 0), (40, -6, 0), (48, 6, 0), (58, 0, None)], total=72)],
        slots=[slot_tl('smudge', disp_=[(0, 1, None)], total=72)])
arms.append(armature('Smudge',
    bones=[{'name': 'root'}, {'name': 'body', 'parent': 'root'}],
    slots=[{'name': 'smudge', 'parent': 'body'}],
    skin_slots=[{'name': 'smudge', 'display': [sd('smudge_idle'), sd('smudge_cheer'), sd('smudge_grumpy')]}],
    anims=[idle, cheer, grumpy, jackpot], aabb={'x': -200, 'y': -400, 'width': 400, 'height': 400}, default='idle'))

# ===== Runes =====  origin = circle centre
pulse = anim('pulse', 72, bones=[
    bone_tl('circle', sc=[(0, (0.98, 0.98), 2), (36, (1.03, 1.03), 2), (72, (0.98, 0.98), None)], total=72),
    bone_tl('glow', sc=[(0, (0.9, 0.9), 2), (36, (1.15, 1.15), 2), (72, (0.9, 0.9), None)],
            rot=[(0, 0, 0), (72, 30, None)], total=72)],
    slots=[slot_tl('circle', col=[(0, 55, 2), (36, 100, 2), (72, 55, None)], total=72),
           slot_tl('glow', col=[(0, 25, 2), (36, 60, 2), (72, 25, None)], total=72)], loop=True)
flare = anim('flare', 36, bones=[
    bone_tl('circle', sc=[(0, (1, 1), 1), (6, (1.18, 1.18), 2), (36, (1, 1), None)], total=36),
    bone_tl('glow', sc=[(0, (1, 1), 1), (6, (1.7, 1.7), 2), (36, (1, 1), None)], total=36)],
    slots=[slot_tl('circle', col=[(0, 100, 0), (36, 70, None)], total=36),
           slot_tl('glow', col=[(0, 100, 1), (36, 35, None)], total=36)])
arms.append(armature('Runes',
    bones=[{'name': 'root'}, {'name': 'glow', 'parent': 'root'}, {'name': 'circle', 'parent': 'root'}],
    slots=[{'name': 'glow', 'parent': 'glow', 'blendMode': 'add'}, {'name': 'circle', 'parent': 'circle', 'blendMode': 'add'}],
    skin_slots=[{'name': 'glow', 'display': [disp('glow_teal', 0, 0, 2.2, 1.2)]},
                {'name': 'circle', 'display': [disp('rune_circle')]}],
    anims=[pulse, flare], aabb={'x': -260, 'y': -260, 'width': 520, 'height': 520}, default='pulse'))

# ===== CoinBurst =====  origin = burst centre
random.seed(7)
N_COINS = 18; T = 42
bones = [{'name': 'root'}, {'name': 'flash', 'parent': 'root'}, {'name': 'burst', 'parent': 'root'}]
slots = [{'name': 'flash', 'parent': 'flash', 'blendMode': 'add'}, {'name': 'burst', 'parent': 'burst', 'blendMode': 'add'}]
skin = [{'name': 'flash', 'display': [disp('glow_gold')]}, {'name': 'burst', 'display': [disp('coin_burst')]}]
btl = [bone_tl('flash', sc=[(0, (0.2, 0.2), 1), (5, (2.4, 2.4), 1), (20, (3.0, 3.0), None)], total=T),
       bone_tl('burst', sc=[(0, (0.15, 0.15), 1), (8, (1.25, 1.25), 1), (T, (1.45, 1.45), None)],
               rot=[(0, -10, 0), (T, 12, None)], total=T)]
stl = [slot_tl('flash', col=[(0, 100, 1), (5, 100, 1), (20, 0, None)], total=T),
       slot_tl('burst', col=[(0, 0, 1), (4, 100, 1), (18, 90, 1), (T, 0, None)], total=T)]
for i in range(N_COINS):
    nm = f'coin{i:02d}'
    ang = -math.pi / 2 + (i / N_COINS - 0.5) * math.pi * 1.7 + random.uniform(-0.12, 0.12)
    sp = random.uniform(230, 380); g = 900; delay = random.randint(0, 4)
    keys = [(0, (0, 0), None)]
    if delay: keys.append((delay, (0, 0), 0))
    else: keys[0] = (0, (0, 0), 0)
    for k in range(1, 6):
        t = k / 5 * (T - delay - 2) / FPS
        keys.append((delay + round(k / 5 * (T - delay - 2)), (math.cos(ang) * sp * t * 1.6, math.sin(ang) * sp * t * 1.6 + 0.5 * g * t * t), 0 if k < 5 else None))
    s0 = random.uniform(0.55, 1.1)
    bones.append({'name': nm, 'parent': 'root'})
    slots.append({'name': nm, 'parent': nm})
    skin.append({'name': nm, 'display': [disp('coin', sx=s0, sy=s0)]})
    spin = random.choice([-1, 1]) * random.uniform(300, 720)
    btl.append(bone_tl(nm, tr=keys, rot=[(0, 0, 0), (T, spin, None)],
                       sc=[(0, (1, 1), 0), (T // 2, (0.35, 1), 0), (T, (1, 1), None)], total=T))
    stl.append(slot_tl(nm, col=[(0, 0, None), (delay + 1, 100, 0), (T - 10, 100, 0), (T, 0, None)], total=T))
for i in range(6):
    nm = f'spark{i}'
    ang = random.uniform(0, 2 * math.pi); r = random.uniform(80, 170)
    bones.append({'name': nm, 'parent': 'root', 'transform': {'x': round(math.cos(ang) * r, 1), 'y': round(math.sin(ang) * r, 1)}})
    slots.append({'name': nm, 'parent': nm, 'blendMode': 'add'})
    skin.append({'name': nm, 'display': [disp('sparkle')]})
    st = random.randint(2, 14)
    btl.append(bone_tl(nm, sc=[(0, (0, 0), None), (st, (0, 0), 1), (st + 5, (1.1, 1.1), -1), (st + 14, (0, 0), None)], rot=[(0, 0, 0), (T, 90, None)], total=T))
burst = anim('burst', T, bones=btl, slots=stl)
arms.append(armature('CoinBurst', bones=bones, slots=slots, skin_slots=skin, anims=[burst],
                     aabb={'x': -400, 'y': -400, 'width': 800, 'height': 800}, default='burst'))

ske = {'frameRate': FPS, 'name': NAME, 'version': '5.5', 'compatibleVersion': '5.5', 'armature': arms}
for d in (OUT_RT, OUT_PRO):
    json.dump(ske, open(f'{d}/{NAME}_ske.json', 'w'), separators=(',', ':') if d == OUT_RT else (',', ': '), indent=None if d == OUT_RT else 1)
    json.dump(tex_json, open(f'{d}/{NAME}_tex.json', 'w'), indent=1)
atlas.save(f'{OUT_PRO}/{NAME}_tex.png')
print('atlas', AW, AH, len(sub), 'textures;', [a['name'] for a in arms])
