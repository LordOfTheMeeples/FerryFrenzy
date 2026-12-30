const D=/*DATA*/null, ART=/*ART*/null;
const $=q=>document.querySelector(q), by=(a,k='id')=>Object.fromEntries(a.map(x=>[x[k],x]));
const P=by(D.passengers), F=by(D.ferries), E=by(D.events), M=by(D.manifest,'value'), N=by(D.map.spaces), T=by(D.map.islandTerminals,'island');
const ISL=['san-juan','orcas','shaw','lopez'], WATER={'water-northwest':'north-west','water-centre':'centre','water-south':'south','water-east':'east'};
const XY={victoria:[5,34],'water-northwest':[32.4,14.6],orcas:[50.1,14],'san-juan':[41.3,41.5],shaw:[58.4,30.8],lopez:[69.2,38],'water-centre':[53.5,52.7],'water-east':[79.5,50.2],'water-south':[51.6,81.3],anacortes:[94,79]};
const ic=n=>`<svg class="i" role="img" aria-label="${{star:'points',token:'Tokens',order:'Orders',up:'Upgrades',home:'to',ref:'refresh',cap:'capacity'}[n]}"><use href="#${n}"/></svg>`;
const fl=o=>`<img class="fl" src="${ART[o]}" alt="${o=='usa'?'USA':'Canada'}">`, orca=`<span class="orw"><img class="or" src="${ART.orca}" alt="Orca"></span>`;
const txt=t=>t.replace(/\{vp\}/g,ic('star')).replace(/\{token\}/g,ic('token')).replace(/\{orders\}/g,ic('order')).replace(/\{upgrade\}/g,ic('up')).replace(/\{capacity\}/g,ic('cap')).replace(/ \/ /g,'<br>');
const S=(name,ferry,vp,tokens,tr,at,pass,played,o={})=>({name,ferry,vp,tokens,tr,at,pass,played,...o});

// ---- Situations: each is the start of your turn, card already paid for and its Tokens taken.
const SIT={
 all:{label:'A bit of everything (Hauler, card 11)',round:5,event:'saintly-shaw',orca:'water-centre',hand:[4,8],
  main:['lavender-man','a-black-bear','ferry-worker','mountain-man','bicycle-gang','crate-of-beer','the-hermit'],isl:{'san-juan':[1,1],orcas:[2,1],shaw:[0,3],lopez:[2,0]},
  seats:[S('Priya','whale-watcher',22,2,[1,1,2],'lopez',['b:usa','orca-enthusiast'],12,{done:1,n:2}),S('You','harbor-hauler',19,3,[1,1,0],'san-juan',['treasure-hunters','box-of-boat-parts','farmer-chad','b:canada'],11,{me:1}),S('Marcus','salish-sprinter',24,1,[1,1,0],'water-south',['poet','beer-snob'],5,{n:2}),S('Computer 1','salvaged-schooner',17,4,[2,1,1],'anacortes',['b:usa','b:usa','local-crab'],2,{n:2})]},
 up:{label:'Upgrades (Schooner, card 2)',round:4,event:'legendary-lopez',orca:'water-east',hand:[6,9],
  main:['kayak-gang','3-kids-in-a-trench-coat','routine-waver','beer-snob','loose-baby','pack-of-nuns','ferry-captain'],isl:{'san-juan':[1,1],orcas:[1,1],shaw:[2,1],lopez:[3,1]},
  seats:[S('Marcus','whale-watcher',18,1,[1,1,1],'orcas',['b:canada'],10,{done:1,n:2}),S('Priya','harbor-hauler',16,3,[0,2,0],'victoria',['b:usa','reefnetters'],8,{done:1,n:2}),S('Computer 1','salish-sprinter',15,2,[1,0,1],'shaw',['historian'],5,{done:1,n:2}),S('You','salvaged-schooner',14,5,[1,1,0],'anacortes',['b:usa','b:usa','local-seagull'],2,{me:1})]},
 two:{label:'Two spaces a sail (Sprinter, card 8)',round:3,event:'heading-home',orca:'water-south',hand:[2,7,10],
  main:['salmon-speculator','local-salmon','maritime-engineer','reefnetters','nature-commune','box-of-boat-parts','native-archivist'],isl:{'san-juan':[1,1],orcas:[2,0],shaw:[1,1],lopez:[1,2]},
  seats:[S('You','salish-sprinter',11,3,[1,1,0],'water-south',['poet','farmer-sharon'],8,{me:1}),S('Marcus','whale-watcher',12,3,[0,1,1],'orcas',['ferry-captain'],5,{n:3})]},
 full:{label:'Crowded docks (Hauler, card 10)',round:9,event:'ahead-of-schedule',orca:'shaw',hand:[1,9],
  main:['kayak-gang','risky-kayaker','3-kids-in-a-trench-coat','militant-boardgamers','sentient-moss','secret-pirate','routine-waver','coffee-snob','pig-war-reenactors','fbi-agents','loose-child','orca-zealot','former-ferry-captain'],isl:{'san-juan':[3,2],orcas:[1,4],shaw:[2,2],lopez:[4,1]},
  seats:[S('You','harbor-hauler',44,2,[1,3,1],'victoria',['b:canada','b:canada','b:canada','geoduck-magnate','local-crab','hiking-club'],10,{me:1}),S('Priya','whale-watcher',47,0,[2,2,3],'shaw',['b:canada','b:usa','an-actual-orca'],7,{n:2}),S('Marcus','salish-sprinter',44,5,[2,2,1],'shaw',['b:usa','pack-of-tourists','loose-baby'],6,{n:2}),S('Computer 1','salvaged-schooner',41,2,[3,3,2],'shaw',['b:canada','totem-carver','farmer-sharon'],4,{n:2})]}};

