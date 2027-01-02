/* Beskjeder i tide: energien er snart full, dailies før reset, et banner slutter i morgen, tilbud på ønskelisten og oppdatering til et spill. Valgt av Mathias 30.12.2026 (ask-maya-1, A). Settes inn foran start.js av build.py. */
// Kortet nede til høyre er en rad i bjella som også vises der: varsle(…,{kort:true}). Teksten hentes alltid fra raden, så varselBorte tar bort begge.
// Aldri mens et spill er åpent, heller ikke bak et annet vindu. Det som skjer da, samles i ett kort, «While you played».
// store.itide={e: {spill: 1 når det er sagt at energien er snart full}, d: {resetten i ms: 1}, b: {id på et banner: når det slutter}, o: {id på et spill: 1 mens oppdateringen venter, 'v:'+id: når versjonen kom}, naar: 'time' når dailies skal komme en time før reset og ikke kl. 21}.
const ITMAKS=2,ITRADER=4,ITTID=12e3,ITFULL=.9;
let itApen=false,itApenT=0,itKort=[],itVenter=[],itSamlet=[],itSpilte=false,itSlutt=0,itT=Date.now()-5e4; // itKort=[{id, slutt}]: det som vises. id '' er «While you played».
const itNaa=()=>store.itide||={},itSagt=(k,id)=>!!store.itide?.[k]?.[id],itHusk=(k,id,v=1)=>{const M=itNaa();(M[k]||={})[id]=v;dirty=true},itGlem=(k,id)=>{if(itSagt(k,id)){delete store.itide[k][id];dirty=true}};
function renskItide(s){
  if(s.itide===undefined)return;const o=erObj(s.itide)?s.itide:{},ut={};for(const k of['e','d','b','o']){const L=Object.entries(erObj(o[k])?o[k]:{}).filter(([,v])=>Number.isFinite(v)&&v>0);if(L.length)ut[k]=Object.fromEntries(L.slice(-300))}
  if(o.naar==='time')ut.naar='time';if(Object.keys(ut).length)s.itide=ut;else delete s.itide;
}
// Å se etter spill bak andre vinduer går gjennom hele biblioteket, så det gjøres høyst hvert tiende sekund.
const itSpill=()=>{if(playing())return true;const t=Date.now();if(t-itApenT>=1e4||t<itApenT){itApenT=t;itApen=synlige().some(spillApent)}return itApen},itRad=id=>id&&synVarsler().find(v=>v.id===id);
/* ---------- Kortene ---------- */
// Kalles av varsle() for hver ny rad. Uten kort er den bare med i «While you played», aldri alene.
function itNy(id,kort){if(itSpilte){itSamlet.push([id,kort]);return}if(kort&&!itVenter.includes(id))itVenter.push(id)}
const itBilde=v=>v.t==='onske'?`<span class="vart" data-olnb="${esc(v.id.replace(/^\D+/,''))}"></span>`:vIkon(v),
  itInn=v=>`<span class="itb">${itBilde(v)}</span><span class="itx"><b>${esc(v.T)}</b>${v.s?`<small>${esc(v.s)}</small>`:''}</span>`,
  itKryss=id=>`<button class="itl" data-do="itlukk" data-id="${esc(id)}" aria-label="Close" title="Close">${ic('x')}</button>`;
