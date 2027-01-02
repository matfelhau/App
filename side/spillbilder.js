/* Dine egne bilder på siden for et spill: vinduet for å velge toppbilde, toppbildet som bytter av seg selv, bildene i ruta til venstre, og linjen som følger med når du ruller. Settes inn foran start.js av build.py. */
// store.sider[spill].skift er true eller false når du har valgt om toppbildet skal bytte. Uten valg bytter det når du ikke har valgt et bilde selv.
const SKT=9e3,SKMIN=3,SKMAKS=5,SKB=new Map,SKLES=new Map,SKFEIL=new Set;let sk={n:'',i:0,t:0},skNaa=null,sgFolger=null;
// Bildene av spillet, det nyeste først. De ligger også klare for det store bildet, så piltastene går gjennom dem.
function sgBildene(x){hentSkjerm(3e5);SBT.clear();SBV=sbListe().L.filter(b=>b.n===x.n&&(!sgDatoInne||b.t<=Date.now()));SBB=sbBunker(SBV);return SBV}
// Listene over bilder og opptak leses på nytt etter hver start. Åpner du et spill før de er lest, holdes plassen av med antallene fra sist: fanen Screenshots og raden med klipp, så ingenting skyves ned.
// sistTa('spillmed')={spill: [antall bilder, antallet over raden]}.
const sgListerVent=()=>own&&!demo&&!playing()&&(SB===null||!OQL&&!oqFeil),sgSist=()=>{const o=sistTa('spillmed')?.[sideNavn];return sgListerVent()&&Array.isArray(o)?o:null},sgAntBilder=()=>SBV.length||+sgSist()?.[0]||0;
function sgKlippRad(x){
  if(own)oqLes();const o=sgSist(),n=o&&/^[\d,]{1,9}$/.test(o[1])?o[1]:'';if(n)return`<section class="cls" aria-hidden="true">${hdr(`Clips and screenshots<small>${n}</small>`,'','<button class="bt" data-do="clalle" tabindex="-1">See all</button>')}<div class="oqgr">${'<div class="oqt"><div class="oqtb"><span class="oqb"></span></div><div class="oqtn"><b>&nbsp;</b></div></div>'.repeat(Math.min(+n.replace(/,/g,''),CLSTRIPE))}</div></section>`;
  let h;clEgen=true;try{h=clStripe(x)}finally{clEgen=false}if(own&&!demo&&SB&&OQL&&!sgDatoInne){const ny=[SBV.length,/<small>([\d,]+)</.exec(h)?.[1]||''],{[sideNavn]:f,...R}=sistTa('spillmed')||{};if(f?.join()!==ny.join())sistGjem('spillmed',Object.fromEntries([...Object.entries(R).slice(-79),[sideNavn,ny]]))}return h;
}
const sgSkifter=x=>sgInfo(sideFor(x)).skift??!egetBilde(x);
// Toppbildet bytter bare mellom bilder som spillet selv, Steam eller Minecraft har lagret. Et bilde fra Windows vises aldri uten at du ber om det.
function sgSkift(x){
  if(!sgSkifter(x))return[];const A=SBV.filter(b=>!b.sky&&!SKFEIL.has(b.id)&&b.k!=='Windows'&&b.k!=='Game Bar'),F=A.filter(b=>b.f).slice(0,SKMAKS),R=A.filter(b=>!b.f),n=Math.min(SKMAKS-F.length,R.length),L=[...F,...Array.from({length:n},(_,i)=>R[Math.floor(i*R.length/n)])];return L.length<SKMIN?[]:L;
}
const sgFest=(x,S)=>`<div class="sgfl" id="sgfl" inert><div>${spillIko(x)}<b class="el">${esc(visX(x))}</b><span class="m">${x.min>=1?spillTid(x):''}</span><nav aria-label="Parts of the page">${sgFaneRad(S,false)}</nav>${x.v||x.s!=='ikke'?spillKnapp(x):''}</div></div>`;
const sgAlbum=()=>`<div class="sgx"><button class="sbk" data-do="sgfane" data-id="bilder" data-sb="${SBV[0].id}" aria-label="Show your pictures from this game"><i>${ic(SBV[0].sky?'globe':'image')}</i></button><p class="m">${stor1(sbDag(SBV[0].t,true))}, ${sbKlokke(SBV[0].t)}</p></div>`;

