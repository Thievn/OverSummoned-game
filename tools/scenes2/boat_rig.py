"""Rock the fjord longship by moving the real boat art, not by redrawing it.

Pieces (scene coords):
  base   = the fjord scene;  plate = the same area with the boat painted out (Pixel Lab inpaint)
  boat   = base pixels that differ from the plate (largest piece, hull holes filled)
  plank  = the gangplank, drawn on top; its top end rides with the boat, its shore end stays put
Each frame shifts the boat a pixel or two: the bow and stern dip in turn and the mast leans.
Usage: python3 tools/scenes2/boat_rig.py <base.png> <plate.png> <out_dir> [frames]
"""
import sys, os, glob, math
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage

base_p, plate_p, out = sys.argv[1:4]
N = int(sys.argv[4]) if len(sys.argv) > 4 else 40
OX, OY = 130, 45                      # where the plate sits in the scene
MASK = [(166, 52, 302, 100), (155, 95, 320, 170)]   # the inpainted area
PLANK = [(151, 160), (186, 146), (198, 144), (206, 149), (206, 161), (176, 172), (151, 170)]

base = np.asarray(Image.open(base_p).convert('RGB')).astype(int)
plate = np.asarray(Image.open(plate_p).convert('RGB')).astype(int)
H, W = base.shape[:2]; ph, pw = plate.shape[:2]
area = np.zeros((H, W), bool)
for x0, y0, x1, y1 in MASK: area[y0:y1, x0:x1] = True
full_plate = base.copy(); full_plate[OY:OY+ph, OX:OX+pw] = plate

d = np.abs(base - full_plate).sum(2)
strong = (d > 40) & area
lab, n = ndimage.label(strong, structure=np.ones((3, 3)))
sizes = ndimage.sum(strong, lab, range(1, n + 1))
boat = lab == (1 + int(np.argmax(sizes)))
# grow into faint pixels touching the boat: dark ropes over dark water differ only a little
weak = (d > 10) & area
for _ in range(6):
    boat |= ndimage.binary_dilation(boat, np.ones((3, 3))) & weak
filled = ndimage.binary_fill_holes(boat)
yy, xx = np.mgrid[0:H, 0:W]
boat |= filled & (yy > 100)            # fill holes in the hull only, not the sky between the ropes
m = Image.new('L', (W, H), 0); ImageDraw.Draw(m).polygon(PLANK, fill=255)
plank = (np.asarray(m) > 0) & boat

# background: the boat-free plate across the whole painted-out area, so no piece of the old boat
# (a rope the cut-out missed) can stay behind standing still
bg = np.where(area[..., None], full_plate, base)
xs = np.where(boat.any(0))[0]; ys = np.where(boat.any(1))[0]
cx, half = (xs[0] + xs[-1]) / 2, (xs[-1] - xs[0]) / 2
deck, top = 150, ys[0]

os.makedirs(out, exist_ok=True)
for f in glob.glob(out + '/*.png'): os.remove(f)
for i in range(N):
    t = 2 * math.pi * i / N
    bob = 0.6 * math.sin(t)                   # whole boat up and down
    pitch = 1.4 * math.sin(t + 1.2)           # bow down / stern up and back
    lean = 1.2 * math.sin(t + 1.2)            # mast top leans with the pitch
    dy = np.rint(bob + pitch * (xx - cx) / half).astype(int)
    dx = np.rint(lean * np.clip((deck - yy) / (deck - top), 0, 1)).astype(int)
    sy = np.clip(yy - dy, 0, H - 1); sx = np.clip(xx - dx, 0, W - 1)   # where each pixel comes from
    take = boat[sy, sx] & ~plank[sy, sx]
    frame = bg.copy()
    frame[take] = base[sy[take], sx[take]]
    # the gangplank's top end rides with the boat, its shore end stays on the shore
    tip = bob + pitch * (200 - cx) / half
    dyp = np.rint(tip * np.clip((xx - 151) / 55.0, 0, 1)).astype(int)
    py = np.clip(yy - dyp, 0, H - 1)
    ptake = plank[py, xx]
    frame[ptake] = base[py[ptake], xx[ptake]]
    alpha = np.zeros((H, W), np.uint8)
    region = area | take | ptake
    alpha[region] = 255
    img = np.dstack([frame, alpha]).astype(np.uint8)
    img[~region] = 0
    Image.fromarray(img).save(f'{out}/{i:02d}.png')
print('boat frames', N, 'boat px', int(boat.sum()), 'plank px', int(plank.sum()))
