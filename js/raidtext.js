/* OverSummoned pixel raids: the words. TEST BUILD.
   Every line is written from one fight event, so the numbers in the text are the real ones and the log can
   never say something the stage did not show. Smudge is the one writing it down. Picks between lines with its
   own seeded dice, so a replay reads the same. */
(function (root) {
  'use strict';
  const BOSS = {
    ninth: {
      name: 'The Drowned Ninth',
      intro: 'A whole legion went missing once, ship and all. Nobody ever found them. I think the river did, and I think it kept them, and I think they are all one thing now.',
      enter: ['The river stands up. It is a ship. It is looking at us.', 'Something huge comes up out of the Tiber with a hundred oars and every helmet still on.'],
      rake: ['The oars come down like claws on {who}.', '{boss} rakes its oars across {who}.', 'A whole bank of oars lands on {who}.'],
      volley: ['Every helmet on deck turns at once. Spears. Lots of spears.', 'The legion throws together, the way they were taught.'],
      windup: ['The oars all lift at once. The eye goes very bright. Oh no. It is going to ram us!', 'It is backing up. Why is it backing up? Shield! Somebody shield!'],
      ram: ['RAMMING SPEED. The whole ship comes through the pier.', 'It hits everybody at once. That is what the bronze bit on the front is for.'],
      phase: ['The eagle on its back starts to glow. They are not retreating. They never learned how.'],
      win: ['The mast goes. The eye goes dark. {boss} slides back under, one oar at a time, and the river closes over it.'],
      lose: ['Everybody is in the river. I am writing this from behind a barrel. We will come back with more friends.'],
      timeout: ['The tide comes in and takes the pier back. We ran out of dock before it ran out of ship.']
    }
  };
  const L = {
    start: ['Five of ours on the Roman dock. I am staying back here with the snacks.'],
    walk: ['Off they go along the quay.', 'On to the next bit. Nobody fall in.'],
    pick: ['They try it: {label}.'],
    ok: ['It worked! {text}', 'Yes! {text}'],
    okTail: [' That takes a little off the big one before we even get there.'],
    bad: ['Oh dear. {text}', 'That did not go well. {text}'],
    badTail: [' Everybody loses a bit of health.'],
    attack: ['{who} gets one in for {dmg}.', '{who} hits it for {dmg}.', '{who} lands a good one. {dmg}.', '{dmg} from {who}!'],
    crit: ['{who} finds the soft plank! {dmg}!', 'Ooh, right in the eye. {who} for {dmg}!', 'HUGE one from {who}. {dmg}!'],
    second: ['And again! {who} for {dmg} more.', '{who} is too quick for it. Another {dmg}.'],
    hit: [' {who} takes {dmg}.', ' That is {dmg} off {who}.'],
    miss: [' It misses {who} completely.'],
    ko: [' {who} is down!'],
    shielded: [' The Ironskin takes half of it.'],
    brace: [' Kevin stands in the way and it lands softer.'],
    round: ['Round {n}.'],
    potion_heal: ['Healing Draught! Everybody up gets some health back.'],
    potion_shield: ['Ironskin Draught! The next three hits land half as hard.'],
    potion_fury: ['Fury Draught! The next three blows land much harder.'],
    win_tail: ['We did it! I am putting this on the good page.'],
    ab: {
      'Spear Throw': ['Brokk opens with the spear. Everybody hits harder this round.'],
      'Boarding Party': ['Blackbear yells BOARDERS and the cannon agrees. Two rounds of harder hits.'],
      'Feedback': ['Roxy turns it up. The big one is hitting a bit softer now.', 'More feedback from Roxy. It really does not like that.'],
      'Cardio': ['Jazzmin makes everyone jog on the spot. The team is quicker now.'],
      'Extra Life': ['1UP! Pam says that one did not count. They go again.'],
      'Wild Card': ['Florida Man does something. I do not know what. It helped!', 'Florida Man throws the gator. Everyone hits harder now.'],
      'Wild Card bad': ['Florida Man does something. It bit him.'],
      'Cannot Be Killed': ['{name} was down. Raspawtin says no. {name} is back up.'],
      'Nine Lives': ['Everybody was down. Cleocatra had lives to spare. EVERYBODY is back up!'],
      'Distraction': ['Lola waves the fan and it swings at nothing.']
    }
  };
  function create(seed, names, bossId) {
    let a = (seed ^ 0x9E3779B9) >>> 0;
    const rnd = () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    const pick = arr => arr[Math.floor(rnd() * arr.length)], B = BOSS[bossId];
    const fill = (t, o) => t.replace(/\{(\w+)\}/g, (m, k) => o[k] != null ? o[k] : m), nm = id => names[id] || id;
    // returns [{ text, cls }] for one event; an empty list means the stage shows it but the log stays quiet
    function lines(e, ctx) {
      switch (e.t) {
        case 'start': return [{ text: pick(L.start), cls: 'scene' }, { text: B.intro, cls: 'scene' }];
        case 'walk': return e.to === 'boss' ? [] : [{ text: pick(L.walk), cls: 'mut' }];
        case 'room': return [{ text: ctx.room.text, cls: 'scene' }];
        case 'pick': return [{ text: fill(pick(L.pick), { label: e.label }), cls: 'you' }];
        case 'room_result': { const c = ctx.room.choices[e.k]; return [e.ok ? { text: fill(pick(L.ok), { text: c.ok }) + pick(L.okTail), cls: 'good' } : { text: fill(pick(L.bad), { text: c.bad }) + pick(L.badTail), cls: 'bad' }]; }
        case 'ability': { const key = e.move === 'Wild Card' && e.good === false ? 'Wild Card bad' : e.move; return [{ text: fill(pick(L.ab[key] || ['{who} uses ' + e.move + '.']), { who: nm(e.who) }), cls: 'ability' }]; }
        case 'boss_enter': return [{ text: pick(B.enter), cls: 'boss' }];
        case 'round': return [{ text: fill(pick(L.round), e), cls: 'tag' }];
        case 'attack': return [{ text: fill(pick(e.second ? L.second : e.crit ? L.crit : L.attack), { who: nm(e.who), dmg: e.dmg }), cls: e.crit ? 'crit' : 'hit' }];
        case 'boss_windup': return [{ text: pick(B.windup), cls: 'warn' }];
        case 'boss_phase': return [{ text: pick(B.phase), cls: 'boss' }];
        case 'boss_attack': {
          const who = e.hits.map(h => nm(h.who)), list = who.length > 1 ? who.slice(0, -1).join(', ') + ' and ' + who[who.length - 1] : who[0];
          let t = fill(pick(e.big ? B.ram : B[e.move]), { boss: B.name, who: list });
          if (e.big || e.hits.length > 2) { const tot = e.hits.reduce((x, h) => x + h.dmg, 0); t += ' ' + tot + ' in all.'; }
          else e.hits.forEach(h => { t += fill(pick(h.miss ? L.miss : L.hit), { who: nm(h.who), dmg: h.dmg }); });
          if (e.shielded) t += pick(L.shielded); else if (e.brace && !e.hits.every(h => h.miss)) t += pick(L.brace);
          e.hits.filter(h => h.ko).forEach(h => { t += fill(pick(L.ko), { who: nm(h.who) }); });
          const out = [{ text: t, cls: 'foe' }]; if (e.hits.some(h => h.miss)) out.push({ text: pick(L.ab.Distraction), cls: 'ability' }); return out;
        }
        case 'revive': return [{ text: fill(pick(L.ab[e.move]), { name: e.who.map(w => nm(w.id)).join(', ') }), cls: 'ability' }];
        case 'potion': return [{ text: pick(L['potion_' + e.id]), cls: 'good' }];
        case 'end': return e.win ? [{ text: fill(pick(B.win), { boss: B.name }), cls: 'scene' }, { text: pick(L.win_tail), cls: 'good' }] : [{ text: pick(e.timeout ? B.timeout : B.lose), cls: 'bad' }];
      }
      return [];
    }
    return { lines, boss: B };
  }
  const api = { create, BOSS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.RaidText = api;
})(typeof window !== 'undefined' ? window : globalThis);
