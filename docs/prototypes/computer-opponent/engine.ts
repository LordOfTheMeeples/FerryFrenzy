// PROTOTYPE, never main. The Computer Opponent: a whole-turn planner (beam search through game.apply), and ways to choose the Manifest card.
import type { Random } from '@lordofthemeeples/sdk';
import { ANA, CARD, DIST, EV, EV_ISLE, FERRY, HAULER, HOME, ISLES, PAX, SPRINTER, VIC, WATCHER } from './data.ts';
import { actor, capacity, determinise, game, legal, level, startTurn, tracksOpen, upCost, used, type Move, type Seat, type State } from './rules.ts';

export const W0 = {
  token: 1, tokenMany: 0.35, trackOrders: 0.95, trackCap: 0.45, trackOrca: 0.5, trackOrcaTok: 0.5,
  up: 1.1, upBase: -0.8, upDist: -0.2, down: 1.5, downDist: -0.2, orcaNear: 0.15, port: 0.25, isleNear: 0.05,
  perRound: 9, order: 0.8, icon: 0.9, orcaMove: 0.5, endSwing: 8, endLate: 5, rival: 0.5, cardPass: 0,
};
export type Weights = typeof W0;
export type Config = { width: number; card: 'random' | 'greedy' | 'pass' | 'search'; cardWidth: number; samples: number; playWidth: number; draws: number; w: Weights };
export const CFG: Config = { width: 100, card: 'greedy', cardWidth: 10, samples: 8, playWidth: 5, draws: 3, w: W0 };
export const work = { applies: 0 };

/** What a Passenger is worth once delivered, in points, before the trip. */
const worth = PAX.map((p) => p.vp + 0.8 * p.tokens + (p.up ? 2 : 0) + 0.9 * p.orders + 0.4 * (p.orcaVp + p.orcaTok));
export const roundsLeft = (s: State, w: Weights): number => { let b = 0; for (const q of s.seats) if (q.vp > b) b = q.vp; return b >= 50 ? 0 : Math.max(0.8, (50 - b) / w.perRound); };

/** One Seat's prospects at the end of its turn, in points. */
export function evaluate(s: State, seat: number, left: number, w: Weights): number {
  const q = s.seats[seat]!, far = DIST[q.at]!;
  if (left <= 0 || q.vp >= 50) { // the Match ends with this round
    let rival = 0, later = 0;
    for (let i = 0; i < s.seats.length; i++) if (i !== seat) { const o = s.seats[i]!, after = s.phase === 'turn' && s.order.indexOf(i) > s.order.indexOf(seat) ? w.endLate : 0; if (o.vp + after > rival) { rival = o.vp + after; later = after; } }
    return q.vp + 0.01 * q.tokens + w.endSwing * Math.tanh((q.vp - rival + 0.02 * q.tokens) / (later ? 5 : 1.5));
  }
  const near = left < 1.6 ? left / 1.6 : 1;
  let v = q.vp + near * (w.token * Math.min(q.tokens, 6) + w.tokenMany * Math.max(0, q.tokens - 6));
  v += left * (w.trackOrders * q.t0 + (q.ferry === WATCHER ? w.trackOrcaTok : w.trackCap) * q.t1 + w.trackOrca * q.t2);
  const speed = q.ferry === SPRINTER ? 0.6 : 1;
  let c = 0;
  for (const p of q.up) { const x = w.up * worth[p]! + w.upBase + w.upDist * speed * far[PAX[p]!.to]!; if (x > 0) c += x; }
  for (const p of q.down) { const x = w.down + w.downDist * speed * far[HOME[PAX[p]!.origin]!]!; if (x > 0) c += x; }
  const od = far[s.orca]!; if (od > 0) c += w.orcaNear * Math.max(0, 3 - od * speed);
  const room = capacity(q) - used(q);
  if (room > 0) {
    const pd = Math.min(far[VIC]!, far[ANA]!) * speed; c += w.port * Math.min(room, 3) * Math.max(0, 2 - pd);
    for (let i = 0; i < 4; i++) { const n = s.isles[i]!.length, d = far[ISLES[i]!]! * speed; if (n && d < 2) c += w.isleNear * Math.min(n, room) * (2 - d); }
  }
  return v + near * c;
}

