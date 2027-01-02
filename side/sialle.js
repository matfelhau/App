/* Si det én gang til alle AI-ene i prosjektet (Mathias valgte A 2.1.2027, natt-300: ai-felles). Knappen står ved meldingen din når du peker på den. Settes inn etter videresend.js av build.py.
   Teksten skrives i CLAUDE.md og AGENTS.md av program/src/felles.js, og bare når du har sett den og trykket. */
// SIA={id, t og n: meldingen kortet står under, utk: teksten din, L: det de vet fra før, h: filene slik de var, ny: det som nettopp ble lagt til}
let SIA=null,siaVent=false;
const siaRen=t=>t.replace(/<!--|-->/g,' ').replace(/[\p{Cc}\p{Cf}\s]+/gu,' ').replace(/(^|[\s("'])@(?=\S)/g,'$1').trim(),siaHer=(t,n)=>!!SIA&&SIA.id===acId&&SIA.t===t&&SIA.n===n;
const siaKnapp=(a,t,n,kuttet,fra)=>a==='m'&&!kuttet&&fra===undefined&&!acFunn&&!demo&&!beI(acId)&&!ovsEr(acId)&&!siaHer(t,n)?`<button class="bt ikon siak" data-do="siavis" data-id="${n||0}" aria-label="Tell Claude and Codex in this project" data-tip="Tell Claude and Codex in this project">${ic('users')}</button>`:'';
function siaHtml(a,t,n,fra){
  if(a!=='m'||fra!==undefined||!siaHer(t,n)||SIA.h===undefined)return'';const ferdig=!!SIA.ny,L=[...SIA.L].reverse(),logo=`<span class="siag">${ic('logo-claude')}${ic('logo-codex')}</span>`;
  return`<section class="siakort" aria-label="${ferdig?'Claude and Codex know this':'Tell Claude and Codex'}"><header>${logo}<b>${ferdig?'Claude and Codex know this':'Tell Claude and Codex'}</b><button class="bt" data-do="${ferdig?'siaangre':'sialukk'}"${siaVent?' disabled':''}>${ferdig?'Undo':'Cancel'}</button></header>${ferdig?'':`<div class="siaf"><input type="text" id="siaf" class="in" data-do="siafelt" maxlength="300" autocomplete="off" aria-label="What they should know"><button class="bt bk" data-do="sialegg"${siaVent||!siaRen(SIA.utk)?' disabled':''}>Tell both</button></div><small>Goes in CLAUDE.md and AGENTS.md in ${aiNavn(aiW2(acId))}</small>`}${L.length?`<ul aria-label="What they know">${L.map(l=>`<li${l===SIA.ny?' class="siany"':''}>${ic('check')}<span>${esc(l)}</span></li>`).join('')}</ul>`:''}</section>`;
}
const siaEtter=()=>{const f=$('siaf');if(f&&SIA&&f.value!==SIA.utk)f.value=SIA.utk};
const SIANEI={flyttet:'The folder of this chat has been moved.',rot:'This chat isn’t in a project folder.',overstyrt:'Codex uses AGENTS.override.md here, so MAYA can’t tell it this way.',lenke:'CLAUDE.md or AGENTS.md is a link to somewhere else, so MAYA leaves it alone.',merker:'The part MAYA wrote has been changed by hand. Fix the MAYA marks in CLAUDE.md and AGENTS.md first.',koding:'MAYA can’t read CLAUDE.md or AGENTS.md safely, so it leaves them alone.',byttet:'The files changed just now. Look again, and try once more.',stor:'AGENTS.md is full. Codex doesn’t read more than this.',mange:'They already know 40 things. Remove one first.',spill:'MAYA doesn’t change files while a game is open.'},siaNei=s=>SIANEI[s]||'That didn’t work. Try again in a moment.';
const siaLes=async id=>{try{return JSON.parse(await desk.fs.readFile('felles:'+id))}catch{return{st:'feil'}}},siaSkriv=async o=>{try{return await desk.fs.writeFile('felles:',JSON.stringify(o))}catch{return'feil'}};
async function siaVis(nr){
  const m=(acD?.S||[]).find(m=>m[0]==='m'&&(m[2]||0)===+nr);if(!m)return;const id=acId,egen=siaRen(skIChat(m[1],id).split('\n').filter(l=>!/^>/.test(l)).join(' ')),V=SIA={id,t:m[1],n:m[2],utk:egen.length>300?(/^.{1,299}?[.!?](?=\s)/.exec(egen)?.[0]||egen.slice(0,300)):egen,L:[]};
  const r=await siaLes(id);if(SIA!==V)return;if(r.st!=='ok'){SIA=null;say(siaNei(r.st));if(acId===id)acTegn();return}V.L=r.L;V.h=r.h;if(acId!==id)return;acTegn();document.querySelector('.siakort')?.scrollIntoView({block:'nearest'});const f=$('siaf');if(f){f.focus({preventScroll:true});f.select()}
}
// Det som skrives, er alltid akkurat det som står i feltet. Måtte noe ryddes bort, ser du det først.
async function siaGjor(bort){
  const V=SIA;if(!V||siaVent)return;const x=bort?V.ny:siaRen(V.utk);if(!x)return;if(!bort&&x!==V.utk.trim()){V.utk=x;return acTegn()}siaVent=true;acTegn();const s=await siaSkriv({id:V.id,h:V.h,[bort?'bort':'legg']:x}),r=await siaLes(V.id);siaVent=false;if(r.st==='ok'){V.L=r.L;V.h=r.h}
  if(s==='ok'){if(bort)SIA=null;else V.ny=x}else say(siaNei(s));if(acId===V.id){acTegn();(document.querySelector('.siakort header .bt')||$('acf'))?.focus({preventScroll:true})}
}
document.addEventListener('input',e=>{if(e.target.id!=='siaf'||!SIA)return;SIA.utk=e.target.value;const b=document.querySelector('[data-do=sialegg]');if(b)b.disabled=siaVent||!siaRen(SIA.utk)});
document.addEventListener('keydown',e=>{if(!SIA||!e.target.closest?.('.siakort'))return;if(e.key==='Escape'&&!SIA.ny){e.preventDefault();e.stopImmediatePropagation();SIADO.sialukk()}else if(e.key==='Enter'&&e.target.id==='siaf'&&!e.isComposing){e.preventDefault();if(!e.repeat)siaGjor()}},true);
const SIADO={siavis:siaVis,siafelt:()=>{},sialegg:()=>siaGjor(),siaangre:()=>siaGjor(true),sialukk:()=>{SIA=null;acTegn();$('acf')?.focus({preventScroll:true})}};
