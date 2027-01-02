/* Siden for ett prosjekt på AI-siden: Chats (aprChats i aiprosjekt.js), Progress (fremdrift.js), Ideas, Issues og Time. Settes inn foran start.js av build.py.
   Ideas og Issues er de samme fanene som på AI-siden, men låst til dette prosjektet (ideP i ideer.js og skVelg i saker.js spør pjsI). */
const PJSFANER={lag:['Team','users'],naa:['Chats','message-circle'],frem:['Progress','layout-grid'],ideer:['Ideas','lightbulb'],saker:['Issues','git-branch'],tid:['Time','trending-up']};
// PJSE={prosjekt: {st, L: [[nummer, når, teksten]]}} fra core.js. Teksten er skrevet av andre og vises som ren tekst.
let pjsFane='naa',pjsW='',pjsMer=false;const PJSE=new Map,pjsHenter=new Set;
const pjsI=()=>page==='ai'&&aiFane==='aipro'&&!!aiValgt&&!aiHer()&&!beT(),pjsF=()=>{if(pjsW!==aiValgt){pjsW=aiValgt;pjsFane=LT.først(pjsNavn())?'lag':'naa';pjsMer=false;ideListe='vent';ideId=ideApen=ideFelt='';ideMangler=false;ideBilderBort()}return pjsFane};
const pjsNavn=()=>aiValgt==='?'?'':aiValgt,pjsId=()=>{const p=aprAlle().find(p=>p.w===pjsNavn());return p?.O.length?aiProOkt(p):''};
// Prosjektet slik ideer.js bruker det. Økter uten mappe har ingen idéer.
const pjsProsjekt=()=>{const w=pjsNavn(),id=w&&pjsId();return id?{w,id}:null},pjsLager=()=>{const w=pjsNavn().toLowerCase();if(!w)return null;if(aprErMaya(pjsNavn()))return{w:'MAYA',r:SKR?.find(x=>x[1].toLowerCase()===ATREP)?.[1]||ATREP};const x=[w,...aiDeler(pjsNavn()).map(k=>k.toLowerCase())].map(k=>(SKR||[]).find(x=>x[0].toLowerCase()===k)).find(Boolean);return x?{w:x[0],r:x[1]}:skAlle().find(x=>x.w.toLowerCase()===w)||null};
// Tallene på fanene, de siste endringene og idéene du sa ja til, fra sist gang, så fanene ikke flytter seg når svaret kommer. Leses én gang, og rører aldri noe som er hentet nå.
let pjsSistLest=false;
function pjsSist(){if(pjsSistLest||!own||demo||!loaded)return;pjsSistLest=true;const v=sistTa('prosjektsider');if(!v)return;
  if(loggObj(v.I))for(const w in v.I)if(!IDEANT.has(w)&&v.I[w]>=0)IDEANT.set(w,+v.I[w]);if(loggObj(v.E))for(const w in v.E)if(!PJSE.has(w)&&Array.isArray(v.E[w])){PJSE.set(w,{st:'ok',L:v.E[w].filter(x=>Array.isArray(x)&&x[1]>0).map(x=>[String(x[0]),+x[1],String(x[2])])});pjsGml.add(w)}
  if(loggObj(v.J))for(const w in v.J)if(!FRJA.has(w)&&Array.isArray(v.J[w]))FRJA.set(w,v.J[w].filter(x=>Array.isArray(x)&&x[0]&&x[1]).map(x=>[String(x[0]),String(x[1]),String(x[2]||'')]))}
