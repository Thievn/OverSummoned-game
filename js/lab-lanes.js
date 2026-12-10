// Duel test A: lanes. A rough playable test of the lane brawler in docs/PLAN-DUELS-V2.md (sections 3 to 7),
// for Dean only. Everything runs in the browser against a simple computer player; nothing is saved.
(async function () {
  const me = await Cloud.require(); if (!me.admin) { location.replace('/play'); return; }
  const $ = id => document.getElementById(id);
  const R = await (await fetch('/data/rules.json')).json();
  $('boot').remove(); $('app').hidden = false;

  const D = R.duel, HERO = {}; R.heroes.forEach(h => HERO[h.id] = h);
  const PLACE = {}; R.places.forEach(p => PLACE[p.id] = p);
  const CALM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const COL = D.stat_color, COST = D.cost, RC = R.rarity_color;
  const STATS = [['attack', 'A'], ['defense', 'D'], ['health', 'H'], ['speed', 'S'], ['luck', 'L']];
  const ROUNDS = 6, CIRCLE = 80, BONUS = D.arena_bonus || 0.2;

  // the signature extras that are coded for this test (keyword, what the card says)
  const KW = {
    kevin: ['Comes back', 'The first time he is sent back, he hops back into your hand.'],
    beep: ['Burn', 'Sets the hero opposite on fire: 4 damage at the start of each of the next 2 rounds.'],
    gorm: ['Splash', 'Also hits the enemy heroes in the lanes next door for half.'],
    zorp: ['Pierce', 'If it knocks the hero out, the leftover damage hits their circle.'],
    kenji: ['Quick', 'This strike always goes first.'],
    gaius: ['Shield', 'Blocks the first hit he takes.'],
    ajolote: ['Heal', 'Heals your heroes in the lanes next door by 6.'],
  };
  const kwOf = id => HERO[id] && KW[id] ? KW[id][0] : null;
  const moveName = id => (D.moves[id] || {}).name || 'Signature move';
  const shortName = id => (D.short && D.short[id]) || HERO[id].name.split(/[ ,]/)[0];

  const groupLabel = b => b[0] === 'age' ? (D.ages[b[1]] || b[1]) : b[0] === 'kin' ? (D.kins[b[1]] || b[1])
    : ({ rogue: 'Rogues', support: 'Helpers', bruiser: 'Bruisers', lucky: 'Lucky ones', mystic: 'Mystics', star: 'Stars', fast: 'Fast ones', tank: 'Tanks' })[b[1]] || b[1];
  const helped = (id, arena) => { const b = D.arenas[arena].bonus, h = HERO[id]; return h[b[0]] === b[1]; };

  // ---- art meta: the front sprite (feet) and the fight sheet for each hero, loaded when a duel starts
  const META = {};
  async function loadMeta(ids) {
    await Promise.all(ids.filter(id => !META[id]).map(async id => {
      const m = META[id] = { front: { feet: 6, cx: 80 }, fight: null };
      try { m.front = await (await fetch(`/game-assets/characters/${id}/front/${id}_front.json`)).json(); } catch (e) { }
      try { m.fight = await (await fetch(`/assets/v2/pixel/fight/${id}/sheet.json`)).json(); m.fight.src = `/assets/v2/pixel/fight/${id}/sheet.webp`; } catch (e) { }
    }));
  }
  const preloaded = {};
  function preload(id) {
    if (preloaded[id]) return preloaded[id];
    const m = META[id]; if (!m || !m.fight) return Promise.resolve();
    const im = new Image(); im.src = m.fight.src;
    return preloaded[id] = (im.decode ? im.decode() : Promise.resolve()).catch(() => { });
  }
  const idleSrc = id => CALM ? `/game-assets/characters/${id}/front/${id}_front.png` : `/game-assets/characters/${id}/front/${id}_front_idle.webp`;

  // ---- helpers
  const rnd = Math.random;
  const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  let SPD = 1;
  const wait = ms => new Promise(r => setTimeout(r, ms / SPD));
  const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  const statLine = (s, health) => STATS.map(([k, l]) => `<span style="color:${COL[k]}"><b>${l}</b>${k === 'health' ? health : s[k]}</span>`).join('');

  // ---- decks: about 3 commons, 3 uncommons, 3 rares, 2 epics, 1 from the top three rarities
  function buildDeck(force) {
    const by = r => R.heroes.filter(h => r.includes(h.rarity)).map(h => h.id);
    const plan = [[['common'], 3], [['uncommon'], 3], [['rare'], 3], [['epic'], 2], [['legendary', 'absurd', 'unhinged'], 1]];
    const deck = (force || []).filter(id => HERO[id]).slice(0, 12);
    plan.forEach(([rs, n]) => { const have = deck.filter(id => rs.includes(HERO[id].rarity)).length; shuffle(by(rs).filter(id => !deck.includes(id))).slice(0, Math.max(0, n - have)).forEach(id => deck.push(id)); });
    // top up from anything if forcing pushed us off the spread
    shuffle(R.heroes.map(h => h.id).filter(id => !deck.includes(id))).forEach(id => { if (deck.length < 12) deck.push(id); });
    const forced = deck.filter(id => (force || []).includes(id)), rest = shuffle(deck.filter(id => !forced.includes(id)));
    return forced.concat(rest).slice(0, 12);
  }
  const q = new URLSearchParams(location.search);
  const forceP = (q.get('p') || '').split(',').filter(Boolean), forceO = (q.get('o') || '').split(',').filter(Boolean);

  // ---- state
  let G, uid = 0;
  const sideName = s => s === G.P ? 'me' : 'them';
  const other = s => s === G.P ? G.O : G.P;
  function makeUnit(id, lane) {
    const h = HERO[id], s = h.stats, bonus = helped(id, G.arenas[lane]), m = bonus ? 1 + BONUS : 1;
    const max = Math.round(s.health * 1.5 * m);
    return { uid: ++uid, id, lane, bonus, atk: Math.round(s.attack * m), def: s.defense, spd: s.speed, luck: s.luck, hp: max, max,
      sig: true, shield: id === 'gaius', burn: 0, kw: kwOf(id) };
  }
  function newSide(deck) { return { deck, hand: deck.splice(0, 4), lanes: [null, null, null], pend: [null, null, null], circle: CIRCLE, energy: 0, spent: 0, backUsed: false }; }

  async function newDuel() {
    $('end').hidden = true; $('clash').hidden = true; $('info').hidden = true;
    const ar = shuffle(Object.keys(D.arenas)).slice(0, 3);
    G = { round: 0, arenas: ar, phase: 'load', sel: null, marks: [], over: false, token: {} };
    G.P = newSide(buildDeck(forceP)); G.O = newSide(buildDeck(forceO));
    say('Shuffling the decks…', 'point_you');
    await loadMeta(G.P.deck.concat(G.P.hand, G.O.deck, G.O.hand));
    drawPlaces(); clearRows();
    G.phase = 'swap';
    say('Swap up to 2 cards, or keep them!', 'point_you');
    render();
  }

  // ---- drawing
  function drawPlaces() {
    const row = $('rowPlaces'); row.innerHTML = '';
    G.arenas.forEach(a => {
      const b = D.arenas[a].bonus;
      const t = el('div', 'lt-place', `<b>${(PLACE[a] || {}).name || a}</b><span>+20% for ${groupLabel(b)}</span>`);
      t.style.backgroundImage = `url(/assets/v2/duel/arena_${a}_w.webp)`;
      row.appendChild(t);
    });
  }
  function clearRows() {
    ['rowThem', 'rowMe'].forEach((r, ri) => {
      const row = $(r); row.innerHTML = '';
      for (let i = 0; i < 3; i++) {
        const s = el('div', 'lt-slot'); s.dataset.lane = i;
        if (ri === 1) s.addEventListener('click', () => tapLane(i));
        row.appendChild(s);
      }
    });
  }
  const slot = (side, i) => $(side === G.P ? 'rowMe' : 'rowThem').children[i];

  function unitEl(u, side) {
    if (u.el) return u.el;
    const e = el('div', 'lt-unit' + (side === G.O ? ' them' : ''));
    e.innerHTML = `<div class="spr"><img src="${idleSrc(u.id)}" alt="${HERO[u.id].name}" draggable="false"></div>
      <div class="plate"><span class="nm">${shortName(u.id)}</span><span class="atk" style="color:${COL.attack}">A${u.atk}</span><span class="hb"><i></i><em></em></span></div>
      <span class="flags"></span>`;
    return u.el = e;
  }
  function updUnit(u) {
    if (!u.el) return;
    const pct = Math.max(0, u.hp) / u.max * 100;
    u.el.querySelector('.hb i').style.width = pct + '%';
    u.el.querySelector('.hb i').style.background = pct > 50 ? COL.health : pct > 25 ? COL.speed : COL.attack;
    u.el.querySelector('.hb em').textContent = Math.max(0, u.hp) + '/' + u.max;
    const f = [];
    if (u.kw) f.push(`<i class="kw${u.sig ? '' : ' used'}">${u.kw}</i>`);
    if (u.sig) f.push('<i class="sg" title="Signature move ready">★</i>');
    if (u.shield) f.push('<i class="sh">Shield</i>');
    if (u.burn > 0) f.push(`<i class="bn">Burning ${u.burn}</i>`);
    u.el.querySelector('.flags').innerHTML = f.join('');
  }

  function renderSlots() {
    [G.P, G.O].forEach(side => {
      for (let i = 0; i < 3; i++) {
        const s = slot(side, i), u = side.lanes[i], p = side.pend[i];
        [...s.children].forEach(c => { if (!(u && c === u.el)) c.remove(); });
        if (u) { const e = unitEl(u, side); if (e.parentNode !== s) s.appendChild(e); updUnit(u); }
        if (p) {
          const back = el('div', 'lt-back' + (u ? ' over' : ''), side === G.P ? `<span>${shortName(p)}</span>` : '<span>?</span>');
          s.appendChild(back);
        }
        s.classList.toggle('target', side === G.P && G.phase === 'summon' && !!G.sel);
        if (side === G.P && G.phase === 'summon' && G.sel) s.appendChild(previewEl(G.sel, i));
      }
    });
  }
  function render() {
    renderSlots(); renderHand(); renderCircles(); renderCtrl(); sizeSprites();
    $('roundLbl').textContent = G.round ? `Round ${G.round}${G.round > ROUNDS ? ' (extra)' : ''} of ${ROUNDS}` : 'Get ready';
  }
  function renderCircles() {
    [['circMe', G.P], ['circThem', G.O]].forEach(([id, s]) => {
      const c = $(id); c.querySelector('.hp').textContent = Math.max(0, s.circle);
      c.querySelector('.bar i').style.width = Math.max(0, s.circle) / CIRCLE * 100 + '%';
    });
  }
  function renderCtrl() {
    const P = G.P, left = P.energy - P.spent, btn = $('lockBtn');
    $('energy').querySelector('b').textContent = G.phase === 'swap' ? 4 : left;
    $('energy').querySelector('span').textContent = '/ ' + (G.phase === 'swap' ? 4 : P.energy) + ' energy';
    $('deckN').textContent = `Deck ${P.deck.length}`;
    if (G.phase === 'swap') { btn.textContent = G.marks.length ? `Swap ${G.marks.length}` : 'Keep hand'; btn.disabled = false; }
    else { btn.textContent = 'Lock in'; btn.disabled = G.phase !== 'summon'; }
  }
  function cardEl(id) {
    const h = HERO[id], c = el('button', 'lt-hc'); c.type = 'button';
    c.style.setProperty('--rc', RC[h.rarity]);
    const kw = kwOf(id);
    c.innerHTML = `<span class="art"><img src="/assets/v2/heroes/${id}.webp" alt="" draggable="false" loading="lazy"></span>
      <i class="cost">${COST[h.rarity]}</i>${kw ? `<i class="ckw">${kw}</i>` : ''}
      <span class="nm">${shortName(id)}</span><span class="st">${statLine(h.stats, Math.round(h.stats.health * 1.5))}</span>`;
    return c;
  }
  function renderHand() {
    const hand = $('hand'); hand.innerHTML = '';
    const left = G.P.energy - G.P.spent;
    G.P.hand.forEach((id, idx) => {
      const c = cardEl(id);
      if (G.phase === 'swap') c.classList.toggle('marked', G.marks.includes(idx));
      else if (COST[HERO[id].rarity] > left) c.classList.add('dim');
      if (G.sel === id && G.phase === 'summon') c.classList.add('sel');
      c.addEventListener('click', () => tapCard(id, idx));
      hand.appendChild(c);
    });
    if (!G.P.hand.length) hand.appendChild(el('p', 'lt-empty', 'No cards in hand.'));
  }
  // size the sprites in the table slots to fit
  function sizeSprites() {
    const s = $('rowMe').children[0]; if (!s) return;
    const w = s.clientWidth, h = s.clientHeight - 26;
    const k = Math.max(.3, Math.min(w / 140, h / 150));
    document.documentElement.style.setProperty('--spr', Math.round(160 * k) + 'px');
  }
  addEventListener('resize', sizeSprites);

  // ---- the selected card: what it does, and what it would do in each lane
  function previewEl(id, i) {
    const u = makeUnit(id, i), opp = G.O.lanes[i], mult = id === 'kevin' ? 1 : 1.5, mine = G.P.lanes[i];
    const lines = [];
    if (opp) {
      const first = (u.kw === 'Quick') || u.spd > opp.spd, tie = u.kw !== 'Quick' && u.spd === opp.spd;
      lines.push(`<b class="${first ? 'g' : tie ? '' : 'r'}">${tie ? 'Coin flip first' : first ? 'Strikes first' : 'Strikes second'}</b>`);
      lines.push(`Would deal ${Math.max(1, Math.round(Math.max(1, u.atk - opp.def / 3) * mult))}`);
    } else lines.push(`<b class="g">Hits circle for ${Math.round(u.atk * mult)}</b>`);
    lines.push(u.bonus ? '<b class="g">Place bonus +20%</b>' : '<span class="m">No place bonus</span>');
    if (mine) lines.push(`<span class="r">Sends ${shortName(mine.id)} back</span>`);
    return el('div', 'lt-prev', lines.join('<br>'));
  }
  function showInfo(id) {
    const inf = $('info');
    if (!id) { inf.hidden = true; return; }
    const h = HERO[id], kw = KW[id];
    inf.innerHTML = `<div class="hd"><b>${h.name}</b> <span style="color:${RC[h.rarity]}">${h.rarity}</span> · costs ${COST[h.rarity]}</div>
      <div class="mv"><i class="tag">${moveName(id)}</i> ${kw ? `<b>${kw[0]}:</b> ${kw[1]}${id === 'kevin' ? '' : ' Its first hit does 1.5 times the damage.'}` : 'Its first hit does 1.5 times the damage.'}</div>
      <div class="st">${statLine(h.stats, Math.round(h.stats.health * 1.5))}</div>
      <div class="tip">Now tap one of your lanes. The lane boxes show what would happen.</div>`;
    inf.hidden = false;
  }

  // ---- player input
  function tapCard(id, idx) {
    if (G.phase === 'swap') {
      const k = G.marks.indexOf(idx);
      if (k >= 0) G.marks.splice(k, 1); else if (G.marks.length < (D.swap || 2)) G.marks.push(idx); else say('Only 2 swaps! Untap one first.', 'point_you');
      return render();
    }
    if (G.phase !== 'summon') return;
    G.sel = G.sel === id ? null : id;
    showInfo(G.sel);
    if (G.sel && COST[HERO[id].rarity] > G.P.energy - G.P.spent) say(`Not enough energy for ${shortName(id)} yet.`, 'sulk');
    render();
  }
  function tapLane(i) {
    if (G.phase !== 'summon') return;
    const P = G.P;
    if (!G.sel) {
      if (P.pend[i]) { P.hand.push(P.pend[i]); P.spent -= COST[HERO[P.pend[i]].rarity]; P.pend[i] = null; say('Okay, back in your hand.', 'point_you'); render(); }
      return;
    }
    const id = G.sel, cost = COST[HERO[id].rarity];
    let left = P.energy - P.spent + (P.pend[i] ? COST[HERO[P.pend[i]].rarity] : 0);
    if (cost > left) { say(`Not enough energy for ${shortName(id)}!`, 'sulk'); return; }
    if (P.pend[i]) { P.hand.push(P.pend[i]); P.spent -= COST[HERO[P.pend[i]].rarity]; }
    P.pend[i] = id; P.spent += cost; P.hand.splice(P.hand.indexOf(id), 1);
    G.sel = null; showInfo(null);
    say(P.lanes[i] ? `${shortName(id)} will take over that lane.` : `${shortName(id)} is ready. Tap it again to undo.`, 'point_you');
    render();
  }
  $('lockBtn').addEventListener('click', () => {
    if (G.phase === 'swap') {
      const P = G.P, out = G.marks.sort((a, b) => b - a).map(k => P.hand.splice(k, 1)[0]);
      out.forEach(() => { if (P.deck.length) P.hand.push(P.deck.shift()); });
      P.deck.push(...out); G.marks = [];
      return startRound();
    }
    if (G.phase === 'summon') lockIn();
  });

  // ---- the computer player
  function aiPlay() {
    const O = G.O, P = G.P;
    let left = O.energy;
    for (let guard = 0; guard < 4; guard++) {
      const score = l => {
        if (O.pend[l]) return -1;
        if (!O.lanes[l] && P.lanes[l]) return 3;          // block a hero that is free to hit our circle
        if (!O.lanes[l]) return 2;                         // take an empty lane
        if (O.lanes[l].hp < O.lanes[l].max * .35) return 1; // swap out a nearly beaten hero
        return -1;
      };
      const lanes = [0, 1, 2].filter(l => score(l) > 0);
      if (!lanes.length) break;
      const best = Math.max(...lanes.map(score)), top = lanes.filter(l => score(l) === best);
      const cards = O.hand.filter(id => COST[HERO[id].rarity] <= left).sort((a, b) => COST[HERO[b].rarity] - COST[HERO[a].rarity]);
      if (!cards.length) break;
      // a nearly beaten hero only gets replaced by something that is at least as dear
      const card = cards[0];
      if (best === 1 && COST[HERO[card].rarity] < COST[HERO[O.lanes[top[0]].id].rarity]) break;
      const lane = top.find(l => helped(card, G.arenas[l])) ?? top[Math.floor(rnd() * top.length)];
      O.pend[lane] = card; O.hand.splice(O.hand.indexOf(card), 1); left -= COST[HERO[card].rarity];
    }
  }

  // ---- the round
  async function startRound() {
    G.round++;
    const tok = G.token;
    [G.P, G.O].forEach(s => { s.energy = Math.min(10, 3 + G.round); s.spent = 0; if (G.round > 1 && s.deck.length) s.hand.push(s.deck.shift()); });
    G.phase = 'busy'; G.sel = null; render();
    // burns tick at the start of the round
    let burned = false;
    for (const s of [G.P, G.O]) for (let i = 0; i < 3; i++) {
      const u = s.lanes[i];
      if (u && u.burn > 0) {
        burned = true; u.burn--; u.hp -= 4; updUnit(u); popAt(slot(s, i), '-4 burn', 'burn');
        if (u.hp <= 0) await sendBack(s, i, true);
      }
    }
    if (burned) { say('Hot hot hot! The burns sting.', 'point_them'); await wait(700); if (tok !== G.token) return; }
    G.phase = 'summon';
    say(G.round === 1 ? 'Pick your heroes! Tap a card, then a lane.' : G.round > ROUNDS ? 'All square! One more round!' : 'Pick your heroes!', 'point_you');
    render();
  }

  async function lockIn() {
    const tok = G.token;
    G.phase = 'busy'; G.sel = null; showInfo(null);
    aiPlay(); render();
    say('Here they come!', 'point_them');
    // reveal: lane by lane, both sides flip, the hero steps out
    for (let i = 0; i < 3; i++) {
      let any = false;
      for (const s of [G.P, G.O]) {
        const id = s.pend[i]; if (!id) continue; any = true;
        const sl = slot(s, i), back = sl.querySelector('.lt-back');
        if (back) { back.classList.add('flip'); back.innerHTML = `<img src="/assets/v2/heroes/${id}.webp" alt="">`; back.style.setProperty('--rc', RC[HERO[id].rarity]); }
        preload(id);
      }
      if (!any) continue;
      await wait(300); if (tok !== G.token) return;
      for (const s of [G.P, G.O]) {
        const id = s.pend[i]; if (!id) continue;
        const old = s.lanes[i];
        if (old) { s.deck.push(old.id); old.el && old.el.remove(); }
        s.lanes[i] = makeUnit(id, i); s.pend[i] = null;
      }
      renderSlots();
      for (const s of [G.P, G.O]) { const u = s.lanes[i]; if (u && u.el && !u.el.dataset.in) { u.el.dataset.in = 1; u.el.classList.add('hop'); } }
      await wait(200); if (tok !== G.token) return;
    }
    await wait(250); if (tok !== G.token) return;
    say('Brawl time!', 'point_them');
    for (let i = 0; i < 3 && !G.over; i++) { await clash(i); if (tok !== G.token) return; }
    if (G.over) return finish();
    render();
    if (G.round >= ROUNDS && G.P.circle !== G.O.circle) return finish();
    if (G.round >= ROUNDS + 4) return finish();      // safety: stop after four extra rounds
    await wait(400); if (tok !== G.token) return;
    startRound();
  }

  // ---- one strike: the numbers. Returns what happened so the clash can show it.
  function resolve(att, side, lane) {
    const foe = other(side), tgt = foe.lanes[lane], sig = att.sig; att.sig = false;
    const mult = sig && att.id !== 'kevin' ? 1.5 : 1;
    const crit = rnd() < Math.min(.5, att.luck / 300);
    const r = { att, side, lane, sig, crit, tgt, dmg: 0, blocked: false, ko: false, circle: 0, pierce: 0, splash: [], heal: [], burn: false };
    if (tgt) {
      let d = Math.max(1, Math.round(Math.max(1, att.atk - tgt.def / 3) * mult * (crit ? 2 : 1)));
      if (tgt.shield) { tgt.shield = false; r.blocked = true; d = 0; }
      r.dmg = d; tgt.hp -= d;
      if (tgt.hp <= 0) { r.ko = true; if (sig && att.kw === 'Pierce' && tgt.hp < 0) { r.pierce = -tgt.hp; foe.circle -= r.pierce; } }
      if (sig && att.kw === 'Burn' && !r.ko && !r.blocked) { tgt.burn = 2; r.burn = true; }
    } else {
      r.circle = Math.round(att.atk * mult * (crit ? 2 : 1)); foe.circle -= r.circle;
    }
    if (sig && att.kw === 'Splash') {
      [lane - 1, lane + 1].forEach(l => {
        const u = foe.lanes[l]; if (!u) return;
        let d = Math.max(1, Math.round(Math.max(1, att.atk - u.def / 3) * mult / 2));
        if (u.shield) { u.shield = false; d = 0; }
        u.hp -= d; r.splash.push({ l, u, d });
      });
    }
    if (sig && att.kw === 'Heal') {
      [lane - 1, lane + 1].forEach(l => { const u = side.lanes[l]; if (!u) return; const before = u.hp; u.hp = Math.min(u.max, u.hp + 6); r.heal.push({ l, u, d: u.hp - before }); });
    }
    return r;
  }

  // ---- the clash: the two heroes step into a side-on view of the lane's place and strike
  const clashEl = $('clash');
  let C = null;     // the open clash: geometry and parts
  function openClash(i) {
    const pu = G.P.lanes[i], ou = G.O.lanes[i], a = G.arenas[i];
    const W = clashEl.parentNode.clientWidth, H = clashEl.parentNode.clientHeight, pad = 8;
    const fm = u => (u && META[u.id].fight) || { w: 200, h: 170, bx: 4, by: 4 };
    const fp = fm(pu), fo = fm(ou);
    const maxW = Math.max(pu ? fp.w : 0, ou ? fo.w : 0, 200);
    const tall = Math.max(pu ? fp.by : 0, ou ? fo.by : 0);
    let S = Math.min(1.5, (W - 2 * pad) / maxW, (W - 2 * pad - 30) / (320 + (pu ? fp.bx : 0) + (ou ? fo.bx : 0)), (H - 40) / (160 + tall));
    S = Math.max(.4, S);
    const floor = 44;     // px from the bottom where the feet stand
    clashEl.innerHTML = `<div class="cl-bg" style="background-image:url(/assets/v2/duel/arena_${a}${W > H ? '_w' : ''}.webp)"></div>
      <div class="cl-title">${(PLACE[a] || {}).name || a}<span>Lane ${i + 1}</span></div><div class="cl-tag"></div>`;
    C = { i, S, W, H, floor, parts: new Map() };
    [[G.P, pu, fp], [G.O, ou, fo]].forEach(([side, u, f]) => {
      const mine = side === G.P;
      if (!u) {   // nobody here: the other circle stands in
        const ring = el('div', 'cl-ring ' + (mine ? 'me' : 'them'), `<i class="ring"></i><b>${mine ? 'Your' : 'Their'} circle</b><em>${Math.max(0, side.circle)}</em>`);
        clashEl.appendChild(ring); C.parts.set(side, { ring }); return;
      }
      const size = 160 * S, feet = (META[u.id].front.feet || 6) * S;
      const x = mine ? pad + f.bx * S : W - pad - f.bx * S - size;
      const wrap = el('div', 'cl-side ' + (mine ? 'me' : 'them'));
      Object.assign(wrap.style, { left: x + 'px', bottom: (floor - feet) + 'px', width: size + 'px', height: size + 'px' });
      const mv = el('div', 'cl-mv');
      const img = el('img', 'cl-idle'); img.src = idleSrc(u.id); img.alt = HERO[u.id].name; mv.appendChild(img);
      let fight = null;
      if (META[u.id].fight) {
        fight = el('div', 'cl-fight');
        Object.assign(fight.style, { left: -f.bx * S + 'px', top: -f.by * S + 'px', width: f.w * S + 'px', height: f.h * S + 'px',
          backgroundImage: `url(${f.src})`, backgroundSize: `${f.cols * f.w * S}px ${Math.ceil(f.n / f.cols) * f.h * S}px` });
        mv.appendChild(fight);
      }
      wrap.appendChild(mv); clashEl.appendChild(wrap);
      const plate = el('div', 'cl-plate ' + (mine ? 'me' : 'them'), `<span class="nm">${shortName(u.id)}${u.bonus ? ' <i class="bon">+20%</i>' : ''}</span><span class="atk" style="color:${COL.attack}">A${u.atk}</span><span class="hb"><i></i><em></em></span>`);
      Object.assign(plate.style, { left: Math.max(4, Math.min(W - 124, x + size / 2 - 60)) + 'px' });
      clashEl.appendChild(plate);
      C.parts.set(side, { u, wrap, mv, img, fight, plate, f, x, size });
      updPlate(side);
    });
    clashEl.hidden = false;
    requestAnimationFrame(() => clashEl.classList.add('on'));
  }
  function updPlate(side) {
    const p = C && C.parts.get(side); if (!p || !p.u) return;
    const u = p.u, pct = Math.max(0, u.hp) / u.max * 100, bar = p.plate.querySelector('.hb i');
    bar.style.width = pct + '%'; bar.style.background = pct > 50 ? COL.health : pct > 25 ? COL.speed : COL.attack;
    p.plate.querySelector('.hb em').textContent = Math.max(0, u.hp) + '/' + u.max;
  }
  async function closeClash() {
    const mine = C; clashEl.classList.remove('on'); await wait(160); if (C !== mine) return; clashEl.hidden = true; clashEl.innerHTML = ''; C = null;
  }
  function popIn(x, y, text, cls) {
    const p = el('div', 'lt-pop ' + (cls || ''), text);
    p.style.left = x + 'px'; p.style.top = y + 'px';
    clashEl.appendChild(p); setTimeout(() => p.remove(), 1400 / SPD);
  }
  function popAt(node, text, cls) {
    const p = el('div', 'lt-pop small ' + (cls || ''), text);
    node.appendChild(p); setTimeout(() => p.remove(), 1400 / SPD);
  }
  const headOf = side => { const p = C.parts.get(side); if (p.ring) return [p.ring.offsetLeft + p.ring.offsetWidth / 2, p.ring.offsetTop + 4]; return [p.x + p.size / 2, C.H - C.floor - p.size * .85]; };
  function flash(node, cls, ms) { node.classList.remove(cls); void node.offsetWidth; node.classList.add(cls); setTimeout(() => node.classList.remove(cls), ms / SPD); }
  function hitCircle(side, n, cls) {
    const c = $(side === G.P ? 'circMe' : 'circThem');
    renderCircles();
    flash(c, CALM ? 'hitcalm' : 'hit', 500);
    const p = C && C.parts.get(side);
    if (p && p.ring) { p.ring.querySelector('em').textContent = Math.max(0, side.circle); flash(p.ring, CALM ? 'hitcalm' : 'hit', 500); }
    if (C) { const [x, y] = p && p.ring ? headOf(side) : [side === G.P ? 40 : C.W - 40, 30]; popIn(x, y, '-' + n, cls || 'circ'); }
  }

  function playSheet(p, dur) {
    return new Promise(res => {
      const f = p.f, S = C.S, t0 = performance.now(), D2 = dur / SPD;
      p.wrap.classList.add('fighting');
      const step = now => {
        const k = Math.min(f.n - 1, Math.floor((now - t0) / D2 * f.n));
        p.fight.style.backgroundPosition = `${-(k % f.cols) * f.w * S}px ${-Math.floor(k / f.cols) * f.h * S}px`;
        if (now - t0 < D2) requestAnimationFrame(step); else { p.wrap.classList.remove('fighting'); res(); }
      };
      requestAnimationFrame(step);
    });
  }

  async function strike(att, side, lane) {
    const tok = G.token, foe = other(side);
    await preload(att.id);
    if (tok !== G.token || !C) return null;
    const r = resolve(att, side, lane);
    const pa = C.parts.get(side), pt = C.parts.get(foe);
    const tag = clashEl.querySelector('.cl-tag');
    const land = () => {
      // the hit lands
      if (r.tgt) {
        updPlate(foe);
        const [x, y] = headOf(foe);
        if (r.blocked) popIn(x, y, 'Blocked!', 'block');
        else popIn(x, y, (r.crit ? 'Crit! ' : '') + r.dmg, r.crit ? 'crit' : '');
        if (!r.blocked) { flash(pt.mv, 'white', 160); if (!CALM) flash(pt.wrap, 'knock', 260); }
        if (r.burn) setTimeout(() => popIn(x, y - 26, 'Burning!', 'burn'), 250 / SPD);
        if (r.pierce) hitCircle(foe, r.pierce, 'pierce');
      } else hitCircle(foe, r.circle, r.crit ? 'crit' : 'circ');
      r.splash.forEach(s => G.afterPops.push([foe, s.l, s.d ? 'Splash -' + s.d : 'Blocked!', 'splash']));
      r.heal.forEach(s => G.afterPops.push([side, s.l, '+' + s.d, 'heal']));
      if (r.splash.length) popIn(C.W / 2, 50, 'Splash! Next door too', 'splash');
      if (r.heal.length) popIn(C.W / 2, 50, 'Healing the neighbours!', 'heal');
      if (r.pierce) popIn(C.W / 2, 74, 'Pierced through! -' + r.pierce, 'pierce');
    };
    if (r.sig && pa.fight) {
      tag.innerHTML = `${moveName(att.id)}${att.kw ? ` <i>${att.kw}</i>` : ''}`; tag.classList.add('on');
      const dur = 900, play = playSheet(pa, dur);
      await wait(dur * .58); if (tok !== G.token) return r; land();
      await play; tag.classList.remove('on');
    } else {
      if (r.sig) { tag.innerHTML = `${moveName(att.id)}${att.kw ? ` <i>${att.kw}</i>` : ''}`; tag.classList.add('on'); }
      if (!CALM) flash(pa.wrap, 'lunge', 300);
      await wait(150); if (tok !== G.token) return r; land();
      await wait(250); tag.classList.remove('on');
    }
    att.sig = false;
    await wait(170);
    return r;
  }

  async function clash(i) {
    const pu = G.P.lanes[i], ou = G.O.lanes[i];
    if (!pu && !ou) return;
    const tok = G.token;
    G.afterPops = [];
    openClash(i);
    await wait(200); if (tok !== G.token) return;
    let order;
    if (pu && ou) {
      const q1 = pu.sig && pu.kw === 'Quick', q2 = ou.sig && ou.kw === 'Quick';
      const pFirst = q1 !== q2 ? q1 : pu.spd !== ou.spd ? pu.spd > ou.spd : rnd() < .5;
      order = pFirst ? [[pu, G.P], [ou, G.O]] : [[ou, G.O], [pu, G.P]];
      say(`${shortName(order[0][0].id)} is faster and goes first!`, order[0][1] === G.P ? 'point_you' : 'point_them');
    } else order = [[pu || ou, pu ? G.P : G.O]];
    for (const [u, s] of order) {
      if (u.hp <= 0 || s.lanes[i] !== u) continue;
      await strike(u, s, i); if (tok !== G.token) return;
      // anyone out of health is sent back, here and next door
      for (const side of [G.P, G.O]) {
        const v = side.lanes[i];
        if (v && v.hp <= 0) { const p = C.parts.get(side); if (p && p.wrap) { p.wrap.classList.add('gone'); p.plate.classList.add('gone'); } }
      }
      if (G.P.circle <= 0 || G.O.circle <= 0) { G.over = true; break; }
    }
    await wait(350); if (tok !== G.token) return;
    await closeClash(); if (tok !== G.token) return;
    // send back the beaten, in this lane and the splash lanes
    for (const side of [G.P, G.O]) for (let l = 0; l < 3; l++) if (side.lanes[l] && side.lanes[l].hp <= 0) await sendBack(side, l, l === i);
    renderSlots();
    G.afterPops.forEach(([s, l, t, c]) => popAt(slot(s, l), t, c));
    G.afterPops = [];
    if (G.P.circle <= 0 || G.O.circle <= 0) G.over = true;
    await wait(150);
  }

  async function sendBack(side, l, quiet) {
    const u = side.lanes[l]; if (!u) return;
    side.lanes[l] = null;
    const comes = u.id === 'kevin' && !side.backUsed;
    if (comes) { side.backUsed = true; side.hand.push('kevin'); }
    if (u.el) {
      if (!quiet) { u.el.classList.add('gone'); await wait(300); }
      u.el.remove();
    }
    popAt(slot(side, l), comes ? 'Back to hand!' : 'Sent back', comes ? 'heal' : 'ko');
    if (comes) say('Kevin wandered back into the hand. Of course he did.', 'point_you');
  }

  function finish() {
    G.phase = 'over'; G.over = true; render();
    const P = G.P.circle, O = G.O.circle, win = P > O;
    const broke = P <= 0 || O <= 0;
    $('endImg').src = `/assets/v2/duel/smudge_${win ? 'cheer' : 'sulk'}.webp`;
    $('endT').textContent = win ? 'We won!' : P === O ? 'A draw!' : 'They won this one.';
    $('endP').textContent = (broke ? (win ? 'Their circle cracked right open! ' : 'Our circle cracked. Ouch. ') : `After ${G.round} rounds, `) +
      `${broke ? 'Your' : 'your'} circle: ${Math.max(0, P)}. Theirs: ${Math.max(0, O)}.` + (win ? ' I knew it! Mostly.' : ' I will polish the circle and we go again.');
    say(win ? 'We won! We actually won!' : 'Next time. I have a good feeling about next time.', win ? 'cheer' : 'sulk');
    $('end').hidden = false;
  }

  // ---- Smudge's line at the top
  function say(text, pose) {
    $('say').textContent = text;
    if (pose) $('sayImg').src = `/assets/v2/duel/smudge_${pose}.webp`;
  }

  // ---- buttons
  $('howBtn').addEventListener('click', () => $('how').hidden = false);
  $('howClose').addEventListener('click', () => $('how').hidden = true);
  $('spdBtn').addEventListener('click', () => { SPD = SPD === 1 ? 2 : 1; $('spdBtn').textContent = SPD + 'x'; document.documentElement.style.setProperty('--spd', SPD); });
  const restart = () => { G && (G.token = null); clashEl.hidden = true; clashEl.innerHTML = ''; C = null; newDuel(); };
  $('newBtn').addEventListener('click', restart);
  $('endNew').addEventListener('click', restart);
  $('endLook').addEventListener('click', () => $('end').hidden = true);
  document.documentElement.style.setProperty('--spd', 1);

  window.__lab = { get G() { return G; } };   // for the test script
  newDuel();
})();
