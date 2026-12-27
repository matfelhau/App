/* ---------- Søk ---------- */
let hits=[];
function find(){
  const q=$('q').value.trim().toLowerCase(),M=q&&toSok(q),G=M?[['',[[`<span class="sy">${ic('versus')}</span>`,'See everything side by side','Enter',toÅpne(M)]]]]:q?treff(q):siste();hits=G.flatMap(g=>g[1]);let i=0;$('hits').hidden=!q&&(!G.length||document.activeElement!==$('q'));
  $('hits').innerHTML=(M?toSokKort(M):'')+G.map(([t,H])=>(t?`<h6>${t}</h6>`:'')+H.map(([b,n,x])=>`<button type="button" data-hit="${i}" class="${i++||!q?'':'on'}">${b}<b class="el">${esc(n)}</b><span class="m s">${esc(x)}</span></button>`).join('')).join('')||'<p class="m empty">No matches</p>';
}
// Søket ligger øverst, og åpner seg stort midt på siden når du bruker det.
const sokStort=p=>{$('sf').classList.toggle('stor',p);if(p)find();else $('hits').hidden=true},sokLukk=()=>{$('q').value='';$('q').blur();find();sokStort(false)};
const pick=i=>{const h=hits[i];sokLukk();h?.[3]()};
$('q').oninput=find;$('q').onfocus=()=>sokStort(true);$('sf').onsubmit=e=>{e.preventDefault();if($('q').value.trim())pick(0)};$('hits').onclick=e=>{const b=e.target.closest('[data-hit]');if(b)pick(+b.dataset.hit)};
addEventListener('keydown',e=>{if(e.key==='/'&&!e.ctrlKey&&!e.metaKey&&!document.activeElement?.matches('input,textarea,select')&&!$('dlg').open){e.preventDefault();$('q').focus()}if(e.key==='Escape'&&$('sf').contains(document.activeElement)){document.activeElement.blur();sokLukk()}});
document.addEventListener('pointerdown',e=>{if(!e.target.closest('#sf')||e.target===$('sf'))sokStort(false)});
// Tab ut av feltet lukker lista. Treffene selv kan fortsatt nås med Tab.
$('sf').addEventListener('focusout',e=>{if(e.relatedTarget&&!$('sf').contains(e.relatedTarget))sokStort(false)});

