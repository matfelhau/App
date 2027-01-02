/* Send svaret til en annen AI (Mathias valgte A 2.1.2027, natt-300: ai-videre). Kortet står under det siste svaret i chatten. Settes inn etter folg.js av build.py.
   Ingenting sendes før du trykker Send. Teksten sier hvilken chat svaret kom fra. */
// VDS={id: chatten svaret står i, L: de du kan velge, til: id-en, 'ny' eller '', tekst: linjen din, nr: når svaret kom}
let VDS=null,vdsVent=false;
const vdsSvar=()=>(acD?.S||[]).findLast(m=>m[0]==='c');
// Chattene i det samme prosjektet først, så de andre, og de siste øverst.
const vdsListe=id=>(AINAA?.L||[]).filter(r=>r.id!==id&&!r.fast&&!r.tom&&!aiSkjult(r)&&!aiVekk(r)&&!beI(r.id)&&!ovsEr(r.id)&&aiW2(r.id)&&!aiBorte(aiW2(r.id))&&!nevnerSkjult(aiTitRen(r.id))).sort((a,b)=>(aiW2(b.id)===aiW2(id))-(aiW2(a.id)===aiW2(id))||b.e-a.e).slice(0,5).map(r=>r.id);
const vdsVis=k=>!acFunn&&!!acD&&acD.kan!=='ser'&&k!=='jobb'&&k!=='vent'&&!ovsEr(acId)&&!!vdsSvar();
function vdsHtml(k){
  if(VDS&&VDS.id!==acId)VDS=null;if(!vdsVis(k))return'';if(VDS&&VDS.nr!==vdsSvar()[2])VDS=null;
  if(!VDS)return`<button class="bt vdsk" data-do="vdsapne">${ic('corner-up-right')}Send to another chat</button>`;
  const rad=id=>{const r=AINAA?.L.find(r=>r.id===id);if(!r)return'';const s=aiKol(r),v=VDS.til===id;return`<button class="vds${id[0]}" data-do="vdsvelg" data-id="${id}" aria-pressed="${v}">${ic(id[0]==='x'?'logo-codex':'logo-claude')}<span><b class="el">${aiTit(r)}</b><small class="el">${aiNavn(aiW2(id))}, ${s==='jobb'?'working':s==='vent'?'waiting for you':lav0(aiNaarT(r.svart||r.e))}</small></span>${v?ic('check'):''}</button>`},ny=VDS.til==='ny';
  return`<section class="vds" aria-label="Send this answer to"><header><b>Send this answer to</b><button class="bt ikon" data-do="vdslukk" aria-label="Close" title="Close">${ic('x')}</button></header><div role="group" aria-label="Chats">${VDS.L.map(rad).join('')}<button data-do="vdsvelg" data-id="ny" aria-pressed="${ny}">${ic('plus')}<span><b>New chat</b></span>${ny?ic('check'):''}</button></div><footer><input type="text" id="vdsf" data-do="vdsfelt" maxlength="2000" autocomplete="off" placeholder="Add a line if you want" aria-label="Your line"><button class="bt bk" data-do="vdssend"${!VDS.til||vdsVent?' disabled':''}>${ic('arrow-up')}${ny?'Continue':VDS.til?`Send to ${AGN[VDS.til[0]]}`:'Send'}</button></footer></section>`;
}
const vdsEtter=()=>{const f=$('vdsf');if(f&&VDS&&f.value!==VDS.tekst)f.value=VDS.tekst};
const vdsTekst=()=>{const t=skIChat(vdsSvar()[1],VDS.id).trim(),l=VDS.tekst.trim();return`From the chat “${aiTitRen(VDS.id)}” with ${aiProg(VDS.id)}. It answered:\n"""\n${t.length>12e3?t.slice(0,12e3)+' …':t}\n"""${l?`\n\n${l}`:''}`};
function vdsApne(){const id=acId,L=vdsListe(id);VDS={id,L,til:L[0]&&aiW2(L[0])===aiW2(id)?L[0]:'',tekst:'',nr:vdsSvar()?.[2],t:Date.now()};acTegn();const e=document.querySelector('.vds'),R=document.querySelector('#aich .acr');if(e&&R){const d=e.getBoundingClientRect().bottom-R.getBoundingClientRect().bottom+14;if(d>0)R.scrollTop+=d}$('vdsf')?.focus({preventScroll:true})}
async function vdsSend(){
  const V=VDS;if(!V||!V.til||vdsVent||acKlikk>1||Date.now()-V.t<500)return;if(playing())return void say(ACNEI.spill);const t=vdsTekst();
  // En ny chat åpnes med teksten i feltet, og du trykker Start der.
  if(V.til==='ny'){VDS=null;nyUtkast=t;return nyApne(V.id)}
  vdsVent=true;acTegn();const s=await flgTil(V.til,t);vdsVent=false;if(s==='sender'||s==='koe'){if(VDS===V)VDS=null;say(s==='koe'?`In the queue for “${aiTitRen(V.til)}”.`:`Sent to “${aiTitRen(V.til)}”.`)}else say(flgNei(s));if(acId===V.id){acTegn();if(!VDS)$('acf')?.focus({preventScroll:true})}
}
document.addEventListener('input',e=>{if(e.target.id==='vdsf'&&VDS)VDS.tekst=e.target.value});
document.addEventListener('keydown',e=>{if(!VDS||!e.target.closest?.('.vds'))return;if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();VDS=null;acTegn();document.querySelector('[data-do=vdsapne]')?.focus({preventScroll:true})}else if(e.key==='Enter'&&e.target.id==='vdsf'&&!e.isComposing){e.preventDefault();if(!e.repeat){acKlikk=1;vdsSend()}}},true);
const VDSDO={vdsapne:vdsApne,vdslukk:()=>{VDS=null;acTegn();document.querySelector('[data-do=vdsapne]')?.focus({preventScroll:true})},vdsvelg:id=>{if(VDS){VDS.til=id;acTegn()}},vdsfelt:()=>{},vdssend:vdsSend};
