import * as X from './ff.mjs';import{positions}from'./pos.mjs';
const W=+process.argv[2],a=[],T=[],one=[],dv=[],dec=[];const t0=performance.now();
for(const{s,L}of positions(77)){if(performance.now()-t0>25000)break;X.work.n=0;let t=performance.now();const b=X.beam(s,W,L);one.push(performance.now()-t);a.push(X.work.n);
 // decide again at every step, as a stateless decide would
 t=performance.now();let q=s,n=0,last=X.evalSeat(s,L);for(;;){const r=X.beam(q,W,L);if(r.best===q)break;let z=r.best;while(z.prev!==q)z=z.prev;q=z;n++;}
 T.push(performance.now()-t);dec.push(n);dv.push(X.evalSeat(q,L)-b.v);}
const q=(x,p)=>{x=[...x].sort((a,b)=>a-b);return x[Math.min(x.length-1,Math.floor(p*x.length))];};
console.log('W',W,'n',a.length,'applies med',q(a,.5),'p95',q(a,.95),'one plan ms med',q(one,.5).toFixed(1),'p95',q(one,.95).toFixed(0),'max',q(one,1).toFixed(0),'| replanned turn ms med',q(T,.5).toFixed(0),'p95',q(T,.95).toFixed(0),'steps',q(dec,.5),'value vs first plan: mean',(dv.reduce((x,y)=>x+y)/dv.length).toFixed(2),'min',q(dv,0).toFixed(2));
