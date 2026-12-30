import * as X from './ff.mjs';
const bk=s=>{const i=s.i;return s.at+','+s.orca+','+(s.l0*16+s.l1*4+s.l2)+','+(s.ups*64+s.canOrca*32+s.bonus*16+s.pay*8+s.dis*2+(s.j?1:0))+','+s.bulk+','+s.m0+','+s.m1+','+s.u0+','+s.u1+','+X.pop(s.d0)+X.pop(s.d1)+','+(X.pop(i[0])*4096+X.pop(i[1])*256+X.pop(i[2])*16+X.pop(i[3]))+','+(X.pop(i[4])*4096+X.pop(i[5])*256+X.pop(i[6])*16+X.pop(i[7]));};
// macro: a run of moves is one step; pareto: drop a state another with the same board beats on vp, tokens and orders+tokens
export function beam3(s,W,L,{macro=true,par=true,o=.8}={}){let best=s,bv=X.evalSeat(s,L),lay=[s];const seen=new Map();
 const add=(n,m)=>{n.v=X.evalSeat(n,L);n.w=n.v+(L?o*n.ord:o*(n.ord+n.tok))+.9*n.ups+.8*n.canOrca+(n.half?.3:0)+(n.bulk?.5:0);if(n.v>bv){bv=n.v;best=n;}
  const k=par?bk(n)+(macro?'':n.half):X.key(n)+(n.j?1:0);let e=seen.get(k);if(!e)seen.set(k,e=[]);const h=n.half|0;
  for(const z of e)if(z.vp>=n.vp&&z.tok>=n.tok&&z.ord+z.tok>=n.ord+n.tok&&(z.half|0)>=h)return;
  if(e.length<8)e.push({vp:n.vp,tok:n.tok,ord:n.ord,half:h});m.push(n);};
 while(lay.length){const m=[];for(const q of lay){
   for(const n of X.moves(q)){const mv=n.a[0]==='M';if(macro&&mv)continue;n.j=0;add(n,m);}
   if(macro&&!q.j){let fr=[q];const got=new Map();for(let d=0;d<8&&fr.length;d++){const nx=[];for(const z of fr)for(const n of X.moves(z)){if(n.a[0]!=='M')continue;const k=n.at*2+n.bonus,r=n.ord+n.tok+(n.half?.5:0)+n.vp;const g=got.get(k);if(g!==undefined&&g>=r)continue;got.set(k,r);n.j=1;nx.push(n);add(n,m);}fr=nx;}}}
  m.sort((a,b)=>b.w-a.w);lay=m.slice(0,W);}
 return{best,v:bv};}
