/* Det Grok har funnet om spillene dine, vist der det hører hjemme: bannere, versjoner og hendelser på Events, og priser på Wishlist. Nytt får blå kant og prikk til du har sett det (Mathias 1.1.2027, grok-nytt A). Settes inn foran start.js av build.py. */
// groknytt.js henter funnene, renser dem og husker hva som er sett: gnFunn(slag), gnNy(funn), gnSett(id) og gnErSett(id). Navn og lenke er skrevet av andre, så de vises bare som tekst, og lenken åpnes først når du trykker.
const gkfFunn=s=>own&&!demo&&loaded?gnFunn(s):[];
// En dag uten klokkeslett er hele dagen hos deg.
const gkfTid=(t,slutt)=>!t?null:slutt?+from(pluss(t,1))-6e4:+from(t);
/* ---------- Events ---------- */
const GKFVANLIG=new Set('the a an of and in to event events banner banners character characters limited time new version update phase rerun wish warp channel'.split(' ')),gkfOrd=n=>new Set((n.toLowerCase().match(/[\p{L}\p{N}]+(?:\.\d+)?/gu)||[]).filter(o=>!GKFVANLIG.has(o)));
// Det samme som MAYA alt har: likt navn i samme periode, eller samme slag på samme dager. Dagen kan være én forskjøvet, for serveren er foran oss.
function gkfLik(x,y,egne=true){
  const nær=(a,b)=>Math.abs(a-b)<=1.5*864e5,ut=q=>q.b||q.ut||q.a+14*864e5;if(x.a>ut(y)+2*864e5||y.a>ut(x)+2*864e5)return false;
  if(likt(x.n)===likt(y.n))return true;
  if(x.y===y.y&&x.y!=='e'&&(egne||x.y!=='b')&&nær(x.a,y.a)&&(!x.b||!y.b||nær(x.b,y.b)))return true;
  const[p,q]=[gkfOrd(x.n),gkfOrd(y.n)].sort((a,b)=>a.size-b.size);return p.size>0&&[...p].join('').length>3&&[...p].every(o=>q.has(o));
}
// To bannere går ofte på de samme dagene. To funn om bannere er derfor bare ett når navnet er det samme (egne=false).
// «Version 4.9 Phase II: Nova and Vale» heter «Nova and Vale» her, som bannerne MAYA leser selv.
const gkfNavn=n=>n.replace(/^version \d+(?:\.\d+)*(?:,? phase (?:\d+|[ivx]+))?\s*[:–-]\s*(?=\S)/i,'');
const gkfSamme=(a,b)=>likt(a)===likt(b)||!!gachaInfo(a)&&gachaInfo(a)[0]===gachaInfo(b)?.[0];
const gkfAlle=n=>gkfFunn('event').filter(f=>f.a&&gkfSamme(f.spill,n)).map(f=>({i:'g:'+f.i,y:f.y,n:f.y==='b'?gkfNavn(f.n):f.n,a:f.at||gkfTid(f.a),b:f.bt||gkfTid(f.b,true),u:f.u,gf:f.i,dag:!(f.at&&f.bt),ny:gnNy(f)}));
// Et funn uten slutt varer til neste versjon av spillet. Er den ikke kunngjort, men versjonen funnet hører til er kjent, står det i høyst 60 dager. Kjenner MAYA ingen versjon, står det i 14. En versjon samme dag som funnet er den det kom med.
const gkfUt=(x,V)=>{const n=Math.min(...V.filter(t=>t>x.a+1.5*864e5));return Number.isFinite(n)?n:x.a+(V.length?60:14)*864e5};
// har er det MAYA vet om spillet fra før, også det som er over.
function gkfFor(n){
  const F=gkfAlle(n);if(!F.length)return F;const nå=Date.now(),i0=evlMidt(nå),H=gkfHar(n),VT=[...F,...H].filter(x=>x.y==='v').flatMap(x=>[x.a,x.b]).filter(Boolean),V=[];
  for(const x of F)if(!x.b&&x.y!=='v')x.ut=gkfUt(x,VT);
  for(const x of F)if((x.y==='v'?x.a>=i0:(x.b||x.ut)>nå)&&!H.some(y=>gkfLik(x,y))&&!V.some(y=>gkfLik(x,y,false)))V.push(x);return V;
}
const gkfHar=n=>{const k=evlKilde(n);return[...evlL().filter(x=>k&&x.k===k).map(x=>({...x,a:evlMs(x.a,n),b:evlMs(x.b,n)})),...gqEvs(gqX(n),true).map(e=>({i:'o:'+e[0],y:'o',n:e[1],a:evlMidt(Date.now()),b:+from(pluss(e[2],1))-6e4}))]};
const gkfNye=()=>gkfFunn('event').some(gnNy)?gqSpill().flatMap(gkfFor).filter(x=>x.ny).length:0;
const gkfSe=i=>{if(i.startsWith('g:')&&!gnErSett(i.slice(2)))gnSett(i.slice(2))};
// Ba du om beskjed om noe Grok fant, og MAYA finner det selv etterpå, følger beskjeden med.
function gkfFlytt(f){let endret=false;for(const i in f)if(i.startsWith('g:'))for(const n of gqSpill()){const x=gkfAlle(n).find(x=>x.i===i),y=x&&gkfHar(n).find(y=>y.y!=='o'&&gkfLik(x,y));if(y){f[y.i]??=f[i];delete f[i];endret=true;break}}return endret}
/* ---------- Wishlist ---------- */
const GKFBUTIKK={'gog.com':'GOG','epicgames.com':'Epic','humblebundle.com':'Humble','fanatical.com':'Fanatical','greenmangaming.com':'Green Man Gaming','xbox.com':'Xbox','microsoft.com':'Microsoft'},gkfVert=u=>{try{return new URL(u).hostname.replace(/^(www|store)\./,'')}catch{return''}},gkfButikk=u=>GKFBUTIKK[gkfVert(u)]||gkfVert(u);
const gkfKr=p=>{const m=/^(\d[\d\s.]*)(?:,(\d\d))?\s*(?:kr|nok)\b/i.exec(p);return m?+(m[1].replace(/\D/g,'')+(m[2]||'00')):null};
// Prisen på Steam leser MAYA selv, så den er aldri et funn. Et annet sted må være billigere enn den.
// Funnene slås opp på navnet. Kartet lages på nytt når listen er ny.
let gkfKart=null;const gkfTil=n=>{if(!own||demo||!loaded||!GN.length)return[];if(gkfKart?.GN!==GN){const M=new Map;for(const f of gkfFunn('price')){const k=likt(f.spill);M.has(k)?M.get(k).push(f):M.set(k,[f])}gkfKart={GN,M}}return gkfKart.M.size&&gkfKart.M.get(likt(n))||[]};
function gkfPris(x){
  const L=gkfTil(x.n);if(!L.length)return null;const nå=Date.now(),P=olnPris(x);return L.filter(f=>!/(^|\.)steam(powered|community)\.com$/.test(gkfVert(f.u))&&!(f.b&&(f.bt||gkfTid(f.b,true))<=nå)&&!(f.a&&(f.at||gkfTid(f.a))>nå)).map(f=>({...f,kr:gkfKr(f.p)})).filter(f=>P===null||f.kr===null||f.kr<P).sort((a,b)=>(a.kr??1e9)-(b.kr??1e9))[0]||null;
}
const gkfPriser=()=>gkfFunn('price').some(gnNy)?olnVises().map(x=>[x,gkfPris(x)]).filter(([,f])=>f&&gnNy(f)):[];
// Uten pris står bare prosenten, aldri navnet på tilbudet: spillet kan være skjult.
const gkfLenke=f=>f?`<button class="gkflk" data-do="gkfapne" data-id="${esc(f.i)}"${f.b?` data-tip="Until ${esc(evlD(f.bt||gkfTid(f.b,true)))}"`:''}>${gnNy(f)?gkfPrikk('New'):''}<span>${esc(f.p||/\b\d{1,2}\s?% off\b/i.exec(f.n)?.[0]||'Offer')} on ${esc(gkfButikk(f.u))}</span>${ic('arrow-up-right')}</button>`:'';
// En pris du har hatt på skjermen, er sett når du går videre. Til da blir kanten stående, så den ikke forsvinner mens du leser.
const gkfSyn=new Set;function gkfPaaSkjermen(){if(page!=='wishlist'||document.hidden||!document.hasFocus())return;for(const e of document.querySelectorAll('.gkflk:has(.gnp)')){const r=e.getBoundingClientRect();if(r.height&&r.top>=0&&r.bottom<=innerHeight)gkfSyn.add(e.dataset.id)}}
document.addEventListener('scroll',gkfPaaSkjermen,{capture:true,passive:true});
addEventListener('hashchange',()=>{if(location.hash!=='#wishlist'&&gkfSyn.size){for(const i of gkfSyn)if(!gnErSett(i))gnSett(i);gkfSyn.clear()}});
/* ---------- Prikken og «2 new» ---------- */
const gkfPrikk=t=>gnPrikk(1,t),gkfTall=p=>p==='events'?gkfNye():p==='wishlist'?gkfPriser().length:p==='ai'?gnSaker():0,gkfMerke=(...P)=>{const n=P.reduce((s,p)=>s+gkfTall(p),0);return n?gkfPrikk(`${nf(n)} new`):''};
const gkfKnapp=(n,gjor)=>n?`<button class="gkfny" data-do="${gjor}">${nf(n)} new</button>`:'';
// I et smalt vindu ligger menyen bak navnet på siden, så prikken står der når det nye er på en annen side.
const gkfMob=()=>gkfMerke(...['events','wishlist','ai'].filter(p=>p!==page));
const GKFDO={
  gkfevent:()=>{const M=new Map(evlAlle().map(x=>[x.i,x])),i=evlRekke.find(i=>M.get(i)?.ny)||[...M.values()].find(x=>x.ny)?.i;if(i)evlFram(i)},
  gkfpris:()=>{const V=new Map(gkfPriser().filter(([x])=>!olnHar(x)).map(([x,f])=>[x.s,f.i]));if(!V.size)return;const rad=s=>[...document.querySelectorAll('.oln')].find(e=>s?e.dataset.s===s:V.has(e.dataset.s));if(!rad()){olnAlle=true;draw()}const s=rad()?.dataset.s;if(!s)return;gnSett(V.get(s));draw();const r=rad(s);olnFyll(r);const n=r?.querySelector('.gkflk');n?.focus({preventScroll:true});/* Langt unna hopper siden rett dit, ellers ruller du forbi hundrevis av rader. */const b=n?.closest('.oln'),y=b?.getBoundingClientRect().top;b?.scrollIntoView({block:'center',behavior:Math.abs(y)>innerHeight*2?'auto':evlMyk()})},
  gkfapne:i=>{const f=gkfFunn('price').find(f=>f.i===i);if(!f)return;if(!gnErSett(i)){gnSett(i);draw()}launch({n:gkfButikk(f.u),u:f.u})}
};
