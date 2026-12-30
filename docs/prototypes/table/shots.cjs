// PROTOTYPE. node shots.cjs <outdir>: every layout, state and size as a picture.
const {chromium}=require('C:/Users/Tyler/source/repos/LordOfTheMeeples/Platform/node_modules/playwright');const path=require('path');
(async()=>{const b=await chromium.launch({channel:'chrome'});const url='file:///'+path.join(__dirname,'table.html').replace(/\\/g,'/');
const sizes={phone:[390,788],tablet:[820,1128],desktop:[1280,768]};
await Promise.all(Object.entries(sizes).map(async([n,[w,h]])=>{const p=await b.newPage({viewport:{width:w,height:h},deviceScaleFactor:n=='phone'?2:1});p.on('pageerror',e=>console.log('ERR',n,e.message));
for(const v of 'abc')for(const s of ['turn','pick','full','two']){await p.goto('about:blank');await p.goto(`${url}#${v}-${s}-auto`);await p.evaluate(()=>document.fonts.ready);await p.screenshot({path:path.join(process.argv[2],`${n}-${v}-${s}.png`)});
const o=await p.evaluate(()=>{const t=document.querySelector('#table');return [t.scrollWidth-t.clientWidth,t.scrollHeight-t.clientHeight]});if(o[0]>0||o[1]>0)console.log(n,v,s,'overflow x,y',o)}}));await b.close()})();
