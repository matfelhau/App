/* Library: hele siden. Festede spill, søk, plass på diskene, kort eller liste, og egne deler for ferdige, skjulte og avinstallerte spill. Settes inn foran start.js av build.py. */
// store.festet=[navn uten tegn], i den rekkefølgen de står.
let bsok='',btopp='',bform='kort',festDrar='';try{const f=localStorage.getItem('altmulig-bibform');if(['liste','vegg','aar'].includes(f))bform=f}catch{}
const hørerTil=(L,x)=>{const N=navnene(x);return L.findIndex(n=>N.includes(n))},festPlass=x=>hørerTil(store.festet||[],x);
function fest(x,foran=''){
  const N=navnene(x),L=(store.festet||[]).filter(n=>!N.includes(n)),i=foran?L.indexOf(foran):-1;L.splice(i<0?L.length:i,0,fastNavn(x));store.festet=L;save();draw();
}
function losne(x){const gml=store.festet||[],N=navnene(x);store.festet=gml.filter(n=>!N.includes(n));undone=tilFør({festet:gml});save();draw();say(`${visX(x)} is no longer pinned.`,true)}
// Når et spill ble sett på PC-en første gang: {'Steam:730':[tid, navn]}. Alt som ligger der første gang, er ikke nytt.
let SETT=null;try{const o=JSON.parse(localStorage.getItem('altmulig-sett'));if(o&&typeof o==='object'&&!Array.isArray(o))SETT=Object.fromEntries(Object.entries(o).filter(([,v])=>Array.isArray(v)&&Number.isFinite(v[0])&&typeof v[1]==='string'))}catch{}
function huskSett(){
  const L=BIB.filter(e=>e.s==='ok');if(demo||!L.length)return;const første=!SETT,før=JSON.stringify(SETT);SETT||={};
  for(const e of L){const k=e.b+':'+e.id;SETT[k]=[has(SETT,k)?SETT[k][0]:første?0:Date.now(),e.n]}
  const ny=JSON.stringify(SETT);if(ny!==før)try{localStorage.setItem('altmulig-sett',ny)}catch{}
}
const erNy=x=>x.s==='ok'&&x.min<1&&!!SETT&&x.k.some(e=>{const t=SETT[e.b+':'+e.id]?.[0];return t>0&&Date.now()-t<14*864e5});
// Id-en i Steam for et spill som ikke ligger på PC-en nå. Er det avinstallert, huskes id-en fra den gangen det lå der.
function steamId(x){
  if(x.sa)return x.sa;if(nettSp(x.n))return'';const e=x.k.find(e=>e.b==='Steam');if(e)return e.s==='borte'?e.id:'';if(!SETT||x.s==='ok')return'';
  const N=navnene(x),k=Object.keys(SETT).find(k=>k.startsWith('Steam:')&&N.includes(likt(SETT[k][1]))),id=k?k.slice(6):'';return BUTIKK.Steam.test(id)&&!BIB.some(e=>e.b==='Steam'&&e.id===id&&e.s!=='borte')?id:'';
}
const gbTekst=g=>g<1?'Under 1 GB':`${nf(g)} GB`;
// Én stripe for alle spillene, øverst i Storage. Diskene står under den der.
function plassFelt(I){
  const G=I.filter(x=>x.gb>0).sort((a,b)=>b.gb-a.gb),V=G.length>5?G.slice(0,4):G,r=add(G.slice(V.length).map(x=>x.gb)),ulik=ulikeFarger(V.map(sideFor)),D=[...V.map((x,i)=>[visX(x),x.gb,ulik[i]]),...(r?[[`${G.length-V.length} others`,r,'var(--ga)']]:[])];
  return D.length<2?'':`<div class="bpl"><div class="bst" aria-hidden="true">${D.map(d=>`<i style="flex:${d[1]};background:${d[2]}"></i>`).join('')}</div><div class="bsf">${D.map(d=>`<span><i style="background:${d[2]}"></i><span class="el">${esc(d[0])}</span><span class="m">${gbTekst(d[1])}</span></span>`).join('')}</div></div>`;
}
const butikkNavn=x=>x.v?.b?`<button class="btk" data-do="ibutikk" data-id="${esc(x.id)}" title="Open ${esc(x.v.b==='Steam'?visX(x)+' in Steam':x.v.b)}">${x.v.b}</button>`:'';
const sistTekst=x=>x.sist?spillDag(x):x.min>=1?'Before MAYA':'Never played';
/* Bytter du mellom List og Grid, glir hvert spill fra raden sin til ruten sin og vokser til plassen, og navnene kommer til slutt. Tilbake går det samme vei (Mathias valgte A 2.1.2027, an-bibform). */
// Ett spill kan stå flere steder på siden, så nøkkelen er spillet og hvilken gang det kommer.
const bibfAlle=()=>{const N=new Map;return glAlle('#view .bib :is(.blr,.spk)[data-spill]').map(e=>{const n=N.get(e.dataset.spill)||0;N.set(e.dataset.spill,n+1);return[e.dataset.spill+'#'+n,e]})},bibfBilde=e=>e.querySelector(':scope>:is(.osb,.app)'),bibfTekst=e=>e.matches('.blr')?[...e.children].filter(x=>!x.matches('.app,.glut')):[bibfBilde(e)?.nextElementSibling].filter(Boolean);
// Kopien av bildet på vei tilbake til raden ligger i raden. Den er samme element når siden tegnes på nytt, så den går bare videre.
const bibfFor=()=>{const L=bibfAlle();if(!L.length)return null;const gaar=document.querySelector('#view .bib').getAnimations({subtree:true}).some(a=>a.id==='glid');return{liste:L[0][1].matches('.blr'),M:new Map(L.map(([k,e])=>{const b=bibfBilde(e),ut=gaar&&e.querySelector(':scope>.glut');return[k,b&&{e,b,r:(ut||b).getBoundingClientRect(),ut,G:gaar?glGaar(b):[],T:gaar?bibfTekst(e).map(glGaar):[]}]}))}};
// Svarer med spillene den har tatt seg av. De skal ikke også tone inn som nye.
function bibfGli(F){
  const tatt=new Set,L=bibfAlle();if(!F||!L.length)return tatt;const liste=L[0][1].matches('.blr'),P=[],T={duration:440,easing:GLSTOR},inn=p=>[[{opacity:0},{opacity:0,offset:p},{opacity:1}],{duration:440}];
  if(liste===F.liste){for(const[k,e]of L){const f=F.M.get(k);if(!f||f.e===e)continue;if(f.ut)e.append(f.ut);glVidere(bibfBilde(e),f.G);bibfTekst(e).forEach((x,i)=>f.T[i]&&glVidere(x,f.T[i]))}return tatt}
  if(!glFersk())return tatt;
  for(const[k,e]of L){const f=F.M.get(k),b=bibfBilde(e);if(!f||!b)continue;tatt.add(e);const r=b.getBoundingClientRect();if(r.width&&f.r.width&&(glSynlig(r)||glSynlig(f.r)))P.push([e,b,f,r,liste&&e.getBoundingClientRect()])}
  for(const[e,b,f,r,o]of P){
    for(const x of bibfTekst(e))glSpill(x,...inn(.5));
    if(!liste){const z={transformOrigin:'0 0',zIndex:4};glSpill(b,[{transform:`translate(${f.r.left-r.left}px,${f.r.top-r.top}px) scale(${f.r.width/r.width})`,...z},{transform:'none',...z}],T);continue}
    // Raden har bare et lite ikon, så en kopi av det store bildet krymper dit og går over i ikonet.
    const k=f.b.cloneNode(true),B=f.b.offsetWidth||f.r.width,H=f.b.offsetHeight||f.r.height,s=r.width/B,x=f.r.left-o.left,y=f.r.top-o.top;for(const q of[...k.children])if(!q.matches('.bi'))q.remove();
    k.classList.add('bibfk');k.style.cssText=`width:${B}px;height:${H}px`;glUt(k,e,{k:[{transform:`translate(${x}px,${y}px) scale(${f.r.width/B})`},{transform:`translate(${r.left-o.left}px,${r.top-o.top+(r.height-H*s)/2}px) scale(${s})`}],tid:440,easing:GLSTOR});
    glSpill(e.lastElementChild,[{opacity:1},{opacity:1,offset:.6},{opacity:0}],{duration:440,easing:'linear',fill:'forwards'});glSpill(b,[{opacity:0},{opacity:0,offset:.6},{opacity:1}],{duration:440,easing:'linear'});
  }
  return tatt;
}
const bibRute=(L,o={})=>bform==='liste'?`<div class="bli">${bkHode()}${L.map(x=>spillRad(x,o.knapp?.(x),o.spilt!==false)).join('')}</div>`:osRute(L,o);
const bibDel=(t,m='',i='')=>`<h3 class="bgr">${i&&ic(i)}${t}${m?`<span class="m">${m}</span>`:''}</h3>`;
const skjulteSpill=()=>{const B=bibliotek(),S=new Map;for(const n of store.skjulte||[]){const x=medNavn(n,B);if(!S.has(x.id))S.set(x.id,{x,n})}return[...S.values()]};
// Har du mange hundre spill, tegnes de første med en gang og resten når du ruller, så søket, filteret og panelet svarer like fort.
const BIBMER=200;let bibAnt=BIBMER,bibRest=null,bibSe=null;
function bibLegg(){
  const e=$('bibmere'),r=bibRest;if(!e||!r||page!=='spill'||sideNavn)return;const m=document.createElement('template'),N=r.L.slice(bibAnt,bibAnt+BIBMER);bibAnt+=BIBMER;
  m.innerHTML=medBuf(()=>(r.skj?medSkjulte:f=>f())(()=>bibRute(N,r.o)));const ny=[...m.content.firstElementChild.children];for(const t of m.content.querySelectorAll('[data-tip]')){t.dataset.tip=skjulTips(t.dataset.tip);if(t.dataset.eget===undefined)t.setAttribute('aria-label',t.dataset.tip)}
  e.previousElementSibling.append(...ny);if(bibAnt>=r.L.length)e.remove();else{bibSe?.unobserve(e);bibSe?.observe(e)}
}
function bibEtter(){bibSe?.disconnect();bibSe=null;const e=$('bibmere');if(!e)return;const r=faRuller();bibSe=new IntersectionObserver(E=>{if(E.some(x=>x.isIntersecting))bibLegg()},{root:r===document.scrollingElement?null:r,rootMargin:'1000000px 0px 1400px'});bibSe.observe(e)}
function bibside(){
  const A=synlige(),I=A.filter(x=>x.s==='ok'),IP=I.filter(x=>!x.k.length||x.k.some(e=>!e.u)),SK=skjulteSpill();if(bvalg!=='skjult'||!SK.length)bvalg='inst';bfRammer();osRammer();osLiFinn();prSum(A);if(bfV.type||bfV.utv)omAlle();hentEide();
  const skj=bvalg==='skjult',L=skj?SK.map(s=>s.x):A,q=likt(bsok),filt=!skj&&!!bfAntall(),nye=x=>bsort==='sist'&&erNy(x),forsl=!skj&&bfForslag(bsok).length,S=[...L].sort((a,b)=>nye(b)-nye(a)||BIBSORT[bsort](a,b)).filter(x=>(!q||navnene(x).some(n=>n.includes(q)))&&(!filt||bfTreff(x)));
  // «cs2» og et navn med en skrivefeil finner også spillet, som i søket øverst.
  if(q&&!S.length){const t=bsok.trim().toLowerCase(),k=t.replace(/\s+/g,''),A=L.filter(x=>!filt||bfTreff(x)).sort(BIBSORT[bsort]);let T=k.length>1?A.filter(x=>forbokst(x.n).startsWith(k)):[];if(!T.length&&!forsl)T=A.filter(x=>nesten(t,x.n));S.push(...T)}
  // Passer det du skriver bare til et forslag, blir spillene stående til du har valgt.
  if(q&&!S.length&&forsl)S.push(...[...L].sort(BIBSORT[bsort]).filter(x=>!filt||bfTreff(x)));
  bkVist=false;let BIBVIS=30;
  const vegg=['vegg','aar'].includes(bform)&&!skj,grp=skj||q?'':bgNaa(),T=osToppen(I),px=!vegg&&bpan?finnSpill(bpan):null,lukket=!T.length;if(bpan&&!px&&!vegg)bpan='';const gb=add(IP.map(x=>x.gb)),ukjent=IP.some(x=>!x.gb),spilt=A.some(x=>x.min>=1);VIST=new Map([...A,...SK.map(s=>s.x)].map(x=>[x.id,x]));
  const under=L.length?`${skj?fl(L.length,'hidden game'):IP.length?fl(IP.length,'installed game'):fl(L.length,'game')}`:henterSpill()?'Looking for your games':'Every game in one place',topp=lukket||osRegel==='week'?'':osTopp(T);
  // Delene: festet, gruppene eller resten, ferdige og avinstallerte. Ved søk og filter er alt samlet.
  const F=synligFerdig().map(f=>likt(f.n)),hele=q||skj||filt,delt=!hele&&(!grp||grp==='hyller'),P=!hele?S.filter(x=>festPlass(x)>=0).sort((a,b)=>festPlass(a)-festPlass(b)):[],borte=x=>x.s==='ikke'||x.s==='borte',HY=grp==='hyller'?hyller().map(h=>[h,S.filter(x=>hyPaa(h,x))]).filter(g=>g[1].length||!filt):[],paaH=x=>HY.some(g=>g[1].includes(x)),
    U=!hele?S.filter(x=>!P.includes(x)&&!paaH(x)&&borte(x)):[],E=delt?S.filter(x=>!P.includes(x)&&!paaH(x)&&!U.includes(x)&&hørerTil(F,x)>=0):[],R=S.filter(x=>!P.includes(x)&&!U.includes(x)&&!E.includes(x)&&!paaH(x)),TI=btid&&!skj&&!q&&!vegg?btDel(S):null,TU=TI&&!filt?TI.R.filter(borte):[],TR=TI?TI.R.filter(x=>!TU.includes(x)):[],GR=grp&&grp!=='hyller'?bgGrupper(R):[],/* Spillet som er i gang, tar to plasser. */plass=L=>L.length+L.filter(osLive).length,iRad=osTell(hele||TI?null:[plass(P),plass(E),...HY.map(g=>plass(g[1])),...(GR.length?GR.map(g=>plass(g[1])):[R.length>30&&!alleBib?0:plass(R)])]),_=BIBVIS=bform==='liste'?30:Math.ceil(30/iRad)*iRad,vis=R.slice(0,alleBib||hele?bibAnt=Math.max(bibAnt,Math.ceil((R.findIndex(x=>x.id===bpan)+1)/BIBMER)*BIBMER):BIBVIS),t=add(U.map(x=>x.min)),hit=`<div class="festhit fhr" data-festhit>${ic('pin')}Drop here to pin it first</div>`,
    knapp=skj?x=>`<button class="bt spb" data-do="bvis" data-id="${esc(SK.find(s=>s.x.id===x.id).n)}">Show again</button>`:null,HF=!hele&&grp!=='hyller'&&hyller().length>0,hdel=(t,L,sum=add(L.map(x=>x.min)),o={knapp,spilt},R=L,etter='')=>{const f=!hele&&bdLukket(t),m=`${fl(L.length,'game')}${sum>=60?`, ${heleTimer(sum)}`:''}`;return(hele?bibDel(t,m):`<h3 class="bgr">${bdKnapp(t,t,m,f)}</h3>`)+(f?'':bibRute(R,o)+etter)};
  bibRest=(alleBib||hele)&&!TI&&!GR.length&&!vegg&&R.length>vis.length?{L:R,o:{knapp,spilt},skj}:null;queueMicrotask(bibEtter);
  // Pilene i panelet går gjennom alle, også de som ikke er tegnet ennå.
  bpRekke=[...new Set(TI?[...TI.B,...(alleBib?TR:TR.slice(0,BIBVIS)),...TU].map(x=>x.id):[...P,...HY.flatMap(g=>g[1]),...(GR.length?GR.flatMap(g=>g[1]):bibRest?R:vis),...E,...U].map(x=>x.id))];
  const ruter=(skj?medSkjulte:f=>f())(()=>!S.length?filt||q?filt?bfTomt(A):tomSide('search',`No games match “${esc(bsok.trim())}”`,'Try a shorter word.'):henterSpill()?graaKort():own&&store.off&&!child?tomSide('pause','Tracking is off','','<button class="bt bk" data-do="btell">Start tracking</button>'):own&&child&&!bibKlar?tomSide('search','Still looking for your games','','<button class="bt" data-do="bmangler">Add a game</button>'):tomSide('gamepad-2','No games found yet','They show up when you install or play them.','<button class="bt bk" data-do="bmangler">Add a game</button>'):
    TI?`${TI.B.length?hdel(`Played ${btOrd()}`,TI.B,TI.sum):empty(`Nothing played ${btOrd()} yet.`)}${TR.length?hdel(`Not played ${btOrd()}`,TR,0,{lite:true,spilt:bform==='liste'&&spilt},alleBib?TR:TR.slice(0,BIBVIS),TR.length>BIBVIS?`<button class="bt flere" data-do="allebib">${alleBib?'Show fewer':`Show all ${TR.length} games`}</button>`:''):''}${TU.length?`<h3 class="bgr">${bdKnapp('borte',BDEL.borte,fl(TU.length,'game'),bdSett().f.includes('borte'))}</h3>${bdSett().f.includes('borte')?'':bibRute(TU,{lite:true,spilt:bform==='liste'&&spilt})}`:''}`:bdTegn({
      pin:P.length?[bdHode('pin',fl(P.length,'game')),bibRute(P,{spilt}),hit]:hele?null:['','',hit],
      hyller:HY.length?['',`<div class="bhr${bform==='liste'?'':' osl lg3'}" style="--n:${osN}">${HY.map(([h,L])=>hyRad(h,L,L=>bibRute(L,{spilt}))).join('')}</div>`]:HF?[bdHode('hyller',fl(hyller().length,'shelf','shelves')),hfRad(A)]:null,
      rest:GR.length?['',GR.map(([n,L])=>hdel(n,L)).join('')]:R.length?[P.length||E.length||HY.length?bdHode('rest',fl(R.length,'game')):HF?bdHode('rest',fl(R.length,'game')).replaceAll('Everything else','All games'):'',bibRute(vis,{knapp,spilt})+(bibRest?'<i id="bibmere"></i>':'')+(R.length>BIBVIS&&!hele?`<button class="bt flere" data-do="allebib">${alleBib?'Show fewer':`Show all ${R.length} games`}</button>`:'')]:null,
      ferdig:E.length?[bdHode('ferdig',fl(E.length,'game')),bibRute(E,{lite:true,lik:true,spilt:bform==='liste'&&spilt})]:null,
      borte:U.length?[bdHode('borte',fl(U.length,'game')+(t>=60?`, ${heleTimer(t)} kept`:'')),bibRute(U,{lite:true,lik:true,spilt:bform==='liste'&&spilt})]:null},!!hele));
  const velger=`<div class="ss ikk" role="group" aria-label="Layout">${[['kort','layout-grid','Grid'],['liste','list','List'],['vegg','layout-dashboard','Wall'],['aar','calendar','Year']].map(([k,i,n])=>`<button data-do="bform" data-id="${k}" aria-pressed="${(vegg?bform:['vegg','aar'].includes(bform)?'kort':bform)===k}" aria-label="${n}" title="${n}">${ic(i)}</button>`).join('')}</div>`,
    nf1=bfAntall()+(px&&btid?1:0),filter=`<button class="bt bfkn${nf1?' paa':''}"${px?' aria-label="Filter" title="Filter"':''} data-do="bfapne" aria-haspopup="dialog" aria-expanded="${bfAapen()}">${ic('sliders')}${px?'':'Filter'}${nf1?`<b>${nf1}</b>`:''}</button>`,noe=filt||q,brikker=filt&&bfMerker().some(([k])=>!['type','utv'].includes(k))?`<span class="bfks">${bfMerker().filter(([k])=>!['type','utv'].includes(k)).map(bfMerke).join('')}</span>`:'',antall=noe&&!(q&&forsl)?`${nf(S.length)} of ${fl(L.length,'game')}${brikker}<button class="lnk" data-do="bfnull">Show all</button>`:'';
  // Toppen vises bare når du har valgt et spill for den, for uka er tatt bort (Mathias 28.12.2026). Den er den samme i alle visningene og med alle filtre: det store feltet, tallene, søket, knappene og lagringen. Bare spillene under bytter.
  const ctl=A.length||SK.length?`<div class="ctl">${bfSok(A)}${skj?'<button class="bt bfkn" data-do="bfnull">Back to your games</button>':filter+(px?'':btKnapp(vegg))}<button class="bt bfso" data-do="bgmeny" aria-haspopup="menu" ${vegg?'disabled data-tip="The biggest comes first here"':''}>${BGSORT.find(s=>s[0]===bsort)[1]}${ic('chevron-down')}</button>${velger}</div>`:'';
  // Uten spill sier ruter selv om MAYA leter ennå, også på veggen og i året.
  let inn=ruter;if(vegg){const V=noe?S:A,[a,b,c,d]=bform==='aar'?baAaret(V):osVeggen(V,!noe);inn=V.length?`<div class="bvh">${hdr(a,b,`<div class="ctl">${c}</div>`)}</div>${d}`:ruter}
  const midt=`<section class="bib${px?' medp':''}">${hdr(skj?'Hidden games':'Your games',skj?'Time is still counted':antall||(A.length?px?`${fl(IP.length,'game')}${gb>=1?`, ${nf(gb)} GB`:''}`:`${fl(IP.length,'game')} installed${gb>=1?`, ${ukjent?'at least ':''}${nf(gb)} GB`:''}`:''),ctl)}${!skj&&!noe?spsFelt(A)+spVenter(A):''}${filt?bfLinje():''}${inn}${hele||vegg||!A.length&&!henterSpill()?'':`<p class="bmg m"><button class="bt" data-do="bmangler">Add a game</button><span class="bmh">${A.length?`<button class="bt" data-do="hyny">${ic('plus')}New shelf</button>`:''}</span></p>`}</section>`;
  return['Games',under,spillFaner(),topp+steamRad()+(px?bpanel(px,midt):midt)];
}
const BVDO={
  bform:k=>{bform=k;if(['vegg','aar'].includes(k))bpan='';try{localStorage.setItem('altmulig-bibform',k)}catch{}draw()},bmangler:manglerSkjema};
