// PROTOTYPE, never main. Play against the Computer Opponent, or watch it play. Built into play.html by build.mjs.
import { CARD, DIST, EVENTS, FERRY, HAULER, ISLES, PAX, SPACE_NAMES, SPRINTER, WATCHER, HOME, VIC, ANA, LOAD_BONUS } from './data.ts';
import { engine, type Player } from './engine.ts';
import { capacity, game, legal, level, owes, upCost, used, winners, type Move, type State } from './rules.ts';
import { rnd } from './rnd.ts';
declare const ART: Record<string, string>;
const $ = (q: string) => document.querySelector(q) as HTMLElement;
const XY = [[5, 34], [94, 79], [41.3, 41.5], [50.1, 14], [58.4, 30.8], [69.2, 38], [32.4, 14.6], [53.5, 52.7], [51.6, 81.3], [79.5, 50.2]];
const COLOUR = ['#c99a00', '#1f6fc4', '#c23a35', '#2f8a4a'], TRACK = (f: number) => ['Orders', f === WATCHER ? 'Orca Tokens' : 'capacity', 'Orca points'];
const LEVELS: Record<string, any> = { weak: { width: 3, card: 'greedy' }, middle: { width: 30, card: 'greedy' }, top: { width: 1000, card: 'search', samples: 16 } };
let s: State, r = rnd(1), brain: Player, me = 0, step = 0, seed = 0, log: string[] = [], undo: { s: State; n: number }[] = [], busy = false, skip = false, picking: null | 'orca' | 'refresh' = null, chosen = new Set<number>(), told: { vp: number; tokens: number } | null = null;
const seatName = (i: number) => (i === me ? 'You' : `Computer ${i < me || me < 0 ? i + 1 : i}`), sp = (x: number) => SPACE_NAMES[x]!;
const who = (i: number) => `<b style="color:${COLOUR[s.seats[i]!.ferry]}">${seatName(i)}</b>`;
const plus = (n: number, w: string) => (n ? `${n > 0 ? '+' : '−'}${Math.abs(n)} ${w}${Math.abs(n) > 1 ? 's' : ''}` : '');
const pax = (p: number) => { const x = PAX[p]!; return [plus(x.vp, 'point'), plus(x.tokens, 'Token'), x.up ? 'Upgrade' : '', plus(x.orders, 'Order'), x.orcaVp ? 'Orca +1 point' : '', x.orcaTok ? 'Orca +1 Token' : '', x.slots !== 1 ? `${x.slots} slots` : ''].filter(Boolean).join(', '); };
const country = (o: number) => (o ? 'USA' : 'Canada');
function words(b: State, seat: number, m: Move): string {
  const q = b.seats[seat]!;
  switch (m.kind) {
    case 'place': return `starts at ${sp(m.to)}`; case 'choose': return 'chooses a card'; case 'pass': return `passes its ${m.which ? 'highest' : 'lowest'} card`; case 'repair': return `upgrades ${TRACK(q.ferry)[m.track]} for free`;
    case 'sail': return `sails to ${sp(m.to)}${m.to === b.orca ? ' (Orca)' : ''}`; case 'orca': return `moves the Orca to ${sp(m.to)}`;
    case 'load': return b.mainland.includes(m.p) ? `loads ${PAX[m.p]!.name} for ${sp(PAX[m.p]!.to)}` : `loads a face-down Passenger for ${sp(HOME[PAX[m.p]!.origin]!)}`;
    case 'unload': return q.up.includes(m.p) ? `unloads ${PAX[m.p]!.name}${m.track >= 0 ? `, upgrading ${TRACK(q.ferry)[m.track]}` : PAX[m.p]!.up ? ', no Upgrade' : ''}` : `unloads a ${country(PAX[m.p]!.origin)} Passenger for 2 ${m.take ? 'Tokens' : 'points'}`;
    case 'upgrade': return `upgrades ${TRACK(q.ferry)[m.track]}`; case 'refresh': return m.cards.length ? `Refreshes: discards ${m.cards.map((p) => PAX[p]!.name).join(', ')}` : 'Refreshes, discarding nothing';
    case 'call': return 'spends a Token to call 4 Passengers'; case 'discharge': return `discharges ${q.up.includes(m.p) ? PAX[m.p]!.name : 'a face-down Passenger'}`; case 'end-turn': return 'ends the turn';
  }
}
const cardText = (c: number) => { const k = CARD[c]!; return [`${k.orders} Orders`, k.upgrades ? `${k.upgrades} Upgrade${k.upgrades > 1 ? 's' : ''}` : '', plus(k.tokens, 'Token'), k.cost ? 'costs 1 Token' : '', k.orca ? 'move Orca' : '', k.refresh ? `Refresh ${k.refresh}` : ''].filter(Boolean).join(', '); };
const EVTEXT: Record<string, string> = { 'legendary-lopez': '+1 point a load or unload at Lopez', 'san-juan-supremacy': '+1 point a load or unload at San Juan', 'saintly-shaw': '+1 point a load or unload at Shaw', 'orcas-oasis': '+1 point a load or unload at Orcas', 'pod-sighting': '+2 points on entering the Orca space; 3 more Passengers', 'ahead-of-schedule': '+2 Orders this round, +2 Tokens now', repairs: 'one free Upgrade', 'heading-home': '+2 points a face-down Passenger loaded', 'nautical-protocol': 'pass your highest or lowest card to the right', 'state-funding': '+1 Order this round, +3 Tokens now' };

