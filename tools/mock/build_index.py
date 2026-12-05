#!/usr/bin/env python3
"""Make the live landing page (index.html) from mock-up A3 (Dean's pick, 5 Dec 2026).

The <head> keeps the live page's SEO block and analytics, with the wording brought up to date
(no "free", the phone is a companion, closed beta). The body is A3's, as built by build_mock3.py.
Run build_mock3.py first, then this.
"""
import json, re
R = '/home/user/OverSummoned-game/'

live = open(R + 'index.html').read()
head = live[:live.index('</head>')]
a3 = open(R + 'mock/a3.html').read()
body = a3[a3.index('<body'):]

TITLE = 'OverSummoned: an idle card game with heroes from all of history'
DESC = ("Collect hero cards from all of history, send them to work while you're away, gear them up and fight "
        "bosses with your best team. Closed beta: save your spot and we'll send your invite by email.")
OG = ("An idle card game. Collect heroes from history, put them to work while you're away, and fight bosses. "
      "Closed beta: save your spot.")
LONG = ("OverSummoned is an idle card game. Smudge the otter keeps summoning the wrong people from history. "
        "Collect them as hero cards, send them to fish, dig and pick locks while you're away, give them the gear "
        "they find, duel other players and fight bosses in raids with your best team. Plays in your browser on a "
        "computer, with a phone companion and a desktop pet on the way.")

def meta(h, attr, key, val):
    pat = re.compile(r'(<meta %s="%s" content=")[^"]*(")' % (attr, re.escape(key)))
    assert pat.search(h), key
    return pat.sub(lambda m: m.group(1) + val.replace('"', '&quot;') + m.group(2), h)

head = re.sub(r'<title>[^<]*</title>', '<title>' + TITLE + '</title>', head)
head = meta(head, 'name', 'description', DESC)
for k in ('og:description',): head = meta(head, 'property', k, OG)
for k in ('twitter:description',): head = meta(head, 'name', k, OG)

def fix_ld(m):
    j = json.loads(m.group(2))
    for node in j['@graph']:
        if node.get('@type') in ('WebSite', 'VideoGame'): node['description'] = LONG
        if node.get('@type') == 'WebPage': node['name'] = TITLE; node['description'] = DESC
        if node.get('@type') == 'VideoGame':
            node['gamePlatform'] = ['Web browser', 'PC']
            node.pop('offers', None)
    return m.group(1) + json.dumps(j, ensure_ascii=False, separators=(',', ':')) + m.group(3)
head = re.sub(r'(<script type="application/ld\+json">)(.*?)(</script>)', fix_ld, head, count=1, flags=re.S)

# styles: the game's base sheet plus the landing's two
head = re.sub(r'<meta name="theme-color" content="[^"]*">', '<meta name="theme-color" content="#120b08">', head)
css_os = re.search(r'<link rel="stylesheet" href="/css/os\.css\?v=[^"]*">', head).group(0)
head = head.replace(css_os, css_os + '\n<link rel="stylesheet" href="/css/mock2.css?v=m5b">\n'
                    + re.search(r'<link rel="stylesheet" href="/css/mock3\.css\?v=[^"]*">', a3).group(0))

# the live page registers the service worker; keep that
SW = "<script>if ('serviceWorker' in navigator) addEventListener('load', () => navigator.serviceWorker.register('/sw.js').catch(() => { }));</script>\n"
body = body.replace('</body>', SW + '</body>')
# links that point at the sign-up form keep working from the old address
body = body.replace('id="join"', 'id="join"><span id="wishlist"></span', 1) if 'id="wishlist"' not in body else body

assert 'noindex' not in head + body
low = (head + body).lower()
for bad in ('free to play', 'free in your browser', 'a free idle'):
    assert bad not in low, bad
open(R + 'index.html', 'w').write(head + '</head>\n' + body)
print('index.html written')
# then tidy the hidden search data the same way (no 'free', the pet is coming soon)
exec(open(R + 'tools/fix_index_ld.py').read())
