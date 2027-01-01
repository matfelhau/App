/* Compare, Any dates: to perioder mot hverandre, før og etter en dag, hvor timene flyttet seg, og alt om én periode. Settes inn foran start.js av build.py. */
// Alt regnes først når visningen er åpen, og når et vindu slippes. dpS har dagene som er valgt: a og b er den eldste dagen i hvert vindu, l er lengden, og e er perioden du ser på alene.
// Before and after (dag) og One period (en) er skjult etter ønske fra Mathias 28.12.2026. Koden er der.
const DPV=[['to','Two periods'],['flyt','Where it went']],DPL=[[7,'1 week'],[14,'2 weeks'],[21,'3 weeks'],[30,'30 days'],[90,'90 days'],[180,'180 days']],DPG='light-dark(#8d8d98,#8d8d98)',DPA='var(--acc)';
let dpVis='to',dpS={a:'',b:'',l:21,e:'',el:14},dpHva=ALLE,dpDag='',dpDagL=30,dpM=['',''],dpDrar=null,dpAapen='';
const dpN=()=>Math.max(0,age())+1,dpK=k=>-until(k),dpFra=k=>key(dayAt(k)),dpNavn=(a,b)=>pspenn(dpFra(a),dpFra(b)),dpKlem=(v,a,b)=>Math.max(a,Math.min(b,v));
const dpD=(v,o={})=>fmt(dayAt(v),{day:'numeric',month:'long',...(dayAt(v).getFullYear()===dayAt(0).getFullYear()?{}:{year:'numeric'}),...o});
const dpT=m=>m>=1?dur(m):'–',dpEndring=d=>`<b class="${d>=1?'dpopp':''}">${Math.abs(d)<1?'Same':`${d>0?'+':'−'}${dur(Math.abs(d))}`}</b>`;
// Dagen visningen er klar, når det er målt for få dager.
const dpKlar=(t,trengs)=>`<section>${tomSide('calendar',t,`Ready on ${fmt(dayAt(-(trengs-dpN())),{weekday:'long',day:'numeric',month:'long'})}, after ${trengs} days of tracking.`)}</section>`;
/* ---------- Striper med vinduer du drar i ---------- */
// W er vinduene [{a, b, f, nr}] i dager siden i dag. Kurven er snittet per dag, i høyst 60 punkter.
function dpStripe(W,f){
  const n=dpN(),g=Math.max(1,Math.ceil(n/60)),A=[];for(let k=n-1;k>=0;k-=g){const b=Math.max(0,k-g+1);A.push(span(k,b,f)/(k-b+1))}const[st,Y]=linjeAkse(Math.max(20,...A),true),P=A.map((m,i)=>[i/Math.max(1,A.length-1)*100,100-m/Y*100]),c=P.length>1?curve(P):'',M=[];
  for(let k=n-1;k>=0;k--)if(dayAt(k).getDate()===1)M.push(k);const hv=Math.max(1,Math.ceil(M.length/(($('main').clientWidth||900)<620?4:9))),merker=M.length>1?M.filter((_,i)=>(M.length-1-i)%hv===0).map(k=>[k,fmt(dayAt(k),{month:'short'})]):[[n-1,fmt(dayAt(n-1),SH)],[0,'Today']];
  return`<div class="dpst" data-dpn="${n}">${[Y,Y/2].map(v=>`<i class="gl" style="bottom:${v/Y*100}%"><em>${akseTid(v)||(v<60?Math.round(v)+' min':nf(v/60,1)+' h')}</em></i>`).join('')}<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path class="fl" d="${c}L100 100L0 100Z"/><path d="${c}"/></svg>${W.map(w=>`<div class="dpvi" data-dpv="${w.nr}" tabindex="0" role="slider" aria-label="${w.navn}" aria-valuemin="0" aria-valuemax="${n-1}" aria-valuenow="${n-1-w.a}" aria-valuetext="${esc(dpNavn(w.a,w.b))}" style="--c:${w.f};left:${(n-1-w.a)/n*100}%;width:${(w.a-w.b+1)/n*100}%"><i data-dpk="v"></i><i data-dpk="h"></i></div>`).join('')}<span class="dpak" aria-hidden="true">${merker.map(([k,t])=>`<s style="left:${dpKlem((n-1-k)/n*100,2,98)}%">${t}</s>`).join('')}</span></div>`;
}
// Vinduene slik de er nå. De to er alltid like lange, så tallene kan måles mot hverandre.
function dpVinduer(){
  const n=dpN();if(dpVis==='en'){const l=dpKlem(dpS.el,1,n),a=dpKlem(dpS.e?dpK(dpS.e):l-1,l-1,n-1);return[{nr:0,a,b:a-l+1,f:DPA,navn:'The period'}]}
  const l=dpKlem(dpS.l,2,n),b=dpKlem(dpS.b?dpK(dpS.b):l-1,l-1,n-1),a=dpKlem(dpS.a?dpK(dpS.a):2*l-1,l-1,n-1);return[{nr:0,a,b:a-l+1,f:DPA,navn:'First period'},{nr:1,a:b,b:b-l+1,f:DPG,navn:'Second period'}];
}
function dpSett(nr,a,l){if(dpVis==='en'){dpS.e=dpFra(a);dpS.el=l}else{const W=dpVinduer();dpS.l=l;dpS.a=dpFra(dpKlem(nr?W[0].a:a,l-1,dpN()-1));dpS.b=dpFra(dpKlem(nr?a:W[1].a,l-1,dpN()-1))}}
const dpFokus=nr=>document.querySelector(`[data-dpv="${nr}"]`)?.focus({preventScroll:true});
// Mens du drar, flyttes bare vinduet og navnet. Tallene regnes når du slipper.
document.addEventListener('pointerdown',e=>{
  const s=e.button===0&&e.target.closest?.('.dpst');if(!s)return;e.preventDefault();const r=s.getBoundingClientRect(),n=+s.dataset.dpn,W=dpVinduer(),k=n-1-dpKlem(Math.floor((e.clientX-r.left)/r.width*n),0,n-1),v=e.target.closest('.dpvi');let w=v?W[+v.dataset.dpv]:W.reduce((x,y)=>Math.abs((y.a+y.b)/2-k)<Math.abs((x.a+x.b)/2-k)?y:x),kant=e.target.dataset?.dpk||'',a=w.a,b=w.b;
  if(!v&&dpVis==='en'){a=b=k;kant='ny'}else if(!v){const l=a-b;b=dpKlem(Math.round(k-l/2),0,n-1-l);a=b+l}dpDrar={s,r,n,nr:w.nr,a,b,k,x:e.clientX,kant,a1:a,b1:b};dpFlytt(a,b);dpFokus(w.nr);
});
function dpFlytt(a,b){
  const D=dpDrar;D.a1=a;D.b1=b;const W=dpVis==='en'?[[0,a]]:[[D.nr,a],[1-D.nr,dpKlem(dpVinduer()[1-D.nr].a,a-b,D.n-1)]];
  for(const[nr,x]of W){const e=D.s.querySelector(`[data-dpv="${nr}"]`);e.style.left=(D.n-1-x)/D.n*100+'%';e.style.width=(a-b+1)/D.n*100+'%';e.setAttribute('aria-valuetext',dpNavn(x,x-a+b));const t=$('dpn'+nr);if(t)t.textContent=dpNavn(x,x-a+b)}
}
document.addEventListener('pointermove',e=>{
  const D=dpDrar;if(!D)return;const d=Math.round((e.clientX-D.x)/D.r.width*D.n),min=dpVis==='en'?0:1;let a=D.a,b=D.b;
  if(D.kant==='ny'){const k=dpKlem(D.k-d,0,D.n-1);a=Math.max(D.k,k);b=Math.min(D.k,k)}else if(D.kant==='v')a=dpKlem(a-d,b+min,D.n-1);else if(D.kant==='h')b=dpKlem(b-d,0,a-min);else{const l=a-b;b=dpKlem(b-d,0,D.n-1-l);a=b+l}
  if(a!==D.a1||b!==D.b1)dpFlytt(a,b);
});
const dpSlipp=()=>{const D=dpDrar;if(!D)return;dpDrar=null;const W=dpVinduer()[D.nr];if(D.a1===W.a&&D.b1===W.b)return;dpSett(D.nr,D.a1,D.a1-D.b1+1);dpAapen='';draw();dpFokus(D.nr)};
for(const t of['pointerup','pointercancel','blur'])addEventListener(t,dpSlipp);
// Pilene flytter en dag, og med Shift blir perioden lengre eller kortere.
document.addEventListener('keydown',e=>{const v=/^Arrow(Left|Right)$/.test(e.key)&&e.target.closest?.('.dpvi');if(!v)return;e.preventDefault();const nr=+v.dataset.dpv,w=dpVinduer()[nr],n=dpN(),d=e.key==='ArrowRight'?1:-1,l=w.a-w.b+1;if(e.shiftKey){const ny=dpKlem(l+d,dpVis==='en'?1:2,w.a+1);dpSett(nr,w.a,ny)}else dpSett(nr,dpKlem(w.a-d,l-1,n-1),l);dpAapen='';draw();dpFokus(nr)});
/* ---------- Tallene ---------- */
// Alt du brukte fra dag a til b: {navn: minutter}, uten det som ikke måles. Skjulte spill er med som «Hidden game», ellers blir summen lavere her enn på PC time.
function dpApper(a,b){const M=new Map;for(let k=a;k>=b;k--){const A=store.days[dagNk(k)]?.a||{};for(const n in A)if(A[n]>0)M.set(n,(M.get(n)||0)+A[n])}for(const n of[...M.keys()])if(catOf(n)===HIDE)M.delete(n);return M}
const dpDager=(a,b,f)=>Array.from({length:a-b+1},(_,i)=>mins(a-i,f)),dpHvaValg=()=>`<span class="bt sel medspill">${hvIko(dpHva)}<select id="dphva" aria-label="What to compare"><button><selectedcontent></selectedcontent></button><option value="${ALLE}" ${dpHva===ALLE?'selected':''}>All games</option>${hvSpillene([],dpHva)}${hvAndre([ALLE],dpHva)}</select>${ic('chevron-down')}</span>`;
const dpLengde=(id,l,maks,L=DPL)=>{const V=L.filter(x=>x[0]<=maks);if(!V.some(x=>x[0]===l))V.push([l,fl(l,'day')]);return sel(id,l,V.sort((a,b)=>a[0]-b[0]),'How long')};
const dpTo2=(a,b)=>`<div class="r lik"><section>${a}</section><section>${b}</section></div>`;
/* ---------- To perioder ---------- */
// Datoene er knapper med en kalender. Dagen du trykker, blir den første i perioden, og lengden er den samme. Er det ikke nok dager igjen, slutter perioden i dag. dpKal er 'nr|ÅÅÅÅ-MM' når kalenderen er åpen.
let dpKal='';
function dpDato(w,navn){
  const åpen=dpKal[0]===String(w.nr),ym=dpKal.slice(2),l=w.a-w.b+1,a=dpFra(w.a),b=dpFra(w.b),nå=dpFra(0),først=dpFra(dpN()-1);
  return`<span class="kalw dpkw"><button class="bt" data-do="dpkal" data-id="${w.nr}" aria-label="${w.navn}, ${esc(navn)}" aria-haspopup="dialog" aria-expanded="${åpen}"><i style="background:${w.f}"></i><span id="dpn${w.nr}">${esc(navn)}</span>${ic('chevron-down')}</button>${åpen?`<div class="kal dpkl" role="dialog" aria-label="${w.navn}"><div class="kat"><b>${fmt(from(ym+'-01'),{month:'long',year:'numeric'})}</b>${pilKnapp('dpkbla',-1,'Month before',ym<=først.slice(0,7))}${pilKnapp('dpkbla',1,'Month after',ym>=nå.slice(0,7))}</div>${kalRuter(ym,'dpkdag',k=>k>nå||k<først,k=>k===a||k===b?`vd ${k===a?'vf':'vt'}`:k>a&&k<b?'vm':'')}<p class="m">Pick the first of the ${fl(l,'day')}</p></div>`:''}</span>`;
}
const dpKalFokus=q=>document.querySelector(q)?.focus({preventScroll:true});
// composedPath, for knappen du trykket på, kan alt være byttet ut når klikket kommer hit.
document.addEventListener('click',e=>{if(dpKal&&!e.composedPath().some(x=>x.classList?.contains('dpkw'))){dpKal='';if(page==='to')draw()}});
document.addEventListener('keydown',e=>{if(e.key!=='Escape'||!dpKal)return;const nr=dpKal[0];dpKal='';draw();dpKalFokus(`[data-do=dpkal][data-id="${nr}"]`)});
addEventListener('hashchange',()=>{dpKal=''});
function dpTo(){
  const n=dpN();if(n<14)return['',dpKlar('Two weeks are needed',14)];if(dpS.l>Math.floor(n/2)&&!dpS.a)dpS.l=[...DPL].reverse().find(x=>x[0]<=n/2)?.[0]||7;
  const W=dpVinduer(),l=W[0].a-W[0].b+1,f=toFilter(dpHva),D=W.map(w=>dpDager(w.a,w.b,f)),S=D.map(add),pc=W.map(w=>span(w.a,w.b,'')),del=i=>pc[i]?Math.min(100,S[i]/pc[i]*100):0,F=[DPA,DPG],d=visDiff(S[0],S[1]),navn=W.map(w=>dpNavn(w.a,w.b));
  const g=Math.max(1,Math.ceil(l/60)),I=[];for(let i=l-1;i>=0;i-=g)I.unshift(i);if(I[0])I.unshift(0);const sum=D.map(L=>{let s=0;const T=L.map(m=>s+=m);return I.map(i=>T[i])}),L=I.map(i=>({l:String(i+1),full:`Day ${i+1}`}));
  // Spillene hver for seg, og resten av typene samlet, så listen er kort.
  const G=W.map(w=>{const M=new Map;for(const[a,m]of dpApper(w.a,w.b)){const c=catOf(a),k=c==='Spill'?a:'c:'+c;M.set(k,(M.get(k)||0)+m)}return M}),R=[...new Set(G.flatMap(M=>[...M.keys()]))].map(k=>[k,G[0].get(k)||0,G[1].get(k)||0]).filter(r=>r[1]+r[2]>=1).sort((a,b)=>b[1]+b[2]-a[1]-a[2]).slice(0,6),mx=Math.max(1,...R.flatMap(r=>[r[1],r[2]]));
  return[dpHvaValg()+dpLengde('dpl',l,Math.floor(n/2)),`<section>${hdr('Drag the two windows','',`<div class="ctl">${W.map((w,i)=>dpDato(w,navn[i])).join('')}</div>`)}${dpStripe(W,f)}</section>
  <div class="tkr">${cmKort(hvOkt(dpHva)?'Played':'Time',S[0],S[1],dpT,F)}${cmKort('Per day',S[0]/l,S[1]/l,dpT,F)}${cmKort('Biggest day',Math.max(...D[0]),Math.max(...D[1]),dpT,F)}${cmKort('Part of PC time',del(0),del(1),v=>Math.round(v)+'%',F)}</div>`+
  dpTo2(hdr('Added up, day by day',!d?'The same':`The ${d>0?'first':'second'} had ${dur(cmSkiller(S[0],S[1]))} more`)+linjer(sum.map((D,i)=>({n:navn[i],f:F[i],D,pk:'dppk'+i})),L,{flate:true}),
    hdr('Where the time went','')+(R.length?`<div class="dphv">${R.map(([k,a,b])=>`<div tabindex="0" data-tip="${esc(`${hvNavn(k)}\n${navn[0]}\t${dpT(a)}\n${navn[1]}\t${dpT(b)}`)}"><span>${dpT(a)}</span><u><i style="width:${a/mx*100}%;background:${F[0]}"></i></u>${hvIko(k)}<u><i style="width:${b/mx*100}%;background:${F[1]}"></i></u><span>${dpT(b)}</span></div>`).join('')}</div>`:empty('Nothing in these days.')))];
}
/* ---------- Før og etter en dag ---------- */
// Dagene som betydde noe: når et kort nådde en ny ramme, den største dagen og den lengste økta. {id, k dagen, ik, t teksten, s tallet}.
function dpHendelser(){
  const n=dpN(),ok=new Set(toNavn()),S=new Map(Object.entries(store.foer||{})),H=[];let stor=[0,-1];
  for(let k=n-1;k>=0;k--){const A=store.days[dagNk(k)]?.a||{};let sum=0;for(const g in A){if(!ok.has(g)||!(A[g]>0))continue;sum+=A[g];const f=S.get(g)||0,e=f+A[g];S.set(g,e);const r=rang(e);if(r[1]>0&&r!==rang(f))H.push({id:'r'+g+r[1],k,ik:ico(g),t:`${vis(g)} reached ${r[0].toLowerCase()}`})}if(sum>stor[0])stor=[sum,k]}
  H.sort((a,b)=>a.k-b.k);const R=H.slice(0,6),L=gameSess().filter(x=>ok.has(x.n)).reduce((a,b)=>!a||b.m>a.m?b:a,null);if(stor[1]>=0&&stor[0]>=1)R.push({id:'stor',k:stor[1],ik:'trophy',t:'Your biggest day',s:dur(stor[0])});if(L)R.push({id:'lang',k:dpK(key(L.s)),ik:ico(L.n),t:'Longest session',s:dur(L.m)});return R;
}
const dpNok=k=>Math.min(dpN()-1-k,k+1);
function dpFoer(){
  const n=dpN();if(n<15)return['',dpKlar('A week on each side is needed',15)];const H=dpHendelser(),passer=H.filter(h=>dpNok(h.k)>=7);let h=H.find(x=>x.id===dpDag&&dpNok(x.k)>=7),k=h?.k;
  if(!h){if(/^\d{4}-/.test(dpDag)&&dpNok(dpK(dpDag))>=7)k=dpK(dpDag);else{h=passer[0];k=h?h.k:Math.floor(n/2)-1;dpDag=h?h.id:dpFra(k)}}
  // Dagen selv hører til etter. Er det ikke nok dager på begge sider, er det like mange på hver.
  const maks=dpNok(k),l=Math.min(dpDagL,maks),fa=k+l,ea=k,eb=k-l+1,F=[DPG,DPA],jevn=x=>{const a=Math.min(fa,x+2),b=Math.max(eb,x-2);return span(a,b,'c:Spill')/(a-b+1)},g=Math.max(1,Math.ceil(2*l/60)),I=[];for(let i=0;i<=l;i+=g)I.push(i);
  const X=[...I.filter(i=>i>0&&k+i<=fa).map(i=>k+i).reverse(),k,...I.filter(i=>i>0&&k-i>=eb).map(i=>k-i)],L=X.map(x=>({l:x===0?'Today':fmt(dayAt(x),SH),full:dpD(x,{weekday:'long'})})),ved=X.indexOf(k),D=X.map(jevn),T=h?h.t:dpD(k);
  const graf=linjer([{n:'Before',f:F[0],D:D.map((v,i)=>i<=ved?v:null),pk:'dppk1'},{n:'After',f:F[1],D:D.map((v,i)=>i>=ved?v:null),pk:'dppk0'}],L,{flate:true,tom:'–'}).replace('</svg>',()=>`</svg><i class="dpmk" style="left:${ved/(X.length-1)*100}%"><span>${esc(T)}</span></i>`);
  const M=[dpApper(fa,k+1),dpApper(ea,eb)],type=c=>[span(fa,k+1,'c:'+c),span(ea,eb,'c:'+c)],andre=alleTyper().filter(c=>c!==HIDE&&c!=='Spill').map(c=>[c,...type(c)]).sort((a,b)=>b[1]+b[2]-a[1]-a[2]).slice(0,2),E=[...new Set([...M[0].keys(),...M[1].keys()])].map(a=>[a,M[0].get(a)||0,M[1].get(a)||0]).map(r=>[...r,r[2]-r[1]]).filter(r=>Math.abs(r[3])>=1),rader=R=>R.length?`<div class="dpli">${R.slice(0,5).map(([a,x,y,d])=>`<div>${ico(a)}<b class="el">${esc(vis(a))}</b><span class="m">${dpT(x)} to ${dpT(y)}</span>${dpEndring(d)}</div>`).join('')}</div>`:empty('Nothing.');
  const knapp=`<button class="bt dpdv" data-do="dpdag" aria-haspopup="menu">${h?h.ik.includes('<')?h.ik:ic(h.ik):ic('calendar')}<span class="el">${esc(T)}</span>${ic('chevron-down')}</button>`;
  return[knapp+dpLengde('dpdl',l,maks,DPL.slice(0,5)),`<section>${hdr('Game time around that day',`${fl(l,'day')} before and after ${dpD(k)}`,`<div class="lg2 dplg"><span><i style="border-color:${F[0]}"></i>Before</span><span><i style="border-color:${F[1]}"></i>After</span></div>`)}${graf}</section>
  <div class="tkr">${cmKort('Games',...type('Spill'),dpT,F)}${andre.map(([c,a,b])=>cmKort(visT(c),a,b,dpT,F)).join('')}${cmKort('All PC time',span(fa,k+1,''),span(ea,eb,''),dpT,F)}</div>`+
  dpTo2(hdr('More of it after','')+rader(E.filter(r=>r[3]>0).sort((a,b)=>b[3]-a[3])),hdr('Less of it after','')+rader(E.filter(r=>r[3]<0).sort((a,b)=>a[3]-b[3])))];
}
function dpVelgDag(){
  const n=dpN();skjema('Pick a day',`<label>Day<input class="in" id="dpd" type="date" required min="${dpFra(n-8)}" max="${dpFra(6)}" value="${/^\d{4}-/.test(dpDag)?dpDag:dpFra(Math.floor(n/2)-1)}"></label><p class="fm" id="dpf" role="alert"></p>`,'Show',()=>{const v=$('dpd').value;if(!v||dpNok(dpK(v))<7){$('dpf').textContent='The day needs a week on each side.';return}dpDag=v;$('dlg').close();draw()});
}
/* ---------- Hvor timene flyttet seg ---------- */
// Det som gikk ned, deles ut på det som gikk opp, etter hvor mye hvert av dem økte.
function dpFlyt(){
  const alder=dpN()-1,nå=key(Date.now()),først=dpFra(alder).slice(0,7),L=[];for(let m=nå.slice(0,7);m>=først;m=mndFlytt(m,-1))L.push(m);
  if(L.length<2){const d=new Date(+nå.slice(0,4),+nå.slice(5,7),1);return['',`<section>${tomSide('calendar','Two months are needed',`Ready on ${fmt(d,{weekday:'long',day:'numeric',month:'long'})}.`)}</section>`]}
  let[A,B]=dpM;if(!L.includes(B))B=L[0];if(!L.includes(A)||A===B)A=L[Math.min(L.length-1,L.indexOf(B)+1)];if(A===B)A=L[L.indexOf(B)-1];dpM=[A,B];
  // Er en av månedene ikke målt fra ende til annen, telles like mange dager i begge.
  const dager=m=>new Date(+m.slice(0,4),+m.slice(5),0).getDate(),del=m=>{const s=Math.min(dpK(m+'-01'),alder),e=Math.max(0,dpK(m+'-01')-dager(m)+1);return[s,e]},hel=m=>{const[s,e]=del(m);return s-e+1===dager(m)},P=[del(A),del(B)],lik=hel(A)&&hel(B)?0:Math.min(P[0][0]-P[0][1],P[1][0]-P[1][1])+1,M=P.map(([s,e])=>dpApper(s,lik?s-lik+1:e)),år=A.slice(0,4)!==B.slice(0,4),nv=m=>fmt(from(m+'-01'),{month:'long',...(år?{year:'numeric'}:{})});
  const alle=[...new Set(M.flatMap(x=>[...x.keys()]))].map(n=>[n,M[0].get(n)||0,M[1].get(n)||0]).filter(r=>r[1]+r[2]>=1).sort((a,b)=>b[1]+b[2]-a[1]-a[2]);if(!alle.length)return[dpMnd(L,A,B),`<section>${tomSide('calendar','Nothing in these months',L.length>2?'Pick two other months at the top.':'What you use on your PC shows up here.')}</section>`];
  // Er det mange, er de som flyttet seg mest alltid med, og så de største. Resten er Others.
  const mest=new Set([...alle].sort((a,b)=>Math.abs(b[2]-b[1])-Math.abs(a[2]-a[1])).slice(0,6));for(const r of alle)if(mest.size<8)mest.add(r);const V=alle.length>9?alle.filter(r=>mest.has(r)):alle,rest=alle.filter(r=>!V.includes(r)),F=ulikeFarger(V.map(r=>r[0])),N=V.map(([n,a,b],i)=>({id:n,navn:vis(n),ico:ico(n),f:F[i],a,b,d:visDiff(b,a)}));if(rest.length){const a=add(rest.map(r=>r[1])),b=add(rest.map(r=>r[2]));N.push({id:EREST,navn:'Others',ico:eAnIko(rest.map(r=>r[0])),f:'var(--mut)',a,b,d:visDiff(b,a)})}
  if(gfValgt&&!N.some(x=>x.id===gfValgt))gfValgt='';const opp=N.filter(x=>x.d>=1),ned=N.filter(x=>x.d<=-1),so=add(opp.map(x=>x.d)),sn=-add(ned.map(x=>x.d)),flytt=so&&sn?Math.min(so,sn):0,til=(x,y)=>flytt*(-x.d/sn)*(y.d/so),v=gfValgt,med1=(x,y)=>!v||x===v||y===v;
  const Bd=[];for(const x of N){const s=Math.min(x.a,x.b);if(s>=.5)Bd.push({fra:0,a:x.id,b:x.id,v:s,f:`color-mix(in srgb,${x.f} 40%,transparent)`,av:v&&v!==x.id})}for(const x of ned)for(const y of opp){const m=til(x,y);if(m>=.5)Bd.push({fra:0,a:x.id,b:y.id,v:m,f:x.f,av:!med1(x.id,y.id),paa:v&&med1(x.id,y.id)})}
  const ved=x=>!v||x.id===v||Bd.some(b=>b.paa&&(b.a===x.id||b.b===x.id)),kol=k=>N.filter(x=>x[k]>=.5).map(x=>({...x,v:x[k],tall:gfTid(x[k]),trykk:1,av:!ved(x)})),sum=k=>add(N.map(x=>x[k])),x=N.find(x=>x.id===v);
  const hoyre=!x?hdr('Biggest moves','')+`<div class="dpli">${[...N].filter(x=>x.id!==EREST&&Math.abs(x.d)>=1).sort((a,b)=>Math.abs(b.d)-Math.abs(a.d)).slice(0,6).map(x=>`<button data-do="gfvelg" data-id="${esc(x.id)}">${x.ico}<b class="el">${esc(x.navn)}</b>${dpEndring(x.d)}</button>`).join('')||empty('Nothing moved.')}</div>`:
    hdr(esc(x.navn),`${dpT(x.a)} became ${dpT(x.b)}`,`<button class="lx dplk" data-do="gfvelg" data-id="${esc(x.id)}" aria-label="Show all">${ic('x')}</button>`)+`<p class="dpst0">${Math.abs(x.d)<1?'The same':`${dur(Math.abs(x.d))} ${x.d<0?'less':'more'}`}</p>${(R=>R.length?`<div class="dpli">${R.map(([y,m])=>`<div>${y.ico}<b class="el">${esc(y.navn)}</b><b>${dur(m)}</b></div>`).join('')}</div>`:'')((x.d<0?opp.map(y=>[y,til(x,y)]):ned.map(y=>[y,til(y,x)])).filter(r=>r[1]>=1).sort((a,b)=>b[1]-a[1]).slice(0,6))}`;
  return[dpMnd(L,A,B),`<div class="dpfl"><section>${hdr('Where the hours went',lik?`${fl(lik,'day')} of each`:'')}<div class="dpfh"><b>${nv(A)}, ${gfTid(sum('a'))}</b><b>${nv(B)}, ${gfTid(sum('b'))}</b></div>${gfFlytbilde([{x:0,N:kol('a')},{x:100,N:kol('b')}],Bd,Math.max(360,N.length*50),'Where the hours went')}</section><section>${hoyre}</section></div>`];
}
const dpMnd=(L,A,B)=>[A,B].map((v,i)=>sel('dpm'+i,v,L.map(m=>[m,mndNavn(m)]),i?'To month':'From month').replace('<select ',`<select style="width:${mndBredde(L)+45}px" `)).join('<span class="m">to</span>');
/* ---------- Alt om én periode ---------- */
function dpEn(){
  const n=dpN();if(n<3)return['',dpKlar('Three days are needed',3)];const[w]=dpVinduer(),l=w.a-w.b+1,f='c:Spill',D=dpDager(w.a,w.b,f),tot=add(D),ok=new Set(toNavn()),fra=+dayAt(w.a),til=+dayAt(w.b-1),S=gameSess().filter(x=>ok.has(x.n)&&x.s>=fra&&x.s<til),G=[...dpApper(w.a,w.b)].filter(x=>catOf(x[0])==='Spill'&&x[1]>=1).sort((a,b)=>b[1]-a[1]),F=ulikeFarger(G.slice(0,6).map(x=>x[0])),lang=S.reduce((a,b)=>!a||b.m>a.m?b:a,null);
  // Plassen blant alle like lange perioder, regnet med en sum som flytter seg én dag om gangen.
  let s=span(n-1,n-l,f),plass=1,ant=0;for(let a=n-1;a-l+1>=0;a--){if(a<n-1)s+=mins(a-l+1,f)-mins(a+1,f);ant++;if(s>tot+.5)plass++}
  const g=l>60?7:1,R=[];for(let a=w.a;a>=w.b;a-=g){const b=Math.max(w.b,a-g+1);R.push({a,b,m:span(a,b,f)})}const mx=Math.max(1,...R.map(r=>r.m)),x=g===1&&R.find(r=>dpFra(r.a)===dpAapen),ev=Math.max(1,Math.ceil(R.length/(($('main').clientWidth||900)<620?7:16))),dS=x?S.filter(q=>key(q.s)===dpAapen):[];
  const st=(ik,a,b)=>`<div>${ik}<span><b>${a}</b><small class="m">${b}</small></span></div>`,nr=plass===1?'The biggest':plass===2?'2nd biggest':plass===3?'3rd biggest':`Number ${nf(plass)}`,vanlig=span(n-1,0,f)/n;
  return[`<b class="dpen" id="dpn0">${esc(dpNavn(w.a,w.b))}</b>`,`<section>${dpStripe([w],f)}</section><div class="dp3"><section>${hdr('Games',tot>=1?`${dur(tot)} in ${fl(l,'day')}`:'')}${G.length?`<div class="dpsp">${G.slice(0,6).map(([a,m],i)=>`<div>${ico(a)}<span><b class="el">${esc(vis(a))}</b><small class="m">${fl(S.filter(q=>q.n===a).length,'session')}</small></span><b>${dur(m)}</b><u><i style="width:${m/G[0][1]*100}%;background:${F[i]}"></i></u></div>`).join('')}${G.length>6?`<p class="m">and ${fl(G.length-6,'more game')}</p>`:''}</div>`:empty('No games these days.')}</section>
  <section>${hdr(g===1?'Day by day':'Week by week','')}<div class="dpdg${g===1&&R.includes(x)?' dpha':''}">${R.map((r,i)=>{const T=g===1?dpD(r.a,{weekday:'long'}):dpNavn(r.a,r.b),d=dayAt(r.a);return`<${g===1?`button data-do="dpaapne" data-id="${dpFra(r.a)}" aria-pressed="${r===x}" aria-label="${esc(`${T}, ${dpT(r.m)}`)}"`:'div tabindex="0"'} data-tip="${esc(`${T}\t${dpT(r.m)}`)}"><u><i style="height:${r.m/mx*100}%"></i></u><span class="m">${(R.length-1-i)%ev?'&nbsp;':g===1&&R.length<=16?`${WD[(d.getDay()+6)%7][0]}<br>${d.getDate()}`:fmt(d,SH)}</span></${g===1?'button':'div'}>`}).join('')}</div></section>
  <section>${x?hdr(dpD(x.a,{weekday:'long'}),dpT(x.m),`<button class="lx dplk" data-do="dpaapne" data-id="${dpAapen}" aria-label="Close">${ic('x')}</button>`)+`<div class="dpsp">${dS.slice(0,8).map(q=>`<div>${ico(q.n)}<span><b class="el">${esc(vis(q.n))}</b><small class="m">${klok(q.s)} to ${klok(q.e)}</small></span><b>${dur(q.m)}</b></div>`).join('')||'<p class="m">No sessions</p>'}</div>`:
  hdr('What stands out','')+`<div class="dpst1">${tot<1?'':st('',ant>1?`${nr} of ${nf(ant)}`:'The only one so far',`${ant>1?'periods':'period'} of ${fl(l,'day')} in a row`)}${st('',tot/l<1?'Nothing':`${dur(tot/l)} a day`,`Your usual is ${dpT(vanlig)}`)}${lang?st(ico(lang.n),dur(lang.m),`Longest session, ${dpD(dpK(key(lang.s)))}`):''}${st('',`${D.filter(m=>m>=1).length} of ${fl(l,'day')}`,'with a game')}</div>`}</section></div>`];
}
/* ---------- Siden ---------- */
function dpSide(){
  if(!hvFinnes()(dpHva))dpHva=ALLE;const[valg,html]={to:dpTo,dag:dpFoer,flyt:dpFlyt,en:dpEn}[dpVis]();
  return['Compare','',cmFane(),`<section class="cmvl dpvl"><div class="ss" role="group" aria-label="Any dates">${DPV.map(([k,t])=>`<button data-do="dpvis" data-id="${k}" aria-pressed="${dpVis===k}">${t}</button>`).join('')}</div><div class="ctl">${valg}</div></section>${html}`];
}
// Fra Time and stats, med dagene du har dratt over der.
const dpFraStripe=()=>{const b=pB(),n=dpN(),l=Math.min(len(),n-b);dpS.e=dpFra(b+l-1);dpS.el=l;dpAapen='';dpVis='en';cmVis='dato';location.hash='to'};
const DPEDO={dpkal:nr=>{dpKal=dpKal[0]===nr?'':`${nr}|${dpFra(dpVinduer()[+nr].a).slice(0,7)}`;draw();dpKalFokus(`[data-do=dpkal][data-id="${nr}"]`)},
  dpkbla:d=>{const nå=dpFra(0).slice(0,7),f=dpFra(dpN()-1).slice(0,7),ny=mndFlytt(dpKal.slice(2),+d);dpKal=dpKal.slice(0,2)+(ny<f?f:ny>nå?nå:ny);draw();if(!document.activeElement?.closest?.('.dpkl')||document.activeElement.disabled)dpKalFokus('.dpkl .kpl:enabled')},
  dpkdag:k=>{const nr=dpKal[0],w=dpVinduer()[+nr],l=w.a-w.b+1;dpSett(+nr,dpKlem(dpK(k),l-1,dpN()-1),l);dpKal='';dpAapen='';draw();dpKalFokus(`[data-do=dpkal][data-id="${nr}"]`)},
  dpvis:k=>{dpVis=DPV.some(x=>x[0]===k)?k:'to';gfValgt='';dpAapen='';draw()},dpaapne:k=>{dpAapen=dpAapen===k?'':k;draw();[...document.querySelectorAll('.dpdg [data-do=dpaapne]')].find(b=>b.dataset.id===k)?.focus({preventScroll:true})},dpstripe:dpFraStripe,
  dpdag:()=>{const r=trykket.getBoundingClientRect();meny([...dpHendelser().filter(h=>dpNok(h.k)>=7).map(h=>[h.ik,h.t,()=>{dpDag=h.id;draw()},{h:dpD(h.k)+(h.s?`, ${h.s}`:''),valgt:h.id===dpDag}]),null,['calendar','Pick any day',dpVelgDag]],r.left,r.bottom+6)}};
document.addEventListener('change',e=>{
  const t=e.target,v=t.value;if(t.id==='dphva')dpHva=v;else if(t.id==='dpl'){const W=dpVinduer(),l=+v,n=dpN(),slutt=dpKlem(W[1].b,0,n-l);dpS.l=l;dpS.b=dpFra(slutt+l-1);dpS.a=dpFra(dpKlem(W[0].b+l-1,l-1,n-1))}else if(t.id==='dpdl')dpDagL=+v;else if(/^dpm[01]$/.test(t.id)){const i=+t.id[3];if(dpM[1-i]===v)dpM[1-i]=dpM[i];dpM[i]=v;gfValgt=''}else return;draw();
});