// ---- Rules: the Moves of a turn as agreed in ticket 8.
let g, undo=[], log=[];
const copy=x=>JSON.parse(JSON.stringify(x)), me=()=>g.seats.find(s=>s.me), W=()=>me().ferry;
const val=(s,k)=>{const i=F[s.ferry].tracks.findIndex(t=>t.gives==k);return i<0?0:F[s.ferry].tracks[i].steps[s.tr[i]].value};
const cap=s=>F[s.ferry].fixedCapacity??val(s,'capacity'), back=x=>x.startsWith('b:'), slots=x=>back(x)?1:P[x].slots, used=s=>s.pass.reduce((a,x)=>a+slots(x),0);
const origin=x=>back(x)?x.slice(2):P[x].origin, dest=x=>back(x)?(x=='b:usa'?'anacortes':'victoria'):P[x].destination;
const nm=k=>N[k].name||`Open water, ${WATER[k]}`, pn=x=>back(x)?`face-down Passenger to ${nm(dest(x))}`:P[x].name;
const adj=k=>D.map.connections.filter(c=>c.includes(k)).map(c=>c[0]==k?c[1]:c[0]);
const fx=t=>E[g.event].effects.filter(e=>e.type==t);
const start=k=>{g=copy(SIT[k]);const m=me(),c=M[m.played],on=new Set([...g.main,...g.seats.flatMap(s=>s.pass)]);
 g.deck=D.passengers.map(p=>p.id).filter(x=>!on.has(x)).sort((a,b)=>(a.length*7+a.charCodeAt(2)*13)%31-(b.length*7+b.charCodeAt(2)*13)%31).slice(0,k=='full'?4:22);g.disc=5;g.evd=7;
 const o=c.orders+val(m,'extraOrders')+fx('extra-orders').reduce((a,e)=>a+e.orders,0);
 g.t={orders:o,all:o,ups:c.upgrades,orca:c.movesOrca,refresh:c.refreshUpTo,bonus:true,discharged:false,free:m.at==g.orca,batch:null,hidden:0,vp0:m.vp,tk0:m.tokens,over:false};undo=[];log=[]};
const cost=free=>free?{o:0,t:0}:g.t.orders>0?{o:1,t:0}:{o:0,t:1};
const G0=()=>({vp:0,t:0,o:0,parts:[]}), add=(a,why,vp=0,t=0,o=0)=>{if(vp||t||o){a.vp+=vp;a.t+=t;a.o+=o;a.parts.push([why,vp,t,o])}return a};
const upOpts=(extra)=>{const m=me();return F[m.ferry].tracks.map((t,i)=>({i,t,s:t.steps[m.tr[i]+1]})).filter(x=>x.s&&x.s.cost+extra<=m.tokens)};
const upGain=(a,x)=>{if(W()=='salvaged-schooner')add(a,'Salvaged Schooner',2);if(x.t.gives=='extraOrders')add(a,'Extra Orders',0,0,1);return a};
const tn=t=>({extraOrders:'Extra Orders',capacity:'Capacity',orcaVp:'Orca points',orcaTokens:'Orca Tokens'})[t.gives];
function legal(){const m=me(),t=g.t,out=[];if(t.over)return out;
 const push=(kind,key,c,gain,o={})=>{if(c.t<=m.tokens)out.push({kind,key,c,gain,...o})};
 const spr=W()=='salish-sprinter',ww=W()=='whale-watcher',toll=m.at==g.orca&&!t.free&&!ww?1:0;
 // sail
 const ends=new Map(adj(m.at).map(k=>[k,1]));if(spr)for(const a of adj(m.at))if(a!=g.orca)for(const b of adj(a))if(!ends.has(b)&&(b!=m.at||(b==g.orca&&t.bonus)))ends.set(b,2);
 for(const [k,n] of ends){const c=cost();c.t+=toll;const a=G0();if(k==g.orca&&t.bonus){add(a,F[m.ferry].name,val(m,'orcaVp'),val(m,'orcaTokens'));m.pass.forEach(x=>back(x)||add(a,P[x].name,P[x].orcaVp,P[x].orcaTokens));fx('orca-bonus').forEach(e=>add(a,E[g.event].name,e.vp))}
  push('sail','node:'+k,c,a,{to:k,n,toll,enter:k==g.orca&&t.bonus})}
 // load
 const room=cap(m)-used(m),land=N[m.at].kind=='mainland',hh=land&&W()=='harbor-hauler';
 if(land)g.main.forEach(x=>{if(P[x].origin==N[m.at].origin&&slots(x)<=room)push('load','main:'+x,cost(hh&&t.batch=='load'),G0(),{x,batch:hh})});
 if(ISL.includes(m.at))['canada','usa'].forEach((o,i)=>{if(!g.isl[m.at][i]||room<1)return;const b=T[m.at].loadBonus,a=G0();if(b.origins.includes(o))add(a,nm(m.at),b.vp,b.tokens);fx('island-bonus').forEach(e=>e.island==m.at&&add(a,E[g.event].name,e.vp));fx('load-face-down-bonus').forEach(e=>add(a,E[g.event].name,e.vp));push('load','isl:'+m.at+':'+o,cost(),a,{x:'b:'+o})});
 // unload, discharge
 m.pass.forEach((x,i)=>{const key='ab:'+i;if(dest(x)==m.at){const c=cost(hh&&t.batch=='unload');
   if(back(x)){push('unload',key,c,add(G0(),'Delivery',2),{x,i,batch:hh,pick:`2 ${ic('star')}`,pw:'2 points'});push('unload',key,c,add(G0(),'Delivery',0,2),{x,i,batch:hh,pick:`2 ${ic('token')}`,pw:'2 Tokens'})}
   else{const p=P[x],base=()=>{const a=add(G0(),'Delivery',p.vp,p.tokens,p.ordersOnUnload);fx('island-bonus').forEach(e=>e.island==m.at&&add(a,E[g.event].name,e.vp));return a};
    if(p.upgrades){upOpts(c.t).forEach(u=>push('unload',key,{o:c.o,t:c.t+u.s.cost},upGain(base(),u),{x,i,up:u.i,pick:`${tn(u.t)} ${u.t.steps[m.tr[u.i]].value}→${u.s.value}, ${u.s.cost} ${ic('token')}`,pw:`upgrade ${tn(u.t)} for ${u.s.cost} Tokens`}));push('unload',key,c,base(),{x,i,none:1,pick:'No Upgrade',ph:'None',pw:'no Upgrade'})}
    else push('unload',key,c,base(),{x,i})}}
  if(!t.discharged&&m.vp>0)push('discharge',key,{o:0,t:0},G0(),{x,i})});
 if(t.ups)upOpts(0).forEach(u=>push('upgrade','track:'+u.i,{o:0,t:u.s.cost},upGain(G0(),u),{up:u.i,pick:`${tn(u.t)} ${u.t.steps[m.tr[u.i]].value}→${u.s.value}, ${u.s.cost} ${ic('token')}`}));
 if(t.orca)D.map.spaces.forEach(s=>{if(s.orcaMayEnter&&s.id!=g.orca)push('orca','node:'+s.id,{o:0,t:0},G0(),{to:s.id})});
 if(t.refresh&&(g.main.length||g.deck.length))out.push({kind:'refresh',key:'refresh',c:{o:0,t:0},gain:G0()});
 if(g.deck.length)push('call','call',{o:0,t:1},G0());
 return out}
