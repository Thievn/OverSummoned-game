"""Key flat dark backgrounds out of the Holopix pieces -> transparent PNGs."""
import numpy as np, cv2
from PIL import Image
from scipy import ndimage as ndi
import os, json
import os as _os
ROOT = _os.path.dirname(_os.path.dirname(_os.path.abspath(__file__)))
SRC = _os.environ.get('HOLOPIX_SRC', _os.path.join(ROOT, 'holopix-src'))  # original Holopix PNGs, not in the repo
OUT = _os.path.join(ROOT, 'art')
os.makedirs(OUT, exist_ok=True)

def key(rgb, minfrac=0.0, t_bg=12, t0=8, t1=34, feather=3):
    a = rgb.astype(np.float32)
    h, w, _ = a.shape
    border = np.concatenate([a[0], a[-1], a[:, 0], a[:, -1]])
    bg = np.median(border, axis=0)
    dist = np.abs(a - bg).max(axis=2)
    # local smoothing to ignore noise
    dist_s = cv2.GaussianBlur(dist, (0, 0), 1.2)
    cand = dist_s < t_bg
    lab, n = ndi.label(cand)
    edge_labels = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    bgmask = np.isin(lab, list(edge_labels))
    # fill tiny holes in foreground (keep fg solid), small specks of bg-colour inside are fg
    fg = ~bgmask
    fg = ndi.binary_opening(fg, iterations=1)
    # keep only components bigger than threshold
    lab2, n2 = ndi.label(fg)
    sizes = ndi.sum(fg, lab2, range(1, n2 + 1))
    keep = np.zeros(n2 + 1, bool); keep[1:] = sizes > max(150, minfrac * sizes.max()) if n2 else []
    fg = keep[lab2]
    # soft alpha near the boundary
    dt = ndi.distance_transform_edt(fg)
    soft = np.clip((dist_s - t0) / (t1 - t0), 0, 1)
    alpha = np.where(dt > feather, 1.0, np.maximum(soft, np.clip(dt / feather, 0, 1) * soft + 0))
    alpha = np.where(fg, np.maximum(alpha, np.clip((dt - 1) / feather, 0, 1)), 0)
    alpha = cv2.GaussianBlur(alpha.astype(np.float32), (0, 0), 0.7)
    alpha = np.where(fg | (alpha > 0.02), alpha, 0)
    # un-premultiply against bg to remove dark fringe
    al = np.clip(alpha, 1e-3, 1)[..., None]
    col = np.clip((a - bg * (1 - al)) / al, 0, 255)
    col = np.where(alpha[..., None] > 0.98, a, col)
    out = np.dstack([col, alpha * 255]).astype(np.uint8)
    return out

def crop(rgba, pad=6):
    ys, xs = np.where(rgba[..., 3] > 8)
    y0, y1, x0, x1 = ys.min(), ys.max(), xs.min(), xs.max()
    y0 = max(0, y0 - pad); x0 = max(0, x0 - pad)
    return rgba[y0:y1 + pad + 1, x0:x1 + pad + 1], (int(x0), int(y0))

def load(n):
    return np.array(Image.open(f'{SRC}/{n}.png').convert('RGB'))

meta = {}
for n in ['cabinet', 'lever', 'smudge_cheer', 'smudge_grumpy']:
    rgba, off = crop(key(load(n)))
    Image.fromarray(rgba).save(f'{OUT}/{n}.png')
    meta[n] = {'offset': off, 'size': [rgba.shape[1], rgba.shape[0]]}
    print(n, rgba.shape, off)

names = ['spoon', 'sock', 'duck', 'scroll', 'potion', 'spark', 'skull', 'otter', 'wild', 'chest']
sheet = load('symbols_sheet')
H, W, _ = sheet.shape
for i, nm in enumerate(names):
    r, c = divmod(i, 5)
    cell = sheet[int(r * H / 2):int((r + 1) * H / 2), int(c * W / 5):int((c + 1) * W / 5)]
    rgba, _ = crop(key(cell, minfrac=0.04, t_bg=11), pad=4)
    # fit in 256 square
    im = Image.fromarray(rgba)
    s = 240 / max(im.size)
    im = im.resize((max(1, round(im.width * s)), max(1, round(im.height * s))), Image.LANCZOS)
    canvas = Image.new('RGBA', (256, 256), (0, 0, 0, 0))
    canvas.paste(im, ((256 - im.width) // 2, (256 - im.height) // 2), im)
    canvas.save(f'{OUT}/sym_{nm}.png')
    print(nm, im.size)

# fx: split halves, convert black bg to alpha via luminance (for normal blending) and keep RGB for ADD
fx = load('fx').astype(np.float32)
h, w, _ = fx.shape
for nm, part in [('fx_coins', fx[:, :w // 2]), ('fx_runes', fx[:, w // 2:])]:
    lum = part.max(axis=2)
    alpha = np.clip((lum - 6) / 120, 0, 1) ** 0.8
    col = np.clip(part / np.maximum(alpha[..., None], 1e-3), 0, 255)
    col = np.where(alpha[..., None] > 0, np.minimum(col, 255), 0)
    rgba = np.dstack([col, alpha * 255]).astype(np.uint8)
    rgba, _ = crop(rgba, pad=4)
    Image.fromarray(rgba).save(f'{OUT}/{nm}.png')
    print(nm, rgba.shape)
json.dump(meta, open(f'{OUT}/meta.json', 'w'), indent=1)
