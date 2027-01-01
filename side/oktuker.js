/* Sessions, visningen Weeks: øktene i ukene som er lukket, månedene langs kanten, én ukedag av gangen, og timene per spill. Plassen til måneden under Month ligger også her. Settes inn foran start.js av build.py. */
// ukeVis er '' (dagene) eller 'spill', og ukedagV ukedagen som vises alene, fra 0 (mandag) til 6. dagN er hvor mange av dem.
let ukeVis='',ukedagV=null,dagN=12;
const ukevVelger=()=>`<div class="ss" role="group" aria-label="Show the weeks by">${[['','Days'],['spill','Games']].map(([k,t])=>`<button data-do="ukevis" data-id="${k}" aria-pressed="${ukeVis===k}">${t}</button>`).join('')}</div>`;
// Øktene i uka på én linje, fra mandag til søndag.
const ukeStripe=(u,S)=>`<i class="ust">${dklStykker(S,u,7).map(s=>`<u style="left:${((s.i+s.a/24)/7*100).toFixed(2)}%;width:${((s.e-s.a)/168*100).toFixed(2)}%;background:${spillfarge(s.x.n)}"></u>`).join('')}</i>`;
// Økta bak en strek. Den finnes igjen på plassen i rekka når du peker, så hundre uker med streker ikke trenger hvert sitt navn.
const ukeStrekOkt=e=>{const u=e.closest('[data-id]').dataset.id;return dklStykker(gameSess().filter(x=>mandag(x.s)===u&&(!valgteS.length||valgteS.includes(x.n))&&(!delV||delMin(x)>=.5)).reverse(),u,7)[[...e.parentElement.children].indexOf(e)]?.x};
/* ---------- Per spill ---------- */
function ukeSpillene(u,S){
  const D=perDag(S),P=perSpill(S),nå=key(Date.now()),K=[0,1,2,3,4,5,6].map(i=>pluss(u,i)),M=new Map(P.map(([n])=>[n,K.map(k=>delSum((D.get(k)||[]).filter(x=>x.n===n)))])),top=Math.max(1,...[...M.values()].flat());if(!P.length)return'<p class="m ugt">No games this week.</p>';
  return`<div class="ugs"><div class="ugr" aria-hidden="true"><span></span>${K.map(k=>`<s class="${k===nå?'na':''}">${WD[(from(k).getDay()+6)%7]}<span> ${+k.slice(8)}</span></s>`).join('')}<b></b></div>${P.map(([n,sum])=>`<div class="ugr" style="--q:${spillfarge(n)}"><span>${ico(n)}<b class="el">${tilSpill(n)}</b></span>${K.map((k,i)=>{const m=M.get(n)[i];return m<.5?`<i class="${k>nå?'kom':''}"></i>`:`<button data-do="ugdag" data-id="${k}" style="--s:${(16+44*m/top).toFixed(0)}%" data-tip="${esc(vis(n))}\t${dur(m)}\n${fmt(from(k),{weekday:'long',day:'numeric',month:'long'})}">${dur(m).replace(/ min$/,m>=60?'':' min')}</button>`}).join('')}<b>${dur(sum)}</b></div>`).join('')}</div>`;
}
/* ---------- Én ukedag ---------- */
// Bare den ukedagen, uke etter uke. Snittet står der når den er målt fire ganger.
function ukedagSide(L){
  const D=perDag(L),nå=key(Date.now()),F=[...D.keys()].sort()[0],K=[];let k=pluss(mandag(Date.now()),ukedagV);if(k>nå)k=pluss(k,-7);for(;k>=F;k=pluss(k,-7))if(D.has(k)||maaltDag(k)||harMaalt(mandag(+from(k))))K.push(k);
  const navn=fmt(new Date(2024,0,1+ukedagV),{weekday:'long'}),H=K.filter(k=>k<nå).slice(0,8),snitt=H.length>=4?add(H.map(k=>delSum(D.get(k)||[])))/H.length:0;
  return dagRekke(navn+'s',snitt?`${dur(snitt)} on average, the last ${H.length}`:'',K,L,D,`<button class="bt" data-do="ukedag" data-id="">${ic('x')}Every day</button>`,`No ${navn} yet.`);
}
// Et utvalg dager under samme klokke, nyeste først. Brukes for én ukedag, og for dagene bak en vane og en rekke.
function dagRekke(t,u,K,L,D,knapp,tomt=''){
  const pg=L.find(pagar),na=x=>x===pg,rek=rekorder(),V=K.slice(0,dagN),ramR=eoRammer(V.flatMap(k=>D.get(k)||[]));
  return`<section class="uk okud"><div class="t"><h2>${t}</h2>${u?`<span class="m">${u}</span>`:''}${knapp}</div>${K.length?`<div class="ak" aria-hidden="true"><i></i><div class="akl" title="Drag to choose a time">${[0,6,12,18,24].map(t=>`<s style="left:${t/24*100}%">${p2(t)}</s>`).join('')}</div><i></i><i></i><i></i></div>${V.map(k=>ukeRad(k,D.get(k)||[],L,D,na,rek,pg,ramR)).join('')}`:`<p class="m ugt">${tomt}</p>`}</section>${K.length>V.length?'<section><button class="bt" data-do="dagmer">Show more</button></section>':''}`;
}
/* ---------- Månedene langs kanten ---------- */
const kantBred=()=>$('main').clientWidth>1000;
function mndKant(S,L){
  const nå=mkey(Date.now()),K=[];for(let k=nå;k>=mndForst(S);k=mndFlytt(k,-1))K.push(k);if(K.length<2||!kantBred()||ukedagV!==null)return'';
  const T=new Map;for(const x of L){const k=mkey(x.s);T.set(k,(T.get(k)||0)+delMin(x))}const top=Math.max(1,...T.values());
  return`<nav class="okuk" aria-label="Go to a month"><div>${K.map(k=>{const m=T.get(k)||0;return`<button data-do="kantmnd" data-id="${k}" style="--s:${m<.5?0:(8+26*m/top).toFixed(0)}%" aria-label="Go to ${mnavn(k,{month:'long',year:'numeric'})}"><b>${mnavn(k,{month:'short'}).slice(0,3)}${k.endsWith('-01')?' '+k.slice(0,4):''}</b><span>${m>=60?nf(Math.floor(visMin(m)/60))+' h':m>=.5?dur(m):'–'}</span></button>`}).join('')}</div></nav>`;
}
// Måneden du ser på, er merket i kanten.
function kantMerk(){
  const n=document.querySelector('.okuk');if(!n)return;const K=[...document.querySelectorAll('.okul [data-k]')],r=K.find(x=>x.getBoundingClientRect().bottom>160)||K.at(-1),m=r?.dataset.k.slice(0,7);
  for(const b of n.querySelectorAll('button')){const på=b.dataset.id===m;if(på&&!b.hasAttribute('aria-current')){b.setAttribute('aria-current','true');const l=b.parentElement;if(l.scrollHeight>l.clientHeight)l.scrollTop=b.offsetTop-l.clientHeight/2}else if(!på)b.removeAttribute('aria-current')}
}
/* ---------- Plassen til måneden ---------- */
// De siste tolv månedene på rekke, med plassen etter timer. Måneden som går, får ingen plass før den er over.
function mndPlass(S,L){
  const nå=mkey(Date.now()),forst=mndForst(S),slutt=mnd<mndFlytt(nå,-11)?mnd:nå,T=new Map;for(const x of L){const k=mkey(x.s);T.set(k,(T.get(k)||0)+delMin(x))}
  const K=Array.from({length:12},(_,i)=>mndFlytt(slutt,-i)).filter(k=>k>=forst),F=K.filter(k=>k<nå).sort((a,b)=>(T.get(b)||0)-(T.get(a)||0)||(a<b?1:-1));if(F.length<2)return'';
  const R=[...K].reverse(),top=Math.max(1,...R.map(k=>T.get(k)||0)),i=F.indexOf(mnd),n=k=>mnavn(k,{month:'long'}),over=F[i-1],d=over?Math.round((T.get(over)||0)-(T.get(mnd)||0)):0;
  return`<div class="mdp"><b>${i<0?`The last ${K.length} months`:`${n(mnd)} is number ${i+1} of ${F.length}`}</b>${over?`<span class="m">${d?`${dur(d)} less than ${n(over)}`:`The same as ${n(over)}`}</span>`:''}<div style="--n:${R.length}">${R.map(k=>`<button data-do="mndtil" data-id="${k}" aria-pressed="${k===mnd}" class="${k===nå?'na':''}" data-tip="${mnavn(k,{month:'long',year:'numeric'})}\t${T.has(k)?dur(T.get(k)):'No sessions'}${k===nå?'\nNot over yet':`\nNumber\t${F.indexOf(k)+1}`}"><u><i style="height:${Math.max(2,(T.get(k)||0)/top*100).toFixed(1)}%"></i></u>${mnavn(k,{month:'short'})[0]}</button>`).join('')}</div></div>`;
}
const UKVDO={ukevis:k=>{ukeVis=k;ukedagV=null;apen='';draw()},dagmer:()=>{dagN+=12;draw()},ugdag:k=>{UDO.ukokt(k);draw()},
  ukedag:i=>{const f=ukedagV;ukedagV=i===''||+i===ukedagV?null:+i;ukeVis='';dagN=12;apen='';oktMrk='';draw();if(f===null){const s=document.querySelector('.okud');if(s&&s.getBoundingClientRect().top<0)s.scrollIntoView({block:'start'});document.querySelector('.okud [data-do=ukedag]')?.focus({preventScroll:true})}},
  mndtil:k=>{if(k===mnd)return;oktV='mnd';mnd=k;apen='';oktMrk='';draw()},
  // Det lastes tolv uker til under måneden, ellers når den ikke opp til toppen av siden.
  kantmnd:m=>{const slutt=m>=mkey(Date.now())?key(Date.now()):pluss(mndFlytt(m,1)+'-01',-1),n=Math.ceil((dagerSiden(mandag(+from(slutt)))+7)/7)+1;if(NUKER()<n+12){shown=Math.ceil((n+12)/6)*30;draw()}const e=[...document.querySelectorAll('.okul [data-k]')].find(x=>x.dataset.k.slice(0,7)<=m);e?.scrollIntoView({block:'start',behavior:'smooth'})}};
