#!/bin/bash
# PROTOTYPE. ./run.sh <challenger> <others> <seats> <seconds> <seedBase> <processes>: a duel split over processes.
cd "$(dirname "$0")"; for i in $(seq 1 ${6:-10}); do node duel.ts "$1" "$2" $3 $4 $(( $5 * 100 + i )) & done | node -e '
let t="";process.stdin.on("data",d=>t+=d).on("end",()=>{const r=t.trim().split("\n").map(JSON.parse),S=k=>r.reduce((a,x)=>a+x[k],0),n=S("sets"),m=S("pts")/n,sd=Math.sqrt(Math.max(0,S("sq")/n-m*m)/n),M=S("matches"),f={};
for(const x of r)for(const k in x.fw){const g=f[k]??=[0,0,0];x.fw[k].forEach((v,i)=>g[i]+=v)}
console.log(r[0].A+"  v  "+r[0].B+"  | "+r[0].n+" Seats | "+M+" Matches | wins "+(100*m).toFixed(0)+"% ±"+(196*sd).toFixed(0)+" (even "+(100/r[0].n).toFixed(0)+"%) | rounds "+(S("rounds")/M).toFixed(1)+" | points "+(S("va")/M).toFixed(0)+" v "+(S("vb")/M).toFixed(0)+" | "+Object.entries(f).map(([k,g])=>k.split("-")[1]+" "+(100*g[1]/g[0]).toFixed(0)+"%").join(" "))})'