let pjsSett='';const pjsGml=new Set,pjsHusk=()=>{const E={};for(const[w,x]of[...PJSE].slice(-30))if(x.st==='ok')E[w]=x.L.slice(0,40);for(const w of IDX.keys()){const L=frJa(w);if(L)FRJA.set(w,L)}const v={I:Object.fromEntries(IDEANT),E,J:Object.fromEntries([...FRJA].filter(x=>x[1].length).slice(-30).map(([w,L])=>[w,L.slice(0,20)]))},h=JSON.stringify(v);if(h!==pjsSett){pjsSett=h;sistGjem('prosjektsider',v)}};
// Hvor mange idéer som venter i hvert prosjekt, hentet samlet når AI åpnes. Da står tallet der før du åpner prosjektet.
let pjsTallT=0;
async function pjsTall(){if(!own||demo||!loaded||page!=='ai'||roBorte()||playing()||iVente(pjsTallT,3e5))return;const P=aprListe().filter(p=>p.O.length&&p.w&&!ideUten(p.w)).slice(0,12).map(p=>[p.w,aiProOkt(p)]);if(!P.length)return;pjsTallT=Date.now()+3e5;
  try{const o=JSON.parse(await desk.fs.readFile('ideeantall:'+P.map(x=>x[1]).join()));let nytt=false;for(const[w,id]of P)if(o[id]>=0&&+o[id]!==IDEANT.get(w)&&!ideSkriver.has(w)){IDEANT.set(w,+o[id]);nytt=true}if(nytt){pjsHusk();if(pjsI())soft()}}catch{}}
async function pjsGit(w,id){const før=JSON.stringify(PJSE.get(w));
  try{const o=JSON.parse(await desk.fs.readFile('aiendringer:'+id));PJSE.set(w,{st:String(o.st),L:(Array.isArray(o.L)?o.L:[]).filter(x=>Array.isArray(x)&&x[1]>0).map(x=>[String(x[0]),+x[1],String(x[2])])})}catch(e){if(!/EBUSY/.test(e?.message)&&!PJSE.has(w))PJSE.set(w,{st:'feil',L:[]})}
  return JSON.stringify(PJSE.get(w))!==før}
