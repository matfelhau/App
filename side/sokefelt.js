/* ---------- Søk ---------- */
let hits=[];
function find(){
  const q=$('q').value.trim().toLowerCase(),G=q?treff(q):siste();hits=G.flatMap(g=>g[1]);let i=0;$('hits').hidden=!q&&(!G.length||document.activeElement!==$('q'));
  $('hits').innerHTML=G.map(([t,H])=>`<h6>${t}</h6>`+H.map(([b,n,x])=>`<button type="button" data-hit="${i}" class="${i++||!q?'':'on'}">${b}<b class="el">${esc(n)}</b><span class="m s">${esc(x)}</span></button>`).join('')).join('')||'<p class="m empty">No matches</p>';
}
const pick=i=>{hits[i]?.[3]();$('q').value='';$('q').blur();find()};
$('q').oninput=$('q').onfocus=find;$('sf').onsubmit=e=>{e.preventDefault();if($('q').value.trim())pick(0)};$('hits').onclick=e=>{const b=e.target.closest('[data-hit]');if(b)pick(+b.dataset.hit)};
addEventListener('keydown',e=>{if(e.key==='/'&&!e.ctrlKey&&!e.metaKey&&!document.activeElement?.matches('input,textarea,select')&&!$('dlg').open){e.preventDefault();$('q').focus()}if(e.key==='Escape'&&document.activeElement===$('q')){$('q').value='';$('q').blur();find()}});
document.addEventListener('pointerdown',e=>{if(!e.target.closest('#sf'))$('hits').hidden=true});
// Tab ut av feltet lukker lista. Treffene selv kan fortsatt nås med Tab.
$('sf').addEventListener('focusout',e=>{if(e.relatedTarget&&!$('sf').contains(e.relatedTarget))$('hits').hidden=true});

