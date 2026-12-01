/* The Fortune Engine: rendering, DragonBones animation, UI. */
(function () {
  'use strict';
  var E = window.FortuneEngine, SYM = E.SYMBOLS, IDX = E.IDX, LINES = E.LINES, BETS = E.BETS;
  var engine = new E();
  var Q = new URLSearchParams(location.search);
  var $ = function (id) { return document.getElementById(id); };
  var fmt = function (n) { return Math.round(n).toLocaleString('en-US'); };
  var rnd = function (a) { return a[Math.floor(Math.random() * a.length)]; };
  var state = { balance: 5000, betIdx: 5, pot: E.JACKPOT_SEED, spinning: false, auto: false, force: Q.get('force'), loot: {}, presenting: null, lastAct: Date.now() };

  /* ---------------- Smudge's lines ---------------- */
  var LINES_TXT = {
    win: ["Shiny! Mine! I mean yours! Mostly yours!", "Look at that! Tobias never won anything in three hundred years!", "Gold! Real gold! Quick, stuff it in my hood!",
      "The Engine coughed up treasure! Nobody touch it, it's still warm!", "Ha! I knew that lever liked you better than me!", "A win! I'm putting this one in the ledger in big letters!"],
    big: ["BIG WIN! I'm doing a little dance and you can't stop me!", "My whiskers are vibrating! That's SO much gold!", "Bring a bigger bag! Bring two bags! I'll carry one in my hood!",
      "We're rich! Okay, rich-ish! Rich for an otter!"],
    jackpot: ["THE GOLDEN OTTER! That's my cousin! I've never been prouder!", "JACKPOT! Tobias, if you can hear me, I'm rich now and you're not!", "THE POT! THE WHOLE POT! I'm going to cry into a pile of coins!"],
    lose: ["Rude. The Engine ate it and didn't even burp.", "Hey! That was perfectly good gold!", "I swear that teaspoon winked at me. Again!", "It's warming up. Machines need a warm up. Right? RIGHT?",
      "Three hundred years guarding a ledger and THIS is how a machine treats me.", "Sock, sock, nothing. Classic sock behaviour.", "Okay. Okay! Pull it again. I'm not mad. I'm a little mad.",
      "The sandwich looked at me funny. I'm blaming the sandwich.", "Nothing! Not even a soggy scroll! The nerve of this thing!"],
    bonus: ["RIFT CRATES! Pick one! Pick the shiny one! They're ALL shiny!", "Three crates! One of them is ticking. That's normal. Probably!"],
    idle: ["Pull the lever! I'd do it myself, but my paws are too short.", "Feed it gold. It purrs when you feed it gold. It's weird. I love it.", "Psst. More gold lights more lines. More lines, more loot!",
      "I found this thing in the junk pile. Tobias said never touch it. So, you know. Touch it."],
    bet: ["Ooh, more lines! Look at them all glow!", "Bigger bet! Bigger shinies!"],
    max: ["All twenty lines! Big spender! I like you SO much!"],
    broke: ["Out of gold? Hang on, I'll check the couch cushions!"],
    refill: ["Found 2,000 gold in the couch! Don't ask whose couch."]
  };
  var lastSaid = {};
  var bubble = $('bubble'), bubbleTimer = 0;
  function say(kind) {
    var arr = LINES_TXT[kind], t;
    do { t = rnd(arr); } while (arr.length > 1 && t === lastSaid[kind]);
    lastSaid[kind] = t; bubble.textContent = t;
    bubble.classList.remove('pop'); void bubble.offsetWidth; bubble.classList.add('pop');
  }

  /* ---------------- Pixi ---------------- */
  var dpr = Math.min(window.devicePixelRatio || 1, 2);
  PIXI.utils.skipHello();
  var app = new PIXI.Application({ view: $('fx'), width: innerWidth, height: innerHeight, transparent: true, antialias: true, resolution: dpr, autoResize: true });
  var L = {};
  ['back', 'cab', 'reels', 'hl', 'lines', 'crew', 'lever', 'fx'].forEach(function (n) { L[n] = new PIXI.Container(); app.stage.addChild(L[n]); });

  var loader = PIXI.loader;
  loader.add('cabinet', 'assets/cabinet.png').add('coin', 'assets/coin.png')
    .add('ske', 'assets/db/FortuneEngine_ske.json').add('texj', 'assets/db/FortuneEngine_tex.json').add('texp', 'assets/db/FortuneEngine_tex.png');
  SYM.forEach(function (s) { loader.add('s_' + s.id, 'assets/' + s.img); });
  var R, symTex = [], factory, smudge, lever, runesCab, runesSmudge, cabinet;
  var geo = {};

  loader.load(function (_, res) {
    R = res;
    symTex = SYM.map(function (s) { return res['s_' + s.id].texture; });
    // The stock 5.7 Pixi clock multiplies elapsedMS by deltaTime, which plays animations too fast on
    // slower frame rates (30fps phones). Use real elapsed time instead.
    dragonBones.PixiFactory._clockHandler = function () { this._dragonBonesInstance.advanceTime(Math.min(PIXI.ticker.shared.elapsedMS, 100) * 0.001); };
    factory = dragonBones.PixiFactory.factory;
    factory.parseDragonBonesData(res.ske.data);
    factory.parseTextureAtlasData(res.texj.data, res.texp.texture.baseTexture);
    runesCab = factory.buildArmatureDisplay('Runes'); L.back.addChild(runesCab); runesCab.animation.play('pulse');
    runesSmudge = factory.buildArmatureDisplay('Runes'); L.crew.addChild(runesSmudge); runesSmudge.animation.play('pulse');
    smudge = factory.buildArmatureDisplay('Smudge'); L.crew.addChild(smudge); smudge.animation.play('idle');
    lever = factory.buildArmatureDisplay('Lever'); L.lever.addChild(lever); lever.animation.play('idle');
    [smudge, lever, runesCab].forEach(function (d) {
      d.addDBEventListener(dragonBones.EventObject.COMPLETE, function (ev) {
        var n = ev.animationState.name;
        if (d === smudge && n !== 'idle') d.animation.fadeIn('idle', 0.25);
        if (d === lever && n === 'pull') d.animation.fadeIn('idle', 0.1);
        if (d === runesCab && n === 'flare') d.animation.fadeIn('pulse', 0.3);
      }, null);
    });
    cabinet = new PIXI.Sprite(res.cabinet.texture); L.cab.addChild(cabinet);
    buildReels();
    layout();
    app.ticker.add(update);
    document.fonts && document.fonts.ready.then(layout);
    updateUI(); previewLines();
    document.body.classList.add('ready');
    window.FE_READY = true;
  });

  /* ---------------- layout ---------------- */
  function rect(el) { var r = el.getBoundingClientRect(); return { x: r.left - shake.x, y: r.top - shake.y, w: r.width, h: r.height }; }
  function layout() {
    if (!cabinet) return;
    app.renderer.resize(innerWidth, innerHeight);
    var mobile = matchMedia('(max-aspect-ratio:4/5), (max-width:640px)').matches;
    var c = rect($('cabinetAnchor'));
    cabinet.position.set(c.x, c.y); cabinet.width = c.w; cabinet.height = c.h;
    geo.cab = c;
    geo.win = { x: c.x + c.w * 104 / 652, y: c.y + c.h * 158 / 591, w: c.w * 447 / 652, h: c.h * 254 / 591 };
    geo.colW = geo.win.w / 5; geo.rowH = geo.win.h / 3;
    geo.symS = Math.min(geo.colW, geo.rowH) * 0.84;
    runesCab.position.set(c.x + c.w / 2, c.y + c.h * 0.98 - 116 * (c.w * 1.25 / 420));
    runesCab.scale.set(c.w * 1.25 / 420);
    // Smudge
    var s = rect($('smudgeAnchor'));
    var ss = Math.min(s.h * 0.78 / 330, s.w * (mobile ? 1.05 : 0.9) / 290);
    if (!mobile) { var bb = rect(bubble); ss = Math.min(ss, (s.y + s.h - (bb.y + bb.h) - 12) / 372); }
    smudge.scale.set(ss); smudge.position.set(s.x + s.w / 2, s.y + s.h - 10 * ss - (mobile ? 2 : 24));
    runesSmudge.scale.set(ss * 0.95); runesSmudge.position.set(smudge.x, smudge.y - 116 * ss * 0.95 + 20 * ss);
    // Lever: local bounds x[-122, 280], y[-371, 217]
    var la = rect($('leverAnchor')), ls, lx, ly;
    if (mobile) {
      ls = Math.min(la.h * 0.9 / 600, la.w / 330); lx = la.x + 122 * ls + Math.max(0, (la.w - 330 * ls) / 2); ly = la.y + la.h / 2 + 77 * ls;
    } else {
      var room = Math.max(60, innerWidth - (c.x + c.w) - 14);
      ls = Math.min(c.h * 0.62 / 588, room / 330); lx = c.x + c.w + 112 * ls; ly = c.y + c.h * 0.42 + 77 * ls;
    }
    lever.scale.set(ls); lever.position.set(lx, ly);
    var hit = $('leverHit').style;
    hit.left = (lx - 122 * ls) + 'px'; hit.top = (ly - 380 * ls) + 'px'; hit.width = (300 * ls) + 'px'; hit.height = (600 * ls) + 'px';
    var tag = document.querySelector('.tag').style;
    if (mobile) { tag.top = (rect($('bar')).y - 24) + 'px'; tag.bottom = 'auto'; } else { tag.top = ''; tag.bottom = ''; }
    layoutReels();
    drawLines(state.shownLines || [], state.shownMode || 'preview');
  }
  addEventListener('resize', function () { clearTimeout(layout.t); layout.t = setTimeout(layout, 60); });

  /* ---------------- reels ---------------- */
  var reels = [], reelMask, blurF = [];
  function buildReels() {
    reelMask = new PIXI.Graphics(); L.reels.addChild(reelMask);
    var init = engine.spinGrid().grid;
    for (var r = 0; r < 5; r++) {
      var cont = new PIXI.Container(); cont.mask = reelMask; L.reels.addChild(cont);
      var glow = new PIXI.Graphics(); cont.addChild(glow);
      var sprites = [];
      for (var i = 0; i < 5; i++) { var sp = new PIXI.Sprite(symTex[0]); sp.anchor.set(0.5); cont.addChild(sp); sprites.push(sp); }
      var bf = new PIXI.filters.BlurYFilter(0, 2); blurF.push(bf);
      reels.push({ c: cont, glow: glow, sprites: sprites, pos: 0, P0: 0, T: 0, cur: init[r].slice(), target: init[r].slice(), phase: 'idle', seed: r * 13, lastK: 0, pulse: [0, 0, 0], dim: false, tease: 0 });
    }
  }
  function layoutReels() {
    var w = geo.win; reelMask.clear(); reelMask.beginFill(0xffffff); reelMask.drawRect(w.x - 2, w.y - 2, w.w + 4, w.h + 4); reelMask.endFill();
  }
  function symAt(re, k) {
    if (k >= re.T && k <= re.T + 2) return re.target[k - re.T];
    if (k >= re.P0 && k <= re.P0 + 2) return re.cur[k - re.P0];
    var strip = engine.strips[re.c === reels[0].c ? 0 : reels.indexOf(re)], L2 = strip.length;
    return strip[(((k * 7 + re.seed) % L2) + L2) % L2];
  }
  var C1 = 1.70158 * 1.15, LIN = 0.72;
  var A = 1 / (LIN + (1 - LIN) / (C1 + 3));
  function g(u) {
    if (u <= 0) return 0; if (u >= 1) return 1;
    if (u < LIN) return A * u;
    var x = (u - LIN) / (1 - LIN), B = (1 - LIN) * A / (C1 + 3);
    return A * LIN + B * (1 + (C1 + 1) * Math.pow(x - 1, 3) + C1 * Math.pow(x - 1, 2));
  }
  function now() { return performance.now() / 1000; }
  function startReels(grid, onDone) {
    var t0 = now(), tease = 0, crates = 0;
    reels.forEach(function (re, r) {
      re.cur = re.target.slice(); re.P0 = Math.round(re.pos); re.pos = re.P0;
      re.target = grid[r].slice(); re.seed = Math.floor(Math.random() * 97);
      if (crates >= 2) tease += 0.9;
      re.tease = crates >= 2 ? 1 : 0;
      grid[r].forEach(function (s) { if (s === IDX.crate) crates++; });
      re.dur = 0.62 + r * 0.2 + tease;
      re.D = Math.round(16 * (re.dur + 0.3)) + 3;
      re.T = re.P0 - re.D; re.start = t0 + r * 0.07; re.phase = 'spin'; re.wind = 0.14;
    });
    state.onReelsDone = onDone;
  }
  function slam() {
    var t = now();
    reels.forEach(function (re, r) {
      if (re.phase !== 'spin') return;
      var u = (t - re.start - re.wind) / re.dur;
      if (u >= LIN) return;
      re.P0 = Math.floor(re.pos); re.cur = [symAt(re, re.P0), symAt(re, re.P0 + 1), symAt(re, re.P0 + 2)];
      re.D = Math.max(4, re.P0 - re.T); re.T = re.P0 - re.D;
      re.start = t + r * 0.04; re.wind = 0; re.dur = 0.28 + r * 0.06; re.tease = 0;
    });
  }
  var lastTick = 0;
  function update() {
    var t = now(), dt = app.ticker.elapsedMS / 1000;
    if (!geo.win) return;
    var w = geo.win, allIdle = true;
    reels.forEach(function (re, r) {
      var prev = re.pos;
      if (re.phase === 'spin') {
        allIdle = false;
        var tt = t - re.start;
        if (tt < 0) re.pos = re.P0;
        else if (tt < re.wind) re.pos = re.P0 + 0.3 * Math.sin(Math.PI * tt / re.wind);
        else {
          var u = (tt - re.wind) / re.dur;
          re.pos = re.P0 - re.D * g(u);
          if (u >= 1) { re.pos = re.T; re.phase = 'idle'; Sfx.stop(r); stopBump(r); }
        }
      }
      var v = Math.abs(re.pos - prev) / Math.max(dt, 1e-3);
      var base = Math.floor(re.pos), f = re.pos - base;
      if (base !== re.lastK && v > 3 && t - lastTick > 0.05) { Sfx.tick(); lastTick = t; }
      re.lastK = base;
      var cx = w.x + (r + 0.5) * geo.colW;
      var stretch = 1 + Math.min(v / 70, 0.35);
      for (var i = 0; i < 5; i++) {
        var sp = re.sprites[i], k = base + i - 1, sid = symAt(re, k);
        sp.texture = symTex[sid];
        var tw = sp.texture.width, th = sp.texture.height, sc = geo.symS / Math.max(tw, th);
        var row = i - 1, pul = (re.phase === 'idle' && row >= 0 && row < 3) ? re.pulse[row] : 0;
        var ps = 1 + 0.12 * Math.sin(pul * Math.PI);
        sp.scale.set(sc * ps, sc * stretch * ps);
        sp.position.set(cx, w.y + (i - 1 - f + 0.5) * geo.rowH);
        sp.alpha = (re.dim && row >= 0 && row < 3 && !re.hot[row]) ? 0.35 : 1;
      }
      re.c.filters = v > 4 ? [blurF[r]] : null;
      blurF[r].blur = Math.min(v * 0.8, 16) * geo.rowH / 90;
      // tease glow
      re.glow.clear();
      if (re.phase === 'spin' && re.tease) {
        var a = 0.25 + 0.2 * Math.sin(t * 14);
        re.glow.beginFill(0x3fe0cf, a); re.glow.drawRoundedRect(w.x + r * geo.colW + 3, w.y + 2, geo.colW - 6, w.h - 4, 10); re.glow.endFill();
      }
      for (var q = 0; q < 3; q++) if (re.pulse[q] > 0) { re.pulse[q] += dt * 2.2; if (re.pulse[q] >= 1) re.pulse[q] = re.hot && re.hot[q] ? 0.001 : 0; }
    });
    if (state.onReelsDone && allIdle) { var cb = state.onReelsDone; state.onReelsDone = null; cb(); }
    drawHot(t);
    updateParticles(dt);
    updateShake(dt);
    updateLinesFade(dt);
    if (!state.spinning && !state.auto && Date.now() - state.lastAct > 16000) { state.lastAct = Date.now(); say('idle'); }
  }
  function stopBump(r) { /* little squash on the reel as it lands */ var c = reels[r].c; c.y = 3; setTimeout(function () { c.y = 0; }, 70); }

  /* ---------------- paylines ---------------- */
  var lineG = new PIXI.Graphics(); L.lines.addChild(lineG);
  var badgeC = new PIXI.Container(); L.lines.addChild(badgeC);
  var hotG = new PIXI.Graphics(); L.hl.addChild(hotG);
  var PAL = [0xffd36b, 0x3fe0cf, 0xff8f5a, 0x8fe36b, 0xd98bff, 0x6bc6ff, 0xffe9a8, 0x5affc8, 0xff6b9a, 0xc9ff6b,
    0xffb347, 0x47d1ff, 0xf7f06b, 0x9a8bff, 0x6bffa1, 0xff7bd1, 0xffc46b, 0x6bfff2, 0xe0a0ff, 0xb5ff8f];
  function linePts(li) {
    var w = geo.win, pts = [[w.x - 4, w.y + (LINES[li][0] + 0.5) * geo.rowH]];
    LINES[li].forEach(function (row, r) { pts.push([w.x + (r + 0.5) * geo.colW, w.y + (row + 0.5) * geo.rowH]); });
    pts.push([w.x + w.w + 4, w.y + (LINES[li][4] + 0.5) * geo.rowH]);
    return pts;
  }
  var lineAlpha = 0, lineFade = 0;
  function drawLines(list, mode) {
    state.shownLines = list; state.shownMode = mode;
    lineG.clear(); badgeC.removeChildren();
    if (!geo.win || !list.length) return;
    var thick = Math.max(2.5, geo.rowH * 0.045);
    list.forEach(function (li, n) {
      var pts = linePts(li), col = PAL[li % PAL.length], off = mode === 'preview' ? ((n % 5) - 2) * 1.2 : 0;
      [[thick * 3.2, 0.18], [thick * 1.8, 0.35], [thick, 1]].forEach(function (st) {
        lineG.lineStyle(st[0], st[1] === 1 ? col : col, st[1]);
        lineG.moveTo(pts[0][0], pts[0][1] + off);
        for (var i = 1; i < pts.length; i++) lineG.lineTo(pts[i][0], pts[i][1] + off);
      });
      // number badges at both ends
      [0, pts.length - 1].forEach(function (e) {
        var b = new PIXI.Graphics(), rad = Math.max(8, geo.rowH * 0.12);
        b.beginFill(0x120c08, 0.95); b.lineStyle(2, col, 1); b.drawCircle(0, 0, rad); b.endFill();
        var tx = new PIXI.Text(String(li + 1), { fontFamily: 'Cinzel, Georgia, serif', fontSize: Math.round(rad * 1.05), fontWeight: '800', fill: col });
        tx.anchor.set(0.5); b.addChild(tx);
        var stackRow = LINES[li][e === 0 ? 0 : 4], same = list.filter(function (x, m) { return m < n && LINES[x][e === 0 ? 0 : 4] === stackRow; }).length;
        var dy = mode === 'preview' ? (same % 7 - 3) * rad * 0.95 : 0;
        b.position.set(pts[e][0] + (e === 0 ? -rad * 0.6 : rad * 0.6), pts[e][1] + dy);
        badgeC.addChild(b);
      });
    });
    L.lines.alpha = 1; lineAlpha = 1;
  }
  function updateLinesFade(dt) {
    if (lineFade > 0) { lineFade -= dt; if (lineFade <= 0.5) L.lines.alpha = Math.max(0, lineFade / 0.5); if (lineFade <= 0) { drawLines([], 'none'); } }
  }
  function previewLines() {
    var n = BETS[state.betIdx].lines, list = []; for (var i = 0; i < n; i++) list.push(i);
    drawLines(list, 'preview'); lineFade = 1.8;
  }
  var hotT = 0;
  function drawHot(t) {
    hotG.clear();
    reels.forEach(function (re, r) {
      if (!re.hot) return;
      for (var q = 0; q < 3; q++) if (re.hot[q]) {
        var w = geo.win, a = 0.55 + 0.35 * Math.sin(t * 6 + r);
        hotG.lineStyle(3, 0xffd36b, a); hotG.beginFill(0xffd36b, 0.08 + 0.06 * Math.sin(t * 6 + r));
        hotG.drawRoundedRect(w.x + r * geo.colW + 4, w.y + q * geo.rowH + 4, geo.colW - 8, geo.rowH - 8, 10); hotG.endFill();
      }
    });
  }
  function setHot(cells) {
    reels.forEach(function (re) { re.hot = [false, false, false]; re.dim = !!cells; });
    if (!cells) { reels.forEach(function (re) { re.hot = null; re.dim = false; re.pulse = [0, 0, 0]; }); return; }
    cells.forEach(function (c) { reels[c[0]].hot[c[1]] = true; reels[c[0]].pulse[c[1]] = 0.001; });
  }

  /* ---------------- particles: coin shower ---------------- */
  var parts = [];
  function coinShower(n, fromCenter) {
    var tex = R.coin.texture;
    for (var i = 0; i < n; i++) {
      var p = new PIXI.Sprite(tex); p.anchor.set(0.5);
      var s = (0.35 + Math.random() * 0.45) * Math.max(0.7, Math.min(innerWidth, innerHeight) / 700);
      p.scale.set(s); p.s0 = s;
      if (fromCenter) {
        var c = geo.cab; p.x = c.x + c.w / 2 + (Math.random() - 0.5) * c.w * 0.3; p.y = c.y + c.h * 0.45;
        p.vx = (Math.random() - 0.5) * 900; p.vy = -500 - Math.random() * 900;
      } else { p.x = Math.random() * innerWidth; p.y = -40 - Math.random() * innerHeight * 0.6; p.vx = (Math.random() - 0.5) * 80; p.vy = 100 + Math.random() * 300; }
      p.spin = 4 + Math.random() * 10; p.ph = Math.random() * 6; p.rotation = Math.random() * 6; p.vr = (Math.random() - 0.5) * 6;
      L.fx.addChild(p); parts.push(p);
    }
  }
  function updateParticles(dt) {
    for (var i = parts.length - 1; i >= 0; i--) {
      var p = parts[i]; p.vy += 1300 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.ph += p.spin * dt; p.rotation += p.vr * dt;
      p.scale.x = p.s0 * Math.cos(p.ph);
      if (p.y > innerHeight + 60) { L.fx.removeChild(p); p.destroy(); parts.splice(i, 1); }
    }
  }
  function coinBurst(x, y, scale) {
    var b = factory.buildArmatureDisplay('CoinBurst');
    b.position.set(x, y); b.scale.set(scale); L.fx.addChild(b);
    b.addDBEventListener(dragonBones.EventObject.COMPLETE, function () { setTimeout(function () { L.fx.removeChild(b); b.dispose(); }, 0); }, null);
    b.animation.play('burst', 1);
  }

  /* ---------------- shake ---------------- */
  var shake = { x: 0, y: 0, p: 0 }, shakeEl = $('shake');
  function updateShake(dt) {
    if (shake.p <= 0) { if (shake.x || shake.y) { shake.x = shake.y = 0; shakeEl.style.transform = ''; } return; }
    shake.p = Math.max(0, shake.p - dt * 1.4);
    var m = shake.p * shake.p * 22; shake.x = (Math.random() - 0.5) * m; shake.y = (Math.random() - 0.5) * m;
    shakeEl.style.transform = 'translate(' + shake.x.toFixed(1) + 'px,' + shake.y.toFixed(1) + 'px) rotate(' + ((Math.random() - 0.5) * m * 0.05).toFixed(2) + 'deg)';
  }

  /* ---------------- UI ---------------- */
  var ui = { bal: $('balance'), bet: $('betVal'), lines: $('linesVal'), win: $('winVal'), pot: $('pot'), slider: $('betSlider'), spin: $('spinBtn'), auto: $('autoBtn'), label: $('winLabel') };
  function updateUI() {
    var b = BETS[state.betIdx];
    ui.bal.textContent = fmt(state.balance); ui.bet.textContent = fmt(b.bet);
    ui.lines.textContent = b.lines + (b.lines === 1 ? ' line' : ' lines') + (b.bet > b.lines * 10 ? ' · ' + fmt(b.bet / b.lines) + '/line' : '');
    ui.pot.textContent = fmt(state.pot); ui.slider.value = state.betIdx;
    var broke = state.balance < BETS[0].bet;
    ui.spin.querySelector('.txt').textContent = state.spinning ? 'STOP' : broke ? 'COUCH' : 'SPIN';
    ui.spin.classList.toggle('busy', state.spinning);
    ui.auto.classList.toggle('on', state.auto);
  }
  function setBet(i, quiet) {
    if (state.spinning) return;
    var old = state.betIdx; state.betIdx = Math.max(0, Math.min(BETS.length - 1, i));
    if (old === state.betIdx) return;
    state.lastAct = Date.now(); clearPresent(); Sfx.click(); updateUI(); previewLines();
    if (!quiet) { if (state.betIdx === BETS.length - 1 || (BETS[state.betIdx].lines === 20 && BETS[old].lines < 20)) say('max'); else if (state.betIdx > old && Math.random() < 0.5) say('bet'); }
  }
  $('betUp').onclick = function () { setBet(state.betIdx + 1); };
  $('betDown').onclick = function () { setBet(state.betIdx - 1); };
  ui.slider.oninput = function () { setBet(+ui.slider.value, true); };
  $('maxBtn').onclick = function () { setBet(BETS.length - 1); };
  ui.auto.onclick = function () { state.auto = !state.auto; updateUI(); if (state.auto && !state.spinning && !state.presenting) spin(); };
  ui.spin.onclick = function () { Sfx.unlock(); if (state.spinning) slam(); else spin(); };
  $('leverHit').onclick = function () { Sfx.unlock(); if (!state.spinning) spin(true); };
  addEventListener('keydown', function (e) { if (e.code === 'Space' && !document.querySelector('.modal:not([hidden])')) { e.preventDefault(); ui.spin.onclick(); } });
  $('muteBtn').onclick = function () { Sfx.setMuted(!Sfx.isMuted()); this.textContent = Sfx.isMuted() ? '🔇' : '🔊'; };
  if (Q.get('mute') === '1') { Sfx.setMuted(true); $('muteBtn').textContent = '🔇'; }
  function openModal(id) { $(id).hidden = false; }
  document.querySelectorAll('[data-close]').forEach(function (b) { b.onclick = function () { b.closest('.modal').hidden = true; }; });
  document.querySelectorAll('.modal').forEach(function (m) { m.addEventListener('click', function (e) { if (e.target === m && m.id !== 'bonus') m.hidden = true; }); });
  $('infoBtn').onclick = function () { openModal('info'); };
  $('bagBtn').onclick = function () { openModal('bag'); };
  document.querySelectorAll('[data-force]').forEach(function (b) { b.onclick = function () { state.force = b.dataset.force; $('info').hidden = true; toast('Next spin is rigged: ' + b.textContent.toLowerCase()); }; });

  var toastT;
  function toast(msg, ms) { var t = $('toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(function () { t.classList.remove('show'); }, ms || 2200); }
  function banner(a, b, jp) {
    var el = $('banner'); el.querySelector('.b1').textContent = a; el.querySelector('.b2').textContent = b;
    el.classList.toggle('jp', !!jp); el.classList.remove('show'); void el.offsetWidth; el.classList.add('show');
  }
  function countUp(el, to, ms) {
    var from = 0, t0 = performance.now();
    (function step() { var u = Math.min(1, (performance.now() - t0) / ms); el.textContent = fmt(from + (to - from) * (1 - Math.pow(1 - u, 3))); if (u < 1) requestAnimationFrame(step); })();
  }
  function addLoot(name, n) {
    state.loot[name] = (state.loot[name] || 0) + n; renderLoot(name);
  }
  function renderLoot(fresh) {
    var names = Object.keys(state.loot), total = 0;
    var html = names.length ? names.map(function (k) { total += state.loot[k]; return '<li' + (k === fresh ? ' class="new"' : '') + '><span>' + k + '</span><b>x' + state.loot[k] + '</b></li>'; }).join('') : '<li class="empty">Empty. Smudge checked twice.</li>';
    $('lootList').innerHTML = html; $('lootList2').innerHTML = html; $('bagCount').textContent = total;
  }

  /* ---------------- spin flow ---------------- */
  function forcedGrid(kind) {
    var g = engine.spinGrid().grid, i, r;
    function clearCrates() { for (r = 0; r < 5; r++) for (i = 0; i < 3; i++) if (g[r][i] === IDX.crate) g[r][i] = IDX.sock; }
    if (kind === 'big') { clearCrates(); g[0][1] = g[1][1] = g[3][1] = g[4][1] = IDX.ledger; g[2][1] = IDX.wild; g[0][0] = g[1][0] = g[2][0] = IDX.denarius; }
    if (kind === 'jackpot') { clearCrates(); for (r = 0; r < 5; r++) g[r][1] = IDX.otter; }
    if (kind === 'bonus') { clearCrates(); g[0][0] = IDX.crate; g[2][2] = IDX.crate; g[4][1] = IDX.crate; }
    if (kind === 'lose') { do { g = engine.spinGrid().grid; } while (engine.evaluate(g, state.betIdx).wins.length || engine.evaluate(g, state.betIdx).bonus); }
    return g;
  }
  function clearPresent() {
    if (state.presenting) { clearTimeout(state.presenting); state.presenting = null; }
    setHot(null); drawLines([], 'none'); ui.label.textContent = '';
  }
  function spin(fromLever) {
    if (state.spinning) return;
    var b = BETS[state.betIdx];
    if (state.balance < BETS[0].bet) { state.auto = false; state.balance += 2000; say('refill'); Sfx.coins(10); updateUI(); return; }
    while (state.balance < BETS[state.betIdx].bet && state.betIdx > 0) state.betIdx--;
    b = BETS[state.betIdx];
    clearPresent(); state.lastAct = Date.now();
    state.balance -= b.bet; state.pot += b.bet * E.JACKPOT_CUT; ui.win.textContent = '0';
    state.spinning = true; updateUI();
    lever.animation.play('pull', 1); Sfx.lever();
    var grid = state.force ? forcedGrid(state.force) : engine.spinGrid().grid; state.force = null;
    var res = engine.evaluate(grid, state.betIdx);
    setTimeout(function () { startReels(grid, function () { state.spinning = false; updateUI(); present(res); }); }, fromLever === true ? 180 : 90);
  }
  function present(res) {
    var total = res.total, ratio, jpWin = 0;
    if (res.jackpot) { jpWin = Math.round(state.pot * BETS[state.betIdx].lines / 20); total += jpWin; state.pot = Math.max(E.JACKPOT_SEED, state.pot - jpWin); }
    ratio = total / res.bet;
    var cells = [];
    res.wins.forEach(function (w) { for (var k = 0; k < w.count; k++) cells.push([k, LINES[w.line][k]]); });
    if (res.bonus) res.chests.forEach(function (c) { cells.push(c); });
    res.wins.forEach(function (w) { addLoot(SYM[w.symbol].loot, w.count - 2); });
    var delay = 1300;
    if (res.wins.length) {
      state.balance += total; updateUI();
      countUp(ui.win, total, ratio >= 8 ? 1800 : 700);
      ui.win.parentNode.classList.remove('flash'); void ui.win.offsetWidth; ui.win.parentNode.classList.add('flash');
      setHot(cells); drawLines(res.wins.map(function (w) { return w.line; }), 'win');
      runesCab.animation.play('flare', 1); runesSmudge.animation.play('flare', 1);
      var c = geo.cab, cx = c.x + c.w / 2, cy = c.y + c.h * 0.48, base = c.w / 900;
      if (res.jackpot) {
        smudge.animation.fadeIn('jackpot', 0.1, 1); say('jackpot'); Sfx.jackpot(); shake.p = 1.2;
        banner('JACKPOT!', '+' + fmt(total) + ' gold', true); coinShower(140); coinShower(60, true);
        coinBurst(cx, cy, base * 2.2); setTimeout(function () { coinBurst(cx - c.w * 0.3, cy, base * 1.6); coinBurst(cx + c.w * 0.3, cy, base * 1.6); }, 350);
        toast('Engine Pot! +' + fmt(jpWin) + ' gold and a Gold Game Cartridge', 3500); delay = 5200;
      } else if (ratio >= 8) {
        smudge.animation.fadeIn('cheer', 0.1, 2); say('big'); Sfx.win(true); Sfx.coins(26); shake.p = ratio >= 25 ? 0.7 : 0.35;
        banner(ratio >= 25 ? 'HUGE WIN!' : 'BIG WIN!', '+' + fmt(total) + ' gold'); coinShower(ratio >= 25 ? 110 : 60); coinBurst(cx, cy, base * 1.8); delay = 3600;
      } else {
        smudge.animation.fadeIn('cheer', 0.1, 1); say('win'); Sfx.win(false); Sfx.coins(8);
        if (ratio >= 2) coinBurst(cx, cy, base * 1.2);
        delay = 1800;
      }
      var lootTxt = res.wins.map(function (w) { return SYM[w.symbol].loot + ' x' + (w.count - 2); });
      setTimeout(function () { toast('Loot: ' + lootTxt.slice(0, 3).join(', ') + (lootTxt.length > 3 ? ' and more' : '')); }, res.jackpot ? 3600 : 600);
      cycleWins(res, 0, delay);
    } else if (!res.bonus) {
      smudge.animation.fadeIn('grumpy', 0.12, 1); say('lose'); Sfx.lose();
    }
    if (res.bonus) {
      setHot(cells); Sfx.bonus(); say('bonus');
      setTimeout(function () { startBonus(res.bet); }, res.wins.length ? delay : 1200);
      return;
    }
    if (state.auto) setTimeout(function () { if (state.auto && !state.spinning) spin(); }, res.wins.length ? delay + 400 : 800);
  }
  function cycleWins(res, i, firstDelay) {
    state.presenting = setTimeout(function step() {
      if (!res.wins.length) return;
      var w = res.wins[i % res.wins.length], cells = [];
      for (var k = 0; k < w.count; k++) cells.push([k, LINES[w.line][k]]);
      setHot(cells); drawLines([w.line], 'win');
      var name = SYM[w.symbol].name;
      ui.label.textContent = w.jackpot ? 'Line ' + (w.line + 1) + ': 5 Golden Otters! ENGINE POT!' :
        'Line ' + (w.line + 1) + ': ' + w.count + ' × ' + name + ' = ' + fmt(w.pay) + ' gold + ' + SYM[w.symbol].loot;
      i++; state.presenting = setTimeout(step, 1500);
    }, firstDelay);
  }

  /* ---------------- bonus: pick a Rift Crate ---------------- */
  function startBonus(bet) {
    var prizes = engine.bonusPrizes(), picked = false;
    var chests = document.querySelectorAll('#bonus .chest');
    chests.forEach(function (c, i) {
      c.className = 'chest'; c.disabled = false; c.querySelector(':scope>img').src = 'assets/loot/x_crate.webp';
      c.querySelector('.prize').innerHTML = '';
      c.onclick = function () {
        if (picked) return; picked = true; Sfx.click();
        chests.forEach(function (o, j) {
          var p = prizes[j], gold = p.mult * bet;
          o.querySelector('.prize').innerHTML = '<img src="assets/' + p.img + '" alt="" style="height:44px;display:block;margin:0 auto 2px;filter:drop-shadow(0 2px 6px #000)">' + p.item + '<br><span style="color:#ffd36b">+' + fmt(gold) + ' gold</span>';
          o.querySelector(':scope>img').src = 'assets/loot/x_crate_open.webp';
          o.classList.add(j === i ? 'open' : 'missed'); o.disabled = true;
        });
        var p = prizes[i], gold = p.mult * bet;
        state.balance += gold; addLoot(p.item, 1); updateUI(); countUp(ui.win, gold, 900);
        Sfx.win(true); Sfx.coins(18); coinShower(50); smudge.animation.fadeIn('cheer', 0.1, 2);
        bubble.textContent = 'A ' + p.item + '! Told you that crate was the shiny one!'; bubble.classList.remove('pop'); void bubble.offsetWidth; bubble.classList.add('pop');
        $('bonusDone').hidden = false;
      };
    });
    $('bonusDone').hidden = true;
    $('bonusDone').onclick = function () { $('bonus').hidden = true; clearPresent(); if (state.auto) setTimeout(spin, 500); };
    openModal('bonus');
  }

  /* ---------------- info panel content ---------------- */
  (function buildInfo() {
    $('paytable').innerHTML = SYM.map(function (s) {
      var p = s.scatter ? '3 or more anywhere: crate bonus' : s.jackpot ? '3: ' + s.pay[0] + '× · 4: ' + s.pay[1] + '× · 5: <b>Engine Pot</b>' : '3: ' + s.pay[0] + '× · 4: ' + s.pay[1] + '× · 5: ' + s.pay[2] + '×';
      var l = s.scatter ? s.note : s.wild ? 'Wild. ' + s.note + ' Drops: ' + s.loot : 'Drops: ' + s.loot;
      return '<div class="pt"><img src="assets/' + s.img + '" alt=""><div><div class="n">' + s.name + '</div><div class="p">' + p + '</div><div class="l">' + l + '</div></div></div>';
    }).join('');
    $('lineGrid').innerHTML = LINES.map(function (ln, i) {
      var pts = ln.map(function (row, r) { return (8 + r * 16) + ',' + (6 + row * 12); }).join(' '), dots = '';
      for (var r = 0; r < 5; r++) for (var q = 0; q < 3; q++) dots += '<rect x="' + (2 + r * 16) + '" y="' + (1 + q * 12) + '" width="12" height="10" rx="2" fill="' + (ln[r] === q ? '#3fe0cf' : '#2a211a') + '"/>';
      return '<div class="lg"><svg viewBox="0 0 82 37">' + dots + '<polyline points="' + pts + '" fill="none" stroke="#ffd36b" stroke-width="1.6"/></svg>' + (i + 1) + '. ' + E.LINE_NAMES[i] + '</div>';
    }).join('');
    $('bonusTable').innerHTML = E.BONUS_PRIZES.map(function (p) { return '<span><img src="assets/' + p.img + '" alt="" style="height:22px;vertical-align:middle"> ' + p.item + ' + ' + p.mult + '× bet</span>'; }).join('');
  })();

  window.FE = { state: state, spin: spin, force: function (k) { state.force = k; }, setBet: setBet, layout: layout };
})();
