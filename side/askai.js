/* Ask Maya om hva AI-ene gjorde: i dag, i går, denne uka, og i et prosjekt. Valgt av Mathias 2.1.2027. Settes inn etter askfolk.js av build.py. */
// Setningene er den første i det siste svaret fra hver samtale den dagen, lest fra loggene på PC-en (aidag: i core.js). Ingen AI spørres, og setningene ligger bare i minnet.
const ASKAI=(()=>{
  const H=`(?<hvem>claude(?: code)?|codex|chatgpt|(?:the |my |all )?ais?|everyone|kien|ki|aien|ai en|aiene|ai ene)`,P=`(?: (?:in|on|for|with|to|i|på|med|for) (?<pro>.+?))?`;
  return askMal('aigjort',`
    what (?:did|has|have) ${H} (?:do|done|get done|got done|gotten done|finish|finished|make|made|build|built|fix|fixed|change|changed|work on|worked on|been working on|been doing|been up to|get up to)${P}
    what ${H} (?:did|has done|have done|got done|finished|made|built|worked on)${P}
    what (?:was|were) ${H} (?:doing|working on|up to)${P}
    hva (?:gjorde|lagde|laget|bygde|bygget|fikset|rettet) ${H}${P}
    hva har ${H} (?:gjort|fått gjort|laget|bygd|bygget|fikset|rettet|jobbet med|holdt på med|blitt ferdig med)${P}
    hva (?:fikk ${H.replace('hvem','hvem2')} gjort|(?:jobbet|jobba|holdt|ble) ${H} (?:med|på med|ferdig med))${P}
    hva ${H} (?:gjorde|har gjort|fikk gjort|lagde|jobbet med)${P}
    what (?:got done|was done|has been done|happened) (?:in|on) (?<pro>.+?)
    hva (?:ble|er|har blitt) (?:det )?gjort (?:i|på|med) (?<pro>.+?)`)})();
