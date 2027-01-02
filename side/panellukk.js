/* Klikk utenfor lukker panelene på AI-siden og alle boksene, på samme måte som krysset og Escape. Settes inn foran start.js av build.py. */
// Teksten du har skrevet i et panel, ligger der når du åpner det igjen. Har du skrevet noe i en boks, lukkes den bare med knappene, for der ville teksten blitt borte.
const PLPANEL='#aich,#npp,#nyo,#skp,#ltp,#sxcp';let plNed=null;
/* ---------- Bevegelsen ---------- */
// Panelene glir inn fra høyre som i Library, med de samme tidene (sidepanel.js). Valgt av Mathias 01.01.2027. Siden bak mørkner i samme takt.
// Alt skjer her, etter at panelet er tegnet: det som lager og fjerner panelene, trenger ikke vite om det. Et panel på vei ut beholder id-en, for utseendet hører til den.
// Derfor spør de som lager et panel, med plEl og plApent, som aldri svarer med et som er på vei ut.
const plApent=(s=PLPANEL)=>document.querySelector(`:is(${s}):not(.plut${s===PLPANEL?',.chfast':''})`);
// skal: panelet skal være åpent. Da tas det samme panelet bort hvis det er på vei ut, så to felt aldri har samme id, og det nye fortsetter derfra (plRest).
function plEl(id,skal){if(skal)plVekk(id);return plApent('#'+id)}
function plVekk(id){const u=plHylle.querySelector(`#${id}.plut`);if(u){plRest=plSyn(u);u.remove()}}
// Hylla klipper panelet ved kanten av siden mens det glir, så det aldri legger seg over rammen rundt. Den tar selv ingen trykk.
const plHylle=document.body.appendChild(Object.assign(document.createElement('div'),{id:'plhylle'}));
let plNaa=null,plRest=0,plAdr=location.hash,plNyss=0;
// Rett etter at adressen er byttet, er det siden som er ny, ikke panelet. Da står det der med en gang.
addEventListener('hashchange',()=>{plAdr=location.hash;clearTimeout(plNyss);plNyss=setTimeout(()=>plNyss=0,300)},true);
const plStille=()=>glRolig()||page!=='ai'||!!plNyss||location.hash!==plAdr;
const plKlipp=()=>{plHylle.style.clipPath=`inset(-99px ${Math.max(0,document.documentElement.clientWidth-$('main').getBoundingClientRect().right)}px -99px -99px)`},plFerdig=()=>{if(!plHylle.getAnimations({subtree:true}).some(a=>a.id==='glid'&&a.playState==='running'))plHylle.style.clipPath=''};
// Den nyeste bevegelsen vinner over den som alt er i gang. Den som kaller, har lest hvor panelet var.
function plGli(e,fra,til,ms,slutt){plKlipp();const a=glSpill(e,[{transform:`translateX(${fra}px)`},{transform:til?`translateX(${til}px)`:'none'}],{duration:ms,easing:SIPGLID,fill:til?'forwards':'none'});a.finished.then(()=>{slutt?.();plFerdig()},()=>{})}
// Hvor mye av et panel som synes nå.
const plSyn=e=>Math.max(0,e.offsetWidth-sipX(e)),plMork=(b,til,ms)=>{const fra=+getComputedStyle(b).opacity;for(const a of b.getAnimations())a.cancel();return glSpill(b,[{opacity:til&&!b.plHer?0:fra},{opacity:til}],{duration:ms,easing:SIPGLID,fill:til?'none':'forwards'})};
// Det mørke ligger nøyaktig over siden, også når vinduet endrer bredde eller menyen bytter form mens et panel er åpent.
function plMorkPlass(){const b=$('plb');if(!b)return;const m=$('main').getBoundingClientRect(),t=Math.max(0,m.top);Object.assign(b.style,{top:t+'px',left:m.left+'px',width:m.width+'px',height:Math.min(innerHeight,m.bottom)-t+'px'})}
new ResizeObserver(plMorkPlass).observe(document.getElementById('main'));
function plBytt(){
  const e=plApent(),foer=plNaa;if(e===foer)return;plNaa=e;const stille=plStille();let b=$('plb'),ut=plHylle.querySelector(':scope>.plut:not(.ayz)'),syn=plRest;plRest=0;
  // Det som nettopp ble fjernet, settes inn igjen et øyeblikk. Da står det der det var, også midt i en bevegelse.
  if(foer&&!foer.isConnected&&!stille){const y=foer.plY||[];foer.classList.add('plut');foer.inert=true;plHylle.append(foer);for(const[n,t]of y)n.scrollTop=t;ut?.remove();ut=foer}
  if(ut)syn=plSyn(ut);
  if(!e){
    if(stille||!ut){ut?.remove();b?.remove();return}
    plGli(ut,ut.offsetWidth-syn,ut.offsetWidth+1,SIPUT,()=>ut.remove());if(b){b.style.pointerEvents='none';plMork(b,0,SIPUT).finished.then(()=>b.remove(),()=>{})}return}
  ut?.remove();if(!b){b=document.createElement('div');b.id='plb';document.body.append(b)}b.style.pointerEvents='';
  plMorkPlass();
  // Flyttingen beholder fokus, rulleplass og teksten i feltet. Kan nettleseren det ikke, blir panelet der det er, og glir uten å klippes.
  if(!stille&&e.parentNode!==plHylle&&plHylle.moveBefore)plHylle.moveBefore(e,null);
  const x=e.offsetWidth-syn;if(!stille&&x>1)plGli(e,x,0,SIPINN);if(!stille&&(!b.plHer||+getComputedStyle(b).opacity<1))plMork(b,1,SIPINN);else for(const a of b.getAnimations())a.cancel();b.plHer=true;
}
for(const r of[document.body,plHylle])new MutationObserver(plBytt).observe(r,{childList:true});
// Rulleplassen er borte når et panel tas ut av siden, så den siste huskes til det glir ut.
document.addEventListener('scroll',e=>{const p=e.target.closest?.(PLPANEL);if(p&&!p.classList.contains('plut'))(p.plY||=new Map).set(e.target,e.target.scrollTop)},true);
// Panelet på Team lages i laget.js, som ikke kjenner plEl. Åpnes det igjen mens det er på vei ut, tas det gamle bort her.
addEventListener('click',e=>{if(e.target.closest?.('[data-do=lagta],[data-do=lagsjef]'))plVekk('ltp')},true);
const plLukk=()=>{if(skId)return skLukk();acLukk();npLukk();nyLukk()};
document.addEventListener('pointerdown',e=>{plNed=e.target},true);
const plSkrevet=()=>[...$('dlg').querySelectorAll('input:not([type=checkbox],[type=radio],[type=range],[type=search]),textarea:not([readonly])')].some(f=>f.value!==f.defaultValue);
addEventListener('click',e=>{
  const d=$('dlg');if(d.open){if(e.target!==d||plNed!==d||$('smeny'))return;const r=d.getBoundingClientRect(),inni=e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom;if(!inni&&!plSkrevet())d.close();return}
  // Drar du markøren ut av panelet mens du merker tekst, skal det ikke lukkes.
  if(!plApent()||!e.target.isConnected||plNed?.closest?.(PLPANEL)||e.target.closest?.(`${PLPANEL},#smeny,#msg,#slin,#tip,dialog,[data-do=acapne],[data-do=csapne],[data-do=sakapne],[data-do=lagta],[data-do=ainy],[data-do=vntbytt],[data-do=aiveny],[data-do=npny]`))return;plLukk();
});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!e.defaultPrevented&&!$('dlg').open&&!$('smeny')&&plApent()){e.preventDefault();plLukk()}});
