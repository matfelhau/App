/* AI-siden, fanen Ideas: idéene til ett prosjekt om gangen, og svarene dine. Settes inn foran start.js av build.py.
   Idéene ligger i .maya i prosjektet og leses av program/src/ideer.js. Alt i dem er skrevet av andre: det vises som ren tekst, og ingenting i det blir til kode, bilder utenfra eller lenker. */
// IDX={prosjekt: svaret fra core.js}. En idé er {id, n: tittel, b: tekst, str: størrelse, anb: anbefaling, v: [A, B] eller null, B: ['a','b'] bildene, nr: versjon, s: svaret ditt {v,k,t} eller null, gml: kommentaren til en forrige versjon, st: {v,k} fra den som bygger}.
// Svarene lagres bare når du trykker. MAYA gjetter aldri et svar.
const IDX=new Map,IDEANT=new Map,IDEUTK=new Map,IDEBI=new Map,IDELIST={vent:'Waiting',yes:'Yes',no:'No',change:'Change'},IDESTEG={planned:'Planned',building:'Building',testing:'Testing',done:'Done'},IDESVAR={yes:'Yes',no:'No',change:'Change',a:'A',b:'B',both:'Both'},IDESTR={small:'Small',medium:'Medium',large:'Large'};
let ideW='',ideListe='vent',ideId='',ideApen='',ideHenter=false,ideFeil=false,ideSkriver=0,ideMangler=false,ideStart=null,ideStarter=false;
// Idéene til MAYA selv ligger i panelet på claude.ai. Lenken er din: den limes inn én gang, ligger bare på PC-en (store.idepanel), og står aldri i koden.
const IDEPAN=/^https:\/\/claude\.ai\/[\w\/.?=&%#-]{4,300}$/;function renskIde(s){if(s.idepanel!==undefined&&!(typeof s.idepanel==='string'&&IDEPAN.test(s.idepanel)))delete s.idepanel}
const ideP=()=>{if(pjsI())return pjsProsjekt();const P=nyProsjekter();return P.find(p=>p.w===ideW)||P[0]||null},ideHarSvart=x=>!x.s?'vent':['yes','a','b','both'].includes(x.s.v)?'yes':x.s.v,ideNokkel=x=>ideP()?.w+'|'+x.id,ideTekst=x=>IDEUTK.get(ideNokkel(x))??x.s?.k??'';
const ideI=l=>{const L=(IDX.get(ideP()?.w)?.L||[]).filter(x=>ideHarSvart(x)===l);return l==='vent'?L:L.sort((a,b)=>(a.st?.v==='done')-(b.st?.v==='done')||b.s.t-a.s.t)},ideNaa=()=>{const L=ideI('vent');return L.find(x=>x.id===ideId)||L[0]||null};
// Tegnes ikke på nytt mens du skriver en kommentar.
const ideRolig=()=>document.activeElement?.id==='iqk';
/* ---------- Hentingen ---------- */
const ideVises=()=>page==='ai'&&aiFane==='aiide'&&!aiHer()||pjsI()&&pjsF()==='ideer';
async function ideHent(){
  if(ideHenter||ideSkriver||!own||demo||!ideVises()||document.hidden||playing())return;const p=ideP();if(!p)return;ideHenter=true;let nytt=false;
  try{const o=JSON.parse(await desk.fs.readFile('ideer:'+p.id));if(!ideSkriver){const n={st:String(o.st),feil:+o.feil||0,L:(Array.isArray(o.L)?o.L:[]).filter(x=>x&&x.id&&x.n)};nytt=JSON.stringify(n)!==JSON.stringify(IDX.get(p.w));if(nytt)ideBilderBort();IDX.set(p.w,n);IDEANT.set(p.w,n.L.filter(x=>!x.s).length)}if(ideFeil)nytt=true;ideFeil=false}
  catch(e){if(!/EBUSY/.test(e?.message)){nytt=!ideFeil;ideFeil=true}}finally{ideHenter=false;if(nytt&&ideVises())soft();if(ideP()?.w!==p.w)setTimeout(ideHent)}
}
async function ideTell(){if(!own||demo||playing())return;const P=nyProsjekter();if(!P.length)return;try{const o=JSON.parse(await desk.fs.readFile('ideeantall:'+P.map(p=>p.id).join()));for(const p of P)if(o[p.id]>=0)IDEANT.set(p.w,+o[p.id])}catch{}}
setInterval(ideHent,8e3);
// Bildene hentes ett om gangen når de vises, og de siste 30 beholdes.
const ideBilderBort=()=>{for(const u of IDEBI.values())if(u)URL.revokeObjectURL(u);IDEBI.clear()};
async function ideBilde(n){
  if(IDEBI.has(n))return;IDEBI.set(n,'');let u='';try{const s=await desk.fs.readFile('ideebilde:'+n),m=/^data:(image\/(?:webp|png|jpeg));base64,([\w+/=]+)$/.exec(s);if(m)u=URL.createObjectURL(new Blob([Uint8Array.from(atob(m[2]),c=>c.charCodeAt(0))],{type:m[1]}))}catch{}
  IDEBI.set(n,u);if(IDEBI.size>30){const[k,v]=IDEBI.entries().next().value;if(v)URL.revokeObjectURL(v);IDEBI.delete(k)}for(const e of document.querySelectorAll('[data-iqb]'))if(e.dataset.iqb===n)ideFyll(e);
}
const ideFyll=e=>{const u=IDEBI.get(e.dataset.iqb);if(u===undefined)return ideBilde(e.dataset.iqb);if(!u||e.firstChild)return;const i=new Image;i.alt='';i.src=u;e.append(i)};
/* ---------- Kortet ---------- */
const ideBildeDel=(x,b,p)=>x.B.includes(b)?`<button class="iqb" data-do="iqstor" data-id="${esc(`${p.id}|${x.id}|${b}`)}" data-iqb="${esc(`${p.id}|${x.id}|${b}`)}" aria-label="Show the picture${x.v?` for ${b.toUpperCase()}`:''} in full size"></button>`:'';
const ideKnapper=x=>{const K=x.v?[['a','A',''],['b','B',''],['both','Both',''],['no','No','n'],['change','Change','']]:[['yes','Yes','y'],['no','No','n'],['change','Change','']];return`<div class="iqs" role="group" aria-label="Your answer">${K.map(([k,t,h])=>`<button class="bt" data-do="iqsvar" data-id="${k}" aria-pressed="${x.s?.v===k}">${t}${h&&!x.s?`<kbd>${h.toUpperCase()}</kbd>`:''}</button>`).join('')}</div>`};
function ideKort(x,p,topp){
  const st=x.st&&!topp?x.st.k?`<p class="m">${esc(x.st.k)}</p>`:'':x.st?`<p class="iqst">${ayPil(x.st.v==='done'?'tur':'jobb',IDESTEG[x.st.v]).replace(aySpinn,ic('hammer'))}${x.st.k?`<span class="m">${esc(x.st.k)}</span>`:''}</p>`:'';
  return`<article class="iqc${x.B.length||x.v?'':' iqu'}" data-iq="${esc(x.id)}"><header>${topp}${ideKnapper(x)}</header><div class="iqi">${x.v?`<div class="iqab">${['a','b'].map((b,i)=>`<div class="${x.s&&(x.s.v===b||x.s.v==='both')?'paa':''}">${ideBildeDel(x,b,p)}<p><b>${b.toUpperCase()}</b>${esc(x.v[i])}</p></div>`).join('')}</div>`:x.B.length?`<div>${ideBildeDel(x,x.B[0],p)}</div>`:''}
   <div class="iqt">${topp?`<h2>${esc(x.n)}</h2>`:''}${st}${x.b?`<p class="iqp">${esc(x.b)}</p>`:''}${x.anb?`<p class="iqp iqa"><b>Recommended</b>${esc(x.anb)}</p>`:''}${x.str?`<p class="m">${IDESTR[x.str]} to build</p>`:''}${x.gml?`<p class="m iqp">You asked for: ${esc(x.gml)}</p>`:''}
   <textarea class="in" id="iqk" rows="3" maxlength="4000" placeholder="${ideMangler?'Write what should change first':'Add a comment'}" aria-label="Your comment" ${ideMangler?'aria-invalid="true"':''}>${esc(ideTekst(x))}</textarea>${x.s&&ideHarSvart(x)==='yes'&&x.st?.v!=='done'?`<button class="bt bk iqby" data-do="iqbygg" data-id="${esc(x.id)}">${ic('hammer')}Build this</button>`:''}</div></div></article>`;
}
/* ---------- Fanen ---------- */
function ayIdeFane(){
  if(!own||demo)return`<section>${tomSide('lightbulb','Only in the app','In the app on your PC, this shows ideas for your projects.')}</section>`;
  const p=ideP();if(!p)return`<section>${tomSide('folder','No projects yet','Projects show up here when you build something with AI on this PC.')}</section>`;
  const D=IDX.get(p.w),topp=`<div class="sktopp iqtopp">${pjsI()?'':`<button class="bt" data-do="iqvelg" id="iqvelg" aria-haspopup="menu">${ic('folder')}<span class="el">${esc(p.w)}</span>${ic('chevron-down')}</button>`}<div class="ss" role="group" aria-label="Ideas">${Object.entries(IDELIST).map(([k,t])=>`<button data-do="iqliste" data-id="${k}" aria-pressed="${ideListe===k}">${t}<span class="iqn">${D?.st==='ok'?ideI(k).length:''}</span></button>`).join('')}</div>${pjsI()?'':`<button class="bt iqpan" data-do="iqpanel">${ic('arrow-up-right')}Ideas for MAYA</button>`}</div>`,ut=h=>`<section class="ay iq">${topp}${h}</section>`;
  if(!D)return ut(ideFeil?tomSide('lightbulb','Couldn’t read the ideas','MAYA tries again by itself in a moment.'):'<div class="empty" aria-busy="true" aria-label="Ideas"></div>');
  if(D.st==='flyttet')return ut(tomSide('folder','The folder has moved','MAYA can’t find the folder of this project any more.'));
  if(D.st==='lenke')return ut(tomSide('folder','Can’t read the ideas','The folder .maya in this project points to another place, so MAYA leaves it alone.'));
  const feil=D.feil?`<p class="m iqf">${fl(D.feil,'idea')} couldn’t be read.</p>`:'',L=ideI(ideListe);
  if(ideListe==='vent'){const x=ideNaa();if(!x)return ut(tomSide('lightbulb',D.L.length?'No more ideas right now':'No ideas yet',D.L.length?'You have answered all of them.':'Claude Code or Codex can read the project and suggest some.')+feil);const i=L.indexOf(x),B=(d,t,o)=>`<button class="bt ikon" data-do="iqbla" data-id="${d}" aria-label="${t}" ${o?'disabled':''}>${ic(d<0?'arrow-left':'arrow-right')}</button>`;
    return ut(ideKort(x,p,`<div class="iqbl">${B(-1,'The one before',i===0)}<span>${i+1} of ${L.length}</span>${B(1,'The next one',i===L.length-1)}</div>`)+feil)}
  return ut((L.length?`<ul class="skl iql">${L.map(x=>{const a=ideApen===x.id;return`<li><button data-do="iqapne" data-id="${esc(x.id)}" aria-expanded="${a}"><b class="el">${esc(x.n)}</b>${x.v&&x.s.v!=='no'&&x.s.v!=='change'?`<span class="ayp">${IDESVAR[x.s.v]}</span>`:''}${x.st?ayPil(x.st.v==='done'?'tur':'jobb',IDESTEG[x.st.v]).replace(aySpinn,ic('hammer')):''}<time>${aySiden(x.s.t)}</time>${ic('chevron-down')}</button>${a?ideKort(x,p,''):''}</li>`}).join('')}</ul>`:empty({yes:'Nothing you have said yes to yet.',no:'Nothing you have said no to.',change:'Nothing you want changed.'}[ideListe]))+feil);
}
const ideKnapp=()=>own&&!demo&&ideP()?`<button class="bt bk" data-do="iqflere" id="iqflere">${ic('lightbulb')}Give me ideas</button>`:'';
function ideEtter(){if(!ideVises())return;document.querySelectorAll('[data-iqb]').forEach(ideFyll);if(!IDX.has(ideP()?.w)&&!ideFeil)setTimeout(ideHent)}
/* ---------- Svaret ---------- */
const ideGrunn=s=>({flyttet:'The folder of this project has moved, so your answer isn’t saved.',borte:'That idea is gone from the project, so your answer isn’t saved.',lenke:'The folder .maya in this project points to another place, so your answer isn’t saved.'})[s]||'Couldn’t save your answer. The disk may be full, or the folder is locked.';
// Svaret vises med en gang. Går det ikke å lagre det, kommer det forrige tilbake, og teksten din blir stående.
async function ideLagre(p,x,v,k){
  const før=x.s,utk=IDEUTK.get(p.w+'|'+x.id);x.s=v?{v,k,t:Date.now()}:null;IDEUTK.delete(p.w+'|'+x.id);ideSkriver++;ideTelle(p);let s='feil';try{s=await desk.fs.writeFile('ideesvar:',JSON.stringify({fra:p.id,id:x.id,v,k,nr:x.nr}))}catch{}finally{ideSkriver--}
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
const ideBe=()=>`Suggest five new ideas for this project.

First read the project, so you know what it does and how it looks. Then read every idea and every answer in .maya, also the ones I said no to. A rejected idea with a new name is still the same idea.

Give me five that are different from each other, that I would notice when using it, and that fit what is already there. If I answered "change" on an idea, make a new version of it: keep the id and raise "version" by one.

Only write in .maya. Don’t change anything else, and don’t build any of the ideas.

${IDEFORM}`;
const ideByggTekst=x=>`Build this idea in the project.

${x.n}
${[x.b,x.v?`A: ${x.v[0]}\nB: ${x.v[1]}\nI chose ${x.s.v==='both'?'both':x.s.v.toUpperCase()}.`:'',x.anb&&`Recommended: ${x.anb}`,x.s?.k&&`My comment: ${x.s.k}`].filter(Boolean).join('\n\n')}

The idea is in .maya/ideas/${x.id}.json${x.B.length?`, with a picture in .maya/images`:''}. My comment goes before the rest.

While you work, keep .maya/status/${x.id}.json up to date: {"status": "planned, building, testing or done", "note": "One short sentence"}. Write done only when you have tried it and it works. Don’t change my answers in .maya/answers.`;
function ideDialog(tit,tekst,knapp){const p=ideP();if(!p)return;ideStart={p,tekst,tit,knapp,k:p.id[0],feil:''};ideStarter=false;ideDlg();if(!$('dlg').open)$('dlg').showModal();$('iqtx').focus();$('iqtx').setSelectionRange(0,0);$('iqtx').scrollTop=0;agHent();
  desk.fs.readFile('prosjektmulig:').then(s=>{nyKan=JSON.parse(s);if(!ideStart||!$('iqtx'))return;const S=ideStart;if(!nyFinnes(S.k)&&nyFinnes(S.k==='c'?'x':'c'))S.k=S.k==='c'?'x':'c';ideDlg()}).catch(()=>{})}
function ideDlg(){
  const S=ideStart,f=$('iqtx'),v=f?[f.value,f.selectionStart,f.selectionEnd,f.scrollTop,document.activeElement===f]:null,n=aiProg(S.k),g=agHoved(S.k),fins=nyFinnes(S.k);if(v)S.tekst=v[0];
  $('dlg').innerHTML=`<form class="f iqd" id="iqd"><h2>${esc(S.tit)}</h2><div class="ss" role="group" aria-label="Program">${[['c','logo-claude'],['x','logo-codex']].map(([k,i])=>`<button type="button" data-do="iqprog" data-id="${k}" aria-pressed="${S.k===k}">${ic(i)}${aiProg(k)}</button>`).join('')}</div><textarea class="in" id="iqtx" maxlength="20000" aria-label="The message" ${ideStarter?'readonly':''}></textarea>
   <p class="m">${fins?`This counts on your ${n} limit${g?`. ${agIgjen(g)}% left ${agLengde(g[0])}`:''}.`:`${n} was not found on this PC.`}</p><p class="er" role="alert">${esc(S.feil)}</p><div class="end"><button type="button" class="bt" data-do="close">Cancel</button><button class="bt bk" ${ideStarter||!fins?'disabled':''}>${ideStarter?`${aySpinn}Starting…`:`${S.knapp} with ${n}`}</button></div></form>`;
  const t=$('iqtx');t.value=S.tekst;if(v){t.setSelectionRange(v[1],v[2]);t.scrollTop=v[3];if(v[4])t.focus()}
}
document.addEventListener('submit',async e=>{if(e.target.id!=='iqd')return;e.preventDefault();const S=ideStart,tekst=$('iqtx').value.trim();if(!S||ideStarter||!tekst)return;ideStarter=true;S.feil='';ideDlg();
  let s='feil';try{s=await desk.fs.writeFile('ideeklar:',S.p.id)}catch{}let r={st:s};if(s==='ok')r=await nyStart(S.k,S.p.id,tekst,S.p.w);ideStarter=false;
  if(r.st==='sender'){ideStart=null;if($('iqtx'))$('dlg').close();if(page==='ai')acApne(r.id);else say(`${aiProg(r.id)} started in ${aiW(S.p.w)}.`);return}
  S.feil=s==='ok'?r.st==='flyttet'?'The folder of this project has moved.':nyFeil(r.st,S.k):s==='spill'?nyFeil('spill',S.k):s==='flyttet'?'The folder of this project has moved.':s==='lenke'?'The folder .maya in this project points to another place, so MAYA leaves it alone.':'Couldn’t make the folder for the ideas and keep it out of Git, so nothing was started.';if(ideStart===S&&$('iqtx'))ideDlg()});
document.addEventListener('submit',e=>{if(e.target.id!=='iqpf')return;e.preventDefault();const u=$('iqpl').value.trim();if(!IDEPAN.test(u)){$('iqpe').textContent='That isn’t a link to claude.ai.';return}store.idepanel=u;save();$('dlg').close();IDEDO.iqpanel()});
/* ---------- Trykk og taster ---------- */
const IDEDO={iqliste:k=>{ideListe=k;ideApen='';ideMangler=false;draw()},iqbla:ideBla,iqsvar:ideSvar,iqapne:id=>{ideApen=ideApen===id?'':id;ideMangler=false;draw()},iqflere:()=>ideDialog(`Five new ideas for ${ideP()?.w}`,ideBe(),'Start'),iqbygg:id=>{const x=ideFinn(id);if(x)ideDialog(`Build “${x.n}”`,ideByggTekst(x),'Build')},iqprog:k=>{if(ideStarter)return;ideStart.k=k;ideStart.feil='';ideDlg();document.querySelector(`[data-do=iqprog][data-id=${k}]`)?.focus()},iqpanel:()=>{if(store.idepanel)return launch({n:'The idea panel',u:store.idepanel});$('dlg').innerHTML=`<form class="f" id="iqpf"><h2>Ideas for MAYA</h2><p class="m">Paste the link to your idea panel once. It is kept only on this PC.</p><input class="in" id="iqpl" placeholder="https://claude.ai/…" aria-label="Link to the idea panel" autocomplete="off" spellcheck="false"><p class="er" id="iqpe" role="alert"></p><div class="end"><button type="button" class="bt" data-do="close">Cancel</button><button class="bt bk">Save and open</button></div></form>`;$('dlg').showModal()},
  iqstor:n=>{const u=IDEBI.get(n);if(!u)return;$('dlg').innerHTML=`<div class="f iqst2"><img alt="">${kryss}</div>`;$('dlg').querySelector('img').src=u;$('dlg').showModal()},
  iqvelg:async()=>{const vis=()=>{const b=$('iqvelg')?.getBoundingClientRect(),n=ideP();if(b)meny(nyProsjekter().slice(0,14).map(p=>[p.w===n.w?'check':'folder',p.w+(IDEANT.get(p.w)?` (${IDEANT.get(p.w)} waiting)`:''),()=>{ideW=p.w;ideListe='vent';ideId=ideApen='';ideMangler=false;ideFeil=false;ideBilderBort();draw();ideHent()}]),b.left,b.bottom+6)};await ideTell();vis()}};
document.addEventListener('input',e=>{if(e.target.id!=='iqk')return;const x=ideValgt();if(!x)return;IDEUTK.set(ideNokkel(x),e.target.value);if(ideMangler&&e.target.value.trim()){ideMangler=false;e.target.removeAttribute('aria-invalid')}});
// På en idé du alt har svart på, lagres kommentaren når du går ut av feltet.
document.addEventListener('change',e=>{if(e.target.id!=='iqk')return;const x=ideValgt(),k=e.target.value.trim(),p=ideP();if(!x?.s||k===x.s.k||x.s.v==='change'&&!k)return;const v=x.s.v;ideLagre(p,x,v,k).then(o=>{if(o)say('Comment saved.')})});
document.addEventListener('keydown',e=>{
  if(!ideVises()||e.defaultPrevented||e.ctrlKey||e.altKey||e.metaKey||e.shiftKey||$('dlg').open||$('smeny')||e.target.closest?.('input,textarea,select,aside,#top,#meny'))return;const x=ideListe==='vent'&&ideNaa();if(!x)return;const k=e.key.toLowerCase();
  if(k==='arrowleft'||k==='arrowright')ideBla(k==='arrowleft'?-1:1);else if(e.repeat)return;else if(k==='n')ideSvar('no');else if(x.v?k==='a'||k==='b':k==='y')ideSvar(x.v?k:'yes');else return;e.preventDefault()});
