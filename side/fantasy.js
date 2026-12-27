/* Challenges: Fantasy. Fem spill hver uke, og kapteinen teller dobbelt. Settes inn foran start.js av build.py. */
// store.fantasy={uke: mandagen som spilles nå, lag:[fem spill, kapteinen først] eller [], neste:[inntil fem], hist:[{u: mandag, L:[spill], p: poeng}]}
const FEM=5;let fplan=false,fTomt=false; // fTomt: alle fem er tatt ut av planen, så den skal ikke vise dagens lag igjen
const fNavn=x=>x.m||x.n,fFinn=(A,n)=>A.find(x=>x.m===n)||A.find(x=>x.n===n);
// Spill som ikke var spilt da de ble valgt, kan få et annet navn når tiden måles. Biblioteket kjenner begge.
const fMin=(A,n,u)=>{const m=fFinn(A,n)?.m;return Math.floor(minutter(n,u,7)+(m&&m!==n?minutter(m,u,7):0)+1e-6)};
// 10 poeng per time, regnet av hele minutter, kapteinen dobbelt, og rundet ned for hvert spill.
const fPoeng=(min,kaptein)=>Math.floor(min*(kaptein?2:1)/6),fSum=(A,L,u)=>add(L.map((n,i)=>fPoeng(fMin(A,n,u),!i)));
const fGyldig=L=>Array.isArray(L)?[...new Set(L.filter(n=>typeof n==='string'&&n))].slice(0,FEM):[];
const fDag=d=>typeof d==='string'&&/^\d{4}-\d\d-\d\d$/.test(d)&&mandag(from(d))===d;
function fantasy(A=bibliotek()){ // gjør opp ukene som er ferdige, én etter én
  const naaU=mandag(Date.now());let f=store.fantasy,endret=false;
  if(!f||!Array.isArray(f.hist)){const L=demo?A.map(fNavn).slice(0,FEM):[];f={uke:demo?pluss(naaU,-49):naaU,lag:L.length===FEM?L:[],neste:[],hist:[]};endret=!demo&&!!store.fantasy}
  // En skadet fil, eller en klokke som har stått feil, skal ikke låse fanen.
  if(!fDag(f.uke)||f.uke>naaU){f.uke=naaU;endret=true}
  f.hist=f.hist.filter(h=>h&&fDag(h.u)&&Array.isArray(h.L)&&Number.isFinite(h.p));f.lag=fGyldig(f.lag);f.neste=fGyldig(f.neste);if(f.lag.length<FEM)f.lag=[];
  while(f.uke<naaU){if(f.lag.length)f.hist.push({u:f.uke,L:f.lag,p:fSum(A,f.lag,f.uke)});if(f.neste.length===FEM){f.lag=f.neste;f.neste=[]}f.uke=pluss(f.uke,7);endret=true}
  store.fantasy=f;if(endret&&loaded)save();return f;
}
// Laget kan byttes til det første av spillene får tid, og aldri etter mandag.
const fApent=(A,f,L=f.lag)=>key(Date.now())===f.uke&&!L.some(n=>fMin(A,n,f.uke)>=1);
const fUtkast=f=>f.neste.length||!f.lag.length||fTomt?f.neste:f.lag;
function fSett(L){const A=bibliotek(),f=fantasy(A);f.neste=L;fTomt=!L.length;if(L.length===FEM&&fApent(A,f)&&fApent(A,f,L)){f.lag=L;f.neste=[]}if(loaded)save();draw()}
const fValg=A=>A.filter(x=>(x.s==='ok'||x.min>=1)&&!(store.skjulte||[]).includes(x.n)).sort(BIBSORT.sist);
const fBilde=(A,n)=>{const x=fFinn(A,n);return x?spillPynt(x):`<span class="bi uten" style="--t:${has(GLYPH,n)?GLYPH[n][1]:farge(n)}">${ico(n,'stor')}</span>`},fIko=(A,n)=>{const x=fFinn(A,n);return x?spillIko(x):ico(n)};
const fKort=(A,n,under,h,x='')=>`<article class="spk">${fBilde(A,n)}${x}<div>${fIko(A,n)}<div><b class="el" title="${esc(vis(n))}">${esc(vis(n))}</b><span class="m el">${under}</span></div>${h}</div></article>`;
function fVelg(A,f){ // siden der laget settes sammen
  const L=fUtkast(f),n=L.length,nå=fApent(A,f)&&fApent(A,f,L),når=f.lag.length&&nå?'Counts as soon as you have five':nå?'Starts today':'Starts on Monday';
  return`<section>${hdr(f.lag.length&&!nå?'Next week’s team':'Pick your team',`${n} of ${FEM} chosen. ${n<FEM&&f.lag.length?`This week’s team plays on until you have ${FEM}.`:'Your captain counts double.'}`,f.lag.length?'<button class="bt" data-do="fplan">Back to this week</button>':`<span class="m">${når}</span>`)}<div class="lg3 fem">${Array.from({length:FEM},(_,i)=>i<n?fKort(A,L[i],i?`<button class="lnk fk" data-do="fkapt" data-id="${esc(L[i])}">Make captain</button>`:'Captain',i?'':'',`<button class="fx" data-do="fbort" data-id="${esc(L[i])}" aria-label="Remove ${esc(vis(L[i]))}">✕</button>`):`<button class="ftom" data-do="fvelg"${i>n?' tabindex="-1"':''}><b>Game ${i+1}</b><span class="m">Choose</span></button>`).join('')}</div></section>`;
}
function fUker(f,p){
  const H=[...f.hist.slice(-7).map(h=>({w:week(from(h.u)),p:h.p})),...(p===null?[]:[{w:week(from(f.uke)),p,na:true}])];
  if(!f.hist.length)return`<section>${hdr('Your weeks','')}<div class="hl ftl"><i class="app ftr">${ic('trophy')}</i><div><b>${f.lag.length?'This is your first week':'Your first week is waiting for a team'}</b><span class="m">After that you play against your own best.</span></div></div></section>`;
  const T=Math.max(1,...H.map(h=>h.p)),b=Math.max(...f.hist.map(h=>h.p)),m=H.findIndex(h=>!h.na&&h.p===b);
  return`<section>${hdr('Your weeks',`Points, last ${H.length} weeks`)}<div class="fuk" style="--n:${H.length}">${H.map((h,i)=>`<div class="${h.na?'na':i===m&&b?'be':''}"><b>${nf(h.p)}</b><i style="height:${Math.max(4,h.p/T*150)}px"></i><span class="m">wk ${h.w}</span></div>`).join('')}</div></section>`;
}
function fantasyside(){
  const under='Pick five games on Monday. Every hour gives points.',A=bibliotek(),f=fantasy(A),V=fValg(A);VIST=new Map(A.map(x=>[x.id,x]));
  if(!f.lag.length&&!f.neste.length&&V.length<FEM)return[under,`<section>${hdr('Pick your team','You need five games to play this.')}${V.map(x=>`<div class="hl">${spillIko(x)}<div><b class="el">${esc(x.n)}</b><span class="m">${spillTimer(x)}</span></div></div>`).join('')}${empty(`Games count when they are installed, or when you have played them. ${V.length?`${FEM-V.length} to go.`:''}`)}</section>`];
  if(!f.lag.length)return[under,fVelg(A,f)+fUker(f,null)];
  const M=f.lag.map(n=>fMin(A,n,f.uke)),P=M.map((m,i)=>fPoeng(m,!i)),p=add(P),best=Math.max(0,...f.hist.map(h=>h.p)),rek=best>0&&p>best,mer=best+1-p,left=6-(new Date().getDay()+6)%7,åpent=fApent(A,f),B=best>0;
  const topp=kpi([['trophy','or','This week',nf(p),'',B?`Your best is ${nf(best)}`:'Your first week with points'],['sparkles','bl','Captain',esc(vis(f.lag[0])),'',`${fl(P[0],'point')}, counts double`],['calendar','li','Left',left?fl(left,'day'):'Last day','','Ends Sunday at midnight'],['trending-up','gr','To beat your best',B?rek?'New best':fl(mer,'point'):'–','',B?rek?`${fl(p-best,'point')} more than before`:`About ${dur(mer*6)} of play`:'Ready after your first week']]);
  if(fplan)return[under,topp+fVelg(A,f)+fUker(f,p)];
  return[under,topp+`<section>${hdr('Your team',åpent?'You can still change it. It locks when you start one of these games.':f.neste.length===FEM?'Locked until Monday. Next week’s team is ready':'Locked until Monday',`<button class="bt" data-do="fplan">${åpent?'Change team':'Plan next week'}</button>`)}<div class="lg3 fem">${f.lag.map((n,i)=>fKort(A,n,i?M[i]?dur(M[i]):'Not played yet':'Captain, double',`<b class="fp">${nf(P[i])}</b>`)).join('')}</div></section>`+fUker(f,p)];
}
const FDO={
  fplan:()=>{fplan=!fplan;fTomt=false;draw()},
  fvelg:()=>{const A=bibliotek(),L=fUtkast(fantasy(A)),V=fValg(A).filter(x=>!L.includes(x.m)&&!L.includes(x.n));box(L.length?'Choose a game':'Choose your captain',V.map(x=>`<button class="hl fvl" data-do="fta" data-id="${esc(fNavn(x))}">${spillIko(x)}<div><b class="el">${esc(x.n)}</b><span class="m">${spillTimer(x)}</span></div></button>`).join('')||empty('Every game you have is on the team already.'))},
  fta:n=>{const L=fUtkast(fantasy());$('dlg').close();if(L.length<FEM&&!L.includes(n))fSett([...L,n])},
  fbort:n=>{const L=fUtkast(fantasy()).filter(x=>x!==n);fSett(L)},
  fkapt:n=>{const L=fUtkast(fantasy());if(L.includes(n))fSett([n,...L.filter(x=>x!==n)])}};
