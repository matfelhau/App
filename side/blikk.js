/* PC-en nå som et bånd på Overview. Settes inn foran app.js av build.py. */
// pcNow() er overskriften, fulgt av målerne og kortet for Claude Code.
function pcBand(){
  const d=document.createElement('div');d.innerHTML=pcNow();const t=d.querySelector('.t');if(!t)return`<section>${d.innerHTML}</section>`;t.remove();
  return`<section class="pcb">${t.outerHTML}<div class="pb">${d.innerHTML}</div></section>`;
}
