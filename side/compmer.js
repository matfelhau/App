/* Compare: duellen øverst med hvem som leder nå, hvor klare ukesseirene var, det som skiller dem mest, egen skala, og det som ligger under More about these. Settes inn foran start.js av build.py. */
// Valgene huskes på denne PC-en. cmSkyv er hvor mange punkter den andre kurven er flyttet bakover, og huskes ikke.
const CMV={peri:'uke',seier:'uker',skala:'t',enhet:'sum',mer:'oversikt',hvem:'',lengst:'a',forst:'a',pause:'a',time:17,mnd:'to',spill:[]};let cmSkyv=0,cmSkyvPaa=false,cmDrar=null,cmAltOm=false,cmTil='';
try{const v=JSON.parse(localStorage.getItem('altmulig-compare')||'{}');for(const k in CMV)if(typeof v[k]===typeof CMV[k])CMV[k]=v[k]}catch{}
if(!(CMV.time>=1&&CMV.time<=23))CMV.time=17;
// Det du valgte å sammenligne, er der etter en omstart. Har du ikke valgt noe, er listen tom, og de to mest spilte vises.
CMV.spill=Array.isArray(CMV.spill)?CMV.spill.filter(n=>typeof n==='string'&&n).slice(0,4):[];let toLest=false;
const cmHusk=(k,v)=>{CMV[k]=v;tsHusk('compare',JSON.stringify(CMV))},toHusk=()=>{toLest=true;if(!demo)cmHusk('spill',toS.filter(Boolean))},
  // Det som huskes, hentes først når dataene er lest, for før det finnes ingen av spillene. Spill som er skjult eller slettet, tas ut av det.
  toRydd=()=>{if(demo||!loaded||!CMV.spill.length)return;if(!toLest)toS=[...CMV.spill];toLest=true;const fins=hvFinnes(),L=CMV.spill.filter(fins);if(L.length<CMV.spill.length)cmHusk('spill',L)},
  cmSs=(navn,hva,L)=>`<div class="ss" role="group" aria-label="${navn}">${L.map(([k,t,hv])=>`<button data-do="cmval" data-hva="${hva}" data-id="${k}" aria-pressed="${CMV[hva]===k}" ${hv?sperret(t,hv):''}>${t}</button>`).join('')}</div>`;
