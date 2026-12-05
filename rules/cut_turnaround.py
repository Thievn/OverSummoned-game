"""Cut a turnaround contact sheet into one square image per pose, ready for LoRA training.

  python3 rules/cut_turnaround.py <sheet.png> <out_dir> [--labels a,b,c...]

Finds each figure by itself rather than slicing a grid, so uneven spacing and the little text
labels above each cell don't matter. Every pose comes out on the same size white square at the
same scale, which is what a trainer wants: the model should learn the character, not learn that
some pictures are bigger than others.
"""
import sys, os, numpy as np
from PIL import Image
from scipy import ndimage

SIZE = 1024          # final square
FILL = 0.86          # how much of the square the tallest pose fills


def main(src, out, labels):
    os.makedirs(out, exist_ok=True)
    im = Image.open(src).convert('RGB')
    a = np.asarray(im)
    ink = a.min(2) < 236                                   # anything that isn't the white page
    ink = ndimage.binary_closing(ink, np.ones((5, 5)))
    lab, n = ndimage.label(ndimage.binary_dilation(ink, np.ones((9, 9))))
    boxes = []
    for i, sl in enumerate(ndimage.find_objects(lab), start=1):
        ys, xs = sl
        h, w = ys.stop - ys.start, xs.stop - xs.start
        if h < im.size[1] * 0.12:                          # drop the text labels and specks
            continue
        boxes.append((xs.start, ys.start, xs.stop, ys.stop, (lab[sl] == i).sum()))
    boxes.sort(key=lambda b: (b[1] // (im.size[1] // 2), b[0]))   # row, then left to right
    print(f'{src}  {im.size[0]}x{im.size[1]}  -> {len(boxes)} figures')
    if len(boxes) != len(labels):
        print(f'  ! expected {len(labels)}, got {len(boxes)}. Boxes:')
        for b in boxes: print('   ', b[:4], 'h', b[3] - b[1])
        return

    tallest = max(b[3] - b[1] for b in boxes)              # one scale for every pose
    k = (SIZE * FILL) / tallest
    for (x0, y0, x1, y1, _), name in zip(boxes, labels):
        crop = im.crop((x0, y0, x1, y1))
        w, h = int(round(crop.size[0] * k)), int(round(crop.size[1] * k))
        crop = crop.resize((w, h), Image.LANCZOS)
        page = Image.new('RGB', (SIZE, SIZE), (255, 255, 255))
        page.paste(crop, ((SIZE - w) // 2, (SIZE - h) // 2))
        page.save(f'{out}/{name}.png')
        print(f'  {name:28s} {x1-x0:5d}x{y1-y0:<5d} -> {w}x{h} on {SIZE}')


LAB = ['01_front', '02_three_quarter_front_right', '03_side_right', '04_three_quarter_back_right',
       '05_back', '06_three_quarter_back_left', '07_side_left', '08_three_quarter_front_left']
main(sys.argv[1], sys.argv[2], LAB)
