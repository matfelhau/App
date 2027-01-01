/* Fortsett en økt i Claude Code eller Codex, og beskjeden når en økt har stoppet. Settes inn foran start.js av build.py. */
// Siden kjenner bare id-en økta har i listen (c eller x, og de tolv siste tegnene). Hele id-en og mappen leser core.js selv, og de kommer aldri hit.
// store.aistille=[prosjekter det ikke skal sies fra om]. store.aistopp=[{id, w: prosjektet, t: når, m: minutter, sp: under et spill}] er øktene i raden under bjella, nyeste først.
const AISTOPPET=3e5,AIFERSK=18e5,AIMINST=3,aiProg=id=>id[0]==='x'?'Codex':'Claude Code',aiW=w=>aprNavn(w);
let aiMelding=null,aiSettRad=false;const aiSagt=new Map;let aiSpurt0=0,aiVaaken=0; // når økta sist skrev. De som er for gamle til å meldes, glemmes.
// Det kan bare ta en stund å åpne vinduet første gang, så et nytt trykk imens gjør ingenting.
let aiVent=false;
async function aiGjor(id,hva,velg){
  if(aiVent||!own)return;aiVent=true;let s='feil';try{s=await desk.fs.readFile(`aiokt:${id}|${hva}${velg?'|velg':''}`)}catch{}aiVent=false;aiMelding=null;
  const w=aiAlleOkter().find(o=>o.id===id)?.w||'';
  if(s==='ok'&&(hva==='husk'||hva==='glem')){ideMapT=0;await ideMapper();if(hva==='husk'){undone=()=>{aiGjor(id,'glem')};say(`MAYA uses that folder for ${aiW(w)} from now on.`,true)}}
  else if(s==='ok'){if(hva!=='mappe')say(hva.startsWith('ny')?`Opening a new chat in ${velg?'the folder':aiW(w)}.`:`Opening the chat in ${velg?'the folder':aiW(w)}.`)}
  else if(s==='opptatt')say('This chat is still working, or it stopped less than two minutes ago.');
  else if(s!=='avbrutt'){aiMelding={id,hva,s,w};if(page!=='ai')AIDO.ais()}
  if(page==='ai')draw();
}
// Programmet husker mappen til hver økt, for loggen er borte etter omtrent en måned. Id-ene sendes når det er kommet nye, og ikke mens du spiller. Økter fra før du slettet alt, er ikke med.
let aiSendt='';
function aiHusk(){if(!own||!loaded||playing())return;const t=ais.filter(x=>x.t>=(store.fra||0)).map(x=>x.a+x.id).filter(x=>/^[cx][0-9a-f]{12}$/.test(x)).slice(0,400).sort().join();if(!t||t===aiSendt)return;aiSendt=t;skall('aimapper',t)}
const aiAlleOkter=()=>aiOkter(Math.max(0,aiAlder()),0);
// Hva som mangler, over øktene i prosjektet det gjelder.
function aiMangler(L){
  const f=aiMelding;if(!f||!L.some(o=>o.id===f.id))return'';const andre=L.find(o=>o.id!==f.id&&o.id[0]===f.id[0]&&Date.now()-o.e<12096e5),P=aiProg(/^ny[cx]$/.test(f.hva)?f.hva[2]:f.id);
  const[i,t,k,c]=f.s==='flyttet'?['folder-x',`Can’t find the folder for ${esc(aiW(f.w))}. It may have been moved.`,`<button class="bt" data-do="aivelg">Choose the folder</button>`,'or']:f.s.startsWith('borte')?['terminal',`${P} has deleted its log of this chat, so it can’t be opened again.`,andre||f.s==='bortemappe'?`<button class="bt" data-do="ainy" data-id="${f.s==='bortemappe'?f.id:andre.id}">New chat here</button>`:'','bl']:f.s==='uten'?['download',`${P} wasn’t found on this PC.`,`<a class="bt" href="${f.id[0]==='x'?'https://learn.chatgpt.com/docs/codex/cli':'https://code.claude.com/docs/en/setup'}" target="_blank" rel="noopener">${ic('arrow-up-right')}How to install it</a>`,'or']:['triangle-alert','Windows couldn’t open it. Try again in a moment.','','or'];
  return`<div class="aimg ${c}" role="status">${ic(i)}<span>${t}</span>${k}<button class="bt liten ikon" data-do="ailukk" aria-label="Close" title="Close">${ic('x')}</button></div>`;
}
const aiKnapp=o=>own?`<button class="bt ikon aimr" data-do="aimer" data-id="${o.id}" aria-haspopup="menu" aria-label="More for this chat" title="More for this chat">${ic('ellipsis')}</button>`:'';
function aiMeny(id){
  const o=aiAlleOkter().find(o=>o.id===id);if(!o)return;const W=aiW(o.w),st=(store.aistille||[]).includes(o.w||''),opp=aiNaa(o),r=document.querySelector(`[data-do=aimer][data-id="${CSS.escape(id)}"]`)?.getBoundingClientRect();
  meny([['message-circle',opp?'Open this chat':'Continue this chat',()=>acApne(id)],['plus',o.w?`New chat in ${W}`:'New chat here',()=>nyApne(id)],['terminal','Continue in a window',()=>aiGjor(id,'fortsett'),opp?{av:'It is still working'}:{}],['folder-open','Open the folder',()=>aiGjor(id,'mappe')],...aiPauseValg(id),...aiVekkValg(id),
    ...(o.w!==null&&vValg('ai').m||vValg('aispor').m||vValg('aispor').w?[null,[st?'bell':'bell-off',st?`Notifications from ${W}`:`No notifications from ${W}`,()=>AIFDO.aistille(o.w||'')]]:[])],(r?.right??innerWidth)-250,(r?.bottom??80)+6);
}
/* ---------- Beskjeden når en økt har stoppet ---------- */
// Hvor lenge økta jobbet før den stoppet: det siste sammenhengende stykket, også over midnatt.
function aiSiste(id,t){
  let k=key(t),L=store.days[k]?.akt?.[id],m=0;if(!L?.length)return 0;m=L.at(-1)-L.at(-2);
  if(L.length===2&&L[0]<2){k=key(+from(k)-36e5);L=store.days[k]?.akt?.[id];if(L?.length&&L.at(-1)>86390)m+=L.at(-1)-L.at(-2)}return m/60;
}
// Kalles hver gang listen over økter kommer. MAYA ser bare at loggen har stått stille i fem minutter, så ordet er «stopped», ikke «finished».
// Listen kommer hvert halve minutt. Er det lenge siden sist, har PC-en sovet, og da får øktene fem minutter på seg til å skrive igjen.
// Hva det er sagt fra om, ligger også i varselMinne, så en omstart ikke gir det samme varselet en gang til.
function aiSjekk(nå=Date.now()){
  if(aiSpurt0&&Math.abs(nå-aiSpurt0)>18e4)aiVaaken=nå;aiSpurt0=nå;const hviler=aiVaaken&&Math.abs(nå-aiVaaken)<AISTOPPET;if(!aiSagt.size)for(const[k,t]of Object.entries(obj2(store.varselMinne?.ai)))if(Number.isFinite(t))aiSagt.set(k,t);
  const L=Array.isArray(store.aistopp)?store.aistopp:[],igjen=L.filter(s=>!ais.some(x=>x.a+x.id===s.id&&x.t>s.t));let N=[];for(const[k,t]of aiSagt)if(nå-t>AIFERSK)aiSagt.delete(k);
  for(const x of ais){
    const id=x.a+x.id,q=nå-x.t,nr=id+x.t;if(hviler||q<AISTOPPET||q>AIFERSK||aiSagt.has(nr)||auHar(id)||L.some(s=>s.id===id&&s.t===x.t)||x.t<(store.fra||0))continue;const m=aiSiste(id,x.t);aiSagt.set(nr,x.t);
    if(m<AIMINST||aiStille(id,x.t)||(store.aistille||[]).includes(aiS(x.w||'')))continue;N.push({id,w:aiS(x.w||''),t:x.t,m:Math.round(m),...(playing()?{sp:1}:{})})}
  if(N.length)store.varselMinne={...store.varselMinne,ai:Object.fromEntries(aiSagt)};
  if(!N.length){if(igjen.length<L.length)aiRad(igjen);return}
  // Raden er lest fra start, for at en økt er ferdig, skal ikke mase. Den begynner på nytt når du har hatt listen åpen. Ellers samles øktene i den samme raden.
  const ulest=!aiSettRad&&(store.varsler||[]).some(v=>v.id==='ai');aiSettRad=false;aiRad([...N,...(ulest?igjen:[])].sort((a,b)=>b.t-a.t).slice(0,20),1);
}
function aiRad(L,ny,angret){
  const før=(store.varsler||[]).find(v=>v.id==='ai')||angret;store.aistopp=L.length?L:undefined;dirty=true;varselBorte(id=>id==='ai');if(!L.length||!ny&&!før)return;
  const P=[...new Set(L.map(s=>aiW(aiS(s.w))))],K=[...new Set(L.map(s=>aiProg(s.id)))],n=K.length>1?'AI':K[0],sp=L.every(s=>s.sp),ko=S=>S.length>3?[...S.slice(0,2),`${S.length-2} more`]:S;
  const T=sp?`${n==='AI'?'Your AI chats':n} stopped while you played`:L.length>1?`${L.length} ${n} chats have stopped`:`${n} has stopped`;
  varsle('ai',{id:'ai',T,s:sp?ramse(ko(L.map(s=>`${aiW(aiS(s.w))} at ${klok(s.t)}`))):L.length>1?ramse(ko(P)):`${aiW(aiS(L[0].w))}, worked for ${dur(L[0].m)}`,n:n==='Codex'?'ChatGPT':'Claude',k:L.length>1?['Show them','aivis']:['Continue','aifort'],stille:true,lest:true});
  if(!ny){const v=(store.varsler||[]).find(v=>v.id==='ai');if(v){v.at=før.at;v.l=før.l;store.varsler=[...store.varsler].sort((a,b)=>b.at-a.at);tegnVarsler()}}
}
const aiVis=()=>{const s=store.aistopp?.[0];AIDO.ais();if(s){aiFane='aipro';aiValgt=aiVId(aiS(s.w));draw()}};
const aiFort=()=>{const s=store.aistopp?.[0];if(s)acApne(s.id)};
const AIFDO={aimer:aiMeny,aihusk:id=>aiGjor(id,'husk',1),aivelg:()=>{const f=aiMelding;if(f)aiGjor(f.id,f.hva,1)},ailukk:()=>{aiMelding=null;draw()},
  aimappe:()=>{const s=store.aistopp?.[0];vLukk();if(s)aiGjor(s.id,'mappe')},
  aistille:w=>{const L=store.aistille||[],på=!L.includes(w),før=store.aistille,stoppet=på?(store.aistopp||[]).filter(s=>aiS(s.w)===w):[],varsel=store.varsler?.find(v=>v.id==='ai');store.aistille=på?[...L,w].slice(-60):L.filter(x=>x!==w);if(!store.aistille.length)store.aistille=undefined;undone=tilFør({aistille:før},()=>{
    // Stoppene som gikk med da mappen ble stille, kommer tilbake, med mindre økta har begynt igjen.
    const L=store.aistopp||[],T=stoppet.filter(s=>!L.some(x=>x.id===s.id)&&!ais.some(x=>x.a+x.id===s.id&&x.t>s.t));if(T.length)aiRad([...L,...T].sort((a,b)=>b.t-a.t).slice(0,20),false,varsel)});if(på&&store.aistopp?.some(s=>aiS(s.w)===w))aiRad(store.aistopp.filter(s=>aiS(s.w)!==w));save();say(på?`No more notifications from ${aiW(w)}.`:`You get notifications from ${aiW(w)} again.`,true)}};
addEventListener('hashchange',()=>{if(location.hash.slice(1)!=='pc-tid')aiMelding=null});