// Den siste endringen i hvert prosjekt, til kortene på Projects. Ett prosjekt om gangen, hvert femte minutt mens kortene vises. Ellers på AI-siden bare dem som aldri er lest, så teksten står der når du kommer.
// Åpnes prosjektet, leses det på nytt (pjsGml).
const pjsGitT=new Map;let pjsGitG=false;
async function pjsGitAlle(){
  const kan=()=>own&&!demo&&loaded&&page==='ai'&&!roBorte()&&!playing(),vises=aprKortVises;if(pjsGitG||!kan())return;pjsGitG=true;let nytt=false;
  try{pjsSist();for(const p of aprListe().slice(0,30)){if(!kan())break;if(!p.w||!p.O.length||p.w===APRMAYA||ideUten(p.w)||pjsHenter.has(p.w)||iVente(pjsGitT.get(p.w)||0,3e5)||!vises()&&PJSE.has(p.w))continue;pjsGitT.set(p.w,Date.now()+3e5);if(await pjsGit(p.w,aiProOkt(p)))nytt=true;pjsGml.add(p.w)}}
  finally{pjsGitG=false}if(nytt){pjsHusk();if(vises())soft()}
}
async function pjsHent(){
  if(!own||demo||!pjsI()||!pjsNavn()||aiValgt===APRMAYA||roBorte()||playing())return;
  const w=pjsNavn();if(pjsHenter.has(w))return;const id=pjsId();if(!id)return;
  const vis=()=>{if(pjsI()&&pjsNavn()===w)soft()};
  pjsHenter.add(w);pjsGml.delete(w);
  try{
    if(await pjsGit(w,id))vis();
    if(roBorte()||playing())return;
    try{const o=JSON.parse(await desk.fs.readFile('ideeantall:'+id));if(o[id]>=0&&+o[id]!==IDEANT.get(w)){IDEANT.set(w,+o[id]);vis()}}catch{}
    pjsHusk();
  }finally{pjsHenter.delete(w)}
}
setInterval(pjsHent,3e4);roNaar(pjsHent);setInterval(pjsGitAlle,3e4);roNaar(pjsGitAlle);setTimeout(pjsGitAlle,4e3);addEventListener('hashchange',()=>setTimeout(pjsGitAlle,900));
/* ---------- Chats ---------- */
const pjsTit=(o,r)=>r?aiTit(r):esc(AUN.get(o.id)||`Chat from ${lav0(`${nearT(o.s)}, ${klok(o.s)}`)}`);
function pjsEndringer(v){
  const D=PJSE.get(v.w),V=D?(pjsMer?D.L:D.L.slice(0,10)):[];
  return`<section>${hdr('Latest changes','')}${!D?'<div class="empty" aria-busy="true" aria-label="Latest changes"></div>':V.length?`<ul class="pjse">${V.map(([n,t,x])=>`<li><b>${esc(x||'No message')}</b><time data-tip="${esc(`${nearT(t)}, ${klok(t)}\n${n}`)}">${aySiden(t)}</time></li>`).join('')}</ul>${D.L.length>10?`<button class="bt" data-do="pjsmer" aria-expanded="${pjsMer}">${pjsMer?'Show fewer':'Show more'}</button>`:''}`:empty({ok:'Nothing is saved in Git here yet.',uten:'This project isn’t in Git.',flyttet:'MAYA can’t find the folder any more.'}[D.st]||'MAYA couldn’t read the changes.')}</section>`;
}
// Knappen midt på en tom fane. Den øverst er da ikke blå.
const pjsNy=v=>!own||demo||v.w===APRMAYA||v.w&&ideUten(v.w)?'':v.w?`<button class="bt bk" data-do="ainy" data-id="${v.O.length?aiProOkt(v):''}"${aiStiHint(v.w)}>${ic('plus')}New chat</button>`:`<button class="bt bk" data-do="aiveny">${ic('plus')}New chat</button>`;
/* ---------- Time ---------- */
// Timene i prosjektet én dag. To samtidige økter teller én gang. a er 'c' eller 'x', eller tom for begge.
const pjsDag=(w,k,a='')=>{const d=aiDag(k);return aiMin(loggSlaaI(Object.entries(d?.akt||{}).filter(([id])=>d.ak?.[id]?.[1]===w&&(!a||d.ak[id][0]===a)).flatMap(x=>x[1]),1))};
function pjsTid(v){
  const e=pB(),a=e+len()-1,til=Math.min(a,Math.max(e,aiAlder())),D=[];for(let k=til;k>=e;k--)D.push([k,pjsDag(v.w,k)]);const tot=add(D.map(x=>x[1]));if(tot<1){const x=v.O.reduce((a,o)=>o.m>=1&&o.e>(a?.e||0)?o:a,null);return`<section>${x?tomSide('clock','No time in this period',`You last worked here ${lav0(nearT(x.e))}.`):tomSide('clock','No time yet',`It fills in when you work on ${esc(aprNavn(v.w))}.`,pjsNy(v))}</section>`}
  const O=aiOkter(til,e).filter(o=>o.w===v.w).sort((x,y)=>(y.m||0)-(x.m||0)),dager=D.filter(x=>x[1]>=1).length,topp=D.reduce((x,y)=>y[1]>x[1]?y:x),AI=[['Claude Code','c'],['Codex','x']].map(([n,p])=>[n,add(D.map(([k])=>pjsDag(v.w,k,p)))]).filter(x=>x[1]>=1),Q=punkter(til,e),snitt=p=>{let s=0;for(let k=p.a;k>=p.b;k--)s+=pjsDag(v.w,k);return s/(p.a-p.b+1)},R=o=>AINAA?.L.find(r=>r.id===o.id);
  return kpi([['clock','bl','Worked',dur(tot),'',AI.length>1?AI.map(([n,m])=>`${n} ${dur(m)}`).join(', '):AI.length?`All with ${AI[0][0]}`:''],['calendar','li','Days',nf(dager),'',`of ${til-e+1}`],['flame','or','Longest day',dur(topp[1]),'',near(topp[0])],['terminal','gr','Chats',nf(O.length),'',O[0]?.m>=1?`The longest ${dur(O[0].m)}`:'']])+
  (Q.length>1?`<section class="aig">${hdr('Hours a day',Q.some(p=>p.a>p.b)?'On average':'')}${linjer([{n:v.w||'No folder',f:aiFarge(v.w),D:Q.map(snitt)}],Q,{flate:true,ord:'Worked'})}</section>`:'')+
  (O.some(o=>o.m>=1)?`<section>${hdr('Longest chats','')}<ul class="aisu pjsl">${O.filter(o=>o.m>=1).slice(0,5).map(o=>`<li><button class="el" data-do="acapne" data-id="${o.id}" title="${pjsTit(o,R(o))}">${pjsTit(o,R(o))}</button><span class="bar" style="--f:${aiFarge(v.w)}"><i style="width:${o.m/O[0].m*100}%"></i></span><span>${dur(o.m)}</span></li>`).join('')}</ul></section>`:'');
}
/* ---------- Siden ---------- */
function aiProSide(v){
  pjsSist();setTimeout(pjsIdeer);const f=pjsF();if(skProN!==v.w||Date.now()-skProT>6e4){skProN=v.w;skProT=Date.now();setTimeout(skHent)}if(v.w&&v.w!==APRMAYA&&(!PJSE.has(v.w)||pjsGml.has(v.w)))setTimeout(pjsHent);
  const maya=aprErMaya(v.w),lager=pjsLager();if(lager)skSist(lager.r);const ant={ideer:(IDEANT.get(v.w)||0)+(maya?miVent():0),saker:lager?(SKD.get(lager.r)?.L||[]).filter(x=>!x.lukket&&!x.pr).length:0},F=Object.entries(PJSFANER).filter(([k])=>k==='frem'?maya||!!v.w&&own&&!demo:k==='lag'&&(!own||demo)?false:v.w===APRMAYA?k!=='tid':v.w||k==='naa'||k==='tid');
  return`<section class="aprfn"><nav class="fnr snf" aria-label="Pages in this project">${F.map(([k,[t]])=>`<button data-do="pjsfane" data-id="${k}" aria-pressed="${f===k}"${k==='ideer'?aiStiHint(v.w):''}>${t}${ant[k]?`<span class="pjsn">${ant[k]}</span>`:''}${k==='saker'&&maya?gnPrikk(gnSaker(),'New'):''}</button>`).join('')}</nav>${f==='lag'?LT.byt():''}</section>`+
   (f==='lag'?LT.side():f==='frem'?maya?frFane():frSide(v):f==='ideer'?ayIdeFane():f==='saker'?aySakFane():f==='tid'?(k=>k?`<div class="aikr">${k}</div>`:'')(aiKn())+pjsTid(v):aprChats(v));
}
const pjsCtl=()=>({tid:pcPeriode,ideer:ideKnapp})[pjsF()]?.()||'';
const PJSDO={pjsfane:k=>{if(!has(PJSFANER,k))return;pjsF();pjsFane=k;skLukkAlt();ideApen='';draw();if(k==='saker')skHent();if(k==='naa')pjsHent();if(k==='lag')LT.hent();if(k==='frem'){if(aprErMaya(pjsNavn()))miSe();else{pjsHent();skHent();frHent()}}},pjsmer:()=>{pjsMer=!pjsMer;draw()}};
/* ---------- Hentet før du trenger det ---------- */
setInterval(pjsTall,3e4);setTimeout(pjsTall,2500);addEventListener('hashchange',()=>setTimeout(pjsTall,300));
// Idéene leses når prosjektet åpnes og det finnes noen, så de står klare når du åpner fanen.
async function pjsIdeer(){const p=pjsI()&&!document.hidden&&!playing()&&!miPaa()&&pjsProsjekt();if(p&&IDEANT.get(p.w)>0&&!IDX.has(p.w)&&!ideFeil.has(p.w)&&!ideHenter.has(p.w))await ideLes(p);ideNeste()}
// Navnene på de eldre samtalene hentes når musa kommer over prosjektet, så de står der når det åpnes, i stedet for «Chat from» først.
addEventListener('pointerover',e=>{const b=page==='ai'&&e.target.closest?.('[data-do=veiprosjekt],[data-do=aipros]');if(!b||b.contains(e.relatedTarget))return;const v=aprFinn(b.dataset.id),R=new Set((AINAA?.L||[]).map(r=>r.id));if(v)auNavn([...v.O].sort((a,b)=>b.e-a.e).filter(o=>!R.has(o.id)).slice(0,6).map(o=>o.id))});
