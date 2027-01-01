/* Gårsdagen og hele dagen i feltet øverst på Overview. Settes inn foran start.js av build.py. */
// igarSett er dagen du lukket feltet med gårsdagen. Neste dag kommer det igjen.
let igarSett='';try{igarSett=localStorage.getItem('altmulig-igar')||''}catch{}
let mandagVis='igar';
// Fra kl. 05, til feltet lukkes eller dagen har fått 30 minutter.
// Krysset i et av feltene øverst tar det bort for dagen eller for godt, så det kan alltid angres. gjor setter tilbake det som ble lukket.
const feltLukket=gjor=>{undone=gjor;say('Closed.',true)};
const visIgar=()=>new Date().getHours()>=5&&igarSett!==key(Date.now())&&mins(0)<30&&mins(1)>=1;
function igarMest(){const SK=skjulteNavn(),L=rank(group(1,1,'c:Spill','a')).filter(x=>x[1]>=1&&!SK.has(likt(x[0])));if(L.length)return[L[0][0],'played'];const P=rank(group(1,1,'','a')).filter(x=>x[1]>=1&&catOf(x[0])!=='Spill');return P.length?[P[0][0],'used']:null}
const igarLukk=()=>`<button class="bt ikon" data-do="igarlukk" aria-label="Close" title="Close">${ic('x')}</button>`,igarTall=()=>[['On the PC',mins(1)],['Played',mins(1,'c:Spill')],['AI',mins(1,'c:AI')]];
function igarFelt(velg=''){
  const M=igarMest();if(!M)return'';const[n,hva]=M;
  if(velg)return`<section class="okt"><div class="okk"><div class="t"><div><h2>Yesterday, ${fmt(dayAt(1),{weekday:'long',day:'numeric',month:'long'})}</h2></div><div class="ctl">${velg}${igarLukk()}</div></div><div class="okr uten" style="--n:4">${[['Most '+hva,esc(vis(n)),dur(mins(1,'a:'+n))],...igarTall().map(([t,m],i)=>[t,dur(m),i===1?m>=1?fl(rank(group(1,1,'c:Spill','a')).filter(x=>x[1]>=1).length,'game'):'No games':i?'':dagTid(1)])].map(([t,v,s])=>`<div class="okb"><span class="m">${t}</span><b class="el" title="${v}">${v}</b>${s?`<p class="m">${s}</p>`:''}</div>`).join('')}</div></div></section>`;
  const x=hva==='played'?medNavn(n):null;if(x)VIST.set(x.id,x);
  return`<section class="hs"><div class="he lav igr"${x?` data-spill="${esc(x.id)}"`:''} style="--t:${x?spillTone(x):farge(n)}">${x&&spillBilde(x)?`<span class="bi" data-pic="${esc(x.id)}"></span>`:x?storIko(x):ico(n,'stor')}<div><p class="over">Most ${hva} yesterday</p><h2>${x?tilSpill(sideFor(x),esc(visX(x))):esc(vis(n))}</h2></div><dl class="nt3">${igarTall().map(([t,m])=>`<div><dt>${t}</dt><dd>${dur(m)}</dd></div>`).join('')}</dl>${igarLukk()}</div></section>`;
}
// Når dagen begynte og sluttet, av timene som er målt.
function dagTid(k){const h=store.days[key(dayAt(k))]?.h;if(!Array.isArray(h))return'';const a=h.findIndex(m=>m>=1),b=h.findLastIndex(m=>m>=1);return a<0?'':`${p2(a)}:00 to ${p2((b+1)%24)}:00`}
// På mandag er gårsdagen og forrige uke ett felt. Uten den ene vises den andre for seg selv.
function dagStart(){
  const i=visIgar()?igarFelt():'',u=mandagFelt();if(!i||!u)return i||u;
  const velg=`<div class="ss" role="group" aria-label="Show">${[['igar','Yesterday'],['uke','Last week']].map(([k,n])=>`<button data-do="mandagvis" data-id="${k}" aria-pressed="${mandagVis===k}">${n}</button>`).join('')}</div>`;
  return mandagVis==='uke'?mandagFelt(velg):igarFelt(velg);
}
/* ---------- Hele dagen etter den siste økta ---------- */
// '' er det som passer best: hele dagen når det er gått en halvtime, ellers økta.
let oktVis='',dfAapen=false; // dfAapen: radene med ett spill hver er åpnet under linjen
addEventListener('hashchange',()=>{dfAapen=false});
// En økt som begynte i går kveld, teller bare med det som er etter midnatt. id er der hele økta begynte.
const dfIdag=x=>{const s=Math.max(x.s,+dayAt(0));return{n:x.n,s,e:x.e,id:x.s,m:s===x.s?x.m:x.m*aktiv(x,s,x.e)/Math.max(1,aktiv(x,x.s,x.e))}};
const dagsOkter=()=>{const SK=skjulteNavn();return gameSess().filter(x=>key(x.e)===key(Date.now())&&dfIdag(x).m>=1&&!SK.has(likt(x.n)))},heleDagen=()=>dagsOkter().length>1&&(oktVis==='alt'||!oktVis&&Date.now()-sisteSynlig().e>=18e5);
const oktVelg=(alt,x)=>dagsOkter().length>1?`<div class="ss" role="group" aria-label="Show">${[['okt',!x||x===sisteSynlig()?'Last session':'One session'],['alt','All today']].map(([k,n])=>`<button data-do="oktvisning" data-id="${k}" aria-pressed="${alt===(k==='alt')}">${n}</button>`).join('')}</div>`:'';
function dagenFelt(){
  const L=dagsOkter().map(dfIdag).sort((a,b)=>a.s-b.s),G=new Map;for(const x of L)G.set(x.n,(G.get(x.n)||0)+x.m);for(const n of G.keys())G.set(n,mins(0,'a:'+n)||G.get(n));/* det samme som Played today */const S=[...G].sort((a,b)=>b[1]-a[1]),tot=add([...G.values()]),time=36e5,a=Math.floor(L[0].s/time)*time,slutt=Math.max(...L.map(x=>x.e)),b=Math.max(a+2*time,Math.ceil(slutt/time)*time),P=t=>(t-a)/(b-a)*100,n=Math.round((b-a)/time),ev=Math.ceil(n/12);
  return`<section class="okt"><div class="okk"><div class="t"><div><h2>${fl(L.length,'session')} in ${fl(S.length,'game')}</h2><p class="m">${klok(L[0].s)} to ${klokE({s:L[0].s,e:slutt})}</p></div><div class="ctl"><button class="bt dfa" data-do="dfapne" aria-expanded="${dfAapen}">${dfAapen?'Hide':'See'} the sessions${ic('chevron-down')}</button><button class="bt ikon" data-do="oktlukk" aria-label="Close" title="Close">${ic('x')}</button></div></div>
  <div class="dbn">${L.map(x=>`<button class="blokk" data-do="oktvis" data-id="${x.id}" style="left:${P(x.s)}%;width:${Math.max(.8,P(x.e)-P(x.s))}%;--q:${spillfarge(x.n)}" aria-label="${esc(vis(x.n))}, ${klok(x.s)} to ${klokE(x)}, ${dur(x.m)}. Open this session" data-tip="${esc(`${vis(x.n)}\n${klok(x.s)}–${klokE(x)}\t${dur(x.m)}`)}"><span class="dbi">${ico(x.n)}<em>${dur(x.m)}</em></span></button>`).join('')}${Array.from({length:n+1},(_,i)=>i%ev?'':`<s style="left:${i/n*100}%">${p2(new Date(a+i*time).getHours())}</s>`).join('')}</div>
  ${dfAapen?`<div class="dfv">${oktVelg(true)}</div><div class="okr uten" style="--n:${Math.min(4,S.length)}">${S.slice(0,4).map(([g,m])=>{const k=L.filter(x=>x.n===g).length;return`<div class="okb dbk"><div>${ico(g)}</div><span class="m el">${esc(vis(g))}</span><b>${dur(m)}</b><p class="m">${S.length>1?`${Math.round(m/tot*100)}% of the day, `:''}${fl(k,'session')}</p></div>`}).join('')}</div>${S.length>4?`<p class="m dbf">And ${fl(S.length-4,'more game','more games')}, ${dur(add(S.slice(4).map(x=>x[1])))}</p>`:''}`:''}</div></section>`;
}
const DFDO={dfapne:()=>{dfAapen=!dfAapen;draw()},igarlukk:()=>{const i=igarSett,u=uketSett;igarSett=key(Date.now());try{localStorage.setItem('altmulig-igar',igarSett)}catch{}if(mandagFelt())ukeSett(pluss(mandag(Date.now()),-7));draw();feltLukket(()=>{igarSett=i;uketSett=u;try{localStorage.setItem('altmulig-igar',i);localStorage.setItem('altmulig-uke',u)}catch{}})},mandagvis:k=>{mandagVis=k;draw()},
  oktvisning:k=>{oktVis=k;if(k==='okt')oktVist=0;draw()}};
