# -*- coding: utf-8 -*-
"""Builds a page for every hero and every place from data/rules.json.

Run it after ANY change to the rulebook (a new hero, new gear, a new place):

    python3 tools/build_pages.py

It rewrites heroes/, places/, their two index pages and sitemap.xml, so the
site, its schema and its sitemap can never drift from the rulebook.
Optional extra prose per hero lives in data/lore.json and is merged in.
"""
import json, io, os, re, html, datetime, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(ROOT)
SITE = "https://oversummoned.com"
R = json.load(io.open('data/rules.json', encoding='utf-8'))
LORE = json.load(io.open('data/lore.json', encoding='utf-8')) if os.path.exists('data/lore.json') else {}
HEROES, PLACES, ITEMS = R['heroes'], R['places'], R['items']
RC = R['rarity_color']
BY_ID = {h['id']: h for h in HEROES}
PLACE_BY_ID = {p['id']: p for p in PLACES}
E = lambda s: html.escape(str(s), quote=True)

def _lin(c):
    c = c / 255.0
    return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4

def _contrast(a, b):
    def L(hex):
        r, g, b = int(hex[1:3], 16), int(hex[3:5], 16), int(hex[5:7], 16)
        return 0.2126 * _lin(r) + 0.7152 * _lin(g) + 0.0722 * _lin(b)
    la, lb = L(a), L(b)
    hi, lo = max(la, lb), min(la, lb)
    return (hi + 0.05) / (lo + 0.05)

def clip(text, n):
    """Shorten text for a search description without cutting a word: end on the last full sentence that
    fits, or on the last whole word with an ellipsis."""
    text = text.strip()
    if len(text) <= n:
        return text
    cut = text[:n]
    end = max(cut.rfind('. '), cut.rfind('! '), cut.rfind('? '))
    if end >= n * 0.55:
        return cut[:end + 1]
    return cut[:cut.rfind(' ')].rstrip(',;:—- ') + '…'

def badge_ink(bg):
    """Dark ink on a light rarity chip, light ink when the chip is blood-dark."""
    return "#141c33" if _contrast(bg, "#141c33") >= 4.5 else "#fff8ee"

def _opaque_box(im, thr=12):
    """Bounds of the drawn pixels, so padding around a cutout does not shrink the figure."""
    im = im.convert("RGBA")
    bb = im.getchannel("A").point(lambda a: 255 if a > thr else 0).getbbox()
    if not bb:
        return None
    x, y, r, b = bb
    return {"x": x, "y": y, "w": r - x, "h": b - y, "iw": im.size[0], "ih": im.size[1]}

def _anim_box(path, thr=12):
    """Union of every frame, so a looping chibi is not cropped when it bobs."""
    try:
        from PIL import Image
    except ImportError:
        return None
    im = Image.open(path)
    n = getattr(im, "n_frames", 1)
    union = None
    iw = ih = None
    for i in range(n):
        im.seek(i)
        fr = im.convert("RGBA")
        iw, ih = fr.size
        bb = fr.getchannel("A").point(lambda a: 255 if a > thr else 0).getbbox()
        if not bb:
            continue
        if union is None:
            union = list(bb)
        else:
            union[0] = min(union[0], bb[0]); union[1] = min(union[1], bb[1])
            union[2] = max(union[2], bb[2]); union[3] = max(union[3], bb[3])
    if not union:
        return None
    return {"x": union[0], "y": union[1], "w": union[2] - union[0], "h": union[3] - union[1], "iw": iw, "ih": ih}

def _still_box(path):
    try:
        from PIL import Image
    except ImportError:
        return None
    if not os.path.exists(path):
        return None
    return _opaque_box(Image.open(path))

def resolve_bg(hero):
    """Era backdrop for the card window. A missing file borrows one from the same era."""
    def ok(name):
        return bool(name) and os.path.exists("assets/v2/bg/%s.webp" % name)
    if ok(hero.get("bg")):
        return "/assets/v2/bg/%s.webp" % hero["bg"]
    era = hero.get("era")
    for other in HEROES:
        if other.get("era") == era and other["id"] != hero["id"] and ok(other.get("bg")):
            return "/assets/v2/bg/%s.webp" % other["bg"]
    era_l = (era or "").lower()
    guesses = []
    if "egypt" in era_l or "alexandria" in era_l: guesses.append("egypt")
    if "rome" in era_l: guesses.append("rome")
    if "japan" in era_l: guesses.append("japan")
    if "london" in era_l: guesses.append("london")
    if any(k in era_l for k in ("beach", "miami", "bondi", "florida")): guesses.append("beach")
    if "forest" in era_l: guesses.append("forest")
    if "norway" in era_l: guesses.append("norway")
    if "future" in era_l or "beyond" in era_l: guesses.append("beyond")
    guesses += ["city", "castle", "forest"]
    for name in guesses:
        if ok(name):
            return "/assets/v2/bg/%s.webp" % name
    return ""

