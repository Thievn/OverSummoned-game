// Landing mock-ups, round 3 (5 Dec 2026). Shared by /mock/a2, b2, c2, g, h, i.
// - The pixel stage: Smudge stamping in the big blue circle, base rarity cards behind him.
//   The stage is drawn at its real pixel size and scaled up by whole numbers only, so it stays crisp.
// - The circle glows blue from the start. Each stamp lights more of the outer rune ring, going round it
//   like the old ring did, and the middle glows brighter as it fills. Full ring = a summon: a burst
//   (Pixel Lab clip) and a random card from a small sample set rises over Smudge.
// - Flip cards: the game's own relic-vault card (stats and crit on the front, chibi and gear on the back),
//   with Poppy's numbers from game-assets/characters/<id>/character.json (via data/landing-cards.json).
(async function () {
  const A = '/assets/v2/mock2/', B = '/assets/v2/mock3/', V = '?v=m6g', $ = s => document.querySelector(s);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const CARDS = await fetch('/data/landing-cards.json' + V).then(r => r.json());
  const SAMPLE = Object.keys(CARDS);

  // ------------------------------------------------------------ flip cards
  // The game's own card (js/os.js, OS.card): relic-vault frame, stats and crit on the front, chibi and gear on
  // the back. The numbers are Poppy's (character.json). Where she left Speed or Luck out, the live game's value fills in.
  const OS = await window.OS.load();
  // Landing only: no chibis on the backs (off-model, and the plan drops them). OS.card then shows the hero's own
  // front pixel art, smaller, until the new full-size sprites are made (docs/PLAN-SCENES-CARDS.md section 10).
  Object.values(OS.sprites || {}).forEach(s => { delete s.chibi; delete s.chibiStill; });
  function statsOf(id) {
    const live = (OS.heroes[id] && OS.heroes[id].stats) || {};
    // Dean, 6 Dec: the demo keeps the game's own stats everywhere, so the landing cards show the same numbers as
    // the game and the hero pages. Poppy's stat sets and grades are for the full game (roadmap).
    return Object.assign({}, live);
  }
  // Poppy's transparent-edge frames, put back on the full 1360x2048 canvas so the card layout is unchanged
  const RV = { common: '1common', uncommon: '2uncommon', rare: '3rare', epic: '4epic', legendary: '5legendary', absurd: '6absurd', unhinged: '7unhinged' };
  function dress(c, r) {
    c.classList.add('lcard');
    c.querySelectorAll('.vframe').forEach(i => { i.src = B + 'frames/rv_' + RV[r] + '.webp' + V; });
    tilt(c); return c;
  }
  // load every frame up front (680x1024 WebP, about 80 KB each), so a summoned card never shows up without its frame
  const FRAMES = {};
  Object.entries(RV).forEach(([r, f]) => { const i = new Image(); i.src = B + 'frames/rv_' + f + '.webp' + V; FRAMES[r] = i.decode ? i.decode().catch(() => {}) : Promise.resolve(); });
  // the card leans toward the pointer; a click turns it over (our own flip: smooth both ways, no snap)
  function tilt(c) {
    c.addEventListener('pointermove', e => {
      if (e.pointerType === 'touch') return;
      const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      c.classList.add('tilting'); c.style.setProperty('--ry', (x * 22).toFixed(1) + 'deg'); c.style.setProperty('--rx', (-y * 16).toFixed(1) + 'deg');
    });
    c.addEventListener('pointerleave', () => { c.classList.remove('tilting'); c.style.setProperty('--ry', '0deg'); c.style.setProperty('--rx', '0deg'); });
  }
  // Pixel hero animations (Pixel Lab, 5 Dec). Each sheet holds 192x192 frames: an idle loop for the front, and the
  // special move, which plays by itself every time the card is turned to the back. Heroes not listed stay still.
  const PX = {
    kevin: { src: 'heroes/kevin_px.webp', cols: 8, idle: [0, 15], move: [16, 39], fi: 6, fm: 10 },  // move: Circling Back
    brokk: { src: 'heroes/brokk_px.webp', cols: 8, idle: [0, 15], move: [16, 43], fi: 8, fm: 10 },     // Stick, Mostly: throws the spear, finds another
    kenji: { src: 'heroes/kenji_px.webp', cols: 8, idle: [0, 15], move: [16, 39], fi: 8, fm: 12 },     // Single Strike: one quick draw and slash
    lola: { src: 'heroes/lola_px.webp', cols: 8, idle: [0, 15], move: [16, 39], fi: 8, fm: 10 },       // Encore, Monsieur: fan twirl, stolen watch
    cleocatra: { src: 'heroes/cleocatra_px.webp', cols: 8, idle: [0, 15], move: [16, 39], fi: 6, fm: 9 }, // Royal Audience: staff up, gold sparkles
    emu: { src: 'heroes/emu_px.webp', cols: 8, idle: [0, 15], move: [16, 39], fi: 8, fm: 12 },         // Never Lost a War: flapping lap, salute
    raspawtin: { src: 'heroes/raspawtin_px.webp', cols: 8, idle: [0, 15], move: [16, 44], fi: 7, fm: 10 }, // Seconds, Please: eats the cake, keels, wants more
    vesper: { src: 'heroes/vesper_px.webp', cols: 8, idle: [0, 15], move: [16, 39], fi: 7, fm: 10 }    // Not on the List: no, wings out, screech
  };
  const pxRuns = [];
  function animate(c, id) {
    const P = PX[id]; if (!P) return;
    const sheet = new Image(); sheet.src = B + P.src + V;
    const frontFig = c.querySelector('.front .sprite.figure'), frontCss = frontFig ? frontFig.style.cssText : '';
    c.querySelectorAll('.sprite.figure').forEach(im => {
      const cv = document.createElement('canvas'); cv.width = cv.height = 192;
      // the back uses the front's size too, so the special move is as big as the idle
      cv.className = im.className + ' pxanim'; cv.style.cssText = (frontCss || im.style.cssText).replace(/translateX\([^)]*\)/, 'translateX(-50%)');
      cv.style.imageRendering = 'pixelated'; im.replaceWith(cv);
      const back = !!cv.closest('.back');
      pxRuns.push({ c, cv, ctx: cv.getContext('2d'), sheet, P, back, clip: 'idle', f: Math.floor(Math.random() * (P.idle[1] - P.idle[0])), acc: 0 });
    });
    new MutationObserver(() => {
      const on = c.classList.contains('flip');
      pxRuns.forEach(r => { if (r.c === c && r.back && on && !r.wasOn) { r.clip = 'move'; r.f = 0; r.acc = 0; } if (r.c === c && r.back) r.wasOn = on; });
    }).observe(c, { attributes: true, attributeFilter: ['class'] });
  }
  let pxLast = 0;
  (function pxTick(t) {
    const dt = Math.min(0.1, (t - (pxLast || t)) / 1000); pxLast = t;
    pxRuns.forEach(r => {
      const R = r.P[r.clip], fps = r.clip === 'move' ? r.P.fm : r.P.fi;
      r.acc += dt * fps;
      while (r.acc >= 1) { r.acc -= 1; r.f++; if (r.f > R[1] - R[0]) { if (r.clip === 'move') r.clip = 'idle'; r.f = 0; } }
      const g = r.P[r.clip][0] + r.f;
      r.ctx.clearRect(0, 0, 192, 192);
      if (r.sheet.complete && r.sheet.naturalWidth) { r.ctx.imageSmoothingEnabled = false; r.ctx.drawImage(r.sheet, (g % r.P.cols) * 192, Math.floor(g / r.P.cols) * 192, 192, 192, 0, 0, 192, 192); }
    });
    requestAnimationFrame(pxTick);
  })(0);
  // The front shows Poppy's numbers only (character.json, copied into data/landing-cards.json), laid out like her
  // own card: the stats that hero has, then POW; her duel/raid/farm/help grades and the energy cost; and the
  // signature with its type, keywords and duel text. The live game's Speed, Luck and Crit are not shown here.
  const ESC = t => String(t).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[ch]);
  // Hover a grade (or tap it on a phone) to see what the card does in that mode; the signature line shows the
  // signature and the level 7 move. One shared pop-up, placed above the thing you're pointing at.
  const MODE = { duel: 'Duel', raid: 'Raid', farm: 'Farm', helper: 'Help' };
  function modeTip(h, k) {
    const t = k === 'helper' ? h.sig.helper.lane + '. ' + h.sig.helper.text : h.sig[k];
    return '<div class="mt-h"><i class="g' + h.modes[k] + '">' + h.modes[k] + '</i>' + MODE[k] + '<span>' + ESC(h.sig.name) + '</span></div><p>' + ESC(t) + '</p>';
  }
  function sigTip(h) {
    return '<div class="mt-h">' + ESC(h.sig.name) + '<span>' + ESC(h.sig.type) + (h.sig.keys.length ? ' · ' + ESC(h.sig.keys.join(' · ')) : '') + '</span></div>'
      + '<p><b>Duel</b> ' + ESC(h.sig.duel) + '</p><p><b>Raid</b> ' + ESC(h.sig.raid) + '</p>'
      + (h.lv7 ? '<div class="mt-h lv">Lv 7 · ' + ESC(h.lv7.name) + '<span>' + ESC(h.lv7.type) + '</span></div><p>' + ESC(h.lv7.text) + '</p>' : '')
      + (h.awk ? '<div class="mt-h lv">Awakened · ' + ESC(h.awk.name) + '</div><p>' + ESC(h.awk.text) + '</p>' : '');
  }
  let modeTipEl = null, tipFor = null;
  function showTip(el, html) {
    if (!modeTipEl) { modeTipEl = document.createElement('div'); modeTipEl.className = 'modetip'; document.body.appendChild(modeTipEl); }
    modeTipEl.innerHTML = html; modeTipEl.classList.add('on'); tipFor = el;
    const r = el.getBoundingClientRect(), w = modeTipEl.offsetWidth, hh = modeTipEl.offsetHeight;
    let x = r.left + r.width / 2 - w / 2; x = Math.max(8, Math.min(innerWidth - w - 8, x));
    let y = r.top - hh - 10; if (y < 8) y = r.bottom + 10;
    modeTipEl.style.left = Math.round(x) + 'px'; modeTipEl.style.top = Math.round(y) + 'px';
  }
  function hideTip() { if (modeTipEl) modeTipEl.classList.remove('on'); tipFor = null; }
  function tipOn(el, html) {
    el.addEventListener('pointerenter', e => { if (e.pointerType !== 'touch') showTip(el, html()); });
    el.addEventListener('pointerleave', e => { if (e.pointerType !== 'touch') hideTip(); });
    el.addEventListener('focus', () => { if (el.matches(':focus-visible')) showTip(el, html()); }); el.addEventListener('blur', hideTip);   // keyboard only; taps are handled below
    // a tap shows it (and doesn't turn the card over); a second tap hides it
    el.addEventListener('click', e => { e.stopPropagation(); if (tipFor === el && e.pointerType === 'touch') hideTip(); else showTip(el, html()); });
  }
  document.addEventListener('pointerdown', e => { if (tipFor && !tipFor.contains(e.target)) hideTip(); });
  addEventListener('scroll', hideTip, { passive: true });
  function poppy(c, id) {
    const h = CARDS[id], f = c.querySelector('.front'); if (!f) return;
    if (OS.R && OS.R.rarity_color) c.style.setProperty('--rc', OS.R.rarity_color[h.rarity]);
    // top line: rarity · type · animal on the left, the energy cost on the right
    const meta = f.querySelector('.vmeta');
    if (meta) meta.innerHTML = '<span>' + ESC((meta.querySelector('span') || meta).textContent) + '</span><em class="cost">Cost ' + h.cost + '</em>';
    const LAB = { attack: 'Atk', defense: 'Def', health: 'Hp', speed: 'Spd', luck: 'Lck' };
    const vs = f.querySelector('.vstats');
    if (vs) {
      const keys = Object.keys(LAB).filter(k => h.stats[k] != null);
      vs.style.gridTemplateColumns = 'repeat(' + (keys.length + 1) + ',1fr)';
      vs.innerHTML = keys.map(k => '<div><b>' + h.stats[k] + '</b><span>' + LAB[k] + '</span></div>').join('')
        + '<div class="pow"><b>' + h.power + '</b><span>Pow</span></div>';
      const m = document.createElement('div'); m.className = 'vmodes';
      m.innerHTML = [['duel', 'Duel'], ['raid', 'Raid'], ['farm', 'Farm'], ['helper', 'Help']]
        .map(([k, l]) => '<span class="gr" data-mode="' + k + '" tabindex="0"><i class="g' + h.modes[k] + '">' + h.modes[k] + '</i>' + l + '</span>').join('');
      vs.after(m);
      m.querySelectorAll('.gr').forEach(g => tipOn(g, () => modeTip(h, g.dataset.mode)));
    }
    const ab = f.querySelector('.vabil') || (() => { const d = document.createElement('div'); d.className = 'vabil'; f.querySelector('.vbox').appendChild(d); return d; })();
    // the front has room for the signature's name and keywords; its full duel text goes in the back's "i" panel
    ab.classList.add('sigline'); ab.tabIndex = 0; tipOn(ab, () => sigTip(h));
    ab.innerHTML = '<b>' + ESC(h.sig.name) + '</b><em class="kind">' + ESC(h.sig.type) + '</em>';
    const story = c.querySelector('.back .story');
    if (story) story.querySelectorAll('.mv').forEach(e => e.remove());
    if (story) story.insertAdjacentHTML('afterbegin', '<h4>' + ESC(h.sig.name) + ' · ' + ESC(h.sig.type) + (h.sig.keys.length ? ' · ' + ESC(h.sig.keys.join(' · ')) : '') + '</h4><p>' + ESC(h.sig.duel) + '</p>');
  }
  function card(id) {
    const c = dress(OS.card(OS.heroes[id], { stats: statsOf(id), level: 1, noflip: true }), OS.heroes[id].rarity);
    animate(c, id);
    c.tabIndex = 0; c.setAttribute('role', 'button'); c.setAttribute('aria-label', OS.heroes[id].name + '. Click to turn the card over.');
    c.addEventListener('click', e => { if (e.target.closest('.gs,.ib')) return; c.classList.toggle('flip'); });
    c.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); c.classList.toggle('flip'); } });
    return c;
  }
  function ghost(id) { return dress(OS.card(OS.heroes[id], { owned: false, mini: true }), OS.heroes[id].rarity); }
  // a gentle arc on each line of cards: the outer cards turn in toward the middle
  function arc(el) {
    const lay = () => {
      const rows = {}; [...el.children].forEach(c => { (rows[c.offsetTop] = rows[c.offsetTop] || []).push(c); });
      Object.values(rows).forEach(cs => { const m = (cs.length - 1) / 2 || 1;
        cs.forEach((c, i) => { const t = (i - (cs.length - 1) / 2) / m; c.style.setProperty('--by', (-t * 14).toFixed(1) + 'deg'); c.style.setProperty('--bz', (t * 3).toFixed(1) + 'deg'); c.style.animationDelay = (-i * 0.7) + 's'; }); });
    };
    requestAnimationFrame(lay); addEventListener('resize', lay);
  }
  const GHOSTS = Object.keys(OS.sprites || {}).filter(k => !CARDS[k] && OS.heroes[k] && OS.sprites[k].card).slice(0, 12);
  document.querySelectorAll('[data-cards]').forEach(el => {
    const n = +el.dataset.cards || SAMPLE.length, g = +el.dataset.ghosts || 0;
    SAMPLE.slice(+el.dataset.from || 0, (+el.dataset.from || 0) + n).forEach(id => el.appendChild(card(id)));
    GHOSTS.slice(0, g).forEach(id => el.appendChild(ghost(id)));
    if (el.classList.contains('cardrow')) arc(el);
  });
  // a hint the first time: the first sample card turns over by itself once it is on screen
  const first = document.querySelector('[data-cards] .lcard:not(.locked)');
  if (first && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => { if (es[0].isIntersecting) { io.disconnect(); setTimeout(() => { first.classList.add('flip'); setTimeout(() => first.classList.remove('flip'), 2600); }, 700); } }, { threshold: 0.6 });
    io.observe(first);
  }

  // ------------------------------------------------------------ Discord buttons (both versions)
  document.querySelectorAll('[data-discord]').forEach(el => {
    // Dean's pick (5 Dec): the official Discord logo, on Pixel Lab's button art (made symmetrical)
    el.innerHTML = '<a class="dsc" href="https://discord.gg/xbA7hshK2D" target="_blank" rel="noopener">' +
      '<img class="dlogo" src="' + B + 'discord_official.svg' + V + '" alt="">' +
      '<span>Join our Discord</span></a>';
  });

  // ------------------------------------------------------------ the stage
  const box = $('#stage'); if (!box) return;
  // Smudge's canvas is drawn at twice the stage's resolution with smoothing on. Drawing him at the stage's own
  // resolution with smoothing off made his rotating pieces jump a pixel at a time (the shimmer Dean saw).
  try { Object.defineProperty(window, 'devicePixelRatio', { get: () => 2, configurable: true }); } catch (e) {}
  const SETS = {
    wide: { bg: 'stage_wide.png', w: 688, h: 384, flames: 'flames_wide.png', cx: 344, cy: 306, foot: [344, 300],
      fan: [[-118, 60, 'epic'], [118, 60, 'unhinged'], [0, 22, 'legendary']], cw: 150 },
    tall: { bg: 'stage_tall.png', w: 384, h: 688, flames: 'flames_tall.png', cx: 192, cy: 596, foot: [192, 590],
      fan: [[-104, 300, 'epic'], [104, 300, 'unhinged'], [0, 268, 'legendary']], cw: 150 }
  };
  const S = SETS[innerWidth < 720 ? 'tall' : 'wide'], isTall = S === SETS.tall;
  box.classList.add(isTall ? 'is-tall' : 'is-wide');
  const VW = ((isTall ? box.dataset.viewTall : box.dataset.viewWide) || ('0,0,' + S.w + ',' + S.h)).split(',').map(Number);
  const world = document.createElement('div'); world.className = 'world';
  world.style.width = S.w + 'px'; world.style.height = S.h + 'px';
  const img = (src, cls) => { const i = new Image(); i.src = src + V; i.className = cls || ''; i.alt = ''; i.draggable = false; return i; };
  world.appendChild(img(A + S.bg, 'bg'));
  const fl = document.createElement('div'); fl.className = 'flames'; fl.style.backgroundImage = 'url(' + A + S.flames + V + ')';
  fl.style.setProperty('--h', S.h + 'px'); world.appendChild(fl);
  // base rarity cards (Grok's blank inserts) standing behind him; the middle one is tallest
  const fan = document.createElement('div'); fan.className = 'bfan';
  const ch = Math.round(S.cw * 2048 / 1360);
  S.fan.forEach(([dx, top, r], i) => {
    const c = img(B + 'base_' + r + '.png', 'base b' + i);
    Object.assign(c.style, { left: (S.foot[0] + dx - S.cw / 2) + 'px', top: top + 'px', width: S.cw + 'px', height: ch + 'px' });
    fan.appendChild(c);
  });
  world.appendChild(fan);
  // the circle: idle glow, the ring that lights up as he stamps, the core glow, and the summon burst
  const CW = 256, CH = 144, CCX = 127.5, CCY = 75, RX = 127, RY = 56;
  const circ = document.createElement('div'); circ.className = 'circ';
  Object.assign(circ.style, { left: Math.round(S.cx - CCX) + 'px', top: Math.round(S.cy - CCY) + 'px', width: CW + 'px', height: CH + 'px' });
  circ.appendChild(img(B + 'circle_idle.png', 'idle'));
  const core = img(B + 'circle_core.png', 'core'); circ.appendChild(core);
  const ring = document.createElement('canvas'); ring.width = CW; ring.height = CH; ring.className = 'ring'; circ.appendChild(ring);
  const burst = document.createElement('div'); burst.className = 'burst'; circ.appendChild(burst);
  world.appendChild(circ);
  const host = document.createElement('div'); host.className = 'smudge'; world.appendChild(host);
  box.appendChild(world);
  const hint = document.createElement('div'); hint.className = 'hint'; hint.textContent = 'Tap Smudge or type anything to help him stamp.'; box.appendChild(hint);

  // ring pixels, ordered by how far round the ellipse they sit (starts at the back, goes clockwise)
  const rctx = ring.getContext('2d'); let ringPx = null, litData = null;
  const lit = new Image(); lit.src = B + 'circle_lit.png' + V;
  lit.onload = () => {
    const t = document.createElement('canvas'); t.width = CW; t.height = CH; const tc = t.getContext('2d'); tc.drawImage(lit, 0, 0);
    litData = tc.getImageData(0, 0, CW, CH); ringPx = [];
    for (let y = 0; y < CH; y++) for (let x = 0; x < CW; x++) {
      const nx = (x + 0.5 - CCX) / RX, ny = (y + 0.5 - CCY) / RY, r = Math.hypot(nx, ny);
      if (r < 0.72 || r > 1.04) continue;
      let a = Math.atan2(nx, -ny) / (2 * Math.PI); if (a < 0) a += 1;   // 0 at the back, going clockwise
      ringPx.push([a, (y * CW + x) * 4]);
    }
    drawRing(fillP);
  };
  let fillP = 0;
  function drawRing(p) {
    if (!ringPx) return;
    const out = rctx.createImageData(CW, CH), d = out.data, L = litData.data;
    for (const [a, i] of ringPx) {
      if (a > p) continue;
      const head = p < 1 && p - a < 0.025 ? 1.35 : 1;   // the leading edge glows a little hotter
      d[i] = Math.min(255, L[i] * head); d[i + 1] = Math.min(255, L[i + 1] * head); d[i + 2] = Math.min(255, L[i + 2] * head); d[i + 3] = 255;
    }
    rctx.putImageData(out, 0, 0);
  }
  function setFill(p) {
    fillP = p; drawRing(p);
    core.style.opacity = (0.08 + 0.92 * Math.pow(p, 1.4)).toFixed(3);
    circ.classList.toggle('full', p >= 1);
  }

  let s = 1, ox = 0, oy = 0;
  function fit() {
    const r = box.clientWidth / VW[2]; s = r >= 1 ? Math.floor(r) : r;
    ox = Math.round((box.clientWidth - VW[2] * s) / 2 - VW[0] * s); oy = -VW[1] * s;
    world.style.transform = 'translate(' + ox + 'px,' + oy + 'px) scale(' + s + ')';
    box.style.height = Math.round(VW[3] * s) + 'px';
  }
  fit(); addEventListener('resize', fit);

  // Smudge: one pixel sheet (Pixel Lab, 5 Dec), 192x192 frames, 10 to a row:
  //   stamp 0-24 (Dean's pick C): 0 raised, 1-6 wind-up, 7 the hit, 8-16 holds it down, 17-24 lifts back up
  //   idleB 25-48: blows on the stamp and polishes it.  idleA 49-72: reads, taps his chin, glances at you.
  //   summon 73-94: gasps with wide eyes, then laughs and claps.  Every clip starts and ends on frame 0.
  // The ring fills and the ink mark lands on stamp frame 7, the moment the stamp touches the page.
  const FW = 192, COLS = 10, FPS = 20, HIT = 7, HOLD = 16, LIFT = 17;
  const CLIPS = { stamp: [0, 24], idleB: [25, 48], idleA: [49, 72], summon: [73, 94] };
  const pcv = document.createElement('canvas'); pcv.width = FW; pcv.height = FW; pcv.className = 'pxsmudge';
  Object.assign(pcv.style, { position: 'absolute', left: (S.foot[0] - 100) + 'px', top: (S.foot[1] + 12 - 171) + 'px', width: FW + 'px', height: FW + 'px', imageRendering: 'pixelated' });
  host.appendChild(pcv);
  const pctx = pcv.getContext('2d'); pctx.imageSmoothingEnabled = false;
  const sheet = img(B + 'smudge_px.webp'), marksImg = img(B + 'stamp_marks_px.png');
  const STAMP = [111, 128, 134, 149];   // where the stamp block sits on the page while it is pressed down
  let marks = [], clip = null, lf = 0, fast = false, onHit = null, acc = 0, last = 0, idleTurn = 0;
  const gf = () => clip ? CLIPS[clip][0] + lf : 0;
  function drawSmudge() {
    pctx.clearRect(0, 0, FW, FW);
    const g = gf();
    if (sheet.complete) pctx.drawImage(sheet, (g % COLS) * FW, Math.floor(g / COLS) * FW, FW, FW, 0, 0, FW, FW);
    if (!marksImg.complete) return;
    const covered = clip === 'stamp' && lf >= HIT && lf < LIFT + 2;
    marks.forEach(m => {
      if (m.fresh && covered) return;   // the newest mark shows once the stamp comes up
      if (covered && m.x + 15 > STAMP[0] && m.x < STAMP[2] && m.y + 15 > STAMP[1] && m.y < STAMP[3]) return;
      pctx.globalAlpha = m.a; pctx.drawImage(marksImg, m.k * 15, 0, 15, 15, m.x, m.y, 15, 15);
    });
    pctx.globalAlpha = 1;
  }
  function tick(t) {
    const dt = Math.min(0.1, (t - (last || t)) / 1000); last = t;
    if (clip) {
      acc += dt * FPS * (clip === 'stamp' && fast ? 1.6 : 1);
      while (acc >= 1 && clip) {
        acc -= 1;
        if (clip === 'stamp') {
          lf = fast && lf >= HIT + 2 && lf < LIFT ? LIFT : lf + 1;     // fast stamping skips the hold
          if (lf === HIT && onHit) { onHit(); onHit = null; }
          if (lf >= LIFT + 2) marks.forEach(m => m.fresh = false);
        } else lf++;
        if (lf > CLIPS[clip][1] - CLIPS[clip][0]) { clip = null; lf = 0; }
      }
    }
    drawSmudge(); requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
  sheet.onload = drawSmudge;
  const play = name => { clip = name; lf = 0; acc = 0; };
  const pup = {
    // one press: restart from the wind-up if he is already past the hit, then call hit() on contact
    act(hit) {
      const quick = clip === 'stamp' && performance.now() - pup.t < 900; pup.t = performance.now();
      fast = quick; if (onHit) onHit();
      onHit = () => {
        marks.forEach(m => { m.a = Math.max(0.35, m.a - 0.06); });
        marks.push({ k: Math.floor(Math.random() * 6), x: 113 + Math.round(Math.random() * 14 - 7), y: 133 + Math.round(Math.random() * 6 - 3), a: 0.92, fresh: true });
        if (marks.length > 9) marks.shift();
        hit && hit();
      };
      if (clip !== 'stamp') play('stamp');
      else if (lf >= HIT) { lf = 2; acc = 0; }
    },
    idle() { if (!clip) play(idleTurn++ % 3 === 2 ? 'idleA' : 'idleB'); },
    busy: () => !!clip,
    cheer() { if (onHit) { onHit(); onHit = null; } play('summon'); },
    rest() { marks = []; },
    say() {}
  };
  pup.t = 0;

  const NEED = 24;
  let ink = 0, busy = false, taps = 0, lastTap = 0, lastAct = 0, bubble = null;
  setFill(0);
  // speech bubble: never over a summoned card (its box is passed in as something to keep clear of)
  function say(text, avoid) {
    if (bubble) bubble.remove();
    pup.say(Math.min(2.6, 0.5 + text.length * 0.035));
    if (isTall && avoid) return;   // on a phone the card fills the space over him, so he just talks
    const others = avoid ? Array(6).fill(avoid) : [];
    bubble = OS.Stage.say(box, { x: ox + S.foot[0] * s, top: oy + (S.foot[1] - 120) * s, h: 120 * s, name: 'Smudge' }, text, 0, others);
  }
  function playBurst() {
    burst.classList.remove('go'); void burst.offsetWidth; burst.classList.add('go');
  }
  function summon() {
    busy = true; hint.classList.add('gone'); if (bubble) { bubble.remove(); bubble = null; }
    const id = SAMPLE[Math.floor(Math.random() * SAMPLE.length)], h = CARDS[id];
    playBurst();
    const wrap = document.createElement('div'); wrap.className = 'pop';
    const c = card(id); wrap.appendChild(c);
    // wide stage: the card rises beside Smudge; tall (phone) stage: it rises over his head
    const w = Math.round(isTall ? Math.min(0.58 * box.clientWidth, 250) : Math.min(0.3 * box.clientWidth, 270)), hgt = w * 1.44;
    const left = isTall ? ox + S.cx * s - w / 2 : ox + (S.cx + 46) * s, top = isTall ? oy + (S.foot[1] - 96) * s - hgt : (box.clientHeight - hgt) / 2 - 10;
    Object.assign(wrap.style, { width: w + 'px', left: Math.round(Math.min(left, box.clientWidth - w - 8)) + 'px', top: Math.max(8, Math.round(top)) + 'px' });
    box.appendChild(wrap);
    // the card rises once its frame is ready (or after 1.5 s at most, so a slow connection can't stop the summon)
    Promise.race([FRAMES[OS.heroes[id].rarity] || Promise.resolve(), new Promise(r => setTimeout(r, 1500))])
      .then(() => requestAnimationFrame(() => requestAnimationFrame(() => wrap.classList.add('on'))));
    pup.cheer();
    const line = OS.heroes && OS.heroes[id] && OS.heroes[id].lines ? OS.heroes[id].lines[1] : h.flavor;
    const L0 = parseFloat(wrap.style.left), T0 = parseFloat(wrap.style.top);   // where the card ends up, not where it starts
    say(line, { x0: L0 - 12, y0: T0 - 12, x1: L0 + w + 12, y1: T0 + hgt + 12 });
    setTimeout(() => { c.classList.add('flip'); }, 3800);   // shows the back once by itself
    setTimeout(() => { wrap.classList.add('off'); }, 7600);
    setTimeout(() => { wrap.remove(); ink = 0; setFill(0); pup.rest(); busy = false; }, 8600);
  }
  function stamp(byHand) {
    const now = performance.now(); if (busy || now - lastTap < 70) return; lastTap = now; lastAct = now;
    if (byHand) { taps++; if (taps === 1) hint.classList.add('gone'); if (taps === 6) say("Oh! You're helping! Stamp harder. No, not that hard."); }
    pup.act(() => {
      if (busy || ink >= NEED) return;
      ink++; setFill(Math.min(1, ink / NEED));
      if (ink >= NEED) setTimeout(summon, 300);
    });
  }
  addEventListener('keydown', e => { if (!e.repeat && !e.metaKey && !e.ctrlKey && !(e.target.closest && e.target.closest('input,textarea,.lcard'))) stamp(true); });
  box.addEventListener('pointerdown', e => { if (!e.target.closest('.pop')) stamp(true); });
  box.addEventListener('mousedown', e => { if (e.detail > 1 && !e.target.closest('.pop')) e.preventDefault(); });   // fast clicks: no text selection
  // on his own: mostly stamps, and every so often does an idle bit (polishing the stamp, reading)
  (function self() {
    if (!busy && !pup.busy() && performance.now() - lastAct > 1500) { if (Math.random() < 0.35) { pup.idle(); lastAct = performance.now() + 1200; } else stamp(false); }
    setTimeout(self, 1700 + Math.random() * 900);
  })();
  setTimeout(() => { if (!taps) say("Stamp, stamp, stamp. Somebody from history is about to have a very confusing day."); }, 2600);
  window.__m3 = { stamp, summon, fill: () => ink, setFill };
})();
// Places clip: show each place for 6 seconds, then fade to the next.
document.querySelectorAll('video[data-cycle]').forEach(v => {
  const list = v.dataset.cycle.split(','), q = '?v=m5a'; let i = 0;
  v.style.transition = 'opacity .45s';
  setInterval(() => {
    if (document.hidden) return;
    i = (i + 1) % list.length; v.style.opacity = 0;
    setTimeout(() => { const n = list[i]; v.poster = '/assets/v2/mock3/scenes/' + n + '.webp' + q; v.src = '/assets/v2/mock3/scenes/' + n + '.mp4' + q; v.play().catch(() => {}); v.style.opacity = 1; }, 450);
  }, 6000);
});
