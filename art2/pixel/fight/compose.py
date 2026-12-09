# Puts a hero's fighting move together: body frames (cleaned Pixel Lab animation) + effect clips
# (Pixel Lab VFX game pack, behind and front of the body), on one stage. Writes a preview GIF and a
# transparent strip + json the site can play.
import json, os, sys
from PIL import Image
import numpy as np

F = '/tmp/claude-0/s/556888911889/fight/'


def feet_of(img):
    x0, y0, x1, y1 = img.getbbox()
    return ((x0 + x1 - 1) / 2, y1)          # bottom-centre of the visible part, as the VFX tool measures it


def clip_frames(pack, name):
    m = json.load(open(pack + 'manifest.json'))
    c = next(c for c in m['clips'] if c['name'] == name)
    w, h = c['frame']['w'], c['frame']['h']
    out = []
    for s in c['sheets']:
        sh = Image.open(pack + s['file']).convert('RGBA')
        for i in range(s['frames']):
            out.append(sh.crop(((i % s['columns']) * w, (i // s['columns']) * h, (i % s['columns'] + 1) * w, (i // s['columns'] + 1) * h)))
    return c['start_frame'], out, (c['offset']['x'], c['offset']['y'])


def build(hero, body, timeline, fx_start, fx_ref, mirror=False, shift=(0, 0), shake=None, pack_dir=None, flip=False, still_path=None):
    """timeline: list of body frame indexes (-1 = the still). fx_start: timeline index where the effect's frame 0 plays.
    fx_ref: the image the effect was built around (its feet anchor). shift: move the effect (after mirroring)."""
    still = Image.open(still_path or F + f'../hp/{hero}_f160.png').convert('RGBA')
    bodies = [Image.open(F + f'{body}/{n}').convert('RGBA') for n in sorted(os.listdir(F + body))]
    ref = Image.open(fx_ref).convert('RGBA') if isinstance(fx_ref, str) else fx_ref
    ax, ay = feet_of(ref)
    pack = F + (pack_dir or f'vfx_{hero}') + '/x/'
    layers = {}
    for nm in ('behind', 'front'):
        st, fr, (ox, oy) = clip_frames(pack, nm)
        if mirror:
            fr = [f.transpose(Image.FLIP_LEFT_RIGHT) for f in fr]
            ox = -(ox + fr[0].width)
            # mirror about the anchor's x
        layers[nm] = (st, fr, (ax + ox + shift[0], ay + oy + shift[1]))
    n = len(timeline)
    # stage bounds: body 0..160 plus every effect frame
    xs, ys = [0, 160], [0, 160]
    for st, fr, (px, py) in layers.values():
        xs += [px, px + fr[0].width]; ys += [py, py + fr[0].height]
    x0, y0, x1, y1 = int(min(xs)) - 4, int(min(ys)) - 4, int(max(xs)) + 4, int(max(ys)) + 4
    W, H = x1 - x0, y1 - y0
    frames = []
    for t, bi in enumerate(timeline):
        c = Image.new('RGBA', (W, H), (0, 0, 0, 0))
        k = t - fx_start

        def put(nm):
            st, fr, (px, py) = layers[nm]
            j = k - st
            if 0 <= j < len(fr):
                c.alpha_composite(fr[j], (int(round(px - x0)), int(round(py - y0))))
        put('behind')
        b = still if bi < 0 else bodies[bi]
        dx = 0
        if shake and shake[0] <= t < shake[1]:
            dx = (1 if t % 2 else -1)
        c.alpha_composite(b, (-x0 + dx, -y0))
        put('front')
        frames.append(c.transpose(Image.FLIP_LEFT_RIGHT) if flip else c)
    os.makedirs(F + 'out', exist_ok=True)
    # preview: dark card-window colour, 3x
    prev = []
    for f in frames:
        bg = Image.new('RGBA', f.size, (24, 18, 14, 255)); bg.alpha_composite(f)
        prev.append(bg.resize((W * 3, H * 3), Image.NEAREST).convert('RGB'))
    hold = [Image.new('RGB', prev[0].size)] and prev[-1:] * 8           # rest on the still a moment before it loops
    all_ = prev + hold
    all_[0].save(F + f'out/{hero}_fight.gif', save_all=True, append_images=all_[1:], duration=83, loop=0)
    strip = Image.new('RGBA', (W * n, H), (0, 0, 0, 0))
    for i, f in enumerate(frames):
        strip.paste(f, (i * W, 0))
    strip.save(F + f'out/{hero}_fight.png', optimize=True)
    json.dump({"w": W, "h": H, "frames": n, "fps": 12, "body_x": (W - (-x0) - 160) if flip else -x0, "body_y": -y0, "faces": "right"}, open(F + f'out/{hero}_fight.json', 'w'))
    print(hero, W, H, n)


if __name__ == '__main__':
    # Every fight move faces RIGHT; the site mirrors it (CSS scaleX(-1)) when the hero stands on the right.
    # Kevin: wind-up and lunge (0..14), throws the mug (20 = empty hand) while it flies out, splashes and
    # loops back, catches it (15), settles (16..19), still.
    tl = list(range(15)) + [20] * 19 + [15, 16, 17, 18, 19, 21, 22, 23, 24, 25] + [-1]
    build('kevin', 'b3_kevin', tl, 15, F + 'k15_empty.png', pack_dir='vfx_kevin3', still_path=F + 'kevin_still_clean.png')
    # Beep: braces while the tray catches fire (0..11), flamethrower while the tray fire flickers, settles (17..21), still.
    # Drawn facing left, so the finished move is flipped to face right.
    tl = list(range(12)) + [12, 13, 14, 15, 16, 15, 14, 13, 14, 15, 16, 16] + list(range(17, 22)) + [-1]
    build('beep', 'b3_beep', tl, 11, F + '../hp/beep_f160.png', mirror=True, shift=(-44, -23), shake=(12, 24), flip=True)
    # Raspawtin: rises with the poison aura (0..14), throws (15), recovers (16..18), still while the cake lands
    tl = list(range(19)) + [-1] * 6
    build('raspawtin', 'b3_raspawtin', tl, 0, F + '../hp/raspawtin_f160.png')
