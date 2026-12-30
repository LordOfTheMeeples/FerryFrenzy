// Throwaway: rules core for one turn and a rough whole game. Not production code.
export const N={V:0,NW:1,SJ:2,OR:3,SH:4,LO:5,C:6,S:7,E:8,A:9};
const E=[[0,1],[1,3],[1,2],[3,4],[4,5],[4,6],[2,6],[6,7],[5,8],[8,9],[0,7],[7,9]];
export const ADJ=Array.from({length:10},()=>[]);for(const[a,b]of E){ADJ[a].push(b);ADJ[b].push(a);}
export const D=ADJ.map((_,s)=>{const d=Array(10).fill(99);d[s]=0;const q=[s];for(const x of q)for(const y of ADJ[x])if(d[y]>99-1){d[y]=d[x]+1;q.push(y);}return d;});
const p=(d,vp=0,tok=0,o={})=>({d,vp,tok,up:0,ord:0,sl:1,ov:0,ot:0,...o});
const {SJ,OR,SH,LO}=N;
export const P=[ // 0-23 Canada, 24-47 USA
p(OR,2,0,{ord:1}),p(LO,4,0,{ov:1}),p(SJ,2,0,{ot:1}),p(SH,4),p(OR,2,0,{sl:0}),p(LO,4,0,{sl:0}),p(SJ,2,0,{sl:0}),p(SH,3,0,{sl:0}),
p(OR,0,3,{ot:1}),p(LO,3,2),p(SJ,0,3,{ord:1}),p(SH,0,0,{up:1}),p(OR,0,4,{sl:2}),p(LO,0,0,{up:1}),p(SJ,2,0,{ot:1}),p(SH,0,3,{ord:1}),
p(OR,4,0,{sl:2}),p(LO,2,3),p(SJ,0,4,{sl:2}),p(SH,3,0,{ov:1}),p(OR,3),p(LO,0,0,{up:1}),p(SJ,3),p(SH,0,0,{up:1}),
p(OR,0,0,{up:1}),p(LO,3),p(SJ,0,0,{up:1}),p(SH,2,2),p(OR,1,3),p(LO,2,0,{ot:1}),p(SJ,3,0,{ot:1}),p(SH,4,0,{sl:2}),
p(OR,5,0,{sl:2}),p(LO,3),p(SJ,3,0,{ov:1}),p(SH,4,0,{sl:2}),p(OR,0,4,{sl:0}),p(LO,2,0,{sl:0}),p(SJ,0,3,{sl:0}),p(SH,3,0,{sl:0}),
p(OR,4,0,{ov:1}),p(LO,1,2),p(SJ,4,0,{sl:2}),p(SH,2,1,{ord:1}),p(OR,0,0,{up:1}),p(LO,2,0,{ord:1}),p(SJ,0,0,{up:1}),p(SH,2,2)];
// cards: orders, tokens, upgrades, orca, refresh
export const C=[null,[2,0,3,0,0],[3,0,2,0,0],[3,1,1,0,0],[4,0,1,0,0],[3,2,1,0,0],[4,4,0,0,0],[5,3,0,0,0],[6,2,0,0,0],[6,1,0,1,0],[5,0,0,1,3],[5,-1,0,1,5],[6,-1,0,1,7]];
export const F=[ // tracks: [order[],second[],orcaVP[]] costs
{n:'Sprinter',tok:1,card:7,o:[0,1,2],c:[2,3,4],v:[3,4,5],cost:[2,3]},
{n:'Hauler',tok:1,card:4,o:[0,1],c:[4,5,6,7],v:[2,3],cost:[2,3,4]},
{n:'Watcher',tok:3,card:9,o:[0,1,2,3],c:[1,2,3],v:[3,4,5,6],cost:[2,3,4]},
{n:'Schooner',tok:3,card:1,o:[0,1,2,3],c:[2,3,4,5],v:[2,3,4,5],cost:[1,2,3]}];
export const pop=x=>{x-=(x>>>1)&0x55555555;x=(x&0x33333333)+((x>>>2)&0x33333333);return(((x+(x>>>4))&0xf0f0f0f)*0x1010101)>>>24;};
const low=x=>31-Math.clz32(x&-x);
const ISL={2:0,3:1,4:2,5:3};
export let work={n:0};
// turn state: flat array-ish object. m0/m1 mainland CA/US; u0/u1 aboard face-up; d0/d1 aboard face-down; i: 8 masks island(CA,US)
export function cl(s){work.n++;return{f:s.f,at:s.at,orca:s.orca,ord:s.ord,tok:s.tok,vp:s.vp,l0:s.l0,l1:s.l1,l2:s.l2,ups:s.ups,canOrca:s.canOrca,bonus:s.bonus,pay:s.pay,half:s.half,bulk:s.bulk,dis:s.dis,m0:s.m0,m1:s.m1,u0:s.u0,u1:s.u1,d0:s.d0,d1:s.d1,i:s.i,x0:s.x0,x1:s.x1,ev:s.ev,a:null,prev:s};}
export function key(s){const i=s.i;return s.at+','+s.orca+','+s.ord+','+s.tok+','+s.vp+','+(s.l0*16+s.l1*4+s.l2)+','+(s.ups*64+s.canOrca*32+s.bonus*16+s.pay*8+s.half*4+s.dis*2)+','+s.bulk+','+s.m0+','+s.m1+','+s.u0+','+s.u1+','+pop(s.d0)+pop(s.d1)+','+(pop(i[0])*4096+pop(i[1])*256+pop(i[2])*16+pop(i[3]))+','+(pop(i[4])*4096+pop(i[5])*256+pop(i[6])*16+pop(i[7]));}
export function endKey(s){const i=s.i;return s.at+','+s.orca+','+s.tok+','+s.vp+','+(s.l0*16+s.l1*4+s.l2)+','+s.m0+','+s.m1+','+s.u0+','+s.u1+','+pop(s.d0)+pop(s.d1)+','+(pop(i[0])*4096+pop(i[1])*256+pop(i[2])*16+pop(i[3]))+','+(pop(i[4])*4096+pop(i[5])*256+pop(i[6])*16+pop(i[7]));}
export const cap=s=>s.f===2?3:F[s.f].c[s.l1];
function slots(u0,u1){let n=0;for(let m=u0;m;m&=m-1)n+=P[low(m)].sl;for(let m=u1;m;m&=m-1)n+=P[24+low(m)].sl;return n;}
const used=s=>slots(s.u0,s.u1)+pop(s.d0)+pop(s.d1);
const pay=(s,n=1)=>{for(;n;n--){if(s.ord>0)s.ord--;else if(s.tok>0)s.tok--;else return false;}return true;};
export function upg(s,t){const f=F[s.f],tr=t===0?f.o:t===1?f.c:f.v,l=t===0?s.l0:t===1?s.l1:s.l2;if(l+1>=tr.length||f.cost[l]>s.tok)return null;const n=cl(s);n.tok-=f.cost[l];if(t===0){n.l0++;n.ord++;}else if(t===1)n.l1++;else n.l2++;if(s.f===3)n.vp+=2;return n;}
function enter(n){ // after moving
 if(n.at===n.orca){n.half=0;if(!n.bonus){n.bonus=1;const f=F[n.f];n.vp+=f.v[n.l2]+(n.ev===4?2:0);if(n.f===2)n.tok+=f.c[n.l1];for(let m=n.u0;m;m&=m-1){const q=P[low(m)];n.vp+=q.ov;n.tok+=q.ot;}for(let m=n.u1;m;m&=m-1){const q=P[24+low(m)];n.vp+=q.ov;n.tok+=q.ot;}}
  n.pay=n.f===2?0:1;}else n.pay=0;}
