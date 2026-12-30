import * as X from './ff.mjs';import{positions}from'./pos.mjs';import{beam3}from'./b3.mjs';
const V={base:X.beam,pareto:(s,W,L)=>beam3(s,W,L,{macro:false}),macro:(s,W,L)=>beam3(s,W,L,{par:false}),both:(s,W,L)=>beam3(s,W,L)};
const t0=performance.now(),out=[];for(const{s,L}of positions(+process.argv[2])){if(performance.now()-t0>48000)break;const o={};for(const v in V)for(const W of[3,10,30,100,300]){const t=performance.now();o[v+' '+W]=[V[v](s,W,L).v,performance.now()-t];}
 for(const v in V)o[v+' 1200']=[V[v](s,1200,L).v,0];out.push(o);}console.log(JSON.stringify(out));