def sprite_record(hid):
    """One lookup for both surfaces.
    card: full-proportion pixel cutout on the card front.
    chibi: the looping Pixel form, on the hero page and on the card back.
    cardBox / chibiBox: opaque-pixel bounds, so each sprite scales to the same window.
    bg: the era backdrop behind both sides.
    """
    try:
        from PIL import Image
    except ImportError:
        Image = None
    hero = BY_ID.get(hid) or {}
    rec = {"card": "", "chibi": "", "chibiStill": "", "bg": resolve_bg(hero)}
    cut = "game-assets/characters/%s/%s_cutout.png" % (hid, hid)
    if os.path.exists(cut):
        rec["card"] = "/" + cut
        if Image is not None:
            box = _opaque_box(Image.open(cut))
            if box:
                rec["cardBox"] = box
    webp = "assets/v2/chibi/%s.webp" % hid
    for face in ("south", "east"):
        gif = "game-assets/characters/%s/raid/%s_idle_%s.gif" % (hid, hid, face)
        still = "game-assets/characters/%s/raid/%s_raid_%s.png" % (hid, hid, face)
        if os.path.exists(gif):
            rec["chibi"] = "/" + webp if os.path.exists(webp) else "/" + gif
            if os.path.exists(webp):
                box = _anim_box(webp)
                if box:
                    rec["chibiBox"] = box
            if os.path.exists(still):
                rec["chibiStill"] = "/" + still
                box = _still_box(still)
                if box:
                    rec["chibiStillBox"] = box
            break
    # 8 Dec 2026: the card back shows the new pixel form (converted from the hero's own painting, so it is
    # always on-model) instead of the old chibi. Its breathing idle loops; the still is the reduced-motion copy.
    fd = "game-assets/characters/%s/front/" % hid
    fpng, fidle = fd + "%s_front.png" % hid, fd + "%s_front_idle.webp" % hid
    if os.path.exists(fpng):
        anim = fidle if os.path.exists(fidle) else fpng
        rec["chibi"], rec["chibiStill"] = "/" + anim, "/" + fpng
        box = _anim_box(anim)
        if box:
            rec["chibiBox"] = box
        box = _still_box(fpng)
        if box:
            rec["chibiStillBox"] = box
        fj = fd + "%s_front.json" % hid
        fmv = fd + "%s_front_move.png" % hid
        if os.path.exists(fj) and os.path.exists(fmv):
            j = json.load(open(fj))
            # the move plays by itself when the card is turned over (Dean, 8 Dec)
            rec["move"] = {"src": "/" + fmv, "n": j.get("move", 0), "fps": j.get("moveFps", 9),
                           "w": j.get("w", 160), "h": j.get("h", 160)}
    # 8 Dec 2026 (Dean): the painting goes on the card front, the pixel form on the back
    paint = "assets/v2/heroes/%s.webp" % hid
    if os.path.exists(paint) and Image is not None:
        box = _opaque_box(Image.open(paint))
        if box:
            rec["paint"], rec["paintBox"] = "/" + paint, box
    return rec

def chibi(hid):
    rec = SPRITES.get(hid) or sprite_record(hid)
    return rec.get("chibi") or "", rec.get("chibiStill") or ""
SLOT = {'weapon': 'Weapon', 'armor': 'Armour', 'trinket': 'Trinket'}
STATN = [('attack', 'Attack'), ('defense', 'Defence'), ('health', 'Health'),
         ('speed', 'Speed'), ('luck', 'Luck')]
MAXSTAT = max(max(h['stats'].get(k, 0) for k, _ in STATN) for h in HEROES) or 1

def head(title, desc, path, image, ld, extra_css=""):
    url = SITE + path
    return f"""<!doctype html>
<html lang="en">
<head>
<!-- seo:start -->
<title>{E(title)}</title>
<meta name="description" content="{E(desc)}">
<meta name="robots" content="index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1">
<link rel="canonical" href="{url}">
<meta property="og:type" content="article">
<meta property="og:site_name" content="OverSummoned">
<meta property="og:locale" content="en_US">
<meta property="og:url" content="{url}">
<meta property="og:title" content="{E(title)}">
<meta property="og:description" content="{E(desc)}">
<meta property="og:image" content="{SITE}{image}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:site" content="@OverSummonedHQ">
<meta name="twitter:title" content="{E(title)}">
<meta name="twitter:description" content="{E(desc)}">
<meta name="twitter:image" content="{SITE}{image}">
<link rel="icon" href="/favicon.ico" sizes="any">
<link rel="icon" type="image/png" sizes="32x32" href="/favicon_32.png">
<link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png">
<link rel="manifest" href="/site.webmanifest">
<script type="application/ld+json">{json.dumps(ld, ensure_ascii=False, separators=(',', ':'))}</script>
<!-- seo:end -->
<!-- analytics:start -->
<script async src="https://www.googletagmanager.com/gtag/js?id=G-R4C4V95HD5"></script>
<script>window.dataLayer=window.dataLayer||[];function gtag(){{dataLayer.push(arguments);}}gtag('js',new Date());gtag('config','G-R4C4V95HD5');</script>
<!-- analytics:end -->
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#140d0a">
<link rel="stylesheet" href="/css/os.css?v=1209c">
<link rel="stylesheet" href="/css/game2.css?v=1209a">
<link rel="stylesheet" href="/css/heropx.css?v=1209e">
{extra_css}</head>
<body>
<header class="top"><div class="wrap">
  <a class="brand" href="/" aria-label="OverSummoned"><span class="o">O</span>ver<b>Summoned</b></a>
  <nav>
    <a class="hide-s" href="/heroes">The arrivals</a>
    <a class="hide-s" href="/places">Places</a>
    <a class="hide-s" href="/story">The story</a>
    <a class="hide-s" href="/desktop-pet">Desktop pet</a>
    <a class="hide-s" href="https://x.com/OverSummonedHQ" target="_blank" rel="noopener">Follow on X</a>
    <a class="signin" href="/play">Sign in</a>
    <a class="btn small" href="/#wishlist">Save my spot</a>
  </nav>
</div></header>
<main>
"""