const draw1=n=>{const k=g.deck.splice(0,n);g.main.push(...k);return k.length};
function act(v){const m=me(),t=g.t;undo.push(copy({g,log}));const words=said(v);let drew=0;if(v.kind=='sail')wide=false;
 t.orders+=v.gain.o-v.c.o;m.tokens+=v.gain.t-v.c.t;m.vp+=v.gain.vp;const b=t.batch;t.batch=null;
 if(v.kind=='sail'){m.at=v.to;t.free=false;if(v.enter)t.bonus=false}
 if(v.kind=='load'){m.pass.push(v.x);if(back(v.x))g.isl[m.at][v.x=='b:usa'?1:0]--;else g.main=g.main.filter(x=>x!=v.x);if(v.batch)t.batch='load'}
 if(v.kind=='unload'){m.pass.splice(v.i,1);if(back(v.x)){g.disc++;t.hidden++}else g.isl[m.at][P[v.x].origin=='usa'?1:0]++;if(v.batch)t.batch='unload';if(v.up!=null)m.tr[v.up]++}
 if(v.kind=='discharge'){m.pass.splice(v.i,1);m.vp--;t.discharged=true;g.disc++;if(back(v.x))t.hidden++}
 if(v.kind=='upgrade'){m.tr[v.up]++;t.ups--}
 if(v.kind=='orca'){g.orca=v.to;t.orca=false}
 if(v.kind=='refresh'){g.main=g.main.filter(x=>!v.xs.includes(x));g.disc+=v.xs.length;t.refresh=0;drew=draw1(Math.max(0,7-g.main.length))}
 if(v.kind=='call')drew=draw1(4);
 if(v.kind=='end-turn'){t.over=true;drew=draw1(Math.max(0,7-g.main.length))||t.hidden}
 log.push(words);if(drew)undo=[];}
const left=()=>{const t=g.t,L=legal(),o=[];if(t.orders>0)o.push(`${t.orders} Order${t.orders>1?'s':''}`);if(L.some(v=>v.kind=='upgrade'))o.push(t.ups>1?`${t.ups} Upgrades`:'an Upgrade');if(t.orca)o.push('the Orca move');if(t.refresh)o.push('the Refresh');return o};

// ---- Words for a step
const gi=a=>[a.vp&&`+${a.vp} ${ic('star')}`,a.t&&`+${a.t} ${ic('token')}`,a.o&&`+${a.o} ${ic('order')}`].filter(Boolean).join(' ');
const ci=v=>v.kind=='discharge'?`<span class="cost">−1 ${ic('star')}</span>`:v.c.o||v.c.t?[v.c.o&&`${v.c.o} ${ic('order')}`,v.c.t&&`<span class="cost">${v.c.t} ${ic('token')}</span>`].filter(Boolean).join(' + '):'Free';
const pl=(n,w)=>`${n} ${w}${n==1?'':'s'}`, gw=a=>[a.vp&&'+'+pl(a.vp,'point'),a.t&&'+'+pl(a.t,'Token'),a.o&&'+'+pl(a.o,'Order')].filter(Boolean).join(', ');
const cw=v=>v.kind=='discharge'?'−1 point':[v.c.o&&pl(v.c.o,'Order'),v.c.t&&pl(v.c.t,'Token')].filter(Boolean).join(' and ')||'free';
const VERB={sail:'Sail',load:'Load',unload:'Unload',upgrade:'Upgrade',orca:'Move the Orca',refresh:'Refresh',call:'Call Passengers',discharge:'Discharge','end-turn':'End turn'};
const title=v=>v.kind=='sail'?`Sail to ${nm(v.to)}${v.to==me().at?' and back':''}`:v.kind=='orca'?`Move the Orca to ${nm(v.to)}`:v.kind=='upgrade'?`Upgrade ${tn(F[W()].tracks[v.up])}`:v.kind=='refresh'?`Refresh: discard ${v.xs?.length||0}`:v.kind=='call'?'Call 4 Passengers':v.kind=='end-turn'?'End turn':`${VERB[v.kind]} ${pn(v.x)}`;
const said=v=>`${title(v)}${v.kind=='end-turn'?'':` <span class="m">(${ci(v)})</span>`} ${gi(v.gain)}`;
const notes=v=>[v.gain.parts.length>1&&v.gain.parts.map(p=>`${p[0]} ${gi({vp:p[1],t:p[2],o:p[3]})}`).join(', '),v.toll&&`Leaving the Orca costs 1 ${ic('token')}`,!v.toll&&v.c.t&&v.kind!='upgrade'&&v.kind!='call'&&v.up==null&&'No Orders left, so a Token pays',v.batch&&!(v.c.o||v.c.t)&&'Same batch',v.kind=='call'&&'Draws cards: no undo'].filter(Boolean).join('. ');
function why(k){const [a,b,c]=k.split(':'),m=me(),t=g.t,poor=!t.orders&&!m.tokens?'No Orders or Tokens left.':'';
 if(a=='main'){const at=dest('b:'+P[k.slice(5)].origin);return m.at!=at?`Waiting at ${nm(at)}. Sail there to load.`:slots(k.slice(5))>cap(m)-used(m)?'No room aboard.':poor}
 if(a=='isl')return m.at!=b?`Sail to ${nm(b)} to load here.`:!g.isl[b][c=='usa'?1:0]?'Nobody waiting.':used(m)>=cap(m)?'No room aboard.':poor;
 if(a=='ab')return `Unloads at ${nm(dest(m.pass[b]))}.`;
 if(a=='node')return b==m.at?'You are here.':adj(m.at).includes(b)?(m.at==g.orca&&!t.free?'Leaving the Orca costs a Token, and you have too few.':poor):'Too far for one sail.';
 if(a=='track')return !t.ups?'No Upgrades left this turn.':'Not enough Tokens.';return ''}

