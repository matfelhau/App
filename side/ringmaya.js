/* Call Maya: telefonen ved bjella åpner prosjektet ditt på claude.ai. Settes inn foran start.js av build.py. */
// Ingen dokumentert lenke starter en samtale (sett 29.12.2026), så du trykker på samtaleknappen selv når prosjektet er åpent. Prosjektet åpnes i Claude-appen, og i nettleseren bare når appen ikke er installert (prosjekt.js). MAYA logger ikke inn og styrer ingenting der.
// Lenken er din: den limes inn i Settings, ligger på PC-en og i dine egne kopier (store.ringmaya), og står aldri i koden. Står den i maya.json i det private lageret du har koblet til på Ideas, brukes den derfra til du limer inn en selv. Telefonen vises alltid. Uten lenke åpner det første trykket boksen der den limes inn. store.ringav skjuler den.
const RINGLNK=/^https:\/\/claude\.ai\/(code\/)?project\/[\w-]{8,80}$/;
function renskRing(s){if(s.ringmaya!==undefined&&!(typeof s.ringmaya==='string'&&RINGLNK.test(s.ringmaya)))delete s.ringmaya}
const ringLnk=()=>store.ringmaya||(typeof MI?.ring==='string'&&RINGLNK.test(MI.ring)?MI.ring:'');
function tegnRing(){$('ring').hidden=!own||demo||!!store.ringav}
const ringInnst=(row,sw)=>row('Call Maya','A phone next to the bell opens your project in Claude. You press call there',`<button class="bt" data-do="ringlenke">${ringLnk()?'Change link':'Add link'}</button>${sw('ringpaa',!store.ringav)}`,'ringpaa');
// Kom du hit fra telefonen, åpnes prosjektet når lenken er lagret.
let ringRing=false;
function ringDlg(ring){
  ringRing=ring===true;
  $('dlg').innerHTML=`<form class="f" id="ringf"><h2>Call Maya</h2><p class="m">MAYA can’t see which project is yours, so it needs the address once.</p><ol class="m ringst"><li>Open <a href="https://claude.ai/code" target="_blank" rel="noopener">claude.ai</a> in your browser and open the project.</li><li>Copy the address at the top of the browser.</li><li>Paste it here. MAYA remembers it.</li></ol><input class="in" id="ringl" value="${esc(ringLnk())}" placeholder="https://claude.ai/…" aria-label="Link to the project" autocomplete="off" spellcheck="false"><p class="er" id="ringe" role="alert"></p><div class="end">${store.ringmaya?'<button type="button" class="bt ven" data-do="ringbort">Remove</button>':''}<button type="button" class="bt" data-do="close">Cancel</button><button class="bt bk">Save</button></div></form>`;$('dlg').showModal();
}
document.addEventListener('submit',e=>{if(e.target.id!=='ringf')return;e.preventDefault();const u=$('ringl').value.trim().replace(/[?#].*$/,'').replace(/\/$/,'');if(!RINGLNK.test(u)){$('ringe').textContent='That isn’t a link to a project on claude.ai.';return}if(venterPåFil())return;store.ringmaya=u;save();$('dlg').close();draw();if(ringRing)RINGDO.ring()});
document.addEventListener('change',e=>{if(e.target.id!=='ringpaa')return;if(venterPåFil())return draw();if(e.target.checked)delete store.ringav;else store.ringav=true;save();draw()});
const RINGDO={ring:async()=>{if(!ringLnk()&&!MI)await miLes();const u=ringLnk();if(!u)return ringDlg(true);let s='uten';try{s=await desk.fs.writeFile('aiapp:',u)}catch{}if(s==='ok')say('Opening your project in the Claude app.');else if(s==='uten')launch({n:'the project',u},true);else say('Windows couldn’t open the Claude app. Try to open it yourself first.')},ringlenke:()=>ringDlg(),ringbort:()=>{if(venterPåFil())return;delete store.ringmaya;save();$('dlg').close();draw()}};
