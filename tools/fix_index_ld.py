#!/usr/bin/env python3
"""Bring the landing page's hidden search data (JSON-LD) in line with the page (5 Dec 2026).
No "free" wording (Dean's rule), the full game is on a computer with a phone companion coming, and
the desktop pet is coming soon, not on offer. Safe to run more than once."""
import json, re
P = '/home/user/OverSummoned-game/index.html'
s = open(P).read()
def fix(m):
    j = json.loads(m.group(2))
    keep = []
    for n in j['@graph']:
        n.pop('isAccessibleForFree', None)
        if 'keywords' in n:
            n['keywords'] = n['keywords'].replace('free idle RPG', 'idle RPG')
        if n.get('@type') == 'SoftwareApplication':
            n.pop('offers', None)
            n['description'] = ("A desktop pet for Windows, coming soon. Smudge the otter sits above your taskbar and works "
                                "while you type, for the same account as the game. He counts how many keys you press and never which ones.")
        if n.get('@type') == 'FAQPage':
            Q = []
            for q in n['mainEntity']:
                if q['name'] == 'Is it free?':
                    q['name'] = 'Can you buy power?'
                    q['acceptedAnswer']['text'] = 'No. Nothing for sale makes you stronger. Every hero is earned, and the odds are shown openly.'
                elif q['name'] == 'What do I need?':
                    q['acceptedAnswer']['text'] = 'A computer with a web browser. A phone companion and a desktop pet are on the way.'
                Q.append(q)
            n['mainEntity'] = Q
        keep.append(n)
    j['@graph'] = keep
    return m.group(1) + json.dumps(j, ensure_ascii=False, separators=(',', ':')) + m.group(3)
s = re.sub(r'(<script type="application/ld\+json">)(.*?)(</script>)', fix, s, count=1, flags=re.S)
ld = re.search(r'<script type="application/ld\+json">(.*?)</script>', s, re.S).group(1).lower()
for bad in ('free', '"price"', 'works on phone'):
    assert bad not in ld, bad
open(P, 'w').write(s)
print('index.html search data fixed')
