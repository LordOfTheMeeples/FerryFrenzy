import * as X from './ff.mjs';import{positions}from'./pos.mjs';
// distinct states by DFS over a 53-bit hash set; boards = states ignoring vp/tokens/orders; sequences by Knuth's random-probe estimator
const CAP=6e6,SZ=1<<24;const mk=()=>new Float64Array(SZ);const add=(t,h)=>{let i=h%SZ;while(t[i]!==0){if(t[i]===h)return false;i=(i+1)&(SZ-1);}t[i]=h;return true;};
const H=a=>{let x=0x9E3779B9|0,y=0x85EBCA6B|0;for(const v of a){x=Math.imul(x^v,0x5bd1e995);x^=x>>>15;y=Math.imul(y+v|0,0x27d4eb2f)^(x>>>7);y^=y>>>13;}return(x>>>0)*2097152+(y>>>11)+1;};
const pi=i=>{let a=0;for(let j=0;j<8;j++)a=a*8+Math.min(7,X.pop(i[j]))|0;return a;};
const bd=s=>[s.at,s.orca,s.l0*16+s.l1*4+s.l2,s.ups*64+s.canOrca*32+s.bonus*16+s.pay*8+s.half*4+s.dis*2,s.bulk,s.m0,s.m1,s.u0,s.u1,X.pop(s.d0),X.pop(s.d1),pi(s.i)];
const t0=performance.now(),out=[];const A=mk(),B=mk();
for(const{g,p,c,s,r}of positions(+process.argv[2])){if(performance.now()-t0>48000)break;A.fill(0);B.fill(0);let n=0,b=0,over=false;const t=performance.now();
 const st=[s];while(st.length){const q=st.pop();const f=bd(q);const h2=H(f);f.push(q.vp,q.tok,q.ord);if(!add(A,H(f)))continue;n++;if(add(B,h2))b++;if(n>=CAP){over=true;break;}q.prev=null;for(const z of X.moves(q))st.push(z);}
 const ms=performance.now()-t;let est=0,len=0;const K=20000;for(let k=0;k<K;k++){let q=s,w=1,sum=1;for(let d=0;;d++){const m=X.moves(q);if(!m.length){len+=d;break;}w*=m.length;sum+=w;q=m[Math.floor(r()*m.length)];q.prev=null;}est+=sum/K;}
 out.push({round:g.round,f:p,c,n,b,over,ms,est,len:len/K});}
console.log(JSON.stringify(out));
