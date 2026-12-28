// Skrive til en økt i Claude Code, og svare ja eller nei når den spør. Ligger i utgaven og lastes av core.js.
// MAYA sender bare det Mathias selv har skrevet eller trykket på. Den svarer aldri ja av seg selv, husker aldri et ja, og har ingen «ja til alt».
// Teksten og kommandoene ligger bare i minnet mens panelet viser dem. Ingenting av det lagres eller logges her.
module.exports=d=>{
  const{fs,path,spawn,http,crypto,DIR,HOME,win32}=d,P=fs.promises,ID=/^[cx][0-9a-f]{12}$/,UUID=/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;
  const KONF=path.join(DIR,'aihook.json'),EGEN=path.join(DIR,'aihook-egen.json'),CLA=()=>path.join(process.env.CLAUDE_CONFIG_DIR||path.join(HOME,'.claude'),'settings.json'),MAKS=2e5;
  /* ---------- Teksten ---------- */
  // Tegn som ikke synes, eller som snur rekkefølgen på teksten, skrives som koden sin. Ellers kunne en kommando ha sett ut som noe annet enn den er.
  const synlig=s=>String(s).replace(/\r\n/g,'\n').replace(/[\p{Cc}\p{Cf}\p{Co}\p{Cn}\p{Cs}\p{Zl}\p{Zp}\u115f\u1160\u3164\uffa0\u2800\ufe00-\ufe0f\u{e0100}-\u{e01ef}]|(?! )\p{Zs}/gu,c=>c==='\n'||c==='\t'?c:`‹U+${c.codePointAt(0).toString(16).toUpperCase().padStart(4,'0')}›`);
  // I vanlig tekst holder det å ta bort styretegn og det som snur rekkefølgen, så emojier fortsatt er hele.
  const lesbar=s=>String(s).replace(/\r\n?/g,'\n').replace(/[\x00-\x08\x0b-\x1f\x7f-\x9f\u200e\u200f\u202a-\u202e\u2066-\u2069]/g,'');
  const NAVN={Bash:'run a command',PowerShell:'run a command',Write:'write a file',Edit:'edit a file',MultiEdit:'edit a file',NotebookEdit:'edit a notebook',Read:'read a file',WebFetch:'open a web page',WebSearch:'search the web'};
  // Alt som er med i spørsmålet, vises. Kjente felt får navn, resten kommer med navnet Claude Code bruker.
  const felter=(v,inn)=>{const o=inn&&typeof inn==='object'&&!Array.isArray(inn)?{...inn}:{input:inn},L=[],ta=(k,n)=>{if(o[k]===undefined)return;const x=o[k];delete o[k];L.push([n,synlig(typeof x==='string'?x:JSON.stringify(x,null,1))])};
    ta('command','');ta('url','');ta('query','');ta('file_path','');ta('notebook_path','');ta('old_string','Takes out');ta('new_string','Puts in');ta('content','Content');ta('new_source','Content');ta('prompt','Asks about');ta('description','It says');for(const k of Object.keys(o))ta(k,synlig(k).slice(0,60));return L};
  // De siste tekstene i samtalen: det siste du skrev, og det AI-en har sagt rundt det. Bare slutten av loggen leses.
  const samtale=async f=>{const h=await P.open(f,'r');try{const{size}=await h.stat(),n=Math.min(size,3145728),b=Buffer.alloc(n);await h.read(b,0,n,size-n);let L=b.toString('utf8').split('\n');if(n<size)L.shift();const S=[];let slags='';
      for(const l of L){if(l.length>4e5||!l.includes('"type"'))continue;let o;try{o=JSON.parse(l)}catch{continue}if(!o||o.isSidechain||o.isMeta||o.isApiErrorMessage)continue;if(typeof o.entrypoint==='string')slags=o.entrypoint;const c=o.message?.content,t=(typeof c==='string'?[c]:(Array.isArray(c)?c:[]).filter(x=>x?.type==='text').map(x=>x.text)).filter(x=>typeof x==='string').join('\n').trim();if(!t)continue;
        if(o.type==='assistant')S.push(['c',t,Date.parse(o.timestamp)||0]);else if(o.type==='user'&&!o.isCompactSummary&&!o.isVisibleInTranscriptOnly&&(!o.origin?.kind||o.origin.kind==='human')&&!(Array.isArray(c)&&c.some(x=>x?.type==='tool_result'))&&!/^(<(scheduled-task|command-|local-command|task-|system-|bash-)|\[Request interrupted)/.test(t))S.push(['m',t,Date.parse(o.timestamp)||0])}
      let i=S.findLastIndex(x=>x[0]==='m');if(i<0)i=Math.max(0,S.length-1);else if(i===S.length-1&&i&&S[i-1][0]==='c')i--;let V=S.slice(i);if(V.length>5)V=[V[0],...V.slice(-4)];return{S:V.map(([a,t,n])=>[a,lesbar(t).slice(0,8000),n,t.length>8000?1:0]),slags}}finally{await h.close()}};
  /* ---------- Å starte claude ---------- */
  // Ingenting fra siden blir en del av kommandoen. Teksten går inn som inndata, og id-en er lest fra loggen.
  const start=(K,cwd,stdio)=>{const m=d.finnProgram('claude');if(!m)return null;const exe=path.join(m,win32?'claude.exe':'claude'),env={...process.env,PATH:(process.env.PATH||'')+path.delimiter+m,NoDefaultCurrentDirectoryInExePath:'1'};
    // Med en nøkkel på PC-en kunne bruken ha gått på API-et og kostet penger, i stedet for på abonnementet.
    for(const k of Object.keys(env))if(/^ANTHROPIC_(API_KEY|AUTH_TOKEN)$/i.test(k))delete env[k];for(const k of Object.keys(env))if(/^(CLAUDECODE|CLAUDE_CODE_ENTRYPOINT)$/i.test(k))delete env[k];
    return fs.existsSync(exe)?spawn(exe,K,{cwd,env,windowsHide:true,stdio}):spawn(path.join(process.env.SystemRoot||'C:\\Windows','System32','cmd.exe'),['/d','/c','claude',...K],{cwd,env,windowsHide:true,stdio})};
  const kjor=(K,cwd,ms)=>new Promise(ja=>{const p=start(K,cwd,'ignore');if(!p)return ja(-1);const v=setTimeout(()=>p.kill(),ms);p.on('error',()=>{clearTimeout(v);ja(-1)});p.on('close',k=>{clearTimeout(v);ja(k)})});
  // Hva som går med økta akkurat nå. Er vi i tvil, sier vi nei: en melding til en økt som er åpen et annet sted, forsvinner uten at noen sier fra.
  const tilstand=async(id,x,slags,fersk)=>{
    if(id[0]==='x')return'codex';if(!x)return'borte';if(!d.erMappe(x.mappe))return'flyttet';if(!d.finnProgram('claude'))return'uten';const A=await d.status(fersk);if(!A)return'ukjent';
    const s=A.find(a=>a.sessionId===x.id);if(s&&s.kind==='background')return s.status==='idle'||!s.status&&['done','stopped','failed'].includes(s.state)?'bak':'jobber';if(s)return'vindu';
    if(slags&&!/^(cli|sdk-)/.test(slags))return'annet';return Date.now()-x.t<15e3&&!G.get(id)?.sist?'jobber':'skriv'};
  /* ---------- Sende ---------- */
  const G=new Map;let holder=0;
  const send=async t=>{const o=JSON.parse(t),id=String(o.id),tekst=typeof o.tekst==='string'?o.tekst.replace(/\r\n/g,'\n').trim():'';if(!ID.test(id)||!tekst||tekst.length>2e4||tekst.includes('\0'))throw Error('EINVAL: message');if(d.spiller())return'spill';if(G.get(id)?.p||G.get(id)?.venter)return'opptatt';
    const g={venter:true,st:'sender',tekst,t:Date.now(),feil:''},før=G.get(id);G.set(id,g);holder++;let slutt=()=>{slutt=()=>{};holder--;g.venter=false;g.p=null};const nei=k=>{slutt();if(før)G.set(id,før);else G.delete(id);return k};
    try{const x=await d.logg(id[0],id.slice(1)),k=await tilstand(id,x,x?(await samtale(x.f)).slags:'',true);if(k!=='skriv'&&k!=='bak'||!UUID.test(x.id))return nei(k);
      if(k==='bak'&&(await kjor(['stop',x.id],x.mappe,15e3)!==0||(await d.status(true))?.some(a=>a.sessionId===x.id&&(a.pid||a.status==='busy'))))return nei('jobber');
      const egen=await egneValg(),p=start(['-p','--resume',x.id,'--output-format','stream-json','--verbose',...(egen?['--settings',egen]:[])],x.mappe,['pipe','pipe','pipe']);if(!p)return nei('uten');g.p=p;g.venter=false;
      let rest='',feil='';const linje=l=>{let e;try{e=JSON.parse(l)}catch{return}
        if(e?.type==='assistant'&&!e.error&&!e.message?.isApiErrorMessage&&g.st==='sender'){g.st='jobber';g.sendt=Date.now()}
        else if(e?.type==='result'){if(e.is_error||e.subtype&&e.subtype!=='success'){g.st='feil';g.feil=synlig(typeof e.result==='string'&&e.result||(Array.isArray(e.errors)?e.errors.join('\n'):'')||'').slice(0,400)}else{g.st='ferdig';g.sendt||=Date.now()}}};
      p.stdout.setEncoding('utf8');p.stderr.setEncoding('utf8');p.stdout.on('data',b=>{rest+=b;for(let i;(i=rest.indexOf('\n'))>=0;rest=rest.slice(i+1))linje(rest.slice(0,i));if(rest.length>3e7)rest=''});p.stderr.on('data',b=>{if(feil.length<2e3)feil+=b});
      p.on('error',()=>{if(g.st!=='ferdig')g.st='feil';slutt();ferdig(g)});p.on('close',()=>{linje(rest);if(g.st==='sender'||g.st==='jobber'){g.st=g.stoppet?'stoppet':'feil';if(!g.stoppet)g.feil=synlig(feil.trim()).slice(0,400)}slutt();ferdig(g)});
      p.stdin.on('error',()=>{});p.stdin.end(tekst);return'sender';
    }catch(e){nei('feil');throw e}};
  // Teksten holdes bare så lenge den trengs: til svaret har kommet, eller til du har fått den tilbake i feltet.
  const ferdig=g=>{g.sist=true;if(g.st==='ferdig')g.tekst='';setTimeout(()=>{for(const[k,v]of G)if(v===g&&!g.p)G.delete(k)},6e5).unref?.()};
  const stopp=id=>{const g=G.get(id);if(!ID.test(id)||!g?.p)return'borte';g.stoppet=true;if(win32)spawn(path.join(process.env.SystemRoot||'C:\\Windows','System32','taskkill.exe'),['/pid',String(g.p.pid),'/t','/f'],{windowsHide:true,stdio:'ignore'}).on('error',()=>g.p?.kill());else g.p.kill();return'ok'};
  /* ---------- Ja og nei ---------- */
  // Claude Code spør oss før den gjør noe som trenger et ja. Spørsmålet står også i vinduet til økta, og den som svarer først, gjelder.
  const Q=new Map;let nr=0,tj=null,port=0,apner=null;
  const konf=()=>{try{const o=JSON.parse(fs.readFileSync(KONF,'utf8'));if(Number.isInteger(o.port)&&o.port>1023&&o.port<65536&&/^[\w-]{43}$/.test(o.kode))return o}catch{}return null};
  let K=konf()||{port:0,kode:crypto.randomBytes(32).toString('base64url')};
  const lik=(a,b)=>{const h=x=>crypto.createHash('sha256').update(String(x)).digest();return crypto.timingSafeEqual(h(a),h(b))};
  const svarJson=(r,o)=>{r.setHeader('content-type','application/json');r.end(JSON.stringify(o))};
  const motta=(q,r)=>{
    if(q.method!=='POST'||q.url!=='/maya'||q.headers.origin||q.headers.host!==`127.0.0.1:${port}`||!lik(q.headers.authorization||'','Bearer '+K.kode)){r.statusCode=403;return r.end()}
    let n=0;const B=[];q.on('error',()=>{});q.on('data',b=>{n+=b.length;if(n>8e6){r.statusCode=413;r.end();q.destroy()}else B.push(b)});q.on('end',()=>{if(r.writableEnded)return;let o;try{o=JSON.parse(Buffer.concat(B).toString('utf8'))}catch{r.statusCode=400;return r.end()}
      const v=typeof o?.tool_name==='string'?o.tool_name.slice(0,120):'';
      // Spørsmål med svarvalg og planer må besvares i økta. Uten en avgjørelse fra oss går den vanlige spørringen videre.
      if(o?.hook_event_name!=='PermissionRequest'||!UUID.test(o.session_id)||!v||v==='AskUserQuestion'||v==='ExitPlanMode'||Q.size>=50)return svarJson(r,{});
      const L=felter(v,o.tool_input),x={nr:++nr,id:'c'+o.session_id.slice(-12),v:synlig(v),gjor:NAVN[v]||'',L,mappe:synlig(typeof o.cwd==='string'?o.cwd:''),agent:synlig(typeof o.agent_type==='string'?o.agent_type:'').slice(0,60),t:Date.now(),r};
      x.lang=L.reduce((a,f)=>a+f[1].length,0)>MAKS;x.h=crypto.createHash('sha256').update(JSON.stringify([x.nr,x.v,L,x.mappe])).digest('hex').slice(0,24);if(x.lang)x.L=[];Q.set(x.nr,x);r.on('close',()=>Q.delete(x.nr))})};
  const lytt=p=>new Promise((ja,nei)=>{const s=http.createServer(motta);s.requestTimeout=0;s.timeout=0;s.headersTimeout=1e4;s.once('error',nei);s.listen({port:p,host:'127.0.0.1',exclusive:true},()=>{s.on('error',()=>{});s.unref();tj=s;port=s.address().port;ja(port)})});
  // Porten huskes, for den står i innstillingene til Claude Code. Er den tatt av noe annet, får bare øktene MAYA selv starter, bruke en ny.
  const apne=()=>tj?Promise.resolve(port):apner||=lytt(K.port).catch(()=>lytt(0)).finally(()=>apner=null);
  const hook=()=>({type:'http',url:`http://127.0.0.1:${port}/maya`,headers:{Authorization:'Bearer '+K.kode},timeout:3600}),blokk=()=>({matcher:'*',hooks:[hook()]}),skrivTrygt=async(f,t)=>{const n=f+'.maya-ny';await P.writeFile(n,t,{mode:0o600});await P.rename(n,f)};
  const vaar=h=>h?.type==='http'&&/^http:\/\/127\.0\.0\.1:\d+\/maya$/.test(h.url||''),riktig=h=>vaar(h)&&h.url===`http://127.0.0.1:${port}/maya`&&h.headers?.Authorization==='Bearer '+K.kode;
  // Økter MAYA starter selv, får spørsmålet med seg inn. Da trengs ingen endring i Claude Code. Er det slått på der, spør vi ikke to ganger.
  const egneValg=async()=>{try{await apne();if((await lesValg()).st==='paa')return'';await skrivTrygt(EGEN,JSON.stringify({hooks:{PermissionRequest:[blokk()]}}));return EGEN}catch{return''}};
  const lesValg=async()=>{let t='';try{t=await P.readFile(CLA(),'utf8')}catch(e){if(e.code!=='ENOENT')return{st:'feil'};return{st:'av',o:{},ny:true}}
    if(t.charCodeAt(0)===0xfeff)t=t.slice(1);let o;try{o=t.trim()?JSON.parse(t):{}}catch{return{st:'feil'}}if(!o||typeof o!=='object'||Array.isArray(o)||o.hooks!==undefined&&(!o.hooks||typeof o.hooks!=='object'||Array.isArray(o.hooks))||o.hooks?.PermissionRequest!==undefined&&!Array.isArray(o.hooks.PermissionRequest))return{st:'feil'};
    return{st:(o.hooks?.PermissionRequest||[]).some(g=>Array.isArray(g?.hooks)&&g.hooks.some(riktig))?'paa':'av',o,t,inn:/^\{\r?\n([ \t]+)"/.exec(t)?.[1]||2}};
  // Det Mathias får se før det skrives. Koden er byttet ut med en forklaring, for den skal ikke stå på skjermen.
  const valg=async()=>{await apne();const x=await lesValg();return JSON.stringify({st:x.st,fil:CLA(),av:x.o?.disableAllHooks===true,tekst:JSON.stringify({hooks:{PermissionRequest:[blokk()]}},null,2).replace(K.kode,'(a secret code made on this PC)')})};
  const settValg=async paa=>{if(!['1','0'].includes(paa))throw Error('EINVAL: hook');await apne();const x=await lesValg();if(x.st==='feil')return'feil';if(paa==='1'?x.st==='paa':!(x.o.hooks?.PermissionRequest||[]).some(g=>Array.isArray(g?.hooks)&&g.hooks.some(vaar)))return'ok';const o=x.o,L=(o.hooks?.PermissionRequest||[]).map(g=>Array.isArray(g?.hooks)&&g.hooks.some(vaar)?{...g,hooks:g.hooks.filter(h=>!vaar(h))}:g).filter(g=>!Array.isArray(g?.hooks)||g.hooks.length);
    if(paa==='1')L.push(blokk());o.hooks={...o.hooks,PermissionRequest:L};if(!L.length)delete o.hooks.PermissionRequest;if(!Object.keys(o.hooks).length)delete o.hooks;
    let f=CLA();await P.mkdir(path.dirname(f),{recursive:true});try{f=await P.realpath(f)}catch{}if(!x.ny){await P.writeFile(f+'.before-maya',x.t,{mode:0o600});if(await P.readFile(f,'utf8').then(t=>t.replace(/^\ufeff/,''))!==x.t)return'feil'}
    if(paa==='1'){K={port,kode:K.kode};await skrivTrygt(KONF,JSON.stringify(K))}await skrivTrygt(f,JSON.stringify(o,null,x.inn||2)+'\n');return'ok'};
  // Et svar gjelder bare spørsmålet som sto på skjermen. Er det byttet ut eller besvart et annet sted, skjer ingenting.
  const svar=t=>{const o=JSON.parse(t),x=Q.get(o.nr);if(!x||x.r.destroyed||x.r.writableEnded)return'borte';if(o.h!==x.h||typeof o.ja!=='boolean'||o.ja&&x.lang)throw Error('EINVAL: answer');Q.delete(x.nr);svarJson(x.r,{hookSpecificOutput:{hookEventName:'PermissionRequest',decision:o.ja?{behavior:'allow'}:{behavior:'deny',message:'The user said no in MAYA.'}}});return'ok'};
  const vis=x=>({nr:x.nr,h:x.h,id:x.id,v:x.v,gjor:x.gjor,L:x.L,mappe:x.mappe,agent:x.agent,t:x.t,lang:x.lang}),sendt=g=>g&&{st:g.st,t:g.t,feil:g.feil,tekst:g.tekst};
  const chat=async id=>{if(!ID.test(id))throw Error('EINVAL: session');const g=G.get(id),spor=[...Q.values()].filter(x=>x.id===id).map(vis);if(id[0]==='x')return JSON.stringify({kan:'codex',S:[],spor});const x=await d.logg('c',id.slice(1));let s={S:[],slags:''};if(x)try{s=await samtale(x.f)}catch{}
    return JSON.stringify({kan:g?.p||g?.venter?'sender':await tilstand(id,x,s.slags,false),S:s.S,spor,send:sendt(g)||null})};
  // Alt som venter på et svar, og øktene MAYA selv har i gang. Til kortene på tavla.
  const spor=()=>JSON.stringify({Q:[...Q.values()].map(vis),G:[...G].filter(([,g])=>g.p).map(([id])=>id)});
  // Er det slått på i Claude Code, må vi lytte fra MAYA starter.
  if(K.port)apne().catch(()=>{});
  return{LES:{'aichat:':chat,'aispor:':spor,'aihook:':valg},SKRIV:{'aisend:':send,'aisvar:':svar,'aistoppsend:':stopp,'aihook:':settValg},opptatt:()=>holder>0,_:{synlig,felter,port:()=>port,kode:()=>K.kode}};
};
