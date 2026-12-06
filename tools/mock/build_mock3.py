#!/usr/bin/env python3
"""Build the landing mock-ups: mock/a2, b2, c2, g, h, i (5 Dec 2026), and a3 (A2, longer, with the features)."""
import os
R = '/home/user/OverSummoned-game/'

def head(title, cls):
    return f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="robots" content="noindex,nofollow">
<meta name="theme-color" content="#120b08">
<title>{title} · OverSummoned</title>
<link rel="preload" href="/assets/fonts/cinzel-latin-700-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/css/os.css?v=1205d">
<link rel="stylesheet" href="/css/mock2.css?v=m5b">
<link rel="stylesheet" href="/css/mock3.css?v=m6j">
</head>
<body class="mock m2 m3 {cls}">
<header class="top"><div class="wrap">
  <a class="brand" href="/" aria-label="OverSummoned">OverSummoned</a>
  <nav>
    <a class="hide-s" href="/heroes">Heroes</a>
    <a class="hide-s" href="/places">Places</a>
    <a class="hide-s" href="/story">The story</a>
    <a class="hide-s" href="/play">Sign in</a>
    <a class="btn small" href="#join">Join the beta</a>
  </nav>
</div></header>
<main>
'''

LOGO = '<img class="logo-img" src="/assets/v2/land/logo.webp" width="1400" height="318" alt="OverSummoned">'
NEW = '<span class="new">A new game is coming</span>'
TAG = 'Collect heroes from all the wrong centuries.'
LEDE = ("Smudge the otter botched a summoning, and people from all through history came through as animals. "
        "Collect them as cards, send them to work while you're away, and throw your best team at things that should have stayed at the bottom of the sea.")
TRY = '<p class="try">Try it: tap Smudge or type anything to fill the circle.</p>'
HELP = ("We're building OverSummoned in the open, and we'd love your help. Join the beta or the Discord to test it, "
        "tell us what breaks and help shape what comes next.")
FINE = "It's a closed beta. Leave your email and we'll send your invite when your spot opens. You'll make an account to play."

def sform(where, fine=True):
    return f'''<div class="sform">
    <div class="sframe" aria-hidden="true"><span class="l"></span><span class="m"></span><span class="g"></span><span class="m"></span><span class="r"></span></div>
    <form class="wish" data-where="{where}" novalidate>
      <input type="email" name="email" placeholder="you@example.com" autocomplete="email" aria-label="Your email address" required>
      <input class="hp" name="company" tabindex="-1" autocomplete="off" aria-hidden="true">
      <button class="btn" type="submit">Join the beta</button>
      <p class="wish-msg" aria-live="polite"></p>
    </form>
    {'<p class="fine">' + FINE + '</p>' if fine else ''}
  </div>'''

def dpair(label=True):
    return '<div class="dpair"><div data-discord="official"></div></div>'

def stage(vw, vt, extra=''):
    return (f'<div class="pxstage" id="stage" data-view-wide="{vw}" data-view-tall="{vt}" {extra}'
            'aria-label="Smudge stamping in the summoning circle. Tap him or type to help."></div>')

CARDS_SEC = f'''<section class="blk alt"><div class="wrap">
  <p class="kick">The collection</p>
  <h2>Meet a few of them</h2>
  <p class="sub">Click a card to turn it over. Stats on the front, gear on the back. Point at a grade, or tap it on a phone, to see what the card does in that mode. The dark ones are still out there, waiting for Smudge to stamp the wrong page.</p>
  <div class="cardrow" data-cards="7" data-ghosts="3"></div>
