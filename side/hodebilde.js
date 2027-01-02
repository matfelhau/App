/* Bildet bak datoen på Overview: spillet du spiller nå, eller det du spilte sist i dag. Tar plassen til det store feltet som var der før. */
// Bare spill fra i dag. Skjulte spill, og spill som ikke skal være på Overview, viser aldri bildet sitt.
const hodeOk=n=>{const x=medNavn(n),SK=skjulteNavn();return sgInfo(n).ikkeover||SK.has(likt(n))||SK.has(likt(x.n))?null:x};
function hodeSpill(){
  const ok=hodeOk,G=aapentSpill();
  // I Week og Month gjelder toppen hele perioden. Spiller du nå, er den like høy som i Today.
  if(heVis){const P=htPeriode();if(P)return{...P,hoy:!!G&&!!ok(G.n)}}
  return hodeIdag(G);
}
// Spillet øverst i dag: det du spiller nå, ellers det siste.
function hodeIdag(G=aapentSpill()){
  const ok=hodeOk;if(G){const x=ok(G.n);if(x)return{x,G}}
  const i=medNatt(()=>+dayAt(0)),o=gameSess().findLast(o=>o.e>=i&&o.m>=1&&ok(o.n));return o?{x:ok(o.n),o}:null;
}
// Opptaket av selve økten, bare når fila er på PC-en. Dekker flere den, gjelder det som dekker mest. Play står ytterst, så den aldri flytter seg når lista over opptak er lest.
const hodeOpptak=(x,o)=>{let b=null,v=0;if(own)for(const r of OQL||[]){if(r.type!=='okt'||r.n!==x.n&&r.n!==x.m)continue;const d=Math.min(o.e,r.s+r.l*1e3)-Math.max(o.s,r.s);if(d>v){v=d;b=r}}return b},
  hodeKnapper=(x,o)=>{const r=hodeOpptak(x,o),n=esc(visX(x)),p=x.v&&x.s==='ok';return r||p?`<div class="hkda">${r?`<button class="bt" data-do="oqvis" data-id="${esc(r.id)}" data-nk="hk-se" aria-label="Watch the recording of ${n}">${ic('video')}Watch</button>`:''}${p?`<button class="bt" data-do="hodeplay" data-id="${esc(x.id)}" data-nk="hk-play" aria-label="Play ${n}">${ic('play')}Play</button>`:''}</div>`:''};
// Er brikken øverst slått av, står klokka og veien tilbake til spillet her.
function hodeLinje(H){
  const{x,G,o,L}=H;if(L)return htTre(L);if(!x)return hdMest(H);
  const navn=tekst=>`<div class="hbl2">${spillIko(x)}<div><p>${tekst}</p><b class="el">${tilSpill(sideFor(x),esc(vis(x.n)))}</b></div></div>`;
  if(!G)return navn(`${pagar(o)?'Just played':'Finished at '+klok(o.e)}, ${dur(o.m)}`)+hodeKnapper(x,o);
  const m=naaMaal(G.n,G.m).trim(),p=pleier(G.n),av=store.brikke===false;
  return`${navn(`<i class="gaar"></i>Playing now${av?` ${naaTid(G)}`:''}${m&&!av?`<span>${esc(m)}</span>`:p?`<span>Usually ${dur(p)}</span>`:''}`)}<div class="hk">${av?`<button class="bt hvit" data-do="tilspillet" data-id="${esc(G.n)}">Back to the game</button>`:''}${naaMerker(G)}<button class="bt ikon gl2" data-do="naabilde" data-id="${esc(G.n)}" aria-label="Choose a picture for ${esc(visX(x))}" title="Choose a picture">${ic('image')}</button></div>`;
}
// Legges på toppen når siden tegnes, likt i Today, Week og Month, så ingenting under flytter seg. Bryteren og knappene står nøyaktig der de står uten bilde.
function hodeBilde(){
  const e=$('head'),H=page==='oversikt'?hodeVis():null;e.classList.toggle('hbi',!!H);e.classList.toggle('hbs',!!H?.G);e.classList.toggle('hbh',!!H?.hoy);
  if(!H){e.style.removeProperty('--t');return bliTilbake()}
  if(!H.x){e.style.setProperty('--t',H.n?pkFarge(H.n):'var(--ga)');e.querySelector('h1').parentElement.classList.add('hbt');e.insertAdjacentHTML('beforeend',`<div class="hbu">${hodeLinje(H)}</div>`);return bliTilbake()}
  // Kommer det et nytt opptak mens siden står, leses lista på nytt.
  if(!H.G&&own&&OQ&&OQ.nr!==oqNr)oqLes();
  VIST.set(H.x.id,H.x);e.style.setProperty('--t',spillTone(H.x));
  e.insertAdjacentHTML('afterbegin',spillBilde(H.x)?`<span class="bi" data-pic="${esc(H.x.id)}"></span>`:storIko(H.x));e.querySelector('h1').parentElement.classList.add('hbt');e.insertAdjacentHTML('beforeend',`<div class="hbu">${hodeLinje(H)}</div>`);bliTilbake();
}
/* Bildet åpner seg når et spill starter, og lukker seg når det er over. Høyden på toppen glir, så resten av siden følger med i samme takt av seg selv. */
// Et spill starter ikke med et trykk, så bevegelsen hører til spillet: den går bare når det kom eller gikk, aldri fordi siden ble tegnet. Leses før og etter tegningen av bevegelse.js.
const hbFor=()=>{const e=$('head');return page==='oversikt'?{per:heVis,bi:e.classList.contains('hbi'),paa:e.classList.contains('hbs'),h:e.getBoundingClientRect().height,rullet:faRuller()?.scrollTop>0,e:e.querySelector(':scope>.bi:not(.glbak)')}:null};
// Bytter du side mens toppen glir, skal den nye siden ikke arve bevegelsen. Toppen er det samme elementet på alle sidene.
const hbStopp=()=>{if(page!=='oversikt')for(const a of $('head').getAnimations())if(a.id==='hbgli')a.cancel()};
function hbGli(f){
  const e=$('head'),bi=e.classList.contains('hbi');if(!f||page!=='oversikt'||f.per!==heVis||f.bi===bi&&f.paa===e.classList.contains('hbs'))return;
  const gml=e.getAnimations().filter(a=>a.id==='hbgli');for(const a of gml)a.cancel(); // Kom det et nytt spill midt i, går den videre derfra til den nye høyden.
  // Har du rullet ned, holder bliTilbake det du leser i ro, og da skal ingenting gli. En åpen liste i toppen ville blitt klippet.
  if(f.rullet||faRuller()?.scrollTop>0||e.querySelector('.opl,.nyhl'))return;
  const h=e.getBoundingClientRect().height;if(Math.abs(h-f.h)<1)return;
  // Uten bilde står datoen midt i høyden. Det ekstra legges under den, så den ikke flytter seg på veien.
  const pb=parseFloat(getComputedStyle(e).paddingBottom),K=x=>({height:x+'px',minHeight:x+'px',overflow:'hidden',...(bi?{}:{paddingBottom:Math.max(0,pb+x-h)+'px'})});
  glSpill(e,[K(f.h),K(h)],{id:'hbgli',duration:380,easing:GLSTOR});
  // Er det ikke noe bilde igjen, blir det gamle med til toppen er lukket.
  if(!bi&&f.e){f.e.removeAttribute('data-pic');f.e.classList.add('glbak');e.prepend(f.e);glSpill(f.e,[{opacity:1},{opacity:0}],{duration:380,easing:'ease-out',fill:'forwards'}).finished.finally(()=>f.e.remove())}
}
