/* Bildet AI-en tok for å sjekke arbeidet sitt, under svaret (Mathias valgte A 2.1.2027, natt-300: ai-resultat). Settes inn etter sialle.js av build.py.
   Bildet kommer fra loggen til chatten på PC-en, aldri fra nettet, og ligger bare i minnet. */
// SBL: id|sted til {u: bildet, w, h}, '' når det ikke finnes, eller null mens det hentes. De siste åtte huskes.
const SBL=new Map,sblHtml=b=>{const k=acId+'|'+b,x=SBL.get(k);if(x==='')return'';return`<button class="sbl${x?'':' sblv'}" data-do="sblstort" data-id="${k}" data-sbl="${k}" aria-label="See the picture bigger"${x?` style="aspect-ratio:${x.w}/${x.h};max-width:${Math.min(x.w,Math.round(340*x.w/x.h))}px"`:' disabled'}>${x?`<img src="${x.u}" alt="What the AI saw when it checked its work"><span>${ic('maximize')}</span>`:''}</button>`};
async function sblHent(k){
  SBL.set(k,null);let x='';try{const o=JSON.parse(await desk.fs.readFile('aichatbilde:'+k));if(/^data:image\/(?:png|jpeg);base64,[\w+/]+=*$/.test(o.u)&&o.w>0&&o.h>0)x={u:o.u,w:+o.w,h:+o.h}}catch{}
  // Mens du spiller, hentes ingenting. Da prøves det igjen etterpå.
  if(!x&&playing())return void SBL.delete(k);SBL.set(k,x);for(const g of SBL.keys())if(SBL.size>8&&SBL.get(g)!==null&&!g.startsWith(acId+'|'))SBL.delete(g);
  if(k.startsWith(acId+'|')){const R=document.querySelector('#aich .acr'),bunn=R&&R.scrollHeight-R.scrollTop-R.clientHeight<60;acTegn();if(bunn)R.scrollTop=R.scrollHeight}
}
// Bare bildene du har kommet til, hentes.
const sblEtter=()=>{const R=document.querySelector('#aich .acr')?.getBoundingClientRect();if(!R||playing())return;for(const e of document.querySelectorAll('#aich .sblv')){const r=e.getBoundingClientRect();if(!SBL.has(e.dataset.sbl)&&r.bottom>R.top-300&&r.top<R.bottom+300)sblHent(e.dataset.sbl)}};
document.addEventListener('scroll',e=>{if(e.target.classList?.contains('acr')&&e.target.closest('#aich'))sblEtter()},{capture:true,passive:true});
const SVBDO={sblstort:k=>{const x=SBL.get(k);if(!x)return;$('dlg').innerHTML=`<div class="sblst"><button class="bt ikon" data-do="sbllukk" aria-label="Close" title="Close">${ic('x')}</button><img src="${x.u}" width="${x.w}" height="${x.h}" alt="What the AI saw when it checked its work"></div>`;$('dlg').showModal()},sbllukk:()=>$('dlg').close()};
