// PROTOTYPE, never main. Ferry Frenzy as a real SDK Game: rulings of ticket 2, Moves of ticket 8.
// Every nested value of the State is replaced, never changed in place, so copy() is shallow. That is what makes it fast.
import { defineGame, type Random } from '@lordofthemeeples/sdk';
import { ADJ, ANA, CARD, EV, EV_ISLE, EVENTS, FERRY, HAULER, HOME, ISLE, ISLES, LOAD_BONUS, ORCA_START, PAX, REMOVED, SCHOONER, SPRINTER, VIC, WATCHER } from './data.ts';

export type Seat = { ferry: number; at: number; vp: number; tokens: number; t0: number; t1: number; t2: number; up: number[]; down: number[]; hand: number[]; played: number };
export type State = {
  round: number; phase: 'place' | 'pass' | 'repair' | 'choose' | 'turn' | 'over';
  orca: number; event: number; events: number[]; deck: number[]; discard: number[]; mainland: number[]; isles: number[][];
  order: number[]; turn: number; seats: Seat[];
  /** What each Seat chose in a collected decision, or -1. */ chosen: number[];
  /** By Manifest card: the Seat every Seat knows holds it, or -1. */ known: number[];
  // The current turn.
  orders: number; upgrades: number; canOrca: boolean; refresh: number; bonusUsed: boolean; discharged: boolean; leaveCosts: boolean; batch: 0 | 1 | 2;
};
export type Move =
  | { kind: 'place' | 'sail' | 'orca'; to: number } | { kind: 'pass'; which: 0 | 1 } | { kind: 'repair' | 'upgrade'; track: number } | { kind: 'choose'; card: number }
  | { kind: 'load' | 'discharge'; p: number } | { kind: 'unload'; p: number; take: 0 | 1; track: number }
  | { kind: 'refresh'; cards: number[] } | { kind: 'call' } | { kind: 'end-turn' };

export const capacity = (q: Seat): number => FERRY[q.ferry]!.cap ?? FERRY[q.ferry]!.tracks[1]![q.t1]!;
export const used = (q: Seat): number => { let n = q.down.length; for (const p of q.up) n += PAX[p]!.slots; return n; };
export const tracksOpen = (q: Seat): number[] => [0, 1, 2].filter((t) => level(q, t) + 1 < FERRY[q.ferry]!.tracks[t]!.length);
export const level = (q: Seat, t: number): number => (t === 0 ? q.t0 : t === 1 ? q.t1 : q.t2);
export const upCost = (q: Seat, t: number): number => FERRY[q.ferry]!.costs[t]![level(q, t) + 1] ?? 99;
const without = (a: number[], x: number): number[] => { const i = a.indexOf(x); if (i < 0) throw new Error(`${x} is not there`); const b = a.slice(); b.splice(i, 1); return b; };
export const actor = (s: State): number => s.order[s.turn]!;

function drawTo(s: State, count: number, random: Random): number[] {
  const out: number[] = []; let deck = s.deck.slice();
  for (let i = 0; i < count; i++) {
    if (!deck.length) { if (!s.discard.length) break; deck = s.discard; s.discard = []; deck = deck.slice(); }
    const j = random.below(deck.length); out.push(deck[j]!); deck[j] = deck[deck.length - 1]!; deck.pop();
  }
  s.deck = deck; return out;
}
const refill = (s: State, r: Random) => { if (s.mainland.length < 7) s.mainland = [...s.mainland, ...drawTo(s, 7 - s.mainland.length, r)]; };
const mine = (s: State, seat: number): Seat => { const q = { ...s.seats[seat]! }; s.seats = s.seats.slice(); s.seats[seat] = q; return q; };
function raise(s: State, q: Seat, t: number, free: boolean): void {
  if (!free) { const c = upCost(q, t); if (c > q.tokens) throw new Error('Upgrade not paid'); q.tokens -= c; }
  if (t === 0) { q.t0++; if (s.phase === 'turn') s.orders++; } else if (t === 1) q.t1++; else q.t2++;
  if (q.ferry === SCHOONER) q.vp += 2;
}
function pay(s: State, q: Seat): void { if (s.orders > 0) s.orders--; else if (q.tokens > 0) q.tokens--; else throw new Error('No Order'); }
function enterOrca(s: State, q: Seat): void {
  s.leaveCosts = q.ferry !== WATCHER;
  if (s.bonusUsed) return;
  s.bonusUsed = true;
  const f = FERRY[q.ferry]!;
  q.vp += f.tracks[2]![q.t2]! + (s.event === EV['pod-sighting'] ? 2 : 0);
  if (q.ferry === WATCHER) q.tokens += f.tracks[1]![q.t1]!;
  for (const p of q.up) { q.vp += PAX[p]!.orcaVp; q.tokens += PAX[p]!.orcaTok; }
}
/** Where one Order takes this ferry. Back to its own space only for the Orca bonus. */
export function sails(s: State, q: Seat): number[] {
  const near = ADJ[q.at]!;
  if (q.ferry !== SPRINTER) return near;
  const out = near.slice();
  for (const m of near) if (m !== s.orca) for (const e of ADJ[m]!) if ((e !== q.at || (e === s.orca && !s.bonusUsed)) && !out.includes(e)) out.push(e);
  return out;
}
export const canChoose = (q: Seat, c: number): boolean => CARD[c]!.cost <= q.tokens || q.hand.every((h) => CARD[h]!.cost > q.tokens);
export const owes = (s: State): number[] => s.phase === 'over' ? [] : s.phase === 'place' || s.phase === 'turn' ? [actor(s)]
  : s.chosen.flatMap((c, i) => (c === -1 && !(s.phase === 'repair' && !tracksOpen(s.seats[i]!).length) ? [i] : []));

