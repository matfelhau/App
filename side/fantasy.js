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
  f.hist=f.hist.filter(h=>h&&fDag(h.u)&&Array.isArray(h.L)&&Number.isFinite(h.p));f.lag=fGyldig(f.lag);f.neste=fGyldig(f.neste);if(f.lag.length<FEM-1)f.lag=[]; // fire igjen: to av spillene er slått sammen
  while(f.uke<naaU){if(f.lag.length)f.hist.push({u:f.uke,L:f.lag,p:fSum(A,f.lag,f.uke)});if(f.neste.length===FEM){f.lag=f.neste;f.neste=[]}f.uke=pluss(f.uke,7);endret=true}
  store.fantasy=f;if(endret&&loaded)save();return f;
}
// Laget kan byttes til det første av spillene får tid, og aldri etter mandag.
const fApent=(A,f,L=f.lag)=>key(Date.now())===f.uke&&!L.some(n=>fMin(A,n,f.uke)>=1);
const fUtkast=f=>f.neste.length||!f.lag.length||fTomt?f.neste:f.lag;
function fSett(L){const A=bibliotek(),f=fantasy(A);f.neste=L;fTomt=!L.length;if(L.length===FEM&&fApent(A,f)&&fApent(A,f,L)){f.lag=L;f.neste=[]}if(loaded)save();draw()}
const fValg=A=>A.filter(x=>(x.s==='ok'||x.min>=1)&&!(store.skjulte||[]).includes(x.n)).sort(BIBSORT.sist);
const fBilde=(A,n)=>{const x=fFinn(A,n);return x?spillPynt(x):`<span class="bi uten" style="--t:${has(GLYPH,n)?GLYPH[n][1]:farge(n)}">${ico(n,'stor')}</span>`},fIko=(A,n)=>{const x=fFinn(A,n);return x?spillIko(x):ico(n)};
// Minuttene fram til et klokkeslett den dagen, i uka u. Brukes til å skille ut i dag, og til samme tid forrige uke.
const fMinTil=(A,n,u,k,T)=>{const m=fFinn(A,n)?.m,N=m&&m!==n?[n,m]:[n],d=Math.round((from(k)-from(u))/864e5);return Math.floor(add(N.map(x=>minutter(x,u,d)+(T?dagBit(x,k)(T):0)))+1e-6)},fPerTil=(A,L,u,k,T)=>L.map((n,i)=>fPoeng(fMinTil(A,n,u,k,T),!i));
const fKort=(A,n,under,h,x='',kl='')=>`<article class="spk ${kl}">${fBilde(A,n)}${x}<div>${fIko(A,n)}<div><b class="el" title="${esc(vis(n))}">${esc(vis(n))}</b><span class="m el">${under}</span></div>${h}</div></article>`;
// Spill fra Up next som kan fylle de ledige plassene. Skjulte spill, og spill som ikke er ute ennå, er ikke med.
const fKo=(A,L)=>{const V=new Set;return(store.ko||[]).map(n=>medNavn(n,A)).filter(x=>{const n=fNavn(x),i=(store.slipp||[]).find(s=>likt(s.n)===likt(x.n));if(V.has(n)||L.includes(x.n)||L.includes(x.m)||(store.skjulte||[]).includes(x.n)||catOf(n)===HIDE||i&&!erUte(i))return false;V.add(n);return true})};
// fApen er den åpne listen: {i: plassen den står ved, n: spillet som skal byttes ut, eller tom}. fKap er menyen på kapteinsmerket.
let fApen=null,fKap=false;
function fVelg(A,f){ // siden der laget settes sammen
  const L=fUtkast(f),n=L.length,nå=fApent(A,f)&&fApent(A,f,L),når=nå&&!f.lag.length?'Starts today':nå?'Counts as soon as you have five':'Starts on Monday',m=pluss(f.uke,7),neste=f.lag.length&&!nå,Q=fKo(A,L);
  const under=n<FEM?`${n} of ${FEM} chosen. ${f.lag.length?`This week’s team plays on until you have ${FEM}.`:'Your captain counts double.'}`:neste?`${fmt(from(m),dMnd)} to ${fmt(from(pluss(m,6)),dMnd)}. ${f.neste.length?'Saved as you change it.':'Filled in from this week, saved as you change it.'}`:'Your captain counts double.';
  const merke=n?`<span class="kalw f2k"><button class="f2x" data-do="fkapm" id="fkb" aria-expanded="${fKap}" aria-label="Captain, counts double. Change captain" title="Change captain">2x${ic('chevron-down')}</button>${fKap?`<span class="kal meny" role="group" aria-label="Captain">${L.map((n,i)=>`<button data-do="fkapt" data-id="${esc(n)}" aria-pressed="${!i}">${fIko(A,n)}<span class="el">${esc(vis(n))}</span>${i?'':ic('check')}</button>`).join('')}</span>`:''}</span>`:'';
  const plass=i=>{
    if(i<n)return fKort(A,L[i],`<button class="lnk fk" data-do="fbytt" data-id="${esc(L[i])}" aria-label="Change ${esc(vis(L[i]))}" aria-expanded="${fApen?.i===i}">Change</button>`,'',i?'':merke);
    const q=Q[i-n];if(q){VIST.set(q.id,q);return fKort(A,fNavn(q),'In Up next',`<button class="bt liten ikon" data-do="fta" data-id="${esc(fNavn(q))}" aria-label="Add ${esc(q.n)}" title="Add">${ic('plus')}</button>`,`<button class="fkv" data-do="fvelg" data-id="${i}" aria-label="Choose another game" title="Choose another game"></button>`,'kof')}
    return`<button class="ftom" data-do="fvelg" data-id="${i}"><b>Game ${i+1}</b><span class="m">Choose</span></button>`};
  return`<section class="fvs">${hdr(neste?'Next week’s team':'Pick your team',under,f.lag.length?'<button class="bt" data-do="fplan">Back to this week</button>':`<span class="m">${når}</span>`)}<div class="lg3 fem">${Array.from({length:FEM},(_,i)=>`<div class="fpl5">${plass(i)}${fApen?.i===i?fListe(A,L,i):''}</div>`).join('')}</div></section>`;
}
// Listen der et spill velges, med det spillene ga de fem siste ukene. Haken tar et spill ut av laget.
function fListe(A,L,i){
  const denne=mandag(Date.now()),U=[5,4,3,2,1].map(i=>pluss(denne,-7*i)),V=fValg(A),inne=x=>L.find(n=>n===x.m||n===x.n);for(const n of L)if(!V.some(x=>inne(x)===n)){const x=fFinn(A,n);V.push(x||medNavn(n,A))}
  V.sort((a,b)=>!!inne(b)-!!inne(a));return`<div class="kal fpv ${i>2?'h':i===2?'mi':''}" role="group" aria-label="Pick a game"><div class="fvh m"><b>${fApen.n?`Instead of ${esc(vis(fApen.n))}`:L.length?'Pick a game':'Pick your captain'}</b>${U.map(u=>`<u>wk ${week(from(u))}</u>`).join('')}<i></i></div><div class="fvr">${V.map(x=>{const n=inne(x);return`<button class="fvl" data-do="${n?'fbort':'fta'}" data-id="${esc(n||fNavn(x))}" aria-pressed="${!!n}" title="${n?'Take it off the team':'Add'}">${fIko(A,n||fNavn(x))}<b class="el">${esc(vis(x.n))}</b>${fPleier(A,x,U)}<i>${ic(n?'check':'plus')}</i></button>`}).join('')}</div></div>`;
}
// Søylen for en uke, delt i spillene poengene kom fra, og boksen med hele laget. nr er plassen blant alle ukene, når det er minst tre.
function fSoyle(A,h,T,venstre,nr,av){
  const P=fPer(A,h.L,h.u),s=add(P),R=h.L.map((n,i)=>({n,p:P[i],k:!i})),høy=Math.max(4,h.p/T*150);
  return`<i class="fsy" style="height:${høy}px">${s&&h.p?R.filter(x=>x.p).sort((a,b)=>a.p-b.p).map(x=>`<s style="flex:${x.p};--c:${spillfarge(x.n)}"></s>`).join(''):''}${nr&&høy>=24?`<em>${plass(nr)}</em>`:''}</i><div class="flb ${venstre?'':'vn'}"><h6>Week ${h.w}${nr?`<span class="m">${nr===1?'Best':`${plass(nr)} best`} of ${nf(av)}</span>`:''}</h6>${[...R].sort((a,b)=>b.p-a.p).map(x=>`<span class="${x.p?'':'nul'}">${fIko(A,x.n)}<b class="el">${esc(vis(x.n))}</b>${x.k?'<em class="f2x">2x</em>':''}<u>${nf(x.p)}</u></span>`).join('')}</div>`;
}
// Hvor du ligger an mot forrige uke på samme ukedag og klokkeslett.
const fSammeTid=(A,h)=>{const n=new Date,d=dayAt(7),T=+new Date(d.getFullYear(),d.getMonth(),d.getDate(),n.getHours(),n.getMinutes());return add(fPerTil(A,h.L,h.u,key(d),T))};
function fMot(A,f,p){
  const h=f.hist.at(-1),u=pluss(f.uke,-7);if(h?.u!==u)return'';const n=new Date,x=p-fSammeTid(A,h);
  return`<div class="fmo"><b class="${x>0?'opp':x<0?'ned':''}">${x?`${fl(Math.abs(x),'point')} ${x>0?'ahead':'behind'}`:'Level'}</b><span class="m">Compared with last ${fmt(n,{weekday:'long'})} at this time</span></div>`;
}
let fSist=null;
// Hva spillet ga de fem siste hele ukene, uten kapteinen. Uker før spillet kom inn, står tomme.
function fPleier(A,x,U){
  const N=[x.n,x.m].filter(Boolean);let først='';for(const k of Object.keys(store.days).sort())if(N.some(n=>store.days[k].a?.[n]>=1)){først=k;break}
  const V=U.map(u=>først&&pluss(u,6)>=først?fPoeng(fMin(A,fNavn(x),u),false):null);return V.filter(v=>v!==null).length<2?'<span class="m ftt">Too early to say</span>':V.map((v,i)=>`<u class="${i===4?'si':''}">${v===null?'–':nf(v)}</u>`).join('');
}
function fUker(f,p,A,mot=''){
  const H=[...f.hist.slice(-7).map(h=>({w:week(from(h.u)),p:h.p,u:h.u,L:h.L})),...(p===null?[]:[{w:week(from(f.uke)),p,na:true,u:f.uke,L:f.lag}])];
  if(!f.hist.length)return`<section>${hdr('Your weeks','')}<div class="hl ftl"><i class="app ftr">${ic('trophy')}</i><div><b>${f.lag.length?'This is your first week':'Your first week is waiting for a team'}</b><span class="m">After that you play against your own best.</span></div></div></section>`;
  const T=Math.max(1,...H.map(h=>h.p)),alle=[...f.hist.map(h=>h.p),...(p===null?[]:[p])],nr=h=>alle.length>2&&h.p?1+alle.filter(v=>v>h.p).length:0;
  return`<section>${hdr('Your weeks',`Points, last ${H.length} weeks`,mot)}<div class="fuk" style="--n:${H.length}">${H.map((h,i)=>`<div class="${h.na?'na':''}" tabindex="0" aria-label="Week ${h.w}, ${fl(h.p,'point')}"><b>${nf(h.p)}</b>${fSoyle(A,h,T,i<H.length/2,nr(h),alle.length)}<span class="m">wk ${h.w}</span></div>`).join('')}</div></section>`;
}
function fantasyside(){
  const under='Pick five games on Monday. Every hour gives points.',A=bibliotek(),f=fantasy(A),V=fValg(A);VIST=new Map(A.map(x=>[x.id,x]));
  if(!f.lag.length&&!f.neste.length&&V.length<FEM)return[under,`<section>${hdr('Pick your team','You need five games to play this.')}${V.map(x=>`<div class="hl">${spillIko(x)}<div><b class="el">${esc(x.n)}</b><span class="m">${spillTimer(x)}</span></div></div>`).join('')}${empty(`Games count when they are installed, or when you have played them. ${V.length?`${FEM-V.length} to go.`:''}`)}</section>`];
  if(!f.lag.length)return[under,fVelg(A,f)+fUker(f,null,A)];
  const M=f.lag.map(n=>fMin(A,n,f.uke)),P=M.map((m,i)=>fPoeng(m,!i)),p=add(P),idag=p-add(fPerTil(A,f.lag,f.uke,key(Date.now()),0)),best=Math.max(0,...f.hist.map(h=>h.p)),rek=best>0&&p>best,mer=best+1-p,left=6-(new Date().getDay()+6)%7,åpent=fApent(A,f),B=best>0;
  const topp=kpi([['trophy','or','This week',nf(p),idag>0?`<span class="d up">+${nf(idag)} today</span>`:'',B?`Your best is ${nf(best)}`:'Your first week with points'],['sparkles','bl','Captain',esc(vis(f.lag[0])),'',`${fl(P[0],'point')}, counts double`],['calendar','li','Left',left?fl(left,'day'):'Last day','','Ends Sunday at midnight'],['trending-up','gr','To beat your best',B?rek?'New best':fl(mer,'point'):'–','',B?rek?`${fl(p-best,'point')} more than before`:`About ${dur(mer*6)} of play`:'Ready after your first week']]);
  // Poeng som er kommet siden siden sist ble tegnet, stiger opp fra spillet.
  const før=fSist?.k===f.uke+f.lag.join('\n')&&Date.now()-fSist.t<2e4?fSist.P:null;fSist={k:f.uke+f.lag.join('\n'),P,t:Date.now()};
  if(fplan)return[under,topp+fVelg(A,f)+fUker(f,p,A)];
  return[under,topp+`<section>${hdr('Your team',åpent?'You can still change it. It locks when you start one of these games.':f.neste.length===FEM?'Locked until Monday. Next week’s team is ready':'Locked until Monday',`<button class="bt" data-do="fplan">${åpent?'Change team':'Plan next week'}</button>`)}<div class="lg3 fem">${f.lag.map((n,i)=>fKort(A,n,M[i]?dur(M[i]):'Not played yet',`<b class="fp">${nf(P[i])}${før&&P[i]>før[i]?`<i class="fpl" aria-hidden="true">+${nf(P[i]-før[i])}</i>`:''}</b>`,i?'':'<span class="f2x" title="Captain, counts double">2x</span>',M[i]?'':'usp')).join('')}</div></section>`+fUker(f,p,A,fMot(A,f,p))];
}
const FDO={
  fplan:()=>{fplan=!fplan;fApen=null;fKap=false;fTomt=false;draw()},
  fvelg:i=>{fKap=false;fApen=fApen&&fApen.i===+i?null:{i:+i,n:''};draw();document.querySelector('.fpv .fvl')?.focus()},
  fbytt:n=>{const i=fUtkast(fantasy()).indexOf(n);fKap=false;fApen=fApen?.i===i?null:{i,n};draw();document.querySelector('.fpv .fvl')?.focus()},
  fta:n=>{const L=fUtkast(fantasy()),ut=fApen?.n;if(L.includes(n))return;if(ut&&L.includes(ut)){fApen=null;return fSett(L.map(x=>x===ut?n:x))}if(L.length>=FEM)return;if(fApen)fApen=L.length+1<FEM?{i:L.length+1,n:''}:null;fSett([...L,n])},
  fbort:n=>{const L=fUtkast(fantasy()).filter(x=>x!==n);if(fApen)fApen={i:L.length,n:''};fSett(L)},
  fkapm:()=>{fApen=null;fKap=!fKap;draw();fKap?document.querySelector('.f2k [aria-pressed=true]')?.focus():$('fkb')?.focus()},
  fkapt:n=>{fKap=false;const L=fUtkast(fantasy());if(L.includes(n))fSett([n,...L.filter(x=>x!==n)]);$('fkb')?.focus()}};
document.addEventListener('click',e=>{if((fApen||fKap)&&e.target.isConnected&&!e.target.closest('.fpv,.f2k')){fApen=null;fKap=false;draw()}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&(fApen||fKap)){e.stopImmediatePropagation();const i=fApen?.i,k=fKap;fApen=null;fKap=false;draw();(k?$('fkb'):document.querySelectorAll('.fpl5')[i]?.querySelector('.fk,.fkv,.ftom'))?.focus()}});
addEventListener('hashchange',()=>{fApen=null;fKap=false});
