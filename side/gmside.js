/* Game Market: siden med én stor graf (Mathias valgte A 29.12.2026). Listen til venstre, grafen til høyre, og kjøp og salg rett under. Settes inn etter automatic.js av build.py. */
// gmsKart viser hele markedet som kart (gmkart.js). gmsFire viser fire grafer på en gang, og gmsRute er spillene i dem. gmsQ er søket i listen, og gmsMeny menyen som er åpen: lom eller med.
let gmsFire=false,gmsKart=false,gmsRute=[],gmsQ='',gmsMeny='',gmsDra=null,gmsAkse=null,gmsPek=null,gmsRekkef={nk:'',t:0,L:[]}; // gmsPek er der musa er mens «Buy at» vises
try{const v=localStorage.getItem('altmulig-fire');gmsFire=v==='1';gmsKart=v==='k'}catch{}
const gmsPaa=()=>page==='challenges'&&fane==='market'&&'tpm'.includes(mvis);
/* ---------- Tallene bak de små grafene ---------- */
// Prisen utover perioden, eldst først. null er tid før spillet kom på børsen, og tid det var konkurs.
const gmsAntall={x:21,d:49,w:43};
function gmsRekke(K,g,tett=1){
  const nå=Date.now(),P=K.get(g),n=P.length,fra=K.fra?.get(g)??0,p=naa(K,g);
  if(bsV==='m'||bsV==='a'){const a=bsV==='m'?Math.min(30,n-1):n-1,steg=Math.max(1,Math.floor(a/(30*tett))),L=[];for(let d=a-a%steg;d>0;d-=steg)L.push(bsDa(K,g,d));return[...L,p]}
  const S=mkOkter(g),B=new Map,t0=bsV==='w'?+dayAt(Math.max(0,Math.min(6,n-1-fra))):bsV==='d'?+dayAt(0):nå-6e4,N=Math.max(2,((gmsAntall[bsV]||49)-1)*tett+1),L=[];
  for(let i=0;i<N-1;i++){const t=t0+(nå-t0)*i/(N-1),k=key(t),j=n-1-dgSiden(k);if(j<fra||j===fra&&førsteDag(K,g)&&!mxEr(g)&&S.length&&t<S[0].s||knLys(K,g,t,t+1)===null){L.push(null);continue}if(!B.has(k))B.set(k,prisBane(K,g,k,S,true));L.push(B.get(k)(t))}
  return[...L,p];
}
// Endringen siden perioden begynte, eller siden spillet kom på børsen.
const gmsEndring=L=>{const i=L.lastIndexOf(null)+1,f=L[i];return i<L.length-1&&f>0?L.at(-1)/f-1:0},gmsNed=e=>e<=(bsV==='x'?-.00005:-.0005),gmsLik=e=>!gmsNed(e)&&e<(bsV==='x'?.00005:.0005),gmsPstT=e=>`${gmsLik(e)?'':gmsNed(e)?'−':'+'}${Math.abs(e*100).toFixed(bsV==='x'?2:1)}%`,gmsPst=e=>`<span class="${gmsLik(e)?'m':gmsNed(e)?'ned':'opp'}">${gmsPstT(e)}</span>`;
// Den samme endringen, husket så lenge prisene er de samme, for listen, kartet og toppen spør om den hver sin gang. Har prisen vært der hele perioden, trengs bare det første tallet.
const gmsEHusk=new WeakMap;
function gmsE(K,g){
  let M=gmsEHusk.get(K);if(!M)gmsEHusk.set(K,M=new Map);const nk=bsV+g;let e=M.get(nk);if(e===undefined)M.set(nk,e=gmsERegn(K,g));return e;
}
function gmsERegn(K,g){
  const n=K.get(g).length,fra=K.fra?.get(g)??0;if(!K.kon?.has(g)&&'ma'.includes(bsV)){const a=bsV==='m'?Math.min(30,n-1):n-1,d=a-a%Math.max(1,Math.floor(a/30));if(d>0&&n-1-d>fra)return gmsEndring([bsDa(K,g,d),naa(K,g)])}
  else if(!K.kon?.has(g)){const t=bsV==='w'?+dayAt(Math.max(0,Math.min(6,n-1-fra))):bsV==='d'?+dayAt(0):Date.now()-6e4,k=key(t);if(n-1-dgSiden(k)>fra)return gmsEndring([prisBane(K,g,k,mkOkter(g),true)(t),naa(K,g)])}
  return gmsEndring(gmsRekke(K,g));
}
function gmsStrek(L,topp=6,flate=false){
  const E=L.filter(v=>v!==null),lo=Math.min(...E),d=Math.max(...E)-lo||1,x=i=>nf2(i/Math.max(1,L.length-1)*100),y=v=>nf2(100-topp-(v-lo)/d*(100-2*topp));let D='',F='',start=0;
  L.forEach((v,i)=>{if(v===null)return;const ny=i===0||L[i-1]===null;if(ny)start=i;const s=`${x(i)} ${y(v)}`;D+=(ny?'M':'L')+s;F+=(ny?`M${x(i)} 100L`:'L')+s;if(i===L.length-1||L[i+1]===null)F+=`L${x(i)} 100Z`});
  return{svg:`<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${flate?`<path class="f" d="${F}"/>`:''}<path class="c" d="${D}"/></svg>`,slutt:+y(L.at(-1))};
}
/* ---------- Listen ---------- */
const gmsHører=(K,g,hva)=>!fnEr(g)&&!inEr(g)&&catOf(g)!==HIDE&&mkSlag(g)===hva&&(!mkSkjult(g)||eier(g)>0)&&!knBorte(K,g);
// hvem er sant når artisten står under sangen, og sanger er antallet sanger som ligger under en artist.
function gmsRad(K,g,hvem=false,sanger=0){
  const e=gmsE(K,g),n=eier(g),u=knFare(K,g)?'<small class="ned">At risk</small>':hvem&&mxHvem(g)?`<small>${esc(mxHvem(g))}</small>`:n?`<small>${gmsAndel(n)}</small>`:sanger?`<small>${fl(sanger,'song')}</small>`:knTilbake(K,g)?'<small>New owners</small>':førsteDag(K,g)&&ktEgen(K,g)?'<small>New</small>':'';
  return`<button class="gmsr" data-do="${sanger?'mxart':'maksje'}" data-id="${esc(g)}" ${g===aksje&&!gmsKart?'aria-current="true"':''} ${sanger?`aria-expanded="${mxApen.has(g)}"`:''}>${mkIko(g)}<span><b>${esc(mkVis(g))}</b>${sanger?u.replace('</small>',ic('chevron-down')+'</small>'):u}</span><em><b>${ettStor(naa(K,g))}</b>${n&&bsSort.k==='eier'&&!likt(gmsQ)?gmsTjent(K,g):gmsPst(e)}</em></button>`;
}
// Åpner Game Market med g valgt, for andre sider. Kjøper aldri noe. Svarer false når det ikke er på børsen, eller er skjult.
function gmsAapne(g){if(!kurser().has(g)||mkSkjult(g))return false;gmsFire=gmsKart=false;RAMDO.stitil('challenges/market');MDO.maksje(g);return true}
const gmsAnt=n=>{n=+n.toFixed(2);return n>=1e4?mtal(n):n.toLocaleString('en-GB',{minimumFractionDigits:n%1?2:0,maximumFractionDigits:2})},gmsAndel=n=>`${gmsAnt(n)} ${gmsAnt(n)==='1'?'share':'shares'}`;
// Det du har tjent siden du kjøpte, i hele coins. Står i raden når listen er sortert etter Your shares, og ved Worth.
const gmsTjent=(K,g)=>{const t=Math.round(eier(g)*naa(K,g)-kostnad(g));return`<span class="${t>0?'opp':t<0?'ned':''}">${t>0?'+':t<0?'−':''}${Math.abs(t)<1e4?nf(Math.abs(t)):mtal(Math.abs(t))} ${Math.abs(t)===1?'coin':'coins'}</span>`};
// Rekkefølgen i listen. Endringen er den som står i raden, for perioden over grafen. Da er listen én, uten deler, så den øverste er størst av alle.
const GMSSORT={pris:'Highest price',opp:'Biggest rise',ned:'Biggest fall',eier:'Your shares'},gmsSort=G=>bsSort.k==='dag'?bsSort.o>0?'ned':'opp':bsSort.k==='eier'&&G.some(g=>eier(g)>0)?'eier':'pris';
// På Live endres prosentene hvert sekund, så listen ville byttet om på radene ved hver tegning. Der står rekkefølgen et minutt om gangen, og så lenge musa er over den.
function gmsSorter(K,G){
  const k=gmsSort(G),live=bsV==='x'&&(k==='opp'||k==='ned'),nk=[mvis,k,G.length].join('|'),R=gmsRekkef;if(live&&R.nk===nk&&G.every(g=>R.L.includes(g))&&(Date.now()-R.t<6e4&&Date.now()>=R.t||document.querySelector('#gmsi:hover')))return[...R.L];
  const L=gmsSorterNaa(K,G,k);gmsRekkef={nk:live?nk:'',t:Date.now(),L};return[...L];
}
function gmsSorterNaa(K,G,k){
  const v=new Map(G.map(g=>[g,k==='eier'?eier(g)*naa(K,g):k==='pris'?naa(K,g):gmsE(K,g)*(k==='ned'?-1:1)]));return[...G].sort((a,b)=>v.get(b)-v.get(a)||naa(K,b)-naa(K,a));
}
// Søket går gjennom hele markedet, og spill du har, men som ikke er på børsen ennå.
function gmsListe(K,hva=mvis){
  const q=likt(gmsQ),k=gmsQ.toLowerCase().replace(/\s+/g,''),A=[...K.keys()];if(!q){const G=A.filter(g=>gmsHører(K,g,hva)),pr=hva==='p';return(hva==='m'?mxListe(K,gmsSorter(K,G),gmsSort(G)):ktRader(K,gmsSorter(K,G),pr,g=>gmsRad(K,g),gmsSort(G)==='opp'||gmsSort(G)==='ned'))+knNylig(K,g=>mkSlag(g)===hva&&!fnEr(g)&&!inEr(g)&&catOf(g)!==HIDE&&(pr||!mkSkjult(g)))}
  const T=A.filter(g=>[...'tpm'].some(s=>gmsHører(K,g,s))&&!mkSkjult(g)&&(likt(mkVis(g)+' '+mxHvem(g)).includes(q)||k.length>1&&forbokst(mkVis(g)).startsWith(k))).sort((a,b)=>likt(mkVis(b)).startsWith(q)-likt(mkVis(a)).startsWith(q)||naa(K,b)-naa(K,a)),N=T.length>7?[]:ntTreff(ntAlle().filter(e=>!K.has(e.g)),gmsQ).slice(0,8);
  return T.slice(0,40).map(g=>gmsRad(K,g,true)).join('')+N.map(e=>`<button class="gmsr gmsny" data-do="gmsinn" data-id="${esc(e.g)}">${ico(e.g)}<span><b>${esc(vis(e.g))}</b><small>Not on the market yet</small></span>${ic('plus')}</button>`).join('')||'<p class="m">Nothing with that name.</p>';
}
/* ---------- Delene over grafen ---------- */
const GMSPER={x:'Live',d:'Today',w:'Week',m:'Month',a:'All'};
const gmsKnapper=(navn,gjor,L,paa)=>`<div class="ss" role="group" aria-label="${navn}">${L.map(([k,t,mer=''])=>`<button data-do="${gjor}" data-id="${k}" aria-pressed="${k===paa}" ${mer}>${t}</button>`).join('')}</div>`;
function gmsTopp(K,G){
  const ny=førsteDag(K,aksje),A=G.filter(n=>n!==aksje&&!førsteDag(K,n)&&(gmsFire||n!==gmsMed(K))),flere=gmsFire||gmsKart,v=ny&&'wma'.includes(bsV)?'d':bsV;
  return`<div class="gmst">${gmsKnapper('Period','prvis',Object.entries(GMSPER).map(([k,t])=>[k,t,ny&&!flere&&'wma'.includes(k)?sperret(t,'Ready tomorrow'):'']),flere?bsV:v)}${flere?'':blFormValg()}<span class="gmsl"></span>
  ${A.length&&!ny&&!gmsKart?`<span class="kalw gmsw"><button class="bt" data-do="gmsmeny" data-id="med" aria-expanded="${gmsMeny==='med'}">${ic('versus')}Compare</button>${gmsMeny==='med'?`<span class="kal meny lgm" role="group" aria-label="Compare with">${A.map(n=>`<button data-do="gmsmed" data-id="${esc(n)}">${mkIko(n)}<span class="el">${esc(mkVis(n))}</span></button>`).join('')}</span>`:''}</span>`:''}
  <div class="ss ikk" role="group" aria-label="Graphs at once">${[['','square','One graph'],['1','grid-2x2','Four graphs'],['k','layout-dashboard','The whole market']].map(([k,i,t])=>`<button data-do="gmsfire" data-id="${k}" aria-pressed="${k===(gmsKart?'k':gmsFire?'1':'')}" aria-label="${t}" data-tip="${t}">${ic(i)}</button>`).join('')}</div></div>`;
}
const gmsMed=K=>bsMed&&bsMed!==aksje&&K.has(bsMed)&&!førsteDag(K,aksje)&&!knBorte(K,aksje)?bsMed:'';
// To grafer på Live viser den siste timen, og da gjør prosenten over dem det også.
const gmsToEndring=(K,g)=>{if(bsV!=='x')return gmsE(K,g);const V=bsRegn(K,g,bsRom(K,g)).filter(Boolean);return V.length?V.at(-1).c/V[0].o-1:0};
function gmsHode(K){
  const g=aksje,med=gmsMed(K),p=naa(K,g);
  if(med){const F=ulikeFarger([g,med]);return`<div class="gmsh gmsvs">${[g,med].map((n,i)=>`<div><i class="gmsp" style="background:${F[i]}"></i>${mkIko(n)}<h2 class="el">${esc(mkVis(n))}</h2><span class="gmse">${gmsPst(gmsToEndring(K,n))}</span>${i?`<button class="kpl" data-do="gmsmed" data-id="" aria-label="Stop comparing">${ic('x')}</button>`:''}</div>`).join('')}</div>`}
  const e=gmsE(K,g);return`<div class="gmsh">${mkIko(g)}<h2 class="el">${esc(mkVis(g))}${mxHvem(g)?`<small class="el">${esc(mxHvem(g))}</small>`:''}</h2><b class="pris"><span data-pris>${visPris(g,p)}</span></b>${knBorte(K,g)?'':`<span class="bsdd ${gmsLik(e)?'':gmsNed(e)?'ned':'opp'}">${gmsPst(e)}</span>`}</div>`;
}
/* ---------- Fire grafer ---------- */
function gmsRuter(K,G){
  gmsRute=[...new Set(gmsRute.filter(g=>K.has(g)&&!knBorte(K,g)&&omsettes(g)&&(!mkSkjult(g)||eier(g)>0)))].slice(0,4);if(aksje&&!gmsRute.includes(aksje)){if(gmsRute.length<4)gmsRute.unshift(aksje);else gmsRute[0]=aksje}
  for(const g of[...G.filter(g=>ktEgen(K,g)),...G])if(gmsRute.length<4&&!gmsRute.includes(g))gmsRute.push(g);
  return`<div class="gmsf">${gmsRute.map(g=>{const L=gmsRekke(K,g,bsV==='m'||bsV==='a'?4:2),e=gmsEndring(L),s=gmsStrek(L,4,true);return`<button class="gmsg ${gmsNed(e)?'ned':'opp'}" data-do="gmsen" data-id="${esc(g)}" ${g===aksje?'aria-current="true"':''}><span>${mkIko(g)}<b class="el">${esc(mkVis(g))}</b><b>${ettStor(naa(K,g))}</b>${gmsPst(e)}</span><i>${s.svg}<u style="top:${s.slutt}%"></u></i></button>`}).join('')}</div>`;
}
/* ---------- Kjøp og salg ---------- */
// Prosentene gjelder det du kan bruke når du kjøper, og det du eier når du selger.
const gmsSalg=(g,p)=>hnDelv?hnDelv===1?eier(g):Math.floor(eier(g)*hnDelv*1e6)/1e6:hnSalg(g,p);
function gmsKnapp(K,g){
  const p=naa(K,g),U=ubrukt(),har=eier(g),b=hnCoins(),borte=knBorte(K,g),kj=!borte&&b>0&&b<=U+1e-6?hnAndeler(p,b):0,se=borte?0:gmsSalg(g,p);
  return`<div class="gmso"><div><b>${har?gmsAndel(har):'No shares'}</b>${har?`<span class="m">Worth ${ettStor(har*p)}</span>`:''}</div>${har?`<div><b>${gmsTjent(K,g)}</b><span class="m">Since you bought</span></div>`:''}</div><div class="kjs"><button class="bt kjop" data-do="mkjop" ${kj?`aria-label="Buy ${gmsAndel(kj)}"`:sperret('Buy',borte?'It is bankrupt':b>0?'You don’t have that many coins':'Type how many coins')}>Buy${kj?`<small>${gmsAnt(kj)}</small>`:''}</button><button class="bt selg" data-do="mselg" ${se?`aria-label="Sell ${gmsAndel(se)}"`:sperret('Sell',borte?'It is bankrupt':'You don’t own any shares in this one yet')}>Sell${se?`<small>${gmsAnt(se)}</small>`:''}</button></div>`;
}
const gmsBelop=()=>nf(Math.floor(hnCoins()+1e-6));
function gmsHandel(K,g){
  hnG=g;hnVis='c';const U=ubrukt(),kan=U>=1||eier(g)>0,min=hnCoins()<=10;
  return`<div class="gmsb"><div class="gmsm"><button data-do="mant" data-id="-1" aria-label="Fewer coins" ${min?sperret('Fewer coins','Ten coins is the least you can trade'):''}>${ic('minus')}</button><input id="gmsm" class="in" inputmode="numeric" maxlength="13" autocomplete="off" value="${gmsBelop()}" aria-label="Coins"><label for="gmsm">coins</label><button data-do="mant" data-id="1" aria-label="More coins">${ic('plus')}</button></div><div class="vk" role="group" aria-label="Part of what you have">${[[.25,'25%'],[.5,'50%'],[1,'Max']].map(([d,t])=>`<button class="bt" data-do="mdel" data-id="${d}" aria-pressed="${kan&&hnDelv===d}" ${kan?'':'disabled'}>${t}</button>`).join('')}</div><div id="gmsn">${gmsKnapp(K,g)}</div></div>`;
}
/* ---------- Lommeboken ---------- */
function gmsLomme(K,G){
  const o=cnHar(K),u=Math.floor(o.u+1e-6),E=[...new Set(handler().map(h=>h[1]))].filter(g=>eier(g)>0).sort((a,b)=>eier(b)*naa(K,b)-eier(a)*naa(K,a)),opp=G.filter(g=>naa(K,g)>knIgår(K.get(g))).length,rad=(a,b)=>`<div><span>${a}</span><b>${b}</b></div>`;
  return`<span class="kalw gmsw"><button class="bt gmsv" data-do="gmsmeny" data-id="lom" aria-expanded="${gmsMeny==='lom'}">${ic('coins')}<span>To spend</span><b>${mtal(u||0)}</b><i></i><span>In all</span><b>${mtal(o.alt||0)}</b>${ic('chevron-down')}</button>${gmsMeny==='lom'?`<div class="kal gmsx" role="group" aria-label="Your coins">${rad('To spend',mtFl(u))}${rad(o.f>0?'In shares and Company':'In shares',mtFl(Math.max(0,Math.round(o.alt+o.l)-u)))}${o.l?rad('You owe',`−${mtFl(o.l)}`):''}${rad('In all',mtFl(o.alt||0))}${G.length?rad('Going up',`${opp} of ${G.length}`):''}${E.length?`<section>${E.slice(0,14).map(g=>`<button data-do="${fnEr(g)||inEr(g)?'invelg':'maksje'}" data-id="${esc(inEr(g)?g.slice(4):g)}" aria-label="${esc(cnNavn(g))}" data-tip="${esc(`${cnNavn(g)}\n${krAnt(eier(g))}\t${mtFl(eier(g)*naa(K,g))}`)}">${cnIko(g)}</button>`).join('')}</section>`:''}<button class="bt" data-do="mvis" data-id="c">Your coins</button></div>`:''}</span>`;
}
// Når sidene i Arcade står som faner øverst, ligger fanene i markedet på raden under, så de øverste aldri flytter seg.
const gmsNav=()=>sideFaner('Game Market','mvis','pm'.includes(mvis)?'t':mvis,[['t','Market'],['x','Funds'],['f','Company'],['l','Leaderboard'],...(mvis==='c'?[['c','Your coins']]:[])]),gmsOppe=()=>undMeny()&&menyForm()!=='mob',gmsRest=(K,G)=>`<div class="ctl">${gmsLomme(K,G)}</div>`,gmsFaner=(K,G)=>gmsOppe()?gmsNav()+gmsRest(K,G):'',gmsUnder=()=>{if(gmsOppe())return'';const K=kurser();return`<div class="gmsu2">${gmsNav().replace(' data-sidefaner','')}${gmsRest(K,[...K.keys()].filter(g=>gmsHører(K,g,mvis)))}</div>`};
/* ---------- Siden ---------- */
function gmsSide(K,G){
  const pr=mvis==='p',M=[...K.keys()].filter(g=>gmsHører(K,g,mvis));
  return`<div class="gms"><section class="gmsa"><div class="gmsq"><label class="sfl">${ic('search')}<input id="gmsq" class="in" autocomplete="off" spellcheck="false" placeholder="Search the market" aria-label="Search the market" value="${esc(gmsQ)}"></label><button class="bt ikon" data-do="gmsny" aria-label="Add a game" data-tip="Add a game">${ic('plus')}</button><div class="ss" role="group" aria-label="Market">${[['t','Games'],['p','Programs'],['m','Music']].map(([k,t])=>`<button data-do="mvis" data-id="${k}" aria-pressed="${k===mvis}">${t}</button>`).join('')}</div>${M.length>1?`<div class="gmso2" ${gmsQ?'hidden':''}><span class="m">Sort by</span>${sel('gmssort',gmsSort(M),Object.entries(GMSSORT).filter(([k])=>k!=='eier'||M.some(g=>eier(g)>0)),'Sort by')}</div>`:''}</div><div class="gmsi" id="gmsi" data-k="${bsSort.k}">${gmsListe(K)}</div></section>
  <section class="gmsd">${aksje&&gmsKart?gmsTopp(K,G)+gmkKart(K,M):aksje?`${gmsTopp(K,G)}${gmsFire?gmsRuter(K,G):gmsHode(K)+knLinje(K,aksje)+`<div id="bsfelt">${bsFelt(K,aksje)}</div>`}${gmsFire?'':lvEiere(K,aksje)}${gmsHandel(K,aksje)}<div class="gmsu">${autoKnapp()}${bnkKnapp()}</div>`:mvis==='m'?mxTom():tomSide('coins','No prices yet',pr?'Prices appear when you have used a program or a website.':'Prices appear when you have played.',pr?'':seSpill)}</section></div>`;
}
/* ---------- Kjøp og salg med et trykk i grafen ---------- */
// Under prisen nå kjøper du når den faller dit. Over selger du når den stiger dit. Det er de samme reglene som i Automatic.
function gmsLinjer(){
  blStaa();gmkLegg();const E=document.querySelector('.gmsd :is(#bsg,#bll):not(.to)'),ny=gmsPek&&E!==gmsAkse?.E;if(!E)return void(gmsAkse=gmsPek=null);const[A,Y]=E.dataset.akse.split(',').slice(-2).map(Number);gmsAkse={E,A,Y,y:p=>100-(p-A)/(Y-A)*100};
  for(const e of E.querySelectorAll('.hpk[data-p]')){const y=gmsAkse.y(+e.dataset.p);e.style.top=nf2(y)+'%';e.hidden=y<0||y>100}
  if(bsV==='x'){const b=document.querySelector('.gmsh>.bsdd');if(b){const v=gmsE(kurser(),aksje);const f=gmsNed(v)?'ned':'opp',s=b.firstElementChild,t=gmsPstT(v);if(s.textContent!==t)s.textContent=t;if(s.className!==f){s.className=f;b.className='bsdd '+f}}}
  if(!knBorte(kurser(),aksje))for(const[s,o]of[['k',kjopved()[aksje]],['s',selgved()[aksje]]]){
    let e=E.querySelector(`.gmsj[data-s="${s}"]`);if(!o||o.av||s==='s'&&!(eier(aksje)>0)){e?.remove();continue}
    if(!e){E.insertAdjacentHTML('beforeend',`<div class="gmsj ${s}" data-s="${s}"><span><b></b><button data-do="gmsbort" data-id="${s}" aria-label="Remove">${ic('x')}</button></span></div>`);e=E.lastElementChild}
    const p=gmsDra?.s===s?gmsDra.p:o.p,y=gmsAkse.y(p);e.style.top=nf2(y)+'%';e.hidden=y<-3||y>103;e.querySelector('b').textContent=gmsTekst(s,o,p);
  }
  // Grafen er tegnet på nytt mens musa sto stille på den. Prisen du peker på, blir stående.
  if(ny){const{clientX,clientY}=gmsPek,target=document.elementFromPoint(clientX,clientY);if(target)gmsVink({target,clientX,clientY})}
}
const gmsTekst=(s,o,p)=>s==='k'?`Buy ${krMengde(o)} at ${gmsP(p)}`:`Sell ${o.n?krAnt(o.n):'all'} at ${gmsP(p)}`,gmsP=p=>nf(p,p<1e3?2:0);
const gmsY=e=>{const r=gmsAkse.E.getBoundingClientRect(),d=1-(e.clientY-r.top)/r.height;return{r,d,x:(e.clientX-r.left)/r.width,p:gmsRund(gmsAkse.A+d*(gmsAkse.Y-gmsAkse.A))}},gmsRund=p=>Math.max(.01,p<100?nf2(p):Math.round(p*10)/10);
// Hva et trykk ved denne prisen gjør: kjøp under, salg over når du eier noe.
const gmsSlag=p=>{const K=kurser(),n=naa(K,aksje);return knBorte(K,aksje)?'':p<n?'k':p>n&&eier(aksje)>0?'s':''};
function gmsVink(e){
  const L=gmsAkse?.E.isConnected&&gmsAkse.E,f=L&&L.querySelector('.gmsc');if(!L)return;const inne=e&&e.pointerType!=='touch'&&!gmsDra&&!demo&&L.contains(e.target)&&!e.target.closest('.gmsj'),q=inne&&gmsY(e),s=q&&q.d>=0&&q.d<=1&&q.x<=1?gmsSlag(q.p):'';gmsPek=s?{clientX:e.clientX,clientY:e.clientY}:null;if(!s)return void f?.remove();
  const h=f||L.appendChild(Object.assign(document.createElement('div'),{innerHTML:'<b></b>'}));h.className='gmsc '+s;h.style.top=nf2(100-q.d*100)+'%';h.firstChild.textContent=`${s==='k'?'Buy':'Sell'} at ${gmsP(q.p)}`;
}
function gmsSett(s,g,p,flytt){
  const nå=Date.now(),felt=s==='k'?'kjopved':'selgved',før=store[felt]?.[g],sist=store.autosist?.[g],n=s==='k'?Math.max(1,Math.floor(hnCoins())):gmsSalg(g,naa(kurser(),g));
  const o=flytt?{...før,p,t:nå}:s==='k'?{p,n,e:'c',t:nå}:{p,opp:true,t:nå,...(n<eier(g)-1e-9&&n>0?{n}:{})};delete o.av;store[felt]={...store[felt],[g]:o};if(store.autosist)delete store.autosist[g];if(loaded)save();
  undone=()=>{if(før)store[felt]={...store[felt],[g]:før};else autoFjern(felt,g);if(sist)store.autosist={...store.autosist,[g]:sist};if(loaded)save()};draw();say(gmsTekst(s,o,p)+'.',true);
}
document.addEventListener('pointermove',e=>{
  if(gmsDra){if(!(e.buttons&1)){gmsDra=null;return gmsLinjer()}const{s}=gmsDra,n=naa(kurser(),aksje),p=gmsY(e).p;gmsDra.p=s==='k'?Math.min(p,gmsRund(n*.999)):Math.max(p,gmsRund(n*1.001));gmsDra.flyttet=true;return gmsLinjer()}
  if(gmsPaa())gmsVink(e);
});
document.addEventListener('pointerdown',e=>{const l=e.target.closest?.('.gmsj');if(!l||e.button||e.target.closest('button')||!gmsAkse)return;e.preventDefault();const s=l.dataset.s;gmsVink();gmsDra={s,p:(s==='k'?kjopved():selgved())[aksje].p}});
addEventListener('pointerup',()=>{if(!gmsDra)return;const{s,p,flyttet}=gmsDra;gmsDra=null;if(flyttet)gmsSett(s,aksje,p,true);else gmsLinjer()});addEventListener('pointercancel',()=>{if(gmsDra){gmsDra=null;gmsLinjer()}});
document.addEventListener('click',e=>{
  if(gmsMeny&&e.target.isConnected&&!e.target.closest('.gmsw')){gmsMeny='';draw();return}
  if(!gmsPaa()||!gmsAkse?.E.contains(e.target)||e.target.closest('.gmsj'))return;const q=gmsY(e),s=q.d>=0&&q.d<=1&&q.x>=0&&q.x<=1?gmsSlag(q.p):'';if(!s)return;
  if(demo)return say('This is only sample data.');if(s==='k'&&!(hnCoins()>=1))return say('Type how many coins first.');if(s==='k'&&hnCoins()>ubrukt()+1e-6)return say('You don’t have that many coins.');gmsSett(s,aksje,q.p);
});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&gmsMeny){e.stopImmediatePropagation();const m=gmsMeny;gmsMeny='';draw();document.querySelector(`[data-do=gmsmeny][data-id=${m}]`)?.focus()}else if(e.key==='Escape'&&e.target.id==='gmsq'&&gmsQ){e.stopImmediatePropagation();gmsQ=e.target.value='';$('gmsi').innerHTML=gmsListe(kurser());settArtister();settAlbum()}});
// Pil ned og opp blar i listen, og Enter i søket velger det øverste treffet. Ingen tast her kjøper eller selger.
document.addEventListener('keydown',e=>{
  const s=e.target.id==='gmsq',r=e.target.closest?.('#gmsi .gmsr'),d={ArrowDown:1,ArrowUp:-1}[e.key];if(!s&&!r||!gmsPaa()||e.ctrlKey||e.altKey||e.metaKey||e.shiftKey||e.isComposing||!d&&!(s&&e.key==='Enter'))return;
  const L=[...document.querySelectorAll('#gmsi .gmsr:not(.gmsny)')],g=(d?L[s?d>0?0:-1:L.indexOf(r)+d]:likt(gmsQ)?L[0]:null)?.dataset.id;e.preventDefault();if(!g)return d<0&&!s?$('gmsq').focus():undefined;
  if(g!==aksje)MDO.maksje(g);if(d){const n=document.querySelector(`#gmsi .gmsr[data-id="${CSS.escape(g)}"]`);n?.focus({preventScroll:true});n?.scrollIntoView({block:'nearest'})}else $('gmsq').focus();
});
document.addEventListener('change',e=>{if(e.target.id!=='gmssort')return;const k=e.target.value;bsSort=k==='opp'||k==='ned'?{k:'dag',o:k==='ned'?1:-1}:{k,o:-1};bsHusk('prissort',JSON.stringify(bsSort));gmsRekkef.nk='';gmsBytt(()=>{draw();$('gmsi').scrollTop=0});$('gmssort')?.focus({preventScroll:true})});
// Velger du en annen rekkefølge, glir radene du ser, til den nye plassen sin, som i Library (glFlytt i bevegelse.js).
function gmsBytt(tegn){
  const les=()=>[...document.querySelectorAll('#gmsi>.gmsr')].map(e=>[e.dataset.id,e.getBoundingClientRect().top,e]),F=glRolig()?null:new Map(les());tegn();if(!F)return;const m=innerHeight/2;
  for(const[g,y,e]of les()){const d=F.has(g)?F.get(g)-y:0;const B=e.ariaCurrent?{}:{background:'var(--card)'};if(Math.abs(d)>=1&&(y<innerHeight||F.get(g)<innerHeight))glSpill(e,[{translate:`0 ${Math.max(-m,Math.min(m,d))}px`,...B},{translate:'0 0',...B}],{duration:300,easing:GLSTOR})}
}
document.addEventListener('input',e=>{const i=e.target;
  if(i.id==='gmsq'){gmsQ=i.value;$('gmsi').innerHTML=medBuf(()=>gmsListe(kurser()));settArtister();settAlbum();$('gmsi').scrollTop=0;const o=document.querySelector('.gmso2');if(o)o.hidden=!!gmsQ}
  if(i.id==='gmsm'){hnDelv=0;hnC=Math.min(1e12,+i.value.replace(/\D/g,'')||0);const t=hnC?nf(hnC):'';if(i.value!==t){const bak=i.value.length-i.selectionEnd;i.value=t;i.setSelectionRange(Math.max(0,t.length-bak),Math.max(0,t.length-bak))}for(const b of document.querySelectorAll('.gmsb [data-do=mdel]'))b.setAttribute('aria-pressed','false');$('gmsn').innerHTML=gmsKnapp(kurser(),hnG)}});
