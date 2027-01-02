/* Siden Wishlist under Play: gratis spill nå, og ønskelisten med pris, graf og beskjed (Mathias 29.12.2026, nye-sider-1 A). Settes inn foran start.js av build.py. */
// store.onsker={t: sist hentet, l: [{s: Steam-id, n, d: slippdato, e:1 lagt til her, w:1 på ønskelisten på Steam, x:1 tatt bort, p: prisen i øre eller null, f: prisen uten rabatt, til: når rabatten slutter, k:1 ikke ute, g:1 gratis, u: si fra ved så mange kroner eller mindre, 0 er aldri, sa: prisen det sist ble sagt fra om, h: [[dag, pris]], bare når prisen er ny}]}.
// Prisene leses fra Steam med id-en til spillet, også når siden er lukket, så grafen begynner med en gang. MAYA endrer aldri noe på Steam. Et spill som tas bort, beholder prisene sine til det kommer tilbake.
const OLNMAKS=1000,OLNVIS=40,OLNSJEKK=6*36e5,OLNORD=[['rab','Biggest discount'],['pris','Cheapest'],['navn','Name']];
let olnSort='rab',olnAlle=false,olnQ='',olnTreff=null,olnNr=0,olnTid=0,olnGang=false,olnProvd=0;try{const k=localStorage.getItem('altmulig-onskesort');if(OLNORD.some(o=>o[0]===k))olnSort=k}catch{}
const olnL=()=>store.onsker?.l||[],olnMed=x=>!x.x&&(x.e||x.w&&slPaa('o')),olnVises=()=>olnL().filter(x=>olnMed(x)&&!skjultNavnX(x));
const olnTall=(v,maks=1e9)=>Number.isFinite(v)&&v>=0&&v<maks;
function renskOnsker(s){
  if(s.onsker===undefined)return;const o=s.onsker,I=new Set,L=(erObj(o)&&Array.isArray(o.l)?o.l:[]).filter(x=>erObj(x)&&/^\d{1,10}$/.test(x.s)&&typeof x.n==='string'&&x.n&&!I.has(x.s)&&I.add(x.s)).map(x=>({s:x.s,n:x.n,d:typeof x.d==='string'&&DATO.test(x.d)?x.d:'',...Object.fromEntries(['e','w','x','k','g'].filter(k=>x[k]===1).map(k=>[k,1])),p:olnTall(x.p)?x.p:null,f:olnTall(x.f)?x.f:null,til:olnTall(x.til,1e14)?x.til:0,
    ...(olnTall(x.u)?{u:x.u}:{}),...(olnTall(x.sa)?{sa:x.sa}:{}),...(x.bl===1?{bl:1}:{}),...(typeof x.wb==='string'&&DATO.test(x.wb)?{wb:x.wb}:{}),...(erObj(x.ny)?{ny:{e:x.ny.e===1?1:0,k:typeof x.ny.k==='string'?x.ny.k:''}}:{}),h:(Array.isArray(x.h)?x.h:[]).filter(r=>Array.isArray(r)&&/^\d{4}-\d\d-\d\d$/.test(r[0])&&olnTall(r[1]))}));
  if(L.length)s.onsker={t:olnTall(o.t,1e14)?o.t:0,l:L};else delete s.onsker;
}
/* ---------- Prisen ---------- */
// Er rabatten over, gjelder den vanlige prisen til Steam har svart på nytt.
const olnPris=x=>x.til&&x.til<=Date.now()&&x.f!==null?x.f:x.p,olnRab=x=>{const p=olnPris(x);return p!==null&&x.f>p?Math.round((1-p/x.f)*100):0},olnKr=v=>v===0?'Free':`${nf(Math.round(v/100))} kr`;
function olnSvar(x,r){
  const p=olnTall(r.p)?r.p:null,ute=x.k&&!r.k;x.n=String(r.n||x.n).slice(0,120);if(typeof r.d==='string'&&DATO.test(r.d))x.d=r.d;for(const k of['k','g'])if(r[k])x[k]=1;else delete x[k];
  x.p=p;x.f=olnTall(r.f)?r.f:p;x.til=olnTall(r.t,1e14)?r.t:0;if(p!==null){const i=key(Date.now()),s=x.h.at(-1);if(s?.[0]===i)s[1]=Math.min(s[1],p);else if(s?.[1]!==p)x.h.push([i,p])}
  if(ute&&x.u!==0&&olnMed(x)&&!skjultNavnX(x))varsle('onske',{id:'onskeute'+x.s,T:`${x.n} is out`,s:p===null?'On Steam':p?`${olnKr(p)} on Steam`:'Free on Steam',k:['Show','#wishlist']});
  olnSi(x);
}
// På eller under grensen din: én beskjed for hver pris. Går den opp igjen, er saken over.
function olnSi(x){
  const p=olnPris(x),id='onske'+x.s;if(!(x.u>0)||p===null||p>x.u*100||!olnMed(x)){delete x.sa;varselBorte(i=>i===id);return}
  if(x.sa===p||skjultNavnX(x))return;x.sa=p;varsle('onske',{id,T:p?`${x.n} is ${olnKr(p)}`:`${x.n} is free`,s:`${olnRab(x)?`${olnRab(x)}% off`:`${nf(x.u)} kr or less`}${x.til>Date.now()?` until ${olnDag(x.til)}`:''}`,k:['Show','#wishlist'],kort:true});
}
const olnDag=t=>fmt(new Date(t),{day:'numeric',month:'long'});
// Noen timer mellom hver gang, og med en gang en rabatt er over. bare er id-ene til spill som nettopp kom.
async function olnHent(bare){
  const st=store,o=store.onsker,nå=Date.now();if(!own||demo||!loaded||!o||olnGang||playing())return;const L=olnL().filter(x=>olnMed(x)&&(!bare||bare.has(x.s))).map(x=>x.s);
  if(!L.length||!bare&&(alderNaa(o.t,nå)<OLNSJEKK&&!olnL().some(x=>olnMed(x)&&x.til>o.t&&x.til<=nå)||alderNaa(olnProvd,nå)<18e5))return;olnGang=true;if(!bare)olnProvd=nå;
  // Hent én bolk om gangen. Ved brudd beholdes svarene, men tidspunktet gjelder bare en hel runde, og bare når Steam svarte om noe.
  const M=new Map;
  try{
    let i=0;
    for(;i<L.length&&!playing();i+=OLNMAKS){
      try{const R=JSON.parse(await desk.fs.readFile('steampris:'+L.slice(i,i+OLNMAKS).join(','),'utf8'));for(const r of R)M.set(r.s,r)}
      catch(e){console.warn(e);break}
      if(st!==store||!loaded||store.onsker!==o)return
    }
    if(!i)return;
    for(const x of olnL())if(M.has(x.s))olnSvar(x,M.get(x.s));
    // Kom det nye spill mens prisene ble hentet, hentes de ved neste minutt, og ikke om seks timer.
    if(!bare&&i>=L.length&&M.size){if(olnL().every(x=>!olnMed(x)||L.includes(x.s)))o.t=nå;else olnProvd=0}save();
    // Et raskt svar kan komme før Enter er sluppet. Vis den nye prisen uten å avbryte neste søk.
    if(bare&&page==='wishlist'&&!olnQ&&!$('dlg').open)draw();else soft()
  }
  catch(e){console.warn(e)}finally{olnGang=false;if(bare)olnProvd=0}
}
// Ønskelisten fra Steam, fra det samme svaret som fyller Coming soon (onske.js). Kjenner Steam bare igjen noen få, blir de som mangler, stående.
function olnInn(liste,alle=0){
  if(!Array.isArray(liste))return;const I=new Set,R=liste.filter(r=>/^\d{1,10}$/.test(r?.[0])&&typeof r[1]==='string'&&r[1]&&!I.has(r[0])&&I.add(r[0])).slice(0,OLNMAKS);store.onsker??={t:0,l:[]};const L=olnL(),M=new Map(L.map(x=>[x.s,x]));
  if(R.length>=alle/2)for(const x of L)if(x.w&&!I.has(x.s)){delete x.w;/* Steam tar et kjøpt spill av listen før det er lastet ned (kjoptspor.js). */if(!x.x)x.wb=key(Date.now())}
  for(const[s,n,d]of R){const x=M.get(s);if(x){x.w=1;delete x.wb}else L.push({s,n:n.slice(0,120),d:DATO.test(d)?d:'',w:1,p:null,f:null,til:0,h:[]})}
  if(L.some(x=>x.w&&x.p===null&&!x.h.length))store.onsker.t=0;olnProvd=0;setTimeout(()=>olnHent(),50);
}
setInterval(()=>olnHent(),6e4);
/* ---------- Listen ---------- */
// Navnet og tallet slås opp én gang for hvert spill, ikke for hver sammenligning.
// Spill som ikke er ute, står etter dato bak de andre, og de uten dato til slutt. Har de rabatt eller pris, står de der den sier.
const OLNABC=new Intl.Collator('en'),olnUteNaar=x=>x.k?olnNaar(x.d)==='No date yet'?1e6:until(spenn(x.d)[1]):-1e6,olnListe=()=>(demo?OLNPROVE():olnVises()).map(x=>{const r=olnRab(x),p=olnPris(x);return[x,visX(x),olnSort==='rab'?-r:olnSort==='pris'?p??1e9:0,olnSort==='rab'&&!r||olnSort==='pris'&&p===null?olnUteNaar(x):0]}).sort((a,b)=>a[2]-b[2]||a[3]-b[3]||OLNABC.compare(a[1],b[1])).map(r=>r[0]);
// Trappen går fra den første dagen MAYA så prisen, høyst et år tilbake, og til i dag.
// Lavere enn alle prisene MAYA har sett før. Sies først når prisen er fulgt i tretti dager og har endret seg minst én gang før, så det aldri bare er den første rabatten.
function olnLavest(x){
  const p=olnPris(x),H=x.h.filter(r=>r[0]<=key(Date.now()));if(!(p>0)||!H.length||H[0][0]>key(dayAt(30)))return false;let i=H.length;while(i&&H[i-1][1]===p)i--;
  const F=H.slice(0,i).map(r=>r[1]);return F.length>1&&F.some(v=>v!==F[0])&&F.every(v=>v>p)}