</div></section>
'''

RAID = '<video src="/game-assets/demos/raid_scroll_demo.mp4" muted loop playsinline autoplay preload="metadata" aria-label="A raid fight"></video>'
ATTACKS = '<video src="/game-assets/demos/attacks_all10.mp4" muted loop playsinline autoplay preload="metadata" aria-label="Signature moves"></video>'
FISH = '<video src="/assets/v2/mock3/fishing.mp4?v=m5b" poster="/assets/v2/mock3/fishing.webp?v=m5b" muted loop playsinline autoplay preload="metadata" aria-label="Smudge fishing"></video>'
DOCK = '<video src="/assets/v2/mock3/scenes/dock.mp4?v=m5b" poster="/assets/v2/mock3/scenes/dock.webp?v=m5b" muted loop playsinline autoplay preload="metadata" aria-label="Places your heroes work"></video>'
ROOM = lambda p, n: f'<video src="/assets/v2/pixel/scenes/{p}/{p}.mp4" muted loop playsinline autoplay preload="metadata" aria-label="{n}"></video>'
BOSSV = '<video src="/assets/v2/land/raid.mp4" muted loop playsinline autoplay preload="metadata" poster="/assets/v2/land/raid.webp" aria-label="The Drowned Ninth"></video>'

CLIPS_SEC = f'''<section class="blk"><div class="wrap">
  <p class="kick">See it move</p>
  <h2>What Smudge gets up to</h2>
  <p class="sub">Real clips from the game as it's being built.</p>
  <div class="clips">
    <div class="pf">{RAID}<b>Raid fights</b><span>Your team lines up, the boss shows up, and every hero brings a signature move. Some of them are even useful.</span></div>
    <div class="pf">{DOCK}<b>Out on the job</b><span>Your heroes head off to work while you're away, and come back with loot and stories.</span></div>
    <div class="pf">{FISH}<b>Smudge fishing</b><span>He casts, he waits, he gets bitten. Sometimes it's a fish.</span></div>
  </div>
</div></section>
'''

ROOMS_SEC = f'''<section class="blk alt"><div class="wrap">
  <p class="kick">Where they work</p>
  <h2>The little rooms</h2>
  <div class="places" style="margin-top:1.6rem"><div class="pf">{ROOM('dock','Roman Dock')}<b>Roman Dock</b><span>The fish are fine. The thing under the dock is not.</span></div><div class="pf">{ROOM('bondi','Bondi Rock Pool')}<b>Bondi Rock Pool</b><span>Crabs, sunburn and a lifeguard from 1932.</span></div><div class="pf">{ROOM('fjord','Lofoten Ice Hole')}<b>Lofoten Ice Hole</b><span>Cut a hole, drop a line, ignore the Viking.</span></div><div class="pf">{ROOM('outback','Emu War Trench')}<b>Emu War Trench</b><span>The emus won the first time. They remember.</span></div></div>
</div></section>
'''

BOSS_SEC = f'''<section class="blk"><div class="wrap boss">
  {BOSSV}
  <div><p class="kick">Raid boss</p><h2>The Drowned Ninth</h2><p class="lede">A ship that sank, sulked for a few hundred years and came back as a monster. Bring your best team. Bring a bucket.</p></div>
</div></section>
'''

def help_sec(label=True):
    return f'''<section class="blk helpbox"><div class="wrap"><div class="pf">
  <p class="kick">Help us build it</p>
  <h2>Come and test it with us</h2>
  <p>{HELP}</p>
  <div class="center">{dpair(label)}</div>
</div></div></section>
'''

CLOSING = f'''<section class="blk banner" id="join"><div class="wrap"><div class="pf">
  <div class="icons"><img src="/assets/v2/land/icons/ink.png" alt=""><img src="/assets/v2/land/icons/book.png" alt=""><img src="/assets/v2/land/icons/chest.png" alt=""></div>
  <h2>Save your spot in the closed beta</h2>
  <p class="sub" style="margin-bottom:.4rem">A new game is coming. Leave your email and Smudge will send your invite when the doors open. No spam.</p>
  {sform('bottom')}
</div></div></section>
'''

FOOT = '''</main>
<footer><div class="wrap">
  <span>OverSummoned. Made by one human and one very patient otter.</span>
  <span><a href="/heroes">Heroes</a> · <a href="/places">Places</a> · <a href="/story">The story</a> · <a href="https://discord.gg/xbA7hshK2D" target="_blank" rel="noopener">Discord</a> · <a href="/privacy">Privacy</a> · <a href="/terms">Terms</a></span>
