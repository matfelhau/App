/* Time and stats: det som ligger bak og på hovedgrafen, spillene du drar inn, tallene du kan trykke på, stripen under og Most played. Settes inn foran start.js av build.py. */
// iGraf er spillene du har dratt inn i grafen. tallV er tallet grafen viser ('' er tiden), og tallL sier om økta er den lengste, korteste eller vanligste.
let iGraf=[],tallV='',tallL='l',tsDrar='',tsStripe=null,tsDro=false;
const TLEN={l:['Longest','longest session'],k:['Shortest','shortest session'],v:['Typical','typical session']},TSORT=[['t','Time played'],['o','Sessions'],['l','Average session'],['e','Biggest change'],['s','Last played'],['n','More or less lately']],IMAKS=3;
/* ---------- Bak kurven og på kurven ---------- */
// Snittet av de siste dagene for hver dag, så hverdagene ikke gjør kurven urolig. I dag er ikke ferdig, og er ikke med.
function rolig(B,D,f,y){
  const n=D.G.dager,a=Math.min(B[0].a,Math.max(0,age())),b=B.at(-1).b,M=[];for(let k=0;k<a-b+n+1;k++)M.push(mins(b+k,f));
  const P=[],st=Math.max(1,Math.floor((a-b)/160)),plass=k=>{let i=B.findIndex(p=>k<=p.a&&k>=p.b);if(i<0)i=0;const p=B[i];return Math.max(0,Math.min(B.length-1,i+(p.a-k+.5)/(p.a-p.b+1)-.5))};
  for(let k=a;k>=b;k-=st){let s=0,c=0;for(let q=Math.max(1,k);q<Math.max(1,k)+n&&q<=age();q++){s+=M[q-b]||0;c++}if(c)P.push([D.x(plass(k)),y(s/c*D.dg)])}
  return P.length>1?`<path class="c" d="${curve(P)}"/>`:'';
}
// Øktene i hvert punkt. De har sin egen skala, og søylene når aldri over to tredeler av høyden.
const tsAntall=(B,f)=>{const S=gameSess().filter(x=>med(x.n,'Spill',f));return B.map(b=>{const fra=+dayAt(b.a),til=+dayAt(b.b-1);return S.filter(x=>x.s>=fra&&x.s<til).length})};
function tallTo(B,D,f){
  if(!D.G.o)return'';const A=tsAntall(B,f),M=Math.max(1,...A),h=v=>v/M*64;if(D.G.to==='l')return`<svg class="tsa" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="${curve(A.map((v,i)=>[D.x(i),100-h(v)]))}"/></svg>`;
  const br=Math.min(D.br*.6,9);return A.map((v,i)=>v?`<i class="tsb" style="left:${Math.max(0,D.x(i)-br/2)}%;width:${Math.min(100,D.x(i)+br/2)-Math.max(0,D.x(i)-br/2)}%;height:${h(v)}%"></i>`:'').join('');
}
// Den dagen tiden gikk mest opp fra dagen før, og spillet som sto for det. Regnes av hver dag for seg, også når punktene i grafen er flere dager.
function hoppet(B,f){
  const b=B.at(-1).b,a=Math.min(B[0].a,Math.max(0,age()));let d=0,k=-1,før=mins(a,f);for(let q=a-1;q>=b;q--){const m=mins(q,f);if(m-før>d&&m-før>=15&&has(store.days,key(dayAt(q+1)))){d=m-før;k=q}før=m}if(k<0)return null;
  const A=group(k,k,f,'a'),F=group(k+1,k+1,f,'a');let n='',m=0;for(const[x,v]of A){const u=v-(F.get(x)||0);if(u>m){m=u;n=x}}return{k,d,n};
}
// En dag i grafen åpner dagen i Sessions, og et punkt med flere dager åpner de dagene i grafen. Et drag over grafen er ikke et trykk.
const tsTrykk=(b,i)=>page!=='spill'||!(b.m>=1)?'':b.a===b.b?`data-do="ukokt" data-id="${key(dayAt(b.a))}"`:`data-do="tspunkt" data-id="${i}"`;
document.addEventListener('click',e=>{if(tsDro&&e.target.closest?.('#plot')){e.preventDefault();e.stopImmediatePropagation()}tsDro=false},true);
function hoppPaa(B,D,P,f){
  if(!D.G.hopp||D.s&&B.length<2)return['',''];const h=hoppet(B,f);if(!h)return['',''];const i=B.findIndex(b=>h.k<=b.a&&h.k>=b.b),ett=D.dg===1&&!D.s&&i>0&&P.length===B.length,p=P[i-B.filter(b=>b.no).length];if(!p)return['',''];
  const tekst=`+${dur(h.d)}${ett?'':` ${h.k?'on '+fmt(dayAt(h.k),SH):'today'}`}<span class="hpm">, mostly ${ico(h.n)}</span>`,l=(x,y,k)=>`<span class="hpl ${k}" style="left:${x}%;top:${y}%">${tekst}</span>`;
  if(!ett)return['',`<i class="pk hpp" style="left:${p[0]}%;top:${p[1]}%"></i>${l(p[0],p[1],'hpo '+(p[0]>66?'h':p[0]<34?'v':''))}`];
  const q=P[i-1],m=(p[0]-q[0])*.42,mx=(p[0]+q[0])/2;return[`<path class="c hpk" d="M${q[0]} ${q[1]}C${q[0]+m} ${q[1]} ${p[0]-m} ${p[1]} ${p[0]} ${p[1]}"/>`,l(mx+(mx<42?2:-2),q[1]*.55+p[1]*.45,mx<42?'v':'h')];
}
/* ---------- Spillene du har dratt inn ---------- */
const iFarger=()=>{const R=['#e0609a','#1fa8a0','#f0982c','#8a63e8'],B=['#3478f6'];return iGraf.map(n=>{let c=spillfarge(n);if(B.some(b=>likFarge(b,c)))c=R.find(r=>!B.some(b=>likFarge(b,r)))||R[0];B.push(c);return c})};
const iVerdi=(b,D,n)=>span(b.a,b.b,'a:'+n)*(D.jevn?D.dg/(b.a-b.b+1):1);
const iKurver=(B,D,y)=>page!=='spill'?'':gtSvg(B,D,y)+iGraf.map((n,j)=>`<path class="c igc" style="stroke:${iFarger()[j]}" d="${curve(B.map((b,i)=>[D.x(i),y(iVerdi(b,D,n))]))}"/>`).join('');
// Det som er med i grafen utenom tiden. Spillene kan tas ut igjen med krysset.
function tsForkl(B,D,f){
  if(page!=='spill')return'';const F=iFarger();return(D.G.r?`<span class="lgr"><i></i>Average of ${D.G.dager} days</span>`:'')+(D.G.o?`<span class="lgo ${D.G.to==='l'?'lin':''}"><i></i>Sessions <b>${nf(add(tsAntall(B,f)))}</b></span>`:'')
    +iGraf.map((n,i)=>`<span class="lgi"><i style="border-color:${F[i]}"></i>${esc(vis(n))} <b>${dur(span(B[0].a,B.at(-1).b,'a:'+n))}</b><button data-do="igut" data-id="${esc(n)}" aria-label="Take ${esc(vis(n))} out of the graph">${ic('x')}</button></span>`).join('');
}
function igInn(n){if(!iGraf.includes(n))iGraf=[...iGraf,n].slice(-IMAKS);tallV='';if(grafValg().v==='l')grafLagre({v:'k'});draw()}
/* ---------- Perioden før, valgt i forklaringen ---------- */
const mandagU=k=>{const d=new Date(+dayAt(k));d.setDate(d.getDate()+3-(d.getDay()+6)%7);const f=new Date(d.getFullYear(),0,4);return[1+Math.round(((d-f)/864e5-3+(f.getDay()+6)%7)/7),d.getFullYear()]};
function førNavn(){
  const n=len(),e=pB(),sk=skift();if(!iFjor())return ukeSkift()?n===7?'Week before':`Same ${n===1?'day':'days'} last week`:n===1?'Day before':`${n} days before`;
  const a=e+n-1+sk;if(n===7&&dayAt(a).getDay()===1){const[u,å]=mandagU(a);return`Week ${u} in ${å}`}return pspenn(key(dayAt(a)),key(dayAt(e+sk)));
}
function førValg(){
  const nær=prev()||ukeSkift(),n=len(),e=pB(),V=[];if(nær)V.push(['',ukeSkift()?'The week before':n===1?'The day before':`The ${n} days before`,()=>{motV='f';draw()},{valgt:motV!=='a'}]);
  if(kanFjor())V.push(['',`The same ${n===1?'day':'days'} in ${dayAt(e+364).getFullYear()}`,()=>{motV='a';draw()},{valgt:motV==='a'||!nær}]);if(page==='spill')V.push(['','Nothing',()=>{grafLagre({bak:''});draw()},{valgt:false}]);return V;
}
const førKnapp=()=>{const t=`<i></i>${førNavn()}`;return page==='spill'||(prev()||ukeSkift())&&kanFjor()?`<button class="tsfor" data-do="motmeny" aria-haspopup="menu">${t}${ic('chevron-down')}</button>`:`<span class="f">${t}</span>`};
/* ---------- Streken for en vanlig dag ---------- */
let gvDrar=null;
const gvSett=m=>{m=Math.max(15,Math.min(1440,Math.round(m/15)*15));if(m!==grafValg().lin){grafLagre({lin:m},true);draw()}};
document.addEventListener('pointerdown',e=>{const h=e.button===0&&e.target.closest?.('.gvh');if(!h)return;e.preventDefault();e.stopPropagation();const r=$('plot').getBoundingClientRect();gvDrar={r,maks:+h.dataset.maks};h.focus({preventScroll:true})});
document.addEventListener('pointermove',e=>{if(!gvDrar)return;if(!(e.buttons&1)){gvDrar=null;return}gvSett((1-(e.clientY-gvDrar.r.top)/gvDrar.r.height)*gvDrar.maks);document.querySelector('.gvh')?.focus({preventScroll:true})});
addEventListener('pointerup',()=>{if(gvDrar){gvDrar=null;if(!venterPåFil())save()}});addEventListener('pointercancel',()=>gvDrar=null);
document.addEventListener('dblclick',e=>{if(e.target.closest?.('.gvh')){grafLagre({lin:0});draw()}});
document.addEventListener('keydown',e=>{const h=e.target.closest?.('.gvh');if(!h||!/^Arrow(Up|Down)$/.test(e.key))return;e.preventDefault();gvSett(+h.dataset.m+(e.key==='ArrowUp'?15:-15));if(!venterPåFil())save();document.querySelector('.gvh')?.focus({preventScroll:true})});
document.addEventListener('input',e=>{if(e.target.id!=='grdager')return;grafLagre({dager:+e.target.value},true);const g=document.querySelector('.grd b');if(g)g.textContent=e.target.value+' days';byttPlot()});
// Bare grafen tegnes på nytt mens du drar, så streken du holder i, ikke blir byttet ut.
function byttPlot(){const t=document.createElement('template');t.innerHTML=chart(uten.size?'v:Spill':'c:Spill','');for(const q of['#plot','.lg2']){const ny=t.content.querySelector(q),gml=$('plot')?.closest('section').querySelector(q);if(ny&&gml)gml.replaceWith(ny)}}
document.addEventListener('change',e=>{if(e.target.id==='grdager'&&!venterPåFil())save()});
/* ---------- Tallene øverst ---------- */
const tallKnapp=(id,navn)=>`<button class="kpk" data-do="tallv" data-id="${id}" aria-pressed="${tallV===id}" aria-label="Show ${navn} in the graph"></button>`,tallPil=()=>`<button class="kpa" data-do="talll" aria-haspopup="menu" aria-label="Longest, shortest or typical session">${ic('chevron-down')}</button>`;
// Under fem minutter er en økt bare et blunk, og da sier den korteste ingenting. Den vanligste er den midterste i lengde.
function velgOkt(L,l=tallL){
  if(l==='l')return L.reduce((m,x)=>!m||x.m>m.m?x:m,null);const S=L.filter(x=>x.m>=5&&!pagar(x)).sort((a,b)=>a.m-b.m);return S[l==='k'?0:Math.floor((S.length-1)/2)]||null;
}
const tsOkter=(a,b,f)=>{const fra=+dayAt(a),til=+dayAt(b-1);return gameSess().filter(x=>x.s>=fra&&x.s<til&&med(x.n,'Spill',f))};
// Alle rekkene de siste tolv månedene. Dager på pause bryter ikke en rekke, og teller ikke med i den.
function rekkene(){
  const R=[],n=Math.min(age(),364);let r=null;for(let k=Math.max(0,age());k>=0;k--){if(pausedag(k))continue;if(mins(k,'c:Spill')>=1){if(r){r.b=k;r.n++}else r={a:k,b:k,n:1}}else if(r&&k){R.push(r);r=null}}if(r)R.push(r);return R.filter(x=>x.b<=n);
}
const tilbakeTid='<button class="bt" data-do="tallv" data-id="">Back to hours</button>';
function rekkeGraf(){
  const R=rekkene().filter(r=>r.n>1),n=Math.max(27,Math.min(364,age())),best=Math.max(0,...R.map(r=>r.n)),x=k=>(n-k+.0)/(n+1)*100,M=[];if(!R.length)return hdr('Days in a row','',tilbakeTid)+empty('Shows up when you have played two days in a row.');
  for(let d=new Date(+dayAt(n)),m=new Date(d.getFullYear(),d.getMonth()+1,1);m<=new Date;m=new Date(m.getFullYear(),m.getMonth()+1,1))M.push(m);const hopp=Math.ceil(M.length/6),spenn=r=>r.b?pspenn(key(dayAt(r.a)),key(dayAt(r.b))):`${fmt(dayAt(r.a),SH)} to today`,mest=r=>rank(group(r.a,r.b,'c:Spill','a'))[0]?.[0]||'';
  const T=[...R].sort((a,b)=>b.n-a.n||a.b-b.b).slice(0,5);return hdr('Days in a row',`${fl(R.length,'row')} in the last ${n>=364?'12 months':n+1+' days'}`,tilbakeTid)+`<div class="rkl"><div>${R.map(r=>{const a=Math.min(n,r.a);return`<i class="${r.n===best?'best':''}" tabindex="0" role="img" style="left:${x(a)}%;width:${(a-r.b+1)/(n+1)*100}%" data-tip="${esc(`${fl(r.n,'day')}\n${spenn(r)}\n\u0001${mest(r)}\tmost played`)}"></i>`}).join('')}</div><div aria-hidden="true">${M.map((m,i)=>i%hopp?'':`<s style="left:${x(-until(key(m)))}%">${fmt(m,{month:'short'})}</s>`).join('')}</div></div>
  <div class="rkt">${T.map(r=>`<div>${ico(mest(r))}<div><b>${fl(r.n,'day')}</b><span class="m">${spenn(r)}</span></div>${r.n===best?tag('Record','bl'):''}</div>`).join('')}</div>`;
}
function oktGraf(f){
  const n=len(),e=pB(),a=Math.min(e+n-1,Math.max(0,age())),P=a<e?[]:punkter(a,e,31),D=P.map(p=>velgOkt(tsOkter(p.a,p.b,f))),ord=TLEN[tallL][1],g=P.length?P.at(-1).a-P.at(-1).b+1:1,ant=D.filter(Boolean).length;if(!ant)return hdr(`${TLEN[tallL][0]} session each day`,plab(),tilbakeTid)+empty('No sessions in this period.');
  return hdr(`${TLEN[tallL][0]} session ${g===1?'each day':g===7?'each week':`every ${g} days`}`,plab(),tilbakeTid)+tvOkter(tsOkter(e+n-1,e,f))+linjer([{n:'',f:'var(--or)',D:D.map(x=>x?x.m:null)}],P.map((p,i)=>({...p,l:p.l,full:p.full+(D[i]?`, ${vis(D[i].n)}`:''),k:p.a===p.b&&D[i]?key(dayAt(p.a)):''})),{flate:true,ord:TLEN[tallL][0],tom:'No sessions',kl:'tsl'});
}
function snittGraf(f){
  const n=Math.min(12,Math.floor((age()+1)/7));if(n<2)return hdr('Average per day, week by week','',tilbakeTid)+empty('Shows up after two weeks of tracking.');
  const P=Array.from({length:n},(_,i)=>{const b=(n-1-i)*7,a=b+6;return{a,b,l:b?fmt(dayAt(a),SH):'Now',full:pspenn(key(dayAt(a)),key(dayAt(b)))}});const D=P.map(p=>span(p.a,p.b,f)/7),i=D.indexOf(Math.max(...D)),j=D.indexOf(Math.min(...D)),R=(t,k)=>`<span><b>${dur(D[k])}</b>${t}, ${P[k].b?P[k].full:'now'}</span>`;return hdr('Average per day, week by week',`Last ${n} weeks`,tilbakeTid)+`<div class="lg2 tvr">${R('highest',i)}${R('lowest',j)}</div>`+linjer([{n:'',f:'var(--li)',D}],P,{flate:true,ord:'A day',kl:'tsl'});
}
// Grafen med timer måles først, så feltet er like høyt og ingenting på siden flytter seg når et av tallene øverst åpnes eller lukkes.
function tvHoyde(f,t,hoyre){
  const v=$('view');if(!v.clientWidth)return 0;const e=document.createElement('div');e.style.cssText=`position:absolute;visibility:hidden;width:${v.clientWidth}px`;e.innerHTML=two(chart(f,t),hoyre);v.append(e);
  const s=e.querySelector('section'),c=getComputedStyle(s),h=s.getBoundingClientRect().height-['paddingTop','paddingBottom','borderTopWidth','borderBottomWidth'].reduce((a,k)=>a+parseFloat(c[k]),0);e.remove();return h;
}
const tallGraf=(f,t,hoyre='')=>{if(!tallV)return chart(f,t);const h=tvHoyde(f,t,hoyre);GRAF=null;return`<div class="tvo" style="height:${h}px">${tallV==='rekka'?rekkeGraf():tallV==='snitt'?snittGraf(f):oktGraf(f)}</div>`};
addEventListener('resize',()=>{clearTimeout(tvVent);if(tallV)tvVent=setTimeout(draw,120)});let tvVent=0;
// Under overskriften står spillene som i den vanlige grafen: den samme økta for hvert spill, og et trykk åpner den.
function tvOkter(I){
  const L=[...new Set(I.map(x=>x.n))].map(n=>velgOkt(I.filter(x=>x.n===n))).filter(Boolean).sort((a,b)=>b.m-a.m).slice(0,4);
  return L.length?`<div class="lg2 tvr">${L.map(x=>`<button class="tso" data-do="eogaa" data-id="${mid(x)}" data-spill="${esc(x.n)}" data-tip="${esc(`${vis(x.n)}\n${nearT(x.s)}, ${klok(x.s)}\t${dur(x.m)}`)}">${ico(x.n)}<b class="el">${esc(vis(x.n))}</b><span>${dur(x.m)}</span></button>`).join('')}</div>`:'';
}
/* ---------- Most played: rekkefølgen, streken og det du drar ---------- */
// Snittet per uke de siste fire ukene mot de fire før. Under en halvtime er det det samme.
function tsLenge(n){if(age()<56)return null;const f='a:'+n,d=(span(28,1,f)-span(56,29,f))/4;return Math.abs(d)<30?0:d}
const lengeTekst=n=>{const f=maalteDager().filter(k=>has(store.days[k].a,n)&&store.days[k].a[n]>=1).sort()[0];if(f&&-until(f)<28)return'<span>New</span>';const d=tsLenge(n);return d===null?'<span>Not enough yet</span>':d?`<span class="d ${d>0?'up':''}">${dur(Math.abs(d))} ${d>0?'more':'less'} a week</span>`:'<span>The same</span>'};
function mestSort(L,I){
  const s=grafValg().sort,A=n=>I.filter(x=>x.n===n),snitt=n=>{const a=A(n);return a.length?add(a.map(x=>x.m))/a.length:0},v={o:x=>A(x[0]).length,l:x=>snitt(x[0]),e:x=>Math.abs(x[1]-x[2]),s:x=>gameSess().findLast(y=>y.n===x[0])?.s||0,n:x=>Math.abs(tsLenge(x[0])||0)}[s];if(!v)return L;const V=new Map(L.map(x=>[x,v(x)]));return[...L].sort((a,b)=>V.get(b)-V.get(a)||b[1]-a[1]);
}
// Under tretti dager er streken delt i øktene. De som er for korte til å ses, slås sammen med den neste. Ellers vises ukedagene.
// Tiden spillet bare var åpent, står lysere bakerst.
const strekUker=()=>len()>=30||!!peri?.m||/^(mnd|aar)$/.test(peri?.v||''),mestBare=x=>x>=AAPENTMIN?x:0;
function mestStrek(n,m,mest,I,bare=0){
  const e=pB(),N=len();if(strekUker()){const a=Math.min(e+N-1,Math.max(0,age())),S=Array(7).fill(0),C=Array(7).fill(0),d0=dayAt(0).getDay()+6;for(let k=a;k>=e;k--){const d=((d0-k)%7+7)%7;S[d]+=mins(k,'a:'+n);C[d]++}const M=S.map((s,i)=>s/Math.max(1,C[i])),T=Math.max(1,...M);
    return`<u class="tsu" role="img" aria-label="Most on ${fmt(new Date(2024,0,1+M.indexOf(Math.max(...M))),{weekday:'long'})}s">${M.map((v,i)=>`<i style="--u:${Math.round(12+v/T*88)}%"${v/T>.8?' class="m"':''} data-tip="${fmt(new Date(2024,0,1+i),{weekday:'long'})}s\n${v>=1?dur(v):'Nothing'}\ton average"><s aria-hidden="true">${WD[i][0]}</s></i>`).join('')}</u>`}
  const S=I.filter(x=>x.n===n).sort((a,b)=>a.s-b.s),R=[];let rest=m;for(const x of S){const v=Math.min(rest,x.m);if(v<=0)break;rest-=v;const s=R.at(-1);if(s&&(s.v/mest<.017||v/mest<.017)){s.v+=v;s.L.push(x)}else R.push({v,L:[x]})}
  return`<u class="bar tsd">${R.map(r=>`<i style="width:${(r.v/mest*100).toFixed(2)}%" data-tip="${esc(r.L.length>1?`${fl(r.L.length,'session')}\n${fmt(r.L[0].s,{weekday:'long',...SH})}\t${dur(r.v)}`:`${fmt(r.L[0].s,{weekday:'long',...SH})}\n${klok(r.L[0].s)}–${klokE(r.L[0])}\t${dur(r.L[0].m)}`)}"></i>`).join('')}${rest>=1?`<i style="width:${(rest/mest*100).toFixed(2)}%"></i>`:''}${bare?`<i class="tsbg" style="width:${(bare/mest*100).toFixed(2)}%" data-tip="Open in the background\t${dur(bare)}"></i>`:''}</u>`;
}
const sortKnapp=()=>`<button class="bt ikon" data-do="tssort" aria-haspopup="menu" aria-label="Sort" title="Sort">${ic('sorter')}</button>`;
function tsMeny(e,V){
  const r=page==='spill'&&!sideNavn&&e?.closest?.('[data-msp]');if(!r)return V;const n=r.dataset.msp,A=[...document.querySelectorAll('[data-msp]')].map(x=>x.dataset.msp).filter(x=>x!==n),andre=[...A,...toNavn().filter(x=>x!==n&&!A.includes(x))],pos=r.getBoundingClientRect();
  const X=[iGraf.includes(n)?['x','Take out of the graph',()=>TGDO.igut(n)]:['trending-up','Add to the graph',()=>igInn(n)],...(andre.length?[['versus',andre.length===1?`Compare with ${vis(andre[0])}`:'Compare with…',()=>andre.length===1?toÅpne([n,andre[0]])():meny(andre.slice(0,8).map(m=>[ico(m),vis(m),toÅpne([n,m])]),pos.left+40,pos.top+30)]]:[]),...(andre.length?[[uten.has(n)?'check':'eye-off',uten.has(n)?'Count in the graph':'Leave out of the graph',()=>STATDO.telle(n)]]:[])];
  return V?[...X,null,...V]:X;
}
const tsMaal=e=>{if(!tsDrar)return null;const r=e.target.closest?.('[data-msp]');if(r)return r.dataset.msp===tsDrar?null:{e:r,n:r.dataset.msp,t:`Compare with ${vis(r.dataset.msp)}`};const p=$('plot');return p&&e.target.closest?.('#view section')?.contains(p)?{e:p,n:'',t:`Add ${vis(tsDrar)} to the graph`}:null};
const tsRydd=()=>{for(const e of document.querySelectorAll('.tsmaal')){e.classList.remove('tsmaal');delete e.dataset.slipp}};
document.addEventListener('dragstart',e=>{const k=e.target.closest?.('[data-msp]');if(!k)return;tsDrar=k.dataset.msp;drar='msp';tip.hidden=true;e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain','');k.classList.add('drar')});
document.addEventListener('dragover',e=>{const m=tsMaal(e);if(!tsDrar)return;if(m?.e.classList.contains('tsmaal'))return e.preventDefault();tsRydd();if(!m)return;e.preventDefault();m.e.classList.add('tsmaal');m.e.dataset.slipp=m.t});
document.addEventListener('drop',e=>{const m=tsMaal(e),n=tsDrar;if(!m)return;e.preventDefault();tsSlutt();m.n?toÅpne([n,m.n])():igInn(n)});
function tsSlutt(){if(!tsDrar)return;tsDrar=drar='';tsRydd();document.querySelector('.msp.drar')?.classList.remove('drar')}
document.addEventListener('dragend',tsSlutt);
/* ---------- Stripen med alt som er målt ---------- */
// På Time and stats vises den når grafen er stor, eller når du har zoomet, så du kommer ut igjen. Rammen er det grafen viser. Dra i midten for å flytte den, og i kantene for å se flere eller færre dager.
function zoomStripe(f){
  const n=age()+1,L=len(),e=pB();if(n<3||!zoom&&(n<8||page!=='spill'||!grafStor))return'';const g=Math.max(1,Math.ceil(n/120)),A=[];for(let k=n-1;k>=0;k-=g){const b=Math.max(0,k-g+1);A.push(span(k,b,f)/(k-b+1))}
  const M=Math.max(1,...A),P=A.map((m,i)=>[i/Math.max(1,A.length-1)*100,94-m/M*82]),l=Math.min(L,n-e),v=(n-e-l)/n*100,w=l/n*100,mn=t=>fmt(t,{month:'short',...(dayAt(n-1).getFullYear()===new Date().getFullYear()?{day:'numeric'}:{year:'numeric'})}),bred=n>45;
  return`<div class="zst"><div class="zsl" data-zoom="${n}"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path class="fl" d="${curve(P)}L100 100L0 100Z"/><path d="${curve(P)}"/></svg><div class="zsw" id="zsw" tabindex="0" role="slider" aria-label="The days in the graph" aria-valuemin="0" aria-valuemax="${n-1}" aria-valuenow="${n-1-e}" aria-valuetext="${esc(plab())}" style="left:${v}%;width:${w}%"><i data-kant="v"></i><i data-kant="h"></i></div></div>${zoom?'<button class="bt" data-do="zoomut">Zoom out</button>':''}<div class="zsd" aria-hidden="true"><span>${mn(dayAt(n-1))}</span>${bred?`<span>${mn(dayAt(Math.round(n*2/3)))}</span><span>${mn(dayAt(Math.round(n/3)))}</span>`:''}<span>Today</span></div></div>`;
}
// a er den eldste dagen og b den nyeste, begge som dager siden. Er det et av de faste valgene, blir det det.
function stripeTil(a,b){
  const n=age()+1;b=Math.max(0,Math.min(n-1,b));a=Math.max(b,Math.min(n-1,a));if(a===pB()+Math.min(len(),n-pB())-1&&b===pB())return;const z=zoom,l=a-b+1,fast=!b&&PER.find(p=>p[0]===l&&l<365);
  merke=null;tallV='';perApen='';if(fast){peri=null;per=l}else peri={fra:key(dayAt(a)),til:key(dayAt(b))};zoom=z;draw();
}
document.addEventListener('pointerdown',e=>{
  const s=e.button===0&&e.target.closest?.('.zsl[data-zoom]');if(!s)return;e.preventDefault();const r=s.getBoundingClientRect(),n=+s.dataset.zoom;let b=pB(),a=Math.min(n-1,b+len()-1);
  if(!e.target.closest('.zsw')){const l=a-b,m=Math.round((1-(e.clientX-r.left)/r.width)*n-l/2);b=Math.max(0,Math.min(n-1-l,m));a=b+l;stripeTil(a,b)}tsStripe={r,n,a,b,x:e.clientX,kant:e.target.dataset?.kant||''};$('zsw')?.focus({preventScroll:true});
});
document.addEventListener('pointermove',e=>{
  if(!tsStripe)return;if(!(e.buttons&1)){tsStripe=null;return}const{r,n,a,b,x,kant}=tsStripe,d=Math.round((x-e.clientX)/r.width*n);if(!kant){const l=a-b,q=Math.max(0,Math.min(n-1-l,b+d));stripeTil(q+l,q)}else if(kant==='v')stripeTil(Math.max(b+2,a+d),b);else stripeTil(a,Math.min(a-2,b+d));$('zsw')?.focus({preventScroll:true});
});
addEventListener('pointerup',()=>{if(tsStripe){tsStripe=null;huskPeri()}});addEventListener('pointercancel',()=>tsStripe=null);
document.addEventListener('keydown',e=>{
  if(e.target.id!=='zsw'||!/^Arrow(Left|Right)$/.test(e.key))return;e.preventDefault();const n=age()+1,b=pB(),a=Math.min(n-1,b+len()-1),d=e.key==='ArrowLeft'?1:-1;if(e.shiftKey)stripeTil(Math.max(b+2,a+d),b);else{const q=Math.max(0,Math.min(n-1-(a-b),b+d));stripeTil(q+a-b,q)}$('zsw')?.focus({preventScroll:true});
});
/* ---------- Trykk ---------- */
const vedKnapp=()=>{const r=trykket?.getBoundingClientRect?.()||{left:200,bottom:200};return[r.left,r.bottom+6]};
const TGDO={
  gto:k=>{grafLagre({to:k});draw()},
  motmeny:()=>meny(førValg(),...vedKnapp()),igut:n=>{iGraf=iGraf.filter(x=>x!==n);draw()},
  tallv:k=>{tallV=tallV===k?'':k;alleSpill=false;draw()},talll:()=>{const[x,y]=vedKnapp();meny(Object.entries(TLEN).map(([k,v])=>['',v[0],()=>{tallL=k;tallV='lengst';draw()},{valgt:tallL===k}]),x,y)},
  tssort:()=>{const[x,y]=vedKnapp(),s=grafValg().sort;meny(TSORT.filter(([k])=>k!=='e'||skift()).filter(([k])=>k!=='n'||age()>=56).map(([k,t])=>['',t,()=>{grafLagre({sort:k});draw()},{valgt:s===k}]),x,y)}};
addEventListener('hashchange',()=>{sistKortM=['',''];iGraf=[];tallV='';tsStripe=gvDrar=null});
/* ---------- Hele tiden i grafen ---------- */
// «Since you started» begynner med måneder når det er mer enn tolv uker, for ukene i grafen stopper på tolv, og da mangler det meste av tallet øverst.
const tsStart=()=>page==='spill'&&!peri&&(!per||per===365)&&age()>83?'m':unitK();
// Uken eller måneden som går, tegnes i samme takt som de andre, og er den nettopp begynt, slutter kurven ved den forrige. Søylene og listen viser det som er spilt.
const tsHoyde=b=>b.py??b.m;
function tsTakt(B,g){
  const z=B.at(-1),G=grafValg();if(page!=='spill'||!/^[um]$/.test(g)||z.b||z.no||G.v!=='k'||iGraf.length||G.til.includes('e')||B.filter(b=>!b.no).length<3)return;
  const v=naaVist(z.m,periodeGaatt(g));if(v===null)z.kort=1;else{z.py=v;z.stip=1}
}
/* ---------- Piltastene blar i periodene ---------- */
// Er det ikke igjen nok dager til en hel periode, er den siste kortere. tsPil husker hvor lang den egentlig er: {id, n}.
let tsPil=null;
const tsPilId=()=>{const p=valgtPeri();return p?p.fra+p.til:'n'+per};
function tsBla(d){
  const p=valgtPeri();if(!p&&!per||haAar)return false;const nå=key(Date.now()),sist=Math.max(0,age()),først=key(dayAt(sist)),N=tsPil?.id===tsPilId()?tsPil.n:len(),e=pB(),z=zoom;
  const sett=(q,n=0,uke=N===7)=>{const fast=q&&uke&&['uke','forrige'].map(fastPeri).find(x=>x&&x.fra===q.fra&&x.til===q.til);peri=fast?{v:fast.v,fra:fast.fra,til:fast.til}:q;per=q?per:n;zoom=z;merke=null;perApen='';tsPil=null;draw();return true},kutt=(a,b)=>a>nå||b<først||b<a?false:sett({fra:a<først?først:a,til:b>nå?nå:b});
  // En hel måned og et helt år går til den forrige eller neste, også når de er kuttet av i dag eller av den første dagen.
  const m=p&&p.fra.slice(0,7),mSlutt=m&&pluss(mndFlytt(m,1)+'-01',-1),hel=(a,b)=>p.fra===a&&(p.til===b||p.til===nå&&len()>7)||p.fra===først&&p.til===b;
  if(p&&(p.m||p.v==='mnd'||!p.v&&hel(m+'-01',mSlutt))){const ny=mndFlytt(m,d),a=ny+'-01',b=pluss(mndFlytt(ny,1)+'-01',-1);return a>nå||b<først?false:sett({fra:a<først?først:a,til:b,m:ny})}
  const y=p&&+p.fra.slice(0,4);if(p&&(p.v==='aar'||!p.v&&hel(y+'-01-01',y+'-12-31')))return y+d===+nå.slice(0,4)?sett(fastPeri('aar')):kutt(`${y+d}-01-01`,`${y+d}-12-31`);
  if(p?.v==='uke'||p?.v==='forrige'){const man=mandag(from(p.fra)),a=pluss(man,7*d);return a>nå||pluss(a,6)<først?false:a===mandag(Date.now())?sett(fastPeri('uke')):sett({fra:a<først?først:a,til:pluss(a,6)},0,true)}
  if(d>0&&!e||d<0&&e+N>sist)return false;const b=d<0?e+N:Math.max(0,e-N),a=b+N-1;
  if(!b&&PER.some(q=>q[0]===N&&N<365))return sett(null,N);sett({fra:key(dayAt(Math.min(sist,a))),til:key(dayAt(b))});if(a>sist)tsPil={id:tsPilId(),n:N};return true;
}
// Lytter på vinduet, så alle som har egne piltaster, får svare først. Har noe som bruker pilene selv, et felt, en fane eller et punkt i grafen fokus, skjer ingenting.
addEventListener('keydown',e=>{
  if(!/^Arrow(Left|Right)$/.test(e.key)||e.defaultPrevented||e.ctrlKey||e.altKey||e.metaKey||e.shiftKey||page!=='spill'||sideNavn||spillFane()!=='tid')return;
  const t=e.target,M=$('main');if(!t||t!==document.body&&t!==document.documentElement&&!M.contains(t)||t.closest?.('input,textarea,select,[contenteditable],[role=slider],[role=dialog],[role=menu],[role=tab],.fnr,.col,.kal,[data-hp],[data-ekt],.scroll'))return;
  if(perApen||grApent||$('dlg').open||$('smeny')||vApen||document.querySelector('dialog[open],select:open'))return;if(tsBla(e.key==='ArrowLeft'?-1:1))e.preventDefault();
});
