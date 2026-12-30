// PROTOTYPE. node duel.ts <challenger> <others> <seats> <seconds> <seedBase>: one Seat against the rest, same seed in every Seat in turn.
import { player } from './duel-player.ts';
import { winners } from './rules.ts';
import { FERRY } from './data.ts';
import { ferriesFor, playMatch } from './match.ts';
const [A, B, n0, sec, base] = process.argv.slice(2); const n = +n0!, a = player(A!), b = player(B!);
let sets = 0, pts = 0, sq = 0, rounds = 0, n1 = 0, va = 0, vb = 0; const t0 = performance.now(), fw: Record<string, number[]> = {};
while (performance.now() - t0 < +sec! * 1000) {
  const seed = +base! * 100000 + sets++, fs = ferriesFor(seed, n); let w = 0;
  for (let c = 0; c < n; c++) { const s = playMatch(seed, fs, fs.map((_, i) => (i === c ? a : b))), win = winners(s); if (win.includes(c)) w += 1 / win.length; rounds += s.round; n1++; va += s.seats[c]!.vp; s.seats.forEach((q, i) => { if (i !== c) vb += q.vp / (n - 1); const f = (fw[FERRY[q.ferry]!.id] ??= [0, 0, 0]); f[0]++; f[2]! += q.vp; if (win.includes(i)) f[1]! += 1 / win.length; }); }
  pts += w / n; sq += (w / n) ** 2;
}
console.log(JSON.stringify({ A, B, n, sets, matches: n1, pts, sq, rounds, va, vb, fw }));
