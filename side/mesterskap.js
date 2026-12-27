/* Mesterskap: fem oppgaver om hvordan du spiller, like for alle spill. Settes inn foran start.js av build.py. */
// store.mester={spill: [dato for hver av de fem oppgavene, eller '']}, store.mesterSett=[spill du har fått beskjed om]. Det som er klart, går aldri tilbake.
const MOPP=['Play 7 days in a row','One session over 3 hours','Four weekends in a row','Play in 6 different months','Come back after 30 days away'];
// Regner bare av det som er målt. En dag teller fra 15 minutter. Dager PC-en ikke ble målt, teller ikke som dager borte.
function mesterRegn(n){
  const idag=key(Date.now()),d=['','','','',''],maan=new Set;let rad=0,sist='',helger=0,helg='',borte=0,vært=false;
  for(const k of Object.keys(store.days).sort()){
    if(k>idag)break;const a=store.days[k].a,m=has(a,n)?a[n]:0;let paa=false;for(const x in a)if(a[x]>=1){paa=true;break}
    if(m<MIN15){if(vært&&paa&&m<1&&k<idag)borte++;continue}
    if(borte>=30)d[4]||=k;borte=0;vært=true;rad=sist&&pluss(sist,1)===k?rad+1:1;sist=k;if(rad>=7)d[0]||=k;
    const u=from(k).getDay();if(u%6===0){const l=u?k:pluss(k,-1);if(l!==helg){helger=helg&&pluss(helg,7)===l?helger+1:1;helg=l;if(helger>=4)d[2]||=k}}
    maan.add(k.slice(0,7));if(maan.size>=6)d[3]||=k;
  }
  let lengst=0;for(const s of store.sess)if(s.n===n&&s.s<=Date.now()){lengst=Math.max(lengst,s.m);if(s.m>=MIN3-.005&&(!d[1]||key(s.s)<d[1]))d[1]=key(s.s)}
  const dag=new Date().getDay(),l=pluss(idag,dag===6?0:-(dag+1)),går=sist&&pluss(sist,1)>=idag?rad:0,hg=helg&&pluss(helg,7)>=l?helger:0;
  const fram=[`${går} of 7, 15 min or more a day`,lengst>=1?`${dur(lengst)} of 3 h`:'Not yet',`${Math.min(3,hg)} of 4`,`${Math.min(5,maan.size)} of 6`,!vært?'Not yet':borte>=30?'Play it again to finish':borte?`${borte} of 30 days`:'Not yet'],andel=[går/7,lengst/MIN3,hg/4,maan.size/6,Math.min(29,borte)/30],b=mByttet(n);
  if(b)[d[b[0]],fram[b[0]],andel[b[0]]]=mBytteRegn(n)[b[1]];return{d,fram,andel,mnd:maan.size};
}
const mesterDatoer=n=>{const L=has(store.mester||{},n)?store.mester[n]:null;return demo?mesterRegn(n).d:L||['','','','','']},mestret=n=>{const L=mesterDatoer(n);return L.every(Boolean)?[...L].sort().at(-1):''};
// Kjøres når det lagres. Første gang regnes alle spill, senere bare dem du har spilt i dag eller i går.
let mesterRegnet='';
function laasMester(){
  if(demo||!loaded&&own)return;const idag=key(Date.now()),N=new Set(mesterRegnet===idag?[idag,pluss(idag,-1)].flatMap(k=>Object.keys(store.days[k]?.a||{})):Object.keys(store.days).flatMap(k=>Object.keys(store.days[k].a)));mesterRegnet=idag;
  for(const n of N){if(catOf(n)!=='Spill'||mestret(n))continue;const L=mesterDatoer(n),ny=mesterRegn(n).d.map((x,i)=>L[i]||x);if(ny.some((x,i)=>x!==L[i]))(store.mester||={})[n]=ny}
}
function renskMester(s){
  const dato=x=>typeof x==='string'&&/^\d{4}-\d\d-\d\d$/.test(x)?x:'';
  if(s.mester!==undefined)s.mester=s.mester&&typeof s.mester==='object'&&!Array.isArray(s.mester)?Object.fromEntries(Object.entries(s.mester).filter(([,L])=>Array.isArray(L)).map(([n,L])=>[n,MOPP.map((_,i)=>dato(L[i]))])):{};
  if(s.mesterSett!==undefined)s.mesterSett=(Array.isArray(s.mesterSett)?s.mesterSett:[]).filter(x=>typeof x==='string');
}
const mesterNavn=(s,g,n)=>{if(has(s.mester||{},g)){const a=s.mester[g],b=has(s.mester,n)?s.mester[n]:[];s.mester[n]=a.map((x,i)=>x&&b[i]?x<b[i]?x:b[i]:x||b[i]||'');delete s.mester[g]}if(Array.isArray(s.mesterSett))s.mesterSett=[...new Set(s.mesterSett.map(x=>x===g?n:x))]};
// Beskjeden kommer når du åpner Cards eller Overview, og aldri mens et spill er foran.
function mesterNytt(){
  if(demo||!own||!loaded||playing()||page!=='samlekort'&&page!=='oversikt'||!$('msg').hidden)return;const S=new Set(store.mesterSett||[]),N=Object.keys(store.mester||{}).filter(n=>!S.has(n)&&mestret(n)&&catOf(n)==='Spill'&&rang(samling().find(x=>x.n===n)?.m||0)!==TOM);
  if(!N.length)return;store.mesterSett=[...S,...N];say(N.length===1?`You mastered ${vis(N[0])}. The card has a star now.`:`You mastered ${fl(N.length,'game')}. The cards have a star now.`);save();
}
function mesterFelt(n){
  const L=mesterDatoer(n),{fram:F,andel:A}=mesterRegn(n),bytt=mByttet(n),k=L.filter(Boolean).length,når=x=>fmt(from(x),{day:'numeric',month:'long',...(x.slice(0,4)===iAar()?{}:{year:'numeric'})});
  return`<section class="mso">${hdr(`${esc(vis(n))} mastery`,k===5?`Mastered on ${når(mestret(n))}`:'Five tasks about how you play, not only how long',`<b class="msb ${k===5?'ja':''}">${k===5?ic('star')+'Mastered':`${k} of 5`}</b>`)}<ul>${MOPP.map((_,i)=>{const t=mOpp(n,i),mnd=i===3&&bytt?.[0]!==3;return`<li class="${L[i]?'ja':''}"${mnd?` data-mmnd="${esc(n)}"`:''}><i>${L[i]?ic('check'):''}</i>${mnd?`<button class="mok" data-do="kvmnd">${t}</button>`:`<b>${t}</b>`}${!L[i]&&!bytt?`<button class="bt mbk" data-do="mbytt" data-id="${esc(JSON.stringify([n,i]))}" aria-haspopup="menu" aria-label="Change the task: ${t}">Change</button>`:''}<span class="m">${L[i]?`Done ${når(L[i])}`:F[i]}</span>${L[i]?'':mStrek(A[i])}</li>`}).join('')}</ul></section>`;
}
