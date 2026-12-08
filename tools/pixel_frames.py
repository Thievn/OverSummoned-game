"""Clean Pixel Lab animation frames for the hero-page pixel panel and write the files the page uses.

Usage:
  python3 tools/pixel_frames.py <hero_id> <still_160.png> <idle_frames_dir> <move_frames_dir>

Each frames dir holds 0.png, 1.png, ... as animate_image returns them (0 = the input still).
For every frame: alpha becomes strictly 0 or 255, every colour is snapped to the still's own palette
(so colours cannot drift away from the painting), single-pixel specks are removed, and floating bits
(loose steam, sparks, stray pixels) are dropped: only the main body and pieces at least 15% its size stay.
Colours the hero does not have at all (white swoosh trails the AI adds) are dropped before snapping.

Writes to game-assets/characters/<id>/front/:
  <id>_front.png        the still (160x160)
  <id>_front_idle.webp  the idle loop (lossless, loops forever)
  <id>_front_move.png   the move as a horizontal strip of 160x160 frames, ending on the still
  <id>_front.json       frame counts and where the feet and the middle of the body are
"""
import io
import json
import os
import sys

import numpy as np
from PIL import Image
from scipy import ndimage

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def frames_in(d):
    out = []
    i = 0
    while os.path.exists(os.path.join(d, '%d.png' % i)):
        p = os.path.join(d, '%d.png' % i)
        if os.path.getsize(p) > 200:            # the download past the last frame is an empty file
            out.append(Image.open(p).convert('RGBA'))
        i += 1
    return out


def palette_of(still):
    a = np.array(still)
    return np.unique(a[a[..., 3] > 127][:, :3], axis=0).astype(int)


def nearest(rgb, pal):
    """Index of the nearest palette colour and its squared distance, in chunks to keep memory small."""
    idx = np.empty(len(rgb), int)
    dist = np.empty(len(rgb), int)
    for s in range(0, len(rgb), 4096):
        c = rgb[s:s + 4096]
        d = ((c[:, None, :] - pal[None, :, :]) ** 2).sum(-1)
        idx[s:s + 4096] = d.argmin(1)
        dist[s:s + 4096] = d.min(1)
    return idx, dist


def clean(frame, pal, off=55, inside=None, keep_frac=0.15, thin=False):
    a = np.array(frame).astype(int)
    mask = a[..., 3] > 127
    if inside is not None:                  # idle frames may not leave the still's outline (plus a few pixels)
        mask &= inside
    # drop colours the hero doesn't have at all (white swoosh trails, glows the AI adds on its own)
    ys, xs = np.nonzero(mask)
    _, dist = nearest(a[ys, xs, :3], pal)
    far = dist > off * off
    mask[ys[far], xs[far]] = False
    for _ in range(2):
        n = np.zeros(mask.shape, int)
        n[1:] += mask[:-1]; n[:-1] += mask[1:]; n[:, 1:] += mask[:, :-1]; n[:, :-1] += mask[:, 1:]
        if thin:                            # count corner neighbours too, so a diagonal 1 px line survives
            n[1:, 1:] += mask[:-1, :-1]; n[:-1, :-1] += mask[1:, 1:]; n[1:, :-1] += mask[:-1, 1:]; n[:-1, 1:] += mask[1:, :-1]
        mask &= n >= 2
    lab, k = ndimage.label(mask)
    if k > 1:
        sizes = ndimage.sum(mask, lab, range(1, k + 1))
        keep = [i + 1 for i, s in enumerate(sizes) if s >= keep_frac * sizes.max()]
        mask = np.isin(lab, keep)
    idx, _ = nearest(a[..., :3][mask], pal)
    snapped = pal[idx]
    out = np.zeros(a.shape, np.uint8)
    out[mask, :3] = snapped
    out[mask, 3] = 255
    return Image.fromarray(out)


def main(hid, still_p, idle_d, move_d):
    still = Image.open(still_p).convert('RGBA')
    pal = palette_of(still)
    still = clean(still, pal)
    dst = os.path.join(ROOT, 'game-assets', 'characters', hid, 'front')
    os.makedirs(dst, exist_ok=True)
    still.save(os.path.join(dst, '%s_front.png' % hid), optimize=True)

    inside = ndimage.binary_dilation(np.array(still)[..., 3] > 127, iterations=3)
    skips = {}
    sp = os.path.join(ROOT, 'art2', 'pixel', 'heroes-front', 'skips.json')
    if os.path.exists(sp):
        skips = json.load(io.open(sp, encoding='utf-8'))
    kf, th = skips.get(hid + '_keep', 0.15), hid in skips.get('thin', [])   # smaller for a hero with a real hanging piece (Bjorn's fish)
    idle = [clean(f, pal, inside=inside, keep_frac=kf, thin=th) for f in frames_in(idle_d)] if idle_d and os.path.isdir(idle_d) else []
    # idle frames listed under "<id>_idle" in skips.json (a spark the AI added) are swapped for the first frame,
    # so the loop keeps its timing
    for i in skips.get(hid + '_idle', []):
        if 0 < i < len(idle):
            idle[i] = idle[0]
    if idle:
        # the last generated frame was pinned to the still, so drop it to avoid a double frame at the loop
        if len(idle) > 2:
            idle = idle[:-1]
        idle[0].save(os.path.join(dst, '%s_front_idle.webp' % hid), save_all=True, append_images=idle[1:],
                     duration=220, loop=0, lossless=True, quality=100, method=6)

    # frames to leave out, by file number, when the AI put a spark or flash in one frame
    drop = set(skips.get(hid, []))
    raw = frames_in(move_d) if move_d and os.path.isdir(move_d) else []
    # "<id>_erase": boxes [x0, y0, x1, y1] wiped in every move frame, for an effect that always rises from the
    # same spot (steam off a glass that stays still)
    for box in skips.get(hid + '_erase', []):
        for f in raw:
            f.paste((0, 0, 0, 0), tuple(box))
    move = [clean(f, pal, keep_frac=kf, thin=th) for i, f in enumerate(raw) if i not in drop]
    if move:
        move = move[1:] + [still]               # skip the input copy, end on the still
        w, h = still.size
        strip = Image.new('RGBA', (w * len(move), h), (0, 0, 0, 0))
        for i, f in enumerate(move):
            strip.paste(f, (i * w, 0))
        strip.save(os.path.join(dst, '%s_front_move.png' % hid), optimize=True)

    bb = still.getbbox()
    meta = {"w": still.width, "h": still.height, "feet": still.height - bb[3], "cx": (bb[0] + bb[2]) / 2,
            "body": bb[3] - bb[1], "idle": len(idle), "move": len(move), "moveFps": 12 if len(move) > 10 else 9}
    with io.open(os.path.join(dst, '%s_front.json' % hid), 'w', encoding='utf-8') as fh:
        json.dump(meta, fh)
    print(hid, meta)


if __name__ == '__main__':
    main(*sys.argv[1:5])
