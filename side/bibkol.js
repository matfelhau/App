/* Library: listen, med de kolonnene du velger. Settes inn foran start.js av build.py. */
let bkValg=['spilt','sist','gb'];
const BKTID=x=>x.min>=1?x.min<600?dur(x.min):heleTimer(x.min):x.min>0?'Under 1 min':'No time yet',bkOkter=x=>x.m?maalteOkter().filter(s=>s.n===x.m):[];
const BKOL={spilt:['Played',BKTID],sist:['Last played',x=>sistTekst(x)],gb:['Size',x=>x.s==='ok'&&x.gb?gbTekst(x.gb):''],butikk:['Store',x=>butikkNavn(x)],uke:['Last 7 days',x=>{const m=x.m?span(6,0,'a:'+x.m):0;return m>=1?dur(m):''}],kort:['Card',x=>{const r=x.m&&bfRamme.get(x.m);return r&&r!==TOM?r[0]:''}],lengst:['Longest session',x=>{const m=Math.max(0,...bkOkter(x).map(s=>s.m));return m>=1?dur(m):''}],antall:['Sessions',x=>{const n=bkOkter(x).filter(s=>s.m>=1).length;return n?nf(n):''}],forst:['First played',x=>{const k=x.m&&maalteDager().filter(k=>store.days[k].a[x.m]>=1).sort()[0];return k?fmt(from(k),{day:'numeric',month:'short',year:'numeric'}):''}]};
try{const L=JSON.parse(localStorage.getItem('altmulig-bibkol'));if(Array.isArray(L)&&L.length&&L.length<7&&L.every(k=>Object.hasOwn(BKOL,k)))bkValg=[...new Set(L)]}catch{}
const BKSORT={spilt:'mest',sist:'sist'};
let bkVist=false; // overskriftene står én gang på siden, også når listen er delt i hyller
const bkHode=()=>bkVist?'':(bkVist=true,`<div class="blr blh" data-bkol><i></i><button data-do="bksort" data-id="navn" aria-pressed="${bsort==='navn'}">Game</button>${bkValg.map(k=>BKSORT[k]?`<button data-do="bksort" data-id="${BKSORT[k]}" aria-pressed="${bsort===BKSORT[k]}">${BKOL[k][0]}</button>`:`<span>${BKOL[k][0]}</span>`).join('')}<button class="bkv" data-do="bkvelg" aria-haspopup="menu" aria-label="Choose columns" title="Choose columns">${ic('sliders')}</button></div>`);
const spillRad=(x,knapp=spillKnapp(x),spilt=true)=>`<div class="blr${bpan===x.id?' valgt':''}${spilt&&x.min<1&&!kjorer(x)?' usp':''}"${page==='spill'?' tabindex="0" aria-keyshortcuts="Enter Space"':''} draggable="true" data-fest="${esc(fastNavn(x))}" data-spill="${esc(x.id)}">${spillIko(x)}<b class="el" title="${esc(visX(x))}">${tilSpill(sideFor(x),esc(visX(x)))}${nyttInn(x)?`<em class="nym" title="${opTekst(x)}">Update</em>`:erNy(x)?'<em class="nym">New</em>':''}${vokMerke(x)}</b>${bkValg.map(k=>`<span class="m el">${BKOL[k][1](x)}</span>`).join('')}${knapp}</div>`;
// I listen har ikke spillet en egen bildeknapp slik som i rutenettet.
document.addEventListener('keydown',e=>{
  if(!['Enter',' '].includes(e.key)||!e.target.matches?.('.bib .blr[data-spill][tabindex]')||!BPAN.o.aapen())return;
  e.preventDefault();if(!e.repeat)BPAN.veksle(e.target.dataset.spill)
});
// Menyen blir stående åpen mens du velger, så flere kan tas med en gang.
function bkMeny(X,Y){meny(['Columns',...Object.keys(BKOL).map(k=>['',BKOL[k][0],()=>{const paa=bkValg.includes(k);if(paa&&bkValg.length<2)return say('Keep at least one column.');if(!paa&&bkValg.length>=6)return say('Six columns is the most.');bkValg=paa?bkValg.filter(v=>v!==k):[...bkValg,k];osHusk('bibkol',JSON.stringify(bkValg));draw();bkMeny(X,Y)},{paa:bkValg.includes(k)}])],X,Y)}
document.addEventListener('contextmenu',e=>{if(!e.target.closest?.('[data-bkol]'))return;e.preventDefault();e.stopImmediatePropagation();bkMeny(e.clientX,e.clientY)},true);
const BKDO={bksort:k=>{bibHusk('bsort',k);draw()},bkvelg:()=>{const r=document.querySelector('[data-do=bkvelg]').getBoundingClientRect();bkMeny(r.right-210,r.bottom+4)}};