export function moves(s,out=[]){
 const T=(n,a)=>{n.a=a;out.push(n);};
 // move
 for(const y of ADJ[s.at]){const n=cl(s);if(s.half){n.half=0;}else{if(s.pay){if(n.tok<1)continue;n.tok--;}if(!pay(n))continue;n.half=s.f===0?1:0;}n.bulk=0;n.at=y;enter(n);T(n,'M'+y);}
 const ev=s.ev;
 if(s.at===0||s.at===9){const c=s.at===0?0:1,off=c*24;const sp=cap(s)-used(s);
  let m=c?s.m1:s.m0;for(;m;m&=m-1){const b=low(m);if(P[off+b].sl>sp)continue;const n=cl(s);if(!(s.f===1&&s.bulk===1)&&!pay(n))continue;n.half=0;n.bulk=s.f===1?1:0;if(c){n.m1&=~(1<<b);n.u1|=1<<b;}else{n.m0&=~(1<<b);n.u0|=1<<b;}T(n,'L'+(off+b));}
  const dn=c?s.d1:s.d0;if(dn)for(let k=0;k<2;k++){const n=cl(s);if(!(s.f===1&&s.bulk===2)&&!pay(n))continue;n.half=0;n.bulk=s.f===1?2:0;const b=dn&-dn;if(c){n.d1&=~b;n.x1|=b;}else{n.d0&=~b;n.x0|=b;}if(k)n.tok+=2;else n.vp+=2;T(n,'D'+k);}
 }
 const is=ISL[s.at];
 if(is!==undefined){const eb=ev===is?1:0; // events 0..3 = SJ,OR,SH,LO
  if(used(s)<cap(s))for(let c=0;c<2;c++){const mm=s.i[is*2+c];if(!mm)continue;const n=cl(s);if(!pay(n))continue;n.half=n.bulk=0;const b=mm&-mm;n.i=s.i.slice();n.i[is*2+c]&=~b;if(c)n.d1|=b;else n.d0|=b;
   n.vp+=eb+(ev===7?2:0);if(s.at===5&&!c)n.vp++;if(s.at===3&&c)n.vp++;if(s.at===2&&c)n.tok++;if(s.at===4)n.tok++;T(n,'F'+c);}
  for(let c=0;c<2;c++)for(let m=c?s.u1:s.u0;m;m&=m-1){const b=low(m),q=P[c*24+b];if(q.d!==s.at)continue;const n=cl(s);if(!pay(n))continue;n.half=n.bulk=0;if(c)n.u1&=~(1<<b);else n.u0&=~(1<<b);n.i=s.i.slice();n.i[is*2+c]|=1<<b;n.vp+=q.vp+eb;n.tok+=q.tok;n.ord+=q.ord;
   T(n,'U'+(c*24+b));if(q.up)for(let t=0;t<3;t++){const z=upg(n,t);if(z){z.prev=s;T(z,'U'+(c*24+b)+'^'+t);}}}
 }
 if(s.ups>0)for(let t=0;t<3;t++){const z=upg(s,t);if(z){z.ups--;z.half=z.bulk=0;T(z,'^'+t);}}
 if(s.canOrca)for(let y=1;y<9;y++)if(y!==s.orca){const n=cl(s);n.canOrca=0;n.half=n.bulk=0;n.orca=y;n.pay=0;T(n,'O'+y);}
 if(!s.dis&&s.vp>0){for(let c=0;c<2;c++){for(let m=c?s.u1:s.u0;m;m&=m-1){const n=cl(s);n.dis=1;n.vp--;n.half=n.bulk=0;const b=m&-m;if(c){n.u1&=~b;n.x1|=b;}else{n.u0&=~b;n.x0|=b;}T(n,'X');}
   const dn=c?s.d1:s.d0;if(dn){const n=cl(s);n.dis=1;n.vp--;n.half=n.bulk=0;const b=dn&-dn;if(c){n.d1&=~b;n.x1|=b;}else{n.d0&=~b;n.x0|=b;}T(n,'Xd');}}}
 return out;}
