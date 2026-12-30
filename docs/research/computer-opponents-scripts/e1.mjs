import * as X from './ff.mjs';
const seed=+process.argv[2],CAP=400000,t0=performance.now(),r=X.rng(seed),out=[];
while(performance.now()-t0<45000){const g0=[];X.game([0,1,2,3],Array(4).fill((g,p,r)=>X.pickGreedy(g,p,r,5)),[8,8,8,8],r,g=>g0.push(X.copy(g)));
 const g=g0[Math.floor(r()*g0.length)],p=Math.floor(r()*4),h=X.legal(g,p),c=h[Math.floor(r()*h.length)],L=X.leftOf(g),s=X.start(g,p,c);
 const memo=new Map(),ends=new Set();let over=false,best=-1e9,maxd=0,br=0;const t=performance.now();
 const go=(q,d)=>{if(over)return 0;const k=X.key(q);const m=memo.get(k);if(m!==undefined)return m;if(memo.size>=CAP){over=true;return 0;}memo.set(k,0);if(d>maxd)maxd=d;const v=X.evalSeat(q,L);if(v>best)best=v;ends.add(X.endKey(q));let n=1;const ms=X.moves(q);br+=ms.length;for(const z of ms)n+=go(z,d+1);memo.set(k,n);return n;};
 const paths=go(s,0);const ms=performance.now()-t;
 const o={round:g.round,f:p,c,over,states:memo.size,paths,ends:ends.size,maxd,br:br/memo.size,ms,best,b:{}};
 for(const W of[1,3,5,10,20,50,100]){const t=performance.now();const b=X.beam(s,W,L);o.b[W]=[b.v,performance.now()-t,b.seen];}
 {const b=X.beam(s,1000,L);o.ref=b.v;}
 out.push(o);}
console.log(JSON.stringify(out));