document.addEventListener('input',e=>{if(e.target.id!=='bsok'||e.isComposing)return;bsok=e.target.value;bfNr=0;bibAnt=BIBMER;bfHold();bfTegn()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&e.target.id==='bsok'&&bsok){e.preventDefault();bsok='';bfHold()}});
// Dra et spill: øverst fester det, over et annet spill slår dem sammen, og på menyen legger det en snarvei der.
const festet=x=>!!x&&festPlass(x)>=0;
// Hva som skjer der pekeren er. På et festet spill er venstre kant «legg foran» og resten «slå sammen».
function festHva(e){
  if(!festDrar)return null;const t=e.target.closest?.('#leggher,[data-festhit],[data-fest],[data-hylle],[data-felt]'),x=finnSpill(festDrar.slice(2));if(!t||!x)return null;const fe=e.target.closest('[data-felt]');if(fe)return bmNaer(e)?null:{t:fe,x,h:'felt',k:fe.dataset.felt,X:e.clientX,Y:e.clientY};const hy=t.closest('[data-hylle]')?.dataset.hylle;if(hy)return hyFor(x).some(h=>h.id===hy)?null:{t:t.closest('[data-hylle]'),x,h:'hylle',id:hy};if(t.id==='leggher')return{t,x,h:'meny'};if(t.dataset.festhit!==undefined)return{t,x,h:'fest'};
  const y=finnSpill(t.dataset.spill);if(!y||y.id===x.id)return null;const r=t.getBoundingClientRect();if(festet(y)&&(festet(x)||e.clientX<r.x+r.width*.3))return{t,x,y,h:'foran'};return{t,x,y,h:'slaa'};
}
const festRydd=k=>document.querySelectorAll('.over,.foran').forEach(o=>o!==k&&(o.classList.remove('over','foran'),o.removeAttribute('data-hint')));
document.addEventListener('dragstart',e=>{const k=e.target.closest?.('[data-fest]');if(!k)return;festDrar=drar='f:'+k.dataset.spill;tip.hidden=true;e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain','');
  setTimeout(()=>{if(!festDrar)return;$('view').classList.add('drarfest');bmFelt(k);const q=$('quick'),d=document.createElement('div');if(!q.querySelector('h6'))d.append(Object.assign(document.createElement('h6'),{textContent:'Shortcuts'}));const h=document.createElement('div');h.id='leggher';h.innerHTML=ic('plus')+'Add here';d.id='leggboks';d.append(h);q.append(d)},0)});