addEventListener('hashchange',()=>{gmsMeny='';gmsDra=null});
// Velges et spill mens fire grafer vises, tar det plassen til det som var valgt. Fra kartet åpnes grafen til spillet.
function gmsValgt(g){if(gmsKart){gmsKart=false;bsHusk('fire','0')}if(gmsFire&&!gmsRute.includes(g)){const i=gmsRute.indexOf(aksje);if(i>=0)gmsRute[i]=g}}
const GMSDO={mxart:g=>mxArt(g),ktalle:()=>{ktAlle=!ktAlle;draw()},gmsmeny:k=>{gmsMeny=gmsMeny===k?'':k;draw();if(gmsMeny&&gmsMeny!=='lom')document.querySelector('.gmsw .kal button')?.focus({preventScroll:true})},
  gmsmed:g=>{bsMed=g;bsLik=true;gmsMeny='';if(g)gmsFire=false;draw()},gmsfire:k=>{gmsFire=k==='1';gmsKart=k==='k';bsHusk('fire',k||'0');draw()},gmsen:g=>{gmsFire=false;bsMed='';bsHusk('fire','0');MDO.maksje(g)},
  gmsny:()=>NTDO.ntapne(),
  gmsinn:g=>{ntVelg(ntAlle().filter(e=>e.g===g));ntNoter([g]);if(loaded)save();gmsQ='';MDO.maksje(g);ntSagt(g)},
  gmsbort:s=>{const felt=s==='k'?'kjopved':'selgved',g=aksje,o=store[felt]?.[g];if(!o)return;autoFjern(felt,g);if(loaded)save();draw();undone=()=>{store[felt]={...store[felt],[g]:o};if(loaded)save()};say('Removed.',true)}};
