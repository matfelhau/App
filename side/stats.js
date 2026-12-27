/* Tallene på Games: tiden som teller mens du spiller, hvilke spill som er med, ukedagene, døgnet, to måneder mot hverandre og merking i grafen. Settes inn foran start.js av build.py. */
// uten er spillene du har tatt vekk haken på. Det gjelder til appen lukkes. GRAF er punktene i grafen på siden: {a, b, m}.
let uten=new Set,alleSpill=false,GRAF=null,merke=null,merkeFra=null,toM=['',''];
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
const iDag=f=>Math.floor(livSek(f)/60+1e-6);
const livTekst=f=>{const s=Math.floor(livSek(f)+1e-4),e=egenTid(Math.floor(s/60));if(e)return e;return`<span class="lvt ${s<3600?'u':''}" style="--fra:${s}"><span class="lvs">${dur(Math.floor(s/60))}</span><i class="lvk"></i></span>`};
/* ---------- Mest spilt ---------- */
const tidDelta=(m,w)=>{const d=Math.round(m)-Math.round(w);return`<span class="d ${d>0?'up':''}">${d?(d>0?'+':'−')+dur(Math.abs(d)):'Same'}</span>`};
function mestSpilt(I,tot){
  const e=pB(),N=len(),sk=skift(),A=group(e+N-1,e,'c:Spill','a'),W=sk?group(e+N-1+sk,e+sk,'c:Spill','a'):new Map;
  const L=mestSort([...new Set([...A.keys(),...W.keys()])].map(n=>[n,A.get(n)||0,W.get(n)||0]).filter(x=>x[1]>=1||x[2]>=1).sort((a,b)=>b[1]-a[1]||b[2]-a[2]),I),V=alleSpill?L:L.slice(0,3),lenge=grafValg().sort==='n',U=L.filter(x=>uten.has(x[0])),mest=Math.max(1,...L.map(x=>x[1])),flere=L.length>1;
  const under=U.length?`${dur(tot)}, without ${U.length===1?esc(U[0][0]):fl(U.length,'game')}`:sk?`Compared with ${førT()}`:`${fl(A.size,'game')}, ${plabI()}`;
  return hdr('Most played',under,`<div class="ctl">${U.length?'<button class="bt" data-do="tellalle">Count all</button>':L.length>3?`<button class="bt" data-do="allespill" aria-expanded="${alleSpill}">${alleSpill?'Show fewer':'Show all'}</button>`:''}${flere?sortKnapp():''}</div>`)+
    (V.map(([n,m,w])=>{const k=I.filter(x=>x.n===n).length,av=uten.has(n);
      return`<div class="msp ${av?'av':''} ${U.length?'':'tsgj'}" draggable="true" data-msp="${esc(n)}">${flere?`<button class="hkb" role="checkbox" aria-checked="${!av}" data-do="telle" data-id="${esc(n)}" aria-label="Count ${esc(n)}">${ic('check')}</button>`:''}${line(n,dur(m),m/mest*100,[fl(k,'session'),'\u0002'],ico(n),spillfarge(n)).replace(`>${esc(n)}</b>`,()=>`>${tilSpill(n)}</b>`).replace('<span>\u0002</span>',()=>av?'<span>Not counted</span>':lenge?lengeTekst(n):sk?tidDelta(m,w):`<span>${Math.round(m/Math.max(1,tot)*100)}% of the time</span>`).replace(bar(m/mest*100),()=>mestStrek(n,m,mest,I))}</div>`}).join('')||empty('The games you play most show up here.'));
}
/* ---------- Ukedagene og døgnet ---------- */
// Snittet for hver ukedag de siste tolv ukene. Dager uten spill er med, men ikke dagene før målingen startet, og ikke i dag.
function ukedager(f){
  const S=Array(7).fill(0),n=Array(7).fill(0);for(let k=Math.min(84,age());k>=1;k--){const d=(dayAt(k).getDay()+6)%7;S[d]+=mins(k,f);n[d]++}
  const M=S.map((s,i)=>n[i]?s/n[i]:null),top=Math.max(1,...M),uker=Math.min(12,Math.ceil(age()/7));if(age()<7)return hdr('Your days','Average per day')+empty('Shows up after a week of tracking.');
  return hdr('Your days',`Average per day, last ${fl(uker,'week')}`)+`<div class="ukg">${M.map((m,i)=>`<div><span>${fmt(new Date(2024,0,1+i),{weekday:'long'})}</span>${bar(m/top*100)}<b>${m===null?'–':dur(m)}</b></div>`).join('')}</div>`;
}
// Den korteste delen av døgnet der minst 80 % av tiden er. Den kan gå over midnatt. Regnet av øktene, i klokketimene der du er.
function doegnTimer(n=''){
  const T=Array(24).fill(0),a=+dayAt(84);for(const x of gameSess()){if(x.e<=a||(n?x.n!==n:uten.has(x.n)))continue;const L=Math.max(1,x.e-x.s);
    for(let t=Math.max(a,x.s);t<x.e;){const d=new Date(t),h=d.getHours(),n=Math.min(x.e,+d+36e5-(d.getMinutes()*60+d.getSeconds())*1e3-d.getMilliseconds());T[h]+=(n-t)/L*x.m;t=n}}
  return T;
}
function doegnVindu(T){
  const s=add(T);if(s<60)return null;for(let n=1;n<=24;n++){let b=-1,v=0;for(let i=0;i<24;i++){let q=0;for(let j=0;j<n;j++)q+=T[(i+j)%24];if(q>v+1e-9){v=q;b=i}}if(v>=s*.8-1e-9)return{fra:n===24?0:b,n,del:v/s}}return null;
}
function doegnet(){
  const v=doegnVindu(doegnTimer()),uker=Math.min(12,Math.max(1,Math.ceil(age()/7)));if(!v)return hdr('Time of day','When you play')+empty('Shows up after an hour of games.');
  const til=v.fra+v.n,D=til>24?[[0,til-24],[v.fra,24]]:[[v.fra,til]],t=Math.round(v.del*10);
  return hdr('Time of day',`Last ${fl(uker,'week')}`)+`<div class="dgv"><b>${v.n===24?'All day':`${p2(v.fra)}:00 to ${p2(til%24)}:00`}</b><span class="m">${t>=10?'Almost all your hours are played here':`${t} of 10 hours are played here`}</span><div class="dgb" aria-hidden="true">${D.map(([a,b])=>`<i style="left:${a/24*100}%;width:${(b-a)/24*100}%"></i>`).join('')}</div><div class="dgk" aria-hidden="true">${[0,6,12,18,24].map(x=>`<span>${p2(x)}</span>`).join('')}</div></div>`;
}
/* ---------- Én dag, time for time ---------- */
function dagplott(f,k){
  const a=+dayAt(k),spill=/Spill/.test(f),S=spill?gameSess().filter(x=>med(x.n,'Spill',f)&&x.e>a&&x.s<+dayAt(k-1)):[],T=spill?Array(24).fill(0):hver(k);
  if(spill)for(const x of S)for(let t=Math.max(a,x.s),e=Math.min(x.e,+dayAt(k-1));t<e;){const d=new Date(t),n=Math.min(e,+d+36e5-(d.getMinutes()*60+d.getSeconds())*1e3-d.getMilliseconds());T[d.getHours()]+=(n-t)/Math.max(1,x.e-x.s)*x.m;t=n}
  if(add(T)<1)return empty(spill?'No games that day.':'The PC wasn’t used that day.');
  const f0=Math.max(0,T.findIndex(x=>x>0)-1),til=Math.min(23,Math.max(f0+5,T.findLastIndex(x=>x>0)+1));return plot(Array.from({length:til-f0+1},(_,i)=>({l:p2(f0+i),full:`${p2(f0+i)}:00–${p2((f0+i+1)%24)}:00`,m:Math.min(60,T[f0+i])})),'');
}
/* ---------- Hvor måneden ender ---------- */
// Det som er spilt, pluss snittet av de hele dagene i måneden ganger dagene som er igjen. Den siste dagen er det det samme som er målt.
function enderPaa(f){
  const nå=new Date(),d=nå.getDate(),ant=new Date(nå.getFullYear(),nå.getMonth()+1,0).getDate(),hele=Math.min(d-1,Math.max(0,age())),til=span(Math.min(d-1,Math.max(0,age())),0,f),igjen=ant-d,a=til+(hele?span(hele,1,f)/hele*igjen:0),før=dayAt(d),k0=d,k1=d+før.getDate()-1,mn=t=>fmt(t,{month:'long'});
  return`<div class="end3"><div><span class="m">${mn(nå)} so far</span><b>${dur(til)}</b></div><div><span class="m">${igjen?'Heading for':'Ended on'}</span><b>${igjen&&hele<3?'Too early to say':igjen?`About ${a>=600?heleTimer(Math.round(a/60)*60):dur(Math.round(a/10)*10)}`:dur(til)}</b></div><div><span class="m">${mn(før)}</span><b>${age()>=k0?dur(span(Math.min(k1,age()),k0,f)):'Not tracked'}</b></div></div>`;
}
/* ---------- To måneder mot hverandre ---------- */
function toMaaneder(f){
  if(age()<0)return'';const nå=key(Date.now()),først=key(dayAt(age())).slice(0,7),L=[];for(let m=nå.slice(0,7);m>=først;m=mndFlytt(m,-1))L.push(m);if(L.length<2)return'';
  let[A,B]=toM;if(!L.includes(B))B=L[0];if(!L.includes(A)||A===B)A=L[Math.min(L.length-1,L.indexOf(B)+1)];if(A===B)A=L[L.indexOf(B)-1];toM=[A,B];
  const dager=m=>new Date(+m.slice(0,4),+m.slice(5),0).getDate(),sum=m=>{const k0=-until(m+'-01'),n=Math.min(dager(m),k0+1);let s=0;return Array.from({length:n},(_,i)=>s+=mins(k0-i,f))},a=sum(A),b=sum(B),n=Math.min(a.length,b.length),X=Math.max(dager(A),dager(B)),D=b[n-1]-a[n-1],nv=(m,å=A.slice(0,4)!==B.slice(0,4))=>fmt(from(m+'-01'),{month:'long',...(å?{year:'numeric'}:{})});
  const top=Math.max(60,a.at(-1),b.at(-1)),st=[30,60,120,300,600,1200,3000,6000].find(s=>top/s<=5)||12000,Y=Math.ceil(top/st)*st,x=i=>i/(X-1)*100,y=m=>100-m/Y*100,bane=L=>'M'+L.map((m,i)=>`${x(i).toFixed(2)} ${y(m).toFixed(2)}`).join('L'),uferdig=[A,B].find(m=>m===nå.slice(0,7)&&sumLen(m)<dager(m)),lab=(m,L)=>`${nv(m)}${L.length>n?', same day':''} <b>${dur(L[n-1])}</b>`;
  const valg=(id,v)=>sel(id,v,L.map(m=>[m,fmt(from(m+'-01'),{month:'long',...(m.slice(0,4)===nå.slice(0,4)?{}:{year:'numeric'})})]),id==='toma'?'First month':'Second month');
  return`<section class="tom">${hdr('Two months',uferdig?`${nv(uferdig)} is counted until today`:'Added up day by day',`<div class="ctl">${valg('toma',A)}<span class="m">vs</span>${valg('tomb',B)}</div>`)}<div class="lg2"><span><i></i>${lab(B,b)}</span><span class="stp9"><i></i>${lab(A,a)}</span></div>
  <div class="tog">${Array.from({length:Math.round(Y/st)+1},(_,i)=>`<div class="gl" style="bottom:${i*st/Y*100}%"><em>${akseTid(i*st)||(st<60?i*st+' min':nf(i*st/60)+' h')}</em></div>`).join('')}<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="fade2" x1="0" y1="0" x2="0" y2="1"><stop stop-color="var(--acc)" stop-opacity=".2"/><stop offset="1" stop-color="var(--acc)" stop-opacity="0"/></linearGradient></defs><path d="${bane(b)}L${x(b.length-1)} 100L0 100Z" fill="url(#fade2)"/><path class="us" d="${bane(a)}"/><path class="c" d="${bane(b)}"/></svg>
  <i class="pk" style="left:${x(n-1)}%;top:${y(b[n-1])}%"></i><span class="tp ${n>X*.8?'h':n<X*.2?'v':''} ${y(b[n-1])<16?'undr':''}" style="left:${x(n-1)}%;top:${y(b[n-1])}%">${Math.abs(D)<1?'The same':`${dur(Math.abs(D))} ${D<0?'behind':'ahead'}`}</span>
  ${Array.from({length:X},(_,i)=>`<div class="col" tabindex="0" role="img" style="left:${x(i)}%;width:${100/(X-1)}%" data-tip="Day ${i+1}\n${nv(B)}\t${i<b.length?dur(b[i]):'–'}\n${nv(A)}\t${i<a.length?dur(a[i]):'–'}">${i%7?'':`<s>${i+1}</s>`}</div>`).join('')}</div></section>`;
}
const sumLen=m=>-until(m+'-01')+1;
/* ---------- Merk noen dager i grafen ---------- */
// Dra over grafen, eller hold Shift og bruk pilene. Trykk, Escape eller en ny graf tar det bort.
const grafId=()=>GRAF&&[page,plab(),motV,GRAF.length,GRAF[0].a].join('|'),kolonner=()=>[...document.querySelectorAll('#plot>.col')];
function tegnMerke(){
  document.querySelector('.mkf')?.remove();if(merke&&merke.id!==grafId())merke=null;const p=$('plot');if(!merke||!p||!GRAF)return;
  const[i,j]=[merke.i,merke.j].sort((a,b)=>a-b),A=GRAF[i],B=GRAF[j],n=GRAF.length-1,navn=k=>!k?'today':GRAF.length===7&&k<7&&!GRAF[6].b?WD[(dayAt(k).getDay()+6)%7]:fmt(dayAt(k),SH),mid=(i+j)/2/n,e=document.createElement('div');
  e.className='mkf '+(mid<.2?'v':mid>.8?'h':'');const K=kolonner(),lft=k=>parseFloat(K[k].style.left),søl=grafValg().v==='s',hb=søl?parseFloat(K[0].style.width)/2:0;e.style.left=lft(i)-hb+'%';e.style.width=lft(j)-lft(i)+2*hb+'%';e.innerHTML=`<div><span role="status"><b>${dur(add(GRAF.slice(i,j+1).map(x=>x.m)))}</b> ${navn(A.a)} to ${navn(B.b)}</span>${i===j?'':`<button class="bt bk liten" data-do="zoominn">${ic('zoom-in')}Zoom in</button>`}</div>`;p.append(e);
}
document.addEventListener('pointerdown',e=>{const c=e.button===0&&e.target.closest?.('#plot>.col');merkeFra=null;if(!c||!GRAF){return}merkeFra={i:kolonner().indexOf(c),x:e.clientX,dro:false}});
document.addEventListener('pointermove',e=>{if(!merkeFra||!GRAF||!(e.buttons&1))return;const r=$('plot')?.getBoundingClientRect();if(!r||Math.abs(e.clientX-merkeFra.x)<6&&!merkeFra.dro)return;const n=GRAF.length-1,q=(e.clientX-r.left)/r.width,j=Math.max(0,Math.min(n,grafValg().v==='s'?Math.floor(q*(n+1)):Math.round(q*n)));merkeFra.dro=true;$('plot').classList.add('drag');if(j===merkeFra.i){merke=null}else merke={i:merkeFra.i,j,id:grafId()};tegnMerke()});
document.addEventListener('pointerup',()=>{tsDro=!!merkeFra&&(merkeFra.dro||!!merke);$('plot')?.classList.remove('drag');if(merkeFra&&!merkeFra.dro&&merke){merke=null;tegnMerke()}merkeFra=null});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&merke){merke=null;tegnMerke();return}const c=document.activeElement;if(!GRAF||!e.shiftKey||!/^Arrow(Left|Right)$/.test(e.key)||!c?.matches?.('#plot>.col'))return;e.preventDefault();
  const i=kolonner().indexOf(c),j=Math.max(0,Math.min(GRAF.length-1,(merke&&merke.i===i&&merke.id===grafId()?merke.j:i)+(e.key==='ArrowLeft'?-1:1)));merke=i===j?null:{i,j,id:grafId()};tegnMerke()});
addEventListener('hashchange',()=>{merke=null;alleSpill=false});
document.addEventListener('change',e=>{const t=e.target;if(t.id==='toma'||t.id==='tomb'){const i=t.id==='toma'?0:1;if(toM[1-i]===t.value)toM[1-i]=toM[i];toM[i]=t.value;draw()}});
const STATDO={telle:n=>{uten.has(n)?uten.delete(n):uten.add(n);draw()},tellalle:()=>{uten.clear();draw()},allespill:()=>{alleSpill=!alleSpill;draw()}};