// ---- Drawing
let v='A',st='all',scr='auto',mode='desktop',ui={},wide=false;
const isB=()=>v=='B',L=()=>ui.L??=legal(),cands=k=>L().filter(x=>x.key==k&&(ui.m=='orca'?x.kind=='orca':x.kind!='orca'));
const good=k=>ui.m=='refresh'?k.startsWith('main:'):cands(k).some(x=>x.kind!='discharge');
const mark=k=>v=='C'||g.t.over?'':(ui.m=='refresh'?(k.startsWith('main:')?(ui.xs.has(k.slice(5))?'pick':'ok'):''):(good(k)?'ok':'')+(ui.sel==k?' pick':''));
const tag=k=>{if(!isB()||ui.m)return '';const c=cands(k).filter(x=>x.kind!='discharge');if(!c.length)return '';const x=c[0],odd=x.c.t&&x.kind!='upgrade'&&x.up==null;
 const gain=c.length>1&&!x.none&&back(x.x||'')?`+2 ${ic('star')}/${ic('token')}`:P[x.x]?.upgrades&&x.kind=='unload'?`${ic('up')}…`:gi(x.gain);const w=mode=='phone'&&x.kind=='unload'?'':{load:'Load',unload:'Unload',sail:''}[x.kind]??'';
 if(x.kind=='load'&&!gain&&!odd||mode=='phone'&&c.length>1&&back(x.x||'')&&!odd)return '';return w||gain||odd?`<span class="tag">${w} ${odd?`<span class="cost">−${x.c.t} ${ic('token')}</span>`:''} ${gain}</span>`:''};
const col=s=>F[s.ferry].colour, cur=()=>me();
const rew=p=>[p.vp&&p.vp+ic('star'),p.tokens&&p.tokens+ic('token'),p.upgrades&&p.upgrades+ic('up')].filter(Boolean).map(x=>`<span>${x}</span>`).join('');
const extra=p=>(p.slots!=1?`<span>${p.slots==2?'2':'0'}${ic('cap')}</span>`:'')+(p.orcaVp?`<span>${orca}+1${ic('star')}</span>`:'')+(p.orcaTokens?`<span>${orca}+1${ic('token')}</span>`:'')+(p.ordersOnUnload?`<span>+1${ic('order')}</span>`:'');
const pc=(x,k,flag=1)=>{const c=k?mark(k):'',a=k?`data-k="${k}"`:`data-o="${back(x)?x:'p:'+x}"`,tg=k?tag(k):'';if(back(x)){const o=x.slice(2);return `<button class="p bk ${c}" ${a}><b>${fl(o)} Face-down</b><span class="r"><span class="d"><span class="t">${fl(o)}</span><span class="w">${nm(dest(x))}</span></span><span>2${ic('star')}/${ic('token')}</span></span>${tg}</button>`}
 const p=P[x];return `<button class="p ${p.destination} ${c} ${p.slots==2?'two':''}" ${a}><b>${flag?fl(p.origin)+' ':''}${p.name}</b><span class="r"><span class="d">${nm(p.destination)}</span>${rew(p)}${extra(p)}</span>${tg}</button>`};
const mc=n=>{const c=M[n];return `<button class="mc" data-o="m:${n}"><b>${n}</b><span>${ic('order')} ${c.orders}</span>${c.upgrades?`<span>${ic('up')} ${c.upgrades}</span>`:''}${c.tokens?`<span>${ic('token')} ${c.tokens}</span>`:''}${c.refreshUpTo?`<span>${ic('ref')} 0–${c.refreshUpTo}</span>`:''}${c.movesOrca?`<span>${orca}${c.tokenCost?` <span class="neg">−1</span>${ic('token')}`:''}</span>`:''}</button>`};
const hand=()=>`<div class="hand">${g.hand.map(mc).join('')}</div>`;
const boat=s=>`<svg viewBox="0 0 40 30" class="${col(s)}" role="img" aria-label="${s.name}"><path d="M15 2h7v5h-7zM9 7h21v8H9zM2 15h36l-6 12H8z" fill="var(--f)" stroke="#14262d" stroke-width="2.2" stroke-linejoin="round"/><path d="M12 11h3M18 11h3M24 11h3" stroke="var(--fi)" stroke-width="3"/></svg>`;
const chips=k=>`<span class="bdg">${['canada','usa'].map((o,i)=>`<button class="${mark(`isl:${k}:${o}`)}" data-k="isl:${k}:${o}" aria-label="Face-down to ${o=='usa'?'Anacortes':'Victoria'}">${fl(o)} ${g.isl[k][i]}</button>`).join('')}</span>`;
const bonus=k=>{const b=T[k].loadBonus;return `Load ${b.origins.length>1?'any':fl(b.origins[0])}: +1${ic(b.vp?'star':'token')}`};
const map=badges=>{const at={};g.seats.forEach(s=>(at[s.at]??=[]).push(s));const ph=mode=='phone';
 const nodes=Object.keys(XY).map(k=>`<button class="n ${mark('node:'+k)} ${ui.m=='orca'&&good('node:'+k)?'orc':''}" style="left:${XY[k][0]}%;top:${XY[k][1]}%" data-k="node:${k}" aria-label="${nm(k)}"></button>`).join('');
 const boats=Object.entries(at).map(([k,ss])=>{const o=g.orca==k,w=ph?6:4.8,h=ph?9:7;return ss.map((s,i)=>{const c=ss.length>1?(i%2?w/2:-w/2):0,r=ss.length>2?(i>1?h/2:-h/2):0;return `<span class="boat ${s.me?'act':''}" data-f="${s.name}" style="left:${XY[k][0]+c}%;top:${XY[k][1]+r+(o?2:0)}%">${boat(s)}</span>`}).join('')}).join('');
 const om=`<span class="om" data-f="orca" style="left:${XY[g.orca][0]}%;top:${XY[g.orca][1]-(at[g.orca]?.length>2?13:7.5)*(ph?1.15:1)}%"><img src="${ART.orca}" alt="Orca"></span>`;
 const BP={'san-juan':[22.5,46],orcas:[66.5,9.5],shaw:[42,28],lopez:[73,64]};
 const ib=badges?ISL.map(k=>`<span class="ib ${k}" style="left:${BP[k][0]}%;top:${BP[k][1]}%" data-o="n:${k}">${nm(k)} ${chips(k)}<small>${bonus(k)}</small></span>`).join(''):'';
 const tg=isB()&&!ui.m?Object.keys(XY).map(k=>{const t=tag('node:'+k);return t?t.replace('class="tag"',`class="tag" style="left:${Math.min(92,Math.max(9,XY[k][0]))}%;top:${XY[k][1]+(ph?12.5:10.5)}%"`):''}).join(''):'';
 return `<div class="map" style="background-image:url(${badges?ART.clean:ART.map})">${nodes}${ib}${boats}${om}${tg}</div>`};
