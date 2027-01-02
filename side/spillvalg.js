/* Settings, Games, Each game: velg spillet først, så står alle valgene for det på ett sted (he-spillvalg, A). Settes inn foran start.js av build.py. */
// Valgene er de samme som står ellers: opptaket (Record per game), varslene (menyen i bjella), Gacha (Choose games), Daily run og skjulte spill. Ingenting lagres på nytt sted, bortsett fra hvilke spill det ikke skal leses tall fra (opptak.ikkeles).
// evgN er spillet som er valgt. evgSkj er spillet du skjulte nettopp: det står igjen, uten navn, til du velger et annet, så bryteren kan slås av igjen der du slo den på.
let evgN='',evgSkj='',evgQ='';
const EVGSOK=12,evgLik=(L,n)=>(L||[]).some(x=>likt(x)===likt(n));
const evgSpill=()=>{const S=skjulteNavn(),A=new Map,T=new Map,tid=n=>{if(!T.has(n))T.set(n,(A.get(n)||0)+foer(n));return T.get(n)};
  // Dagene leses én gang for alle spillene, ikke én gang per spill.
  for(const d of Object.values(store.days))for(const n of Object.keys(d.a))A.set(n,(A.get(n)||0)+d.a[n]);return Object.keys(store.apps).filter(n=>catOf(n)==='Spill'&&(n===evgSkj||!S.has(likt(n))&&!S.has(likt(navnEkte(n))))).sort((a,b)=>tid(b)-tid(a)||vis(a).localeCompare(vis(b)))};