const Z1 = new Int32Array(48 * 3), Z2 = new Int32Array(48 * 3); { let a = 12345; const n = () => (a = Math.imul(a ^ (a >>> 13), 0x5bd1e995) + 0x3c6ef372 | 0); for (let i = 0; i < 144; i++) { Z1[i] = n() ^ (n() << 9); Z2[i] = n() ^ (n() << 7); } }
/** A 53-bit hash of what matters in a part-finished turn; face-down Passengers count by origin only. */
function key(s: State, q: Seat): number {
  let a = 0, b = 0;
  for (const p of s.mainland) { a ^= Z1[p]!; b ^= Z2[p]!; }
  for (const p of q.up) { a ^= Z1[48 + p]!; b ^= Z2[48 + p]!; }
  const mix = (x: number) => { a = Math.imul(a ^ x, 0x9e3779b1); a ^= a >>> 15; b = Math.imul(b ^ x, 0x85ebca6b); b ^= b >>> 13; };
  let d = 0; for (const p of q.down) d += PAX[p]!.origin ? 16 : 1;
  mix(q.at | (s.orca << 4) | (s.orders << 8) | (d << 14)); mix(q.vp | (q.tokens << 8) | (q.t0 << 16) | (q.t1 << 18) | (q.t2 << 20) | (s.batch << 22) | (s.upgrades << 24));
  let x = (s.canOrca ? 1 : 0) | (s.bonusUsed ? 2 : 0) | (s.discharged ? 4 : 0) | (s.leaveCosts ? 8 : 0); mix(x); x = 0;
  for (let i = 0; i < 4; i++) { let u = 0; for (const p of s.isles[i]!) u += PAX[p]!.origin ? 16 : 1; mix(u); }
  return (a >>> 0) * 0x200000 + (b & 0x1fffff);
}

type Node = { s: State; v: number; w: number; m: Move | null; up: Node | null };
const noDraw: Random = null as never;
/** The best end of this turn found keeping `width` part-finished turns a step, without drawing a card. */
export function beam(s0: State, seat: number, width: number, w: Weights): { v: number; path: Move[]; end: State } {
  const left = roundsLeft(s0, w), root: Node = { s: s0, v: evaluate(s0, seat, left, w), w: 0, m: null, up: null };
  let layer = [root], best = root; const seen = new Set<number>([key(s0, s0.seats[seat]!)]);
  for (let depth = 0; layer.length && depth < 60; depth++) {
    const next: Node[] = [];
    for (const n of layer) {
      const full = used(n.s.seats[seat]!) >= capacity(n.s.seats[seat]!);
      for (const m of legal(n.s, seat)) {
        if (m.kind === 'refresh' || m.kind === 'call' || m.kind === 'end-turn' || (m.kind === 'discharge' && !full)) continue;
        const c = game.copy(n.s); game.apply(c, seat, m, noDraw); work.applies++;
        const q = c.seats[seat]!, k = key(c, q); if (seen.has(k)) continue; seen.add(k);
        const v = evaluate(c, seat, left, w), node: Node = { s: c, v, w: v + w.order * c.orders + w.icon * Math.min(c.upgrades, q.tokens) + (c.canOrca ? w.orcaMove : 0) + (c.batch ? 0.5 : 0), m, up: n };
        if (v > best.v + 1e-9) best = node;
        next.push(node);
      }
    }
    if (next.length > width) { next.sort((a, b) => b.w - a.w); next.length = width; }
    layer = next;
  }
  const path: Move[] = []; for (let n: Node | null = best; n?.m; n = n.up) path.push(n.m); path.reverse();
  return { v: best.v, path, end: best.s };
}