</div></footer>
<script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.0/dist/umd/supabase.min.js" defer></script>
<script src="/js/crit.js?v=1205a"></script>
<script src="/js/os.js?v=1206b"></script>
<script src="/js/vendor/dragonBones.core.min.js"></script>
<script src="/js/dbcanvas.js?v=1204a"></script>
<script src="/js/stage.js?v=1204a"></script>
<script src="/js/mock3.js?v=m6k"></script>
<script src="/js/wish.js?v=1130a"></script>
%EXTRA%
</body>
</html>
'''

def page(name, title, cls, body, extra=''):
    open(R + f'mock/{name}.html', 'w').write(head(title, cls) + body + FOOT.replace('%EXTRA%', extra))

# A2: the archive, split. Words and sign-up left, the stage right. Phone: stage first.
page('a2', 'Mock-up A2: The Archive', 'a2', f'''<section class="hero"><div class="wrap">
  <div class="copy">
    {NEW}
    <div style="margin-top:1rem">{LOGO}</div>
    <h1>{TAG}</h1>
    <p class="lede">{LEDE}</p>
    {sform('hero')}
    {dpair()}
  </div>
  <div class="stageframe">{stage('134,40,420,344', '0,150,384,538')}{TRY}</div>
</div></section>
''' + CARDS_SEC + CLIPS_SEC + BOSS_SEC + help_sec(False) + CLOSING)

# B2: quiet night. The stage is the whole first screen, the logo over the top, sign-up just under it.
page('b2', 'Mock-up B2: Quiet night', 'b2', f'''<section class="hero">
  <div class="over">{LOGO}<p class="tagline">{TAG}</p></div>
  {stage('0,0,688,384', '0,40,384,648')}
</section>
<section class="under">
  {NEW}
  <p class="lede" style="margin:1rem auto 0">{LEDE}</p>
  {TRY}
  {sform('hero')}
  {dpair()}
</section>
''' + CLIPS_SEC + CARDS_SEC + BOSS_SEC + help_sec(False) + CLOSING)

# C2: stage across the top, words and sign-up under it, the clips playing in a phone.
page('c2', 'Mock-up C2: Stage and phone', 'c2', f'''<section class="hero">
  <div class="head">{NEW}<div style="margin-top:.7rem">{LOGO}</div></div>
  <div class="stagewrap">{stage('0,60,688,324', '0,150,384,538')}</div>
  <div class="below">
    <div><h1 class="tagline" style="margin-top:0">{TAG}</h1><p class="lede">{LEDE}</p>{TRY}</div>
    <div>{sform('hero')}<div style="margin-top:1rem">{dpair()}</div></div>
  </div>
</section>
<section class="blk alt"><div class="wrap phonerow">
  <div class="phone"><div class="scr" id="scr">{RAID.replace('<video', '<video class="on"')}{FISH}{DOCK}</div></div>
  <div><p class="kick" style="text-align:left">See it move</p><h2 style="text-align:left">What Smudge gets up to</h2>
    <ul><li><b>Raid fights</b>Your team lines up, the boss shows up, and every hero brings a signature move.</li>
    <li><b>Smudge fishing</b>He casts, he waits, he gets bitten. Sometimes it's a fish.</li>
    <li><b>Out on the job</b>Your heroes go to work while you're away.</li></ul></div>
</div></section>
''' + CARDS_SEC + BOSS_SEC + help_sec(False) + CLOSING,
     '<script>(function(){const s=[...document.querySelectorAll("#scr>*")];let i=0;setInterval(()=>{s[i].classList.remove("on");i=(i+1)%s.length;s[i].classList.add("on")},4500)})();</script>')

# G (new): the card table. Sample cards laid out either side of the stage.
page('g', 'Mock-up G: The card table', 'g', f'''<section class="hero">
  <div class="head">{NEW}<div style="margin-top:.7rem">{LOGO}</div><p class="tagline">{TAG}</p></div>
  <div class="table">
    <div class="side l" data-cards="2"></div>
    <div class="stageframe">{stage('128,40,432,344', '0,150,384,538')}</div>
    <div class="side r" data-cards="2" data-from="5"></div>
  </div>
  <div class="under wrap">{TRY}<p class="lede" style="margin:0 auto">{LEDE}</p>{sform('hero')}{dpair()}</div>
</section>
''' + CLIPS_SEC + BOSS_SEC + help_sec(False) + CLOSING,
     )

# H (new): the story scroll. The stage, then numbered chapters down the page, each with a clip.
page('h', 'Mock-up H: The story scroll', 'h', f'''<section class="hero">
  {NEW}<div style="margin-top:.7rem">{LOGO}</div><p class="tagline">{TAG}</p>
  <div class="stagewrap">{stage('69,64,550,320', '0,150,384,538')}</div>
  {TRY}
  <div class="wrap">{sform('hero')}</div>