const stats=s=>`<span class="st"><span>${s.tokens} ${ic('token')}</span><span>+${val(s,'extraOrders')} ${ic('order')}</span><span>${used(s)}/${cap(s)} ${ic('cap')}</span><span>${orca} ${val(s,'orcaVp')}${ic('star')}${val(s,'orcaTokens')?' '+val(s,'orcaTokens')+ic('token'):''}</span></span>`;
const minis=s=>`<span class="mini">${s.pass.map(x=>back(x)?`<span class="bk">${fl(x.slice(2))}</span>`:`<span class="${dest(x)}">${nm(dest(x))} ${rew(P[x])}</span>`).join('')||'<span>Empty</span>'}</span>`;
const pen=s=>`<span class="pen" title="Manifest card">${s.played}${s.done?'✓':''}</span>`;
const chip=(s,big)=>`<button class="sc ${col(s)} ${s.me?'act':''}" data-o="s:${s.name}"><span class="x">${pen(s)}${big?`<span class="nm">${s.name}</span>`:''}<b>${s.vp} ${ic('star')}</b></span>${big?stats(s)+minis(s):`<span class="nm">${s.name}</span>`}</button>`;
const hull=s=>{const free=Math.max(0,cap(s)-used(s)),n=Math.max(cap(s)+s.pass.filter(x=>slots(x)==0).length,1);return `<div class="hull ${col(s)} ${mode=='phone'||n>5?'tight':''}"><div class="cap"><span>${F[s.ferry].name}</span><span>${used(s)} of ${cap(s)} seats</span>${mode=='phone'?`<button data-o="h:" style="margin-left:auto;border:0;border-radius:6px;background:#fff;color:#14262d;padding:3px 8px">Hand ${g.hand.join(', ')}</button>`:''}</div><div class="seats" style="--n:${mode=='phone'?Math.min(n,5):n}">${s.pass.map((x,i)=>pc(x,'ab:'+i)).join('')}${'<i></i>'.repeat(free)}</div></div>`};
const tracks=s=>`<div class="tr ${col(s)}">${F[s.ferry].tracks.map((t,i)=>`<span>${{extraOrders:'Extra '+ic('order'),capacity:'Capacity '+ic('cap'),orcaVp:orca+' '+ic('star'),orcaTokens:orca+' '+ic('token')}[t.gives]}</span>${[0,1,2,3].map(j=>t.steps[j]?(j==s.tr[i]+1&&s.me?`<button class="${mark('track:'+i)}" data-k="track:${i}" aria-label="Upgrade ${tn(t)}">${t.steps[j].cost}${ic('token')}</button>`:`<u class="${j<=s.tr[i]?'got':''}">${t.steps[j].value}</u>`):'<s></s>').join('')}`).join('')}</div>`;
const last=()=>g.t.batch?`Keep ${g.t.batch}ing here for free`:log.length?log[log.length-1]:'Your turn';
const b=(a,t,c='')=>`<button class="btn ${c}" data-b="${a}">${t}</button>`;
const stepBtns=c=>c.map((x,i)=>b('do:'+L().indexOf(x),(mode=='phone'&&x.ph)||(mode=='phone'&&x.up!=null?`${tn(F[W()].tracks[x.up])} ${x.c.t} ${ic('token')}`:x.pick)||VERB[x.kind].replace('Move the Orca','Move'),x.kind=='discharge'?'bad':'go')).join('');
const panel=()=>{const m=me(),t=g.t,ph=mode=='phone';if(v=='C'||t.over)return '';
 if(ui.m=='end'){const q=left();return `<span class="stp"><b>End your turn?</b><br>You lose ${q.join(', ').replace(/, ([^,]*)$/,' and $1')}.</span><span class="btns">${b('x','Keep going')}${b('end!','End turn','bad')}</span>`}
 if(ui.m=='refresh')return `<span class="stp"><b>Refresh: ${ui.xs.size} of up to ${t.refresh} chosen</b><br><small>Tap waiting Passengers to discard. Refills to 7: no undo.</small></span><span class="btns">${b('x','Cancel')}${b('ref!',ui.xs.size?`Discard ${ui.xs.size}`:'Just refill','go')}</span>`;
 if(ui.m=='call'){const x=L().find(x=>x.kind=='call');return `<span class="stp"><b>Call 4 Passengers</b><br>1 ${ic('token')} <small>Draws cards: no undo.</small></span><span class="btns">${b('x','✕','x')}${b('do:'+L().indexOf(x),'Call','go')}</span>`}
 if(ui.m=='up'){const c=L().filter(x=>x.kind=='upgrade');return `<span class="stp"><b>Upgrade which track?</b>${W()=='salvaged-schooner'?`<br>+2 ${ic('star')} each`:''}</span><span class="btns">${b('x','✕','x')}${stepBtns(c)}</span>`}
 if(ui.m=='orca'&&!ui.sel)return `<span class="stp"><b>Move the Orca</b><br>Tap a ringed space.</span><span class="btns">${b('x','Cancel')}</span>`;
 if(ui.sel){const c=cands(ui.sel),main=c.filter(x=>x.kind!='discharge'),k=ui.sel,x=k.startsWith('main:')?k.slice(5):k.startsWith('ab:')?m.pass[k.slice(3)]:k.startsWith('isl:')?'b:'+k.split(':')[2]:null;
  if(main.length){const y=main[0],n=notes(y);const many=ph&&main.length>2;return `<span class="stp ${many?'many':''}"><b>${title(y)}</b><br>${main.length>1?(y.c.t?ci({...y,c:main.at(-1).c}):ci(y)):ci(y)}${main.length==1&&gi(y.gain)?` → ${gi(y.gain)}`:main.length>1?' → choose':''} ${n?`<small>${n}</small>`:''}</span><span class="btns">${b('x','✕','x')}${stepBtns(main)}</span>`}
  const nmk=k.startsWith('node:')?nm(k.slice(5)):k.startsWith('track:')?tn(F[W()].tracks[k.slice(6)]):pn(x);
  return `<span class="stp"><b>${nmk[0].toUpperCase()+nmk.slice(1)}</b><br>${why(k)}</span><span class="btns">${b('x','✕','x')}${x||k.startsWith('node:')?b('info','Details'):''}${stepBtns(c)}</span>`}
 const has=k=>L().some(x=>x.kind==k);
 return `${t.ups?b('m:up',`${ic('up')} Upgrade${t.ups>1?' ×'+t.ups:''}`,has('upgrade')?'':'off'):''}${t.orca?b('m:orca',`${orca} Move`):''}${t.refresh?b('m:refresh',`${ic('ref')} ${ph?'':'Refresh '}0–${t.refresh}`):''}${has('call')?b('m:call',`+4 ${ph?'':'Passengers '}<span class="cost">1 ${ic('token')}</span>`):''}${isB()&&!ph?b('undo','↶ Undo'):isB()?b('undo','↶'):''}${b('end','End turn','go end')}`};
