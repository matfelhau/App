/* Toppen på Overview: delen av bildet med ansiktet, høyden du velger selv i Edit, og de tre du spilte mest i Week og Month. Settes inn foran start.js av build.py. */
// Høyden ligger i store.bildeform={spill: {t: [50, y, 1]}}, og brukes på Overview og på siden for spillet. Bildene i Library har sitt eget utsnitt (s og l).
const htHar=x=>valgtFor(store.bildeform,x)?.t?.[1];
// Uten et valg: ansiktet på en stående figur er i den øverste tredelen. På et bredt bilde er det litt lenger ned.
const htY=(i,x)=>htHar(x)??(valgtFor(store.bildeform,x)?.l||hoyoUtsnitt(x,'l'))?.[1]??(i.naturalWidth/i.naturalHeight>2.5?22:12);
function htUtsnitt(e,i,x,u){
  const hode=e.matches('#head>.bi');if(!hode&&!(e.matches('.hxf>.bi')&&htHar(x)!==undefined))return u;
  const[a,,z]=u||[50,50,1];return[a,htY(i,x),z];
}
/* ---------- De tre du spilte mest ---------- */
function htPeriode(){
  const D=heDager(),L=rank(group(Math.min(D[0].k,Math.max(0,age())),0,'c:Spill','a')).filter(r=>r[1]>=1).map(([n,m])=>({x:hodeOk(n),m})).filter(r=>r.x).slice(0,3);return L.length?{x:L[0].x,L}:null;
}
const htTre=L=>`<div class="htr">${L.map(({x,m})=>{VIST.set(x.id,x);return`<a href="${sideAdr(sideFor(x))}">${spillIko(x)}<span><b class="el">${esc(visX(x))}</b><span>${dur(m)}</span></span></a>`}).join('')}</div>`;
/* ---------- Dra bildet i Edit ---------- */
let htDra=null;
const htRom=()=>{const e=$('head'),k=e.querySelector(':scope>.bi:not(.glbak)>img');return k?.naturalWidth?k.naturalHeight*Math.max(e.clientWidth/k.naturalWidth,e.clientHeight/k.naturalHeight)-e.clientHeight:0};
const htHer=()=>VIST.get($('head').querySelector(':scope>.bi')?.dataset.pic);
function htKlar(){
  const e=$('head');if(!oppRed||e.querySelector('.htd')||heVis||!own||demo||page!=='oversikt'||!e.querySelector(':scope>.bi:not(.glbak)>img')||htRom()<8)return;
  e.insertAdjacentHTML('beforeend',`<div class="htd" tabindex="0" role="slider" aria-orientation="vertical" aria-label="Move the picture up or down" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(parseFloat(getComputedStyle(e.querySelector(':scope>.bi>img')).objectPosition.split(' ')[1]))}"><span>${ic('grip')}Drag the picture up or down</span></div>`);
}
const htVis=y=>{const e=$('head'),k=e.querySelector(':scope>.bi:not(.glbak)>img');if(!k)return;k.style.objectPosition=k.style.objectPosition.replace(/\S+$/,y+'%');e.querySelector('.htd')?.setAttribute('aria-valuenow',Math.round(y))};
const htNaa=()=>+parseFloat($('head').querySelector(':scope>.bi:not(.glbak)>img').style.objectPosition.split(' ')[1]).toFixed(2);
function htLagre(x,y){
  if(!x||venterPåFil())return;const før=store.bildeform;bvSett('bildeform',x,{...valgtFor(før,x)||{},t:[50,Math.round(y*100)/100,1]});undone=tilFør({bildeform:før});save();draw();say(`The picture of ${visX(x)} is moved.`,true);$('head').querySelector('.htd')?.focus({preventScroll:true});
}
document.addEventListener('pointerdown',e=>{const d=!e.button&&e.target.closest?.('.htd');if(!d)return;e.preventDefault();d.focus({preventScroll:true});d.setPointerCapture(e.pointerId);htDra={x:htHer(),y:e.clientY,fra:htNaa(),rom:htRom()}});
document.addEventListener('pointermove',e=>{if(htDra)htVis(Math.max(0,Math.min(100,htDra.fra-(e.clientY-htDra.y)/htDra.rom*100)))});
document.addEventListener('pointerup',()=>{if(!htDra)return;const d=htDra,y=htNaa();htDra=null;if(Math.abs(y-d.fra)>.2)htLagre(d.x,y)});
document.addEventListener('pointercancel',()=>{if(htDra){htVis(htDra.fra);htDra=null}});
document.addEventListener('keydown',e=>{if(!e.target.matches?.('.htd'))return;const n={ArrowUp:-4,ArrowDown:4,Home:-100,End:100}[e.key];if(!n)return;e.preventDefault();htLagre(htHer(),Math.max(0,Math.min(100,htNaa()+n)))});
