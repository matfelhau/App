/* En ny økt i Claude Code eller Codex, skrevet og fulgt i MAYA. Settes inn foran start.js av build.py.
   Panelet er det samme som samtalen (aichat.js). Når den første meldingen er sendt, går det over i samtalen med den nye økta. Mappen velges av programmet, siden får aldri se den. */
// NY={fra: id-en til en økt i prosjektet eller mappen du nettopp valgte, w: navnet, k: 'c' eller 'x', sender, feil}
let NY=null,nyKan=null;const nyFra=new Map;const nyW=new Map;
const nyProsjekter=()=>aiProsjekter(Math.max(0,aiAlder()),0,aiAlleOkter()).filter(p=>p.w).sort((a,b)=>b.e-a.e).slice(0,30).map(p=>{const o=p.O.reduce((a,b)=>b.e>a.e?b:a);return{w:p.w,id:o.id}});
const nyFinnes=k=>!nyKan||nyKan[k==='c'?'koden':'kodex']!==false;
// fra er en økt i prosjektet. Uten den tas det siste prosjektet du jobbet i.
async function nyApne(fra){
  if(!own)return;const P=nyProsjekter(),w=fra?aiW2(fra):P[0]?.w,id=fra||P[0]?.id||'';npLukk();acLukk();ayPanel=false;NY={fra:id,w:w||'',k:(id||'x')[0],feil:'',sender:false};if(page!=='ai')location.hash='ai';nyTegn();$('nyf')?.focus();
  try{nyKan=JSON.parse(await desk.fs.readFile('prosjektmulig:'));if(NY&&!nyFinnes(NY.k)&&nyFinnes(NY.k==='c'?'x':'c'))NY.k=NY.k==='c'?'x':'c';nyTegn()}catch{}
}
let nyUtkast='';
function nyLukk(){if(!NY)return;nyUtkast=$('nyf')?.value||'';NY=null;nyTegn();$('aiveny')?.focus({preventScroll:true})}
function nyTegn(){
  let e=$('nyo');if(!NY){e?.remove();return}
  if(!e){e=document.createElement('aside');e.id='nyo';e.className='acp';e.tabIndex=-1;e.setAttribute('aria-label','New session');e.innerHTML=`<header><h2>New session</h2><button class="bt ikon" data-do="nylukk" aria-label="Close" title="Close">${ic('x')}</button></header><div class="acr"></div><footer><p class="er" id="nyer" role="alert"></p><div class="acf"><textarea id="nyf" rows="3" maxlength="20000" aria-label="Your first message"></textarea>${taKnapp('nyf')}<button class="bt bk ikon" data-do="nysend" aria-label="Start" title="Start">${ic('arrow-up')}</button></div><p id="nyu"></p></footer>`;document.body.append(e);acPlass();$('nyf').value=nyUtkast;nyUtkast=''}
  const P=nyProsjekter(),med=P.some(p=>p.w===NY.w),n=aiProg(NY.k),mangler=!nyFinnes(NY.k),f=document.activeElement?.dataset,h=`<section><h3>Project</h3><div class="nyp">${(med||!NY.w?P:[{w:NY.w,id:NY.fra},...P]).slice(0,8).map(p=>`<button data-do="nypro" data-id="${esc(p.id)}" aria-pressed="${p.w===NY.w}">${aiMerke(p.w)}<span class="el">${esc(p.w)}</span></button>`).join('')}<button data-do="nymappe">${ic('folder-open')}<span class="el">Another folder…</span></button></div></section>
   <section><h3>With</h3><div class="ss" role="group" aria-label="Program">${[['c','logo-claude'],['x','logo-codex']].map(([k,i])=>`<button data-do="nyk" data-id="${k}" aria-pressed="${NY.k===k}">${ic(i)}${aiProg(k)}</button>`).join('')}</div>${mangler?`<p class="m">${n} was not found on this PC. <a class="under" href="${NY.k==='x'?'https://learn.chatgpt.com/docs/codex/cli':'https://code.claude.com/docs/en/setup'}" target="_blank" rel="noopener">How to install it</a></p>`:''}</section>`,R=e.querySelector('.acr');
  if(R.acH!==h){R.acH=h;R.innerHTML=h;if(f?.do)[...R.querySelectorAll('[data-do]')].find(x=>x.dataset.do===f.do&&x.dataset.id===f.id)?.focus({preventScroll:true})}
  const T=$('nyf');T.placeholder=NY.w?`What should ${n} do in ${NY.w}?`:'Choose a project first';T.readOnly=NY.sender;e.querySelector('[data-do=nysend]').disabled=NY.sender||mangler||!NY.fra||!T.value.trim();$('nyer').textContent=NY.feil;
  $('nyu').innerHTML=NY.sender?`${aySpinn} Starting ${n}…`:`It runs here in MAYA, and asks you here when it needs a yes. ${NY.fra&&/^[cx]/.test(NY.fra)&&NY.fra.length===13?'<button class="under" data-do="nyvindu">Open it in a window instead</button>':''}`;
}
// Starter økta og husker hva den heter til loggen er lest. Brukes av New project også.
async function nyStart(k,fra,tekst,w){let r={st:'feil'};try{r=JSON.parse(await desk.fs.writeFile('ainy:',JSON.stringify({k,fra,tekst}))||'null')||r}catch{}if(r.st==='sender'){if(!/^[cx][0-9a-f]{12}$/.test(r.id))return{st:'feil'};nyW.set(r.id,w);nyFra.set(r.id,{fra,w,k});acFor.set(r.id,tekst);acG.add(r.id)}return r}
// Døde økta før den rakk å skrive noe, finnes det ingen samtale å vise. Da kommer teksten tilbake i feltet, med den samme mappen.
function nyTilbake(id,tekst,feil){const N=nyFra.get(id);if(!N)return false;nyFra.delete(id);acG.delete(id);acLukk();NY={...N,feil:`${aiProg(N.k)} stopped before it could start. ${feil?feil+' ':''}Your message is still here.`,sender:false};if(page!=='ai')location.hash='ai';nyTegn();$('nyf').value=tekst;$('nyf').dispatchEvent(new Event('input',{bubbles:true}));$('nyf').focus();return true}
const nyFeil=(st,k)=>({spill:'MAYA doesn’t start anything while a game is in front.',flyttet:'The folder of this project has been moved. Choose it with Another folder.',uten:`${aiProg(k)} was not found on this PC.`})[st]||`${aiProg(k)} didn’t start. Check that you are signed in to it, and try again.`;
async function nySend(){
  const t=$('nyf')?.value.trim(),N=NY;if(!t||!N?.fra||N.sender||!nyFinnes(N.k))return;N.sender=true;N.feil='';nyTegn();const r=await nyStart(N.k,N.fra,t,N.w);N.sender=false;
  if(r.st==='sender'){const apen=NY===N;if(apen){NY=null;nyTegn();if(page==='ai')acApne(r.id)}else say(`${aiProg(r.id)} started in ${aiW(N.w)}.`);return}
  N.feil=nyFeil(r.st,N.k);if(NY===N)nyTegn();
}
// Skyøktene ligger i Claude-appen, og assistenten din i ChatGPT-appen. Nettleseren brukes bare når appen ikke finnes, og du sier ja.
const nyNett=(n,u,t)=>box(`${n} isn’t on this PC`,`<p class="m">${t}</p><div class="end"><button class="bt" data-do="close">Cancel</button><button class="bt bk" data-do="nynett" data-id="${u}">Open in the browser</button></div>`);
async function nySky(hva){let s='feil';try{s=await desk.fs.writeFile('aiapp:','sky')}catch{}if(s==='ok')say(hva==='app'?'Opening the Claude app.':'Opening the Claude app. Your cloud sessions are in the list there.');else if(s==='uten')nyNett('The Claude app','https://claude.ai/code','Cloud sessions run at Anthropic, so MAYA can’t show them itself.');else say('Windows couldn’t open the Claude app. Try to open it yourself first.')}
// Den nye ChatGPT-appen heter «ChatGPT» og har id-en til Codex. Den gamle heter ChatGPT Classic.
const nyGpt=()=>start.find(a=>a.id.startsWith('OpenAI.Codex_')&&/^chatgpt$/i.test(a.n))||start.find(a=>/^chatgpt$/i.test(a.n))||start.find(a=>/^chatgpt classic$/i.test(a.n));
function nyGptApne(){const a=nyGpt();if(a)launch({n:'ChatGPT',u:'app:'+a.id});else nyNett('The ChatGPT app','https://chatgpt.com','MAYA didn’t find it among your programs.')}
// Settings: finnes programmene, og er de logget inn? De svarer selv, og det spørres bare mens delen er åpen.
let nyAi=null,nyAiT=0;async function nyAiHent(){if(!own||Date.now()-nyAiT<3e4)return;nyAiT=Date.now();let o;try{o=JSON.parse(await desk.fs.readFile('aistatus:'))}catch{o={}}const nytt=JSON.stringify(o)!==JSON.stringify(nyAi);nyAi=o;if(nytt&&page==='innstillinger')soft()}
function nyInnst(row){
  if(document.getElementById('nyst'))nyAiHent();setTimeout(()=>{if(document.getElementById('nyst'))nyAiHent()},0);
  const R=(k,n,logg,url)=>{const s=nyAi?.[k],v=s?.v?`Version ${esc(s.v)}`:'',u=/^(\d+)\.(\d+)\.(\d+)$/.exec(s?.v||''),gml=k==='c'&&u&&(u[1]-2||u[2]-1||u[3]-169)<0;return row(n,!nyAi?'Looking…':gml?`${v} is too old to show your limit. Close Claude Code, open Terminal and write <code>claude update</code>`:s?.st==='inn'?[v,'signed in'].filter(Boolean).join(', '):s?.st==='ut'?`${v?v+'. ':''}Not signed in. Open Terminal, write <code>${logg}</code>, and follow the steps`:s?.st==='uten'?'Not found on this PC':`${v?v+'. ':''}It didn’t say if it is signed in. It may be old, so update it first`,s?.st==='inn'&&!gml?ayPil('tur','Ready'):s?.st==='uten'?`<a class="bt" href="${url}" target="_blank" rel="noopener">How to install</a>`:nyAi?`<button class="bt" data-do="nysjekk">Check again</button>`:'')};
  return['<i id="nyst" hidden></i>'+R('c','Claude Code','claude auth login','https://code.claude.com/docs/en/setup'),R('x','Codex','codex login','https://learn.chatgpt.com/docs/codex/cli'),row('ChatGPT',nyGpt()?'The app is on this PC. MAYA can open it, but not read what is in it':'The app was not found on this PC',nyGpt()?'<button class="bt" data-do="aigpt">Open</button>':'')];
}
const NYDO={nysjekk:()=>{nyAiT=0;nyAi=null;draw()},nynett:u=>{$('dlg').close();launch({n:'The browser',u})},aisky:nySky,aigpt:nyGptApne,aiveny:()=>nyApne(),ainy:id=>nyApne(id),nylukk:nyLukk,nysend:nySend,nyk:k=>{NY.k=k;NY.feil='';nyTegn()},nypro:id=>{if(NY.sender)return;NY.fra=id;NY.w=nyProsjekter().find(p=>p.id===id)?.w||NY.w;NY.feil='';nyTegn();$('nyf').focus()},
  nymappe:async()=>{const N=NY;try{const r=await desk.fs.readFile('prosjektmappe:');if(!r||NY!==N)return;const o=JSON.parse(r);N.fra=o.id;N.w=String(o.sti).split(/[\\/]+/).filter(Boolean).pop()||'Folder';N.feil='';nyTegn();$('nyf').focus()}catch{N.feil='Couldn’t open the folder window. Try again.';nyTegn()}},
  nyvindu:()=>{const{fra,k}=NY;nyLukk();aiGjor(fra,'ny'+k)}};
document.addEventListener('input',e=>{if(e.target.id!=='nyf')return;e.target.style.height='auto';e.target.style.height=Math.min(260,e.target.scrollHeight+2)+'px';document.querySelector('[data-do=nysend]').disabled=!NY?.fra||!nyFinnes(NY.k)||!e.target.value.trim()});
document.addEventListener('keydown',e=>{if(!NY||$('dlg').open||$('smeny')||!e.target.closest?.('#nyo'))return;if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();nyLukk()}else if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing&&e.target.id==='nyf'){e.preventDefault();nySend()}},true);
addEventListener('hashchange',()=>{if(!/^#ai(\/|$)/.test(location.hash))nyLukk()});