const turn=()=>{const m=me(),t=g.t,ph=mode=='phone',n=Math.max(t.all,t.orders);return `<div class="turn tt"><div class="t1"><span class="pen">${m.played}</span>${ph?`<b>${t.orders} ${ic('order')}</b>`:`<span class="pips" aria-label="${t.orders} Orders left">${Array.from({length:n},(_,i)=>ic('order').replace('"i"',`"i ${i<t.orders?'':'off'}"`)).join('')}</span><b>${t.orders} left</b>`}<b>${m.tokens} ${ic('token')}</b>${!t.orders&&m.tokens?`<span class="cost">${ph?'':'Out of Orders: '}1 ${ic('token')} a step</span>`:''}${v=='C'&&t.ups?`<span>${t.ups} ${ic('up')}</span>`:''}<span class="last" aria-live="polite">${last()}</span></div>${v=='C'?'':`<div class="t2">${panel()}</div>`}</div>`};
const ev=()=>{const e=E[g.event],x=e.effects.find(x=>x.island);return `<button class="ev ${x?x.island:''}" data-o="e:"><b>${e.name.replace('Protocal','Protocol')}</b><span>${txt(e.text)}</span></button>`};
const piles=()=>`<div class="pile"><button data-o="d:">${g.deck[0]?fl(P[g.deck[0]].origin):''} Deck ${g.deck.length}</button><button data-o="d:">Discards ${g.disc}</button><button data-o="c:">All Manifest cards</button></div>`;
const mainBy=o=>g.main.filter(x=>P[x].origin==o);
const dock=(k,o,c)=>`<section class="dock ${c}"><h3 ${mode=='phone'?'data-b="dock"':''}>${fl(o)} ${nm(k)} <small>${mainBy(o).length}</small>${mode=='phone'?`<button class="exp" aria-label="${wide?'Show the map':'Show more Passengers'}">${wide||ui.m=='refresh'||ui.tray=='refresh'?'▾ Map':'▴ More'}</button>`:''}</h3><div class="ls" data-s="${c}">${mainBy(o).map(x=>pc(x,'main:'+x,0)).join('')||'<span class="m">Nobody waiting</span>'}</div></section>`;
const view=()=>{const m=me(),ph=mode=='phone';return `<div class="B ${ph&&(wide||ui.m=='refresh')?'xd':''}" style="--sn:${g.seats.length}"><div class="top">${g.seats.map(s=>chip(s,!ph)).join('')}${ev()}${ph?'<button class="dk" data-o="d:">Decks</button>':''}</div>
 <div class="mp fit">${map(!ph)}</div>${ph?`<div class="is">${ISL.map(k=>`<div class="term ${k}"><button class="nmb" data-o="n:${k}">${nm(k)}</button>${chips(k)}</div>`).join('')}</div>`:''}${dock('victoria','canada','v')}${dock('anacortes','usa','a')}
 <div class="me"><div class="lf" ${ph?'style="display:none"':''}>${piles()}${tracks(m)}</div><div class="mid">${hull(m)}${turn()}</div>${ph?'':hand()}</div></div>`};