FOOT = """</main>
<footer><div class="wrap">
  <span>OverSummoned. Made by one human and one very patient otter.</span>
  <span><a href="/heroes">Arrivals</a> · <a href="/places">Places</a> · <a href="/story">The story</a> · <a href="/desktop-pet">Desktop pet</a> · <a href="/roadmap">What's coming</a> · <a href="https://x.com/OverSummonedHQ" target="_blank" rel="noopener">@OverSummonedHQ on X</a> · <a href="/privacy">Privacy</a> · <a href="/terms">Terms</a></span>
</div></footer>
<script src="/js/track.js?v=1209a" defer></script>
<script src="/js/sound.js?v=1209a" defer></script>
<script src="/js/hpx.js?v=1209e" defer></script>
</body>
</html>
"""

def crumbs(items):
    return {"@type": "BreadcrumbList", "itemListElement": [
        {"@type": "ListItem", "position": i + 1, "name": n, "item": SITE + p}
        for i, (n, p) in enumerate(items)]}

def gear_card(it):
    st = " · ".join("%s +%s" % (k.capitalize(), v) for k, v in it.get('stats', {}).items())
    return f"""      <div class="gcard" style="--c:{RC.get(it['rarity'],'#9aa3b8')}">
        <img src="/assets/v2/loot/{E(it['icon'])}.webp" alt="{E(it['name'])}" loading="lazy" width="64" height="64">
        <div><b>{E(it['name'])}</b><i>{E(SLOT.get(it.get('slot'),it.get('slot','')))} · {E(it['rarity'])}</i>
        <p>{E(it.get('flavor',''))}</p><span class="gst">{E(st)}</span></div>
      </div>"""

# The pixel form on a hero page: the hero front-facing on their era backdrop, at 3x (one sprite pixel = three
# screen pixels), playing their effect every few seconds with the move's name (js/hpx.js). Heroes with no
# front-facing idle yet show their front still, so nobody is shown side-on.
PX_ZOOM = 3
FX_CENTRED = {'shield_bubble', 'aura', 'glint_scatter', 'explosion'}
ICON_PERSONALITY = ('<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/>'
                    '<circle cx="9" cy="10" r="1.3" fill="currentColor"/><circle cx="15" cy="10" r="1.3" fill="currentColor"/>'
                    '<path d="M8 14.5c1 1.6 2.4 2.4 4 2.4s3-.8 4-2.4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>')
ICON_FIGHT = ('<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4l9 9M4 4h4M4 4v4M20 4l-9 9M20 4h-4M20 4v4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>'
              '<path d="M7 17l-3 3M17 17l3 3M6 15l3 3M18 15l-3 3" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>')


