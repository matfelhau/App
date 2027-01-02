/* AI, et prosjekt, Ideas, Yes: «Build all» (ai-byggalle, valgt av Mathias 2.1.2027). Settes inn etter ideer.js av build.py.
   Køen bor i program/src/byggko.js: den starter én chat per idé, høyst to om gangen, og holder grensene. Ingenting starter før du trykker. Siden viser bare det den sier. */
// BYG={prosjekt: svaret fra byggko.js: {st, B: [[idé, versjon, chat, AI, 'starter'|'jobb'|'']], K: køen [[idé, versjon, AI]], g: hva den venter på, S: {c|x|alle: [hvorfor den stoppet, til]}, D: {c, x: startet i dag}}}. Alt her ligger bare i minnet.
const BYG=new Map,BYGVALG=new Map,BYGDEL=new Map;let bygT=0,bygSender='',bygHenter=false;
const bygSkriv=async o=>{try{return await desk.fs.writeFile('byggalle:',JSON.stringify(o))}catch{return'feil'}};
async function bygHent(p=ideP()){
  if(!p||!own||demo||bygHenter||roBorte()||playing())return;bygHenter=true;bygT=Date.now();let o=null;try{o=JSON.parse(await desk.fs.readFile('byggalle:'+p.id))}catch{}finally{bygHenter=false}if(!o||typeof o.st!=='string')return;
  const L=x=>Array.isArray(x)?x.filter(Array.isArray):[],n={st:o.st,B:L(o.B),K:L(o.K),g:String(o.g||''),S:agObj(o.S)?o.S:{},D:agObj(o.D)?o.D:{}};
  // En chat køen har startet, hører til prosjektet også før loggen er lest.
  for(const[,,c,,s]of n.B)if(c&&s==='jobb'){if(!AINAA?.L.some(r=>r.id===c))nyW.set(c,p.w);acG.add(c)}else if(c)acG.delete(c);
  if(JSON.stringify(n)===JSON.stringify(BYG.get(p.w)))return;BYG.set(p.w,n);if(ideVises()&&!miPaa()&&ideP()?.w===p.w&&ideListe==='yes')soft();
}
const bygVises=()=>ideVises()&&!miPaa(),bygIgang=()=>{const b=BYG.get(ideP()?.w);return!!b&&(b.K.length>0||b.B.some(x=>x[4]))};
const bygEtter=()=>{if(bygVises()&&!BYG.has(ideP()?.w)&&Date.now()-bygT>2e3)setTimeout(()=>{bygHent();agHent();sjfbHent()})};
setInterval(()=>{if(bygVises()&&!document.hidden&&Date.now()-bygT>(bygIgang()?2400:9e3))bygHent()},2500);roNaar(()=>{if(bygVises())bygHent()});
/* ---------- Hvor hver idé står ---------- */
// ko: venter på tur. start: er på vei. chat: har en chat. uviss: MAYA stoppet mens den startet. ferdig og steg: det den som bygger, har skrevet. klar: kan bygges.
function bygSted(p,x){
  const b=BYG.get(p.w);if(x.st?.v==='done')return['ferdig'];const k=b?.K.find(y=>y[0]===x.id);if(k)return['ko',k[2]];const e=b?.B.findLast(y=>y[0]===x.id);
  return e?e[4]==='starter'?['start',e[3]]:e[2]?['chat',e[2]]:['uviss']:x.st?['steg']:['klar'];
}
const bygKlare=p=>p?(IDX.get(p.w)?.L||[]).filter(x=>ideHarSvart(x)==='yes'&&bygSted(p,x)[0]==='klar').sort((a,b)=>b.s.t-a.s.t):[];
/* ---------- Hvem som får hva ---------- */
// Det som er igjen over streken i Settings, AI, i det trangeste vinduet. null når det ikke kan leses. Er dagens oppgaver brukt opp, er det ingenting igjen.
function bygFri(k,D){const V=agVindu(k).filter(v=>!v[3]),w=SJFB?.W[k]||{h:20,d:10};if(!V.length)return null;return(SJFB?.N[k]||0)+(+D?.[k]||0)>=w.d?0:Math.max(0,Math.min(...V.map(agIgjen))-w.h)}
// Den som har mest igjen per idé den alt har fått, får den neste. Det som er delt ut, står til noe viktig er endret, så navnene ikke bytter mens du ser på dem.
function bygDel(p,L){
  const P=['c','x'].filter(nyFinnes),D=BYG.get(p.w)?.D,F={c:bygFri('c',D),x:bygFri('x',D)},egen=P.includes(p.id[0])?p.id[0]:P[0]||p.id[0],sig=JSON.stringify([P,F.c===null?-1:+!!F.c,F.x===null?-1:+!!F.x]);let d=BYGDEL.get(p.w);if(d?.sig!==sig)BYGDEL.set(p.w,d={sig,M:new Map});
  const n={c:0,x:0};for(const x of L){const k=d.M.get(x.id);if(k)n[k]++}
  for(const x of L)if(!d.M.has(x.id)){const K=P.filter(k=>F[k]>0),k=K.length?K.reduce((a,b)=>{const A=F[a]/(n[a]+1),B=F[b]/(n[b]+1);return B>A||B===A&&b===egen?b:a}):P.find(k=>F[k]===null)||egen;n[k]++;d.M.set(x.id,k)}
  return x=>{const v=BYGVALG.get(p.w+'|'+x.id);return v&&P.includes(v)?v:d.M.get(x.id)||egen};
}
/* ---------- Tegningen ---------- */
const bygNavn=(x,k,ko)=>{const o=k==='c'?'x':'c',kan=nyFinnes(o);return`<button class="bt byval" data-do="bygbytt" data-id="${esc(x.id)}" aria-label="${esc(`${aiProg(k)} builds ${x.n}${ko?', waiting':''}.${kan?` Change to ${aiProg(o)}`:''}`)}"${kan?'':' disabled'}>${ic(k==='c'?'logo-claude':'logo-codex')}${aiProg(k)}</button>`};
let bygHvem=null;
function bygRad(p,x){
  const[s,v]=bygSted(p,x),plass='<i class="bypl"></i>',tid=`<time>${aySiden(x.s.t)}</time>`,steg=()=>ayPil(s==='ferdig'?'ok':'jobb',IDESTEG[x.st.v]).replace(aySpinn,ic('hammer'));
  if(s==='klar'||s==='ko')return{inni:(s==='ko'?'<span class="m">Waiting</span>':'')+plass,ved:bygNavn(x,s==='ko'?v:(bygHvem||=bygDel(p,bygKlare(p)))(x),s==='ko')};
  if(s==='chat')return{inni:plass,ved:skfPille([v])};if(s==='start')return{inni:ayPil('jobb','Starting'),ved:''};return{inni:(s==='uviss'?ayPil('stopp','Stopped while it started'):steg())+tid,ved:''};
}
const BYGST={kvote:(k,t)=>`The rest of ${AGPR[k]} is kept for you${agTid(t)&&t>Date.now()?` until ${agNaar(t)}`:''}`,dag:k=>`${AGPR[k]} has had its tasks for today`,perbruk:k=>`${AGPR[k]} is paid for each use here`,ut:k=>`Sign in to ${AGPR[k]}`,uten:k=>`${AGPR[k]} wasn’t found on this PC`,ukjent:k=>`MAYA can’t see how much is left of ${AGPR[k]}`,start:k=>`${AGPR[k]} didn’t start`,stopp:k=>`${AGPR[k]} stopped with an error`,
  flyttet:()=>'The folder of this project has moved',lenke:()=>'The folder .maya points to another place',disk:()=>'MAYA couldn’t save what it has started',feil:()=>'The folder for the ideas couldn’t be made'};