/** Every Move open to a Seat, but Refresh with nothing discarded only. */
export function legal(s: State, seat: number): Move[] {
  const q = s.seats[seat]!, out: Move[] = [];
  switch (s.phase) {
    case 'place': return ADJ.map((_, to) => ({ kind: 'place', to }));
    case 'pass': return [{ kind: 'pass', which: 0 }, { kind: 'pass', which: 1 }];
    case 'repair': return tracksOpen(q).map((track) => ({ kind: 'repair', track }));
    case 'choose': return q.hand.filter((c) => canChoose(q, c)).map((card) => ({ kind: 'choose', card }));
    case 'over': return [];
  }
  const purse = s.orders + q.tokens, can = purse > 0, toll = s.leaveCosts && q.at === s.orca ? 1 : 0;
  if (can && (!toll || (q.tokens > 0 && purse > 1))) for (const to of sails(s, q)) out.push({ kind: 'sail', to });
  const room = capacity(q) - used(q), isle = ISLE[q.at]!;
  if (isle >= 0) {
    if (can) {
      if (room > 0) { let seen = 0; for (const p of s.isles[isle]!) { const b = 1 << PAX[p]!.origin; if (!(seen & b)) { seen |= b; out.push({ kind: 'load', p }); } } }
      for (const p of q.up) if (PAX[p]!.to === q.at) {
        out.push({ kind: 'unload', p, take: 0, track: -1 });
        if (PAX[p]!.up) for (let t = 0; t < 3; t++) if (upCost(q, t) <= q.tokens - (s.orders ? 0 : 1) + PAX[p]!.tokens) out.push({ kind: 'unload', p, take: 0, track: t });
      }
    }
  } else if (q.at === VIC || q.at === ANA) {
    const o = q.at === ANA ? 1 : 0;
    if (can || s.batch === 1) for (const p of s.mainland) if (PAX[p]!.origin === o && PAX[p]!.slots <= room) out.push({ kind: 'load', p });
    if (can || s.batch === 2) for (const p of q.down) if (PAX[p]!.origin === o) { out.push({ kind: 'unload', p, take: 0, track: -1 }, { kind: 'unload', p, take: 1, track: -1 }); break; }
  }
  if (s.upgrades > 0) for (let t = 0; t < 3; t++) if (upCost(q, t) <= q.tokens) out.push({ kind: 'upgrade', track: t });
  if (s.canOrca) for (let to = 0; to < 10; to++) if (to !== VIC && to !== ANA && to !== s.orca) out.push({ kind: 'orca', to });
  if (s.refresh) out.push({ kind: 'refresh', cards: [] });
  if (q.tokens > 0 && s.deck.length + s.discard.length > 0) out.push({ kind: 'call' });
  if (!s.discharged && q.vp > 0) { let seen = 0; for (const p of q.up) out.push({ kind: 'discharge', p }); for (const p of q.down) { const b = 1 << PAX[p]!.origin; if (!(seen & b)) { seen |= b; out.push({ kind: 'discharge', p }); } } }
  out.push({ kind: 'end-turn' });
  return out;
}

