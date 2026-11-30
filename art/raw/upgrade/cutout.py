"""Remove the green background from a Grok hero image.

Only background that is connected to the image border is removed, so greys and greens
inside the character stay solid. Edges get a soft 1-2 px fade and green spill is pulled out.
"""
import sys, numpy as np
from PIL import Image
from scipy import ndimage as nd


def cut(src, dst):
    im = np.asarray(Image.open(src).convert('RGB')).astype(np.float32)
    r, g, b = im[..., 0], im[..., 1], im[..., 2]
    border = np.concatenate([im[:6].reshape(-1, 3), im[-6:].reshape(-1, 3),
                             im[:, :6].reshape(-1, 3), im[:, -6:].reshape(-1, 3)])
    bg = np.median(border, axis=0)
    dist = np.sqrt(((im - bg) ** 2).sum(-1))
    greenness = g - np.maximum(r, b)
    bg_green = max(bg[1] - max(bg[0], bg[2]), 10)

    # candidate background: close to the bg colour, or clearly green
    cand = (dist < 48) | (greenness > bg_green * 0.55)
    lab, n = nd.label(cand)
    edge_labels = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    bgmask = np.isin(lab, list(edge_labels))
    # fill tiny holes in the character, then soften only the outline
    fg = nd.binary_fill_holes(~bgmask)
    # enclosed background pockets (e.g. between arm and body) that are strongly bg-coloured
    pockets = fg & (dist < 30)
    lab2, _ = nd.label(pockets)
    sizes = nd.sum(pockets, lab2, range(1, lab2.max() + 1))
    big = np.isin(lab2, [i + 1 for i, s in enumerate(sizes) if s > 400])
    fg = fg & ~big
    if bg_green > 100:  # vivid green screen: any strongly green pixel inside is a gap, not the character
        fg = fg & ~(greenness > 60)
        fg = nd.binary_opening(fg, iterations=1)
    alpha = nd.gaussian_filter(fg.astype(np.float32), 0.9)
    alpha = np.where(fg, np.maximum(alpha, 0.5), alpha * 0.6)
    alpha = np.clip((alpha - 0.15) / 0.85, 0, 1)

    # despill near the edge only
    edge = nd.binary_dilation(~fg, iterations=4) & fg
    spill = np.maximum(g - np.maximum(r, b), 0)
    out = im.copy()
    out[..., 1] = np.where(edge, g - spill, g)
    out[..., 1] = np.where(greenness > 25, np.maximum(r, b) + 4, out[..., 1])  # global despill

    rgba = Image.fromarray(out.clip(0, 255).astype(np.uint8)).convert('RGBA')
    rgba.putalpha(Image.fromarray((alpha * 255).astype(np.uint8)))
    rgba = rgba.crop(Image.fromarray((fg * 255).astype(np.uint8)).getbbox())
    rgba.save(dst)
    print(dst, rgba.size, 'bg', bg.astype(int))


if __name__ == '__main__':
    cut(sys.argv[1], sys.argv[2])
