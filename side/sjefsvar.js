/* AI, et prosjekt, Chats: det sjefen svarte for deg (Mathias valgte A 2.1.2027, natt-100: ai-sjefsvar). Settes inn etter skyvidere.js av build.py.
   Listen kommer fra program/src/sjef.js. Change sender en vanlig melding til chatten, og bare når du trykker Send. Penger, sletting, det som sendes ut og planen går alltid til deg, så de står aldri her. */
// SJSL er listen for prosjektet sjsW: {k, id, t, q, a, ny}. SJSA er raden som er åpen: {t, tekst}
let SJSL=[],sjsW='',sjsT=0,sjsH=false,SJSA=null,sjsSender=false,sjsAlle=false;
async function sjsHent(w,naa=false){
  if(!own||demo||!w||sjsH||playing()||!naa&&w===sjsW&&Date.now()-sjsT<1e4)return;if(w!==sjsW){sjsW=w;SJSL=[];SJSA=null;sjsAlle=false}sjsH=true;sjsT=Date.now();let L=null;
  try{L=JSON.parse(await desk.fs.readFile('sjefsvar:'+w))}catch{}finally{sjsH=false}if(!Array.isArray(L)||w!==sjsW)return;L=L.filter(x=>x&&avtId.test(x.id)&&x.t>0&&typeof x.q==='string'&&typeof x.a==='string');if(JSON.stringify(L)!==JSON.stringify(SJSL)){SJSL=L;if(page==='ai')soft()}
}
function sjsRad(x){
  const ap=SJSA?.t===x.t,skjult=nevnerSkjult(x.q+' '+x.a+' '+(x.ny||''));
  return`<li class="sjsr${ap?' sjsa':''}"><div><span>${skjult?'A question':esc(x.q)}</span><b>${ic('check')}${skjult?'Answered':esc(x.ny||x.a)}</b></div><time>${dag2(x.t)}${klok(x.t)}</time>${ap?`<button class="bt" data-do="sjslukk">Cancel</button><div class="rsin"><input type="text" class="in" id="sjsf" maxlength="2000" autocomplete="off" placeholder="What should it be instead?" aria-label="Your answer" value="${esc(SJSA.tekst)}"><button class="bt bk" id="sjsk" data-do="sjssend"${!SJSA.tekst.trim()||sjsSender?' disabled':''}>${ic('arrow-up')}Send</button></div>`:`<button class="bt" data-do="sjsendre" data-id="${x.t}" aria-label="Change, ${skjult?'a question':esc(x.q)}">Change</button>`}</li>`;
}
function sjsListe(w){
  if(!own||demo||!w||w===APRMAYA)return'';setTimeout(sjsHent,0,w);if(w!==sjsW||!SJSL.length)return'';const L=sjsAlle?SJSL:SJSL.slice(0,5),n=SJSL.length-L.length,k=new Set(SJSL.map(x=>x.k));
  return`<section class="aprgr sjs"><h2>${k.size===1?AGN[SJSL[0].k]||'The boss':'The boss'} answered for you<span>${SJSL.length}</span></h2><ul>${L.map(sjsRad).join('')}</ul>${n?`<button class="bt liten" data-do="sjsalle">Show ${n} more</button>`:''}</section>`;
}
async function sjsSend(){
  const A=SJSA,x=A&&SJSL.find(x=>x.t===A.t),t=A?.tekst.trim();if(!x||!t||sjsSender||acKlikk>1)return;if(playing())return void say(ACNEI.spill);sjsSender=true;const w=sjsW;draw();
  const s=await flgTil(x.id,`You asked: “${x.q}”\nThe answer you got was “${x.ny||x.a}”. I want this instead:\n\n${t}`);sjsSender=false;
  if(s==='sender'||s==='koe'){x.ny=t;try{await desk.fs.writeFile('sjefsvar:',JSON.stringify({w,t:x.t,ny:t}))}catch{}if(SJSA===A)SJSA=null;say(s==='koe'?`In the queue until ${aiProg(x.id)} is done.`:`Sent to ${aiProg(x.id)}.`);if(w===sjsW)sjsHent(w,true)}else say(flgNei(s));if(page==='ai')draw();
}
document.addEventListener('input',e=>{if(e.target.id!=='sjsf'||!SJSA)return;SJSA.tekst=e.target.value;if($('sjsk'))$('sjsk').disabled=!e.target.value.trim()||sjsSender});
document.addEventListener('keydown',e=>{if(!SJSA||$('dlg').open||$('smeny')||!e.target.closest?.('.sjsa'))return;if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();SJSDO.sjslukk()}else if(e.key==='Enter'&&e.target.id==='sjsf'&&!e.isComposing){e.preventDefault();if(!e.repeat){acKlikk=1;sjsSend()}}},true);
const SJSDO={sjsendre:t=>{SJSA={t:+t,tekst:''};draw();$('sjsf')?.focus({preventScroll:true})},sjslukk:()=>{const t=SJSA?.t;SJSA=null;draw();document.querySelector(`[data-do=sjsendre][data-id="${t}"]`)?.focus({preventScroll:true})},sjssend:sjsSend,sjsalle:()=>{sjsAlle=true;draw()}};
