#!/usr/bin/env python3
"""Pack the pixel raid test assets into assets/v2/pixel/raid/ and write its manifest.

TEST BUILD helper for raid-test.html. It reads loose downloads (Pixel Lab character ZIPs unpacked one folder
per hero, Poppy's asset kit, the boss frames, the effect sheets and the stage art) and writes one strip PNG per
animation plus manifest.json, with a foot point for every sheet so nothing jitters.

    python3 tools/build_raid_kit.py <work dir> <kit characters dir>

<work dir> holds dl/<hero>/, boss/, fx/, stage/ as left by the Pixel Lab downloads.
"""
import glob, json, os, sys
from PIL import Image

WORK, KIT = sys.argv[1], sys.argv[2]
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets', 'v2', 'pixel', 'raid')
HEROES = ['kevin', 'brokk', 'blackbear', 'roxy', 'cleocatra', 'raspawtin', 'florida', 'lola', 'jazzmin', 'pam']
# where each hero's own effect plays, and on which frame it "lands" (for the hit pause and the number)
VFX = {
    'pam': ('self', 'feet'), 'kevin': ('self', 'center'), 'jazzmin': ('self', 'feet'), 'brokk': ('line', 'feet'),
    'roxy': ('between', 'feet'), 'lola': ('front', 'center'), 'blackbear': ('enemy', 'center'),
    'cleocatra': ('self', 'feet'), 'florida': ('arc', 'center'), 'raspawtin': ('self', 'feet'),
}
FPS = {'idle': 5, 'walk': 9, 'attack': 12, 'hurt': 12, 'ko': 10}
man = {'heroes': {}, 'fx': {}, 'stage': {}, 'boss': {}}


def strip(frames, path):
    w, h = frames[0].size
    s = Image.new('RGBA', (w * len(frames), h))
    for i, f in enumerate(frames):
        s.paste(f, (i * w, 0))
    os.makedirs(os.path.dirname(path), exist_ok=True)
    s.save(path)
    return w, h


def load(folder):
    return [Image.open(f).convert('RGBA') for f in sorted(glob.glob(os.path.join(folder, '*.png')))]


