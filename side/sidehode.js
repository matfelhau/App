/* Sidehodet, likt på alle sider: tittelen, fanene på samme linje når siden har noen, og det du kan gjøre til høyre. Alltid like høyt, så innholdet begynner på samme sted. Settes inn foran start.js av build.py. */
// Slik får en side faner: legg sideFaner(...) i det tredje feltet siden gir tilbake, sammen med knappene, eller la en .fnr eller .ufr stå først i innholdet.
// L er [[id, navn, antall nye]]. Et trykk kaller DO[gjor] med id-en.
const sideFaner=(navn,gjor,valgt,L)=>`<nav class="fnr" data-sidefaner aria-label="Pages in ${navn}">${L.map(([k,t,a])=>`<button data-do="${gjor}" data-id="${k}" aria-pressed="${valgt===k}">${t}${a?`<em class="sbant" aria-label="${nf(a)} new">${nf(a)}</em>`:''}</button>`).join('')}</nav>`;
// Kalles rett etter at siden er tegnet, og når noe i hodet får en annen bredde. Er det for smalt, faller ikonene i fanene bort først. Så går knappene ned på en egen linje. Holder ikke det, ruller fanene sidelengs, og den som er valgt, er synlig.
// Den bredeste raden med knapper på hver side: i et smalt vindu og i et bredt (fra 1250). Da avgjør vinduet hvor tett fanene står, ikke hvilken visning du er på.
const SHK={okter:[260,260],spill:[189,310],'pc-tid':[344,344],samlekort:[254,254],ai:[78,210],to:()=>[cmRad(),cmRad()]},SHSAMME={jakten:'samlekort',milepaeler:'samlekort',veien:'samlekort',progkort:'samlekort',artkort:'samlekort',albumet:'samlekort',snart:'samlekort'};const shPlass=s=>typeof SHK[s]==='function'?SHK[s]():SHK[s];let shX={};
function hodePlass(){const h=$('head'),r=h?.querySelector('.fnr');if(!h)return;const k=r&&h.classList.contains('medf')&&!sideNavn&&shPlass(SHSAMME[page]||page);h.classList.toggle('holdk',!!k);if(k)h.style.setProperty('--shk',k[innerWidth<1250?0:1]+'px');const full=()=>r&&r.scrollWidth>r.clientWidth+1;h.classList.remove('trang','trang2','trang3');for(const k of['trang','trang2'])if(full())h.classList.add(k);if(!full())return;h.classList.remove('trang','trang2');h.classList.add('trang3');for(const k of['trang','trang2'])if(full())h.classList.add(k)}
// Et langt navn på et spill skal ikke skyve knappene ned på en egen linje. Er det det som skal til, blir tittelen litt mindre. Hjelper det ikke, er den som før.
function hodeNavn(){const h=$('head'),c=h?.lastElementChild;if(!c)return;h.classList.remove('hsmal');if(page!=='spill'||!sideNavn||innerWidth<=600||c===h.firstElementChild)return;const nede=()=>c.offsetTop>=h.firstElementChild.offsetTop+h.firstElementChild.offsetHeight;if(!nede())return;h.classList.add('hsmal');if(nede())h.classList.remove('hsmal')}
addEventListener('resize',()=>{hodePlass();hodeNavn()});
// Åpnes et panel ved siden av, blir hodet smalere uten at vinduet endrer seg.
let shB=0;new ResizeObserver(()=>{const b=$('head').clientWidth;if(b===shB)return;shB=b;hodePlass();hodeNavn()}).observe(document.getElementById('head'));
function sideHode(){
  const h=$('head'),c=h.lastElementChild;if(undMeny())undHode(h,c);let f=c.querySelector(':scope>[data-sidefaner]');if(!f){const v=$('view').firstElementChild;if(v?.matches('.fnr,.ufr')&&!v.matches('.snf'))f=v}
  h.classList.toggle('medf',!!f);if(!f)return;
  // Kommer du fra Overview, ligger klassene for bildet i toppen der ennå. Da måles bredden feil.
  h.classList.remove('hbi','hbs');h.insertBefore(f,c);
  const r=f.matches('.fnr')?f:f.querySelector('.fnr');hodePlass();const b=r?.querySelector('[aria-pressed=true]');if(!b||f.matches('.ufr')||r.scrollWidth<=r.clientWidth)return;
  const v=b.offsetLeft-r.offsetLeft;let s=shX[page]??Math.max(0,v-40);if(v<s||v+b.offsetWidth>s+r.clientWidth)s=Math.max(0,v-40);r.scrollLeft=s;const p=page;r.onscroll=()=>{shX[p]=r.scrollLeft};
}
