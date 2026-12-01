/* The Fortune Engine: pure game maths (no rendering). Works in the browser and in Node. */
(function (root) {
  'use strict';
  // Regular symbols use the game's existing loot art (assets/v2/loot/<icon>.webp in Thievn/OverSummoned-game).
  var SYMBOLS = [
    { id: 'sock',     img: 'loot/j_rift_1.webp', name: 'Sock From No Particular Century', pay: [12, 30, 75],   note: "Time travel's only reliable product." },
    { id: 'teaspoon', img: 'loot/j_rift_6.webp', name: 'Slightly Cursed Teaspoon',        pay: [12, 30, 75],   note: 'Stirs clockwise. Only clockwise. Forever.' },
    { id: 'sandwich', img: 'loot/j_rift_2.webp', name: 'Half a Sandwich',                 pay: [18, 45, 120],  note: 'It fell through a hole in time. Still better than the canteen.' },
    { id: 'scroll',   img: 'loot/bath_scroll.webp', name: 'Soggy Scroll',                 pay: [18, 45, 120],  note: 'Probably a tax bill. It is always a tax bill.' },
    { id: 'potion',   img: 'loot/x_potion_heal.webp', name: 'Healing Draught',            pay: [30, 75, 220],  note: 'Gives the team back a third of its health.' },
    { id: 'denarius', img: 'loot/bath_coin.webp', name: 'Silver Denarius',                pay: [40, 110, 375], note: "A day's pay for a legionary. He will want it back." },
    { id: 'ledger',   img: 'loot/j_rift_7.webp', name: 'A Second, Smaller Ledger',        pay: [60, 180, 750], note: 'It hums. Smudge will not look at it.' },
    { id: 'otter',    img: 'sym/otter.png', name: 'Golden Otter', pay: [120, 450, 0], note: 'Five on a lit line wins the Engine Pot.', jackpot: true },
    { id: 'wild',     img: 'sym/wild.png',  name: 'Smudge (Wild)', pay: [150, 750, 3750], note: 'Stands in for everything except Rift Crates.', wild: true },
    { id: 'crate',    img: 'loot/x_crate.webp', name: 'Rift Crate', pay: [0, 0, 0], note: 'It fell out of a hole in time. It is ticking. Probably fine.', scatter: true }
  ];
  SYMBOLS.forEach(function (s) { s.loot = s.jackpot ? 'Gold Game Cartridge' : s.wild ? 'Black Pearl' : s.name; });
  var IDX = {}; SYMBOLS.forEach(function (s, i) { IDX[s.id] = i; });

  // reel strip weights (per reel). Wilds only on reels 2-4, chests on every reel.
  var W = {
    sock: [9, 9, 9, 9, 9], teaspoon: [9, 9, 9, 9, 9], sandwich: [7, 7, 7, 7, 7], scroll: [7, 7, 7, 7, 7],
    potion: [5, 5, 5, 5, 5], denarius: [4, 4, 4, 4, 4], ledger: [3, 3, 3, 3, 3], otter: [2, 2, 2, 2, 2],
    wild: [0, 2, 2, 2, 0], crate: [2, 2, 2, 2, 2]
  };
  function buildStrips() {
    var strips = [];
    for (var r = 0; r < 5; r++) {
      var bag = [];
      SYMBOLS.forEach(function (s) { for (var k = 0; k < W[s.id][r]; k++) bag.push(IDX[s.id]); });
      // deterministic spread: interleave so equal symbols are not clumped
      var rng = mulberry(1234 + r * 77), strip = bag.slice();
      for (var i = strip.length - 1; i > 0; i--) { var j = Math.floor(rng() * (i + 1)); var t = strip[i]; strip[i] = strip[j]; strip[j] = t; }
      strips.push(strip);
    }
    return strips;
  }
  function mulberry(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

  var LINES = [
    [1,1,1,1,1],[0,0,0,0,0],[2,2,2,2,2],[0,1,2,1,0],[2,1,0,1,2],
    [0,0,1,2,2],[2,2,1,0,0],[1,0,0,0,1],[1,2,2,2,1],[0,1,1,1,0],
    [2,1,1,1,2],[1,0,1,2,1],[1,2,1,0,1],[0,1,0,1,0],[2,1,2,1,2],
    [1,1,0,1,1],[1,1,2,1,1],[0,2,0,2,0],[2,0,2,0,2],[0,2,1,2,0]
  ];
  var LINE_NAMES = ['Middle row','Top row','Bottom row','V','Upside-down V','Slide down','Slide up','Dip','Smile','Shallow V',
    'Shallow cap','Zigzag','Zagzig','Saw top','Saw bottom','Bump','Pothole','Cross top','Cross bottom','Big X'];

  // more gold lights more lines
  var BETS = [
    { bet: 10, lines: 1 }, { bet: 30, lines: 3 }, { bet: 50, lines: 5 }, { bet: 90, lines: 9 },
    { bet: 150, lines: 15 }, { bet: 200, lines: 20 }, { bet: 500, lines: 20 }, { bet: 1000, lines: 20 }, { bet: 2500, lines: 20 }
  ];
  var BONUS_PRIZES = [
    { item: 'Lucky Dip Tonic', img: 'loot/x_tonic_luck.webp', note: 'Better finds everywhere for an hour.', mult: 3 },
    { item: 'Quickstep Tonic', img: 'loot/x_tonic_speed.webp', note: 'Every job runs 25% faster for an hour.', mult: 3 },
    { item: 'Summoning Ink x300', img: 'loot/x_ink.webp', note: 'Ink for the ledger. Smudge counts every drop.', mult: 5 },
    { item: 'Raid Ticket', img: 'loot/x_ticket.webp', note: 'One more go at the big boss.', mult: 5 },
    { item: 'Small Dinosaur Tooth', img: 'loot/j_rift_5.webp', note: 'Small for a dinosaur. Still a dinosaur.', mult: 6 },
    { item: "Tomorrow's Newspaper", img: 'loot/j_rift_4.webp', note: 'The crossword is already done. In your handwriting.', mult: 8 },
    { item: 'Black Pearl', img: 'loot/bondi_8.webp', note: 'The oyster worked on it for years.', mult: 10 },
    { item: 'Gold Game Cartridge', img: 'loot/archive_18.webp', note: 'They only made a few. This one was down the back of a sofa.', mult: 12 }
  ];


  function Engine(seed) {
    this.strips = buildStrips();
    this.rng = seed != null ? mulberry(seed) : Math.random;
  }
  Engine.prototype.spinGrid = function () {
    var stops = [], grid = [];
    for (var r = 0; r < 5; r++) {
      var s = this.strips[r], p = Math.floor(this.rng() * s.length);
      stops.push(p);
      grid.push([s[p % s.length], s[(p + 1) % s.length], s[(p + 2) % s.length]]);
    }
    return { stops: stops, grid: grid }; // grid[reel][row]
  };
  Engine.prototype.evaluate = function (grid, betIdx) {
    var b = BETS[betIdx], lineBet = b.bet / b.lines, wins = [], total = 0, jackpot = false;
    for (var li = 0; li < b.lines; li++) {
      var L = LINES[li], syms = L.map(function (row, reel) { return grid[reel][row]; });
      // find the paying symbol: first non-wild from the left
      var base = -1;
      for (var k = 0; k < 5; k++) { if (syms[k] !== IDX.wild) { base = syms[k]; break; } }
      // evaluate as the base symbol, and as pure wilds, take the best
      var best = null;
      [base, IDX.wild].forEach(function (cand) {
        if (cand < 0 || cand === IDX.crate) return;
        var n = 0;
        for (var k = 0; k < 5; k++) { if (syms[k] === cand || (syms[k] === IDX.wild && cand !== IDX.crate)) n++; else break; }
        if (cand === IDX.wild) { n = 0; for (var q = 0; q < 5; q++) { if (syms[q] === IDX.wild) n++; else break; } }
        if (n >= 3) {
          var s = SYMBOLS[cand], isJ = !!(s.jackpot && n === 5);
          var pay = isJ ? 0 : s.pay[n - 3] * lineBet;
          var score = isJ ? 1e12 : pay;
          if (!best || score > best.score) best = { line: li, symbol: cand, count: n, pay: pay, jackpot: isJ, score: score };
        }
      });
      if (best) { delete best.score; wins.push(best); total += best.pay; if (best.jackpot) jackpot = true; }
    }
    var chests = [];
    for (var r = 0; r < 5; r++) for (var row = 0; row < 3; row++) if (grid[r][row] === IDX.crate) chests.push([r, row]);
    return { wins: wins, total: total, jackpot: jackpot, bonus: chests.length >= 3, chests: chests, lineBet: lineBet, bet: b.bet };
  };
  Engine.prototype.bonusPrizes = function () {
    var pool = BONUS_PRIZES.slice(), out = [];
    for (var i = 0; i < 3; i++) out.push(pool.splice(Math.floor(this.rng() * pool.length), 1)[0]);
    return out;
  };
  Engine.SYMBOLS = SYMBOLS; Engine.IDX = IDX; Engine.LINES = LINES; Engine.LINE_NAMES = LINE_NAMES;
  Engine.BETS = BETS; Engine.BONUS_PRIZES = BONUS_PRIZES;
  Engine.JACKPOT_SEED = 25000; Engine.JACKPOT_CUT = 0.03;
  if (typeof module !== 'undefined') module.exports = Engine; else root.FortuneEngine = Engine;
})(this);
