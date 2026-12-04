// Landing mock-ups D, E and F (4 Dec 2026). One pixel stage, shared by all three pages.
// The stage is drawn at its real pixel size (688x384 wide, 384x688 tall) and scaled up with
// nearest-neighbour, so every piece, Smudge included, sits on the same pixel grid.
(async function () {
  const A = '/assets/v2/mock2/', V = '?v=m2a', $ = id => document.getElementById(id);
  const box = $('stage'); if (!box) return;
  // Smudge's canvas must be one canvas pixel per stage pixel, so the browser scales it up crisply
  try { Object.defineProperty(window, 'devicePixelRatio', { get: () => 1, configurable: true }); } catch (e) {}

  const SETS = {
    wide: { bg: 'stage_wide.png', w: 688, h: 384, flames: 'flames_wide.png', floor: 'floor_', fw: 256, fh: 108, cx: 344, cy: 300, foot: [344, 268], k: 0.25 },
    tall: { bg: 'stage_tall.png', w: 384, h: 688, flames: 'flames_tall.png', floor: 'floort_', fw: 216, fh: 92, cx: 192, cy: 592, foot: [192, 562], k: 0.25 }
  };
  const S = SETS[innerWidth < 720 ? 'tall' : 'wide'];
  const isTall = S === SETS.tall; box.classList.add(isTall ? 'is-tall' : 'is-wide');
  // which part of the stage this page shows: data-view-wide / data-view-tall = "x,y,w,h" in stage pixels
  const VW = ((isTall ? box.dataset.viewTall : box.dataset.viewWide) || ('0,0,' + S.w + ',' + S.h)).split(',').map(Number);

  // ---------------------------------------------------------------- build the world
  const world = document.createElement('div'); world.className = 'world';
  world.style.width = S.w + 'px'; world.style.height = S.h + 'px';
  const img = (src, cls) => { const i = new Image(); i.src = A + src + V; i.className = cls || ''; i.alt = ''; i.draggable = false; return i; };
  world.appendChild(img(S.bg, 'bg'));
  const fl = document.createElement('div'); fl.className = 'flames'; fl.style.backgroundImage = 'url(' + A + S.flames + V + ')';
  fl.style.setProperty('--h', S.h + 'px'); world.appendChild(fl);
  // the circle: an unlit base, the teal glow that fills as he stamps, and a rarity colour for after a summon
  const floor = document.createElement('div'); floor.className = 'floor';
  Object.assign(floor.style, { left: (S.cx - S.fw / 2) + 'px', top: (S.cy - S.fh / 2) + 'px', width: S.fw + 'px', height: S.fh + 'px' });
  floor.appendChild(img(S.floor + 'unlit.png', 'unlit'));
  const teal = img(S.floor + 'teal.png', 'teal'); floor.appendChild(teal);
  const RAR = ['rare', 'epic', 'legendary', 'absurd', 'unhinged'], rimg = {};
  RAR.forEach(r => { rimg[r] = img(S.floor + r + '.png', 'rar'); floor.appendChild(rimg[r]); });
  world.appendChild(floor);
  // three card backs fanned behind him
  const fan = document.createElement('div'); fan.className = 'fan';
  Object.assign(fan.style, { left: (S.foot[0] - 34) + 'px', top: (S.foot[1] - 150) + 'px' });
  ['epic', 'legendary', 'unhinged'].forEach(r => fan.appendChild(img('back_' + r + '.png', 'back')));
  world.appendChild(fan);
  const host = document.createElement('div'); host.className = 'smudge'; world.appendChild(host);
  box.appendChild(world);
  const hint = document.createElement('div'); hint.className = 'hint'; hint.innerHTML = 'Tap Smudge or type anything to help him stamp.'; box.appendChild(hint);

  // whole-number zoom only (2x, 3x), so every stage pixel is the same size; the spare width is plain dark
  let s = 1, ox = 0, oy = 0;
  function fit() {
    const r = box.clientWidth / VW[2]; s = r >= 1 ? Math.floor(r) : r;
    ox = Math.round((box.clientWidth - VW[2] * s) / 2 - VW[0] * s); oy = -VW[1] * s;
    world.style.transform = 'translate(' + ox + 'px,' + oy + 'px) scale(' + s + ')';
    box.style.height = Math.round(VW[3] * s) + 'px';
  }
  fit(); addEventListener('resize', fit);

  // ---------------------------------------------------------------- Smudge
  const OS = await window.OS.load();
  const pup = new DBCanvas.Puppet(host, 'stamp', S.k, { base: A + 'db/', px: S.foot, ver: V });
  const ctx = pup.cv.getContext('2d'), st = ctx.setTransform.bind(ctx);
  ctx.setTransform = (...a) => { st(...a); ctx.imageSmoothingEnabled = false; };
  pup.cv.classList.add('px');

  const NEED = 28, POOL = ['edith', 'lola', 'cleocatra', 'florida', 'raspawtin'];
  let ink = 0, busy = false, taps = 0, lastTap = 0, lastAct = 0, bubble = null;
  function setFill(p) { teal.style.setProperty('--p', (p * 360).toFixed(1) + 'deg'); teal.classList.toggle('full', p >= 1); }
  setFill(0);
  function say(text) {
    if (bubble) bubble.remove();
    const x = ox + S.foot[0] * s, top = oy + (S.foot[1] - 128) * s;
    bubble = OS.Stage.say(box, { x, top, h: 128 * s, name: 'Smudge' }, text);
    pup.say(Math.min(2.6, 0.5 + text.length * 0.035));
  }
  function summon() {
    busy = true; hint.classList.add('gone');
    const h = OS.heroes[POOL[Math.floor(Math.random() * POOL.length)]], r = h.rarity;
    const c = document.createElement('div'); c.className = 'popcard r-' + r;
    c.innerHTML = '<div class="win"><img src="/assets/v2/heroes/' + h.id + '.webp' + OS.VER + '" alt=""></div><img class="fr" src="' + A + 'pop_' + r + '.png' + V + '" alt=""><b>' + h.name + '</b><i>' + r + '</i>';
    const w = Math.max(96, Math.min(150, 50 * s));   // rises out of the circle and hangs over his head
    Object.assign(c.style, { width: w + 'px', fontSize: (w * 0.082).toFixed(1) + 'px', left: (ox + S.cx * s - w / 2) + 'px', top: Math.max(6, oy + (S.foot[1] - 140) * s - w * 1.5) + 'px' });
    box.appendChild(c);
    requestAnimationFrame(() => requestAnimationFrame(() => c.classList.add('on')));
    teal.classList.add('out'); rimg[r].classList.add('on');
    pup.cheer(2); say(h.lines[1]);
    setTimeout(() => { c.classList.remove('on'); c.classList.add('off'); }, 4200);
    setTimeout(() => { rimg[r].classList.remove('on'); }, 5200);
    setTimeout(() => { c.remove(); ink = 0; setFill(0); teal.classList.remove('out'); busy = false; }, 6400);
  }
  function stamp(byHand) {
    const now = performance.now(); if (busy || now - lastTap < 70) return; lastTap = now; lastAct = now;
    pup.act(); ink++;
    if (byHand) { taps++; if (taps === 1) hint.classList.add('gone'); if (taps === 6) say("Oh! You're helping! Stamp harder. No, not that hard."); }
    setFill(Math.min(1, ink / NEED));
    if (ink >= NEED) setTimeout(summon, 250);
  }
  addEventListener('keydown', e => { if (!e.repeat && !e.metaKey && !e.ctrlKey && !(e.target.closest && e.target.closest('input,textarea'))) stamp(true); });
  box.addEventListener('pointerdown', () => stamp(true));
  // he keeps stamping on his own, slowly, so the circle fills even if nobody helps
  (function self() { if (!busy && performance.now() - lastAct > 1500) stamp(false); setTimeout(self, 1700 + Math.random() * 900); })();
  setTimeout(() => { if (!taps) say("Stamp, stamp, stamp. Somebody from history is about to have a very confusing day."); }, 2600);
  window.__m2 = { stamp, summon, fill: () => ink };   // for the screenshot tests
})();