export function startTurn(s: State): void {
  const seat = actor(s), q = mine(s, seat), c = CARD[q.played]!;
  s.orders = c.orders + FERRY[q.ferry]!.tracks[0]![q.t0]! + (s.event === EV['ahead-of-schedule'] ? 2 : s.event === EV['state-funding'] ? 1 : 0);
  if (c.cost > q.tokens) s.orders--; else q.tokens -= c.cost; // ruling 19
  q.tokens += c.tokens;
  s.upgrades = c.upgrades; s.canOrca = c.orca; s.refresh = c.refresh; s.bonusUsed = s.discharged = s.leaveCosts = false; s.batch = 0;
}
function askAll(s: State, phase: State['phase']): void { s.phase = phase; s.chosen = s.seats.map(() => -1); }
function startRound(s: State, r: Random): void {
  s.round++;
  if (!s.events.length) s.events = EVENTS.flatMap((e, i) => Array<number>(e.copies).fill(i));
  const j = r.below(s.events.length); s.event = s.events[j]!; s.events = s.events.filter((_, i) => i !== j);
  const e = s.event, gain = e === EV['ahead-of-schedule'] ? 2 : e === EV['state-funding'] ? 3 : 0;
  if (gain) s.seats = s.seats.map((q) => ({ ...q, tokens: q.tokens + gain }));
  if (e === EV['pod-sighting']) s.mainland = [...s.mainland, ...drawTo(s, 3, r)];
  askAll(s, e === EV['repairs'] && s.seats.some((q) => tracksOpen(q).length) ? 'repair' : e === EV['nautical-protocol'] ? 'pass' : 'choose');
}
function settle(s: State, r: Random): void {
  const n = s.seats.length;
  if (s.phase === 'repair') { s.seats = s.seats.map((q0, i) => { const q = { ...q0 }; if (s.chosen[i]! >= 0) raise(s, q, s.chosen[i]!, true); return q; }); askAll(s, 'choose'); }
  else if (s.phase === 'pass') {
    const give = s.seats.map((q, i) => (s.chosen[i] ? Math.max : Math.min)(...q.hand));
    s.seats = s.seats.map((q, i) => ({ ...q, hand: [...without(q.hand, give[i]!), give[(i + 1) % n]!] })); // to the right: the Seat before
    s.known = s.known.map(() => -1); // simplification: a face-down pass makes every hand uncertain
    askAll(s, 'choose');
  } else {
    s.seats = s.seats.map((q, i) => ({ ...q, played: s.chosen[i]!, hand: without(q.hand, s.chosen[i]!) }));
    s.order = s.seats.map((_, i) => i).sort((a, b) => s.seats[b]!.played - s.seats[a]!.played);
    s.phase = 'turn'; s.turn = 0; startTurn(s);
  }
}

export const winners = (s: State): number[] => { const v = s.seats.map((q) => q.vp * 1000 + q.tokens), top = Math.max(...v); return v.flatMap((x, i) => (x === top ? [i] : [])); };