</section>
<section>
  <div class="chap"><div class="no">I</div><div><p class="kick">Chapter one</p><h2>Smudge botches a summoning</h2><p>{LEDE}</p></div><div class="cardrow" data-cards="3"></div></div>
  <div class="chap"><div class="no">II</div><div><p class="kick">Chapter two</p><h2>They get jobs</h2><p>Your heroes head off to work while you're away. Smudge goes fishing. He gets bitten.</p></div>{FISH}</div>
  <div class="chap"><div class="no">III</div><div><p class="kick">Chapter three</p><h2>They fight</h2><p>Line up your best team for a raid. Every hero brings a signature move. Some of them are even useful.</p></div>{RAID}</div>
  <div class="chap"><div class="no">IV</div><div><p class="kick">Chapter four</p><h2>Something comes up from the water</h2><p>The Drowned Ninth: a ship that sank, sulked for a few hundred years and came back as a monster.</p></div>{BOSSV}</div>
  <div class="chap"><div class="no">V</div><div><p class="kick">Chapter five</p><h2>You help write the rest</h2><p>{HELP}</p></div><div>{dpair()}</div></div>
</section>
''' + CLOSING)

# I (new): the try-it cabinet. The stage inside a big filigree frame, tabs for the clips, a hand of cards.
page('i', 'Mock-up I: The try-it cabinet', 'i', f'''<section class="hero">
  {NEW}<div style="margin-top:.7rem">{LOGO}</div><p class="tagline">{TAG}</p>
  <div class="cab pf"><span class="lab try">Demo · try it</span>{stage('72,64,544,320', '0,150,384,538')}</div>
  <div class="wrap"><p class="lede" style="margin:1.4rem auto 0;text-align:center">{LEDE}</p>{sform('hero')}<div class="center" style="margin-top:1rem">{dpair()}</div></div>
</section>
<section class="blk alt"><div class="wrap">
  <p class="kick">See it move</p><h2>Pick a clip</h2>
  <div class="tabs"><button class="on" data-t="0">Raid fights</button><button data-t="1">Out on the job</button><button data-t="2">Smudge fishing</button><button data-t="3">The boss</button></div>
  <div class="tabview">{RAID.replace('<video', '<video class="on"')}{DOCK}{FISH}{BOSSV}</div>
</div></section>
<section class="blk"><div class="wrap">
  <p class="kick">The collection</p><h2>Your hand</h2>
  <p class="sub">Click a card to turn it over. Stats on the front, gear on the back.</p>
  <div class="hand" data-cards="7"></div>
</div></section>
''' + help_sec(False) + CLOSING,
     '<script>document.querySelectorAll(".tabs button").forEach(b=>b.onclick=()=>{document.querySelectorAll(".tabs button,.tabview>*").forEach(e=>e.classList.remove("on"));b.classList.add("on");document.querySelectorAll(".tabview>*")[+b.dataset.t].classList.add("on")});</script>')

# A3: A2 made longer with the game's features, the phone companion, the open world, now / coming soon.
IC = lambda n: f'<img class="ic" src="/assets/v2/land/icons/{n}.png" alt="" width="64" height="64">'
def hd(h): return f'<i class="hd" style="background-image:url(/assets/v2/mock3/heroes/{h}_px.webp?v=m6g)"></i>'
FEAT = [
  ('ink', 'Summon', "Stamp the ledger, fill the circle, and see who falls out. I never know who it'll be. That's half the fun and all of the paperwork."),
  ('rod', 'Send them to work', "Fishing, lock-picking and digging in places from every era. Your heroes keep at it while you're away and come home with loot. And sand. So much sand."),
  ('anvil', 'Gear up', "Eight gear slots, three pieces only that hero can wear, and sets from their own corner of history. Matching outfits win fights. Probably."),
  ('cards', 'Duels', "Your cards against someone else's. Pick your team, play your moves, and try not to gloat. I always gloat."),
  ('lantern', 'The city', "Friends, gifts, a mailbox, and a peek at anyone's crew. Nosy? Me? It's called research."),
  ('paw', 'Guilds', "Up to thirty players, one shared goal a week, and crates when you hit it. Many paws make light work."),
  ('coins', 'The market', "Trade with other players. Put your spare gear on your stall and name your price. Haggling is encouraged. Biting isn't."),
  ('portal', 'Rebirth', "Hit level 99, start the skill again, and keep a bonus for good. Ten times over, if you're stubborn. I am."),
]
TILES = ''.join(f'<div class="ft">{IC(i)}<b>{t}</b><p>{d}</p></div>' for i, t, d in FEAT)
FEAT_SEC = f'''<section class="blk"><div class="wrap">
  <p class="kick">In the game</p>
  <h2>What you do</h2>
  <p class="sub">Collect them, put them to work, gear them up, and pick fights. Here's what's waiting in the beta.</p>
  <div class="fgrid">
    <div class="ft wide">{BOSSV}<div><b>Raids</b><p>Bosses too big for one team. Like the Drowned Ninth: a ship that sank, sulked for a few hundred years and came back as a monster. Bring your best team. Bring a bucket.</p></div></div>
    {TILES}
  </div>
