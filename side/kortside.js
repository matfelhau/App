/* Valgene for Cards: rekkefølge, nummer, tall på kortet, start fra kortet, to spill i samme graf og tall om kortet. Settes inn foran start.js av build.py. */
// store.korden er rekkefølgen du har dratt kortene til, store.knr={serie: [navn]} nummeret på hvert kort, og store.ktall de tre tallene.
let kvFane='',motN='',motApen=false,ktApen=-1,kFra='';
// Kort du ikke har flyttet, ligger etter de andre, mest spilt først. Rekkefølgen er den samme i alle seriene.
const kortRekke=K=>{const O=Array.isArray(store.korden)?store.korden:[];return O.length?[...K].sort((a,b)=>{const i=O.indexOf(a.n),j=O.indexOf(b.n);return(i<0?1e6:i)-(j<0?1e6:j)||b.m-a.m}):K};
function flyttKort(n,til){
  const L=[...document.querySelectorAll('.ks [data-do=kort]')].map(b=>b.dataset.id),i=L.indexOf(n);if(i<0||til<0||til>=L.length||til===i)return;const før=store.korden;L.splice(til,0,...L.splice(i,1));
  const rest=(før||[]).filter(x=>!L.includes(x));store.korden=[...L,...rest];undone=()=>store.korden=før;save();draw();say(`${n} is number ${til+1} in the row.`,true);document.querySelector(`.ks [data-id="${CSS.escape(n)}"]`)?.focus({preventScroll:true});
}
// Nummeret følger rekkefølgen du fikk kortene, og endres aldri. Et kort som forsvinner, beholder plassen sin.
function kortNr(y,K){
  const g=Array.isArray(store.knr?.[y])?store.knr[y]:[],ny=K.filter(x=>!g.includes(x.n));if(!ny.length)return g;
  const L=[...g,...ny.map(x=>[x.n,kvLop(x.n,x.serie).nar.Bronze?.[0]||'']).sort((a,b)=>a[1]<b[1]?-1:a[1]>b[1]?1:0).map(x=>x[0])];if(loaded&&!demo){store.knr={...store.knr,[y]:L};dirty=true}return L;
}
/* Tallene på kortet. */
const KTALL={timer:['Hours played',x=>[Math.round(x.m)<600?kdur(x.m):`${nf(Math.floor(Math.round(x.m)/60))} h`,'played']],rekke:['Days in a row',x=>[String(x.best),x.best===1?'day in a row':'days in a row']],lengste:['Longest session',x=>[x.long?kdur(x.long):'–','longest session']],
  dager:['Days played',x=>[nf(x.dg||0),x.dg===1?'day played':'days played']],okter:['Sessions',x=>[nf(x.ok||0),x.ok===1?'session':'sessions']],vanlig:['Usual session',x=>[x.ok?kdur(x.os/x.ok):'–','usual session']]},KSTD=['timer','rekke','lengste'];