// first-guess evaluator, one seat's points. left = estimated rounds left
export function evalSeat(s,left){let v=s.vp;const T=Math.min(1,left/2);const fin=left<=0;if(fin)return v+0.01*s.tok;
 v+=T*(0.9*Math.min(s.tok,6)+0.4*Math.max(0,s.tok-6));
 v+=left*(0.9*s.l0+(s.f===2?0.5:0.45)*s.l1+0.45*s.l2);
 const val=q=>q.vp+0.8*q.tok+(q.up?2:0)+q.ord*0.9+0.4*(q.ov+q.ot);
 for(let c=0;c<2;c++){for(let m=c?s.u1:s.u0;m;m&=m-1){const q=P[c*24+low(m)];v+=T*Math.max(0,0.85*val(q)-0.7-0.35*D[s.at][q.d]);}
  v+=T*pop(c?s.d1:s.d0)*Math.max(0,1.5-0.2*D[s.at][c?9:0]);}
 v+=T*0.3*(2-Math.min(2,D[s.at][s.orca]))*(s.at===s.orca?0:1);
 return v;}
export function beam(s,W,left,ev=evalSeat){let lay=[s],best=s,bv=ev(s,left);const seen=new Set([key(s)]);
 while(lay.length){const nx=[];for(const q of lay)for(const n of moves(q)){const k=key(n);if(seen.has(k))continue;seen.add(k);n.v=ev(n,left);if(n.v>bv){bv=n.v;best=n;}
   // potential: unspent orders and icons
   n.w=n.v+0.8*n.ord+0.9*n.ups+0.8*n.canOrca+(n.half?0.3:0)+(n.bulk?0.5:0);nx.push(n);}
  nx.sort((a,b)=>b.w-a.w);lay=nx.slice(0,W);}
 return{best,v:bv,seen:seen.size};}