</div></section>
'''

def mis(place, title, job, team, left, pct, done=False):
    btn = '<em class="go">Collect</em>' if done else f'<em>{left}</em>'
    return (f'<div class="mi{" done" if done else ""}"><div class="pic" style="background-image:url(/assets/v2/mock3/scenes/{place}.webp?v=m5b)"></div>'
            f'<div class="inf"><b>{title}</b><span>{job}</span><div class="team">{"".join(hd(h) for h in team)}{btn}</div>'
            f'<div class="pb"><i style="--p:{pct}%"></i></div></div></div>')

APP = f'''<div class="cphone" aria-label="A mock-up of the phone companion"><div class="scr app">
  <div class="sb"><span>9:41</span><span>OverSummoned</span></div>
  <div class="ah"><b>Out on the job</b><span>{IC('ink')}1,240</span></div>
  <div class="lootnote">{IC('chest')}<span><b>Smudge is back with loot!</b>3 fish, a lock and a boot.</span></div>
  {mis('speakeasy', 'The Speakeasy', 'Lock-picking the safe', ['lola', 'kevin'], '', 100, True)}
  {mis('dock', 'The Roman Dock', 'Fishing', ['kenji', 'emu'], '1h 12m', 58)}
  {mis('outback', 'The Outback', 'Digging · long trip', ['brokk', 'raspawtin', 'cleocatra'], '7h 40m', 22)}
  <div class="duel">{IC('swords')}<span><b>Pemberton wants a duel</b>Best of three, no take-backs.</span><em>Play</em></div>
  <div class="send">+ Send a team</div>
  <div class="tb"><span class="on">{IC('map')}Jobs</span><span>{IC('swords')}Duels</span><span>{IC('cards')}Cards</span><span>{IC('chest')}Loot</span></div>
</div></div>'''

PHONE_SEC = f'''<section class="blk alt"><div class="wrap phonerow">
  {APP}
  <div>
    <p class="kick l">Coming to phones</p>
    <h2 class="l">Smudge in your pocket</h2>
    <p class="lede">The full game lives on your computer. The phone is the companion: it links to your account so you can keep up with everything that runs while you're away.</p>
    <ul class="ticks">
      <li>Check on jobs and collect the loot</li>
      <li>Send Smudge and a team out, long trips too</li>
      <li>Play duels</li>
      <li>Look through and sort your cards</li>
      <li>Later: a nudge when Smudge is back with loot</li>
    </ul>
    <p class="note">The phone screen is a mock-up. It will change as we build it.</p>
  </div>
</div></section>
'''

WORLD_SEC = f'''<section class="blk"><div class="wrap world">
  <div class="bigic">{IC('map')}</div>
  <div>
    <p class="kick l">Coming later</p>
    <h2 class="l">ChronoShade</h2>
    <p class="lede">When I botched the summoning, it wasn't only people who came through. Whole bits of history landed on top of each other, and now there's a city made of every era at once. One day you'll walk it with your heroes beside you.</p>
    <ul class="ticks">
      <li>A big open world with things to do all over it</li>
      <li>Other players out and about: bump into them, meet up, trade and team up</li>
      <li>Light MMO, not a grind</li>
    </ul>
  </div>
