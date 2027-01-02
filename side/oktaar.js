/* Sessions: visningen Year med hver dag i året eller hver økt på klokka, og søylene for alle øktene når ett spill er valgt. Settes inn foran start.js av build.py. */
// oaV er året som vises (0 er de siste tolv månedene), oaLinje om Year viser tidslinjen, asUt utsnittet av søylene som [første økt, siste økt] i tid, og asN spillet det gjelder for.
let oaV=0,oaLinje=false,asUt=null,asN='',asDrar=null,asNett=0;try{oaLinje=localStorage.getItem('altmulig-oalinje')==='1'}catch{}
// Dager på pause bryter ikke rekka, som ellers i MAYA.
const oaSkift=(m,p)=>{let k=pluss(p,1);while(k<m&&pausedag(-until(k)))k=pluss(k,1);return k===m};
// Den lengste rekka av dager på rad i en sortert liste, som [antall, siste dag, første dag], blant dem som er innom dagene fra a til b. Det som var før, stopper den ikke, som i streak().
function oaRekke(K,a='',b='9'){let r=0,best=[0,'',''],f='',s='';for(const k of K){if(f&&oaSkift(k,f))r++;else{r=1;s=k}f=k;if(r>best[0]&&k>=a&&k<=b)best=[r,k,s]}return best}
// Dagene rekka regnes av. Uten valg er det de samme dagene som streak() teller, ellers dagene med en økt som passer.
const oaDager=L=>valgteS.length||delV?[...new Set(L.map(x=>tidDato(x.s)))].sort():Object.keys(store.days).sort().filter(k=>mins(-until(k),'c:Spill')>=1);
const oaVisVelger=()=>`<div class="ss" role="group" aria-label="Show the year as">${[['','Calendar'],['1','Timeline']].map(([k,t])=>`<button data-do="oalinje" data-id="${k}" aria-pressed="${oaLinje===!!k}">${t}</button>`).join('')}</div>`;
// Dagen som er åpen under kalenderen. D er øktene per dag.
const aapenDag=(D,L)=>{const pg=L.map(heleOkt).find(pagar);return apen&&D.has(apen)?`<section class="mdd"><h2>${fmt(from(apen),{weekday:'long',day:'numeric',month:'long',...(apen.startsWith(iAar())?{}:{year:'numeric'})})}</h2>${dagBoks(apen,D.get(apen).map(heleOkt),x=>x===pg,rekorder(),new Set([...D].filter(d=>d[1].length).map(d=>d[0])))}</section>`:''};
const perDag=L=>{const D=new Map;for(const x of L){const k=tidDato(x.s);D.has(k)||D.set(k,[]);D.get(k).push(x)}return D};
// Rekka som var i gang på nyttårsaften, og som fortsatte dagen etter. Den tok ikke slutt i året som vises.
const oaVidere=(L,re)=>{const n=oaDager(L).find(k=>k>re);return!!n&&n.slice(0,4)>re.slice(0,4)&&oaSkift(n,re)};
/* ---------- Year ---------- */
// De siste tolv månedene står først: måneden som går og de elleve før den. I desember er de det samme som året, og da går pilen rett til året før.
const oaForst=nå=>mndFlytt(nå.slice(0,7),-11)+'-01',oaNabo=(v,d,nå)=>{const i=+nå.slice(0,4),t=oaForst(nå)===i+'-01-01'?i-1:i;return d<0?v?v-1:t:!v||v>t?null:v===t?0:v+1};
function oaSide(S,L){
  const nå=key(Date.now()),iår=+nå.slice(0,4),f=+key(S[0].s).slice(0,4);oaV=+oaV||0;if(oaV>iår||oaV<f)oaV=0;
  const tolv=!oaV,A=tolv?oaForst(nå):oaV+'-01-01',B=tolv||oaV===iår?nå:oaV+'-12-31',hele=A.slice(0,4)===B.slice(0,4)?B.slice(0,4):'',inne=k=>k>=A&&k<=B,V=L.filter(x=>inne(tidDato(x.s))),D=perDag(V),alle=perDag(mndDelt(S).filter(x=>inne(tidDato(x.s))&&delMin(x)>=.5)),K=[...D.keys()].sort(),ett=valgteS.length===1&&valgteS[0];
  if(slettet&&inne(slettet.k)&&!D.has(slettet.k))D.set(slettet.k,[]);if(apen&&!D.has(apen))apen='';
  const forst=[Object.keys(store.days).sort()[0]||nå,key(S[0].s)].sort()[0],start=forst>A?forst:A,slutt=B,dager=Math.round((until(slutt)-until(start))/1)+1;
  const[rk,re,rs]=oaRekke(oaDager(L),A,B),l=lengstI(V),dm=k=>fmt(from(k),{day:'numeric',month:'long'}),dma=k=>fmt(from(k),{day:'numeric',month:'long',...(hele?{}:{year:'numeric'})});
  const pil=(d,t,av)=>`<button class="bt" data-do="oabla" data-id="${d}" aria-label="${t}" ${av?'aria-disabled="true"':''}>${ic('chevron-down')}</button>`;
  // De mest spilte i året, uansett hva som er valgt, så du kan bytte med ett trykk.
  const topp=perSpill([...alle.values()].flat()),far=oaFarger(D),tre=oaTreDager(alle,topp),lys=oaTre&&!valgteS.length&&tre.length?new Set(tre):null,sdn=oaSiden(L);
  const rute=k=>{const t=dma(k);if(k>nå)return'<i class="oakom"></i>';const Q=D.get(k);if(!Q?.length)return Q?`<button data-do="mndag" data-id="${k}" aria-pressed="${k===apen}" aria-label="${t}, deleted"></button>`:`<i class="${alle.has(k)?'oasv':'oanei'}" data-tip="${t}\n${alle.has(k)?ett?`No ${esc(vis(ett))}`:'Other games':k<start?'Before MAYA':'No games'}"></i>`;
    const P=perSpill(Q),n=P[0]?.[0]||Q[0].n,s=dur(delSum(Q));return`<button data-do="mndag" data-id="${k}" aria-pressed="${k===apen}" ${lys&&!lys.has(k)?'class="svak"':''} style="--q:${spillfarge(n)}${far.stil?';'+far.stil(k):''}" aria-label="${t}, ${s}, most ${esc(vis(n))}" data-tip="${t}\t${s}${P.slice(0,4).map(([g,m])=>`\n${esc(vis(g))}\t${dur(m)}`).join('')}${sdn.get(k)?.[1]?`\nPlayed since\t${dur(sdn.get(k)[0])}`:''}">${far.stil?'':ico(n)}</button>`};
  return`<section class="oah"><div class="t"><div><h2>${tolv?'Last 12 months':oaV===iår?`${oaV} so far`:oaV}</h2><p class="m">${dma(start)}${start===slutt?'':` to ${dma(slutt)}`}</p></div><div class="pil">${pil(-1,'Year before',oaNabo(oaV,-1,nå)<f)}${pil(1,'Year after',oaNabo(oaV,1,nå)===null)}</div></div></section>`+
  kpi([['clock','bl',ett?`In ${esc(vis(ett))}`:'Played',dur(delSum(V)),'',fl(antOkter(V),'session')],['calendar','li',ett?'Days with it':'Days with games',nf(K.length),'',`of ${fl(dager,'day')}${oaV===iår?' so far':''}`],['flame','or','Most days in a row',fl(rk,'day'),'',rk?oaVidere(L,re)?`Went on into ${oaV+1}`:re===nå||oaSkift(nå,re)?rs<A?`Since ${fmt(from(rs),{day:'numeric',month:'long',...(tolv||+rs.slice(0,4)<oaV-1?{year:'numeric'}:{})})}`:'Still going':`Ended ${dm(re)}`:'No games yet'],['timer','li','Longest session',l?dur(l.m):'–','',l?`${ett?'':esc(vis(l.n))+', '}${dm(key(l.s))}`:'No sessions yet']])+
  (oaLinje?V.length?`<section>${dklDel({id:'aar',S:V,fra:start,til:slutt,del:delTid(),min:x=>delMin(x)})}</section>`:ingenOkter(S):`<section>${hdr('Every day','',`<div class="ctl">${oaFargeVelger()}</div>`)}${topp.length>1?`<div class="oasp">${spillKnapper(topp,ett,'oaspill')}</div>`:''}
  <div class="oar" data-aar="${oaV}"><span></span>${Array.from({length:31},(_,i)=>`<s ${(i+1)%5&&i?'class="sm"':''}>${i+1}</s>`).join('')}<span></span>${Array.from({length:12},(_,m)=>{const ym=mndFlytt(A.slice(0,7),m),n=new Date(ym.slice(0,4),ym.slice(5),0).getDate(),t=delSum(V.filter(x=>tidDato(x.s).startsWith(ym)));return`<button class="oam" data-do="mnd" data-id="${ym}" ${ym>nå.slice(0,7)||ym<mndForst(S)?'disabled':''} aria-label="Open ${mnavn(ym,{month:'long',...(hele?{}:{year:'numeric'})})}">${mnavn(ym,{month:'short'}).slice(0,3)}${!hele&&ym.endsWith('-01')?' '+ym.slice(0,4):''}</button>${Array.from({length:31},(_,i)=>i<n?rute(ym+'-'+p2(i+1)):'<i></i>').join('')}<b>${t>=60?nf(Math.floor(visMin(t)/60))+' h':t>=.5?dur(t):''}</b>`}).join('')}</div>${V.length?'':`<p class="m mdt">No sessions in ${oaV||'the last 12 months'}${delV||valgteS.length?' with these choices':''}.</p>`}${far.h}${oaTreKnapp(tre,topp)}</section>`+aapenDag(D,L)+(hele?oaHalvaar(V,hele,nå):''));
}
/* Bytter du år, viskes det gamle bort dag for dag: fra venstre når du går tilbake og fra høyre når du går fram, mens rutene står stille (Mathias valgte A 2.1.2027, an-aar). */
// Den første er rutenettet som gjelder. Resten er kopier av år på vei bort, og ligger oppå. Tallet er hvor mye av kopien som er klippet bort fra venstre og høyre, i prosent.
const oarFor=()=>{const L=glAlle('#view .oar');return L.length?{a:L[0].dataset.aar,farge:oarfFor(L[0]),L:L.map(e=>{const k=getComputedStyle(e).clipPath.match(/-?[\d.]+(?:px|%)?/g)||[];return{e,a:e.dataset.aar,v:parseFloat(k[3]??k[1])||0,h:parseFloat(k[1])||0}})}:null};
function oarGli(F){
  const o=document.querySelector('#view .oar');if(!F||!o)return;const[g,...K]=F.L,a=o.dataset.aar,del=o.parentElement;
  // Det samme året tegnet på nytt: kopiene er de samme elementene og går videre der de er.
  if(a===F.a||!glFersk()){if(a===F.a&&g.e!==o){del.append(...K.map(k=>k.e));oarfGli(F.farge,o)}return}
  // De siste tolv månedene ligger etter alle årene. Snur du midt i, går kanten tilbake derfra den er, og kopien av året du går tilbake til, trengs ikke.
  const bak=(+a||1e4)<(+F.a||1e4),snu=K.find(k=>k.a===a),fra=snu?100-(bak?snu.h:snu.v):0,R=o.getBoundingClientRect(),P=del.getBoundingClientRect(),topp=o.querySelector('.oam').getBoundingClientRect().top-R.top-1,S=p=>({clipPath:`inset(${topp}px ${bak?0:p}% 0px ${bak?p:0}%)`});
  g.e.style.cssText=`position:absolute;margin:0;background:var(--card);left:${R.left-P.left-del.clientLeft}px;top:${R.top-P.top-del.clientTop}px;width:${R.width}px;height:${R.height}px`;
  // Det som alt var på vei bort, ligger øverst, så du ser årene i den rekkefølgen du bladde.
  glUt(g.e,del,{k:[S(fra),S(100)],tid:480,easing:'cubic-bezier(.45,.05,.3,1)'});
  for(const x of glAlle('[aria-pressed]',del.lastElementChild))x.dataset.do='mndag'; // fargen på rutene henger på denne, og kopien tar ikke trykk
  del.append(...K.filter(k=>k!==snu).map(k=>k.e));
}
/* Bytter du mellom Hours og Start time, skifter rutene farge fra den første i måneden til den siste (Mathias valgte A 2.1.2027, an-aarfarge). Nøkkelen er datoen. */
// Fargene leses bare når du nettopp gjorde noe, eller når de alt er på vei, for det er opptil 366 ruter.
const oarfRuter=o=>glAlle(':scope>[data-do=mndag]',o).map(e=>[e.dataset.id,e]),oarfVis=()=>document.querySelector('#view [data-do=oafarge][aria-pressed=true]')?.dataset.id;
const oarfFor=o=>{const G=new Map;for(const a of o.getAnimations({subtree:true}))if(a.id==='glid'&&a.effect.target.parentElement===o)G.set(a.effect.target.dataset.id,glGaar(a.effect.target));return{v:oarfVis(),G,M:new Map(glFersk()||G.size?oarfRuter(o).map(([k,e])=>[k,getComputedStyle(e).backgroundColor]):[])}};
function oarfGli(F,o){
  const v=oarfVis(),samme=v===F.v;if(samme?!F.G.size:!glFersk()||v==='spill'||F.v==='spill')return;const L=oarfRuter(o).map(([k,e])=>[k,e,getComputedStyle(e).backgroundColor]);
  for(const[k,e,til]of L){
    // Har ruta fått en annen farge siden sist, for eksempel fordi du valgte et spill, gjelder den nye med en gang.
    if(samme){const G=F.G.get(k);if(G?.[0]?.[0].at(-1).backgroundColor===til)glVidere(e,G);continue}
    const f=F.M.get(k);if(f&&f!==til)glSpill(e,[{backgroundColor:f},{backgroundColor:til}],{duration:260,delay:(+k.slice(8)-1)*7,fill:'backwards',easing:'ease-out'});
  }
}
/* ---------- Søylene for alle øktene ---------- */
// Alle øktene i ett spill, eldst først, og de som er med i utsnittet.
const asListe=()=>ofTreff(gameSess().filter(x=>x.n===valgteS[0]&&(!delV||delMin(x)>=.5))).sort((a,b)=>a.s-b.s);
const asValgt=Q=>asUt&&asN===valgteS[0]?Q.filter(x=>x.s>=asUt[0]&&x.s<=asUt[1]):[];
// Søylene. Få økter blir knapper, mange blir én tegning som svarer på musa. V er utsnittet, og fra er nummeret på den første.
function asGraf(Q,V,fra,merker){
  const N=Q.length,M=Q.map(x=>delMin(x)),st=Math.max(...M),steg=st<=45?15:st<=120?30:st<=240?60:st<=480?120:Math.ceil(st/240)*60,top=Math.max(st*1.04,steg),y=m=>m/top*100,inne=new Set(V),sti=f=>Q.map((x,i)=>f(x)?`M${(i+.12).toFixed(2)} 100V${(100-Math.max(1,y(M[i]))).toFixed(2)}h.76V100Z`:'').join(''),få=N<=62;
  const linjer=[];for(let m=steg;m<=st;m+=steg)linjer.push(`<u style="bottom:${y(m).toFixed(2)}%"><span>${steg<60?dur(m):nf(m/60)+' h'}</span></u>`);
  const tekst=x=>`${fmt(x.s,{weekday:'short',day:'numeric',month:'short',year:'numeric'})}, ${klok(x.s)}`;
  return`<div class="asg ${V.length?'aslav':''}" style="--q:${spillfarge(Q[0].n)}">${linjer.join('')}<div class="asb" data-as="${fra}" data-n="${N}">${få?Q.map((x,i)=>`<button data-do="oktlang" data-id="${mid(x)}" data-okt="${mid(x)}" class="${V.length&&!inne.has(x)?'assv':''}" style="--h:${Math.max(1,y(M[i])).toFixed(2)}%" aria-label="${tekst(x)}, ${dur(M[i])}" data-tip="${tekst(x)}\t${dur(M[i])}"></button>`).join(''):`<svg viewBox="0 0 ${N} 100" preserveAspectRatio="none" role="img" aria-label="${fl(N,'session')}, the longest ${dur(st)}">${V.length?`<path d="${sti(x=>!inne.has(x))}" opacity=".28"/><path d="${sti(x=>inne.has(x))}"/>`:`<path d="${sti(()=>1)}"/>`}</svg>`}</div><div class="asa">${merker}</div></div>`;
}
// Månedene under søylene, så langt fra hverandre at de kan leses. Trykk viser bare den måneden.
function asMaaneder(Q){
  const A=[];let f='',p=-99;const bred=$('main').clientWidth>700?7:15;Q.forEach((x,i)=>{const m=mkey(x.s);if(m===f)return;f=m;const q=i/Q.length*100,å=!A.length&&!m.startsWith(iAar())||m.endsWith('-01');if(q-p>=bred&&q<=100-bred/2){A.push(`<button data-do="asmnd" data-id="${m}" style="left:${q.toFixed(2)}%" title="See ${mnavn(m,{month:'long',year:'numeric'})}">${mnavn(m,{month:'short'}).slice(0,3)}${å?' '+m.slice(0,4):''}</button>`);p=q+(å?bred*.6:0)}});return A.join('');
}
const asTittel=V=>{const a=key(V[0].s),b=key(V.at(-1).s),y=b.startsWith(iAar())?{}:{year:'numeric'};return a.slice(0,7)===b.slice(0,7)?asUt[2]?mnavn(asUt[2],{month:'long',...y}):a===b?fmt(from(a),{day:'numeric',month:'long',...y}):`${+a.slice(8)}–${fmt(from(b),{day:'numeric',month:'long',...y})}`:`${fmt(from(a),{...SH,...(a.slice(0,4)===b.slice(0,4)?{}:{year:'numeric'})})} – ${fmt(from(b),{...SH,...y})}`};
const typiskM=Q=>{const M=Q.filter(x=>x.m>=5).map(x=>delMin(x)).sort((a,b)=>a-b);return M.length?M[Math.floor((M.length-1)/2)]:0};
function alleGraf(){
  const Q=asListe();if(!Q.length)return'';const V=asValgt(Q);if(!V.length)asUt=null;const U=V.length?V:Q,l=U.reduce((a,x)=>delMin(x)>delMin(a)?x:a),t=typiskM(U),over=U.filter(x=>delMin(x)>=120).length,dt=x=>fmt(x.s,{day:'numeric',month:'long',...(key(x.s).startsWith(iAar())?{}:{year:'numeric'})});
  return`<section class="ass">${hdr('From the first to the last',Q.length>1?'':'The next ones show up here')}${asGraf(Q,V,0,asMaaneder(Q))}</section>${V.length?`<section class="ass">${hdr(asTittel(V),`${fl(V.length,'session')}, ${dur(delSum(V))}`,'<button class="bt" data-do="asalle">Show all</button>')}${asGraf(V,[],Q.indexOf(V[0]),V.length<=62?V.map((x,i)=>i%Math.ceil(V.length/($('main').clientWidth>700?16:7))?'':`<span style="left:${((i+.5)/V.length*100).toFixed(2)}%">${+key(x.s).slice(8)}</span>`).join(''):asMaaneder(V))}</section>`:''}`+
  kpi([['history','bl','Sessions',nf(U.length),'',V.length?`of ${nf(Q.length)}`:`Since ${dt(Q[0])}`],['timer','or','The longest',dur(delMin(l)),'',dt(l)],['clock','li','Usual length',t?dur(t):'–','','The one in the middle'],['trending-up','gr','Over two hours',nf(over),'',`${Math.round(over/U.length*100)}% of the sessions`]]);
}
// Under de lengste øktene når ett spill er valgt: den vanlige lengden før og nå.
function foerNaa(){
  const Q=asListe(),halv=Math.floor(Q.length/2),A1=Q.slice(0,halv),A2=Q.slice(halv);if(Q.length<20)return'';
  return`<div class="asf">${hdr('Then and now','Usual length')}${[['First '+fl(A1.length,'session'),A1],['Last '+fl(A2.length,'session'),A2]].map(([o,H])=>`<div><span>${o}<span class="m">${fmt(H[0].s,{month:'short',year:'numeric'})} to ${fmt(H.at(-1).s,{month:'short',year:'numeric'})}</span></span><b>${dur(typiskM(H))}</b></div>`).join('')}</div>`;
}
/* Musa over søylene: én økt om gangen, og dra for å se nærmere. */
const asNr=(b,x)=>{const r=b.getBoundingClientRect(),n=+b.dataset.n;return Math.max(0,Math.min(n-1,Math.floor((x-r.left)/r.width*n)))};
addEventListener('pointermove',e=>{
  if(asDrar){const b=document.querySelector(`.asb[data-as="${asDrar.a}"]`);if(!b)return asDrar=null;const i=asNr(b,e.clientX);if(!asDrar.paa&&Math.abs(e.clientX-asDrar.x)<5)return;asDrar.paa=true;asDrar.til=i;const n=+b.dataset.n,[f,t]=[Math.min(asDrar.fra,i),Math.max(asDrar.fra,i)];let m=b.querySelector('.asm');if(!m){m=document.createElement('i');m.className='asm';b.append(m)}m.style.left=f/n*100+'%';m.style.width=(t-f+1)/n*100+'%';return}
  const b=e.target.closest?.('.asb');if(!b?.querySelector('svg'))return;const x=asListe()[+b.dataset.as+asNr(b,e.clientX)];if(x)b.dataset.tip=`${fmt(x.s,{weekday:'short',day:'numeric',month:'short',year:'numeric'})}, ${klok(x.s)}\t${dur(delMin(x))}`;
},true);
addEventListener('pointerdown',e=>{const b=!e.button&&e.target.closest?.('.asb');if(b&&+b.dataset.n>1)asDrar={a:b.dataset.as,x:e.clientX,fra:asNr(b,e.clientX),svg:!!b.querySelector('svg')}});
addEventListener('pointerup',()=>{
  const d=asDrar;asDrar=null;if(!d)return;const Q=asListe(),a=+d.a;
  if(d.paa){asNett=Date.now();const f=Q[a+Math.min(d.fra,d.til)],t=Q[a+Math.max(d.fra,d.til)];if(f&&t){asUt=[f.s,t.s];asN=valgteS[0];draw()}}else if(d.svg&&Q[a+d.fra])OKMDO.oktlang(JSON.stringify([Q[a+d.fra].s,Q[a+d.fra].n]));
});
addEventListener('pointercancel',()=>{asDrar=null;document.querySelector('.asm')?.remove()});
// Slippet etter å ha dratt er ikke et trykk på økta under musa.
addEventListener('click',e=>{if(asNett&&Date.now()-asNett<300&&e.target.closest?.('.asb')){e.stopPropagation();e.preventDefault()}asNett=0},true);
const OADO={oalinje:k=>{oaLinje=!!k;bsHusk('oalinje',k);draw()},oabla:d=>{const y=oaNabo(oaV,+d,key(Date.now())),S=gameSess();if(!S.length||y===null||y&&y<+key(S[0].s).slice(0,4))return;oaV=y;apen='';draw()},
  oaspill:n=>{valgteS=valgteS.length===1&&valgteS[0]===n?[]:[n];draw()},asalle:()=>{asUt=null;draw()},
  asmnd:m=>{const V=asListe().filter(x=>mkey(x.s)===m);if(!V.length)return;asUt=[V[0].s,V.at(-1).s,m];asN=valgteS[0];draw()},
  // Fra siden for økta: alle øktene i det spillet.
  asse:n=>{svUt=null;velgSpill(n);mnd='';oktV='alle';delV='';apen='';oktMrk='';asUt=null;location.hash='okter'}};