document.addEventListener('dragover',e=>{const v=festHva(e);festRydd(v?.t);if(!v)return;e.preventDefault();v.t.classList.toggle('foran',v.h==='foran');v.t.classList.toggle('over',v.h!=='foran');if(v.h==='slaa')v.t.dataset.hint=`Drop to merge, ${timerTekst(v.x.min+v.y.min)} in total`;else if(v.h==='hylle')v.t.dataset.hint=`Put it on ${hyller().find(h=>h.id===v.id)?.n||'the shelf'}`;else v.t.removeAttribute('data-hint')});
const festSlutt=()=>{if(!festDrar)return;festDrar=drar='';$('view').classList.remove('drarfest');$('leggboks')?.remove();document.querySelectorAll('.bmf').forEach(b=>b.remove());bmStart=null;festRydd()};
document.addEventListener('drop',e=>{const v=festHva(e);if(!v)return;e.preventDefault();festSlutt();if(venterPåFil())return;if(v.h==='meny')spillLenke(v.x);else if(v.h==='felt')bmSlipp(v);else if(v.h==='hylle')hyBytt(v.id,v.x,true);else if(v.h==='slaa')slaaSkjema(v.x,v.y);else fest(v.x,v.y?(store.festet||[])[festPlass(v.y)]:'')});
document.addEventListener('dragend',festSlutt);