// Et bilde fra et spill kan være flere megabyte, så det gjøres mindre før det brukes. Ingenting lagres. De tre som sist var i bruk, står igjen når du går ut av siden, så toppbildet er der når du kommer tilbake.
// Tegnes siden på nytt mens bildet leses, venter begge på den samme lesingen.
function skBilde(b){
  const h=SKB.get(b.id);if(h){SKB.delete(b.id);SKB.set(b.id,h);return Promise.resolve(h)}
  if(!SKLES.has(b.id))SKLES.set(b.id,skLesInn(b).finally(()=>SKLES.delete(b.id)));return SKLES.get(b.id);
}
async function skLesInn(b){
  const u=await desk.fs.readFile('stortbilde:'+b.id);if(!/^data:image\/(png|jpeg|webp);base64,/.test(u))throw Error('bilde');const i=new Image;i.src=u;await i.decode();const s=Math.min(1,1600/i.naturalWidth),c=document.createElement('canvas');c.width=Math.round(i.naturalWidth*s);c.height=Math.round(i.naturalHeight*s);c.getContext('2d').drawImage(i,0,0,c.width,c.height);
  SKB.set(b.id,c);if(SKB.size>SKMAKS+1)SKB.delete(SKB.keys().next().value);return c;
}
const skRolig=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
let sgPaa='',skGang=0; // går bare mens siden for et spill er åpen
// Settes inn etter hver tegning, så bildet ikke forsvinner når tallene på siden er nye.
// Var linjen øverst framme før tegningen (sgPaa), står den der med en gang. Ellers var den borte til observatøren svarte, og blinket hver gang.
function settSkift(){
  sgFolger?.disconnect();clearInterval(skGang);if(page!=='spill'||!sideNavn){while(SKB.size>3)SKB.delete(SKB.keys().next().value);skNaa=null;sgPaa='';return}
  const he=document.querySelector('#view .hs>.he'),fl=$('sgfl'),maal=he||document.querySelector('.sgfa');if(fl&&sgPaa===location.hash){fl.firstElementChild.style.transition='none';fl.classList.add('paa');fl.inert=false}if(fl&&maal){sgFolger=new IntersectionObserver(([o])=>{const ute=!o.isIntersecting&&o.boundingClientRect.top<200;fl.classList.toggle('paa',ute);fl.inert=!ute;fl.firstElementChild.style.transition='';sgPaa=ute?location.hash:''},{root:document.body.classList.contains('own')?$('main'):null});sgFolger.observe(maal)}
  if(he&&skStart(medNavn(sideNavn))){skVis(false);skGang=setInterval(skNeste,1e3)}
}
// Hvor mange bilder toppbildet bytter mellom nå.
function skStart(x){const S=sgSkift(x);if(sk.n!==x.n)sk={n:x.n,i:0,t:Date.now()};if(sk.i>=S.length)sk.i=0;return S.length}
// Første gang leses bildet fra disken, og da står bildet av spillet der alt. Det glir over, slik det gjør når toppbildet bytter selv. Tegnes siden på nytt imens, fortsetter det der det var.
let skGlir={id:'',t:0};
async function skVis(myk=true){
  const x=medNavn(sideNavn),S=sgSkift(x),b=S[sk.i],n=sk.n;if(!b)return;if(!SKB.has(b.id))myk=true;let c;try{c=await skBilde(b)}catch{c=null}
  const he=document.querySelector('#view .hs>.he');if(!he||sk.n!==n||S[sk.i]!==b||page!=='spill'||!sideNavn)return;if(!c){SKFEIL.add(b.id);skStart(x)?skVis(false):draw();return}
  const e=document.createElement('span'),gml=he.querySelectorAll('.sgsk');e.className='bi sgsk';if(myk&&!gml.length)skGlir={id:b.id,t:Date.now()};const gaatt=Date.now()-skGlir.t,midt=skGlir.id===b.id&&gaatt<800;if(!skRolig()&&(myk||midt)){e.classList.add('inn');if(midt)e.style.animationDelay=-gaatt+'ms'}const k=document.createElement('canvas');k.width=c.width;k.height=c.height;k.getContext('2d').drawImage(c,0,0);e.dataset.bilde=b.id;e.append(k);const siste=[...he.querySelectorAll(':scope>.bi')].at(-1);siste?siste.after(e):he.prepend(e);he.classList.add('harsk');gml.length&&setTimeout(()=>gml.forEach(g=>g.remove()),myk?900:0);
}
// Bytter aldri mens et spill er foran, mens noe er åpent oppå siden, eller når Windows er satt til å vise færre bevegelser.
function skNeste(){if(page!=='spill'||!sideNavn||!skStart(medNavn(sideNavn))||Date.now()-sk.t<SKT||skRolig()||roBorte()||playing()||$('dlg').open||$('smeny'))return;const N=skStart(medNavn(sideNavn));sk.t=Date.now();if($('sgfl')?.classList.contains('paa'))return;sk.i=(sk.i+1)%N;skVis()}

// Vinduet for å velge toppbilde: seks av dine egne bilder, favorittene først, og en fil.
function sgVelgBilde(){
  const x=medNavn(sideNavn),b=$('sgmer');if(!b||venterPåFil())return;const L=[...SBV.filter(q=>q.f),...SBV.filter(q=>!q.f)].filter(q=>!q.sky).slice(0,6),n=sideFor(x);if(!L.length&&!egetBilde(x))return velgBilde(x);
  const r=b.getBoundingClientRect();meny([['folder','Choose a file',()=>velgBilde(x)],...(egetBilde(x)?[['undo-2','Use the picture from the game',()=>BDO.bbildevekk(x.id)]]:[])],r.left,r.bottom+6);const m=$('smeny');if(!L.length)return;m.classList.add('sgvb');
  m.insertAdjacentHTML('afterbegin',`<div class="sgvh"><b>Your screenshots</b><span class="m">${fl(SBV.length,'picture')}</span></div><div class="sgv6">${L.map(q=>`<button class="sbk" data-sb="${q.id}" aria-label="${esc(sbNavn(q))}"><i>${ic('image')}</i></button>`).join('')}</div><hr>`);
  for(const e of m.querySelectorAll('[data-sb]')){e.synes=true;sbHent(e);e.onclick=()=>{const q=sbFinn(e.dataset.sb);m.remove();if(q)sbSomBilde(q)}}sbKjor();m.style.left=Math.max(8,Math.min(r.left,innerWidth-m.offsetWidth-8))+'px';m.style.top=Math.max(8,Math.min(r.bottom+6,innerHeight-m.offsetHeight-8))+'px';m.querySelector('button').focus();
}
const SKDO={sgalle:()=>{clGaa('bilde',medNavn(sideNavn).n)}};
