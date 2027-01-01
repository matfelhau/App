/* Bildet bak datoen på Overview: spillet du spiller nå, eller det du spilte sist i dag. Tar plassen til det store feltet som var der før. */
// Bare spill fra i dag. Skjulte spill, og spill som ikke skal være på Overview, viser aldri bildet sitt.
function hodeSpill(){
  const ok=n=>{const x=medNavn(n),SK=skjulteNavn();return sgInfo(n).ikkeover||SK.has(likt(n))||SK.has(likt(x.n))?null:x},G=aapentSpill();
  if(G){const x=ok(G.n);if(x)return{x,G}}
  const i=key(Date.now()),o=gameSess().findLast(o=>key(o.e)===i&&o.m>=1&&ok(o.n));return o?{x:ok(o.n),o}:null;
}
// Er brikken øverst slått av, står klokka og veien tilbake til spillet her.
function hodeLinje({x,G,o}){
  const navn=tekst=>`<div class="hbl2">${spillIko(x)}<div><p>${tekst}</p><b class="el">${tilSpill(sideFor(x),esc(vis(x.n)))}</b></div></div>`;
  if(!G)return navn(`${pagar(o)?'Just played':'Finished at '+klok(o.e)}, ${dur(o.m)}`);
  const m=naaMaal(G.n,G.m).trim(),p=pleier(G.n),av=store.brikke===false;
  return`${navn(`<i class="gaar"></i>Playing now${av?` ${naaTid(G)}`:''}${m&&!av?`<span>${esc(m)}</span>`:p?`<span>Usually ${dur(p)}</span>`:''}`)}<div class="hk">${av?`<button class="bt hvit" data-do="tilspillet" data-id="${esc(G.n)}">Back to the game</button>`:''}${naaMerker(G)}<button class="bt ikon gl2" data-do="naabilde" data-id="${esc(G.n)}" aria-label="Choose a picture for ${esc(visX(x))}" title="Choose a picture">${ic('image')}</button></div>`;
}
// Legges på toppen når siden tegnes, likt i Today, Week og Month, så ingenting under flytter seg. Bryteren og knappene står nøyaktig der de står uten bilde.
function hodeBilde(){
  const e=$('head'),H=page==='oversikt'?hodeSpill():null;const kort=!!H&&!H.G&&oktKortet(H.o);e.classList.toggle('hbi',!!H);e.classList.toggle('hbk',kort);e.classList.toggle('hbs',!!H?.G);
  if(!H){e.style.removeProperty('--t');return bliTilbake()}
  VIST.set(H.x.id,H.x);e.style.setProperty('--t',spillTone(H.x));
  e.insertAdjacentHTML('afterbegin',spillBilde(H.x)?`<span class="bi" data-pic="${esc(H.x.id)}"></span>`:storIko(H.x));e.querySelector('h1').parentElement.classList.add('hbt');if(!kort)e.insertAdjacentHTML('beforeend',`<div class="hbu">${hodeLinje(H)}</div>`);bliTilbake();
}