def pixel_panel(h):
    hid, name = h['id'], h['name']
    base = "game-assets/characters/%s/" % hid
    still = base + "raid/%s_raid_south.png" % hid
    if not os.path.exists(still) and not os.path.exists(base + "front/%s_front.json" % hid):
        return ""
    rec = h.get('_rec') or SPRITES.get(hid) or sprite_record(hid)
    idle = "assets/v2/chibi/%s.webp" % hid
    front_idle = os.path.exists(base + "raid/%s_idle_south.gif" % hid) and os.path.exists(idle)
    box = rec.get("chibiStillBox") or {"x": 0, "y": 0, "w": 64, "h": 64, "iw": 64, "ih": 64}
    feet = box["ih"] - (box["y"] + box["h"])          # empty rows under the feet, in sprite pixels
    data = {"zoom": PX_ZOOM, "feet": feet, "body": box["h"], "cx": box["x"] + box["w"] / 2}
    size = 192
    # new front set made from the painting (tools/pixel_cut.py, tools/pixel_frames.py): 160 px canvas shown at 2x,
    # a breathing idle, and the move itself as a frame strip that plays with the effect
    fj = base + "front/%s_front.json" % hid
    if os.path.exists(fj):
        f = json.load(io.open(fj, encoding='utf-8'))
        size = f["w"] * 2
        data = {"zoom": 2, "feet": f["feet"], "body": f["body"], "cx": f["cx"]}
        still = base + "front/%s_front.png" % hid
        idle = base + "front/%s_front_idle.webp" % hid
        front_idle = f.get("idle", 0) > 1 and os.path.exists(idle)
        if f.get("move", 0) > 1:
            data["act"] = {"src": "/" + base + "front/%s_front_move.png" % hid, "n": f["move"],
                           "fps": f.get("moveFps", 9), "w": f["w"], "h": f["h"]}
    fxj = base + "vfx/%s_vfx.json" % hid
    if os.path.exists(fxj):
        j = json.load(io.open(fxj, encoding='utf-8'))
        data.update({"fx": "/" + base + "vfx/%s_vfx_sheet.png" % hid, "w": j["w"], "h": j["h"], "n": j["frames"],
                     "cols": j.get("sheet_cols", j["frames"]), "fps": j.get("fps", 10),
                     "centre": j.get("effect") in FX_CENTRED})
    fsj = "assets/v2/pixel/fight/%s/sheet.json" % hid
    if os.path.exists(fsj):
        fs = json.load(io.open(fsj, encoding='utf-8'))
        fs["src"] = "/assets/v2/pixel/fight/%s/sheet.webp" % hid
        data["fight"] = fs
    mv = h.get('_move') or (R.get('duel', {}).get('moves', {}) or {}).get(hid) or {}
    move = E(mv.get('name', ''))
    tag = (' <i>%s</i>' % E(mv['tag'])) if mv.get('tag') else ''
    imgs = ('<img class="hpx-hero anim" src="/%s" alt="Pixel form of %s" width="%d" height="%d">' % (idle, E(name), size, size)
            if front_idle else '')
    imgs += '<img class="hpx-hero still%s" src="/%s" alt="%s" width="%d" height="%d">' % (
        '' if front_idle else ' only', still, '' if front_idle else 'Pixel form of ' + E(name), size, size)
    if data.get("act"):
        imgs += '<div class="hpx-hero hpx-act" aria-hidden="true" style="width:%dpx;height:%dpx"></div>' % (size, size)
    if data.get("fight"):
        imgs += '<div class="hpx-fight" aria-hidden="true"></div>'
    first = E(name.split(' ')[0])
    note = ('Personality is how %s passes the time. The fighting move is what %s does in raids and duels. Tap the picture to play it again.'
            % (first, first)) if data.get("fight") else 'Tap the picture to play it again.'
    tabs = ''
    if data.get("act") or data.get("fx"):
        tabs += ('<button class="hpx-tab on" type="button" data-mode="p" aria-pressed="true">%s<span>Personality</span></button>' % ICON_PERSONALITY)
    if data.get("fight"):
        tabs += ('<button class="hpx-tab%s" type="button" data-mode="f" aria-pressed="%s">%s<span>Fighting move</span></button>'
                 % ('' if tabs else ' on', 'false' if tabs else 'true', ICON_FIGHT))
    return ('<section class="hsec hmove"><h2>See %s move</h2>'
            '<figure class="hpx" data-px=\'%s\'><div class="hpx-scene" style="background-image:url(%s)">%s<div class="hpx-fx" aria-hidden="true"></div>'
            '<span class="hpx-say" aria-hidden="true"></span></div>'
            '<figcaption><div class="hpx-tabs">%s</div>%s</figcaption></figure>'
            '<p class="mut small">%s</p></section>'
            % (E(name), json.dumps(data, separators=(',', ':')), rec.get('bg') or '/assets/v2/bg/city.webp', imgs, tabs,
               ('<span class="hpx-move">%s%s</span>' % (move, tag)) if move else '', note))

