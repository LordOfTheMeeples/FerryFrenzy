import * as X from './ff.mjs';
// challenger A in one seat against 3 (or 1) of B, same seed, challenger rotated through every seat
const [,,seed,A,B,wa,wb,k]=process.argv;const pk={r:X.pickRandom,g:(g,p,r)=>X.pickGreedy(g,p,r,5),s8:(g,p,r)=>X.pickSampled(g,p,r,8,3),s30:(g,p,r)=>X.pickSampled(g,p,r,30,3)};
pk.g50=(g,p,r)=>X.pickGreedy(g,p,r,50);const K=+(k??4);let i=0,pts=0,sq=0,rounds=0,n=0,ms=[];const t0=performance.now();
while(performance.now()-t0<50000){const sd=+seed*100000+i++;const fr=X.rng(sd);const fs=[0,1,2,3].sort(()=>fr()-.5).slice(0,K);let w=0;for(let c=0;c<K;c++){const picks=Array(K).fill(pk[B]),W=Array(K).fill(+wb);picks[c]=(g,p,r)=>{const t=performance.now();const m=pk[A](g,p,X.rng(sd+g.round*977+p));ms.push(performance.now()-t);return m;};W[c]=+wa;const g=X.game(fs,picks,W,X.rng(sd));w+=X.winners(g)[c];rounds+=g.round;n++;}
 pts+=w/K;sq+=(w/K)**2;}
ms.sort((a,b)=>a-b);console.log(JSON.stringify({A,B,wa,wb,K,sets:i,games:n,pts,sq,rounds:rounds/n,pickMed:ms[ms.length>>1],pickMax:ms.at(-1),el:performance.now()-t0}));
