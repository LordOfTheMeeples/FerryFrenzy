// PROTOTYPE. node time.ts <config> <seats> <seconds>: how long decisions take through game.apply, planning again at every Move as decide() must.
import { player } from './duel-player.ts';
import { work } from './engine.ts';
import { game, owes } from './rules.ts';
import { ferriesFor } from './match.ts';
import { rnd } from './rnd.ts';
const [A, n0, sec] = process.argv.slice(2), n = +n0!, p = player(A!), t0 = performance.now(); const ms: Record<string, number[]> = {}, turns: number[] = []; let applies = 0, spent = 0;
for (let seed = 900001; performance.now() - t0 < +sec! * 1000; seed++) {
  const r = rnd(seed), s = game.setup({}, n, r, ferriesFor(seed, n)); let step = 0, turn = 0;
  while (s.phase !== 'over' && performance.now() - t0 < +sec! * 1000) {
    const seat = owes(s)[0]!, ph = s.phase, w0 = work.applies, t = performance.now(), m = p.decide(s, seat, rnd(seed * 7 + ++step))[0]!, d = performance.now() - t;
    if (performance.now() - t0 > 2000) { (ms[ph] ??= []).push(d); if (ph === 'turn') { applies += work.applies - w0; spent += d; turn += d; } }
    game.apply(s, seat, m, r); if (m.kind === 'end-turn') { turns.push(turn); turn = 0; }
  }
}
const q = (a: number[], x: number) => { a.sort((x, y) => x - y); return Math.round(a[Math.min(a.length - 1, Math.floor(a.length * x))]! * 10) / 10; };
console.log(A, n, 'Seats', Object.entries(ms).filter(([k]) => k !== 'repair' && k !== 'pass').map(([k, a]) => `${k} n=${a.length} median ${q(a, 0.5)} p95 ${q(a, 0.95)} max ${q(a, 1)} ms`).join(' | '), `| whole turn median ${q(turns, 0.5)} p95 ${q(turns, 0.95)} | ${Math.round(applies / spent)}k applies/s`);
