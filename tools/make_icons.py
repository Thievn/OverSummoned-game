# Builds the app icons (9 Dec 2026): the pixel Smudge from the landing page, stamping on his summoning
# circle, on the site's warm brown. Run from the repo root: python3 tools/make_icons.py
# "any" icons get a rounded tile with a gold edge; maskable icons are full-bleed with Smudge inside the
# safe zone, so Android can cut them to a circle or squircle without clipping him.
from PIL import Image, ImageDraw, ImageChops, ImageFilter

sm = Image.open('assets/v2/mock3/smudge_px.webp').convert('RGBA').crop((0, 0, 192, 192)).crop((22, 21, 170, 171))
circ = Image.open('assets/v2/mock3/circle_idle.png').convert('RGB')


def tile(size, safe, rounded):
    S = size * 4
    base = Image.new('RGB', (S, S), (20, 13, 10))
    glow = Image.new('L', (S, S), 0)
    r = int(S * .42)
    ImageDraw.Draw(glow).ellipse((S / 2 - r, S * .55 - r, S / 2 + r, S * .55 + r), fill=255)
    glow = glow.filter(ImageFilter.GaussianBlur(S * .12))
    base = Image.composite(Image.new('RGB', (S, S), (74, 44, 22)), base, glow)
    h = int(S * safe * .92)
    w = int(h * sm.width / sm.height)
    top = int(S * .5 - h * .55)
    cw = int(S * safe)
    ch = int(cw * 144 / 256)
    cy = top + int(h * .86)          # the circle sits under Smudge's seat
    x0, y0 = (S - cw) // 2, cy - ch // 2
    base.paste(ImageChops.screen(base.crop((x0, y0, x0 + cw, y0 + ch)), circ.resize((cw, ch), Image.NEAREST)), (x0, y0))
    base = base.convert('RGBA')
    base.alpha_composite(sm.resize((w, h), Image.NEAREST), ((S - w) // 2, top))
    if rounded:
        ImageDraw.Draw(base).rounded_rectangle((int(S * .012),) * 2 + (S - 1 - int(S * .012),) * 2, radius=int(S * .21),
                                               outline=(195, 154, 76), width=int(S * .024))
        m = Image.new('L', (S, S), 0)
        ImageDraw.Draw(m).rounded_rectangle((0, 0, S - 1, S - 1), radius=int(S * .22), fill=255)
        out = Image.new('RGBA', (S, S), (0, 0, 0, 0))
        out.paste(base, (0, 0), m)
        base = out
    return base.resize((size, size), Image.LANCZOS)


for path, size, safe, rounded in [('icon-512.png', 512, .74, True), ('icon-192.png', 192, .74, True),
                                  ('apple-touch-icon.png', 180, .78, False),
                                  ('assets/pwa/maskable-512.png', 512, .64, False), ('assets/pwa/maskable-192.png', 192, .64, False)]:
    im = tile(size, safe, rounded)
    (im.convert('RGB') if not rounded else im).save(path)
    print(path)
