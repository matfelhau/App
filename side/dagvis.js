/* Your day: time for time eller lagt sammen, hva dagen måles mot, håndtaket som går tilbake i dagen, den lengste tida uten pause, det som skjedde, og plassen i måneden. Settes inn foran start.js av build.py. */
// dagForm er '' eller en av visningene i dagFormer. dagMot er 'v' (det vanlige), 'i' (dagen før), 'u' (samme ukedag uka før), 'l' (den lengste i måneden) eller en dag. En valgt dag huskes ikke til neste gang.
let dagForm='',dagMot='v',dagTil=-1,kalMot=false;try{dagForm=(v=>['sum','dogn','minutt','like','lop','bilde'].includes(v)?v:'')(localStorage.getItem('altmulig-dagform'));const m=localStorage.getItem('altmulig-dagmot');if(['v','i','u','l'].includes(m))dagMot=m}catch{}
const dagSum=T=>{let s=0;return T.map(x=>s+=x)};
/* ---------- Hva dagen måles mot ---------- */
const mndDager=k=>{const d=dayAt(k),n=d.getDate(),siste=new Date(d.getFullYear(),d.getMonth()+1,0).getDate(),R=[];for(let i=n-siste;i<n;i++){const b=k+i;if(b>=0&&b<=age()&&mins(b)>=1)R.push(b)}return R};
function motDag(k,v){
  const d=v==='i'?k+1:v==='u'?k+7:v==='l'?mndDager(k).filter(b=>b!==k).sort((a,b)=>mins(b)-mins(a))[0]:/^\d{4}-/.test(v)?-until(v):-1;return d!==k&&d>=0&&d<=age()&&mins(d)>=1?d:-1;
}
const motNavn=(k,v,d)=>v==='v'?`A usual ${ukedag(k)}`:v==='i'?k?fmt(dayAt(d),{weekday:'long'})+' before':'Yesterday':v==='u'?`Last ${ukedag(k)}`.replace(/^Last/,k?'The':'Last')+(k?' before':''):v==='l'?`Longest in ${fmt(dayAt(k),{month:'long'})}`:fmt(dayAt(d),{day:'numeric',month:'long'});
// Finnes ikke det du har valgt for denne dagen, brukes det vanlige.
function motTimer(k,c){const d=dagMot==='v'?-1:motDag(k,dagMot),T=d>=0&&timerFor(d,c);return T?{v:dagMot,T,navn:motNavn(k,dagMot,d)}:(V=>V&&{v:'v',T:V,navn:motNavn(k,'v')})(vanligDag(k,c))}
function motMeny(e){
  const k=dagK(),c=filt&&kjentTime(k)?filt:'',f=c?'c:'+c:'',r=e.getBoundingClientRect(),nå=motTimer(k,c)?.v,V=vanligDag(k,c),sett=v=>{dagMot=v;if(v.length===1)try{localStorage.setItem('altmulig-dagmot',v)}catch{}draw();document.querySelector('[data-do=dagmot]')?.focus({preventScroll:true})};
  meny([...(V?[['v',motNavn(k,'v'),add(V)]]:[]),...['i','u','l'].map(v=>[v,motDag(k,v)]).filter(([,d])=>d>=0&&timerFor(d,c)).map(([v,d])=>[v,motNavn(k,v,d),mins(d,f)])].map(([v,t,m])=>['',t,()=>sett(v),{h:dur(m),valgt:v===nå}]).concat([null,['calendar','Pick a day',()=>{kalMot=true;kal=key(dayAt(k)).slice(0,7);draw()}]]),r.left,r.bottom+4);
}
const dagLeg=(k,V)=>V||dgFest()?`<p class="lg2"><span><i></i>${k?fmt(dayAt(k),SH):'Today'}</span>${V?`<button data-do="dagmot" aria-haspopup="menu" aria-label="Compare with, ${esc(V.navn)}"><i></i>${esc(V.navn)}${ic('chevron-down')}</button>`:''}${festLeg(k)}</p>`:'';
/* ---------- Lengst uten pause ---------- */
// store.pc er bitene PC-en var i bruk. Fra store.pcti er en pause på ti minutter nok til å dele dem, og eldre dager har ikke dette.
function lengstStrekk(k){
  if(!store.pcti||key(dayAt(k))<=store.pcti)return null;const a=+dayAt(k),b=Math.min(+dayAt(k-1),Date.now());let L=null;
  for(const[x,y]of store.pc||[]){const s=Math.max(a,x),e=Math.min(b,y);if(e-s>=36e5&&(!L||e-s>L[1]-L[0]))L=[s,e]}return L;
}
// Når du satte deg i dag. En pause på tre timer skiller, ikke midnatt. Svaret er null når det ikke er kjent, ellers {t: tidspunktet} eller {t, natt: true} når PC-en har vært i bruk siden i går. t er 0 når det er over et døgn siden.
function satteDeg(){
  const m=+dayAt(0),nå=Date.now(),K=[];for(const[a,b]of(store.pc||[]).filter(x=>Array.isArray(x)&&x[1]>=x[0]).sort((x,y)=>x[0]-y[0])){const s=K.at(-1);if(s&&a-s[1]<108e5)s[1]=Math.max(s[1],b);else K.push([a,b])}
  const i=K.find(([a])=>a>=m);if(i)return{t:i[0]};const s=K.at(-1);if(!s||s[1]<=m)return null;return{natt:true,t:nå-s[0]<=864e5&&s[0]>=+dayAt(1)&&nå-s[1]<108e5?s[0]:0};
}
// Teksten under Your day. ellers er klokkeslettet å bruke når du satte deg i dag, fra timene som vises.
function satteDegTekst(ellers){const s=satteDeg();return s?.natt?s.t?`On since ${klok(s.t)} yesterday`:'':`You started around ${ellers(s?.t||0)}`}
/* ---------- Det som skjedde ---------- */
// Ny ramme, ny rekord og nytt spill, på klokkeslettet økta sluttet eller begynte. Ligger de tett, blir de én prikk.
const DAGHN=new Map;
function dagHendelser(k){
  const a=+dayAt(k),b=+dayAt(k-1),R=[],SK=skjulteNavn();for(const x of gameSess()){if(x.e<=a||x.s>=b||x.m<1||SK.has(likt(x.n)))continue;const id=x.n+x.s+'|'+Math.round(x.m);let H=DAGHN.get(id);
    if(!H){H=[];const N=nyttIOkta(x),n=esc(vis(x.n));if(!N.E.length&&foer(x.n)<1&&!Object.keys(store.days).some(d=>d<key(x.s)&&store.days[d].a[x.n]>=1))H.push([x.s,`First time in ${n}`]);if(N.ramme)H.push([x.e,`${n} is now ${N.ramme[0].toLowerCase()}`]);if(N.rekord)H.push([x.e,`Longest session in ${n}, ${dur(x.m)}`]);if(DAGHN.size>300)DAGHN.clear();DAGHN.set(id,H)}
    for(const[t,s]of H)if(t>=a&&t<b)R.push({t,L:[[t,s,x.n]]})}
  if(!filt)for(const[t,n]of dmStopp(k))R.push({t,L:[[t,`The mouse got to ${esc(n)}`,'']]});
  R.sort((x,y)=>x.t-y.t);for(let v=9e5;R.length>1;){let i=-1,m=Infinity;for(let j=1;j<R.length;j++)if(R[j].t-R[j-1].t<m){m=R[j].t-R[j-1].t;i=j}if(m>=v&&R.length<=5)break;R[i-1].L.push(...R[i].L);R.splice(i,1)}
  return R;
}
/* ---------- Laget over kurven ---------- */
// P gjør en time på dagen om til plass bortover, og hoyde gir høyden på kurven der.
function dagEkstra(k,B,f,Y,P,kl){
  const n=B.length-1,y=m=>100-m/Y*100,K=B.map((q,i)=>[q.px??i/n*100,y(q.py??q.m)]).filter((_,i)=>!B[i].no&&!B[i].kort),hoyde=p=>{const j=K.findIndex(q=>q[0]>=p);if(j<1)return(K[j]||K.at(-1))[1];const[a,b]=[K[j-1],K[j]];return a[1]+(b[1]-a[1])*(p-a[0])/(b[0]-a[0]||1)};let h='';
  const s=dagForm!=='sum'&&!filt&&lengstStrekk(k);if(s){const a=P(kl(s[0])),b=P(kl(s[1]));if(b-a>1)h+=`<svg class="strk" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><clipPath id="strkk"><rect x="${a}" y="-10" width="${b-a}" height="120"/></clipPath><g clip-path="url(#strkk)">${toBiter(curve(K),B.some(q=>q.stip)&&'stip')}</g></svg>`}
  h+=dagHendelser(k).map((e,i)=>{const p=P(kl(e.t));return`<button class="hnd" data-hnd="${i}" style="left:${p}%;top:${hoyde(p)}%" aria-label="${esc(e.L.map(x=>`${klok(x[0])}, ${x[1]}`).join('. '))}"></button>`}).join('');
  if(kjentTime(k)&&!dagForm&&!dagStykke){const siste=k?f+n+1:new Date().getHours()+1,v=dagTil<0?siste:Math.min(dagTil,siste),p=dagTil<0?100:P(v);
    h+=(dagTil<0?'':`<div class="dht" style="left:${p}%"></div><i class="dhs" style="left:${p}%"></i><span class="naat dhn ${p<8?'v':p>92?'h':''}" style="left:${p}%;top:0">${p2(v%24)}:00</span>`)+`<button class="dhd" role="slider" aria-label="Go back in the day" aria-valuemin="${f+1}" aria-valuemax="${siste}" aria-valuenow="${v}" aria-valuetext="${dagTil<0?'Now':p2(v%24)+':00'}" ${dagTil<0?'data-tip="Drag to go back in the day" ':''}style="left:${p}%">${ic('grip')}</button>`}
  return h;
}
/* ---------- Håndtaket ---------- */
// Det går time for time. dagTil er klokkeslettet det står på, eller -1 når hele dagen vises.
const dagTilT=T=>T&&add(T.slice(0,dagTil)),dagTilProg=k=>new Map(progTimer(k).map(([n,o])=>[n,add(Array.from({length:dagTil},(_,i)=>o[i]||0))]).filter(x=>x[1]>0));
const dagNull=()=>{dagTil=-1;dagStykke=null};
function dagSett(v){const e=document.querySelector('.dhd');if(!e)return;const a=+e.getAttribute('aria-valuemin'),b=+e.getAttribute('aria-valuemax'),ny=v>=b?-1:Math.max(a,v);if(ny===dagTil)return;dagTil=ny;timeV=-1;draw()}
let dagDrar=false;
document.addEventListener('pointerdown',e=>{if(!e.target.closest?.('.dhd'))return;e.preventDefault();dagDrar=true;tip.hidden=true;document.body.classList.add('dhdra')});
addEventListener('pointermove',e=>{if(!dagDrar)return;const p=document.querySelector('.dgr #plot'),h=p?.querySelector('.dhd');if(!h)return;const r=p.getBoundingClientRect(),n=p.querySelectorAll('.col').length-1,f=+h.getAttribute('aria-valuemin')-1;dagSett(Math.round((e.clientX-r.left)/r.width*n+.5)+f)});
for(const t of['pointerup','pointercancel','blur'])addEventListener(t,()=>{if(!dagDrar)return;dagDrar=false;document.body.classList.remove('dhdra');document.querySelector('.dhd')?.focus({preventScroll:true})});
document.addEventListener('keydown',e=>{
  if(e.target.classList?.contains('dhd')){const d={ArrowLeft:-1,ArrowDown:-1,ArrowRight:1,ArrowUp:1}[e.key];if(d||e.key==='Home'||e.key==='End'){e.preventDefault();dagSett(e.key==='Home'?0:e.key==='End'?99:+e.target.getAttribute('aria-valuenow')+d);document.querySelector('.dhd')?.focus({preventScroll:true});return}}
  if(e.key==='Escape'&&dagTil>=0&&page==='oversikt'&&!$('dlg').open&&!$('sf').contains(e.target)&&!kal){dagNull();draw()}
});
addEventListener('hashchange',dagNull);
/* ---------- Plassen i måneden ---------- */
// Dagene i måneden etter tid. En dag som pågår, teller med det den har til nå.
function dagPlass(f,k=0){const L=mndDager(k).map(b=>[b,mins(b,f)]).filter(x=>x[1]>=1).sort((a,b)=>Math.round(b[1])-Math.round(a[1])||b[0]-a[0]),i=L.findIndex(x=>x[0]===k);return i<0||L.length<5?null:{i,L,p:1+L.filter(x=>Math.round(x[1])>Math.round(L[i][1])).length}}
const plassTekst=(p,hva='day')=>p===1?`Longest ${hva} this month`:`${plass(p)} longest ${hva} this month`;
function plassTitt(f){const P=dagPlass(f);if(!P)return'';const a=Math.max(0,Math.min(P.i-1,P.L.length-3));return TTHR+`<h6>${plassTekst(P.p)}</h6>`+P.L.slice(a,a+3).map(([b,m])=>`<div class="ttr ${b?'':'jeg'}"><span>${1+P.L.filter(x=>Math.round(x[1])>Math.round(m)).length}. ${b?fmt(dayAt(b),{weekday:'long',day:'numeric'}):'Today'}</span><b>${dur(m)}</b></div>`).join('')}
TITT.unshift(['.hnd',0,e=>{const H=dagHendelser(dagK())[+e.dataset.hnd];return H?H.L.map(([t,s,n])=>`<div class="ttr">${n?ico(n):`<i class="app dmk">${ic('map-pin')}</i>`}<span>${s}</span><b>${klok(t)}</b></div>`).join(''):''},e=>'hnd'+e.dataset.hnd]);
document.addEventListener('change',e=>{if(e.target.id!=='dagform')return;dagForm=e.target.value;dagNull();try{localStorage.setItem('altmulig-dagform',dagForm)}catch{}draw();$('dagform')?.focus({preventScroll:true})});
const DVDO={dagmot:()=>motMeny(document.querySelector('[data-do=dagmot]')),dagnaa:()=>{dagNull();draw()}};
