/* Chatten fast til høyre (Mathias valgte A 2.1.2027, natt-200: he-chatved). Settes inn etter aichat.js av build.py.
   Nålen i toppen av en chat lar den stå mens du går rundt i MAYA. Siden blir smalere i stedet for å mørkne. Er vinduet under 1100 piksler, legger chatten seg over som før. */
const CHFB=436,CHFMINST=1100,chfPlass=()=>innerWidth>=CHFMINST,chfPaa=()=>!!store.chatfast&&own&&!demo&&chfPlass(),chfStaar=()=>chfPaa()&&!!acId;
// Hvor mye smalere siden skal regne med å være. Blir det mindre enn 560 piksler igjen ved siden av menyen, brukes oppsettet for en smal skjerm.
const chfTatt=()=>{const v=$('main').getBoundingClientRect().left,c=innerWidth-v-CHFB;return c<560?innerWidth-c-20:CHFB};
// Kalles når chatten åpnes, lukkes eller festes, og når vinduet får en ny størrelse.
function chfVis(){
  const e=plEl('aich',acId),paa=chfStaar()&&!!e,var1=document.body.classList.contains('medchat');if(e&&e.classList.contains('chfast')!==paa){e.classList.toggle('chfast',paa);acPlassen(e)}if(var1===paa){if(paa&&sideSett()&&loaded)draw();return}
  document.body.classList.toggle('medchat',paa);sideSett();acPlass();plBytt();if(loaded)draw();lyrTegn();msgPlass();
}
const chfKnapp=()=>chfPlass()?`<button class="bt ikon chfk" data-do="chfest" aria-pressed="${!!store.chatfast}" aria-label="Keep beside the page" title="Keep beside the page">${ic('pin')}</button>`:'';
addEventListener('resize',()=>{if(acId){chfVis();acTegn()}});
const CHFDO={chfest:()=>{
  if(store.chatfast)delete store.chatfast;else store.chatfast=true;if(loaded)save();chfVis();acTegn();
  // Løsnes den på en annen side, hører den til AI-siden igjen.
  if(!store.chatfast&&page!=='ai'&&acId)location.hash='ai';document.querySelector('#aich [data-do=chfest]')?.focus({preventScroll:true})}};