export const game = defineGame<any>({
  id: 'ferry-frenzy', name: 'Ferry Frenzy', seatCounts: [2, 3, 4], options: { fields: {}, presets: [{ id: 'standard', name: 'Standard', options: {} }], defaultPreset: 'standard' } as any,
  setup(_o: unknown, n: number, r: Random, ferries: any): State {
    const cards: number[] = []; for (let c = 1; c <= 12; c++) if (!REMOVED[n]!.includes(c) && !ferries.some((f: number) => FERRY[f]!.card === c)) cards.push(c);
    const dealt = r.shuffle(cards), each = n === 2 ? 3 : 2;
    const seats: Seat[] = ferries.map((f: number, i: number) => ({ ferry: f, at: -1, vp: 0, tokens: FERRY[f]!.tokens, t0: 0, t1: 0, t2: 0, up: [], down: [], hand: [FERRY[f]!.card, ...dealt.slice(i * each, (i + 1) * each)], played: 0 }));
    const top = seats.map((q) => Math.max(...q.hand)), known = Array<number>(13).fill(-1);
    seats.forEach((q, i) => { known[FERRY[q.ferry]!.card] = i; known[top[i]!] = i; });
    const s: State = { round: 1, phase: 'place', orca: ORCA_START, event: -1, events: EVENTS.flatMap((e, i) => Array<number>(e.copies).fill(i)), deck: PAX.map((_, i) => i), discard: [], mainland: [], isles: [],
      order: seats.map((_, i) => i).sort((a, b) => top[b]! - top[a]!), turn: 0, seats, chosen: [], known, orders: 0, upgrades: 0, canOrca: false, refresh: 0, bonusUsed: false, discharged: false, leaveCosts: false, batch: 0 };
    s.isles = ISLES.map(() => drawTo(s, 2, r)); refill(s, r); return s;
  },
  copy: (s: State): State => ({ ...s }),
  pending: (s: State) => owes(s).map((seat) => ({ seat, templates: legal(s, seat) })) as any,
  apply(s: State, seat: number, m: Move, r: Random): void {
    if (m.kind === 'choose' || m.kind === 'pass' || m.kind === 'repair') {
      s.chosen = s.chosen.slice(); s.chosen[seat] = m.kind === 'choose' ? m.card : m.kind === 'pass' ? m.which : m.track;
      if (!owes(s).length) settle(s, r);
      return;
    }
    const q = mine(s, seat);
    if (m.kind === 'place') { q.at = m.to; if (++s.turn === s.seats.length) askAll(s, 'choose'); return; }
    const batch = s.batch; s.batch = 0;
    switch (m.kind) {
      case 'sail': {
        if (s.leaveCosts && q.at === s.orca) { if (q.tokens < 1) throw new Error('No Token'); q.tokens--; }
        pay(s, q); q.at = m.to; s.leaveCosts = false; if (m.to === s.orca) enterOrca(s, q); break;
      }
      case 'load': {
        const isle = ISLE[q.at]!, o = PAX[m.p]!.origin;
        if (isle >= 0) {
          pay(s, q); s.isles = s.isles.slice(); s.isles[isle] = without(s.isles[isle]!, m.p); q.down = [...q.down, m.p];
          const b = LOAD_BONUS[isle]![o]!; q.vp += b[0]! + (EV_ISLE[s.event] === isle ? 1 : 0) + (s.event === EV['heading-home'] ? 2 : 0); q.tokens += b[1]!;
        } else { if (batch !== 1) pay(s, q); if (q.ferry === HAULER) s.batch = 1; s.mainland = without(s.mainland, m.p); q.up = [...q.up, m.p]; }
        break;
      }
      case 'unload': {
        const isle = ISLE[q.at]!, x = PAX[m.p]!;
        if (isle >= 0) {
          pay(s, q); q.up = without(q.up, m.p); s.isles = s.isles.slice(); s.isles[isle] = [...s.isles[isle]!, m.p];
          q.vp += x.vp + (EV_ISLE[s.event] === isle ? 1 : 0); q.tokens += x.tokens; s.orders += x.orders;
          if (m.track >= 0) raise(s, q, m.track, false);
        } else { if (batch !== 2) pay(s, q); if (q.ferry === HAULER) s.batch = 2; q.down = without(q.down, m.p); s.discard = [...s.discard, m.p]; if (m.take) q.tokens += 2; else q.vp += 2; }
        break;
      }
      case 'upgrade': s.upgrades--; raise(s, q, m.track, false); break;
      case 'orca': s.canOrca = false; s.orca = m.to; s.leaveCosts = m.to === q.at && q.ferry !== WATCHER; break;
      case 'refresh': s.refresh = 0; s.discard = [...s.discard, ...m.cards]; s.mainland = s.mainland.filter((p) => !m.cards.includes(p)); refill(s, r); break;
      case 'call': q.tokens--; s.mainland = [...s.mainland, ...drawTo(s, 4, r)]; break;
      case 'discharge': q.vp--; s.discharged = true; if (q.up.includes(m.p)) q.up = without(q.up, m.p); else q.down = without(q.down, m.p); s.discard = [...s.discard, m.p]; break;
      case 'end-turn': {
        refill(s, r);
        if (++s.turn < s.seats.length) { startTurn(s); return; }
        const n = s.seats.length, played = s.seats.map((x) => x.played); s.known = s.known.slice();
        s.seats = s.seats.map((x, i) => { const c = played[(i + n - 1) % n]!; s.known[c] = i; return { ...x, played: 0, hand: [...x.hand, c] }; });
        if (s.seats.some((x) => x.vp >= 50)) s.phase = 'over'; else startRound(s, r);
      }
    }
  },
  view: (s: State) => s as any,
  result: (s: State) => (s.phase === 'over' ? { outcomes: s.seats.map((_, i) => (winners(s).includes(i) ? (winners(s).length > 1 ? 'drew' : 'won') : 'lost')) } as any : null),
}) as unknown as { setup(o: unknown, n: number, r: Random, ferries: number[]): State; copy(s: State): State; apply(s: State, seat: number, m: Move, r: Random): void };

/** What `seat` can know: a State with the unseen shuffled (other hands, deck, face-down fronts on the islands and aboard). */
export function determinise(s: State, seat: number, r: Random): State {
  const n = s.seats.length, t = { ...s };
  const pool = r.shuffle(s.seats.flatMap((q, i) => (i === seat ? [] : q.hand.filter((c) => s.known[c] !== i)))); let k = 0;
  t.seats = s.seats.map((q, i) => (i === seat ? q : { ...q, hand: q.hand.map((c) => (s.known[c] === i ? c : pool[k++]!)) }));
  return t;
}
