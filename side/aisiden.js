/* AI som egen side: hvem som jobber nå, prosjektene, tiden og året. Settes inn foran start.js av build.py. Tiden og prosjektene regnes ut i pcai.js. */
// AINAA er svaret fra core.js (ainaa:): {st:'ok'|'logg', L:[{id, tit, s, e, status, hvorfor, state, lever, naa:[verktøy, fil], ferdig, ny, A: agentene, tok, filer, siste}]}. Det ligger bare i minnet, og titlene vises bare her.
const AIFANER={ainaa:['Now','radio'],aisak:['Issues','git-branch'],aipro:['Projects','folder'],aiide:['Ideas','lightbulb'],aitid:['Time','trending-up'],aiaar:['Your year','sparkles']};
// De tre i menyen. De andre er gamle sider (Ideas og Issues ligger i prosjektene nå, se aprInn) og året, som åpnes fra Time.
const AIMENY=['ainaa','aipro','aitid'];
let aiFane='ainaa',AINAA=null,aiFeil=false,aiHenter=false,aiSlaatt='',aiSpurt=0,aiFlere=new Set,aiSok='',aiGraf='pro';
const aiHer=()=>{const m=/^#ai\/([cx][0-9a-f]{12})$/.exec(location.hash);return m?.[1]||''};
const aiW2=id=>aiS(aiW2r(id)),aiW2r=id=>{if(nyW.has(id))return nyW.get(id);const x=ais.find(x=>x.a+x.id===id);if(x?.w!=null)return x.w;
  // Den nyeste dagen økta er på. Spørres det om mange økter, er det for tregt å samle alle øktene i historikken hver gang.
  let dag='',w=null;for(const D of[store.days,store.aifor?.d])for(const n in D||{})if(n>=dag){const o=(aiForDag(n)||store.days[n])?.ak?.[id];if(o){dag=n;w=o[1]}}
  // En Codex-økt kan være kjent bare gjennom hjelperne sine.
  return w??(id[0]==='x'&&Object.values(store.aiunder||{}).includes(id)?aiAlleOkter().find(o=>o.id===id)?.w:null)??''};
// Hvert prosjekt har sin farge, etter når det dukket opp første gang. Da bytter den aldri når andre kommer til eller blir borte.
const AIPAL=['light-dark(#6a4ce2,#9887ef)','light-dark(#257de0,#338ced)','light-dark(#c2417c,#e24d8b)','light-dark(#0b8f80,#00a888)','light-dark(#d2691e,#e67624)','light-dark(#5b6b84,#8798b3)','light-dark(#a87900,#d28e05)','light-dark(#2f8a2f,#3fae4d)'];
let aiFargeM=null,aiFargeN=-1;
const aiFarger=()=>{const G=store.aiforav?{}:store.aifor?.d||{},n=(Object.keys(store.days).length+Object.keys(G).length*1e3)*1e4+ais.length;if(aiFargeM&&aiFargeN===n)return aiFargeM;const F=new Map;for(const k of[...new Set([...Object.keys(G),...Object.keys(store.days)])].sort())for(const x of Object.values((aiForDag(k)||store.days[k])?.ak||{}))if(!F.has(x[1]))F.set(x[1],F.size);aiFargeN=n;return aiFargeM=F};
const aiFarge=w=>AIPAL[aprNr(w)],aiMerke=w=>aprFlis(w);
/* ---------- Hentingen ---------- */
// Bare mens siden vises og ingen spill er foran. core.js spør Claude Code selv høyst hvert 15. sekund.
// Med 'stille' leses bare det som er nytt i loggene, så siden er klar når du åpner den.
// Svarer ikke core.js innen AIVENT, sier siden det og prøver igjen, i stedet for å vente for alltid. Med «mer» er ikke alle loggene lest ennå, og resten hentes med en gang.
const AIVENT=3e4;
// Bare et ferdig oppslag på akkurat den økta (aiSlaatt) kan si at den er borte, og bare så lenge listen er fra det oppslaget. Velger du en annen imens, slås den opp med en gang.
async function aiHent(meny){
  const stille=meny==='stille';if(aiHenter&&!(aiHenter.stille&&!stille)&&!(!stille&&aiHer()&&aiHenter.id!==aiHer())||!own||demo||!stille&&meny!==true&&(page!=='ai'&&!chfStaar()||!['ainaa','aipro','aisak'].includes(aiFane)&&!aiHer()&&!beT()&&!chfStaar())||!stille&&document.hidden||playing())return;const id=stille?'stille':aiHer(),merke=aiHenter={stille,id};aiSpurt=Date.now();
  try{const o=JSON.parse(await Promise.race([desk.fs.readFile('ainaa:'+id),new Promise((_,nei)=>setTimeout(nei,AIVENT))]));if(aiHenter!==merke||playing()||o.st==='spill')return;if((o.snart||o.mer)&&!stille)setTimeout(aiHent,o.mer?300:1500,meny===true);if(o.mer&&!o.L?.length&&!AINAA)return;const L=(Array.isArray(o.L)?o.L:[]).filter(x=>x&&/^[cx][0-9a-f]{12}$/.test(x.id)&&x.e>0).map(x=>({...x,A:Array.isArray(x.A)?x.A:[],tok:Array.isArray(x.tok)?x.tok.map(Number):[0,0,0],naa:Array.isArray(x.naa)?x.naa:null})),før=JSON.stringify(AINAA);AINAA={st:o.st,cc:typeof o.cc==='string'?o.cc:'',L};aiFeil=false;const ny=!stille&&id&&!o.mer&&aiSlaatt!==id;aiSlaatt=!stille&&id&&!o.mer?id:'';if(ny||JSON.stringify(AINAA)!==før)page!=='ai'?tegnMeny():beT()?(beTegn(),tegnMeny()):soft()}
  catch{if(aiHenter!==merke)return;if((!stille||page==='ai')&&!AINAA&&!aiFeil){aiFeil=true;if(page==='ai')soft()}}finally{if(aiHenter===merke)aiHenter=false}
}
setInterval(aiHent,6e3);
// Er musa på vei over et kort, skal du snart trykke. Da venter kortene med å bytte plass til den står stille eller er borte, men aldri mer enn tre sekunder (ideRolig i ideer.js spør).
let aiMusT=0,aiMusF=0,aiMusV=0;
addEventListener('pointermove',e=>{if(page==='ai'&&e.pointerType!=='touch')aiMusT=e.target.closest?.('#view [data-ay],.aprk,.aprr')?Date.now():0},{passive:true});
function aiMusa(){
  const n=Date.now(),paa=page==='ai'&&aiMusT&&n-aiMusT>=0&&n-aiMusT<600;if(!paa||aiMusF&&n-aiMusF>3e3){aiMusF=0;return false}
  aiMusF||=n;clearTimeout(aiMusV);aiMusV=setTimeout(soft,300);return true;
}
// Tallet i menyen, «1 waits», trenger statusen også når en annen side vises. Den hentes bare når noe er skrevet i en logg den siste timen, MAYA er synlig og ingen spill er foran.
setInterval(()=>{if(page==='ai')return;if(ais.some(x=>x.a==='c'&&Date.now()-x.t<36e5))aiHent(true);else if(!document.hidden||Date.now()-aiSpurt>3e5)aiHent('stille')},6e4);setTimeout(()=>{if(!AINAA)aiHent('stille')},3e3);addEventListener('hashchange',()=>{if(/^#ai(\/|$)/.test(location.hash))setTimeout(aiHent);else{aiFlere.clear();aiSok='';ayPanel=false}});
/* ---------- Hvor økta hører hjemme ---------- */
// vent = venter på deg, jobb = jobber, tur = har svart, stopp = stanset. Uten sikker status sier vi aldri at den venter.
// lagt = satt på pause, selv = en fast jobb i økta var det siste som skjedde, lest = du har sett svaret, og det spør ikke om noe (aipause.js).
function aiKol(r,utenPause=false){
  const k=aiKol0(r);if((r.pro||LT.ro(r))&&(k==='tur'||k==='stopp'))return'lest';if(utenPause!==true&&k!=='jobb'&&aiVekk(r))return'lest';if(utenPause!==true&&aiPaaPause(r,k))return'lagt';if(r.galt||r.tom||!['tur','stopp'].includes(k))return k;
  if(r.selv)return r.svart&&ayNylig({e:r.svart})&&!aiLest(r)?'tur':ayJobbTil(r)||ayJobber.feil.includes(r.id[0])?'selv':'lest';return k==='tur'&&(aiLest(r)||!ayNylig({e:r.svart||(r.ferdig&&r.svart===0?0:r.e)}))?'lest':k;
}
function aiKol0(r){
  if(acSpor(r.id).length)return'vent';if(acG.has(r.id))return'jobb';
  if(r.status==='waiting'||r.state==='blocked')return'vent';if(r.status==='busy'||r.state==='working')return'jobb';if(r.galt)return'stopp';if(r.state==='failed'||r.state==='stopped')return'stopp';if(r.status==='idle'||r.state==='done')return'tur';if(r.status)return!r.ny?'tur':'jobb';if(r.aapen!=='lukket'&&r.A.some(a=>a.st==='jobber'))return'jobb';if(r.ferdig||r.tom)return'tur';if(r.brutt||r.aapen==='lukket')return'stopp';
  // Den tenker, kjører noe eller venter på et ja, og alt er like stille i loggen. Vet vi at den er åpen, jobber den til den svarer. Ellers gir vi oss etter ti minutter, eller en time midt i en kommando.
  return r.aapen==='apen'||(r.stille??(r.ny?0:99))<(r.naa?60:10)?'jobb':'stopp';
}
const aiGjorNaa=n=>{if(!n)return'Working';const[k,f]=n,F=f?esc(f):'';return{les:F?`Reading ${F}`:'Reading a file',endre:F?`Editing ${F}`:'Editing files',kjor:'Running a command',sok:'Searching the project',nett:'Looking something up',agent:F?`Started ${F}`:'Started an agent',spor:'Asking a question',bilde:'Looking at a picture',plan:'Planning',tegn:'Making a picture',app:F?`Using ${F}`:'Working'}[k]||'Working'};
const aiHendT=(k,f)=>{const F=f?esc(f):'';return{les:['file-text',F?`Read ${F}`:'Read a file'],endre:['pencil',F?`Edited ${F}`:'Edited files'],kjor:['terminal','Ran a command'],sok:['search','Searched the project'],nett:['globe','Looked something up'],agent:['bot',F?`Started ${F}`:'Started an agent'],spor:['message-circle','Asked a question'],bilde:['image','Looked at a picture'],plan:['list','Updated the plan'],tegn:['image','Made a picture'],app:F?['link',`Used ${F}`]:null}[k]||['sparkles','Worked on it']};
// Like steg på rad blir én linje, med klokkeslettet til det siste. L har det nyeste først. Steg vi ikke kjenner, vises ikke.
const AIFLERE={les:n=>`Read ${n} files`,endre:n=>`Edited ${n} files`,kjor:n=>`Ran ${n} commands`,sok:()=>'Searched the project',nett:n=>`Looked up ${n} things`,agent:n=>`Started ${n} agents`,spor:n=>`Asked ${n} questions`,bilde:n=>`Looked at ${n} pictures`,plan:()=>'Updated the plan',tegn:n=>`Made ${n} pictures`};
const aiSamleSteg=(L,maks=12)=>{const ut=[];for(const[t,k,f]of L){if(!has(AIFLERE,k)&&(k!=='app'||!f))continue;const s=ut.at(-1);if(s&&s.k===k&&(k!=='app'||s.F.has(f))){s.n++;s.F.add(f);if(!f)s.uten++}else{if(ut.length===maks)break;ut.push({t,k,n:1,uten:f?0:1,F:new Set([f])})}}return ut.map(s=>{const F=[...s.F].filter(Boolean),n=F.length&&(s.k==='les'||s.k==='endre')?F.length+s.uten:s.n,[i,en]=aiHendT(s.k,F.length===1&&!s.uten?F[0]:'');return[s.t,i,n===1||s.k==='app'?en:s.k==='endre'&&n===2&&F.length===2?`Edited ${F.map(esc).join(' and ')}`:AIFLERE[s.k](n)]})};
// Stoppet den fordi MAYA lukket seg, og ikke fordi du gjorde det?
const aiBrutt=r=>has(aiOmstart,r.id)&&r.e-aiOmstart[r.id]<12e4;
const aiStatT=(r,k)=>k==='lagt'||k==='lest'?r.svart?`Answered ${aiNaarT(r.svart)}`:'Nothing for you':k==='selv'?r.svart?`Last answer ${lav0(aiNaarT(r.svart))}`:'Nothing for you':k==='vent'?(q=>q&&!q.V&&acTit(q))(acSpor(r.id)[0])||({'permission prompt':r.naa?.[0]==='kjor'?'Wants to run a command':'Wants your OK','input needed':'Has a question','sandbox request':'Wants your OK','dialog open':'Needs a look'}[r.hvorfor]||'Waits for you'):k==='jobb'?aiJobbT(r):k==='tur'?r.tom?'Waits for your first message':`Answered ${aiNaarT(r.svart||r.e)}`:r.galt||r.state==='failed'?`Stopped by an error ${aiNaarT(r.e)}`:aiBrutt(r)?`MAYA restarted while it worked, ${aiNaarT(r.e)}`:r.brutt||r.state==='stopped'?`You stopped it ${aiNaarT(r.e)}`:r.aapen==='lukket'?`Closed before it answered, ${aiNaarT(r.e)}`:`No answer since ${aiNaarT(r.e)}`;
// Uten et verktøy i gang tenker den. Det siste den gjorde, står med, så kortet sier noe også da.
const aiJobbT=r=>{const s=r.naa?0:(r.steg||[]).at(-1),q=r.stille>=2&&!r.status?`, quiet for ${r.stille} min`:'';return r.naa?r.naa[0]==='kjor'&&q?`Runs a command, or waits for your OK${q}`:aiGjorNaa(r.naa)+q:s?`Thinking, last ${lav0(aiHendT(s[1],s[2])[1])}${q}`:'Thinking'+q};
const aiNaarT=t=>key(t)===key(Date.now())?klok(t):`${lav(nearT(t))} ${klok(t)}`,aiJobbNavn=id=>{const j=ayJobber.L.find(j=>j.til===id)||ayJobber.L.find(j=>j.id&&j.id===ayJobber.R[id]);return j?.n||''},
  // En fast jobb har sitt eget navn. Er tittelen bare en adresse, vises det siste av den.
  aiTitR=r=>{const t=aiTitRaa(r);return r.tit&&AINAA?.L.some(x=>x.id!==r.id&&(x.kort||x.tit)===(r.kort||r.tit)&&aiW2(x.id)===aiW2(r.id)&&!aiJobbNavn(x.id))&&!aiJobbNavn(r.id)?`${t}, ${aiNaarT(r.s||r.e)}`:t},
  aiTitRaa=r=>LT.tittel(r.id)||aiJobbNavn(r.id)||ncTit(r)||(/^https?:\/\/\S+$/.test(r.tit||'')?r.tit.replace(/^https?:\/\/(www\.)?/,'').replace(/^github\.com\//,'').replace(/\/$/,''):r.kort||r.tit)||`Chat from ${aiNaarT(r.s||r.e)}`,aiTit=r=>esc(aiTitR(r)),
  // Navnet er kort. Hele meldingen står når du peker på det, også når navnet ikke får plass.
  aiTitHel=(r,n=44)=>{const t=aiJobbNavn(r.id)?'':r.kort?r.hel||r.tit:(r.tit||'').length>n?r.tit:'';return t?` title="${esc(t)}"`:''},aiJobbet=id=>{const o=aiAlleOkter().find(o=>o.id===id);return o?.m??null};
const aiKnapp2=(r,k)=>acKan(r)&&!r.fast&&k==='vent'?`<button class="bt liten" data-do="acapne" data-id="${r.id}">${ic('message-circle')}Chat</button>`:k==='vent'?`<button class="bt bk liten" data-do="aivindu" data-id="${r.id}">${ic('arrow-right')}Answer</button>`:k==='jobb'||r.lever?`<button class="bt liten" data-do="acapne" data-id="${r.id}">${ic('message-circle')}Chat</button>`:`<button class="bt liten" data-do="${k==='lagt'?'aividere':'acapne'}" data-id="${r.id}">${ic('play')}Continue</button>`;
const aiAgT=a=>a.e>a.s?aiTid((a.e-a.s)/6e4):'';
function aiNaaFane(){
  if(!own||demo||aiFeil||!AINAA)return`<section>${aiFeil?tomSide('terminal','MAYA couldn’t read the chats','They are still counted under Projects and Time.'):!own||demo?tomSide('terminal','Only in the app','In the app on your PC, this shows every AI chat.'):playing()?tomSide('terminal','MAYA waits until your game is in the background','Then your chats show up here by themselves.'):'<p class="m empty" role="status">Reading your chats…</p>'}</section>`;
  return ayNaa();
}
const aiRolig=()=>`<section>${tomSide('message-circle','No chats today','')}</section>`;
const lav0=s=>s[0].toLowerCase()+s.slice(1);
// Tiden der minst én økt jobbet den dagen. To samtidig teller én gang.
const iDagAi=k=>{const d=aiDag(k);return d?.akt?aiMin(loggSlaaI(Object.values(d.akt).flat(),1)):0};
/* ---------- Én økt ---------- */
const aiMill=n=>n>=1e6?`${(n/1e6).toFixed(1)} million`:nf(Math.round(n));
// Hver agent har samme nøkkel hele tiden, så raden kan gli fra «Working now» til «Done» (bevegelse.js).
// Loggen til Codex gir bare et kallenavn, ikke oppgaven. Da står kallenavnet, og vi gjetter ikke.
const aiKal=a=>a.k&&a.k!==a.n?`Codex calls it ${esc(a.k)}`:'',aiKalT=a=>aiKal(a)?` data-tip="${esc(a.n)}\n${aiKal(a)}"`:'';
const aiOkRad=a=>`data-okn="${esc(a.s+'-'+a.n)}" data-ferdig="${a.st==='jobber'?0:1}"`,
  aiOkNaa=a=>`<div class="aior" ${aiOkRad(a)}><i>${aySpinn}</i><div><b class="el"${aiKalT(a)}>${esc(a.n||'Agent')}</b><small class="el">${aiGjorNaa(a.naa)}</small></div>${a.r?`<em class="el">${esc(a.r)}</em>`:''}<span>${aiAgT(a)}</span></div>`,
  aiOkFerdig=a=>`<div class="aior lav" ${aiOkRad(a)}><i class="${a.st}">${ic(a.st==='ferdig'?'check':'circle-x')}</i><div><b class="el"${aiKalT(a)||` title="${esc(a.n||'Agent')}"`}>${esc(a.n||'Agent')}</b></div>${a.st==='stoppet'?'<em>Stopped</em>':a.r?`<em class="el">${esc(a.r)}</em>`:''}<span>${aiAgT(a)}</span></div>`;
const aiVisFlere=(k,L,n,alle)=>L.length>n?`<button class="bt liten" data-do="aiflere" data-id="${k}">${aiFlere.has(k)?'Show fewer':alle||`Show ${L.length-n} more`}</button>`:'';
// De som er ferdige, står på én rad per dag, den siste øverst. Raden er foldet inn til du trykker, og blir stående slik du lot den når siden tegnes på nytt.
function aiOkDag(id,d,L){
  const k=`okd-${id}-${d}`,m=`okm-${id}-${d}`,ut=aiFlere.has(k),s=L.filter(a=>a.st==='stoppet').length,t=L.reduce((n,a)=>n+Math.max(0,a.e-a.s),0)/6e4;
  return`<div class="aiogr"><button class="aiog" data-do="aiflere" data-id="${k}" data-okn="${d}" aria-expanded="${ut}"><i class="${s===L.length?'stoppet':'ferdig'}">${ic(s===L.length?'circle-x':'check')}</i><b>${nearT(L[0].e)}</b><span class="el"><s>${fl(L.length,'agent')}</s>${s?`, ${s} stopped`:''}</span><u>${aiTid(t)}</u>${ic('chevron-down')}</button>${ut?`<div class="aiof" data-fold="${k}">${(aiFlere.has(m)?L:L.slice(0,8)).map(aiOkFerdig).join('')}${aiVisFlere(m,L,8)}</div>`:''}</div>`;
}
function aiOktSide(id){
  const w=aiW2(id),r=AINAA?.L.find(x=>x.id===id);const borte=AINAA&&aiSlaatt===id;if(!r)return[w||(borte?'No folder':'Chat'),borte?'The log of this chat is gone':'','',`<section>${borte?tomSide('terminal','Can’t show this chat','The logs are deleted after about a month.'):'<div class="empty" aria-busy="true" aria-label="The chat"></div>'}</section>`];
  const k=aiKol(r),m=aiJobbet(id),J=r.A.filter(a=>a.st==='jobber').sort((a,b)=>a.s-b.s),D=r.A.filter(a=>a.st!=='jobber').sort((a,b)=>b.e-a.e),still=m===null?null:Math.max(0,(r.e-r.s)/6e4-m),f=D.filter(a=>a.st==='ferdig').length;
  const dager=new Map;for(const a of D){const d=key(a.e);dager.get(d)?.push(a)||dager.set(d,[a])}
  const jobb=k==='jobb',status=jobb&&J.length&&(!r.naa||r.naa[0]==='agent')?`Waits for ${fl(J.length,'agent')}`:aiStatT(r,k),F=r.F||[],kf=`okf-${id}`;
  return[aiTitR(r),`${aiNavn(w)}, ${aiProg(id)}, started ${aiNaarT(r.s)}`,`<button class="bt" data-do="aiapne" data-id="${id}">${ic('folder-open')}Open folder</button>${aiKanPause(r,k)?`<button class="bt" data-do="aipause" data-id="${id}">${ic('pause')}Pause</button>`:''}${aiKnapp2(r,k).replace(' liten','').replace('class="bt"','class="bt bk"')}`,
  aiMangler([{id,e:r.e}])+kpi([['radio','bl',jobb?'Working for':'Worked',m===null?'–':aiTid(m),'',status],['bot','li','Agents',nf(r.A.length),'',r.A.length?[J.length&&`${J.length} working`,f&&`${f} done`,D.length-f&&`${D.length-f} stopped`].filter(Boolean).join(', '):''],['file-text','or','Files changed',!r.filer&&id[0]==='x'?`<span data-tip="Codex hasn’t told which files it changed">–</span>`:nf(r.filer||0),'',r.siste?`The last one ${esc(r.siste)}`:''],['pause','gr','Stood still',still===null?'–':aiTid(still),'','']])+
  `<div class="r"><section class="aiov">${hdr(jobb||J.length?'Working now':'Who did what','')}<div class="aior" data-okn="hoved">${aiMerke(w)}<div><b>Main chat</b><small class="el">${status}</small></div><span>${m===null?'':aiTid(m)}</span></div>${J.map(aiOkNaa).join('')}${D.length?`<h2 class="ait2" data-okn="ferdig">Done</h2>${[...dager].map(([d,L])=>aiOkDag(id,d,L)).join('')}`:''}</section>
  <section>${hdr(jobb?'Just now':'Last steps','')}<ul class="aihd">${aiSamleSteg(r.hend||(r.steg||[]).slice().reverse(),5).map(([t,i,n])=>`<li><s>${t?klok(t):''}</s>${ic(i)}<span class="el">${n}</span></li>`).join('')||(r.hend||aiSlaatt===id?'<li class="m">Nothing yet</li>':'<li>&nbsp;</li>')}</ul>${F.length?`<h2 class="ait2">Files</h2><ul class="aitk">${(aiFlere.has(kf)?F:F.slice(0,3)).map(([n,c])=>`<li><b class="el">${esc(n)}</b><span>${fl(c,'change')}</span></li>`).join('')}</ul>${aiVisFlere(kf,F,3,r.filer>F.length?'':`Show all ${F.length}`)}`:''}
  <h2 class="ait2">Tokens</h2><ul class="aitk"><li>Written<span>${aiMill(r.tok[0])}</span></li><li>Read for the first time<span>${aiMill(r.tok[1])}</span></li><li>Read again<span>${aiMill(r.tok[2])}</span></li></ul>${r.kuttet?'<p class="m">The log is very long, so only the last part is counted.</p>':''}</section></div>`];
}
/* ---------- Prosjektene ---------- */
// Continue tar økta du selv skrev i sist. Faste jobber er ikke med, så lenge det finnes en annen.
const aiSisteOkt=L=>{const R=L.map(o=>[o,AINAA?.L.find(r=>r.id===o.id)]).filter(([o,r])=>!(r?.fast||ayJobber.R[o.id])),N=([o,r])=>r?.skrev||o.e;return(R.length?R.reduce((a,b)=>N(b)>N(a)?b:a)[0]:L.reduce((a,b)=>b.e>a.e?b:a))};
// Økter uten mappe er samlet i ett prosjekt uten navn. «Ingen valgt» er en tom tekst, så det trenger sin egen id. Siden for ett prosjekt står i prosjektside.js.
function aiVId(w){return w||'?'}
/* ---------- Tiden ---------- */
// Hvor lenge én, to og tre eller flere økter jobbet samtidig, i sekunder.
function aiSamtidig(a,b){const T=[0,0,0,0];let mest=0;for(let k=a;k>=b;k--){const E=[];for(const L of Object.values(aiDag(k)?.akt||{}))for(let i=0;i+1<L.length;i+=2)E.push([L[i],1],[L[i+1],-1]);E.sort((x,y)=>x[0]-y[0]||x[1]-y[1]);let n=0,t=0;for(const[s,d]of E){if(n>0)T[Math.min(3,n)]+=s-t;t=s;n+=d;if(n>mest&&d>0)mest=n}}return{T,mest}}
function aiTidFane(a,e,O){
  const til=Math.min(a,Math.max(e,aiAlder())),S=aiSamtidig(til,e),tot=add(S.T)/60,M=O.map(o=>o.m).filter(m=>m>=1).sort((x,y)=>x-y),med=M.length?M[M.length>>1]:0,flere=(S.T[2]+S.T[3])/60;let rekke=0;for(let k=iDagAi(0)>=1?0:1;iDagAi(k)>=1;k++)rekke++;
  const P=aiProsjekter(til,e,O).filter(p=>p.m>=1).slice(0,3),F3=P.reduce((F,p)=>{const f=aiFarge(p.w);return[...F,F.includes(f)?AIPAL.find(x=>!F.includes(x)&&!P.some(q=>aiFarge(q.w)===x)):f]},[]),Q=punkter(til,e),pm=(w,p)=>{let s=0;for(let k=p.a;k>=p.b;k--){const d=aiDag(k);s+=aiMin(loggSlaaI(Object.entries(d?.akt||{}).filter(([id])=>d.ak?.[id]?.[1]===w).flatMap(x=>x[1]),1))}return s/(p.a-p.b+1)},velg=`<div class="ss" role="group" aria-label="Show">${[['pro','Projects'],['ai','Each AI']].map(([k,t])=>`<button data-do="aigraf" data-id="${k}" aria-pressed="${aiGraf===k}">${t}</button>`).join('')}</div>`;
  const uke=()=>{const H=Array.from({length:7},()=>Array(24).fill(0));for(let k=til;k>=e;k--){const d=aiDag(k),dag=dayAt(k),w=(dag.getDay()+6)%7;for(const L of[loggSlaaI(Object.values(d?.akt||{}).flat(),1)])for(let i=0;i+1<L.length;i+=2)for(let t=L[i];t<L[i+1];){const tid=new Date(+dag+t*1000),h=tid.getHours(),n=Math.min(L[i+1],t+3600-tid.getMinutes()*60-tid.getSeconds());H[w][h]+=n-t;t=n}}const X=Math.max(1,...H.flat());return`<div class="aihm">${H.map((R,i)=>`<b>${fmt(new Date(2024,0,1+i),{weekday:'short'})}</b>${R.map((v,h)=>`<i style="--v:${v?Math.round(18+v/X*82):0}%" data-tip="${fmt(new Date(2024,0,1+i),{weekday:'long'})}, ${p2(h)}:00 to ${p2((h+1)%24)}:00\nWorked\t${v>=30?aiTid(v/60):'Nothing'}"></i>`).join('')}`).join('')}<b></b>${Array.from({length:24},(_,h)=>`<s>${h%6?'':p2(h)}</s>`).join('')}</div>`};
  if(tot<1)return aiPar().some(n=>span(a,e,'a:'+n)>=1)?aiGrafDel(a,e):`<section>${tomSide('clock','No AI time in this period','')}</section>`;
  return kpi([['clock','bl','Worked',dur(tot),'',''],['layers','li','Several at once',flere>=1?dur(flere):'Never','',S.mest>1?`${S.mest} on the most`:'One at a time'],['timer','or','Usual chat',med?dur(med):'–','',M.length?`The longest ${dur(M.at(-1))}`:'No finished chats'],['flame','gr','Days in a row',nf(rekke),'',rekke?'':'Start a chat today']])+(e?'':gbVis())+
  (aiGraf==='pro'&&P.length&&Q.length>1?`<section class="aig">${hdr('Hours a day',Q.some(p=>p.a>p.b)?'On average':'',`<div class="ctl"><div class="aileg">${P.map((p,i)=>`<span ${(p.w||'').length>14?`data-tip="${esc(p.w)}"`:''}><i style="background:${F3[i]}"></i><b class="el">${aiNavn(p.w)}</b></span>`).join('')}</div>${velg}</div>`)}${linjer(P.map((p,i)=>({n:p.w||'No folder',f:F3[i],D:Q.map(q=>pm(p.w,q))})),Q.map(q=>({...q,do:advDo(q)})),{flate:P.length<2,tekst:true,ord:'Worked'}).replace('<svg',()=>advBaand(Q)+'<svg')}</section>${advVis(Q)}`:aiGrafDel(a,e,P.length&&Q.length>1?velg:''))+
  `<div class="r lik"><section>${hdr('When in the week','')}${uke()}</section><section>${hdr('How many at once','')}<ul class="aisu">${['One chat','Two','Three or more'].map((n,i)=>`<li>${n}${bar(S.T[i+1]/Math.max(...S.T)*100)}<span>${S.T[i+1]>=60?dur(S.T[i+1]/60):'None'}</span></li>`).join('')}</ul></section></div>`;
}
/* ---------- Året ---------- */
function aiAarFane(){
  const y=new Date().getFullYear(),nd=-until(y+'-01-01'),til=Math.min(nd,Math.max(0,aiAlder())),O=aiOkter(til,0),P=aiProsjekter(til,0,O),M=Array(12).fill(0);let mest=[0,0],dager=0;for(let k=til;k>=0;k--){const m=iDagAi(k);if(m>=1){dager++;M[dayAt(k).getMonth()]+=m;if(m>mest[0])mest=[m,k]}}const tot=add(M),X=Math.max(1,...M),bm=M.indexOf(Math.max(...M));
  if(tot<1)return`<section>${tomSide('sparkles',`No AI time in ${y} yet`,'It fills in when you build something with AI.')}</section>`;const lengst=O.reduce((a,b)=>(b.m||0)>(a?.m||0)?b:a,null);
  return`<section class="aiah" style="--f:${aiFarge(P[0].w)}"><span>AI in ${y}</span><b>${dur(tot)}</b><p>${fl(O.length,'chat')} in ${fl(P.length,'project')}, over ${fl(dager,'day')}</p></section>`+kpi([['folder','li','Most time on',`<span class="${(P[0].w||'').length>12?'mqlg':''}">${aiNavn(P[0].w)}</span>`,'',dur(P[0].m||0)],['calendar','bl','Best month',fmt(new Date(y,bm,1),{month:'long'}),'',dur(M[bm])],['flame','or','Longest day',dur(mest[0]),'',near(mest[1])],['timer','gr','Longest chat',lengst?.m?dur(lengst.m):'–','',lengst?aiNavn(lengst.w):'']])+
  `<section>${hdr('Month by month','')}<div class="aimd">${M.map((m,i)=>`<div tabindex="0" role="img" data-tip="${fmt(new Date(y,i,1),{month:'long'})}\nWorked\t${m>=1?dur(m):'Nothing'}"><i style="height:${m/X*100}%"></i><s>${fmt(new Date(y,i,1),{month:'short'})}</s></div>`).join('')}</div></section><section>${hdr('Projects','')}<ul class="aisu">${P.slice(0,10).map(p=>`<li><b class="el">${aiNavn(p.w)}</b><span class="bar" style="--f:${aiFarge(p.w)}"><i style="width:${(p.m||0)/Math.max(1,P[0].m||0)*100}%"></i></span><span>${aiTid(p.m||0)}</span></li>`).join('')}</ul></section>`;
}
/* ---------- Siden ---------- */
// Øverste linje er lik på alle fanene: fanene til venstre, og Claude og Codex til høyre. Knappene til en fane står på den første linjen under (aiKn). Står undersidene i menyen, er det plass til knappene øverst, med Claude og Codex fast ytterst. Et prosjekt har egne faner, og der står knappene under dem. Har fanen ingen slik linje, lager aiMedKn en.
const aiKnapper=()=>!own?'':aiFane==='aitid'?pcPeriode()+(AIFANER.aiaar?`<button class="bt" data-do="aifane" data-id="aiaar">${ic('sparkles')}Your year</button>`:''):aiFane==='aipro'?aiValgt?pjsCtl():demo?'':(aprProValg().length?aprMer('More for your projects'):'')+`<button class="bt bk" data-do="npny">${ic('plus')}New project</button>`:demo?'':aiFane==='ainaa'?gntKnapp()+aprMer('More on this page')+aiNyKnapp():'',aiKnRad=k=>k?`<div class="aikn">${k}</div>`:'',aiKnOppe=()=>undMeny()&&!(aiFane==='aipro'&&aiValgt),aiKn=()=>aiKnOppe()?'':aiKnRad(aiKnapper());
const aiMedKn=h=>{const k=aiKn();return!k||h.includes('class="aikn"')?h:`<div class="aikr">${aiFane==='aitid'?'<h2>Your AI time</h2>':''}${k}</div>${h}`};
const aiNyKnapp=()=>own?`<button class="bt${aiFane==='ainaa'&&!aiValgt&&(acSkyQ().length||RS&&!ayVis())?'':' bk'} hdsn" data-do="aiveny" id="aiveny">${ic('plus')}<span>New chat</span></button>`:'';
function aiHoved(){
  const id=aiHer();if(id)return aiOktSide(id);if(beT())return beSide();const tid=aiFane==='aitid',N=len(),e=pB(),a=e+N-1,O=tid?aiOkter(a,e):null;
  if(aiFane==='aipro'&&aiValgt&&aprFinn(aiValgt))return[aprNavn(aiValgt==='?'?'':aiValgt),'',aiKnRad(aprKnapper()),aprSide()];
  if(aiFane==='aiaar'||aiFane==='aisak')return[AIFANER[aiFane]?.[0]||'AI','','',aiFane==='aisak'?aySakFane():aiAarFane()];
  return['AI','',(aiFane==='ainaa'?agDel():'')+(aiKnOppe()?aiKnRad(aiKnapper()):''),`<nav class="fnr pcfn" aria-label="Pages in AI">${AIMENY.map(k=>[k,AIFANER[k]]).map(([k,[t,i]])=>`<button data-do="aifane" data-id="${k}" aria-pressed="${aiFane===k}">${ic(i)}${t}</button>`).join('')}</nav>`+aiMedKn(tid?aiTidFane(a,e,O)+aprUke()+aiTidDel(a,e):aiFane==='aipro'?aprSide():aiNaaFane())];
}
const AISDO={aiprosak:r=>{store.sakrep={...skS(),r};save();aprInn('aisak');skLukkAlt();draw();skHent()},aifane:k=>{aprInn(k);skLukkAlt();aiFlere.clear();if(location.hash==='#ai')draw();else location.hash='ai';aiHent();skHent()},aiflere:k=>{aiFlere.has(k)?aiFlere.delete(k):aiFlere.add(k);draw()},aigraf:k=>{aiGraf=k;draw()},aifort:id=>acApne(id),aiapne:id=>aiGjor(id,'mappe'),
  aivindu:async id=>{try{if(await desk.fs.readFile('aivindu:'+id)==='bak')say('Windows kept the window behind this one. It is marked in the taskbar.')}catch{say(`Couldn’t find the window. ${aiProg(id)} is open in one of your terminals or editors.`)}}};
document.addEventListener('input',e=>{if(e.target.id!=='aisok')return;aiSok=e.target.value;const p=e.target.selectionStart;draw();const i=$('aisok');i?.focus();i?.setSelectionRange(p,p)});
