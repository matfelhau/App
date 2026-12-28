/* Dine egne bilder på siden for et spill: de tre fra sist, vinduet for å velge toppbilde, toppbildet som bytter av seg selv, bildene i ruta til venstre, og linjen som følger med når du ruller. Settes inn foran start.js av build.py. */
// store.sider[spill].skift er true eller false når du har valgt om toppbildet skal bytte. Uten valg bytter det når du ikke har valgt et bilde selv.
const SKT=9e3,SKMIN=3,SKMAKS=5,SKB=new Map,SKFEIL=new Set;let sk={n:'',i:0,t:0},skNaa=null,sgFolger=null;
// Bildene av spillet, det nyeste først. De ligger også klare for det store bildet, så piltastene går gjennom dem.
function sgBildene(x){hentSkjerm(3e5);SBT.clear();SBV=sbListe().L.filter(b=>b.n===x.n&&(!sgDatoInne||b.t<=Date.now()));SBB=sbBunker(SBV);return SBV}
const sgSkifter=x=>sgInfo(sideFor(x)).skift??!egetBilde(x);
// Toppbildet bytter bare mellom bilder som spillet selv, Steam eller Minecraft har lagret. Et bilde fra Windows vises aldri uten at du ber om det.
function sgSkift(x){
  if(!sgSkifter(x))return[];const A=SBV.filter(b=>!b.sky&&!SKFEIL.has(b.id)&&b.k!=='Windows'&&b.k!=='Game Bar'),F=A.filter(b=>b.f).slice(0,SKMAKS),R=A.filter(b=>!b.f),n=Math.min(SKMAKS-F.length,R.length),L=[...F,...Array.from({length:n},(_,i)=>R[Math.floor(i*R.length/n)])];return L.length<SKMIN?[]:L;
}
const sgFra=t=>sbDag(t,true).replace(/^(?=\d)/,'');
// Det som ligger oppå toppbildet: strekene, knappen og de tre fra sist.
function sgPynt(x){
  const S=sgSkift(x),B=SBB[0],siste=gameSess().findLast(s=>s.n===sideFor(x)),L=B?B.L.slice(0,3).reverse():[];if(sk.n!==x.n)sk={n:x.n,i:0,t:Date.now()};if(sk.i>=S.length)sk.i=0;
  return`${S.length?`<div class="sgst"><div>${S.map((b,i)=>`<button data-do="sgskift" data-id="${i}" aria-label="Show your picture from ${sgFra(b.t)}"><i></i></button>`).join('')}</div><span id="sgsd"></span></div>`:''}${L.length?`<div class="sgs3"><span>${siste&&B.s===siste?'Last time':`From ${sgFra(B.L[0].t)}`}</span><div>${L.map(b=>`<button class="sbk" data-do="sbapne" data-id="${b.id}" data-sb="${b.id}" aria-label="${esc(sbNavn(b))}"><i>${ic(b.sky?'globe':'image')}</i></button>`).join('')}</div></div>`:''}`;
}
const sgFest=(x,S)=>`<div class="sgfl" id="sgfl" inert><div>${spillIko(x)}<b class="el">${esc(x.n)}</b><span class="m">${x.min>=1?spillTid(x):''}</span><nav aria-label="Parts of the page">${sgFaneRad(S,false)}</nav>${x.v||x.s!=='ikke'?spillKnapp(x):''}</div></div>`;
const sgAlbum=()=>`<div class="sgx"><button class="sbk" data-do="sgfane" data-id="bilder" data-sb="${SBV[0].id}" aria-label="Show your pictures from this game"><i>${ic(SBV[0].sky?'globe':'image')}</i></button><p class="m">${stor1(sbDag(SBV[0].t,true))}, ${sbKlokke(SBV[0].t)}</p></div>`;

