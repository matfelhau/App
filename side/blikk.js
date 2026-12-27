/* Mest brukt i dag ved siden av dagen din, og PC-en nå som et bånd under. Settes inn foran app.js av build.py. */
function mestBrukt(A){
  const L=rank(A).filter(x=>x[1]>=1).slice(0,5),M=L[0]?.[1];
  return hdr('Most used today','','<a class="bt" href="#pc-tid">Show more</a>')+(L.length?`<div class="mu">${L.map(([n,m])=>`<div class="${hueC(catOf(n))}">${ico(n)}<b class="el">${catOf(n)==='Spill'?tilSpill(n):esc(vis(n))}</b><span>${dur(m)}</span>${bar(m/M*100)}</div>`).join('')}</div>`:empty('The programs you use show up here.'));
}
// pcNow() er overskriften, fulgt av målerne og kortet for Claude Code.
function pcBand(){
  const d=document.createElement('div');d.innerHTML=pcNow();const t=d.querySelector('.t');if(!t)return`<section>${d.innerHTML}</section>`;t.remove();
  return`<section class="pcb">${t.outerHTML}<div class="pb">${d.innerHTML}</div></section>`;
}