def hero_page(h):
    hid, name = h['id'], h['name']
    place = PLACE_BY_ID.get(h.get('place'))
    lore = LORE.get(hid, {})
    rare = h['rarity']
    col = RC.get(rare, '#9aa3b8')
    img = "/assets/v2/heroes/%s.webp" % hid
    title = "%s · %s in OverSummoned" % (name, h['title'])
    desc = "%s — %s, %s. %s" % (name, h['title'], h['era'], h['bio'])
    desc = clip(re.sub(r'\s+', ' ', desc), 185)
    gear = [ITEMS[g] for g in h.get('gear', []) if g in ITEMS]
    # other arrivals who work the same place, for internal links
    kin = [x for x in HEROES if x.get('place') == h.get('place') and x['id'] != hid][:6]
    ld = {"@context": "https://schema.org", "@graph": [
        {"@type": "WebPage", "@id": "%s/heroes/%s#webpage" % (SITE, hid),
         "url": "%s/heroes/%s" % (SITE, hid), "name": title, "description": desc,
         "inLanguage": "en", "isPartOf": {"@id": SITE + "/#website"},
         "about": {"@id": "%s/heroes/%s#char" % (SITE, hid)}},
        crumbs([("Home", "/"), ("The arrivals", "/heroes"), (name, "/heroes/" + hid)]),
        {"@type": "Person", "@id": "%s/heroes/%s#char" % (SITE, hid), "name": name,
         "alternateName": h['title'], "description": h['bio'],
         "image": SITE + img, "url": "%s/heroes/%s" % (SITE, hid),
         "additionalProperty": [
             {"@type": "PropertyValue", "name": "Era", "value": h['era']},
             {"@type": "PropertyValue", "name": "Species", "value": h['species']},
             {"@type": "PropertyValue", "name": "Rarity", "value": rare}]}]}
    bars = "".join(
        f'<li><span>{lab}</span><div class="bar"><i style="width:{round(h["stats"].get(k,0)/MAXSTAT*100)}%;background:{col}"></i></div><b>{h["stats"].get(k,0)}</b></li>'
        for k, lab in STATN)
    luck = h['stats'].get('luck', 0)
    bars += (f'<li><span>Crit</span><div class="bar"><i data-crit-bar style="width:0%;background:{col}"></i></div>'
             f'<b data-crit-luck="{luck}" title="Crit hits for 2x">—</b></li>')
    says = [l for l in h.get('lines', [])[:2] if l]
    saying = "".join('<blockquote class="say">%s</blockquote>' % E(s) for s in says)
    lore_html = ""
    if lore.get('history'):
        lore_html = ('<section class="hsec"><h2>The history behind %s</h2>%s</section>'
                     % (E(name), "".join("<p>%s</p>" % E(p) for p in lore['history'])))
    kin_html = ""
    if kin:
        kin_html = ('<section class="hsec"><h2>Others whose things wash up at %s</h2><div class="kinrow">%s</div></section>'
                    % (E(place['name'] if place else 'the same place'),
                       "".join('<a class="kin" href="/heroes/%s"><img src="/assets/v2/heroes/thumb/%s.webp" alt="%s" loading="lazy" width="96" height="96"><span>%s</span></a>'
                               % (k['id'], k['id'], E(k['name']), E(k['name'])) for k in kin)))
    placep = ""
    if place:
        placep = ('<p class="wherep">Their lost things wash up at <a href="/places/%s"><b>%s</b></a>. %s</p>'
                  % (place['id'], E(place['name']), E(place['blurb'])))
    chibi_html = pixel_panel(h)
    ink = badge_ink(col)
    body = f"""<article class="hero-pg" style="--c:{col}">
<div class="wrap">
  <nav class="crumb"><a href="/">Home</a> › <a href="/heroes">The arrivals</a> › <span>{E(name)}</span></nav>
  <div class="hstage">
    <img class="hpaint" src="{img}" alt="{E(name)}, {E(h['species'])}, {E(h['title'])}" width="640" height="640">
  </div>
  <div class="hmeta">
      <span class="rare" style="background:{col};color:{ink}">{E(rare)}</span>
      <h1>{E(name)}</h1>
      <p class="htitle">{E(h['title'])}</p>
      <ul class="facts">
        <li><span>Era</span><b>{E(h['era'])}</b></li>
        <li><span>Species</span><b>{E(h['species'])}</b></li>
        <li><span>Lost things at</span><b>{E(place['name']) if place else '—'}</b></li>
        <li><span>Found by</span><b>{E(place['skill']) if place else '—'}</b></li>
      </ul>
      <p class="bio">{E(h['bio'])}</p>
      {saying}
      <a class="btn" href="/#wishlist">Save my spot</a>
    </div>

  {chibi_html}

  <section class="hsec"><h2>True, and nothing to do with {E(name)}</h2>
    <p class="factbox">{E(h.get('fact',''))}</p></section>

  {lore_html}

  <section class="hsec"><h2>The numbers</h2>
    <ul class="statlist">{bars}</ul>
    <p class="mut small">Every stat counts in a fight and on a job. Speed sets the pace, Luck picks the haul. Crit hits for 2x.</p>
  </section>

  <section class="hsec"><h2>The three things {E(name)} lost on the way</h2>
    <p class="mut">Gear works for anyone, and half again as well in the paws it was made for.</p>
    <div class="gearwall">{"".join(gear_card(g) for g in gear)}</div>
  </section>

  {placep}
  {kin_html}

  <section class="hsec cta-end">
    <h2>Meet {E(name)} in the ledger</h2>
    <p class="mut">OverSummoned is in closed beta, opening soon. Save your spot and Smudge will email your way in when the doors open.</p>
    <a class="btn" href="/#wishlist">Save my spot</a>
  </section>
</div>
</article>
"""
    return head(title, desc, "/heroes/" + hid, img, ld) + body + '<script src="/js/crit.js?v=1209a"></script>\n' + FOOT