/** The next Moves of this turn, up to and including one that draws. An empty plan ends the turn. */
export function planTurn(s: State, seat: number, cfg: Config, r: Random): Move[] {
  const base = beam(s, seat, cfg.width, cfg.w), q = s.seats[seat]!;
  const canCall = q.tokens > 0 && s.deck.length + s.discard.length > 3 && capacity(q) > used(q);
  if (cfg.draws && (s.refresh || canCall)) {
    const narrow = Math.max(3, cfg.width >> 2), plain = beam(s, seat, narrow, cfg.w).v, options: Move[] = [];
    if (s.refresh) {
      const kept = new Set(base.path.flatMap((m) => (m.kind === 'load' ? [m.p] : [])));
      const drop = s.mainland.filter((p) => !kept.has(p)).sort((a, b) => worth[a]! - worth[b]!);
      if (drop.length) options.push({ kind: 'refresh', cards: drop.slice(0, s.refresh) });
    }
    if (canCall && Math.min(DIST[q.at]![VIC]!, DIST[q.at]![ANA]!) <= 1) options.push({ kind: 'call' });
    let top = 0.4, pick: Move | null = null;
    for (const m of options) {
      let v = 0; for (let i = 0; i < cfg.draws; i++) { const c = game.copy(s); game.apply(c, seat, m, r); v += beam(c, seat, narrow, cfg.w).v; }
      if (v / cfg.draws - plain > top) { top = v / cfg.draws - plain; pick = m; }
    }
    if (pick) return [pick];
  }
  if (base.path.length) return base.path;
  if (s.refresh) { // nothing left to do: take the best Passengers away from the Seats to come
    const good = s.mainland.filter((p) => worth[p]! > 3.2).sort((a, b) => worth[b]! - worth[a]!).slice(0, s.refresh);
    if (good.length) return [{ kind: 'refresh', cards: good }, { kind: 'end-turn' }];
  }
  return [{ kind: 'end-turn' }];
}
export function playTurn(s: State, seat: number, cfg: Config, r: Random, think: Random, log?: (m: Move, s: State) => void): void {
  for (let i = 0; i < 100; i++) for (const m of planTurn(s, seat, cfg, think)) { log?.(m, s); game.apply(s, seat, m, r); if (m.kind === 'end-turn') return; }
  throw new Error('a turn without end');
}

/** The State as if `seat` played `card` first this round. */
function alone(s: State, seat: number, card: number): State {
  const t = game.copy(s); t.seats = t.seats.slice(); const q = t.seats[seat]!; t.seats[seat] = { ...q, played: card, hand: q.hand.filter((c) => c !== card) };
  t.phase = 'turn'; t.order = [seat]; t.turn = 0; startTurn(t); return t;
}
export const solo = (s: State, seat: number, card: number, width: number, w: Weights) => beam(alone(s, seat, card), seat, width, w).v;
/** How strong each Manifest card is in general: average points over an average card (measured, cards.ts). */
export const STRENGTH = [0, -2.1, -1.0, -0.5, -0.7, 0.7, 1.8, 1.8, 1.8, 1.4, -0.8, -2.1, -1.1];
const softmaxPick = (v: number[], temp: number, r: Random): number => { const top = Math.max(...v), e = v.map((x) => Math.exp((x - top) / temp)); let x = (r.below(1 << 24) / (1 << 24)) * e.reduce((a, b) => a + b, 0); for (let i = 0; i < e.length; i++) { x -= e[i]!; if (x < 0) return i; } return e.length - 1; };

