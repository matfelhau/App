/* Spillet som er åpent: det store feltet på Overview, og spillinjen under topplinjen. Settes inn foran start.js av build.py. */
// Er MAYA foran, måles ikke spillet. Er det fortsatt åpent, er det likevel spillet du holder på med.
function aapentSpill(){
  const G=naaSpill();if(G?.nå)return G;if(G)return null;
  const o=demo?null:gameSess().at(-1);return o&&Date.now()-o.e<432e5&&Date.now()>=o.e&&kjorer(medNavn(o.n))?{n:o.n,m:o.m,nå:true,o}:null;
}
// Tiden teller selv mellom målingene, og går aldri tilbake når den neste kommer.
let NSEK=null;
function naaSek(G){
  // Når MAYA kommer foran, står klokka på det siste den viste.
  if(!playing())return Math.floor(NSEK&&NSEK.n===G.n&&NSEK.v>G.m*60&&NSEK.v-G.m*60<15?NSEK.v:G.m*60+1e-4);const nå=Date.now(),s=G.m*60+(demo?0:Math.max(0,Math.min(12,(nå-last)/1e3)));let v=s;
  if(NSEK&&NSEK.n===G.n&&!demo){const vist=NSEK.v+(nå-NSEK.at)/1e3;if(vist>v&&vist-v<6)v=vist}NSEK={n:G.n,v,at:nå};return Math.floor(v+1e-4);
}
const naaTid=G=>{const s=naaSek(G);return`<span class="ntid ${s<3600?'u':''} ${playing()?'':'st'}" role="timer" aria-label="${dur(Math.floor(s/60))}" style="--fra:${s}"></span>`};
// Stripen er hvor langt du er kommet mot en vanlig økt. Går du forbi, er den full.
const naaStripe=(G,p)=>p?`<span class="nstr" role="img" aria-label="${dur(G.m)}, usually ${dur(p)}"><i style="width:${Math.min(100,G.m/p*100).toFixed(1)}%"></i></span><span class="nusu">Usually ${dur(p)}</span>`:'';
/* ---------- Det store feltet ---------- */
// Merkelappene du bruker mest i dette spillet, og den som er valgt.
function naaMerker(G){
  const x=G.o||store.sess.findLast(x=>x.n===G.n);if(!x||!spor(G.n)||G.m>=1&&Date.now()-x.e>432e5)return'';
  const N=new Map;for(const y of store.sess)if(y.n===G.n&&y.k)N.set(y.k,(N.get(y.k)||0)+1);const A=merkerFor(G.n),T=[...A].sort((a,b)=>(N.get(b)||0)-(N.get(a)||0)).slice(0,3);
  return`<div class="nmr" role="group" aria-label="What are you doing?">${[...new Set([...T,...(x.k?[x.k]:[])])].map(t=>`<button data-do="merk" data-id="${mid(x,t)}" aria-pressed="${x.k===t}">${esc(t)}</button>`).join('')}<button class="ikon" data-do="merkalle" data-id="${mid(x)}" aria-label="All tags" title="All tags" aria-haspopup="menu">${ic('plus')}</button></div>`;
}
function naaFelt(){
  const G=aapentSpill()||naaSpill();if(!G||sgInfo(G.n).ikkeover)return'';const x=medNavn(G.n),SK=skjulteNavn();if(SK.has(likt(G.n))||SK.has(likt(x.n)))return'';const b=spillBilde(x),bi=b?`<span class="bi" data-pic="${esc(x.id)}"></span>`:storIko(x),navn=tilSpill(sideFor(x),esc(x.n));VIST.set(x.id,x);
  if(!G.nå)return`<section class="hs"><div class="he lav" data-spill="${esc(x.id)}" style="--t:${spillTone(x)}">${bi}<div><p class="over">Just played</p><h2>${navn}</h2><p>You played for ${dur(G.m)}.</p></div></div></section>`;
  const p=pleier(G.n),m=naaMaal(G.n,G.m);
  return`<section class="hs"><div class="he nspf" data-spill="${esc(x.id)}" style="--t:${spillTone(x)}">${bi}<div><p class="over"><i class="gaar"></i>Playing now</p><h2>${navn}${naaTid(G)}</h2>${p?`<div class="nrad1">${naaStripe(G,p)}</div>`:''}${m?`<p class="nmaa">${esc(m.trim())}</p>`:''}${naaTall(G)}<div class="hk"><button class="bt hvit" data-do="tilspillet" data-id="${esc(G.n)}">Back to the game</button><button class="bt ikon gl2" data-do="naabilde" data-id="${esc(G.n)}" aria-label="Choose a picture for ${esc(x.n)}" title="Choose a picture">${ic('image')}</button>${naaMerker(G)}</div></div></div></section>`;
}
// Resten av feltet åpner Sessions, der økta ligger.
document.addEventListener('click',e=>{if(e.target.closest?.('.nspf')&&!e.target.closest('button,a,.nmr')&&!getSelection()?.toString())location.hash='okter'});
/* ---------- Spillinjen ---------- */
// Fargen gjøres mørkere til hvit tekst kan leses, også i den lyse enden.
const LTRYGG=new Map;
function tryggFarge(f){
  if(LTRYGG.has(f))return LTRYGG.get(f);let c=/^#[\da-f]{6}$/i.test(f)?[1,3,5].map(i=>parseInt(f.slice(i,i+2),16)):(f.match(/^rgb\((\d+), ?(\d+), ?(\d+)\)$/)||[]).slice(1).map(Number);if(c.length!==3)c=[89,98,111];
  const L=c=>{const[r,g,b]=c.map(v=>(v/=255)<=.04045?v/12.92:((v+.055)/1.055)**2.4);return .2126*r+.7152*g+.0722*b},svart=L(c)<.012;while(1.05/(L(c)+.05)<4.6)c=c.map(v=>Math.floor(v*.97));
  const s=q=>`rgb(${c.map(v=>Math.round(v*q)).join()})`,r=svart?'linear-gradient(90deg,#17171b,#26262c)':`linear-gradient(90deg,${s(.42)},${s(.8)} 55%,${s(1)})`;LTRYGG.set(f,r);return r;
}
let gbFolger=null,gbFelt=true,gbNavn=null;
function gbVis(){
  const e=$('gbar'),v=!!e.innerHTML&&!(document.querySelector('#view .nspf')&&gbFelt);if(e.hidden===!v)return;
  // Linjen skyver siden ned. Da rulles det like langt, margen under medregnet, så det du leser, blir stående.
  const m=document.body.classList.contains('own')?$('main'):document.scrollingElement,f=m.scrollTop,høyde=()=>e.offsetHeight+(parseFloat(getComputedStyle(e).marginBottom)||0);
  if(v){e.hidden=false;if(f>0)m.scrollTop=f+høyde()}else{const h=høyde();e.hidden=true;if(f>0)m.scrollTop=f-h}
}
function tegnSpillinje(){
  const e=$('gbar'),G=store.spillinje===false?null:aapentSpill(),x=G&&medNavn(G.n),SK=skjulteNavn(),vis2=G&&!SK.has(likt(G.n))&&!SK.has(likt(x.n));let h='';
  if(vis2){
    const p=pleier(G.n),l=store.league&&Array.isArray(store.league.lag)&&Array.isArray(store.league.hist)?liga():null,i=l&&l.lag.length>2&&l.lag.includes(G.n)?stilling(l,l.uke).findIndex(t=>t.n===G.n):-1,K=kurser(),P=K.get(G.n),d=P?.length?(naa(K,G.n)/(P.at(-2)??10)-1)*100:0;
    h=`<div>${spillIko(x)}<b class="el">${tilSpill(sideFor(x),esc(vis(G.n)))}</b>${naaTid(G)}${naaStripe(G,p)}</div><div>${i>=0&&stilling(l,l.uke)[i].min>=1?`<button class="gbx" data-do="slgaa" data-id="league">${ic('trophy')}${['First','Second','Third'][i]||plass(i+1)} in the league</button>`:''}${Math.abs(d)>=.05?`<button class="gbx" data-do="slgaa" data-id="market" aria-label="Game Market, ${d>0?'up':'down'} ${Math.abs(d).toFixed(1)}%">${ic('trending-up')}${d>0?'+':'−'}${Math.abs(d).toFixed(1)}%</button>`:''}<button class="bt hvit" data-do="tilspillet" data-id="${esc(G.n)}" aria-label="Back to the game">Back<span> to the game</span></button></div>`;
    e.style.background=tryggFarge(spillTone(x));
  }
  menySett(e,h);
  // Sies én gang når spillet starter, ikke hver gang tallene endres.
  const n=vis2?G.n:'';if(n!==gbNavn){if(gbNavn!==null)$('gsi').textContent=n?`${vis(n)} is running`:'';gbNavn=n}
  // På Overview kommer linjen først når det store feltet er rullet bort.
  gbFolger?.disconnect();const s=document.querySelector('#view .nspf');if(s){gbFolger=new IntersectionObserver(([o])=>{gbFelt=o.isIntersecting;gbVis()},{root:document.body.classList.contains('own')?$('main'):null});gbFolger.observe(s)}else gbFelt=true;
  gbVis();
}
const NADO={tilspillet:n=>hopp(n),naabilde:n=>velgBilde(medNavn(n)),
  merkalle:id=>{const x=merkOkt(id),r=document.querySelector('.nmr [data-do=merkalle]')?.getBoundingClientRect();if(!x||!r||venterPåFil())return;meny([...merkerFor(x.n).map(t=>['',t,()=>settMerk(x,x.k===t?'':t),{paa:x.k===t}]),null,['plus','New tag',()=>DO.nymerk(JSON.stringify([x.s,x.n]))]],r.left,r.bottom+6)}};
