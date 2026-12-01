const E = require('../public/js/engine.js');
const N = +process.argv[2] || 2e6;
for (const bi of [0, 5]) {
  const e = new E(42); let bet = 0, back = 0, anyWin = 0, bonus = 0, jp = 0, lineWins = 0;
  const avgBonus = E.BONUS_PRIZES.reduce((a, p) => a + p.mult, 0) / E.BONUS_PRIZES.length;
  for (let i = 0; i < N; i++) {
    const g = e.spinGrid().grid, r = e.evaluate(g, bi);
    bet += r.bet; back += r.total;
    if (r.jackpot) { jp++; back += 1000 * r.lineBet; }
    if (r.bonus) { bonus++; back += avgBonus * r.bet; }
    if (r.wins.length || r.bonus) anyWin++;
  }
  console.log(JSON.stringify({ lines: E.BETS[bi].lines, rtp: +(back / bet).toFixed(3), winRate: +(anyWin / N).toFixed(3), bonusOneIn: Math.round(N / bonus), jackpotOneIn: jp ? Math.round(N / jp) : null }));
}
