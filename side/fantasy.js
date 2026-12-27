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
function fVelg(A,f){ // siden der laget settes sammen
  const L=fUtkast(f),n=L.length,nå=fApent(A,f)&&fApent(A,f,L),når=f.lag.length&&nå?'Counts as soon as you have five':nå?'Starts today':'Starts on Monday';
  return`<section>${hdr(f.lag.length&&!nå?'Next week’s team':'Pick your team',`${n} of ${FEM} chosen. ${n<FEM&&f.lag.length?`This week’s team plays on until you have ${FEM}.`:'Your captain counts double.'}`,f.lag.length?'<button class="bt" data-do="fplan">Back to this week</button>':`<span class="m">${når}</span>`)}<div class="lg3 fem">${Array.from({length:FEM},(_,i)=>i<n?fKort(A,L[i],`${i?`<button class="lnk fk" data-do="fkapt" data-id="${esc(L[i])}">Make captain</button>`:'Captain'}<button class="lnk fk" data-do="fbytt" data-id="${esc(L[i])}" aria-label="Change ${esc(vis(L[i]))}">Change</button>`,'',`<button class="fx" data-do="fbort" data-id="${esc(L[i])}" aria-label="Remove ${esc(vis(L[i]))}">✕</button>`):`<button class="ftom" data-do="fvelg"${i>n?' tabindex="-1"':''}><b>Game ${i+1}</b><span class="m">Choose</span></button>`).join('')}</div></section>`;
}
// Søylen for en uke, delt i spillene poengene kom fra, og boksen med hele laget.
function fSoyle(A,h,T,venstre){
  const P=fPer(A,h.L,h.u),s=add(P),R=h.L.map((n,i)=>({n,p:P[i],k:!i}));
  return`<i class="fsy" style="height:${Math.max(4,h.p/T*150)}px">${s&&h.p?R.filter(x=>x.p).sort((a,b)=>a.p-b.p).map(x=>`<s style="flex:${x.p};--c:${spillfarge(x.n)}"></s>`).join(''):''}</i><div class="flb ${venstre?'':'vn'}">${[...R].sort((a,b)=>b.p-a.p).map(x=>`<span>${fIko(A,x.n)}<b class="el">${esc(vis(x.n))}</b>${x.k?'<em>Captain</em>':''}<u>${nf(x.p)}</u></span>`).join('')}</div>`;
}
// Hvor du ligger an mot forrige uke på samme ukedag og klokkeslett.
function fMot(A,f,p){
  const h=f.hist.at(-1),u=pluss(f.uke,-7);if(h?.u!==u)return'';const n=new Date,k=key(dayAt(7)),d=dayAt(7),T=+new Date(d.getFullYear(),d.getMonth(),d.getDate(),n.getHours(),n.getMinutes()),x=p-add(fPerTil(A,h.L,u,k,T));
  return`<div class="fmo"><b class="${x>0?'opp':x<0?'ned':''}">${x?`${fl(Math.abs(x),'point')} ${x>0?'ahead':'behind'}`:'Level'}</b><span class="m">Compared with last ${fmt(n,{weekday:'long'})} at this time</span></div>`;
}
let fSist=null,fBytter='';
// Hva spillet ga de fem siste hele ukene, uten kapteinen. Uker før spillet kom inn, står tomme.
function fPleier(A,x,U){
  const N=[x.n,x.m].filter(Boolean);let først='';for(const k of Object.keys(store.days).sort())if(N.some(n=>store.days[k].a?.[n]>=1)){først=k;break}
  const V=U.map(u=>først&&pluss(u,6)>=først?fPoeng(fMin(A,fNavn(x),u),false):null);return V.filter(v=>v!==null).length<2?'<span class="m ftt">Too early to say</span>':V.map((v,i)=>`<u class="${i===4?'ny':''}">${v===null?'–':nf(v)}</u>`).join('');
}
function fUker(f,p,A,mot=''){
  const H=[...f.hist.slice(-7).map(h=>({w:week(from(h.u)),p:h.p,u:h.u,L:h.L})),...(p===null?[]:[{w:week(from(f.uke)),p,na:true,u:f.uke,L:f.lag}])];
  if(!f.hist.length)return`<section>${hdr('Your weeks','')}<div class="hl ftl"><i class="app ftr">${ic('trophy')}</i><div><b>${f.lag.length?'This is your first week':'Your first week is waiting for a team'}</b><span class="m">After that you play against your own best.</span></div></div></section>`;
  const T=Math.max(1,...H.map(h=>h.p)),b=Math.max(...f.hist.map(h=>h.p)),m=H.findIndex(h=>!h.na&&h.p===b);
  return`<section>${hdr('Your weeks',`Points, last ${H.length} weeks`,mot)}<div class="fuk" style="--n:${H.length}">${H.map((h,i)=>`<div class="${h.na?'na':i===m&&b?'be':''}" tabindex="0" aria-label="Week ${h.w}, ${fl(h.p,'point')}"><b>${nf(h.p)}</b>${fSoyle(A,h,T,i<H.length/2)}<span class="m">wk ${h.w}</span></div>`).join('')}</div></section>`;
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
  fplan:()=>{fplan=!fplan;fTomt=false;draw()},
  fvelg:(ut)=>{fBytter=ut||'';const A=bibliotek(),L=fUtkast(fantasy(A)),denne=mandag(Date.now()),U=[5,4,3,2,1].map(i=>pluss(denne,-7*i)),V=fValg(A).filter(x=>!L.includes(x.m)&&!L.includes(x.n));box(fBytter?`Instead of ${vis(fBytter)}`:L.length?'Choose a game':'Choose your captain',V.length?`<div class="fvh m"><span>Points it usually gives</span>${U.map(u=>`<u>wk ${week(from(u))}</u>`).join('')}<i></i></div>`+V.map(x=>`<button class="hl fvl" data-do="fta" data-id="${esc(fNavn(x))}">${spillIko(x)}<div><b class="el">${esc(x.n)}</b><span class="m">${spillTimer(x)}</span></div>${fPleier(A,x,U)}<i class="bt liten ikon">${ic('plus')}</i></button>`).join(''):''||empty('Every game you have is on the team already.'))},
  fbytt:n=>FDO.fvelg(n),
  fta:n=>{const L=fUtkast(fantasy());$('dlg').close();if(fBytter&&L.includes(fBytter)&&!L.includes(n))return fSett(L.map(x=>x===fBytter?n:x));if(L.length<FEM&&!L.includes(n))fSett([...L,n])},
  fbort:n=>{const L=fUtkast(fantasy()).filter(x=>x!==n);fSett(L)},
  fkapt:n=>{const L=fUtkast(fantasy());if(L.includes(n))fSett([n,...L.filter(x=>x!==n)])}};
