import * as X from './ff.mjs';import{positions}from'./pos.mjs';
const bk=s=>{const i=s.i;return s.at+','+s.orca+','+(s.l0*16+s.l1*4+s.l2)+','+(s.ups*64+s.canOrca*32+s.bonus*16+s.pay*8+s.half*4+s.dis*2)+','+s.bulk+','+s.m0+','+s.m1+','+s.u0+','+s.u1+','+X.pop(s.d0)+X.pop(s.d1)+','+(X.pop(i[0])*4096+X.pop(i[1])*256+X.pop(i[2])*16+X.pop(i[3]))+','+(X.pop(i[4])*4096+X.pop(i[5])*256+X.pop(i[6])*16+X.pop(i[7]));};
export function beam2(s,W,L,{o=1.3,quota=3,by='depth',dom=true}={}){ // layers by total steps or by orders+tokens spent
 let best=s,bv=X.evalSeat(s,L),lay=[s],cnt=0;const seen=new Map();
 while(lay.length){const m=new Map();for(const q of lay)for(const n of X.moves(q)){cnt++;n.v=X.evalSeat(n,L);n.w=n.v+(L?o*n.ord+(L?0.3:1)*Math.min(n.tok,4)+0.9*n.ups+0.8*n.canOrca:o*(n.ord+n.tok)+n.canOrca)+(n.half?.3:0)+(n.bulk?.5:0);if(n.v>bv){bv=n.v;best=n;}
   const k=dom?bk(n):X.key(n);const e=seen.get(k);if(e!==undefined&&e>=n.w)continue;seen.set(k,n.w);m.set(k,n);}
  const a=[...m.values()].sort((x,y)=>y.w-x.w);if(!quota||a.length<=W){lay=a.slice(0,W);continue;}
  const c=Array(10).fill(0),mx=Math.ceil(W/quota);lay=[];for(const n of a){if(c[n.at]>=mx)continue;c[n.at]++;lay.push(n);if(lay.length>=W)break;}}
 return{best,v:bv,cnt};}
if(process.argv[2]){const V={base:(s,W,L)=>X.beam(s,W,L),dom:(s,W,L)=>beam2(s,W,L,{o:.8,quota:0}),dom13:(s,W,L)=>beam2(s,W,L,{quota:0}),q3:(s,W,L)=>beam2(s,W,L),q3o18:(s,W,L)=>beam2(s,W,L,{o:1.8})};
const t0=performance.now(),out=[];for(const{s,L}of positions(+process.argv[2])){if(performance.now()-t0>48000)break;const o={};for(const v in V)for(const W of[10,30,100,300]){const t=performance.now();o[v+' '+W]=[V[v](s,W,L).v,performance.now()-t];}
 o['q3 1500']=[V.q3(s,1500,L).v,0];o['q3o18 1500']=[V.q3o18(s,1500,L).v,0];out.push(o);}console.log(JSON.stringify(out));}
