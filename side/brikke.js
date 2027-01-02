/* Spillet som er i gang: brikken øverst til høyre på alle sider, og panelet under den. Settes inn foran start.js av build.py. */
// Opptaket styres med de samme handlingene som på Clips (oqklipp, oqokt, oqinn). Her leses bare OQ.
let brkApen=false,brkL=null,brkNavn=null,brkForan=null;
// Alle spill som er åpne nå, med det som var foran sist først. Skjulte er aldri med.
function brkSpill(){
  const SK=skjulteNavn(),V=new Set,L=[],legg=(n,m)=>{const x=medNavn(n),k=likt(sideFor(x));if(V.has(k))return;V.add(k);if(!SK.has(likt(n))&&!SK.has(likt(x.n)))L.push({n,m,x})},G=aapentSpill();
  if(G)legg(G.n,G.m);if(demo)return L;
  if(playing())brkForan={n:cur.n,t:Date.now()};
  // Også et spill som bare så vidt har vært foran, er åpent så lenge vinduet finnes. Listen over vinduer kommer hvert femtende sekund, så det du nettopp gikk fra, regnes som åpent.
  for(let i=store.sess.length-1;i>=0&&Date.now()-store.sess[i].e<432e5;i--){const o=store.sess[i];if(o.s<=Date.now()&&catOf(o.n)==='Spill'&&(Date.now()-o.e<2e4||spillApent(medNavn(o.n))))legg(o.n,o.m)}
  if(brkForan&&(Date.now()-brkForan.t<2e4||Date.now()-brkForan.t<432e5&&spillApent(medNavn(brkForan.n))))legg(brkForan.n,0);
  if(OQ?.tar)legg(OQ.tar.n,Math.max(0,(Date.now()-OQ.tar.fra)/6e4));
  return L;
}
// okt = hele økta tas opp, siste = bare de siste minuttene holdes, start, lagrer, feil, eller '' når ingenting tas opp.
const brkOpptak=()=>!OQ?'':OQ.tar?OQ.tar.okt?'okt':'siste':OQ.venter?'start':OQ.lagrer?'lagrer':OQ.feil&&!['BILDE','BILDEDISK','LAGRE','KORT'].includes(OQ.feil)?'feil':'';
// Bare tiden spillet ligger foran, teller. Har det vært åpent lenger enn det, sies begge deler.
function brkSpilt(G,m){
  const t=aapentSiden(G.n),a=t?Math.floor((Date.now()-t)/6e4):0;
  return a-m>=1&&!demo?`${m?dur(m):'0 min'} played, open for ${dur(a)}`:`${dur(m)}${t&&!demo?`, since ${klok(t)}`:''}`;
}
const brkTid=m=>kortTid(m)||'0 min';
const brkOrd=s=>({okt:'Recording the whole session',siste:`Keeping the last ${oqSekN()}`,start:'Starting to record',lagrer:'Saving the recording',feil:'Recording has stopped'})[s]||'Not recording';
const brkMerke=s=>s==='okt'?'<i class="brkp"></i>':s==='siste'?'<i class="brkp hul"></i>':s==='feil'?ic('triangle-alert'):'';
// Er to spill åpne, sies det hvilket som tas opp når det ikke er det øverste.
const brkAnnet=G=>OQ?.tar&&likt(sideFor(medNavn(OQ.tar.n)))!==likt(sideFor(G.x))?vis(OQ.tar.n):'';
function brkKlipp(){
  if(!brkL)return'';if(OQ?.feil==='KORT'||!OQ?.tar&&!OQ?.lagrer&&Date.now()-brkL.t>3e4){brkL=null;return''}
  if(OQ.nr>brkL.nr&&!OQ.lagrer){if(!brkL.ferdig){brkL.ferdig=Date.now();setTimeout(tegnBrikke,4100)}oqLes(oqNr!==OQ.nr);return'ferdig'}return Date.now()-brkL.t<6e4||OQ.lagrer?'lagrer':'';
}
function brkPanel(A,m){
  const G=A[0],s=brkOpptak(),k=brkKlipp(),klipp=k==='ferdig'&&OQL?.find(x=>x.type==='klipp'&&x.s>=brkL.t-9e5),nylig=k==='ferdig'&&Date.now()-brkL.ferdig<4e3;
  const under=OQ?.tar?[brkAnnet(G),OQ.tar.kam?'With your camera':'',OQ.tar.igjen?oqIgjen(OQ.tar.igjen):''].filter(Boolean).join('. '):s==='feil'?OQFEIL[OQ.feil]||'':'';
  return`<div class="brkh">${spillIko(G.x)}<div><b class="el">${esc(vis(G.n))}</b><span>${brkSpilt(G,m)}</span></div></div>
<div class="brko"><p>${brkMerke(s)}<span>${brkOrd(s)}${under?`<small>${esc(under)}</small>`:''}</span>${klipp?`<button class="lnk" data-do="oqvis" data-id="${klipp.id}" data-nk="brkse">Watch</button>`:''}</p>
${OQ?.tar?`<button class="bt bk" data-do="brklagre" data-nk="brklagre" ${k==='lagrer'?'disabled':''}>${ic(nylig?'check':'scissors')}${k==='lagrer'?'Saving':nylig?'Saved':`Save the last ${oqSekN()}`}<kbd>${oqTast(OQTAST,oq().tast||OQTAST[0][0])}</kbd></button><button class="bt" data-do="oqokt" data-id="${s==='okt'?0:1}" data-nk="brkokt">${s==='okt'?'Stop recording the session':'Record the session'}</button>`:s==='start'||s==='lagrer'?'':`<button class="bt" data-do="oqinn" data-nk="brkinn">Open settings</button>`}</div>
${A.slice(1).map(q=>`<div class="brk2">${spillIko(q.x)}<span class="el">${tilSpill(sideFor(q.x),esc(vis(q.n)))}</span><span class="m">${dur(Math.floor(q.m))}</span></div>`).join('')}
<div class="brkf"><a class="bt" href="${sideAdr(sideFor(G.x))}" data-nk="brkside">Game page</a><button class="bt" data-do="tilspillet" data-id="${esc(G.n)}" data-nk="brktil">Back to the game</button></div>`;
}
function tegnBrikke(){
  const e=$('brk'),A=store.brikke===false?[]:brkSpill(),G=A[0];if(!G)brkApen=false;
  if(G){
    const s=brkOpptak(),m=brkMerke(s),t=brkOrd(s),min=Math.floor(naaSek(G)/60); // samme tall på knappen og i panelet
    menySett(e,`<button class="brkk" data-do="brikke" data-nk="brikke" aria-haspopup="dialog" aria-expanded="${brkApen}" aria-label="${esc(vis(G.n))}, ${dur(min)}. ${t}" title="${t}"><span class="brki">${A.slice(0,2).reverse().map(q=>spillIko(q.x)).join('')}</span><b class="el">${esc(vis(G.n))}</b><span class="brkt">${brkTid(min)}</span>${m}</button><div class="brkv" role="dialog" aria-label="${esc(vis(G.n))}" ${brkApen?'':'hidden'}>${brkApen?brkPanel(A,min):''}</div>`);
  }else menySett(e,'');
  e.hidden=!G;
  // Sies én gang når spillet starter, ikke hver gang tallene endres.
  const n=G?.n||'';if(n!==brkNavn){if(brkNavn!==null)$('gsi').textContent=n?`${vis(n)} is running`:'';brkNavn=n}
}
function brkLukk(fokus){if(!brkApen)return;brkApen=false;brkL=null;tegnBrikke();if(fokus)$('brk').querySelector('.brkk')?.focus()}
const BRKDO={brikke:()=>{brkApen?brkLukk():(vLukk(),brkApen=true,brkL=null,tegnBrikke())},
  brklagre:()=>{brkL={nr:OQ?.nr??0,t:Date.now()};tegnBrikke();OQDO.oqklipp()}};
document.addEventListener('click',e=>{if(brkApen&&e.target.isConnected&&(!e.target.closest('#brk')||e.target.closest('#brk a,[data-do=oqinn],[data-do=tilspillet],[data-do=oqvis]')))brkLukk()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&brkApen&&!document.querySelector('dialog[open]')){e.stopImmediatePropagation();brkLukk(true)}});