function act(seat: number, m: Move): void {
  const b = game.copy(s), text = words(b, seat, m); game.apply(s, seat, m, r); step++;
  const p = b.seats[seat]!, q = s.seats[seat]!;
  if (b.phase === 'turn') {
    if (m.kind === 'end-turn') log.push(`<i>${who(seat)}: turn over, ${plus(p.vp - (told?.vp ?? 0), 'point') || 'no points'}, now ${p.vp} points and ${p.tokens} Tokens.</i>`);
    else log.push(`&nbsp;&nbsp;${text} <small>${[plus(q.vp - p.vp, 'point'), plus(q.tokens - p.tokens, 'Token')].filter(Boolean).join(', ')}</small>`);
  } else if (m.kind !== 'choose') log.push(`${who(seat)} ${text}`);
  if (s.round !== b.round) log.push(`<h4>Round ${s.round}: ${EVENTS[s.event]!.name}</h4><small>${EVTEXT[EVENTS[s.event]!.id]}</small>`);
  if (s.phase === 'turn' && (b.phase !== 'turn' || s.turn !== b.turn || s.round !== b.round)) { const i = s.order[s.turn]!, x = s.seats[i]!; told = { vp: x.vp, tokens: x.tokens }; log.push(`${who(i)} play${i === me ? '' : 's'} card ${x.played} <small>(${cardText(x.played)})</small>`); }
  if (s.phase === 'over') log.push(`<h4>${winners(s).map(seatName).join(' and ')} won after ${s.round} rounds</h4>`);
}
const wait = (ms: number) => new Promise((f) => setTimeout(f, ms));
const speed = () => +($('#speed') as HTMLSelectElement).value;
let go: null | (() => void) = null;
async function run(): Promise<void> {
  if (busy) return; busy = true; const mine = seed;
  for (;;) {
    render(); if (s.phase === 'over' || seed !== mine) break;
    const seat = owes(s).find((i) => i !== me); if (seat === undefined) break;
    if (s.phase === 'turn' && owes(s)[0] === me) break;
    await wait(20);
    const ms = brain.decide(s, seat, rnd(seed * 7919 + step * 31 + seat)); if (seed !== mine) break;
    for (const m of ms) { const turnPhase = s.phase === 'turn'; act(seat, m); render(); if (seed !== mine) break;
      if (turnPhase && !skip) { if (m.kind === 'end-turn' && speed() > 0) { await new Promise<void>((f) => { go = f; render(); }); go = null; } else await wait(speed()); if (seed !== mine) break; } }
  }
  busy = false; if (seed !== mine) void run(); else { render(); }
}
function play(m: Move): void {
  if (busy) return;
  const draws = m.kind === 'refresh' || m.kind === 'call' || m.kind === 'end-turn' || s.phase !== 'turn';
  if (draws) undo = []; else undo.push({ s: game.copy(s), n: log.length });
  picking = null; chosen.clear(); act(me, m); void run();
}
function render(): void {
  const mineNow = !busy && me >= 0 && owes(s).includes(me), ms = mineNow ? legal(s, me) : [], sails = new Map<number, Move>();
  for (const m of ms) if (m.kind === 'place' || (m.kind === 'sail' && picking !== 'orca') || (m.kind === 'orca' && picking === 'orca')) sails.set(m.to, m);
  $('#map').innerHTML = `<img src="${ART.map}" alt="Map of the San Juan Islands">` + XY.map(([x, y], i) => `<button class="sp ${sails.has(i) ? 'on' : ''}" ${sails.has(i) ? '' : 'disabled'} data-to="${i}" style="left:${x}%;top:${y}%" aria-label="${sp(i)}"></button>`).join('')
    + `<img class="orca" src="${ART.orca}" alt="Orca" style="left:${XY[s.orca]![0]}%;top:${XY[s.orca]![1]! - 7}%">`
    + s.seats.map((q, i) => { if (q.at < 0) return ''; const same = s.seats.flatMap((o, j) => (o.at === q.at ? [j] : [])), k = same.indexOf(i) - (same.length - 1) / 2; return `<span class="boat" style="left:calc(${Math.min(93, Math.max(6, XY[q.at]![0]!))}% + ${k * 26}px);top:${XY[q.at]![1]! + 5}%;background:${COLOUR[q.ferry]}">${i === me ? 'You' : 'C' + seatName(i).split(' ')[1]}</span>`; }).join('');
  const turnSeat = s.phase === 'turn' ? s.order[s.turn] : -1;
  $('#seats').innerHTML = s.seats.map((q, i) => `<div class="seat ${turnSeat === i ? 'now' : ''}" style="border-color:${COLOUR[q.ferry]}"><div class="top">${who(i)} <span>${FERRY[q.ferry]!.name}</span><b class="vp">${q.vp} points</b></div>
    <div>${q.tokens} Tokens · ${TRACK(q.ferry).map((t, k) => `${t} ${FERRY[q.ferry]!.tracks[k]![level(q, k)]}`).join(' · ')}</div>
    <div>Aboard ${used(q)}/${capacity(q)}: ${[...q.up.map((p) => `${PAX[p]!.name} → ${sp(PAX[p]!.to)}`), ...q.down.map((p) => `face-down → ${sp(HOME[PAX[p]!.origin]!)}`)].join('; ') || 'nobody'}</div>
    <div>${s.phase === 'turn' && q.played ? `Card ${q.played} this round` : ''}</div></div>`).join('');
  const list = (o: number) => s.mainland.filter((p) => PAX[p]!.origin === o).map((p) => { const m = ms.find((x) => x.kind === 'load' && x.p === p), ref = picking === 'refresh'; return `<button class="pax ${m || ref ? 'on' : ''} ${chosen.has(p) ? 'sel' : ''}" ${m || ref ? '' : 'disabled'} data-pax="${p}"><b>${PAX[p]!.name}</b> → ${sp(PAX[p]!.to)}<small>${pax(p)}</small></button>`; }).join('') || '<small>nobody</small>';
  $('#main').innerHTML = `<section><h3>Victoria (Canada)</h3>${list(0)}</section><section><h3>Anacortes (USA)</h3>${list(1)}</section><section><h3>Face-down on the islands</h3>${ISLES.map((x, i) => { const c = [0, 1].map((o) => s.isles[i]!.filter((p) => PAX[p]!.origin === o).length), b = LOAD_BONUS[i]!; return `<p><b>${sp(x)}</b>: ${c[0]} Canada${plus(b[0]![0]!, 'point') || plus(b[0]![1]!, 'Token') ? ` (${plus(b[0]![0]!, 'point') || plus(b[0]![1]!, 'Token')})` : ''}, ${c[1]} USA${plus(b[1]![0]!, 'point') || plus(b[1]![1]!, 'Token') ? ` (${plus(b[1]![0]!, 'point') || plus(b[1]![1]!, 'Token')})` : ''}</p>`; }).join('')}</section>`;
  let h = '';
  const btn = (m: Move, t: string, big = false) => `<button class="mv ${big ? 'big' : ''}" data-m='${JSON.stringify(m)}'>${t}</button>`;
  if (s.phase === 'over') h = `<p class="say">${winners(s).map(seatName).join(' and ')} won.</p>`;
  else if (go) h = `<p class="say">${seatName(turnBefore())} finished.</p><button class="mv big" id="next">Next</button>`;
  else if (busy) h = '<p class="say">The Computer Opponents are playing…</p>';
  else if (s.phase === 'place') h = '<p class="say">Tap a space on the map to place your ferry.</p>';
  else if (s.phase === 'choose') h = `<p class="say">Choose your Manifest card. It then goes to ${seatName((me + 1) % s.seats.length)}.</p>` + ms.map((m) => btn(m, `<b>${(m as any).card}</b> ${cardText((m as any).card)}`, true)).join('');
  else if (s.phase === 'repair' || s.phase === 'pass') h = `<p class="say">${s.phase === 'repair' ? 'Repairs: one free Upgrade.' : 'Pass a card to the right.'}</p>` + ms.map((m) => btn(m, m.kind === 'pass' ? (m.which ? 'Highest' : 'Lowest') : TRACK(s.seats[me]!.ferry)[(m as any).track]!)).join('');
  else {
    const q = s.seats[me]!; h = `<p class="say"><b>${s.orders} Orders, ${q.tokens} Tokens</b>${s.upgrades ? `, ${s.upgrades} Upgrades` : ''}${s.canOrca ? ', Orca move' : ''}${s.refresh ? `, Refresh ${s.refresh}` : ''}${s.batch ? '. Mainland batch: more of the same is free' : ''}</p>`;
    if (picking === 'orca') h += '<p>Tap a ringed space for the Orca.</p><button class="mv" id="cancel">Cancel</button>';
    else if (picking === 'refresh') h += `<p>Tap up to ${s.refresh} waiting Passengers to discard.</p><button class="mv big" id="dorefresh">Discard ${chosen.size} and refill</button><button class="mv" id="cancel">Cancel</button>`;
    else {
      for (const m of ms) if ((m.kind === 'load' && !s.mainland.includes(m.p)) || m.kind === 'unload' || m.kind === 'upgrade') { const t = words(s, me, m); h += btn(m, t[0]!.toUpperCase() + t.slice(1).replace(/^(\w+?)s /, '$1 ') + (m.kind === 'unload' && q.up.includes(m.p) ? ` (${pax(m.p)})` : m.kind === 'upgrade' ? ` (${upCost(q, m.track)} Tokens)` : ''), m.kind !== 'upgrade'); }
      if (s.canOrca) h += '<button class="mv" id="orca">Move the Orca</button>'; if (s.refresh) h += '<button class="mv" id="refresh">Refresh</button>';
      if (ms.some((m) => m.kind === 'call')) h += btn({ kind: 'call' }, 'Call 4 Passengers (1 Token)');
      for (const m of ms) if (m.kind === 'discharge' && used(q) >= capacity(q)) h += btn(m, `Discharge ${q.up.includes(m.p) ? PAX[m.p]!.name : `face-down, ${country(PAX[m.p]!.origin)}`} (−1 point)`);
      if (undo.length) h += '<button class="mv" id="undo">Undo</button>'; h += btn({ kind: 'end-turn' }, 'End turn', true);
    }
  }
  if (me >= 0 && s.phase !== 'over' && s.phase !== 'choose') h += `<p><small>Your cards: ${s.seats[me]!.hand.map((c) => `<b>${c}</b> (${cardText(c)})`).join('; ')}</small></p>`;
  $('#do').innerHTML = h; $('#log').innerHTML = log.map((l) => `<div>${l}</div>`).join(''); $('#log').scrollTop = 1e9;
  $('#head').textContent = `Round ${s.round}${s.event >= 0 ? ` · ${EVENTS[s.event]!.name}: ${EVTEXT[EVENTS[s.event]!.id]}` : ''}`;
}
const turnBefore = () => { const t = [...log].reverse().find((l) => l.includes('turn over'))!; const i = s.seats.findIndex((_, k) => t.includes(`>${seatName(k)}<`)); return Math.max(0, i); };
function start(): void {
  const v = (id: string) => ($(id) as HTMLSelectElement).value, n = +v('#count'); seed = Math.floor(Math.random() * 1e9); r = rnd(seed); step = 0; log = ['<h4>Round 1</h4>']; undo = []; picking = null; chosen.clear(); told = null; go?.(); go = null;
  const f = v('#ferry'); me = v('#role') === 'watch' ? -1 : 0; const rest = r.shuffle([0, 1, 2, 3]), fs = (f === 'any' || me < 0 ? rest : [+f, ...rest.filter((x) => x !== +f)]).slice(0, n);
  brain = engine(LEVELS[v('#level')]); s = game.setup({}, n, r, fs); render(); void run();
}
document.addEventListener('click', (e) => {
  const t = (e.target as HTMLElement).closest('button') as HTMLButtonElement | null; if (!t) return;
  if (t.id === 'new') return start(); if (t.id === 'next') { go?.(); return; }
  if (t.id === 'orca') { picking = 'orca'; return render(); } if (t.id === 'refresh') { picking = 'refresh'; return render(); } if (t.id === 'cancel') { picking = null; chosen.clear(); return render(); }
  if (t.id === 'dorefresh') return play({ kind: 'refresh', cards: [...chosen] });
  if (t.id === 'undo') { const u = undo.pop()!; s = u.s; log.length = u.n; return render(); }
  if (t.dataset.m) return play(JSON.parse(t.dataset.m));
  if (t.dataset.to) { const to = +t.dataset.to; return play(s.phase === 'place' ? { kind: 'place', to } : { kind: picking === 'orca' ? 'orca' : 'sail', to }); }
  if (t.dataset.pax) { const p = +t.dataset.pax; if (picking === 'refresh') { if (chosen.has(p)) chosen.delete(p); else if (chosen.size < s.refresh) chosen.add(p); return render(); } return play({ kind: 'load', p }); }
});
(window as any).__proto = { state: () => s, busy: () => busy, legal: () => (busy ? [] : legal(s, me)), play }; start();