export function chooseCard(s0: State, seat: number, cfg: Config, r: Random): number {
  const moves = legal(s0, seat).map((m) => (m as { card: number }).card);
  if (moves.length === 1) return moves[0]!;
  if (cfg.card === 'random') return r.pick(moves);
  const w = cfg.w, n = s0.seats.length, next = (seat + 1) % n;
  const own = moves.map((c) => solo(s0, seat, c, cfg.cardWidth, w));
  const lastRound = roundsLeft(s0, w) < 1;
  const passes = (c: number) => (lastRound ? 0 : w.cardPass * STRENGTH[c]!); // what the next Seat gains and this Seat gives up
  if (cfg.card === 'greedy') return moves[own.indexOf(Math.max(...own))]!;
  if (cfg.card === 'pass') { const v = own.map((x, i) => x - passes(moves[i]!)); return moves[v.indexOf(Math.max(...v))]!; }
  // search: play the round out against likely cards
  const total = moves.map(() => 0), cache = new Map<number, number>();
  for (let k = 0; k < cfg.samples; k++) {
    const s = determinise(s0, seat, r), picks = s.seats.map((q, i) => {
      if (i === seat) return 0;
      const h = legal({ ...s, phase: 'choose' }, i).map((m) => (m as { card: number }).card);
      return h[softmaxPick(h.map((c) => { const id = i * 16 + c; let v = cache.get(id); if (v === undefined) { v = solo(s, i, c, 5, w); cache.set(id, v); } return v; }), 1.5, r)]!;
    });
    const sd = r.below(1 << 30);
    moves.forEach((c, j) => { total[j]! += playOut(s, picks.map((x, i) => (i === seat ? c : x)), seat, cfg, sd) - passes(c); });
  }
  return moves[total.indexOf(Math.max(...total))]!;
}
import { rnd } from './rnd.ts';
function playOut(s0: State, picks: number[], seat: number, cfg: Config, seed: number): number {
  const s = game.copy(s0), r = rnd(seed), w = cfg.w;
  s.seats = s.seats.map((q, i) => ({ ...q, played: picks[i]!, hand: q.hand.filter((c) => c !== picks[i]) }));
  s.order = picks.map((_, i) => i).sort((a, b) => picks[b]! - picks[a]!); s.phase = 'turn'; s.turn = 0; startTurn(s);
  for (let t = 0; t < s.order.length; t++) {
    const i = s.order[t]!; const b = beam(s, i, cfg.playWidth, w); Object.assign(s, b.end);
    if (t + 1 < s.order.length) game.apply(s, i, { kind: 'end-turn' }, r);
  }
  const left = roundsLeft(s, w), end: State = { ...s, phase: left ? 'choose' : 'over' };
  const v = s.seats.map((_, i) => evaluate(end, i, left, w)); let lead = -99, sum = 0;
  v.forEach((x, i) => { if (i !== seat) { lead = Math.max(lead, x); sum += x; } });
  return v[seat]! - w.rival * lead - (1 - w.rival) * (sum / (v.length - 1)) * 0.6;
}

export interface Player { decide(s: State, seat: number, r: Random): Move[] }
/** The engine as a Player: one or more Moves for what the Seat owes now. */
export const engine = (over: Partial<Config> = {}): Player => { const cfg = { ...CFG, ...over }; return { decide(s, seat, r) {
  const q = s.seats[seat]!, w = cfg.w;
  switch (s.phase) {
    case 'choose': return [{ kind: 'choose', card: chooseCard(s, seat, cfg, r) }];
    case 'turn': return planTurn(s, seat, cfg, r);
    case 'repair': { const v = tracksOpen(q).map((t) => [t, t === 0 ? w.trackOrders : t === 2 ? w.trackOrca : q.ferry === WATCHER ? w.trackOrcaTok : w.trackCap, upCost(q, t)] as const); return [{ kind: 'repair', track: v.sort((a, b) => b[1] + 0.2 * b[2] - a[1] - 0.2 * a[2])[0]![0] }]; }
    case 'pass': return [{ kind: 'pass', which: STRENGTH[Math.min(...q.hand)]! < STRENGTH[Math.max(...q.hand)]! ? 0 : 1 }];
    default: { // place: the space from which the best card in hand plans best
      let best = 0, bv = -99; for (const m of legal(s, seat)) { const c = game.copy(s); c.seats = c.seats.map((x) => (x.at < 0 ? { ...x, at: 0 } : x)); c.seats[seat] = { ...q, at: (m as { to: number }).to }; const v = Math.max(...q.hand.filter((h) => CARD[h]!.cost <= q.tokens).map((h) => solo(c, seat, h, 5, w))); if (v > bv) { bv = v; best = (m as { to: number }).to; } }
      return [{ kind: 'place', to: best }];
    }
  }
} }; };

export const randomPlayer: Player = { decide(s, seat, r) { const m = r.pick(legal(s, seat)); return [m]; } };

