/* Siden for ett prosjekt på AI-siden: Now, Ideas, Issues og Time. Settes inn foran start.js av build.py.
   Ideas og Issues er de samme fanene som på AI-siden, men låst til dette prosjektet (ideP i ideer.js og skVelg i saker.js spør pjsI). */
const PJSFANER={naa:['Now','radio'],ideer:['Ideas','lightbulb'],saker:['Issues','git-branch'],tid:['Time','trending-up']};
// PJSE={prosjekt: {st, L: [[nummer, når, teksten]]}} fra core.js. Teksten er skrevet av andre og vises som ren tekst.
let pjsFane='naa',pjsW='',pjsMer=false;const PJSE=new Map,pjsHenter=new Set;
const pjsI=()=>page==='ai'&&aiFane==='aipro'&&!!aiValgt&&!aiHer(),pjsF=()=>{if(pjsW!==aiValgt){pjsW=aiValgt;pjsFane='naa';pjsMer=false}return pjsFane};
const pjsNavn=()=>aiValgt==='?'?'':aiValgt,pjsId=()=>{const O=aiAlleOkter().filter(o=>o.w===pjsNavn());return O.length?aiEgne(O).reduce((a,b)=>b.e>a.e?b:a).id:''};
// Prosjektet slik ideer.js bruker det. Økter uten mappe har ingen idéer.
const pjsProsjekt=()=>{const w=pjsNavn(),id=w&&(IDEMAPPE.get(w)||pjsId());return id?{w,id}:null},pjsLager=()=>{const w=pjsNavn().toLowerCase();if(!w)return null;const x=[w,...aiDeler(pjsNavn()).map(k=>k.toLowerCase())].map(k=>(SKR||[]).find(x=>x[0].toLowerCase()===k)).find(Boolean);return x?{w:x[0],r:x[1]}:skAlle().find(x=>x.w.toLowerCase()===w)||null};
async function pjsHent(){
  if(!own||demo||!pjsI()||!pjsNavn()||document.hidden||playing())return;
  const w=pjsNavn();if(pjsHenter.has(w))return;const id=pjsId();if(!id)return;
  const vis=()=>{if(pjsI()&&pjsNavn()===w)soft()};
  pjsHenter.add(w);
  try{
    const før=JSON.stringify(PJSE.get(w));
    try{const o=JSON.parse(await desk.fs.readFile('aiendringer:'+id));PJSE.set(w,{st:String(o.st),L:(Array.isArray(o.L)?o.L:[]).filter(x=>Array.isArray(x)&&x[1]>0).map(x=>[String(x[0]),+x[1],String(x[2])])})}catch(e){if(!/EBUSY/.test(e?.message)&&!PJSE.has(w))PJSE.set(w,{st:'feil',L:[]})}
    if(JSON.stringify(PJSE.get(w))!==før)vis();
    if(document.hidden||playing())return;
    try{const o=JSON.parse(await desk.fs.readFile('ideeantall:'+id));if(o[id]>=0&&+o[id]!==IDEANT.get(w)){IDEANT.set(w,+o[id]);vis()}}catch{}
  }finally{pjsHenter.delete(w)}
}
setInterval(pjsHent,3e4);
/* ---------- Now ---------- */
const pjsTit=(o,r)=>r?aiTit(r):esc(AUN.get(o.id)||`Session from ${lav0(`${nearT(o.s)}, ${klok(o.s)}`)}`);
function pjsOkter(v){
  // Det som venter på deg eller jobber, står øverst og sier hva det gjør.
  const R=o=>AINAA?.L.find(r=>r.id===o.id),K=new Map(v.O.map(o=>[o,R(o)?aiKol(R(o)):aiNaa(o)?'jobb':''])),rang=o=>({vent:0,jobb:1})[K.get(o)]??2,L=[...v.O].sort((x,y)=>rang(x)-rang(y)||y.e-x.e),V=aiAlle?L:L.slice(0,10);setTimeout(auNavn,0,V.filter(o=>!R(o)).map(o=>o.id));
  return`<section>${hdr('Sessions','')}${aiMangler(L)}<ul class="aio aipo">${V.map(o=>{const r=R(o),k=K.get(o);return`<li>${ico(o.a==='c'?'Claude':'ChatGPT')}<div class="pjso"><button class="el" data-do="acapne" data-id="${o.id}">${pjsTit(o,r)}</button>${r?`<small class="el">${rang(o)<2||AYRO.includes(k)?aiStatT(r,k):`Last used ${lav0(aiNaarT(r.e))}`}</small>`:''}</div>${rang(o)<2||k==='lagt'?ayPil(k):''}<span>${aiTid(o.m)}</span>${aiKnapp(o)}</li>`}).join('')}</ul>${L.length>10?`<button class="bt" data-do="aialle">${aiAlle?'Show fewer':`Show all ${L.length}`}</button>`:''}</section>`;
}
function pjsEndringer(v){
  const D=PJSE.get(v.w),V=D?(pjsMer?D.L:D.L.slice(0,10)):[];
  return`<section>${hdr('Latest changes','')}${!D?'<div class="empty" aria-busy="true" aria-label="Latest changes"></div>':V.length?`<ul class="pjse">${V.map(([n,t,x])=>`<li><b>${esc(x||'No message')}</b><time data-tip="${esc(`${nearT(t)}, ${klok(t)}\n${n}`)}">${aySiden(t)}</time></li>`).join('')}</ul>${D.L.length>10?`<button class="bt" data-do="pjsmer" aria-expanded="${pjsMer}">${pjsMer?'Show fewer':'Show more'}</button>`:''}`:empty({ok:'Nothing is saved in Git here yet.',uten:'This project isn’t in Git.',flyttet:'MAYA can’t find the folder any more.'}[D.st]||'MAYA couldn’t read the changes.')}</section>`;
}
/* ---------- Time ---------- */
// Timene i prosjektet én dag. To samtidige økter teller én gang. a er 'c' eller 'x', eller tom for begge.
const pjsDag=(w,k,a='')=>{const d=aiDag(k);return aiMin(loggSlaaI(Object.entries(d?.akt||{}).filter(([id])=>d.ak?.[id]?.[1]===w&&(!a||d.ak[id][0]===a)).flatMap(x=>x[1]),1))};
function pjsTid(v){
  const e=pB(),a=e+len()-1,til=Math.min(a,Math.max(e,aiAlder())),D=[];for(let k=til;k>=e;k--)D.push([k,pjsDag(v.w,k)]);const tot=add(D.map(x=>x[1]));if(tot<1)return`<section>${empty('No time on this project in this period.')}</section>`;
  const O=aiOkter(til,e).filter(o=>o.w===v.w).sort((x,y)=>(y.m||0)-(x.m||0)),dager=D.filter(x=>x[1]>=1).length,topp=D.reduce((x,y)=>y[1]>x[1]?y:x),AI=[['Claude Code','c'],['Codex','x']].map(([n,p])=>[n,add(D.map(([k])=>pjsDag(v.w,k,p)))]).filter(x=>x[1]>=1),Q=punkter(til,e),snitt=p=>{let s=0;for(let k=p.a;k>=p.b;k--)s+=pjsDag(v.w,k);return s/(p.a-p.b+1)},R=o=>AINAA?.L.find(r=>r.id===o.id);
  return kpi([['clock','bl','Worked',dur(tot),'',AI.length>1?AI.map(([n,m])=>`${n} ${dur(m)}`).join(', '):AI.length?`All with ${AI[0][0]}`:''],['calendar','li','Days',nf(dager),'',`of ${til-e+1}`],['flame','or','Longest day',dur(topp[1]),'',near(topp[0])],['terminal','gr','Sessions',nf(O.length),'',O[0]?.m>=1?`The longest ${dur(O[0].m)}`:'']])+
  (Q.length>1?`<section class="aig">${hdr('Hours a day',Q.some(p=>p.a>p.b)?'On average':'')}${linjer([{n:v.w||'No folder',f:aiFarge(v.w),D:Q.map(snitt)}],Q,{flate:true,rett:true,ord:'Worked'})}</section>`:'')+
  (O.some(o=>o.m>=1)?`<section>${hdr('Longest sessions','')}<ul class="aisu pjsl">${O.filter(o=>o.m>=1).slice(0,5).map(o=>`<li><button class="el" data-do="acapne" data-id="${o.id}">${pjsTit(o,R(o))}</button><span class="bar" style="--f:${aiFarge(v.w)}"><i style="width:${o.m/O[0].m*100}%"></i></span><span>${dur(o.m)}</span></li>`).join('')}</ul></section>`:'');
}
/* ---------- Siden ---------- */
function aiProSide(v){
  const f=pjsF(),s=aiSisteOkt(v.O),h=aiHjemOkt(v),r=AINAA?.L.find(x=>x.id===s.id);if(skProN!==v.w||Date.now()-skProT>6e4){skProN=v.w;skProT=Date.now();setTimeout(skHent)}if(v.w&&!PJSE.has(v.w))setTimeout(pjsHent);
  const lager=pjsLager(),ant={ideer:IDEANT.get(v.w)||0,saker:lager?(SKD.get(lager.r)?.L||[]).filter(x=>!x.lukket&&!x.pr).length:0},F=Object.entries(PJSFANER).filter(([k])=>v.w||k==='naa'||k==='tid');
  return`<section class="pjsh"><div class="aiph" style="--f:${aiFarge(v.w)}"><i class="aim">${ic(v.w?'folder':'terminal')}</i><div><h2 class="el">${aiNavn(v.w)}</h2><p>${v.m?`${dur(v.m)} in `:""}${fl(v.O.length,"session")}</p></div>${ideUten(v.w)?`<button class="bt bk" data-do="aihusk" data-id="${h.id}">${ic('folder-open')}Choose the folder</button>`:v.w?`<button class="bt" data-do="aiapne" data-id="${h.id}">${ic('folder-open')}Open folder</button><button class="bt" data-do="ainy" data-id="${h.id}">${ic('plus')}New session</button>`:''}${ideUten(v.w)&&!(r&&['vent','jobb'].includes(aiKol(r)))?'':v.w||r?aiKnapp2(r||s,r?aiKol(r):'tur').replace(' liten','').replace('class="bt"','class="bt bk"'):''}${apbKnapp(v.w)}</div>
   <nav class="fnr" aria-label="Pages in this project">${F.map(([k,[t,i]])=>`<button data-do="pjsfane" data-id="${k}" aria-pressed="${f===k}">${ic(i)}${t}${ant[k]?`<span class="pjsn">${ant[k]}</span>`:''}</button>`).join('')}</nav></section>`+
   (f==='ideer'?ayIdeFane():f==='saker'?aySakFane():f==='tid'?(k=>k?`<div class="aikr">${k}</div>`:'')(aiKn())+pjsTid(v):v.w&&own&&!demo?`<div class="r pjsr">${pjsOkter(v)}${pjsEndringer(v)}</div>`:pjsOkter(v));
}
const pjsCtl=()=>({tid:pcPeriode,ideer:ideKnapp})[pjsF()]?.()||'';
const PJSDO={pjsfane:k=>{if(!has(PJSFANER,k))return;pjsF();pjsFane=k;skLukkAlt();ideApen='';draw();if(k==='saker')skHent();if(k==='naa')pjsHent()},pjsmer:()=>{pjsMer=!pjsMer;draw()}};
