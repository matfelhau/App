/* Skrive til en økt fra AI-siden, og svare ja eller nei når den spør. Tegnet av Team Idé (skisser/ai-siden-2, bilde 5). Settes inn foran start.js av build.py.
   Selve sendingen ligger i program/src/aichat.js. MAYA sender bare det du skriver eller trykker på. Teksten ligger bare i minnet, for de siste 20 øktene du har åpnet, og lagres aldri. */
// aiOmstart: chatter som var i gang da MAYA lukket seg, {id: når}.
let aiOmstart={},acId='',acD=null,acQ=[],acG=new Set,acHenter=false,acUtk=new Map,acFeil='',acSend=false,acH='',acHook='',acVist='[[],[]]',acSist=0,acAlle='',acKlikk=0,acSvarT=0;const acFor=new Map,acSett=new WeakMap,acPlassT=new Map;
const acHusk=new Map; // det siste som ble lest, så panelet er fullt med en gang
const acSpor=id=>acQ.filter(q=>q.id===id),acKan=()=>own;
const acLes=async(n,x='')=>JSON.parse(await desk.fs.readFile(n+':'+x));
// Hele spørsmålet står her, aldri kuttet. Tegn som ikke synes, er allerede skrevet som koden sin.
const acFelt=q=>q.lang?'<p class="aqm">This is too long to show here. Read it in the chat, and answer there.</p>':q.V?acBoss(q)+aspFelt(q):hkgHtml(q)+q.L.map(([n,t])=>`${n?`<small>${esc(n)}</small>`:''}<pre tabindex="0">${esc(t)||'(nothing)'}</pre>`).join('')+acAnb(q);
// Spørsmålet fra sjefen: hvorfor du spørres, hele oppgaven bak et trykk, og rådet. Rådet er bare tekst, så ingenting er valgt for deg.
const acAnb=q=>!Array.isArray(q.anb)?'':`<p class="aqr"><b>${q.anb[0]?`MAYA recommends: ${esc(q.anb[0])}`:'MAYA has no clear advice'}</b><span>${esc(q.anb[1])}</span></p>`;
const acOppe=new Set,acBoss=q=>!q.b?'':`${q.b.hv?`<p class="aqm">${esc(q.b.hv)}</p>`:''}${q.b.full?`<details class="aqo" data-oppg="${q.nr}"${acOppe.has(q.nr)?' open':''}><summary>${ic('chevron-right')}Show the task</summary><pre tabindex="0">${esc(q.b.full)}</pre></details>`:''}${q.b.raad!==undefined&&q.V?.[0]?.o[q.b.raad]?`<p class="aqr"><b>${aspRaad(q)}</b><span>${esc(q.b.grunn)}</span></p>`:''}`;
document.addEventListener('toggle',e=>{const n=+e.target.dataset?.oppg;if(n)acOppe[e.target.open?'add':'delete'](n)},true);
const acBoks=q=>`<section class="aq"><b>${acTit(q)}</b>${acFelt(q)}${acHvor(q)}${acKnapper(q)}</section>`;
// Claude i skyen har ingen chat her. Spørsmålene står øverst på Now, og i panelet til sjefen på Team.
const acSkyQ=()=>acQ.filter(q=>q.b?.k==='s'),acSky=()=>{const Q=acSkyQ();return Q.length?`<div class="aqsky">${Q.map(acBoks).join('')}</div>`:''};
const acTit=q=>q.b?esc(q.b.T)||'The boss has a question':q.V?'Has a question for you':q.gjor?`Wants to ${hkgVil(q)||q.gjor}`:`Wants to use ${esc(q.v)}`;
const acKnapper=q=>`<div class="aqk"><button class="bt" data-do="acnei" data-id="${q.nr}|${q.h}">${q.V?'Skip it':'Deny'}</button>${altKnapp(q)}${q.lang?'':`<button class="bt bk" data-do="acja" data-id="${q.nr}|${q.h}"${q.V?` data-svk="${q.nr}" disabled>Send answer`:'>Allow once'}</button>`}</div>`;
// På kortet står spørsmålet bare når alt får plass. Ellers åpnes det i panelet, så ingen sier ja til noe de ikke har sett.
const acHvor=q=>`${q.agent?`<small>Asked by an agent: ${esc(q.agent)}</small>`:''}${q.mappe?`<small>In ${esc(q.mappe)}</small>`:''}`;
const acKort=q=>{const hel=!q.lang&&!q.V&&q.L.reduce((a,f)=>a+f[1].length+f[1].split('\n').length*30,0)<420;return`<div class="aq"><b>${acTit(q)}</b>${acSpor(q.id).length>1?`<small>One of ${acSpor(q.id).length} questions</small>`:''}${q.V?`<p class="aqm">${esc(aspKort(q.V[0].q,140))}</p>`:''}${hel?acFelt(q)+acHvor(q)+acKnapper(q):`<div class="aqk"><button class="bt" data-do="acapne" data-id="${q.id}">Read it and answer</button></div>`}</div>`};
/* ---------- Hentingen ---------- */
// Åpnes en samtale igjen før det forrige svaret er kommet, er to oppslag i gang. Et eldre svar legges aldri over et nyere.
let acKall=0,acSporK=0;const acSvarK=new Map;
async function acHent(){
  if(!own||demo||acHenter||roSkjult())return;const paa=page==='ai'&&(aiFane==='ainaa'||pjsI()||ideJobbSpor()||beT())||!!aiHer();if(!paa&&!acId)return;acHenter=true;const id=acId,kall=++acKall,
    // Samtalen hentes samtidig med spørsmålene, ikke etter dem. Ellers står panelet tomt dobbelt så lenge.
    les=id&&!playing()?acLes('aichat',id+(acAlle===id?'|alle':'')).then(d=>[d],e=>[null,e]):null;
  try{const o=await acLes('aispor');if(kall<acSporK)return;acSporK=kall;acQ=(Array.isArray(o.Q)?o.Q:[]).filter(q=>q&&Array.isArray(q.L));acG=new Set(Array.isArray(o.G)?o.G:[]);aiOmstart=o.A&&typeof o.A==='object'?o.A:{};ncTa(o);beTa(o);avtTa(o);gntTa(o);ovsTa(o);
    const vis=JSON.stringify([acQ,[...acG],...(Object.keys(aiOmstart).length?[aiOmstart]:[]),...(ncO.size||beP.length?[[...ncO]]:[]),...(beP.length?[beP]:[]),...(AVT.length?[AVT]:[]),...(OVS.length?[OVS]:[])]);if(vis!==acVist&&page==='ai'){acVist=vis;beT()?beTegn():soft()}
    if(les&&!playing()){const[d,nei]=await les;if(!d)throw nei;if(kall<(acSvarK.get(id)||0))return;acSvarK.set(id,kall);if(d.kan==='ser')setTimeout(()=>{acSist=0;acHent()},300);acHusk.delete(id);acHusk.set(id,d.S);if(acHusk.size>20)acHusk.delete(acHusk.keys().next().value);if(id===acId){if(d.kan==='ser'&&acD?.kan){d.kan=acD.kan;d.iGang=acD.iGang}acD=d;acHentTilbake();const hook=async()=>{if(!acHook)acHook=(await acLes('aihook')).st};if(!acSpor(id).length&&aiKolId(id)==='vent')await hook();if(id!==acId)return;acEtterSvar();acTegn();await hook()}}}catch{if(id&&id===acId&&kall===acKall&&!acD){acD={kan:'feil',S:[],spor:[]};acTegn()}}finally{if(kall===acKall)acHenter=false}
}
setInterval(()=>{if(acId||acG.size||acQ.length||Date.now()-acSist>4e3){acSist=Date.now();acHent()}},1500);roNaar(acHent);
// Teksten går ut av feltet med en gang du sender, og står bare i samtalen. Kom den ikke fram, legges den tilbake i feltet, foran det du har begynt på siden.
function acTilbake(id,t){RSB.delete(id);cblTilbake(id,t);t=svdUt(id,t);const n=(acUtk.get(id)||'').trim();if(!t||n===t)return;acUtk.set(id,n?t+'\n\n'+n:t);utkSend();const f=id===acId&&$('acf');if(f){f.value=acUtk.get(id);acHoyde()}}
function acTom(id,t){if((acUtk.get(id)||'').trim()!==t)return;acUtk.delete(id);const f=id===acId&&$('acf');if(f){acLoftFra={id,r:f.getBoundingClientRect()};f.value='';acHoyde()}}
// Det som sto i kø, men ikke ble sendt, for eksempel fordi du trykket Stop. acHentet er de vi alt har tatt imot.
const acHentet=new Set;
function acHentTilbake(){
  const id=acId,L=(acD.koe||[]).filter(x=>x.st==='tilbake'&&!acHentet.has(x.nr));if(!L.length)return;
  for(const x of L){acHentet.add(x.nr);desk.fs.writeFile('aikoe:',JSON.stringify({id,nr:x.nr,gjor:'tatt'})).catch(()=>{})}
  acTilbake(id,L.map(x=>x.tekst).join('\n\n'));const g=L[0].feil;acFeil=g==='stoppet'?'You stopped it, so what you had in the queue is back here.':ACNEI[g]||'What you had in the queue wasn’t sent. It is back here.';
}
function acEtterSvar(){
  const s=acD.send,t=acFor.get(acId);if(!t)return;if(acD.kan==='borte'&&!acD.S.length&&s?.st!=='sender'&&s?.st!=='jobber'){const id=acId;acFor.delete(id);if(nyTilbake(id,t,s?.feil||''))return}const ut=()=>acFor.delete(acId),tilb=f=>{ut();acTilbake(acId,t);acFeil=f};
  if(s?.st==='jobber'||s?.st==='ferdig'||s?.st==='stoppet'&&s.fram)ut();else if(s?.st==='angret')tilb('');else if(s?.st==='feil'||s?.st==='stoppet')tilb(s.st==='stoppet'?'You stopped it.':s.feil?`It didn’t get through: ${s.feil}`:'It didn’t get through. Try again in a moment.');
  // MAYA kan ha glemt sendingen, for eksempel etter en omstart. Da er det samtalen selv som viser om den kom fram.
  else if(!s&&acD.kan!=='sender'){if(acD.S.some(x=>x[0]==='m'&&acLik(x[1],t)))ut();else tilb('MAYA can’t tell if this got through. Look in the chat before you send it again.')}
}
const acLik=(a,b)=>{const r=x=>x.replace(/\s+/g,' ').trim().slice(0,7900);return r(a)===r(b)};
const ACNEI={stoppet:'You stopped it, so nothing was sent.',full:'Ten messages are waiting already. Take one back, or wait for the answer.',opptatt:'It is still working on your last message.',jobber:'It started working again, so nothing was sent.',vindu:'It was opened somewhere else just now, so nothing was sent.',skriv:'It is free again, so you can send it straight to the chat.',spill:'MAYA doesn’t send anything while a game is in front.',ukjent:'MAYA can’t tell if the chat is open somewhere else. Update Claude Code, and try again.',uten:'Claude Code wasn’t found on this PC.',flyttet:'The folder of this chat has been moved.',borte:'The log of this chat is gone.',annet:'This chat belongs to another app. Write there instead.'};
async function acSendt(trass){
  if(cvdHer())return cvdStart();
  const id=acId,rent=(acUtk.get(id)||'').trim(),t=svdMed(id,rent),b=cblIds(id),tatt=(n=id)=>{acTom(id,rent);acSit.delete(id);cblTatt(id,n,t)};if(!id||!t||cblVent(id)||acSend||rsSender===id||!acD)return;const F=acFot(null,acSpor(id).length?'vent':acG.has(id)?'jobb':aiKolId(id));if(F.av||document.querySelector('#aich .tak[aria-pressed=true]'))return;if(F.spor&&trass!==true)return acSporr();const spurt=['tur','vent'].includes(aiKolId(id));sfLukk(trass===true);acSend=true;acFeil='';if(acFunn)csSiste();acTegn();let s='feil';
  try{s=await desk.fs.writeFile('aisend:',JSON.stringify({id,tekst:t,...(b.length?{b}:{}),...(F.kopi?{kopi:true}:{}),...(F.kopi&&trass===true?{trass:true}:{})}))}catch{}acSend=false;if(s==='sender'||s.startsWith('kopi:'))localStorage.setItem('maya-acsendt',1);
  // En lesing startet før sendingen kjenner verken meldingen, køen eller den nye kopien.
  const kopi=/^kopi:[cx][0-9a-f]{12}$/.test(s);
  if(s==='sender'||s==='koe'||kopi){acSporK=++acKall;acSvarK.set(id,acKall);acHenter=false}
  if(kopi){const n=s.slice(5);acSvarK.set(n,acKall);nyW.set(n,aiW2(id));acHusk.set(n,(acHusk.get(id)||[]).slice());acFor.set(n,t);acG.add(n);tatt(n);if(acId===id)acApne(n);return}
  // Tilstanden har skiftet siden knappen ble tegnet. Da er ingenting sendt, og knappen sier med en gang hva den gjør nå.
  if(id===acId&&acD&&['vindu','annet','jobber','skriv','bak','felles'].includes(s)){if(s==='jobber'&&F.kopi){acD.iGang=true;acTegn();return acSporr()}acD.kan=s}
  if(s==='koe'){tatt();if(id===acId&&acD)acD.koe=[...(acD.koe||[]),{nr:0,tekst:t,st:'venter'}]}else if(s==='sender'){rsBesvart(id);acFor.set(id,t);tatt();if(id===acId&&acD){acD.kan='sender';acD.send=null}acG.add(id)}else if(id===acId)acFeil=s==='uten'&&id[0]==='x'?'Codex wasn’t found on this PC.':ACNEI[{bak:'skriv',felles:'skriv',annet:'vindu'}[s]||s]||'It didn’t get through. Try again in a moment.';
  if((s==='koe'||s==='sender')&&spurt&&id===acId)nwtEtter(id);
  // Det du nettopp sendte, står nederst. Hadde du rullet opp for å lese, så du det ikke.
  if((s==='koe'||s==='sender')&&id===acId){const R=document.querySelector('#aich .acr');if(R)R.scrollTop=R.scrollHeight}acTegn();setTimeout(acHent,300);
}
async function acSvar(v,ja,alltid=false){
  // Et svar gjelder bare en knapp som har stått stille på samme sted en stund. Dobbeltklikk, og et trykk rett etter forrige svar, kunne ellers ha svart på et spørsmål du ikke har sett.
  const[nr,h]=v.split('|'),nå=Date.now(),spm=acQ.find(q=>q.nr===+nr);if(acKlikk>1||nå-acSvarT<900||nå-(acSett.get(trykket)??nå)<700)return;if(ja&&spm?.V&&!aspKlar(spm))return;const valgt=ja&&spm?.V?{v:aspSvarene(spm)}:{};acSvarT=nå;const rad=RS,videre=document.activeElement?.closest('#aich')&&fmNeste();let s='feil';try{s=await desk.fs.writeFile('aisvar:',JSON.stringify({nr:+nr,h,ja,...valgt,...(alltid?{alltid:true}:{})}))}catch{}
  const al=/^ok:([0-9a-f]{12})$/.exec(s)?.[1];if(al)s='ok';if(s==='ok'){laSvar(spm,ja);hkgSvart(spm,ja);if(spm&&spm.id===acId&&acSpor(acId).length<2)nwtEtter(acId)}acQ=acQ.filter(q=>q.nr!==+nr);if(acD)acD.spor=acD.spor.filter(q=>q.nr!==+nr);if(s==='borte')say('It was already answered in the chat.');else if(s!=='ok')say('The answer didn’t get through. Answer in the chat itself.');if(page==='ai')s==='ok'&&ja&&rad?rsGlir(spm?.id):draw();acTegn();videre&&videre($('acf'));if(s==='ok'&&ja)rsNeste(spm?.id,rad);if(al)altSagt(al,spm);acHent();
}
// Husker når hver svarknapp kom på skjermen. At panelet glir inn, teller ikke. Flytter den seg, eller viser den et nytt spørsmål, begynner tiden på nytt.
function acMerk(){const nå=Date.now(),L=[...document.querySelectorAll('[data-do=acja],[data-do=acnei],[data-do=acalltid]')],med=new Set;for(const b of L){const P=b.closest('#aich'),q=b.getBoundingClientRect(),r={x:q.x-sipX(P),y:q.y},k=(P?'p':'k')+b.dataset.do+b.dataset.id,f=acPlassT.get(k),t=f&&Math.abs(f.x-r.x)<6&&Math.abs(f.y-r.y)<6?f.t:nå;acPlassT.set(k,{x:r.x,y:r.y,t});acSett.set(b,t);med.add(k)}for(const k of acPlassT.keys())if(!med.has(k))acPlassT.delete(k);aspMerk()}
addEventListener('click',e=>{acKlikk=e.detail},true);
/* ---------- Panelet ---------- */
// Teksten fra AI-en vises som tekst, med det vanligste av formen: overskrifter, lister, fet skrift, kode og lenker. Alt er gjort ufarlig først.
const acLenke=(t,u)=>{const m=/^https:\/\/github\.com\/([\w.-]+\/[\w.-]+)\/(?:issues|pull)\/(\d{1,7})(?:[#?\/].*)?$/.exec(u);return m&&SKRE.test(m[1])?`<button class="under" data-do="acsak" data-id="${m[1]}#${m[2]}" title="${m[1]} #${m[2]}">${t}</button>`:/^https?:\/\/[^\s"<>]+$/.test(u)?`<a class="under" href="${u}" target="_blank" rel="noopener" title="${u}">${t}</a>`:`<span title="${u}">${t}</span>`};
function acInni(x){
  const G=[],gjem=h=>`\u0000${G.push(h)-1}\u0000`;x=x.replace(/\u0000/g,'').replace(/`([^`\n]{1,300})`/g,(_,k)=>gjem(`<code>${k}</code>`)).replace(/\[([^\]\n]{1,300})\]\(&#60;([^\n]{1,900}?)&#62;\)|\[([^\]\n]{1,300})\]\(([^()\s]{1,900}(?:\([^()\s]*\)[^()\s]*)?)\)/g,(_,t,u,t2,u2)=>gjem(acLenke(t||t2,u||u2)))
    .replace(/https?:\/\/[^\s<>"\u0000]{4,900}/g,u=>{const s=/(?:[.,;:!?)]|&#(?:34|39|62);)+$/.exec(u)?.[0]||'',r=u.slice(0,u.length-s.length),m=/github\.com\/([\w.-]+\/[\w.-]+)\/(?:issues|pull)\/(\d+)$/.exec(r);return gjem(acLenke(m?`${m[1]} #${m[2]}`:r.replace(/^https?:\/\/(www\.)?/,'').replace(/^(.{60}).+$/,'$1…'),r))+s})
    .replace(/\*\*([^\n]{1,400}?)\*\*/g,'<b>$1</b>').replace(/(^|[\s(])\*([^*\s][^*\n]{0,300}?)\*(?=[\s).,;:!?]|$)/g,'$1<i>$2</i>').replace(/(^|[\s(])_([^_\s](?:[^_\n]{0,300}?[^_\s])?)_(?=[\s).,;:!?]|$)/g,'$1<i>$2</i>').replace(/!(?=\u0000)/g,'');
  for(let i=0;i<4&&x.includes('\u0000');i++)x=x.replace(/\u0000(\d+)\u0000/g,(_,n)=>G[n]);return x;
}
// En strek som hører til teksten i ruten, er skrevet \| eller står inne i kode. Den deler ikke raden.
const acCeller=l=>l.trim().replace(/`[^`]*`/g,k=>k.replace(/\\?\|/g,'\u0001')).replace(/\\\|/g,'\u0001').replace(/^\||\|$/g,'').split('|').map(c=>c.trim().replace(/\u0001/g,'|'));
// Tall står til høyre, så de kan sammenlignes nedover. Står det i tabellen hvor en kolonne skal stå, gjelder det.
const ACTALL=/^(?:[~≈<>≤≥±+−-]|&#6[02];)?\s?[$€£]?\s?\d[\d\s.,:]*(?:\s?[–−-]\s?\d[\d\s.,:]*)?\s?(?:%|[a-zµ°²³/]{1,6}(?:\s\d+\s?[a-z]{1,3})*)?$/i;
function acTabell(L){
  const H=acCeller(L[0]),S=acCeller(L[1]),R=L.slice(2).map(acCeller),n=Math.max(H.length,...R.map(r=>r.length)),ren=c=>(c||'').replace(/\*\*|`/g,''),K=Array.from({length:n},(_,i)=>{const s=S[i]||'',V=R.map(r=>ren(r[i])).filter(c=>c&&!/^[–—-]$/.test(c));return/^:.*:$/.test(s)?'actm':/:$/.test(s)?'acth':s[0]!==':'&&i&&V.length&&V.every(c=>ACTALL.test(c)&&!/^\d{4}-\d\d/.test(c))?'acth':V.some(c=>c.length>60)?'actb':V.every(c=>c.length<=22)?'actk':''}),k=i=>K[i]?` class="${K[i]}"`:'',rad=(r,f)=>`<tr>${K.map((_,i)=>f(acInni(r[i]||''),i)).join('')}</tr>`;
  return`<div class="mdtab" tabindex="0"><table>${H.some(Boolean)?`<thead>${rad(H,(c,i)=>`<th scope="col"${k(i)}>${c}</th>`)}</thead>`:''}<tbody>${R.map(r=>rad(r,(c,i)=>`<td${k(i)}>${c}</td>`)).join('')}</tbody></table></div>`;
}
const acLinjer=x=>{let ut='',avsn=[],sit=[],tab=[];const tomT=()=>{if(!tab.length)return;const L=tab;tab=[];if(L.length<2||!/^\s*\|?[\s:|-]*-[\s:|-]*$/.test(L[1])){avsn.push(...L);return}ut+=acTabell(L)},tomS=()=>{if(!sit.length)return;const L=sit;sit=[];ut+=`<blockquote>${acLinjer(L.join('\n'))}</blockquote>`},tomA=()=>{const t=avsn.join('\n').trim();avsn=[];if(t)ut+=`<p>${acInni(t)}</p>`},tom=()=>{tomA();tomT();tomA();tomS()};for(const l of x.split('\n')){let m;if(m=/^\s{0,3}(?:&#62;)+ ?(.*)$/.exec(l)){if(!sit.length)tom();sit.push(m[1]);continue}if(sit.length)tom();if(/^\s*\|.*\|\s*$/.test(l)){if(!tab.length)tom();tab.push(l);continue}if(tab.length)tom();if(!l.trim())tom();else if(m=/^\s{0,3}#{1,6}\s+(.+?)\s*#*$/.exec(l)){tom();ut+=`<h3>${acInni(m[1])}</h3>`}else if(m=/^(\s*)(?:[-*•]|(\d{1,3})[.)])\s+(.+)$/.exec(l)){tom();ut+=`<div class="mdl" style="--n:${Math.min(3,Math.floor(m[1].replace(/\t/g,'  ').length/2))}"><s>${/^\[[ xX]\] /.test(m[3])?`<i class="mdav" ${/^\[ /.test(m[3])?'':'data-paa'} role="img" aria-label="${/^\[ /.test(m[3])?'Not done':'Done'}">${/^\[ /.test(m[3])?'':ic('check')}</i>`:m[2]?m[2]+'.':'•'}</s><span>${acInni(m[3].replace(/^\[[ xX]\] /,''))}</span></div>`}else if(/^\s*(?:-{3,}|\*{3,})\s*$/.test(l)){tom();ut+='<hr>'}else avsn.push(l)}tom();return ut};
const acTekst=t=>esc(t).split(/```[^\n]*\n?/).map((x,i)=>i%2?`<pre tabindex="0">${x.replace(/\n$/,'')}</pre>`:acLinjer(x)).filter(Boolean).join('');
// Hva feltet kan gjøre nå: t er linjen under, av betyr at den ikke kan sendes ennå, og kopi at meldingen går videre i en kopi. Feltet selv står der alltid, så teksten aldri blir borte.
// Tilstanden til venstre i feltet, og hva knappen gjør. Knappen sier alltid hvor meldingen går: rett til økta, eller til en kopi.
function acFot(r,k){
  const x=acId[0]==='x',K=acD?.kan,n=aiProg(acId),S={t:'Send',spill:!!playing()},jobber=sfV(aySpinn,`${n} is working`,{kort:'Working'}),venter={...S,v:sfV('','Waiting for your answer'),av:true};
  if(S.spill)return{...S,v:sfV('','Close the game to send'),av:true};if(!K||K==='ser')return{...S,av:true};
  const stopp=(t,h)=>`<button class="sfu" data-do="acstopp"${h?` title="${h}"`:''}>${t}</button>`;
  // Det du sender mens den jobber, stiller seg i kø. Boblen i samtalen sier det, og har knappene.
  if(K==='sender')return{...S,v:{...(k==='vent'?venter.v:jobber),k:stopp('Stop')}};if(K==='ko')return{...S,v:acD.iGang?jobber:sfV(aySpinn,'Sending')};
  if(K==='skriv'||K==='bak')return{...S,v:sfForst(acId[0])};
  // Åpen i Codex, som tar meldingen selv. Den havner i den samme økta, også mens den jobber.
  if(K==='felles')return{...S,v:acD.iGang?jobber:sfForst(acId[0])};
  if(K==='vindu'||K==='annet'||K==='jobber'){if(k==='vent'&&K!=='jobber')return venter;
    if(K==='jobber'||acD.iGang||k==='jobb'&&(r?.stille??0)<10)return{...S,t:'Send to a copy',i:'copy',lik:true,kopi:true,spor:true,v:jobber};
    return{...S,t:'Send to a copy',i:'copy',kopi:true,v:K==='annet'?sfV(ic('logo-claude'),'In the Claude app',{kort:'In the app'}):x?sfV(ic('logo-codex'),'Already open in Codex',{kort:'In Codex'}):sfV(ic('logo-claude'),'Open in its window',{kort:'In a window'})}}
  return{...S,grunn:(K==='uten'&&x?'Codex wasn’t found on this PC.':ACNEI[K])||'MAYA couldn’t read this chat. Try again in a moment.',av:true,v:K==='borte'?sfV('','',{k:`<button class="sfu" data-do="ainy" data-id="${acId}">New chat here</button>`}):null};
}
const acUt=(r)=>acId[0]==='x'?acD?.kan==='uten'||acD?.kan==='borte'?'':`<button class="bt" data-do="accodex">${ic('arrow-up-right')}Open in Codex</button>`:acD?.kan==='vindu'?`<button class="bt" data-do="aivindu" data-id="${acId}">Go to the window</button>`:acD?.kan==='annet'?`<button class="bt" data-do="aisky" data-id="app">${ic('arrow-up-right')}Open the Claude app</button>`:'';
// En økt uten navn har begynnelsen av den første meldingen som tittel. Står den meldingen rett under, vises ikke tittelen også.
const acTitBoble=(r,S,venter)=>{const n=t=>String(t||'').replace(/\s+/g,' ').trim(),t=n(r?.tit).replace(/(…|\.{3})$/,'').trim(),m=S.length?S[0][0]==='m'?S[0][1]:'':venter;return!!t&&!acD?.flere&&n(m).startsWith(t)};
// Meldingene som ikke er lest ennå, står nederst i samtalen og bare der. Steer finnes når MAYA selv kjører økta. Er den åpen i Codex-appen, er det bare den som kan styre.
const acBoble=(t,em,k='')=>`<div class="acb ac-m acko"><small>You</small>${acTekst(t)}<em>${em}${k}</em></div>`,acVent=()=>`Queued until ${aiProg(acId)} is done`;
const acKoen=()=>(acD?.koe||[]).filter(x=>x.st!=='tilbake'&&!(x.st==='styres'&&acD.S.slice(-6).some(m=>m[0]==='m'&&acLik(m[1],x.tekst)))).map(x=>x.st==='styres'?acBoble(x.tekst,`${aiProg(acId)} reads it at its next step`):x.st!=='venter'?acBoble(x.tekst,'Sending…'):acBoble(x.tekst,acVent(),x.nr?`${x.styr?`<button class="bt liten" data-do="acstyr" data-id="${x.nr}">${ic('corner-down-right')}Steer</button>`:''}<button class="bt liten" data-do="acangre" data-id="${x.nr}">Cancel</button>`:'')).join('');
async function acKoGjor(nr,gjor){const id=acId,x=acD?.koe?.find(x=>x.nr===+nr),videre=fmNeste();if(!x)return;let s='feil';try{s=await desk.fs.writeFile('aikoe:',JSON.stringify({id,nr:+nr,gjor}))}catch{}
  if(gjor==='angre'&&s==='ok'){acTilbake(id,x.tekst);if(id===acId&&acD)acD.koe=acD.koe.filter(y=>y.nr!==x.nr)}else if(gjor==='styr'&&s==='ok')x.st='styres';else say(s==='borte'?'It was already sent.':s==='spill'?ACNEI.spill:gjor==='styr'?`${aiProg(id)} can’t take it right now, so it stays in the queue.`:'That didn’t work. Try again in a moment.');acTegn();if(s==='ok')videre($('acf'));acHent()}
const acBobler=(S,fra)=>S.map((m,i)=>{const[a,t,n,kuttet,b]=m,T=skIChat(t,acId);return`<div class="acb ac-${a}"${fra===undefined?'':` data-i="${fra+i}"`}>${siaKnapp(a,t,n,kuttet,fra)}${gttKnapp(a,n,fra)}<small>${a==='c'?aiProg(acId):'You'}${n?`<time>${aiNaarT(n)}</time>`:''}</small>${a==='c'&&fra===undefined?lsgTekst(m,T):acTekst(T)}${kuttet?'<em>The rest is in the chat.</em>':''}</div>${siaHtml(a,t,n,fra)}${b&&fra===undefined?sblHtml(b):''}${fra===undefined?gttHtml(S,i):''}`}).join('');
// Bytter bare det som er nytt i samtalen. Det som står der fra før, røres ikke, så en bred tabell du har rullet i, og det som har fokus, blir stående når neste svar kommer.
function acBytt(n,h){
  const t=document.createElement('template');t.innerHTML=h;const G=[...n.childNodes],N=[...t.content.childNodes];let i=0,a=G.length,b=N.length;
  while(i<a&&i<b&&G[i].isEqualNode(N[i]))i++;while(a>i&&b>i&&G[a-1].isEqualNode(N[b-1]))a--,b--;
  const foer=G[a]||null;for(const x of G.slice(i,a))x.remove();for(const x of N.slice(i,b))n.insertBefore(x,foer);
}
// Nederst i samtalen? Da følger den med når det kommer mer, og når feltet under vokser.
const acNede=R=>R.scrollHeight-R.scrollTop-R.clientHeight<60;
/* Meldingen du sender, løfter seg fra skrivefeltet og legger seg på plassen sin i samtalen (Mathias valgte A 2.1.2027, an-melding). */
// acLoftFra er plassen til feltet da det ble tømt. En kopi løftes over samtalen, for den klipper det som er utenfor seg selv, og boblen er skjult imens.
let acLoftFra=null,acLofter=null;
const acLoftBoble=()=>[...document.querySelectorAll('#aich .acr>.ac-m')].at(-1);
// Kommer svaret mens den løftes, er boblen tegnet på nytt. Da skjules den nye, så teksten aldri står to steder.
function acLoftVis(vis){const b=acLofter?.b;if(vis){b?.style.removeProperty('visibility');if(b&&!b.getAttribute('style'))b.removeAttribute('style')}else if(acLofter){acLofter.b=acLoftBoble();if(acLofter.b)acLofter.b.style.visibility='hidden'}}
function acLoft(e,R,y0,fra){
  const b=acLoftBoble(),p=b?.querySelector('p');if(!p||glRolig())return;acLofter?.k.remove();acLoftVis(true);
  const r=b.getBoundingClientRect(),q=p.getBoundingClientRect(),backgroundColor=getComputedStyle(b).backgroundColor,k=b.cloneNode(true),T={duration:290,easing:GLSTOR},d=R.scrollTop-y0;
  for(const x of k.querySelectorAll('[data-do]'))x.removeAttribute('data-do');k.inert=true;k.setAttribute('aria-hidden','true');k.classList.add('glut');k.style.cssText=`position:fixed;margin:0;z-index:5;left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;max-width:none;box-sizing:border-box`;
  e.insertBefore(k,e.lastChild);const min=acLofter={k,b};acLoftVis(false); // Den siste i panelet er teksten til skjermlesere.
  glSpill(k.querySelector('small'),[{opacity:0},{opacity:0,offset:.35},{opacity:1}],{duration:290,easing:'linear'});
  glSpill(k,[{transform:`translate(${fra.left+4-q.left}px,${fra.top+1-q.top}px)`,backgroundColor:'transparent'},{backgroundColor,offset:.45},{transform:'none',backgroundColor}],{...T,fill:'forwards'}).finished.finally(()=>{if(acLofter===min){acLoftVis(true);acLofter=null}k.remove()});
  // Det som sto der, gjør plass, og det under kommer når meldingen er på vei ned.
  if(d>1)for(const x of [...R.children].filter(x=>{const q=x.getBoundingClientRect();return x!==b&&q.bottom+d>0&&q.top<innerHeight}))glSpill(x,[{translate:`0 ${d}px`},{translate:'0 0'}],T);
  for(let x=b.nextElementSibling;x;x=x.nextElementSibling)glSpill(x,[{opacity:0},{opacity:0,offset:.5},{opacity:1}],{duration:290,easing:'linear'});
}
function acTegn(){
  const fra=acLoftFra,y0=fra&&document.querySelector('#aich .acr')?.scrollTop;acLoftFra=null;acLoftVis(true);acTegnNaa();if(acLofter&&!acLofter.k.isConnected)acLofter=null;
  if(fra?.id===acId&&$('aich'))acLoft($('aich'),$('aich').querySelector('.acr'),y0,fra.r);else acLoftVis(false);
}
function acTegnNaa(){
  let e=plEl('aich',acId);if(!acId){e?.remove();chfVis();return}const r=AINAA?.L.find(x=>x.id===acId);if(!e){e=document.createElement('aside');e.id='aich';e.tabIndex=-1;e.setAttribute('aria-label','Write to a chat');e.innerHTML='<header></header><div class="acr" style="overflow-anchor:none"></div><footer></footer><p class="skjul" role="status"></p>';document.body.append(e);acPlass();chfVis()}
  const Q=acSpor(acId),k=Q.length?'vent':acG.has(acId)||acD?.kan==='sender'||acId[0]==='x'&&acD?.iGang?'jobb':r?aiKol(r):'tur',D=(q,h)=>{const n=e.querySelector(q);if(n.acH===h)return false;const f=n.contains(document.activeElement)&&document.activeElement.dataset;n.acH=h;q==='.acr'?acBytt(n,h):n.innerHTML=h;if(f?.do&&!n.contains(document.activeElement))[...n.querySelectorAll('[data-do]')].find(x=>x.dataset.do===f.do&&x.dataset.id===f.id)?.focus({preventScroll:true});return true};
  const R=e.querySelector('.acr'),hoy=R.clientHeight,nede=!R.acH||acNede(R);
  D(':scope>header',`${ayHvem({id:acId})}${chpKnapp()}${r||k!=='tur'?ayPil(k):''}${acUt(r)}${cvdIkon()}${chfKnapp()}<button class="bt ikon" data-do="aclukk" aria-label="Close" title="Close">${ic('x')}</button>`);
  const steg=aiSamleSteg((r?.steg||[]).slice().reverse(),4).reverse(),S=acD?.S||[],sendt=acFor.get(acId)||'',venter=sendt&&!S.some(x=>x[0]==='m'&&acLik(x[1],sendt))?sendt:'';
  const ny=D('.acr',acFunn?csPanel():`${acD&&!acTitBoble(r,S,venter)?`<h2>${r?aiTit(r):'Chat'}</h2>`:''}${acD?.flere?`<button class="bt liten acmer" data-do="acalle">Show ${acD.flere} earlier</button>`:''}${ncFra(acId)}${ncBobler(S)}${cfeHtml(k)}${ovsHtml(k)}${vdsHtml(k)}${cvdSpor()}${k==='jobb'?steg.length?`<ol>${steg.map(([,,n])=>`<li>${ic('check')}<span class="el">${n}</span></li>`).join('')}</ol>`:'':''}${venter?acD?.kan==='ko'&&acD.iGang?acBoble(venter,acVent(),'<button class="bt liten" data-do="acstopp">Cancel</button>'):acBoble(venter,'Sending…'):''}
   ${Q.map(acBoks).join('')}${!Q.length&&k==='jobb'?`<p class="ays ay-jobb">${aySpinn}${ayLys(r?.naa?aiGjorNaa(r.naa):'Working')}</p>`:''}
   ${!Q.length&&k==='vent'?`<section class="aq"><b>${aiStatT(r,'vent')}</b><p class="aqm">${acHook==='av'?'It asks in its own window. MAYA can show the question here too, so you can say yes or no without going there.':'Read the question in the chat, and answer there.'}</p>${acHook==='av'?`<div class="aqk"><button class="bt" data-do="achook">See what that changes</button></div>`:''}</section>`:''}${acKoen()}`);
  if(ny&&acFunn)csMerk();
  const F=e.querySelector(':scope>footer'),f=cvdFot(acFot(r,k));
  if(!F.querySelector('#acf')){F.innerHTML=`<p class="er" id="acer" role="alert"></p>${sfHtml('acf','acsend','Your message')}`;$('acf').placeholder=`Write to ${aiProg(acId)}`;$('acf').value=acUtk.get(acId)||'';acHoyde();$('acf').focus({preventScroll:true})}
  $('acf').readOnly=acSend||cvdLaas();svdTegn();cvdTegn();cblTegn('acf');sfTegn('acf',{...f,av:acSend||cblVent(acId)||f.av||!(acUtk.get(acId)||'').trim()});if(!f.kopi)sfLukk();
  {const t=acFeil||f.grunn||'';if($('acer').textContent!==t)$('acer').textContent=t}
  // Feltet tar av plassen til samtalen, så det rulles ned først når det står der. Ellers lå slutten av svaret bak feltet, og svaret ble aldri regnet som lest.
  if(!acFunn){if(nede&&(ny||R.clientHeight!==hoy))R.scrollTop=R.scrollHeight;aiSettLest(acId,S,nede)}
  nwtTegn(e);vdsEtter();siaEtter();sblEtter();acMerk();acSiSvar(e,S,k,Q);
}
// En skjermleser får vite at svaret er kommet, eller at noe venter på deg, mens du står i feltet. Bare det nye, aldri det som sto der da du åpnet samtalen.
function acSiSvar(e,S,k,Q){
  if(!acD||acD.kan==='ser'||acFunn)return;const c=S.findLast(x=>x[0]==='c'),v=[c?`${c[2]}|${c[1].length}`:'',Q.map(q=>q.nr).join()],f=e.acSagt;if(k==='jobb'&&f&&v[1]===f[1])return;e.acSagt=v;if(!f)return;
  const t=v[1]&&v[1]!==f[1]?`${aiProg(acId)} needs your answer`:v[0]!==f[0]&&c?`${aiProg(acId)} answered. ${c[1].replace(/[*`#]/g,'').replace(/\s+/g,' ').slice(0,300)}`:'';if(t)e.lastChild.textContent=t;
}
// Vokser feltet, blir det du leser i samtalen, stående: ved bunnen like langt fra den, ellers på samme sted.
const acIgjen=R=>R.scrollHeight-R.scrollTop-R.clientHeight,acHoyde=()=>{const R=document.querySelector('#aich .acr'),y=R?.scrollTop,d=R?acIgjen(R):0;sfHoyde('acf',200);if(R)R.scrollTop=d<60?R.scrollHeight-R.clientHeight-d:y},acSporr=()=>sfSporr('acf',`${aiProg(acId)} is still working`,'A copy can change the same files at the same time.','Send to a copy','ackopi');
// Panelet dekker høyre side av siden, fra toppen av den til bunnen.
function acPlass(){for(const e of document.querySelectorAll('#aich,#npp,#nyo,#skp,#ltp,#sxcp'))acPlassen(e)}
function acPlassen(e){const fast=e.classList.contains('chfast'),m=$('main').getBoundingClientRect(),t=Math.max(0,m.top),b=Math.min(innerHeight,m.bottom);Object.assign(e.style,{top:t+'px',height:b-t+'px',right:Math.max(0,document.documentElement.clientWidth-m.right-(fast?CHFB-16:0))+'px',width:fast?CHFB-16+'px':Math.min({aich:1100,sxcp:1100,skp:skBred()?1100:720}[e.id]||480,m.width<760?m.width:m.width-96)+'px'})}
// rad: du trykket på en samtale i listen. Siden bak er da den samme som før, og tegnes bare når et annet panel eller listen over faste jobber skal bort.
function acApne(id,rad){if(!own)return;const lik=rad===true&&!ayPanel&&!plApent('#npp,#nyo,#skp,#ltp,#sxcp');if(page!=='ai'&&!chfPaa())location.hash='ai';nyLukk();npLukk();skLukkAlt();LT.lukk();if(acId!==id){acD=acHusk.has(id)?{kan:'ser',S:acHusk.get(id),spor:[]}:null;acFeil='';plEl('aich')?.remove()}if(acFunn)csSiste();acId=id;ayPanel=false;acTegn();if(page==='ai'&&!lik)ayzGli(draw);($('acf')||$('aich')).focus({preventScroll:true});acSist=0;acHenter=false;acHent()}
// Står den fast, er det bare krysset som lukker den.
function acLukk(kryss){const id=acId;if(!id||chfStaar()&&kryss!==true)return;acId='';acD=null;acFeil='';acFunn=null;acTegn();[...document.querySelectorAll('[data-do=acapne],[data-do=csapne]')].find(b=>b.dataset.id===id)?.focus({preventScroll:true})}
/* ---------- Å slå det på i Claude Code ---------- */
// Du ser nøyaktig hva som legges til, og hvor, før noe skrives.
// Alle dialoger deler samme element. Innholdet og siden må fortsatt være de samme når svaret kommer.
let acHookNr=0;
function acHookHer(){
  const nr=++acHookNr,id=acId,side=page,adresse=location.hash,d=$('dlg'),innhold=d.firstChild,aapen=d.open;
  return ()=>nr===acHookNr&&id===acId&&side===page&&adresse===location.hash&&d===$('dlg')&&d.open===aapen&&d.firstChild===innhold
}
async function acHookVindu(){
  const her=acHookHer();let h;try{h=await acLes('aihook')}catch{h={st:'feil'}}if(!her())return;acHook=h.st;const paa=h.st==='paa';
  $('dlg').innerHTML=`<div class="f ach"><h2>${paa?'MAYA answers for you to press':'Answer Claude Code from MAYA'}</h2>${h.st==='feil'?`<p class="m">MAYA couldn’t read the settings file of Claude Code, so it won’t change it. Fix the file first, and try again.</p>${h.fil?`<pre>${esc(h.fil)}</pre>`:''}`:`<p class="m">${paa?'Claude Code asks MAYA too when it needs a yes. This stands in its settings:':'When Claude Code needs a yes, it asks in its window. With this, it asks MAYA at the same time. MAYA shows you the whole question, and only your own press on Allow once or Deny is an answer. The first answer counts, in MAYA or in the window. MAYA only says yes by itself to a command you have chosen Always for.'}</p><p class="m">${paa?'':'This is added to '}<b>${esc(h.fil)}</b>${paa?'':'. Nothing else in the file changes, and MAYA keeps a copy of it next to it.'}</p><pre tabindex="0">${esc(h.tekst)}</pre>${h.av?'<p class="m">Your Claude Code has all hooks turned off, so it won’t ask MAYA until you turn them on.</p>':''}<p class="m">${paa?'':'It works in chats you start from now on. When MAYA is closed, Claude Code asks in its window as usual.'}</p>`}<p class="er" id="ache" role="alert"></p>${h.st==='av'||paa?`<div class="end"><button class="bt" data-do="close" autofocus>${paa?'Cancel':'Not now'}</button>${paa?'<button class="bt" data-do="achookav">Take it out</button>':'<button class="bt bk" data-do="achookpaa">Add it</button>'}</div>`:''}${kryss}</div>`;if(!$('dlg').open)$('dlg').showModal();
}
async function acHookSett(v){const her=acHookHer();let s='feil';try{s=await desk.fs.writeFile('aihook:',v)}catch{}if(!her())return;if(s!=='ok'){const e=$('ache');if(e)e.textContent='Nothing was changed. The file may be open in another program.';return}acHook=v==='1'?'paa':'av';$('dlg').close();say(v==='1'?'New chats in Claude Code ask you here too.':'Claude Code only asks in its own window again.');acTegn();if(page==='innstillinger')draw()}
const aiKolId=id=>{const r=AINAA?.L.find(x=>x.id===id);return r?aiKol(r):'tur'};
const ACDO={acalle:()=>{acAlle=acId;const R=document.querySelector('#aich .acr'),h=R.scrollHeight;acHenter=false;acHent().then(()=>{R.scrollTop+=R.scrollHeight-h})},acsak:v=>{const[r,n]=v.split('#');skApne(n,r)},accodex:async()=>{let s='feil';try{s=await desk.fs.readFile(`aiokt:${acId}|app`)}catch{}say(s==='ok'?'Opening it in Codex.':s==='borte'?'The log of this chat is gone.':'Windows didn’t find the Codex app.')},acapne:id=>acApne(id,true),aclukk:()=>acLukk(true),acsend:()=>acSendt(),acstyr:n=>acKoGjor(n,'styr'),acangre:n=>acKoGjor(n,'angre'),ackopi:()=>acSendt(true),acja:v=>acSvar(v,true),acnei:v=>acSvar(v,false),achook:acHookVindu,achookpaa:()=>acHookSett('1'),achookav:()=>acHookSett('0'),acstopp:async()=>{let s='';try{s=await desk.fs.writeFile('aistoppsend:',acId)}catch{}if(s!=='ok'&&s!=='borte')say('Couldn’t stop it. Try again.');acHent()}};
// Samtalen kan være lang, så den tegnes på nytt bare når Send-knappen må skifte, ikke for hver bokstav.
document.addEventListener('input',e=>{if(e.target.id!=='acf')return;const foer=!!(acUtk.get(acId)||'').trim(),naa=!!e.target.value.trim();acUtk.set(acId,e.target.value);acHoyde();if(foer!==naa)acTegn()});
document.addEventListener('keydown',e=>{if(!acId||$('dlg').open||$('smeny')||!e.target.closest?.('#aich'))return;if(e.key==='Escape'){if(e.target.closest('.siakort,.vds,.gttb')||cvdHer()&&e.target.closest('footer'))return;e.preventDefault();e.stopImmediatePropagation();acLukk()}else if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing&&e.target.id==='acf'){e.preventDefault();if(!e.repeat)acSendt()}},true);
addEventListener('resize',()=>acPlass());addEventListener('hashchange',()=>{if(!/^#ai(\/|$)/.test(location.hash))acLukk()});
