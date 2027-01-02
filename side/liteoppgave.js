/* Det lille vinduet: skriv navnet på et prosjekt og det som skal gjøres, og Enter starter en ny chat der. Settes inn foran start.js av build.py.
   Starter den samme veien som New chat (nyokt.js). Ingenting starter før du trykker, og det du skrev, sendes uendret. */
// OGK er valget av AI. OGST er det som skjer med en oppgave du nettopp startet fra vinduet: {w, tekst, k, st: 'start', 'ok', 'feil' eller 'vent', id, feil}.
let OGK='',OGST=null,ogKanT=0;
const ogStor=t=>t.replace(/^./u,c=>c.toUpperCase());
// Navnet på prosjektet først og så minst to ord eller ett på fire bokstaver, så «app» og «website s» fortsatt er vanlige søk. Det lengste navnet vinner.
function ogLes(ord){
  if(!own||demo||!ord.includes(' '))return null;const q=ord.toLowerCase();let v=null;
  for(const p of nyProsjekter())for(const n of new Set([aprNavn(p.w),p.w])){const l=n.toLowerCase();if(l&&q.startsWith(l)&&/^(?:\s*[:,]\s*|\s+)\S/.test(ord.slice(n.length))&&(!v||l.length>v.l))v={p,l:l.length}}
  if(!v)return null;const tekst=ord.slice(v.l).replace(/^\s*[:,]?\s*/,'').trim();return tekst.length>=4?{...v.p,tekst}:null;
}
const ogIgjen=k=>{const v=agHoved(k);return v?agIgjen(v):null};
// Den med mest igjen av kvoten. Kunne den ikke leses for noen av dem, er det den du brukte sist i prosjektet.
const ogForslag=p=>{const K=['c','x'].filter(nyFinnes);if(K.length<2)return K[0]||'c';const[c,x]=K.map(ogIgjen);return c===null||x===null||c===x?(p.id[0]==='x'?'x':'c'):c>x?'c':'x'};
// Chatten som jobber i det samme prosjektet nå. Er det flere, er det den som startet sist.
const ogJobber=w=>(AINAA?.L||[]).filter(r=>!ayFast(r)&&aiW2(r.id)===w&&aiKol(r)==='jobb').sort((a,b)=>(b.skrev||b.s||0)-(a.skrev||a.s||0))[0],ogNavn=r=>{const t=aiTitR(r),k=t.slice(0,25);return t.length<=25?t:(k.lastIndexOf(' ')>8?k.slice(0,k.lastIndexOf(' ')):k.slice(0,24)).trimEnd()+'…'},ogLager=w=>(SKR||[]).find(x=>x[0].toLowerCase()===w.toLowerCase())?.[1]||'';
const ogHode=(t,u,i='folder')=>`<header class="ogh"><span class="sy">${i==='laster'?aySpinn:ic(i)}</span><div><b>${esc(t)}</b><span class="m">${u}</span></div></header>`;
const ogBoks=(k,valgt,q)=>{const p=ogIgjen(k);lite.push([()=>{OGK=k;liteVis(q,q)},false]);return`<button data-hit="${lite.length-1}" data-bli="1" aria-pressed="${valgt===k}">${ic(k==='c'?'logo-claude':'logo-codex')}<b>${AGN[k]}</b>${p===null?'':`<span class="m">${p}% left</span>`}</button>`};
function ogTegn(ord){
  const S=OGST;if(S&&S.q===ord)return ogEtter(S);const o=ogLes(ord);if(!o)return'';
  if(Date.now()-ogKanT>6e5){ogKanT=Date.now();desk.fs.readFile('prosjektmulig:').then(t=>nyKan=JSON.parse(t)).catch(()=>{});if(!AINAA)aiHent('stille')}
  const K=['c','x'].filter(nyFinnes),k=K.includes(OGK)?OGK:ogForslag(o),r=ogJobber(o.w),L=ogLager(o.w),spill=ncSpill();
  return`<section><h6>New task</h6>${ogHode(ogStor(o.tekst),esc(aprNavn(o.w)))}${K.length>1?`<div class="ogv" role="group" aria-label="With">${K.map(x=>ogBoks(x,k,ord)).join('')}</div>`:''}</section><section>${
    spill?'<p class="m">Close the game to start it</p>':!K.length?'<p class="m">Claude Code and Codex weren’t found on this PC</p>':liteBli(ic('play'),'Start it now','',()=>ogStart(ord,o,k)).replace('data-bli="1"','data-bli="1" data-foerst="1"').replace('</button>','<kbd>Enter</kbd></button>')}${
    r&&K.length?liteBli(ic('clock'),`Start when ${ogNavn(r)} is done`,'',()=>ogVent(ord,o,k,r)):''}${
    L?liteRad(ic('circle-check'),'Save it as an issue','',()=>ogSak(L,o.tekst)):''}</section>`;
}
function ogEtter(S){
  const n=aiProg(S.k),w=esc(aprNavn(S.w)),h=(u,i)=>ogHode(ogStor(S.tekst),u,i);
  if(S.st==='start')return`<section>${h(`Starting ${n}…`,'laster')}</section>`;
  if(S.st==='ok')return`<section>${h(`${n} works on it in ${w}`,'check')}</section><section>${liteRad(ic('message-circle'),'Open the chat','',()=>location.hash='ai/'+S.id,true,'Enter')}</section>`;
  if(S.st==='vent')return`<section>${h(`Starts when ${esc(S.pa)} is done`,'clock')}</section><section>${liteRad(ic('message-circle'),'See it in MAYA','',()=>location.hash='ai',true,'Enter')}${liteBli(ic('x'),'Don’t start it','',()=>{ogTa(S.nr);OGST=null;liteVis(S.q,S.q)})}</section>`;
  return`<section>${h(esc(S.feil),'circle-x')}</section><section>${liteBli(ic('rotate-cw'),'Try again','',()=>{OGST=null;liteVis(S.q,S.q)})}</section>`;
}
async function ogStart(q,o,k){
  if(OGST?.st==='start')return;const S=OGST={q,w:o.w,tekst:o.tekst,k,st:'start'};liteVis(q,q);const r=await nyStart(k,o.id,o.tekst,o.w);
  if(r.st==='sender'){localStorage.setItem('maya-acsendt',1);S.st='ok';S.id=r.id;OGK=''}else{S.st='feil';S.feil=nyFeil(r.st,k)}if(OGST===S&&liteSok===q)liteVis(q,q);
}
// En ny sak skrives ferdig på GitHub, med teksten din på plass. MAYA lager den aldri selv.
const ogSak=(r,t)=>{const kort=t.length>100;launch({n:'GitHub',u:`https://github.com/${r}/issues/new?title=${encodeURIComponent(ogStor(kort?aspKort(t,90):t))}${kort?'&body='+encodeURIComponent(t):''}`})};
/* ---------- Oppgaver som venter på en annen chat ---------- */
// [{nr, k, fra, w, t: teksten, til: id-en den venter på, pa: navnet, d: når du ba om det}]. Ligger bare på denne PC-en, så de er der etter en omstart.
const OGNOK='maya-aivent',OGMAKS=10;let OGV=[],ogRo=new Map,ogGaar=false;
try{OGV=JSON.parse(localStorage.getItem(OGNOK)||'[]').filter(x=>x&&/^[cx]$/.test(x.k)&&/^[cx][0-9a-f]{12}$/.test(x.fra)&&/^[cx][0-9a-f]{12}$/.test(x.til)&&typeof x.t==='string'&&typeof x.w==='string'&&typeof x.pa==='string'&&x.nr>0).slice(0,OGMAKS)}catch{}
const ogLagre=()=>{try{OGV.length?localStorage.setItem(OGNOK,JSON.stringify(OGV)):localStorage.removeItem(OGNOK)}catch{}if(page==='ai')soft()},ogTa=nr=>{const x=OGV.find(x=>x.nr===+nr);OGV=OGV.filter(y=>y!==x);ogRo.delete(+nr);ogLagre();return x};
function ogVent(q,o,k,r){
  if(OGV.length>=OGMAKS){OGST={q,w:o.w,tekst:o.tekst,k,st:'feil',feil:`${OGMAKS} tasks are waiting already`};return liteVis(q,q)}
  const nr=Math.max(0,...OGV.map(x=>x.nr))+1,pa=ogNavn(r);OGV=[...OGV,{nr,k,fra:o.id,w:o.w,t:o.tekst,til:r.id,pa,d:Date.now()}];OGK='';ogLagre();OGST={q,w:o.w,tekst:o.tekst,k,st:'vent',pa,nr};liteVis(q,q);
}
// Ferdig er når chatten har svart. Står den og spør, venter vi, og stanset den, må du si fra selv. To stille lesinger på rad, for den kan stå stille et øyeblikk mellom to meldinger.
const ogSt=x=>{const r=AINAA?.L.find(r=>r.id===x.til),k=r&&aiKol0(r);return!r?'borte':k==='stopp'?'stopp':k==='tur'&&!r.brutt?'ferdig':'vent'};
async function ogSe(){
  if(!OGV.length||ogGaar||!own||demo||!loaded||ncSpill())return;ogGaar=true;
  try{await aiHent('stille');if(!AINAA)return;
    for(const x of[...OGV]){/* Gikk det galt sist, venter den på Start now. */if(x.feil)continue;const s=ogSt(x);if(s!=='ferdig'){ogRo.delete(x.nr);continue}const n=(ogRo.get(x.nr)||0)+1;ogRo.set(x.nr,n);if(n<2||nyTom(x.k)||ncSpill())continue;await ogSend(x);break}
  }catch{}finally{ogGaar=false}
}
// Tas ut av listen før den sendes, så den aldri kan starte to ganger. Går det galt, ligger teksten i New chat.
async function ogSend(x){
  if(!ogTa(x.nr))return;const r=await nyStart(x.k,x.fra,x.t,x.w);if(r.st==='sender'){localStorage.setItem('maya-acsendt',1);return say(`${aiProg(x.k)} started on “${aspKort(x.t,40)}”.`)}
  if(r.st==='spill'){OGV=[x,...OGV];return ogLagre()}
  OGV=[{...x,feil:nyFeil(r.st,x.k)},...OGV];ogLagre();
}
setInterval(ogSe,1e4);
// Øverst på AI-siden, til de starter.
const ogVenter=()=>OGV.length?`<ul class="ogl" aria-label="Waiting to start">${OGV.map(x=>{const s=x.feil?'feil':ogSt(x);return`<li>${ic(x.k==='c'?'logo-claude':'logo-codex')}<div><b class="el">${esc(ogStor(x.t))}</b><span class="m el">${esc(aprNavn(x.w))}, ${x.feil?esc(lav0(x.feil)):s==='stopp'?`waiting, ${esc(x.pa)} stopped`:s==='borte'?`waiting for ${esc(x.pa)}`:`starts when ${esc(x.pa)} is done`}</span></div><button class="bt" data-do="ognaa" data-id="${x.nr}">Start now</button><button class="bt ikon" data-do="ogbort" data-id="${x.nr}" aria-label="Remove" title="Remove">${ic('x')}</button></li>`}).join('')}</ul>`:'';
const OGDO={ognaa:nr=>{const x=OGV.find(x=>x.nr===+nr);if(!x)return;if(ncSpill())return say('Close the game first.');const{feil,...y}=x;OGV=OGV.map(z=>z===x?y:z);ogSend(y)},ogbort:nr=>{const x=ogTa(nr);if(x){undone=()=>{OGV=[...OGV,x];ogLagre()};say('Removed. It won’t start.',true)}}};