</div></section>
'''

PET_SEC = '''<section class="blk alt"><div class="wrap world pet">
  <canvas class="petpx" width="192" height="192" aria-label="Smudge stamping"></canvas>
  <div>
    <p class="kick l">Coming soon</p>
    <h2 class="l">Smudge on your desktop</h2>
    <p class="lede">I'll sit just above your taskbar and stamp along while you type. Every key helps, and it all counts for the same account as the game. You work, I work. Mostly I stamp.</p>
  </div>
</div></section>
'''

def col(kick, title, items):
    return f'<div class="rc"><p class="kick">{kick}</p><h3>{title}</h3><ul>' + ''.join(f'<li>{x}</li>' for x in items) + '</ul></div>'

ROAD_SEC = f'''<section class="blk"><div class="wrap">
  <p class="kick">Now and next</p>
  <h2>What's in, and what's coming</h2>
  <p class="sub">No dates. I can't be trusted with a calendar.</p>
  <div class="road">
    {col('In the beta now', 'Stamped', ['Summoning', 'Jobs in places from every era', 'Gear, signature pieces and era sets', 'Duels', 'Raids', 'The city: friends, gifts and mail', 'Guilds', 'The trading market', 'Rebirth'])}
    {col('Being built', 'Ink still drying', ['Fair rolls, checked by the server', 'Mastery: get better at finding things', 'A feed of what happened while you were away', 'Live guild chat'])}
    {col('Coming later', 'Pencilled in', ['ChronoShade, the open world', 'The phone companion', 'The desktop pet', 'New heroes every month', 'Guild raids', 'Seasons and events', 'A daily stamp', 'Titles to wear in the city'])}
  </div>
  <p style="margin-top:1.2rem;text-align:center"><a class="more" href="/roadmap">The full roadmap</a></p>
</div></section>
'''

FAIR_SEC = f'''<section class="blk alt"><div class="wrap">
  <p class="kick">Fair play</p>
  <h2>No funny business</h2>
  <div class="fair">
    <div class="fi">{IC('shield')}<b>Every hero is earned</b><p>You summon them, find them or trade for them. That's it.</p></div>
    <div class="fi">{IC('book')}<b>Odds on the page</b><p>The chances for every rarity are shown openly. No guessing.</p></div>
    <div class="fi">{IC('coins')}<b>Trade with players</b><p>Swap and sell with other players on the market.</p></div>
  </div>
</div></section>
'''

FEEDBACK = ("I'm not building this alone. Honestly, I'd make a mess of it. Every idea, every “this broke” and every "
            "“what if the badger had a bigger stick” goes in the ledger, and a lot of them end up in the game. "
            "So tell me things. I'm listening. I'm also holding a stamp, so be nice.")

HELP3 = f'''<section class="blk helpbox"><div class="wrap"><div class="pf">
  <p class="kick">Built with you</p>
  <h2>The ledger takes suggestions</h2>
  <p class="smudge">“{FEEDBACK}” <span>— Smudge</span></p>
  <p>We read the feedback from the beta and the Discord, and it shapes what we build next. Join either one to test it and tell us what you think.</p>
  <div class="center">{dpair(False)}</div>
</div></div></section>
'''

PET_JS = ('<script>(function(){const c=document.querySelector(".petpx");if(!c)return;const x=c.getContext("2d"),s=new Image();'
          's.src="/assets/v2/mock3/smudge_px.webp?v=m6g";let f=0;setInterval(()=>{if(!s.complete||!s.naturalWidth)return;x.clearRect(0,0,192,192);'
          'x.imageSmoothingEnabled=false;x.drawImage(s,(f%10)*192,Math.floor(f/10)*192,192,192,0,0,192,192);f=(f+1)%25},1000/12)})();</script>')

page('a3', 'Mock-up A3: The Archive, longer', 'a2 a3', f'''<section class="hero"><div class="wrap">
  <div class="copy">
    {NEW}
    <div style="margin-top:1rem">{LOGO}</div>
    <h1>{TAG}</h1>
    <p class="lede">{LEDE}</p>
    {sform('hero')}
    {dpair()}
  </div>
  <div class="stageframe">{stage('134,40,420,344', '0,150,384,538')}{TRY}</div>
</div></section>
''' + CARDS_SEC + FEAT_SEC + PHONE_SEC + WORLD_SEC + PET_SEC + CLIPS_SEC + ROAD_SEC + FAIR_SEC + HELP3 + CLOSING, PET_JS)

print('ok')
