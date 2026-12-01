"""Put each Grok hero cut-out on its Grok rarity frame and add the card text.
Output: 5:7 trading-card fronts (900 x 1260)."""
import json
from PIL import Image, ImageDraw, ImageFont, ImageFilter

W, H = 900, 1260
SX, SY = W / 832, H / 1248
FONT = '/home/claude/work/fontsource-cinzel-5.3.0/files/cinzel-latin-{}-normal.woff'
SERIF = '/home/claude/work/fontsource-eb-garamond-5.3.0/files/eb-garamond-latin-{}.woff'
rules = json.load(open('/home/claude/oversummoned-game/data/rules.json'))
heroes = {h['id']: h for h in rules['heroes']}
colour = rules['rarity_color']

# frame file, name plate (y0, y1), text panel (y0, y1), window top, in frame pixels (832 x 1248)
CARDS = [
    ('doug', 'common', (882, 964), (1004, 1184), 95),
    ('gaius', 'rare2', (771, 838), (854, 1135), 85),
    ('vincenzo', 'epic', (767, 824), (905, 1102), 85),
    ('cleocatra', 'legendary', (896, 956), (1000, 1155), 105),
    ('raspawtin', 'unhinged', (854, 906), (952, 1175), 100),
]
STATS = [('attack', 'ATK'), ('defense', 'DEF'), ('health', 'HP'), ('speed', 'SPD'), ('luck', 'LCK')]


def font(path, size):
    return ImageFont.truetype(path, size)


def fit(draw, text, path, size, maxw):
    while size > 10:
        f = font(path, size)
        if draw.textlength(text, font=f) <= maxw:
            return f
        size -= 1
    return font(path, size)


def shadow_text(img, xy, text, f, fill, anchor='mm', glow=None):
    layer = Image.new('RGBA', img.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    d.text((xy[0] + 2, xy[1] + 3), text, font=f, fill=(0, 0, 0, 220), anchor=anchor)
    layer = layer.filter(ImageFilter.GaussianBlur(2.5))
    if glow:
        g = Image.new('RGBA', img.size, (0, 0, 0, 0))
        ImageDraw.Draw(g).text(xy, text, font=f, fill=glow, anchor=anchor)
        layer.alpha_composite(g.filter(ImageFilter.GaussianBlur(6)))
    img.alpha_composite(layer)
    ImageDraw.Draw(img).text(xy, text, font=f, fill=fill, anchor=anchor)


def build(hid, frame, plate, panel, wtop):
    h = heroes[hid]
    rar = h['rarity']
    rc = colour[rar]
    card = Image.open(f'/home/claude/artwt/art/raw/upgrade/frame_{frame}.jpg').convert('RGBA').resize((W, H), Image.LANCZOS)
    py0, py1 = int(plate[0] * SY), int(plate[1] * SY)
    ty0, ty1 = int(panel[0] * SY), int(panel[1] * SY)
    top = int(wtop * SY) + 30

    # hero: feet just above the name plate, fill the arch height
    hero = Image.open(f'/home/claude/work/cut3/{hid}.png')
    avail_h = (py0 - 6) - top
    sc = min(avail_h / hero.height, 620 / hero.width)
    hero = hero.resize((int(hero.width * sc), int(hero.height * sc)), Image.LANCZOS)
    x = (W - hero.width) // 2
    y = py0 - 6 - hero.height
    pad = 60  # transparent margin so the glow can fade out instead of stopping at a hard box
    padded = Image.new('RGBA', (hero.width + 2 * pad, hero.height + 2 * pad), (0, 0, 0, 0))
    padded.alpha_composite(hero, (pad, pad))
    # soft contact shadow on the floor of the window
    sh = Image.new('RGBA', card.size, (0, 0, 0, 0))
    ImageDraw.Draw(sh).ellipse([W / 2 - hero.width * 0.38, py0 - 26, W / 2 + hero.width * 0.38, py0 + 4], fill=(0, 0, 0, 170))
    card.alpha_composite(sh.filter(ImageFilter.GaussianBlur(10)))
    # faint rim glow in the rarity colour behind the hero
    a = padded.getchannel('A').filter(ImageFilter.GaussianBlur(14))
    glow = Image.new('RGBA', padded.size, rc)
    glow.putalpha(a.point(lambda v: int(v * 0.55)))
    gl = Image.new('RGBA', card.size, (0, 0, 0, 0))
    gl.paste(glow, (x - pad, y - pad), glow)
    card.alpha_composite(gl)
    card.alpha_composite(hero, (x, y))

    d = ImageDraw.Draw(card)
    # name plate
    nf = fit(d, h['name'].upper(), FONT.format(700), 40, 560)
    shadow_text(card, (W / 2, (py0 + py1) / 2), h['name'].upper(), nf, (240, 216, 160), glow=None)
    # text panel: rarity, title and era, stats
    rows = ty1 - ty0
    rf = font(FONT.format(800), 24)
    shadow_text(card, (W / 2, ty0 + rows * 0.18), rar.upper(), rf, rc, glow=rc + '90')
    sub = f"{h['title']}  ·  {h['era']}"
    sf = fit(d, sub, SERIF.format('500-italic'), 28, 540)
    shadow_text(card, (W / 2, ty0 + rows * 0.40), sub, sf, (225, 215, 195))
    # stats row
    lab = font(FONT.format(700), 17)
    num = font(FONT.format(800), 34)
    xs = [W / 2 + (i - 2) * 108 for i in range(5)]
    for (k, short), sx in zip(STATS, xs):
        shadow_text(card, (sx, ty0 + rows * 0.64), str(h['stats'][k]), num, (250, 240, 220))
        shadow_text(card, (sx, ty0 + rows * 0.84), short, lab, (190, 170, 130))
    card.convert('RGB').save(f'/home/claude/work/cards3/{hid}.png')
    return card


if __name__ == '__main__':
    import os
    os.makedirs('/home/claude/work/cards3', exist_ok=True)
    cards = [build(*c) for c in CARDS]
    # one sheet of all five, plus the cut-outs above them
    gap = 30
    cw, ch = W // 2, H // 2
    sheet = Image.new('RGB', (gap + 5 * (cw + gap), ch + 2 * gap + 60), (14, 14, 20))
    d = ImageDraw.Draw(sheet)
    for i, c in enumerate(cards):
        sheet.paste(c.resize((cw, ch), Image.LANCZOS).convert('RGB'), (gap + i * (cw + gap), gap))
    sheet.save('/home/claude/work/cards3/all_cards.png')
    print('done')