/* Velger du et annet spill, former grafen seg om til den nye kursen, prisen følger enden av linjen, og det valgte feltet glir til raden (an-aksje). Fra én graf til fire krymper den store til sin plass, og de andre kommer fram ved siden av (an-fire). Mathias valgte A for begge 2.1.2027. */
// k er alt som bestemmer hva grafen viser, lest av det som står på siden, for valget er alt byttet når siden tegnes. a er spillet. Er k likt, er siden bare tegnet på nytt, og da går det videre derfra. E er det som kan være i bevegelse, alltid i den samme rekkefølgen.
function gmsgDel(){
  const n=page==='challenges'&&$('gmsi');if(!n)return null;const s=n.closest('.gms'),g=s.querySelector('#bsfelt>.bsg'),j=g?.matches('.blj')?g:null,l=j?.querySelector('.bsl'),c=j?.querySelector('path.c'),f=j?.querySelector('.blf'),h=s.querySelector('.gmsh:not(.glut,.gmsvs)'),b=l?.querySelector('b'),i=l?.querySelector('i'),V=glAlle('.gmsf>.gmsg',s);
  return{n,g,l,c,f,h,b,i,V,a:s.querySelector('.gmsh h2,.gmsg[aria-current] .el')?.textContent,v:n.querySelector('.gmsr[aria-current]'),k:glAlle('.gmsh:not(.glut) h2,.gmsg .el,.gmst [aria-pressed=true]',s).map(e=>e.ariaLabel||e.textContent).join('|'),T:j?glAlle('.gl em,:scope>:is(.hpk,.lvans,.cnpr)',j):[],get E(){return[c,f,l,b,i,h,...V,...V.map(e=>e.firstElementChild),...this.T]}};
}
const gmsgFor=()=>{
  const x=gmsgDel();if(!x)return null;const p=x.n.querySelector(':scope>.glplate'),r=x.g?.getBoundingClientRect(),S=(e,n)=>e&&getComputedStyle(e)[n],{E}=x;
  return{...x,E,r,p:(p||x.v)?.getBoundingClientRect(),pG:p?glGaar(p):[],y:x.l&&(x.l.getBoundingClientRect().top-r.top)/r.height,d:x.c&&cmkuNaa(x.c),hr:x.h?.getBoundingClientRect(),o:S(x.h,'opacity'),farge:[S(x.c,'stroke'),S(x.f,'fill'),S(x.b,'backgroundColor'),S(x.i,'backgroundColor')],G:E.map(e=>e?glGaar(e):[])};
};
// Fargen på flaten er låst i stil.css. Mens den går fra grønn til rød, tas den fra --glf.
const gmsgFlate=(e,spill)=>{e.classList.add('glflate');spill(e);const ut=()=>e.classList.remove('glflate');Promise.all(e.getAnimations().map(a=>a.finished)).then(ut,()=>{})};
function gmsgGli(F){
  const N=F&&gmsgDel();if(!N||N.n===F.n)return;const R=e=>e.getBoundingClientRect(),v=N.v,rv=v&&R(v),o=R(N.n);
  if(N.k===F.k){
    if(v&&F.pG.length)sttPlate(N.n,v,rv,o,p=>glVidere(p,F.pG));
    N.E.forEach((e,i)=>{const G=e&&F.G[i]||[];if(!G.length)return;if(e===N.f&&G.some(g=>g[0].some(k=>'--glf'in k)))gmsgFlate(e,e=>glVidere(e,G));else glVidere(e,G)});return}
  if(!glFersk())return;
  // Alt måles før noe flyttes.
  const T={duration:420,easing:GLSTOR},S=(e,n)=>getComputedStyle(e)[n],bytt=N.a!==F.a,y=rv&&F.p?F.p.top-rv.top:0,ned=y>0?-1:1,m=innerHeight/2,r=N.g&&R(N.g),Q=N.V.map(R);
  const d=bytt&&N.c&&F.c&&N.c.getAttribute('d'),[a,b]=d?[F.d,d].map(x=>cmkuFin(x)):[],form=a&&b,til=form&&[S(N.c,'stroke'),S(N.f,'fill'),S(N.b,'backgroundColor'),S(N.i,'backgroundColor')],yl=form&&(F.y-(R(N.l).top-r.top)/r.height)*r.height,O=form?N.T.map(e=>S(e,'opacity')):[];
  if(bytt&&rv?.width&&F.p?.width&&Math.abs(y)>1)sttPlate(N.n,v,rv,o,p=>glSpill(p,[{translate:`0 ${Math.max(-m,Math.min(m,y))}px`},{translate:'0 0'}],{duration:320,easing:GLSTOR}));
  // Navnet og prisen byttes i den retningen du flyttet deg i listen.
  if(bytt&&N.h&&F.h){const k=F.h;for(const e of glAlle('[data-pris]',k))e.removeAttribute('data-pris');k.style.cssText=`position:fixed;margin:0;box-sizing:border-box;left:${F.hr.left}px;top:${F.hr.top}px;width:${F.hr.width}px;height:${F.hr.height}px`;
    glUt(k,N.h.parentElement,{k:[{opacity:F.o,transform:'none'},{opacity:0,transform:`translateY(${-10*ned}px)`}],tid:110});glSpill(N.h,[{opacity:0,transform:`translateY(${10*ned}px)`},{opacity:1,transform:'none'}],{duration:260,delay:110,fill:'backwards'})}
  if(form){
    glSpill(N.c,[{d:a,stroke:F.farge[0]},{d:b,stroke:til[0]}],T);gmsgFlate(N.f,e=>glSpill(e,[{d:cmkuFin(F.d,true),'--glf':F.farge[1]},{d:cmkuFin(d,true),'--glf':til[1]}],T));
    glSpill(N.l,[{translate:`0 ${yl}px`},{translate:'0 0'}],T);[N.b,N.i].forEach((e,i)=>glSpill(e,[{backgroundColor:F.farge[i+2]},{backgroundColor:til[i+2]}],T));
    N.T.forEach((e,i)=>glSpill(e,[{opacity:0},{opacity:0,offset:.5},{opacity:O[i]}],{duration:420,easing:'linear'}));
  }
  if(N.V.length&&!F.V.length&&F.r?.width)N.V.forEach((e,i)=>{
    const q=Q[i],z={position:'relative',zIndex:3,background:'var(--card)',transformOrigin:'0 0'};if(!e.ariaCurrent)return glSpill(e,[{opacity:0,transform:'scale(.94)'},{opacity:0,transform:'scale(.94)',offset:.45},{opacity:1,transform:'none'}],T);
    glSpill(e,[{transform:`translate(${F.r.left-q.left}px,${F.r.top-q.top}px) scale(${F.r.width/q.width},${F.r.height/q.height})`,...z},{transform:'none',...z}],T);glSpill(e.firstElementChild,[{opacity:0},{opacity:0,offset:.3},{opacity:1}],T);
  });
}
