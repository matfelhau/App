/* Like hint overalt. Står forklaringen i title, lager Windows sin egen boks: den kommer sent, ser annerledes ut og vises aldri når du går med Tab. Her blir den til den samme boksen som ellers. */
// Det som bare gjentar teksten som står der, sier ingenting nytt og fjernes. Kuttes teksten, viser kuttNavn hele.
const hlTekst=e=>e.innerText?.replace(/\s+/g,' ').trim()||'',hlBytt=e=>{
  const t=e.title.trim();e.removeAttribute('title');if(!t||e.dataset.tip!==undefined&&e.dataset.hl===undefined)return;
  const s=hlTekst(e);if(s===t)return;
  // Skjermleseren får navnet der det mangler, og ellers forklaringen i tillegg til navnet.
  if(!s&&!e.hasAttribute('aria-label')&&!e.matches('input,select,textarea'))e.setAttribute('aria-label',t);else if(e.getAttribute('aria-label')!==t)e.setAttribute('aria-description',t);
  if(!TIPLAGT.test(t)){e.dataset.eget=e.dataset.hl='';e.dataset.tip=t}
};
for(const h of['pointerover','focusin'])document.addEventListener(h,e=>{for(let x=e.target.closest?.('[title]');x;x=x.parentElement?.closest('[title]'))if(x instanceof HTMLElement&&!x.matches('iframe'))hlBytt(x)},true);