def place_page(p):
    pid = p['id']
    img = "/assets/v2/scenes/%s.webp" % pid
    here = [h for h in HEROES if h.get('place') == pid]
    title = "%s · where Smudge works in OverSummoned" % p['name']
    desc = clip(re.sub(r'\s+', ' ', "%s — %s. %s" % (p['name'], p['era'], p['blurb'])), 185)
    ld = {"@context": "https://schema.org", "@graph": [
        {"@type": "WebPage", "@id": "%s/places/%s#webpage" % (SITE, pid),
         "url": "%s/places/%s" % (SITE, pid), "name": title, "description": desc,
         "inLanguage": "en", "isPartOf": {"@id": SITE + "/#website"}},
        crumbs([("Home", "/"), ("Places", "/places"), (p['name'], "/places/" + pid)])]}
    folk = "".join('<a class="kin" href="/heroes/%s"><img src="/assets/v2/heroes/thumb/%s.webp" alt="%s" loading="lazy" width="96" height="96"><span>%s</span></a>'
                   % (h['id'], h['id'], E(h['name']), E(h['name'])) for h in here)
    body = f"""<article class="place-pg">
<div class="wrap">
  <nav class="crumb"><a href="/">Home</a> › <a href="/places">Places</a> › <span>{E(p['name'])}</span></nav>
  <h1>{E(p['name'])}</h1>
  <p class="htitle">{E(p['era'])} · {E(p['skill'])}</p>
  <img class="pscene" src="{img}" alt="{E(p['name'])} in OverSummoned" width="910" height="459">
  <p class="bio">{E(p['blurb'])}</p>
  <section class="hsec"><h2>Whose lost things wash up here</h2>
    {'<div class="kinrow">' + folk + '</div>' if folk else '<p class="mut">Nothing with a name on it has washed up here yet.</p>'}
  </section>
  <section class="hsec cta-end"><h2>Go looking yourself</h2>
    <p class="mut">OverSummoned is in closed beta, opening soon. Save your spot and Smudge will email your way in when the doors open.</p><a class="btn" href="/#wishlist">Save my spot</a></section>
</div>
</article>
"""
    return head(title, desc, "/places/" + pid, img, ld) + body + FOOT

# ---- Smudge's own page. He is not a card: he's the one doing the summoning. Same layout as a hero page.
# Art: his real stamping drawing (assets/v2/smudge/stamp.webp) and his pixel stamp, which was converted from
# that drawing (art2/pixel/smudge, cleaned into game-assets/characters/smudge/front by tools/pixel_frames.py).
SMUDGE = {
    "id": "smudge", "name": "Smudge", "title": "The apprentice who started all this",
    "species": "Otter", "era": "Apprenticed in the 1400s",
    "bio": ("A hooded otter apprentice with a teal hood, a cursed ledger and a stamp he really should not "
            "be trusted with. One botched summoning later, people from every corner of history are tumbling "
            "out of the book as animals, and Smudge is the one who has to look after them. He fishes, digs "
            "and picks locks to pay for it all, and he keeps snacks in his hood."),
    "lines": ["Three hundred years guarding a book. Great career move, Smudge.",
              "Oh! Hello! Please don't be mad, it was an accident."],
    "_move": {"name": "Just One More Stamp", "tag": "Summons"},
    "_rec": {"bg": "/assets/v2/scenes/archive.webp"},
}

