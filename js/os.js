// OverSummoned shared pieces: data loading, Smudge the puppet, cards, item slots, tooltips.
window.OS = (function () {
  const A = '/assets/v2/';
  const OS = { R: null, rig: null, voice: null, items: {}, heroes: {} };

  OS.VER = '?v=1210b';   // bump when art or data changes, so browsers drop their cached copies
  OS.load = async function () {
    const [R, rig, voice] = await Promise.all(['rules', 'rig', 'voice'].map(n => fetch('/data/' + n + '.json' + OS.VER).then(r => r.json())));
    OS.R = R; OS.rig = rig; OS.voice = voice; OS.items = R.items;
    R.heroes.forEach(h => OS.heroes[h.id] = h);
    OS.faces = {};
    OS.sprites = {};
    try { const fr = await fetch('/data/card-faces.json' + OS.VER); if (fr.ok) OS.faces = await fr.json(); } catch (e) {}
    try { const sr = await fetch('/data/sprites.json' + OS.VER); if (sr.ok) OS.sprites = await sr.json(); } catch (e) {}
    return OS;
  };
  OS.img = (kind, id) => A + kind + '/' + id + '.webp' + OS.VER;
  OS.el = function (tag, cls, html) { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  OS.cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  OS.num = n => Math.floor(n).toLocaleString('en-US');

  // ------------------------------------------------------------------ Smudge
  // Same rig as the desktop app: real parts turning on their own joints, eyelids, a mouth.
  OS.Puppet = class {
    constructor(host, pose, scale) {
      // With the DragonBones player on the page, Smudge and the heroes are drawn by it (bones, bending
      // tails, named moves); this class then only keeps the old calls working. Without it: the simple rig below.
      if (window.DBCanvas && OS.rig[pose] && !OS.noBones) {
        const hero = pose.indexOf('h_') === 0;
        this.host = host; this.scale = scale; this.pose = pose; this.hero = hero; this.parts = {}; this.x = 0; this.y = 0;
        this.db = new DBCanvas.Puppet(host, hero ? pose.slice(2) : pose, scale, { hero, px: [0, 0], ver: OS.VER }); this.db.follow = !hero;
        return;
      }
      this.host = host; this.scale = scale; this.springs = {}; this.t = 0;
      this.blink = 0; this.blinkWait = 2; this.talk = 0; this.happy = 0; this.sleepy = 0; this.mouth = 0; this.look = 0; this.lookCur = 0; this.lookWait = 3; this.busy = 0;
      this.root = OS.el('div', 'puppet'); host.appendChild(this.root);
      this.setPose(pose);
      let last = performance.now();
      const loop = now => { const dt = Math.min(0.05, (now - last) / 1000); last = now; this.step(dt); this.raf = requestAnimationFrame(loop); };
      this.raf = requestAnimationFrame(loop);
    }
    setPose(pose) {
      if (pose === this.pose) return;
      if (this.db) { this.db.destroy(); this.pose = pose; this.db = new DBCanvas.Puppet(this.host, pose, this.scale, { px: [this.x, this.y], ver: OS.VER }); this.db.follow = true; return; }
      this.pose = pose; this.hero = pose.indexOf('h_') === 0; this.springs = {}; this.parts = {}; this.root.innerHTML = '';
      const e = OS.rig[pose], foot = e.foot;
      const add = p => {
        const d = OS.el('div', 'part'); d.style.left = (p.pivot[0] - foot[0]) + 'px'; d.style.top = (p.pivot[1] - foot[1]) + 'px';
        const im = new Image(); im.src = OS.img('puppet', pose + '_' + p.name); im.style.left = (p.offset[0] - p.pivot[0]) + 'px'; im.style.top = (p.offset[1] - p.pivot[1]) + 'px';
        d.appendChild(im); this.root.appendChild(d); this.parts[p.name] = { el: d, pivot: p.pivot };
      };
      e.parts.filter(p => p.mode === 'behind').forEach(add);
      const b = new Image(); b.className = 'base'; b.src = OS.img('puppet', pose + '_base'); b.style.left = -foot[0] + 'px'; b.style.top = -foot[1] + 'px'; this.root.appendChild(b);
      e.parts.filter(p => p.mode !== 'behind').forEach(add);
      this.lids = []; this.mouthEl = null;
      if (e.face && this.parts.head) {
        const head = this.parts.head, fur = 'rgb(' + e.face.fur.join(',') + ')';
        e.face.eyes.forEach(([cx, cy, rx, ry]) => {
          const l = OS.el('div', 'lid'); const w = rx * 2.5, h = ry * 2.6;
          Object.assign(l.style, { left: (cx - head.pivot[0] - w / 2) + 'px', top: (cy - head.pivot[1] - h / 2) + 'px', width: w + 'px', height: h + 'px', background: fur });
          head.el.appendChild(l); this.lids.push(l);
        });
        const [mx, my, mw, mh] = e.face.mouth; if (!mw) { this.place(); return; }
        const m = OS.el('div', 'mouth'); Object.assign(m.style, { left: (mx - head.pivot[0] - mw) + 'px', top: (my - head.pivot[1] - mh) + 'px', width: mw * 2 + 'px', height: mh * 2 + 'px' });
        head.el.appendChild(m); this.mouthEl = m;
      }
      this.place();
    }
    place(x, y) { if (x != null) { this.x = x; this.y = y; } if (this.db) { this.db.scale = this.scale; this.db.flip = !!this.flip; this.db.px = [this.x || 0, this.y || 0]; return; } this.root.style.transform = `translate(${this.x || 0}px,${this.y || 0}px) scale(${this.scale})`; }
    kick(part, v) { if (this.db) { if (Math.abs(v) >= 10) this.db.act(); return; } const s = this.springs[part] || (this.springs[part] = [0, 0]); s[1] += v; }
    say(sec) { if (this.db) return void this.db.say(sec); this.talk = sec; }
    // signs of life (only the bone puppets have them; the old rig ignores these)
    lookAt(x, y, sec) { if (this.db && this.db.lookAt) this.db.lookAt(x, y, sec); }
    sulk(sec) { if (this.db && this.db.sulk) this.db.sulk(sec); }
    hello() { if (this.db && this.db.ready) this.db.ready.then(() => this.db.hello()); }
    cheer(sec) { if (this.db) return void this.db.cheer(sec); this.happy = sec; this.kick('tail', 8); }
    // a point on the pose picture, in the host's pixels
    point(ix, iy) { const f = OS.rig[this.pose].foot; return [this.x + (ix - f[0]) * this.scale, this.y + (iy - f[1]) * this.scale]; }
    named(key) { const p = OS.rig[this.pose][key] || OS.rig[this.pose].bag; return this.point(p[0], p[1]); }
    step(dt) {
      this.t += dt; const t = this.t;
      const steps = Math.max(1, Math.ceil(dt * 240)), h = dt / steps;
      for (const k in this.springs) { const s = this.springs[k]; for (let i = 0; i < steps; i++) { s[1] += (-300 * s[0] - 18 * s[1]) * h; s[0] += s[1] * h; } }
      this.lookWait -= dt; if (this.lookWait <= 0) { this.lookWait = 2.5 + Math.random() * 3.5; this.look = Math.random() < 0.7 ? (Math.random() - 0.5) * 0.14 : 0; }
      this.blink = Math.max(0, this.blink - dt * 7); this.blinkWait -= dt;
      if (this.blinkWait <= 0) { this.blinkWait = 2.2 + Math.random() * 3.3; this.blink = 1; if (Math.random() < 0.2) this.blinkWait = 0.25; }
      this.talk = Math.max(0, this.talk - dt); this.happy = Math.max(0, this.happy - dt);
      const target = this.talk > 0 ? 0.35 + 0.65 * Math.abs(Math.sin(t * 17) * Math.sin(t * 6.3 + 1)) : 0;
      this.mouth += (target - this.mouth) * (1 - Math.exp(-30 * dt));
      const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
      for (const name in this.parts) {
        const p = this.parts[name]; let a = (this.springs[name] || [0])[0], tr = '';
        if (name === 'head') { const lim = this.hero ? 0.085 : 0.22; this.lookCur += (this.look * (this.hero ? 0.6 : 1) * (1 - this.busy) - this.lookCur) * (1 - Math.exp(-4 * dt)); a = clamp(a + this.lookCur, -lim, lim); }
        else if (name === 'tail') a = clamp(a + Math.sin(t * 1.3) * 0.06 + Math.sin(t * 2.9) * 0.025 + (this.happy > 0 ? Math.sin(t * 14) * 0.12 : 0), -0.5, 0.5);
        else if (name === 'feet') a += Math.sin(t * 1.5) * 0.09;
        else if (name === 'rod') a = clamp(a + Math.sin(t * 0.9) * 0.012, -0.3, 0.2);
        else if (name === 'arm') a = clamp(a, -0.2, 1.7);
        else if (name === 'shovel') a = clamp(a, -0.25, 0.45);
        else a = clamp(a, -0.3, 0.3);
        p.el.style.transform = tr + `rotate(${a}rad)`;
      }
      const lid = this.happy > 0 ? 1 : Math.max(this.blink, this.sleepy * 0.55);
      this.lids.forEach(l => l.style.transform = `scaleY(${lid.toFixed(3)})`);
      if (this.mouthEl) this.mouthEl.style.transform = `scaleY(${this.mouth.toFixed(3)})`;
    }
    destroy() { if (this.db) return void this.db.destroy(); cancelAnimationFrame(this.raf); this.root.remove(); }
  };

  // ------------------------------------------------------------------ items
  // a hero as a living puppet inside `host`, standing on the bottom middle, `h` pixels tall
  OS.heroPuppet = function (host, id, h) { const e = OS.rig['h_' + id]; if (!e) return null; const p = new OS.Puppet(host, 'h_' + id, h / e.size[1]); p.place(host.clientWidth / 2, host.clientHeight * 0.94); return p; };
  OS.statWord = { attack: 'Attack', defense: 'Defense', health: 'Health', speed: 'Speed', luck: 'Luck' };
  OS.tipHTML = function (id, opt) {
    opt = opt || {}; const it = OS.items[id], R = OS.R; if (!it) return '';
    let s = `<div class="tn" style="color:${R.rarity_color[it.rarity]}">${it.name}</div>`;
    if (it.kind === 'gear') {
      s += `<div class="sub"><span>${OS.cap(it.slot)}</span><span>${OS.cap(it.rarity)}</span></div>`;
      for (const k in it.stats) s += `<div>+${it.stats[k]} ${OS.statWord[k]}</div>`;
      if (it.equip) s += `<div class="eq">Equip: Increases ${it.equip.skill} speed by ${it.equip.speed}%.</div>`;
      const FX = { speed: 'work speed', luck: 'luck at jobs', ink: 'ink earned', xp: 'skill xp', raid: 'damage in raids' };
      if (it.special) s += `<div class="eq">Special: +${Math.round(it.special.amount * 100)}% ${FX[it.special.kind]}.</div>`;
      if (it.set) { const st = R.gear_sets[it.set], k = Object.keys(st.two)[0]; s += `<div class="eq">${st.name} set · 2 worn: +${st.two[k]} ${OS.statWord[k]} · all 3: +${Math.round(st.three.amount * 100)}% ${FX[st.three.kind]}.</div>`; }
      if (it.owner) s += `<div class="sig">Only ${OS.heroes[it.owner].name} can wear this.</div>`;
    } else s += `<div class="sub"><span>${it.junk ? 'Junk' : 'Treasure'}</span><span>${it.junk ? 'sells only' : OS.cap(it.rarity)}</span></div>`;
    s += `<div class="fl">"${it.flavor}"</div>`;
    const pl = R.places.find(p => p.id === it.place);
    if (it.retired) s += `<div class="src">No longer found anywhere. Came from ${pl ? pl.name : 'the rift'}, once.</div>`;
    else if (pl) s += `<div class="src">Found at ${pl.name}, by ${pl.skill.toLowerCase()}${opt.chance ? ' · ' + opt.chance : ''}</div>`;
    s += `<div class="src">Sells for ${it.sell} gold${opt.have ? ' · you have ' + opt.have : ''}</div>`;
    return s;
  };
  let tipEl;
  OS.bindTip = function (node, html) {
    if (!tipEl) { tipEl = OS.el('div', 'tip'); document.body.appendChild(tipEl); }
    const show = ev => {
      tipEl.innerHTML = typeof html === 'function' ? html() : html; tipEl.style.display = 'block';
      const r = node.getBoundingClientRect(), w = tipEl.offsetWidth, h = tipEl.offsetHeight;
      let x = r.right + 10; if (x + w > innerWidth - 8) x = r.left - w - 10; if (x < 8) x = Math.max(8, Math.min(innerWidth - w - 8, r.left));
      let y = r.top; if (y + h > innerHeight - 8) y = innerHeight - h - 8; if (x === Math.max(8, Math.min(innerWidth - w - 8, r.left)) && r.left - w - 10 < 8 && r.right + 10 + w > innerWidth - 8) y = r.top - h - 8 < 8 ? r.bottom + 8 : r.top - h - 8;
      tipEl.style.left = x + 'px'; tipEl.style.top = Math.max(8, y) + 'px';
    };
    node.addEventListener('mouseenter', show); node.addEventListener('focus', show);
    node.addEventListener('mouseleave', () => tipEl.style.display = 'none'); node.addEventListener('blur', () => tipEl.style.display = 'none');
    node.addEventListener('touchstart', show, { passive: true });
  };
  document.addEventListener('touchstart', e => { if (tipEl && !e.target.closest('.slot')) tipEl.style.display = 'none'; }, { passive: true });
  OS.slot = function (id, opt) {
    opt = opt || {};
    if (!id) return OS.el('div', 'slot empty');
    const it = OS.items[id], s = OS.el('div', 'slot has r-' + it.rarity + (opt.dim ? ' dim' : ''));
    s.tabIndex = 0;
    s.innerHTML = `<img src="${OS.img('loot', it.icon)}" alt="${opt.dim ? 'Undiscovered item' : it.name}">` + (opt.count > 1 ? `<span class="ct">${opt.count}</span>` : '');
    OS.bindTip(s, () => opt.dim ? `<div class="tn" style="color:${OS.R.rarity_color[it.rarity]}">???</div><div class="sub"><span>${OS.cap(it.rarity)}</span></div><div class="src">Not found yet${opt.chance ? ' · ' + opt.chance : ''}</div>` : OS.tipHTML(id, opt));
    return s;
  };

  // ------------------------------------------------------------------ cards
  // opt: owned (false = silhouette), level, stats (override), gear [ids or null x3], mini, noflip
  // the front of a card shows only whole sentences that fit its text box; the full bio is on the back
  OS.blurb = function (bio, room) {
    const parts = bio.match(/[^.!?]+[.!?]+['”\u2019]?\s*/g) || [bio]; let out = parts[0].trim();
    for (let i = 1; i < parts.length && (out + ' ' + parts[i].trim()).length <= (room || 112); i++) out += ' ' + parts[i].trim();
    return out;
  };
  OS.FX = { speed: 'work speed', luck: 'luck at jobs', ink: 'ink', xp: 'skill xp', raid: 'raid damage' };
  const SW = { attack: 'Atk', defense: 'Def', health: 'Hp', speed: 'Spd', luck: 'Lck' };
  // a short word for one of a hero's own pieces: "Lanyard of Mild Authority" -> "Lanyard"
  OS.shortName = n => { n = n.replace(/['‘’"“”][^'‘’"“”]*['‘’"“”]/g, '').replace(/\(.*?\)/g, '').trim(); if (n.indexOf(' of ') > 0) n = n.split(' of ')[0]; const w = n.split(/\s+/); return w[w.length - 1]; };
  /* A hero card.
     Front: name, picture, type line, the five numbers, power, and a dot per gear slot in its rarity colour.
     Back: the hero standing in the middle with gear down both sides (left: weapon, head, body, feet that
     anyone can wear; right: charm, then the hero's own three pieces), the bonuses, a slim stat line.
     opt: owned, mini, level, stats (totals), base (stats before gear), load { g: {slot: id}, own: [id x3],
     has(id), avail: {key: true}, lines: [html], copies: [have, need], charmOpen, power }, live (animate the
     back), onSlot(key), noflip. */
  // the middle value of every stat across all 50, worked out once: the yardstick a card's own numbers are read against
  let MID = null;
  OS.spread = function (stats) {
    const R = OS.R; if (!R) return null;
    if (!MID) { MID = {}; R.stats.forEach(k => { const v = R.heroes.map(h => h.stats[k]).sort((a, b) => a - b); MID[k] = v[Math.floor(v.length / 2)] || 1; }); }
    let best = null, worst = null, bv = -Infinity, wv = Infinity;
    R.stats.forEach(k => { const q = (stats[k] || 0) / MID[k]; if (q > bv) { bv = q; best = k; } if (q < wv) { wv = q; worst = k; } });
    if (!best || bv / Math.max(wv, .001) < 1.25) return null;          // too even to be worth marking
    const out = {}; out[best] = 'good'; out[worst] = 'bad'; return out;
  };

  // Power (Dean, 9 Dec): all five stats added up, so a rarer card always reads stronger
  OS.power = s => ['attack', 'defense', 'health', 'speed', 'luck'].reduce((t, k) => t + (+s[k] || 0), 0);
  // "Best at" (Dean, 9 Dec): one to three pips for raids, duels and jobs, worked out from the hero's own stats with the
  // game's real formulas, then compared with the other heroes of the same rarity. Nothing is written by hand.
  const crit = l => Math.min(0.5, (+l || 0) / 300);
  const MODE = {
    raid: s => s.attack * (1 + crit(s.luck)) * (1 + Math.min(0.5, s.speed / 400)) + s.health * 0.5 + s.defense * 0.3,
    duel: s => OS.power(s) / 5 * (1 + crit(s.luck)),
    jobs: s => s.speed + s.luck
  };
  let BEST = null;
  OS.bestAt = function (h) {
    const R = OS.R; if (!R || !h || !h.stats) return null;
    if (!BEST) {
      BEST = {};
      Object.keys(MODE).forEach(m => {
        const byR = {}; R.heroes.forEach(x => (byR[x.rarity] = byR[x.rarity] || []).push(x));
        Object.values(byR).forEach(list => {
          const sorted = list.map(x => [x.id, MODE[m](x.stats)]).sort((a, b) => a[1] - b[1]);
          sorted.forEach(([id], i) => { const q = sorted.length > 1 ? i / (sorted.length - 1) : 0.5; (BEST[id] = BEST[id] || {})[m] = q >= 2 / 3 ? 3 : q >= 1 / 3 ? 2 : 1; });
        });
      });
    }
    return BEST[h.id] || null;
  };

  // Poppy's relic-vault frames with clean transparent edges, as small WebP (680x1024, about 80 KB each).
  // The 1360x2048 PNG originals stay in art/frames/relic-vault/ and assets/v2/mock3/frames/.
  const VAULT = {common:'rv_1common.webp', uncommon:'rv_2uncommon.webp', rare:'rv_3rare.webp', epic:'rv_4epic.webp', legendary:'rv_5legendary.webp', absurd:'rv_6absurd.webp', unhinged:'rv_7unhinged.webp'};
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  // Window is 70% of the card width and 44.2% of the card height. Card ratio is 5:7.2.
  const WIN_HW = (0.442 * 7.2 / 5) / 0.70;
  // Scale the opaque figure to `target` of the window height, then pull it back if it would crop sideways.
  // Feet sit on a ground line just above the bottom of the window. The box is the non-transparent pixels.
  function place(box, target) {
    if (!box || !box.h || !box.ih || !box.iw) return '';
    let t = target;
    const widthFrac = t * WIN_HW * (box.iw / box.h);
    if (widthFrac > 0.94) t *= 0.94 / widthFrac;
    const imgH = t * (box.ih / box.h) * 100;
    const padBottom = (box.ih - (box.y + box.h)) / box.ih;
    const bottom = 3.5 - padBottom * imgH;
    const cx = (box.x + box.w / 2) / box.iw;
    return 'height:' + imgH.toFixed(2) + '%;bottom:' + bottom.toFixed(2) + '%;left:50%;transform:translateX(' + (-cx * 100).toFixed(2) + '%)';
  }
  // the same spot as place(), with an explicit width, for a box that shows one frame of a strip as its background
  function placeBox(box, target) {
    const st = place(box, target); if (!st) return '';
    const imgH = parseFloat(st.slice(7));
    return st + ';width:' + (imgH * WIN_HW * (box.iw / box.ih)).toFixed(2) + '%';
  }
  OS.card = function (h, opt) {
    opt = opt || {}; const owned = opt.owned !== false, R = OS.R, L = opt.load || {}, g = L.g || {}, own = L.own || [null, null, null];
    const bought = owned ? (opt.frame !== undefined ? opt.frame : (OS.frameOf ? OS.frameOf(h.id) : null)) : null;
    const c = OS.el('div', 'card cf r-' + h.rarity + (owned ? '' : ' locked') + (opt.mini ? ' mini' : '') + (opt.mini && opt.stats ? ' showstats' : '') + (bought ? ' framed fr-' + bought : ''));
    if (R.rarity_color) c.style.setProperty('--rc', R.rarity_color[h.rarity]);
    const stats = opt.stats || h.stats, base = opt.base || stats, power = L.power != null ? L.power : OS.power(stats);
    const hi = opt.hi || (owned ? OS.spread(stats) : null);
    const col = id => id && OS.items[id] ? R.rarity_color[OS.items[id].rarity] : '';
    const face = (OS.faces && OS.faces[h.id]) || {};
    const spr = (OS.sprites && OS.sprites[h.id]) || {};
    const frameSrc = '/assets/v2/mock3/frames/' + (VAULT[h.rarity] || VAULT.common);
    const bg = spr.bg || ('/assets/v2/bg/' + (h.bg || 'city') + '.webp');
    const bgi = `<div class="bgi" style="background-image:url(${esc(bg)})"></div>`;
    // Front: full-proportion cutout, scaled from its opaque pixels. Back: the same looping chibi as the hero page.
    // Front: the hero's painting (Dean, 8 Dec). Heroes without one fall back to the pixel cutout.
    const figure = spr.paint
      ? `<img class="sprite paint" src="${spr.paint}${OS.VER}" alt="" style="${place(spr.paintBox, 0.94)}">`
      : spr.card
      ? `<img class="sprite figure" src="${spr.card}" alt="" style="${place(spr.cardBox, 0.88)}">`
      : `<span class="nosprite">No full-size sprite yet</span>`;
    // Back: the pixel form breathing; turning the card over plays its move once (a frame strip), then it idles again
    const mvs = spr.move && spr.move.n ? spr.move : null;
    const chibi = spr.chibi
      ? `<img class="sprite chibi anim" src="${spr.chibi}${OS.VER}" alt="" style="${place(spr.chibiBox, 0.76)}">${spr.chibiStill ? `<img class="sprite chibi still" src="${spr.chibiStill}" alt="" style="${place(spr.chibiStillBox || spr.chibiBox, 0.76)}">` : ''}`
        + (mvs ? `<div class="sprite act" aria-hidden="true" style="${placeBox(spr.chibiBox, 0.76)};background-image:url(${mvs.src}${OS.VER});background-size:${mvs.n * 100}% 100%"></div>` : '')
      : (spr.card
        ? `<img class="sprite figure" src="${spr.card}" alt="" style="${place(spr.cardBox, 0.72)}">`
        : `<span class="nosprite">No pixel form yet</span>`);
    const lv = opt.level > 1 ? `<span class="vlv">Lv ${opt.level}</span>` : '';
    const statTile = (k, lab, v, title) => `<div class="${(hi && hi[k]) || ''}${k === 'crit' ? ' crit' : ''}"${title ? ` title="${esc(title)}"` : ''}><b>${v}</b><span>${lab}</span></div>`;
    const critLuck = stats.luck;
    const critText = owned && window.OSCrit ? OSCrit.label(critLuck) : '?';
    const critTip = window.OSCrit ? OSCrit.note + '. Luck / 300, capped at 50%.' : '';
    // The front works like the landing cards: five stats and Power in brass, then the duel move's name and what
    // kind of move it is. The move's full text and the crit chance are on the back, and in the tooltips.
    const nums = ['attack','defense','health','speed','luck'].map(k => statTile(k, {attack:'Atk',defense:'Def',health:'Hp',speed:'Spd',luck:'Lck'}[k], owned ? (stats[k] != null ? stats[k] : '—') : '?', k === 'luck' && owned && window.OSCrit ? 'Crit chance ' + critText + '. ' + critTip : '')).join('')
      + `<div class="pow" title="Power: all five stats added up"><b>${owned ? power : '?'}</b><span>Pow</span></div>`;
    const mv = (R.duel && R.duel.moves && R.duel.moves[h.id]) || null;
    const cost = R.duel && R.duel.cost ? R.duel.cost[h.rarity] : null;
    const meta = owned ? `<span>${esc(OS.cap(h.rarity) + ' · ' + OS.cap(h.arch || '') + ' · ' + h.species)}</span>${cost ? `<em class="cost" title="Energy it costs to play in a duel">Cost ${cost}</em>` : ''}` : '<span>Not yet summoned</span>';
    const abil = (owned && mv) ? `<div class="vabil sigline" title="${esc(mv.name + ': ' + mv.text)}"><b>${esc(mv.name)}</b>${mv.tag ? `<em class="kind">${esc(mv.tag)}</em>` : ''}</div>` : '';
    const ba = owned ? OS.bestAt(h) : null, BL = { raid: ['Raids', 'swords'], duel: ['Duels', 'trophy'], jobs: ['Jobs', 'shovel'] };
    const best = ba ? `<div class="vbest" title="${esc('Best at, compared with other ' + h.rarity + ' heroes')}"><b>Best at</b>${Object.keys(BL).map(m => `<span class="m p${ba[m]}" title="${esc(BL[m][0] + ': ' + ['', 'okay', 'good', 'great'][ba[m]] + ' for a ' + h.rarity + ' hero')}">${BL[m][0]}<i>${'<u></u>'.repeat(3)}</i></span>`).join('')}</div>` : '';
    let front = `<div class="face front vault">
      <img class="vframe" src="${frameSrc}" alt="">
      <div class="vwin">${bgi}${figure}</div>
      <div class="vname"><span class="vnm${owned && h.name.length > 20 ? ' two' : ''}" style="--nl:${Math.max(14, (owned ? h.name : '???').length)}">${owned ? esc(h.name) : '???'}</span>${lv}</div>
      <div class="vbox"><div class="vmeta">${meta}</div><div class="vstats">${nums}</div>${abil}${best}</div></div>`;
    let back = '';
    if (!opt.mini) {
      const cell = (k, label, id, cls) => `<div class="gs ${cls || ''}${id ? ' has' : ''}${L.avail && L.avail[k] ? ' avail' : ''}" data-slot="${k}" style="${id ? '--q:' + col(id) : ''}"><u>${esc(label)}</u>${id ? `<img src="${OS.img('loot', OS.items[id].icon)}" alt="${esc(OS.items[id].name)}">` : ''}</div>`;
      const charmOpen = L.charmOpen != null ? L.charmOpen : (opt.level || 1) >= R.slots.charm_level;
      const found = ['head', 'weapon', 'body', 'feet'].map(k => cell(k, OS.cap(k), g[k])).join('');
      const charm = charmOpen ? cell('charm', 'Charm', g.charm) : `<div class="gs lock" data-slot="charm"><u>Charm</u><em>Lv ${R.slots.charm_level}</em></div>`;
      const sig = h.gear.map((gid, i) => { const it = OS.items[gid], worn = own[i] === gid, have = worn || (L.has ? L.has(gid) : false);
        const label = it ? OS.cap(it.slot) : 'Gear';
        return `<div class="gs own${worn ? ' has' : ''}${!worn && have ? ' avail' : ''}" data-slot="own${i}" style="${worn ? '--q:' + col(gid) : ''}"><u>${esc(label)}</u><img class="${worn ? '' : have ? 'ready' : 'sil'}" src="${OS.img('loot', it.icon)}" alt="${esc(worn ? it.name : have ? it.name + ', in your armory' : 'Not found yet')}"></div>`; }).join('');
      const st = R.gear_sets['set_' + h.id], k2 = st ? Object.keys(st.two)[0] : '';
      const lines = L.lines || (st ? [`${st.name} set · 2 worn: +${st.two[k2]} ${OS.statWord[k2]} · all 3: +${Math.round(st.three.amount * 100)}% ${OS.FX[st.three.kind]}`, `${h.name.split(' ')[0].replace(/,$/, '')}’s kit · 2 worn: +${Math.round(R.kit.two * 100)}% all stats · all 3: +${Math.round(R.kit.three * 100)}%`] : []);
      // the back: gear slots stand around the hero like a paper doll (found gear on the left, the hero's own three
      // pieces and the charm on the right); the panel underneath shows what matching gear does
      const setRow = (name, two, three) => `<div class="vset"><b>${esc(name)}</b><span><i>2</i>${esc(two)}</span><span><i>3</i>${esc(three)}</span></div>`;
      // L.lines come from the game (js/game.js, cardLoad) and carry their own <b>, <i> and <s> marks; the
      // names in them are from rules.json, so they are shown as they are, not escaped into visible tags.
      const setBox = L.lines ? `<div class="vg-h">Gear sets</div>${L.lines.map(t => `<p class="vline">${t}</p>`).join('')}`
        : st ? `<div class="vg-h">Gear sets</div>` + setRow(st.name + ' set', `+${st.two[k2]} ${OS.statWord[k2]}`, `+${Math.round(st.three.amount * 100)}% ${OS.FX[st.three.kind]}`)
          + setRow(h.name.split(' ')[0].replace(/,$/, '') + '’s kit', `+${Math.round(R.kit.two * 100)}% all stats`, `+${Math.round(R.kit.three * 100)}% all stats`) : '';
      const cp = L.copies ? `Level ${opt.level || 1}. ${L.copies[0]} of ${L.copies[1]} copies toward the next level.` : `Level ${opt.level || 1}.`;
      back = `<div class="face back vault">
        <img class="vframe" src="${frameSrc}" alt="">
        <div class="vwin era">${bgi}${chibi}</div>
        <div class="vname"><span class="vnm${h.name.length > 20 ? ' two' : ''}" style="--nl:${Math.max(14, h.name.length)}">${esc(h.name)}</span><button class="ib" type="button" aria-label="About ${esc(h.name)}">i</button></div>
        <div class="doll"><div class="dcol found"><b class="dh">Found</b>${found}</div><div class="dcol own"><b class="dh">Signature</b>${sig}${charm}</div></div>
        <div class="vbox gear sets">${setBox}<p class="vline lvl">${esc(cp)} Power ${power}.</p></div>
        <div class="story">${mv ? `<h4 class="mv">${esc(mv.name)}${mv.tag ? ' · ' + esc(mv.tag) : ''}</h4><p class="mv">${esc(mv.text)}</p>` : ''}<h4>${esc(h.title)} · ${esc(h.era)}</h4><p>${esc(h.bio)}</p>${h.fact ? `<h4>True fact</h4><p>${esc(h.fact)}</p>` : ''}<h4>Smudge says</h4><p>“${esc(h.lines[1])}”</p>${lines.length ? `<h4>Gear</h4><p>${lines.map(t => esc(String(t).replace(/<[^>]+>/g, ''))).join(' ')}</p>` : ''}${window.OSCrit ? `<p>${esc(OSCrit.note)}.</p>` : ''}<p>${esc(cp)} Power ${power}.</p></div></div>`;
    }
    c.innerHTML = front + back;
    if (!opt.mini) {
      c.querySelectorAll('.gs').forEach(el => {
        const k = el.dataset.slot, id = k.indexOf('own') === 0 ? h.gear[+k[3]] : g[k], worn = k.indexOf('own') === 0 ? own[+k[3]] === id : !!id;
        if (id && (worn || (L.has && L.has(id)))) OS.bindTip(el, () => OS.tipHTML(id));
        else if (k.indexOf('own') === 0) OS.bindTip(el, () => `<div class="tn" style="color:${R.rarity_color[OS.items[id].rarity]}">???</div><div class="sub"><span>${OS.cap(OS.items[id].rarity)}</span></div><div class="src">One of ${h.name.split(' ')[0].replace(/,$/, '')}’s own three pieces. Not found yet.</div>`);
        if (opt.onSlot) el.addEventListener('click', e => { e.stopPropagation(); opt.onSlot(k); });
      });
      c.querySelector('.ib').addEventListener('click', e => { e.stopPropagation(); const bk = c.querySelector('.back'); bk.classList.toggle('info'); e.currentTarget.textContent = bk.classList.contains('info') ? '×' : 'i'; });
      c.wake = () => {}; c.sleep = () => {};
      // play the move on the back once: frame by frame from the strip, then back to the breathing idle
      c.playMove = () => {
        const act = c.querySelector('.back .act'); if (!act || !mvs) return;
        if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        clearInterval(c._mt); let f = 0;
        const show = () => { act.style.backgroundPosition = (mvs.n > 1 ? f / (mvs.n - 1) * 100 : 0) + '% 0'; };
        show(); c.classList.add('acting');
        c._mt = setInterval(() => { f++; if (f >= mvs.n) { clearInterval(c._mt); c.classList.remove('acting'); return; } show(); }, 1000 / (mvs.fps || 9));
      };
      // whatever turns the card over (a click here, the landing page's own flip), the move plays once it's facing you
      if (mvs && window.MutationObserver) new MutationObserver(() => {
        const on = c.classList.contains('flip');
        if (on && !c._was) { clearTimeout(c._pt); c._pt = setTimeout(() => c.playMove(), 380); }
        if (!on && c._was) { clearTimeout(c._pt); clearInterval(c._mt); c.classList.remove('acting'); }
        c._was = on;
      }).observe(c, { attributes: true, attributeFilter: ['class'] });
      if (!opt.noflip && owned) c.addEventListener('click', e => { if (e.target.closest('.gs,.ib')) return; clearTimeout(c._ft);
        if (c.classList.contains('flip')) { c.classList.remove('flat'); void c.offsetWidth; c.classList.remove('flip'); clearInterval(c._mt); c.classList.remove('acting'); }
        else { c.classList.add('flip'); c._ft = setTimeout(() => c.classList.add('flat'), 640); } });
      if (opt.back) c.classList.add('flip', 'flat');
    }
    return c;
  };
  return OS;
})();
