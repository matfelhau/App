/* Start en chat senere, bytt AI når grensen er brukt opp, og si fra når to chatter endrer den samme filen (Mathias sa ja 2.1.2027). Settes inn foran start.js av build.py.
   Det som venter, ligger i programmet (ventestart.js). Alt her begynner med et trykk. */
// AVT er listen fra programmet: {nr, h: 'ny'|'send', k: 'c'|'x', id, w, tekst, e: chatten den venter på, kl: når, st, f, i: på vei ut, g: når kvoten prøves igjen}
let AVT=[],avtOpptatt=false;
const avtId=/^[cx][0-9a-f]{12}$/;
function avtTa(o){AVT=(Array.isArray(o.V)?o.V:[]).filter(v=>v&&Number.isSafeInteger(v.nr)&&(v.k==='c'||v.k==='x')&&typeof v.tekst==='string'&&(avtId.test(v.e)||agTid(v.kl))&&(v.h==='ny'||v.h==='send'&&avtId.test(v.id))).slice(0,10);skfFraVent(o.V)}
const avtGjor=async o=>{try{return await desk.fs.writeFile('aivent:',JSON.stringify(o))}catch{return'feil'}},avtHent=()=>{acSporK=++acKall;acHenter=false;return acHent()};
const avtRad=id=>AINAA?.L.find(r=>r.id===id),avtTit=id=>{const r=avtRad(id);return r?`“${aiTit(r)}”`:'another chat'},avtStor=t=>t[0].toUpperCase()+t.slice(1);
// «21:30» i dag, ellers med dagen foran.
const avtKl=t=>agNaar(t).replace(/^today /,'');
const avtVed=t=>{const s=avtKl(t);return/^\d\d:/.test(s)?'at '+s:/^\d/.test(s)?'on '+s:s};
const AVTFEIL=(v,n=aiProg(v.k))=>({flyttet:'The folder of this project has been moved',uten:`${n} wasn’t found on this PC`,vindu:'The chat is open somewhere else',annet:'The chat belongs to another app',borte:'The log of this chat is gone',full:'Too many messages are waiting in this chat'})[v.f]||`${n} didn’t start`;
// Hva raden sier. Andre verdi er sant når den ikke kommer videre uten deg.
function avtSier(v){
  const x=v.e?avtTit(v.a||v.e):'',gaar=v.h==='ny'?'starts':'continues';
  if(v.i)return[v.h==='ny'?'Starting now':'Continuing now',false];if(v.st==='nei')return[AVTFEIL(v),true];if(v.st==='sent')return[`MAYA was closed ${avtVed(v.kl)}`,true];
  if(v.st==='spor')return[`Waits, because ${x} has a question for you`,true];if(v.st==='feil')return[`Waits, because ${x} stopped before it was done`,true];if(v.st==='borte')return['The chat it waited for is gone',true];
  if(v.st==='grense'){const t=avtTomTil(v.k);return[`Waits until the ${AGN[v.k]} limit resets${t?` ${avtVed(t)}`:''}`,false]}
  return[avtStor(v.E?`${gaar} when the others are done`:v.e?`${gaar} after ${x}`:`${gaar} ${avtVed(v.kl)}`),false];
}
const avtNavn=v=>{if(v.h==='send'&&avtRad(v.id))return aiTit(avtRad(v.id));const t=v.tekst.trim().split('\n')[0].slice(0,140);return nevnerSkjult(t)?'A new chat':esc(t)};
function avtEn(v){
  const[t,held]=avtSier(v),kl=!v.e&&!held;
  return`<li class="aprc avtr" data-ay="v${v.nr}"><div>${ayLogo(v.k)}<span><b>${avtNavn(v)}</b><small>${v.i?aySpinn:ic(kl||v.st==='grense'?'clock':held?'triangle-alert':'hourglass')}<span>${aiNavn(v.w)}, ${t.startsWith('MAYA')||/^(Claude|Codex|“)/.test(t)?t:lav0(t)}</span></small></span></div>${held?`<button class="bt" data-do="vntnaa" data-id="${v.nr}">${v.h!=='ny'?'Continue now':v.E&&v.st!=='nei'?'Start anyway':'Start now'}</button>`:''}${v.i?'':`<button class="bt ikon avtx" data-do="vntbort" data-id="${v.nr}" aria-label="Don’t ${v.h==='ny'?'start':'continue'} ${avtNavn(v)}" title="Remove">${ic('x')}</button>`}</li>`;
}
// En del av en oppgave som ikke kommer videre uten deg, står under Your turn der det finnes.
const avtDeg=(w=null)=>AVT.filter(v=>v.E&&(w===null||v.w===w)&&!v.i&&avtSier(v)[1]);
const avtHtml=(w=null,uten=[])=>{const L=AVT.filter(v=>(w===null||v.w===w)&&!uten.includes(v));return L.length?`<section class="aprgr avtl"><h2>Starts later<span>${L.length}</span></h2><ul>${L.map(avtEn).join('')}</ul></section>`:''};
const avtTegn=()=>{if(page==='ai')draw();if(NY)nyTegn()};
async function avtBort(nr){
  const s=await avtGjor({gjor:'bort',nr:+nr});if(s==='feil')return say('Couldn’t remove it. Try again.');AVT=AVT.filter(v=>v.nr!==+nr);avtTegn();avtHent();
  if(s==='ok'){undone=async()=>{if(await avtGjor({gjor:'angre',nr:+nr})!=='ok')say('Couldn’t bring it back.');avtHent()};say('Removed. It won’t start.',true)}
}
async function avtNaa(nr){if(avtOpptatt)return;if(playing())return void say('MAYA doesn’t start anything while a game is in front.');avtOpptatt=true;const s=await avtGjor({gjor:'naa',nr:+nr});avtOpptatt=false;if(s!=='ok')say(s==='spill'?'MAYA doesn’t start anything while a game is in front.':'Couldn’t start it. Try again.');avtHent()}
/* ---------- When i New chat ---------- */
// NY.naar: '' nå, 'etter' eller 'kl'. NY.etter er chatten den venter på, og NY.tid er «21:30».
const avtJobber=()=>(AINAA?.L||[]).filter(r=>aiKol(r)==='jobb'&&!ayFast(r)).sort((a,b)=>b.e-a.e);
const avtTid=t=>{const m=/^(\d\d):(\d\d)$/.exec(t||'');if(!m)return 0;const d=new Date;d.setHours(+m[1],+m[2],0,0);if(+d<=Date.now())d.setDate(d.getDate()+1);return+d};
function avtNaar(){
  if(NY.k==='b')return'';const J=avtJobber(),ingen=!J.length&&!NY.etter,v=NY.naar||'';if(v==='etter'&&!NY.etter&&J[0])NY.etter=J[0].id;
  // Den du valgte, blir stående selv om den ble ferdig i mellomtiden.
  const L=NY.etter&&!J.some(r=>r.id===NY.etter)&&avtRad(NY.etter)?[avtRad(NY.etter),...J]:J;
  return`<section class="avtn"><h3>When</h3><div class="ss" role="group" aria-label="When">${[['','Now'],['etter','After another chat'],['kl','At a time']].map(([k,t])=>`<button data-do="vntnaar" data-id="${k}" aria-pressed="${v===k}"${k==='etter'&&ingen?' disabled title="No chat is working now"':''}>${t}</button>`).join('')}</div>${v==='etter'?`<div class="avtj" role="group" aria-label="Start after">${L.slice(0,6).map(r=>`<button data-do="vntvelg" data-id="${r.id}" aria-pressed="${r.id===NY.etter}">${ayLogo(r.id)}<span><b class="el">${aiTit(r)}</b><small class="el">${aiNavn(aiW2(r.id))}</small></span>${r.id===NY.etter?ic('check'):''}</button>`).join('')}</div>`:v==='kl'?`<label class="avtk"><input type="time" class="in" id="avtt" value="${esc(NY.tid||'')}" aria-label="Start at"><span id="avtd">${avtDag()}</span></label>`:''}</section>`;
}
const avtDag=()=>{const t=avtTid(NY?.tid);return!t?'':-until(key(t))===0?'Today':'Tomorrow'};
const avtKnapp=()=>!NY||NY.k==='b'||!NY.naar?null:NY.naar==='etter'?{t:'Start after',i:'clock',av:!NY.etter}:{t:avtTid(NY.tid)?`Start at ${NY.tid}`:'Start',i:'clock',av:!avtTid(NY.tid)};
// Et forslag til tid: når kvoten er tilbake hvis den er brukt opp, ellers neste hele time.
const avtForslag=k=>{const t=avtTomTil(k),d=new Date(t?Math.ceil((t+6e4)/6e4)*6e4:Date.now()+36e5);if(!t)d.setMinutes(0);return klok(+d)};
async function avtSend(N,t,b=[]){
  const kl=N.naar==='kl'?avtTid(N.tid):0,A=flrAlle(N);let s='ok',n=0;const sk=N.sak&&!N.sakmed?A.find(x=>x.w===N.sak.w)||A[0]:null;for(const x of A){s=await avtGjor({gjor:'ny',k:N.k,fra:x.fra,w:x.w,tekst:t,...(b.length?{b}:{}),...(x===sk?{sak:skfK(N.sak.r,N.sak.nr)}:{}),...(kl?{kl}:{e:N.etter})});if(s!=='ok')break;n++;if(x===sk)N.sakmed=true}N.sender=false;const de=A.length>1?'They start':'It starts';
  if(s==='ok'){CBL.delete('ny');if(NY===N){nyLevert(N);nyTegn()}say(kl?`${de} ${avtVed(kl)}.`:`${de} when the other chat is done.`);avtHent();return}
  if(n){const R=A.slice(n);N.fra=R[0].fra;N.w=R[0].w;N.fler=R.slice(1);avtHent()}N.feil=s==='full'?'Ten chats are waiting already. Remove one first.':s==='flyttet'||s==='uten'?nyFeil(s,N.k):'MAYA couldn’t save it. Try again.';if(NY===N)nyTegn();
}
/* ---------- Grensen er brukt opp ---------- */
const avtTomTil=k=>Math.max(0,...agVindu(k).filter(v=>!v[3]&&agIgjen(v)<=0).map(v=>v[2]||0));
// Sier ikke loggen det selv, må chatten ha stanset uten et svar mens det ikke var noe igjen av kvoten.
const avtGr=r=>!!r&&own&&!demo&&!ayFast(r)&&['stopp','tur'].includes(aiKol(r))&&(r.gr===true||aiKol(r)==='stopp'&&!r.brutt&&r.state!=='stopped'&&!aiBrutt(r)&&r.aapen!=='lukket'&&nyTom(r.id[0])&&Date.now()-r.e<18e6);
const avtPaaVei=r=>AVT.some(v=>v.h==='send'&&v.id===r.id&&(!v.st||v.st==='grense'));
const avtAnnen=k=>{const a=k==='c'?'x':'c';return nyFinnes(a)&&!nyTom(a)?a:''};
function avtBytt(r){
  const k=r.id[0],a=avtAnnen(k),t=avtTomTil(k);
  return`<div class="avtb"><button class="bt" data-do="vntvidere" data-id="${r.id}">${t?`Continue ${avtVed(t)}`:'Continue'}</button>${a?`<button class="bt bk" data-do="vntbytt" data-id="${r.id}">Let ${AGN[a]} finish it</button>`:''}</div>`;
}
const avtGrT=r=>avtTomTil(r.id[0])?`the ${AGN[r.id[0]]} limit is used up`:`it stopped at the ${AGN[r.id[0]]} limit`;
async function avtVidere(id){
  if(avtOpptatt)return;const t=avtTomTil(id[0]);if(!t&&playing())return void say(ACNEI.spill);avtOpptatt=true;const s=await avtGjor({gjor:'send',id,w:aiW2(id)||'',tekst:'Continue',kl:t?t+6e4:Date.now()});avtOpptatt=false;
  if(s!=='ok')return say(s==='full'?'Ten chats are waiting already. Remove one first.':'Couldn’t save it. Try again.');await avtHent();say(t?`It continues ${avtVed(t)}.`:'Told it to continue.');if(page==='ai')draw();
}
// Den andre AI-en får oppgaven og filene i feltet. Ingenting starter før du trykker Start.
async function avtOver(id){
  const a=avtAnnen(id[0]);if(!a||avtOpptatt)return;if(playing())return void say(ACNEI.spill);avtOpptatt=true;let d=null;try{d=await acLes('aichat',id)}catch{}avtOpptatt=false;
  const M=(Array.isArray(d?.S)?d.S:[]).filter(m=>m[0]==='m'&&typeof m[1]==='string'&&m[1].trim()&&!/^continue\.?$/i.test(m[1].trim())),E=(Array.isArray(d?.E)?d.E:[]).map(f=>f?.[1]||f?.[0]).filter(f=>typeof f==='string').slice(0,20),opp=M.at(-1)?.[1].trim().slice(0,6e3);
  if(!opp)return say('MAYA couldn’t read the task in that chat. Open it and copy the task.');
  await nyApne(id);if(!NY)return;if(nyFinnes(a))NY.k=a;nyTegn();const f=$('nyf'),t=`${aiProg(id)} stopped because its limit was used up. Look at what is already done, and finish it.\n\nThe task was:\n${opp}${E.length?`\n\nFiles it has changed:\n${E.map(x=>'- '+x).join('\n')}`:''}`;
  f.value=f.value.trim()?f.value.trim()+'\n\n'+t:t;f.dispatchEvent(new Event('input',{bubbles:true}));f.focus();
}
/* ---------- To chatter endrer den samme filen ---------- */
// r.dob er [[id-en til den andre, filnavnet]] fra core.js. Hver chat står i høyst ett par, og de to står rett under hverandre.
function avtPar(L){
  const ut=[],tatt=new Set,M=new Map(L.map(x=>[x[1]?.id,x]));
  for(const x of L){const r=x[1];if(!r){ut.push(x);continue}if(tatt.has(r.id))continue;tatt.add(r.id);ut.push(x);const D=Array.isArray(r.dob)?r.dob.filter(d=>M.has(d[0])&&!tatt.has(d[0])&&typeof d[1]==='string'):[];if(!D.length)continue;const b=D[0][0],F=[...new Set(D.filter(d=>d[0]===b).map(d=>d[1]))];tatt.add(b);ut.push([{avt:[r.id,b,F]}],M.get(b))}
  return ut;
}
// Den som begynte sist, er den som venter. MAYA kan bare stoppe en chat den kjører selv.
const avtSist=(a,b)=>[a,b].filter(id=>acG.has(id)&&avtRad(id)).sort((x,y)=>(avtRad(y).skrev||avtRad(y).s)-(avtRad(x).skrev||avtRad(x).s))[0]||'';
const avtDob=([a,b,F])=>{const f=nevnerSkjult(F[0])?'the same file':`<b>${esc(F[0])}</b>`,s=avtSist(a,b);return`<li class="avtd" data-ay="d${a}" role="note">${ic('triangle-alert')}<span>Both are changing ${f}${F.length>1?` and ${F.length-1} more`:''}</span>${s?`<button class="bt" data-do="vntstopp" data-id="${s}|${s===a?b:a}" title="${esc(aiTitRen(s))} waits">Let one wait</button>`:''}</li>`};
const aiTitRen=id=>{const e=document.createElement('i');e.innerHTML=aiTit(avtRad(id));return e.textContent};
async function avtStopp(par){
  const[id,e]=par.split('|');if(avtOpptatt||acKlikk>1||!acG.has(id))return;if(playing())return void say(ACNEI.spill);avtOpptatt=true;const navn=aiTitRen(id);
  // Meldingen legges klar først, så den aldri blir stående stoppet uten å gå videre.
  let s=await avtGjor({gjor:'send',id,w:aiW2(id)||'',tekst:'Continue',e});if(s==='ok'){try{s=await desk.fs.writeFile('aistoppsend:',id)}catch{s='feil'}if(s!=='ok'){await avtHent();const v=AVT.find(v=>v.h==='send'&&v.id===id);if(v)await avtGjor({gjor:'bort',nr:v.nr})}}
  avtOpptatt=false;say(s==='ok'?`“${navn}” waits until the other one is done.`:s==='borte'?'It was done already.':'Couldn’t stop it. Try again.');avtHent();
}
document.addEventListener('input',e=>{if(e.target.id!=='avtt'||!NY)return;NY.tid=e.target.value;$('avtd').textContent=avtDag();nyTegn()});
const AVTDO={vntnaa:avtNaa,vntbort:avtBort,vntvidere:avtVidere,vntbytt:avtOver,vntstopp:avtStopp,vntvelg:id=>{if(NY&&!NY.sender){NY.etter=id;nyTegn()}},vntnaar:k=>{if(!NY||NY.sender)return;NY.naar=k;NY.feil='';if(k==='kl'&&!NY.tid)NY.tid=avtForslag(NY.k);nyTegn()}};
