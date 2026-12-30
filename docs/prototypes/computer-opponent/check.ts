// PROTOTYPE. Random Matches: every offered Move applies, no card is lost, the shallow copy leaks nothing.
import { game, legal, owes, capacity, used, type State } from './rules.ts';
import { rnd } from './rnd.ts';
let steps = 0, rounds = 0; const N = 600;
for (let i = 0; i < N; i++) {
  const r = rnd(i), n = 2 + (i % 3); const s = game.setup({}, n, r, r.shuffle([0, 1, 2, 3]).slice(0, n));
  let guard = 0;
  while (s.phase !== 'over' && s.round < 40) {
    const seat = owes(s)[0]!, ms = legal(s, seat); let m = r.pick(ms);
    if (m.kind === 'refresh') m = { kind: 'refresh', cards: r.shuffle(s.mainland).slice(0, r.below(s.refresh + 1)) };
    const before = JSON.stringify(s), c = game.copy(s); game.apply(c, seat, m, rnd(1)); if (JSON.stringify(s) !== before) throw new Error('copy leaks: ' + m.kind);
    game.apply(s, seat, m, r); steps++;
    const all = [...s.deck, ...s.discard, ...s.mainland, ...s.isles.flat(), ...s.seats.flatMap((q) => [...q.up, ...q.down])]; if (all.length !== 48 || new Set(all).size !== 48) throw new Error('cards');
    const cards = s.seats.flatMap((q) => [...q.hand, ...(q.played ? [q.played] : [])]); if (new Set(cards).size !== (n === 2 ? 8 : n * 3)) throw new Error('manifest ' + cards);
    for (const q of s.seats) if (q.tokens < 0 || q.vp < 0 || used(q) > capacity(q) || s.orders < 0) throw new Error('seat ' + JSON.stringify(q) + JSON.stringify(m));
    if (++guard > 5000) throw new Error('long');
  }
  rounds += s.round;
}
console.log({ matches: N, steps, rounds: rounds / N });