// Hva det spørres om, eller null: hvem ('c', 'x' eller '' for alle), prosjektet og tiden. Uten tid er det i dag.
function askAiLes(tekst){
  const r=askRen(tekst).replace(ASKFORAN,'').replace(ASKBAK,'');if(!/(?:^| )(?:what|hva)(?: |$)/.test(r))return null;const L=askLes(r);if(!L||L.t?.velg)return null;
  const s=L.s.replace('§',L.n?askRen(L.n):'').replace('¤',' ').replace(/ +/g,' ').trim(),m=ASKAI.map(([,re])=>re.exec(s)).find(Boolean);if(!m)return null;
  const g=m.groups,h=g.hvem||g.hvem2||'',hvem=/^claude/.test(h)?'c':/^(?:codex|chatgpt)$/.test(h)?'x':'',t=L.t||svTid('today');let w=null;
  if(g.pro){const W=askAiPro(),p=g.pro.replace(/^(?:the |my |mitt |min |prosjektet |project )+/,'').replace(/ (?:project|prosjektet)$/,''),N=W.map(w=>[askRen(aprNavn(w)),w]);
    for(const f of[a=>a===p,a=>p.length>2&&(' '+a+' ').includes(' '+p+' '),a=>p.length>3&&nesten(p,a)])if(w===null){const T=N.filter(([a])=>a&&f(a));if(T.length)w=T[0][1]}if(w===null)return null}
  return{hvem,w,t};
}
// Prosjektene MAYA kjenner, det sist brukte først.
function askAiPro(){const M=new Map;for(const d of[...Object.values(store.aifor?.d||{}),...Object.values(store.days)])for(const a of Object.values(d.ak||{}))if(a[1]!=null){const w=aiS(a[1]);M.set(w,Math.max(M.get(w)||0,a[3]))}for(const x of AKG?.L||[])if(x.w)M.set(aiS(x.w),x.sist);return rank(M).map(([w])=>w).filter(w=>!aiBorte(w))}
/* ---------- Lesingen ---------- */
// Minst to uker leses, så i går og denne uka er klare med en gang. Det som er lest sist, vises med en gang, og hentes på nytt i bakgrunnen når det er mer enn et halvt minutt gammelt.
let AKG=null,askAiHenter=false;const AKGDAGER=62;
// Hele forrige måned skal alltid være med. Tiden før den du spør om, er bare til rådet under svaret, så den koster aldri mer enn en måned med lesing.
const askAiFra=t=>[t.a,[[avForrige(t)?.a||t.a,key(dayAt(13))].sort()[0],key(dayAt(31))].sort().at(-1)].sort()[0];
// Går spørsmålet lenger tilbake enn det som leses, men fram til i dag, gjelder både oppgavene og timene den siste måneden, og det står i svaret.
const askAiTil=q=>q.t.a<key(dayAt(AKGDAGER))&&q.t.b>=key(Date.now())?{...q,t:{...q.t,a:key(dayAt(30)),kort:true}}:q,askAiNaar=t=>t.kort?'in the last month':askNaar(t);
function askAiHent(fra,til){
  if(!own||demo||askAiHenter||playing()||AKG&&AKG.fra<=fra&&AKG.til>=til&&!AKG.mer&&Date.now()-AKG.t<3e4)return;askAiHenter=true;const st=store;fra=AKG?.fra<fra&&AKG.til===til?AKG.fra:fra;
  desk.fs.readFile(`aidag:${fra}|${til}`).then(r=>{const o=JSON.parse(r);if(o.st!=='ok'||st!==store)return;const før=JSON.stringify(AKG?.L);AKG={fra,til,t:Date.now(),mer:!!o.mer,L:askAiRen(o.L)};if(o.mer||JSON.stringify(AKG.L)!==før)setTimeout(askAiVis,o.mer?300:0)}).catch(()=>{if(!AKG)AKG={fra,til,t:Date.now(),mer:false,feil:true,L:[]};askAiVis()}).finally(()=>{askAiHenter=false});
}
// Står spørsmålet der fortsatt, tegnes svaret på nytt.
const askAiVis=()=>{if($('sf').classList.contains('stor')&&!askStaar()&&askAiLes($('q').value))find()};
const askAiRen=L=>(Array.isArray(L)?L:[]).filter(x=>/^[cx][0-9a-f]{12}$/.test(x?.id)&&x.D&&typeof x.D==='object').map(x=>({...x,w:typeof x.w==='string'?x.w:'',sist:Math.max(0,...Object.values(x.D).map(v=>+v?.[0]||0))}));
/* ---------- Svaret ---------- */
const askAiNavn=h=>h==='c'?'Claude':h==='x'?'Codex':'Your AIs';
// Én rad per samtale, med det siste den ble ferdig med i tiden. Nevner den et skjult spill, står bare at det er en samtale.
function askAiRader({hvem,w,t}){
  const R=[];for(const x of AKG?.L||[]){if(hvem&&x.id[0]!==hvem||w!==null&&aiS(x.w)!==w||x.w&&aiBorte(aiS(x.w)))continue;const d=Object.keys(x.D).filter(d=>d>=t.a&&d<=t.b).sort().at(-1);if(!d)continue;const[kl,sv]=x.D[d],tit=aiTitR({...x,s:x.s||kl,e:kl}),skjul=nevnerSkjult(tit);R.push({id:x.id,w:aiS(x.w),t:kl,tit:skjul?`Chat from ${klok(kl)}`:tit,sv:skjul||nevnerSkjult(sv)?'':String(sv||'')})}
  return R.sort((a,b)=>b.t-a.t);
}
// Tiden de jobbet, det samme tallet som på AI, Time. Jobber to samtidig, telles det én gang.
function askAiTid({hvem,w,t}){
  let m=0;const W=new Set;for(let k=Math.min(Math.max(0,aiAlder()),dagerSiden(t.a));k>=Math.max(0,dagerSiden(t.b));k--){const d=aiDag(k),L=[];for(const id in d?.akt||{}){const p=d.ak?.[id];if(hvem&&id[0]!==hvem||w!==null&&aiS(p?.[1])!==w||!d.akt[id].length||p?.[1]&&aiBorte(aiS(p[1])))continue;L.push(...d.akt[id]);if(p?.[1])W.add(aiS(p[1]))}if(L.length)m+=aiMin(loggSlaaI(L,1))}
  return{m,W};
}
const askAiKl=(x,t)=>t.a===t.b?klok(x.t):`${key(x.t)===key(Date.now())?'Today':fmt(x.t,{weekday:'short',day:'numeric',month:'short'})}, ${klok(x.t)}`,AKGRADER=6;
function askAi1(tekst){
  const q0=askAiLes(tekst);if(!q0)return null;const q=askAiTil(q0),{hvem,w,t}=q,n=askAiNavn(hvem),naar=askAiNaar(t),knapp=['See them in AI',gaaTil('ai')],idag=key(Date.now()),grense=key(dayAt(AKGDAGER)),paa=w===null?'':` on ${vis(aprNavn(w))}`;
  if(t.slag==='alt'||t.a<grense)return{stor:'Not that far back',p:'MAYA reads this from the chats on your PC, for the last two months.',vet:true,knapp:['Open AI',gaaTil('ai')]};
  if(t.a>idag)return null;askAiHent(askAiFra(t),idag);
  if(!AKG||AKG.fra>askAiFra(t)||AKG.mer&&!askAiRader(q).length)return playing()?{stor:'After you play',p:'MAYA reads the chats when the game is closed.',vet:true}:!own||demo?{stor:'Nothing to read here',p:'MAYA reads the chats from Claude Code and Codex on your PC.',vet:true}:{stor:'Reading the chats…',vet:true,leser:true};
  const R=askAiRader(q),T=askAiTid(q);if(!R.length)return AKG.feil?{stor:'Couldn’t read the chats',p:'Try again in a moment.',vet:true,knapp:['Open AI',gaaTil('ai')]}:{stor:'Nothing finished',p:`${n} didn’t finish anything${paa} ${naar}.`,vet:true,knapp:['Open AI',gaaTil('ai')]};
  const P=new Set([...T.W,...R.map(x=>x.w).filter(Boolean)]).size,V=R.slice(0,AKGRADER),mer=R.length-V.length,i=P>1?`in ${P} projects`:'';
  return{stor:fl(R.length,'task')+' done',p:T.m>=1?`${n} worked for ${dur(T.m)}${paa} ${naar}${i&&w===null?', '+i:''}.`:`${n}${paa} ${naar}${i&&w===null?', '+i:''}.`,knapp,
    fig:`<h3 class="askgh">Done ${naar}</h3><div class="askg">${V.map(x=>`<button type="button" data-do="askaichat" data-id="${x.id}">${ayLogo(x.id)}<span><b class="el">${esc(x.tit)}</b>${x.sv?`<small>${esc(x.sv)}</small>`:''}</span><em><span class="el">${w===null&&x.w?aiNavn(x.w):''}</span>${askAiKl(x,t)}</em></button>`).join('')}${mer?`<p class="m">And ${nf(mer)} more</p>`:''}</div>`};
}
// Panelet til samtalen lukkes av et trykk utenfor, så det åpnes først når dette trykket er over.
ASKDO.askaichat=id=>{sokStort(false);setTimeout(()=>DO.acapne(id))};
// Det samme for den andre AI-en, og for dagen eller uka før. Tallet på raden er det samme som svaret.
function askAiMer(tekst){
  const q=askAiLes(tekst);if(!q)return null;if(!AKG||askAiTil(q)!==q)return[];const{hvem,w,t}=q,f=avForrige(t),U=[],pro=w===null?'':` on ${aprNavn(w)}`,inn=(h,t)=>{const n=askAiRader({hvem:h,w,t}).length,sp=`What did ${h==='c'?'Claude':h==='x'?'Codex':'the AIs'} do${pro} ${askNaar(t)}?`;if(n&&AKG.fra<=t.a&&t.b>=AKG.fra&&askRen(sp)!==askRen(tekst)&&askAiLes(sp))U.push([sokSy('message-circle'),sp,fl(n,'task')+' done',()=>sqbSok(sp),{bli:true,spm:sp}])};
  for(const h of hvem==='c'?['x']:hvem==='x'?['c']:['c','x'])inn(h,t);if(f&&t.slag!=='alt')inn(hvem,f);return U.length?[['Ask more about this',U.slice(0,3)]]:[];
}
