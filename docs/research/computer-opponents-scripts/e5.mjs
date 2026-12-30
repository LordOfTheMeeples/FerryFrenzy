import * as X from './ff.mjs';
// rounds per game by seat count; unknown opponent cards at each round's start (a passed card is public); branching and step counts of beam plans; round-resolution cost
for(const K of[2,3,4]){const r=X.rng(9+K),rs=[],unk={},steps=[];let n=0;
 for(let i=0;i<150;i++){const fr=[0,1,2,3].sort(()=>r()-.5).slice(0,K);const g=X.setup(fr,r);let known=g.hands.map((h,p)=>new Set([X.F[fr[p]].card]));
  for(;g.round<60;g.round++){if(g.round>1){const e0=g.hands.map(h=>h.slice());X.event(g,r);if(g.ev===9){known=known.map(()=>null);}}
   if(known[1]){const u=g.hands.slice(1).reduce((s,h,j)=>s+h.filter(c=>!known[j+1].has(c)).length,0);(unk[g.round]??=[]).push(u);}
   const pk=g.seats.map((_,p)=>X.pickGreedy(g,p,r,5));const o=pk.map((c,p)=>[c,p]).sort((a,b)=>b[0]-a[0]);
   for(const[c,p]of o){const b=X.turn(g,p,c,20,r);let d=0;for(let s=b.best;s&&s.a;s=s.prev)d++;steps.push(d);}
   pk.forEach((c,p)=>{g.hands[p].splice(g.hands[p].indexOf(c),1);if(known[p])known[p].delete(c);});pk.forEach((c,p)=>{const q=(p+1)%K;g.hands[q].push(c);if(known[q])known[q].add(c);});
   if(known[1]&&K>2){} if(g.seats.some(q=>q.vp>=50))break;}
  rs.push(g.round);}
 rs.sort((a,b)=>a-b);steps.sort((a,b)=>a-b);const m=a=>a.reduce((x,y)=>x+y,0)/a.length;
 console.log('K',K,'rounds mean',m(rs).toFixed(2),'min',rs[0],'max',rs.at(-1),'steps/turn med',steps[steps.length>>1],'p90',steps[Math.floor(.9*steps.length)],'max',steps.at(-1),'| unknown opp cards by round',Object.entries(unk).map(([k,v])=>k+':'+m(v).toFixed(1)).join(' '));}
{const r=X.rng(3),g=X.setup([0,1,2,3],r);X.playRound(g,g.hands.map((_,p)=>X.pickGreedy(g,p,r)),[8,8,8,8],r);for(const W of[1,3,8]){let t=performance.now();for(let i=0;i<300;i++){const h=X.copy(g);X.playRound(h,h.hands.map(x=>x[0]),[W,W,W,W],r);}console.log('round resolution W',W,((performance.now()-t)/300).toFixed(2),'ms');}
 let n=0,c=0,t=performance.now();for(let i=0;i<20000;i++){const p=i%4;let s=X.start(g,p,g.hands[p][0]);for(;;){const m=X.moves(s);if(!m.length)break;n++;c+=m.length;s=m[Math.floor(r()*m.length)];}}console.log('random turn playouts/s',(20000/(performance.now()-t)*1000).toFixed(0),'mean branching along',(c/n).toFixed(1));}
