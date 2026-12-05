#!/usr/bin/env python3
"""Build the two "see it live" pages for Dean:

  lore.html  the new story (docs/lore.md, Parts One to Eight and the Glossary; the appendices are left out
             because Appendix A is secrets for Dean only)
  new.html   one page that links or shows everything new: the raid test, the pixel cards, the pixel scenes
             and backdrops, the summoning circle, the landing mockup and the title lettering tests

Both are marked noindex and are not linked from the public pages.   python3 tools/build_preview_pages.py
"""
import html, json, os, re
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
VER = json.load(open(os.path.join(ROOT, 'version.json')))['build']
HEAD = '''<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="robots" content="noindex,nofollow"><title>%s | OverSummoned</title>
<style>
@font-face{font-family:"Cinzel";src:url(/assets/fonts/cinzel-latin-700-normal.woff2) format("woff2");font-weight:700;font-display:swap}
@font-face{font-family:"Nunito";src:url(/assets/fonts/Nunito.ttf) format("truetype");font-weight:200 1000;font-display:swap}
*{box-sizing:border-box}body{margin:0;background:#0b0e1c;color:#dfe4f7;font:500 17px/1.65 Nunito,system-ui,sans-serif}
.wrap{max-width:%spx;margin:0 auto;padding:18px 16px 70px}a{color:#7fe3d6}
h1,h2,h3{font-family:Cinzel,Georgia,serif;font-weight:700;color:#fff;line-height:1.2}h1{font-size:1.9rem;margin:2.6rem 0 .6rem;padding-top:1rem;border-top:1px solid #2b3358}
h1:first-of-type{border:0;font-size:2.3rem;margin-top:.5rem}h2{font-size:1.3rem;margin:2rem 0 .4rem;color:#ffd98a}h3{font-size:1.05rem;margin:1.4rem 0 .3rem}
.flag{background:#2a2412;border:1px solid #c79a36;color:#ffd98a;border-radius:10px;padding:.6rem .9rem;font-size:.92rem;margin:.6rem 0 1.2rem}
table{border-collapse:collapse;width:100%%;font-size:.92rem;margin:1rem 0;display:block;overflow-x:auto}td,th{border:1px solid #2b3358;padding:.45rem .6rem;text-align:left;vertical-align:top}th{background:#161b36;color:#fff}
hr{border:0;border-top:1px solid #2b3358;margin:2rem 0}blockquote{margin:1rem 0;padding:.2rem 1rem;border-left:3px solid #7fe3d6;color:#c9d2f2;font-style:italic}li{margin:.25rem 0}
.toc{columns:2;font-size:.95rem;padding-left:1.1rem}@media(max-width:600px){.toc{columns:1}body{font-size:16px}}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(%spx,1fr));gap:12px}.grid figure{margin:0;background:#141936;border:1px solid #2b3358;border-radius:10px;padding:8px;text-align:center}
.grid img,.grid video{width:100%%;height:auto;display:block;border-radius:6px}.px img{image-rendering:pixelated}figcaption{font-size:.82rem;color:#aab3d6;margin-top:.35rem}
.card{cursor:pointer}.big img,.big video{width:100%%;height:auto;border-radius:10px;border:1px solid #2b3358;margin:.4rem 0}
.links a{display:block;background:#141936;border:1px solid #2b3358;border-radius:10px;padding:.8rem 1rem;margin:.5rem 0;text-decoration:none;color:#fff;font-weight:800}.links a span{display:block;color:#aab3d6;font-weight:500;font-size:.9rem}
</style></head><body><div class="wrap">
'''
FOOT = '</div></body></html>\n'


def inline(t):
    t = html.escape(t, quote=False)
    t = re.sub(r'`([^`]+)`', r'<code>\1</code>', t)
    t = re.sub(r'\*\*(.+?)\*\*', r'<b>\1</b>', t)
    t = re.sub(r'(?<![*\w])\*(?!\s)(.+?)(?<!\s)\*(?![*\w])', r'<i>\1</i>', t)
    return t


def md(text):
    out, para, lst, tbl, quote, toc = [], [], None, [], [], []

    def flush():
        nonlocal para, lst, tbl, quote
        if para:
            out.append('<p>' + inline(' '.join(para)) + '</p>'); para = []
        if lst:
            out.append('<%s>' % lst[0] + ''.join('<li>' + inline(x) + '</li>' for x in lst[1]) + '</%s>' % lst[0]); lst = None
        if tbl:
            rows = [[c.strip() for c in r.strip().strip('|').split('|')] for r in tbl if not re.match(r'^\|[\s:|-]+\|$', r.strip())]
            out.append('<table><tr>' + ''.join('<th>' + inline(c) + '</th>' for c in rows[0]) + '</tr>' +
                       ''.join('<tr>' + ''.join('<td>' + inline(c) + '</td>' for c in r) + '</tr>' for r in rows[1:]) + '</table>'); tbl = []
        if quote:
            out.append('<blockquote>' + inline(' '.join(quote)) + '</blockquote>'); quote = []
    for ln in text.split('\n'):
        s = ln.strip()
        m = re.match(r'^(#{1,4})\s+(.*)', s)
        if not s:
            flush()
        elif m:
            flush(); n = len(m.group(1)); slug = re.sub(r'[^a-z0-9]+', '-', m.group(2).lower()).strip('-')
            if n == 1 and out:
                toc.append((slug, m.group(2)))
            out.append('<h%d id="%s">%s</h%d>' % (n, slug, inline(m.group(2)), n))
        elif s in ('---', '***'):
            flush(); out.append('<hr>')
        elif s.startswith('|'):
            if not tbl:
                flush()
            tbl.append(s)
        elif s.startswith('>'):
            if not quote:
                flush()
            quote.append(s.lstrip('> '))
        elif re.match(r'^([-*]|\d+\.)\s+', s):
            kind = 'ol' if s[0].isdigit() else 'ul'
            if not lst:
                flush(); lst = (kind, [])
            lst[1].append(re.sub(r'^([-*]|\d+\.)\s+', '', s))
        elif lst and ln.startswith(' '):
            lst[1][-1] += ' ' + s
        else:
            para.append(s)
    flush()
    return out, toc


