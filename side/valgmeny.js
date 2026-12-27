/* En liten meny bak en knapp med det som er valgt: året på Cards, og hva og hvem på League. Én er åpen om gangen. */
let vmApen='';
const vmMeny=(id,tekst,navn,inni,kl='')=>`<span class="kalw vmw ${kl}"><button class="bt" data-do="vmapne" data-id="${id}" aria-expanded="${vmApen===id}" aria-label="${navn}: ${tekst}">${tekst}${ic('chevron-down')}</button>${vmApen===id?`<div class="kal meny vmm">${inni}</div>`:''}</span>`;
const vmGruppe=(gjor,navn,L,valgt)=>`<div role="group" aria-label="${navn}"><b class="vmo">${navn}</b>${L.map(([k,t])=>`<button data-do="${gjor}" data-id="${k}" aria-pressed="${k===valgt}"><span>${t}</span>${k===valgt?ic('check'):''}</button>`).join('')}</div>`;
const vmKnapp=id=>document.querySelector(`[data-do=vmapne][data-id="${id}"]`);
const VMDO={vmapne:id=>{vmApen=vmApen===id?'':id;draw();(vmApen?document.querySelector('.vmm [aria-pressed=true]'):vmKnapp(id))?.focus()}};
document.addEventListener('click',e=>{if(vmApen&&e.target.isConnected&&!e.target.closest('.vmw')){vmApen='';draw()}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&vmApen){e.stopImmediatePropagation();const id=vmApen;vmApen='';draw();vmKnapp(id)?.focus()}});
addEventListener('hashchange',()=>{vmApen=''});
