// The pixel archive stage for the game's summon screen (5 Dec 2026).
// Same art and Smudge as the landing page (js/mock3.js): the candlelit archive, the three base rarity cards
// behind him, the circle whose rune ring lights up as he stamps, and the burst when it fills.
// The landing page keeps its own copy in mock3.js, so changing this file can't break the live landing page.
// Drawn at its real pixel size and scaled by whole numbers only, so it stays crisp.
//
//   const st = PxStage(box)   box: an empty element
//   st.act(onHit)   one stamp; onHit runs when the stamp touches the page
//   st.setFill(p)   0..1, how much of the ring is lit
//   st.summon()     the burst and Smudge's gasp-and-clap
//   st.say(text, avoid)   speech bubble (needs OS.Stage from js/stage.js)
//   st.place()      { x, y, s }: the circle's centre in box pixels, and the scale
window.PxStage = function (box) {
  const A = '/assets/v2/mock2/', B = '/assets/v2/mock3/', V = '?v=m6g';
  const SETS = {
    wide: { bg: 'stage_wide.png', w: 688, h: 384, flames: 'flames_wide.png', cx: 344, cy: 306, foot: [344, 300],
      fan: [[-118, 60, 'epic'], [118, 60, 'unhinged'], [0, 22, 'legendary']], cw: 150 },
    tall: { bg: 'stage_tall.png', w: 384, h: 688, flames: 'flames_tall.png', cx: 192, cy: 596, foot: [192, 590],
      fan: [[-104, 300, 'epic'], [104, 300, 'unhinged'], [0, 268, 'legendary']], cw: 150 }
  };
  const S = SETS[innerWidth < 720 ? 'tall' : 'wide'], isTall = S === SETS.tall;
  box.classList.add('pxstage', isTall ? 'is-tall' : 'is-wide');
  box.innerHTML = '';
  const world = document.createElement('div'); world.className = 'world';
  world.style.width = S.w + 'px'; world.style.height = S.h + 'px';
  const img = (src, cls) => { const i = new Image(); i.src = src + V; i.className = cls || ''; i.alt = ''; i.draggable = false; return i; };
  world.appendChild(img(A + S.bg, 'bg'));
  const fl = document.createElement('div'); fl.className = 'flames'; fl.style.backgroundImage = 'url(' + A + S.flames + V + ')';
  fl.style.setProperty('--h', S.h + 'px'); world.appendChild(fl);
  const fan = document.createElement('div'); fan.className = 'bfan';
  const ch = Math.round(S.cw * 2048 / 1360);
  S.fan.forEach(([dx, top, r], i) => {
    const c = img(B + 'base_' + r + '.png', 'base b' + i);
    Object.assign(c.style, { left: (S.foot[0] + dx - S.cw / 2) + 'px', top: top + 'px', width: S.cw + 'px', height: ch + 'px' });
    fan.appendChild(c);
  });
  world.appendChild(fan);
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

  // ring pixels, ordered by how far round the ellipse they sit (starts at the back, goes clockwise)
  const rctx = ring.getContext('2d'); let ringPx = null, litData = null, fillP = 0;
  const lit = new Image(); lit.src = B + 'circle_lit.png' + V;
  lit.onload = () => {
    const t = document.createElement('canvas'); t.width = CW; t.height = CH; const tc = t.getContext('2d'); tc.drawImage(lit, 0, 0);
    litData = tc.getImageData(0, 0, CW, CH); ringPx = [];
    for (let y = 0; y < CH; y++) for (let x = 0; x < CW; x++) {
      const nx = (x + 0.5 - CCX) / RX, ny = (y + 0.5 - CCY) / RY, r = Math.hypot(nx, ny);
      if (r < 0.72 || r > 1.04) continue;
      let a = Math.atan2(nx, -ny) / (2 * Math.PI); if (a < 0) a += 1;
      ringPx.push([a, (y * CW + x) * 4]);
    }
    drawRing(fillP);
  };
  function drawRing(p) {
    if (!ringPx) return;
    const out = rctx.createImageData(CW, CH), d = out.data, L = litData.data;
    for (const [a, i] of ringPx) {
      if (a > p) continue;
      const head = p < 1 && p - a < 0.025 ? 1.35 : 1;
      d[i] = Math.min(255, L[i] * head); d[i + 1] = Math.min(255, L[i + 1] * head); d[i + 2] = Math.min(255, L[i + 2] * head); d[i + 3] = 255;
    }
    rctx.putImageData(out, 0, 0);
  }
  function setFill(p) {
    p = Math.max(0, Math.min(1, p)); if (Math.abs(p - fillP) < 0.002 && ringPx) return;
    fillP = p; drawRing(p);
    core.style.opacity = (0.08 + 0.92 * Math.pow(p, 1.4)).toFixed(3);
    circ.classList.toggle('full', p >= 1);
  }

  // the view: the whole wide stage on a computer, capped to about 60% of the window's height;
  // on a phone the tall stage from Smudge's head down
  let s = 1, ox = 0, oy = 0;
  function fit() {
    const W = (box.parentElement || box).clientWidth; if (!W) return;
    let vx, vy, vw, vh;
    if (isTall) { vx = 0; vy = 150; vw = 384; vh = 538; s = W / vw >= 1 ? Math.floor(W / vw) : W / vw; }
    else {
      s = Math.max(1, Math.floor(Math.min(W / 420, innerHeight * 0.62 / 344)));
      vw = Math.min(S.w, Math.floor(W / s)); vx = Math.round(S.cx - vw / 2); vy = 20; vh = 350;
      if (W < 420) s = W / 420;
    }
    ox = Math.round((W - vw * s) / 2 - vx * s); oy = Math.round(-vy * s);
    world.style.transform = 'translate(' + ox + 'px,' + oy + 'px) scale(' + s + ')';
    box.style.height = Math.round(vh * s) + 'px';
    box.style.width = Math.min(W, Math.round(vw * s)) + 'px'; box.style.margin = '0 auto';
    ox = Math.round(-vx * s); if (Math.round(vw * s) > W) ox = Math.round((W - vw * s) / 2 - vx * s);
    world.style.transform = 'translate(' + ox + 'px,' + oy + 'px) scale(' + s + ')';
  }
  fit(); addEventListener('resize', fit);
  box.addEventListener('mousedown', e => { if (e.detail > 1 && !e.target.closest('.card')) e.preventDefault(); });   // fast clicks: no text selection
  if ('ResizeObserver' in window) new ResizeObserver(fit).observe(box);

  // Smudge: one Pixel Lab sheet, 192x192 frames, 10 to a row (see js/mock3.js for the frame list)
  const FW = 192, COLS = 10, FPS = 20, HIT = 7, LIFT = 17;
  const CLIPS = { stamp: [0, 24], idleB: [25, 48], idleA: [49, 72], summon: [73, 94] };
  const pcv = document.createElement('canvas'); pcv.width = FW; pcv.height = FW; pcv.className = 'pxsmudge';
  Object.assign(pcv.style, { position: 'absolute', left: (S.foot[0] - 100) + 'px', top: (S.foot[1] + 12 - 171) + 'px', width: FW + 'px', height: FW + 'px', imageRendering: 'pixelated' });
  host.appendChild(pcv);
  const pctx = pcv.getContext('2d'); pctx.imageSmoothingEnabled = false;
  const sheet = img(B + 'smudge_px.webp'), marksImg = img(B + 'stamp_marks_px.png');
  const STAMP = [111, 128, 134, 149];
  let marks = [], clip = null, lf = 0, fast = false, onHit = null, acc = 0, last = 0, idleTurn = 0, lastAct = 0, t0 = 0;
  const gf = () => clip ? CLIPS[clip][0] + lf : 0;
  function draw() {
    pctx.clearRect(0, 0, FW, FW);
    const g = gf();
    if (sheet.complete) pctx.drawImage(sheet, (g % COLS) * FW, Math.floor(g / COLS) * FW, FW, FW, 0, 0, FW, FW);
    if (!marksImg.complete) return;
    const covered = clip === 'stamp' && lf >= HIT && lf < LIFT + 2;
    marks.forEach(m => {
      if (m.fresh && covered) return;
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
          lf = fast && lf >= HIT + 2 && lf < LIFT ? LIFT : lf + 1;
          if (lf === HIT && onHit) { onHit(); onHit = null; }
          if (lf >= LIFT + 2) marks.forEach(m => m.fresh = false);
        } else lf++;
        if (lf > CLIPS[clip][1] - CLIPS[clip][0]) { clip = null; lf = 0; }
      }
    }
    draw(); requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
  sheet.onload = draw;
  const play = name => { clip = name; lf = 0; acc = 0; };
  function act(hit) {
    const quick = clip === 'stamp' && performance.now() - t0 < 900; t0 = lastAct = performance.now();
    fast = quick; if (onHit) onHit();
    onHit = () => {
      marks.forEach(m => { m.a = Math.max(0.35, m.a - 0.06); });
      marks.push({ k: Math.floor(Math.random() * 6), x: 113 + Math.round(Math.random() * 14 - 7), y: 133 + Math.round(Math.random() * 6 - 3), a: 0.92, fresh: true });
      if (marks.length > 9) marks.shift();
      hit && hit();
    };
    if (clip !== 'stamp') play('stamp');
    else if (lf >= HIT) { lf = 2; acc = 0; }
  }
  function summon() {
    if (onHit) { onHit(); onHit = null; }
    burst.classList.remove('go'); void burst.offsetWidth; burst.classList.add('go');
    play('summon'); lastAct = performance.now();
    setTimeout(() => { marks = []; }, 2400);
  }
  // left alone, he does a little idle bit now and then (polishing the stamp, reading). He never stamps
  // by himself here: in the game a stamp is ink, so only the player's taps and keys make him stamp.
  (function self() {
    if (!clip && performance.now() - lastAct > 2500 && !document.hidden) { play(idleTurn++ % 3 === 2 ? 'idleA' : 'idleB'); lastAct = performance.now(); }
    setTimeout(self, 3200 + Math.random() * 2400);
  })();
  let bubble = null;
  function say(text, avoid) {
    if (bubble) bubble.remove(); bubble = null;
    if (!window.OS || !OS.Stage || !OS.Stage.say || (isTall && avoid)) return;
    const others = avoid ? Array(6).fill(avoid) : [];
    bubble = OS.Stage.say(box, { x: ox + S.foot[0] * s, top: oy + (S.foot[1] - 120) * s, h: 120 * s, name: 'Smudge' }, text, 0, others);
  }
  return {
    act, setFill, summon, say, fit, tall: isTall,
    place: () => ({ x: ox + S.cx * s, y: oy + S.cy * s, head: oy + (S.foot[1] - 120) * s, s })
  };
};
