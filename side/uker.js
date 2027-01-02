/* Sessions: én linje per dag, samlet i uker under samme klokke, og en kurve med måneder å hoppe til. Settes inn foran app.js av build.py. */
// apen er dagen som er foldet ut, valgteS spillene som vises (tom er alle), delV delen av døgnet ('18', eller '1020-1290' i minutter når du har dratt på klokka), og oktV visningen: '' er uker, 'mnd' en måned, 'aar' et år, 'lengst' de lengste og 'alle' tabellen.
let apen=null,valgteS=[],gApen=false,gvSok='',delV='',oktV='';
// Denne uka og forrige står åpne, og eldre uker er én linje. ukeOp er det du har åpnet og lukket selv, og ukeKun uka du ble sendt til fra et annet sted.
let ukeOp=new Map,ukeKun='';
const ukeErOp=u=>ukeOp.has(u)?ukeOp.get(u):ukeKun?u===ukeKun:dagerSiden(u)<14,ukeBare=k=>{ukedagV=null;if(k)ukeVis='';ukeOp=new Map;ukeKun=k?mandag(+from(k)):''};
const DELER=[['','All day'],['0','Night'],['6','Morning'],['12','Afternoon'],['18','Evening']];
// Valgt del av døgnet som [fra, til] i minutter, eller null for hele.
const delTid=()=>!delV?null:delV.includes('-')?delV.split('-').map(Number):[+delV*60,+delV*60+360];
const tidTekst=m=>m>=1440?'24:00':p2(Math.floor(m/60))+':'+p2(m%60),delNavn=()=>{const[a,b]=delTid();return a%60||b%60?`${tidTekst(a)} to ${tidTekst(b)}`:`${p2(a/60)} to ${p2(b/60)}`};
const delOrd=()=>!delV?'in total':delV.includes('-')?`between ${tidTekst(delTid()[0])} and ${tidTekst(delTid()[1])}`:{0:'at night',6:'in the morning',12:'in the afternoon',18:'in the evening'}[delV];
// Minuttene av økta i den valgte delen av døgnet. De fire delene blir til sammen hele økta. Pausene teller ikke.
function delMin(x,til=Infinity){
  if(!delV&&x.e<=til)return x.m;let s=0;const L=Math.max(1,aktiv(x,x.s,x.e)),[F,T]=delTid()||[0,1440];
  for(let d=from(key(x.s));+d<Math.min(x.e,til);d=new Date(d.getFullYear(),d.getMonth(),d.getDate()+1)){const t=m=>+new Date(d.getFullYear(),d.getMonth(),d.getDate(),0,m);s+=aktiv(x,Math.max(x.s,t(F)),Math.min(x.e,til,t(T)))}
  return s/L*x.m;
}
const delSum=L=>add(L.map(x=>delMin(x)));
// Timene til hvert spill, mest først.
const perSpill=L=>{const M=new Map;for(const x of L)M.set(x.n,(M.get(x.n)||0)+delMin(x));return rank(M).filter(x=>x[1]>=.5)};
const ukeSpenn=u=>{const m=from(u),s=from(pluss(u,6));return`${fmt(m,m.getMonth()===s.getMonth()?{day:'numeric'}:SH)}–${fmt(s,{day:'numeric',month:m.getMonth()===s.getMonth()?'long':'short',...medAar(s)})}`};
const ukeTittel=u=>{const d=dagerSiden(u);return d<7?'This week':d<14?'Last week':ukeSpenn(u)};
// Den vanlige uka: snittet av de åtte ukene før, når minst fire av dem er målt. Den aller første teller bare hvis den er hel. Uka som pågår, måles mot like mange dager og timer. A er alle øktene for de valgte spillene.
function vanligUke(u,A){
  const F=bibBuf?bibBuf.FU??=forsteUke():forsteUke(),f=Object.keys(store.days).sort()[0],hel=F===f?F:pluss(F,7),U=[1,2,3,4,5,6,7,8].map(i=>pluss(u,-7*i)).filter(k=>F&&k>=hel&&harMaalt(k));if(U.length<4)return null;
  const nå=dagerSiden(u)<7,lengde=Date.now()-+from(u),sum=k=>{const a=+from(k),b=nå?a+lengde:+from(pluss(k,7));return add(A.filter(x=>x.s>=a&&x.s<b).map(x=>delMin(x,b)))},W=U.map(k=>[k,sum(k)]),v=add(W.map(w=>w[1]))/U.length,m=sum(u);return{W,v,m,nå,d:visMin(m)-visMin(v)};
}
let UKA=[];
function motVanlig(u,A){
  UKA=A;const V=vanligUke(u,A);if(!V)return'';const{v,d,nå}=V;
  return`<span class="st ukvn ${d>=10?'gr':'ga'}" data-ukvn="${u}" tabindex="0" aria-label="${Math.abs(d)<10?'About as usual':`${dur(Math.abs(d))} ${d>0?'more':'less'} than usual`}. A usual week${nå?' by now':''} is ${dur(v)}">${Math.abs(d)<10?'About as usual':`${dur(Math.abs(d))} ${d>0?'more':'less'} than usual`}</span>`;
}
// live er sekundene uka er kommet til mens du spiller.
const ukeSpill=(P,s,live='')=>`<span class="m uspi">${P.slice(0,3).map(([n,m])=>`<span data-uspi="${esc(n)}" data-tip="${esc(vis(n))}\t${dur(m)}">${ico(n)}${P.length>1?dur(m):''}</span>`).join('')}${P.length>3?`<span data-tip="${P.slice(3,11).map(([n,m])=>`${esc(vis(n))}\t${dur(m)}`).join('\n')}">+${P.length-3}</span>`:''}<b>${live||(s?dur(s):'No games')}</b></span>`;
// Alle dagene i uka under dagen som er åpen.
const dagVelg=(k,D)=>`<div class="ukb vk" role="group" aria-label="Days this week">${WD.map((d,i)=>{const q=pluss(mandag(+from(k)),i);return`<button data-do="dagi" data-id="${q}" aria-pressed="${q===k}" ${D.has(q)?'':'disabled'}>${d} <span>${+q.slice(8)}</span></button>`}).join('')}</div>`;
// Den ene timeren for dagen og uka som pågår: minuttene fra før, og økta som teller.
const okLive=(pg,sum)=>{if(!pg||delV||!playing())return'';const s=Math.max(0,Math.round((sum-pg.m)*60))+naaSek({n:pg.n,m:pg.m});return`<span class="ntid okl ${s<3600?'u':''}" role="timer" aria-label="${dur(s/60)}" style="--fra:${s}"></span>`};
/* ---------- Klokka over ukene ---------- */
// Linjene begynner når dagen din begynner: den tidligste hele timen med en start de siste tolv ukene, rundet ned til nærmeste 3. Døgnet skifter kl. 05, så en sen natt flytter ikke starten for alle. Den regnes av alle spillene, så linjen står stille når du velger ett.
const ukeStart=()=>{const F=()=>{const g=+from(pluss(mandag(Date.now()),-77)),S=gameSess();let m=24;for(let i=S.length-1;i>=0&&S[i].s>=g;i--){const t=new Date(S[i].s).getHours();if(t>=5&&t<m)m=t}return m===24?0:Math.floor(m/3)*3};return bibBuf?bibBuf.UST??=F():F()};
// Starten for dagene K, som er sortert etter hverandre eller ikke. Har en av dem en økt før den, også resten av en som begynte kvelden før, vises hele døgnet for dem alle.
function ukeAkse(K){
  const h=ukeStart();if(!h||!K.length)return 0;const R=[...K].sort(),A=+from(R[0]),B=+from(pluss(R.at(-1),1)),I=gameSess().filter(x=>x.e>A&&x.s<B);
  if(I.length&&R.some(k=>{const a=+from(k),t=+dagPunkt(from(k),h);return I.some(x=>x.s<t&&x.e-a>=6e4)}))return 0;
  // En vakt eller avtale om dagen flytter starten for sin egen uke, så den synes. Den som begynte kvelden før, klippes i kanten.
  return kalVises('avtale')&&(AV.E.length||demo)?R.reduce((m,k)=>avRorer(k).reduce((m,x)=>x.b>x.a&&x.a>=+from(k)?Math.min(m,Math.floor(new Date(x.a).getHours()/3)*3):m,m),h):h;
}
// Omregningen alle bruker: timen til plassen på linjen i prosent, og plassen (0 til 1) til minuttet. h er timen linjen begynner.
const ukeP=(t,h)=>Math.max(0,(t-h)/(24-h)*100),ukeMin=(p,h)=>(h+Math.max(0,Math.min(1,p))*(24-h))*60;
const ukeKlokke=h=>{const n=24-h,st=n<=3?1:n<=15||n%6?3:6;return`<div class="ak" aria-hidden="true"><i></i><div class="akl" data-h="${h}" title="Drag to choose a time">${Array.from({length:n/st+1},(_,i)=>h+i*st).map(t=>`<s style="left:${ukeP(t,h).toFixed(3)}%">${p2(t)}</s>`).join('')}</div><i></i><i></i></div>`};
const NUKER=()=>Math.max(6,Math.ceil(shown/30*6));
// L er øktene som vises, nyest først. A er de samme uten valget av måned.
function uker(L,A=L){
  if(!L.length&&!slettet)return'';const D=new Map,nå=key(Date.now());for(const x of L){const k=tidDato(x.s);D.has(k)||D.set(k,[]);D.get(k).push(x)}if(slettet&&!D.has(slettet.k))D.set(slettet.k,[]);
  const uM=new Map,uF=new Map;for(const x of L){const k=tidDato(x.s);let u=uF.get(k);if(!u)uF.set(k,u=mandag(x.s));uM.has(u)||uM.set(u,[]);uM.get(u).push(x)}
  // Dagen står åpen fra start bare når det er den første dagen med spill.
  if(apen===null)apen=D.size===1&&A.length===L.length?[...D.keys()][0]:'';else if(apen&&!D.get(apen)?.length&&slettet?.k!==apen)apen='';
  const første=[mandag(+from([...D.keys()].sort()[0])),...(ukeKun?[ukeKun]:[])].sort()[0],denne=mandag(Date.now()),U=[];for(let u=denne;u>=første;u=pluss(u,-7))U.push(u);while(U.length>1&&!uM.has(U[0])&&!(slettet&&mandag(+from(slettet.k))===U[0])&&!harMaalt(U[0]))U.shift();
  const til=Math.max(NUKER(),apen?U.indexOf(mandag(+from(apen)))+1:0,ukeKun?U.indexOf(ukeKun)+1:0),V=U.slice(0,til),pg=L.find(pagar),na=x=>x===pg,rek=rekorder();
  const ramR=eoRammer(V.filter(ukeErOp).flatMap(u=>uM.get(u)||[]));
  return V.map(u=>{const S=uM.get(u)||[],sum=delSum(S);
    if(!ukeErOp(u))return`<section class="ukf"><button data-do="ukeapen" data-id="${u}" data-k="${pluss(u,6)>nå?nå:pluss(u,6)}" aria-expanded="false" ${S.length?'':'disabled'} aria-label="${ukeTittel(u)}, ${S.length?dur(sum):'no games'}"><b>${ukeTittel(u)}</b>${ukeStripe(u,S)}${ukeSpill(perSpill(S),sum)}${ic('chevron-down')}</button></section>`;
    const R=[];for(let i=6;i>=0;i--){const k=pluss(u,i);if(k>nå)continue;const Q=D.get(k);if(Q)R.push([k,Q]);else if(!valgteS.length&&!delV&&maaltDag(k))R.push([k,[]])}
    const live=S.includes(pg)&&okLive(pg,sum),gml=dagerSiden(u)>=14,h=ukeAkse([0,1,2,3,4,5,6].map(i=>pluss(u,i)));
    return`<section class="uk" data-k="${R[0]?.[0]||pluss(u,6)}" data-uke="${u}"><div class="t">${gml||ukeOp.has(u)?`<h2><button data-do="ukeapen" data-id="${u}" aria-expanded="true">${ukeTittel(u)}${ic('chevron-down')}</button></h2>`:`<h2>${ukeTittel(u)}</h2>`}${motVanlig(u,A)}${ukeSpill([],sum,live)}<button class="bt" data-do="uke" data-id="${u}">See the week</button></div>${ukeVis==='spill'?ukeSpillene(u,S):R.length?`
    ${ukeKlokke(h)}
    ${R.map(([k,S])=>ukeRad(k,S,L,D,na,rek,pg,ramR,h)).join('')}`:''}</section>`}).join('')+(V.length<U.length?'<section><button class="bt" data-do="more">Show more</button></section>':'');
}
const maaltDag=k=>!!store.days[k]&&add(Object.values(store.days[k].a))>=1,harMaalt=u=>[0,1,2,3,4,5,6].some(i=>maaltDag(pluss(u,i)));
function ukeRad(k,S,L,D,na,rek,pg,ramR,h=0){
  const a=+from(k),b=+from(pluss(k,1)),P=t=>ukeP(t>=b?24:dagTime(from(k),Math.max(a,t)),h),q=dagerSiden(k),op=k===apen,I=L.filter(x=>x.e>a&&x.s<b).sort((x,y)=>(y.e-y.s)-(x.e-x.s)),sum=delSum(S),v=delTid(),h0=h?+dagPunkt(from(k),h):a;
  const blokk=(x,s,e,svak)=>e>Math.max(s,h0)?`<i data-do="oktmrk" data-id="${mid(x)}" data-okt="${mid(x)}" data-n="${esc(x.n)}" class="${svak?'svak ':''}${na(x)&&!svak?'okn ':''}${oktMrk===JSON.stringify([x.s,x.n])?'okm':''}" style="left:${P(s)}%;width:${P(e)>P(s)?P(e)-P(s):(Math.min(b,e)-Math.max(a,s))/36e3/(24-h)}%;--t:${spillfarge(x.n)}">${svak?'':`<span class="okin" aria-hidden="true">${ico(x.n)}${s>x.s||x.s<a?'':`<span>${klok(x.s)}</span>`}</span>`}${svak||x.s<a?'':eoMerke(x,ramR)}</i>`:'',A=new Date(a),t=m=>+new Date(A.getFullYear(),A.getMonth(),A.getDate(),0,m),F=v&&t(v[0]),T=v&&t(v[1]);
  const linje=`<div class="dgn">${oktPc(k,a,b,h)}${avBak(k,a,b,P,I)}${pbStrek(L,h)}${pauser(I,P)}${I.map(x=>v?blokk(x,x.s,Math.min(x.e,F),1)+blokk(x,Math.max(x.s,F),Math.min(x.e,T))+blokk(x,Math.max(x.s,T),x.e,1):blokk(x,x.s,x.e)).join('')}</div>`,dagn=q<2&&ukedagV===null?near(q):fmt(a,{weekday:'long'}),
  // Knappen for én ukedag ligger ved siden av raden, rett oppå navnet. En knapp inni en annen leses som én.
  urn=`<div class="urn"><button data-do="ukedag" data-id="${(A.getDay()+6)%7}" aria-label="${dagn}, ${ukedagV===null?`only ${fmt(a,{weekday:'long'})}s`:'every day'}">${dagn}</button></div>`,navn=`<b><span>${dagn}</span><small>${fmt(a,{...SH,...medAar(a)})}</small></b>`;
  if(!S.length&&slettet?.k!==k)return`<div class="urw" data-k="${k}"><div class="ur tomd" data-k="${k}">${navn}${linje}<b>${I.length?`Until ${klok(Math.max(...I.map(x=>x.e)))}`:'No games'}</b></div>${urn}</div>`;
  const live=S.includes(pg)&&okLive(pg,sum);
  return`<div class="urw" data-k="${k}"><button class="ur" data-do="dag" data-id="${k}" data-k="${k}" aria-expanded="${op}">${navn}${linje}<b>${live||(S.length?dur(sum):'–')}</b>${ic('chevron-down')}</button>${urn}</div>${op?dagBoks(k,S,na,rek,new Set([...D].filter(d=>d[1].length).map(d=>d[0]))):''}`;
}
// Dagen som er åpen: hele kvelden, øktene, og resten av uka. Brukes under uka og under måneden.
function dagBoks(k,S,na,rek,D){return`<div class="ud">${S.length?kveldBoks(k)+dagRader(k,S,x=>oktRad(x,na,rek),na):''}${slettRad(k)}${eoAlt(k)}${dagVelg(k,D)}</div>`}
let mnd='',mside=0;
const mkey=t=>key(t).slice(0,7),mnavn=(k,o)=>fmt(from(k+'-01'),o);
/* Siden Sessions, og knappen for å velge spill. */
let MSUM=new Map;
function spillVelger(S){
  const T=new Map;for(const x of S)T.set(x.n,(T.get(x.n)||0)+x.m);const R=rank(T);if(!R.length)return'';const navn=valgteS.length?valgteS.length===1?esc(vis(valgteS[0])):valgteS.length+' games':'All games',tid=!delV?'':delV.includes('-')?delNavn():DELER.find(d=>d[0]===delV)[1];
  return`<span class="kalw gvw"><button class="bt" id="gvelg" data-do="gvelg" aria-expanded="${gApen}">${ic('gamepad-2')}<span class="el">${navn}</span>${tid?`<span class="gvt">${tid}</span>`:''}${ic('chevron-down')}</button>${gApen?`<div class="kal meny gvl" role="group" aria-label="What to show">${R.length>VSMIN?`<label class="vsq gvq">${ic('search')}<input id="gvsok" type="text" class="in" value="${esc(gvSok)}" autocomplete="off" spellcheck="false" placeholder="Search games" aria-label="Search games"></label><p class="m gvtom" hidden></p>`:''}<h6>Time of day</h6>${delVelger()}${oktV?'':`<h6>Weeks as</h6>${ukevVelger()}`}<h6>Games</h6><button data-do="gta" data-id="" aria-pressed="${!valgteS.length}"><i>${ic('check')}</i><b>All games</b></button>${R.map(([n,m])=>`<button data-do="gta" data-id="${esc(n)}" aria-pressed="${valgteS.includes(n)}"><i>${ic('check')}</i>${ico(n)}<b class="el">${esc(vis(n))}</b><span class="m">${dur(m)}</span></button>`).join('')}${store.pcti&&!oktV?`<hr><button data-do="oktpc" aria-pressed="${store.oktpc!==false}"><i>${ic('check')}</i><b>Show PC time</b></button>`:''}</div>`:''}</span>`;
}
function oktside(){
  bliMerk([oktV,mnd,ukeVis,ukedagV??'',!!svUt,valgteS,delV].join('|'));
  const S0=gameSess(),har=new Set(S0.map(x=>x.n));valgteS=valgteS.filter(n=>har.has(n));
  const L=S0.filter(x=>(!valgteS.length||valgteS.includes(x.n))&&(!delV||delMin(x)>=.5)&&(oktV!=='alle'||sifMed(sifO)(x))).reverse();
  return['Sessions',S0.length?`${fl(L.length,'session')}, ${dur(delSum(L))} ${delOrd()}.`:'Every time you play, it becomes a session.',(S0.length?oktVelger()+(sifO&&oktV==='alle'?sifKnapp(sifO,'okter'):datoKnapp()):'')+spillVelger(S0),
  (svUt?svSide(S0):'')||maneder(S0,L)||(slettet?`<section>${slettRad(slettet.k)}</section>`:'')||`<section>${tomSide('gamepad-2','No sessions yet','Your first session shows up when you close a game.',seSpill)}</section>`];
}
// Linjen øverst når du har rullet ned: måneden du ser på, og veien opp igjen.
function tilbakeLinje(){
  kantMerk();  const e=document.querySelector('.tbk'),K=[...document.querySelectorAll('.ukw [data-k]')];if(!e)return;const vis=e.parentElement.getBoundingClientRect().top<-160,r=vis&&(K.find(x=>x.getBoundingClientRect().bottom>70)||K.at(-1));e.hidden=!r;if(!r)return;
  const m=r.dataset.k.slice(0,7);e.querySelector('b').textContent=mnavn(m,{month:'long',year:'numeric'});e.querySelector('.m').textContent=MSUM.has(m)?dur(MSUM.get(m)):'';
}
addEventListener('scroll',tilbakeLinje,{capture:true,passive:true});
const tilTopp=()=>{scrollTo({top:0,behavior:glRolig()?'auto':'smooth'});$('main').scrollTo({top:0,behavior:glRolig()?'auto':'smooth'})};
const velgSpill=n=>{valgteS=n?[n]:[];shown=30;gApen=false;ukeBare('')};
const OKTDO={del:k=>{delV=k;shown=30;draw()},gvelg:()=>{gApen=!gApen;gvSok='';draw();if(gApen)$('gvsok')?.focus({preventScroll:true})},
  gta:n=>{const t=document.querySelector('.gvl')?.scrollTop;valgteS=!n?[]:valgteS.includes(n)?valgteS.filter(x=>x!==n):[...valgteS,n];shown=30;draw();gvFinn();const l=document.querySelector('.gvl');if(l)l.scrollTop=t},
  dagi:k=>{if(ukedagV!==null&&(from(k).getDay()+6)%7!==ukedagV){ukedagV=null;ukeOp.set(mandag(+from(k)),true)}apen=k;rettV='';oktMrk='';draw();oktSyn(document.querySelector(`.ur[data-id="${k}"]`));document.querySelector(`[data-do=dagi][data-id="${k}"]`)?.focus({preventScroll:true})},
  tilidag:()=>{mnd='';oktV='';ukeBare('');apen='';oktMrk='';shown=30;draw();tilTopp();document.querySelector('.ur[data-do=dag]')?.focus({preventScroll:true})}};
