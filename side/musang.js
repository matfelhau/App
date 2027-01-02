/* Music, Songs: sangene dine med søk, sjanger og rekkefølge, topplisten uke for uke, og det som spiller en sjanger. Valgt av Mathias 2.1.2027. Settes inn foran start.js av build.py. */
const MSSORT={mest:'Most played',sist:'Last played',navn:'A to Z',nye:'Newest'},MSTOPP=20,MSSPILL=1000;let msQ='',msSj='',msSort='mest',msListeNaa=[];
// Første og siste gang for hver sang, av alt du har hørt.
const msSangDager=()=>msRegn('sangdager',msAlle(),()=>new Map,(M,P)=>{for(const x of P){const r=M.get(x.i);M.set(x.i,r?[Math.min(r[0],x.s),Math.max(r[1],x.s)]:[x.s,x.s])}return M},msKopi);
function msUtvalg(S){
  const q=msQ.trim().toLowerCase(),ord=sosOrd(q),L=S.filter(s=>(!msSj||sjFor(sjNokkel(s.a)).includes(msSj))&&(!q||ord(abOrd([s.t,s.a,s.al].join(' ')))||[s.t,s.a,s.al].some(v=>String(v||'').toLowerCase().includes(q)))),D=msSort==='sist'||msSort==='nye'?msSangDager():null,n=(a,b)=>a.t.localeCompare(b.t,'en'),d=i=>(a,b)=>(D.get(b.i)?.[i]||0)-(D.get(a.i)?.[i]||0)||n(a,b);
  return msSort==='navn'?L.sort(n):msSort==='sist'?L.sort(d(1)):msSort==='nye'?L.sort(d(0)):L;
}
/* ---------- Topplisten ---------- */
// De tjue øverste hver uke før denne: [{sangen: plassen}], den siste uka først. Ukene er ferdige, så de regnes én gang til noe i dagene endres.
const MSUKER=new WeakMap;
function msUker(a){
  const P=msAlle(),F=MSDEL.get(P)?.[0]||P,f=F[0]?.k;if(!f)return[];let H=MSUKER.get(F);if(!H)MSUKER.set(F,H=new Map);
  const U=[];for(let u=pluss(a,-7);pluss(u,6)>=f;u=pluss(u,-7)){let m=H.get(u);if(!m){const S=msSum(F.slice(msFra(F,u),msFra(F,pluss(u,7)))).S;H.set(u,m=new Map(S.slice(0,MSTOPP).map((s,i)=>[s.i,i+1])))}U.push(m)}
  return U;
}
// Flyttet siden uka før, den beste plassen og hvor mange uker den har vært på listen, denne medregnet.
function msFlyttet(s,nr,U){
  const før=U[0]?.get(s.i),alle=U.map(m=>m.get(s.i)).filter(Boolean),n=alle.length+1,t=før?før===nr?'<span class="m">Same</span>':før>nr?`<span class="mqn">Up ${før-nr}</span>`:`<span class="m">Down ${nr-før}</span>`:alle.length?'<span class="m">Back</span>':'<span class="mqn">New</span>';
  return`<span class="tpflytt">${t}</span><span class="m tpflytt tpbest">Best #${alle.reduce((a,b)=>Math.min(a,b),nr)}</span><span class="m tpflytt tpuker">${fl(n,'week')}</span>`;
}
/* ---------- Siden ---------- */
function msSanger(p,P){
  const S=msSum(P).S,L=msListeNaa=msUtvalg(S.slice()),noe=!!msSj||!!msQ.trim(),topp=msPer==='uke'&&!noe&&msSort==='mest',V=L.slice(0,MSVIS*msAntall),U=topp?msUker(p.a):null,N=Math.min(MSTOPP,L.length);
  const naa=s=>MUS?.s==='spiller'&&sangNaa(s.a,s.t);sangListe=sangMusNk();
  // Søk i sangtekstene: bare sangene i perioden og sjangeren, og ikke de som alt står der fordi navnet passer.
  const M=noe&&msQ.trim()?new Map(S.filter(s=>!msSj||sjFor(sjNokkel(s.a)).includes(msSj)).map(s=>[ljsNk(s),s])):null;ljsSok(M?msQ:'',{M,k:[p.a,p.b,msSj].join()},new Set(L.map(ljsNk)));
  const X=(M&&LJS?.R||[]).filter(x=>M.has(ljsNk(x))),ser=!!M&&LJS?.st==='ser',xl=X.length?msListe(X.map(x=>{const s=M.get(ljsNk(x));return ljsRad(x,s,naa(s))})):'';
  const rad=(s,i)=>`<li class="bred${naa(s)?' lsnaa':''}${spSang===spId(s)?' valgt':''}" data-sipd="${esc(spId(s))}">${lstNr(s,naa(s)?'<span class="snnaa" role="img" aria-label="Playing now"><i></i><i></i><i></i></span>':i+1)}${spBilde(s)}<div>${sangL(s)}<small>${artLenke(s.a)}</small></div>${topp&&i<MSTOPP?msFlyttet(s,i+1,U):`<span class="m el mqal">${albL(s.a,s.al)}</span>`}<span>${fl(s.c,'time')}</span><span class="m">${msTid(s.m)}</span></li>`;
  const sj=S.some(s=>sjFor(sjNokkel(s.a)).length),ctl=`<div class="ctl">${lstKan()&&L.length?`<button class="bt bk" data-do="msspill">${ic('play')}Play</button>`:''}<label class="sfl">${ic('search')}<input class="in" id="mssok" type="search" value="${esc(msQ)}" placeholder="Find a song" aria-label="Find a song" autocomplete="off" spellcheck="false" maxlength="60"></label>${sj||msSj?`<button class="bt absk" data-do="msmeny" aria-haspopup="menu" title="${esc(msSj?sjNavn(msSj):'Genre')}"><span class="el">${esc(msSj?sjNavn(msSj):'All genres')}</span>${ic('chevron-down')}</button>`:''}<button class="bt absk" data-do="mssorter" aria-haspopup="menu">${MSSORT[msSort]}${ic('chevron-down')}</button></div>`;
  const andre=!L.length&&!X.length&&msPer!=='alt'?msUtvalg(msSum(msAlle()).S.slice()).length:0,tom=L.length||X.length?'':andre||LJS?.ute&&!ser&&msPer!=='alt'&&!msSj?tomSide('search','Not in this period',andre?`${fl(andre,'song')} in all time`:'','<button class="bt bk" data-do="msalt">Show all time</button>'):ser?'<p class="m lvi">Looking in the lyrics…</p>':tomSide('search','No songs fit',ljsTom()||'Take away a filter to see more.','<button class="bt bk" data-do="msnull">Show all</button>');
  const t=topp?N>1?`Your top ${N}`:'Your top song':'Your songs',mer=msMer(V.length,L.length);
  return spMed(`<section class="mss">${hdr(t,!L.length&&X.length?fl(X.length,'song'):noe?`${nf(L.length)} of ${fl(S.length,'song')}`:topp?'':fl(S.length,'song'),ctl)}${tom||(L.length?'':xl)||msListe((topp?V.slice(0,MSTOPP):V).map(rad))+(topp?'':mer)}</section>${topp&&L.length>MSTOPP?`<section>${hdr('More songs',fl(L.length-MSTOPP,'song'))}${msListe(V.slice(MSTOPP).map((s,i)=>rad(s,i+MSTOPP)))}${mer}</section>`:''}${L.length&&xl?`<section>${hdr('In the lyrics','')}${xl}</section>`:''}`,[...V,...X.map(x=>M.get(ljsNk(x)))]);
}
/* ---------- Spill en sjanger ---------- */
// Sangene i hver sjanger, de mest spilte først. En artist hører til den vanligste sjangeren sin, som i listen.
const sjSanger=S=>{const M=new Map,A=new Map;for(const s of S){if(!s.t||!s.a)continue;let g=A.get(s.a);if(g===undefined)A.set(s.a,g=sjFor(sjNokkel(s.a))[0]||'');if(g)M.has(g)?M.get(g).push(s):M.set(g,[s])}return M};
const sjSpill=g=>lstKan()?`<button class="abp" data-do="sjspill" data-id="${esc(g)}" aria-label="Play ${esc(sjNavn(g))}" title="Play">${ic('play')}</button>`:'';
const sjTopp=s=>s?`<a href="${sangAdr(s.a,s.t)}" title="${esc(s.t)}">${omsl(s.a,s.al||s.t)}<span><b class="el">${esc(s.t)}</b><small class="el">${esc(s.a)}</small></span></a>`:'';
/* ---------- Søk, sjanger og rekkefølge ---------- */
const msNytt=()=>{msAntall=1;bfHold()},msIgjen=()=>{msNytt();$('mssok')?.focus({preventScroll:true})};
document.addEventListener('input',e=>{if(e.target.id!=='mssok'||e.isComposing)return;msQ=e.target.value;msNytt()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&e.target.id==='mssok'&&msQ){e.preventDefault();msQ='';msNytt()}});
const MSSDO={msspill:()=>{const L=msListeNaa.filter(s=>s.t&&s.a).slice(0,MSSPILL);if(L.length)lstSpill(L.map(lstRad),0,'',true)},
  sjspill:g=>{const L=sjSanger(msSum(msInni(msPeriode())).S).get(g);if(L)lstSpill(L.slice(0,MSSPILL).map(lstRad),0,'',true)},
  mssorter:()=>meny(Object.entries(MSSORT).map(([k,t])=>['',t,()=>{msSort=k;msNytt()},{valgt:msSort===k}]),...abUnder()),
  msmeny:()=>{const velg=g=>()=>{msSj=g;msNytt()},M=new Map;for(const s of msSum(msInni(msPeriode())).S)for(const g of new Set(sjFor(sjNokkel(s.a))))M.set(g,(M.get(g)||0)+1);menySok(rank(M).map(([g,n])=>['',sjNavn(g),velg(g),{h:nf(n),valgt:msSj===g}]),msSj?[['','All genres',velg('')]]:[],...abUnder(),'genres')},
  msalt:()=>{msPer='alt';msBak=0;msIgjen()},msnull:()=>{msQ=msSj='';msIgjen()}};