// The shell's Move bar: a button a kind of Move, words only, as the platform's docs describe it.
const label=x=>{const n=x.kind=='sail'||x.kind=='orca'?nm(x.to):x.kind=='upgrade'?`${tn(F[W()].tracks[x.up])} for ${x.c.t} Tokens`:`${pn(x.x)[0].toUpperCase()+pn(x.x).slice(1)}${x.pw?`, ${x.pw}`:''}`,q=[x.kind!='upgrade'&&(x.c.t||!x.c.o)&&x.kind!='orca'&&x.kind!='discharge'&&cw(x),!(x.pw&&back(x.x))&&gw(x.gain)].filter(Boolean).join(', ');return n+(q?` (${q})`:'')};
const bar=()=>{if(v!='C'||g.t.over)return '';const k=ui.tray,l=L().filter(x=>x.kind==k);
 if(k=='end')return `<div class="tray"><b>End your turn and lose ${left().join(', ').replace(/, ([^,]*)$/,' and $1')}?</b><span class="btns">${b('x','Cancel')}${b('end!','End turn','go')}</span></div>`;
 if(k=='refresh')return `<div class="tray"><b>Discard up to ${g.t.refresh} Passengers: ${ui.xs.size} chosen</b><div class="opts">${g.main.map(x=>`<button class="${ui.xs.has(x)?'on':''}" data-b="tg:${x}">${P[x].name}</button>`).join('')}</div><span class="btns">${b('x','Cancel')}${b('ref!',`Refresh, discarding ${ui.xs.size}`,'go')}</span></div>`;
 if(k=='call')return `<div class="tray"><b>Call 4 Passengers for 1 Token? It can’t be undone.</b><span class="btns">${b('x','Cancel')}${b('do:'+L().indexOf(l[0]),'Call Passengers','go')}</span></div>`;
 if(k){const i=Math.min(ui.i||0,l.length-1);return `<div class="tray"><b>${VERB[k]}</b><div class="opts">${l.map((x,j)=>`<button class="${j==i?'on':''}" data-b="i:${j}">${label(x)}</button>`).join('')}</div><span class="btns">${b('x','Cancel')}${b('do:'+L().indexOf(l[i]),title(l[i])+(l[i].pw?`, ${l[i].pw}`:''),'go')}</span></div>`}
 return ['sail','load','unload','upgrade','orca','refresh','call','discharge'].filter(k=>L().some(x=>x.kind==k)).map(k=>b('t:'+k,VERB[k]+'…')).join('')+b('end','End turn','go')};

const SH={
 p:x=>{const p=P[x];return `<div class="full ${p.destination}"><h3>${p.name}</h3><i>${p.flavour}</i><p>${fl(p.origin)} From ${p.origin=='usa'?'Anacortes':'Victoria'} ${ic('home')} <b>${nm(p.destination)}</b></p><p>${rew(p)}</p>${p.text?`<p>${txt(p.text)}</p>`:''}</div>`},
 b:o=>`<div class="full"><h3>${fl(o)} Face-down Passenger</h3><p>${ic('home')} <b>${o=='usa'?'Anacortes':'Victoria'}</b></p><p>2 ${ic('star')} or 2 ${ic('token')} on delivery. Takes one seat. Nobody may look at its front.</p></div>`,
 s:n=>{const s=g.seats.find(s=>s.name==n);return `<div class="s ${col(s)}"><header>${pen(s)}<span>${s.name}, ${F[s.ferry].name}</span><em>${s.vp} ${ic('star')}</em></header></div><span>${txt(F[s.ferry].text)}</span>${tracks({...s,me:0})}<span>${s.tokens} ${ic('token')}, ${used(s)} of ${cap(s)} seats full</span><div class="g2">${s.pass.map(x=>pc(x)).join('')}</div>`},
 n:k=>{const here=g.seats.filter(s=>s.at==k),isl=ISL.includes(k),go=g.main.filter(x=>isl?dest(x)==k:P[x].origin==N[k].origin);return `<h3>${nm(k)}</h3>${here.length?`<span>Here: ${here.map(s=>s.name).join(', ')}</span>`:''}${isl?`<span>${bonus(k)}</span><h3>Going to ${nm(k)}</h3>`:''}${N[k].kind=='water'?'':`<div class="g2">${go.map(x=>pc(x)).join('')||'Nobody'}</div>`}`},
 e:()=>`<div class="full"><h3>${E[g.event].name}</h3><p>${txt(E[g.event].text)}</p></div>`,h:()=>`<h3>Your hand</h3>${hand()}${tracks({...me(),me:0})}`,
 d:()=>`<h3>Passengers</h3><span>Deck: ${g.deck.length} left. Discards: ${g.disc}.</span><h3>Events</h3>${ev()}`,c:()=>`<h3>All Manifest cards</h3><div class="hand" style="flex-wrap:wrap">${D.manifest.map(c=>mc(c.value)).join('')}</div>`,
 m:n=>`<div style="justify-self:center">${mc(n)}</div>`,l:()=>`<h3>This turn</h3>${log.length?`<ol>${log.map(x=>`<li>${x}</li>`).join('')}</ol>`:'Nothing yet.'}`};
const sheet=h=>{const s=$('#sh');s.innerHTML=`<div>${h}<button class="btn" data-b="shut" style="text-align:center">Close</button></div>`;s.hidden=false};
const over=()=>{const m=me(),t=g.t;return `<div id="over"><div><h3 style="font-size:20px">Turn over</h3><span>Points ${t.vp0} → <b>${m.vp}</b>, Tokens ${t.tk0} → <b>${m.tokens}</b></span><ol>${log.map(x=>`<li>${x}</li>`).join('')}</ol><span class="btns">${undo.length?b('undo','Undo End turn'):''}${b('again','Take this turn again','go')}</span></div></div>`};
const NAMES={A:'Tap, then confirm',B:'Tap does it',C:'Move bar'};
const draw=()=>{const Q=$('#stage'),box=$('#wrap'),sc={};document.querySelectorAll('[data-s]').forEach(e=>sc[e.dataset.s]=e.scrollTop);const was={};document.querySelectorAll('[data-f]').forEach(e=>{const r=e.getBoundingClientRect();was[e.dataset.f]=[r.x,r.y]});
 const sz={phone:[390,740],tablet:[820,1080],desktop:[1280,720]}[scr];Q.style.cssText=sz?`width:${sz[0]}px;height:${sz[1]}px;flex:none`:'';const w=sz?sz[0]:box.clientWidth,om=mode;mode=w<640?'phone':w<1100?'tablet':'desktop';Q.className=`s-${mode} ${sz?'framed':''}`;ui.L=null;
 Q.innerHTML=`<div class="shell"><b>Ferry Frenzy</b><span>Round ${g.round}</span><button class="sp" data-b="undo" ${undo.length?'':'disabled'} aria-label="Undo your last Move">↶${mode=='phone'?'':' Undo'}</button><button data-o="l:">History</button></div><div id="table">${view()}</div>${v=='C'&&!g.t.over?`<div id="mb">${bar()}</div>`:''}${g.t.over?over():''}<div id="sh" hidden></div>`;
 document.querySelectorAll('[data-b=undo]').forEach(e=>e.disabled=!undo.length);document.querySelectorAll('.btn.off').forEach(e=>e.disabled=true);
 document.querySelectorAll('[data-s]').forEach(e=>e.scrollTop=sc[e.dataset.s]||0);
 if(om==mode&&!matchMedia('(prefers-reduced-motion:reduce)').matches)document.querySelectorAll('[data-f]').forEach(e=>{const o=was[e.dataset.f],r=e.getBoundingClientRect();if(o&&(Math.abs(o[0]-r.x)+Math.abs(o[1]-r.y)>2))e.animate([{translate:`${o[0]-r.x}px ${o[1]-r.y}px`},{translate:'0 0'}],{duration:350,easing:'ease-out'})});
 $('#vn').textContent=`${v}: ${NAMES[v]}`;$('#state').value=st;$('#screen').value=scr;try{history.replaceState(null,'',`#${v.toLowerCase()}-${st}-${scr}`)}catch{}};
