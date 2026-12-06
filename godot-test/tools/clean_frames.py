# Cleans Pixel Lab's fishing frames for the Godot test. Run from the repo root:
#   python3 godot-test/tools/clean_frames.py
# Pixel Lab drew its own fishing line (white or black) and a red float into some frames. Godot draws the
# real line, so those are taken off here. Eye shines, teeth and the open mouth are kept: only thin bits
# that sit against the empty background count as line. Where the line crossed his body, the hole is
# filled from the pixels around it. Nothing is drawn: only pixels already in the frames are used.
import os, json
import numpy as np
from PIL import Image

ROOT = os.getcwd()
SRC = os.path.join(ROOT, 'art2', 'pixel', 'smudge', 'fishing3')
# which raw frames each animation uses (the bite stops at 5: after that Pixel Lab gave him fox ears)
USE = {'cast': range(0, 13), 'idle': range(0, 8), 'yawn': range(0, 13), 'bite': range(0, 6),
       'reel': range(3, 16), 'cheer': range(1, 13)}
N8 = [(-1, -1), (-1, 0), (-1, 1), (0, -1), (0, 1), (1, -1), (1, 0), (1, 1)]


def shift(m, dy, dx):
    o = np.zeros_like(m); h, w = m.shape
    o[max(dy, 0):h + min(dy, 0), max(dx, 0):w + min(dx, 0)] = m[max(-dy, 0):h + min(-dy, 0), max(-dx, 0):w + min(-dx, 0)]
    return o


def components(mask):
    h, w = mask.shape; lab = np.zeros((h, w), int); n = 0
    for y, x in zip(*np.nonzero(mask)):
        if lab[y, x]:
            continue
        n += 1; lab[y, x] = n; st = [(y, x)]
        while st:
            cy, cx = st.pop()
            for dy, dx in N8:
                yy, xx = cy + dy, cx + dx
                if 0 <= yy < h and 0 <= xx < w and mask[yy, xx] and not lab[yy, xx]:
                    lab[yy, xx] = n; st.append((yy, xx))
    return lab, n


def clean(img):
    a = np.asarray(img.convert('RGBA')).copy()
    r, g, b, al = [a[:, :, i].astype(int) for i in range(4)]
    op = al > 0
    mx = np.maximum(np.maximum(r, g), b); mn = np.minimum(np.minimum(r, g), b)
    near_empty = np.zeros_like(op)
    for dy, dx in N8:
        near_empty |= ~shift(op, dy, dx)
    pale = op & (mx > 140) & (mx - mn < 50)
    red = op & (r > 150) & (g < 90) & (b < 90) & (r - b > 90)
    dark = op & (mx < 75)
    lonely_dark = dark.copy()          # dark pixels with no coloured neighbour: a line, not an outline
    for dy, dx in N8:
        lonely_dark &= ~(shift(op & ~dark, dy, dx))
    kill = np.zeros_like(op)
    for m, minsize in ((pale, 5), (red, 3), (lonely_dark, 4)):
        lab, n = components(m)
        for k in range(1, n + 1):
            c = lab == k
            if c.sum() >= minsize and near_empty[c].mean() >= 0.3:
                kill |= c
    # the line where it touched the body: also any pale pixel touching a killed one
    grow = kill.copy()
    for dy, dx in N8:
        grow |= shift(kill, dy, dx) & pale
    kill = grow
    # fill holes the line left inside the body; elsewhere make it empty
    keep = op & ~kill
    for _ in range(3):
        cnt = np.zeros(op.shape, int)
        for dy, dx in N8:
            cnt += shift(keep, dy, dx)
        fill = kill & ~keep & (cnt >= 6)
        for y, x in zip(*np.nonzero(fill)):
            cols = [tuple(a[y + dy, x + dx]) for dy, dx in N8
                    if 0 <= y + dy < a.shape[0] and 0 <= x + dx < a.shape[1] and keep[y + dy, x + dx]]
            a[y, x] = max(set(cols), key=cols.count)
        keep |= fill
    a[~keep] = 0
    # specks left over
    lab, n = components(a[:, :, 3] > 0)
    for k in range(1, n + 1):
        c = lab == k
        reddish = ((a[:, :, 0].astype(int) - a[:, :, 2]) > 90) & (a[:, :, 1] < 90)
        if c.sum() < 40 or (c.sum() < 120 and (reddish[c].mean() > 0.2)):   # specks, and the red float
            a[c] = 0
    return Image.fromarray(a, 'RGBA')


def rod_tip(img):
    a = np.asarray(img).astype(int)
    op = a[:, :, 3] > 0
    teal = (a[:, :, 2] > a[:, :, 0])
    ys, xs = np.nonzero(op & ~teal)
    ok = ys < 88
    ys, xs = ys[ok], xs[ok]
    d = (xs - 70) ** 2 + (ys - 80) ** 2
    i = int(np.argmax(d))
    return [int(xs[i]), int(ys[i])]


if __name__ == '__main__':
    meta = {}
    for name, rng in USE.items():
        out = os.path.join(SRC, 'clean', name); os.makedirs(out, exist_ok=True)
        frames = []
        for j, i in enumerate(rng):
            f = clean(Image.open(os.path.join(SRC, 'raw', name, '%02d.png' % i)))
            f.save(os.path.join(out, '%02d.png' % j)); frames.append(f)
        meta[name] = {'n': len(frames), 'w': 160, 'h': 128, 'tip': [rod_tip(f) for f in frames]}
        # an animated GIF of the cleaned frames, for Pixel Lab's normal-map tool
        frames[0].save(os.path.join(SRC, 'clean', name + '.gif'), save_all=True, append_images=frames[1:],
                       duration=100, loop=0, disposal=2, transparency=0)
    json.dump(meta, open(os.path.join(SRC, 'clean', 'fish.json'), 'w'))
    print({k: v['n'] for k, v in meta.items()})
