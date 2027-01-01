/* Klikk utenfor lukker panelene på AI-siden og alle boksene, på samme måte som krysset og Escape. Settes inn foran start.js av build.py. */
// Teksten du har skrevet i et panel, ligger der når du åpner det igjen. Har du skrevet noe i en boks, lukkes den bare med knappene, for der ville teksten blitt borte.
const PLPANEL='#aich,#npp,#nyo,#skp,#ltp';let plNed=null;
const plLukk=()=>{if(skId)return skLukk();acLukk();npLukk();nyLukk()};
// Siden bak blir litt mørkere, så det synes at du kan trykke der.
new MutationObserver(()=>{const p=document.querySelector(PLPANEL);let b=$('plb');if(!p)return void b?.remove();if(!b){b=document.createElement('div');b.id='plb';document.body.append(b)}const m=$('main').getBoundingClientRect(),t=Math.max(0,m.top);Object.assign(b.style,{top:t+'px',left:m.left+'px',width:m.width+'px',height:Math.min(innerHeight,m.bottom)-t+'px'})}).observe(document.body,{childList:true});
document.addEventListener('pointerdown',e=>{plNed=e.target},true);
const plSkrevet=()=>[...$('dlg').querySelectorAll('input:not([type=checkbox],[type=radio],[type=range],[type=search]),textarea:not([readonly])')].some(f=>f.value!==f.defaultValue);
addEventListener('click',e=>{
  const d=$('dlg');if(d.open){if(e.target!==d||plNed!==d||$('smeny'))return;const r=d.getBoundingClientRect(),inni=e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom;if(!inni&&!plSkrevet())d.close();return}
  // Drar du markøren ut av panelet mens du merker tekst, skal det ikke lukkes.
  if(!document.querySelector(PLPANEL)||!e.target.isConnected||plNed?.closest?.(PLPANEL)||e.target.closest?.(`${PLPANEL},#smeny,#msg,#slin,#tip,dialog,[data-do=acapne],[data-do=csapne],[data-do=sakapne],[data-do=lagta],[data-do=ainy],[data-do=aiveny],[data-do=npny]`))return;plLukk();
});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!e.defaultPrevented&&!$('dlg').open&&!$('smeny')&&document.querySelector(PLPANEL)){e.preventDefault();plLukk()}});
