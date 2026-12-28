/* Skrive til en økt fra AI-siden, og svare ja eller nei når den spør. Tegnet av Team Idé (skisser/ai-siden-2, bilde 5). Settes inn foran start.js av build.py.
   Selve sendingen ligger i program/src/aichat.js. MAYA sender bare det du skriver eller trykker på. Teksten ligger bare i minnet, for de siste 20 øktene du har åpnet, og lagres aldri. */
let acId='',acD=null,acQ=[],acG=new Set,acHenter=false,acUtk=new Map,acFeil='',acSend=false,acH='',acTid=0,acHook='',acVist='[[],[]]',acSist=0,acKlikk=0,acSvarT=0;const acFor=new Map,acSett=new WeakMap,acPlassT=new Map;
const acHusk=new Map; // det siste som ble lest, så panelet er fullt med en gang
const acSpor=id=>acQ.filter(q=>q.id===id),acKan=()=>own;
const acLes=async(n,x='')=>JSON.parse(await desk.fs.readFile(n+':'+x));
// Hele spørsmålet står her, aldri kuttet. Tegn som ikke synes, er allerede skrevet som koden sin.
const acFelt=q=>q.lang?'<p class="aqm">This is too long to show here. Read it in the session, and answer there.</p>':q.L.map(([n,t])=>`${n?`<small>${esc(n)}</small>`:''}<pre tabindex="0">${esc(t)||'(nothing)'}</pre>`).join('');
const acTit=q=>q.gjor?`Wants to ${q.gjor}`:`Wants to use ${esc(q.v)}`;
const acKnapper=q=>`<div class="aqk"><button class="bt" data-do="acnei" data-id="${q.nr}|${q.h}">Deny</button>${q.lang?'':`<button class="bt bk" data-do="acja" data-id="${q.nr}|${q.h}">Allow once</button>`}</div>`;
// På kortet står spørsmålet bare når alt får plass. Ellers åpnes det i panelet, så ingen sier ja til noe de ikke har sett.
const acHvor=q=>`${q.agent?`<small>Asked by an agent: ${esc(q.agent)}</small>`:''}${q.mappe?`<small>In ${esc(q.mappe)}</small>`:''}`;
const acKort=q=>{const hel=!q.lang&&q.L.reduce((a,f)=>a+f[1].length+f[1].split('\n').length*30,0)<420;return`<div class="aq"><b>${acTit(q)}</b>${acSpor(q.id).length>1?`<small>One of ${acSpor(q.id).length} questions</small>`:''}${hel?acFelt(q)+acHvor(q)+acKnapper(q):`<div class="aqk"><button class="bt" data-do="acapne" data-id="${q.id}">Read it and answer</button></div>`}</div>`};
/* ---------- Hentingen ---------- */
async function acHent(){
  if(!own||demo||acHenter||document.hidden)return;const paa=page==='ai'&&aiFane==='ainaa'||!!aiHer();if(!paa&&!acId)return;acHenter=true;const id=acId;
  try{const o=await acLes('aispor');acQ=(Array.isArray(o.Q)?o.Q:[]).filter(q=>q&&Array.isArray(q.L));acG=new Set(Array.isArray(o.G)?o.G:[]);
    const vis=JSON.stringify([acQ,[...acG]]);if(vis!==acVist&&page==='ai'){acVist=vis;soft()}
    if(id&&!playing()){const d=await acLes('aichat',id);if(d.kan==='ser')setTimeout(()=>{acSist=0;acHent()},300);acHusk.delete(id);acHusk.set(id,d.S);if(acHusk.size>20)acHusk.delete(acHusk.keys().next().value);if(id===acId){if(d.kan==='ser'&&acD?.kan)d.kan=acD.kan;acD=d;if(!acHook)acHook=(await acLes('aihook')).st;acEtterSvar();acTegn()}}}catch{if(id&&id===acId&&!acD){acD={kan:'feil',S:[],spor:[]};acTegn()}}finally{acHenter=false}
}
setInterval(()=>{if(acId||acG.size||acQ.length||Date.now()-acSist>4e3){acSist=Date.now();acHent()}},1500);
// Teksten går ut av feltet først når Claude Code har begynt å svare. Kom den ikke fram, står den der fortsatt.
function acEtterSvar(){
  const s=acD.send,t=acFor.get(acId);if(!t)return;if(acD.kan==='borte'&&!acD.S.length&&s?.st!=='sender'&&s?.st!=='jobber'){const id=acId;acFor.delete(id);if(nyTilbake(id,t,s?.feil||''))return}const ut=()=>{if((acUtk.get(acId)||'').trim()===t){acUtk.delete(acId);const f=$('acf');if(f)f.value=''}acFor.delete(acId);acFeil=''};
  if(s?.st==='jobber'||s?.st==='ferdig')ut();else if(s?.st==='feil'||s?.st==='stoppet'){acFeil=s.st==='stoppet'?'You stopped it.':s.feil?`It didn’t get through: ${s.feil}`:'It didn’t get through. Try again in a moment.';acFor.delete(acId)}
  // MAYA kan ha glemt sendingen, for eksempel etter en omstart. Da er det samtalen selv som viser om den kom fram.
  else if(!s&&acD.kan!=='sender'){if(acD.S.some(x=>x[0]==='m'&&acLik(x[1],t)))ut();else{acFor.delete(acId);acFeil='MAYA can’t tell if this got through. Look in the session before you send it again.'}}
}
const acLik=(a,b)=>{const r=x=>x.replace(/\s+/g,' ').trim().slice(0,7900);return r(a)===r(b)};
const ACNEI={opptatt:'It is still working on your last message.',jobber:'It has started working again. Wait until it has answered.',vindu:'It is open in a window now. Write there instead.',spill:'MAYA doesn’t send anything while a game is in front.',ukjent:'MAYA can’t tell if the session is open somewhere else. Update Claude Code, and try again.',uten:'Claude Code was not found on this PC.',flyttet:'The folder of this session has been moved.',borte:'The log of this session is gone.',annet:'This session belongs to another app. Write there instead.'};
async function acSendt(){
  const id=acId,t=(acUtk.get(id)||'').trim();if(!id||!t||acSend||acD?.kan==='sender')return;acSend=true;acFeil='';acTegn();let s='feil';
  try{s=await desk.fs.writeFile('aisend:',JSON.stringify({id,tekst:t}))}catch{}acSend=false;if(s==='sender'){acFor.set(id,t);if(id===acId&&acD){acD.kan='sender';acD.send=null}acG.add(id)}else if(id===acId)acFeil=(id[0]==='x'&&{uten:'Codex was not found on this PC.',vindu:'It is open in Codex now. Write there instead.'}[s])||ACNEI[s]||'It didn’t get through. Try again in a moment.';acTegn();setTimeout(acHent,300);
}
async function acSvar(v,ja){
  // Et svar gjelder bare en knapp som har stått stille på samme sted en stund. Dobbeltklikk, og et trykk rett etter forrige svar, kunne ellers ha svart på et spørsmål du ikke har sett.
  const[nr,h]=v.split('|'),nå=Date.now();if(acKlikk>1||nå-acSvarT<900||nå-(acSett.get(trykket)??nå)<700)return;acSvarT=nå;let s='feil';try{s=await desk.fs.writeFile('aisvar:',JSON.stringify({nr:+nr,h,ja}))}catch{}
  acQ=acQ.filter(q=>q.nr!==+nr);if(acD)acD.spor=acD.spor.filter(q=>q.nr!==+nr);if(s==='borte')say('It was already answered in the session.');else if(s!=='ok')say('The answer didn’t get through. Answer in the session itself.');if(page==='ai')draw();acTegn();acHent();
}
// Husker når hver svarknapp kom på skjermen. Flytter den seg, eller viser den et nytt spørsmål, begynner tiden på nytt.
function acMerk(){const nå=Date.now(),L=[...document.querySelectorAll('[data-do=acja],[data-do=acnei]')],med=new Set;for(const b of L){const r=b.getBoundingClientRect(),k=(b.closest('#aich')?'p':'k')+b.dataset.do+b.dataset.id,f=acPlassT.get(k),t=f&&Math.abs(f.x-r.x)<6&&Math.abs(f.y-r.y)<6?f.t:nå;acPlassT.set(k,{x:r.x,y:r.y,t});acSett.set(b,t);med.add(k)}for(const k of acPlassT.keys())if(!med.has(k))acPlassT.delete(k)}
addEventListener('click',e=>{acKlikk=e.detail},true);
/* ---------- Panelet ---------- */
// Teksten fra AI-en vises som tekst. Bare fet skrift og kode får sin egen form.
const acTekst=t=>esc(t).split(/```[^\n]*\n?/).map((x,i)=>i%2?`<pre tabindex="0">${x.replace(/\n$/,'')}</pre>`:x.replace(/`([^`\n]{1,300})`/g,'<code>$1</code>').replace(/\*\*([^*\n]{1,300})\*\*/g,'<b>$1</b>').trim()).filter(Boolean).join('');
function acFot(r,k){
  const vindu=`<button class="bt" data-do="aivindu" data-id="${acId}">Open session</button>`,x=acId[0]==='x',m=t=>`<p>${t}</p>`,K=acD.kan;
  if(K==='sender')return`<button class="bt" data-do="acstopp">${ic('square')}Stop</button>`+m('It works on your message. You can write again when it has answered.');
  if(K==='skriv'||K==='bak')return null;if(K==='ser')return'';
  if(K==='vindu')return(x?'':vindu)+m(k==='vent'?'You can also answer in the session itself.':x?'It is open in Codex now, so write to it there. You can follow it here, and write here when it is closed.':'It is open in a window, so write to it there.');
  if(K==='jobber')return(r?.lever?vindu:'')+m('It is still working. You can write when it has answered.');
  if(K==='annet')return`<button class="bt" data-do="aisky" data-id="app">${ic('arrow-up-right')}Open the Claude app</button>`+m('This session was started in the Claude app or an editor, so write to it there. You can follow it here.');
  return(K==='borte'?`<button class="bt" data-do="ainy" data-id="${acId}">${ic('plus')}New session here</button>`:'')+m((K==='uten'&&x?'Codex was not found on this PC.':ACNEI[K])||'MAYA couldn’t read this session. Try again in a moment.');
}
function acTegn(){
  let e=$('aich');if(!acId){e?.remove();return}const r=AINAA?.L.find(x=>x.id===acId);if(!e){e=document.createElement('aside');e.id='aich';e.tabIndex=-1;e.setAttribute('aria-label','Write to a session');e.innerHTML='<header></header><div class="acr"></div><footer></footer>';document.body.append(e);acPlass()}
  const Q=acSpor(acId),k=Q.length?'vent':acG.has(acId)||acD?.kan==='sender'?'jobb':r?aiKol(r):'tur',D=(q,h)=>{const n=e.querySelector(q);if(n.acH===h)return false;const f=n.contains(document.activeElement)&&document.activeElement.dataset;n.acH=h;n.innerHTML=h;if(f?.do)[...n.querySelectorAll('[data-do]')].find(x=>x.dataset.do===f.do&&x.dataset.id===f.id)?.focus({preventScroll:true});return true};
  D(':scope>header',`${ayHvem({id:acId})}${ayPil(k)}<button class="bt ikon" data-do="aclukk" aria-label="Close" title="Close">${ic('x')}</button>`);
  const R=e.querySelector('.acr'),nede=!R.acH||R.scrollHeight-R.scrollTop-R.clientHeight<60,steg=(r?.steg||[]).slice(-4).filter((x,i,A)=>!i||x[1]!==A[i-1][1]||x[2]!==A[i-1][2]),S=acD?.S||[],sendt=acFor.get(acId)||'',venter=sendt&&!S.some(x=>x[0]==='m'&&acLik(x[1],sendt))?sendt:'';
  const ny=D('.acr',`<h2>${r?aiTit(r):'Session'}</h2>${steg.length?`<ol>${steg.map(([,v,f],i)=>`<li>${ic('check')}<span class="el">${aiHendT(v,f)[1]}</span></li>`).join('')}</ol>`:''}${S.map(([a,t,,kuttet])=>`<div class="acb ac-${a}"><small>${a==='c'?aiProg(acId):'You'}</small>${acTekst(t)}${kuttet?'<em>The rest is in the session.</em>':''}</div>`).join('')}${venter?`<div class="acb ac-m"><small>You</small>${acTekst(venter)}<em>Sending…</em></div>`:''}
   ${Q.map(q=>`<section class="aq"><b>${acTit(q)}</b>${acFelt(q)}${acHvor(q)}${acKnapper(q)}</section>`).join('')}${!Q.length&&k==='jobb'?`<p class="ays ay-jobb">${aySpinn}${ayLys(r?.naa?aiGjorNaa(r.naa):'Working')}</p>`:''}
   ${!Q.length&&k==='vent'?`<section class="aq"><b>${aiStatT(r,'vent')}</b><p class="aqm">${acHook==='av'?'It asks in its own window. MAYA can show the question here too, so you can say yes or no without going there.':'Read the question in the session, and answer there.'}</p>${acHook==='av'?`<div class="aqk"><button class="bt" data-do="achook">See what that changes</button></div>`:''}</section>`:''}`);
  if(ny&&nede)R.scrollTop=R.scrollHeight;
  const F=e.querySelector(':scope>footer'),f=acD?acFot(r,k):'';if(f!==null)D(':scope>footer',f);else{if(!F.querySelector('#acf')){F.acH='felt';F.innerHTML=`<p class="er" id="acer" role="alert"></p><div class="acf"><textarea id="acf" rows="2" maxlength="20000" placeholder="Write to ${esc(aiProg(acId))}" aria-label="Your message"></textarea><button class="bt bk ikon" data-do="acsend" aria-label="Send" title="Send">${ic('arrow-up')}</button></div><p>Enter sends. It goes on in the same session, and counts towards your ${acId[0]==='x'?'ChatGPT':'Claude'} plan.</p>`;$('acf').value=acUtk.get(acId)||'';acHoyde();if(document.activeElement===document.body||e.contains(document.activeElement))$('acf').focus({preventScroll:true})}
    $('acf').readOnly=acSend;F.querySelector('[data-do=acsend]').disabled=acSend||!(acUtk.get(acId)||'').trim()}
  const er=$('acer');if(er&&er.textContent!==acFeil)er.textContent=acFeil;else if(!er&&acFeil&&!e.querySelector('.acfe'))F.insertAdjacentHTML('beforeend',`<p class="er acfe" role="alert">${esc(acFeil)}</p>`);
  acMerk();
}
const acHoyde=()=>{const f=$('acf');if(f){f.style.height='auto';f.style.height=Math.min(200,f.scrollHeight+2)+'px'}};
// Panelet dekker høyre side av siden, fra toppen av den til bunnen.
function acPlass(){for(const e of document.querySelectorAll('#aich,#npp,#nyo,#skp'))acPlassen(e)}
function acPlassen(e){const m=$('main').getBoundingClientRect(),t=Math.max(0,m.top),b=Math.min(innerHeight,m.bottom);Object.assign(e.style,{top:t+'px',height:b-t+'px',right:Math.max(0,document.documentElement.clientWidth-m.right)+'px',width:Math.min(480,m.width)+'px'})}
function acApne(id){if(!own)return;if(page!=='ai')location.hash='ai';nyLukk();npLukk();if(acId!==id){acD=acHusk.has(id)?{kan:'ser',S:acHusk.get(id),spor:[]}:null;acFeil='';$('aich')?.remove()}acId=id;ayPanel=false;acTegn();if(page==='ai')draw();$('aich').focus({preventScroll:true});acSist=0;acHenter=false;acHent()}
function acLukk(){const id=acId;if(!id)return;acId='';acD=null;acFeil='';acTegn();[...document.querySelectorAll('[data-do=acapne]')].find(b=>b.dataset.id===id)?.focus({preventScroll:true})}
/* ---------- Å slå det på i Claude Code ---------- */
// Du ser nøyaktig hva som legges til, og hvor, før noe skrives.
async function acHookVindu(){
  let h;try{h=await acLes('aihook')}catch{h={st:'feil'}}acHook=h.st;const paa=h.st==='paa';
  $('dlg').innerHTML=`<div class="f ach"><h2>${paa?'MAYA answers for you to press':'Answer Claude Code from MAYA'}</h2>${h.st==='feil'?`<p class="m">MAYA couldn’t read the settings file of Claude Code, so it won’t change it. Fix the file first, and try again.</p>${h.fil?`<pre>${esc(h.fil)}</pre>`:''}`:`<p class="m">${paa?'Claude Code asks MAYA too when it needs a yes. This stands in its settings:':'When Claude Code needs a yes, it asks in its window. With this, it asks MAYA at the same time. MAYA shows you the whole question, and only your own press on Allow once or Deny is an answer. The first answer counts, in MAYA or in the window. MAYA never says yes by itself.'}</p><p class="m">${paa?'':'This is added to '}<b>${esc(h.fil)}</b>${paa?'':'. Nothing else in the file changes, and MAYA keeps a copy of it next to it.'}</p><pre tabindex="0">${esc(h.tekst)}</pre>${h.av?'<p class="m">Your Claude Code has all hooks turned off, so it won’t ask MAYA until you turn them on.</p>':''}<p class="m">${paa?'':'It works in sessions you start from now on. When MAYA is closed, Claude Code asks in its window as usual.'}</p>`}<p class="er" id="ache" role="alert"></p><div class="end"><button class="bt" data-do="close" autofocus>${h.st==='av'?'Not now':'Close'}</button>${h.st==='av'?'<button class="bt bk" data-do="achookpaa">Add it</button>':paa?'<button class="bt" data-do="achookav">Take it out</button>':''}</div></div>`;if(!$('dlg').open)$('dlg').showModal();
}
async function acHookSett(v){let s='feil';try{s=await desk.fs.writeFile('aihook:',v)}catch{}if(s!=='ok'){const e=$('ache');if(e)e.textContent='Nothing was changed. The file may be open in another program.';return}acHook=v==='1'?'paa':'av';$('dlg').close();say(v==='1'?'New sessions in Claude Code ask you here too.':'Claude Code only asks in its own window again.');acTegn();if(page==='innstillinger')draw()}
const ACDO={acapne:acApne,aclukk:acLukk,acsend:acSendt,acja:v=>acSvar(v,true),acnei:v=>acSvar(v,false),achook:acHookVindu,achookpaa:()=>acHookSett('1'),achookav:()=>acHookSett('0'),acstopp:async()=>{try{await desk.fs.writeFile('aistoppsend:',acId)}catch{}acHent()}};
document.addEventListener('input',e=>{if(e.target.id!=='acf')return;acUtk.set(acId,e.target.value);acHoyde();$('aich').querySelector('[data-do=acsend]').disabled=!e.target.value.trim()});
document.addEventListener('keydown',e=>{if(!acId||$('dlg').open||$('smeny')||!e.target.closest?.('#aich'))return;if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();acLukk()}else if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing&&e.target.id==='acf'){e.preventDefault();acSendt()}},true);
addEventListener('resize',()=>acPlass());addEventListener('hashchange',()=>{if(!/^#ai(\/|$)/.test(location.hash))acLukk()});
