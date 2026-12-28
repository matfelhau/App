/* Sidehodet, likt på alle sider: tittelen, fanene på samme linje når siden har noen, og det du kan gjøre til høyre. Alltid like høyt, så innholdet begynner på samme sted. Settes inn foran start.js av build.py. */
// Slik får en side faner: legg sideFaner(...) i det tredje feltet siden gir tilbake, sammen med knappene, eller la en .fnr eller .ufr stå først i innholdet.
// L er [[id, navn, antall nye]]. Et trykk kaller DO[gjor] med id-en.
const sideFaner=(navn,gjor,valgt,L)=>`<nav class="fnr" data-sidefaner aria-label="Pages in ${navn}">${L.map(([k,t,a])=>`<button data-do="${gjor}" data-id="${k}" aria-pressed="${valgt===k}">${t}${a?`<em class="sbant" aria-label="${nf(a)} new">${nf(a)}</em>`:''}</button>`).join('')}</nav>`;
// Kalles rett etter at siden er tegnet, og når noe i hodet får en annen bredde. Er det for smalt, faller ikonene i fanene bort først. Så går knappene ned på en egen linje. Holder ikke det, ruller fanene sidelengs, og den som er valgt, er synlig.
let shX={};
function hodePlass(){const h=$('head'),r=h?.querySelector('.fnr');if(!h)return;const full=()=>r&&r.scrollWidth>r.clientWidth+1;h.classList.remove('trang','trang2','trang3');for(const k of['trang','trang2'])if(full())h.classList.add(k);if(!full())return;h.classList.remove('trang','trang2');h.classList.add('trang3');for(const k of['trang','trang2'])if(full())h.classList.add(k)}
addEventListener('resize',hodePlass);
function sideHode(){
  const h=$('head'),c=h.lastElementChild;let f=c.querySelector(':scope>[data-sidefaner]');if(!f){const v=$('view').firstElementChild;if(v?.matches('.fnr,.ufr')&&!v.matches('.snf'))f=v}
  h.classList.toggle('medf',!!f);if(!f)return;h.insertBefore(f,c);
  const r=f.matches('.fnr')?f:f.querySelector('.fnr');hodePlass();const b=r?.querySelector('[aria-pressed=true]');if(!b||f.matches('.ufr')||r.scrollWidth<=r.clientWidth)return;
  r.scrollLeft=shX[page]??Math.max(0,b.offsetLeft-r.offsetLeft-40);const p=page;r.onscroll=()=>{shX[p]=r.scrollLeft};
}
