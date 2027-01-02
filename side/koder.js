/* Codes under Play: kodene til gacha-spillene dine, ett spill om gangen (Mathias valgte A 1.1.2027, skisser/spillkoder-1). Settes inn foran start.js av build.py. */
// Kodene er funnet av Grok (groknytt.js) og skrevet av andre, så de vises som tekst. MAYA løser aldri inn en kode: Redeem kopierer den og åpner siden til utgiveren, og du krysser av selv.
// store.koder={id på koden: [når du krysset den av, koden, gaven, spillet, når den ble funnet, siste dag, 1 når den ikke virket]}. Resten ligger her så den står under «Used» også når Grok har tatt den bort.
// En kode som er gått ut, vises aldri (Mathias 2.1.2027).
// Sidene til utgiverne ligger fast her og kommer aldri fra Grok. u er siden, k betyr at koden kan stå i lenken. s er stedet i spillet når det ikke finnes en side. Kilder: samordning/koder-sjekk.md, 1.1.2027.
const KDRSTED={'Genshin Impact':{u:'https://genshin.hoyoverse.com/en/gift',k:1},'Honkai: Star Rail':{u:'https://hsr.hoyoverse.com/gift',k:1},'Zenless Zone Zero':{u:'https://zenless.hoyoverse.com/redemption',k:1},'Brown Dust 2':{u:'https://redeem.bd2.pmang.cloud/bd2/index.html?lang=en-EN'},'NIKKE':{u:'https://www.blablalink.com/cdk'},
  'Neverness to Everness':{s:'Esc, ⋯, Redeem Code'},'Wuthering Waves':{s:'Settings, Other Settings, Redemption Code'},'Arknights: Endfield':{s:'Settings, Platform & Account, Exchange Code'},'StarSavior':{s:'Settings, Account Management, Enter Coupon'}};
