/* Mer i søket (Mathias valgte 2.1.2027: he-kodesok, he-haksok, he-dagsvar og he-soktype A): kodene med Copy, dailies med hake, hele dagen når du skriver en dato, og én type treff om gangen. Settes inn foran sokefelt.js av build.py. */
// Spillet som er nevnt, bare blant gacha-spillene dine: et helt navn først, så begynnelsen, så forbokstavene.
function smkSpill(s){const N=gqOrden(),k=s.replace(/\s+/g,''),t=n=>vis(n).toLowerCase();return N.find(n=>t(n)===s)||N.find(n=>t(n).startsWith(s))||s.length>2&&N.find(n=>t(n).includes(s))||k.length>1&&N.find(n=>forbokst(vis(n)).startsWith(k))||''}
// Den siste tegningen igjen, etter at noe er huket av uten at søket lukkes.
const smkNytt=()=>{sokGml='\0';soktId='';find()};
/* ---------- Koder: «codes», «genshin code», «kode zenless» ---------- */
// Bare koder som gjelder og ikke er brukt. MAYA kopierer og åpner siden, og løser aldri inn noe.
function smkKoder(q){
  const a=/^(?:(.+?)\s+)?(?:codes?|koder?)$/.exec(q)||/^(?:codes?|koder?)\s+(?:for\s+|til\s+)?(.+)$/.exec(q);if(!a)return null;const A=kdrAlle().map(([n,K])=>[n,kdrIgjen(K)]).filter(([,K])=>K.length),n=a[1]?smkSpill(a[1]):'';if(!A.length||a[1]&&!n)return null;
  const min=A.find(g=>g[0]===n);if(n&&!min)return{h:'',tom:'',H:[],G:[['More codes',A.map(smkFlere)]],under:''};
  const H=(min?min[1].map(x=>[n,x]):A.flatMap(([n,K])=>K.map(x=>[n,x])).sort(([,x],[,y])=>y.t-x.t)).slice(0,min?12:8).map(([n,x])=>smkKode(n,x)),R=A.filter(g=>g[0]!==n);
  return{h:'',H,G:[[min?`Codes for ${esc(vis(n))}`:'Codes',H],...(R.length&&(min||A.length>1)?[[min?'More codes':'By game',R.map(smkFlere)]]:[])]};
}
const smkFlere=([n,K])=>[ico(n),vis(n),fl(K.length,'code'),()=>{$('q').value=`${vis(n)} codes`;find();$('q').focus()},{bli:true,enter:'See the codes',knapp:'See the codes'}];
function smkKode(n,x){
  const s=kdrSted(n),gjor=()=>KDRDO[s.u?'kdrapne':'kdrkopi'](x.i),t=s.u?'Copy and open':'Copy',dag=near(dagerSiden(key(x.t))),brukt=()=>{const g=kdrFinn(x.i);if(g&&!venterPåFil()){kdrMerk([g[1]],`${x.k} is marked as used.`);soft();smkNytt()}};
  return[ico(n),x.k,x.b&&kdrSnart(x)?kdrFrist(x):dag,gjor,{to:x.n,enter:t,mono:true,valg:()=>[[sokSy('copy'),t,'',gjor],[sokSy('check'),'Mark as used','',brukt,{bli:true}],[sokSy('ticket'),'See all codes','',gaaTil('koder')]],titt:()=>{
    const g=medNavn(n);VIST.set(g.id,g);soktF=[['copy',t,gjor],['check','Done',brukt,1]];return`${spillPynt(g)}<div class="sktb"><b class="el smkm">${esc(x.k)}</b><p class="m">${esc(`${vis(n)}, found ${dag.replace(/^[TY]/,c=>c.toLowerCase())}`)}</p><p class="smkg">${x.n.split(/,\s+/).map(esc).join('<br>')}</p>${s.u?'':`<p class="m">In the game${s.s?`: ${esc(s.s)}`:''}</p>`}${sktKnapper()}</div>`}}];
}
/* ---------- Dailies: «dailies», «weeklies», «genshin done» ---------- */
function smkDaglig(q){
  const a=/^(?:(.+?)\s+)?(dailies|dailys?|daglige|weekl(?:y|ies)|ukentlige|done|ferdig)$/.exec(q);if(!a||!a[1]&&/^(done|ferdig)$/.test(a[2]))return null;const n=a[1]?smkSpill(a[1]):'',N=a[1]?n?[n]:[]:gqOrden(),uke=/^(week|uke)/.test(a[2]);return N.length?[uke?'Weeklies':'Dailies',N.map(n=>smkDag(n,uke,!a[1]))]:null;
}
// Bare når du har skrevet hvilket spill det er, haker Enter av (alle=false). Ellers åpner Enter Gacha, og hakene på raden trykkes.
function smkDag(n,uke,alle){
  const F=gqFerdig(n),e=gqEnergi(n),k=uke&&F.u!==null?'u':'d',hak=k=>()=>{if(!venterPåFil()){gqHak(n,k);smkNytt()}},T={d:'Dailies',u:'Weeklies'},over=e?e.v===null?`${e.navn} not added`:`${nf(e.naa)} of ${nf(e.tak)}${e.full>Date.now()?`, full ${gqNaar(e.full)}`:''}`:'',h=(k,f)=>f===null?'':`<span class="smkh" data-smkh="${k}" data-pa="${f}"><i>${ic('check')}</i>${T[k]}</span>`,snu=k=>`${F[k]?'Uncheck':'Check off'} ${T[k].toLowerCase()}`;
  return[ico(n),vis(n),'',alle?gaaTil('gacha'):hak(k),{to:over,bli:!alle,enter:alle?'Open Gacha':snu(k),ekstra:`<span class="smkhs">${h('d',F.d)}${h('u',F.u)}</span><span class="skjul">${['d','u'].filter(k=>F[k]!==null).map(k=>`${T[k]} ${F[k]?'done':'not done'}`).join(', ')}</span>`,hak:{d:hak('d'),u:hak('u')},
    valg:()=>[...(alle?[[sokSy('check'),snu(k),'',()=>gqHak(n,k)]]:[]),...(F.u===null?[]:[[sokSy('check'),snu(k==='d'?'u':'d'),'',()=>{gqHak(n,k==='d'?'u':'d')}]]),[sokSy('star'),'Open Gacha','',gaaTil('gacha')]],titt:()=>{
      const x=medNavn(n),d=mins(0,'a:'+x.m);VIST.set(x.id,x);soktF=[...(x.v&&x.s==='ok'&&!kjorer(x)?[['play',x.v.b==='HoYoPlay'?'Open HoYoPlay':'Play',()=>startSpill(x)]]:[]),['star','Gacha',gaaTil('gacha')]];
      return`${spillPynt(x)}<div class="sktb"><b class="el">${esc(vis(n))}</b><p class="m">Dailies ${F.d?'done':'not done'}</p>${sktTall([...(e&&e.v!==null?[[nf(e.naa),`of ${nf(e.tak)}`]]:[]),[dur(d),'today']])}${sktKnapper()}</div>`}}];
}
/* ---------- Hele dagen: klippene, sangene, AI og tiden på PC-en under spillene ---------- */
// k er dagen, m minuttene med spill, S øktene og G spillene med minutter. Det som er tomt den dagen, er ikke med.
const smkMus=k=>{muFane='muhist';hiQ='';hiKal='';hiDag=k===hiSiste()?'':k;gaaTil('musikk')()},smkAi=k=>{aiFane='aitid';aiValgt='';zoom=null;peri={fra:k,til:k};gaaTil('ai')()},smkPc=k=>{DO.pcdagen(k);if(page==='pc-tid')dispatchEvent(new Event('hashchange'));else location.hash='pc-tid'};
function smkDagen(k,m,S,G,okter){
  const H=[],d=dagerSiden(k);if(own&&!OQL&&!demo)oqLes().then(()=>{if(OQL&&q0())smkNytt()},()=>{});const syn=oqSkjult(),V=(OQL||[]).filter(x=>syn(x)&&key(x.s)===k).sort((a,b)=>a.s-b.s),K=V.filter(x=>x.type==='klipp'),vist=(K.length?K:V).slice(0,3),tid=S.length?`${klok(S.reduce((a,s)=>Math.min(a,s.s),Infinity))} to ${klokE(S.reduce((a,s)=>s.e>a.e?s:a))}`:'',klipp=K.length?fl(K.length,'clip'):V.length?fl(V.length,'recording'):'',tilKlipp=()=>smkTilKlipp(k);
  if(S.length)H.push(svRad('history','Sessions',okter,tid));const g=G[0]&&medNavn(G[0][0]);
  if(H.length&&g)H[0][4]={knapp:'Open the day',titt:()=>{VIST.set(g.id,g);soktF=[['history','Open the day',okter],...(K.length?[['play',K.length===1?'Play the clip':'Play the first clip',()=>oqVis(K[0].id)]]:[])];return`${spillPynt(g)}<div class="sktb"><b class="el">${esc(vis(G[0][0]))}</b><p class="m">${tid}</p>${sktTall([[dur(m),'played'],...(K.length?[[nf(K.length),K.length===1?'clip':'clips']]:[])])}${sktKnapper()}</div>`}};
  if(V.length)H.push(svRad('video','Clips',tilKlipp,klipp));
  const P=msInni({a:k,b:k}),T=msSum(P),n=T.S.length,A=T.A[0];if(n)H.push(svRad('music','Music',()=>smkMus(k),`${fl(n,'song')}${T.A.length>1?`, most ${A.n}`:''}`));
  const O=aiOkter(d,d),ai=iDagAi(k);if(O.length)H.push(svRad('sparkles','AI',()=>smkAi(k),`${fl(O.length,'chat')}${ai>=1?`, ${dur(ai)}`:''}`));
  const pc=mins(d);if(pc>=1)H.push(svRad('monitor','On the PC',()=>smkPc(k),dur(pc)));
  return{H,fig:vist.length?`<div class="smkk">${vist.map(x=>`<button type="button" data-oq="${esc(x.id)}" data-smkk="${esc(x.id)}" aria-label="Play ${esc(x.navn||clNavn(x.n))}, ${klok(x.s)}"><i>${ic('video')}</i><em>${sklLen(x)}</em></button>`).join('')}</div>`:''};
}
// Clips på den dagen: så mange rader som trengs, hentes fram, og siden ruller dit.
function smkTilKlipp(k){
  const i=clOrden(clAlt()).findIndex(x=>key(x.s)===k);clGaa('','','',Math.max(0,Math.floor(i/OQBIT)));let n=0;const rull=()=>{const e=page==='clips'&&document.querySelector(`.oqdag[data-dag="${k}"]`);if(e)e.scrollIntoView({block:'start'});else if(++n<20)setTimeout(rull,50)};setTimeout(rull,30);
}
/* ---------- Én type treff om gangen ---------- */
// sokTak er hvor mange rader hver type får. 0 er de få som vises når alle står sammen.
let sokTak=0,smkType='';const sokN=n=>sokTak||n,SMKNAVN={'Your word':'Shortcuts',Open:'Apps','Pages and settings':'Pages'},SMKMAKS=100;
// Får treffene som vises, og svarer med valgene over dem og radene i det valget som er trykket.
function smkTyper(q,T){
  if(q.length<2){smkType='';return{valg:'',G:null}}let A;sokTak=SMKMAKS;try{A=treff(q)}finally{sokTak=0}
  A=A.filter(g=>g[0]!=='Go to'&&T.some(t=>t[0]===g[0]));if(A.length<2){smkType='';return{valg:'',G:null}}if(!A.some(g=>g[0]===smkType))smkType='';
  const V=[['','All'],...A.map(([t,H])=>[t,SMKNAVN[t]||t,H.length>=SMKMAKS?SMKMAKS+'+':nf(H.length)])];
  return{valg:`<div class="smkt" role="group" aria-label="Show">${V.map(([t,n,a],i)=>`<button type="button" data-smkt="${esc(t)}" aria-pressed="${t===smkType}"${i<9?` title="Ctrl ${i+1}"`:''}>${n}${a?`<span>${a}</span>`:''}</button>`).join('')}</div>`,G:smkType?[['',A.find(g=>g[0]===smkType)[1]]]:null};
}
function smkVelg(t){
  smkType=t;sokGml='\0';sokHusket='';sokI=0;find();$('hits').scrollTop=0;$('q').focus({preventScroll:true});const b=$('hits').querySelector('.smkt [aria-pressed=true]'),f=b?.parentElement;if(f)f.scrollLeft=b.offsetLeft-f.clientWidth/2+b.offsetWidth/2;
}
// Trykk på haken, et klipp eller et valg. Svarer om det var for oss.
function smkTrykk(e){
  const t=e.target.closest('[data-smkt]'),k=e.target.closest('[data-smkk]'),h=e.target.closest('[data-smkh]');if(t)smkVelg(t.dataset.smkt);else if(k){const id=k.dataset.smkk;sokLukk();oqVis(id)}else if(h){const i=+h.closest('[data-hit]').dataset.hit,f=hits[i]?.[4]?.hak?.[h.dataset.smkh];if(f&&!dobbelt()){sokVelg(i);f()}}return!!(t||k||h);
}
addEventListener('keydown',e=>{
  if(!e.ctrlKey||e.altKey||e.metaKey||!/^Digit[1-9]$/.test(e.code)||!$('sf').contains(document.activeElement))return;const b=$('hits').querySelectorAll('.smkt button')[+e.code[5]-1];if(b&&!$('hits').hidden){e.preventDefault();smkVelg(b.dataset.smkt)}
});
