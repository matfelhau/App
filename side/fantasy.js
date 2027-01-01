/* Challenges: Fantasy. Fem spill hver uke, og kapteinen teller dobbelt. Settes inn foran start.js av build.py. */
// store.fantasy={uke: mandagen som spilles nå, lag:[fem spill, kapteinen først] eller [], neste:[inntil fem], hist:[{u: mandag, L:[spill], p: poeng}]}
const FEM=5;let fplan=false,fTomt=false; // fTomt: alle fem er tatt ut av planen, så den skal ikke vise dagens lag igjen
const fNavn=x=>x.m||x.n,fFinn=(A,n)=>A.find(x=>x.m===n)||A.find(x=>x.n===n);
// Spill som ikke var spilt da de ble valgt, kan få et annet navn når tiden måles. Biblioteket kjenner begge.
const fMin=(A,n,u)=>{const m=fFinn(A,n)?.m;return Math.floor(minutter(n,u,7)+(m&&m!==n?minutter(m,u,7):0)+1e-6)};
// 10 poeng per time, regnet av hele minutter, kapteinen dobbelt, og rundet ned for hvert spill.
const fPoeng=(min,kaptein)=>Math.floor(min*(kaptein?2:1)/6),fPer=(A,L,u)=>L.map((n,i)=>fPoeng(fMin(A,n,u),!i)),fSum=(A,L,u)=>add(L.map((n,i)=>fPoeng(fMin(A,n,u),!i)));
const fGyldig=L=>Array.isArray(L)?[...new Set(L.filter(n=>typeof n==='string'&&n))].slice(0,FEM):[];
const fDag=d=>typeof d==='string'&&/^\d{4}-\d\d-\d\d$/.test(d)&&mandag(from(d))===d;
function fantasy(A=bibliotek()){ // gjør opp ukene som er ferdige, én etter én
  const naaU=mandag(Date.now());let f=store.fantasy,endret=false;
  if(!f||!Array.isArray(f.hist)){const L=demo?A.map(fNavn).slice(0,FEM):[];f={uke:demo?pluss(naaU,-49):naaU,lag:L.length===FEM?L:[],neste:[],hist:[]};endret=!demo&&!!store.fantasy}
  // En skadet fil, eller en klokke som har stått feil, skal ikke låse fanen.
  if(!fDag(f.uke)||f.uke>naaU){f.uke=naaU;endret=true}
  f.hist=f.hist.filter(h=>h&&fDag(h.u)&&Array.isArray(h.L)&&Number.isFinite(h.p));fRensBud(f);f.lag=fGyldig(f.lag);f.neste=fGyldig(f.neste);if(f.lag.length<FEM-1)f.lag=[]; // fire igjen: to av spillene er slått sammen
  while(f.uke<naaU){if(f.lag.length&&!f.hist.some(h=>h.u===f.uke))f.hist.push({u:f.uke,L:f.lag,p:fSum(A,f.lag,f.uke)});f.uke=pluss(f.uke,7);fTaOver(A,f,f.uke);endret=true}
  store.fantasy=f;if(endret&&loaded)save();return f;
}
// Laget kan byttes til det første av spillene får tid, og aldri etter mandag.
const fApent=(A,f,L=f.lag)=>key(Date.now())===f.uke&&!L.some(n=>fMin(A,n,f.uke)>=1);
const fUtkast=f=>f.neste.length||!f.lag.length||fTomt?f.neste:f.lag;
function fSett(L){const A=bibliotek(),f=fantasy(A);f.neste=L;fTomt=!L.length;if(L.length===FEM&&fApent(A,f)&&fApent(A,f,L))fTaOver(A,f,f.uke);else if(L.length<FEM)delete f.dyr;if(loaded)save();draw()}
const fValg=A=>A.filter(x=>(x.s==='ok'||x.min>=1)&&!(store.skjulte||[]).includes(x.n)).sort(BIBSORT.sist);
const fBilde=(A,n)=>{const x=fFinn(A,n);return x?spillPynt(x):`<span class="bi uten" style="--t:${has(GLYPH,n)?GLYPH[n][1]:farge(n)}">${ico(n,'stor')}</span>`},fIko=(A,n)=>{const x=fFinn(A,n);return x?spillIko(x):ico(n)};
// Minuttene fram til et klokkeslett den dagen, i uka u. Brukes til å skille ut i dag, og til samme tid forrige uke.
const fMinTil=(A,n,u,k,T)=>{const m=fFinn(A,n)?.m,N=m&&m!==n?[n,m]:[n],d=Math.round((from(k)-from(u))/864e5);return Math.floor(add(N.map(x=>minutter(x,u,d)+(T?dagBit(x,k)(T):0)))+1e-6)},fPerTil=(A,L,u,k,T)=>L.map((n,i)=>fPoeng(fMinTil(A,n,u,k,T),!i));
const fKort=(A,n,under,h,x='',kl='',tip='')=>`<article class="spk ${kl}" ${tip?`tabindex="0" data-tip="${esc(tip)}"`:''}>${fBilde(A,n)}${x}<div>${fIko(A,n)}<div><b class="el" title="${esc(vis(n))}">${esc(vis(n))}</b><span class="m el">${under}</span></div>${h}</div></article>`;
// Spill fra Up next som kan fylle de ledige plassene. Skjulte spill, og spill som ikke er ute ennå, er ikke med.
const fKo=(A,L)=>{const V=new Set;return(store.ko||[]).map(n=>medNavn(n,A)).filter(x=>{const n=fNavn(x),i=(store.slipp||[]).find(s=>likt(s.n)===likt(x.n));if(V.has(n)||L.includes(x.n)||L.includes(x.m)||(store.skjulte||[]).includes(x.n)||catOf(n)===HIDE||i&&!erUte(i))return false;V.add(n);return true})};
// fApen er den åpne listen: {i: plassen den står ved, n: spillet som skal byttes ut, eller tom}. fKap er menyen på kapteinsmerket.
let fApen=null,fKap=false;
const neste0=(f,nå)=>nå?f.uke:pluss(f.uke,7); // mandagen laget starter
function fVelg(A,f){ // siden der laget settes sammen
  const L=fUtkast(f),n=L.length,nå=fApent(A,f)&&fApent(A,f,L),når=nå&&!f.lag.length?'Starts today':nå?'Counts as soon as you have five':'Starts on Monday',m=pluss(f.uke,7),neste=f.lag.length&&!nå,Q=fKo(A,L),pr=fMedPris(A,f,neste0(f,nå));
  const under=n<FEM?`${n} of ${FEM} chosen. ${f.lag.length?`This week’s team plays on until you have ${FEM}.`:'Your captain counts double.'}`:neste?`${fmt(from(m),dMnd)} to ${fmt(from(pluss(m,6)),dMnd)}. ${f.neste.length?'Saved as you change it.':'Filled in from this week, saved as you change it.'}`:'Your captain counts double.';
  const merke=n?`<span class="kalw f2k"><button class="f2x" data-do="fkapm" id="fkb" aria-expanded="${fKap}" aria-label="Captain, counts double. Change captain" title="Change captain">2x${ic('chevron-down')}</button>${fKap?`<span class="kal meny" role="group" aria-label="Captain">${L.map((n,i)=>`<button data-do="fkapt" data-id="${esc(n)}" aria-pressed="${!i}">${fIko(A,n)}<span class="el">${esc(vis(n))}</span>${i?'':ic('check')}</button>`).join('')}</span>`:''}</span>`:'';
  const plass=i=>{
    if(i<n)return fKort(A,L[i],`<button class="lnk fk" data-do="fbytt" data-id="${esc(L[i])}" aria-label="Change ${esc(vis(L[i]))}" aria-expanded="${fApen?.i===i}">Change</button>`,pr(L[i])?`<b class="fp">${pr(L[i])}</b>`:'',i?'':merke);
    const q=Q[i-n];if(q){VIST.set(q.id,q);return fKort(A,fNavn(q),'In Up next',`<button class="bt liten ikon" data-do="fta" data-id="${esc(fNavn(q))}" aria-label="Add ${esc(visX(q))}" title="Add">${ic('plus')}</button>`,`<button class="fkv" data-do="fvelg" data-id="${i}" aria-label="Choose another game" title="Choose another game"></button>`,'kof')}
    return`<button class="ftom" data-do="fvelg" data-id="${i}"><b>Game ${i+1}</b><span class="m">Choose</span></button>`};
  return`<section class="fvs">${hdr(neste?'Next week’s team':'Pick your team',under,f.lag.length?'<button class="bt" data-do="fplan">Back to this week</button>':`<span class="m">${når}</span>`)}${fDyrt(f)}${fBudsjett(A,f,L,neste0(f,nå))}<div class="lg3 fem">${Array.from({length:FEM},(_,i)=>`<div class="fpl5">${plass(i)}${fApen?.i===i?fListe(A,L,i,pr):''}</div>`).join('')}</div></section>`;
}
// Listen der et spill velges, med det spillene ga de fem siste ukene. Haken tar et spill ut av laget.
function fListe(A,L,i,pr){
  const denne=mandag(Date.now()),U=[5,4,3,2,1].map(i=>pluss(denne,-7*i)),V=fValg(A),inne=x=>L.find(n=>n===x.m||n===x.n);for(const n of L)if(!V.some(x=>inne(x)===n)){const x=fFinn(A,n);V.push(x||medNavn(n,A))}
  V.sort((a,b)=>!!inne(b)-!!inne(a));
  // Tallene for de fem ukene regnes én gang, ikke for hver bokstav du skriver. Har ingen av spillene to uker å vise, står det én gang i overskriften.
  const P=new Map(V.map(x=>[x,fPleier(A,x,U)])),tidlig=![...P.values()].some(p=>p.filter(v=>v!==null).length>1),lang=V.length>VSMIN;
  fRader=q=>{const k=q.trim().toLowerCase(),T=k?V.map((x,i)=>[Math.min(vsRang(vis(x.n),k),vsRang(x.n,k)),i,x]).filter(r=>r[0]<9).sort((a,b)=>a[0]-b[0]||a[1]-b[1]).map(r=>r[2]):V,topp=k?T.find(x=>!inne(x)):null;
    return T.map(x=>{const n=inne(x);return`<button class="fvl${x===topp?' fvt':''}" data-do="${n?'fbort':'fta'}" data-id="${esc(n||fNavn(x))}" aria-pressed="${!!n}" title="${n?'Take it off the team':'Add'}">${fIko(A,n||fNavn(x))}<b class="el">${esc(vis(x.n))}${pr(n||fNavn(x))?` <span class="m">${pr(n||fNavn(x))}</span>`:''}</b>${tidlig?'':P.get(x).map((v,i)=>`<u class="${i===4?'si':''}">${v===null?'–':nf(v)}</u>`).join('')}<i>${ic(n?'check':'plus')}</i></button>`}).join('')||`<p class="m fvn">Nothing matches “${esc(q.trim())}”.</p>`};
  return`<div class="kal fpv ${i>2?'h':i===2?'mi':''} ${tidlig?'tidl':''}" role="group" aria-label="Pick a game"><div class="fvh m"><b>${fApen.n?`Instead of ${esc(vis(fApen.n))}`:L.length?'Pick a game':'Pick your captain'}</b>${tidlig?'<span>Points per week: too early to say</span>':U.map(u=>`<u>wk ${week(from(u))}</u>`).join('')}<i></i></div>${lang?`<label class="vsq">${ic('search')}<input type="text" class="in" id="fsok" autocomplete="off" spellcheck="false" placeholder="Search games" aria-label="Search games" value="${esc(fApen.q||'')}"></label>`:''}<div class="fvr" id="fvr" style="height:${Math.min(300,V.length*40)}px">${fRader(lang?fApen.q||'':'')}</div></div>`;
}
let fRader=()=>'';
// Søkefeltet får fokus når listen åpnes. Er listen kort nok til å se alt, har den ikke noe felt.
const fFokus=()=>($('fsok')||document.querySelector('.fpv .fvl'))?.focus({preventScroll:true});
document.addEventListener('input',e=>{if(e.target.id==='fsok'&&fApen){fApen.q=e.target.value;$('fvr').innerHTML=fRader(fApen.q);$('fvr').scrollTop=0}});
// Enter tar det øverste treffet som ikke er på laget fra før. Pilene går mellom feltet og radene.
document.addEventListener('keydown',e=>{
  const f=e.target.id==='fsok',r=!f&&e.target.closest?.('.fpv .fvl');if(!f&&!r)return;
  if(f&&e.key==='Enter'){e.preventDefault();document.querySelector('.fvr .fvt')?.click()}
  else if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();const ned=e.key==='ArrowDown',til=f?ned&&document.querySelector('.fvr .fvl'):ned?r.nextElementSibling:r.previousElementSibling||$('fsok');til&&til.focus?.()}
});
// Hvor du ligger an mot forrige uke på samme ukedag og klokkeslett.
const fSammeTid=(A,h)=>{const n=new Date,d=dayAt(7),T=+new Date(d.getFullYear(),d.getMonth(),d.getDate(),n.getHours(),n.getMinutes());return add(fPerTil(A,h.L,h.u,key(d),T))};
let fSist=null;
// Hva spillet ga de fem siste hele ukene, uten kapteinen. Uker før spillet kom inn, står tomme.
function fPleier(A,x,U){
  const N=[x.n,x.m].filter(Boolean);let først='';for(const k of Object.keys(store.days).sort())if(N.some(n=>store.days[k].a?.[n]>=1)){først=k;break}
  const V=U.map(u=>først&&pluss(u,6)>=først?fPoeng(fMin(A,fNavn(x),u),false):null);return V;
}
function fantasyside(){
  const under='Pick five games on Monday. Every hour gives points.',A=bibliotek(),f=fantasy(A),V=fValg(A);VIST=new Map(A.map(x=>[x.id,x]));
  if(!f.lag.length&&!f.neste.length&&V.length<FEM)return[under,!V.length&&!henterSpill()?`<section>${tomSide('gamepad-2','You need five games','Games count when they’re installed or you’ve played them.',seSpill)}</section>`:`<section>${hdr('Pick your team','You need five games to play this.')}${V.map(x=>`<div class="hl">${spillIko(x)}<div><b class="el">${esc(visX(x))}</b><span class="m">${spillTid(x)}</span></div></div>`).join('')}${empty(`Games count when they are installed, or when you have played them. ${V.length?`${FEM-V.length} to go.`:''}`)}</section>`];
  if(!f.lag.length)return[under,fVelg(A,f)+fUker(f,null,A)];
  const M=f.lag.map(n=>fMin(A,n,f.uke)),P=M.map((m,i)=>fPoeng(m,!i)),p=add(P),idag=p-add(fPerTil(A,f.lag,f.uke,key(Date.now()),0)),best=Math.max(0,...f.hist.map(h=>h.p)),rek=best>0&&p>best,mer=best+1-p,left=6-(new Date().getDay()+6)%7,åpent=fApent(A,f),B=best>0;
  const topp=kpi([['trophy','or','This week',nf(p),idag>0?`<span class="d up">+${nf(idag)} today</span>`:'',B?`Your best is ${nf(best)}`:'Your first week with points'],['sparkles','bl','Captain',esc(vis(f.lag[0])),'',`${fl(P[0],'point')}, counts double`],['calendar','li','Left',left?fl(left,'day'):'Last day','','Ends Sunday at midnight'],['trending-up','gr','To beat your best',B?rek?'New best':fl(mer,'point'):'–','',B?rek?`${fl(p-best,'point')} more than before`:`About ${dur(mer*6)} of play`:'Ready after your first week']]);
  // Poeng som er kommet siden siden sist ble tegnet, stiger opp fra spillet.
  const før=fSist?.k===f.uke+f.lag.join('\n')&&Date.now()-fSist.t<2e4?fSist.P:null;fSist={k:f.uke+f.lag.join('\n'),P,t:Date.now()};
  if(fplan)return[under,topp+fVelg(A,f)+fUker(f,p,A)];
  const K=f.bud?kurser():null;
  return[under,topp+`<section>${hdr('Your team',(åpent?'You can still change it. It locks when you start one of these games.':f.neste.length===FEM?'Locked until Monday. Next week’s team is ready':'Locked until Monday')+(f.bud?`. ${en1(fKoster(A,f.lag,f.uke,K))} of ${f.bud} coins used`:''),`<span class="lgv2"><button class="bt" data-do="fplan">${åpent?'Change team':'Plan next week'}</button></span>`)}${fDyrt(f)}<div class="lg3 fem">${f.lag.map((n,i)=>fKort(A,n,(M[i]?dur(M[i]):'Not played yet')+(f.bud?`, ${en1(fPris(A,n,f.uke,K))} coins`:''),`<b class="fp">${nf(P[i])}${før&&P[i]>før[i]?`<i class="fpl" aria-hidden="true">+${nf(P[i]-før[i])}</i>`:''}</b>`,i?'':'<span class="f2x" title="Captain, counts double">2x</span>',M[i]?'':'usp',fFast(A,f,n,P[i],M[i]))).join('')}${Array.from({length:FEM-f.lag.length},()=>'<div class="ftom tomt"><span class="m">Empty this week</span></div>').join('')}</div></section>`+fKommer(A,f,p)+fUker(f,p,A)];
}
const FDO={
  fplan:()=>{fplan=!fplan;fApen=null;fKap=false;fTomt=false;draw()},
  fvelg:i=>{fKap=false;fApen=fApen&&fApen.i===+i?null:{i:+i,n:''};draw();fFokus()},
  fbytt:n=>{const i=fUtkast(fantasy()).indexOf(n);fKap=false;fApen=fApen?.i===i?null:{i,n};draw();fFokus()},
  fta:n=>{const L=fUtkast(fantasy()),ut=fApen?.n;if(L.includes(n))return;if(ut&&L.includes(ut)){fApen=null;return fSett(L.map(x=>x===ut?n:x))}if(L.length>=FEM)return;if(fApen)fApen=L.length+1<FEM?{i:L.length+1,n:''}:null;fSett([...L,n]);if(fApen)fFokus()},
  fbort:n=>{const L=fUtkast(fantasy()).filter(x=>x!==n);if(fApen)fApen={i:L.length,n:''};fSett(L);if(fApen)fFokus()},
  fkapm:()=>{fApen=null;fKap=!fKap;draw();fKap?document.querySelector('.f2k [aria-pressed=true]')?.focus():$('fkb')?.focus()},
  fkapt:n=>{fKap=false;const L=fUtkast(fantasy());if(L.includes(n))fSett([n,...L.filter(x=>x!==n)]);$('fkb')?.focus()}};
document.addEventListener('click',e=>{if((fApen||fKap)&&e.target.isConnected&&!e.target.closest('.fpv,.f2k')){fApen=null;fKap=false;draw()}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&(fApen||fKap)){e.stopImmediatePropagation();const i=fApen?.i,k=fKap;fApen=null;fKap=false;draw();(k?$('fkb'):document.querySelectorAll('.fpl5')[i]?.querySelector('.fk,.fkv,.ftom'))?.focus()}});
addEventListener('hashchange',()=>{fApen=null;fKap=false});
