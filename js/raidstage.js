/* OverSummoned pixel raids: the stage. TEST BUILD.
   Draws a raid from the fight events that js/raidsim.js makes. It decides nothing itself: every hit, number and
   knock-out it shows comes from an event. Art is real sprites only (Pixel Lab); this file only moves and times them.

   const stage = await RaidStage.create(canvas, hudCanvas, { base, team: ['kevin', ...], onSound });
   await stage.play(event);     // resolves when that event has finished playing
   stage.speed = 2;  stage.calm = true (no shake or zoom) */
(function (root) {
  'use strict';
  const W = 480, H = 280, FEET = 246, GROUND_Y = FEET - 22, FAR_OFF = 50, GAP = 36, LEAD = 196;
  const ROOM0 = 620, ROOM_STEP = 500, ARENA_AFTER = 520, BOSS_DX = 192;
  const RAR = { common: '#b9c0cc', uncommon: '#5fd08a', rare: '#58a6ff', epic: '#c084fc', legendary: '#ffb648', absurd: '#ff6b9d', unhinged: '#5ff5e0' };

  function loadImg(src) { return new Promise((ok, bad) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => bad(new Error('missing ' + src)); i.src = src; }); }

  async function create(canvas, hud, opts) {
    const base = opts.base || '/assets/v2/pixel/raid/';
    const M = await fetch(base + 'manifest.json' + (opts.ver || '')).then(r => r.json());
    const imgs = {}, need = new Set();
    opts.team.forEach(id => { const h = M.heroes[id]; Object.values(h.anims).forEach(a => need.add(a.src)); need.add(h.vfx.src); });
    Object.values(M.fx).forEach(f => need.add(f.src)); Object.values(M.mobs || {}).forEach(k => Object.values(k).forEach(a => need.add(a.src))); Object.values(M.boss).forEach(c => { if (c.src) need.add(c.src); });
    need.add(M.stage.far.src); need.add(M.stage.ground.src); Object.values(M.stage.props).forEach(p => need.add(p.src));
    await Promise.all([...need].map(s => loadImg(base + s + (opts.ver || '')).then(i => imgs[s] = i)));
    // each hero's fighting move (js/raidstage reads the parts of the Pixel Lab effect: what flies, what lands)
    const FB = opts.fightBase || '/assets/v2/pixel/fight/', FM = {};
    await Promise.all(opts.team.map(id => fetch(FB + id + '/manifest.json' + (opts.ver || '')).then(r => r.ok ? r.json() : null).then(m => {
      if (!m) return; FM[id] = m;
      return Promise.all(m.clips.flatMap(c => c.sheets.map(s => loadImg(FB + id + '/' + s.file + (opts.ver || '')).then(i => { imgs['F:' + id + '/' + s.file] = i; }))));
    }).catch(() => { delete FM[id]; })));

    canvas.width = W; canvas.height = H; const g = canvas.getContext('2d'); g.imageSmoothingEnabled = false;
    const hg = hud.getContext('2d'); let HS = 3;
    function fit() { const cssW = canvas.clientWidth || W; HS = Math.max(2, Math.round(cssW / W * (window.devicePixelRatio || 1))); hud.width = W * HS; hud.height = H * HS; }
    fit(); window.addEventListener('resize', fit);

    const S = { speed: 1, calm: false, cam: 0, shake: 0, zoom: 1, zx: W / 2, zy: H / 2, t: 0, slow: 1, dark: 0, partyX: -60, boss: null, bossBar: null,
      fx: [], nums: [], banner: null, props: [], won: false, lost: false, moves: [], mobs: [] };
    const heroes = opts.team.map((id, i) => ({ id, def: M.heroes[id], slot: i, anim: 'idle', at: 0, ox: 0, oy: 0, flash: 0, down: false, hold: false, hp: 1, max: 1, hop: 0 }));
    const hero = id => heroes.find(h => h.id === id);
    const hx = h => S.partyX - h.slot * GAP + h.ox, hy = h => FEET + (h.slot % 2 ? 3 : 0) + h.oy;
    const roomX = i => ROOM0 + i * ROOM_STEP, arenaX = n => ROOM0 + (n - 1) * ROOM_STEP + ARENA_AFTER;
    let nRooms = (opts.rooms || []).length || 3;
    // scenery along the quay: a fixed list, so the dock looks the same every time
    const DECOR = ['post', 'crates', 'lamp', 'barrel', 'cart', 'column', 'anchor', 'sacks', 'brazier', 'stall', 'jars', 'bollard', 'boat', 'ladder', 'lion', 'shields', 'post', 'crane', 'barrel', 'lamp', 'crates', 'bollard', 'jars', 'brazier', 'post'];
    const roomProps = (opts.rooms || []).map((n, i) => ({ n, x: roomX(i) + 86 }));
    DECOR.forEach((n, i) => { const x = 40 + i * 118 + (i * 53 % 37); if (x > arenaX(nRooms) + 40 || roomProps.some(r => Math.abs(r.x - x) < 90)) return; S.props.push({ n, x }); });
    roomProps.forEach(r => { if (M.stage.props[r.n]) S.props.push(r); });
    const snd = (n, o) => opts.onSound && opts.onSound(n, o);

    // ---------------------------------------------------------------- time
    let last = performance.now(), dead = false; const waits = [];
    const wait = ms => new Promise(ok => waits.push({ left: ms, ok }));
    function tick(now) {
      if (dead) return; let dt = Math.min(50, now - last); last = now; dt *= S.speed * S.slow; S.t += dt;
      for (let i = waits.length - 1; i >= 0; i--) { waits[i].left -= dt; if (waits[i].left <= 0) { waits[i].ok(); waits.splice(i, 1); } }
      heroes.forEach(h => { h.at += dt; if (h.flash > 0) h.flash -= dt; });
      if (S.boss) { S.boss.at += dt; if (S.boss.flash > 0) S.boss.flash -= dt; }
      S.moves.forEach(m => m.at += dt); S.moves = S.moves.filter(m => m.at < m.len);
      S.mobs.forEach(m => { m.at += dt; if (m.flash > 0) m.flash -= dt; if (m.dead) m.gone += dt; }); S.mobs = S.mobs.filter(m => !m.dead || m.gone < 1400);
      S.fx.forEach(f => f.at += dt); S.fx = S.fx.filter(f => f.loop ? !f.done : f.at < f.def.n / f.def.fps * 1000);
      S.nums.forEach(n => n.at += dt); S.nums = S.nums.filter(n => n.at < n.life);
      if (S.banner) { S.banner.at += dt; if (S.banner.at > S.banner.life) S.banner = null; }
      if (S.shake > 0) S.shake = Math.max(0, S.shake - dt * 0.02);
      draw(); requestAnimationFrame(tick);
    }
    // move a value over time (eased), in stage time
    function tween(obj, key, to, ms, ease) { const from = obj[key], t0 = S.t; ease = ease || (x => x * x * (3 - 2 * x));
      return new Promise(ok => { (function step() { const k = Math.min(1, (S.t - t0) / ms); obj[key] = from + (to - from) * ease(k); if (k < 1 && !dead) requestAnimationFrame(step); else ok(); })(); }); }

    // ---------------------------------------------------------------- helpers the choreography uses
    function setAnim(h, name, hold) { if (!h.def.anims[name]) name = name === 'ko' ? 'hurt' : 'idle'; if (!h.def.anims[name]) name = 'idle'; h.anim = name; h.at = 0; h.hold = !!hold; }
    function animMs(h, name) { const a = h.def.anims[name] || h.def.anims.idle; return a.n / a.fps * 1000; }
    function addFx(name, x, y, o) { const def = M.fx[name]; if (!def) return null; const f = Object.assign({ def, img: imgs[def.src], x, y, at: 0, scale: 1, flip: false, front: true }, o || {}); S.fx.push(f); return f; }
    function heroFx(h, tx) { // the hero's own effect from the asset kit, placed the way its maker says
      const v = h.def.vfx, x = hx(h), y = hy(h); let px = x, py = y, ax = v.w / 2, ay = v.h;
      if (v.anchor === 'center') { ay = v.h / 2; py = y - 24; }
      if (v.place === 'line') { ax = 12; px = x + 10; }
      if (v.place === 'front') px = x + 22;
      if (v.place === 'between') px = (x + tx) / 2;
      if (v.place === 'enemy') { px = tx; py = FEET - 110; }
      if (v.place === 'arc') { ax = 20; px = x + 8; py = y - 30; }
      const f = { def: { src: v.src, w: v.w, h: v.h, n: v.n, fps: v.fps, cols: v.cols, ax, ay }, img: imgs[v.src], x: px, y: py, at: 0, scale: 1.3, front: true }; S.fx.push(f); return f;
    }
    function num(x, y, text, color, big) { S.nums.push({ x: x + (Math.random() * 10 - 5), y, text: String(text), color, big, at: 0, life: big ? 1100 : 850 }); }
    function banner(text, sub, color, life) { if (opts.noBanners) return; S.banner = { text, sub, color: color || '#ffe9a8', at: 0, life: life || 1500 }; }
    function shake(n) { if (!S.calm) S.shake = Math.max(S.shake, n); }
    async function hitStop(ms) { if (S.calm) return; const s = S.slow; S.slow = 0.05; await new Promise(r => setTimeout(r, ms / S.speed)); S.slow = s; }
    const bossAt = () => ({ x: S.boss.x + S.boss.ox, y: S.boss.y + S.boss.oy });
    const bossPoint = () => { const b = bossAt(); return { x: b.x - 75 + Math.random() * 85, y: b.y - 105 - Math.random() * 85 }; };
    const bossAnim = n => { const b = S.boss; if (b && M.boss[n]) { b.anim = n; b.at = 0; } };
    // The fighting move's effect, from the hero to the target. Its parts are drawn as the effect's maker placed them,
    // at half size, and the flying and landing parts are spread out so the throw ends on the target however far away
    // it is. Returns the ms until it lands, or 0 when this hero has no fighting move yet.
    const FSC = 0.5, FSP = opts.fxScale || 0.7;   // the hero-side part at body size, what flies and lands a bit bigger so it reads
    function fightFx(h, tx, ty) {
      const m = FM[h.id]; if (!m) return 0;
      const at = (c, k) => c.moves ? c.moves[Math.max(0, Math.min(k, c.moves.length - 1))] : { x: 0, y: 0 };
      const cx = (c, k) => c.offset.x + c.frame.w / 2 + at(c, k).x, cy = (c, k) => c.offset.y + c.frame.h / 2 + at(c, k).y;
      const imp = m.clips.filter(c => c.role === 'impact').sort((a, b) => a.start_frame - b.start_frame);
      const proj = m.clips.filter(c => c.role === 'projectile' && !/^part-comet/.test(c.name));
      let reach, reachY, hitF;
      if (imp.length) { reach = cx(imp[0], 0); reachY = cy(imp[0], 0); hitF = imp[0].start_frame; }
      else if (proj.length) { const p = proj.reduce((a, c) => cx(c, c.frames - 1) > cx(a, a.frames - 1) ? c : a); reach = cx(p, p.frames - 1); reachY = cy(p, p.frames - 1); hitF = p.start_frame + p.frames - 1; }
      else return 0;
      if (reach < 8) return 0;
      const x0 = hx(h) + 6, y0 = hy(h);
      S.moves.push({ m, id: h.id, x0, y0, reach, kx: Math.max(0.35, (tx - x0) / (reach * FSP)), dy: (ty - y0) - reachY * FSP, at: 0, len: m.frames / m.fps * 1000 + 60 });
      return hitF / m.fps * 1000;
    }
    function drawMove(mv, front) {
      const m = mv.m, f = Math.floor(mv.at / 1000 * m.fps), cam = Math.round(S.cam);
      m.clips.forEach(c => {
        if ((c.depth === 'behind') === front) return;
        const k = f - c.start_frame; if (k < 0 || k >= c.frames) return;
        const sh = c.sheets.find(s => k >= s.first_frame && k < s.first_frame + s.frames); if (!sh) return;
        const img = imgs['F:' + mv.id + '/' + sh.file]; if (!img) return;
        const kk = k - sh.first_frame, w = c.frame.w, hh = c.frame.h, mvk = c.moves ? c.moves[Math.min(k, c.moves.length - 1)] : { x: 0, y: 0 };
        const lx = c.offset.x + w / 2 + mvk.x, ly = c.offset.y + hh / 2 + mvk.y;
        let X, Y, sc = c.role === 'cast' ? FSC : FSP;
        if (c.role === 'cast') { X = mv.x0 + lx * FSC; Y = mv.y0 + ly * FSC; }
        else { const p = Math.max(0, Math.min(1, lx / mv.reach)); X = mv.x0 + lx * FSP * mv.kx; Y = mv.y0 + ly * FSP + mv.dy * p; }
        g.drawImage(img, (kk % sh.columns) * w, Math.floor(kk / sh.columns) * hh, w, hh, Math.round(X - w * sc / 2 - cam), Math.round(Y - hh * sc / 2), Math.round(w * sc), Math.round(hh * sc));
      });
    }
    // small enemies on the way to the boss
    const mob = id => S.mobs.find(m => m.id === id);
    const mobDef = (m, a) => (M.mobs[m.kind] || {})[a] || M.mobs[m.kind].walk;
    function mobAnim(m, a) { m.anim = a; m.at = 0; }

    // ---------------------------------------------------------------- one event at a time
    const P = {
      async start(e) { e.team.forEach(t => { const h = hero(t.id); h.hp = h.max = t.hp; }); S.partyX = -40; S.cam = 0; heroes.forEach(h => setAnim(h, 'walk'));
        await tween(S, 'partyX', LEAD, 1900, x => x); heroes.forEach(h => setAnim(h, 'idle')); await wait(500); },
      async walk(e) { const to = e.to === 'boss' ? arenaX(nRooms) : roomX(e.i), dist = to - S.partyX, ms = dist / (opts.walkSpeed || 0.11);
        heroes.forEach(h => { if (!h.down) setAnim(h, 'walk'); });
        await Promise.all([tween(S, 'partyX', to, ms, x => x), tween(S, 'cam', to - LEAD, ms, x => x)]);
        heroes.forEach(h => { if (!h.down) setAnim(h, 'idle'); }); await wait(200); },
      async room(e) { nRooms = Math.max(nRooms, e.i + 1); await wait(350); },
      async pick() { await wait(500); },
      async room_result(e) {
        if (e.ok) { snd('confirm'); heroes.forEach((h, i) => { h.hop = 1; addFx('heal', hx(h), hy(h) - 8); }); banner('It worked', 'The big one starts weaker', '#9df0b4', 1300); await wait(1200); }
        else { snd('hit'); shake(5); e.hurt.forEach(u => { const h = hero(u.who); h.hp = u.hp; h.flash = 260; setAnim(h, 'hurt'); num(hx(h), hy(h) - 58, '-' + u.dmg, '#ff8a80'); });
          addFx('splash', S.partyX + 60, FEET + 2); await wait(700); heroes.forEach(h => setAnim(h, 'idle')); await wait(500); } },
      async ability(e) { const h = hero(e.who); if (!h) return; snd('rare'); banner(h.def.name.split(' ').slice(-1)[0] === h.def.name ? h.def.name : h.def.name, e.move, RAR[h.def.rarity], 1500);
        setAnim(h, 'attack'); const tx = S.boss ? bossAt().x - 70 : hx(h) + 110; heroFx(h, tx);
        if (e.hurt) e.hurt.forEach(u => { const x = hero(u.who); x.hp = u.hp; x.flash = 260; num(hx(x), hy(x) - 58, '-' + u.dmg, '#ff8a80'); });
        await wait(Math.max(900, animMs(h, 'attack'))); setAnim(h, 'idle'); await wait(350); },
      async boss_enter(e) {
        const ax = arenaX(nRooms); S.boss = { x: ax + BOSS_DX, y: FEET + 14, ox: 0, oy: 250, anim: 'idle', at: 0, flash: 0, hp: e.bossHp, max: e.bossHp, shown: e.bossHp, fast: 1 };
        snd('splash'); shake(7); for (let i = 0; i < 4; i++) addFx('splash', S.boss.x - 100 + i * 60, GROUND_Y + 6, { front: false, scale: 1.7 });
        await wait(350); snd('raid_rise'); await tween(S.boss, 'oy', 0, 1700, x => 1 - Math.pow(1 - x, 3)); shake(12); bossAnim('roar'); snd('raid_roar');
        for (let i = 0; i < 4; i++) addFx('splash', S.boss.x - 110 + i * 70, GROUND_Y + 4, { front: false, scale: 2 });
        S.bossBar = true; banner(opts.bossName || 'The Boss', opts.bossSub || '', '#7ff5e6', 2200); await wait(1900); bossAnim('idle'); },
      async round(e) { S.roundN = e.n; await wait(120); },
      async attack(e) {
        const h = hero(e.who), b = S.boss, a = h.def.anims.attack, total = animMs(h, 'attack'), quick = e.second ? 0.6 : 1;
        if (e.sig) banner(h.def.name, h.def.move, RAR[h.def.rarity], 1200);
        setAnim(h, 'attack'); tween(h, 'ox', 14, total * 0.45 * quick);
        const p = bossPoint(), last = e.bossHp <= 0, hitMs = e.second ? 0 : fightFx(h, p.x, p.y);
        if (!hitMs && (e.sig || (e.crit && !e.second && !h.def.full))) heroFx(h, bossAt().x - 70);
        await wait(hitMs ? Math.max(hitMs, total * 0.3) : total * 0.62 * quick);
        addFx(e.crit || last ? 'crit' : 'hit', p.x, p.y, { scale: e.crit || last ? 2.4 : 1.6 }); b.flash = 150; b.hp = e.bossHp; b.ox = 5; tween(b, 'ox', 0, 220);
        num(p.x, p.y - 12, e.dmg, e.crit ? '#ffd24a' : e.fury ? '#ff9d5c' : '#ffffff', e.crit); snd('hit', { vol: e.crit ? 1 : 0.7 });
        if (last) { shake(10); if (!S.calm) { S.slow = 0.25; S.zoom = 1.12; S.zx = p.x - S.cam; S.zy = p.y; } await new Promise(r => setTimeout(r, 900)); S.slow = 1; }
        else if (e.crit) { shake(6); await hitStop(110); } else await hitStop(45);
        await wait(hitMs ? 260 : total * 0.38 * quick); tween(h, 'ox', 0, 160); setAnim(h, 'idle'); await wait(e.second ? 80 : 160); },
      // a wave of small enemies comes down the dock to meet the team
      async mobs(e) {
        const front = S.partyX + 120;
        e.list.forEach((q, i) => S.mobs.push({ id: q.id, kind: q.kind, x: front + 260 + i * 46, y: FEET + (i % 2 ? 3 : 0), anim: 'walk', at: i * 90, hp: q.hp, max: q.hp, flash: 0, dead: false, gone: 0 }));
        await Promise.all(e.list.map((q, i) => tween(mob(q.id), 'x', front + i * 40, 1500, x => x)));
        e.list.forEach(q => mobAnim(mob(q.id), 'stand')); await wait(150); },
      // a hero's fighting move at one small enemy
      async hit(e) {
        const h = hero(e.who), m = mob(e.target); if (!h || !m) return;
        setAnim(h, 'attack'); const total = animMs(h, 'attack'), hitMs = fightFx(h, m.x, m.y - 24);
        await wait(hitMs || total * 0.6);
        if (!hitMs) addFx('hit', m.x, m.y - 26, { scale: 1.2 });
        m.flash = 160; m.hp = Math.max(0, m.hp - e.dmg); snd('hit', { vol: 0.6 });
        num(m.x, m.y - 50, e.dmg, e.crit ? '#ffd24a' : '#ffffff', e.crit); if (e.crit) shake(4);
        if (m.hp <= 0) { m.dead = true; tween(m, 'x', m.x + 14, 300); } else tween(m, 'x', m.x + 6, 120);
        await wait(e.fast ? 220 : 420); setAnim(h, 'idle'); },
      // a small enemy jabs the hero in front
      async mob_attack(e) {
        const m = mob(e.id), h = hero(e.who); if (!m || !h || m.dead) return;
        const x = m.x; await tween(m, 'x', x - 18, 140, k => k * k); h.flash = 220; setAnim(h, 'hurt'); h.hp = e.hp; snd('hit', { vol: 0.5 });
        addFx('hit', hx(h) + 8, hy(h) - 30, { scale: 0.9 }); num(hx(h), hy(h) - 60, '-' + e.dmg, '#ff8a80');
        await tween(m, 'x', x, 220); await wait(200); setAnim(h, 'idle'); },
      async boss_windup() { const b = S.boss; snd('deny'); banner('RAMMING SPEED', 'It is winding up. Shield now!', '#ff6b6b', 1900);
        if (!S.calm) { S.zx = b.x - S.cam - 70; S.zy = FEET - 110; tween(S, 'zoom', 1.1, 500); }
        bossAnim('roar'); snd('raid_roar', { rate: 0.85 }); addFx('charge', b.x - 80, b.y - 185, { scale: 2.4 }); tween(b, 'ox', 30, 900); b.tremble = true; shake(5); await wait(1100); addFx('charge', b.x - 50, b.y - 185, { scale: 2.8 }); await wait(700);
        if (!S.calm) tween(S, 'zoom', 1, 300); },
      async boss_attack(e) {
        const b = S.boss; b.tremble = false; bossAnim(e.big ? 'bite' : e.move === 'volley' ? 'roar' : 'rake');
        const targets = e.hits.map(u => ({ u, h: hero(u.who) }));
        if (e.big) { await tween(b, 'ox', -150, 260, x => x * x); snd('raid_ram'); shake(18); addFx('slam', S.partyX - 60, FEET + 6, { scale: 2.2 }); addFx('splash', S.partyX + 30, FEET, { scale: 1.8 }); addFx('splash', S.partyX - 90, FEET, { scale: 1.8 }); }
        else if (e.move === 'volley') {
          // The legion on the wreck's deck looses a volley: a flash at the deck where it leaves, then one rain of
          // arrows per target, mirrored so it comes from the boss's side, landing on that hero (the sprite's anchor is
          // where the arrows hit). Damage shows when they land, about 0.75 s in.
          snd('raid_volley'); addFx('hit', b.x - 60, b.y - 150, { scale: 1.4 }); addFx('hit', b.x - 20, b.y - 175, { scale: 1.1 }); await wait(260);
          targets.forEach(t => addFx('volley', hx(t.h), FEET + 2, { scale: 1.6, flip: true })); await wait(760); }
        else { snd('raid_claw'); await wait(330); await tween(b, 'ox', -62, 180, x => x * x); }
        snd('hit', { vol: 1 }); if (!e.big) shake(e.move === 'rake' ? 8 : 5);
        targets.forEach(({ u, h }) => {
          if (u.miss) { num(hx(h), hy(h) - 60, 'MISS', '#c9d3ff'); const l = hero('lola'); if (l) heroFx(l, hx(h)); return; }
          h.hp = u.hp; h.flash = 280; setAnim(h, 'hurt'); if (e.big || e.move === 'rake') addFx('claw', hx(h) + 6, hy(h) - 30, { flip: true, scale: e.big ? 2.6 : 2.2 });
          if (e.shielded) addFx('shield', hx(h), hy(h) - 26, { scale: 1.5 });
          num(hx(h), hy(h) - 60, '-' + u.dmg, '#ff8a80', e.big); });
        if (e.brace && hero('kevin') && !hero('kevin').down) heroFx(hero('kevin'), 0);
        await hitStop(e.big ? 160 : 70); await wait(450);
        targets.forEach(({ u, h }) => { if (u.miss) return; if (u.ko) { h.down = true; setAnim(h, 'ko', true); addFx('crit', hx(h), hy(h) - 30, { scale: 1.6 }); shake(6); snd('raid_ko'); } else setAnim(h, 'idle'); });
        await tween(b, 'ox', 0, e.big ? 700 : 320); bossAnim('idle'); await wait(300); },
      async revive(e) { const by = hero(e.by); snd('levelup'); banner(by.def.name, e.move, RAR[by.def.rarity], 1900); setAnim(by, 'attack'); heroFx(by, 0); await wait(700);
        e.who.forEach(w => { const h = hero(w.id); h.down = false; h.hp = w.hp; setAnim(h, 'idle'); h.hop = 1; addFx('heal', hx(h), hy(h) - 8); num(hx(h), hy(h) - 60, '+' + w.hp, '#9df0b4'); });
        await wait(1300); setAnim(by, by.down ? 'ko' : 'idle', by.down); },
      async boss_phase() { const b = S.boss; snd('rare'); shake(8); b.flash = 160; b.fast = 1.7; b.angry = true; bossAnim('roar'); snd('raid_roar', { rate: 1.15 }); addFx('charge', b.x - 70, b.y - 180, { scale: 3 }); addFx('charge', b.x + 10, b.y - 120, { scale: 2 }); banner('The eagle is glowing', 'It hits harder now', '#7ff5e6', 1800); await wait(1500); bossAnim('idle'); },
      async potion(e) { snd('confirm'); if (e.id === 'heal') e.heals.forEach(u => { const h = hero(u.who); h.hp = u.hp; h.hop = 1; addFx('heal', hx(h), hy(h) - 8); if (u.amount) num(hx(h), hy(h) - 60, '+' + u.amount, '#9df0b4'); });
        if (e.id === 'shield') heroes.filter(h => !h.down).forEach(h => addFx('shield', hx(h), hy(h) - 26, { scale: 1.5 }));
        if (e.id === 'fury') heroes.filter(h => !h.down).forEach(h => { h.hop = 1; addFx('crit', hx(h), hy(h) - 40, { scale: 0.7 }); });
        banner({ heal: 'Healing Draught', shield: 'Ironskin Draught', fury: 'Fury Draught' }[e.id], '', '#9df0b4', 1000); await wait(800); },
      async end(e) {
        const b = S.boss;
        if (e.win) { S.won = true; tween(S, 'zoom', 1, 500); b.tremble = true; shake(8); snd('splash');
          bossAnim('die'); snd('raid_bossdie'); for (let i = 0; i < 6; i++) { addFx('splash', b.x - 100 + i * 40, GROUND_Y + 6, { front: false, scale: 1.8 }); addFx(i % 2 ? 'crit' : 'hit', b.x - 80 + (i * 37 % 100), b.y - 80 - (i * 53 % 110), { scale: 2.2 }); shake(6); await wait(260); } b.tremble = false; await wait(500);
          S.bossBar = false; await tween(b, 'oy', 260, 2400, x => x * x); S.boss = null; snd('win');
          heroes.forEach(h => { if (!h.down) h.cheer = true; }); banner('RAID CLEAR', opts.bossName + ' is back under the river', '#ffe9a8', 4000); await wait(2600); }
        else { S.lost = true; tween(S, 'dark', 0.45, 900); banner(e.timeout ? 'OUT OF TIME' : 'WASHED OUT', 'The team is back up the dock, coughing', '#ff8a80', 4000); await wait(2400); } }
    };

    // ---------------------------------------------------------------- drawing
    function frameOf(def, at, hold, fpsMul) { let f = Math.floor(at / 1000 * def.fps * (fpsMul || 1)); return hold ? Math.min(def.n - 1, f) : f % def.n; }
    function sprite(img, def, f, x, y, o) { const cols = def.cols || def.n, sx = (f % cols) * def.w, sy = Math.floor(f / cols) * def.h, sc = (o && o.scale) || 1;
      const dx = Math.round(x - def.ax * sc), dy = Math.round(y - def.ay * sc);
      if (o && o.flip) { g.save(); g.translate(Math.round(x), 0); g.scale(-1, 1); g.drawImage(img, sx, sy, def.w, def.h, Math.round(-def.ax * sc), dy, def.w * sc, def.h * sc); g.restore(); }
      else g.drawImage(img, sx, sy, def.w, def.h, dx, dy, def.w * sc, def.h * sc); }
    const tmp = document.createElement('canvas'), tg = tmp.getContext('2d');
    function white(img, def, f, x, y, o) { // the same frame in solid white: the classic hit flash, made from the sprite's own pixels
      const cols = def.cols || def.n; tmp.width = def.w; tmp.height = def.h; tg.clearRect(0, 0, def.w, def.h); tg.globalCompositeOperation = 'source-over';
      tg.drawImage(img, (f % cols) * def.w, Math.floor(f / cols) * def.h, def.w, def.h, 0, 0, def.w, def.h); tg.globalCompositeOperation = 'source-in'; tg.fillStyle = (o && o.color) || '#fff'; tg.fillRect(0, 0, def.w, def.h);
      g.globalAlpha = (o && o.alpha) || 0.85; g.drawImage(tmp, Math.round(x - def.ax), Math.round(y - def.ay)); g.globalAlpha = 1; }

    function draw() {
      const cam = Math.round(S.cam), far = M.stage.far, gr = M.stage.ground;
      g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H); g.save();
      const sx = S.shake ? Math.round((Math.random() - 0.5) * S.shake) : 0, sy = S.shake ? Math.round((Math.random() - 0.5) * S.shake * 0.6) : 0;
      if (S.zoom !== 1) { g.translate(S.zx, S.zy); g.scale(S.zoom, S.zoom); g.translate(-S.zx, -S.zy); }
      g.translate(sx, sy);
      // far bank and river: scrolls slowly, so the far shore feels far
      const fx0 = -Math.min(far.w - W, Math.round(cam * 0.075)); g.drawImage(imgs[far.src], fx0, -FAR_OFF);
      // the boss is in the river, behind the quay
      if (S.boss) { const b = S.boss, def = M.boss[b.anim], f = frameOf(def, b.at, b.anim !== 'idle', b.anim === 'idle' ? b.fast : 1), tx = b.tremble ? Math.round(Math.sin(S.t / 22) * 1.5) : 0;
        S.fx.filter(q => !q.front).forEach(drawFx);
        sprite(imgs[def.src], def, f, b.x + b.ox + tx - cam, b.y + b.oy);
        if (b.flash > 0) white(imgs[def.src], def, f, b.x + b.ox + tx - cam, b.y + b.oy, { alpha: Math.min(0.3, b.flash / 300) });
        else if (b.angry) white(imgs[def.src], def, f, b.x + b.ox + tx - cam, b.y + b.oy, { color: '#35e0cf', alpha: 0.10 + 0.08 * Math.sin(S.t / 180) }); }
      // the quay
      const gy = GROUND_Y - gr.top; for (let x = -(cam % gr.w) - gr.w; x < W + gr.w; x += gr.w) g.drawImage(imgs[gr.src], x, gy);
      // things standing on the quay
      S.props.forEach(p => { const d = M.stage.props[p.n], x = Math.round(p.x - cam - d.w / 2); if (x > W || x + d.w < 0) return; g.drawImage(imgs[d.src], x, GROUND_Y + 3 - d.h); });
      S.moves.forEach(mv => drawMove(mv, false));
      // small enemies, facing the team
      S.mobs.forEach(m => { const a = m.anim === 'stand' ? 'walk' : m.anim, def = mobDef(m, a), f = m.anim === 'stand' ? 0 : frameOf(def, m.at, a !== 'walk'), x = m.x - cam;
        if (m.dead && m.gone > 900) g.globalAlpha = Math.max(0, 1 - (m.gone - 900) / 500);
        if (m.dead) { const k = Math.min(1, m.gone / 260); g.save(); g.translate(Math.round(x - 14 * k), Math.round(m.y - 6 * k)); g.rotate(Math.PI / 2 * k); sprite(imgs[def.src], def, 0, 0, 0); g.restore(); g.globalAlpha = 1; return; }
        sprite(imgs[def.src], def, f, x, m.y); if (m.flash > 0) white(imgs[def.src], def, f, x, m.y, { alpha: Math.min(0.85, m.flash / 200) }); g.globalAlpha = 1; });
      // heroes, back of the line first
      heroes.slice().sort((a, b) => hy(a) - hy(b)).forEach(h => { const def = h.def.anims[h.anim] || h.def.anims.idle, f = frameOf(def, h.at, h.hold || h.anim === 'attack' || h.anim === 'hurt');
        let y = hy(h); if (h.hop > 0) { y -= Math.round(Math.sin(h.hop * Math.PI) * 7); h.hop = Math.max(0, h.hop - 0.06 * S.speed); } if (h.cheer) y -= Math.round(Math.abs(Math.sin(S.t / 170 + h.slot)) * 9);
        const x = hx(h) - cam;
        if (h.down && !h.def.anims.ko) { // no death clip for this hero yet: the standing sprite laid flat on the stones
          h.fall = Math.min(1, (h.fall || 0) + 0.07 * S.speed); g.save(); g.translate(x + 16 * h.fall, y - 10 * h.fall); g.rotate(-Math.PI / 2 * h.fall); sprite(imgs[def.src], def, 0, 0, 0); g.restore(); return; }
        h.fall = 0; sprite(imgs[def.src], def, f, x, y); if (h.flash > 0) white(imgs[def.src], def, f, x, y, { alpha: Math.min(0.85, h.flash / 200) }); });
      S.fx.filter(q => q.front).forEach(drawFx); S.moves.forEach(mv => drawMove(mv, true));
      if (S.dark) { g.fillStyle = 'rgba(8,10,24,' + S.dark + ')'; g.fillRect(-20, -20, W + 40, H + 40); }
      g.restore(); drawHud(cam);
    }
    function drawFx(f) { const fr = Math.floor(f.at / 1000 * f.def.fps); if (fr >= f.def.n) return; sprite(f.img, f.def, fr, f.x - Math.round(S.cam), f.y, f); }

    function drawHud(cam) {
      const s = HS; hg.setTransform(1, 0, 0, 1, 0, 0); hg.clearRect(0, 0, hud.width, hud.height); hg.textAlign = 'center'; hg.lineJoin = 'round';
      const bar = (x, y, w, h, k, col) => { hg.fillStyle = 'rgba(10,12,26,.85)'; hg.fillRect((x - 1) * s, (y - 1) * s, (w + 2) * s, (h + 2) * s); hg.fillStyle = '#2a2f45'; hg.fillRect(x * s, y * s, w * s, h * s); hg.fillStyle = col; hg.fillRect(x * s, y * s, Math.max(0, w * k) * s, h * s); };
      heroes.forEach(h => { if (h.max <= 1) return; const x = hx(h) - cam, y = hy(h) - 66 - (h.slot % 2 ? 0 : 5), k = h.hp / h.max; bar(x - 13, y, 26, 3, k, h.down ? '#555' : k > 0.5 ? '#5fe08a' : k > 0.25 ? '#ffc04a' : '#ff5d5d'); });
      S.mobs.forEach(m => { if (m.dead) return; bar(m.x - cam - 11, m.y - 52, 22, 2, m.hp / m.max, '#e2574c'); });
      if (S.boss && S.bossBar) { const b = S.boss; b.shown += (b.hp - b.shown) * 0.12; bar(W / 2 - 110, 12, 220, 6, b.shown / b.max, '#e2574c'); hg.font = `${7 * s}px "Lilita One", sans-serif`; hg.lineWidth = 3 * s / 2; hg.strokeStyle = '#0b0d1c'; hg.fillStyle = '#fff';
        const t = (opts.bossName || 'Boss') + '   ' + Math.max(0, Math.round(b.hp)) + ' / ' + b.max; hg.strokeText(t, W / 2 * s, 30 * s); hg.fillText(t, W / 2 * s, 30 * s); }
      S.nums.forEach(n => { const k = n.at / n.life, y = n.y - 22 * (1 - Math.pow(1 - k, 2)), pop = n.at < 120 ? 1 + (1 - n.at / 120) * 0.6 : 1, px = (n.big ? 13 : 9) * pop;
        hg.globalAlpha = k > 0.75 ? (1 - k) * 4 : 1; hg.font = `${px * s}px "Lilita One", sans-serif`; hg.lineWidth = 2.5 * s; hg.strokeStyle = '#0b0d1c'; hg.fillStyle = n.color; hg.strokeText(n.text, (n.x - cam) * s, y * s); hg.fillText(n.text, (n.x - cam) * s, y * s); hg.globalAlpha = 1; });
      if (S.banner) { const b = S.banner, a = Math.min(1, b.at / 160) * Math.min(1, (b.life - b.at) / 260), slide = (1 - Math.min(1, b.at / 200)) * 30; hg.globalAlpha = a;
        hg.fillStyle = 'rgba(8,10,24,.72)'; hg.fillRect(0, 52 * s, hud.width, (b.sub ? 34 : 24) * s);
        hg.font = `${15 * s}px "Lilita One", sans-serif`; hg.lineWidth = 3 * s; hg.strokeStyle = '#0b0d1c'; hg.fillStyle = b.color; hg.strokeText(b.text, (W / 2 - slide) * s, 70 * s); hg.fillText(b.text, (W / 2 - slide) * s, 70 * s);
        if (b.sub) { hg.font = `${8 * s}px "Nunito", sans-serif`; hg.fillStyle = '#e8ecff'; hg.fillText(b.sub, (W / 2 + slide) * s, 81 * s); } hg.globalAlpha = 1; }
    }

    requestAnimationFrame(tick);
    return {
      manifest: M, heroes,
      get speed() { return S.speed; }, set speed(v) { S.speed = v; },
      get calm() { return S.calm; }, set calm(v) { S.calm = v; },
      async play(e) { const fn = P[e.t]; if (fn) await fn(e); },
      stop() { dead = true; waits.forEach(w => w.ok()); }
    };
  }
  root.RaidStage = { create, W, H };
})(window);