const evgHvem=(L=evgSpill())=>L.includes(evgN)?evgN:L[0]||'';
const evgLesPaa=n=>!evgLik(oq().ikkeles,n);
// Spillene tallene leses i, er de samme som Daily run regner med.
const evgKanLes=n=>DRNLES.test(n)||DRNLES.test(navnEkte(n));
// Alle radene for ett spill. En rad som ikke kan velges nå, sier hvorfor.
function evgValg(n){
  const rad=(k,t,s,paa,av)=>`<div class="row"><div><label for="evg-${k}">${t}</label>${av||s?`<p class="m">${av||s}</p>`:''}</div><div class="ctl"><input type="checkbox" class="sw" role="switch" id="evg-${k}" ${paa?'checked':''} ${av?'disabled':''}></div></div>`,skjult=rad('skjul','Hide this game','Not shown anywhere in MAYA. The time still counts',n===evgSkj);
  if(n===evgSkj)return skjult;
  const o=oq(),riot=oqRiot(n),v=o.spill?.[n]||(riot?'nei':''),R=[],nett=nettSp(n);
  if(own&&!nett){
    const paa=oqPaa(),V=riot?[['nei','Never record'],...OQMODUS.slice(0,2)]:[['',`As the rest: ${o.okt?'whole sessions':'clips only'}`],...OQMODUS],s=sel('evg-opptak',v,V,'Record');
    R.push(`<div class="row"><div><label for="evg-opptak">Record</label><p class="m">${paa?riot&&v==='nei'?'Off in games from Riot until you turn it on':'Clips and whole sessions':'Recording is off in all games'}</p></div><div class="ctl">${paa?s:s.replace('<select','<select disabled')}</div></div>`);
    if(evgKanLes(n))R.push(rad('les','Read numbers from recordings','Energy, dailies, fights and characters',paa&&o.les!==false&&evgLesPaa(n),!paa?'Recording is off in all games':o.les===false?'Off in all games, under Recording settings':''));
  }
  if(!nett)R.push(rad('varsel','Notifications','Energy, banners and updates',!vsAv(n)));
  if(erGacha(n)||evgLik(gqL().filter(x=>!x.av).map(x=>x.n),n)){const g=evgLik(gqSpill(),n);R.push(rad('daglig','Dailies and weeklies','',g),rad('runde','Part of Daily run','',g&&!drnErUt(n),g?'':'Needs Dailies and weeklies'))}
  return R.join('')+skjult;
}
const evgListe=(L,n)=>L.map(g=>`<button data-do="evgvelg" data-id="${esc(g)}" ${g===n?'aria-current="true"':''}>${ico(g)}<span class="el" title="${esc(vis(g))}">${esc(vis(g))}</span></button>`).join('');
function evgValgDel(){
  const L=evgSpill(),n=evgHvem(L);if(!n)return`<div class="evgb">${empty('Play a game first, and it shows up here.')}</div>`;
  return`<div class="evgb"><div class="evgv">${L.length>EVGSOK?`<label class="sfl sflb">${ic('search')}<input class="in" id="evgq" type="search" maxlength="60" autocomplete="off" placeholder="Find a game" aria-label="Find a game" value="${esc(evgQ)}"></label>`:''}<nav class="evgl" aria-label="Games">${evgListe(L.filter(evgTreff),n)}</nav><p class="m evgt" ${L.some(evgTreff)?'hidden':''}>No game with that name.</p></div><div class="evgs">${sel('evgsmal',n,L.map(g=>[g,vis(g)]),'Game')}</div><section class="evgr" aria-label="${esc(vis(n))}">${evgValg(n)}</section></div>`;
}
const evgTreff=g=>!evgQ||likt(vis(g)).includes(likt(evgQ));
function evgVelg(n){if(n!==evgN||evgSkj&&n!==evgSkj){evgN=n;if(evgSkj!==n)evgSkj=''}draw()}
// Av og på Gacha er det samme som Choose games der. Undo setter hele listen tilbake.
function evgGacha(n,paa){
  const før=store.gacha&&structuredClone(store.gacha);store.gacha=structuredClone(gqL());let x=store.gacha.find(x=>likt(x.n)===likt(n));if(!x)store.gacha.push(x={n});if(paa){delete x.av;x.lagt=Date.now()}else x.av=true;
  undone=tilFør({gacha:før});gqRad=[];save();draw();say(`${vis(n)} is ${paa?'on':'off'} the Gacha page.`,true);
}
// Går det ikke å lagre hos programmet, settes valget tilbake av oqLagre, og siden tegnes slik det ble.
function evgSett(k,paa){
  const n=evgHvem();if(!n)return;evgN=n;if(venterPåFil())return draw();
  if(k==='opptak'){const spill={...oq().spill};if(paa)spill[n]=paa;else delete spill[n];oqLagre({spill}).then(()=>draw());return draw()}
  if(k==='les'){const L=(oq().ikkeles||[]).filter(x=>likt(x)!==likt(n));if(!paa)L.push(n);oqLagre({ikkeles:L.length?L:undefined}).then(()=>draw());return draw()}
  if(k==='varsel')return paa?vsSlaaPaa(n):vsStopp(n);
  if(k==='daglig')return evgGacha(n,paa);
  if(k==='runde'){drnBytt(n,!paa);undone=()=>drnBytt(n,paa);draw();return say(`${vis(n)} is ${paa?'back in':'out of'} Daily run.`,true)}
  if(k!=='skjul')return;const x=medNavn(n),N=[navnEkte(x.m||x.n),n,navnEkte(n)];
  if(paa){if(!skjultSpill(n)){const før=store.skjulte;BDO.bskjul(navnEkte(n));const a=undone;undone=()=>{a();if(før===undefined)delete store.skjulte;evgSkj=''}}evgSkj=n;return draw()}
  const før=store.skjulte;store.skjulte=(før||[]).filter(s=>!evgLik(N,s));evgSkj='';undone=()=>store.skjulte=før;save();draw();say(`${vis(n)} is shown again.`,true);
}
const EVGDO={evgvelg:evgVelg};
document.addEventListener('change',e=>{const t=e.target,i=t.id||'';if(i==='evgsmal')return evgVelg(t.value);if(i.startsWith('evg-'))evgSett(i.slice(4),t.type==='checkbox'?t.checked:t.value)});
document.addEventListener('input',e=>{if(e.target.id!=='evgq')return;evgQ=e.target.value;const L=evgSpill().filter(evgTreff),l=document.querySelector('.evgl'),t=document.querySelector('.evgt');if(l)l.innerHTML=evgListe(L,evgHvem());if(t)t.hidden=!!L.length});
// Pil opp og ned går gjennom spillene, som i listen over delene.
document.addEventListener('keydown',e=>{const b=e.target.closest?.('.evgl button'),d={ArrowDown:1,ArrowUp:-1}[e.key];if(!b||!d)return;e.preventDefault();const B=[...b.parentElement.children];B[(B.indexOf(b)+d+B.length)%B.length].focus()});