const KDRVIS=4,KDRNY=7*864e5,KDRBORTE=30*864e5,KDRKODE=/^[A-Za-z\d]{4,30}$/;
let kdrFilt='',kdrBunn=false;const kdrMer=new Set,kdrSyn=new Set;
const KDRHER=new Map(Object.entries(KDRSTED).map(([n,s])=>[likt(n),s])),kdrSted=n=>KDRHER.get(likt(gachaInfo(n)?.[0]||navnEkte(n)))||{},kdrSlutt=x=>x.bt||(x.b?+from(pluss(x.b,1)):0),kdrOver=x=>!!x.b&&kdrSlutt(x)<=Date.now(),kdrDager=x=>x.b?until(x.b):99;
// En kode uten siste dag kan bare Grok si at er borte. Har Grok ikke skrevet på en uke, vises den ikke.
const kdrGlemt=x=>!demo&&!x.b&&!!GNAT&&Date.now()-GNAT>7*864e5&&!kdrBrukt(x.i);
const KDRPROVE=()=>gqSpill().slice(0,2).flatMap((n,g)=>[['SAMPLECODE','60 Gems, 5,000 Gold',1,20],['ANOTHERONE','30 Gems',3,2],['THIRDSAMPLE','10,000 Gold, 3 Books',12,0]].map(([k,t,f,b])=>({i:`kode-prove${g}-${k}`,spill:n,k,n:t,t:Date.now()-f*864e5,b:b?key(dayAt(-b)):'',bt:0})));
const kdrB=()=>loggObj(store.koder)?store.koder:{},kdrBrukt=i=>Number.isFinite(kdrB()[i]?.[0]),kdrVirketIkke=i=>kdrBrukt(i)&&kdrB()[i][6]===1;
// Skriver Grok navnet på spillet på to måter, er koden likevel én. Den du har krysset av, går foran, så den aldri kommer tilbake som ny.
const kdrEn=K=>{const M=new Map;for(const x of K){const k=x.k.toLowerCase(),f=M.get(k);if(!f||kdrBrukt(x.i)&&!kdrBrukt(f.i))M.set(k,x)}return[...M.values()]};
// [spillet hos deg, kodene]. Et spill du ikke har, har skjult eller har tatt bort fra Gacha, er ikke med.
function kdrAlle(){
  const L=(demo?KDRPROVE():gnFunn('kode')).filter(x=>KDRKODE.test(x.k)),M=new Set(L.map(x=>x.i)),nå=Date.now();
  for(const[i,r]of Object.entries(kdrB()))if(!M.has(i)&&Array.isArray(r)&&nå-r[0]<KDRBORTE&&KDRKODE.test(r[1])&&typeof r[2]==='string'&&typeof r[3]==='string'&&r[4]>0)L.push({i,k:r[1],n:r[2],spill:r[3],t:r[4],b:DATO.test(r[5])?r[5]:'',bt:0});
  return gqOrden().map(n=>[n,kdrEn(L.filter(x=>gkfSamme(x.spill,n)&&!kdrOver(x)&&!kdrGlemt(x)))]).filter(([,K])=>K.length);
}
// De som snart går ut, står først, så de aldri ligger bak «Show more». Ellers de nyeste.
const kdrSnart=x=>kdrDager(x)<4,kdrIgjen=K=>K.filter(x=>!kdrBrukt(x.i)&&!kdrOver(x)).sort((a,b)=>kdrSnart(b)-kdrSnart(a)||(kdrSnart(a)?kdrSlutt(a)-kdrSlutt(b):0)||b.t-a.t),kdrNy=x=>!demo&&Date.now()-x.t<KDRNY&&!gnErSett(x.i);
const kdrDag=t=>fmt(t,{day:'numeric',month:'short',...medAar(t)}),kdrFrist=x=>{const d=kdrDager(x);return!x.b?'':d<1?'Ends today':d===1?'Ends tomorrow':d<4?`Ends in ${d} days`:`Ends ${kdrDag(from(x.b))}`};
// Kodene på rad (Mathias valgte ga-innlos A 2.1.2027): {n: spillet, L: kodene fra du trykket Redeem, i: den som står for tur, k: om den ble kopiert}. MAYA kopierer og åpner siden, og «Done, next» krysser av og tar den neste. Den er over når du går fra siden.
let kdrLop=null;const kdrTur=n=>kdrLop?.n===n?kdrLop:null,kdrLopK=(lop,K)=>lop.L.map(i=>K.find(x=>x.i===i)).filter(Boolean),kdrNeste=(lop,K)=>{const L=kdrLopK(lop,K),j=L.findIndex(x=>x.i===lop.i);return[...L.slice(j+1),...L.slice(0,Math.max(0,j))].find(x=>!kdrBrukt(x.i)&&!kdrOver(x))};
function kdrRad(n,x,bunn){
  const lop=!bunn&&kdrTur(n);if(lop&&lop.L.includes(x.i))return kdrLopRad(n,x,lop);
  const brukt=kdrBrukt(x.i),over=kdrOver(x),s=kdrSted(n),sett=bunn&&brukt?kdsRad(x):null;
  return`<li class="kdrr${bunn?' kdrb':''}" data-kdr="${esc(x.i)}"${!bunn&&kdrNy(x)?' data-ny':''}>${over&&!brukt?'<span></span>':`<button class="kdrk" data-do="kdrbrukt" data-id="${esc(x.i)}" aria-pressed="${brukt}" aria-label="Used, ${esc(x.k)}">${ic('check')}</button>`}${bunn?ico(n):''}<span class="kdrn"><b>${esc(x.k)}</b>${!bunn&&kdrNy(x)?gkfPrikk('New'):''}</span>${kgvGave(n,x.n)}${sett?sett.join('')+'</li>':`<span class="kdrd m">Found ${kdrDag(x.t)}${x.en?'<span>One source</span>':''}</span><span class="kdrs m${!over&&!brukt&&kdrSnart(x)?' snart':''}">${kdrVirketIkke(x.i)?'Didn’t work':kdrFrist(x)}</span>${over?'<span></span>':`<button class="bt${s.u&&!brukt?' bk':''}" data-do="kdr${s.u?'apne':'kopi'}" data-id="${esc(x.i)}" aria-label="${s.u?'Redeem':'Copy'} ${esc(x.k)}">${s.u?'Redeem':'Copy'}</button>`}</li>`}`;
}
function kdrLopRad(n,x,lop){
  const brukt=kdrBrukt(x.i),s=kdrSted(n),na=x.i===lop.i&&!brukt,siste=na&&!kdrNeste(lop,kdrAlle().find(g=>g[0]===n)?.[1]||[]),knapp=(g,t,c='')=>`<button class="bt${c}" data-do="${g}" data-id="${esc(x.i)}" aria-label="${t} ${esc(x.k)}">${t}</button>`;
  return`<li class="kdrr${na?' kdrna':brukt?' kdrfd':''}" data-kdr="${esc(x.i)}"${na?' aria-current="step"':''}><button class="kdrk" data-do="kdrbrukt" data-id="${esc(x.i)}" aria-pressed="${brukt}" aria-label="Used, ${esc(x.k)}">${ic('check')}</button><span class="kdrn"><b>${esc(x.k)}</b></span>${kgvGave(n,x.n)}${na&&lop.k&&lop.v?`<span class="kdrnt kdrvq" role="group" aria-label="Did ${esc(x.k)} work?"><b>Did it work?</b><button class="bt bk" data-do="kdrneste" data-id="${esc(x.i)}">${ic('check')}Yes</button><button class="bt" data-do="kdralt" data-id="${esc(x.i)}">Already used</button><button class="bt" data-do="kdrikke" data-id="${esc(x.i)}">Didn’t work</button></span>`:na&&lop.k?`<span class="kdrnt">${ic('check')}Copied${s.u?', and the page is open':''}</span>`:`<span class="kdrd m">Found ${kdrDag(x.t)}</span><span class="kdrs m${!brukt&&!kdrOver(x)&&kdrSnart(x)?' snart':''}">${kdrVirketIkke(x.i)?'Didn’t work':brukt?'Used':kdrFrist(x)}</span>`}${na&&lop.k&&lop.v?'':na&&lop.k?`<button class="bt bk" data-do="kdrneste" data-id="${esc(x.i)}">${siste?'Done':'Done, next'}</button>`:brukt||kdrOver(x)?'<span></span>':s.u?knapp('kdrapne','Redeem',na?' bk':''):knapp('kdrkopi','Copy')}</li>`;
}
// Kopierer koden og åpner siden til utgiveren. Det er alt MAYA gjør, du løser den inn selv.
async function kdrTa(lop,f,stille){
  const s=kdrSted(f[0]),k=f[1].k;lop.i=f[1].i;lop.k=lop.v=lop.b=false;const feil=await navigator.clipboard.writeText(k).then(()=>null,e=>e);if(kdrLop===lop&&lop.i===f[1].i)lop.k=!feil;
  if(feil)say(`Couldn’t copy the code: ${grunn(feil)}`);else if(!stille)say(`${k} is copied.`);if(s.u)launch({n:`the code page for ${vis(f[0])}`,u:s.u+(s.k?'?code='+encodeURIComponent(k):'')});
  if(kdrLop===lop&&page==='koder'){glBort();draw();document.querySelector('.kdrna .bt')?.focus({preventScroll:true});document.querySelector('.kdrna')?.scrollIntoView({block:'nearest'})}
}
// Har du vært i nettleseren eller i spillet og kommer tilbake, spør raden om koden virket (Mathias valgte ga-virket A 2.1.2027).
addEventListener('blur',()=>{if(kdrLop?.k&&page==='koder')kdrLop.b=true});
addEventListener('focus',()=>{if(!kdrLop?.b||!kdrLop.k||kdrLop.v||page!=='koder')return;const f=!!document.activeElement?.closest?.('.kdrna');kdrLop.v=true;glBort();draw();if(f)document.querySelector('.kdrvq .bt')?.focus({preventScroll:true})});
// Redeem og Copy på siden begynner en rekke, eller flytter den til koden du trykket på.
function kdrBegynn(f){const[n]=f,K=kdrAlle().find(g=>g[0]===n)?.[1]||[];if(!kdrTur(n)||!kdrLop.L.includes(f[1].i))kdrLop={n,L:kdrIgjen(K).map(x=>x.i),i:f[1].i,k:false};kdrTa(kdrLop,f)}
const kdrStopp=()=>{if(!kdrLop)return;const n=kdrLop.n;kdrLop=null;glBort();draw();const s=[...document.querySelectorAll('.kdrspill')].find(s=>s.querySelector(`[data-kdrg="h${CSS.escape(n)}"]`));s?.querySelector('.kdrr .bt,.kdralle')?.focus({preventScroll:true})};
function kodeside(){
  setTimeout(kdrPaaSkjermen,300);  const A=kdrAlle();if(kdrLop&&!A.some(g=>g[0]===kdrLop.n))kdrLop=null;const iLop=x=>!!kdrLop?.L.includes(x.i);if(!A.length)return['Codes','','',`<section>${tomSide('ticket','No codes right now','New ones for your gacha games show up here.')}</section>`+kgvSum(gqOrden(),true)];
  if(kdrFilt&&!A.some(([n])=>n===kdrFilt))kdrFilt='';const V=A.filter(([n])=>!kdrFilt||n===kdrFilt),B=V.flatMap(([n,K])=>K.filter(x=>kdrBrukt(x.i)&&!iLop(x)).map(x=>[n,x])).sort(([,a],[,b])=>(kdrB()[b.i]?.[0]||kdrSlutt(b))-(kdrB()[a.i]?.[0]||kdrSlutt(a)));
  const valg=A.length>1?`<div class="kdrf" role="group" aria-label="Game"><button data-do="kdrfilt" data-id="" aria-pressed="${!kdrFilt}">All</button>${A.map(([n])=>`<button data-do="kdrfilt" data-id="${esc(n)}" aria-pressed="${n===kdrFilt}">${ico(n)}<span>${esc(vis(n))}</span></button>`).join('')}</div>`:'';
  const spill=V.map(([n,K])=>{const lop=kdrTur(n),R=lop?kdrLopK(lop,K):[],L=lop?[...R,...kdrIgjen(K).filter(x=>!iLop(x))]:kdrIgjen(K),vis4=kdrFilt||kdrMer.has(n)?L:L.slice(0,Math.max(KDRVIS,R.findIndex(x=>x.i===lop?.i)+1)),s=kdrSted(n),gjort=R.filter(x=>kdrBrukt(x.i)).length;return`<section class="kdrspill"><header data-kdrg="h${esc(n)}">${ico(n)}<h2>${esc(vis(n))}</h2>${s.u?'':`<p class="m">In the game${s.s?`: ${esc(s.s)}`:''}</p>`}${lop?`<div class="kdrlp">${R.length>1?`<i role="img" aria-label="${gjort} of ${R.length} used"><i style="width:${gjort/R.length*100}%"></i></i><span class="m" role="status">${Math.min(gjort+1,R.length)} of ${R.length}</span>`:''}<button class="bt" data-do="kdrstopp">Stop</button></div>`:L.length?`<button class="lnk kdralle" data-do="kdralle" data-id="${esc(n)}" aria-label="Mark all as used, ${esc(vis(n))}">Mark all as used</button>`:''}</header>${L.length?`<ul>${vis4.map(x=>kdrRad(n,x)).join('')}</ul>${L.length>vis4.length?`<button class="lnk kdrm" data-kdrg="m${esc(n)}" data-do="kdrmer" data-id="${esc(n)}">Show ${L.length-vis4.length} more</button>`:''}`:`<p class="m kdrt" data-kdrg="t${esc(n)}">No codes left</p>`}</section>`}).join('');
  return['Codes','','',valg+spill+(B.length?`<section class="kdrspill"><button class="kdrv" data-kdrg="v" data-do="kdrbunn" aria-expanded="${kdrBunn}">Used<span>${nf(B.length)}</span>${ic('chevron-down')}</button>${kdrBunn?`<ul>${B.map(([n,x])=>kdrRad(n,x,true)).join('')}</ul>`:''}</section>`:'')+kgvSum(kdrFilt?[kdrFilt]:gqOrden(),!kdrFilt&&A.length>1)];
}
const kdrFinn=i=>{for(const[n,K]of kdrAlle()){const x=K.find(x=>x.i===i);if(x)return[n,x]}return null};
// Merker kodene som brukt. Undo tar bare bort disse kryssene.
function kdrMerk(X,t,ikke){
  const nå=Date.now(),H=new Set(demo?[]:GN.map(x=>x.i)),G=Object.fromEntries(Object.entries(kdrB()).filter(([i,r])=>H.has(i)||r?.[6]!==1||nå-r?.[0]<KDRBORTE)),I=X.map(x=>x.i);for(const x of X)G[x.i]=[nå,x.k,x.n,x.spill,x.t,x.b||'',...(ikke?[1]:[])];
  store.koder=G;undone=()=>{kdrFjern(I);glBort()};save();say(t,true);
}
function kdrFjern(I){const G={...kdrB()};for(const i of I)delete G[i];if(Object.keys(G).length)store.koder=G;else delete store.koder}
const kdrKopi=async(k,t)=>{try{await navigator.clipboard.writeText(k);say(t)}catch(e){say(`Couldn’t copy the code: ${grunn(e)}`)}};
// En ny kode er sett når den har stått på skjermen og du går videre, som prisene på Wishlist.
function kdrPaaSkjermen(){if(page!=='koder'||document.hidden||!document.hasFocus())return;for(const e of document.querySelectorAll('.kdrr[data-ny]')){const r=e.getBoundingClientRect();if(r.height&&r.top>=0&&r.bottom<=innerHeight)kdrSyn.add(e.dataset.kdr)}}
document.addEventListener('scroll',kdrPaaSkjermen,{capture:true,passive:true});
addEventListener('hashchange',()=>{if(location.hash!=='#koder')kdrLop=null;if(location.hash!=='#koder'&&kdrSyn.size){for(const i of kdrSyn)gnSett(i);kdrSyn.clear()}});
/* Velger du et spill, toner de andre ut der de sto, og kodene dine glir til plassen sin (Mathias valgte A 2.1.2027, an-kodebytte). */
const kdrDeler=()=>glAlle('#view .kdrspill').map(e=>{const r=e.getBoundingClientRect();return{e,k:e.querySelector('[data-kdrg]').dataset.kdrg,r}}),kdrValgt=()=>document.querySelector('#view .kdrf [aria-pressed=true]')?.dataset.id;
const kdrFor=()=>page!=='koder'||!document.querySelector('#view .kdrf')?null:{valgt:kdrValgt(),M:new Map(kdrDeler().filter(x=>!x.e.matches('.glut')).map(x=>[x.k,{...x,o:+getComputedStyle(x.e).opacity,G:glGaar(x.e)}]))};
function kdrGli(f){
  if(!f)return;const N=kdrDeler(),H=new Set(N.map(x=>x.k));
  // Gjør radene plass etter et annet trykk (glBort), tar glFlytt resten av veien.
  if(f.valgt===kdrValgt()){if(glNaa()>=glBortTil)for(const x of N){const g=f.M.get(x.k);if(g&&g.e!==x.e)glVidere(x.e,g.G)}return}if(!glFersk())return;
  const m=$('main').getBoundingClientRect(),topp=Math.max(0,m.top),bunn=Math.min(innerHeight,m.bottom);
  for(const{e,k,r}of N){
    const g=f.M.get(k);if(!g){if(r.top<bunn)glSpill(e,[{opacity:0,transform:'translateY(8px)'},{opacity:0,transform:'translateY(8px)',offset:.25},{opacity:1,transform:'none'}],{duration:340});continue}
    // Sto det under det du så, kommer det inn fra kanten, ikke gjennom hele siden.
    const y=Math.min(g.r.top,Math.max(bunn,r.top))-r.top,z={background:'var(--card)',zIndex:2,position:'relative'};if(Math.abs(y)>1&&(g.r.top<bunn||r.top<bunn))glSpill(e,[{transform:`translateY(${y}px)`,...z},{transform:'none',...z}],{duration:360,easing:GLSTOR});
    if(g.o<1)glSpill(e,[{opacity:g.o},{opacity:1}],{duration:200});
  }
  // Kopiene ligger fast og tar ingen plass. De klippes der siden slutter, så de ikke legger seg over det som står under den.
  for(const[k,{e,r,o}]of f.M)if(!H.has(k)&&r.top<bunn&&r.bottom>topp){e.style.cssText=`position:fixed;box-sizing:border-box;margin:0;left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;clip-path:inset(${Math.max(0,topp-r.top)}px 0 ${Math.max(0,r.bottom-bunn)}px)`;glUt(e,$('view'),{k:[{opacity:o},{opacity:0}],tid:120,easing:'ease-out'})}
}
const KDRDO={
  kdrfilt:n=>{kdrFilt=n||'';glBortTil=0;draw()},kdrmer:n=>{kdrMer.add(n);const e=document.querySelector(`[data-do=kdrmer][data-id="${CSS.escape(n)}"]`)?.closest('section');const i=e?.querySelectorAll('.kdrr').length;glBort();draw();[...document.querySelectorAll('.kdrspill')].find(s=>s.querySelector(`[data-do=kdralle][data-id="${CSS.escape(n)}"]`))?.querySelectorAll('.kdrk')[i]?.focus({preventScroll:true})},kdrbunn:()=>{kdrBunn=!kdrBunn;glBort();draw()},
  kdralle:n=>{if(dobbelt())return;const K=kdrAlle().find(a=>a[0]===n)?.[1],L=K&&kdrIgjen(K);if(!L?.length||venterPåFil())return;kdrMerk(L,`${fl(L.length,'code')} marked as used.`);glBort();draw()},
  kdrbrukt:i=>{
    // Det andre trykket i et dobbelttrykk, og et trykk mens raden er på vei bort, gjelder ikke.
    if(dobbelt()||document.querySelector(`.kdrr[data-vekk][data-kdr="${CSS.escape(i)}"]`))return;
    const f=kdrFinn(i);if(!f||venterPåFil())return;if(kdrLop?.L.includes(i)&&!kdrBrukt(i)){if(i===kdrLop.i)return KDRDO.kdrneste(i);kdrMerk([f[1]],`${f[1].k} is marked as used.`);glBort();return draw()}if(kdrBrukt(i)){const før=kdrB()[i];if(før[7])kdsSiNei(i);kdrFjern([i]);undone=()=>{store.koder={...kdrB(),[i]:før};glBort()};save();say(`${f[1].k} is not marked as used.`,true);glBort();return draw()}
    const K=()=>[...document.querySelectorAll('.kdrr:not(.kdrb) .kdrk')],nr=K().findIndex(e=>e.dataset.id===i),r=K()[nr]?.closest('li'),fokus=K()[nr]===document.activeElement,ferdig=()=>{if(page!=='koder')return;glBort();draw();if(fokus)(K()[Math.min(nr,K().length-1)]||document.querySelector('.kdrv'))?.focus({preventScroll:true})};
    kdrMerk([f[1]],`${f[1].k} is marked as used.`);if(!r||matchMedia('(prefers-reduced-motion:reduce)').matches)return ferdig();
    r.querySelector('.kdrk').setAttribute('aria-pressed','true');r.dataset.vekk='';
    // Raden toner ut, og så gjør de andre plass i den samme tegningen som henter fram den neste koden. Foldet den seg sammen først, gikk alt under opp og så ned igjen.
    r.animate([{opacity:1},{opacity:1,offset:.5},{opacity:0}],{duration:360,easing:'cubic-bezier(.22,.8,.24,1)',fill:'forwards'}).finished.then(ferdig,()=>{});
  },
  kdrstopp:kdrStopp,
  kdralt:i=>KDRDO.kdrneste(i),kdrikke:i=>KDRDO.kdrneste(i,true),
  kdrneste:(i,ikke)=>{
    ikke=ikke===true;    if(dobbelt()||!kdrLop||kdrLop.i!==i)return;const f=kdrFinn(i),lop=kdrLop;if(!f||venterPåFil())return;const K=kdrAlle().find(g=>g[0]===lop.n)[1],neste=kdrNeste(lop,K);kdrMerk([f[1]],ikke?`${f[1].k} didn’t work. It is off the list.`:`${f[1].k} is marked as used.`,ikke);
    const før=undone;undone=()=>{før();if(kdrLop===lop){lop.i=i;lop.k=lop.v=false}};if(neste)return kdrTa(lop,[f[0],neste],true);
    const n=kdrLopK(lop,K).filter(x=>kdrBrukt(x.i)).length;if(n>1&&!ikke)say(`${fl(n,'code')} used.`,true);kdrStopp()},
  kdrkopi:i=>{const f=kdrFinn(i);if(f&&page==='koder'&&!kdrBrukt(i)&&!kdrOver(f[1]))return kdrBegynn(f);if(f)kdrKopi(f[1].k,`${f[1].k} is copied.`)},
  kdrapne:i=>{const f=kdrFinn(i);if(!f)return;if(page==='koder'&&!kdrBrukt(i)&&!kdrOver(f[1]))return kdrBegynn(f);const s=kdrSted(f[0]),k=f[1].k;if(!s.u)return;kdrKopi(k,`${k} is copied.`);launch({n:`the code page for ${vis(f[0])}`,u:s.u+(s.k?'?code='+encodeURIComponent(k):'')})}
};
