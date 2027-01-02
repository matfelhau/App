/* En ny økt i Claude Code eller Codex, skrevet og fulgt i MAYA. Settes inn foran start.js av build.py.
   Panelet er det samme som samtalen (aichat.js). Når den første meldingen er sendt, går det over i samtalen med den nye økta. Mappen velges av programmet, siden får aldri se den. */
// NY={fra: id-en til en økt i prosjektet eller mappen du nettopp valgte, w: navnet, k: 'c', 'x' eller 'b' (begge, begge.js), sender, feil}
let NY=null,nyKan=null;const nyFra=new Map;const nyW=new Map;
// Et prosjekt der mappen er borte fra PC-en, er ikke med (IDEMAPPE i ideer.js). Det kommer tilbake av seg selv når mappen gjør det.
const nyProsjekter=()=>aiProsjekter(Math.max(0,aiAlder()),0,aiAlleOkter()).filter(p=>p.w&&p.O.length).sort((a,b)=>b.e-a.e).filter(p=>!ideUten(p.w)).slice(0,30).map(p=>({w:p.w,id:aiProOkt(p)}));
const nyFinnes=k=>k==='b'?nyFinnes('c')&&nyFinnes('x'):!nyKan||nyKan[k==='c'?'koden':'kodex']!==false;
// Both er grå når et av programmene mangler, når det ikke er noe igjen av en av kvotene, og mens et spill er åpent.
const nyTom=k=>agVindu(k).some(v=>!v[3]&&agIgjen(v)<=0),nyBeNei=()=>{const m=['c','x'].find(k=>!nyFinnes(k)),t=['c','x'].find(nyTom);return m?`${aiProg(m)} wasn’t found on this PC`:t?`There is nothing left of your ${AGN[t]} limit`:ncSpill()?'Close the game first':''};
// Hvor mye som er igjen av kvoten, på valget selv. Kunne den ikke leses, står bare navnet.
const nyIgjen=k=>{const v=agHoved(k);if(!v)return'';const p=agIgjen(v);return`${agStrek(p)}<small>${p}% left</small>`};
// fra er en økt i prosjektet. Uten den tas det siste prosjektet du jobbet i.
async function nyApne(fra){
  if(!own)return;const P=nyProsjekter(),w=fra?aiW2(fra):P[0]?.w,id=(fra&&aiW2r(fra)!==w&&P.find(p=>p.w===w)?.id)||fra||P[0]?.id||'';npLukk();acLukk();ayPanel=false;NY={fra:id,w:w||'',k:(id||'x')[0],feil:'',sender:false};if(page!=='ai')location.hash='ai';nyTegn();$('nyf')?.focus();oftHent();
  try{nyKan=JSON.parse(await desk.fs.readFile('prosjektmulig:'));if(NY&&!nyFinnes(NY.k)&&nyFinnes(NY.k==='c'?'x':'c'))NY.k=NY.k==='c'?'x':'c';nyTegn()}catch{}
}
let nyUtkast='';
function nyLukk(){if(!NY)return;nyUtkast=$('nyf')?.value||'';NY=null;nyTegn();$('aiveny')?.focus({preventScroll:true})}
function nyTegn(){
  let e=plEl('nyo',NY);if(!NY){e?.remove();return}
  if(!e){e=document.createElement('aside');e.id='nyo';e.className='acp';e.tabIndex=-1;e.setAttribute('aria-label','New chat');e.innerHTML=`<header><h2>New chat</h2><button class="bt ikon" data-do="nylukk" aria-label="Close" title="Close">${ic('x')}</button></header><div class="acr"></div><footer><p class="er" id="nyer" role="alert"></p><section class="apa" id="apa" aria-label="Already in progress" hidden></section>${sfHtml('nyf','nysend','Your first message')}</footer>`;document.body.append(e);acPlass();$('nyf').value=nyUtkast;nyUtkast='';sfHoyde('nyf',260)}
  const P=nyProsjekter(),med=P.some(p=>p.w===NY.w),b=NY.k==='b',nei=nyBeNei(),n=b?'Claude Code and Codex':aiProg(NY.k),mangler=!b&&!nyFinnes(NY.k),f=document.activeElement?.dataset,h=`<section><h3>${flrN()>1?`Projects<span class="flrn">${flrN()} chosen</span>`:'Project'}</h3><div class="nyp">${(med||!NY.w?P:[{w:NY.w,id:NY.fra},...P]).slice(0,8).map(p=>`<div class="flrp"><button data-do="nypro" data-id="${esc(p.id)}" aria-pressed="${p.w===NY.w||flrN()>1&&NY.fler.some(x=>x.w===p.w)}"${aiStiHint(p.w)}>${aiMerke(p.w)}<span class="el">${esc(aprNavn(p.w))}</span></button>${flrHak(p)}</div>`).join('')}<button data-do="nymappe">${ic('folder-open')}<span class="el">Another folder…</span></button></div></section>
   <section><h3>With</h3><div class="nyv" role="group" aria-label="Program">${[['c','logo-claude'],['x','logo-codex']].map(([k,i])=>`<button data-do="nyk" data-id="${k}" aria-pressed="${NY.k===k}"><span>${ic(i)}${AGN[k]}</span>${nyIgjen(k)}</button>`).join('')}<button data-do="nyk" data-id="b" aria-pressed="${b}"${nei&&!b?` disabled title="${esc(nei)}"`:''}><span>${ic('logo-claude')}${ic('logo-codex')}Both</span><small>Compare them</small></button></div>${mangler?`<p class="m">${n} wasn’t found on this PC. <a class="under" href="${NY.k==='x'?'https://learn.chatgpt.com/docs/codex/cli':'https://code.claude.com/docs/en/setup'}" target="_blank" rel="noopener">How to install it</a></p>`:''}</section>${dltHtml()}${avtNaar()}${dltHer()?'':oftHtml()}`,R=e.querySelector('.acr');
  if(R.acH!==h){R.acH=h;R.innerHTML=h;if(f?.do)[...R.querySelectorAll('[data-do]')].find(x=>x.dataset.do===f.do&&x.dataset.id===f.id)?.focus({preventScroll:true})}
  const T=$('nyf');T.placeholder=NY.w&&b?'What do you want to ask both?':NY.w?`What should ${n} do in ${aprNavn(NY.w)}?`:'Choose a project first';T.readOnly=NY.sender;$('nyer').textContent=NY.feil;
  const spill=b?ncSpill():!!playing(),vindu=!b&&flrN()<2&&/^[cx][0-9a-f]{12}$/.test(NY.fra||'')?'<button class="sfu" data-do="nyvindu">Open in a window instead</button>':'',plan=vindu||mangler?null:b&&nei?sfV('',nei):sfForst(NY.k);
  cblTegn('nyf');apaTegn();const sn=avtKnapp(),fn=flrN(),dn=b?dltSend0():null;dltTegn(spill);sfTegn('nyf',{t:b?dn?.t||'Ask both':(sn?sn.t:'Start').replace(/^Start/,fn>1?`Start ${fn}`:'Start'),...(sn?{i:sn.i}:{}),spill,av:sn?.av||dn?.av||cblVent('ny')||spill||NY.sender||mangler||b&&!!nei||!NY.fra||!T.value.trim(),v:NY.sender?sfV(aySpinn,`Starting ${b?'both':n}`):spill?sfV('','Close the game to start'):vindu?sfV('','',{k:vindu}):plan});
}
// Starter økta og husker hva den heter til loggen er lest. Brukes av New project også.
async function nyStart(k,fra,tekst,w,b=[]){let r={st:'feil'};try{r=JSON.parse(await desk.fs.writeFile('ainy:',JSON.stringify({k,fra,tekst,...(b.length?{b}:{})}))||'null')||r}catch{}if(r.st==='sender'){if(!/^[cx][0-9a-f]{12}$/.test(r.id))return{st:'feil'};nyW.set(r.id,w);nyFra.set(r.id,{fra,w,k});acFor.set(r.id,tekst);acG.add(r.id)}return r}
// Døde økta før den rakk å skrive noe, finnes det ingen samtale å vise. Da kommer teksten tilbake i feltet, med den samme mappen.
function nyTilbake(id,tekst,feil){const N=nyFra.get(id);if(!N)return false;cblTilbake(id,tekst,'ny');nyFra.delete(id);acG.delete(id);acLukk(true);NY={...N,feil:`${aiProg(N.k)} stopped before it could start. ${feil?feil+' ':''}Your message is still here.`,sender:false};if(page!=='ai')location.hash='ai';nyTegn();$('nyf').value=tekst;$('nyf').dispatchEvent(new Event('input',{bubbles:true}));$('nyf').focus();return true}
const nyFeil=(st,k)=>({spill:'MAYA doesn’t start anything while a game is in front.',flyttet:'The folder of this project has been moved. Choose it with Another folder.',uten:`${aiProg(k)} wasn’t found on this PC.`})[st]||`${aiProg(k)} didn’t start. Check that you are signed in to it, and try again.`;
async function nySend(){
  const t=$('nyf')?.value.trim(),N=NY;if(!t||!N?.fra||N.sender||cblVent('ny')||!nyFinnes(N.k)||playing()||N.k==='b'&&nyBeNei()||avtKnapp()?.av)return;if(N.k==='b'&&dltHer())return dltStart(N,t);N.sender=true;N.feil='';nyTegn();const bi=cblIds('ny');if(N.k==='b')return nySendBegge(N,t,bi);if(N.naar)return avtSend(N,t,bi);if(flrAlle(N).length>1)return flrSend(N,t,bi);const r=await nyStart(N.k,N.fra,t,N.w,bi);N.sender=false;
  if(r.st==='sender'){cblTatt('ny',r.id,t);localStorage.setItem('maya-acsendt',1);const apen=NY===N;if(apen){NY=null;nyTegn();if(page==='ai')acApne(r.id)}else say(`${aiProg(r.id)} started in ${aiW(N.w)}.`);return}
  N.feil=nyFeil(r.st,N.k);if(NY===N)nyTegn();
}
async function nySendBegge(N,t,bi=[]){
  const r=await beStart(N.fra,t,N.w,bi);N.sender=false;if(r.st==='sender'){CBL.delete('ny');localStorage.setItem('maya-acsendt',1);if(NY===N){NY=null;nyTegn();beFane='c';location.hash=beAdr(r.t)}else say(`Claude and Codex started in ${aiW(N.w)}.`);return}
  N.feil=r.st==='feil'?'Neither of them started. Check that you are signed in to both, and try again.':nyFeil(r.st,r.k||'c');if(NY===N)nyTegn();
}
// Skyøktene ligger i Claude-appen, og assistenten din i ChatGPT-appen. Nettleseren brukes bare når appen ikke finnes, og du sier ja.
const nyNett=(n,u,t)=>box(`${n} isn’t on this PC`,`<p class="m">${t}</p><div class="end"><button class="bt" data-do="close">Cancel</button><button class="bt bk" data-do="nynett" data-id="${u}">Open in the browser</button></div>`);
async function nySky(hva){let s='feil';try{s=await desk.fs.writeFile('aiapp:','sky')}catch{}if(s==='ok')say(hva==='app'?'Opening the Claude app.':'Opening the Claude app. Your cloud chats are in the list there.');else if(s==='uten')nyNett('The Claude app','https://claude.ai/code','Cloud chats run at Anthropic, so MAYA can’t show them itself.');else say('Windows couldn’t open the Claude app. Try to open it yourself first.')}
// Den nye ChatGPT-appen heter «ChatGPT» og har id-en til Codex. Den gamle heter ChatGPT Classic.
const nyGpt=()=>start.find(a=>a.id.startsWith('OpenAI.Codex_')&&/^chatgpt$/i.test(a.n))||start.find(a=>/^chatgpt$/i.test(a.n))||start.find(a=>/^chatgpt classic$/i.test(a.n));
function nyGptApne(){const a=nyGpt();if(a)launch({n:'ChatGPT',u:'app:'+a.id});else nyNett('The ChatGPT app','https://chatgpt.com','MAYA didn’t find it among your programs.')}
// Settings: finnes programmene, og er de logget inn? De svarer selv, og det spørres bare mens delen er åpen.
let nyAi=null,nyAiT=0;async function nyAiHent(){if(!own||roSpillForan()||Date.now()-nyAiT<3e4)return;nyAiT=Date.now();let o;try{o=JSON.parse(await desk.fs.readFile('aistatus:'))}catch{o={}}if(roSpillForan()){nyAiT=0;return}const nytt=JSON.stringify(o)!==JSON.stringify(nyAi);nyAi=o;if(nytt&&page==='innstillinger')soft()}
function nyInnst(row){
  if(document.getElementById('nyst'))nyAiHent();setTimeout(()=>{if(document.getElementById('nyst'))nyAiHent()},0);
  const R=(k,n,logg,url)=>{const s=nyAi?.[k],v=s?.v?`Version ${esc(s.v)}`:'',u=/^(\d+)\.(\d+)\.(\d+)$/.exec(s?.v||''),gml=k==='c'&&u&&(u[1]-2||u[2]-1||u[3]-169)<0;return row(n,!nyAi?'Looking…':gml?`${v} is too old to show your limit. Close Claude Code, open Terminal and write <code>claude update</code>`:s?.st==='inn'?[v,'signed in'].filter(Boolean).join(', '):s?.st==='ut'?`${v?v+'. ':''}Not signed in. Open Terminal, write <code>${logg}</code>, and follow the steps`:s?.st==='uten'?'Not found on this PC':`${v?v+'. ':''}It didn’t say if it is signed in. It may be old, so update it first`,s?.st==='inn'&&!gml?ayPil('ok','Ready'):s?.st==='uten'?`<a class="bt" href="${url}" target="_blank" rel="noopener">How to install</a>`:nyAi?`<button class="bt" data-do="nysjekk">Check again</button>`:'')};
  return['<i id="nyst" hidden></i>'+R('c','Claude Code','claude auth login','https://code.claude.com/docs/en/setup'),R('x','Codex','codex login','https://learn.chatgpt.com/docs/codex/cli'),row('ChatGPT',nyGpt()?'The app is on this PC. MAYA can open it, but not read what is in it':'The app wasn’t found on this PC',nyGpt()?'<button class="bt" data-do="aigpt">Open</button>':'')];
}
const NYDO={nysjekk:()=>{nyAiT=0;nyAi=null;draw()},nynett:u=>{$('dlg').close();launch({n:'The browser',u})},aisky:nySky,aigpt:nyGptApne,aiveny:()=>nyApne(),ainy:id=>nyApne(id),nylukk:nyLukk,nysend:nySend,nyk:k=>{NY.k=k;NY.feil='';nyTegn()},nypro:id=>{if(NY.sender)return;NY.fler=[];NY.fra=id;NY.w=nyProsjekter().find(p=>p.id===id)?.w||NY.w;NY.feil='';nyTegn();$('nyf').focus()},
  nymappe:async()=>{const N=NY;try{const r=await desk.fs.readFile('prosjektmappe:');if(!r||NY!==N)return;const o=JSON.parse(r);N.fler=[];N.fra=o.id;N.w=String(o.sti).split(/[\\/]+/).filter(Boolean).pop()||'Folder';N.feil='';nyTegn();$('nyf').focus()}catch{N.feil='Couldn’t open the folder window. Try again.';nyTegn()}},
  nyvindu:()=>{const{fra,k}=NY;nyLukk();aiGjor(fra,'ny'+k)}};
document.addEventListener('input',e=>{if(e.target.id!=='nyf')return;sfHoyde('nyf',260);if(NY)nyTegn()});
document.addEventListener('keydown',e=>{if(!NY||$('dlg').open||$('smeny')||!e.target.closest?.('#nyo'))return;if(e.key==='Escape'){/* Inne i en del av «Split it» lukkes bare delen (oppdeling.js). */if(e.target.closest('.dltaa'))return;e.preventDefault();e.stopImmediatePropagation();nyLukk()}else if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing&&e.target.id==='nyf'){e.preventDefault();if(!e.repeat)nySend()}},true);
addEventListener('hashchange',()=>{if(!/^#ai(\/|$)/.test(location.hash))nyLukk()});
