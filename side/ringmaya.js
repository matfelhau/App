/* Call Maya: telefonen ved bjella åpner prosjektet ditt på claude.ai. Settes inn foran start.js av build.py. */
// Ingen dokumentert lenke starter en samtale (sett 29.12.2026), så du trykker på samtaleknappen selv når prosjektet er åpent. MAYA logger ikke inn og styrer ingenting der.
// Lenken er din: den limes inn i Settings, ligger på PC-en og i dine egne kopier (store.ringmaya), og står aldri i koden. Uten lenke vises ikke telefonen.
const RINGLNK=/^https:\/\/claude\.ai\/(code\/)?project\/[\w-]{8,80}$/;
function renskRing(s){if(s.ringmaya!==undefined&&!(typeof s.ringmaya==='string'&&RINGLNK.test(s.ringmaya)))delete s.ringmaya}
function tegnRing(){$('ring').hidden=!own||demo||!store.ringmaya}
const ringInnst=row=>row('Call Maya','A phone next to the bell opens your project in Claude. You press call there',`<button class="bt" data-do="ringlenke">${store.ringmaya?'Change link':'Add link'}</button>`);
function ringDlg(){
  $('dlg').innerHTML=`<form class="f" id="ringf"><h2>Call Maya</h2><p class="m">Open the project in Claude, copy its address and paste it here. It is saved on this PC and in your own copies.</p><input class="in" id="ringl" value="${esc(store.ringmaya||'')}" placeholder="https://claude.ai/…" aria-label="Link to the project" autocomplete="off" spellcheck="false"><p class="er" id="ringe" role="alert"></p><div class="end">${store.ringmaya?'<button type="button" class="bt" data-do="ringbort">Remove</button>':''}<button type="button" class="bt" data-do="close">Cancel</button><button class="bt bk">Save</button></div></form>`;$('dlg').showModal();
}
document.addEventListener('submit',e=>{if(e.target.id!=='ringf')return;e.preventDefault();const u=$('ringl').value.trim().replace(/[?#].*$/,'').replace(/\/$/,'');if(!RINGLNK.test(u)){$('ringe').textContent='That isn’t a link to a project on claude.ai.';return}if(venterPåFil())return;store.ringmaya=u;save();$('dlg').close();draw()});
const RINGDO={ring:()=>{if(store.ringmaya)launch({n:'the project',u:store.ringmaya},true)},ringlenke:ringDlg,ringbort:()=>{if(venterPåFil())return;delete store.ringmaya;save();$('dlg').close();draw()}};
