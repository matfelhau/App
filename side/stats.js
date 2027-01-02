/* Tallene på Games: tiden som teller mens du spiller, hvilke spill som er med, ukedagene, døgnet, to måneder mot hverandre og merking i grafen. Settes inn foran start.js av build.py. */
// uten er spillene du har tatt vekk haken på. Det gjelder til appen lukkes. GRAF er punktene i grafen på siden: {a, b, m}.
let uten=new Set,alleSpill=false,GRAF=null,merke=null,merkeFra=null;
/* ---------- I dag, med sekunder ---------- */
// Teller det nå? Bare når noe er foran, og det er med i det grafen viser.
const teller=f=>!(pcPaa&&!f&&pcEndret())&&!!cur&&(demo||!!child)&&med(cur.n,catOf(cur.n),f);
let LIV={};
// Målingen kommer hvert femte sekund. Imellom teller siden selv, og tallet går aldri tilbake når den neste kommer.
function livSek(f){
  const s=mins(0,f)*60;if(!teller(f))return s;const nå=Date.now(),k=key(nå);let v=demo?s:s+Math.max(0,Math.min(12,(nå-last)/1e3));
  const g=has(LIV,f)?LIV[f]:null;if(g&&g.k===k&&!demo){const vist=g.v+(nå-g.at)/1e3;if(vist>v&&vist-v<6)v=vist}LIV[f]={k,v,at:nå};return v;
}
// Hele minutter i dag, så tallet er det samme her, i grafen og på Overview.
const iDag=f=>Math.floor(livSek(f)/60+.05);
// Når dagen i dag legges til andre dager, må den ikke rundes ned først. Da mangler summen av og til et minutt.
const iDagSum=f=>Math.max(mins(0,f),iDag(f));
const livTekst=f=>{const s=Math.floor(livSek(f)+1e-4),e=egenTid(Math.floor(s/60));if(e)return e;return`<span class="lvt ${s<3600?'u':''}" style="--fra:${s}"><span class="lvs">${dur(Math.floor(s/60))}</span><i class="lvk"></i></span>`};
/* ---------- Mest spilt ---------- */
const tidDelta=(m,w)=>{const d=visDiff(m,w);return`<span class="d ${d>0?'up':''}">${d?(d>0?'+':'−')+dur(Math.abs(d)):'Same'}</span>`};
function mestSpilt(I,tot){
  const e=pB(),N=len(),sk=skift(),A=group(e+N-1,e,'c:Spill','a'),W=sk?group(e+N-1+sk,e+sk,'c:Spill','a'):new Map;
  const L=mestSort([...new Set([...A.keys(),...W.keys()])].map(n=>[n,A.get(n)||0,W.get(n)||0]).filter(x=>x[1]>=1||x[2]>=1&&grafValg().sort==='e').sort((a,b)=>b[1]-a[1]||b[2]-a[2]),I),V=alleSpill?L:L.slice(0,3),lenge=grafValg().sort==='n',U=L.filter(x=>uten.has(x[0])),aap=new Map(L.map(x=>[x[0],bareAapent(x[0],e+N-1,e)])),mest=Math.max(1,...L.map(x=>x[1]+(strekUker()?0:mestBare(aap.get(x[0]))))),flere=L.length>1;
  const under=U.length?`${dur(tot)}, without ${U.length===1?esc(vis(U[0][0])):fl(U.length,'game')}`:sk?`Compared with ${førT()}`:`${fl(A.size,'game')}, ${plabI()}`;
  return hdr('Most played',under,`<div class="ctl">${U.length?'<button class="bt" data-do="tellalle">Count all</button>':L.length>3?`<button class="bt" data-do="allespill" aria-expanded="${alleSpill}">${alleSpill?'Show fewer':'Show all'}</button>`:''}${flere?sortKnapp():''}</div>`)+
    (V.map(([n,m,w])=>{const k=I.filter(x=>x.n===n).length,av=uten.has(n);
      return`<div class="msp ${av?'av':''} ${U.length?'':'tsgj'}" draggable="true" data-msp="${esc(n)}">${flere?`<button class="hkb" role="checkbox" aria-checked="${!av}" data-do="telle" data-id="${esc(n)}" aria-label="Count ${esc(vis(n))}">${ic('check')}</button>`:''}${line(n,dur(m),m/mest*100,[fl(k,'session')+aapentTekst(m,aap.get(n)),'\u0002'],ico(n),spillfarge(n)).replace(`>${esc(vis(n))}</b>`,()=>`>${tilSpill(n)}</b>`).replace('<span>\u0002</span>',()=>av?'<span>Not counted</span>':lenge?lengeTekst(n):sk?tidDelta(m,w):`<span>${Math.round(m/Math.max(1,tot)*100)}% of the time</span>`).replace(bar(m/mest*100),()=>mestStrek(n,m,mest,I,mestBare(aap.get(n))))}</div>`}).join('')||empty('The games you play most show up here.'));
}
/* ---------- Hva som gikk opp og ned siden perioden før ---------- */
// Prosenten på boksen er en knapp. hvfApen er boksen som er åpen: 't' er hele siden, ellers typen. De to periodene er de samme som prosenten regnes av.
let hvfApen='',hvfAlle=false;const HVFMAKS=10;
const hvfKnapp=(d,id)=>/%<\/span>$/.test(d)?d.replace('<span class="d ',`<button class="d hvfk `).replace('">',()=>`" data-do="hvf" data-id="${esc(id)}" aria-haspopup="dialog" aria-expanded="${hvfApen===id}">`).replace('</span>','</button>'):d;
// [navn, hele minutter opp eller ned]. Radene er til sammen like mye som forskjellen mellom de to tallene på boksen, så et minutt som forsvinner i avrundingen, legges der det er mest igjen.
function hvfRader(f,tot,was){
  const a=pB(),n=len(),sk=skift(),A=group(a+n-1,a,f,'a'),B=group(a+n-1+sk,a+sk,f,'a'),R=[...new Set([...A.keys(),...B.keys()])].map(n=>{const x=A.get(n)||0,y=B.get(n)||0,d=visDiff(x,y);return{n,d,r:x-y-d}});
  let mangler=visDiff(tot,was)-add(R.map(r=>r.d));const s=Math.sign(mangler);if(s)for(const r of[...R].sort((x,y)=>(y.r-x.r)*s)){if(!mangler)break;r.d+=s;mangler-=s}
  return R.filter(r=>r.d).sort((x,y)=>y.d-x.d).map(r=>[r.n,r.d]);
}
function hvfBoks(id,f,tot,was){
  if(hvfApen!==id||!skift()||was<=0||tot<1)return'';const d=visDiff(tot,was),R=hvfRader(f,tot,was),mange=R.length>HVFMAKS,med=new Set(mange&&!hvfAlle?[...R].sort((x,y)=>Math.abs(y[1])-Math.abs(x[1])).slice(0,HVFMAKS-1):R),V=R.filter(r=>med.has(r)),rest=add(R.filter(r=>!med.has(r)).map(r=>r[1])),t=Math.max(1,Math.abs(rest),...V.map(r=>Math.abs(r[1]))),tid=m=>m?(m>0?'+':'−')+dur(Math.abs(m)):'Same',navn=`${d?`${dur(Math.abs(d))} ${d>0?'more':'less'} than`:'The same as'} ${førT(1)}`;
  const rad=(i,n,m)=>`<div>${i}<span class="el" title="${n}">${n}</span><u>${m?`<i class="${m>0?'opp':''}" style="width:${(Math.abs(m)/t*50).toFixed(1)}%"></i>`:''}</u><b>${tid(m)}</b></div>`;
  return`<div class="hvfp" role="dialog" aria-label="${navn}"><header><b>${navn}</b><button class="bt uten ikon liten" data-do="hvf" data-id="" id="hvfx" aria-label="Close" title="Close">${ic('x')}</button></header>${V.map(([n,m])=>rad(ico(n),esc(vis(n)),m)).join('')}${mange&&!hvfAlle?rad('<s></s>','Others',rest):''}${mange?`<button class="bt" data-do="hvfalle">${hvfAlle?'Show fewer':`Show all ${nf(R.length)}`}</button>`:''}</div>`;
}
const hvfFokus=id=>document.querySelector(`.hvfk[data-id="${CSS.escape(id)}"]`)?.focus({preventScroll:true}),hvfLukk=()=>{const id=hvfApen;hvfApen='';hvfAlle=false;draw();return id};
document.addEventListener('click',e=>{if(hvfApen&&!e.composedPath().some(x=>x.classList?.contains('hvfp')||x.classList?.contains('hvfk')))hvfLukk()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&hvfApen&&!$('dlg').open&&!e.defaultPrevented){e.preventDefault();hvfFokus(hvfLukk())}});
addEventListener('hashchange',()=>{hvfApen='';hvfAlle=false});
/* ---------- Ukedagene og døgnet ---------- */
// Den korteste delen av døgnet der minst 80 % av tiden er. Den kan gå over midnatt. Regnet av øktene, i klokketimene der du er.
function doegnTimer(n=''){
  const T=Array(24).fill(0),a=+dayAt(84);for(const x of gameSess()){if(x.e<=a||(n?x.n!==n:uten.has(x.n)))continue;const L=Math.max(1,aktiv(x,x.s,x.e));
    for(let t=Math.max(a,x.s);t<x.e;){const d=new Date(t),h=d.getHours(),n=Math.min(x.e,+d+36e5-(d.getMinutes()*60+d.getSeconds())*1e3-d.getMilliseconds());T[h]+=aktiv(x,t,n)/L*x.m;t=n}}
  return T;
}
function doegnVindu(T){
  const s=add(T);if(s<60)return null;for(let n=1;n<=24;n++){let b=-1,v=0;for(let i=0;i<24;i++){let q=0;for(let j=0;j<n;j++)q+=T[(i+j)%24];if(q>v+1e-9){v=q;b=i}}if(v>=s*.8-1e-9)return{fra:n===24?0:b,n,del:v/s}}return null;
}
/* ---------- Én dag, time for time ---------- */
function dagplott(f,k){
  const a=+dayAt(k),spill=/Spill/.test(f),S=spill?gameSess().filter(x=>med(x.n,'Spill',f)&&x.e>a&&x.s<+dayAt(k-1)):[],T=spill?Array(24).fill(0):hver(k);
  if(spill)for(const x of S)for(let t=Math.max(a,x.s),e=Math.min(x.e,+dayAt(k-1));t<e;){const d=new Date(t),n=Math.min(e,+d+36e5-(d.getMinutes()*60+d.getSeconds())*1e3-d.getMilliseconds());T[d.getHours()]+=aktiv(x,t,n)/Math.max(1,aktiv(x,x.s,x.e))*x.m;t=n}
  if(add(T)<1)return empty(spill?'No games that day.':'The PC wasn’t used that day.');
  // I dag slutter kurven nå. Timene som ikke har vært, er tomme, og timen som går, vises i samme takt som de andre (dagNaa).
  // Er klokken stilt tilbake, kan noe være målt senere i dag enn klokken er nå. Det er målt, så kurven går til dit.
  const kl=new Date().getHours(),nå=k?24:Math.max(kl,T.findLastIndex(x=>x>0)),f0=Math.max(0,T.findIndex(x=>x>0)-1),til=Math.min(23,Math.max(f0+5,Math.min(nå,T.findLastIndex(x=>x>0)+1))),B=Array.from({length:til-f0+1},(_,i)=>({l:p2(f0+i),full:`${p2(f0+i)}:00–${p2((f0+i+1)%24)}:00`,m:Math.min(60,T[f0+i]),no:f0+i>nå,nt:'Not yet'}));
  if(!k&&til>=nå&&nå===kl)dagNaa(B,f0,nå);return plot(B,'');
}
/* ---------- Hvor måneden ender ---------- */
// Det som er spilt, pluss snittet av de hele dagene i måneden ganger dagene som er igjen. Den siste dagen er det det samme som er målt.
function enderPaa(f){
  const nå=new Date(),d=nå.getDate(),ant=new Date(nå.getFullYear(),nå.getMonth()+1,0).getDate(),hele=Math.min(d-1,Math.max(0,age())),til=span(Math.min(d-1,Math.max(0,age())),0,f),igjen=ant-d,a=til+(hele?span(hele,1,f)/hele*igjen:0),før=dayAt(d),k0=d,k1=d+før.getDate()-1,mn=t=>fmt(t,{month:'long'});
  return`<div class="end3"><div><span class="m">${mn(nå)} so far</span><b>${dur(til)}</b></div><div><span class="m">${igjen?'Heading for':'Ended on'}</span><b>${igjen&&hele<3?'Too early to say':igjen?`About ${a>=600?heleTimer(Math.round(a/60)*60):dur(Math.round(a/10)*10)}`:dur(til)}</b></div><div><span class="m">${mn(før)}</span><b>${age()>=k0?dur(span(Math.min(k1,age()),k0,f)):'Not tracked'}</b></div></div>`;
}
/* ---------- Merk noen dager i grafen ---------- */
// Dra over grafen, eller hold Shift og bruk pilene. Trykk, Escape eller en ny graf tar det bort.
const grafId=()=>GRAF&&[page,plab(),motV,GRAF.length,GRAF[0].a].join('|'),kolonner=()=>[...document.querySelectorAll('#plot>.col')];
function tegnMerke(){
  document.querySelector('.mkf')?.remove();if(merke&&merke.id!==grafId())merke=null;pvFolg();const p=$('plot');if(!merke||!p||!GRAF)return;
  const[i,j]=[merke.i,merke.j].sort((a,b)=>a-b),A=GRAF[i],B=GRAF[j],n=GRAF.length-1,navn=k=>!k?'today':GRAF.length===7&&k<7&&!GRAF[6].b?WD[(dayAt(k).getDay()+6)%7]:fmt(dayAt(k),SH),mid=(i+j)/2/n,e=document.createElement('div');
  e.className='mkf '+(mid<.2?'vkant':mid>.8?'h':'');const K=kolonner(),lft=k=>parseFloat(K[k].style.left),søl=grafValg().v==='s',hb=søl?parseFloat(K[0].style.width)/2:0;e.style.left=lft(i)-hb+'%';e.style.width=lft(j)-lft(i)+2*hb+'%';e.innerHTML=`<div><span role="status"><b>${dur(add(GRAF.slice(i,j+1).map(x=>x.m)))}</b> ${navn(A.a)} to ${navn(B.b)}</span>${i===j?'':`<button class="bt bk liten" data-do="zoominn">${ic('zoom-in')}Zoom in</button>`}</div>`;p.append(e);
}
document.addEventListener('pointerdown',e=>{const c=e.button===0&&e.target.closest?.('#plot>.col');merkeFra=null;if(!c||!GRAF){return}merkeFra={i:kolonner().indexOf(c),x:e.clientX,dro:false}});
document.addEventListener('pointermove',e=>{if(!merkeFra||!GRAF||!(e.buttons&1))return;const r=$('plot')?.getBoundingClientRect();if(!r||Math.abs(e.clientX-merkeFra.x)<6&&!merkeFra.dro)return;const n=GRAF.length-1,q=(e.clientX-r.left)/r.width,j=Math.max(0,Math.min(n,grafValg().v==='s'?Math.floor(q*(n+1)):Math.round(q*n)));merkeFra.dro=true;$('plot').classList.add('drag');document.body.classList.add('plotdra');if(j===merkeFra.i){merke=null}else merke={i:merkeFra.i,j,id:grafId()};tegnMerke()});
document.addEventListener('pointerup',()=>{tsDro=!!merkeFra&&(merkeFra.dro||!!merke);$('plot')?.classList.remove('drag');document.body.classList.remove('plotdra');if(merkeFra&&!merkeFra.dro&&merke){merke=null;tegnMerke()}merkeFra=null});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&merke){merke=null;tegnMerke();return}const c=document.activeElement;if(!GRAF||!e.shiftKey||!/^Arrow(Left|Right)$/.test(e.key)||!c?.matches?.('#plot>.col'))return;e.preventDefault();
  const i=kolonner().indexOf(c),j=Math.max(0,Math.min(GRAF.length-1,(merke&&merke.i===i&&merke.id===grafId()?merke.j:i)+(e.key==='ArrowLeft'?-1:1)));merke=i===j?null:{i,j,id:grafId()};tegnMerke()});
addEventListener('hashchange',()=>{merke=null;alleSpill=false});
const STATDO={hvf:id=>{const f=hvfApen;if(!id||id===f){hvfFokus(hvfLukk());return}hvfApen=id;hvfAlle=false;draw();$('hvfx')?.focus({preventScroll:true});document.querySelector('.hvfp')?.scrollIntoView({block:'nearest'})},hvfalle:()=>{hvfAlle=!hvfAlle;draw();document.querySelector('[data-do=hvfalle]')?.focus({preventScroll:true})},telle:n=>{uten.has(n)?uten.delete(n):uten.add(n);draw()},tellalle:()=>{uten.clear();draw()},allespill:()=>{alleSpill=!alleSpill;draw()}};
