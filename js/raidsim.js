/* OverSummoned pixel raids: the fight rules. TEST BUILD, not wired into the live game.
   Rules only. No drawing, no clock, no Math.random. The same seed and the same player inputs
   (room choices, potions) always give the same raid, so it can be replayed and later checked on a server.

   Use:  const raid = RaidSim.create({ team, boss, rooms, seed });
         let step = raid.next();            // { events: [...], wait: null | 'choice' | 'done' }
         raid.choose(index);                // answer a room choice, then call next() again
         raid.drink('heal' | 'shield' | 'fury');   // lands before the next action
   Every event is plain data. The stage draws it and the log writes it, so the two always agree. */
(function (root) {
  'use strict';
  const RULES = {
    hpMult: 8, rounds: 16, roomDiff: 75, roomBonus: 0.08, roomHurt: 0.12, weak: 1.5, resist: 0.6,
    breachCap: 0.5, braceCap: 0.3, sapCap: 0.4, front: [5, 3, 2, 1, 1],
    potions: { heal: { amount: 0.35 }, shield: { amount: 0.5, hits: 3 }, fury: { amount: 0.6, blows: 3 } }
  };
  const STATS = ['attack', 'defense', 'health', 'speed', 'luck'];

  function rng(seed) { let a = (seed >>> 0) || 1; return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

  function create(cfg) {
    const R = Object.assign({}, RULES, cfg.rules || {}), rnd = rng(cfg.seed), B = cfg.boss;
    const mult = k => k === B.weak ? R.weak : k === B.resist ? R.resist : 1;
    const heroes = cfg.team.map((h, i) => {
      const s = {}; STATS.forEach(k => s[k] = Math.round((h.stats[k] || 0) * mult(k)));
      const max = Math.max(1, Math.round((h.stats.health || 1) * R.hpMult * mult('health')));
      return { id: h.id, name: h.name, pos: i, s, max, hp: max, up: true };
    });
    const st = { bhp: B.hp, bmax: B.hp, round: 0, breach: 0, sap: 0, speedUp: 0, shield: 0, fury: 0, phase: 1, windup: null,
      used: {}, potions: Object.assign({ heal: 0, shield: 0, fury: 0 }, cfg.potions || {}), win: null };
    const pending = []; let choice = null;
    const by = id => heroes.find(h => h.id === id), on = id => { const h = by(id); return !!(h && h.up); };
    const alive = () => heroes.filter(h => h.up);
    const snap = () => heroes.map(h => ({ id: h.id, hp: h.hp, up: h.up }));
    const breach = () => Math.min(R.breachCap, st.breach + (st.round === 1 && on('brokk') ? 0.10 : 0) + (st.round >= 1 && st.round <= 2 && on('blackbear') ? 0.12 : 0));
    const brace = () => Math.min(R.braceCap, on('kevin') ? 0.08 : 0);
    const teamStat = k => alive().reduce((a, h) => a + h.s[k], 0) * (k === 'speed' ? 1 + st.speedUp : 1);

    function potionEvents() {
      const out = [];
      while (pending.length) {
        const id = pending.shift(); if (!(st.potions[id] > 0) || st.win !== null) continue; st.potions[id]--;
        const P = R.potions[id];
        if (id === 'heal') { const heals = alive().map(h => { const g = Math.min(h.max - h.hp, Math.round(h.max * P.amount)); h.hp += g; return { who: h.id, amount: g, hp: h.hp }; }); out.push({ t: 'potion', id, heals }); }
        if (id === 'shield') { st.shield = P.hits; out.push({ t: 'potion', id, hits: P.hits }); }
        if (id === 'fury') { st.fury = P.blows; out.push({ t: 'potion', id, blows: P.blows }); }
      }
      return out;
    }

    // a hero has just dropped to 0. Raspawtin picks up the first one each fight; Cleocatra saves a full wipe once.
    function fallen(h, out) {
      h.hp = 0; h.up = false;
      if (by('raspawtin') && !st.used.raspawtin) { st.used.raspawtin = true; h.up = true; h.hp = Math.max(1, Math.round(h.max * 0.25));
        out.push({ t: 'revive', by: 'raspawtin', move: 'Cannot Be Killed', who: [{ id: h.id, hp: h.hp }] }); return; }
      if (!alive().length && by('cleocatra') && !st.used.cleocatra) { st.used.cleocatra = true;
        heroes.forEach(x => { x.up = true; x.hp = Math.max(1, Math.round(x.max * 0.30)); });
        out.push({ t: 'revive', by: 'cleocatra', move: 'Nine Lives', who: heroes.map(x => ({ id: x.id, hp: x.hp })) }); }
    }

    function pickTarget() { const a = alive(); let tot = 0; const w = a.map((h, i) => (tot += R.front[Math.min(i, R.front.length - 1)])); let r = rnd() * tot; for (let i = 0; i < a.length; i++) if (r < w[i]) return a[i]; return a[a.length - 1]; }

    function bossHit(h, power, canMiss) {
      if (canMiss && on('lola') && rnd() < 0.10) return { who: h.id, miss: true, dmg: 0, hp: h.hp };
      const raw = B.attack * (st.phase === 2 ? B.phase2.attack : 1) * (0.85 + rnd() * 0.3) * power * (1 - st.sap);
      const dmg = Math.max(1, Math.round(Math.max(1, raw - h.s.defense / 3) * (1 - brace()) * (st.shield > 0 ? 1 - R.potions.shield.amount : 1)));
      h.hp = Math.max(0, h.hp - dmg); return { who: h.id, dmg, hp: h.hp, ko: h.hp <= 0 };
    }

    function* script() {
      yield { events: [{ t: 'start', boss: B.id, team: snap(), bossHp: st.bhp }], wait: null };
      // ---- the rooms on the way in
      for (let i = 0; i < cfg.rooms.length; i++) {
        const rm = cfg.rooms[i], pre = [{ t: 'walk', to: 'room', i }];
        if (on('florida')) { const good = rnd() < 0.75; if (good) st.breach = Math.min(R.breachCap, st.breach + 0.10); else { const f = by('florida'), d = Math.min(f.hp - 1, Math.round(f.max * 0.08)); f.hp -= d; pre.push({ t: 'ability', who: 'florida', move: 'Wild Card', good: false, hurt: [{ who: 'florida', dmg: d, hp: f.hp }] }); }
          if (good) pre.push({ t: 'ability', who: 'florida', move: 'Wild Card', good: true, breach: 0.10 }); }
        const pct = c => Math.max(0.1, Math.min(0.95, teamStat(c.stat) / (teamStat(c.stat) + R.roomDiff)));
        pre.push({ t: 'room', i, id: rm.id, choices: rm.choices.map((c, k) => ({ k, label: c.label, stat: c.stat, pct: Math.round(pct(c) * 100) })) });
        choice = null; yield { events: pre, wait: 'choice' };
        const c = rm.choices[choice] || rm.choices[0], out = [{ t: 'pick', i, k: choice, label: c.label }];
        let ok = rnd() < pct(c);
        if (!ok && by('pam') && !st.used.pam) { st.used.pam = true; out.push({ t: 'ability', who: 'pam', move: 'Extra Life' }); ok = rnd() < pct(c); }
        if (ok) { st.bhp = Math.round(st.bhp * (1 - R.roomBonus)); out.push({ t: 'room_result', i, k: choice, ok: true, bossHp: st.bhp }); }
        else { const hurt = alive().map(h => { const d = Math.min(h.hp - 1, Math.round(h.max * R.roomHurt)); h.hp -= d; return { who: h.id, dmg: d, hp: h.hp }; }); out.push({ t: 'room_result', i, k: choice, ok: false, hurt }); }
        if (on('jazzmin')) { st.speedUp += 0.08; out.push({ t: 'ability', who: 'jazzmin', move: 'Cardio', speedUp: st.speedUp }); }
        yield { events: out, wait: null };
      }
      // ---- the boss
      yield { events: [{ t: 'walk', to: 'boss' }, { t: 'boss_enter', boss: B.id, bossHp: st.bhp }], wait: null };
      while (st.win === null) {
        st.round++;
        const open = potionEvents(); open.push({ t: 'round', n: st.round });
        if (st.round === 1 && on('brokk')) open.push({ t: 'ability', who: 'brokk', move: 'Spear Throw', breach: 0.10 });
        if (st.round === 1 && on('blackbear')) open.push({ t: 'ability', who: 'blackbear', move: 'Boarding Party', breach: 0.12 });
        if (on('roxy') && st.sap < R.sapCap) { st.sap = Math.min(R.sapCap, st.sap + 0.08); open.push({ t: 'ability', who: 'roxy', move: 'Feedback', sap: st.sap }); }
        yield { events: open, wait: null };
        // every hero still standing takes a swing, front to back
        for (const h of heroes) {
          if (!h.up || st.win !== null) continue;
          const ev = potionEvents();
          const strikes = rnd() < Math.min(0.5, h.s.speed * (1 + st.speedUp) / 400) ? 2 : 1;
          for (let n = 0; n < strikes && st.bhp > 0; n++) {
            const crit = rnd() < Math.min(0.5, h.s.luck / 300), fury = st.fury > 0; if (fury) st.fury--;
            const base = Math.max(2, h.s.attack * (0.85 + rnd() * 0.3) - B.defense * 0.5);
            const dmg = Math.max(1, Math.round(base * (crit ? 2 : 1) * (1 + breach()) * (fury ? 1 + R.potions.fury.amount : 1)));
            st.bhp = Math.max(0, st.bhp - dmg);
            const sig = (h.id === 'brokk' && st.round === 1 && n === 0) || (h.id === 'blackbear' && st.round <= 2 && n === 0);
            ev.push({ t: 'attack', who: h.id, dmg, crit, second: n === 1, fury, sig, bossHp: st.bhp });
          }
          if (st.bhp <= 0) { st.win = true; ev.push({ t: 'end', win: true, rounds: st.round, team: snap() }); yield { events: ev, wait: 'done' }; return; }
          if (st.phase === 1 && st.bhp <= st.bmax * B.phase2.at) { st.phase = 2; ev.push({ t: 'boss_phase', boss: B.id }); }
          yield { events: ev, wait: null };
        }
        // then the boss
        const ev = potionEvents();
        if (st.windup) { const hits = []; alive().forEach(h => { const r = bossHit(h, B.big.power, false); hits.push(r); });
          ev.push({ t: 'boss_attack', move: B.big.id, big: true, shielded: st.shield > 0, brace: brace() > 0, hits }); st.windup = null; hits.forEach(r => { if (r.ko) fallen(by(r.who), ev); }); }
        else { const two = alive().length > 1 && rnd() < (st.phase === 2 ? 0.6 : 0.35), hits = [];
          if (two) { const a = alive().slice(); for (let n = 0; n < 2 && a.length; n++) { const h = a.splice(Math.floor(rnd() * a.length), 1)[0]; hits.push(bossHit(h, B.moves.volley.power, true)); } }
          else hits.push(bossHit(pickTarget(), B.moves.rake.power, true));
          ev.push({ t: 'boss_attack', move: two ? 'volley' : 'rake', shielded: st.shield > 0, brace: brace() > 0, hits }); hits.forEach(r => { if (r.ko) fallen(by(r.who), ev); }); }
        if (st.shield > 0) st.shield--;
        if (!alive().length) { st.win = false; ev.push({ t: 'end', win: false, rounds: st.round, team: snap() }); yield { events: ev, wait: 'done' }; return; }
        if (st.round >= R.rounds) { st.win = false; ev.push({ t: 'end', win: false, timeout: true, rounds: st.round, team: snap() }); yield { events: ev, wait: 'done' }; return; }
        if (st.round % B.big.every === B.big.every - 1) { st.windup = B.big.id; ev.push({ t: 'boss_windup', move: B.big.id }); }
        yield { events: ev, wait: null };
      }
    }
    const gen = script(); let waiting = null, done = false;
    return {
      heroes, state: st, rules: R,
      next() { if (done) return { events: [], wait: 'done' }; if (waiting === 'choice' && choice === null) return { events: [], wait: 'choice' }; const r = gen.next(); if (r.done) { done = true; return { events: [], wait: 'done' }; } waiting = r.value.wait; if (waiting === 'done') done = true; return r.value; },
      choose(k) { if (waiting === 'choice') choice = k; },
      drink(id) { if (st.potions[id] > pending.filter(x => x === id).length) { pending.push(id); return true; } return false; }
    };
  }
  const api = { create, RULES, rng };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.RaidSim = api;
})(typeof window !== 'undefined' ? window : globalThis);