const itSamleRader=()=>{const L=itSamlet.map(([id,k])=>[itRad(id),k]).filter(([v])=>v&&!v.l);return L.some(([,k])=>k)?L.sort((a,b)=>b[1]-a[1]).map(([v])=>v):[]};
function itHtml(k){
  if(k.id){const v=itRad(k.id);return v?`${itInn(v)}${v.k?`<button class="its" data-do="itvis" data-id="${esc(v.id)}">Show</button>`:''}${itKryss(k.id)}`:''}
  const L=itSamleRader(),V=L.length>ITRADER?L.slice(0,ITRADER-1):L,n=L.length-V.length;
  return L.length?`<div class="ith"><span>While you played</span>${itKryss('')}</div>${V.map(v=>v.k?`<button class="itr" data-do="itvis" data-id="${esc(v.id)}">${itInn(v)}</button>`:`<div class="itr">${itInn(v)}</div>`).join('')}${n?`<button class="itr itm" data-do="itmer">${n} more</button>`:''}`:'';
}
// Hvert kort er sitt eget element, så det som står der, ikke tegnes på nytt eller mister fokus når det kommer et til.
function itTegn(){
  const R=$('itk');for(const k of[...itKort]){const h=itHtml(k);let e=[...R.children].find(e=>e.dataset.itk===k.id);if(!h){itKort=itKort.filter(x=>x!==k);if(!k.id)itSamlet=[];continue}
    if(!e){e=document.createElement('div');e.dataset.itk=k.id;e.className='itkort'+(k.id?'':' itsam');R.append(e)}if(e.itH!==h){e.itH=h;e.innerHTML=h}}
  for(const e of[...R.children])if(!itKort.some(k=>k.id===e.dataset.itk))e.remove();if(R.hidden&&itKort.length)R.classList.toggle('itsmal',!$('msg').hidden&&!$('msg').classList.contains('itbred'));R.hidden=!itKort.length;if(itKort.length)settOnsker();msgPlass();
}
// Kortene kommer, går og flytter seg i ett strøk, likt som #msg. Kalles sist i msgPlass. Er det bare vinduet som er endret, følger de med uten bevegelse.
let itPl=new Map,itPlN='';
function itGli(glid){
  const R=$('itk'),r=R.getBoundingClientRect(),N=new Map;for(const e of R.children)if(e.offsetWidth)N.set(e,{l:r.left+e.offsetLeft,t:r.top+e.offsetTop,w:e.offsetWidth});
  const nr=$('msg').hidden+[...N.keys()].map(e=>'|'+e.dataset.itk).join(''),F=itPl,endret=nr!==itPlN;itPl=N;itPlN=nr;if(!endret&&!glid||glRolig())return;const easing='cubic-bezier(.32,.72,0,1)',K=[{opacity:0,transform:'translateX(40px)'},{opacity:1,transform:'none'}];
  for(const[e,p]of N){const f=F.get(e);if(!f)glSpill(e,K,{duration:340,easing});else if(Math.abs(f.t-p.t)+Math.abs(f.l-p.l)>1)glSpill(e,[{transform:`translate(${f.l-p.l}px,${f.t-p.t}px)`},{transform:'none'}],{duration:endret?340:200,easing})}
  for(const[e,f]of F)if(!N.has(e)){const k=e.cloneNode(true);Object.assign(k.style,{position:'fixed',zIndex:14,left:f.l+'px',top:f.t+'px',width:f.w+'px'});glUt(k,document.body,{k:[...K].reverse(),tid:240,easing})}
}
// Peker du på et kort eller står på det med tastaturet, blir det stående. Mens søket er åpent, er kortene skjult og venter, så de ikke dekker svarene. Er MAYA ikke framme, venter det på deg.
function itTikk(){
  if(!own||demo||!loaded)return;const nå=Date.now();if(!playing()&&!itSpilte&&!itVenter.length&&!itKort.length&&nå-itT<6e4&&nå>=itT)return;if(itSpill()){if(!itSpilte){itSpilte=true;itApenT=0}itSlutt=0;if(itKort.length){itSamlet.push(...itKort.filter(k=>k.id).map(k=>[k.id,true]));itKort=[];itTegn()}return}
  if(itSpilte){itSlutt||=nå;if(nå-itSlutt<5e3||drnGaar())return;itSjekk();itSpilte=false;itVenter=itVenter.filter(id=>!itSamlet.push([id,true]));if(itSamleRader().length)itVenter.unshift('');else itSamlet=[]}
  if(nå-itT>=6e4||nå<itT){itT=nå;itSjekk()}
  const R=$('itk'),sok=$('sf').classList.contains('stor'),holdt=document.hidden||sok||R.matches(':hover')||R.contains(document.activeElement);if(holdt)for(const k of itKort)k.slutt=Math.max(k.slutt,nå+4e3);
  let endret=itKort.length;if(itKort.some(k=>!k.id&&k.slutt<=nå))itSamlet=[];itKort=itKort.filter(k=>k.slutt>nå);endret=endret!==itKort.length;
  if(itVenter.length&&!document.hidden&&!sok&&!$('dlg').open){itVenter=itVenter.filter(id=>!id||itRad(id)&&!itRad(id).l);while(itVenter.length&&itKort.length<($('msg').hidden?ITMAKS:1)){const id=itVenter.shift();itKort=[...itKort.filter(k=>k.id!==id),{id,slutt:nå+(id?ITTID:ITTID*2)}];endret=true}}
  if(endret||itKort.length)itTegn();
}
setInterval(itTikk,1e3);
const itBort=id=>{itKort=itKort.filter(k=>k.id!==id);itTegn()},itLest=I=>{for(const v of store.varsler||[])if(I.includes(v.id)&&!v.l){v.l=true;dirty=true}tegnVarsler()};
const ITDO={itmer:()=>{itBort('');itSamlet=[];setTimeout(()=>{if(!vApen)VARDO.varsler();vRest=true;tegnVarsler();$('bj').focus()})},itlukk:id=>{const I=id?[id]:itSamleRader().map(v=>v.id);itBort(id);if(!id)itSamlet=[];itLest(I)},itvis:id=>{const sam=!itKort.some(k=>k.id===id);vTrykk(id);if(sam){itBort('');itSamlet=[]}else itBort(id)},
  itnaar:k=>{const M=itNaa();if(k)M.naar='time';else delete M.naar;if(loaded)save();draw()}};
