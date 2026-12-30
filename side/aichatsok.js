/* Søk i alle samtalene med Claude Code og Codex, på AI-siden. Settes inn foran start.js av build.py. Loggene leses av program/src/aisok.js. */
// Søket, utdragene og samtalen ligger bare i minnet på siden. De lagres aldri og er aldri med i kopien.
let csQ='',csL=[],csFor='',csSt='',csNr=0,csVent=0,csAntall=30;
const csPaa=()=>own&&!demo&&csQ.trim().length>1,csW=x=>aiNavn(aiS(aiW2r(x.id)||x.w)),
  csFelt=()=>own&&!demo?`<label class="sfl csf">${ic('search')}<input class="in" id="csq" type="search" value="${esc(csQ)}" maxlength="200" placeholder="Search your chats" aria-label="Search all your AI chats" autocomplete="off" spellcheck="false"></label>`:'';
const csRe=q=>new RegExp(q.trim().replace(/[.*+?^${}()|[\]\\\/]/g,'\\$&').replace(/\s+/g,'\\s+'),'gi');
// Ett kall leser i omtrent ett sekund. Treffene kommer på siden etter hvert. Starter et spill, venter søket til det er i bakgrunnen.
async function csKjor(){
  const nr=++csNr,q=csQ.trim();clearTimeout(csVent);if(!csPaa()){csL=[];csFor=csSt='';desk?.fs.readFile('aisokslutt:').catch(()=>{});return}
  csSt='leser';csAntall=30;let fra=0,ny=[];
  for(let i=0;i<5e3;i++){let r;try{r=JSON.parse(await desk.fs.readFile('aisok:'+JSON.stringify({q,fra})))}catch{r={st:'feil',L:[]}}
    if(nr!==csNr||r.st==='gammel')return;for(const x of r.L)if(!ny.some(y=>y.id===x.id))ny.push(x);ny.sort((a,b)=>b.t-a.t);
    if(ny.length||!r.mer||r.st!=='ok'){csL=ny.slice();csFor=q}fra=r.til;csSt=r.st!=='ok'?r.st:r.mer?'leser':'ferdig';if(page==='ai')soft();
    if(r.st==='spill')csVent=setTimeout(()=>nr===csNr&&csKjor(),5e3);if(csSt!=='leser')return}
}
const csRad=x=>`<li><button data-do="csapne" data-id="${x.id}">${ayLogo(x.id)}<span><b>${esc(x.u[0])}<mark>${esc(x.u[1])}</mark>${esc(x.u[2])}</b><small>${csW(x)}, ${lav(nearT(x.t))}${x.n>1?`, ${nf(x.n)} matches`:''}</small></span></button></li>`;
function csVis(){
  const L=csFor?csL:[],q=esc(csQ.trim()),linje=csSt==='leser'&&L.length?`<p class="m csl" role="status">${aySpinn}Searching older chats…</p>`:csSt==='spill'?`<p class="m csl" role="status">MAYA searches again when your game is in the background.</p>`:'';
  if(!L.length)return csSt==='spill'?tomSide('search','MAYA waits until your game is in the background','Then it searches by itself.'):csSt==='feil'?tomSide('search','The search stopped','MAYA couldn’t read the chats.','<button class="bt" data-do="csigjen">Try again</button>'):csSt==='ferdig'&&csFor===csQ.trim()?tomSide('search',`No chats with “${q}”`,'Try a shorter word.'):`<p class="m csl" role="status">${aySpinn}Searching your chats…</p>`;
  return`<ul class="csu">${L.slice(0,csAntall).map(csRad).join('')}</ul>${L.length>csAntall?`<button class="bt" data-do="csflere">Show ${Math.min(30,L.length-csAntall)} more</button>`:''}${linje}`;
}
/* ---------- Samtalen, åpnet ved treffet ---------- */
// acFunn er utsnittet av samtalen rundt treffet. Så lenge det er satt, viser panelet utsnittet i stedet for det siste i samtalen.
let acFunn=null;
const CSBIT=30;
async function csHent(fra,til,i,rull){
  const o=acFunn;if(!o||o.opptatt)return;o.opptatt=true;let r;try{r=JSON.parse(await desk.fs.readFile('aisokvindu:'+JSON.stringify({id:o.id,q:o.q,fra:Math.max(0,fra),til})))}catch{r={st:'feil'}}o.opptatt=false;if(o!==acFunn)return;
  if(r.st!=='ok'){if(!o.S)acFunn=null;say(r.st==='borte'?'This chat has been deleted.':r.st==='spill'?'MAYA waits until your game is in the background.':'MAYA couldn’t read the chat.');acTegn();return}
  // Står du midt i utsnittet, blir det du ser på, stående på samme sted når det kommer mer.
  const R=document.querySelector('#aich .acr'),a=rull?null:R&&[...R.querySelectorAll('.acb')].find(e=>e.getBoundingClientRect().bottom>R.getBoundingClientRect().top+60),f=a?.dataset.i,y=a?.getBoundingClientRect().top;
  Object.assign(o,{S:r.S,fra:r.fra,til:r.til,av:r.av,T:r.T,i:rull?r.T.includes(i)?i:r.T.at(-1)??i:o.i});acTegn();if(rull)csTil();else if(f){const n=R.querySelector(`.acb[data-i="${f}"]`);if(n)R.scrollTop+=n.getBoundingClientRect().top-y}
}
const csTil=()=>{const R=document.querySelector('#aich .acr'),e=R?.querySelector(`.acb[data-i="${acFunn?.i}"]`);if(!e)return;csMerk();const s=acFunn.naa?.getBoundingClientRect(),r=(s?.height?s:e.getBoundingClientRect());R.scrollTop+=r.top-R.getBoundingClientRect().top-Math.min(200,R.clientHeight/3)};
function csApne(id){const x=csL.find(x=>x.id===id);if(!x)return;if(x.w&&!aiW2r(id))nyW.set(id,x.w);acApne(id);if(acId!==id)return;acFunn={id,q:csFor,S:null,fra:0,til:0,av:0,T:[],i:x.i};acTegn();csHent(x.i-CSBIT,x.i+CSBIT,x.i,true)}
function csGaa(d){const o=acFunn;if(!o?.S)return;const i=o.T[o.T.indexOf(o.i)+d];if(i===undefined)return;if(i>=o.fra&&i<o.til){o.i=i;acTegn();csTil()}else return csHent(i-CSBIT,i+CSBIT,i,true)}
const csSiste=()=>{acFunn=null;csMerk();const R=document.querySelector('#aich .acr');if(R)R.acH='';acTegn()};
const csBar=()=>{const o=acFunn,n=o.T.indexOf(o.i);return`<div class="csb"><span class="el">${o.S?`<b>${nf(n+1)} of ${nf(o.T.length)}</b> with “${esc(o.q)}”`:''}</span><button class="bt ikon" data-do="csgaa" data-id="-1" aria-label="Earlier" data-tip="Earlier"${n>0?'':' disabled'}>${ic('chevron-down')}</button><button class="bt ikon" data-do="csgaa" data-id="1" aria-label="Later" data-tip="Later"${n>=0&&n<o.T.length-1?'':' disabled'}>${ic('chevron-down')}</button><button class="bt" data-do="cssiste">Go to the latest</button></div>`};
const csPanel=()=>{const o=acFunn;return`${csBar()}${!o.S?`<p class="ays ay-jobb">${aySpinn}Finding it…</p>`:`${o.fra?'<button class="bt liten acmer" data-do="csmer" data-id="-1">Show earlier</button>':''}${acBobler(o.S,o.fra)}${o.til<o.av?'<button class="bt liten acmer" data-do="csmer" data-id="1">Show later</button>':''}`}`};
// Ordet males gult uten at teksten i samtalen endres.
function csMerk(){
  if(!window.Highlight||!CSS.highlights)return;CSS.highlights.delete('csord');CSS.highlights.delete('csnaa');const o=acFunn;if(!o?.S||o.id!==acId)return;const re=csRe(o.q),A=[],N=[];o.naa=null;
  for(const e of document.querySelectorAll('#aich .acb')){const T=[],w=document.createTreeWalker(e,NodeFilter.SHOW_TEXT);let t='';for(let n;n=w.nextNode();)if(!n.parentElement.closest('small')){T.push([t.length,n]);t+=n.data}
    const sted=p=>{let k=T.length-1;while(k&&T[k][0]>p)k--;return[T[k][1],p-T[k][0]]};
    for(const m of t.matchAll(re)){const r=new Range,b=sted(m.index+m[0].length-1);r.setStart(...sted(m.index));r.setEnd(b[0],b[1]+1);const naa=+e.dataset.i===o.i;if(naa)o.naa||=r;(naa?N:A).push(r)}}
  CSS.highlights.set('csord',new Highlight(...A));CSS.highlights.set('csnaa',new Highlight(...N));
}
{const vis=AYDO.ayvis;AYDO.ayvis=k=>{if(csQ){csQ='';csKjor()}vis(k)}}
Object.assign(AYDO,{csapne:csApne,csgaa:v=>{const videre=fmNeste();Promise.resolve(csGaa(+v)).then(()=>{const B=[...document.querySelectorAll('#aich [data-do=csgaa]')];if(B.find(b=>b.dataset.id===v)?.disabled)videre(B.find(b=>!b.disabled))})},cssiste:csSiste,csigjen:()=>{csKjor();draw()},csflere:()=>{csAntall+=30;draw()},csmer:v=>{const o=acFunn;if(o)csHent(v<0?o.fra-CSBIT*2:Math.max(o.fra,o.til-340),v<0?Math.min(o.til,o.fra+340):o.til+CSBIT*2)}});
document.addEventListener('input',e=>{if(e.target.id!=='csq')return;csQ=e.target.value;clearTimeout(csVent);csNr++;if(csPaa()&&csFor!==csQ.trim())csSt='leser';draw();csVent=setTimeout(csKjor,csPaa()?250:0)});
// Escape tømmer feltet. Pilene går mellom feltet og treffene.
document.addEventListener('keydown',e=>{const f=e.target;if(e.defaultPrevented||f.id!=='csq'&&!f.closest?.('.csu'))return;
  if(e.key==='Escape'&&csQ){e.preventDefault();csQ='';csKjor();draw();$('csq')?.focus()}
  else if(e.key==='ArrowDown'||e.key==='ArrowUp'||e.key==='Enter'&&f.id==='csq'){const B=[...document.querySelectorAll('.csu button')],i=B.indexOf(f.closest('button'));if(!B.length)return;e.preventDefault();if(e.key==='Enter')return B[0].click();const n=i+(e.key==='ArrowDown'?1:-1);(n<0?$('csq'):B[Math.min(n,B.length-1)]).focus()}});
