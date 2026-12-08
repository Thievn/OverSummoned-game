#!/usr/bin/env python3
"""Builds story.html, the page-turning book, from Part One of docs/lore.md.

Only "Part One: The Story" goes in. The other parts and both appendices never do
(Appendix A is secrets). Run again after editing the lore:  python3 tools/build_story.py
"""
import re, html, pathlib
ROOT = pathlib.Path(__file__).resolve().parent.parent
VER = __import__('json').loads((ROOT / 'version.json').read_text())['build']
lines = (ROOT / 'docs/lore.md').read_text().split('\n')
a = lines.index('# Part One: The Story') + 1
b = next(i for i in range(a, len(lines)) if lines[i].startswith('# '))
chapters, cur, para = [], None, []
def flush():
    global para
    if para and cur is not None: cur['p'].append(' '.join(para))
    para = []
for ln in lines[a:b]:
    if ln.startswith('## '):
        flush(); cur = {'t': re.sub(r'^\d+\.\s*', '', ln[3:].strip()), 'p': []}; chapters.append(cur)
    elif not ln.strip() or ln.strip() == '---': flush()
    else: para.append(ln.strip())
flush()
def inline(s):
    s = html.escape(s, quote=False)
    s = re.sub(r'\*\*(.+?)\*\*', r'<strong>\1</strong>', s)
    return re.sub(r'\*(.+?)\*', r'<em>\1</em>', s)
body = '\n'.join('<section class="ch"><h2>%s</h2>\n%s\n</section>' % (html.escape(c['t']), '\n'.join('<p>%s</p>' % inline(p) for p in c['p'])) for c in chapters)
DESC = "Read the story of OverSummoned as a book you can page through: Tobias and the ledger, the thief, the night it all went wrong, and Smudge's very long shift."
page = '''<!doctype html>
<html lang="en">
<head>
<!-- seo:start -->
<title>The story of OverSummoned · Smudge, Tobias and the ledger</title>
<meta name="description" content="%(d)s">
<meta name="robots" content="index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1">
<link rel="canonical" href="https://oversummoned.com/story">
<meta property="og:type" content="article">
<meta property="og:site_name" content="OverSummoned">
<meta property="og:locale" content="en_US">
<meta property="og:url" content="https://oversummoned.com/story">
<meta property="og:title" content="The story of OverSummoned">
<meta property="og:description" content="%(d)s">
<meta property="og:image" content="https://oversummoned.com/assets/og-share.jpg">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:site" content="@OverSummonedHQ">
<meta name="twitter:title" content="The story of OverSummoned">
<meta name="twitter:description" content="%(d)s">
<meta name="twitter:image" content="https://oversummoned.com/assets/og-share.jpg">
<link rel="icon" href="/favicon.ico" sizes="any">
<link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png">
<link rel="manifest" href="/site.webmanifest">
<!-- seo:end -->
<!-- analytics:start -->
<script async src="https://www.googletagmanager.com/gtag/js?id=G-R4C4V95HD5"></script>
<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','G-R4C4V95HD5');</script>
<!-- analytics:end -->
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#07060f">
<link rel="stylesheet" href="/css/os.css?v=%(v)s">
<link rel="stylesheet" href="/css/land2.css?v=%(v)s">
<link rel="stylesheet" href="/css/book.css?v=%(v)s">
</head>
<body class="land bookpage">
<header class="top"><div class="wrap">
  <a class="brand gold" href="/" aria-label="OverSummoned">OverSummoned</a>
  <nav>
    <a class="hide-s" href="/heroes">Heroes</a>
    <a class="hide-s" href="/places">Places</a>
    <a class="hide-s" href="/story">The story</a>
    <a class="hide-s" href="/desktop-pet">Desktop pet</a>
    <a class="signin" href="/play">Sign in</a>
    <a class="btn small" href="/#wishlist">Save my spot</a>
  </nav>
</div></header>
<main>
<h1 class="book-h1">The story of OverSummoned</h1>
<div class="bookstage" id="bookstage" hidden>
  <div class="book" id="book" tabindex="0" aria-label="The story, as a book. Use the arrow keys, swipe, or tap the corner to turn the page.">
    <div class="pg left" id="pg-l"></div>
    <div class="pg right" id="pg-r"></div>
    <button class="curl" id="curl" type="button" aria-label="Next page"></button>
    <button class="back" id="back" type="button" aria-label="Previous page"></button>
  </div>
  <div class="bookbar">
    <button class="bk" id="bk-prev" type="button">&#8249; Back</button>
    <span id="bk-n" aria-live="polite"></span>
    <button class="bk" id="bk-next" type="button">Turn the page &#8250;</button>
  </div>
</div>
<article class="book-src" id="book-src">
%(b)s
</article>
<p class="book-end"><a class="btn" href="/#wishlist">Save my spot</a></p>
</main>
<footer><div class="wrap">
  <span>OverSummoned. Made by one human and one very patient otter.</span>
  <span><a href="/heroes">Heroes</a> · <a href="/places">Places</a> · <a href="/story">The story</a> · <a href="/desktop-pet">Desktop pet</a> · <a href="/roadmap">What's coming</a> · <a href="https://x.com/OverSummonedHQ" target="_blank" rel="noopener">@OverSummonedHQ on X</a> · <a href="/privacy">Privacy</a> · <a href="/terms">Terms</a></span>
</div></footer>
<script src="/js/book.js?v=%(v)s"></script>
</body>
</html>
''' % {'d': html.escape(DESC), 'v': VER, 'b': body}
(ROOT / 'story.html').write_text(page)
print('story.html:', len(chapters), 'chapters,', sum(len(c['p']) for c in chapters), 'paragraphs')
