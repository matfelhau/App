/* Cards: rutenettet med rammene øverst, kortet du har åpnet, og veien det har gått som kurve gjennom nivåene. Settes inn foran app.js av build.py. */
const kvDag=k=>fmt(from(k),from(k).getFullYear()===new Date().getFullYear()?SH:{...SH,year:'numeric'});
const kvLop=(n,y='')=>{let s=0,start=y?y+'-01-01':'';const P=y?[[start,0]]:[],nar={},f=y?0:foer(n);for(const k of datoRekke(y)){const m=has(store.days[k].a,n)?store.days[k].a[n]:0;if(!start&&!(m>0))continue;if(!start){start=k;s=f;P.push([k,f]);if(f)for(const r of RANG)if(Math.round(f)>=r[1]*60)nar[r[0]]=[k,f,1]}s+=m;P.push([k,s]);for(const r of RANG)if(!nar[r[0]]&&Math.round(s)>=r[1]*60)nar[r[0]]=[k,s]}if(!P.length){const k=key(Date.now());P.push([k,f]);for(const r of RANG)if(Math.round(f)>=r[1]*60)nar[r[0]]=[k,f,1]}return{P,nar}};
const kvIgjen=x=>dur(over(x.m)[1]*60-Math.round(x.m)),kvSist=x=>over(x.m)?`${kvIgjen(x)} to ${over(x.m)[0]}`:(d=>d&&!d[2]?`${RANG[0][0]} since ${kvDag(d[0])}`:RANG[0][0])(kvLop(x.n,x.serie).nar[RANG[0][0]]);
// K er kortene i serien, B er kortet det gjelder, og C et kort det sammenlignes med. y er et år eller «alle».
// Året som går, har fjoråret stiplet bak når spillet ble spilt da. Aksen er da hele året, og en dag i fjor står på den samme datoen i år.
function kortSti(K,B,y='alle',C=null){
  const {P:L,nar}=kvLop(B.n,B.serie),L2=C?kvLop(C.n,C.serie).P:[],i0=String(y-1),L0=!C&&y===iAar()?kvLop(B.n,i0).P:[],mF=L0.at(-1)?.[1]||0,fjor=mF>=1,slutt=y<iAar()?y+'-12-31':'',nx=over(B.m),mest=Math.max(B.m,C?C.m:0),Y=Math.max(fjor?mF*1.01:0,nx&&!C?nx[1]>=500&&nx[1]*60>B.m*1.35?B.m*1.1:Math.max(nx[1]*60,B.m*1.05):mest)*1.04,t1=slutt?-until(slutt):fjor?-until(y+'-12-31'):0,først=C&&L2[0][0]<L[0][0]?L2[0][0]:L[0][0],t0=Math.max(1,-until(først)+1-t1),X=k=>(1-(-until(k)-t1)/t0)*100,py=m=>100-m/Y*100;
  const ende=slutt||key(Date.now()),bane=L=>{if(L.at(-1)[0]<ende)L.push([ende,L.at(-1)[1]]);return'M'+L.map(([k,s],i)=>[i||L[0][0]!==først?X(k):0,py(s)].map(v=>v.toFixed(2)).join(' ')).join('L')},d=bane(L),d2=C?bane(L2):'',x0=L[0][0]===først?0:X(L[0][0]).toFixed(2),xN=fjor?Math.max(0,X(ende)):100,iAarK=k=>y+k.slice(4),dF=fjor?'M'+L0.map(([k,s],i)=>[i?Math.max(0,X(iAarK(k))):0,py(s)].map(v=>v.toFixed(2)).join(' ')).join('L')+`L100 ${py(mF).toFixed(2)}`:'',R=[...RANG].reverse(); // flatt fram til i dag, eller ut året
  let sisteY=1e3;const linjer=R.filter(r=>r[1]*60<Y).map(r=>{const y=py(r[1]*60),vis=sisteY-y>11;if(vis)sisteY=y;return`<div class="l" style="top:${y}%"></div>${vis?`<span class="m" style="right:calc(100% + 14px);bottom:calc(${100-y}% - 10px)">${r[1]} h</span>`:''}`}).join('');
  // Timene til sammen på en dag, og én smal rute for hver uke å peke på.
  const paa=(L,k)=>{let s=0;for(const[d,m]of L){if(d>k)break;s=m}return s},U=[];for(let u=mandag(+from(først));u<=(fjor?y+'-12-31':ende);u=pluss(u,7))U.push(u);
  const å=y==='alle'?'':y,TU=C?[]:besteUker(B.n,å),MD=C?[]:merkedager(B.n,å).filter(q=>q[0]>=først&&q[0]<=ende);
  const uker=U.map(u=>{const a=u<først?først:u,kom=a>ende,z=[pluss(u,6),kom?y+'-12-31':ende].sort()[0],iFjor=fjor?paa(L0,i0+z.slice(4)):0,sF=fjor?`${`By then in ${i0}`}\t${dur(iFjor)}`:'',x1=u<først?0:X(u),x2=Math.min(100,X(pluss(z,1))),del=(q,L)=>{let s=0;for(let k=a;k<=z;k=pluss(k,1)){const A=store.days[k]?.a;if(A&&has(A,q.n))s+=A[q.n]}return`${esc(C?vis(q.n)+', that week':u===mandag(Date.now())?'This week':'That week')}\t${s>=1?dur(s):'–'}\n${esc(C?vis(q.n)+', in all':'In all')}\t${dur(paa(L,z))}`};return`<div class="kvu" style="left:${x1}%;width:${Math.max(0,x2-x1)}%;--y:${py(kom?iFjor:paa(L,z))}%" data-tip="${kvDag(a)} to ${kvDag(z)}\n${kom?sF:del(B,L)+(sF&&'\n'+sF)}${C?'\n'+del(C,L2):''}${TU.includes(u)?'\n'+UKEPLASS[TU.indexOf(u)]:''}${MD.filter(q=>q[0]>=a&&q[0]<=z).map(q=>'\n'+q[1]).join('')}"></div>${TU.includes(u)?`<u class="kvt" style="left:${((x1+x2)/2).toFixed(2)}%;top:${py(paa(L,z)).toFixed(2)}%"></u>`:''}`}).join('')+MD.filter(([k])=>!R.some(r=>nar[r[0]]&&Math.abs(X(nar[r[0]][0])-X(k))<2.4&&py(nar[r[0]][1])>84)).map(([k])=>`<s class="kvf" style="left:${X(k).toFixed(2)}%"></s>`).join('');
  const T=R.filter(r=>nar[r[0]]&&!nar[r[0]][2]),mellom=C?'':T.slice(1).map((r,i)=>{const a=nar[T[i][0]][0],b=nar[r[0]][0],w=X(b)-X(a),n=until(b)-until(a);return n&&w>=8?`<span class="kvd" style="left:calc(${X(a)}% + 3px);width:calc(${w}% - 6px)"><span>${fl(n,'day')}</span></span>`:''}).join('');
  const kurve=`<div class="kvp ${mellom?'med':''}" role="img" aria-label="Hours in ${esc(visX(B))}${C?' and '+esc(visX(C)):fjor?` in ${y} and ${i0}`:''} over time">${linjer}<div class="l" style="top:100%"></div><svg class="k" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="kvf" x1="0" y1="0" x2="0" y2="1"><stop stop-color="var(--acc)" stop-opacity=".2"/><stop offset="1" stop-color="var(--acc)" stop-opacity="0"/></linearGradient></defs>${C?'':`<path class="f" style="fill:url(#kvf)" d="${d}L${xN.toFixed(2)} 100L${x0} 100Z"/>`}${fjor?`<path class="kvfjor" d="${dF}"/>`:''}<path d="${d}"/>${C?`<path style="stroke:${FARGE2}" d="${d2}"/>`:''}</svg>${uker}${C?'':R.filter(r=>nar[r[0]]).map(r=>`<i style="left:${X(nar[r[0]][0])}%;top:${py(nar[r[0]][1])}%;background:linear-gradient(135deg,${r[3]})"></i>`).join('')}${!C&&!slutt&&playing()?.n===B.n?`<u class="lvp kvl" style="top:${py(B.m)}%${fjor?`;left:${xN.toFixed(2)}%`:''}"></u><b class="kvna" style="${fjor?xN<70?`left:${xN.toFixed(2)}%;right:auto;`:`right:${(100-xN).toFixed(2)}%;`:''}bottom:calc(${100-py(B.m)}% + 12px)">${Math.round(B.m)<600?dur(B.m):heleTimer(Math.round(B.m))} now</b>`:fjor?`<u class="kvi" style="left:${xN.toFixed(2)}%;top:${py(B.m)}%"></u>`:''}${mellom}${fjor?[0,2,4,6,8,10].map(m=>`<span class="m" style="left:${X(`${y}-${p2(m+1)}-01`).toFixed(2)}%;top:calc(100% + 13px)">${fmt(new Date(+y,m,1),{month:'short'})}</span>`).join(''):`<span class="m" style="left:0;top:calc(100% + 13px)">${kvDag(først)}</span><span class="m" style="right:0;top:calc(100% + 13px)">${slutt?'31 Dec':'Today'}</span>`}</div>`;
  // Rammene på én strek. En du har, åpner dagen du fikk den. Den neste kan du følge.
  const jakt=over(jHvor(B.n)?.m||0),kanJakte=nx&&!slutt&&jakt===nx&&!jFolger(B.n),NV=R.filter((r,i)=>i<4||nar[r[0]]||r===nx).slice(-5),niv=`<div class="kvn" style="--n:${NV.length};--s:${NV.map(r=>nar[r[0]]?r[3][1]:'var(--fill)')}">${NV.map(r=>{const q=nar[r[0]],okt=q&&!q[2]&&rammeOkt(B.n,q[0]),j=!q&&r===nx&&kanJakte,t=`<i style="background:linear-gradient(135deg,${r[3]})"></i><b>${r[0]}</b><span class="m">${q?q[2]?'Before MAYA':kvDag(q[0]):r===nx?`${kvIgjen(B)} to go`:`${r[1]} hours`}</span>${j?'<span class="kvj">Follow</span>':''}`;return okt?`<button data-ramme="${r[0]}" data-do="rammedag" data-id="${esc(JSON.stringify([B.n,q[0]]))}" title="See the day in Sessions">${t}</button>`:j?`<button data-ramme="${r[0]}" class="no" data-do="jfolg" data-id="${esc(B.n)}">${t}</button>`:`<div data-ramme="${r[0]}" class="${q?'':'no'}">${t}</div>`}).join('')}</div>`;
  const kvT=m=>Math.round(m)<600?dur(m):heleTimer(Math.round(m));
  return`${fjor?`<div class="kml kvfj"><span><i style="background:var(--acc)"></i><b>${y}</b> ${kvT(B.m)}</span><span><i></i><b>${i0}</b> ${kvT(mF)}</span></div>`:slutt||C?'':kortRekka(B)}${kurve}${C?kortMot(B,C):niv}${C||y!=='alle'?'':kortAar(B)}`;
}
/* ---------- Rutenettet på Cards ---------- */
// krRamme er rammen du har valgt øverst. store.kortsort er rekkefølgen: naer, mest eller min.
let krRamme='';const KRSORT={naer:'Closest first',mest:'Most played',min:'My order'};
const krDratt=()=>Array.isArray(store.korden)&&store.korden.length>0,krLaast=y=>y!=='alle'&&y<iAar();
// Har du dratt kortene dit du vil ha dem, åpner siden med din rekkefølge til du velger noe annet. I et år som er over, kommer ingen kort nærmere noe.
const krSort=(y=iAar())=>{const v=has(KRSORT,store.kortsort)?store.kortsort:krDratt()?'min':'naer',w=v==='min'&&!krDratt()?'naer':v;return w==='naer'&&krLaast(y)?'mest':w};
// Et spill du nesten ikke har spilt, er ikke nær noe, så det ligger etter de andre.
const krNaer=x=>{const o=over(x.m);return(o?o[1]*60-x.m:1e8)+(x.m<60?1e7:0)};
const krSorter=(L,y)=>{const s=krSort(y);return s==='min'?kortRekke(L):[...L].sort(s==='mest'?(a,b)=>b.m-a.m:(a,b)=>krNaer(a)-krNaer(b)||(b.alt||b.m)-(a.alt||a.m))};
const krValg=y=>`<div class="ss" role="group" aria-label="Order">${Object.entries(KRSORT).filter(([k])=>k==='naer'?!krLaast(y):k!=='min'||krDratt()).map(([k,n])=>`<button data-do="krsort" data-id="${k}" aria-pressed="${krSort(y)===k}">${n}</button>`).join('')}</div>`;
const krFarge=r=>`linear-gradient(135deg,${r[3]})`;
// Hvor langt det er fra rammen du har til den neste.
function krStrek(x){const o=over(x.m),f=rang(x.m)[1]*60,r=o||RANG[0];return`<span class="kzb" style="--w:${o?Math.max(0,Math.min(100,(x.m-f)/(o[1]*60-f)*100)).toFixed(1):100}%;--q:linear-gradient(90deg,${r[3].slice(0,o?2:4)});--p:${krFarge(r)}"><u></u>${o?'<i></i>':''}</span>`}
// Er en ramme du ikke har, valgt i raden, gjelder streken og teksten den. Ellers den neste.
const krMot=(x,v)=>{const m=v[1]*60,f=rang(x.m)[1]*60;return Math.round(x.m)>=m||v===over(x.m)||v===TOM?krStrek(x)+krIgjen(x):`<span class="kzb" style="--w:${Math.max(0,(x.m-f)/(m-f)*100).toFixed(1)}%;--q:linear-gradient(90deg,${v[3].slice(0,2)});--p:${krFarge(v)}"><u></u><i></i></span><span class="kzg"><b>${dur(m-Math.round(x.m))}</b> to ${v[0]}</span>`};
const krIgjen=x=>{const o=over(x.m);return`<span class="kzg">${o?`<b>${kvIgjen(x)}</b> to ${o[0]}`:'Every frame'}</span>`};
const krKort=y=>kortSynlig(serieKort(y)).filter(x=>x.m>=1);
const krVises=(y,K=krKort(y))=>{const F=krRamme&&K.filter(x=>rang(x.m)[0]===krRamme);return krSorter(F&&F.length?F:K,y)};
// Et kort med nummer har ikke rammen skrevet på seg, og har derfor sin egen plass i KORT og i lageret («nr:»). Ellers tegnes det på nytt hver gang du har vært innom det samme kortet på Frames, Album eller siden til spillet.
function kortsiden(y){
  const K=krKort(y),V=krVises(y,K),nr=kortNr(y,K.filter(x=>rang(x.m)!==TOM)),alle=V.length===K.length,B=valgt&&K.find(x=>x.n===valgt),v0=kv0(y);
  if(!K.length)return`<section>${tomSide('layers',y==='alle'?'No cards yet':`No ${y===iAar()?'':y+' '}cards yet`,krLaast(y)?'No games were tracked that year.':'Play a game, and its card shows up here.')}${kortSkjulte(y)}</section>`;
  const rad=[[null,K.length],...[...RANG,TOM].map(r=>[r,K.filter(x=>rang(x.m)===r).length])].filter(q=>q[1]).map(([r,n])=>`<button data-do="krramme" data-id="${r?r[0]:''}" aria-pressed="${r?!alle&&krRamme===r[0]:alle}">${r?`<i style="background:${krFarge(r)}"></i>`:''}${r?r[0]:'All'}<span>${nf(n)}</span></button>`).join('');
  const bunn=kbLinje()+(krLaast(y)?`<button class="bt" data-do="sammenlign" data-id="${y}">Compare with ${iAar()}</button>`:'');
  return`<section class="kzl"${B?' inert':''}><div class="kzr" role="group" aria-label="Frame">${rad}</div>${krValg(y)}</section>
  <section${B?' inert':''}><div class="kg ks${y==='alle'?' alle':''}">${V.map(x=>`<button ${alle?'draggable="true" aria-keyshortcuts="Alt+ArrowLeft Alt+ArrowRight" ':''}data-do="kort" data-id="${esc(x.n)}"${nyRamme(x)?' class="lys"':''}${kortSju(x)}>${kort(nr.includes(x.n)?{...x,nr:1}:x,false,v0+(nr.includes(x.n)?'nr:':''),nr.includes(x.n)?`<span class="knr">No. ${p2(nr.indexOf(x.n)+1)}</span>`:'')}</button>`).join('')}</div>${bunn?`<div class="ctl kzn">${bunn}</div>`:''}${kortSkjulte(y)}</section>${B?kortAapent(K,V,B,y):''}`;
}
/* ---------- Kortet du har åpnet ---------- */
// valgt er kortet som er åpent, krVis rammen du ser det med, og kvFane det som er foldet ut under.
let krVis='';const KVFANER=[['sti','Path'],['tall','Numbers'],['mnd','Months'],['klipp','Clips'],['mot','Compare with']];
// Klippene fra spillet i det året kortet gjelder, de med stjerne først. Kortet har bare knappen når det er noen.
const KKVIS=6;let kkAlle=false;
function kortKlipp(n,y){
  if(!OQL?.length||skjultSpill(n))return[];const[fra,til]=kPeriode(y),N=clNavn(n);
  return OQL.filter(x=>x.type==='klipp'&&x.s>=fra&&x.s<til&&(x.n===n||clNavn(x.n)===N)).sort((a,b)=>!!b.hold-!!a.hold||b.s-a.s);
}
const kortKlippene=(L,y)=>`<div class="kkl">${L.slice(0,kkAlle?1e4:KKVIS).map(x=>`<div>${oqBilde(x,x.hold?`<b class="kkst">${ic('star')}</b>`:'')}<span class="m">${y?fmt(x.s,{day:'numeric',month:'short'}):kvDag(key(x.s))}, ${sbKlokke(x.s)}</span></div>`).join('')}</div>${L.length>KKVIS&&!kkAlle?`<button class="bt kkb" data-do="kkalle">Show all ${nf(L.length)}</button>`:''}`;
function kortAapent(K,V,B,y){
  const r=rang(B.m),v=RANG.find(q=>q[0]===krVis)||r,X=v===r?B:{...B,m:v[1]*60},å=y==='alle'?'':y,{nar}=kvLop(B.n,B.serie),q=nar[v[0]],laast=krLaast(y),C=kvFane==='mot'&&motN&&motN!==B.n?K.find(x=>x.n===motN):null,navn=esc(visX(B));
  const naar=v===TOM?'In progress':q?`${v[0]}, ${q[2]?'before MAYA':kvDag(q[0])}`:Math.round(B.m)>=v[1]*60?v[0]:`${v[0]} at ${nf(v[1])} h`,dag=q&&!q[2]&&rammeOkt(B.n,q[0]);
  const pil=(d,t,i)=>V.length>1?`<button class="ksp" data-do="kstbla" data-id="${d}" aria-label="${t}" title="${t}">${ic(i)}</button>`:'<span></span>';
  const KL=kortKlipp(B.n,å),andre=krSorter(K,'alle').filter(x=>x!==B),mot=C?`<div class="t"><div class="kml"><span><i style="background:var(--acc)"></i><b>${navn}</b> ${dur(B.m)}</span><span><i style="background:${FARGE2}"></i><b>${esc(visX(C))}</b> ${dur(C.m)}</span></div><button class="bt" data-do="motstopp">Choose another</button></div>${kortSti(K,B,y,C)}`
    :`<div class="kzm">${andre.slice(0,24).map(x=>`<button data-do="motvelg" data-id="${esc(x.n)}">${ico(x.n)}<b class="el">${esc(visX(x))}</b><span class="m">${dur(x.m)}</span></button>`).join('')}</div>`;
  const inn=kvFane==='sti'?kortSti(K,B,y)+(y==='alle'&&rang(B.m)!==TOM?mesterFelt(B.n):''):kvFane==='tall'?kortListe(B):kvFane==='mnd'?`<div class="kzh">${kmVelger()}</div>${kortMaaneder(B,å)}`:kvFane==='klipp'&&KL.length?kortKlippene(KL,å):kvFane==='mot'?mot:'';
  return`<div class="kv" role="dialog" aria-modal="true" aria-label="${navn}" data-id="${esc(B.n)}" style="--g:${KGLOD[v[0]]||'#a9a9b4'}"><div class="kzi">${pil(-1,'Previous card','chevron-left')}${kortStor(X,B,å,'kz:'+kv0(y)+krVis+':')}
    <div class="kzt"><h2><a href="${sideAdr(B.n)}" title="Open game page">${navn}</a></h2><p>${dag?`<button data-do="rammedag" data-id="${esc(JSON.stringify([B.n,q[0]]))}" title="See the day in Sessions">${naar}</button>`:naar}</p>
    <div class="kzs" role="group" aria-label="Frames">${[...RANG].reverse().map(q=>`<button data-do="krvis" data-id="${q[0]}" class="${Math.round(B.m)>=q[1]*60?'har':''}" style="background:${krFarge(q)}" aria-pressed="${v===q}" aria-label="${q[0]}" title="${q[0]}"></button>`).join('')}</div>${laast?'':krMot(B,v)}</div>${pil(1,'Next card','chevron-right')}
    <div class="kzv">${KVFANER.filter(([k])=>k==='mot'?andre.length:k!=='klipp'||KL.length).map(([k,n])=>`<button class="bt" data-do="kvfane" data-id="${k}" aria-expanded="${kvFane===k}">${n}</button>`).join('')}<button class="bt ikon" data-do="kzmeny" aria-label="More" title="More" aria-haspopup="menu">${ic('ellipsis')}</button></div>
    ${inn?`<div class="kzp"><div><div>${inn}</div></div></div>`:''}</div><button class="lx" data-do="kstlukk" aria-label="Close" title="Close">${ic('x')}</button></div>`;
}
// Kjøres etter hver tegning. krFra er det som var på skjermen før trykket, så det nye kan gli derfra.
let krFra=null,krRull=0,krVar='';
const krFor=()=>{krRull=document.querySelector('.kv')?.scrollTop||0};
// Det som foldes ut, rulles fram til hele grafen og raden med rammene synes, men aldri lenger enn at knappene står øverst.
function krRull2(e){
  const p=e.querySelector('.kzp'),g=p?.querySelector('.kvp')||p;if(!p)return;const rad=p.querySelector('.kvn'),ned=Math.max(g.getBoundingClientRect().bottom+(g===p?24:64),rad?rad.getBoundingClientRect().bottom+24:0)-e.clientHeight,opp=e.querySelector('.kzv').getBoundingClientRect().top-16,d=Math.min(ned,opp);
  if(d>0)e.scrollTo({top:e.scrollTop+d,behavior:glRolig()?'auto':'smooth'})
}
function krEtter(){
  const e=page==='samlekort'&&document.querySelector('.kv'),f=krFra,n=e?e.dataset.id:'';krFra=null;document.documentElement.classList.toggle('kvaapen',!!e);if(!$('msg').hidden)msgPlass();
  if(!e){if(krVar){const n=krVar;krVar='';for(const k of KORT.keys())if(k.startsWith('Skz:'))KORT.delete(k);if(page==='samlekort')document.querySelector(`.ks [data-id="${CSS.escape(n)}"]`)?.focus({preventScroll:true})}return}
  const ny=krVar!==n;if(ny){for(const k of KORT.keys())if(k.startsWith('Skz:')&&!k.endsWith(':'+n))KORT.delete(k);if(!krVar)(e.querySelector('.kzs [aria-pressed=true]')||e.querySelector('.kzs button')).focus({preventScroll:true})}else e.scrollTop=krRull;
  const forst=!krVar;krVar=n;if(forst){document.documentElement.classList.add('kvny');addEventListener('pointermove',()=>document.documentElement.classList.remove('kvny'),{once:true})}if(f?.fane&&kvFane)krRull2(e);if(glRolig()||!f)return;
  if(forst)e.animate([{opacity:0},{opacity:1}],{duration:200});
  const b=e.querySelector('.big'),q=b.getBoundingClientRect();
  if(f.r)b.animate([{transform:`translate(${f.r.left-q.left}px,${f.r.top-q.top}px) scale(${f.r.width/q.width})`,transformOrigin:'0 0'},{transform:'none',transformOrigin:'0 0'}],{duration:420,easing:GLSTOR});
  if(f.bilde){const k=b.querySelector('.ksf .kort');f.bilde.className='kzbytt';k.append(f.bilde);f.bilde.animate([{clipPath:'polygon(0 0,240% 0,0 171%)'},{clipPath:'polygon(0 0,0 0,0 0)'}],{duration:480,easing:GLSTOR,fill:'forwards'}).finished.then(()=>f.bilde.remove(),()=>f.bilde.remove())}
  if(f.fane&&kvFane){const p=e.querySelector('.kzp');p?.animate([{clipPath:'inset(0 0 100% 0)',opacity:0},{clipPath:'inset(0)',opacity:1}],{duration:280,easing:GLSTOR})}
}
function krAapne(n){tittBort();const c=trykket?.closest?.('.ks [data-do=kort]')?.querySelector('canvas');krFra={r:c?.isConnected&&c.closest(`[data-id="${CSS.escape(n)}"]`)?c.getBoundingClientRect():null};valgt=n;krVis='';kvFane='';motN='';ktApen=-1;kSnu='';draw()}
const krLukk=()=>{if(serieFra!==null&&page==='samlekort')serie=serieFra;serieFra=null;valgt='';krVis='';kvFane='';motN='';ktApen=-1;kSnu='';draw()};
function krVelg(k){const c=document.querySelector('.kv .ksf .kort>canvas');if(c&&!glRolig()){const g=document.createElement('canvas');g.width=c.width;g.height=c.height;try{g.getContext('2d').drawImage(c,0,0);krFra={bilde:g}}catch{}}kSnu='';krVis=krVis===k?'':k;const x=krKort(valgtSerie()).find(x=>x.n===valgt);if(x&&rang(x.m)[0]===krVis)krVis='';draw()}
async function krFane(k){
  if(kvFane!==k){krFra={fane:!kvFane};kvFane=k;kkAlle=false;motN='';return draw()}
  const p=document.querySelector('.kv .kzp');if(p&&!glRolig())try{await p.animate([{gridTemplateRows:'1fr',opacity:1},{gridTemplateRows:'0fr',opacity:0}],{duration:240,easing:GLSTOR,fill:'forwards'}).finished}catch{}if(kvFane===k){kvFane='';motN='';draw()}
}
const krBla=d=>{const V=krVises(valgtSerie()),i=V.findIndex(x=>x.n===valgt);if(V.length<2)return;valgt=V[(i+ +d+V.length)%V.length].n;krVis='';motN='';kSnu='';ktApen=-1;kkAlle=false;draw()};
// Kortet ligger over hele vinduet. Tab blir på kortet, pilene blar, og Escape lukker det som er øverst.
document.addEventListener('keydown',e=>{
  const v=page==='samlekort'&&!$('dlg').open&&!$('smeny')&&document.querySelector('.kv');if(!v||e.defaultPrevented)return;
  if(e.key==='Escape'&&ktApen<0&&!(tittVed&&!$('titt')?.hidden)){e.preventDefault();e.stopImmediatePropagation();return krLukk()}
  if(/^Arrow(Left|Right)$/.test(e.key)&&!e.altKey&&!e.ctrlKey&&!e.target.matches?.('input,select,textarea')){e.preventDefault();return krBla(e.key==='ArrowLeft'?-1:1)}
  if(e.key==='Tab'){const L=[...v.querySelectorAll('button,a[href]')].filter(b=>!b.closest('[inert]')&&b.getClientRects().length),i=L.indexOf(document.activeElement),til=e.shiftKey?i<=0?L.at(-1):null:i<0||i===L.length-1?L[0]:null;if(til){e.preventDefault();til.focus()}}
},true);
document.addEventListener('click',e=>{if(e.target.matches?.('.kv,.kzi'))krLukk()});
addEventListener('hashchange',()=>{if(!/^#samlekort/.test(location.hash)){valgt='';krVis='';kvFane='';motN=''}});
/* ---------- Alle kortene i ett bilde ---------- */
// Alle kortene er med. Over 30 blir det flere i bredden, og over 145 blir de mindre, så bildet ikke blir for stort å lagre.
async function krLagre(){
  const y=valgtSerie(),V=krVises(y);if(!V.length)return;const n=V.length>30?Math.ceil(Math.sqrt(V.length*2)):Math.min(6,V.length),W=Math.min(300,Math.round(5200/n)),g=Math.round(W/11.5),H=Math.round(W*1.42),R=Math.ceil(V.length/n),e=document.createElement('canvas');e.width=n*W+(n+1)*g;e.height=R*H+(R+1)*g+70;
  const c=e.getContext('2d'),farge=f=>{const q=document.createElement('i');q.style.color=f;document.body.append(q);const v=getComputedStyle(q).color;q.remove();return v};
  c.fillStyle=farge('var(--card)');c.fillRect(0,0,e.width,e.height);c.fillStyle=farge('var(--ink)');c.font='500 34px Geist,"Segoe UI",sans-serif';c.textBaseline='middle';c.fillText(y==='alle'?'Cards':'Cards '+y,g,g+26);
  const T=document.createElement('canvas');try{V.forEach((x,i)=>c.drawImage(tegn(x,W*2,true,T),g+i%n*(W+g),70+g+Math.floor(i/n)*(H+g),W,H));await desk.fs.writeFile('bilde:Cards'+(y==='alle'?'':' '+y),e.toDataURL('image/png'));say('The picture is in Downloads.')}catch(f){say('Couldn’t save the picture: '+grunn(f))}
}
const krLagreKnapp=()=>own&&!demo&&krKort(valgtSerie()).length?`<button class="bt" data-do="krlagre">${ic('download')}<span>Save as picture</span></button>`:'';
const KORTAPDO={kort:krAapne,kstlukk:krLukk,kstbla:krBla,krvis:krVelg,kvfane:krFane,kkalle:()=>{const i=document.querySelectorAll('.kkl .oqb').length;kkAlle=true;draw();document.querySelectorAll('.kkl .oqb')[i]?.focus({preventScroll:true})},krramme:k=>{krRamme=k;draw()},krsort:k=>{store.kortsort=k;if(loaded)save();draw()},krlagre:krLagre,
  kzmeny:()=>{const r=trykket.getBoundingClientRect(),L=kortMeny(valgt);meny(L,r.right-240,r.bottom+4)}};