def smudge_page():
    h = SMUDGE
    hid, name = h['id'], h['name']
    img = "/assets/v2/smudge/stamp.webp"
    col = "#3fa7a3"
    title = "Smudge · %s in OverSummoned" % h['title']
    desc = clip(re.sub(r'\s+', ' ', "Smudge, the hooded otter apprentice behind OverSummoned. " + h['bio']), 185)
    ld = {"@context": "https://schema.org", "@graph": [
        {"@type": "WebPage", "@id": "%s/heroes/smudge#webpage" % SITE,
         "url": "%s/heroes/smudge" % SITE, "name": title, "description": desc,
         "inLanguage": "en", "isPartOf": {"@id": SITE + "/#website"},
         "about": {"@id": "%s/heroes/smudge#char" % SITE}},
        crumbs([("Home", "/"), ("The arrivals", "/heroes"), (name, "/heroes/smudge")]),
        {"@type": "Person", "@id": "%s/heroes/smudge#char" % SITE, "name": name,
         "alternateName": h['title'], "description": h['bio'], "image": SITE + img,
         "url": "%s/heroes/smudge" % SITE}]}
    saying = "".join('<blockquote class="say">%s</blockquote>' % E(s) for s in h['lines'])
    jobs = [p for p in PLACES if p['id'] != 'archive']
    jobrow = "".join('<a class="kin" href="/places/%s"><img src="/assets/v2/scenes/%s.webp" alt="%s" loading="lazy" width="96" height="96" style="object-fit:cover"><span>%s</span></a>'
                     % (p['id'], p['id'], E(p['name']), E(p['name'])) for p in jobs)
    some = sorted(HEROES, key=lambda x: x['name'])[:6]
    kin = "".join('<a class="kin" href="/heroes/%s"><img src="/assets/v2/heroes/thumb/%s.webp" alt="%s" loading="lazy" width="96" height="96"><span>%s</span></a>'
                  % (k['id'], k['id'], E(k['name']), E(k['name'])) for k in some)
    ink = badge_ink(col)
    body = f"""<article class="hero-pg" style="--c:{col}">
<div class="wrap">
  <nav class="crumb"><a href="/">Home</a> › <a href="/heroes">The arrivals</a> › <span>{E(name)}</span></nav>
  <div class="hstage">
    <img class="hpaint" src="{img}" alt="Smudge the otter stamping the ledger" width="570" height="569">
  </div>
  <div class="hmeta">
      <span class="rare" style="background:{col};color:{ink}">The apprentice</span>
      <h1>{E(name)}</h1>
      <p class="htitle">{E(h['title'])}</p>
      <ul class="facts">
        <li><span>Era</span><b>{E(h['era'])}</b></li>
        <li><span>Species</span><b>{E(h['species'])}</b></li>
        <li><span>Lives at</span><b><a href="/places/archive">The Archive</a></b></li>
        <li><span>Day jobs</span><b>Fishing, digging, lock-picking</b></li>
      </ul>
      <p class="bio">{E(h['bio'])}</p>
      {saying}
      <a class="btn" href="/#wishlist">Save my spot</a>
    </div>

  {pixel_panel(h)}

  <section class="hsec"><h2>Not a card, just the clerk</h2>
    <p>Smudge isn't one of the arrivals you collect. He's the one stamping the ledger, saying sorry to whoever falls out of it, and going off to work so there's ink for the next one. You send him fishing, digging or picking locks, and whatever he brings back helps your arrivals.</p>
    <p>He also comes home with you, if you like. The <a href="/desktop-pet">desktop pet</a> puts Smudge on your taskbar, and he earns for the same account while you type.</p>
  </section>

  <section class="hsec"><h2>Where Smudge works</h2><div class="kinrow">{jobrow}</div></section>

  <section class="hsec"><h2>A few of the people he's summoned</h2><div class="kinrow">{kin}</div>
    <p class="mut"><a href="/heroes">See every arrival</a></p></section>

  <section class="hsec cta-end">
    <h2>Meet Smudge in the ledger</h2>
    <p class="mut">OverSummoned is in closed beta, opening soon. Save your spot and Smudge will email your way in when the doors open.</p>
    <a class="btn" href="/#wishlist">Save my spot</a>
  </section>
</div>
</article>
"""
    return head(title, desc, "/heroes/smudge", img, ld) + body + FOOT

def hub(kind):
    if kind == 'heroes':
        title = "Every arrival in OverSummoned"
        desc = "Every stranger the cursed ledger has pulled out of history so far. Collectible arrivals, each with their own era, stats and three lost items."
        items = sorted(HEROES, key=lambda h: h['name'])
        cards = "".join(
            '<a class="hcard" href="/heroes/%s" style="--c:%s"><img src="/assets/v2/heroes/thumb/%s.webp" alt="%s" loading="lazy" width="200" height="200"><b>%s</b><i>%s</i><span>%s</span></a>'
            % (h['id'], RC.get(h['rarity'], '#9aa3b8'), h['id'], E(h['name']), E(h['name']), E(h['title']), E(h['era']))
            for h in items)
        cards = ('<a class="hcard" href="/heroes/smudge" style="--c:#3fa7a3"><img src="/assets/v2/heroes/thumb/smudge.webp" alt="Smudge" loading="lazy" width="200" height="200"><b>Smudge</b><i>%s</i><span>The apprentice</span></a>'
                 % E(SMUDGE['title'])) + cards
        path, image = "/heroes", "/assets/og-share.jpg"
        lead = "The ledger keeps misfiring. These are the people it has coughed up so far."
    else:
        title = "Every place Smudge works in OverSummoned"
        desc = "Nine corners of history where Smudge fishes, digs and picks locks — from a Roman dock to an office supply closet."
        items = PLACES
        cards = "".join(
            '<a class="pcard" href="/places/%s"><img src="/assets/v2/scenes/%s.webp" alt="%s" loading="lazy" width="320" height="161"><b>%s</b><i>%s · %s</i><span>%s</span></a>'
            % (p['id'], p['id'], E(p['name']), E(p['name']), E(p['era']), E(p['skill']), E(p['blurb']))
            for p in items)
        path, image = "/places", "/assets/v2/scenes/archive.webp"
        lead = "Eight corners of history, and one cellar he calls home."
    ld = {"@context": "https://schema.org", "@graph": [
        {"@type": "CollectionPage", "url": SITE + path, "name": title, "description": desc,
         "inLanguage": "en", "isPartOf": {"@id": SITE + "/#website"}},
        crumbs([("Home", "/"), (title.split(' in ')[0], path)])]}
    body = f"""<div class="wrap hubwrap">
  <nav class="crumb"><a href="/">Home</a> › <span>{E(title.split(' in ')[0])}</span></nav>
  <h1>{E(title.split(' in ')[0])}</h1>
  <p class="lede">{E(lead)}</p>
  <div class="{'herogrid' if kind=='heroes' else 'placegrid'}">{cards}</div>
</div>
"""
    return head(title, desc, path, image, ld) + body + FOOT

