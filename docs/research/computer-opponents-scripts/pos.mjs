import * as X from './ff.mjs';
export function* positions(seed){const r=X.rng(seed);for(;;){const g0=[];X.game([0,1,2,3],Array(4).fill((g,p,r)=>X.pickGreedy(g,p,r,5)),[8,8,8,8],r,g=>g0.push(X.copy(g)));
 const g=g0[Math.floor(r()*g0.length)],p=Math.floor(r()*4),h=X.legal(g,p),c=h[Math.floor(r()*h.length)];yield{g,p,c,L:X.leftOf(g),s:X.start(g,p,c),r};}}
