/* Cards: Album. Kortene dine i lommer, ett oppslag for hvert år, og baksidene når du snur bladet. Settes inn foran start.js av build.py. */
// Et oppslag er to sider med seks lommer. Et år med flere kort enn det får flere oppslag. alNr er oppslaget du ser, -1 er det siste med kort.
const ALLOMMER=6;let alNr=-1,alSnudd=false,alBlar='';
function albumOppslag(){
  const nå=iAar(),L=[];for(const y of[...new Set([nå,...serieAar()])].sort()){const K=kortSynlig(serieKort(y)).filter(x=>rang(x.m)!==TOM).sort((a,b)=>b.m-a.m),n=Math.ceil(K.length/(2*ALLOMMER));if(!n&&y!==nå)continue;for(let i=0;i<Math.max(1,n);i++)L.push({y,K:K.slice(i*2*ALLOMMER,(i+1)*2*ALLOMMER),i,n,alle:K})}
  return L;
}
// Til det første kortet i det nye året finnes, åpner boka på det siste oppslaget med kort.
const alNaa=L=>alNr>=0&&alNr<L.length?alNr:Math.max(0,L.findLastIndex(o=>o.alle.length)<0?L.length-1:L.findLastIndex(o=>o.alle.length));
function albumBak(x,y){
  const L=kortDager(x.n,y),maks=Math.max(1,...L.map(d=>d[1]||0)),N=L.filter(d=>d[1]>=1).length;
  return`<span class="albb" style="--r:linear-gradient(135deg,${rang(x.m)[3]});--q:${spillfarge(x.n)}"><span class="albh">${ico(x.n)}<b class="el">${esc(vis(x.n))}</b></span><span class="ksd" aria-hidden="true">${L.map(([,m])=>m>=1?`<i class="ja" style="--p:${Math.round(28+72*Math.sqrt(m/maks))}%"></i>`:`<i${m===null?' class="ute"':''}></i>`).join('')}</span></span><span class="m">${fl(N,'day')}</span>`;
}
const albumLomme=(x,y)=>x?`<button class="alo" data-do="albkort" data-id="${esc(y+'|'+x.n)}" aria-label="${esc(vis(x.n))}, ${rang(x.m)[0]}, ${heleTimer(x.m)}">${alSnudd?albumBak(x,y):`${kort(x,false,'alb'+y+':')}<span class="m"><span class="alorg">${rang(x.m)[0]}, </span>${heleTimer(x.m)}</span>`}</button>`:'<span class="alo tom"></span>';
function kortAlbum(){
  const L=albumOppslag(),i=alNaa(L),o=L[i];if(!o.alle.length&&L.length===1)return['Cards','',kortVelger('albumet'),`<section>${tomSide('layers','Your album is empty','The first card comes when you have played a game for 10 hours.')}</section>`];
  const S=[o.K.slice(0,ALLOMMER),o.K.slice(ALLOMMER)],side=(K,j)=>`<div class="als" data-side="${j}"><div class="alth">${j?o.n>1?`<span class="m">${o.i+1} of ${o.n}</span>`:'':`<h2>${o.y}</h2><span class="m">${heleTimer(add(o.alle.map(x=>x.m)))}</span>`}</div><div class="all">${Array.from({length:ALLOMMER},(_,q)=>albumLomme(K[q],o.y)).join('')}</div></div>`,pil=(d,t,n)=>`<button class="bt ikon" data-do="albbla" data-id="${d}" ${L[i+d]?'':'disabled'} aria-label="${t}" title="${t}">${ic(n)}</button>`,b=alBlar;alBlar='';
  return['Cards','',`<button class="bt" data-do="albsnu" aria-pressed="${alSnudd}" aria-label="Turn the page over" title="Turn the page over">${ic('repeat')}<span class="albt">Turn the page over</span></button>${pil(-1,'Previous year','chevron-left')}${pil(1,'Next year','chevron-right')}${kortVelger('albumet')}`,`<section class="albs"><div class="alb ${b}">${side(S[0],0)}<div class="alr" aria-hidden="true"><i></i><i></i><i></i><i></i></div>${side(S[1],1)}</div></section>`];
}
// Bevegelsen kommer bare av trykket, og aldri når Windows er satt til mindre bevegelse.
function albumBla(d){const L=albumOppslag(),i=alNaa(L)+ +d;if(!L[i])return;alNr=i;alBlar=skRolig()?'':d>0?'fram':'bak';draw()}
document.addEventListener('keydown',e=>{if(page!=='albumet'||!/^Arrow(Left|Right)$/.test(e.key)||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||e.target.closest?.('input,textarea,select,[contenteditable],dialog,.fnr,[role=menu]')||document.querySelector('dialog[open]'))return;e.preventDefault();albumBla(e.key==='ArrowLeft'?-1:1)});
addEventListener('hashchange',()=>{if(page!=='albumet'){alNr=-1;alSnudd=false}});
const ALDO={albbla:albumBla,albsnu:()=>{alSnudd=!alSnudd;alBlar=skRolig()?'':'snu';draw()},albkort:id=>{const i=id.indexOf('|');serie=id.slice(0,i);valgt=id.slice(i+1);kvFane='';motN='';location.hash='samlekort'}};
