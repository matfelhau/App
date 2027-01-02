/* Spørsmålet på raden under AI, Now, og svaret rett der (Mathias valgte A 1.1.2027 kl. 18.44 UTC, skisser/forbedringer-1). Settes inn foran start.js av build.py.
   r.sp er {q: spørsmålet, V: valgene når svaret har en nummerert liste, l: svaret er langt} fra core.js. Det ligger bare i minnet, og vises bare når setningen har spørsmålstegn. */
// RS er raden som står åpen: {id, t: når, d: samtalen, R: rekkefølgen på radene da den ble åpnet, pan: den står i Team (laget.js), ikke på en rad, hjul: og da rett ved hjulet, ikke i panelet}. Listen står stille så lenge den er åpen.
let RS=null,rsSender='';
// Spørsmålet kjennes på teksten og når det kom. Et som er besvart, kommer ikke tilbake før AI-en har svart på nytt.
const RSB=new Map,rsNr=r=>r?.sp?r.sp.q+'\n'+r.svart:'',rsBesvart=id=>{const n=rsNr(AINAA?.L.find(r=>r.id===id));if(n)RSB.set(id,n)};
const rsSpor=r=>!!r?.sp&&RSB.get(r.id)!==rsNr(r)&&typeof r.sp.q==='string'&&!!r.sp.q&&aiKol(r)==='tur'&&!nevnerSkjult(r.sp.q)&&!(Array.isArray(r.sp.V)&&r.sp.V.some(nevnerSkjult));
const rsQ=r=>acSpor(r.id)[0]||null,rsAlle=r=>rsSpor(r)||!!rsQ(r);
// En som venter på noe MAYA ikke kan svare på herfra, har samme form, men åpner chatten eller vinduet.
const rsVent=r=>!rsAlle(r)&&aiKol(r)==='vent';
const rsKort=r=>{const q=rsQ(r);if(rsVent(r))return{q:aiStatT(r,'vent'),n:0};if(!q)return{q:r.sp.q,n:(r.sp.V||[]).length};if(!q.V)return{q:acTit(q),n:0,html:true};return{q:q.b?.T?`${q.b.T.replace(/[.!]$/,'')}. ${q.V[0].q}`:q.V.length>1?`${q.V.length} questions for you`:aspKort(q.V[0].q,240),n:q.V.length>1?0:q.V[0].o.length}};
// De som spør, står først, og de nyeste øverst. Er en rad åpen, holder alle plassen sin, og nye kommer nederst.
function rsRekke(L){
  const spor=r=>rsAlle(r)||rsVent(r),S=[...L].sort((a,b)=>spor(b)-spor(a)||b.e-a.e);if(RS&&(RS.hjul||!S.some(r=>r.id===RS.id&&rsAlle(r))))RS=null;if(!RS)return S;rsNyttNr(S.find(r=>r.id===RS.id));
  const n=id=>{const i=RS.R.indexOf(id);return i<0?1e6:i};return S.sort((a,b)=>n(a.id)-n(b.id));
}
// Det du har valgt eller skrevet her og ikke sendt: hvilket spørsmål det gjaldt, og valgene. Huskes også når raden lukkes.
const RSU=new Map,rsHusk=()=>{if(RS?.nr)RSU.set(RS.id,{nr:RS.nr,V:RS.V,t:(acUtk.get(RS.id)||'').trim()})};
const rsNyttNr=aa=>{const nr=rsQ(aa)?'':rsNr(aa);if(nr){const u=RSU.get(aa.id);if(RS.nr?RS.nr!==nr:u&&u.nr!==nr&&u.t&&u.t===(acUtk.get(aa.id)||'').trim()){RS.V||=u.V;rsNytt(aa)}RS.nr=nr;RS.V=aa.sp.V||[];if(!RS.sperr)rsHusk()}};
const rsKan=()=>['skriv','bak','felles'].includes(RS?.d?.kan);
// Chatten spør om noe nytt mens raden er åpen: det du valgte, gjaldt det forrige. Har du skrevet selv, står teksten, men den sendes ikke før du har rørt den igjen.
function rsNytt(){
  const m=RS,t=(acUtk.get(m.id)||'').trim();m.d=null;m.fokus=false;m.nyT=Date.now();if(t&&(m.V?.includes(t)||RSJN.includes(t))){acUtk.delete(m.id);utkSend()}else m.sperr=!!t;setTimeout(()=>{if(RS===m){say('The chat asked something new.');rsLes()}});
}
const rsSiste=d=>JSON.stringify(d.S.at(-1)??null),rsRen=s=>s.replace(/\[([^\]\n]*)\]\([^)\n]*\)/g,'$1').replace(/\*\*|__|`/g,'').replace(/\s+/g,' ').trim();
// Det siste svaret, uten valgene og spørsmålet, for de står som knapper og på raden.
function rsTekst(r){
  const i=RS.d.S.findLastIndex(m=>m[0]==='m'),t=RS.d.S.slice(i+1).filter(m=>m[0]==='c').at(-1)?.[1]||'',ren=rsRen,V=new Set(r.sp.V||[]);
  const L=t.split('\n'),ut=L.filter(l=>{const m=/^\s*(?:\*\*)?\d[.)](?:\*\*)?\s+(.+)$/.exec(l);return!(m&&V.has(ren(m[1])))});for(let j=ut.length-1;j>=0;j--)if(ut[j].trim()){if(ren(ut[j])===r.sp.q)ut.splice(j,1);break}
  return ut.join('\n').trim();
}
// kort er ved hjulet: bare spørsmålet og knappene. De står der før chatten er lest, så ingenting vokser etterpå, men de kan ikke trykkes før.
function rsInni(r,kort){
  const q=rsQ(r),apne=kort?'':`<button class="rsap" data-do="acapne" data-id="${r.id}">Open the chat</button>`;
  if(q)return`${acFelt(q)}${acHvor(q)}${acKnapper(q)}${apne}`;const d=RS.d||{};if(!RS.d&&!kort)return'<p class="m" role="status">Reading the answer…</p>';
  const t=(acUtk.get(r.id)||''),V=r.sp.V||[],x=kort?'':rsTekst(r),kan=rsKan(),vent=!d.kan||d.kan==='ser';
  return`${x?`<div class="rstx">${acTekst(skIChat(x,r.id))}</div>`:''}${kan||vent?`${V.length?`<div class="rsvg" role="group" aria-label="Choices">${V.map((v,i)=>`<button data-do="rsvalg" data-id="${i}" aria-pressed="${t.trim()===v}"><i>${i+1}</i><span>${esc(v)}</span></button>`).join('')}</div>`:''}${rsJaNei(r)?`<div class="rsjn" role="group" aria-label="Quick answers">${RSJN.map((v,i)=>`<button class="bt${i?'':' bk'}" data-do="rsja" data-id="${i}"${t.trim()?' disabled':''}>${v}</button>`).join('')}</div>`:''}<div class="rsin"><input type="text" class="in" id="rsf" maxlength="8000" autocomplete="off" placeholder="Write to ${aiProg(r.id)}" aria-label="Your answer"><button class="bt bk" id="rss" data-do="rssend" data-id="${r.id}" disabled>${ic('arrow-up')}Send</button></div>${apne}`
    :`<div class="aqk rsut">${d.kan==='vindu'?`<button class="bt" data-do="aivindu" data-id="${r.id}">Go to the window</button>`:`<button class="bt" data-do="acapne" data-id="${r.id}">Open the chat</button>`}</div>`}`;
}
// Et spørsmål som kan svares med ja eller nei, får tre ferdige svar. Har det flere valg i seg («this or that»), eller gjelder det sletting, penger eller noe som sendes ut, skriver du svaret selv.
const RSJN=['Yes','No','You choose'],RSJNQ=/^(?:(?:and|so|also|ok|okay|then|og|så)[,\s]+)?(?:should|shall|do|does|did|is|are|was|were|can|could|would|will|may|have|has|want|ready|skal|vil|kan|bør|er|har|må|ønsker|trenger)(?!\p{L})/iu,
  RSJNN=/(?<!\p{L})(?:or|eller|which|what|how|when|where|who|hvilken|hvilket|hvilke|hva|hvordan|når|hvor|delet\p{L}*|remov\p{L}*|eras\p{L}*|wip\p{L}*|overwrit\p{L}*|reset\p{L}*|drop|discard\p{L}*|force|slett\p{L}*|fjern\p{L}*|overskriv\p{L}*|pay\p{L}*|buy\p{L}*|purchas\p{L}*|order\p{L}*|betal\p{L}*|kjøp\p{L}*|bestill\p{L}*|push\p{L}*|publish\p{L}*|deploy\p{L}*|merg\p{L}*|send\p{L}*|post|upload\p{L}*|releas\p{L}*|publiser\p{L}*|last(?:e)? opp)(?!\p{L})/iu;
// En liste over det farlige blir aldri hel. Derfor må spørsmålet også handle om å bygge, lese eller gå videre (RSJNT), og u fra core.js må være false: svaret er kort, og ingenting i det handler om sletting, penger eller noe som sendes ut. Ellers skriver du svaret selv.
const RSJNT=new RegExp(String.raw`^(?:(?:and|so|also|ok|okay|then|og|så)[,\s]+)?(?:(?:(?:should|shall|can|may|could) i|(?:do|would) you (?:want|like) me to|want me to|skal jeg|kan jeg|bør jeg|vil du(?: ha)? at jeg(?: skal)?)\s+(?:(?:also|now|just|then|også|nå|bare|da)\s+)?(?:add|build|fix|continue|go on|keep|proceed|start (?:on|with)|write|show|check|test|look|explain|run (?:the |all )?(?:\p{L}+ )?tests?|make|draw|legge til|lage|bygge|rette|fikse|fortsette|gå videre|beholde|skrive(?! over)|vise|sjekke|teste|prøve|tegne|se på|forklare|ta det samme|gjøre det samme|kjøre (?:\p{L}+ )?prøven?e?)|(?:do|would) you (?:want|like) the same|vil du ha det samme|(?:should|skal) (?:the |den |det )?\p{L}+ (?:\p{L}+ )?(?:change|have|look|stay|keep|rise|grow|follow|match|fit|endre|ha|bli|se|stige|vokse|følge|passe)|(?:is|er) (?:this|that|it|dette|det) (?:ok|okay|right|fine|good|greit|riktig|bra))(?!\p{L})`,'iu');
const rsJaNei=r=>!!r?.sp&&r.sp.u===false&&!(r.sp.V||[]).length&&RSJNQ.test(r.sp.q)&&RSJNT.test(r.sp.q)&&!RSJNN.test(r.sp.q);
// Et trykk sender med en gang. Det samme vernet som Send, og litt lenger når raden eller spørsmålet nettopp er byttet under musa.
function rsHurtig(i){
  const m=RS,v=RSJN[+i],n=Date.now();if(!m||!v||!m.d||rsSender||acSend||acKlikk>1||n-m.t<900||n-(m.nyT||0)<1500||(acUtk.get(m.id)||'').trim()||!rsKan())return;if(playing())return void say(ACNEI.spill);
  m.sperr=false;acUtk.set(m.id,v);$('rsf').value=v;rsSend(m.id);
}
/* ---------- En samtale som står stille ---------- */
// r.rolig er minuttene uten noe nytt i loggen (core.js), fra en halvtime og opp. Tid med et spill åpent eller PC-en i dvale teller ikke. Knappene står bare på dem MAYA kjører selv, for de andre kan ikke stoppes herfra.
const rsStaar=r=>r?.rolig>=30&&aiKol(r)==='jobb'?r.rolig:0,rsStaarT=r=>`Nothing new for ${dur(rsStaar(r))}`,rsStaarK=r=>acG.has(r.id)?`<div class="rsst"><button class="bt" data-do="rsvid" data-id="${r.id}"${rsVid===r.id?' disabled':''}>Continue</button><button class="bt" data-do="rsstopp" data-id="${r.id}"${rsVid===r.id?' disabled':''}>Stop</button></div>`:'';
let rsVid='';
async function rsStopp(id,videre){
  if(rsVid||acKlikk>1||!acG.has(id))return;if(playing())return void say(ACNEI.spill);rsVid=id;if(page==='ai')draw();let s='';const les=async()=>{try{return(await acLes('aichat',id)).kan}catch{return'sender'}};
  try{s=await desk.fs.writeFile('aistoppsend:',id)}catch{}
  if(s!=='ok'&&s!=='borte')say('Couldn’t stop it. Try again.');
  else if(videre){
    // Den må være helt ute før den får en ny melding. Ellers legger meldingen seg i kø bak den som står stille.
    let kan='sender';for(let i=0;i<20&&(kan=await les(),['sender','ser','ko'].includes(kan));i++)await new Promise(r=>setTimeout(r,500));s='opptatt';if(!['sender','ser','ko'].includes(kan)&&!playing())try{s=await desk.fs.writeFile('aisend:',JSON.stringify({id,tekst:'Continue'}))}catch{s='feil'}
    if(s==='sender'||s==='koe'){acSporK=++acKall;acSvarK.set(id,acKall);acG.add(id);say('Told it to continue.')}else{acG.delete(id);say('It stopped, but “Continue” didn’t get through. Open the chat to send it.')}
  }else say('Stopped.');
  rsVid='';if(page==='ai')draw();acHenter=false;acHent();
}
function rsRad(r){
  const k=rsKort(r),ap=RS?.id===r.id,lang=rsVent(r)||!rsQ(r)&&r.sp.l||rsQ(r)?.lang,ms=ap?Math.min(400,Date.now()-RS.t):0;
  return`<li class="aprc rsq${ap?' rsut':''}" data-ay="${r.id}"><button data-do="${lang?rsVent(r)&&r.fast?'aivindu':'acapne':'rsaapne'}" data-id="${r.id}"${lang?'':` aria-expanded="${ap}"`}>${ayLogo(r.id)}<span><b class="el"${aiTitHel(r,60)}>${aiTit(r)}</b><strong>${k.html?k.q:esc(k.q)}${k.n>1?`<small>${k.n} choices</small>`:''}</strong><small class="el">${aiNavn(aiW2(r.id))}, ${lav0(aiNaarT(rsQ(r)?.t||r.svart||r.e))}</small></span>${ic(lang?'chevron-right':'chevron-down')}</button>${aiKnapp({id:r.id})}${ap?`<div class="rsfo" style="animation-delay:-${ms}ms"><div class="rsi">${rsInni(r)}</div></div>`:''}</li>`;
}
// Etter hver tegning: teksten din og knappen, og fokus første gang raden åpnes.
function rsEtter(){
  if(RS&&(RS.hjul?!pjsI()||pjsFane!=='lag':!document.querySelector(RS.pan?'.lt-rsqp':'#view .rsq.rsut')))RS=null;const f=$('rsf');if(f&&RS){const t=acUtk.get(RS.id)||'';if(f.value!==t)f.value=t;rsKnapp()}
  if(RS&&!RS.fokus&&(RS.d||acSpor(RS.id).length)){RS.fokus=true;const m=RS;
    // Tegningen setter fokus tilbake der det var, så dette må komme etterpå.
    queueMicrotask(()=>{if(RS!==m)return;const a=document.activeElement;if(!a||a===document.body||a.closest('.rsq'))(document.querySelector(':is(#view,.lt-rsqp) :is(.rsvg button,.rsi .aqf input)')||$('rsf'))?.focus({preventScroll:true});rsSyn()})}
}
// Et valg som står stille bak et åpent panel (inert, laget.js), er ikke med.
const rsValgK=()=>[...document.querySelectorAll(':is(#view,.lt-rsqp) .rsvg button')].filter(b=>!b.closest('[inert]'));
const rsKnapp=()=>{const t=(acUtk.get(RS.id)||'').trim();if($('rss'))$('rss').disabled=!t||rsSender===RS.id||RS.sperr||!rsKan();if($('rsf'))$('rsf').readOnly=rsSender===RS.id;for(const b of rsValgK())b.setAttribute('aria-pressed',b.textContent.slice(1)===t);for(const b of document.querySelectorAll('.rsjn button'))b.disabled=!!t||rsSender===RS.id||!rsKan()};
const rsSyn=()=>{const e=document.querySelector('#view .rsut.rsq');if(!e)return;const m=$('main'),h=m.getBoundingClientRect(),r=e.getBoundingClientRect(),y=glSkyv(e)/* Glir den opp, er det plassen den får som teller. */,n=Math.min(r.bottom-y-h.bottom+16,r.top-y-h.top-12);if(n>0)m.scrollBy({top:n,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})};
async function rsLes(){
  const m=RS;if(!m||playing()||acSpor(m.id).length)return;let d=null;try{d=await acLes('aichat',m.id)}catch{}if(RS!==m)return;
  // Står det et annet spørsmål i chatten enn på raden, åpnes chatten, så du alltid ser det du svarer på.
  const r=AINAA?.L.find(r=>r.id===m.id);if(d&&Array.isArray(d.S)&&r?.sp&&!acSpor(m.id).length&&!rsRen(d.S.filter(x=>x[0]==='c').at(-1)?.[1]||'').includes(r.sp.q)){if(m.hjul){m.nei=true;if(page==='ai')draw();return}d=null}
  if(d&&Array.isArray(d.S)){const ny=!m.d||m.d.kan!==d.kan||JSON.stringify(m.d.S.at(-1))!==JSON.stringify(d.S.at(-1));m.d=d;if(ny&&page==='ai')draw();if(d.kan==='ser'&&(m.n=(m.n||0)+1)<20)setTimeout(rsLes,400)}else if(!m.hjul){RS=null;if(page==='ai')draw();acApne(m.id)}
}
function rsAapne(id){
  if(!id||RS?.id===id){id=RS?.id;RS=null;draw();document.querySelector(`.rsq [data-do=rsaapne][data-id="${id}"]`)?.focus({preventScroll:true});return}
  RS={id,t:Date.now(),d:null,R:RS?.R||[...document.querySelectorAll('#view .apr-tur>ul>li')].map(e=>e.dataset.ay)};rsTil=glNaa()+1500;draw();rsLes();
}
// Neste som spør, åpnes når svaret er kommet fram. Har den samme chatten et spørsmål til, blir du der. Etter et nei, eller når noe gikk galt, skjer ingenting.
function rsNeste(id,m=RS){
  if(m?.id!==id||RS&&RS!==m||page!=='ai')return;if(acSpor(id).length){RS=m;m.fokus=false;draw();return}const R=m.R,i=R.indexOf(id),L=[...R.slice(i+1),...R.slice(0,i)],ny=L.find(x=>{const r=AINAA?.L.find(r=>r.id===x);return r&&rsAlle(r)&&!r.sp?.l&&!rsQ(r)?.lang});
  RS=ny?{id:ny,t:Date.now(),d:null,R}:null;rsGlir(id);rsLes();
}
// rsTil: så lenge folder en rad seg ut.
// Kortet du svarte på, glir over til Working, og det neste kommer opp på plassen. Radene leses rett før tegningen, for den åpne raden har vokst siden den forrige. ayEtter flytter dem.
let rsFra=null,rsTil=-1e4;
function rsGlir(id){
  const R=ayRot(),e=R&&!glRolig()&&[...R.querySelectorAll('.rsq.rsut')].find(e=>e.dataset.ay===id);if(!e)return draw();
  const o=R.getBoundingClientRect(),r=e.getBoundingClientRect(),m=$('main'),h=m.getBoundingClientRect(),s=e.closest('section')?.className,k=e.cloneNode(true),p=[['section',s],['ul','']].map(([n,c])=>{const x=document.createElement(n);x.className=c||'';x.style.display='contents';return x});
  rsFra=new Map(ayRader(R).map(([k,e])=>{const r=e.getBoundingClientRect();return[k,[r.left-o.left,r.top-o.top,r.bottom>h.top&&r.top<h.bottom]]}));rsTil=glNaa()+1500;try{draw()}finally{rsFra=null}
  // Står kortet der fortsatt, er det ikke noe å tone ut. Det gamle blir liggende bak der det sto, og følger med når siden ruller.
  const ny=ayRot()?.querySelector(`[data-ay="${CSS.escape(id)}"]`);if(!ayRot()||ny&&ny.closest('section')?.className===s)return;document.querySelector('.rsgml')?.remove();
  for(const x of[k,...k.querySelectorAll('[id],[data-do],[name]')])for(const n of['id','data-do','data-ay','name'])x.removeAttribute(n);k.querySelector('.rsfo').style.animation='none';k.inert=true;k.setAttribute('aria-hidden','true');
  k.style.cssText=`position:fixed;margin:0;box-sizing:border-box;list-style:none;pointer-events:none;z-index:2;left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px`;p[0].classList.add('rsgml');p[0].append(p[1]);p[1].append(k);$('app').append(p[0]);
  const t=Math.max(0,h.top-r.top),n=Math.max(0,r.bottom-h.bottom),y=m.scrollTop,f=()=>k.style.translate=`0 ${y-m.scrollTop}px`;f();m.addEventListener('scroll',f,{passive:true});
  glSpill(k,[{clipPath:`inset(${t}px 0 ${n}px)`,opacity:1},{clipPath:`inset(${t}px 0 ${Math.max(n,r.height*.85)}px)`,opacity:0}],{duration:240,easing:GLSTOR,fill:'forwards'}).finished.finally(()=>{m.removeEventListener('scroll',f);p[0].remove()});
}
async function rsSend(id){
  const m=RS,t=(acUtk.get(id)||'').trim();if(!m||m.id!==id||!t||rsSender||acSend||m.sperr||!rsKan()||acKlikk>1||Date.now()-m.t<700||venterPåFil())return;if(playing())return void say(ACNEI.spill);rsSender=id;rsKnapp();let s='feil';
  // Har chatten svart eller spurt om noe annet siden du åpnet raden, sendes ingenting.
  let d=null;try{d=await acLes('aichat',id)}catch{}if(RS!==m||!d||!Array.isArray(d.S)||d.spor?.length||!m.d||rsSiste(d)!==rsSiste(m.d)){rsSender='';if(RS===m&&d&&Array.isArray(d.S)){rsNytt();setTimeout(acHent)}else if(RS===m)say(ACNEI.feil||'It didn’t get through. Try again in a moment.');if(page==='ai')draw();return}
  try{s=await desk.fs.writeFile('aisend:',JSON.stringify({id,tekst:t}))}catch{}rsSender='';
  if(s==='sender'||s==='koe'){rsBesvart(id);acSporK=++acKall;acSvarK.set(id,acKall);acHenter=false;acG.add(id);if(s==='sender')acFor.set(id,t);acTom(id,t);if(s==='sender')rsFolg(id,t);say('Sent.');RS===m?rsNeste(id):draw();setTimeout(acHent,300);return}
  if(['vindu','annet','jobber'].includes(s)&&m.d)m.d.kan=s;say(ACNEI[{annet:'vindu'}[s]||s]||'It didn’t get through. Try again in a moment.');if(page==='ai')draw();
}
// Kom det ikke fram likevel, ligger teksten i feltet igjen.
async function rsFolg(id,t,n=0){
  do await new Promise(r=>setTimeout(r,2e3));while(playing());if(acFor.get(id)!==t||acId===id||n>30)return;let s=null;try{s=(await acLes('aichat',id)).send}catch{}
  if(s?.st==='ferdig'||s?.st==='jobber'||s?.st==='stoppet'&&s.fram)return void acFor.delete(id);if(s?.st==='feil'||s?.st==='stoppet'){acFor.delete(id);acTilbake(id,t);acG.delete(id);say('It didn’t get through. Your answer is still there.');if(page==='ai')draw();return}rsFolg(id,t,n+1);
}
document.addEventListener('input',e=>{if(e.target.id!=='rsf'||!RS)return;acUtk.set(RS.id,e.target.value);RS.sperr=false;rsHusk();utkSend();rsKnapp()});
document.addEventListener('keydown',e=>{
  if(!RS||page!=='ai'||e.ctrlKey||e.altKey||e.metaKey||e.isComposing||!(e.target===document.body||e.target.closest?.('.rsq.rsut,.lt-rsqp')))return;
  if(e.key==='Escape'&&!RS.pan&&!$('smeny')&&!$('dlg').open){e.preventDefault();e.stopImmediatePropagation();rsAapne('')}else if(e.target.id==='rsf'){if(e.key==='Enter'&&!e.repeat){e.preventDefault();acKlikk=1;rsSend(RS.id)}}
  else if(/^[1-9]$/.test(e.key)&&!/^(INPUT|TEXTAREA)$/.test(e.target.tagName)){const b=rsValgK()[e.key-1];if(b){e.preventDefault();b.click()}}
},true);
addEventListener('hashchange',()=>{if(RS&&location.hash!=='#ai')RS=null});
const RSDO={rsja:i=>rsHurtig(i),rsvid:id=>rsStopp(id,true),rsstopp:id=>rsStopp(id),rsaapne:id=>rsAapne(id),rssend:id=>rsSend(id),rsvalg:i=>{const r=RS&&AINAA?.L.find(r=>r.id===RS.id),v=r?.sp?.V?.[+i];if(!v||rsSender===RS.id)return;RS.sperr=false;acUtk.set(RS.id,v);rsHusk();utkSend();$('rsf').value=v;rsKnapp();$('rsf').focus({preventScroll:true})}};