def write(path, text):
    d = os.path.dirname(path)
    if d and not os.path.isdir(d):
        os.makedirs(d)
    io.open(path, 'w', encoding='utf-8').write(text)

def thumbs():
    """Card art comes with uneven empty space around it. Trim each to its drawing
    and stand it on the same square so the grid is uniform."""
    try:
        from PIL import Image
    except ImportError:
        print("WARNING Pillow missing: thumbnails not rebuilt"); return
    os.makedirs('assets/v2/heroes/thumb', exist_ok=True)
    for h in HEROES:
        src = 'assets/v2/heroes/%s.webp' % h['id']; dst = 'assets/v2/heroes/thumb/%s.webp' % h['id']
        if not os.path.exists(src): continue
        if os.path.exists(dst) and os.path.getmtime(dst) >= os.path.getmtime(src): continue
        im = Image.open(src).convert('RGBA'); box = im.getchannel('A').point(lambda a: 255 if a > 12 else 0).getbbox()
        if box: im = im.crop(box)
        S, pad = 400, 14; k = min((S - 2 * pad) / im.width, (S - 2 * pad) / im.height)
        im = im.resize((max(1, round(im.width * k)), max(1, round(im.height * k))), Image.LANCZOS)
        cv = Image.new('RGBA', (S, S), (0, 0, 0, 0)); cv.alpha_composite(im, ((S - im.width) // 2, S - pad - im.height))
        cv.save(dst, 'WEBP', quality=88, method=6)
thumbs()

SPRITES = {h['id']: sprite_record(h['id']) for h in HEROES}
json.dump(SPRITES, open('data/sprites.json', 'w'), ensure_ascii=False, indent=1)
open('data/sprites.json', 'a').write('\n')

n = 0
for h in HEROES:
    write('heroes/%s.html' % h['id'], hero_page(h)); n += 1
for p in PLACES:
    write('places/%s.html' % p['id'], place_page(p)); n += 1
write('heroes/smudge.html', smudge_page()); n += 1
write('heroes/index.html', hub('heroes'))
write('places/index.html', hub('places'))
n += 2

# ---- sitemap, rebuilt from the same source so it can never fall behind
D = datetime.date.today().isoformat()
scenes = [p['id'] for p in PLACES]
def url(loc, cf, pr, imgs=()):
    s = '  <url>\n    <loc>%s</loc>\n    <lastmod>%s</lastmod>\n    <changefreq>%s</changefreq>\n    <priority>%s</priority>\n' % (loc, D, cf, pr)
    for u, t in imgs:
        s += '    <image:image>\n      <image:loc>%s</image:loc>\n      <image:title>%s</image:title>\n    </image:image>\n' % (u, html.escape(t))
    return s + '  </url>\n'
x = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n'
x += url(SITE + "/", "weekly", "1.0",
         [(SITE + "/assets/og-share.jpg", "OverSummoned")] +
         [(SITE + "/assets/v2/scenes/%s.webp" % s, "OverSummoned place: " + PLACE_BY_ID[s]['name']) for s in scenes])
x += url(SITE + "/heroes", "weekly", "0.9")
x += url(SITE + "/places", "monthly", "0.8")
x += url(SITE + "/heroes/smudge", "monthly", "0.8", [(SITE + "/assets/v2/smudge/stamp.webp", "Smudge, the apprentice")])
for h in sorted(HEROES, key=lambda h: h['id']):
    x += url("%s/heroes/%s" % (SITE, h['id']), "monthly", "0.7",
             [(SITE + "/assets/v2/heroes/%s.webp" % h['id'], "%s, %s" % (h['name'], h['title']))])
for p in PLACES:
    x += url("%s/places/%s" % (SITE, p['id']), "monthly", "0.6",
             [(SITE + "/assets/v2/scenes/%s.webp" % p['id'], p['name'])])
for extra, cf, pr in [("/roadmap", "weekly", "0.7"),  # /story is noindex until the new lore is approved (6 Dec)
                      ("/desktop-pet", "monthly", "0.8"),
                      ("/privacy", "yearly", "0.3"), ("/terms", "yearly", "0.3")]:
    if os.path.exists(extra.strip('/') + '.html'):
        x += url(SITE + extra, cf, pr)
x += '</urlset>\n'
write('sitemap.xml', x)

missing = [h['id'] for h in HEROES if not os.path.exists('assets/v2/heroes/%s.webp' % h['id'])]
print("built %d pages + hubs, sitemap has %d urls" % (n, x.count('<url>')))
if missing:
    print("WARNING missing art for:", ", ".join(missing))