function olnGraf(x){
  const i=key(Date.now()),fra=key(dayAt(365)),alle=x.h.filter(r=>r[0]<=i),før=alle.findLast(r=>r[0]<fra),H=[...(før?[[fra,før[1]]]:[]),...alle.filter(r=>r[0]>=fra)],a=H[0]?.[0];if(!a||a===i)return'<span class="olngr"></span>';
  const nå=olnPris(x)??H.at(-1)[1],V=[...H.map(r=>r[1]),nå],m=Math.max(...V)*1.03||1,mi=Math.min(...V)*.85,T=from(a),dl=from(i)-T,X=d=>((from(d)-T)/dl*162).toFixed(1),y=v=>(40-(v-mi)/(m-mi)*36).toFixed(1),lav=Math.min(...V),ld=H.findLast(r=>r[1]===lav);
  let d=`M0 ${y(H[0][1])}`;for(const[k,v]of H.slice(1))d+=`H${X(k)}V${y(v)}`;d+=`H162${nå===H.at(-1)[1]?'':`V${y(nå)}`}`;const t=lav===Math.max(...V)?`${olnKr(lav)} since ${fmt(from(a),{day:'numeric',month:'long'})}`:`Lowest ${olnKr(lav)}, ${ld?fmt(from(ld[0]),{day:'numeric',month:'long'}):'now'}`;
  const b=prlKan(x);return`${b?`<button class="olngb" data-do="olngraf" data-id="${x.s}" aria-expanded="false" data-tip="${esc(t)}">`:''}<svg class="olngr${olnRab(x)?' ned':''}" viewBox="0 0 170 44" ${b?'aria-hidden="true"':`role="img" tabindex="0" data-tip="${esc(t)}"`}><path d="${d}"/>${olnLavest(x)?`<circle class="olnla1" cx="162" cy="${y(nå)}" r="6"/>`:''}<circle cx="162" cy="${y(nå)}" r="3"/></svg>${b?'</button>':''}`;
}
function olnBjelle(x){
  const n=esc(visX(x));if(x.g||olnPris(x)===0)return'<span></span>';
  if(olnPris(x)===null)return x.k?`<button class="bt olnbj${x.u===0?'':' paa'}" data-do="olnute" data-id="${x.s}" aria-pressed="${x.u!==0}" aria-label="Tell me when ${n} is out">${ic('bell')}When it is out</button>`:'<span></span>';
  return`<button class="bt olnbj${x.u>0?' paa':''}" data-do="olnunder" data-id="${x.s}" aria-expanded="false" aria-label="${x.u>0?`MAYA tells you when ${n} is ${nf(x.u)} kr or less`:`Tell me when ${n} is cheaper`}">${ic('bell')}${x.u>0?`${nf(x.u)} kr or less`:'Tell me'}</button>`;
}
// Steam svarer ikke med en gang et spill er ute. Datoen sier det selv, med de samme ordene som Up next.
const olnNaar=d=>!d||until(spenn(d)[1])<0&&d.length!==10?'No date yet':erUte({d})?until(d)?`Came out ${slippTekst(d,true)}`:'Out today':`Comes out ${slippTekst(d,true)}`;
function olnRad(x,har){
  const gf=har(x)?null:gkfPris(x),p=olnPris(x),r=olnRab(x),n=esc(visX(x)),under=har(x)?'In your library':r?x.til?`Until ${olnDag(x.til)}`:'On sale':x.k?olnNaar(x.d):p===null?x.g?'Free to play':'':'Not on sale';
  const ut=!har(x)&&prlApen===x.s&&prlKan(x);return`<li class="oln${gf&&gnNy(gf)?' olnny':''}${ut?' olnut':''}" data-s="${x.s}"><button class="olnb" data-do="olnapne" data-id="${x.s}" aria-label="Open ${n} on Steam"><i data-olnb="${x.s}"></i><span><b>${n}</b><span class="m">${esc(under)}</span></span></button>${ut?`<div class="olnkn">${x.u>0?`<button class="bt" data-do="prlav" data-id="${x.s}">${ic('bell-off')}Turn off</button>`:''}<button class="bt ikon" data-do="olnunder" data-id="${x.s}" aria-expanded="true" aria-label="Close the price of ${n}">${ic('chevron-down')}</button></div>`:olnGraf(x)+(har(x)?'<span></span>':olnBjelle(x))}<div class="olnp">${!har(x)&&olnLavest(x)?'<span class="olnla">Lowest yet</span>':''}${r?`<em>-${r}%</em>`:''}${r?`<s>${nf(Math.round(x.f/100))}</s>`:''}${x.g||p!==null?`<strong>${x.g?'Free':olnKr(p)}</strong>`:`<span class="m">${x.k||x.h.length||x.f!==null?'No price yet':olnGang||!store.onsker?.t?'':'No price'}</span>`}${gkfLenke(gf)}</div><button class="bt ikon olnx" data-do="olnbort" data-id="${x.s}" aria-label="Remove ${n}">${ic('x')}</button>${ut?prlHtml(x):''}</li>`;
}
// Med «Show all» fylles bare radene nær skjermen. De andre holder plassen sin og fylles når de er på vei inn, så 1000 ønsker er like raske som 40.
const OLNNAER=900,OLNTOPP=12,OLNH=new Map;let olnKart=new Map,olnHar=()=>false,olnSpor='',olnVer=0,olnFok='',olnSer=null,olnBredde=0;
const olnTom1=x=>`<li class="oln olntom" data-s="${x.s}"></li>`;
// Står noe nytt på en rad som ikke er skrevet i teksten til siden, skal siden likevel tegnes på nytt.
function olnMerk(V){const s=V.map(x=>{const f=gkfPris(x);return[x.s,x.n,olnPris(x),x.f,x.til,x.d,x.k,x.g,x.u,x.h.length,x.h.at(-1),olnHar(x),prlApen===x.s,prlDra?.s===x.s&&prlDra.v,f?.i,f?.p,f&&gnNy(f)].join()}).join('\n')+olnGang+!store.onsker?.t;if(s!==olnSpor){olnSpor=s;olnVer++}return olnVer}
function olnFyll(e){
  const x=e?.matches('.olntom')&&olnKart.get(e.dataset.s);if(!x)return;const m=document.createElement('template');m.innerHTML=olnRad(x,olnHar);const r=m.content.firstChild;e.className=r.className;e.style.minHeight='';e.replaceChildren(...r.childNodes);for(const t of e.querySelectorAll('[data-tip]'))t.setAttribute('aria-label',t.dataset.tip);olnBilder(e);
}
// En rad langt unna slippes igjen, men aldri den du står på.
function olnSlipp(e){if(e.matches('.olntom')||e.contains(document.activeElement))return;const h=e.offsetHeight;OLNH.set(e.dataset.s,h);e.style.minHeight=h+'px';e.className='oln olntom';e.replaceChildren()}
function olnSynlig(){
  const T=[...document.querySelectorAll('.olntom')];if(!T.length){olnSer?.disconnect();olnSer=null;return}if(olnSer?.ul===T[0].parentElement)return;olnSer?.disconnect();
  const b=T[0].parentElement.clientWidth;if(b!==olnBredde){olnBredde=b;OLNH.clear()}for(const e of T)if(OLNH.has(e.dataset.s))e.style.minHeight=OLNH.get(e.dataset.s)+'px';
  // Det som er på skjermen nå, fylles før siden vises. Les alle plassene først, så siden bare regnes ut én gang.
  const N=T.filter(e=>{const r=e.getBoundingClientRect();return e.dataset.s===olnFok||r.bottom>-200&&r.top<innerHeight+200});for(const e of N)olnFyll(e);
  const r=faRuller();olnSer=new IntersectionObserver(E=>{let ny=false;for(const o of E)if(!o.target.isConnected)continue;else if(o.isIntersecting){ny||=o.target.matches('.olntom');olnFyll(o.target)}else olnSlipp(o.target);if(ny)setTimeout(gkfPaaSkjermen,300)},{root:r===document.scrollingElement?null:r,rootMargin:OLNNAER+'px 0px'});olnSer.ul=T[0].parentElement;for(const e of T)olnSer.observe(e);
}
// Høyst tre gratis spill øverst, de som slutter først, og bare dem du ikke har.
function olnGratis(){
  const A=(demo?GRATISPROVE():gratisLedige((GRATIS||[]).filter(gratisGjelder))).sort((a,b)=>rekke(a.d,b.d)).slice(0,3);if(!A.length)return'';
  return`<section class="olngs" aria-label="Free now"><div class="olng" style="--k:${A.length}">${A.map(x=>`<article><i data-gratis="${esc(x.id)}"></i><div><b>${esc(x.n)}</b><span>${x.d?`Free until ${until(x.d)<=0?'today':until(x.d)===1?'tomorrow':fmt(from(x.d),{weekday:'long',day:'numeric',month:'long'})}`:'Free now'}</span><p><button class="bt" data-do="gratishent" data-id="${esc(x.id)}">Get it on ${x.b}</button>${gratisKlikk.has(x.id)?`<button class="bt" data-do="gratishar" data-id="${esc(x.id)}" aria-label="I got ${esc(x.n)}">Got it</button>`:''}</p></div></article>`).join('')}</div></section>`;
}
const olnFunn=()=>!olnQ.trim()||olnTreff===null?'':`<div class="olnf">${olnTreff==='sok'?'<p class="m">Searching…</p>':olnTreff==='feil'?'<p class="m">Couldn’t search right now. Try again.</p>':olnTreff.length?olnTreff.map((r,i)=>{const har=olnL().some(x=>x.s===r.s&&olnMed(x));return`<button type="button" data-do="olnlegg" data-id="${i}"${i===rkNr?' class="rkvalgt"':''} ${har?'disabled':''}><i data-olnb="${r.s}"></i><span><b>${esc(r.n)}</b>${r.o?`<span class="m">${esc(r.o)}</span>`:''}</span>${har?'<span class="m">Added</span>':ic('plus')}</button>`}).join(''):'<p class="m">Nothing on Steam with that name.</p>'}</div>`;
function onskeside(){
  hentGratis();hentSteamliste();const L=olnListe(),H=new Set(L.length?bibliotek().filter(x=>x.k.length).flatMap(navnene):[]),har=x=>H.has(likt(x.n)),V=olnAlle?L:L.slice(0,OLNVIS),fyll=(x,i)=>i<(V.length>OLNVIS?OLNTOPP:OLNVIS)?olnRad(x,har):olnTom1(x),steam=k=>demo||slPaa('o')?'':`<button class="bt${k}" data-do="olnsteam">${ic('download')}Get your Steam wishlist</button>`;
  olnKart=new Map(V.map(x=>[x.s,x]));olnpSist=olnpPriser();olnHar=har;olnFok=document.activeElement?.closest?.('.oln')?.dataset.s||'';
  const felt=`<div class="olnlin"><div class="olnsok"><label class="sfl">${ic('plus')}<input class="in" id="olnsok" maxlength="80" autocomplete="off" spellcheck="false" placeholder="Add a game" aria-label="Add a game" value="${esc(olnQ)}"></label><div id="olnf" role="status">${olnFunn()}</div></div>${L.length>1?`<div class="ss" role="group" aria-label="Order">${OLNORD.map(([k,n])=>`<button data-do="olnsort" data-id="${k}" aria-pressed="${olnSort===k}">${n}</button>`).join('')}</div>`:''}</div>`;
  return['Wishlist','',gkfKnapp(gkfPriser().filter(([x])=>!har(x)).length,'gkfpris')+(L.length?steam(''):''),olnGratis()+`<section class="olns">${felt}${kspLinjer()}${L.length?`<ul${V.length>OLNVIS?` data-v="${olnMerk(V)}"`:''}>${V.map(fyll).join('')}</ul>${L.length>V.length?`<button class="bt olnm" data-do="olnalle">Show all ${nf(L.length)}</button>`:''}`:'</section><section>'+tomSide('heart','No games yet',steam(' bk')?'Add a game, or bring in the ones you have on Steam.':'Add a game to follow its price on Steam.',steam(' bk'))}</section>`];
}
function settOnsker(){setTimeout(gkfPaaSkjermen,300);olnBilder(document);olnSynlig()}
// Bildet beholdes som element, så det ikke pakkes ut på nytt hver gang siden tegnes. Brukes også av gratisspillene (slipp.js).
const OLNB=new WeakMap;function olnBildeI(e,i){if(!i){if(!e.firstChild)e.innerHTML=ic('gamepad-2');return}let k=OLNB.get(i);if(k&&k.parentElement===e)return;if(!k||k.isConnected){k=new Image;k.src=i.src;k.alt='';OLNB.set(i,k)}e.replaceChildren(k)}
function olnBilder(rot){for(const e of rot.querySelectorAll('[data-olnb]')){const id=e.dataset.olnb;olnBildeI(e,own&&bilde('vare:'+id,()=>desk.fs.readFile('varebilde:'+id),1))}}
const OLNPROVE=()=>[['Ember Crown',22900,59900,'8',[[300,59900],[210,41900],[196,59900],[90,29900],[76,59900],[3,22900]]],['Tidewatch',35900,59900,'8',[[300,59900],[180,44900],[170,59900],[3,35900]]],['Orbit League',31900,31900,'',[[300,31900],[120,28700],[108,31900]]],['Northlight',null,null,'',[]]].map(([n,p,f,t,h],i)=>({s:String(i+1),n,p,f,til:t?+dayAt(-t):0,d:p===null?key(dayAt(-56)):'',k:p===null?1:0,h:h.map(([d,v])=>[key(dayAt(d)),v]),...(i?{}:{u:250})}));
/* ---------- Søket og knappene ---------- */
// Bare det du skriver, sendes til Steam, og først når du har stoppet et øyeblikk.
const olnTegn=()=>{const e=$('olnf');if(e){e.innerHTML=olnFunn();settOnsker()}};
async function olnFinn(){
  const t=olnQ.trim(),nr=++olnNr;if(t.length<2){olnTreff=null;return olnTegn()}if(!own){olnTreff=[];return olnTegn()}if(!Array.isArray(olnTreff)){olnTreff='sok';olnTegn()}
  let R;try{R=JSON.parse(await desk.fs.readFile('steamsok:'+t,'utf8')).filter(r=>/^\d{1,10}$/.test(r?.s)&&r.n).slice(0,6)}catch{R='feil'}if(nr!==olnNr)return;olnTreff=R;if(Array.isArray(R)){const t=likt(olnQ),ny=r=>!olnL().some(x=>x.s===r.s&&olnMed(x)),lik=R.findIndex(r=>likt(r.n)===t);if(lik>0)R.unshift(...R.splice(lik,1));/* Har du akkurat det du skrev, legger Enter ikke til noe annet. */rkNr=lik>=0&&!ny(R[0])?-1:R.findIndex(ny)}olnTegn();
}
const olnStopp=()=>{clearTimeout(olnTid);olnTid=0;olnNr++;olnTreff=null},olnTom=()=>{olnStopp();olnQ=''};
document.addEventListener('input',e=>{if(e.target.id!=='olnsok')return;olnStopp();olnQ=e.target.value;olnTegn();if(olnQ.trim().length>=2)olnTid=setTimeout(olnFinn,300)});
document.addEventListener('keydown',e=>{if(e.key!=='Escape'||!e.target.closest?.('.olnsok')||!olnQ)return;e.preventDefault();e.stopPropagation();olnTom();$('olnsok').value='';olnTegn();$('olnsok').focus()},true);
// Enter tar raden som er merket: det du skrev, ellers det øverste treffet du ikke har. Pilene flytter merket.
document.addEventListener('keydown',e=>{if(e.target.id!=='olnsok'||e.isComposing||!Array.isArray(olnTreff))return;rkTast(e,'#olnf button');if(e.key!=='Enter')return;const r=olnTreff[rkNr];if(r&&!olnL().some(x=>x.s===r.s&&olnMed(x))){e.preventDefault();olnLegg(r)}});
document.addEventListener('pointerdown',e=>{if((olnTid||olnTreff!==null)&&!e.target.closest?.('.olnsok')){olnStopp();olnTegn()}});
document.addEventListener('focusin',e=>{if(e.target.id==='olnsok'&&olnTreff===null&&olnQ.trim().length>1)olnFinn()});
const olnX=s=>olnL().find(x=>x.s===s);
// Legger spillet på ønskelisten og henter prisen. Brukes også av Add a game på Up next (kodel.js).
function olnTa(r){
  let x=olnX(r.s);if(x){delete x.x;delete x.ny;delete x.wb;x.e=1}else{store.onsker??={t:0,l:[]};x={s:r.s,n:r.n.slice(0,120),d:DATO.test(r.d)?r.d:'',e:1,p:null,f:null,til:0,h:[]};store.onsker.l.push(x)}
  save();olnHent(new Set([r.s]));return x;
}
function olnLegg(r){
  if(!r)return;olnTom();const f=$('olnsok');if(f)f.value='';const x=olnTa(r);glBort();draw();$('olnsok')?.focus({preventScroll:true});say(`Added ${visX(x)}.`);
}
/* Faller en pris mens du ser på listen, glir den gamle til side, den nye kommer inn, og spillet glir opp til plassen sin (Mathias valgte A 2.1.2027, an-prisfall). */
// Dette er det eneste på Wishlist som beveger seg uten et trykk, og bare når en pris på skjermen faktisk er en annen enn sist.
// olnpSist er prisene slik de står på siden nå. En rad langt nede er tom, så prisen kan ikke leses av den.
let olnpSist=new Map;const olnpPriser=()=>new Map([...olnKart].map(([s,x])=>[s,olnPris(x)===null?'':olnKr(olnPris(x))]));
const olnpDeler=e=>[e,...['strong','s','em'].map(s=>e.querySelector('.olnp '+s))],olnpLes=()=>glAlle('#view .oln').map(e=>{const r=e.getBoundingClientRect(),syn=glSynlig(r);return{e,D:syn?olnpDeler(e):[],id:e.dataset.s,t:r.top,syn}});
const olnpFor=()=>page!=='wishlist'?null:{P:olnpSist,M:new Map(olnpLes().map(x=>[x.id,{...x,r:x.D[1]?.getBoundingClientRect(),G:x.D.map(d=>d?glGaar(d):[])}]))};
function olnpGli(F){
  if(!F)return;const ny=x=>!!F.P.get(x.id)&&!!olnpSist.get(x.id)&&F.P.get(x.id)!==olnpSist.get(x.id),endret=F.P!==olnpSist&&[...olnpSist.keys()].some(id=>ny({id}));
  if(!endret&&![...F.M.values()].some(f=>f.G.some(g=>g.length)))return;
  // Gjør siden plass etter et trykk (glBort), flytter glFlytt radene.
  const L=olnpLes().map(x=>({...x,f:F.M.get(x.id)})).filter(x=>x.f),ledig=glNaa()>=glBortTil,flytt=ledig&&endret,m=innerHeight/2;
  const S=L.filter(x=>x.syn||x.f.syn).map(x=>({...x,ny:!!x.D[1]&&ny(x),s:x.D[2]?.getBoundingClientRect()}));
  for(const{e,D:[,p,s,em],f,t,ny,s:r,D}of S){
    const y=Math.max(-m,Math.min(m,f.t-t)),z={background:'var(--card)',position:'relative',zIndex:y>0?2:1};if(flytt&&Math.abs(y)>1)glSpill(e,[{transform:`translateY(${y}px)`,...z},{transform:'none',...z}],{duration:400,easing:GLSTOR});else if(ledig&&!flytt&&f.e!==e)glVidere(e,f.G[0]||[]);
    if(!ny){if(f.e!==e)D.forEach((d,j)=>{if(j&&d)glVidere(d,f.G[j]||[])});continue}
    if(s&&f.r){const a=getComputedStyle(s).color,transformOrigin='100% 50%';glSpill(s,[{transform:`translateX(${f.r.right-r.right-20}px) scale(${(f.r.height/r.height).toFixed(2)})`,transformOrigin,textDecorationColor:'transparent',color:getComputedStyle(p).color},{transform:'none',transformOrigin,textDecorationColor:a,color:a}],{duration:400,easing:GLSTOR})}
    glSpill(p,[{opacity:0,transform:'translateY(12px)'},{opacity:1,transform:'none'}],{duration:260,delay:180,fill:'backwards'});if(em)glSpill(em,[{opacity:0,transform:'scale(.8)'},{opacity:1,transform:'none'}],{duration:220,delay:240,fill:'backwards'});
  }
}
const OLNDO={olnsort:k=>{olnSort=k;glBort();try{localStorage.setItem('altmulig-onskesort',k)}catch{}draw()},olnalle:()=>{olnAlle=true;draw()},olnlegg:i=>olnLegg(Array.isArray(olnTreff)&&olnTreff[i]),olnunder:s=>prlAapne(s,prlApen!==s),olngraf:s=>prlAapne(s),prlav:s=>prlAv(s),
  olnute:s=>{const x=olnX(s);if(!x)return;if(x.u===0)delete x.u;else x.u=0;save();draw()},olnapne:s=>{const x=(demo?OLNPROVE():olnL()).find(x=>x.s===s);if(x)launch({n:visX(x),u:'https://store.steampowered.com/app/'+s})},
  olnbort:s=>{const x=olnX(s);if(!x)return;const e=x.e;x.x=1;delete x.e;varselBorte(i=>i==='onske'+s||i==='onskeute'+s);undone=()=>{delete x.x;if(e)x.e=1;glBort()};const K=()=>[...document.querySelectorAll('.oln')],a=document.activeElement,i=a?.matches('.olnx')?K().indexOf(a.closest('.oln')):-1;save();glBort();draw();if(i>=0){const r=K()[Math.min(i,K().length-1)];olnFyll(r);(r?.querySelector('.olnx')||$('olnsok'))?.focus()}say(`Removed ${visX(x)}.`,true)},
  olnsteam:()=>{if(!own||demo)return say('Works in the app on your PC.');if(!sjekkNokkel()){velgDel('Connections');location.hash='innstillinger';return say('Connect Steam first.',null,'',{slag:'info'})}slBytt('o',true)}};