# ---- lore.html
src = open(os.path.join(ROOT, 'docs', 'lore.md'), encoding='utf-8').read()
src = src[:src.index('# Appendix A')]
lines = src.split('\n')
body, toc = md('\n'.join(lines[0:1] + lines[lines.index('---'):]))     # title, then from the first rule (drops the note to Dean)
page = HEAD % ('The Book of the Smudge (draft)', 760, 200)
page += body[0] + '<div class="flag"><b>Draft 3, not approved yet.</b> This is the new story for Dean to read. It is not linked from the public site. <a href="/new">Back to everything new</a></div>'
page += '<ol class="toc">' + ''.join('<li><a href="#%s">%s</a></li>' % (a, html.escape(b)) for a, b in toc) + '</ol>' + '\n'.join(body[1:]) + FOOT
open(os.path.join(ROOT, 'lore.html'), 'w', encoding='utf-8').write(page)

# ---- new.html
chars = sorted(os.listdir(os.path.join(ROOT, 'game-assets', 'characters')))
names = {c: json.load(open(os.path.join(ROOT, 'game-assets', 'characters', c, 'character.json')))['name'] for c in chars}
scenes = sorted(os.listdir(os.path.join(ROOT, 'assets', 'v2', 'pixel', 'scenes')))
bgs = sorted(d for d in os.listdir(os.path.join(ROOT, 'assets', 'v2', 'pixel', 'bg')))
v = '?v=' + VER
p = HEAD % ('Everything new', 1100, 170)
p += '<h1>Everything new, in one place</h1><div class="flag"><b>For Dean.</b> This page is not linked from the public site. Everything on it is raw material unless it says otherwise. The game itself (/play) still uses the old painted art.</div>'
p += '<h2>Things to try</h2><div class="links">'
p += '<a href="/raid-test">The pixel raid test<span>Pick five and fight The Drowned Ninth. Every card now has idle, hurt and death animations.</span></a>'
p += '<a href="/lore">The new story: The Book of the Smudge<span>Draft 3. Tobias, the ledger, the Oversummoning, Chronoshade and Smudge.</span></a>'
p += '<a href="/play">The game<span>Now with Smudge\'s notes under the bell, and Cinzel headings across the site.</span></a></div>'
p += '<h2>Landing page mockup (ChronoShade)</h2><div class="big"><img loading="lazy" src="/assets/preview/oversummoned-landing-mockup-01-chronoshade.png" alt="Landing page mockup"></div>'
p += '<h2>Pixel cards</h2><p>Tap a card to turn it over. These are Poppy\'s kit cards. They are not in the game yet.</p><div class="grid">'
for c in chars:
    f = '/game-assets/characters/%s/%s_card_' % (c, c)
    p += '<figure class="card" data-f="%sfront.png%s" data-b="%sback.png%s"><img loading="lazy" width="750" height="1050" src="%sfront.png%s" alt="%s"><figcaption>%s</figcaption></figure>' % (f, v, f, v, f, v, html.escape(names[c]), html.escape(names[c]))
p += '</div><h2>Pixel place scenes</h2><p>Each loops for four seconds. Smudge is left out on purpose so he can be placed on top.</p><div class="grid" style="grid-template-columns:repeat(auto-fill,minmax(300px,1fr))">'
for s in scenes:
    p += '<figure><video loop muted playsinline autoplay preload="none" poster="/assets/v2/pixel/scenes/%s/%s_static.png" src="/assets/v2/pixel/scenes/%s/%s.mp4"></video><figcaption>%s</figcaption></figure>' % (s, s, s, s, s)
p += '</div><h2>Pixel card backdrops</h2><div class="grid">'
for s in bgs:
    p += '<figure><video loop muted playsinline preload="none" poster="/assets/v2/pixel/bg/%s/%s_static.png" src="/assets/v2/pixel/bg/%s/%s.mp4" onmouseenter="this.play()" onclick="this.paused?this.play():this.pause()"></video><figcaption>%s (tap to play)</figcaption></figure>' % (s, s, s, s, s)
p += '</div><h2>Summoning circle</h2><div class="big"><img loading="lazy" src="/assets/preview/summoning-circle-states-teal.png" alt="Summoning circle states"><img loading="lazy" src="/assets/preview/summoning-circle-rarity-colours.png" alt="Summoning circle rarity colours"></div>'
p += '<h2>Title lettering tests</h2><div class="big">' + ''.join('<img loading="lazy" src="/assets/preview/%s" alt="Title lettering test">' % f for f in sorted(os.listdir(os.path.join(ROOT, 'assets', 'preview'))) if f.endswith('.jpg')) + '</div>'
p += '''<script>document.querySelectorAll('.card').forEach(function(c){c.onclick=function(){var i=c.querySelector('img'),b=c.dataset.side==='b';i.src=b?c.dataset.f:c.dataset.b;c.dataset.side=b?'f':'b';};});</script>'''
open(os.path.join(ROOT, 'new.html'), 'w', encoding='utf-8').write(p + FOOT)
print('lore.html', len(page) // 1024, 'KB,', len(toc), 'parts | new.html', len(chars), 'cards', len(scenes), 'scenes', len(bgs), 'backdrops')