// Søket i menyen skjuler alt annet enn spillene som passer, med samme treff som i de andre listene. Enter velger det første.
function gvFinn(){
  const l=document.querySelector('.gvl'),q=gvSok.trim(),t=l?.querySelector('.gvtom');if(!t)return;let n=0;for(const b of l.querySelectorAll('[data-do=gta]')){const ja=!q||!!b.dataset.id&&vsRang(b.querySelector('.el').textContent,q.toLowerCase())<9;b.hidden=!ja;if(ja)n++}l.classList.toggle('sokt',!!q);t.hidden=n>0;t.textContent=n?'':`Nothing matches “${q}”.`;
}
document.addEventListener('input',e=>{if(e.target.id==='gvsok'){gvSok=e.target.value;gvFinn()}});
document.addEventListener('keydown',e=>{if(e.target.id==='gvsok'&&e.key==='Enter'&&gvSok.trim()){e.preventDefault();document.querySelector('.gvl [data-do=gta]:not([hidden])')?.click()}});
document.addEventListener('click',e=>{if(gApen&&!e.target.closest?.('.gvw')){gApen=false;draw()}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&gApen){gApen=false;draw();$('gvelg')?.focus()}});
addEventListener('hashchange',()=>{gApen=false;rettV='';slettet=null});