ALL = sorted(d for d in os.listdir(KIT) if os.path.exists(os.path.join(KIT, d, 'raid', d + '_walk_east_sheet.png')))
for h in HEROES + [x for x in ALL if x not in HEROES]:
    anims = {}
    if h in HEROES:                                    # full set: the Pixel Lab download, one folder of frames per clip
        base = glob.glob(os.path.join(WORK, 'dl', h, '*'))
        base = [b for b in base if os.path.isdir(b)][0]
        east = Image.open(os.path.join(base, 'rotations', 'east.png')).convert('RGBA')
        foot = east.getbbox()[3]                       # the row under the feet on the 64 px canvas
        src = {'idle': 'idle-east/east', 'walk': 'walking/east', 'attack': 'attack/east', 'hurt': 'hurt-east/east', 'ko': 'ko2-east/east'}
        for name, sub in src.items():
            fr = load(os.path.join(base, 'animations', sub))
            if not fr:
                if name == 'idle':
                    fr = [east]
                else:
                    continue
            w, hh = strip(fr, os.path.join(OUT, 'heroes', h, name + '.png'))
            pad = (w - 64) // 2                        # Pixel Lab centres the 64 px figure on bigger canvases
            anims[name] = {'src': f'heroes/{h}/{name}.png', 'w': w, 'h': hh, 'n': len(fr), 'fps': FPS[name], 'ax': w // 2, 'ay': foot + pad}
    else:                                              # from Poppy's kit: a still, a cropped walk sheet, an attack sheet, and her idle, hurt and death sheets
        rd = os.path.join(KIT, h, 'raid')
        east = Image.open(os.path.join(rd, h + '_raid_east.png')).convert('RGBA')
        bb = east.getbbox()
        os.makedirs(os.path.join(OUT, 'heroes', h), exist_ok=True)
        east.save(os.path.join(OUT, 'heroes', h, 'idle.png'))
        anims['idle'] = {'src': f'heroes/{h}/idle.png', 'w': 64, 'h': 64, 'n': 1, 'fps': 1, 'ax': (bb[0] + bb[2]) // 2, 'ay': bb[3]}
        wk = Image.open(os.path.join(rd, h + '_walk_east_sheet.png')).convert('RGBA')
        wk.save(os.path.join(OUT, 'heroes', h, 'walk.png'))
        anims['walk'] = {'src': f'heroes/{h}/walk.png', 'w': wk.width // 6, 'h': wk.height, 'n': 6, 'fps': FPS['walk'], 'ax': wk.width // 12, 'ay': wk.height}
        at = Image.open(os.path.join(rd, h + '_attack_east_sheet.png')).convert('RGBA')
        at.save(os.path.join(OUT, 'heroes', h, 'attack.png'))
        n = at.width // at.height
        anims['attack'] = {'src': f'heroes/{h}/attack.png', 'w': at.height, 'h': at.height, 'n': n, 'fps': FPS['attack'], 'ax': at.height // 2, 'ay': bb[3] + (at.height - 64) // 2}
        # Poppy's idle, hurt and death sheets (square frames), when the kit has them
        for name in ('idle', 'hurt', 'ko'):
            f = os.path.join(rd, f'{h}_{name}_east_sheet.png')
            if not os.path.exists(f):
                continue
            im = Image.open(f).convert('RGBA')
            im.save(os.path.join(OUT, 'heroes', h, name + '.png'))
            fh = im.height
            anims[name] = {'src': f'heroes/{h}/{name}.png', 'w': fh, 'h': fh, 'n': im.width // fh, 'fps': FPS[name], 'ax': fh // 2 if fh != 64 else (bb[0] + bb[2]) // 2, 'ay': bb[3] + (fh - 64) // 2}
    c = json.load(open(os.path.join(KIT, h, 'character.json')))
    v = json.load(open(os.path.join(KIT, h, 'vfx', h + '_vfx.json')))
    Image.open(os.path.join(KIT, h, 'vfx', h + '_vfx_sheet.png')).save(os.path.join(OUT, 'heroes', h, 'vfx.png'))
    Image.open(os.path.join(KIT, h, h + '_cutout.png')).save(os.path.join(OUT, 'heroes', h, 'cutout.png'))
    place = VFX.get(h, ('between', 'center'))
    man['heroes'][h] = {
        'id': h, 'name': c['name'], 'title': c.get('title', ''), 'species': c.get('species', ''), 'rarity': c['rarity'],
        'stats': c['stats'], 'move': c['abilities']['signature']['raid'].split('.')[0], 'move_text': c['abilities']['signature']['raid'],
        'full': h in HEROES, 'anims': anims, 'cutout': f'heroes/{h}/cutout.png',
        'vfx': {'src': f'heroes/{h}/vfx.png', 'w': v['w'], 'h': v['h'], 'n': v['frames'], 'fps': v['fps'], 'cols': v['sheet_cols'], 'place': place[0], 'anchor': place[1]},
    }

# shared effects from the Pixel Lab effects tool: sheet + its own JSON (frame boxes, anchor, timing)
for f in sorted(glob.glob(os.path.join(WORK, 'fx', '*.json'))):
    n = os.path.basename(f)[:-5]
    j = json.load(open(f))
    fr = j['frames'] if isinstance(j['frames'], list) else list(j['frames'].values())
    fw, fh = fr[0]['frame']['w'], fr[0]['frame']['h']
    im = Image.open(f[:-5] + '.png').convert('RGBA')
    os.makedirs(os.path.join(OUT, 'fx'), exist_ok=True)
    im.save(os.path.join(OUT, 'fx', n + '.png'))
    man['fx'][n] = {'src': f'fx/{n}.png', 'w': fw, 'h': fh, 'n': len(fr), 'cols': im.width // fw, 'fps': round(1000 / fr[0]['duration']),
                    'ax': round(fr[0]['pivot']['x'] * fw), 'ay': round(fr[0]['pivot']['y'] * fh)}

# the boss: one strip per clip, anchored at the middle of the bottom of its picture (the waterline)
bb = Image.open(os.path.join(WORK, 'boss2', 'b0.png')).convert('RGBA').getbbox()
for clip, fps in (('idle', 7), ('rake', 11), ('roar', 9), ('bite', 12), ('die', 8)):
    fr = sorted(glob.glob(os.path.join(WORK, 'boss2', clip, 'f*.png')))
    fr = [Image.open(f).convert('RGBA') for f in fr]
    if not fr:
        continue
    w, hh = strip(fr, os.path.join(OUT, 'boss', 'ninth_' + clip + '.png'))
    man['boss'][clip] = {'src': f'boss/ninth_{clip}.png', 'w': w, 'h': hh, 'n': len(fr), 'fps': fps, 'ax': (bb[0] + bb[2]) // 2, 'ay': bb[3]}
Image.open(os.path.join(WORK, 'boss2', 'b0.png')).convert('RGBA').crop((18, 12, 114, 108)).save(os.path.join(OUT, 'boss', 'ninth_face.png'))
man['boss']['box'] = {'x0': bb[0], 'y0': bb[1], 'x1': bb[2], 'y1': bb[3]}

# the stage: far backdrop, a ground tile (flagstone top over stone), props
os.makedirs(os.path.join(OUT, 'stage'), exist_ok=True)
far = Image.open(os.path.join(WORK, 'stage', 'far.png')).convert('RGB')
far.crop((0, 0, far.width, 340)).save(os.path.join(OUT, 'stage', 'dock_far.png'))
man['stage']['far'] = {'src': 'stage/dock_far.png', 'w': far.width, 'h': 340, 'horizon': 255}
tiles = Image.open(os.path.join(WORK, 'stage', 'tiles.png')).convert('RGBA')
g = Image.new('RGBA', (32, 64))
g.paste(tiles.crop((96, 0, 128, 32)), (0, 0))      # wang_12: surface on top
g.paste(tiles.crop((64, 32, 96, 64)), (0, 32))     # wang_0: solid stone
g.save(os.path.join(OUT, 'stage', 'dock_ground.png'))
man['stage']['ground'] = {'src': 'stage/dock_ground.png', 'w': 32, 'h': 64, 'top': 16}
props = {}
names = {'p0': 'nets', 'p1': 'neptune', 'p2': 'garum', 'p3': 'crane'}
decor = ['post', 'crates', 'barrel', 'brazier', 'column', 'jars', 'sacks', 'lamp', 'anchor', 'cart', 'lion', 'stall', 'ladder', 'shields', 'boat', 'bollard']
todo = [(os.path.join(WORK, 'stage', 'props', k + '.png'), v) for k, v in names.items()] + [(os.path.join(WORK, 'stage', 'decor', f'd{i}.png'), n) for i, n in enumerate(decor)]
for path, n in todo:
    im = Image.open(path).convert('RGBA')
    if n == 'nets':                                # a stray half-drawn jar sits under the nets: keep the top part only
        im = im.crop((0, 0, im.width, 100))
    im = im.crop(im.getbbox())
    im.save(os.path.join(OUT, 'stage', 'prop_' + n + '.png'))
    props[n] = {'src': f'stage/prop_{n}.png', 'w': im.width, 'h': im.height}
man['stage']['props'] = props

json.dump(man, open(os.path.join(OUT, 'manifest.json'), 'w'), indent=1)
print('heroes', {h: sorted(v['anims']) for h, v in man['heroes'].items()})
print('fx', sorted(man['fx']), '| props', len(props))