const reset=()=>{ui={}},go=x=>{act(x);reset();draw()};
const info=k=>{const [a,c,d]=k.split(':'),x=a=='main'?c:a=='ab'?me().pass[c]:a=='isl'?'b:'+d:null;return x?(back(x)?SH.b(x.slice(2)):SH.p(x)):a=='node'?SH.n(c):a=='track'?SH.h():''};
const tap=k=>{if(g.t.over)return;
 if(v=='C')return sheet(info(k));
 if(ui.m=='refresh'){if(!k.startsWith('main:'))return;const x=k.slice(5);ui.xs.has(x)?ui.xs.delete(x):ui.xs.size<g.t.refresh&&ui.xs.add(x);return draw()}
 if(ui.m&&ui.m!='orca')ui.m=null;const c=cands(k).filter(x=>x.kind!='discharge');
 if(v=='A'){if(ui.sel==k&&c.length==1)return go(c[0]);ui.sel=k;return draw()}
 if(c.length==1)return go(c[0]);
 const dis=cands(k).filter(x=>x.kind=='discharge');
 if(c.length>1)return sheet(`<h3>${title(c[0])}</h3><div class="g3">${c.map(x=>b('do:'+L().indexOf(x),`${x.pick} ${notes(x)?`<span class="m">${notes(x)}</span>`:''}`,'go')).join('')}</div>`);
 sheet(info(k)+(why(k)?`<b>${why(k)}</b>`:'')+(dis.length?b('do:'+L().indexOf(dis[0]),`Discharge for −1 ${ic('star')}`,'bad'):''))};
const press=a=>{const i=a.indexOf(':'),k=i<0?a:a.slice(0,i),x=a.slice(i+1);
 if(k=='dock'){wide=!wide;return draw()}if(k=='do')return go(L()[+x]);if(k=='x'){reset();return draw()}if(k=='shut'){$('#sh').hidden=true;return}
 if(k=='undo'){const u=undo.pop();if(u){g=u.g;log=u.log}reset();return draw()}
 if(k=='m'){reset();ui.m=x;ui.xs=new Set();return draw()}if(k=='info')return sheet(info(ui.sel));
 if(k=='t'){reset();ui.tray=x;ui.xs=new Set();return draw()}if(k=='i'){ui.i=+x;return draw()}if(k=='tg'){ui.xs.has(x)?ui.xs.delete(x):ui.xs.size<g.t.refresh&&ui.xs.add(x);return draw()}
 if(k=='ref!')return go({kind:'refresh',c:{o:0,t:0},gain:G0(),xs:[...ui.xs]});
 if(k=='end'&&left().length){reset();if(v=='C')ui.tray='end';else ui.m='end';return draw()}
 if(k=='end'||k=='end!')return go({kind:'end-turn',c:{o:0,t:0},gain:G0()});if(k=='again'){start(st);reset();draw()}};
const read=()=>{const [a,s,c]=location.hash.slice(1).split('-');if(NAMES[a?.toUpperCase()])v=a.toUpperCase();if(SIT[s])st=s;if(['auto','phone','tablet','desktop'].includes(c))scr=c};
const step=d=>{const k=Object.keys(NAMES);v=k[(k.indexOf(v)+d+k.length)%k.length];reset();draw()};
$('#state').innerHTML=Object.entries(SIT).map(([k,s])=>`<option value="${k}">${s.label}</option>`).join('');$('#state').insertAdjacentHTML('afterend','<button id="again">Restart</button>');
$('#again').onclick=()=>press('again');$('#prev').onclick=()=>step(-1);$('#next').onclick=()=>step(1);$('#state').onchange=e=>{st=e.target.value;start(st);reset();draw()};$('#screen').onchange=e=>{scr=e.target.value;draw()};
addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key=='z'){e.preventDefault();return press('undo')}if(/INPUT|SELECT|TEXTAREA/.test(e.target.tagName))return;if(e.key=='ArrowLeft')step(-1);if(e.key=='ArrowRight')step(1);if(e.key=='Escape'){$('#sh').hidden=true;press('x')}});
$('#stage').addEventListener('click',e=>{if(e.target.id=='sh')return e.target.hidden=true;const t=e.target.closest('[data-k],[data-b],[data-o]');if(!t){if(ui.sel){ui.sel=null;draw()}return}
 if(t.dataset.k)return tap(t.dataset.k);if(t.dataset.b)return press(t.dataset.b);const i=t.dataset.o.indexOf(':');sheet(SH[t.dataset.o.slice(0,i)](t.dataset.o.slice(i+1)))});
addEventListener('hashchange',()=>{const s=st;read();if(s!=st)start(st);reset();draw()});let rw=0;addEventListener('resize',()=>{if(innerWidth!=rw){rw=innerWidth;draw()}});
window.T9={legal,go,act,get g(){return g},get undo(){return undo},start,copy,draw,G0};
read();start(st);draw();