// Et bilde fra et spill kan være flere megabyte, så det gjøres mindre før det brukes. Ingenting lagres.
async function skBilde(b){
  if(SKB.has(b.id))return SKB.get(b.id);const u=await desk.fs.readFile('stortbilde:'+b.id);if(!/^data:image\/(png|jpeg|webp);base64,/.test(u))throw Error('bilde');const i=new Image;i.src=u;await i.decode();const s=Math.min(1,1600/i.naturalWidth),c=document.createElement('canvas');c.width=Math.round(i.naturalWidth*s);c.height=Math.round(i.naturalHeight*s);c.getContext('2d').drawImage(i,0,0,c.width,c.height);
  SKB.set(b.id,c);if(SKB.size>SKMAKS+1)SKB.delete(SKB.keys().next().value);return c;
}
const skRolig=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
let skGang=0; // går bare mens siden for et spill er åpen
// Settes inn etter hver tegning, så bildet ikke forsvinner når tallene på siden er nye.
function settSkift(){
  sgFolger?.disconnect();clearInterval(skGang);if(page!=='spill'||!sideNavn){SKB.clear();skNaa=null;return}
  sgMndSynlig();const he=document.querySelector('#view .hs>.he'),fl=$('sgfl'),maal=he||document.querySelector('.sgfa');if(fl&&maal){sgFolger=new IntersectionObserver(([o])=>{const ute=!o.isIntersecting&&o.boundingClientRect.top<200;fl.classList.toggle('paa',ute);fl.inert=!ute},{root:document.body.classList.contains('own')?$('main'):null});sgFolger.observe(maal)}
  if(he&&document.querySelector('.sgst')){skVis(false);skGang=setInterval(skNeste,1e3)}
}
async function skVis(myk=true){
  const x=medNavn(sideNavn),S=sgSkift(x),b=S[sk.i],n=sk.n;if(!b)return;let c;try{c=await skBilde(b)}catch{c=null}
  const he=document.querySelector('#view .hs>.he');if(!he||sk.n!==n||S[sk.i]!==b||page!=='spill'||!sideNavn)return;if(!c){SKFEIL.add(b.id);draw();return}
  const e=document.createElement('span'),gml=he.querySelectorAll('.sgsk');e.className='bi sgsk'+(myk&&!skRolig()?' inn':'');const k=document.createElement('canvas');k.width=c.width;k.height=c.height;k.getContext('2d').drawImage(c,0,0);e.append(k);const siste=[...he.querySelectorAll(':scope>.bi')].at(-1);siste?siste.after(e):he.prepend(e);he.classList.add('harsk');gml.length&&setTimeout(()=>gml.forEach(g=>g.remove()),myk?900:0);
  he.querySelectorAll('.sgst button').forEach((q,i)=>{q.classList.toggle('sgse',i<sk.i);q.classList.toggle('sgna',i===sk.i);q.setAttribute('aria-current',i===sk.i)});if($('sgsd'))$('sgsd').textContent=`Your picture from ${sgFra(b.t)}`;
}
// Bytter aldri mens et spill er foran, mens noe er åpent oppå siden, eller når Windows er satt til å vise færre bevegelser.
function skNeste(){if(page!=='spill'||!sideNavn||!document.querySelector('.sgst')||Date.now()-sk.t<SKT||skRolig()||document.hidden||playing()||$('dlg').open||$('smeny'))return;const N=document.querySelectorAll('.sgst button').length;sk.t=Date.now();if($('sgfl')?.classList.contains('paa'))return;sk.i=(sk.i+1)%N;skVis()}

// Vinduet for å velge toppbilde: seks av dine egne bilder, favorittene først, og en fil.
function sgVelgBilde(){
  const x=medNavn(sideNavn),b=document.querySelector('.sgbi');if(!b||venterPåFil())return;const L=[...SBV.filter(q=>q.f),...SBV.filter(q=>!q.f)].filter(q=>!q.sky).slice(0,6),n=sideFor(x);if(!L.length&&!egetBilde(x))return velgBilde(x);
  const r=b.getBoundingClientRect();meny([['folder','Choose a file',()=>velgBilde(x)],...(egetBilde(x)?[['undo-2','Use the picture from the game',()=>BDO.bbildevekk(x.id)]]:[])],r.right-326,r.bottom+6);const m=$('smeny');if(!L.length)return;m.classList.add('sgvb');
  m.insertAdjacentHTML('afterbegin',`<div class="sgvh"><b>Your screenshots</b><span class="m">${fl(SBV.length,'picture')}</span></div><div class="sgv6">${L.map(q=>`<button class="sbk" data-sb="${q.id}" aria-label="${esc(sbNavn(q))}"><i>${ic('image')}</i></button>`).join('')}</div><hr>`);
  for(const e of m.querySelectorAll('[data-sb]')){e.synes=true;sbHent(e);e.onclick=()=>{const q=sbFinn(e.dataset.sb);m.remove();if(q)sbSomBilde(q)}}sbKjor();m.style.left=Math.max(8,Math.min(r.right-m.offsetWidth,innerWidth-m.offsetWidth-8))+'px';m.style.top=Math.max(8,Math.min(r.bottom+6,innerHeight-m.offsetHeight-8))+'px';m.querySelector('button').focus();
}
const SKDO={sgskift:i=>{sk.i=+i;sk.t=Date.now();skVis()},sgvelg:sgVelgBilde,sgalle:()=>{sbSpill=medNavn(sideNavn).n;sfane='bilder';location.hash='spill'}};