export function rng(seed){let a=seed>>>0;return()=>{a=(a+0x6D2B79F5)|0;let t=Math.imul(a^(a>>>15),1|a);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296;};}
// ---- whole game
export function setup(ferries,r){const k=ferries.length,rm=k===2?[3,6,8,11]:k===3?[6,8,11]:[];
 const g={k,round:1,hands:[],seats:[],m0:0,m1:0,i:Array(8).fill(0),orca:2,deck:[...Array(48).keys()],disc:[],evs:[],ev:-1};
 let cards=[];for(let c=1;c<=12;c++)if(!rm.includes(c)&&!ferries.some(f=>F[f].card===c))cards.push(c);
 const dr=a=>a.splice(Math.floor(r()*a.length),1)[0];
 for(const f of ferries){const h=[F[f].card];for(let j=0;j<(k===2?3:2);j++)h.push(dr(cards));g.hands.push(h);g.seats.push({f,at:-1,vp:0,tok:F[f].tok,l0:0,l1:0,l2:0,u0:0,u1:0,d0:0,d1:0});}
 for(let x=0;x<4;x++)for(let j=0;j<2;j++){const c=dr(g.deck);g.i[x*2+(c>23)]|=1<<(c%24);}
 fill(g,7,r);for(const q of g.seats)q.at=[0,9][Math.floor(r()*2)];return g;}
export function fill(g,n,r){while(pop(g.m0)+pop(g.m1)<n){if(!g.deck.length){if(!g.disc.length)return;g.deck=g.disc;g.disc=[];}const c=g.deck.splice(Math.floor(r()*g.deck.length),1)[0];if(c<24)g.m0|=1<<c;else g.m1|=1<<(c-24);}}
export const copy=g=>({...g,hands:g.hands.map(h=>h.slice()),seats:g.seats.map(q=>({...q})),i:g.i.slice(),deck:g.deck.slice(),disc:g.disc.slice(),evs:g.evs.slice()});
export function start(g,p,card){const q=g.seats[p],c=C[card],f=F[q.f];return{f:q.f,at:q.at,orca:g.orca,ord:c[0]+f.o[q.l0]+(g.ev===5?2:g.ev===10?1:0),tok:q.tok+c[1],vp:q.vp,l0:q.l0,l1:q.l1,l2:q.l2,ups:c[2],canOrca:c[3],bonus:0,pay:0,half:0,bulk:0,dis:0,m0:g.m0,m1:g.m1,u0:q.u0,u1:q.u1,d0:q.d0,d1:q.d1,i:g.i,x0:0,x1:0,ev:g.ev,a:null,prev:null};}
export function commit(g,p,s,r){const q=g.seats[p];for(const k of['at','tok','vp','l0','l1','l2','u0','u1','d0','d1'])q[k]=s[k];g.orca=s.orca;g.m0=s.m0;g.m1=s.m1;g.i=s.i.slice();for(let m=s.x0;m;m&=m-1)g.disc.push(low(m));for(let m=s.x1;m;m&=m-1)g.disc.push(24+low(m));fill(g,7,r);}
export const leftOf=g=>{const b=Math.max(...g.seats.map(q=>q.vp));return b>=50?0:Math.max(1,(50-b)/5);};
const val=q=>q.vp+0.8*q.tok+(q.up?2:0)+q.ord*0.9-(q.sl===2?1:q.sl===0?-1:0);
export function turn(g,p,card,W,r){const L=leftOf(g);let s=start(g,p,card);const R=C[card][4];
 if(R){ // refresh first, or not: one sampled draw each
  const a=beam(s,W,L).v;const ids=[];for(let m=g.m0;m;m&=m-1)ids.push(low(m));for(let m=g.m1;m;m&=m-1)ids.push(24+low(m));ids.sort((x,y)=>val(P[x])-val(P[y]));const cut=ids.filter(x=>val(P[x])<3).slice(0,R);
  if(cut.length){const doit=h=>{for(const x of cut){if(x<24)h.m0&=~(1<<x);else h.m1&=~(1<<(x-24));h.disc.push(x);}fill(h,7,r);};let v=0;for(let z=0;z<2;z++){const h=copy(g);doit(h);v+=beam(start(h,p,card),W,L).v/2;}if(v>a){doit(g);s=start(g,p,card);}}}
 const b=beam(s,W,L);commit(g,p,b.best,r);return b;}
