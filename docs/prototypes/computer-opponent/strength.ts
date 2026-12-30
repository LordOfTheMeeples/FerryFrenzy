// PROTOTYPE. What each Manifest card plans to be worth, over an average card, from positions the engine reaches.
import { CFG, engine, solo } from './engine.ts';
import { playMatch, ferriesFor } from './match.ts';
const [n0, base, sec] = process.argv.slice(2), n = +n0!, sum = Array(13).fill(0), c = Array(13).fill(0), t0 = performance.now(), e = engine({ width: 10 });
for (let i = 0; performance.now() - t0 < +sec! * 1000; i++) { const seed = +base! * 1e4 + i, fs = ferriesFor(seed, n);
  playMatch(seed, fs, fs.map(() => ({ decide(s, seat, r) { if (s.phase === 'choose' && s.round < 5) { const all = [...Array(12).keys()].map((x) => x + 1).filter((x) => x < 11 || s.seats[seat]!.tokens > 0), v = all.map((x) => solo(s, seat, x, 10, CFG.w)), m = v.reduce((a, b) => a + b) / v.length; all.forEach((x, j) => { sum[x] += v[j]! - m; c[x]++; }); } return e.decide(s, seat, r); } }))); }
console.log(n, 'Seats', c[1], 'positions', sum.map((x, i) => (c[i] ? (x / c[i]).toFixed(1) : '')).slice(1).join(' '));
