// PROTOTYPE. One Match between Players; each decision draws from a stream of its own.
import { game, owes, type Move, type State } from './rules.ts';
import type { Player } from './engine.ts';
import { rnd } from './rnd.ts';
export function playMatch(seed: number, ferries: number[], players: Player[], log?: (s: State, seat: number, m: Move) => void): State {
  const r = rnd(seed), s = game.setup({}, ferries.length, r, ferries); let step = 0;
  while (s.phase !== 'over' && s.round < 40) {
    const seat = owes(s)[0]!; for (const m of players[seat]!.decide(s, seat, rnd(seed * 7919 + ++step * 31 + seat))) { log?.(s, seat, m); game.apply(s, seat, m, r); if (step > 20000) throw new Error('long'); }
  }
  return s;
}
export const ferriesFor = (seed: number, n: number): number[] => rnd(seed + 5e6).shuffle([0, 1, 2, 3]).slice(0, n);
