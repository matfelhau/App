/* Call Maya: telefonen ved bjella åpner prosjektet ditt på claude.ai. Settes inn foran start.js av build.py. */
// Ingen dokumentert lenke starter en samtale (sett 29.12.2026), så du trykker på samtaleknappen selv når prosjektet er åpent. MAYA logger ikke inn og styrer ingenting der.
// Lenken er din: den limes inn i Settings, ligger på PC-en og i dine egne kopier (store.ringmaya), og står aldri i koden. Telefonen vises alltid. Uten lenke åpner det første trykket boksen der den limes inn. store.ringav skjuler den.
const RINGLNK=/^https:\/\/claude\.ai\/(code\/)?project\/[\w-]{8,80}$/;
function renskRing(s){if(s.ringmaya!==undefined&&!(typeof s.ringmaya==='string'&&RINGLNK.test(s.ringmaya)))delete s.ringmaya}
function tegnRing(){$('ring').hidden=!own||demo||!!store.ringav}
const ringInnst=(row,sw)=>row('Call Maya','A phone next to the bell opens your project in Claude. You press call there',`<button class="bt" data-do="ringlenke">${store.ringmaya?'Change link':'Add link'}</button>${sw('ringpaa',!store.ringav)}`,'ringpaa');
// Kom du hit fra telefonen, åpnes prosjektet når lenken er lagret.
let ringRing=false;
function ringDlg(ring){
  ringRing=ring===true;
  $('dlg').innerHTML=`<form class="f" id="ringf"><h2>Call Maya</h2><p class="m">Open the project in Claude, copy its address and paste it here. It is saved on this PC and in your own copies.</p><input class="in" id="ringl" value="${esc(store.ringmaya||'')}" placeholder="https://claude.ai/…" aria-label="Link to the project" autocomplete="off" spellcheck="false"><p class="er" id="ringe" role="alert"></p><div class="end">${store.ringmaya?'<button type="button" class="bt" data-do="ringbort">Remove</button>':''}<button type="button" class="bt" data-do="close">Cancel</button><button class="bt bk">Save</button></div></form>`;$('dlg').showModal();
}
document.addEventListener('submit',e=>{if(e.target.id!=='ringf')return;e.preventDefault();const u=$('ringl').value.trim().replace(/[?#].*$/,'').replace(/\/$/,'');if(!RINGLNK.test(u)){$('ringe').textContent='That isn’t a link to a project on claude.ai.';return}if(venterPåFil())return;store.ringmaya=u;save();$('dlg').close();draw();if(ringRing)RINGDO.ring()});
document.addEventListener('change',e=>{if(e.target.id!=='ringpaa')return;if(venterPåFil())return draw();if(e.target.checked)delete store.ringav;else store.ringav=true;save();draw()});
const RINGDO={ring:()=>store.ringmaya?launch({n:'the project',u:store.ringmaya},true):ringDlg(true),ringlenke:()=>ringDlg(),ringbort:()=>{if(venterPåFil())return;delete store.ringmaya;save();$('dlg').close();draw()}};
