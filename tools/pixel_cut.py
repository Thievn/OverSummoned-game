"""Cut a converted pixel sprite out of its flat background and clean the edge.

Usage: python3 tools/pixel_cut.py <converted.png> <painting_square_src.png> <out.png>

The converter (Pixel Lab image_to_pixelart, faithful mode) returns an opaque image laid out like the
source painting. We take the painting's own alpha, shrink it to the sprite size, and use it with a
background-colour check to cut the sprite out. Then: keep the body and any sizeable piece (drops
small floating bits like steam), remove edge pixels with fewer than 2 solid neighbours (single specks),
and fill pinholes. Alpha ends up strictly 0 or 255 and see-through pixels are pure (0,0,0,0).
"""
import sys
import numpy as np
from PIL import Image
from scipy import ndimage


def cut(conv_path, src_path, out_path):
    im = np.array(Image.open(conv_path).convert('RGBA')).astype(int)
    h, w = im.shape[:2]
    src = Image.open(src_path).convert('RGBA').getchannel('A').resize((w, h), Image.BOX)
    sa = np.array(src).astype(int)
    rgb = im[..., :3]
    # background colour = most common colour along the border
    border = np.concatenate([rgb[0], rgb[-1], rgb[:, 0], rgb[:, -1]])
    vals, counts = np.unique(border, axis=0, return_counts=True)
    bg = vals[counts.argmax()]
    near_bg = np.abs(rgb - bg).sum(-1) < 40
    mask = (sa > 110) & ~near_bg
    mask |= (sa > 235)                      # deep inside the painting: always keep
    # fill only pinholes (1-3 px); real gaps (between an arm and the body) stay see-through
    holes = ndimage.binary_fill_holes(mask) & ~mask
    lab, k = ndimage.label(holes)
    for i in range(1, k + 1):
        if (lab == i).sum() <= 3:
            mask |= lab == i
    for _ in range(2):                      # strip specks: pixels with < 2 solid 4-neighbours
        n = np.zeros_like(mask, int)
        n[1:] += mask[:-1]; n[:-1] += mask[1:]; n[:, 1:] += mask[:, :-1]; n[:, :-1] += mask[:, 1:]
        mask &= n >= 2
    lab, k = ndimage.label(mask)
    if k > 1:
        sizes = ndimage.sum(mask, lab, range(1, k + 1))
        # keep the body and any sizeable piece hanging off it on a thin line (Bjorn's fish on its fishing
        # line); drop small floating bits such as steam
        keep = [i + 1 for i, sz in enumerate(sizes) if sz >= max(40, 0.03 * sizes.max())]
        mask = np.isin(lab, keep)
    out = np.zeros((h, w, 4), np.uint8)
    out[mask, :3] = rgb[mask]
    out[mask, 3] = 255
    Image.fromarray(out).save(out_path)
    return mask.sum()


if __name__ == '__main__':
    print(cut(*sys.argv[1:4]))
