// PROTOTYPE. node check.cjs <outdir>: pictures of every way, situation and size, a random play-through of the rules, and one scripted turn a way.
const {chromium}=require('C:/Users/Tyler/source/repos/LordOfTheMeeples/Platform/node_modules/playwright');const path=require('path');
(async()=>{const b=await chromium.launch({channel:'chrome'});const url='file:///'+path.join(__dirname,'turn.html').replace(/\\/g,'/'),out=process.argv[2];
const sizes={phone:[390,788],tablet:[820,1128],desktop:[1280,768]};
const fit=async(p,l)=>{const o=await p.evaluate(()=>{const t=document.querySelector('#table');return [t.scrollWidth-t.clientWidth,t.scrollHeight-t.clientHeight]});if(o[0]>0||o[1]>0)console.log('overflow',l,o)};
const t0=Date.now();
await Promise.all([...Object.entries(sizes).flatMap(([n,[w,h]])=>[...'abc'].map(async v=>{const p=await b.newPage({viewport:{width:w,height:h},deviceScaleFactor:n=='phone'?2:1});p.on('pageerror',e=>console.log('ERR',n,e.message));p.setDefaultTimeout(8000);
 for(const s of ['all','up','two','full']){await p.goto('about:blank');await p.goto(`${url}#${v}-${s}-auto`);await p.evaluate(()=>document.fonts.ready);await p.screenshot({path:path.join(out,`${n}-${v}-${s}.png`)});await fit(p,n+v+s);
  if(s=='full'&&n=='phone'&&v!='c'){await p.click('.dock h3');await p.screenshot({path:path.join(out,`${n}-${v}-wide.png`)});await fit(p,n+v+'wide')}
  if(s=='all'){const sh=async x=>{await p.waitForTimeout(400);await p.screenshot({path:path.join(out,`${n}-${v}-${x}.png`)});await fit(p,n+v+x)};
   if(v=='a'){await p.click('[data-k="node:water-centre"]');await sh('sel');await p.click('[data-k="ab:1"]');await sh('choice');await p.click('[data-b=x]');await p.click('[data-b="m:refresh"]');await p.click('[data-k="main:lavender-man"]');await sh('refresh');await p.click('[data-b=x]');await p.click('[data-b=end]');await sh('end');await p.click('[data-b="end!"]');await sh('over')}
   if(v=='b'){await p.click('[data-k="ab:1"]');await sh('choice');await p.click('#sh .g3 .btn');await p.click('[data-k="node:water-centre"]');await sh('after')}
   if(v=='c'){await p.click('[data-b="t:sail"]');await sh('tray');await p.click('[data-b=x]');await p.click('[data-b="t:unload"]');await sh('tray2')}}}})),
 ...['all','up','two','full'].map(async s=>{const p=await b.newPage();p.on('pageerror',e=>console.log('ERR sim',e.message));await p.goto(url);
 console.log(s,await p.evaluate(s=>{const c={},bad=[];for(let r=0;r<300;r++){T9.start(s);for(let i=0;i<60;i++){const L=T9.legal();const x=L[Math.floor(Math.random()*L.length)];if(!x||Math.random()<.02)break;if(x.kind=='refresh')x.xs=T9.g.main.slice(0,2);const before=JSON.stringify(T9.g);
   T9.act(x);c[x.kind]=(c[x.kind]||0)+1;const m=T9.g.seats.find(s=>s.me);if(m.tokens<0||T9.g.t.orders<0||T9.g.t.ups<0)bad.push(x.kind);if(T9.undo.length&&JSON.stringify(T9.undo.at(-1).g)!=before)bad.push('undo '+x.kind);if(x.kind=='call'&&T9.undo.length)bad.push('call undoable')}}return JSON.stringify({c,bad:bad.slice(0,5)})},s))})]);
console.log('seconds',(Date.now()-t0)/1000);
await b.close()})();