/** A sensible greedy player: one errand at a time, by what it earns for each Order it takes. No planner and no evaluator. */
export const greedyPlayer: Player = { decide(s, seat, r) {
  const q = s.seats[seat]!, purse = s.orders + q.tokens;
  if (s.phase === 'choose') { const v = (c: number) => { const k = CARD[c]!; return k.orders + 0.8 * (k.tokens - k.cost) + 1.2 * Math.min(k.upgrades, (q.tokens + k.tokens) / 2) + (k.orca ? 1 : 0); }; return [{ kind: 'choose', card: legal(s, seat).map((m) => (m as { card: number }).card).sort((a, b) => v(b) - v(a))[0]! }]; }
  if (s.phase === 'place') return [{ kind: 'place', to: r.pick([VIC, ANA]) }];
  if (s.phase === 'repair') return [{ kind: 'repair', track: tracksOpen(q)[0]! }];
  if (s.phase === 'pass') return [{ kind: 'pass', which: 0 }];
  const ms = legal(s, seat), last = Math.max(...s.seats.map((x) => x.vp)) >= 50;
  const ups = ms.filter((m) => m.kind === 'upgrade'); if (ups.length && !last) return [ups[0]!];
  if (s.canOrca) { const near = [...DIST[q.at]!.keys()].filter((x) => DIST[q.at]![x] === 1 && x !== VIC && x !== ANA); if (DIST[q.at]![s.orca]! !== 1 || s.bonusUsed) return [{ kind: 'orca', to: near.find((x) => x !== s.orca) ?? (s.orca === 2 ? 3 : 2) }]; }
  const step = q.ferry === SPRINTER ? 2 : 1, cost = (to: number) => Math.ceil(DIST[q.at]![to]! / step), room = capacity(q) - used(q);
  const isleBonus = (i: number) => (EV_ISLE[s.event] === i ? 1 : 0), errands: { rate: number; to: number; cost: number; act: Move | null }[] = [];
  const add = (to: number, gain: number, act: Move | null, extra = 1) => { const c = cost(to) + extra; if (c <= purse) errands.push({ rate: gain / Math.max(c, 0.5), to, cost: c, act }); };
  for (const p of q.up) { const x = PAX[p]!; let t = -1; if (x.up) t = [0, 1, 2].find((k) => upCost(q, k) <= q.tokens - 1) ?? -1; add(x.to, worth[p]! + isleBonus(ISLES.indexOf(x.to)), { kind: 'unload', p, take: 0, track: t }); }
  for (const p of q.down) add(HOME[PAX[p]!.origin]!, 2, { kind: 'unload', p, take: 0, track: -1 }, s.batch === 2 ? 0 : 1);
  if (room > 0) ISLES.forEach((to, i) => { for (const p of s.isles[i]!) add(to, 1.6 + isleBonus(i) + (s.event === EV['heading-home'] ? 2 : 0), { kind: 'load', p }); });
  for (const p of s.mainland) if (PAX[p]!.slots <= room) add(HOME[PAX[p]!.origin]!, 0.6 * worth[p]!, { kind: 'load', p }, s.batch === 1 ? 0 : 1);
  if (!s.bonusUsed && q.at !== s.orca) add(s.orca, FERRY[q.ferry]!.tracks[2]![q.t2]! - 0.5, null, 0);
  errands.sort((a, b) => b.rate - a.rate || a.cost - b.cost);
  for (const e of errands) {
    if (!last && e.cost > s.orders && e.rate < 1.1) continue; // a Token is worth nearly a point
    if (q.at === e.to && e.act) { const j = JSON.stringify(e.act); if (ms.some((m) => JSON.stringify(m) === j)) return [e.act]; continue; }
    const go = ms.filter((m) => m.kind === 'sail').sort((a, b) => DIST[(a as any).to]![e.to]! - DIST[(b as any).to]![e.to]!)[0] as { kind: 'sail'; to: number } | undefined;
    if (go && DIST[go.to]![e.to]! < DIST[q.at]![e.to]!) return [go];
  }
  return [{ kind: 'end-turn' }];
} };
