/* La den andre AI-en se over (Mathias valgte A 2.1.2027, natt-200: ai-kontroll). Settes inn foran start.js av build.py.
   Ett trykk lar Codex lese det Claude har endret, eller omvendt. Den kan bare lese (program/src/aichat.js, sjekk). Det den finner, sendes ikke videre før du trykker. Navnene begynner med ovs. */
// OVS=[{id, s, t, u}]: chatten, den som leser, når, og om funnene er sendt videre. ovsD er samtalen til den som leser.
let OVS=[],ovsHenter=false,ovsGaar=false;const ovsD=new Map,ovsApen=new Set;
const ovsTa=o=>{dltTa(o);OVS=(Array.isArray(o.J)?o.J:[]).filter(j=>j&&beId.test(j.id)&&beId.test(j.s)&&Number.isSafeInteger(j.t));for(const s of ovsD.keys())if(!OVS.some(j=>j.s===s))ovsD.delete(s)};
// Den som leser, hører til kortet i den andre chatten, og står ikke som en egen chat på Now.
const ovsEr=id=>OVS.some(j=>j.s===id)||dltHar.has(id);
// Har du skrevet noe etterpå, gjelder det den fant, noe som er forbi.
const ovsHer=()=>{const j=OVS.find(j=>j.id===acId);return j&&!j.u&&!(acD?.S||[]).some(m=>m[0]==='m'&&m[2]>j.t)?j:null};
const ovsSt=j=>{const d=ovsD.get(j.s);if(!d)return'jobb';if(!beOver(d)&&(/^(sender|ko|ser)$/.test(d.kan)||d.iGang||acG.has(j.s)))return'jobb';return beSvar(d).length&&!['feil','stoppet','angret'].includes(d.send?.st)?'ferdig':'stopp'};
// Svaret har én linje for hvert funn, og resten under. Kom det i en annen form, vises begynnelsen av det.
function ovsLes(d){
  const c=beSvar(d),RE=/^[ \t]*(?:[-*•][ \t]+)?\**(OK|PROBLEM)\**[ \t]*:\**[ \t]*(.+)$/gm,siste=c.findLast(m=>m[1].search(RE)>=0)||c.at(-1),t=siste?.[1]||'',L=[...t.matchAll(RE)].map(m=>[m[1],m[2].replace(/[*`]/g,'').trim()]).filter(x=>x[1]);
  return{t,nr:siste?.[2]||0,ok:L.filter(x=>x[0]==='OK').map(x=>x[1]),galt:L.filter(x=>x[0]==='PROBLEM').map(x=>x[1]),mer:t.replace(RE,'').trim()};
}
const ovsOppgave=()=>{
  const S=acD.S,n=aiProg(acId),q=(t,m)=>{const r=skIChat(t,acId).trim();return'"""\n'+(r.length>m?r.slice(0,m)+' …':r)+'\n"""'},c=S.findLast(m=>m[0]==='c'),m=S.slice(0,S.indexOf(c)).findLast(m=>m[0]==='m'),F=acD.E.map(e=>e[1]||e[0]).slice(0,40);
  return[`Look over the last changes ${n} made in this folder. Only read. Don’t change anything.`,m?`It was asked to do this:\n${q(m[1],3e3)}`:'',c?`It said this when it was done:\n${q(c[1],4e3)}`:'',`Files it changed:\n${F.join('\n')}`,
   'Check that the changes do what was asked, and look for mistakes someone would notice. Answer in the same language as the task, in exactly this form, with one short and simple sentence on each line:\nOK: something that works as it should\nPROBLEM: something that is wrong, and where\nWrite one to three OK lines, and one PROBLEM line for each real problem. If there are no problems, leave those lines out. Then write an empty line, and the details under it.'].filter(Boolean).join('\n\n');
};
/* ---------- I samtalen ---------- */
function ovsHtml(k){
  if(acFunn||!acD||k==='jobb'||k==='vent'||ovsEr(acId))return'';const j=ovsHer(),a=acId[0]==='c'?'x':'c',n=AGN[a];
  if(!j)return acD.E?.length&&acD.kan!=='ser'&&avtAnnen(acId[0])?`<button class="bt ovsk" data-do="ovsstart" title="Uses your ${n} plan"${ovsGaar?' disabled':''}>${ic(a==='c'?'logo-claude':'logo-codex')}Let ${n} check it</button>`:'';
  const st=ovsSt(j),topp=(t,h='')=>`<header>${ic(a==='c'?'logo-claude':'logo-codex')}<b>${t}</b>${h}</header>`;
  if(st==='jobb')return`<section class="ovs" aria-label="${n} is checking it">${topp(`${n} is checking it`,`${aySpinn}<button class="bt liten" data-do="ovsstopp">Stop</button>`)}</section>`;
  if(st==='stopp'){const d=ovsD.get(j.s);return`<section class="ovs">${topp(`${n} didn’t finish`)}<div><p>${d?.send?.st==='stoppet'?'You stopped it.':d?.send?.feil?esc(d.send.feil):'It stopped before it was done.'}</p><footer><button class="bt" data-do="ovsstart"${ovsGaar?' disabled':''}>${ic('rotate-ccw')}Try again</button><button class="bt" data-do="ovsbort">Close</button></footer></div></section>`}
  const R=ovsLes(ovsD.get(j.s)),alt=ovsApen.has(j.s),rad=(i,c,t)=>`<li class="${c}">${ic(i)}<span>${esc(t)}</span></li>`,L=[...R.ok.slice(0,3).map(t=>rad('check','ovsja',t)),...R.galt.slice(0,6).map(t=>rad('triangle-alert','ovsnei',t))],F=acFot(AINAA?.L.find(x=>x.id===acId),k);
  return`<section class="ovs" aria-label="${n} checked it">${topp(`${n} checked it`,R.nr?`<time>${klok(R.nr)}</time>`:'')}<div>${L.length?`<ul>${L.join('')}</ul>`:alt?'':`<p class="ovsf">${esc(R.t.replace(/[*`#]/g,'').slice(0,300))}</p>`}${alt?`<div class="acb ovsa">${acTekst(skIChat(L.length&&R.mer?R.mer:R.t,j.s))}</div>`:''}<footer>${R.galt.length||!L.length?`<button class="bt bk" data-do="ovssend"${F.av||ovsGaar?' disabled':''}>${ic('arrow-up')}Send to ${AGN[acId[0]]}</button>`:''}<button class="bt" data-do="ovsles" aria-expanded="${alt}">${alt?'Show less':'Read all of it'}</button></footer></div></section>`;
}
async function ovsHent(){
  const j=acId&&ovsHer();if(!j||ovsHenter||!own||demo||roBorte()||playing()||ovsD.has(j.s)&&ovsSt(j)!=='jobb')return;ovsHenter=true;
  try{const d=await acLes('aichat',j.s);if(Array.isArray(d.S)&&OVS.some(x=>x.s===j.s)){ovsD.set(j.s,d);if(acId===j.id)acTegn()}}catch{}finally{ovsHenter=false}
}
setInterval(ovsHent,1500);roNaar(ovsHent);
const ovsSkriv=async o=>beJson(await beSkriv('aisjekk:',{id:acId,...o}));
async function ovsStart(){
  const id=acId;if(ovsGaar||!acD?.E?.length||acG.has(id))return;if(playing())return void say(ACNEI.spill);const a=id[0]==='c'?'x':'c';if(!avtAnnen(id[0]))return void say(nyFinnes(a)?`There is nothing left of your ${AGN[a]} limit.`:`${aiProg(a)} wasn’t found on this PC.`);
  const g=OVS.find(j=>j.id===id);ovsGaar=true;acTegn();const r=await ovsSkriv({gjor:'start',tekst:ovsOppgave()});ovsGaar=false;
  if(r.st==='sender'&&beId.test(r.s)&&Number.isSafeInteger(r.t)){if(g)ovsD.delete(g.s);OVS=[...OVS.filter(j=>j.id!==id),{id,s:r.s,t:r.t}];nyW.set(r.s,aiW2(id));acG.add(r.s);beNy()}else say(r.st==='opptatt'?'It is checking already.':nyFeil(r.st,a));
  acTegn();const R=document.querySelector('#aich .acr');if(R&&acId===id)R.scrollTop=R.scrollHeight;ovsHent();
}
// Går samme vei som det du skriver selv. Det du holdt på å skrive, ligger der etterpå.
async function ovsSend(){
  const id=acId,j=ovsHer(),d=j&&ovsD.get(j.s);if(!d||ovsGaar||acSend||acKlikk>1||ovsSt(j)!=='ferdig')return;if(playing())return void say(ACNEI.spill);if(cblIds(id).length)return void say('Send or remove the picture in your message first.');
  const R=ovsLes(d),n=AGN[j.s[0]],gml=acUtk.get(id)||'',sit=acSit.get(id),t=`${n} looked over your changes${R.galt.length?` and found this:\n${R.galt.map(x=>'- '+x).join('\n')}`:'.'}${R.mer?`\n\nWhat it wrote:\n${R.mer.slice(0,6e3)}`:''}\n\nLook at each point, fix the ones that are right, and tell me if one of them is wrong.`;
  ovsGaar=true;acSit.delete(id);const felt=v=>{acUtk.set(id,v);if(acId===id&&$('acf')){$('acf').value=v;acHoyde()}};felt(t);await acSendt();ovsGaar=false;
  const sendt=!(acUtk.get(id)||'').trim();if(sendt){if(sit)acSit.set(id,sit);if(gml)felt(gml);OVS=OVS.map(x=>x===j?{...x,u:1}:x);beSkriv('aisjekk:',{id,gjor:'sendt',t:j.t})}else if(gml)felt(t+'\n\n'+gml);acTegn();
}
const OVSDO={ovsstart:ovsStart,ovssend:ovsSend,ovsles:()=>{const s=ovsHer()?.s;if(!s)return;ovsApen.has(s)?ovsApen.delete(s):ovsApen.add(s);acTegn()},
  ovsstopp:async()=>{const j=ovsHer();let s='';if(j)try{s=await desk.fs.writeFile('aistoppsend:',j.s)}catch{}if(s!=='ok'&&s!=='borte')say('Couldn’t stop it. Try again.');ovsHent()},
  ovsbort:async()=>{const j=ovsHer();if(!j)return;const r=await ovsSkriv({gjor:'bort',t:j.t});if(r.st!=='ok'&&r.st!=='borte')return say('That didn’t work. Try again in a moment.');OVS=OVS.filter(x=>x!==j);beNy();acTegn()}};
