// PROTOTYPE. A Player from its text, such as width=100,card=pass.
import { engine, greedyPlayer, randomPlayer, W0, type Player } from './engine.ts';
export const player = (t: string): Player => t === 'random' ? randomPlayer : t === 'greedy' ? greedyPlayer
  : engine(Object.fromEntries(t.split(',').map((kv) => { const [k, v] = kv.split('='); return [k!, isNaN(+v!) ? (v!.startsWith('{') ? { ...W0, ...JSON.parse(v!.replaceAll(';', ',')) } : v) : +v!]; })));
