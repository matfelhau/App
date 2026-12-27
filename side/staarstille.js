/* ---------- Knappene står stille ---------- */
// Når et valg lengre nede på siden bytter innhold, blir knappene stående der musa er. Blir siden for kort, får den luft nederst til du ruller opp.
let ssLuft=0;
const ssSett=n=>{ssLuft=Math.max(0,Math.ceil(n));$('view').style.paddingBottom=ssLuft?ssLuft+'px':''};
// Står siden øverst etterpå og kan rulles, er det valget selv som har rullet opp. Kan den ikke rulles, er den bare blitt for kort.
function staarStille(b,f){
  const G=b.closest('.ss');if(!G||!b.hasAttribute('aria-pressed')||!b.closest('#view'))return f();
  const m=faRuller(),r0=m.scrollTop,y0=b.getBoundingClientRect().top,p=page,h=location.hash;f();
  if(page!==p||location.hash!==h||!m.scrollTop&&r0&&m.scrollHeight-m.clientHeight>1)return;
  const n=b.isConnected?b:[...document.querySelectorAll('#view .ss [data-do="'+CSS.escape(b.dataset.do)+'"]')].find(x=>x.dataset.id===b.dataset.id);if(!n)return;
  const d=n.getBoundingClientRect().top-y0;if(Math.abs(d)<1||m.scrollTop+d<0)return;
  const mangler=m.scrollTop+d-(m.scrollHeight-m.clientHeight);if(mangler>0)ssSett(ssLuft+mangler);
  m.scrollTo({top:m.scrollTop+d,behavior:'instant'});
}
// Luften tas bort etter hvert som den ruller ut av syne, og når du går til en annen side.
addEventListener('scroll',e=>{if(!ssLuft||e.target!==faRuller()&&e.target!==document)return;const m=faRuller(),rom=m.scrollHeight-m.clientHeight-m.scrollTop;if(rom>1)ssSett(ssLuft-rom)},{capture:true,passive:true});
addEventListener('hashchange',()=>{if(ssLuft)ssSett(0)});
