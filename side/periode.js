/* Perioden på Games og PC time: de faste valgene, dine egne datoer, en måned, eller en av de siste ukene. Settes inn foran start.js av build.py. */
// peri er perioden du har valgt selv: {fra, til} som 'ÅÅÅÅ-MM-DD', og m når det er en måned. null er et av de faste valgene i PER.
// perApen er '' når menyen er lukket, 'd' når den viser datoer og 'm' når den viser måneder. perV er datoene du holder på å velge.
let peri=null,perApen='',perM='',perV=[],motV='f';
// Et fast valg har navnet i v, og datoene regnes ut hver gang, så «This week» følger med når dagen skifter.
// Bare «Last week» kan mangle: MAYA begynte å måle denne uka.
const fastHvorfor=()=>`MAYA started on ${fmt(dayAt(Math.max(0,age())),{weekday:'long'})}, so there is nothing from last week.\nReady on Monday`;
const FASTPER={idag:'Today',uke:'This week',forrige:'Last week',mnd:'This month',aar:'This year',kort:'Since your last card'};
// Dagen det siste kortet ditt fikk en ny ramme. Den står fast til siden åpnes på nytt, så tallene ikke hopper til null om et kort kommer mens du ser på.
let sistKortM=['',''];
function sistKort(){
  const nå=key(Date.now()),id=nå+'|'+age();if(sistKortM[0]===id)return sistKortM[1];let k='';for(const y of new Set([nå.slice(0,4),String(nå.slice(0,4)-1)]))for(const x of samling(y)){const{nar}=kvLop(x.n,y);for(const q in nar)if(!nar[q][2]&&nar[q][0]>k)k=nar[q][0]}
  sistKortM=[id,k];return k;
}
function fastPeri(v){
  const nå=key(Date.now()),man=pluss(nå,-((new Date().getDay()+6)%7)),[a,b]={idag:[nå,nå],uke:[man,nå],forrige:[pluss(man,-7),pluss(man,-1)],mnd:[nå.slice(0,7)+'-01',nå],aar:[nå.slice(0,4)+'-01-01',nå],kort:v==='kort'?[sistKort(),nå]:[]}[v],f=key(dayAt(Math.max(0,age())));return!a||b<f?null:{v,fra:a<f?f:a,til:b};
}
const valgtPeri=()=>{if(!peri)return null;if(peri.v)return fastPeri(peri.v)||(peri.fra?peri:null);const nå=key(Date.now());return peri.m&&peri.m>=nå.slice(0,7)?{...peri,til:nå}:peri},pB=()=>{const p=valgtPeri();return p?-until(p.til):0};
const len=()=>{const p=valgtPeri();return p?until(p.til)-until(p.fra)+1:per||Math.max(7,age()+1)};
// Med to like år i navnet står året bare én gang. Det står ikke for dager i år, eller i fjor når de er ferske (medAar).
function pspenn(a,b){
  const A=from(a),B=from(b),å=medAar(A);
  return a===b?fmt(B,{...SH,...å}):`${fmt(A,A.getFullYear()!==B.getFullYear()?{...SH,...å}:A.getMonth()===B.getMonth()?{day:'numeric'}:SH)}–${fmt(B,{...SH,...å})}`;
}
// En måned du åpner fra grafen, heter det samme som når du velger den i menyen.
const helMnd=p=>p.fra.endsWith('-01')&&p.til===pluss(mndFlytt(p.fra.slice(0,7),1)+'-01',-1);
const plab=()=>{if(haAar&&page==='spill'&&!sideNavn)return haAar;const p=valgtPeri();return!p?per||page!=='spill'?PER.find(q=>q[0]===per)?.[1]||`Last ${per} days`:'Since you started':p.v?p.v==='aar'&&page==='spill'?'Since 1 January':FASTPER[p.v]:p.m||helMnd(p)?fmt(from(p.fra.slice(0,7)+'-01'),{month:'long',year:'numeric'}):pspenn(p.fra,p.til)},plabI=()=>{const p=valgtPeri();return!p?plab().toLowerCase():p.v?lav0(plab()):plab()};
// Forrige periode vises bare når det finnes målinger for hele den perioden.
const prev=n=>n===undefined?(peri||per>0)&&age()>=pB()+2*len()-1:n>0&&age()>=2*n-1;
// De samme dagene i fjor: 52 uker før, så ukedagene er like.
const kanFjor=()=>(peri||per>0)&&len()<=364&&age()>=pB()+len()-1+364,ukeSkift=()=>/^(uke|forrige)$/.test(peri?.v||'')&&age()>=pB()+len()-1+7,motVent=()=>{const p=valgtPeri();return!!p&&(!!p.m||/^(aar|mnd|kort)$/.test(p.v||''))&&p.til>=key(Date.now())&&!mNok(1-until(p.fra))},skift=()=>motVent()?0:motV==='a'&&kanFjor()?364:ukeSkift()?7:prev()?len():kanFjor()?364:0;
const kanMot=()=>(!!peri||per>0&&per<=30)&&skift()>0;
// Det du valgte sist, er der neste gang. Egne datoer huskes ikke, for de hører til det du så på da.
function huskPeri(){try{if(!peri)localStorage.setItem('altmulig-periode',per);else if(peri.v)localStorage.setItem('altmulig-periode',peri.v)}catch{}}
// Et punkt du åpner i grafen, og Year, får sin egen plass i historikken, så Tilbake går til perioden før (TGVAR i sted.js).
const perSteg=()=>{if(page==='spill')try{history.pushState({...history.state},'')}catch{}};
function velgPeri(p,n){zoom=null;haAar='';haV=null;peri=p;if(!p&&n!==undefined)per=n;huskPeri();perApen='';perV=[];draw();$('per')?.focus({preventScroll:true})}
const pilKnapp=(gjør,d,t,av)=>`<button class="kpl" data-do="${gjør}" data-id="${d}" aria-label="${t}" ${av?'disabled':''}>${ic('chevron-down')}</button>`;
// Rutene i en måned. av sier om dagen ikke kan velges, og trykt om den er valgt.
function kalRuter(ym,gjør,av,klasse,mer=()=>''){
  const[y,m]=ym.split('-'),s=new Date(+y,m-1,1),n=new Date(+y,+m,0).getDate();
  return`<div class="kag">${WD.map(d=>`<span>${d.slice(0,2)}</span>`).join('')}${'<i></i>'.repeat((s.getDay()+6)%7)}${Array.from({length:n},(_,i)=>{const k=`${ym}-${p2(i+1)}`,c=klasse(k);return`<button data-do="${gjør}" data-id="${k}" class="${c}" ${av(k)?'disabled':''} ${mer(k)} aria-pressed="${/\bvd\b/.test(c)}" aria-label="${fmt(from(k),{weekday:'long',day:'numeric',month:'long',year:'numeric'})}">${i+1}</button>`}).join('')}</div>`;
}
// På Games: ukene, og nederst det som regnes fra noe som skjedde, med datoen til høyre.
function perSiden(){
  const k=sistKort(),f=age()>=0?key(dayAt(age())):'',rad=(gjør,id,t,på,dato)=>`<button data-do="${gjør}" data-id="${id}" aria-pressed="${på}" class="psi">${t}${dato?`<span class="m">${pspenn(dato,dato)}</span>`:''}</button>`,fast=(v,t,d)=>fastPeri(v)?rad('perfast',v,t,peri?.v===v&&!haAar,d):'';
  return fast('uke','This week')+fast('forrige','Last week')+`<hr>`+(k?fast('kort',FASTPER.kort,k):'')+fast('aar','Since 1 January')+rad('per',0,'Since you started',!peri&&!per&&!haAar,f)+haPeriode();
}
function perMeny(){
  const nå=key(Date.now()),først=key(dayAt(Math.max(0,age()))),[a,b=a]=[...perV].sort(),dager=a?until(b)-until(a)+1:0,å=+perM.slice(0,4);
  const kal=perApen==='d'?`<div class="kat"><b>${fmt(from(perM+'-01'),{month:'long',year:'numeric'})}</b>${pilKnapp('perbla',-1,'Month before',perM<=først.slice(0,7))}${pilKnapp('perbla',1,'Month after',perM>=nå.slice(0,7))}</div>${kalRuter(perM,'perdag',k=>k>nå||k<først,k=>k===a||k===b?`vd ${a===b?'':k===a?'vf':'vt'}`:k>a&&k<b?'vm':'')}<div class="pes"><span class="m">${dager?fl(dager,'day'):'Pick the first and the last day'}</span><button class="bt" data-do="pervis" ${dager?'':'disabled'}>Show</button></div>`
    :`<div class="kat"><b>${å}</b>${pilKnapp('perbla',-12,'Year before',å<=+først.slice(0,4))}${pilKnapp('perbla',12,'Year after',å>=+nå.slice(0,4))}</div><div class="pea vk">${Array.from({length:12},(_,i)=>{const m=`${å}-${p2(i+1)}`;return`<button data-do="permnd" data-id="${m}" aria-pressed="${valgtPeri()?.m===m}" aria-label="${fmt(from(m+'-01'),{month:'long',year:'numeric'})}" ${m<først.slice(0,7)||m>nå.slice(0,7)?'disabled':''}>${fmt(from(m+'-01'),{month:'short'}).slice(0,3)}</button>`}).join('')}</div>`;
  return`<div class="kal pem" role="dialog" aria-label="Choose a period"><div class="pev">${PER.filter(([n])=>page==='pc-tid'||n&&n!==365||per===n&&n===365&&!peri).map(([n,t])=>`<button data-do="per" data-id="${n}" aria-pressed="${!peri&&per===n&&!haAar}" ${n===7&&page==='pc-tid'?'class="smal"':''}>${t}</button>`).join('')}${page==='pc-tid'?Object.entries(FASTPER).filter(([v])=>v!=='kort').map(([v,t])=>`<button data-do="perfast" data-id="${v}" aria-pressed="${peri?.v===v}" ${/uke|forrige/.test(v)?'class="smal"':''} ${fastPeri(v)?'':sperret(t,fastHvorfor())}>${t}</button>`).join(''):perSiden()}</div><div class="ss" role="group" aria-label="Choose by">${[['d','Dates'],['m','Months']].map(([k,t])=>`<button data-do="permodus" data-id="${k}" aria-pressed="${perApen===k}">${t}</button>`).join('')}</div>${kal}</div>`;
}
// vist er false når navnet alt står på en knapp ved siden av.
const period=(vist=true)=>`<span class="kalw pew ${vist?'':'uten'}"><button class="bt" id="per" data-do="perapne" data-per="${peri?'egen':per}" aria-label="Period, ${esc(plab())}" aria-expanded="${!!perApen}">${ic('calendar')}<span>${esc(plab())}</span>${ic('chevron-down')}</button>${perApen?perMeny():''}</span>`;
const PERDO={
  perapne:()=>{perApen=perApen?'':peri?.m?'m':'d';perV=peri&&!peri.m&&!peri.v?[peri.fra,peri.til]:[];perM=(valgtPeri()?.til||key(Date.now())).slice(0,7);draw()},per:n=>velgPeri(null,+n),perfast:v=>{const p=fastPeri(v);if(p)velgPeri(p)},permodus:k=>{perApen=k;draw()},
  perbla:d=>{const nå=key(Date.now()).slice(0,7),f=key(dayAt(Math.max(0,age()))).slice(0,7);perM=[[mndFlytt(perM,+d),f].sort()[1],nå].sort()[0];draw();if(document.activeElement===document.body)document.querySelector('.pem .kpl:enabled')?.focus({preventScroll:true})},
  perdag:k=>{perV=perV.length===1?[perV[0],k]:[k];draw()},pervis:()=>{const[a,b=a]=[...perV].sort();if(a)velgPeri({fra:a,til:b})},
  permnd:m=>{const f=key(dayAt(Math.max(0,age())));velgPeri({fra:[m+'-01',f].sort()[1],til:pluss(mndFlytt(m,1)+'-01',-1),m})},
  peruke:u=>{+u?velgPeri({fra:key(dayAt(u*7+6)),til:key(dayAt(u*7))}):velgPeri(null,7);document.querySelector(`[data-do=peruke][data-id="${u}"]`)?.focus({preventScroll:true})}};
