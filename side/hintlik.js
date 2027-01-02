/* Like hint overalt. Står forklaringen i title, lager Windows sin egen boks: den kommer sent, ser annerledes ut og vises aldri når du går med Tab. Her blir den til den samme boksen som ellers. */
// Det som bare gjentar teksten som står der, sier ingenting nytt og fjernes. Kuttes teksten, viser kuttNavn hele.
const hlTekst=e=>e.innerText?.replace(/\s+/g,' ').trim()||'',hlBytt=e=>{
  const t=e.title.trim(),H=e.dataset;e.removeAttribute('title');if(!t||e.dataset.tip!==undefined&&e.dataset.hl===undefined)return;
  // Et hint som er byttet, skal ikke etterlate det gamle.
  if(H.hl!==undefined){delete H.hl;delete H.eget;delete H.tip;if(H.hln===undefined)e.removeAttribute('aria-description')}
  const s=hlTekst(e);if(s===t)return;
  // Skjermleseren får navnet der det mangler, og ellers forklaringen i tillegg til navnet.
  if(!s&&(!e.hasAttribute('aria-label')||H.hln!==undefined)&&!e.matches('input,select,textarea')){e.setAttribute('aria-label',t);H.hln=''}else if(e.getAttribute('aria-label')!==t)e.setAttribute('aria-description',t);
  if(!TIPLAGT.test(t)){e.dataset.eget=e.dataset.hl='';e.dataset.tip=t}
};
for(const h of['pointerover','focusin'])document.addEventListener(h,e=>{for(let x=e.target.closest?.('[title]');x;x=x.parentElement?.closest('[title]'))if(x instanceof HTMLElement&&!x.matches('iframe'))hlBytt(x)},true);
// Byttes hintet mens musa står der, som når talen starter eller du drar i lydstyrken, følger boksen med.
new MutationObserver(L=>{for(const{target:e}of L)if(e.title&&(e.dataset.hl!==undefined||e.dataset.hln!==undefined||e.matches(':hover,:focus'))){hlBytt(e);if(e.matches(':hover')&&!$('tip').hidden)atMouse()}}).observe(document.body,{attributes:true,subtree:true,attributeFilter:['title']});