function bygLinje(b){
  if(!b)return'';if(b.st==='ulest')return'<p class="byst" role="status">MAYA couldn’t read which ideas it has built, so Build all is off.</p>';
  const S=Object.entries(b.S).filter(([,v])=>Array.isArray(v)&&has(BYGST,v[0])).map(([k,v])=>[v[0],BYGST[v[0]](has(AGPR,k)?k:'c',v[1])]),V=b.K.length?{spill:'Waits while you play',ukjent:'Can’t see what is left, tries again'}[b.g]||'':'';
  return S.length||V?`<p class="byst" role="status">${S.length?ic('pause'):''}<span>${esc([S.length?`Stopped. ${S.map(x=>x[1]).join('. ')}`:'',V].filter(Boolean).join('. '))}.</span>${S.some(x=>x[0]==='kvote'||x[0]==='dag')?'<button class="under" data-do="sjfbvis">Change the limit</button>':''}</p>`:'';
}
function bygHode(p,L){
  bygHvem=null;const b=BYG.get(p.w),K=bygKlare(p),n=K.length,S=L.map(x=>bygSted(p,x)),ko=S.filter(s=>s[0]==='ko').length,jobb=S.filter(s=>s[0]==='start'||s[0]==='chat'&&['jobb','vent'].includes(skfSt(s[1]))).length;if(!n&&!ko&&!jobb&&!Object.keys(b?.S||{}).length)return'';
  const[t,a]=ko?['Waiting to build',ko]:n?['Ready to build',n]:['Building',jobb],gaar=bygSender===p.w;
  return`<div class="byhd"><h2>${t}<span>${a||''}</span></h2>${ko?`<button class="bt" data-do="bygstopp">${ic('square')}Stop</button>`:''}${n?`<button class="bt bk" data-do="bygalle"${gaar||!b||b.st!=='ok'?' disabled':''}>${gaar?aySpinn:ic('hammer')}${ko?`Build ${n} more`:n>1?`Build all ${n}`:'Build it'}</button>`:''}</div>${bygLinje(b)}`;
}
/* ---------- Trykkene ---------- */
async function bygAlle(){
  const p=ideP(),K=bygKlare(p);if(!p||!K.length||bygSender||BYG.get(p.w)?.st!=='ok')return;if(playing())return say(nyFeil('spill','c'));const hvem=bygDel(p,K),L=K.map(x=>({id:x.id,nr:x.nr,v:x.s.v,k:hvem(x),tekst:ideByggTekst(x)}));bygSender=p.w;draw();
  const s=await bygSkriv({gjor:'bygg',fra:p.id,L});bygSender='';bygHenter=false;await bygHent(p);if(ideVises())draw();document.querySelector('[data-do=bygstopp]')?.focus({preventScroll:true});if(s!=='ok')say(s==='spill'?nyFeil('spill','c'):s==='flyttet'?'The folder of this project has moved.':'That didn’t work, so nothing was started. Try again in a moment.');
}
// Et nytt svar eller en ny kommentar gjelder ikke teksten som ligger i køen. Da tas idéen ut, og er klar til et nytt trykk om svaret fortsatt er ja.
function bygUt(p,x){const b=BYG.get(p.w);if(!b?.K.some(y=>y[0]===x.id))return;b.K=b.K.filter(y=>y[0]!==x.id);bygSkriv({gjor:'ut',fra:p.id,id:x.id}).then(()=>bygHent(p)).then(()=>{if(bygVises())soft()})}
const BYGDO={bygalle:bygAlle,bygstopp:async()=>{const p=ideP();if(!p)return;const s=await bygSkriv({gjor:'stopp',fra:p.id});bygHenter=false;await bygHent(p);if(ideVises())draw();document.querySelector('[data-do=bygalle]')?.focus({preventScroll:true});say(s==='ok'?'Stopped. Chats that are working finish on their own.':'That didn’t work. Try again in a moment.')},
  bygbytt:async id=>{const p=ideP(),x=ideFinn(id);if(!p||!x)return;const[s,v]=bygSted(p,x),fokus=()=>[...document.querySelectorAll('[data-do=bygbytt]')].find(b=>b.dataset.id===id)?.focus({preventScroll:true});
    if(s==='ko'){const k=v==='c'?'x':'c';BYGVALG.set(p.w+'|'+id,k);const e=BYG.get(p.w).K.find(y=>y[0]===id);e[2]=k;draw();fokus();await bygSkriv({gjor:'bytt',fra:p.id,id,k});bygHent(p);return}
    if(s!=='klar')return;BYGVALG.set(p.w+'|'+id,bygDel(p,bygKlare(p))(x)==='c'?'x':'c');draw();fokus()}};
Object.assign(IDEDO,BYGDO);