/* ---------- Det MAYA sier fra om ---------- */
const itTekst=(id,T,s)=>{const v=store.varsler?.find(v=>v.id===id);if(v&&(v.T!==T||v.s!==s)){v.T=T;v.s=s;dirty=true;tegnVarsler()}},itFinnes=id=>!!store.varsler?.some(v=>v.id===id);
function itSjekk(){if(demo||!own||!loaded||itSpill())return;itEnergi();itDaglig();itBanner();itOppdatering()}
// Rundt 90 %, og bare når tallet er sikkert. Én gang til energien er brukt, uansett hvor lenge den står full.
function itEnergi(){
  const S=gqSpill();for(const n of S){const e=gqEnergi(n),id='energi-'+n;if(!e||e.v===null||gqPause(n))continue;if(e.tvil||e.spilt||e.gammel){varselBorte(i=>i===id);continue}
    if(e.naa<e.tak*ITFULL-.5){varselBorte(i=>i===id);if(e.naa<e.tak*(ITFULL-.05))itGlem('e',n);continue}
    const T=`${e.navn==='Stamina'?`Stamina in ${vis(n)}`:e.navn} is ${e.naa>=e.tak?'full':'almost full'}`,s=e.naa>=e.tak?`${nf(e.naa)} of ${nf(e.tak)}`:`${nf(e.naa)} of ${nf(e.tak)}, full ${e.ca?'around':'at'} ${klok(e.full)}`;
    if(itSagt('e',n)){itTekst(id,T,s);continue}itHusk('e',n);varsle('energi',{id,n,T,s,k:['Show','#gacha'],kort:true})}
  varselBorte(i=>i.startsWith('energi-')&&(!S.includes(i.slice(7))||gqPause(i.slice(7))));
}
// Kl. 21, eller en time før. Er det mer enn 16 timer fra kl. 21 til resetten, eller mindre enn én, gjelder en time før.
const itDagT=slutt=>{const d=new Date(slutt),time=slutt-36e5;if(store.itide?.naar==='time')return time;d.setHours(21,0,0,0);let t=+d;if(t>=slutt)t=+new Date(d.getFullYear(),d.getMonth(),d.getDate()-1,21);return slutt-t>576e5||slutt-t<36e5?time:t};
function itDaglig(){
  const nå=Date.now(),G=new Map;for(const o of gqOppgaver())if(o.dag.vet&&!o.dag.ferdig&&!vsAv(o.n))G.set(o.dag.slutt,[...(G.get(o.dag.slutt)||[]),o.n]);
  for(const[slutt,N]of G){const id='daglig-'+slutt,T=`Dailies reset at ${klok(slutt)}`,s=`Left in ${ogListe(N.map(vis))}`;if(itSagt('d',slutt)){itTekst(id,T,s);continue}if(nå<itDagT(slutt))continue;itHusk('d',slutt);varsle('daglig',{id,T,s,...(N.length===1?{n:N[0]}:{}),k:['Show','#gacha'],kort:true})}
  varselBorte(i=>i.startsWith('daglig-')&&!G.has(+i.slice(7)));for(const k in store.itide?.d||{})if(+k<nå-864e5)itGlem('d',k);
}
// Spillene du har åpnet de siste to ukene. Har du selv bedt om beskjed om det samme banneret, kommer bare den (evlVarsle).
function itBanner(){
  const nå=Date.now(),N=new Set(gqOppgaver().map(o=>o.n));for(const x of evlAlle()){if(x.y!=='b'||x.gf||!N.has(x.g)||!x.b||x.a>nå||x.b<=nå||x.b-nå>864e5||itSagt('b',x.i)&&!itFinnes('event'+x.i))continue;const T=`A banner ends ${key(x.b)===key(nå)?'today':'tomorrow'}`,s=`${vis(x.g)}, ${fmt(x.b,{day:'numeric',month:'short'})}`;if(itSagt('b',x.i)){if(store.varsler.find(v=>v.id==='event'+x.i).T.startsWith('A banner ends'))itTekst('event'+x.i,T,s);continue}itHusk('b',x.i,x.b);if(store.evdato?.f?.[x.i]==='b'||itFinnes('event'+x.i))continue;
    varsle('event',{id:'event'+x.i,n:x.g,T,s,k:['Show','evlvis'],kort:true})}
  for(const[i,t]of Object.entries(store.itide?.b||{}))if(t<nå){varselBorte(v=>v==='event'+i);if(t<nå-864e5)itGlem('b',i)}
}
// Steam skriver i sine egne filer når en oppdatering venter. For gacha-spillene kommer versjonene fra nyhetene deres.
const itMnd=()=>{const m=key(Date.now()).slice(0,7),N=new Set;for(const k in store.days)if(k.startsWith(m))for(const[n,v]of Object.entries(store.days[k].a||{}))if(v>=1)N.add(likt(n));return N};
function itOppdatering(){
  const nå=Date.now(),B=bibliotek(),har=new Set,M=itMnd();for(const x of B){const id='oppd-'+x.id;if(!nyttInn(x)){if(x.s==='ok')itGlem('o',x.id);continue}har.add(id);if(itSagt('o',x.id)||!navnene(x).some(n=>M.has(n)))continue;itHusk('o',x.id);
    varsle('oppd',{id,n:x.n,T:`${visX(x)} has an update`,s:x.v.o>.01?`${opTekst(x).replace('Update, ','')} on Steam`:'Waiting on Steam',k:['Show','itspill'],kort:true})}
  // Er den lagt inn, er saken over. Er listen over spill ikke lest ennå, blir raden stående.
  if(B.some(x=>x.s==='ok'))varselBorte(i=>i.startsWith('oppd-')&&!i.startsWith('oppd-v:')&&!har.has(i));
  // evlAlle viser bare versjoner fra og med i dag.
  for(const x of gqOrden().flatMap(g=>{const k=evlKilde(g);return k?evlL().filter(x=>x.k===k&&x.y==='v').map(x=>({...x,g,a:evlMs(x.a,g)})):[]})){if(!x.a||x.a>nå||nå-x.a>864e5||x.n==='Next version'||itSagt('o','v:'+x.i)||!M.has(likt(x.g)))continue;itHusk('o','v:'+x.i,x.a);varsle('oppd',{id:'oppd-v:'+x.i,n:x.g,T:`${vis(x.g)} has an update`,s:`${x.n} is out`,k:['Show','evlvis'],kort:true})}
  for(const[k,t]of Object.entries(store.itide?.o||{}))if(k.startsWith('v:')&&t<nå-3*864e5){itGlem('o',k);varselBorte(i=>i==='oppd-'+k)}
}
const itAapne=id=>{const n=store.varsler?.find(v=>v.id===id)?.n;if(n)location.hash='spill/'+encodeURIComponent(n)};
// Under raden i Settings: når beskjeden om dailies kommer.
const itValg=()=>vValg('daglig').m||vValg('daglig').w?`<div class="ss itn" role="group" aria-label="When to tell you about dailies">${[['','21:00'],['time','An hour before']].map(([k,t])=>`<button data-do="itnaar" data-id="${k}" aria-pressed="${(store.itide?.naar||'')===k}">${t}</button>`).join('')}</div>`:'';
