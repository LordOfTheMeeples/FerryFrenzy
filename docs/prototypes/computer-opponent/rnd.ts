// PROTOTYPE. A fast seeded Random with the SDK's shape.
import type { Random } from '@lordofthemeeples/sdk';
export function rnd(seed: number): Random {
  let a = Math.imul(seed ^ 0x9e3779b9, 0x85ebca6b) >>> 0;
  const f = () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const below = (n: number) => Math.floor(f() * n);
  return { below, pick: (v) => v[below(v.length)]!, roll: (n) => 1 + below(n), shuffle: (v) => { const b = v.slice(); for (let i = b.length - 1; i > 0; i--) { const j = below(i + 1); [b[i], b[j]] = [b[j]!, b[i]!]; } return b; },
    weighted: (c) => { let x = below(c.reduce((t, y) => t + y.weight, 0)); for (const y of c) { if (x < y.weight) return y.value; x -= y.weight; } throw new Error(); } };
}