const cmDato=(k,aar=false)=>fmt(dayAt(k),{day:'numeric',month:'short',...(aar&&dayAt(k).getFullYear()!==dayAt(0).getFullYear()?{year:'numeric'}:{})});
/* ---------- Hvem leder i dag, denne uka, denne måneden og i alt ---------- */
// Spillene i hvert sitt felt, med det samme store bildet som på siden for spillet. Et spill uten bilde, en gruppe og et program får fargen det har i grafene.
function cmFelt(n,m,f){
  const x=!hvType(n)&&!hvLag(n)&&n!==ALLE&&catOf(n)==='Spill'&&medNavn(n);if(x)VIST.set(x.id,x);const bi=x&&spillBilde(x);
  return`<div class="cduf" style="--t:${f}">${bi?`<span class="bi" data-pic="${esc(x.id)}"></span>`:x?storIko(x):hvIko(n)}<p><span class="el" title="${hvE(n)}">${hvE(n)}</span><b>${dur(m)}</b></p></div>`;
}
function cmNaa(V,X,F){
  const a=Math.max(0,age()),P={dag:[0,'today'],uke:[(dayAt(0).getDay()+6)%7,'this week'],mnd:[dayAt(0).getDate()-1,'this month'],alt:[a,'in total']},[k,t]=P[CMV.peri]||P.uke,M=CMV.peri==='alt'?X:V.map(n=>({n,m:k?span(Math.min(a,k),0,toFilter(n)):mins(0,toFilter(n))})),L=[...M].sort((x,y)=>y.m-x.m),d=visDiff(L[0].m,L[1].m),spilt=L[0].m>=1,fler=V.length>2;
  const hvem=!spilt?`<span>${fler?'None of them':'Neither of them'} ${V.every(hvOkt)?'played':'used'} ${t}</span>`:d<1?`<span>${fler?`${hvE(L[0].n)} and ${hvE(L[1].n)} are level`:'Level'}</span>`:`<span class="el">${hvE(L[0].n)}</span> <span>${n1(L[0].n)} ${dur(cmSkiller(L[0].m,L[1].m))} ahead</span>`;
  return`<div class="cdu${fler?' cduo':''}" data-ant="${V.length}"><div class="cdub">${M.map((x,i)=>cmFelt(x.n,x.m,F[i])).join('')}</div>${cmSs('Who leads','peri',[['dag','Today'],['uke','Week'],['mnd','Month'],['alt','Total']])}<p class="cduv" role="status">${hvem}</p><u>${spilt?M.map((x,i)=>x.m>0?`<i data-n="${hvE(x.n)}" style="flex:${x.m};background:${F[i]}"></i>`:'').join(''):''}</u></div>`;
}
/* ---------- Duellen glir ---------- */
// Bytter du periode, glir streken under bildene til den nye stillingen, og tallene toner inn (Mathias valgte A 2.1.2027, an-duell). cduFor og cduGli kalles fra cmkuFor og cmkuGli i compare.js.
function cduDel(){
  const d=document.querySelector('#view .cdu');if(!d)return null;const B=new Map(glAlle(':scope>.cdub:not(.glut)>.cduf',d).map(e=>[e.querySelector('.el').title,{e,b:e.querySelector('b')}]));
  return{d,B,n:[...B.keys()].join('\n'),k:d.querySelector('.ss [aria-pressed=true]')?.dataset.id,I:new Map(glAlle(':scope>u>i,:scope>i.glut',d).map(e=>[e.dataset.n,{e}])),v:d.querySelector('.cduv')};
}
// Plassen måles fra hjørnet av duellen, for linjen over den kan bytte høyde. En farge på streken som er på vei bort (glut), er med, så den kan snu der den er.
const cduPlass=(d,e)=>{const o=d.getBoundingClientRect(),r=e.getBoundingClientRect();return{x:r.left-o.left,y:r.top-o.top,w:r.width,h:r.height}};
// Et bilde som er på vei ut, ligger i et eget lag (.cdub.glut) under de andre.
const cduFor=()=>{const x=cduDel();if(!x)return null;for(const q of x.B.values()){q.t=q.b.textContent;q.r=cduPlass(x.d,q.e);q.G=CDUB.map(s=>glGaar(s?q.e.querySelector(s):q.e))}for(const q of x.I.values())Object.assign(q,cduPlass(x.d,q.e),{G:glGaar(q.e),ut:q.e.matches('.glut')});return{...x,lag:glAlle(':scope>.cdub.glut',x.d),vt:x.v.textContent,vG:glGaar(x.v)}},CDUB=['','p','b'];
function cduGli(F){
  const N=cduDel();if(!N||N.d===F.d)return;const samme=N.n===F.n,[a,b]=[F.B,N.B].sort((x,y)=>x.size-y.size),ny=N.k!==F.k,fersk=glFersk();
  // Bare når ett eller flere er tatt ut eller lagt til. Bytter du ett spill med et annet, er det en ny duell.
  if(!samme&&!(fersk&&a.size<b.size&&[...a.keys()].every(n=>b.has(n)))||ny&&!fersk)return;
  const videre=(e,f,i)=>glVidere(i?e.querySelector(CDUB[i]):e,f?.G[i]||[]);
  if(samme){for(const[n,q]of N.B){const f=F.B.get(n);videre(q.e,f,0);videre(q.e,f,1)}N.d.prepend(...F.lag)}else cduBilder(N,F);
  if(samme&&!ny){for(const[n,q]of N.I)glVidere(q.e,F.I.get(n)?.ut?[]:F.I.get(n)?.G||[]);N.d.append(...[...F.I].filter(([n,q])=>q.ut&&!N.I.has(n)).map(([,q])=>q.e))}else cduStrek(N,F);
  for(const[n,q]of N.B){const f=F.B.get(n);if(ny&&f&&q.b.textContent!==f.t)glSpill(q.b,[{opacity:0,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:280});else videre(q.e,f,2)}
  if(ny&&N.v.textContent!==F.vt)glSpill(N.v,[{opacity:0},{opacity:0,offset:.3},{opacity:1}],{duration:420});else if(samme)glVidere(N.v,F.vG);
}
/* Tar du ut et spill, glir de andre sammen over plassen dets. Legger du til ett, gjør de plass (Mathias valgte A 2.1.2027, an-duellut). */
// Alle bildene tas ut av rutenettet mens de glir. Det som går ut, og det som er nytt, ligger stille under til de andre har dekket eller gitt fra seg plassen.
function cduBilder(N,F){
  const T={duration:420,easing:GLSTOR},L=[...N.B].map(([n,q])=>[q,cduPlass(N.d,q.e),F.B.get(n)?.r,q.e.querySelector('p')]).map(x=>[...x,x[3].offsetWidth]),K=(r,zIndex)=>({position:'absolute',left:r.x+'px',top:r.y+'px',width:r.w+'px',height:r.h+'px',zIndex});
  // Fire spill i et smalt vindu står i to rader, og da bytter duellen høyde. Der byttes bildene med en gang.
  if([...L.map(x=>x[1]),...[...F.B.values()].map(q=>q.r)].some(r=>r.y>1))return;
  for(const[q,r,f,p,b]of L){glSpill(q.e,[K(f||r,f?1:0),K(r,f?1:0)],T);if(f){const m={maxWidth:b+1+'px'};glSpill(p,[m,m],T)}} // Ellers kortes navnet av mens bildet er smalt.
  const ut=[...F.B].filter(([n])=>!N.B.has(n)),lag=F.lag.filter(l=>!N.B.has(l.dataset.n));
  for(const[n,{e,r}]of ut){
    for(const x of[e,...glAlle('*',e)])for(const a of x.getAnimations())a.cancel();e.removeAttribute('data-pic');for(const x of glAlle('[data-pic]',e))x.removeAttribute('data-pic');
    for(const x of glAlle(':scope>:not(.bi)',e))x.style.visibility='hidden';e.style.cssText+=`;position:absolute;left:${r.x}px;top:${r.y}px;width:${r.w}px;height:${r.h}px`;
    const l=document.createElement('div');l.className='cdub glut';l.dataset.n=n;l.setAttribute('aria-hidden','true');l.append(e);lag.push(l);glSpill(l,[{opacity:1},{opacity:1}],T).finished.finally(()=>l.remove());
  }
  N.d.prepend(...lag);
}
// Fargene flyttes og strekkes med transform, så siden ikke regnes ut på nytt for hvert bilde. En farge som er ny, vokser fram fra den foran seg, og en som forsvinner, krymper inn til den.
function cduStrek(N,F){
  const T={duration:420,easing:GLSTOR},topp=cduPlass(N.d,N.d.querySelector(':scope>u')).y,kant=(L,i,M)=>{for(i--;i>=0;i--){const q=M.get(L[i][0]);if(q)return q.x+q.w}return 0};for(const q of N.I.values())Object.assign(q,cduPlass(N.d,q.e));
  const L=[...N.I],G=[...F.I].sort((a,b)=>a[1].x-b[1].x),K=(q,a,b)=>[a,b].map(p=>({transform:`translateX(${p.x-q.x}px) scaleX(${p.w/q.w})`}));
  L.forEach(([n,q],i)=>{const f=F.I.get(n)||{x:kant(L,i,F.I),w:0};if(Math.abs(f.x-q.x)+Math.abs(f.w-q.w)>.5)glSpill(q.e,K(q,f,q),T)});
  G.forEach(([n,q],i)=>{if(N.I.has(n)||q.w<.5)return;const e=document.createElement('i');e.className='glut';e.dataset.n=n;e.setAttribute('aria-hidden','true');e.style.cssText=`position:absolute;left:${q.x}px;top:${topp}px;width:${q.w}px;height:${q.h}px;background:${q.e.style.background}`;N.d.append(e);glSpill(e,K(q,q,{x:kant(G,i,N.I),w:0}),{...T,fill:'forwards'}).finished.finally(()=>e.remove())});
}
/* ---------- Tallene i alt, eller regnet om per dag, uke eller måned ---------- */
const CMENH={sum:['Total',0],dag:['Per day',1],uke:['Per week',7],mnd:['Per month',365.25/12]};
const cmEnh=()=>{const e=CMENH[CMV.enhet]||CMENH.sum;return age()+1<(CMV.enhet==='uke'?7:CMV.enhet==='mnd'?28:0)?CMENH.sum:e};
const cmOm=(m,dager)=>{const[,d]=cmEnh();return d?m/Math.max(1,dager)*d:m},cmOmT=t=>{const[n,d]=cmEnh();return d?`${n}, ${t}`:t==='all time'?'In total':t[0].toUpperCase()+t.slice(1)};
/* ---------- Ukene: søyler ut fra midten, eller de klareste seirene ---------- */
// ut er detaljene for uken som er åpen. De hører til søylene, og er ikke med når Biggest vises.
function cmSeire(V,F,U,M,open,ut){
  const spilt=M.filter(m=>m[0]||m[1]),v=[0,1].map(i=>spilt.filter(m=>m[i]>m[1-i]).length),D=M.map(m=>m[0]-m[1]),opp=Math.max(0,...D),ned=Math.max(0,...D.map(d=>-d)),sum=opp+ned||1,mid=opp/sum*100,størst=D.reduce((b,d,i)=>Math.abs(d)>Math.abs(D[b])?i:b,0),storst=CMV.seier==='storst'&&v[0]+v[1]>=4,ev=Math.max(1,Math.ceil(U.length/6));
  const sub=`${hvE(V[0])} ${v[0]}, ${hvE(V[1])} ${v[1]}${storst?'. Clearest wins first':''}`,ctl=v[0]+v[1]>=4?cmSs('Show','seier',[['uker','Weeks'],['storst','Biggest']]):'';
  if(!spilt.length)return[sub,ctl,empty('No weeks with either of them yet.')];
  const tip=(b,m)=>esc(`${b.full}\n${hvTip(V[0])}\t${dur(m[0])}\n${hvTip(V[1])}\t${dur(m[1])}`);
  if(storst){const L=D.map((d,i)=>[i,d]).filter(x=>x[1]).sort((a,b)=>Math.abs(b[1])-Math.abs(a[1])).slice(0,6),mx=Math.abs(L[0][1]);return[sub,ctl,`<div class="cst">${L.map(([i,d])=>`<div tabindex="0" data-tip="${tip(U[i],M[i])}"><span>${esc(U[i].full)}</span>${hvIko(V[d>0?0:1])}<span class="bar"><i style="width:${Math.abs(d)/mx*100}%;background:${F[d>0?0:1]}"></i></span><b>${dur(Math.abs(d))}</b></div>`).join('')}</div>`]}
  return[sub,ctl,`<div class="cse${D[størst]<0?' cseu':''}">${U.map((b,i)=>{const d=D[i],h=Math.abs(d)/sum*100,w=d===0?-1:d>0?0:1;return`<button data-do="cmuke" data-id="${key(dayAt(b.a))}" aria-expanded="${i===open}" aria-label="${esc(`${b.full}. ${w<0?'Level':`${hvNavn(V[w])} by ${dur(Math.abs(d))}`}`)}" data-tip="${tip(b,M[i])}"><span><i style="${w<0?`top:calc(${mid}% - 1px);height:2px;background:var(--edge)`:`background:${F[w]};height:max(2px,${h}%);${w?`top:${mid}%`:`bottom:${100-mid}%`}`}"></i>${i===størst&&d?`<b class="${w?'u':''} ${i<U.length*.2?'v':i>U.length*.8?'h':''}" style="${w?`top:${mid+h}%`:`bottom:${100-mid+h}%`}">${dur(Math.abs(d))}</b>`:''}</span><em>${(U.length-1-i)%ev?'':b.l}</em></button>`}).join('')}<u style="top:calc((100% - 22px - var(--cseu,0px))*${mid/100})"></u></div>${ut}`];
}
/* ---------- Det som skiller dem mest ---------- */
// Sammenligner hvor stor del av hvert spill sin egen tid som ligger der, så et spill du alltid spiller mest, ikke vinner alle stedene. {hva: 'time'|'dag', i: plassene, q: hvem, t: teksten}.
function cmSkille(V,alder){
  if(alder<13)return null;const T=V.map(n=>doegnTimer(n)),S=T.map(add);if(S.some(s=>s<60))return null;let B=null;const prov=(d,o)=>{if(d>.12&&(!B||d>B.d))B={d,...o}},gang=(hi,lo,n)=>lo<1?`all ${n}`:hi/lo>=1.5?`${nf(Math.round(hi/lo*10)/10,1)} times as much ${n}`:`more ${n}`;
  const H=cmTimeRekka(T);for(let i=0;i<H.length;i++)for(let l=2;l<=5&&i+l<=H.length;l++){const h=H.slice(i,i+l),a=T.map(t=>add(h.map(x=>t[x])));for(const q of[0,1])if(a[q]>a[1-q]&&h.every(x=>T[q][x]>=T[1-q][x]))prov(a[q]/S[q]-a[1-q]/S[1-q]-l*.012,{hva:'time',i,l,q,t:`${i+l===H.length?`After ${p2(h[0])}:00`:`${p2(h[0])}:00 to ${p2((h.at(-1)+1)%24)}:00`}, ${gang(a[q],a[1-q],hvE(V[q]))}`})}
  const uk=cmUkesnitt(V,alder),us=uk.map(add);for(let i=0;i<7;i++)for(const q of[0,1])if(uk[q][i]>uk[1-q][i]&&us[0]&&us[1])prov(uk[q][i]/us[q]-uk[1-q][i]/us[1-q],{hva:'dag',i,q,t:`${fmt(new Date(2024,0,1+i),{weekday:'long'})}s, ${gang(uk[q][i],uk[1-q][i],hvE(V[q]))}`});
  return B;
}
// Timene som vises i Who owns the hour: den lengste pausen uten spilling klippes bort, så kvelden henger sammen over midnatt.
function cmTimeRekka(T){const brukt=T[0].map((x,i)=>x>=.5||T[1][i]>=.5);let fra=0,lengst=-1;for(let i=0;i<24;i++){let n=0;while(n<24&&!brukt[(i+n)%24])n++;if(n>lengst){lengst=n;fra=(i+n)%24}}return Array.from({length:Math.max(8,24-Math.max(0,lengst))},(_,i)=>(fra+i)%24)}
const cmUkesnitt=(V,alder)=>V.map(n=>{const s=Array(7).fill(0),c=Array(7).fill(0);for(let k=Math.min(84,alder);k>=1;k--){const i=(dayAt(k).getDay()+6)%7;s[i]+=mins(k,toFilter(n));c[i]++}return s.map((x,i)=>c[i]?x/c[i]:0)});
const cmRamme=(B,hva,n,F)=>B?.hva===hva?`<span class="csk ${B.i+(B.l||1)/2>n/2?'h':''}" style="left:${B.i/n*100}%;width:${(B.l||1)/n*100}%;--c:${F[B.q]}"><b>${B.t}</b></span>`:'';
/* ---------- Dagen ledelsen snudde ---------- */
function cmSnuBoks(e){
  const[k,j]=e.dataset.cmsn.split('|').map(Number),V=toValgt();if(!V)return'';const a=+dayAt(k),t=+dayAt(k-1),S=V.every(hvOkt)?gameSess().filter(s=>s.s>=a&&s.s<t&&V.some(n=>hvMed(n,s.n))).slice(0,6):[],L=ledelse(V),i=L?L.k0-k:-1,d=L?.D[0][i]===undefined?0:cmSkiller(L.D[0][i],L.D[1][i]);
  return`<h6>${fmt(dayAt(k),{weekday:'long',day:'numeric',month:'long'})}</h6>${S.map(s=>`<div class="ttr">${ico(s.n)}<span>${klok(s.s)} to ${klokE(s)}</span><b>${dur(s.m)}</b></div>`).join('')||V.map(n=>`<div class="ttr">${hvIko(n)}<span class="el">${hvE(n)}</span><b>${dur(mins(k,toFilter(n)))}</b></div>`).join('')}<p class="m">${hvE(V[j])} went ${d>=1?dur(d)+' ahead':'past'} that day</p>`;
}
TITT.push(['[data-cmsn]',0,cmSnuBoks,e=>'snu'+e.dataset.cmsn]);
/* ---------- Kurvene: timer eller egen skala, og en kurve du kan skyve ---------- */
const CMSK={t:'Hours',b:'% of its best',v:'Against its usual'},cmSkalaPaa=()=>age()>=27,cmSkNaa=()=>cmSkalaPaa()&&CMSK[CMV.skala]?CMV.skala:'t';
const cmSkalaKnapp=to=>`<button class="bt" id="cmskb" data-do="cmskala" data-id="${to?2:3}" aria-haspopup="menu">${CMSK[cmSkNaa()]}${ic('chevron-down')}</button>`;
function cmGraf(V,kurver,P,g,sub){
  const sk=cmSkNaa(),ord={d:'day',u:'week',m:'month'}[g],to=V.length===2,paa=to&&cmSkyvPaa&&cmSkalaPaa()&&P.length>3,s=paa?Math.max(3-P.length,Math.min(P.length-3,cmSkyv)):0;
  const K=kurver.map(x=>{if(sk==='t')return x;const D=x.D.slice(0,-1).filter(v=>v>=1),m=sk==='b'?Math.max(1,...x.D):Math.max(1,add(x.D.slice(0,-1))/Math.max(1,x.D.length-1));return{...x,D:x.D.map(v=>D.length||v?v/m*100:0)}}),valg=sk==='t'?{}:sk==='b'?{tid:false,vis:v=>Math.round(v)+'%',aks:v=>v+'%'}:{tid:false,vis:v=>cmPst(v-100),aks:v=>v===100?'Usual':cmPst(v-100)};
  if(s){const D=K[1].D;K[1]={...K[1],D:D.map((_,i)=>D[i+s]??null)};valg.tom='–'}
  if(g!=='d'&&!s)valg.naa=periodeGaatt(g);
  const tekst=s?`${hvE(V[1])} moved ${fl(Math.abs(s),ord)} ${s>0?'back':'forward'}`:paa?`Drag the graph to move ${hvE(V[1])}`:sk==='b'?`${sub}, 100% is the best ${ord} for each`:sk==='v'?`${sub}, against a usual ${ord} for each`:sub;
  return{tekst,knapp:paa?`<button class="bt" data-do="cmskyv">Put it back</button>`:'',html:P.length>1?paa?`<div class="csy" tabindex="0" role="slider" aria-label="Move ${hvE(V[1])}" aria-valuemin="${3-P.length}" aria-valuemax="${P.length-3}" aria-valuenow="${s}" aria-valuetext="${s?`${fl(Math.abs(s),ord)} ${s>0?'back':'forward'}`:'Not moved'}" data-n="${P.length}">${linjer(K,P,valg)}</div>`:linjer(K,P,valg):empty('Shows up after two days.')};
}
const cmPst=v=>{v=Math.round(v);return(v>0?'+':v<0?'−':'')+Math.abs(v)+'%'};
document.addEventListener('pointerdown',e=>{const c=e.button===0&&e.target.closest?.('.csy');if(!c)return;const r=c.querySelector('.tog').getBoundingClientRect();cmDrar={x:e.clientX,s:cmSkyv,st:r.width/(+c.dataset.n-1),n:+c.dataset.n}});
document.addEventListener('pointermove',e=>{if(!cmDrar)return;const D=cmDrar,s=Math.max(3-D.n,Math.min(D.n-3,D.s-Math.round((e.clientX-D.x)/D.st)));if(s!==cmSkyv){cmSkyv=s;tip.hidden=true;draw()}});
for(const t of['pointerup','pointercancel','blur'])addEventListener(t,()=>{cmDrar=null});
document.addEventListener('keydown',e=>{const c=e.target.classList?.contains('csy')&&/^Arrow(Left|Right)$/.test(e.key)&&e.target;if(!c)return;e.preventDefault();const n=+c.dataset.n;cmSkyv=Math.max(3-n,Math.min(n-3,cmSkyv+(e.key==='ArrowLeft'?1:-1)));draw();document.querySelector('.csy')?.focus({preventScroll:true})});
/* ---------- More about these ---------- */
const cmFler=n=>n===2?'these two':n===3?'these three':'these four';
// Dagene med minst to ulike spill, eldst først: [dag, spillene i rekkefølge].
function cmFlereSpill(){const a=+dayAt(365),D=new Map;for(const s of gameSess()){if(s.s<a||s.m<5)continue;const k=key(s.s);(D.get(k)||D.set(k,[]).get(k)).push(s.n)}return[...D].filter(([,L])=>new Set(L).size>1).sort((x,y)=>x[0]<y[0]?-1:1)}
function cmDagerMed(n,alder){const M=[],U=[];for(let k=Math.min(365,alder);k>=1;k--)(mins(k,toFilter(n))>=1?M:U).push(k);return[M,U]}
const cmLange=n=>{const a=+dayAt(29);return gameSess().filter(s=>s.s>=a&&s.m>=5&&hvMed(n,s.n)).sort((x,y)=>y.m-x.m)};
// Delene: [id, navn, hvorfor den ikke er klar, innholdet: [under, knapper, html]].
const CMMER=[
  ['lengst','Longest sessions',(V)=>V.some(n=>cmLange(n).length<5)?'Needs five sessions of each in the last 30 days':'',(V,F)=>{
    const to=V.length===2,b=CMV.lengst==='b'||!to,ctl=to?cmSs('Show','lengst',[['a','Five each'],['b','Top ten']]):'';
    if(b){const L=V.flatMap(n=>cmLange(n)).sort((x,y)=>y.m-x.m).slice(0,10),A=V.map(n=>[n,L.filter(s=>hvMed(n,s.n)).length]).sort((x,y)=>y[1]-x[1]);return[`Last 30 days. ${hvE(A[0][0])} ${n1(A[0][0])==='are'?'have':'has'} ${A[0][1]} of the 10 longest`,ctl,`<ol class="cl10">${L.map((s,i)=>`<li><span class="m">${i+1}</span>${ico(s.n)}<span><b>${dur(s.m)}</b><small class="m">${cmDato(-until(key(s.s)))}</small></span></li>`).join('')}</ol>`]}
    const L=V.map(n=>cmLange(n).slice(0,5)),mx=Math.max(...L.flat().map(s=>s.m)),v=L[0].filter((s,i)=>visMin(s.m)>visMin(L[1][i].m)).length,w=L[1].filter((s,i)=>visMin(s.m)>visMin(L[0][i].m)).length,s=(x,q,tapte)=>`<div class="${q?'b':''} ${tapte?'tapte':''}"><p><b>${dur(x.m)}</b><span class="m">${cmDato(-until(key(x.s)))}</span></p><i style="width:${x.m/mx*100}%;background:${F[q]}"></i></div>`;
    return[`Last 30 days. ${v===w?`${v} rounds each`:`${hvE(V[v>w?0:1])} wins ${Math.max(v,w)} of 5 rounds`}`,ctl,`<div class="cl5">${L[0].map((x,i)=>s(x,0,x.m<L[1][i].m)+`<span class="m">${i+1}</span>`+s(L[1][i],1,L[1][i].m<x.m)).join('')}</div>`]}],
  ['uker','Weeks won',(V,a)=>a<6?'Ready after a week of tracking':'',cmUker],
  ['time','Hours of the day',()=>'',cmTimer],
  ['dag','Weekdays',()=>'',cmUkedager],
  ['forst','First and last',()=>cmFlereSpill().length<5?'Needs five days with more than one game':'',()=>{
    const D=cmFlereSpill(),ctl=cmSs('Show','forst',[['a','Share'],['b','Day by day']]);
    if(CMV.forst==='b')return['The last seven days with more than one game',ctl,`<div class="cfd">${D.slice(-7).map(([k,L])=>{const R=L.filter((n,i)=>n!==L[i-1]);return`<div><span class="m">${fmt(from(k),{weekday:'short',day:'numeric'})}</span>${R.slice(0,5).map(n=>`<span data-tip="${esc(vis(n))}">${ico(n)}</span>`).join(ic('arrow-down'))}${R.length>5?`<span class="m">+${R.length-5}</span>`:''}</div>`}).join('')}</div>`];
    const rad=(t,i)=>{const C=new Map;for(const[,L]of D)C.set(L.at(i),(C.get(L.at(i))||0)+1);const R=rank(C),v=R.slice(0,4),f=ulikeFarger(v.map(x=>x[0])),r=D.length-add(v.map(x=>x[1]));return`<div><p>${t}</p><div class="cfb">${v.map(([n,x],q)=>`<span style="flex:${x}"><i style="background:${f[q]}"></i><span data-tip="${esc(`${vis(n)}\t${fl(x,'day')}`)}">${ico(n)}${Math.round(x/D.length*100)}%</span></span>`).join('')}${r?`<span style="flex:${r}"><i></i><span class="m">Others ${Math.round(r/D.length*100)}%</span></span>`:''}</div></div>`};
    return[`On the ${fl(D.length,'day')} you played more than one game`,ctl,`<div class="cfl">${rad('You start with',0)}${rad('You end with',-1)}</div>`]}],
  ['pause','Breaks',(V,a)=>a<13?'Ready after two weeks of tracking':'',(V,F,alder)=>{
    const ctl=cmSs('Show','pause',[['a','Longest'],['b','Whole year']]),fra=Math.min(364,alder),R=V.map(n=>{const f=forsteDag(n),k0=Math.min(fra,f?-until(f):0);let b=null,s=-1;const H=[];for(let k=k0;k>=-1;k--){const p=k<0||(k?mins(k,toFilter(n)):teller(toFilter(n)))>=1;if(!p&&k===0)continue;if(!p&&s<0)s=k;else if(p&&s>=0){const e=k+1,l=s-e+1;H.push([s,e,l]);if(l>0&&(!b||l>b[2]))b=[s,e,l];s=-1}}return{n,k0,b,H}}),mx=Math.max(1,...R.map(r=>r.b?.[2]||0)),tid=alder>=364?'last 12 months':`since ${cmDato(fra)}`;
    if(CMV.pause==='b'){const M=[];for(let k=fra;k>=0;k--)if(dayAt(k).getDate()===1)M.push(k);const x=k=>(fra-k)/(fra+1)*100,st=Math.max(1,Math.ceil(M.length/6));return[`Coloured when you ${V.every(hvOkt)?'played':'used it'}, open after two days or more without, ${tid}`,ctl,`<div class="cps">${R.map((r,i)=>`<div>${hvIko(r.n)}<b class="el">${hvE(r.n)}</b><span><i style="left:${x(r.k0)}%;right:0;background:${F[i]}"></i>${r.H.filter(h=>h[2]>1).map(([a,b,l])=>`<u style="left:${x(a)}%;width:${l/(fra+1)*100}%" data-tip="${esc(`${fl(l,'day')} without\n${gtEt(a,b)}`)}"></u>`).join('')}</span></div>`).join('')}<div class="cpa"><span></span><span></span><span>${M.filter((_,i)=>(M.length-1-i)%st===0).map(k=>`<em style="left:${x(k)}%">${fmt(dayAt(k),{month:'short'})}</em>`).join('')}</span></div></div>`]}
    return[`Days in a row without ${V.every(hvOkt)?'the game':'it'}, ${tid}`,ctl,`<div class="cpl">${R.map((r,i)=>`<div>${hvIko(r.n)}<b class="el">${hvE(r.n)}</b><span class="bar"><i style="width:${(r.b?.[2]||0)/mx*100}%;background:${F[i]}"></i></span><span><b>${r.b?fl(r.b[2],'day'):'No breaks'}</b><small class="m">${r.b?gtEt(r.b[0],r.b[1]):'Every day'}</small></span></div>`).join('')}</div>`]}],
  ['skillet','Before and after',()=>add(doegnTimer())<60?'Ready after an hour of games':'',()=>{
    const N=samling().filter(x=>x.m>=1).map(x=>[x.n,doegnTimer(x.n)]),T=doegnTimer(),mx=Math.max(...T),t=CMV.time,del=(a,b)=>{const s=add(T.slice(a,b))||1,R=N.map(([n,x])=>[n,add(x.slice(a,b))/s*100]).filter(x=>x[1]>=.5).sort((x,y)=>y[1]-x[1]).slice(0,3),f=ulikeFarger(R.map(x=>x[0]));return R.length?R.map(([n,p],i)=>`<div>${ico(n)}<span class="bar"><i style="width:${p}%;background:${f[i]}"></i></span><b>${Math.round(p)}%</b></div>`).join(''):'<p class="m">No games then</p>'};
    return[`All your games, last ${fl(Math.min(12,Math.max(1,Math.ceil(age()/7))),'week')}. Drag the line to another hour`,'',`<div class="csd"><div>${T.map((m,h)=>`<i class="${h<t?'f':''}" style="height:${m/mx*100}%" data-tip="${p2(h)}:00 to ${p2((h+1)%24)}:00\t${dur(m)}"></i>`).join('')}<u style="left:${t/24*100}%"></u><input type="range" id="cmtime" min="1" max="23" value="${t}" aria-label="Split the day at" aria-valuetext="${p2(t)}:00"></div>${dhAkse()}<div class="csh"><section><p>Before ${p2(t)}:00</p>${del(0,t)}</section><section><p>From ${p2(t)}:00</p>${del(t,24)}</section></div></div>`]}],
  ['medog','With and without',(V,a)=>V.every(n=>cmDagerMed(n,a).some(L=>L.length<5))?'Needs five days with one of them and five without':'',(V,F,alder)=>{
    const kan=n=>cmDagerMed(n,alder).every(L=>L.length>=5),X=V.includes(CMV.hvem)&&kan(CMV.hvem)?CMV.hvem:V.find(kan),[M,U]=cmDagerMed(X,alder),ok=n=>catOf(n)!==HIDE,snitt=L=>{const S=new Map;for(const k of L){const A=store.days[dagNk(k)]?.a||{};for(const n in A)if(A[n]>0&&!hvMed(X,n)&&ok(n))S.set(n,(S.get(n)||0)+A[n])}for(const[n,m]of S)S.set(n,m/L.length);return S},a=snitt(M),b=snitt(U),pc=L=>add(L.map(k=>mins(k,'')))/L.length,R=[...new Set([...a.keys(),...b.keys()])].map(n=>[n,a.get(n)||0,b.get(n)||0]).sort((x,y)=>y[1]+y[2]-x[1]-x[2]).filter(x=>x[1]+x[2]>=1).slice(0,6),mx=Math.max(1,...R.flatMap(r=>[r[1],r[2]])),f=F[V.indexOf(X)],pm=v=>Math.abs(v)<1?'Same':`${v>0?'+':'−'}${dur(Math.abs(v))}`;
    return[`An average day with ${hvE(X)} against a day without it`,`<div class="ss" role="group" aria-label="With and without">${V.map(n=>`<button data-do="cmval" data-hva="hvem" data-id="${esc(n)}" aria-pressed="${n===X}" ${kan(n)?'':sperret(hvNavn(n),'Needs five days with it and five without')}>${hvE(n)}</button>`).join('')}</div>`,`<div class="cmo"><div><span class="m">Days with it</span><b>${dur(pc(M))}</b><span class="m">on the PC, over ${fl(M.length,'day')}</span></div><div><span class="m">Days without</span><b>${dur(pc(U))}</b><span class="m">on the PC, over ${fl(U.length,'day')}</span></div><div><span class="m">Difference</span><b>${pm(pc(M)-pc(U))}</b></div></div><div class="cmo2">${R.map(([n,x,y])=>`<div tabindex="0" data-tip="${esc(`${vis(n)}\nWith\t${dur(x)}\nWithout\t${dur(y)}`)}">${ico(n)}<b class="el">${esc(vis(n))}</b><span><i style="width:${x/mx*100}%;background:${f}"></i><i style="width:${y/mx*100}%"></i></span><b>${pm(x-y)}</b></div>`).join('')||'<p class="m">Nothing else on those days</p>'}</div>`]}]
];
// Overview: formen til venstre og tallene til høyre. Formen viser hvert spill mot det som har mest av det samme.
function cmOversikt(V,F,alder){
  const to=V.length===2,enkle=V.every(n=>toNavn().includes(n)),H=Array.isArray(store.league?.hist)?store.league.hist:[],d=v=>v>=1?dur(v):'–',pst=v=>Math.round(v)+'%',dato=n=>{const k=forsteDag(n);return k?fmt(from(k),{day:'numeric',month:'short',...(k.startsWith(iAar())?{}:{year:'numeric'})}):'–'};
  const X=V.map(n=>{const T=hvTimer(n),t=toTall(n,alder,0);let helg=0,alt=0,store2=0;for(let k=alder;k>=0;k--){const m=k?mins(k,toFilter(n)):teller(toFilter(n));alt+=m;if([0,6].includes(dayAt(k).getDay()))helg+=m;if(m>=120)store2++}return{n,t,best:hvTall(n)?.best||0,kveld:add(T.slice(17))/(add(T)||1)*100,helg:helg/(alt||1)*100,store2}});
  // Med tre eller fire står de første i tabellen over. Med to står lengste og vanlige økt i rutene øverst.
  const R=[...(to?[['Sessions',x=>nf(x.t.o)],['Days played',x=>nf(x.t.d)],...(V.every(hvOkt)?[]:[['Average session',x=>d(x.t.s)],['Longest session',x=>d(x.t.l)]]),['Best days in a row',x=>nf(x.best)]]:[]),['After 17:00',x=>pst(x.kveld)],['First played',x=>dato(x.n)],['On weekends',x=>pst(x.helg)],['Days over 2 h',x=>nf(x.store2)],...(enkle?[[`Card in ${iAar()}`,x=>rang(jHvor(x.n)?.m||0)[0]],['Weeks as league winner',x=>nf(H.filter(h=>h.m===x.n).length)]]:[])],kutt=to&&!cmAltOm?5:R.length;
  const A=[['Long sessions',x=>x.t.s],['Evenings',x=>x.kveld],['Weekends',x=>x.helg],['Days in a row',x=>x.best],['Often',x=>x.t.d],['Big days',x=>x.store2]],mx=A.map(([,f])=>Math.max(...X.map(f),1e-9)),pkt=(i,r)=>{const v=(i*60-90)*Math.PI/180;return`${(50+Math.cos(v)*r).toFixed(1)} ${(50+Math.sin(v)*r).toFixed(1)}`},bane=L=>'M'+L.map((r,i)=>pkt(i,r)).join('L')+'Z';
  const form=alder<13?'':`<div class="cfo" data-cmdel="form"><svg viewBox="0 0 100 100" aria-hidden="true">${[1,.66,.33].map(r=>`<path class="n" d="${bane(A.map(()=>r*42))}"/>`).join('')}${X.map((x,i)=>`<path style="--c:${F[i]}" d="${bane(A.map(([,f],j)=>Math.max(.04,f(x)/mx[j])*42))}"/>`).join('')}</svg>${A.map(([t],i)=>`<span class="cf${i}">${t}</span>`).join('')}</div>`;
  return`<div class="cfv${form?'':' cfve'}">${form}<div data-cmdel="fakta"><table><thead><tr><td></td>${V.map((n,i)=>`<th scope="col" style="width:${[32,25,20][V.length-2]}%" title="${hvE(n)}"><span><i style="background:${F[i]}"></i>${hvIko(n)}<b class="el">${hvE(n)}</b></span></th>`).join('')}</tr></thead><tbody>${R.slice(0,kutt).map(([t,f])=>`<tr><th scope="row">${t}</th>${X.map(x=>`<td>${f(x)}</td>`).join('')}</tr>`).join('')}</tbody></table>${to&&R.length>5?`<button class="bt" data-do="cmaltom" aria-expanded="${cmAltOm}">${cmAltOm?'Show fewer':`Show all ${R.length}`}</button>`:''}</div></div>`;
}
// De fire fanene, og delene i hver av dem. Form og fakta var egne faner før, og tegnes av cmOversikt.
const CMFANER=[['oversikt','Overview',['form','fakta']],['naar','When',['time','dag','forst']],['okter','Sessions',['lengst','pause']],['tid','Over time',['uker','skillet','medog']]],cmFaneFor=k=>(CMFANER.find(f=>f[0]===k||f[2].includes(k))||CMFANER[0])[0];
// Disse måler to spill mot hverandre. Med tre eller fire står tallene i tabellen over.
const CMTO=['uker','time','dag'];
// En gammel adresse eller et gammelt valg (#to/uker, og data-id med navnet på en fane som er borte) åpner fanen delen ligger i nå, og ruller til den.
function cmGaaTil(k){if(!CMFANER.some(f=>f[2].includes(k)))return false;cmHusk('mer',cmFaneFor(k));cmVis='spill';cmTil=k;let i=0;const f=()=>{if(cmTil!==k||page!=='to')return;const e=document.querySelector(`[data-cmdel="${k}"]`);if(!e)return++i<40?setTimeout(f,50):void(cmTil='');cmTil='';tgSlipp();e.scrollIntoView({block:'start'})};setTimeout(f,30);return true}
function cmAdresse(){const k=location.hash.startsWith('#to/')&&location.hash.slice(4);if(!k)return;try{history.replaceState(history.state,'','#to')}catch{}cmGaaTil(k)}
function cmMer(V,F,alder){
  const okt=V.every(hvOkt),D=new Map(CMMER.filter(q=>(V.length===2||!CMTO.includes(q[0]))&&(okt||['pause','medog','uker','time','dag'].includes(q[0]))&&!q[2](V,alder)).map(q=>[q[0],q])),L=CMFANER.map(([k,t,I])=>[k,t,I.filter(i=>D.has(i))]).filter(f=>f[0]==='oversikt'?okt:f[2].length),x=L.find(f=>f[0]===cmFaneFor(CMV.mer))||L[0],tittel=hdr(`More about ${cmFler(V.length)}`,'');
  if(!x)return`<section>${tittel}${empty('Shows up as you play more.')}</section>`;
  return`<section class="cme1">${tittel}<div class="cmrk"><div class="ss" role="group" aria-label="What to show">${L.map(f=>`<button data-do="cmval" data-hva="mer" data-id="${f[0]}" aria-pressed="${f===x}">${f[1]}</button>`).join('')}</div></div>${x[0]==='oversikt'?cmOversikt(V,F,alder):x[2].map(i=>{const q=D.get(i),[sub,ctl,html]=q[3](V,F,alder);return`<div class="cmdl" data-cmdel="${i}"><div class="t"><div><h3>${q[1]}</h3>${sub?`<p class="m">${enSetning(sub)}</p>`:''}</div>${ctl}</div>${html}</div>`}).join('')}</section>`;
}
/* ---------- Månedene ---------- */
// Klokka i to måneder: snittet per dag for hver time, den ene opp og den andre ned.
function cmKlokka(n,A,B,far,grå,nv){
  const nå=key(Date.now()),slutt=m=>[pluss(mndFlytt(m,1)+'-01',-1),nå].sort()[0],T=[B,A].map(m=>{const t=Array(24).fill(0);for(const[,s,h,x]of timeData(m+'-01',slutt(m)))if(h>=0&&hvMed(n,s))t[h]+=x;if(!hvOkt(n))for(let k=Math.min(-until(m+'-01'),Math.max(0,age()));k>=Math.max(0,-until(slutt(m)));k--)for(const[s,o]of progTimer(k))if(hvMed(n,s))for(const h in o)t[h]+=o[h];const d=Math.max(1,until(slutt(m))-Math.max(until(m+'-01'),-Math.max(0,age()))+1);return t.map(x=>x/d)}),mx=Math.max(...T.flat());if(mx<.05)return'';
  const H=cmTimeRekka(T.map(t=>t.map(x=>x*30))),tynn=H.length>15?2:1;return`<section>${hdr('When in the day','An average day')}<div class="lg2"><span><i style="border-color:${far}"></i>${nv(B)}</span><span><i style="border-color:${grå}"></i>${nv(A)}</span></div><div class="cmd">${H.map((h,i)=>`<div tabindex="0" role="img" data-tip="${esc(`${p2(h)}:00 to ${p2((h+1)%24)}:00\n${nv(B)}\t${cmMin(T[0][h])}\n${nv(A)}\t${cmMin(T[1][h])}`)}"><u><i style="--c:${far};height:${T[0][h]/mx*100}%"></i></u><u><i style="--c:${grå};height:${T[1][h]/mx*100}%"></i></u><span class="m">${i%tynn?'':p2(h)}</span></div>`).join('')}</div></section>`;
}
const cmMin=m=>m<.5?m>0?'Under a minute':'Nothing':dur(Math.max(1,m));
// Alle månedene i samme graf. Den du peker på, trer fram, og navnet står ved enden av kurven.
let cmBakM='';
function cmAlleMnd(L,f,far){
  const K=L.slice(0,12).map((m,i)=>{const k0=-until(m+'-01'),q=Math.min(new Date(+m.slice(0,4),+m.slice(5),0).getDate(),k0+1);let s=0;return{m,f:i?`hsl(${(i*47+10)%360} 52% 50%)`:far,D:Array.from({length:q},(_,j)=>s+=mins(k0-j,f))}}).filter(x=>x.D.at(-1)>=1);if(!K.length)return empty('Nothing in these months.');
  const[st,Y,akse]=linjeAkse(Math.max(60,...K.map(x=>x.D.at(-1))),true),x=i=>i/30*100,y=v=>100-v/Y*100,E=[...K].sort((a,b)=>b.D.at(-1)-a.D.at(-1)).map(q=>({q,t:y(q.D.at(-1))}));E.forEach((e,i)=>{if(i)e.t=Math.max(e.t,E[i-1].t+6.6)});for(let i=E.length-1;i>=0;i--)E[i].t=Math.min(E[i].t,100-(E.length-1-i)*6.6);const nå=K[0],navn=q=>fmt(from(q.m+'-01'),{month:'long',year:'numeric'}),vist=K.some(q=>q.m===cmBakM)?cmBakM:nå.m;
  return`<div class="tog lin cba" data-vist="${vist}">${Array.from({length:Math.round(Y/st)+1},(_,i)=>`<div class="gl" style="bottom:${i*st/Y*100}%"><em>${akse(i*st)}</em></div>`).join('')}<svg viewBox="0 0 100 100" preserveAspectRatio="none">${[...K].reverse().map(q=>{const d='M'+q.D.map((v,i)=>`${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join('L');return`<path class="c ${q===nå?'na':''} ${q.m===vist?'paa':''}" data-cba="${q.m}" style="stroke:${q.f}" d="${d}"/><path class="cbt" data-cba="${q.m}" d="${d}"/>`}).join('')}</svg>${E.map(({q,t})=>`<button class="${q===nå?'na':''} ${q.m===vist?'paa':''}" data-do="cmbak" data-id="${q.m}" data-cba="${q.m}" style="top:${t}%;--c:${q.f}" data-tip="${esc(`${navn(q)}\t${dur(q.D.at(-1))}${q===nå?'':`\n${navn(nå)}, so far\t${dur(nå.D.at(-1))}\nThe same day then\t${dur(q.D[Math.min(q.D.length,nå.D.length)-1])}`}`)}">${fmt(from(q.m+'-01'),{month:'short'})} ${q.D.at(-1)>=600?heleTimer(q.D.at(-1)):dur(q.D.at(-1))}</button>`).join('')}${[1,6,11,16,21,26,31].map(d=>`<s style="left:${x(d-1)}%">${d}</s>`).join('')}</div>`;
}
document.addEventListener('pointermove',e=>{const c=document.querySelector('.cba');if(!c)return;const m=e.target.closest?.('[data-cba]')?.dataset.cba||c.dataset.vist;if(c.dataset.naa===m)return;c.dataset.naa=m;c.querySelectorAll('[data-cba]').forEach(x=>x.classList.toggle('paa',x.dataset.cba===m))});
document.addEventListener('input',e=>{if(e.target.id!=='cmtime')return;cmHusk('time',+e.target.value);draw()});
const CMMDO={
  cmval:k=>{const h=trykket.dataset.hva;if(!(h in CMV))return;if(h==='mer'&&cmGaaTil(k))return draw();cmHusk(h,k);draw();[...document.querySelectorAll(`[data-do=cmval][data-hva="${h}"]`)].find(b=>b.dataset.id===k)?.focus({preventScroll:true})},cmbak:m=>{cmBakM=cmBakM===m?'':m;draw()},
  // Skalaen, tallene per dag, uke eller måned, og parene du har lagret.
  cmskala:t=>{
    const r=trykket.getBoundingClientRect(),n=cmSkNaa(),a=age()+1,av=cmSkalaPaa()?{}:{av:'After four weeks'},V=toValgt(),her=V&&parHer(V),enh=CMENH[cmEnh()===CMENH.sum?'sum':CMV.enhet];
    meny([...Object.entries(CMSK).map(([k,x])=>[{t:'clock',b:'chart-line',v:'gauge'}[k],x,()=>{cmHusk('skala',k);draw()},{paa:n===k,...(k==='t'?{}:av)}]),...(+t===2?[['arrow-right','Move a curve',()=>{cmSkyvPaa=!cmSkyvPaa;cmSkyv=0;draw()},{paa:cmSkyvPaa,...av}]]:[]),null,
      ['calendar','Show time as',null,{h:enh[0],under:Object.entries(CMENH).map(([k,x])=>['',x[0],()=>{cmHusk('enhet',k);draw()},{valgt:enh===x,...(k==='uke'&&a<7?{av:'After a week'}:k==='mnd'&&a<28?{av:'After four weeks'}:{})}])}],null,
      ...parSynlige().map(p=>[p.n.map(q=>hvIko(q)).join(''),parNavn(p.n),()=>CMPDO.parvis(p.id),p===her?{valgt:true,under:parValg(p.id)}:{}]),...(V&&!her?[['plus',`Save ${parNavn(V)}`,CMPDO.parlagre]]:[])],r.x,r.bottom+6)},
  cmaltom:()=>{cmAltOm=!cmAltOm;draw()},
  cmskyv:()=>{cmSkyv=0;cmSkyvPaa=false;draw()}
};
