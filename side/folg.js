/* Følg med på en chat som jobber, og gi den en beskjed, uten å åpne den (Mathias valgte A 2.1.2027, natt-300: ai-foelg). Settes inn etter nestevent.js av build.py.
   FLG er raden som står åpen under Working: {id, t: når, d: samtalen}. Stegene og hjelperne er de samme som i chatten. Teksten deler utkast med chatten (acUtk). */
let FLG=null,flgVent=false;
const flgKan=r=>!!own&&!!r&&aiKol(r)==='jobb'&&!beI(r.id)&&!ovsEr(r.id);
// Sender til en chat som ikke er åpen, på samme måte som skrivefeltet i den. Svaret er det programmet sier: sender, koe, eller hvorfor det ikke gikk.
async function flgTil(id,t){
  let s='feil';try{s=await desk.fs.writeFile('aisend:',JSON.stringify({id,tekst:t}))}catch{}
  if(s==='sender'||s==='koe'){localStorage.setItem('maya-acsendt',1);acSporK=++acKall;acSvarK.set(id,acKall);acHenter=false;acG.add(id);if(s==='sender'){rsBesvart(id);acFor.set(id,t);rsFolg(id,t)}setTimeout(acHent,300)}return s;
}
const flgNei=s=>({vindu:'It is open in its own window. Write there, or open the chat.',annet:'It belongs to another app. Write there instead.',jobber:'It works in its own window now. Write there, or open the chat.'})[s]||ACNEI[s]||'It didn’t get through. Try again in a moment.';
function flgInni(r){
  const S=aiSamleSteg((r.steg||[]).slice().reverse(),5).reverse(),L=S.slice(-4),for0=S.length>4?S[0][0]:0,rad=(i,t,h)=>`<li>${i}<span class="el">${t}</span><small>${h}</small></li>`,
    H=(r.A||[]).filter(a=>a.st==='jobber'&&!nevnerSkjult(a.n)).slice(0,3),K=FLG.d?.kan,kan=['sender','ko','skriv','bak','felles'].includes(K),t=acUtk.get(r.id)||'';
  // Minuttene er tiden fra steget før var ferdig, til dette var det.
  const steg=L.map(([t,,n],i)=>{const a=i?L[i-1][0]:for0,m=a?Math.round((t-a)/6e4):0;return rad(ic('check'),n,m>=1?dur(m):'')}).join(''),naa=H.length?H.map(a=>rad(aySpinn,esc(a.n),'A helper')).join(''):r.naa?rad(aySpinn,aiGjorNaa(r.naa),''):'';
  return`${steg||naa?`<ol class="flgs">${steg}${naa}</ol>`:''}${kan||!K||K==='ser'?`<div class="rsin"><input type="text" class="in" id="flgf" maxlength="8000" autocomplete="off" placeholder="Write to ${aiProg(r.id)}" aria-label="Your message"><button class="bt bk" id="flgk" data-do="flgsend" data-id="${r.id}"${!t.trim()||flgVent||!kan?' disabled':''}>${ic('arrow-up')}Send</button></div>`:K==='vindu'?`<div class="aqk"><button class="bt" data-do="aivindu" data-id="${r.id}">Go to the window</button></div>`:''}<button class="rsap" data-do="acapne" data-id="${r.id}">Open the chat</button>`;
}
// Raden under Working. Er den åpen, står stegene og feltet under.
const flgRad=(r,inni,knapper)=>{const ap=FLG?.id===r.id,ms=ap?Math.min(400,Date.now()-FLG.t):0;return`<li class="aprc flgr${ap?' flgut':''}" data-ay="${r.id}"><button data-do="flgaapne" data-id="${r.id}" aria-expanded="${ap}">${inni}${ic('chevron-down')}</button>${knapper}${ap?`<div class="rsfo" style="animation-delay:-${ms}ms"><div class="rsi">${flgInni(r)}</div></div>`:''}</li>`};
function flgEtter(){
  if(FLG&&!document.querySelector('.flgut'))FLG=null;const f=$('flgf');if(!f||!FLG)return;const t=acUtk.get(FLG.id)||'';if(f.value!==t)f.value=t;
  if(!FLG.fokus&&FLG.d){FLG.fokus=true;const m=FLG;queueMicrotask(()=>{const a=document.activeElement;if(FLG===m&&(!a||a===document.body||a.closest('.flgr')))$('flgf')?.focus({preventScroll:true})})}
}
async function flgLes(){const m=FLG;if(!m||playing())return;let d=null;try{d=await acLes('aichat',m.id)}catch{}if(FLG!==m)return;if(d?.kan==='ser'&&(m.n=(m.n||0)+1)<20)return setTimeout(flgLes,400);if(d){const ny=m.d?.kan!==d.kan;m.d=d;if(ny&&page==='ai')draw()}}
function flgAapne(id){const før=FLG?.id;FLG=før===id?null:{id,t:Date.now(),d:null};draw();document.querySelector(`.flgr>[data-do=flgaapne][data-id="${id}"]`)?.focus({preventScroll:true});flgLes()}
// Kjører MAYA chatten, leser den beskjeden ved neste steg. Ellers venter den i køen til den er ferdig.
async function flgSend(id){
  const m=FLG,t=(acUtk.get(id)||'').trim();if(!m||m.id!==id||!t||flgVent||acSend||acKlikk>1||Date.now()-m.t<500||venterPåFil())return;if(playing())return void say(ACNEI.spill);flgVent=true;draw();const s=await flgTil(id,t);let styrt=false;
  if(s==='koe')try{const x=((await acLes('aichat',id)).koe||[]).findLast(x=>x.st==='venter'&&acLik(x.tekst,t));if(x?.styr)styrt=await desk.fs.writeFile('aikoe:',JSON.stringify({id,nr:x.nr,gjor:'styr'}))==='ok'}catch{}
  flgVent=false;if(s==='sender'||s==='koe'){acTom(id,t);say(styrt?`${aiProg(id)} reads it at its next step.`:s==='koe'?`In the queue until ${aiProg(id)} is done.`:'Sent.')}else{if(m.d)m.d.kan=s;say(flgNei(s))}if(page==='ai')draw();
}
document.addEventListener('input',e=>{if(e.target.id!=='flgf'||!FLG)return;acUtk.set(FLG.id,e.target.value);utkSend();if($('flgk'))$('flgk').disabled=!e.target.value.trim()||flgVent||!FLG.d});
document.addEventListener('keydown',e=>{if(!FLG||page!=='ai'||e.ctrlKey||e.altKey||e.metaKey||e.isComposing||$('dlg').open||$('smeny')||!e.target.closest?.('.flgut'))return;if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();flgAapne(FLG.id)}else if(e.key==='Enter'&&e.target.id==='flgf'){e.preventDefault();if(!e.repeat){acKlikk=1;flgSend(FLG.id)}}},true);
addEventListener('hashchange',()=>{if(location.hash!=='#ai')FLG=null});
const FLGDO={flgaapne:id=>flgAapne(id),flgsend:id=>flgSend(id)};