document.addEventListener('click',e=>{if(perApen&&e.target.isConnected&&!e.target.closest?.('.pew')){perApen='';draw()}if(datoM&&e.target.isConnected&&!e.target.closest?.('.gdw')){datoM='';draw()}});
document.addEventListener('keydown',e=>{if(e.key!=='Escape')return;if(perApen){perApen='';draw();$('per')?.focus()}else if(datoM){datoM='';draw();document.querySelector('[data-do=datoapne]')?.focus()}});
addEventListener('hashchange',()=>{perApen='';datoM=''});
/* Gå til en dato i Sessions: skriv den, eller pek i kalenderen. */
let datoM='',datoQ='';
const MNDER=['jan','feb','mar','apr','may','jun','jul','aug','sep','oct','nov','dec'],MNDNO={mai:5,okt:10,des:12};
// «saturday» og «last sat» er den siste før i dag, som i søket øverst.
const lesUkedag=t=>{const x=/^(?:last |on )?([a-z]{3,})$/.exec(t.trim().toLowerCase()),u=x?['sunday','monday','tuesday','wednesday','thursday','friday','saturday'].findIndex(n=>n===x[1]||n.slice(0,3)===x[1]):-1;if(u<0)return'';const n=new Date();return key(new Date(n.getFullYear(),n.getMonth(),n.getDate()-((n.getDay()-u+7)%7||7)))};
// «14 nov», «nov 14», «14.11», «14/11/2025», «2026-11-14», «today» og «yesterday». Uten år er det den siste gangen datoen var. Svaret er 'ÅÅÅÅ-MM-DD' eller ''.
function lesDato(t){
  t=t.trim().toLowerCase();if(t==='today')return key(dayAt(0));if(t==='yesterday')return key(dayAt(1));const ud=lesUkedag(t);if(ud)return ud;
  const mnd=s=>/^\d+$/.test(s)?+s:MNDNO[s.slice(0,3)]||MNDER.indexOf(s.slice(0,3))+1;let d,m,y,x;
  if(x=/^(\d{4})-(\d\d?)-(\d\d?)$/.exec(t))[y,m,d]=[x[1],+x[2],+x[3]];
  else if(x=/^(\d\d?)(?:st|nd|rd|th)?(?:[\s./-]+(?=\d)|[\s./-]*(?=[a-z]))(\d\d?|[a-z]{3,})\.?(?:[\s./,-]+(\d{4}|\d\d))?$/.exec(t))[d,m,y]=[+x[1],mnd(x[2]),x[3]];
  else if(x=/^([a-z]{3,})\.?\s*(\d\d?)(?:[\s,]+(\d{4}))?$/.exec(t))[d,m,y]=[+x[2],mnd(x[1]),x[3]];else return'';
  const nå=new Date(),lag=å=>{const D=new Date(å,m-1,d);return m>0&&D.getMonth()===m-1&&D.getDate()===d?key(D):''};if(y)return y.length===2?lag(2000+Number(y)):+y>=100?lag(+y):'';
  for(let i=0;i<9;i++){const k=lag(nå.getFullYear()-i);if(k&&k<=key(nå))return k}return'';
}
const datoOkter=k=>gameSess().filter(x=>key(x.s)===k),datoSvar=t=>{if(!t.trim())return'';const T=doTreff(t);if(T.length)return fl(doDager(T),'day');const k=lesDato(t);if(!k)return'For example 14 Nov';const L=datoOkter(k);return L.length?`${fl(L.length,'session')}, ${dur(add(L.map(x=>x.m)))}`:'No sessions that day'};
function datoKal(){
  const T=doTreff(datoQ);if(T.length)return doVis(T);const S=new Set(gameSess().map(x=>key(x.s))),F=[...S].sort(),nå=key(Date.now()).slice(0,7),v=lesDato(datoQ);
  return`<div class="kat"><b>${fmt(from(datoM+'-01'),{month:'long',year:'numeric'})}</b>${pilKnapp('datobla',-1,'Month before',datoM<=(F[0]||nå).slice(0,7))}${pilKnapp('datobla',1,'Month after',datoM>=nå)}</div>${kalRuter(datoM,'datogaa',k=>!S.has(k),k=>k===v?'vd':'',doFarger(datoM))}`;
}
const datoKnapp=()=>`<span class="kalw gdw"><button class="bt" data-do="datoapne" aria-expanded="${!!datoM}">${ic('calendar')}Go to date</button>${datoM?`<div class="kal gdk" role="dialog" aria-label="Go to a date"><div class="gdf"><input class="in" id="gdato" value="${esc(datoQ)}" placeholder="14 Nov" aria-label="Date" autocomplete="off" maxlength="30"><span class="m" id="gsvar" aria-live="polite">${datoSvar(datoQ)}</span></div><div id="gkal">${datoKal()}</div></div>`:''}</span>`;
const datoGaa=k=>{if(!datoOkter(k).length)return;datoM='';datoQ='';UDO.ukokt(k);if(page==='okter')draw()};
const DATODO={datoapne:()=>{doListe=null;datoM=datoM?'':key(Date.now()).slice(0,7);datoQ='';draw();$('gdato')?.focus()},datobla:d=>{datoM=mndFlytt(datoM,+d);$('gkal').innerHTML=datoKal();document.querySelector(`#gkal .kpl[data-id="${d}"]:enabled`)?.focus({preventScroll:true})},datogaa:datoGaa};
document.addEventListener('input',e=>{if(e.target.id==='gdato'){tip.hidden=true;datoQ=e.target.value;const k=lesDato(datoQ);if(k&&k<=key(Date.now()))datoM=k.slice(0,7);$('gsvar').textContent=datoSvar(datoQ);$('gkal').innerHTML=datoKal()}});
document.addEventListener('keydown',e=>{if(e.target.id==='gdato'&&e.key==='Enter'){e.preventDefault();const T=doTreff(datoQ),k=T.length?doDager(T)===1?T[0][0]:'':lesDato(datoQ);if(k)datoGaa(k);else document.querySelector('.dol button')?.focus()}});
addEventListener('resize',()=>plasserKal());
// Alle menyene på siden holder seg inne på siden, uansett hvor knappen står. En liste som er skjult, har ingen plass å måle, og skal ikke flyttes. Listen på Overview blir der du har dratt den.
function plasserKal(){
  const M=$('main'),l=M.getBoundingClientRect().left,m={left:l,right:l+M.clientLeft+M.clientWidth};for(const e of document.querySelectorAll('#main .kal')){
    if(getComputedStyle(e).position==='fixed')continue;const[x,y]=e.matches('.opl')?oppPos:[0,0];e.style.translate=x||y?`${x}px ${y}px`:'';if(!e.getClientRects().length)continue;if(e.matches('.uvl'))e.style.maxWidth=m.right-m.left-20+'px';
    const r=e.getBoundingClientRect(),d=r.left<m.left+10?m.left+10-r.left:r.right>m.right-10?Math.max(m.left+10-r.left,m.right-10-r.right):0;if(d)e.style.translate=`${x+d}px ${y}px`}
}
// Når dagen skifter mens MAYA står åpen, følger sidene med: den som så på denne uken, måneden eller året, ser på den nye. Det du har valgt lenger tilbake, står.
// Kalenderen teller måneder fra i dag, så den flyttes like langt den andre veien. f og n er dagen før og dagen nå.
function periFolg(f,n){
  const m=f.slice(0,7),d=(n.slice(0,4)-f.slice(0,4))*12+(n.slice(5,7)-f.slice(5,7));
  if(d){if(mnd===m)mnd='';if(cmM[1]===m)cmM=[cmM[0]===mndFlytt(m,-1)?'':cmM[0],'']}
  if(oaV===+f.slice(0,4))oaV=0;
  if(uke&&uke===mandag(+from(f))&&uke!==mandag(+from(n))){uke='';ukdag=''}
  if(!kalSteg&&(!kalDag||kalDag===f))kalDag='';else kalSteg-=d;
}
