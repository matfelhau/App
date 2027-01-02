/* Achievements på Time and stats, de tre andre fanene: alle på én vegg, den beste dagen i hvert spill, og to spill mot hverandre. Settes inn foran start.js av build.py. */
// pqVis er fanen, pqSort rekkefølgen på veggen, pqLin om veggen er en tidslinje, pqSpenn den første og siste tiden på den, og pqMotV om de to spillene måles etter timer eller måneder. pqFylt er spillene på veggen som alt er tegnet.
let pqVis='siste',pqSort='ny',pqMotV='',pqMotAar='',pqAlleB=false,pqFylt=new Set,pqSer=null,pqKol=0,pqLin=false,pqSpenn=[0,1];
// Best days (dag) og Two games (to) er skjult etter ønske fra Mathias 28.12.2026. Koden er der.
const PQV=[['siste','Newest'],['mnd','By month'],['vegg','Wall']],PQSORT=[['ny','Newest first'],['naer','Closest to all'],['flest','Most unlocked'],['navn','A to Z']],PQTAK=300;
const pqFaner=()=>sideFaner('Achievements','pqfane',pqVis,PQV);
const pqTom=(b,t)=>`<section><div class="zbn"><i>${ic('trophy')}</i><div><b>${b}</b><p class="m">${t}</p></div></div></section>`,pqVenter=()=>pqNy()?'MAYA is asking Steam, one game at a time.':'Steam has none for your games.';
const pqBilde=x=>{VIST.set(x.id,x);return`<span class="pqbi">${osBilde(x)}</span>`};
// Timene du hadde i spillet på et tidspunkt. null når MAYA ikke har målt alt: noe kom fra Steam, er skrevet inn, eller er fra før målingen begynte.
function pqTimer(x){
  const M=bibBuf&&(bibBuf.PV||=new Map);if(M?.has(x.id))return M.get(x.id);const f=Math.max(0,age()),n=x.m;let R=null;
  if(n&&!foer(n)&&!foer(x.n)){
    const fil='a:'+n,F=key(dayAt(f)),T=new Map,O=gameSess().filter(s=>s.n===n);let tot=0;for(let k=f;k>=0;k--){T.set(key(dayAt(k)),tot);tot+=mins(k,fil)}
    R={tot,da(t){const k=key(t);if(k<F||!T.has(k))return null;const a=+from(k);return T.get(k)+Math.min(mins(-until(k),fil),add(O.map(s=>Math.max(0,Math.min(s.e,t)-Math.max(s.s,a))/6e4)))}};
  }
  M?.set(x.id,R);return R;
}
/* ---------- Veggen ---------- */
// Det du har klart står først, eldst først, og så er det plass til resten. Et spill med flere hundre får en lenke til siden sin på slutten.
function pqRuter({x,g,id}){
  const A=prFaatt(g).reverse(),B=prIgjen(g),V=A.slice(-PQTAK),W=B.slice(0,PQTAK-V.length),rest=A.length+B.length-V.length-W.length;
  return V.map((o,i)=>`<button data-do="pqboks" data-id="${esc(id+'|'+o.id)}" tabindex="${i?-1:0}" aria-label="${esc(o.n)}, ${prNaar(o.t)}" data-tip="${esc(o.n)}\n${prNaar(o.t)}">${prIkon(o)}</button>`).join('')+W.map(o=>`<i class="pqtom" data-tip="${esc(o.n)}${o.d?'\n'+esc(o.d):''}"></i>`).join('')+(rest?`<a class="til pqrest" href="${sideAdr(sideFor(x))}">+${nf(rest)}</a>`:'')+(B.length?`<button class="pqap" data-do="pqmangler" data-id="${esc(id)}" aria-expanded="${pqAapne.has(id)}" aria-label="${nf(B.length)} left in ${esc(x.n)}">${nf(B.length)} left${ic('chevron-down')}</button>`:'');
}
// Det som mangler i et spill, under raden: navnet og hva du må gjøre. Skjulte står samlet, for Steam sier ikke hva de er. pqAapne er spillene som er åpnet, og om alle vises.
const pqAapne=new Map,PQMTAK=24;
function pqMangler({g,id}){
  const B=prIgjen(g),S=B.filter(o=>o.skjult).length,L=B.filter(o=>!o.skjult),V=pqAapne.get(id)?L:L.slice(0,PQMTAK),rute=(n,d)=>`<div role="listitem"><i>${ic('trophy')}</i><b>${n}</b>${d?`<span class="m">${d}</span>`:''}</div>`;
  return`<div class="pqmg"><div role="list" aria-label="Left to get">${V.map(o=>rute(esc(o.n),esc(o.d))).join('')}${S&&V.length===L.length?rute(S>1?`${nf(S)} hidden achievements`:'Hidden achievement'):''}</div>${V.length<L.length?`<button class="bt" data-do="pqmalle" data-id="${esc(id)}">Show all ${nf(B.length)}</button>`:''}</div>`;
}
// P er det MAYA har lest i opptakene til gacha-spillene. Radene står sammen med de andre, men tallet øverst gjelder bare Steam.
function pqVegg({G,L},P){
  if(!G.length&&!P.G.length)return pqTom('No achievements yet',pqVenter());
  const S={G,L};G=[...G,...P.G];L=[...L,...P.L].sort((a,b)=>b.o.t-a.o.t);const siste=new Map;for(const q of L)if(!siste.has(q.x))siste.set(q.x,q.k);const s=q=>siste.get(q.x)||'',ord={ny:(a,b)=>s(a)<s(b)?1:s(a)>s(b)?-1:0,naer:(a,b)=>(a.g.gacha||0)-(b.g.gacha||0)||b.n/b.av-a.n/a.av||b.n-a.n,flest:(a,b)=>b.n-a.n,navn:(a,b)=>a.x.n.localeCompare(b.x.n)}[pqSort],R=[...G].sort(ord),eldst=L.at(-1)?.k.slice(0,4),lin=pqLin&&!!eldst;
  // Minst et halvt år og litt luft foran, så noen få dager ikke blir strukket ut til en hel linje.
  if(lin)pqSpenn=[Math.min(L.at(-1).o.t,Date.now()-183*864e5)-9*864e5,Date.now()];
  // De første spillene er på skjermen med en gang. Resten fylles når du ruller til dem.
  // Ved en ny tegning er det radene ved skjermen som fylles. De andre holder av plassen til du kommer dit igjen.
  const E=[...document.querySelectorAll('.pqfelt')],H=innerHeight,inne=E.flatMap((e,i)=>{const r=e.getBoundingClientRect();return r.bottom>-400&&r.top<H+400?[i]:[]});
  pqFylt=new Set((inne.length?inne.map(i=>R[i]).filter(Boolean):R.slice(0,4)).map(q=>q.id));
  const T=S.G.length?S:P,fra=T.L.at(-1)?.k.slice(0,4);
  return`<section>${hdr(S.G.length?`${nf(add(T.G.map(q=>q.n)))} of ${fl(add(T.G.map(q=>q.av)),'achievement')}`:`${fl(add(T.G.map(q=>q.n)),'achievement')} seen`,`${fl(T.G.length,'game')}${fra?`, since ${fra}`:''}`,`<div class="ctl">${eldst?`<div class="ss" role="group" aria-label="Show as">${[['','Wall'],['1','Timeline']].map(([v,t])=>`<button data-do="pqlin" data-id="${v}" aria-pressed="${!!v===lin}">${t}</button>`).join('')}</div>`:''}${sel('pqsort',pqSort,PQSORT,'Order')}</div>`)}<div class="pqvegg">${R.map(q=>{const id=q.id,full=q.n===q.av&&!q.g.gacha,k=s(q);return`<div class="pqrad">${pqBilde(q.x)}<div><b>${tilSpill(sideFor(q.x),esc(q.x.n))}</b><span class="m">${q.g.gacha?`${nf(q.n)} seen`:full?`All ${nf(q.av)}`:`${nf(q.n)} of ${nf(q.av)}`}</span>${k?`<span class="m">Newest ${lav(near(-until(k)))}</span>`:''}</div>${lin?`<div class="pqfelt pqtid" data-pqid="${esc(id)}"></div></div>`:`<div class="pqfelt" data-pqid="${esc(id)}" ${pqFylt.has(id)?'data-full':`style="--n:${q.av}${q.n<q.av?';--k:1':''}${pqKol?`;min-height:${pqHoy(q.av,q.n<q.av)}px`:''}"`}>${pqFylt.has(id)?pqRuter(q):''}</div>${pqAapne.has(id)?pqMangler(q):''}</div>`}`}).join('')}${lin?'<div class="pqakse" aria-hidden="true"></div>':''}</div></section>`;
}
// Rader som ikke er tegnet, holder av plassen sin, så siden ikke hopper.
// n er antallet i spillet. Flere enn PQTAK blir en lenke på to ruter, og knappen for det som mangler (k), er tre.
const pqHoy=(n,k)=>{let p=Math.min(n,PQTAK),rad=Math.ceil(p/pqKol)||1,i=p-(rad-1)*pqKol;for(const b of[n>PQTAK?2:0,k?3:0]){if(i+b>pqKol&&b){rad++;i=0}i+=b}return rad*34-4};
function pqSynlig(){
  pqSer?.disconnect();pqSer=null;if(document.querySelector('.pqtid'))return pqTidslinje();const E=[...document.querySelectorAll('.pqfelt:not([data-full])')];if(!E.length)return;const w=E[0].clientWidth,k=pqKol=Math.max(1,Math.floor((w+4)/34));for(const e of E)e.style.minHeight=pqHoy(+e.style.getPropertyValue('--n'),+e.style.getPropertyValue('--k'))+'px';
  pqSer=new IntersectionObserver(L=>{
    const V=L.filter(o=>o.isIntersecting).map(o=>o.target);if(!V.length)return;const B=prSpill(bibliotek());
    for(const e of V){const id=e.dataset.pqid,q=pqEn(id,B);pqSer?.unobserve(e);if(!q)continue;pqFylt.add(id);e.innerHTML=pqRuter(q);e.dataset.full='';e.style.minHeight=''}prIkoner();
  },{root:document.body.classList.contains('own')?$('main'):null,rootMargin:'400px 0px'});for(const e of E)pqSer.observe(e);
}
/* ---------- Veggen som tidslinje ---------- */
// Hver prestasjon på dagen du fikk den. De som ikke får plass ved siden av hverandre, og alle fra samme dag, er ett tegn med et tall. Trykket åpner den første av dem, og After tar deg videre.
// Bredden avgjør hva som får plass, så linjene fylles når raden står der, før den vises. Høyden er den samme hele tiden.
const pqTidRad=(g,id,W,str)=>{
  const[a,b]=pqSpenn,G=[];for(const o of prFaatt(g).reverse()){if(!o.t)continue;const p=Math.max(0,Math.min(1,(o.t-a)/(b-a))),s=G.at(-1);if(s&&((p-s.p)*W<str+4||key(s.O[0].t)===key(o.t)))s.O.push(o);else G.push({p,O:[o]})}
  return G.map(({p,O},i)=>{const[o]=O,n=O.length,d=prNaar(o.t),e=prNaar(O.at(-1).t),t=n>1?fl(n,'achievement'):esc(o.n),naar=d===e?d:`${d} to ${e}`;return`<button data-do="pqboks" data-id="${esc(id+'|'+o.id)}" tabindex="${i?-1:0}" style="--p:${p.toFixed(4)}" aria-label="${t}, ${naar}" data-tip="${t}\n${naar}">${prIkon(o)}${n>1?`<b>${nf(n)}</b>`:''}</button>`}).join('');
};
// Måneder når det er plass til dem, ellers hver tredje, hver sjette eller bare årene. Går linjen over flere år, står året der januar er.
function pqTidAkse(W){
  const[a,b]=pqSpenn,A=new Date(a),B=new Date(b),n=(B.getFullYear()-A.getFullYear())*12+B.getMonth()-A.getMonth(),st=[1,3,6,12,24,60].find(s=>n/s*44<=W)||120,R=[];
  for(let i=1;i<=n;i++){const d=new Date(A.getFullYear(),A.getMonth()+i,1),m=d.getFullYear()*12+d.getMonth();if(m%st===0)R.push(`<span style="--p:${((d-a)/(b-a)).toFixed(4)}">${n>12&&!d.getMonth()?d.getFullYear():fmt(d,{month:'short'}).slice(0,3)}</span>`)}
  return R.join('');
}
function pqTidslinje(){
  const E=[...document.querySelectorAll('.pqtid')],str=innerWidth>1000?44:30,W=E[0].clientWidth-str-8,B=prSpill(bibliotek()),H=innerHeight,fyll=e=>{const id=e.dataset.pqid,q=pqEn(id,B);if(q)e.innerHTML=pqTidRad(q.g,id,W,str);e.dataset.full=W};
  const U=E.filter(e=>e.dataset.full!==String(W)),S=new Set(U.filter(e=>{const r=e.getBoundingClientRect();return r.bottom>-400&&r.top<H+400}));if(U.length)document.querySelector('.pqakse').innerHTML=pqTidAkse(W);S.forEach(fyll);if(S.size)prIkoner();
  pqSer=new IntersectionObserver(L=>{const V=L.filter(o=>o.isIntersecting).map(o=>o.target);if(!V.length)return;for(const e of V){pqSer?.unobserve(e);fyll(e)}prIkoner()},{root:document.body.classList.contains('own')?$('main'):null,rootMargin:'400px 0px'});for(const e of U)if(!S.has(e))pqSer.observe(e);
}
// Et trykk på en tom rute gjør det samme som knappen bak dem, som er den tastaturet og skjermleseren bruker.
document.addEventListener('click',e=>{const r=e.target.closest?.('.pqtom');if(r)PQVDO.pqmangler(r.closest('.pqfelt').dataset.pqid)});
addEventListener('resize',()=>{if(pqAar&&pqVis==='vegg')pqSynlig()});
// Én prestasjon: når, hvor langt inn i spillet, økta den kom i, og den før og etter.
function pqBoks(id){
  const[gid,...r]=id.split('|'),aid=r.join('|');medBuf(()=>{
    const E=pqEn(gid);if(!E)return;const{x,g}=E,I=o=>g.gacha?pgIkon(x):prIkon(o),F=prFaatt(g).reverse(),i=F.findIndex(o=>o.id===aid),o=F[i];if(!o)return;VIST.set(x.id,x);
    const T=o.t?pqTimer(x):null,m=T?.da(o.t)??null,O=o.t?gameSess().find(s=>s.n===x.m&&o.t>=s.s-12e4&&o.t<=s.e+12e4):null,p=O?Math.max(0,Math.min(100,(o.t-O.s)/Math.max(1,O.e-O.s)*100)):0;
    const nabo=(q,t,senere)=>{if(!q)return'<span></span>';const a=T&&q.t?T.da(q.t):null,d=a!==null&&m!==null?Math.abs(a-m):0;return`<button data-do="pqboks" data-id="${esc(gid+'|'+q.id)}" data-pqn="${senere?1:-1}">${I(q)}<span><span class="m">${t}</span><b class="el">${esc(q.n)}</b><span class="m el">${d>=1?`${dur(d)} ${senere?'later':'earlier'}`:prNaar(q.t)}</span></span></button>`};
    $('dlg').innerHTML=`<div class="f pqbo">${spillPynt(x)}<div class="pqbh">${I(o)}<div><h2>${esc(o.n)}</h2><p class="m">${o.t?fmt(o.t,{weekday:'long',day:'numeric',month:'long',year:'numeric'}):'Date unknown'}, ${m>=1?`${m>=60?nf(Math.floor(m/60))+' h':dur(m)} into `:''}<button class="til" data-do="pqvis" data-id="${esc(id)}">${esc(x.n)}</button></p></div></div>${o.d?`<p>${esc(o.d)}</p>`:''}${O?`<div class="pqlin"><em style="left:clamp(18px,${p}%,calc(100% - 18px))">${klok(o.t)}</em><u style="--q:${spillfarge(x.m)}"><i style="left:${p}%">${I(o)}</i></u><span class="m"><span>${klok(O.s)}</span><span>${klok(O.e)}</span></span></div>`:''}${F.length>1?`<div class="pqna">${nabo(F[i-1],'Before',false)}${nabo(F[i+1],'After',true)}</div>`:''}${kryss}<div class="end">${pviKnapp(x,o,id)}${O?`<button class="bt" data-do="pqokt" data-id="${esc(eoAdr(O))}">${ic('history')}Open the session</button>`:''}</div></div>`;
  });
  const D=$('dlg');if(!D.querySelector('.pqbo'))return;if(!D.open)D.showModal();settBilder();prIkoner();
}
document.addEventListener('keydown',e=>{
  const v={ArrowLeft:-1,ArrowRight:1}[e.key];if(!v||e.target.closest?.('input,select,textarea'))return;
  if($('dlg').open){const b=$('dlg').querySelector(`.pqbo [data-pqn="${v}"]`);if(b){e.preventDefault();b.click();($('dlg').querySelector(`[data-pqn="${v}"]`)||$('dlg').querySelector('[data-pqn]')).focus()}return}
  const b=e.target.closest?.('.pqfelt button:not(.pqap)'),n=v>0?b?.nextElementSibling:b?.previousElementSibling;if(b&&n?.matches('button')){e.preventDefault();b.tabIndex=-1;n.tabIndex=0;n.focus()}
});
/* ---------- Den beste dagen i hvert spill ---------- */
function pqBeste({L}){
  const S=new Map;for(const q of L){const D=S.get(q.x)||S.set(q.x,new Map).get(q.x);D.has(q.k)?D.get(q.k).push(q.o):D.set(q.k,[q.o])}
  // Like mange på to dager: da er det den nyeste. Én på en dag er ingen dag det løsnet.
  const R=[...S].map(([x,D])=>[x,...[...D].reduce((a,b)=>b[1].length>a[1].length?b:a)]).filter(r=>r[2].length>1).sort((a,b)=>b[2].length-a[2].length||(a[1]<b[1]?1:-1));
  if(!R.length)return pqTom('No day with two yet',L.length?'A game is here once it has given you two on the same day.':pqVenter());
  return`<section>${hdr('Most in one day')}<div class="pqbest">${R.slice(0,pqAlleB?R.length:10).map(([x,k,O])=>`<button data-do="pqdag" data-id="${esc(prId(x)+'|'+k)}">${pqBilde(x)}<span><b class="el">${esc(x.n)}</b><span class="m">${fmt(from(k),{weekday:'long',day:'numeric',month:'long',year:'numeric'})}</span></span><span class="pqin">${[...O].reverse().slice(0,8).map(prIkon).join('')}</span><strong>${nf(O.length)}</strong></button>`).join('')}</div>${R.length>10&&!pqAlleB?`<button class="bt" data-do="pqalleb">Show all ${nf(R.length)}</button>`:''}</section>`;
}
/* ---------- To spill mot hverandre ---------- */
const PQSTEG=[15,30,60,120,300,600,1200,3000,6000];
function pqLike(A,B){
  // Alle må ha en dato, og alt må være målt, ellers er ikke timene sanne.
  const les=q=>{const T=pqTimer(q.x),F=prFaatt(q.g);if(!T||T.tot<30)return null;const D=F.map(o=>o.t?T.da(o.t):null);return D.includes(null)?null:{tot:T.tot,D:D.sort((a,b)=>a-b)}},a=les(A),b=les(B);return a&&b?[a,b]:null;
}
const pqEtterT=(T,m)=>T.D.filter(v=>v<=m+.01).length;
function pqTimegraf(A,B,[a,b],F){
  const max=Math.max(a.tot,b.tot),felles=Math.min(a.tot,b.tot),st=PQSTEG.find(s=>max/s<=58)||Math.ceil(max/58/60)*60,n=Math.ceil(max/st),P=Array.from({length:n+1},(_,i)=>i*st),D=T=>P.map((p,i)=>i&&P[i-1]>=T.tot?null:pqEtterT(T,Math.min(p,T.tot))),t=m=>m<60?`${m} min`:`${nf(m/60,1)} h`;
  // Hvem som lå foran underveis, regnet mellom hver prestasjon.
  const H=[0,...a.D,...b.D,felles].filter(v=>v<=felles).sort((p,q)=>p-q);let fa=0,fb=0;for(let i=1;i<H.length;i++){const d=pqEtterT(a,H[i-1])-pqEtterT(b,H[i-1]);if(d>0)fa+=H[i]-H[i-1];else if(d<0)fb+=H[i]-H[i-1]}
  const led=Math.max(fa,fb)<1?'':`${esc((fa>=fb?A:B).x.n)} led for ${Math.max(fa,fb)>=60?heleTimer(Math.max(fa,fb)):dur(Math.max(fa,fb))} of them`;
  return{poeng:[pqEtterT(a,felles),pqEtterT(b,felles)],under:`after ${felles>=60?fl(Math.floor(felles/60),'hour'):dur(felles)} in each`,led,h:linjer([{n:A.x.n,f:F[0],D:D(a),ico:spillIko(A.x)},{n:B.x.n,f:F[1],D:D(b),ico:spillIko(B.x)}],P.map(p=>({l:t(p),full:`After ${t(p)}`})),{tid:false,vis:nf,tom:'Not played that long',trinn:true,kl:'pqgraf'})};
}
function pqMaaneder(A,B,L,F){
  const Q=[A,B].map(g=>L.filter(q=>q.x===g.x)),Å=[...new Set(Q.flat().map(q=>q.k.slice(0,4)))].sort().reverse(),y=Å.includes(pqMotAar)?pqMotAar:Å[0]||iAar(),nå=key(Date.now()).slice(0,7);let va=0,vb=0;
  const stabel=(O,i)=>`<span class="pqst" style="--q:${F[i]}">${O.length>4?`<em>+${O.length-3}</em>`:''}${O.slice(0,O.length>4?3:4).map(q=>prIkon(q.o)).join('')}</span>`;
  const K=YMND(y).map(m=>{const[a,b]=Q.map(L=>L.filter(q=>q.k.startsWith(m)).reverse()),v=Math.sign(a.length-b.length);if(v>0)va++;else if(v<0)vb++;const navn=fmt(from(m+'-01'),{month:'long'});return`<div class="pqko${m===nå?' na':''}${m>nå?' kom':''}" ${a.length+b.length?`tabindex="0" role="img" aria-label="${navn}, ${esc(A.x.n)} ${a.length}, ${esc(B.x.n)} ${b.length}" data-tip="${navn} ${y}\n${esc(A.x.n)}\t${a.length}\n${esc(B.x.n)}\t${b.length}"`:''}><div>${stabel(a,0)}${stabel(b,1)}</div><span class="m">${v?spillIko((v>0?A:B).x):a.length?'Even':''}</span><span>${fmt(from(m+'-01'),{month:'short'}).slice(0,3)}</span></div>`}).join('');
  return{poeng:[va,vb],under:`months won in ${y}`,led:'',aar:Å.length>1?sel('pqmaar',y,Å.map(q=>[q,q]),'Year'):'',h:Å.length?`<div class="pqmot">${K}</div>`:`<p class="m">Steam has no dates for these two.</p>`};
}
function pqDuell({G,L}){
  const K=G.filter(g=>g.av>0);if(K.length<2)return pqTom('It takes two games',K.length?'Only one of your games has achievements so far.':pqVenter());const finn=id=>K.find(g=>g.id===id)||null;let a=finn(pqDu[0])||K[0],b=finn(pqDu[1]);if(!b||b===a)b=K.find(g=>g!==a);
  const T=pqLike(a,b),v=T&&pqMotV!=='mnd'?'timer':'mnd',F=ulikeFarger([a.x.m||a.x.n,b.x.m||b.x.n]),M=v==='timer'?pqTimegraf(a,b,T,F):pqMaaneder(a,b,L,F),O=g=>K.filter(q=>q!==g).map(q=>[q.id,q.x.n]),tid=m=>m>=60?nf(Math.round(m/60))+' h':dur(m);
  const rad=(g,id,annen,t)=>`<div class="pqr">${pqBilde(g.x)}<div>${sel(id,g.id,O(annen),t)}<p class="m">${nf(g.n)} of ${nf(g.av)}${g.x.min>=1?` in ${tid(g.x.min)}${g.n?`, ${tid(g.x.min/g.n)} for each`:''}`:''}</p></div></div>`;
  const uten=!T&&[a,b].filter(g=>!pqTimer(g.x)).map(g=>esc(g.x.n));
  return`<section><div class="pqhode">${rad(a,'pqa',b,'First game')}<div class="pqpo"><strong>${nf(M.poeng[0])}<i>–</i>${nf(M.poeng[1])}</strong><span class="m">${M.under}</span></div>${rad(b,'pqb',a,'Second game')}</div></section><section>${hdr(v==='timer'?'The same number of hours':'Month by month',M.led,`<div class="ctl">${M.aar||''}<div class="ss" role="group" aria-label="Compare by">${[['timer','By hours'],['mnd','By month']].map(([k,t])=>`<button data-do="pqmotv" data-id="${k}" aria-pressed="${v===k}" ${k==='timer'&&!T?`disabled title="${uten?.length?`MAYA has not measured every hour in ${uten.join(' and ')}`:'Some of them have no date'}"`:''}>${t}</button>`).join('')}</div></div>`)}${M.h}</section>`;
}
document.addEventListener('change',e=>{const t=e.target;if(t.id==='pqsort')pqSort=t.value;else if(t.id==='pqmaar')pqMotAar=t.value;else return;draw();$(t.id)?.focus({preventScroll:true})});
const pqNullV=()=>{pqVis='siste';pqMotAar='';pqAlleB=false;pqFylt.clear();pqAapne.clear()};
const PQVDO={pqfane:k=>{pqVis=PQV.some(x=>x[0]===k)?k:'siste';pqFylt.clear();if(page==='prest')draw();else location.hash='prest'},pqboks:pqBoks,pqokt:a=>{$('dlg').close();location.hash=a},pqalleb:()=>{pqAlleB=true;draw()},pqlin:v=>{pqLin=!!v;draw()},pqmotv:k=>{pqMotV=k;draw()},
  // Bare raden endres, så resten av veggen står.
  pqmangler:id=>{const E=[...document.querySelectorAll('.pqfelt')].find(e=>e.dataset.pqid===id),g=PR?.[id];if(!E||!g)return;const ny=!pqAapne.delete(id);if(ny)pqAapne.set(id,false);E.querySelector('.pqap')?.setAttribute('aria-expanded',ny);E.parentNode.querySelector('.pqmg')?.remove();if(ny)E.insertAdjacentHTML('afterend',pqMangler({g,id}))},
  pqmalle:id=>{const videre=fmNeste(),E=[...document.querySelectorAll('.pqfelt')].find(e=>e.dataset.pqid===id);pqAapne.set(id,true);E.parentNode.querySelector('.pqmg').outerHTML=pqMangler({g:PR[id],id});videre(E.querySelector('.pqap'))},
  pqdag:id=>{const i=id.lastIndexOf('|'),k=id.slice(i+1);pqSp=id.slice(0,i);pqAar=pqTolv(PQ12).includes(k.slice(0,7))&&pqData().L.some(q=>q.k.slice(0,4)!==iAar())?PQ12:k.slice(0,4);pqAuto='';pqM=k.slice(0,7);pqVis='mnd';draw();$('main').scrollTo(0,0);document.querySelector(`[data-do=pqmnd][data-id="${pqM}"]`)?.focus()}};
