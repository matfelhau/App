/* AI-siden, fanen Ideas: idéene til ett prosjekt om gangen, og svarene dine. Settes inn foran start.js av build.py.
   Idéene ligger i .maya i prosjektet og leses av program/src/ideer.js. Alt i dem er skrevet av andre: det vises som ren tekst, og ingenting i det blir til kode, bilder utenfra eller lenker. */
// IDX={prosjekt: svaret fra core.js}. En idé er {id, n: tittel, b: tekst, str: størrelse, anb: anbefaling, v: [A, B] eller null, B: ['a','b'] bildene, nr: versjon, s: svaret ditt {v,k,t} eller null, gml: kommentaren til en forrige versjon, st: {v,k} fra den som bygger}.
// Svarene lagres bare når du trykker. MAYA gjetter aldri et svar.
const IDX=new Map,IDEANT=new Map,IDEUTK=new Map,IDEBI=new Map,IDELIST={vent:'Waiting',yes:'Yes',no:'No',change:'Change'},IDESTEG={planned:'Planned',building:'Building',testing:'Testing',done:'Done'},IDESVAR={yes:'Yes',no:'No',change:'Change',a:'A',b:'B',both:'Both'},IDESTR={small:'Small',medium:'Medium',large:'Large'};
let ideListe='vent',ideId='',ideApen='',ideMangler=false,ideStart=null,ideStarter=false,ideFelt='',ideK='',ideKanT=0;
// IDEOM: det du har skrevet om hva idéene skal handle om, ett per prosjekt. IDEJOBB: økten som lager idéer akkurat nå, {id, k, t: start, for: det som fantes før, slutt, tom}. Begge bare i minnet.
const IDEOM=new Map,IDEJOBB=new Map;
// Idéene til MAYA selv ligger i panelet på claude.ai. Lenken er din: den limes inn én gang, ligger bare på PC-en (store.idepanel), og står aldri i koden.
const IDEPAN=/^https:\/\/claude\.ai\/[\w\/.?=&%#-]{4,300}$/;function renskIde(s){if(s.idepanel!==undefined&&!(typeof s.idepanel==='string'&&IDEPAN.test(s.idepanel)))delete s.idepanel}
const ideP=()=>pjsI()?pjsProsjekt():null,ideHarSvart=x=>!x.s?'vent':['yes','a','b','both'].includes(x.s.v)?'yes':x.s.v,ideNokkel=x=>ideP()?.w+'|'+x.id,ideTekst=x=>IDEUTK.get(ideNokkel(x))??x.s?.k??'';
const ideI=l=>{const L=(IDX.get(ideP()?.w)?.L||[]).filter(x=>ideHarSvart(x)===l);return l==='vent'?L:L.sort((a,b)=>(a.st?.v==='done')-(b.st?.v==='done')||b.s.t-a.s.t)},ideNaa=()=>{const L=ideI('vent');return L.find(x=>x.id===ideId)||L[0]||null};
// Tegnes ikke på nytt mens du skriver en kommentar.
const ideRolig=()=>aiMusa()||['iqk','iqom','miegen','milenke','mikom'].includes(document.activeElement?.id);
/* ---------- Mappene ---------- */
// IDEMAPPE={prosjekt: en økt der mappen finnes, eller '' når mappen er borte}. Bare visningen: idéer, svar, timer og filer røres aldri. Uten svar vises prosjektet som før.
// Hvilke mapper som var borte, huskes til neste start (sist.js). Ellers sto de i menyen i et halvt sekund hver gang, og forsvant.
// IDEDOBLE={prosjekt: mappen som brukes} når det er flere mapper med samme navn. Bare i minnet, til hintet.
const IDEMAPPE=new Map,IDEFLYTTET=new Map,IDEDOBLE=new Map;let ideMapT=0,ideMapG=false;
// Den ene økten som sier hvilken mappe et prosjekt bruker: New chat, Open folder, Delete folder, Ideas og endringene. Det er den siste der mappen finnes, ellers den siste.
const aiMapOkter=p=>{const E=aiEgne(p.O),s=aiSisteOkt(E);return[s,...E.filter(o=>o!==s).sort((a,b)=>b.e-a.e)].slice(0,400).map(o=>o.id)},aiProOkt=p=>{const id=IDEMAPPE.get(p.w);return id&&aiEgne(p.O).some(o=>o.id===id)?id:aiHjemOkt(p).id};
const aiProSti=w=>own&&!demo&&IDEDOBLE.get(w)||'',aiStiHint=w=>aiProSti(w)?` title="${esc(aiProSti(w))}"`:'';
const ideHusk=()=>{const w=[...IDEMAPPE].filter(x=>x[1]==='').map(x=>x[0]).sort();if(w.join('\n')!==(sistTa('utenmappe')?.w||[]).join('\n'))sistGjem('utenmappe',{w})};
async function ideMapper(){
  if(!own||demo||!loaded||ideMapG||roBorte()||playing())return;
  const P=aiProsjekter(Math.max(0,aiAlder()),0,aiAlleOkter()).filter(p=>p.w).slice(0,400);if(!P.length)return;ideMapG=true;ideMapT=Date.now();
  try{
    const Q=P.map(p=>aiMapOkter(p).join()).join(';'),R=JSON.parse(await desk.fs.readFile('idemapper:'+Q));
    // Mens du skriver, eller en dialog er åpen, står prosjektet. Ellers kunne et svar havnet i et annet.
    if(!Array.isArray(R)||R.length!==P.length||ideRolig()||ideStarter||$('dlg').open){ideMapT=0;return}
    let nytt=false;P.forEach((p,i)=>{const id=R[i],før=IDEMAPPE.get(p.w);if(typeof id!=='string'||id===før)return;IDEMAPPE.set(p.w,id);if(id==='')ideMapT=Date.now()-59e4;if(id===''||før!==undefined||IDX.get(p.w)?.st==='flyttet'){nytt=true;IDX.delete(p.w);IDEANT.delete(p.w)}});
    // Prosjektene der programmet bruker en annen mappe enn den i loggen. De kan få en annen under «…» på prosjektet.
    try{const F=new Set(JSON.parse(await desk.fs.readFile('aiflyttede:'+R.filter(x=>typeof x==='string'&&x).join())));IDEFLYTTET.clear();P.forEach((p,i)=>{if(F.has(R[i]))IDEFLYTTET.set(p.w,R[i])})}catch{}
    try{const D=JSON.parse(await desk.fs.readFile('aidoble:'+Q));if(Array.isArray(D)&&D.length===P.length)P.forEach((p,i)=>{if(typeof D[i]==='string'&&D[i]!==(IDEDOBLE.get(p.w)||'')){D[i]?IDEDOBLE.set(p.w,D[i]):IDEDOBLE.delete(p.w);nytt=true}})}catch{}
    ideHusk();if(nytt){if(ideVises())draw();else soft();if(NY)nyTegn()}
  }catch{}finally{ideMapG=false}
}
// Er en mappe nettopp blitt borte, leter programmet etter den, så siden spør igjen om litt.
const ideUten=w=>!!w&&own&&!demo&&IDEMAPPE.get(w)==='',ideMapSe=()=>{if(Date.now()-ideMapT>(ideVises()||page==='ai'&&aiFane==='aipro'?2e4:6e5))ideMapper()};
/* ---------- Hentingen ---------- */
const ideVises=()=>pjsI()&&pjsF()==='ideer';
// Ett oppslag per prosjekt. Bare lesingen av det valgte prosjektet kan tegne siden på nytt.
const ideHenter=new Map,ideFeil=new Set,ideSkriver=new Map,ideKanLese=()=>own&&!demo&&ideVises()&&!roBorte()&&!playing();
async function ideLes({w,id}){
  if(ideHenter.has(w)||ideSkriver.has(w))return;
  const start=Date.now(),les={};ideHenter.set(w,les);let nytt=false;
  try{
    const o=JSON.parse(await desk.fs.readFile('ideer:'+id));
    if(ideHenter.get(w)!==les)return; // En lagring har gjort dette svaret utdatert.
    const n={st:String(o.st),feil:+o.feil||0,L:(Array.isArray(o.L)?o.L:[]).filter(x=>x&&x.id&&x.n)};
    nytt=ideFeil.delete(w)||JSON.stringify(n)!==JSON.stringify(IDX.get(w));
    IDX.set(w,n);IDEANT.set(w,n.L.filter(x=>!x.s).length);if(ideJobbSlutt(w,n.L,start))nytt=true;
  }catch(e){if(ideHenter.get(w)===les&&!/EBUSY/.test(e?.message)){nytt=!ideFeil.has(w);ideFeil.add(w)}}
  finally{if(ideHenter.get(w)===les)ideHenter.delete(w)}
  if(nytt&&ideVises()&&!miPaa()&&ideP()?.w===w){ideBilderBort();if(document.querySelector('.iqr .empty[aria-busy]'))draw();else soft()}
}
function ideHent(){
  if(!ideKanLese()||miPaa())return;const p=ideP();if(!p)return;ideJobbSe();ideLes(p);ideJobbAndre(p.w);
}

setInterval(()=>{ideMapSe();ideHent()},8e3);roNaar(ideMapSe,ideHent);
/* ---------- Økten som lager idéer ---------- */
// acHent i aichat.js spør ideJobbSpor om spørsmålene fra chattene skal leses. Kortene på Projects viser dem også.
const ideJobbNokkel=x=>x.id+'|'+x.nr,ideJobbSpor=()=>[...IDEJOBB.values()].some(j=>!j.slutt)||aprKortVises()||bygVises()&&bygIgang();
// vent = økten spør deg om noe, jobb = den jobber, ferdig = den har svart eller stoppet.
function ideJobbKol(j){if(acSpor(j.id).length)return'vent';if(acG.has(j.id))return'jobb';const r=AINAA?.L.find(r=>r.id===j.id);if(!r)return Date.now()-j.t<18e4?'jobb':'ferdig';const k=aiKol0(r);return k==='vent'||k==='jobb'?k:Date.now()-j.t<15e3?'jobb':'ferdig'}
function ideJobbSe(){for(const j of IDEJOBB.values()){const k=ideJobbKol(j);if(k!=='ferdig')j.slutt=0,j.tom=false;else if(!j.slutt)j.slutt=Date.now()}}
// Linjen blir borte først når listen er lest etter at økten ble ferdig. Kom det ingenting nytt, sier den det.
function ideJobbSlutt(w,L,start){const j=IDEJOBB.get(w);if(!j?.slutt||start<j.slutt||j.tom)return false;if(L.some(x=>!j.for.has(ideJobbNokkel(x))))IDEJOBB.delete(w);else j.tom=true;return true}
// Økter for andre prosjekter enn det som vises: listen leses én gang når økten er ferdig, så hjulet stopper og tallet i menyen er riktig.
async function ideJobbAndre(vist){
  let nytt=false;for(const[w,j]of[...IDEJOBB]){if(w===vist||!j.slutt||j.tom||j.leser)continue;const p=nyProsjekter().find(p=>p.w===w);if(!p){IDEJOBB.delete(w);nytt=true;continue}const start=Date.now();j.leser=true;
    try{const o=JSON.parse(await desk.fs.readFile('ideer:'+p.id)),L=(Array.isArray(o.L)?o.L:[]).filter(x=>x&&x.id&&x.n);if(!ideSkriver.has(w)&&IDEJOBB.get(w)===j&&ideJobbSlutt(w,L,start)){IDEANT.set(w,L.filter(x=>!x.s).length);nytt=true}}catch{}finally{j.leser=false}}
  if(nytt&&ideVises())soft();
}
function ideJobbLinje(w){
  const j=IDEJOBB.get(w);if(!j)return'';const k=j.tom?'tom':ideJobbKol(j)==='vent'?'vent':'jobb',n=aiProg(j.id),m=Math.floor((Date.now()-j.t)/6e4);
  return`<div class="iqj" role="status">${k==='jobb'?aySpinn:ic(j.k==='c'?'logo-claude':'logo-codex')}<span>${k==='tom'?`${n} stopped without any new ideas`:k==='vent'?`${n} needs an answer from you`:`${n} is finding ideas for ${esc(aprNavn(w))}`}</span>${k==='jobb'&&m?`<span class="m">${m} min</span>`:''}<button class="bt" data-do="acapne" data-id="${j.id}">Open the chat</button>${k==='tom'?`<button class="bt ikon" data-do="iqlukk" aria-label="Close" title="Close">${ic('x')}</button>`:''}</div>`;
}
// Bildene hentes ett om gangen når de vises, og de siste 90 beholdes. Appen slipper bare bilder som data:, aldri blob:.
// Er listen endret, hentes bildene på nytt neste gang de trengs, men det gamle står til det nye er her.
const IDEGML=new Set,ideBilderBort=()=>{for(const n of IDEBI.keys())IDEGML.add(n)};
async function ideBilde(n){
  if(IDEBI.has(n)&&!IDEGML.delete(n))return;const før=IDEBI.get(n)||'';IDEBI.set(n,før);let u='';try{const s=await desk.fs.readFile('ideebilde:'+n);if(/^data:image\/(?:webp|png|jpeg);base64,[\w+/=]+$/.test(s))u=s}catch{}
  IDEBI.delete(n);IDEBI.set(n,u);if(IDEBI.size>90){IDEBI.delete(IDEBI.keys().next().value)}if(u!==før)for(const e of document.querySelectorAll('[data-iqb]'))if(e.dataset.iqb===n){e.replaceChildren();ideFyll(e)}
}
const ideFyll=e=>{const u=IDEBI.get(e.dataset.iqb);if(u===undefined)return ideBilde(e.dataset.iqb);if(IDEGML.has(e.dataset.iqb))ideBilde(e.dataset.iqb);if(!u||e.firstChild)return;const i=new Image;i.alt='';i.decoding='sync';i.src=u;e.append(i)};
// Bildene til den neste idéen hentes mens du ser på denne, så den står ferdig når du blar eller svarer. Står du på en annen fane i prosjektet, hentes de til den første.
function ideNeste(){if(!pjsI()||playing())return;const mi=miPaa(),p=mi?{id:MIFRA}:ideP(),L=mi?miI('vent'):ideI('vent'),x=L[L.indexOf(mi?miNaa():ideNaa())+ +ideVises()];if(p&&x)for(const b of x.B)if(!mi||b==='a'||!x.v)ideBilde(`${p.id}|${x.id}|${b}`)}
/* ---------- Kortet ---------- */
const ideBildeDel=(x,b,p)=>x.B.includes(b)?`<button class="iqb" data-do="iqstor" data-id="${esc(`${p.id}|${x.id}|${b}`)}" data-iqb="${esc(`${p.id}|${x.id}|${b}`)}" aria-label="Show the picture${x.v?` for ${b.toUpperCase()}`:''} in full size"></button>`:'';
const ideKnapper=x=>{const K=x.v?[['a','A'],['b','B'],['both','Both'],['no','No'],['change','Change']]:[['yes','Yes'],['no','No'],['change','Change']];return`<div class="iqs" role="group" aria-label="Your answer">${K.map(([k,t])=>`<button class="bt${k==='yes'&&!x.s?' bk':''}" data-do="iqsvar" data-id="${k}" aria-pressed="${x.s?.v===k}" ${k==='yes'||k==='no'||k==='a'||k==='b'?`aria-keyshortcuts="${k[0].toUpperCase()}"`:''}>${t}</button>`).join('')}</div>`};
function ideKort(x,p,topp){
  const st=x.st&&!topp?x.st.k?`<p class="m">${esc(x.st.k)}</p>`:'':x.st?`<p class="iqst">${ayPil(x.st.v==='done'?'ok':'jobb',IDESTEG[x.st.v]).replace(aySpinn,ic('hammer'))}${x.st.k?`<span class="m">${esc(x.st.k)}</span>`:''}</p>`:'';
  return`<article class="iqc${x.B.length||x.v?'':' iqu'}" data-iq="${esc(x.id)}">${x.v?`<div class="iqab">${['a','b'].map((b,i)=>`<div class="${x.s&&(x.s.v===b||x.s.v==='both')?'paa':''}">${ideBildeDel(x,b,p)}<p><b>${b.toUpperCase()}</b>${esc(x.v[i])}</p></div>`).join('')}</div>`:x.B.length?`<div>${ideBildeDel(x,x.B[0],p)}</div>`:''}
   <div class="iqt">${topp}<div class="iqtk" ${topp?'tabindex="0" role="group" aria-label="The idea"':''}>${topp?`<h3>${esc(x.n)}</h3>`:''}${st}${x.b?`<p class="iqp">${esc(x.b)}</p>`:''}${x.anb?`<p class="iqp iqa"><b>Recommended</b>${esc(x.anb)}</p>`:''}${x.str?`<p class="m">${IDESTR[x.str]} to build</p>`:''}${x.gml?`<p class="m iqp">You asked for: ${esc(x.gml)}</p>`:''}</div>
   <textarea class="in" id="iqk" rows="3" maxlength="4000" placeholder="${ideMangler?'Write what should change first':'Add a comment'}" aria-label="Your comment" ${ideMangler?'aria-invalid="true"':''}>${esc(ideTekst(x))}</textarea>${ideKnapper(x)}${x.s&&ideHarSvart(x)==='yes'&&x.st?.v!=='done'?`<button class="bt bk iqby" data-do="iqbygg" data-id="${esc(x.id)}">${ic('hammer')}Build this</button>`:''}</div></article>`;
}
/* ---------- Be om idéer ---------- */
// Ingenting starter før du trykker på knappen i dette feltet, eller på Start under den hele meldingen.
const ideProg=p=>{const k=ideK||p.id[0];return!nyFinnes(k)&&nyFinnes(k==='c'?'x':'c')?k==='c'?'x':'c':k};
function ideBeFelt(p,avbryt){
  const k=ideProg(p),g=agHoved(k),n=aiProg(k),fins=nyFinnes(k),S=ideStart?.inne&&ideStart.p.w===p.w?ideStart:null,gaar=!!S&&ideStarter;
  return`<form class="iqbe" id="iqbe"><h3>Ideas for ${esc(aprNavn(p.w))}</h3><textarea class="in" id="iqom" rows="3" maxlength="2000" placeholder="What should they be about? You can leave this empty" aria-label="What should they be about?" ${gaar?'readonly':''}>${esc(IDEOM.get(p.w)||'')}</textarea>
   <div><div class="ss" role="group" aria-label="Program">${[['c','logo-claude'],['x','logo-codex']].map(([q,i])=>`<button type="button" data-do="iqmed" data-id="${q}" aria-pressed="${k===q}">${ic(i)}${aiProg(q)}</button>`).join('')}</div>${avbryt?'<button type="button" class="bt" data-do="iqavbryt">Cancel</button>':''}<button class="bt bk" ${gaar||ideStarter||!fins?'disabled':''}>${gaar?`${aySpinn}Starting…`:`${ic('lightbulb')}Give me five ideas`}</button></div>
   <p class="m">${fins?g?`${agIgjen(g)}% left of your ${n} limit. `:'':`${n} wasn’t found on this PC. `}<button type="button" class="under" data-do="iqhele">See the whole message</button></p><p class="er" role="alert">${esc(S?.spill&&!playing()&&Date.now()-S.spill>15e3?'':S?.feil||'')}</p></form>`;
}
/* ---------- Fanen ---------- */
// MAYA kan ha to steder med idéer: det private lageret, og .maya i mappen som i alle andre prosjekter. Bryteren vises bare når mappen har noen, eller når du står i den.
const ideHvilke=()=>{if(!aprErMaya(pjsNavn())||aiValgt===APRMAYA)return'';const w=pjsNavn(),mi=miPaa();return mi&&!IDEANT.get(w)&&!IDX.get(w)?.L.length&&MI?.st==='ok'?'':`<div class="ss iqhv" role="group" aria-label="Where the ideas are">${[['1','Your list'],['','In the folder']].map(([k,t])=>`<button data-do="iqhvor" data-id="${k}" aria-pressed="${mi===!!k}">${t}</button>`).join('')}</div>`};
function ayIdeFane(){
  if(!own||demo)return`<section>${tomSide('lightbulb','Only in the app','In the app on your PC, this shows ideas for your projects.')}</section>`;
  const p=ideP(),mi=miPaa();if(!p&&!mi)return`<section>${tomSide('folder','No ideas here','MAYA can’t find the folder of this project.')}</section>`;
  if(mi)return`<section class="ay iq">${ideHvilke()}<div class="iqr">${miFane()}</div></section>`;
  const D=IDX.get(p.w),jobb=IDEJOBB.get(p.w),tomt=D?.st==='ok'&&!D.L.length,felt=!jobb&&D?.st==='ok'&&ideFelt===p.w,S=D?.st==='ok'&&!tomt?`<div class="ss" role="group" aria-label="Ideas">${Object.entries(IDELIST).map(([k,t])=>`<button data-do="iqliste" data-id="${k}" aria-pressed="${ideListe===k&&!felt}">${t}<span class="iqn">${ideI(k).length||''}</span></button>`).join('')}</div>`:'';
  const kn=aiKn(),topp=(S||kn)&&`<div class="iqtopp">${S}${kn}</div>`;
  const ut=h=>`<section class="ay iq">${ideHvilke()}<div class="iqr">${!D&&!ideFeil.has(p.w)?'':topp}${ideJobbLinje(p.w)}${h}</div></section>`;
  if(!D)return ut(ideFeil.has(p.w)?tomSide('lightbulb','Couldn’t read the ideas','MAYA tries again by itself in a moment.'):'<div class="empty" aria-busy="true" aria-label="Ideas"></div>');
  if(D.st==='flyttet')return ut(tomSide('folder','The folder has moved','MAYA can’t find the folder of this project any more.'));
  if(D.st==='lenke')return ut(tomSide('folder','Can’t read the ideas','The folder .maya in this project points to another place, so MAYA leaves it alone.'));
  const feil=D.feil?`<p class="m iqf">${fl(D.feil,'idea')} couldn’t be read.</p>`:'',L=ideI(ideListe);
  if(felt)return ut(ideBeFelt(p,true)+feil);if(tomt)return ut((jobb?'':tomSide('lightbulb','No ideas yet','Ask for some when you want them.',`<button class="bt bk" data-do="iqflere" id="iqflere">${ic('lightbulb')}Give me ideas</button>`))+feil);
  if(ideListe==='vent'){const x=ideNaa();if(!x)return ut((jobb?'':tomSide('lightbulb','No more ideas right now','You have answered all of them.'))+feil);const i=L.indexOf(x),B=(d,t,o)=>`<button type="button" class="bt ikon" data-do="iqbla" data-id="${d}" aria-label="${t}" ${o?'disabled':''}>${ic(d<0?'arrow-left':'arrow-right')}</button>`;
    return ut(ideKort(x,p,`<div class="iqbl">${B(-1,'The one before',i===0)}<span>${i+1} of ${L.length}</span>${B(1,'The next one',i===L.length-1)}</div>`)+feil)}
  return ut((ideListe==='yes'?bygHode(p,L):'')+(L.length?`<ul class="skl iql">${L.map(x=>{const a=ideApen===x.id;const b=ideListe==='yes'?bygRad(p,x):null;return`<li${b?' class="byrad"':''}><button data-do="iqapne" data-id="${esc(x.id)}" aria-expanded="${a}"><b class="el">${esc(x.n)}</b>${x.v&&x.s.v!=='no'&&x.s.v!=='change'?`<span class="ayp">${IDESVAR[x.s.v]}</span>`:''}${b?b.inni:`${x.st?ayPil(x.st.v==='done'?'ok':'jobb',IDESTEG[x.st.v]).replace(aySpinn,ic('hammer')):''}<time>${aySiden(x.s.t)}</time>`}${ic('chevron-down')}</button>${b?b.ved:''}${a?ideKort(x,p,''):''}</li>`}).join('')}</ul>`:tomSide('lightbulb',...{yes:['No yes yet','Ideas you say yes to are kept here.'],no:['No ideas turned down','The ones you say no to are kept here.'],change:['Nothing to change','Ideas you want changed are kept here.']}[ideListe]))+feil);
}
// Knappen øverst på siden for ett prosjekt. På fanen Ideas står den ved navnet på prosjektet.
const ideKnapp=()=>{const p=pjsI()&&own&&!demo&&ideP();return p&&!IDEJOBB.has(p.w)&&ideFelt!==p.w&&!(IDX.get(p.w)?.st==='ok'&&!IDX.get(p.w).L.length)?`<button class="bt${ideListe==='yes'&&bygKlare(p).length?'':' bk'}" data-do="iqflere" id="iqflere">${ic('lightbulb')}Give me ideas</button>`:''};
setTimeout(ideMapSe,1500);
function ideEtter(){if(!ideVises())return;setTimeout(ideMapSe);document.querySelectorAll('.iqr [data-iqb]').forEach(ideFyll);setTimeout(ideNeste);bygEtter();const w=ideP()?.w;if(miPaa()){if(!MI)setTimeout(miLes)}else if(w&&!IDX.has(w)&&!ideFeil.has(w)&&!ideHenter.has(w))setTimeout(ideHent);
  if(desk&&!nyKan&&!ideKanT){ideKanT=1;desk.fs.readFile('prosjektmulig:').then(s=>{nyKan=JSON.parse(s);if(ideVises())soft()}).catch(()=>{})}}
/* ---------- Svaret ---------- */
const ideGrunn=s=>({flyttet:'The folder of this project has moved, so your answer isn’t saved.',borte:'That idea is gone from the project, so your answer isn’t saved.',lenke:'The folder .maya in this project points to another place, so your answer isn’t saved.'})[s]||'Couldn’t save your answer. The disk may be full, or the folder is locked.';
// Svaret vises med en gang. Går det ikke å lagre det, kommer det forrige tilbake, og teksten din blir stående.
async function ideLagre(p,x,v,k){
  bygUt(p,x);
  const før=x.s,utk=IDEUTK.get(p.w+'|'+x.id);x.s=v?{v,k,t:Date.now()}:null;IDEUTK.delete(p.w+'|'+x.id);ideHenter.delete(p.w);ideSkriver.set(p.w,(ideSkriver.get(p.w)||0)+1);ideTelle(p);let s='feil';try{s=await desk.fs.writeFile('ideesvar:',JSON.stringify({fra:p.id,id:x.id,v,k,nr:x.nr}))}catch{}finally{const n=ideSkriver.get(p.w)-1;if(n)ideSkriver.set(p.w,n);else ideSkriver.delete(p.w)}
  if(s==='ok')return true;const n=IDX.get(p.w)?.L.find(y=>y.id===x.id)||x;n.s=før;IDEUTK.set(p.w+'|'+x.id,utk??k);ideTelle(p);if(ideVises())draw();say(ideGrunn(s));return false;
}
const ideTelle=p=>IDEANT.set(p.w,(IDX.get(p.w)?.L||[]).filter(x=>!x.s).length);
const ideFinn=id=>(IDX.get(ideP()?.w)?.L||[]).find(x=>x.id===id),ideValgt=()=>ideListe==='vent'?ideNaa():ideFinn(ideApen);
async function ideSvar(v){
  const p=ideP(),x=ideValgt();if(!x||x.s?.v===v||!x.v&&['a','b','both'].includes(v)||x.v&&v==='yes')return;const k=($('iqk')?.value??ideTekst(x)).trim();
  if(v==='change'&&!k){ideMangler=true;draw();$('iqk')?.focus();return}ideMangler=false;
  const L=ideI(ideListe),i=L.indexOf(x),neste=(L[i+1]||L[i-1])?.id||'',før=x.s,vent=ideListe==='vent';if(vent)ideId=neste;else ideApen='';const lagret=ideLagre(p,x,v,k);draw();
  if(!await lagret)return;undone=()=>{ideLagre(p,ideFinnI(p,x),før?.v||'',før?k:'');if(!før)IDEUTK.set(p.w+'|'+x.id,k);if(vent){ideListe='vent';ideId=x.id}else ideApen=x.id};say(`${IDESVAR[v]}: ${x.n.length>50?x.n.slice(0,49).trimEnd()+'…':x.n}`,true);
}
const ideFinnI=(p,x)=>IDX.get(p.w)?.L.find(y=>y.id===x.id)||x;
const ideBla=d=>{const L=ideI('vent'),n=L[L.indexOf(ideNaa())+ +d];if(n){ideId=n.id;ideMangler=false;draw()}};
/* ---------- En økt som lager idéer, eller bygger én ---------- */
// Teksten står i et felt, så du ser den og kan endre den før noe starter. Ingenting legges i de faste instruksene til Claude Code eller Codex.
const IDEFORM=`Files, all inside the folder .maya in this project:
- .maya/ideas/<id>.json, one per idea. <id> is short, lower case, with - between words. Never reuse an id.
  {"title": "Under 60 characters", "text": "What it does and why, in two or three short sentences", "size": "small, medium or large", "recommendation": "What you would do, in one sentence", "version": 1, "created": "ISO date and time"}
  For a small choice between two ways, add "choices": {"A": "...", "B": "..."}.
- .maya/images/<id>-a.webp or .png if a picture shows it better. For two choices, also <id>-b. Under 5 MB.
- .maya/answers/<id>.json has my answers: yes, no, change, a, b or both, and a comment. Only read them. Never write there.`;
const ideBe=om=>`Suggest five new ideas for this project.${om?`

They should be about this: ${om}`:''}

First read the project, so you know what it does and how it looks. Then read every idea and every answer in .maya, also the ones I said no to. A rejected idea with a new name is still the same idea.

Give me five that are different from each other, that I would notice when using it, and that fit what is already there. If I answered "change" on an idea, make a new version of it: keep the id and raise "version" by one.

Only write in .maya. Don’t change anything else, and don’t build any of the ideas.

${IDEFORM}`;
const ideByggTekst=x=>`Build this idea in the project.

${x.n}
${[x.b,x.v?`A: ${x.v[0]}\nB: ${x.v[1]}\nI chose ${x.s.v==='both'?'both':x.s.v.toUpperCase()}.`:'',x.anb&&`Recommended: ${x.anb}`,x.s?.k&&`My comment: ${x.s.k}`].filter(Boolean).join('\n\n')}

The idea is in .maya/ideas/${x.id}.json${x.B.length?`, with a picture in .maya/images`:''}. My comment goes before the rest.

While you work, keep .maya/status/${x.id}.json up to date: {"status": "planned, building, testing or done", "note": "One short sentence"}. Write done only when you have tried it and it works. Don’t change my answers in .maya/answers.`;
function ideDialog(tit,tekst,knapp,lager,bygg){const p=ideP();if(!p||ideStarter)return;ideStart={p,tekst,tit,knapp,lager,k:lager?ideProg(p):p.id[0],feil:'',bygg};ideStarter=false;ideDlg();if(!$('dlg').open)$('dlg').showModal();$('iqtx').focus();$('iqtx').setSelectionRange(0,0);$('iqtx').scrollTop=0;agHent();
  desk.fs.readFile('prosjektmulig:').then(s=>{nyKan=JSON.parse(s);if(!ideStart||!$('iqtx'))return;const S=ideStart;if(!nyFinnes(S.k)&&nyFinnes(S.k==='c'?'x':'c'))S.k=S.k==='c'?'x':'c';ideDlg()}).catch(()=>{})}
function ideDlg(){
  const S=ideStart,f=$('iqtx'),v=f?[f.value,f.selectionStart,f.selectionEnd,f.scrollTop,document.activeElement===f]:null,n=aiProg(S.k),g=agHoved(S.k),fins=nyFinnes(S.k);if(v)S.tekst=v[0];
  $('dlg').innerHTML=`<form class="f iqd" id="iqd"><h2>${esc(S.tit)}</h2><div class="ss" role="group" aria-label="Program">${[['c','logo-claude'],['x','logo-codex']].map(([k,i])=>`<button type="button" data-do="iqprog" data-id="${k}" aria-pressed="${S.k===k}">${ic(i)}${aiProg(k)}</button>`).join('')}</div><textarea class="in" id="iqtx" maxlength="20000" aria-label="The message" ${ideStarter?'readonly':''}></textarea>
   <p class="m">${fins?`This counts on your ${n} limit${g?`. ${agIgjen(g)}% left ${agLengde(g[0])}`:''}.`:`${n} wasn’t found on this PC.`}</p><p class="er" role="alert">${esc(S.feil)}</p><div class="end"><button type="button" class="bt" data-do="close">Cancel</button><button class="bt bk" ${ideStarter||!fins?'disabled':''}>${ideStarter?`${aySpinn}Starting…`:`${S.knapp} with ${n}`}</button></div></form>`;
  const t=$('iqtx');t.value=S.tekst;if(v){t.setSelectionRange(v[1],v[2]);t.scrollTop=v[3];if(v[4])t.focus()}
}
// Samme vei for begge: feltet på siden og dialogen med hele meldingen. En økt som lager idéer, følges på linjen over kortet. En som bygger, åpnes ved siden av.
async function ideKjor(S,tekst,tegn){
  if(ideStarter||!tekst)return;ideStarter=true;S.feil='';tegn();const før=S.lager&&new Set((IDX.get(S.p.w)?.L||[]).map(ideJobbNokkel));
  let s='feil';try{s=await desk.fs.writeFile('ideeklar:',S.p.id)}catch{}let r={st:s};if(s==='ok'){/* Køen til «Build all» (byggalle.js) får vite det først, så den aldri tar den samme. */const b=S.bygg;if(b&&await bygSkriv({gjor:'ta',fra:S.p.id,...b,k:S.k})==='opptatt'){ideStarter=false;S.feil='It is starting already.';return tegn()}r=await nyStart(S.k,S.p.id,tekst,S.p.w);if(b)bygSkriv({gjor:'knytt',fra:S.p.id,...b,k:S.k,chat:r.id||''}).then(()=>bygHent(S.p))}ideStarter=false;
  if(r.st==='sender'){
    if(ideStart===S){ideStart=null;if($('iqtx'))$('dlg').close()}
    if(!S.lager){if(page==='ai')acApne(r.id);else say(`${aiProg(r.id)} started in ${aiW(S.p.w)}.`);return}
    IDEJOBB.set(S.p.w,{id:r.id,k:S.k,t:Date.now(),for:før,slutt:0,tom:false});IDEOM.delete(S.p.w);if(ideFelt===S.p.w)ideFelt='';if(ideVises())draw();else say(`${aiProg(r.id)} is finding ideas for ${aiW(S.p.w)}.`);return}
  S.spill=s==='spill'||r.st==='spill'?Date.now():0;S.feil=s==='ok'?r.st==='flyttet'?'The folder of this project has moved.':nyFeil(r.st,S.k):s==='spill'?nyFeil('spill',S.k):s==='flyttet'?'The folder of this project has moved.':s==='lenke'?'The folder .maya in this project points to another place, so MAYA leaves it alone.':'Couldn’t make the folder for the ideas and keep it out of Git, so nothing was started.';tegn();
}
document.addEventListener('submit',e=>{const id=e.target.id;if(id!=='iqd'&&id!=='iqbe')return;e.preventDefault();
  if(id==='iqd'){const S=ideStart;if(S)ideKjor(S,$('iqtx').value.trim(),()=>{if(ideStart===S&&$('iqtx'))ideDlg()});return}
  const p=ideP();if(!p||ideStarter||IDEJOBB.has(p.w))return;const S=ideStart={p,k:ideProg(p),lager:true,inne:true,feil:''};ideKjor(S,ideBe(($('iqom').value).trim()),()=>{if(ideVises())draw()})});
document.addEventListener('submit',e=>{if(e.target.id!=='iqpf')return;e.preventDefault();const u=$('iqpl').value.trim();if(!IDEPAN.test(u)){$('iqpe').textContent='That isn’t a link to claude.ai.';return}store.idepanel=u;save();$('dlg').close();IDEDO.iqpanel()});
/* ---------- Trykk og taster ---------- */
const IDEDO={iqliste:k=>{ideListe=k;ideApen=ideFelt='';ideMangler=false;draw()},iqbla:ideBla,iqsvar:ideSvar,iqapne:id=>{ideApen=ideApen===id?'':id;ideMangler=false;draw()},iqflere:()=>{ideFelt=ideP()?.w||'';agHent();draw();$('iqom')?.focus()},iqavbryt:()=>{ideFelt='';draw();$('iqflere')?.focus()},iqmed:k=>{ideK=k;draw()},iqlukk:()=>{IDEJOBB.delete(ideP()?.w);draw()},iqhele:()=>{const p=ideP();if(p)ideDialog(`Ideas for ${p.w}`,ideBe((IDEOM.get(p.w)||'').trim()),'Start',true)},
  iqbygg:id=>{const x=ideFinn(id);if(x)ideDialog(`Build “${x.n}”`,ideByggTekst(x),'Build',false,{id:x.id,nr:x.nr})},iqprog:k=>{if(ideStarter)return;ideStart.k=k;ideStart.feil='';ideDlg();document.querySelector(`[data-do=iqprog][data-id=${k}]`)?.focus()},iqpanel:()=>{if(store.idepanel)return launch({n:'The idea panel',u:store.idepanel});$('dlg').innerHTML=`<form class="f" id="iqpf"><h2>Ideas for MAYA</h2><p class="m">Paste the link to your idea panel once. It is kept only on this PC.</p><input class="in" id="iqpl" placeholder="https://claude.ai/…" aria-label="Link to the idea panel" autocomplete="off" spellcheck="false"><p class="er" id="iqpe" role="alert"></p><div class="end"><button type="button" class="bt" data-do="close">Cancel</button><button class="bt bk">Save and open</button></div></form>`;$('dlg').showModal()},
  iqstor:n=>{const u=IDEBI.get(n);if(!u)return;$('dlg').innerHTML=`<div class="f iqst2"><img alt="">${kryss}</div>`;$('dlg').querySelector('img').src=u;$('dlg').showModal()}};
document.addEventListener('input',e=>{if(e.target.id==='iqom'){const p=ideP();if(p)IDEOM.set(p.w,e.target.value)}});
document.addEventListener('input',e=>{if(e.target.id!=='iqk')return;const x=ideValgt();if(!x)return;IDEUTK.set(ideNokkel(x),e.target.value);if(ideMangler&&e.target.value.trim()){ideMangler=false;e.target.removeAttribute('aria-invalid')}});
// På en idé du alt har svart på, lagres kommentaren når du går ut av feltet.
document.addEventListener('change',e=>{if(e.target.id!=='iqk')return;const x=ideValgt(),k=e.target.value.trim(),p=ideP();if(!x?.s||k===x.s.k||x.s.v==='change'&&!k)return;const v=x.s.v;ideLagre(p,x,v,k).then(o=>{if(o)say('Comment saved.')})});
document.addEventListener('keydown',e=>{
  if(!ideVises()||e.defaultPrevented||e.ctrlKey||e.altKey||e.metaKey||e.shiftKey||$('dlg').open||$('smeny')||e.target.closest?.('input,textarea,select,aside,#top,#meny'))return;const x=ideListe==='vent'&&!miPaa()&&document.querySelector('.iqr .iqc')&&ideNaa();if(!x)return;const k=e.key.toLowerCase();
  if(k==='arrowleft'||k==='arrowright')ideBla(k==='arrowleft'?-1:1);else if(e.repeat)return;else if(k==='n')ideSvar('no');else if(x.v?k==='a'||k==='b':k==='y')ideSvar(x.v?k:'yes');else return;e.preventDefault()});