export function event(g,r,pickLow){if(!g.evs.length)g.evs=[0,1,2,3,4,5,6,6,7,7,9,10];g.ev=g.evs.splice(Math.floor(r()*g.evs.length),1)[0];const e=g.ev;
 if(e===4)fill(g,pop(g.m0)+pop(g.m1)+3,r);if(e===5)for(const q of g.seats)q.tok+=2;if(e===10)for(const q of g.seats)q.tok+=3;
 if(e===6)for(const q of g.seats){const f=F[q.f];for(const[t,a]of[['l0',f.o],['l1',f.c],['l2',f.v]])if(q[t]+1<a.length){q[t]++;if(q.f===3)q.vp+=2;break;}}
 if(e===9){const out=g.hands.map(h=>{h.sort((a,b)=>a-b);return r()<.5?h.shift():h.pop();});out.forEach((c,p)=>g.hands[(p+g.k-1)%g.k].push(c));}}
export const legal=(g,p)=>{const h=g.hands[p].filter(c=>c<11||g.seats[p].tok>0);return h.length?h:g.hands[p];};
export function playRound(g,picks,W,r){const o=picks.map((c,p)=>[c,p]).sort((a,b)=>b[0]-a[0]);for(const[c,p]of o)turn(g,p,c,W[p]??W,r);picks.forEach((c,p)=>{g.hands[p].splice(g.hands[p].indexOf(c),1);});picks.forEach((c,p)=>g.hands[(p+1)%g.k].push(c));}
export const scoreFor=(g,p)=>{const L=leftOf(g);const v=g.seats.map(q=>evalSeat({...q,orca:g.orca},L));const o=v.filter((_,i)=>i!==p);const lead=Math.max(...o),mean=o.reduce((a,b)=>a+b)/o.length;return v[p]-0.5*lead-0.5*mean+(L===0?(v[p]>lead?30:-30):0);};
// pickers
export function pickRandom(g,p,r){const h=legal(g,p);return h[Math.floor(r()*h.length)];}
export function solo(g,p,W){const L=leftOf(g);return legal(g,p).map(c=>[c,beam(start(g,p,c),W,L).v]);}
export function pickGreedy(g,p,r,W=5){return solo(g,p,W).reduce((a,b)=>b[1]>a[1]?b:a)[0];}
export function pickSampled(g,p,r,S=8,W=3){const h=legal(g,p);if(h.length===1)return h[0];
 const mod=g.seats.map((_,q)=>{if(q===p)return null;const x=solo(g,q,W),t=Math.max(...x.map(y=>y[1]));const w=x.map(y=>Math.exp((y[1]-t)/1.5));return{c:x.map(y=>y[0]),w,s:w.reduce((a,b)=>a+b)};});
 const tot=h.map(()=>0);for(let z=0;z<S;z++){const op=mod.map(m=>{if(!m)return 0;let x=r()*m.s,i=0;while(i<m.w.length-1&&(x-=m.w[i])>0)i++;return m.c[i];});const sd=Math.floor(r()*2**32);h.forEach((c,j)=>{const g2=copy(g);const pk=op.slice();pk[p]=c;playRound(g2,pk,W,rng(sd));tot[j]+=scoreFor(g2,p);});}
 return h[tot.indexOf(Math.max(...tot))];}
export function game(ferries,pick,W,r,hook){const g=setup(ferries,r);for(;g.round<60;g.round++){if(g.round>1)event(g,r);if(hook)hook(g);const picks=g.seats.map((_,p)=>pick[p](g,p,r));playRound(g,picks,W,r);if(g.seats.some(q=>q.vp>=50))break;}
 return g;}
export function winners(g){const s=g.seats.map(q=>q.vp*100+q.tok),b=Math.max(...s);const w=s.map(x=>x===b?1:0),n=w.reduce((a,b)=>a+b);return w.map(x=>x/n);}
