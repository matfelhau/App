/* Sessions: én linje per dag, samlet i uker under samme klokke, og en kurve med måneder å hoppe til. Settes inn foran app.js av build.py. */
// apen er dagen som er foldet ut, valgteS spillene som vises (tom er alle), delV delen av døgnet, og ukevis viser én linje for hver uke.
let apen=null,valgteS=[],gApen=false,delV='',ukevis=false;
const DELER=[['','All day'],['0','Night'],['6','Morning'],['12','Afternoon'],['18','Evening']];
// Minuttene av økta i den valgte delen av døgnet. De fire delene blir til sammen hele økta.
function delMin(x,til=Infinity){
  if(!delV&&x.e<=til)return x.m;let s=0;const L=Math.max(1,x.e-x.s),F=+(delV||0);
  for(let d=from(key(x.s));+d<Math.min(x.e,til);d=new Date(d.getFullYear(),d.getMonth(),d.getDate()+1)){const t=h=>+new Date(d.getFullYear(),d.getMonth(),d.getDate(),h);s+=Math.max(0,Math.min(x.e,til,t(delV?F+6:24))-Math.max(x.s,t(F)))}
  return s/L*x.m;
}
const delSum=L=>add(L.map(x=>delMin(x)));
// Timene til hvert spill, mest først.
const perSpill=L=>{const M=new Map;for(const x of L)M.set(x.n,(M.get(x.n)||0)+delMin(x));return rank(M).filter(x=>x[1]>=.5)};
const ukeSpenn=u=>{const m=from(u),s=from(pluss(u,6));return`${fmt(m,m.getMonth()===s.getMonth()?{day:'numeric'}:SH)}–${fmt(s,{day:'numeric',month:m.getMonth()===s.getMonth()?'long':'short',...(s.getFullYear()===new Date().getFullYear()?{}:{year:'numeric'})})}`};
const ukeTittel=u=>{const d=dagerSiden(u);return d<7?'This week':d<14?'Last week':ukeSpenn(u)};
// Den vanlige uka: snittet av de åtte ukene før, når minst fire av dem er målt. Den aller første teller bare hvis den er hel. Uka som pågår, måles mot like mange dager og timer. A er alle øktene for de valgte spillene.
function motVanlig(u,A){
  const M=new Set(Object.keys(store.days).filter(k=>add(Object.values(store.days[k].a))>=1).map(k=>mandag(+from(k)))),F=forsteUke(),f=Object.keys(store.days).sort()[0],hel=F===f?F:pluss(F,7),U=[1,2,3,4,5,6,7,8].map(i=>pluss(u,-7*i)).filter(k=>F&&k>=hel&&M.has(k));if(U.length<4)return'';
  const nå=dagerSiden(u)<7,lengde=Date.now()-+from(u),sum=k=>{const a=+from(k),b=nå?a+lengde:+from(pluss(k,7));return add(A.filter(x=>x.s>=a&&x.s<b).map(x=>delMin(x,b)))},v=add(U.map(sum))/U.length,d=Math.round(sum(u))-Math.round(v);
  return`<span class="st ${d>=10?'gr':'ga'}" data-tip="A usual week${nå?' by now':''}\t${dur(v)}">${Math.abs(d)<10?'About as usual':`${dur(Math.abs(d))} ${d>0?'more':'less'} than usual`}</span>`;
}
const ukeSpill=(P,s)=>`<span class="m uspi">${P.slice(0,3).map(([n,m])=>`<span data-tip="${esc(n)}\t${dur(m)}">${ico(n)}${dur(m)}</span>`).join('')}${P.length>3?`<span data-tip="${P.slice(3,11).map(([n,m])=>`${esc(n)}\t${dur(m)}`).join('\n')}">+${P.length-3}</span>`:''}<b>${s?dur(s):'No games'}</b></span>`;
// Alle dagene i uka under dagen som er åpen.
const dagVelg=(k,D)=>`<div class="ukb vk" role="group" aria-label="Days this week">${WD.map((d,i)=>{const q=pluss(mandag(+from(k)),i);return`<button data-do="dagi" data-id="${q}" aria-pressed="${q===k}" ${D.has(q)?'':'disabled'}>${d} <span>${+q.slice(8)}</span></button>`}).join('')}</div>`;
// L er øktene som vises, nyest først. A er de samme uten månedsvalget. fra og til er første og siste dag det kan stå noe på.
function uker(L,A=L,til=key(Date.now()),fra=''){
  const D=new Map;let c=0;for(const x of L){const k=key(x.s);if(!D.has(k)){if(c>=shown*2)break;D.set(k,[])}D.get(k).push(x);c++}
  if(slettet&&!D.has(slettet.k)&&slettet.k<=til&&slettet.k>=(c<L.length?[...D.keys()].at(-1):fra))D.set(slettet.k,[]);
  if(!D.size)return'';const sistDag=c<L.length||!fra?[...D.keys()].sort()[0]:fra;
  // Dager uten spill får sin egen rad, men bare når PC-en faktisk ble målt den dagen.
  if(!valgteS.length&&!delV)for(let k=til;k>=sistDag;k=pluss(k,-1))if(!D.has(k)&&store.days[k]&&add(Object.values(store.days[k].a))>=1)D.set(k,[]);
  const K=[...D.keys()].sort().reverse();if(apen!==''&&!D.get(apen)?.length&&slettet?.k!==apen)apen=K.find(k=>D.get(k).length)||'';
  const pg=L.find(pagar),na=x=>x===pg,rek=rekorder(),U=new Map;for(const k of K){const u=mandag(+from(k));U.has(u)||U.set(u,[]);U.get(u).push([k,D.get(k)])}
  const sist=+from([...U.keys()].at(-1)),tot=new Map;for(const x of L){if(x.s<sist)break;const u=mandag(x.s);tot.has(u)||tot.set(u,[]);tot.get(u).push(x)}
  return[...U].map(([u,R])=>{const S=tot.get(u)||[];
    return`<section class="uk" data-k="${R[0][0]}"><div class="t"><h2>${ukeTittel(u)}</h2>${mnd?'':motVanlig(u,A)}${ukeSpill(perSpill(S),delSum(S))}<button class="bt" data-do="uke" data-id="${u}">See the week</button></div>${S.length||R.some(r=>r[0]===slettet?.k)?`
    <div class="ak" aria-hidden="true"><i></i><div>${[0,6,12,18,24].map(t=>`<s style="left:${t/24*100}%">${p2(t)}</s>`).join('')}</div><i></i><i></i><i></i></div>
    ${R.map(([k,S])=>ukeRad(k,S,L,D,na,rek)).join('')}`:''}</section>`}).join('')+(c<L.length?'<section><button class="bt" data-do="more">Show more</button></section>':'');
}
function ukeRad(k,S,L,D,na,rek){
  const a=+from(k),b=+from(pluss(k,1)),P=t=>(Math.max(a,Math.min(b,t))-a)/(b-a)*100,q=dagerSiden(k),op=k===apen,I=L.filter(x=>x.e>a&&x.s<b).sort((x,y)=>(y.e-y.s)-(x.e-x.s)),f=+(delV||0),sum=delSum(S),SP=perSpill(S).map(x=>x[0]);
  const blokk=(x,s,e,svak)=>e>s?`<i data-tip="${esc(x.n)}\n${klok(x.s)}–${klok(x.e)}\t${dur(x.m)}" ${svak?'class="svak" ':''}style="left:${P(s)}%;width:${P(e)-P(s)}%;--t:${(has(GLYPH,x.n)&&GLYPH[x.n][1])||farge(x.n)}"></i>`:'',A=new Date(a),t=h=>+new Date(A.getFullYear(),A.getMonth(),A.getDate(),h),F=t(f),T=t(f+6);
  const linje=`<div class="dgn">${I.map(x=>delV?blokk(x,x.s,Math.min(x.e,F),1)+blokk(x,Math.max(x.s,F),Math.min(x.e,T))+blokk(x,Math.max(x.s,T),x.e,1):blokk(x,x.s,x.e)).join('')}${pauser(I,P)}</div>`,navn=`<b>${q<2?near(q):ukedag(q)}<small>${fmt(a,{...SH,...(k.slice(0,4)===key(Date.now()).slice(0,4)?{}:{year:'numeric'})})}</small></b>`;
  if(!S.length&&slettet?.k!==k)return`<div class="ur tomd" data-k="${k}">${navn}${linje}<span class="sg"></span><b>${I.length?`Until ${klok(Math.max(...I.map(x=>x.e)))}`:'No games'}</b></div>`;
  const rad=x=>`<div class="ok">${name(x.n,true)}${tidFelt(x)}${merkKnapp(x)}<span>${na(x)?tag('Playing now','gr'):(rek.has(x)?tag('New record','or'):'')+(delV&&Math.round(delMin(x))<Math.round(x.m)?`${dur(delMin(x))} of ${dur(x.m)}`:dur(x.m))}</span>${slettKnapp(x)}</div>`;
  return`<button class="ur" data-do="dag" data-id="${k}" data-k="${k}" aria-expanded="${op}">${navn}${linje}<span class="sg">${(SP.length>3?`<span class="m">+${SP.length-2}</span>`:'')+SP.slice(0,SP.length>3?2:3).map(n=>ico(n)).join('')}</span><b>${S.length?dur(sum):'–'}</b>${ic('chevron-down')}</button>${op?`<div class="ud">${S.length?dagRader(k,S,rad,na):''}${slettRad(k)}${dagVelg(k,new Set([...D].filter(d=>d[1].length).map(d=>d[0])))}</div>`:''}`;
}
// Én linje for hver uke.
function ukeListene(L){
  const M=new Map;for(const x of L){const u=mandag(x.s);M.set(u,(M.get(u)||0)+delMin(x))}const K=[...M.keys()],U=[];for(let u=K[0];u>=K.at(-1);u=pluss(u,-7))U.push(u);const top=Math.max(1,...M.values()),V=U.slice(0,shown);
  return`<section class="ukl">${V.map(u=>`<button data-do="uke" data-id="${u}" data-k="${pluss(u,6)>key(Date.now())?key(Date.now()):pluss(u,6)}" aria-label="${ukeTittel(u)}, ${dur(M.get(u)||0)}. See the week"><b>${ukeTittel(u)}</b><i><u style="width:${(M.get(u)||0)/top*100}%"></u></i><b>${M.has(u)?dur(M.get(u)):'–'}</b>${ic('chevron-down')}</button>`).join('')}${V.length<U.length?'<div class="mer"><button class="bt" data-do="more">Show more</button></div>':''}</section>`;
}
let mnd='',mside=0;
const mkey=t=>key(t).slice(0,7),mnavn=(k,o)=>fmt(from(k+'-01'),o);
const verktoy=()=>`<section class="okv2"><div class="ss" role="group" aria-label="Show">${[['','Days'],['1','Weeks']].map(([k,n])=>`<button data-do="ukevis" data-id="${k}" aria-pressed="${ukevis===!!k}">${n}</button>`).join('')}</div><div class="ss" role="group" aria-label="Time of day">${DELER.map(([k,n])=>`<button data-do="del" data-id="${k}" aria-pressed="${delV===k}" ${k?`data-tip="${p2(k)}:00–${p2(+k+6)}:00"`:''}>${n}</button>`).join('')}</div></section>`;
// S er alle øktene, eldst først. L er øktene for de valgte spillene, nyest først.
function maneder(S,L){
  if(!S.length)return'';const ingen=t=>`<section>${empty(t)}</section>`,liste=(V,...r)=>verktoy()+(V.length||slettet?`<div class="ukw"><div class="tbk" hidden><div><b></b><span class="m"></span><button class="bt" data-do="tilidag">${ic('arrow-up')}Today</button></div></div>${(ukevis?V.length?ukeListene(V):'':uker(V,L,...r))||ingen(mnd?'No sessions this month.':'No sessions here.')}</div>`:ingen(mnd?'No sessions this month.':'No sessions at that time of day.'));
  const sum=new Map;for(const x of L){const k=mkey(x.s);sum.set(k,(sum.get(k)||0)+delMin(x))}MSUM=sum;
  const n0=dayAt(0),f=new Date(S[0].s),tot=(n0.getFullYear()-f.getFullYear())*12+n0.getMonth()-f.getMonth()+1;if(tot<2)return liste(L);
  const bred=$('main').clientWidth>620?12:6,n=Math.max(2,Math.min(bred,tot)),mest=Math.max(0,tot-n),sk=Math.min(mside*bred,mest);mside=Math.ceil(sk/bred);
  const M=Array.from({length:n},(_,i)=>mkey(new Date(n0.getFullYear(),n0.getMonth()-(n-1-i)-sk,1))),top=Math.max(60,...sum.values()),y=k=>100-(sum.get(k)||0)/top*100,P=M.map((k,i)=>[(i+.5)/n*100,y(k)]),d=curve(P);
  const valg=mnd?L.filter(x=>mkey(x.s)===mnd):L,G=mnd?perSpill(valg):[],sisteDag=mnd&&key(+from(mndFlytt(mnd,1)+'-01')-1);
  return`<section class="mk">${hdr('Game time per month','Pick a month to see its sessions',tot>bred?`<div class="pil"><button class="bt" data-do="mside" data-id="1" aria-label="Earlier months" ${sk>=tot-n?'aria-disabled="true"':''}>${ic('chevron-down')}</button><button class="bt" data-do="mside" data-id="-1" aria-label="Later months" ${sk?'':'aria-disabled="true"'}>${ic('chevron-down')}</button></div>`:'')}
  <div class="mb" style="grid-template-columns:repeat(${n},minmax(0,1fr))"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" style="z-index:1"><defs><linearGradient id="mf" x1="0" y1="0" x2="0" y2="1"><stop stop-color="var(--acc)" stop-opacity=".2"/><stop offset="1" stop-color="var(--acc)" stop-opacity="0"/></linearGradient></defs><path d="${d}L${P.at(-1)[0]} 100L${P[0][0]} 100Z" fill="url(#mf)"/><path d="${d}" fill="none" stroke="var(--acc)" stroke-width="2.25" stroke-linecap="round"/></svg>
  ${M.map(k=>`<button data-do="mnd" data-id="${k}" aria-pressed="${k===mnd}"><u style="top:${14+y(k)*.84}px"></u><b>${Math.round((sum.get(k)||0)/60)} h</b>${mnavn(k,{month:'short'})}${k.endsWith('-01')?' '+k.slice(0,4):''}</button>`).join('')}</div></section>
  ${mnd?`<section class="mv"><div class="t"><div><h2>${mnavn(mnd,{month:'long',year:'numeric'})}</h2><p class="m">${fl(valg.length,'session')}, ${dur(delSum(valg))}</p></div><button class="bt" data-do="mnd" data-id="${mnd}">Show all months</button></div>${G.length?`<div class="mgs">${G.map(([n,m])=>`<div class="n">${ico(n)}<div><b>${dur(m)}</b><span class="m el">${tilSpill(n)}</span></div></div>`).join('')}</div>`:''}</section>`:''}${mnd?liste(valg,sisteDag<key(Date.now())?sisteDag:key(Date.now()),mnd+'-01'):liste(L)}`;
}
/* Siden Sessions, og knappen for å velge spill. */
let MSUM=new Map;
function spillVelger(S){
  const T=new Map;for(const x of S)T.set(x.n,(T.get(x.n)||0)+x.m);const R=rank(T);if(R.length<2)return'';
  return`<span class="kalw gvw"><button class="bt" id="gvelg" data-do="gvelg" aria-expanded="${gApen}">${ic('gamepad-2')}<span class="el">${valgteS.length?valgteS.length===1?esc(valgteS[0]):valgteS.length+' games':'All games'}</span>${ic('chevron-down')}</button>${gApen?`<div class="kal meny gvl" role="group" aria-label="Games to show"><button data-do="gta" data-id="" aria-pressed="${!valgteS.length}"><i>${ic('check')}</i><b>All games</b></button>${R.map(([n,m])=>`<button data-do="gta" data-id="${esc(n)}" aria-pressed="${valgteS.includes(n)}"><i>${ic('check')}</i>${ico(n)}<b class="el">${esc(n)}</b><span class="m">${dur(m)}</span></button>`).join('')}</div>`:''}</span>`;
}
function oktside(){
  const S0=gameSess(),har=new Set(S0.map(x=>x.n));valgteS=valgteS.filter(n=>har.has(n));
  const L=S0.filter(x=>(!valgteS.length||valgteS.includes(x.n))&&(!delV||delMin(x)>=.5)).reverse();
  return['Sessions',S0.length?`${fl(L.length,'session')}, ${dur(delSum(L))} ${delV?`${{0:'at night',6:'in the morning',12:'in the afternoon',18:'in the evening'}[delV]}.`:'in total.'}`:'Every time you play, it becomes a session.',(S0.length?datoKnapp():'')+spillVelger(S0),
  (svUt?svSide(S0):'')||maneder(S0,L)||(slettet?`<section>${slettRad(slettet.k)}</section>`:'')||`<section>${tomSide('gamepad-2','No sessions yet',NOSES,seSpill)}</section>`];
}
// Linjen øverst når du har rullet ned: måneden du ser på, og veien opp igjen.
function tilbakeLinje(){
  const e=document.querySelector('.tbk'),K=[...document.querySelectorAll('.ukw [data-k]')];if(!e)return;const vis=e.parentElement.getBoundingClientRect().top<-160,r=vis&&(K.find(x=>x.getBoundingClientRect().bottom>70)||K.at(-1));e.hidden=!r;if(!r)return;
  const m=r.dataset.k.slice(0,7);e.querySelector('b').textContent=mnavn(m,{month:'long',year:'numeric'});e.querySelector('.m').textContent=MSUM.has(m)?dur(MSUM.get(m)):'';
}
addEventListener('scroll',tilbakeLinje,{capture:true,passive:true});
const tilTopp=()=>{scrollTo({top:0,behavior:'smooth'});$('main').scrollTo({top:0,behavior:'smooth'})};
const velgSpill=n=>{valgteS=n?[n]:[];shown=30;gApen=false};
const OKTDO={ukevis:k=>{ukevis=!!k;shown=30;draw()},del:k=>{delV=k;shown=30;draw()},gvelg:()=>{gApen=!gApen;draw()},
  gta:n=>{const t=document.querySelector('.gvl')?.scrollTop;valgteS=!n?[]:valgteS.includes(n)?valgteS.filter(x=>x!==n):[...valgteS,n];shown=30;draw();const l=document.querySelector('.gvl');if(l)l.scrollTop=t},
  dagi:k=>{apen=k;rettV='';draw();document.querySelector(`.ur[data-id="${k}"]`)?.scrollIntoView({block:'nearest'});document.querySelector(`[data-do=dagi][data-id="${k}"]`)?.focus({preventScroll:true})},
  tilidag:()=>{mnd='';apen=null;shown=30;draw();tilTopp();document.querySelector('.ur[data-do=dag]')?.focus({preventScroll:true})}};
document.addEventListener('click',e=>{if(gApen&&!e.target.closest?.('.gvw')){gApen=false;draw()}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&gApen){gApen=false;draw();$('gvelg')?.focus()}});
addEventListener('hashchange',()=>{gApen=false;rettV='';slettet=null});
