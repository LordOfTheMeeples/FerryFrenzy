// PROTOTYPE, never main. The checked data files as flat arrays, by number.
import cards from '../../cards.json' with { type: 'json' };
import ferries from '../../ferries.json' with { type: 'json' };
import map from '../../map.json' with { type: 'json' };
export const SPACES = map.spaces.map((s) => s.id);
export const SPACE_NAMES = map.spaces.map((s) => s.name ?? s.id.replace('water-', 'the water, '));
const at = (id: string) => SPACES.indexOf(id);
export const VIC = at('victoria'), ANA = at('anacortes');
export const ADJ: number[][] = SPACES.map(() => []);
for (const [a, b] of map.connections) { ADJ[at(a!)]!.push(at(b!)); ADJ[at(b!)]!.push(at(a!)); }
export const DIST = ADJ.map((_, s) => { const d = Array(10).fill(99); d[s] = 0; const q = [s]; for (const x of q) for (const y of ADJ[x]!) if (d[y] === 99) { d[y] = d[x] + 1; q.push(y); } return d as number[]; });
export const ORCA_START = at(map.orcaStart);
/** Island number (0 to 3) of a space, or -1. */
export const ISLES = map.islandTerminals.map((t) => at(t.island));
export const ISLE = SPACES.map((_, s) => ISLES.indexOf(s));
/** Loading bonus [vp, tokens] by island, then origin (0 Canada, 1 USA). */
export const LOAD_BONUS = map.islandTerminals.map((t) => ['canada', 'usa'].map((o) => (t.loadBonus.origins.includes(o) ? [t.loadBonus.vp, t.loadBonus.tokens] : [0, 0])));
/** Where a face-down Passenger goes, by origin. */
export const HOME = [VIC, ANA];
export interface Pax { id: string; name: string; origin: 0 | 1; to: number; vp: number; tokens: number; up: number; orders: number; orcaVp: number; orcaTok: number; slots: number }
export const PAX: Pax[] = cards.passengers.map((p) => ({ id: p.id, name: p.name, origin: p.origin === 'usa' ? 1 : 0, to: at(p.destination), vp: p.vp, tokens: p.tokens, up: p.upgrades, orders: p.ordersOnUnload, orcaVp: p.orcaVp, orcaTok: p.orcaTokens, slots: p.slots }));
export interface Card { orders: number; upgrades: number; tokens: number; cost: number; refresh: number; orca: boolean }
export const CARD: Card[] = [null as never, ...cards.manifest.map((c) => ({ orders: c.orders, upgrades: c.upgrades, tokens: c.tokens, cost: c.tokenCost, refresh: c.refreshUpTo, orca: c.movesOrca }))];
export const EVENTS = cards.events.map((e) => ({ id: e.id, name: e.name, copies: e.copies }));
export const EV = Object.fromEntries(EVENTS.map((e, i) => [e.id, i])) as Record<string, number>;
/** Which island an island event pays on, by event number, or -1. */
export const EV_ISLE = cards.events.map((e) => { const f = e.effects[0] as { type: string; island?: string }; return f.type === 'island-bonus' ? ISLES.indexOf(at(f.island!)) : -1; });
/** Each ferry: its three tracks' values and costs. Track 0 Orders, 1 capacity (the Watcher's Orca Tokens), 2 Orca points. */
export const FERRY = ferries.ferries.map((f) => ({ id: f.id, name: f.name, tokens: f.startTokens, card: f.startManifest, cap: f.fixedCapacity, tracks: f.tracks.map((t) => t.steps.map((s) => s.value)), costs: f.tracks.map((t) => t.steps.map((s) => s.cost)) }));
const fi = (id: string) => FERRY.findIndex((f) => f.id === id);
export const SCHOONER = fi('salvaged-schooner'), WATCHER = fi('whale-watcher'), HAULER = fi('harbor-hauler'), SPRINTER = fi('salish-sprinter');
export const REMOVED: Record<number, number[]> = { 2: [3, 6, 8, 11], 3: [6, 8, 11], 4: [] };