const kValg=()=>Array.isArray(store.ktall)&&store.ktall.length===3&&store.ktall.every(k=>has(KTALL,k))?store.ktall:KSTD;
const kortTall=x=>(x.ramme?KSTD:kValg()).filter(k=>x.ramme||!x.serie||x.long||k!=='lengste').map(k=>KTALL[k][1](x));
const tallKnapper=x=>`<span class="ktk">${kValg().map((k,i)=>`<button data-do="ktall" data-id="${i}" aria-expanded="${ktApen===i}" aria-label="Change ${KTALL[k][0].toLowerCase()}" title="Change this number"></button>`).join('')}</span>`;
const tallMeny=x=>ktApen<0?'':`<div class="kal meny ktm" role="group" aria-label="Number on your cards">${Object.entries(KTALL).map(([k,[t,f]])=>`<button data-do="ktvelg" data-id="${k}" aria-pressed="${kValg()[ktApen]===k}"><span>${t}</span><span class="m">${f(x)[0]}</span></button>`).join('')}<p class="m">Changes all your cards</p></div>`;
/* Play midt på kortet. Bare for spill som er installert, og aldri mens det kjører. */
function kortPlay(n){const x=medNavn(n);if(x.v?.s!=='ok'||kjorer(x))return'';const t=x.v.b==='HoYoPlay'?'Open HoYoPlay':`Play ${x.n}`;return`<button class="kpb" data-do="kortspill" data-id="${esc(n)}" aria-label="${esc(t)}" title="${esc(t)}">${ic('play')}</button>`}
// Ikonene til de andre kortene, for å bytte uten å rulle ned.
const kortBytt=(K,B)=>K.length>1?`<span class="kby" role="group" aria-label="Choose a card">${K.slice(0,8).map(x=>`<button data-do="kortbytt" data-id="${esc(x.n)}" aria-pressed="${x===B}" aria-label="${esc(x.n)}" title="${esc(x.n)}">${ico(x.n)}</button>`).join('')}</span>`:'';
// Rekka du er på nå, som ruter fram til rekorden. Er rekorden lang, vises den med ord.
function kortRekka(x){
  let n=0,k=has(store.days[key(dayAt(0))]?.a||{},x.n)&&store.days[key(dayAt(0))].a[x.n]>=1?0:1;while((store.days[key(dayAt(k))]?.a?.[x.n]||0)>=1&&(!x.serie||key(dayAt(k)).startsWith(x.serie))){n++;k++}const b=Math.max(n,x.best);if(!b)return'';
  const t=n>1?`${n} days in a row now`:n?'Played 1 day in a row now':'Not on a streak now';return`<div class="krk" role="img" aria-label="${t}, your best is ${b}">${b>1&&b<=21?Array.from({length:b},(_,i)=>`<i class="${i<n?'ja':''}"></i>`).join(''):''}<span class="m">${t}${n<b||b>21?`, your best is ${b}`:''}</span></div>`;
}
// Det du har spilt siden mandag.
function kortUka(K,y){
  if(y!=='alle'&&y!==iAar())return'';const u=mandag(Date.now()),L=K.map(x=>{let s=0;for(let i=0,k=u;i<7;i++,k=pluss(k,1))if(y==='alle'||k.startsWith(y)){const a=store.days[k]?.a;if(a&&has(a,x.n))s+=a[x.n]}return[x.n,s]}).filter(x=>x[1]>=1).sort((a,b)=>b[1]-a[1]);
  return L.length?`<p class="kuk m"><span>This week</span>${L.slice(0,5).map(([n,m])=>`<span>${ico(n)}<b>${dur(m)}</b></span>`).join('')}</p>`:'';
}
// Omtrent hvor mange dager med spill som er igjen til neste ramme, i samme tempo som i år.
function kortTempo(x){const o=over(x.m);if(!o||x.serie&&x.serie<iAar())return'';const å=iAar();let m=0,d=0;for(const k in store.days)if(k.startsWith(å)){const v=store.days[k].a[x.n];if(v>=1){m+=v;d++}}if(d<5)return'';const n=Math.ceil((o[1]*60-x.m)/(m/d));return`<span class="kte9" title="At ${dur(m/d)} each day you play it, like this year">About ${n===1?'1 more day':`${nf(n)} more days`} of playing</span>`}
/* Det neste kortet: baksiden av et kort, med spillene du har installert, men ikke spilt. */
function nesteKortet(y){
  const L=synlige().filter(x=>x.s==='ok'&&x.v&&x.min<1&&!kjorer(x)).slice(0,4);for(const x of L)VIST.set(x.id,x);
  return`<div><div class="ny bak"><b>Next card</b>${L.length?`<span class="m">Installed, not played yet</span>${L.map(x=>`<button data-do="spillstart" data-id="${esc(x.id)}" aria-label="${esc(x.v.b==='HoYoPlay'?'Open HoYoPlay':'Play '+x.n)}">${spillIko(x)}<span class="el">${esc(x.n)}</span>${ic('play')}</button>`).join('')}`:`<span class="m">${y==='alle'?'Play a new game<br>for 10 hours':'Play another game<br>this year'}</span>`}</div></div>`;
}
/* Fanen Numbers. */
function kortFakta(x){
  const y=x.serie||'',D=Object.keys(store.days).filter(k=>k.startsWith(y)&&store.days[k].a[x.n]>=1).sort(),S=gameSess().filter(s=>s.n===x.n&&key(s.s).startsWith(y)),U=Array(7).fill(0);let b='';for(const k of D){const m=store.days[k].a[x.n];if(!b||m>store.days[b].a[x.n])b=k;U[(from(k).getDay()+6)%7]+=m}
  const R=[[D.length?kvDag(D[0]):'–',y?`first played in ${y}`:'first played'],[nf(D.length),D.length===1?'day played':'days played'],[nf(S.length),S.length===1?'session':'sessions'],[S.length?dur(add(S.map(s=>s.m))/S.length):'–','usual session'],[b?dur(store.days[b].a[x.n]):'–',b?`best day, ${kvDag(b)}`:'best day'],[D.length?fmt(from(pluss('2026-01-05',U.indexOf(Math.max(...U)))),{weekday:'long'}):'–','the day you play it most']];
  return`<dl class="kfa">${R.map(([a,t])=>`<div><dd>${a}</dd><dt class="m">${t}</dt></div>`).join('')}</dl>`;
}
/* Hva spillet ble til i hvert år, som én stripe. */
function kortAar(x){
  const L=serieAar().filter(y=>/^\d{4}$/.test(y)).sort().map(y=>[y,serieKort(y).find(q=>q.n===x.n)?.m||0]).filter(q=>q[1]>=1);if(L.length<2)return'';
  return`<div class="kaa">${L.map(([y,m])=>{const r=rang(m);return`<button data-do="album" data-id="${esc(y+'|'+x.n)}" style="flex-grow:${Math.max(m,add(L.map(q=>q[1]))*.14).toFixed(1)}" title="See the ${y} card"><i style="background:linear-gradient(90deg,${r[3]})"></i><b>${y}</b><span class="m">${r===TOM?'No frame':r[0]}, ${m<600?dur(m):nf(Math.floor(m/60))+' h'}</span></button>`}).join('')}</div>`;
}
// Økta som ga rammen, eller null når den ikke finnes i Sessions.
const rammeOkt=(n,k)=>gameSess().findLast(s=>s.n===n&&(key(s.e)===k||key(s.s)===k));
const FARGE2='#e08a1e';
const KORTDO={kvfane:k=>{kvFane=k;motN='';draw()},motapne:()=>{motApen=!motApen;draw()},motvelg:n=>{motN=n;motApen=false;kvFane='';draw()},motstopp:()=>{motN='';draw()},
  kortbytt:n=>{valgt=n;motN='';draw()},kortspill:n=>{const x=medNavn(n);if(x.v?.s==='ok')startSpill(x)},ktall:i=>{ktApen=ktApen===+i?-1:+i;draw()},
  ktvelg:k=>{const L=[...kValg()],i=ktApen,j=L.indexOf(k),før=store.ktall;if(i<0)return;if(j>=0)[L[i],L[j]]=[L[j],L[i]];else L[i]=k;store.ktall=L;ktApen=-1;undone=()=>store.ktall=før;save();draw();say(`${KTALL[k][0]} is on all your cards.`,true)},
  kortstd:()=>{const før=store.korden;store.korden=undefined;undone=()=>store.korden=før;save();draw();say('Your cards are back in order of hours.',true)},
  rammedag:k=>{const[n,d]=JSON.parse(k),s=rammeOkt(n,d);if(s)UDO.ukokt(key(s.s))}};