// Måneden mot den før, fram til like mange dager og timer når den ikke er over.
function motMnd(L,m,sum){
  const f=mndFlytt(m,-1),nå=mkey(Date.now())===m,a=+from(f+'-01');return motFor(L,f+'-01',Math.min(+from(m+'-01'),nå?a+Date.now()-+from(m+'-01'):Infinity),sum,mnavn(f,{month:'long'})+(nå?' by now':''));
}
// De siste fem ukene mot de fem før, fram til samme dag og klokkeslett.
const motFem=(L,fra,sum)=>{const f=pluss(fra,-35);return motFor(L,f,+dagPunkt(from(pluss(key(Date.now()),-35)),dagTime(from(key(Date.now())),Date.now())),sum,'the 5 weeks before')};
// Timene fra dagen f og til b, mot sum. Ble ikke alt målt, er det ikke noe å sammenligne med.
function motFor(L,f,b,sum,n){
  const F=Object.keys(store.days).sort()[0];if(!F||F>f)return'';const v=add(L.filter(x=>x.s>=+from(f)&&x.s<b).map(x=>delMin(x,b))),d=visMin(sum)-visMin(v);
  return`<span class="mdmot ${d>=10?'mdopp':''}" data-tip="${n[0].toUpperCase()+n.slice(1)}\t${dur(v)}">${Math.abs(d)<10?`About the same as ${n}`:`${dur(Math.abs(d))} ${d>0?'more':'less'} than ${n}`}</span>`;
}
/* ---------- På dagslinjene i Weeks: når PC-en var på, og når du pleier å begynne ---------- */
// Tida PC-en var i bruk, der opphold under en halvtime er samme felt. Regnes ut én gang per endring.
let opFor='',opL=[];
function oktPc(k,a,b,h=0){
  if(store.oktpc===false||!store.pcti||k<=store.pcti)return'';const P=store.pc||[],id=P.length+'|'+P.at(-1);
  if(id!==opFor){opFor=id;opL=[];for(const[s,e]of P.filter(x=>Array.isArray(x)&&x[1]>=x[0]).sort((x,y)=>x[0]-y[0])){const f=opL.at(-1);if(f&&s-f[1]<18e5)f[1]=Math.max(f[1],e);else opL.push([s,e])}}
  return opL.filter(x=>x[1]>a&&x[0]<b).map(([s,e])=>{const f=Math.max(a,s),t=Math.min(b,e),v=dagTime(from(k),f),w=dagTime(from(k),t)-v,n=v+(w>0?w:(t-f)/36e5);return t-f<6e4||n<=h?'':`<u class="opc" style="left:${ukeP(v,h).toFixed(2)}%;width:${(ukeP(n,h)-ukeP(v,h)).toFixed(2)}%"></u>`}).join('');
}
// Klokka du pleier å begynne: den midterste av første økt hver dag de siste åtte ukene. Døgnet skifter kl. 05, så en sen kveld ikke blir en tidlig morgen. L er øktene som vises.
let pbFor=null,pbSvar=null;
function pleierBegynne(L){
  if(delV)return null;if(pbFor===L)return pbSvar;pbFor=L;const F=new Map,g=Date.now()-56*864e5;
  for(const x of L){if(x.s<g)continue;const k=dagFraFem(x.s);if(!F.has(k)||x.s<F.get(k))F.set(k,x.s)}
  const M=s=>{const d=new Date(s);return(d.getHours()*60+d.getMinutes()+1140)%1440},mid2=A=>A.length<5?null:(A.sort((a,b)=>a-b)[Math.floor((A.length-1)/2)]+300)%1440,A=[...F.values()],helg=[...F].filter(([k])=>[0,6].includes(from(k).getDay())).map(([,s])=>s);
  const m=mid2(A.map(M));return pbSvar=m===null?null:{m,h:mid2(helg.map(M)),u:mid2(A.filter(s=>!helg.includes(s)).map(M))};
}
const pbStrek=(L,h=0)=>{const p=pleierBegynne(L);if(!p||p.m<h*60)return'';const k=m=>tidTekst(Math.round(m/5)*5%1440);return`<u class="opb" style="left:${ukeP(p.m/60,h).toFixed(2)}%" data-tip="You usually start at ${k(p.m)}${p.u!==null?`\nWeekdays\t${k(p.u)}`:''}${p.h!==null?`\nWeekends\t${k(p.h)}`:''}"></u>`};
Object.assign(OADO,{oktpc:()=>{store.oktpc=store.oktpc===false?undefined:false;save();draw()}});
