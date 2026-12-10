// Duel test B: tag team (lab/duel-tag.html). A rough playable prototype for Dean to compare with Test A (lanes).
// One hero fights up front, up to two wait on the bench. Both sides choose at the same time, then the two front
// heroes fight with the real pixel sprites. First to 3 points wins. Rules: docs/PLAN-DUELS-V2.md sections 4, 5, 10.
// Nothing here is saved and nothing talks to the database; the page only checks the owner's account.
(async function () {
  'use strict';
  const me = await Cloud.require(); if (!me.admin) { location.replace('/play'); return; }

  const $ = id => document.getElementById(id);
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let SPD = 1;
  const wait = ms => new Promise(r => setTimeout(r, ms / SPD));
  const rnd = n => Math.floor(Math.random() * n);
  const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const R = await (await fetch('/data/rules.json')).json();
  const D = R.duel, COST = D.cost, SC = D.stat_color, RC = R.rarity_color, MOVES = D.moves || {};
  const HERO = {}; R.heroes.forEach(h => { HERO[h.id] = h; });

  // Measured from each fight sheet by a one-off scan of the frames (not saved in the repo): [the frame where the most
  // of the effect is out in front of the hero, as a share of the move; pixels the move rises above the body frame;
  // pixels it drops below the feet; how far right of the body's middle anything reaches; where the bulk of the effect
  // sits on that frame, right of the body's middle, or null for close-up moves]. All in sprite pixels.
  // A hero missing here falls back to values worked out from its sheet.json.
  const PK = {"ajolote":[0.45,-5,44,113,74],"albrecht":[0.61,-29,48,240,176],"astrid":[0.7,-8,0,249,166],"beep":[0.47,-9,0,172,94],"bella":[0.5,18,0,176,115],"bjorn":[0.5,-10,38,121,82],"blackbear":[0.63,-31,53,249,178],"brokk":[0.56,105,0,367,273],"chad":[0.67,-6,23,164,82],"cleocatra":[0.47,-2,25,224,175],"dolly":[0.52,22,0,196,145],"doug":[0.43,-8,28,111,62],"dusty":[0.62,-6,18,220,112],"eagleton":[0.56,31,44,235,99],"edith":[0.85,-10,5,290,145],"emu":[0.59,-31,20,286,181],"flap":[0.76,-28,1,113,76],"florida":[0.72,-1,97,260,155],"gaius":[0.33,-31,36,205,63],"gladius":[0.59,-8,1,222,98],"gorm":[0.61,-8,53,166,92],"hootsworth":[0.5,-30,14,224,175],"jacko":[0.58,-6,33,220,130],"jazzmin":[0.62,-12,1,209,88],"joost":[0.61,-5,29,236,130],"kenji":[0.41,-29,0,201,115],"kevin":[0.71,-32,0,291,172],"lola":[0.48,32,198,274,146],"madjack":[0.45,-10,25,222,169],"marco":[0.71,-17,1,100,70],"max":[0.79,25,0,284,219],"maya":[0.52,-9,33,240,176],"mona":[0.5,-31,22,231,102],"morwenna":[0.63,-20,0,245,191],"napoleon":[0.59,-10,0,265,158],"pam":[0.75,-17,0,161,120],"quack":[0.55,50,0,250,198],"raspawtin":[0.8,-8,12,242,187],"rex":[0.38,-29,15,281,110],"roxy":[0.86,-12,0,227,146],"sable":[0.43,-14,4,262,138],"selene":[0.3,-19,0,229,68],"slapton":[0.62,-3,7,226,166],"stella":[0.61,19,0,371,284],"sterling":[0.65,-22,0,238,206],"troffea":[0.48,-22,0,95,58],"tut":[0.65,1,21,203,150],"vesper":[0.47,-29,0,294,198],"vincenzo":[0.48,-30,25,214,117],"zorp":[0.67,29,76,272,150]};

  // signature effects for the seven heroes the plan names (section 5); everyone else gets the plain 1.5x big hit
  const KW_OF = { kevin: 'back', beep: 'burn', gorm: 'splash', zorp: 'pierce', kenji: 'quick', gaius: 'shield', ajolote: 'heal' };
  Object.keys(KW_OF).forEach(id => { if (!HERO[id]) delete KW_OF[id]; });
  const KW = {
    back: ['Comes back', 'The first time he is sent back, he hops back into your hand. No point for them.'],
    burn: ['Burn', 'Sets the target on fire: 4 damage at the start of each of the next 2 rounds.'],
    splash: ['Splash', 'Also hits each of their benched heroes for half.'],
    pierce: ['Pierce', 'If it sends the target back, the damage left over hits whoever steps up.'],
    quick: ['Quick', 'This big move always goes first.'],
    shield: ['Shield', 'Blocks the first hit he takes.'],
    heal: ['Heal', 'Heals your benched heroes by 6.']
  };
  const BG = ['ring', 'city', 'rome', 'stage', 'arcade', 'castle', 'beach', 'gym', 'japan', 'forest', 'london', 'paris', 'venice', 'egypt', 'chicago', 'punkclub', 'hollywood', 'medieval', 'skyline', 'outback'];

  const idleSrc = id => calm ? `/game-assets/characters/${id}/front/${id}_front.png` : `/game-assets/characters/${id}/front/${id}_front_idle.webp`;
  const artSrc = id => `/assets/v2/heroes/${id}.webp`;
  const SHEETS = {};

  // ---------- the rules engine (no screen code) ----------
  let G = null, uidN = 0;
  const U = {};   // every unit ever made, by uid
  function mkUnit(id) {
    const h = HERO[id], s = h.stats, u = { uid: ++uidN, id, h, name: h.name, kw: KW_OF[id] || null,
      atk: s.attack, def: s.defense, spd: s.speed, luck: s.luck, max: Math.round(s.health * 1.5), sig: false, burn: 0 };
    u.hp = u.max; u.vhp = u.max; u.shield = u.kw === 'shield';
    U[u.uid] = u; return u;
  }
  function deckSpread() {
    const by = {}; R.heroes.forEach(h => { if (SHEETS[h.id] !== null) (by[h.rarity] = by[h.rarity] || []).push(h.id); });
    const want = [['common', 2], ['uncommon', 2], ['rare', 2], ['epic', 1], ['legendary', 1]], out = [];
    want.forEach(([r, n]) => { shuffle((by[r] || []).slice()).slice(0, n).forEach(id => out.push(id)); });
    return out;
  }
  function newSide(name) { return { name, deck: shuffle(deckSpread()), hand: [], active: null, bench: [], score: 0, energy: 0, max: 0, kevinBack: false }; }
  const draw = (S, n) => { for (let i = 0; i < n && S.deck.length; i++) S.hand.push(S.deck.shift()); };
  const other = s => 1 - s;
  const room = S => (S.active ? 0 : 1) + (2 - S.bench.length);
  const base = (a, t) => Math.max(1, a.atk - t.def / 3);
  const critChance = a => Math.min(0.5, a.luck / 300);

  // send a unit back: off the table, point to the other side (Kevin's Comes back skips the point once)
  function sendBack(s, u, ev) {
    const S = G.sides[s];
    if (S.active === u) S.active = null; else S.bench = S.bench.filter(b => b !== u);
    u.out = true;
    if (u.kw === 'back' && !S.kevinBack) { S.kevinBack = true; S.hand.push(u.id); ev.push({ t: 'ko', s, uid: u.uid, back: true }); return; }
    ev.push({ t: 'ko', s, uid: u.uid });
    G.sides[other(s)].score++; ev.push({ t: 'point', s: other(s), why: 'ko' });
  }
  function stepUp(s, ev) {
    const S = G.sides[s];
    if (S.active || !S.bench.length) return null;
    S.active = S.bench.shift(); ev.push({ t: 'step', s, uid: S.active.uid }); return S.active;
  }
  // damage one unit takes from a hit; shield blocks the whole hit once
  function takeHit(s, t, dmg, ev, e) {
    if (t.shield) { t.shield = false; e.blocked = true; e.dmg = 0; e.hp = t.hp; ev.push(e); return 0; }
    t.hp -= dmg; e.hp = Math.max(0, t.hp); ev.push(e); return dmg;
  }

  // one strike by side s's front hero at the other front hero
  function strike(s, ev) {
    const S = G.sides[s], T = G.sides[other(s)], a = S.active;
    if (!a || a.hp <= 0) return;
    const t = T.active;
    if (!t) { S.score++; ev.push({ t: 'goal', s, uid: a.uid }); ev.push({ t: 'point', s, why: 'goal' }); return; }
    const sig = !a.sig; a.sig = true;
    const crit = Math.random() < critChance(a);
    let d = base(a, t) * (sig ? 1.5 : 1) * (crit ? 2 : 1);
    if (t.guarding) d *= 0.5;
    if (t.swapped) d *= 0.75;
    d = Math.max(1, Math.round(d));
    const e = { t: 'strike', s, uid: a.uid, tid: t.uid, sig, crit, dmg: d, guard: !!t.guarding, kw: sig ? a.kw : null };
    takeHit(other(s), t, d, ev, e);
    if (sig && a.kw === 'burn' && t.hp > 0) { t.burn = 2; ev.push({ t: 'burnset', s: other(s), uid: t.uid }); }
    if (sig && a.kw === 'heal') {
      const hs = S.bench.filter(b => b.hp < b.max).map(b => { const n = Math.min(6, b.max - b.hp); b.hp += n; return { uid: b.uid, n, hp: b.hp }; });
      ev.push({ t: 'heal', s, list: hs });
    }
    if (sig && a.kw === 'splash' && !e.blocked) {
      T.bench.slice().forEach(b => {
        const sd = Math.max(1, Math.round(d / 2));
        takeHit(other(s), b, sd, ev, { t: 'splash', s, uid: a.uid, tid: b.uid, dmg: sd });
        if (b.hp <= 0) sendBack(other(s), b, ev);
      });
    }
    if (t.hp <= 0) {
      const left = -t.hp;
      sendBack(other(s), t, ev);
      if (sig && a.kw === 'pierce' && left > 0 && T.bench.length) {
        const n = stepUp(other(s), ev); n.noStrike = true;
        takeHit(other(s), n, left, ev, { t: 'pierce', s, uid: a.uid, tid: n.uid, dmg: left });
        if (n.hp <= 0) sendBack(other(s), n, ev);
      }
      return;
    }
    // a guarding hero strikes back for half, a quick normal hit
    if (t.guarding && a.hp > 0) {
      const c2 = Math.random() < critChance(t);
      const cd = Math.max(1, Math.round(base(t, a) * 0.5 * (c2 ? 2 : 1) * (a.swapped ? 0.75 : 1)));
      takeHit(s, a, cd, ev, { t: 'counter', s: other(s), uid: t.uid, tid: a.uid, dmg: cd, crit: c2 });
      if (a.hp <= 0) sendBack(s, a, ev);
    }
  }

  // both choices are in: play the round out. Returns the list of things that happened, in order.
  function resolve(ch) {
    const ev = [];
    [0, 1].forEach(s => {
      const S = G.sides[s];
      const ids = ch[s].summons.map(i => S.hand[i]);          // in the order they were picked: the first goes up front
      ch[s].summons.slice().sort((a, b) => b - a).forEach(i => S.hand.splice(i, 1));
      ids.forEach(id => {
        const u = mkUnit(id); S.energy -= COST[u.h.rarity];
        if (!S.active) { S.active = u; ev.push({ t: 'summon', s, uid: u.uid, slot: 'a' }); }
        else if (S.bench.length < 2) { S.bench.push(u); ev.push({ t: 'summon', s, uid: u.uid, slot: 'b' }); }
      });
    });
    const stance = [null, null];
    [0, 1].forEach(s => {
      const S = G.sides[s], c = ch[s]; if (!S.active) return;
      stance[s] = c.stance;
      if (c.stance === 'swap') {
        const i = Math.min(c.swapTo || 0, S.bench.length - 1);
        if (i < 0) { stance[s] = 'attack'; return; }
        const out = S.active, inn = S.bench[i];
        S.bench[i] = out; S.active = inn; inn.swapped = true;
        ev.push({ t: 'swap', s, out: out.uid, in: inn.uid });
      } else if (c.stance === 'guard') S.active.guarding = true;
    });
    ev.push({ t: 'reveal', stance: stance.slice() });
    const strikers = [0, 1].filter(s => G.sides[s].active && stance[s] === 'attack');
    if (strikers.length === 2) {
      const a = G.sides[0].active, b = G.sides[1].active;
      const qa = a.kw === 'quick' && !a.sig, qb = b.kw === 'quick' && !b.sig;
      let first;
      if (qa !== qb) first = qa ? 0 : 1;
      else if (a.spd !== b.spd) first = a.spd > b.spd ? 0 : 1;
      else { first = rnd(2); ev.push({ t: 'coin', s: first }); }
      strikers.sort((x, y) => (x === first ? -1 : 1));
    }
    const orig = strikers.map(s => G.sides[s].active);
    strikers.forEach((s, i) => { const a = G.sides[s].active; if (a && a === orig[i] && !a.noStrike) strike(s, ev); });
    endRound(ev);
    return ev;
  }
  function endRound(ev) {
    [0, 1].forEach(s => {
      stepUp(s, ev);
      const S = G.sides[s]; [S.active].concat(S.bench).forEach(u => { if (u) { u.guarding = false; u.swapped = false; u.noStrike = false; } });
    });
    checkOver();
  }
  function totalHp(S) { return [S.active].concat(S.bench).reduce((n, u) => n + (u ? Math.max(0, u.hp) : 0), 0); }
  function checkOver() {
    const [P, F] = G.sides;
    if (P.score >= 3 || F.score >= 3 || G.round >= 10) {
      G.over = true;
      if (P.score !== F.score) G.winner = P.score > F.score ? 0 : 1;
      else { const a = totalHp(P), b = totalHp(F); G.winner = a === b ? -1 : (a > b ? 0 : 1); G.byHp = true; }
    }
  }
  // start of a round: energy, a card, and burns tick
  function startRound() {
    G.round++;
    const ev = [];
    G.sides.forEach(S => { S.max = Math.min(9, 3 + G.round); S.energy = S.max; if (G.round > 1) draw(S, 1); });
    [0, 1].forEach(s => {
      const S = G.sides[s];
      [S.active].concat(S.bench).forEach(u => {
        if (!u || u.burn <= 0 || u.out) return;
        u.burn--; u.hp -= 4; ev.push({ t: 'burn', s, uid: u.uid, dmg: 4, hp: Math.max(0, u.hp) });
        if (u.hp <= 0) sendBack(s, u, ev);
      });
    });
    [0, 1].forEach(s => stepUp(s, ev));
    if (G.sides.some(S => S.score >= 3)) checkOver();
    return ev;
  }

  // the computer player: summons what it can afford, attacks by default, guards sometimes when slower and hurt,
  // swaps out a badly hurt front hero when a healthier one waits on the bench
  function aiChoose() {
    const F = G.sides[1], P = G.sides[0];
    let e = F.energy, r = room(F);
    const order = F.hand.map((id, i) => ({ i, c: COST[HERO[id].rarity] })).sort((a, b) => b.c - a.c);
    const summons = [];
    // if the front spot is empty, put the best affordable hero there; then fill the bench as energy allows
    for (const o of order) { if (r <= 0) break; if (o.c <= e) { summons.push(o.i); e -= o.c; r--; } }
    let stance = 'attack', swapTo = 0;
    const a = F.active, foe = P.active;
    if (a) {
      const best = F.bench.map((b, i) => ({ i, f: b.hp / b.max })).sort((x, y) => y.f - x.f)[0];
      if (a.hp / a.max < 0.35 && best && best.f > 0.6) { stance = 'swap'; swapTo = best.i; }
      else if (foe && a.spd < foe.spd && a.hp / a.max < 0.5 && Math.random() < 0.5) stance = 'guard';
    }
    return { summons, stance, swapTo };
  }

  // ---------- the screen ----------
  const stage = $('stage'), world = $('world'), sideEl = [$('side0'), $('side1')], pops = $('pops');
  let L = { W: 390, H: 400, z: 1.4, ground: 40 };
  let view = null;          // what the screen shows: { a:[uid|null,uid|null], b:[[...],[...]], score:[0,0] }
  let pend = null, aiCh = null, phase = 'wait', selCard = -1;

  function layout() {
    const W = stage.clientWidth, H = stage.clientHeight;
    const hud = W >= 700 ? 96 : 84;
    const z = Math.max(0.8, Math.min(W / 205, (H - hud - 20) / 190));
    L = { W, H, z, ground: Math.max(18, Math.round(H * 0.07)), hud };
    $('sig').style.top = (hud + 2) + 'px';
  }
  // where a unit stands, in its own side's coordinates (the foe side is mirrored, so both read left to right)
  function spot(slot) {
    const { W, H, z, ground } = L;
    if (slot === 'a') return { cx: W * 0.3, zz: z, y: ground, zi: 5 };
    // the bench stands further back: smaller, higher up, toward the outside edge
    return slot === 0 ? { cx: Math.max(W * 0.09, 40 * z * 0.48), zz: z * 0.48, y: ground + H * 0.15, zi: 3 }
      : { cx: W * 0.2, zz: z * 0.4, y: ground + H * 0.26, zi: 2 };
  }
  function unitEl(u, s) {
    if (u.el) return u.el;
    const el = document.createElement('div'); el.className = 'lb-unit snap'; el.dataset.uid = u.uid;
    el.innerHTML = `<div class="lb-body"><span class="lb-shadow"></span><img class="lb-idle" alt="${esc(u.name)}" src="${idleSrc(u.id)}"><div class="lb-fight"></div></div>`;
    sideEl[s].appendChild(el); u.el = el; u.side = s; u.body = el.firstChild;
    return el;
  }
  function place(u, slot, snap) {
    const el = u.el, p = spot(slot);
    if (snap) el.classList.add('snap');
    u.slot = slot; u.cx = p.cx; u.zz = p.zz;
    Object.assign(el.style, { left: (p.cx - 80 * p.zz) + 'px', bottom: (p.y - 6 * p.zz) + 'px', width: 160 * p.zz + 'px', height: 160 * p.zz + 'px', zIndex: p.zi });
    el.classList.toggle('bench', slot !== 'a');
    if (snap) { void el.offsetWidth; el.classList.remove('snap'); }
  }
  function placeAll(snap) {
    [0, 1].forEach(s => {
      const a = view.a[s]; if (a) place(U[a], 'a', snap);
      view.b[s].forEach((uid, i) => place(U[uid], i, snap));
    });
  }
  function syncView() {
    view = { a: G.sides.map(S => S.active ? S.active.uid : null), b: G.sides.map(S => S.bench.map(u => u.uid)), score: G.sides.map(S => S.score) };
    Object.values(U).forEach(u => { u.vhp = Math.max(0, u.hp); });
    // anything still on the screen that is not in play any more goes
    sideEl.forEach((el, s) => [...el.children].forEach(c => {
      const uid = +c.dataset.uid; if (view.a[s] !== uid && !view.b[s].includes(uid)) { c.remove(); if (U[uid]) U[uid].el = null; }
    }));
    [0, 1].forEach(s => { if (view.a[s]) unitEl(U[view.a[s]], s); view.b[s].forEach(uid => unitEl(U[uid], s)); });
    placeAll(true); hud();
  }

  function hpClass(f) { return f > 0.5 ? '' : f > 0.25 ? 'mid' : 'low'; }
  function hud() {
    [0, 1].forEach(s => {
      const a = view.a[s] && U[view.a[s]], el = $('bar' + s);
      const pips = `<span class="lb-pips ${s ? 'foe' : 'me'}" aria-label="${view.score[s]} of 3 points">${[0, 1, 2].map(i => `<i class="${i < view.score[s] ? 'on' : ''}"></i>`).join('')}</span>`;
      let h = '';
      if (a) {
        const f = a.vhp / a.max, tags = [];
        if (a.stanceTag) tags.push(`<span class="lb-tag ${a.stanceTag}">${a.stanceTag === 'swap' ? 'Tagged in' : a.stanceTag[0].toUpperCase() + a.stanceTag.slice(1)}</span>`);
        if (a.shield && !a.out) tags.push('<span class="lb-tag st">Shield up</span>');
        if (a.burnV) tags.push('<span class="lb-tag burnt">Burning</span>');
        h = `<div class="lb-name">${s ? pips : ''}<span>${esc(a.name)}</span>${s ? '' : pips}</div>
          <div class="lb-hp"><i class="${hpClass(f)}" style="width:${Math.max(0, f * 100)}%"></i><span>${a.vhp} / ${a.max}</span></div>
          <div class="lb-sub"><span class="lb-atk">ATK ${a.atk}</span>${tags.join('')}</div>`;
      } else h = `<div class="lb-name">${s ? pips : ''}<span>Nobody up front</span>${s ? '' : pips}</div><div class="lb-hp"><span>empty</span></div><div class="lb-sub">&nbsp;</div>`;
      const chips = [0, 1].map(i => {
        const uid = view.b[s][i];
        if (!uid) return '<span class="lb-chip empty">bench</span>';
        const b = U[uid], pick = s === 0 && phase === 'choose' && pend && pend.stance === 'swap';
        return `<span class="lb-chip${pick ? ' pick' : ''}${pick && pend.swapTo === i ? ' chosen' : ''}" data-i="${i}" title="${esc(b.name)} ${b.vhp}/${b.max}"><img src="${artSrc(b.id)}" alt=""><span><b><i style="width:${b.vhp / b.max * 100}%"></i></b>${b.vhp}</span></span>`;
      });
      if (s) chips.reverse();
      h += `<div class="lb-benchrow">${chips.join('')}</div>`;
      el.innerHTML = h;
    });
  }
  $('bar0').addEventListener('click', e => {
    const c = e.target.closest('.lb-chip[data-i]'); if (!c || phase !== 'choose' || !pend || pend.stance !== 'swap') return;
    pend.swapTo = +c.dataset.i; hud(); say(`${first(U[view.b[0][pend.swapTo]])} tags in. They won't hit this round, but they'll take less damage.`);
  });

  function say(t) { $('sayt').textContent = t; }

  // pop a number over a unit
  function pop(u, text, cls) {
    if (!u || !u.el) return;
    const r = u.el.getBoundingClientRect(), sr = stage.getBoundingClientRect();
    const d = document.createElement('div'); d.className = 'lb-pop ' + (cls || ''); d.innerHTML = text;
    d.style.left = (r.left + r.width / 2 - sr.left) + 'px';
    d.style.top = Math.max(L.hud, r.top - sr.top + r.height * 0.25) + 'px';
    pops.appendChild(d); setTimeout(() => d.remove(), 1000 / SPD + 50);
  }
  function anim(u, cls) {
    if (!u || !u.body) return;
    u.body.classList.remove(cls); void u.body.offsetWidth; u.body.classList.add(cls);
    const end = () => { u.body.classList.remove(cls); u.body.removeEventListener('animationend', end); };
    if (cls !== 'gone') u.body.addEventListener('animationend', end);
  }
  function shake() { if (calm) return; stage.classList.remove('shake'); void stage.offsetWidth; stage.classList.add('shake'); setTimeout(() => stage.classList.remove('shake'), 300 / SPD); }
  function camera(tx, ty, s) { world.style.transform = (tx || ty || s !== 1) ? `translate(${tx}px,${ty}px) scale(${s})` : ''; }

  // the signature: the hero's whole fighting move with its name in the gold tag. The attacker dashes to where the
  // move's effect lands on the target, and the camera pulls back if the move is wider than the stage.
  async function playSig(a, t, onImpact) {
    const sh = SHEETS[a.id];
    const mv = MOVES[a.id] || {};
    const tag = $('sig');
    tag.innerHTML = esc(mv.name || 'Big hit') + (a.kw ? `<small>${KW[a.kw][0]}</small>` : '');
    tag.classList.add('on');
    if (!sh) { anim(a, 'lunge'); await wait(140); onImpact(); await wait(500); tag.classList.remove('on'); return; }
    const { W, H, z, ground } = L;
    const pk = PK[a.id] || [0.65, 0, 0, sh.w - sh.bx - 84, (sh.w - sh.bx - 84) * 0.6];
    const reach = pk[3] * z, imp = (pk[4] == null ? 60 : pk[4]) * z;
    const T = W - (t ? t.cx : spot('a').cx);       // the target's middle, in the attacker's own coordinates
    const P = Math.min(T - imp, T - 70 * z);          // stand where the bulk of the effect lands on the target, never inside it
    const fb = a.el.querySelector('.lb-fight');
    Object.assign(fb.style, { width: sh.w * z + 'px', height: sh.h * z + 'px', left: -sh.bx * z + 'px', bottom: -(sh.h - sh.by - 160) * z + 'px',
      backgroundImage: `url(/assets/v2/pixel/fight/${a.id}/sheet.webp)`, backgroundSize: `${sh.cols * sh.w * z}px ${Math.ceil(sh.n / sh.cols) * sh.h * z}px` });
    // what has to be on screen: from the attacker's back to the far end of the effect or the target, whichever is further
    let l = P - 34 * z, r = Math.max(T + 46 * z, Math.min(P + reach + 4 * z, T + 90 * z));
    if (a.side === 1) [l, r] = [W - r, W - l];
    const tall = (154 + Math.max(0, pk[1])) * z;
    let sc = Math.min(1, (W - 12) / (r - l), (H - ground - 26) / tall);
    let tx = 0;
    if (sc < 1) tx = W / 2 - sc * (l + r) / 2; else if (l < 6) tx = 6 - l; else if (r > W - 6) tx = W - 6 - r;
    const below = pk[2] * z * sc, ty = below > ground ? -Math.min(below - ground, H * 0.12) : 0;
    a.el.classList.add('dash'); a.el.style.left = (P - 80 * z) + 'px'; a.cx = P;
    camera(tx, ty, sc);
    await wait(calm ? 0 : 200);
    a.el.classList.add('fighting');
    const n = sh.n, dur = Math.min(n * 1000 / sh.fps, 1500), step = dur / n, hitAt = Math.min(n - 1, Math.floor(pk[0] * n));
    for (let f = 0; f < n; f++) {
      fb.style.backgroundPosition = `${-(f % sh.cols) * sh.w * z}px ${-Math.floor(f / sh.cols) * sh.h * z}px`;
      if (f === hitAt) onImpact();
      await wait(step);
    }
    a.el.classList.remove('fighting');
    camera(0, 0, 1);
    a.el.style.left = (spot('a').cx - 80 * z) + 'px'; a.cx = spot('a').cx;
    await wait(calm ? 0 : 220);
    a.el.classList.remove('dash');
    tag.classList.remove('on');
  }

  function showHit(e) {
    const t = U[e.tid];
    if (e.blocked) { pop(t, 'Blocked!', 'block'); anim(t, 'guard'); hud(); return; }
    t.vhp = e.hp;
    if (e.guard) anim(t, 'guard'); else anim(t, 'hit');
    pop(t, e.crit ? `<small>CRIT</small>-${e.dmg}` : `-${e.dmg}`, e.crit ? 'crit' : '');
    if (e.crit || (e.sig && e.dmg >= 15)) shake();
    hud();
  }

  // a short name for Smudge's lines: "Captain Stella Comet" is Stella, "Zorp, Destroyer of Tuesdays" is Zorp
  const TITLES = /^(Captain|Doctor|Dr\.|Sgt\.|President|Pharaoh|General|Inspector|Agent|Commander|Frau|Pixel|El|Unit)$/;
  const SHORT = { madjack: 'Mad Jack', florida: 'Florida Man' };
  const first = u => { if (SHORT[u.id]) return SHORT[u.id]; const w = u.name.split(' '); while (w.length > 1 && TITLES.test(w[0])) w.shift(); return w[0].replace(/,$/, ''); };
  const whose = s => s === 0 ? 'Our' : 'Their';
  // play the list of things that happened, one after another
  async function play(ev) {
    const g = gen;
    for (const e of ev) {
      if (g !== gen) return;          // a new duel started while this one was still playing
      const S = e.s;
      if (e.t === 'summon') {
        const u = U[e.uid]; unitEl(u, S);
        if (e.slot === 'a') view.a[S] = u.uid; else view.b[S].push(u.uid);
        place(u, e.slot === 'a' ? 'a' : view.b[S].length - 1, true); anim(u, 'appear'); hud();
        await wait(260);
      } else if (e.t === 'swap') {
        const o = U[e.out], i = U[e.in], bi = view.b[S].indexOf(i.uid);
        view.b[S][bi] = o.uid; view.a[S] = i.uid; i.stanceTag = 'swap';
        place(o, bi); place(i, 'a'); hud();
        say(S === 0 ? `Tag! ${first(i)} is in, ${first(o)} takes a breather.` : `They tagged in ${first(i)}!`);
        await wait(520);
      } else if (e.t === 'reveal') {
        [0, 1].forEach(s => { const a = view.a[s] && U[view.a[s]]; if (a && !a.stanceTag) a.stanceTag = e.stance[s]; });
        hud();
        const fs = e.stance[1];
        say(fs === 'guard' ? 'They went for Guard. Sneaky!' : fs === 'swap' ? 'They swapped heroes!' : fs === 'attack' ? 'They\'re coming in swinging!' : 'They have nobody up front!');
        const ga = [0, 1].map(s => view.a[s] && U[view.a[s]]).filter(a => a && a.stanceTag === 'guard');
        ga.forEach(a => anim(a, 'guard'));
        await wait(650);
      } else if (e.t === 'coin') {
        say('Same speed! I flipped a coin...'); await wait(450);
      } else if (e.t === 'strike') {
        const a = U[e.uid], t = U[e.tid];
        if (e.sig) {
          say(`${first(a)} goes for the big move!`);
          await playSig(a, t, () => showHit(e));
          await wait(160);
        } else {
          anim(a, 'lunge'); await wait(110); showHit(e); await wait(360);
        }
      } else if (e.t === 'counter') {
        const a = U[e.uid], t = U[e.tid];
        say(`${first(a)} blocks and hits back!`);
        anim(a, 'lunge'); await wait(110); t.vhp = e.hp;
        if (e.blocked) { pop(t, 'Blocked!', 'block'); } else { anim(t, 'hit'); pop(t, e.crit ? `<small>CRIT</small>-${e.dmg}` : `-${e.dmg}`, e.crit ? 'crit' : ''); }
        hud(); await wait(360);
      } else if (e.t === 'splash' || e.t === 'pierce') {
        const t = U[e.tid];
        if (e.blocked) pop(t, 'Blocked!', 'block'); else { t.vhp = e.hp; anim(t, 'hit'); pop(t, `-${e.dmg}`, ''); }
        hud(); await wait(e.t === 'pierce' ? 380 : 220);
      } else if (e.t === 'burnset') {
        const t = U[e.uid]; t.burnV = true; anim(t, 'burn'); pop(t, 'On fire!', 'burn'); hud(); await wait(300);
      } else if (e.t === 'burn') {
        const t = U[e.uid]; t.vhp = e.hp; t.burnV = U[e.uid].burn > 0; anim(t, 'burn'); pop(t, `-${e.dmg}`, 'burn');
        say(`${first(t)} is still a bit on fire.`); hud(); await wait(520);
      } else if (e.t === 'heal') {
        e.list.forEach(x => { const b = U[x.uid]; b.vhp = x.hp; anim(b, 'heal'); pop(b, '+' + x.n, 'heal'); });
        if (!e.list.length) pop(U[view.a[S]], 'Nobody to heal', 'heal');
        hud(); await wait(e.list.length ? 420 : 260);
      } else if (e.t === 'goal') {
        const a = U[e.uid]; anim(a, 'lunge');
        pop(a, 'Open goal!', 'goal');
        say(S === 0 ? 'Nobody up front! Free point for us!' : 'Uh oh, nobody was up front. Free point for them.');
        await wait(500);
      } else if (e.t === 'ko') {
        const u = U[e.uid];
        anim(u, 'gone');
        say(e.back ? `${first(u)} got sent back... and hopped straight back into ${S === 0 ? 'our' : 'their'} hand!` : (S === 1 ? `${first(u)} is sent back! Point to us!` : `Oh no, they sent ${first(u)} back. Point to them.`));
        await wait(520);
        if (view.a[S] === u.uid) view.a[S] = null; else view.b[S] = view.b[S].filter(x => x !== u.uid);
        if (u.el) { u.el.remove(); u.el = null; }
        view.b[S].forEach((uid, i) => place(U[uid], i));
        hud();
      } else if (e.t === 'point') {
        view.score[S]++; hud();
        const pi = $('bar' + S).querySelector('.lb-pips').children[view.score[S] - 1];
        if (pi) { pi.classList.add('pop'); }
        await wait(380);
      } else if (e.t === 'step') {
        const u = U[e.uid];
        view.b[S] = view.b[S].filter(x => x !== u.uid); view.a[S] = u.uid;
        place(u, 'a'); view.b[S].forEach((uid, i) => place(U[uid], i)); hud();
        say(`${first(u)} steps up for ${S === 0 ? 'us' : 'them'}.`);
        await wait(480);
      }
    }
  }

  // ---------- choosing ----------
  function spent() { return pend.summons.reduce((n, i) => n + COST[HERO[G.sides[0].hand[i]].rarity], 0); }
  function willHaveActive() { return !!G.sides[0].active || pend.summons.length > 0; }
  function renderHand() {
    const P = G.sides[0], left = P.energy - spent(), free = room(P) - pend.summons.length;
    $('hand').innerHTML = P.hand.map((id, i) => {
      const h = HERO[id], c = COST[h.rarity], st = h.stats, inn = pend.summons.includes(i);
      const poor = !inn && (c > left || free <= 0);
      const kw = KW_OF[id] ? `<span class="kw">${KW[KW_OF[id]][0]}</span>` : '';
      const stats = [['A', 'attack', st.attack], ['D', 'defense', st.defense], ['H', 'health', Math.round(st.health * 1.5)], ['S', 'speed', st.speed], ['L', 'luck', st.luck]]
        .map(([l, k, v]) => `<span style="--c:${SC[k]}" title="${k}"><i>${l}</i><b>${v}</b></span>`).join('');
      return `<button type="button" class="lb-card${poor ? ' poor' : ''}${inn ? ' in' : ''}${selCard === i ? ' sel' : ''}" data-i="${i}" style="--rc:${RC[h.rarity]}" aria-label="${esc(h.name)}, costs ${c}">
        <img src="${artSrc(id)}" alt="" loading="lazy"><span class="cost">${c}</span>${kw}<span class="nm">${esc(h.name)}</span><span class="st">${stats}</span></button>`;
    }).join('') || '<span class="lb-handnote">No cards in hand.</span>';
    $('energy').innerHTML = `<i></i>${left}<small>/ ${P.max}</small>`;
    $('round').textContent = `Round ${G.round} of 10 · first to 3`;
    const has = willHaveActive();
    document.querySelectorAll('#stances button').forEach(b => {
      const st = b.dataset.st;
      b.disabled = phase !== 'choose' || !has || (st === 'swap' && (!P.active || !P.bench.length));
      b.classList.toggle('on', phase === 'choose' && has && pend.stance === st);
    });
    $('lock').disabled = phase !== 'choose';
  }
  function info() {
    const box = $('info'), P = G.sides[0], F = G.sides[1];
    if (selCard < 0 || phase !== 'choose') { box.hidden = true; return; }
    const id = P.hand[selCard], h = HERO[id], u = { atk: h.stats.attack, spd: h.stats.speed, def: h.stats.defense, luck: h.stats.luck };
    const mv = MOVES[id] || {}, kw = KW_OF[id], c = COST[h.rarity], inn = pend.summons.includes(selCard);
    const foe = F.active;
    let lines = '';
    if (foe) {
      const firstHit = kw === 'quick' ? 'yes, its big move always goes first' : u.spd > foe.spd ? `yes (speed ${u.spd} vs ${foe.spd})` : u.spd < foe.spd ? `no (speed ${u.spd} vs ${foe.spd})` : `coin flip (both speed ${u.spd})`;
      const d = Math.max(1, Math.round(base(u, foe))), ds = Math.max(1, Math.round(base(u, foe) * 1.5));
      lines += `<p>Strikes first against ${esc(first(foe))}? <span class="${/^yes/.test(firstHit) ? 'good' : /^no/.test(firstHit) ? 'bad' : ''}">${firstHit}</span></p>`;
      lines += `<p>Hits ${esc(first(foe))} for <b>${ds}</b> with the big move, then <b>${d}</b> a hit. Crit chance ${Math.round(critChance(u) * 100)}%.</p>`;
    } else lines += '<p>They have nobody up front right now. If that stays true, an attack scores a free point.</p>';
    const where = !P.active && !pend.summons.filter(i => i !== selCard).length ? 'up front' : 'to the bench';
    const free = room(P) - pend.summons.length, left = P.energy - spent();
    let btn;
    if (inn) btn = `<button type="button" class="lb-btn" data-act="out">Take back</button>`;
    else if (free <= 0) btn = '<span class="bad">No room: the front spot and both bench spots are full.</span>';
    else if (c > left) btn = `<span class="bad">Needs ${c} energy, you have ${left}.</span>`;
    else btn = `<button type="button" class="lb-btn" data-act="in">Summon ${where} (${c} energy)</button>`;
    box.innerHTML = `<button type="button" class="x" data-act="x" aria-label="Close">×</button><h3>${esc(h.name)}</h3>
      <span class="mv">${esc(mv.name || 'Big hit')}</span>
      <p>${kw ? `<b>${KW[kw][0]}:</b> ${esc(KW[kw][1])} Also does 1.5x damage.` : 'Its first hit is its signature move and does 1.5x damage.'}</p>${lines}<div class="row">${btn}</div>`;
    box.hidden = false;
  }
  $('info').addEventListener('click', e => {
    const b = e.target.closest('[data-act]'); if (!b) return;
    const act = b.dataset.act;
    if (act === 'in') { pend.summons.push(selCard); const P = G.sides[0]; if (!P.active && pend.summons.length === 1) say(`${first(HERO[P.hand[selCard]])} will go up front. Now pick a stance!`); }
    else if (act === 'out') pend.summons = pend.summons.filter(i => i !== selCard);
    if (act !== 'x' && act !== 'in') { /* keep the panel open */ } else selCard = -1;
    renderHand(); info();
  });
  $('hand').addEventListener('click', e => {
    const c = e.target.closest('.lb-card'); if (!c || phase !== 'choose') return;
    const i = +c.dataset.i; selCard = selCard === i ? -1 : i; renderHand(); info();
  });
  document.querySelectorAll('#stances button').forEach(b => b.addEventListener('click', () => {
    if (phase !== 'choose') return;
    pend.stance = b.dataset.st;
    if (pend.stance === 'swap') { pend.swapTo = 0; say(G.sides[0].bench.length > 1 ? 'Who tags in? Tap one of our bench heroes up top.' : `${first(G.sides[0].bench[0])} will tag in. They won't hit this round, but they take less damage.`); }
    else if (pend.stance === 'guard') say('Guard: we take half damage and hit back for half.');
    else say('Attack! Straight at their front hero.');
    renderHand(); hud();
  }));

  async function lockIn() {
    if (phase !== 'choose') return;
    phase = 'fight'; selCard = -1; info();
    const ch = [{ summons: pend.summons.slice(), stance: pend.stance, swapTo: pend.swapTo }, aiCh];
    renderHand();
    say('Locked in! Let\'s see what they picked...');
    [0, 1].forEach(s => { const a = G.sides[s].active; if (a) a.stanceTag = null; });
    const ev = resolve(ch); G.log.push(...ev);
    pend = { summons: [], stance: 'attack', swapTo: 0 }; renderHand();
    const t0 = performance.now();
    const g = gen;
    await play(ev);
    if (g !== gen) return;
    G.lastFightMs = performance.now() - t0;
    Object.values(U).forEach(u => { u.stanceTag = null; });
    syncView();
    if (G.over) return finish();
    await nextRound();
  }
  $('lock').addEventListener('click', lockIn);

  async function nextRound() {
    phase = 'wait';
    const ev = startRound(); G.log.push(...ev);
    Object.values(U).forEach(u => { if (u.burn <= 0) u.burnV = false; });
    const g = gen;
    if (ev.length) { await play(ev); if (g !== gen) return; syncView(); }
    if (G.over) return finish();
    pend = { summons: [], stance: 'attack', swapTo: 0 };
    aiCh = aiChoose();
    phase = 'choose';
    const P = G.sides[0];
    say(G.round === 1 ? 'Tap a card to see it, then summon someone up front!' :
      !P.active && !P.hand.length && !P.bench.length ? 'We have nobody left to send in. Hold on tight!' :
      !P.active ? 'Our front spot is empty! Summon someone quick.' :
      `Round ${G.round}! What's the plan?`);
    renderHand(); hud(); info();
  }

  function finish() {
    phase = 'over'; renderHand(); info();
    const [P, F] = G.sides, w = G.winner;
    const head = w === 0 ? 'We won!' : w === 1 ? 'They won' : 'A draw!';
    const line = w === 0 ? 'I\'m telling everyone. Even the ones who didn\'t ask.' : w === 1 ? 'I\'ll pretend I wasn\'t watching. Again?' : 'Nobody won, so nobody has to do the dishes.';
    const why = G.byHp ? `Round 10 and points were level, so it went to health left (${totalHp(P)} vs ${totalHp(F)}).` : G.round >= 10 && P.score < 3 && F.score < 3 ? 'Ten rounds up, so most points wins.' : '';
    const end = $('end');
    end.innerHTML = `<img src="/assets/v2/smudge/stamp.webp" alt=""><h2>${head}</h2><p class="lb-final">${P.score} – ${F.score}</p><p>${line}</p>${why ? `<p>${why}</p>` : ''}<button type="button" class="lb-btn" id="again">New duel</button>`;
    end.hidden = false;
    say(w === 0 ? 'That was brilliant! Mostly us, a bit of luck.' : w === 1 ? 'Close one. Well, sort of close.' : 'Huh. A draw!');
    $('again').addEventListener('click', newDuel);
  }

  let gen = 0;
  async function newDuel() {
    gen++;
    sideEl.forEach(el => { el.innerHTML = ''; });
    Object.keys(U).forEach(k => delete U[k]);
    $('end').hidden = true; camera(0, 0, 1); $('sig').classList.remove('on');
    const bg = BG[rnd(BG.length)];
    $('bg').style.backgroundImage = `url(/assets/v2/pixel/bg/${bg}/${bg}_static.png)`;
    G = { round: 0, sides: [newSide('You'), newSide('Them')], over: false, winner: null, bg, log: [] };
    G.sides.forEach(S => draw(S, 4));
    // warm up every fight sheet in both decks so the big moves don't flicker in
    G.sides.forEach(S => S.deck.concat(S.hand).forEach(id => { const im = new Image(); im.src = `/assets/v2/pixel/fight/${id}/sheet.webp`; }));
    view = { a: [null, null], b: [[], []], score: [0, 0] };
    layout(); hud();
    await nextRound();
  }

  $('lb-new').addEventListener('click', () => { if (phase === 'fight' || phase === 'wait') { say('Let this round finish first!'); return; } newDuel(); });
  $('lb-speed').addEventListener('click', e => { SPD = SPD === 1 ? 2 : 1; e.currentTarget.textContent = SPD + 'x'; document.documentElement.style.setProperty('--spd', SPD); });
  $('lb-help').addEventListener('click', () => { $('howto').hidden = false; });
  $('howto-x').addEventListener('click', () => { $('howto').hidden = true; });
  $('howto').addEventListener('click', e => { if (e.target.id === 'howto') $('howto').hidden = true; });
  addEventListener('resize', () => { if (!view) return; layout(); placeAll(true); });

  // load every hero's fight sheet description once (small JSON files)
  await Promise.all(R.heroes.map(h => fetch(`/assets/v2/pixel/fight/${h.id}/sheet.json`).then(r => r.ok ? r.json() : null).then(j => { SHEETS[h.id] = j; }, () => { SHEETS[h.id] = null; })));
  $('boot').classList.add('off');
  // for the test script and for poking at it from the console
  window.__labB = { get G() { return G; }, get phase() { return phase; }, get pend() { return pend; }, lockIn, newDuel, U,
    render() { renderHand(); hud(); info(); }, refreshAi() { aiCh = aiChoose(); } };
  newDuel();
})();