document.addEventListener('click',e=>{const t=e.target;if(motApen&&!t.closest?.('.motw')||ktApen>=0&&!t.closest?.('.ktk,.ktm')){motApen=false;ktApen=-1;if(page==='samlekort')draw()}});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&(motApen||ktApen>=0)){const f=motApen?'[data-do=motapne]':`[data-do=ktall][data-id="${ktApen}"]`;motApen=false;ktApen=-1;draw();document.querySelector(f)?.focus({preventScroll:true})}
  const b=e.altKey&&/^Arrow(Left|Right)$/.test(e.key)&&e.target.closest?.('.ks [data-do=kort]');if(b){e.preventDefault();if(!venterPåFil())flyttKort(b.dataset.id,[...document.querySelectorAll('.ks [data-do=kort]')].indexOf(b)+(e.key==='ArrowLeft'?-1:1))}});
// Dra et kort dit du vil ha det.
document.addEventListener('dragstart',e=>{const k=e.target.closest?.('.ks [data-do=kort]');if(!k)return;if(venterPåFil())return e.preventDefault();kFra=k.dataset.id;drar='kort';tip.hidden=true;e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain','');k.classList.add('drar')});
document.addEventListener('dragover',e=>{if(!kFra)return;const k=e.target.closest?.('.ks [data-do=kort]');document.querySelectorAll('.ks .hit').forEach(x=>x!==k&&x.classList.remove('hit'));if(!k)return;e.preventDefault();if(k.dataset.id!==kFra)k.classList.add('hit')});
document.addEventListener('drop',e=>{const k=kFra&&e.target.closest?.('.ks [data-do=kort]');if(!k)return;e.preventDefault();const n=kFra;kFra='';drar='';flyttKort(n,[...document.querySelectorAll('.ks [data-do=kort]')].indexOf(k))});
document.addEventListener('dragend',()=>{kFra='';document.querySelector('.ks .hit')?.classList.remove('hit')});
addEventListener('hashchange',()=>{motApen=false;ktApen=-1});
