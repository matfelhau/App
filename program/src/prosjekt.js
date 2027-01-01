// New project, og reglene som gjelder overalt. Ligger i utgaven og lastes av core.js.
// MAYA åpner bare Claude, Claude Code eller Codex med teksten klar. Den sender aldri noe selv.
// Filene til Claude Code og Codex endres bare når Mathias har sett hele teksten og trykket. Det MAYA ikke har skrevet, røres aldri.
module.exports=d=>{
  const{fs,path,spawn,crypto,DIR,HOME,win32,navn,skriv:klipp,velg}=d,P=fs.promises,START='<!-- MAYA: start -->',SLUTT='<!-- MAYA: end -->',SKREV=path.join(DIR,'airegler.json');
  const STED={claude:{p:'claude',g:12000,u:(t)=>'claude://claude.ai/new?q='+t},kode:{p:'claude-cli',g:4800,u:(t,m)=>`claude-cli://open?cwd=${m}&q=${t}`},codex:{p:'codex',g:12000,u:(t,m)=>`codex://threads/new?path=${m}&prompt=${t}`}};
  const har=k=>{try{return!!navn(STED[k].p+'://')}catch{return false}};
  // Hvor teksten kan åpnes. Claude Code kan også startes i et vindu, uten lenken.
  const mulig=()=>JSON.stringify({claude:har('claude'),kode:har('kode')||!!d.finnProgram('claude'),codex:har('codex'),kodex:!!d.finnProgram('codex'),koden:!!d.finnProgram('claude')});
  // Mappen velges i vinduet til Windows, og huskes her. Siden kan aldri finne på en mappe selv.
  const M=new Map;const mappe=async()=>{const f=await velg();if(!f)return'';const id=crypto.randomBytes(8).toString('hex');M.clear();M.set(id,f);let n=0;try{await P.mkdir(f,{recursive:true});n=(await P.readdir(f)).filter(x=>!/^(desktop\.ini|thumbs\.db|\.ds_store)$/i.test(x)).length}catch{return''}return JSON.stringify({id,sti:f,n})};
  // Lenken er teksten gjort om med encodeURIComponent, gitt til Windows utenfor kommandoen. Bare de tre adressene over og den til skyøktene kan åpnes.
  const apneLenke=u=>new Promise((ja,nei)=>{if(!win32){global.__lenke=u;return ja('ok')}const p=spawn('powershell.exe',['-NoProfile','-NonInteractive','-EncodedCommand',Buffer.from('$ErrorActionPreference="Stop";try{Start-Process $env:MAYA_LENKE}catch{exit 3}','utf16le').toString('base64')],{windowsHide:true,stdio:'ignore',env:{...process.env,MAYA_LENKE:u}});p.on('error',nei);p.on('close',k=>ja(k?'feil':'ok'))});
  const enc=s=>encodeURIComponent(s.toWellFormed());
  let gang=0;const start=async t=>{const o=JSON.parse(t),s=Object.hasOwn(STED,o.sted)&&STED[o.sted],tekst=typeof o.tekst==='string'?o.tekst.replace(/\r\n?/g,'\n').replace(/[\x00-\x08\x0b-\x1f\x7f]/g,'').trim():'';if(!s||!tekst||tekst.length>1e5)throw Error('EINVAL: project');const alder=Date.now()-gang;if(alder>=0&&alder<2500)return'vent';const m=o.sted==='claude'?'':M.get(o.mappe);if(o.sted!=='claude'&&!d.erMappe(m||''))return'mappe';gang=Date.now();
    // Teksten legges også på utklippstavlen, så den aldri er borte om appen åpner seg tom.
    klipp(tekst);if(!har(o.sted)){if(o.sted!=='kode'||!d.finnProgram('claude'))return'uten';await d.vindu(m);return'lim'}
    const lang=tekst.length>s.g||enc(tekst).length>28000,r=await apneLenke(s.u(lang?'':enc(tekst),enc(m)));return r!=='ok'?'feil':lang?'lang':'ok'};
  // Skyøktene kan ikke vises i MAYA. Claude-appen har en dokumentert lenke til Claude Code-delen sin, der de ligger. Finnes ikke appen, sier vi det, og siden spør.
  // Call Maya: prosjektet ditt rett i Claude-appen, uten nettleseren. claude://claude.ai/project/… er dokumentert. claude://claude.ai/code/project/… er ikke det (sett 30.12.2026), men den er meldt å virke, og ellers står Claude-appen åpen likevel.
  const skyen=async t=>{if(/^https:\/\/claude\.ai\/(code\/)?project\/[\w-]{8,80}$/.test(t))return har('claude')?apneLenke(t.replace('https:','claude:')):'uten';if(t!=='sky')throw Error('EINVAL: app');return har('claude')?apneLenke('claude://code/new'):'uten'};
  // Om Claude Code og Codex finnes, utgaven, og om de er logget inn. Programmene svarer selv. Innloggingsfilene leses aldri, og bare ja eller nei går til siden, ikke hvem du er.
  const finnes=f=>P.access(f).then(()=>true,()=>false);
  const kjor=async(n,a,inn)=>{const m=d.finnProgram(n);if(!m)return null;const exe=path.join(m,win32?n+'.exe':n),env={...process.env,NoDefaultCurrentDirectoryInExePath:'1',PATH:(process.env.PATH||'')+path.delimiter+m};for(const k of Object.keys(env))if(/^(ANTHROPIC_(API_KEY|AUTH_TOKEN)|(OPENAI|CODEX)_API_KEY|CLAUDECODE)$/i.test(k))delete env[k];
    const direkte=await finnes(exe);if(d.spiller?.())return{k:-1,t:''};
    return new Promise(ja=>{
    const v={cwd:DIR,env,windowsHide:true,stdio:[inn?'pipe':'ignore','pipe','pipe'],timeout:inn?6e4:12e3};let t='',p,rest='',feil='';try{p=direkte?spawn(exe,a,v):spawn(path.join(process.env.SystemRoot||'C:\\Windows','System32','cmd.exe'),['/d','/c',n,...a],v)}catch{return ja({k:-1,t:''})}if(inn){p.stdin.on('error',()=>{});p.stdout.setEncoding('utf8');p.stderr.on('data',b=>{if(feil.length<4e3)feil+=b});const frist=setTimeout(()=>{ja({k:-1,h:'treg'});p.kill()},45e3);p.stdout.on('data',b=>{rest+=b;for(let i;(i=rest.indexOf('\n'))>=0;rest=rest.slice(i+1)){let o;try{o=JSON.parse(rest.slice(0,i))}catch{continue}const r=inn.svar(o);if(r!==undefined){clearTimeout(frist);ja({k:0,o:r});p.stdin.end();setTimeout(()=>{if(p.exitCode===null)p.kill()},3e3).unref?.()}}if(rest.length>1e6)rest=''});p.stdin.write(inn.linjer.map(l=>JSON.stringify(l)+'\n').join(''));p.on('error',()=>{clearTimeout(frist);ja({k:-1,h:'stopp'})});p.on('close',k=>{clearTimeout(frist);ja({k:k||-1,h:/unknown (option|command|argument)|unexpected argument|unrecognized/i.test(feil)?'gammel':'stopp'})});return}const les=b=>{if(t.length<2e4)t+=b};p.stdout.on('data',les);p.stderr.on('data',les);p.on('error',()=>ja({k:-1,t:''}));p.on('close',k=>ja({k,t}))})};
  const aistatus=async()=>{await d.nyesteProgram?.('claude');await d.nyesteProgram?.('codex');const utg=r=>/(\d+\.\d+\.\d+)/.exec(r?.t||'')?.[1]||'',[cv,ci,xv,xi]=await Promise.all([kjor('claude',['--version']),kjor('claude',['auth','status','--json']),kjor('codex',['--version']),kjor('codex',['login','status'])]);let c='?';if(!cv)c='uten';else try{const o=JSON.parse(ci.t.slice(ci.t.indexOf('{'),ci.t.lastIndexOf('}')+1));c=o.loggedIn===true?'inn':o.loggedIn===false?'ut':'?'}catch{}
    return JSON.stringify({c:{st:c,v:utg(cv)},x:{st:!xv?'uten':/not logged in/i.test(xi.t)?'ut':/logged in/i.test(xi.t)&&xi.k===0?'inn':'?',v:utg(xv)}})};
  // Hvor mye som er brukt av grensene. Programmene spør selv, med innloggingen de alt har, og ingen melding sendes til noen AI. MAYA kaller ingen adresse og leser ingen innloggingsfil.
  // Claude Code: get_usage, det samme som /usage viser (merket som under utprøving hos Anthropic, så et ukjent svar blir «?»). Codex: account/rateLimits/read i app-server.
  // Ved '?' sier h hvorfor: 'gammel' (utgaven kjenner ikke spørsmålet), 'treg' (svarte ikke på 45 sekunder), 'stopp' (programmet stoppet), 'inn' (innloggingen har ikke lov til å se grensene), 'tom' (programmet fikk ingen tall) eller 'ukjent'.
  // Svaret er {st: 'ok'|'ingen'|'ut'|'uten'|'?', h?, w: [[minutter, brukt i prosent, når den nullstilles, navn på modell]]}. Kontoen og beløp går aldri til siden.
  const pst=v=>typeof v==='number'&&Number.isFinite(v)&&v>=0,vindu=(m,b,r,n)=>pst(b)?[[m,Math.min(100,b),r>0?r:0,...(n?[String(n).replace(/[^\w .-]/g,'').slice(0,24)]:[])]]:[];
  const grenseC=async()=>{const sporC=ekstra=>kjor('claude',['-p','--input-format','stream-json','--output-format','stream-json','--verbose',...ekstra],{linjer:[{type:'control_request',request_id:'maya',request:{subtype:'get_usage',skip_behaviors:true}}],svar:o=>o?.type==='control_response'&&o.response?.request_id==='maya'?o.response:undefined});
    // Eldre utgaver kjenner ikke flaggene som holder tillegg og historikk utenfor, men kan likevel svare. Uten en melding lagres det ingen økt.
    // Spørsmålet kom i 2.1.169. Er den eldre, sier vi det med en gang, i stedet for å vente på et svar som aldri kommer.
    const u=/(\d+)\.(\d+)\.(\d+)/.exec((await kjor('claude',['--version']))?.t||'');if(u&&(u[1]-2||u[2]-1||u[3]-169)<0)return{st:'?',h:'gammel'};
    let r=await sporC(['--no-session-persistence','--safe-mode']);if(r?.h==='gammel')r=await sporC([]);
    if(!r)return{st:'uten'};if(!r.o)return{st:'?',h:r.h||'stopp'};if(r.o.subtype!=='success')return{st:'?',h:/unsupported|unknown|not (supported|implemented)|invalid/i.test(r.o.error||'')?'gammel':'ukjent'};const a=r.o.response;if(!a||typeof a!=='object')return{st:'?',h:'ukjent'};if(a.rate_limits_available===false)return a.subscription_type?{st:'?',h:'inn'}:{st:'ingen'};const L=a.rate_limits;if(!L||typeof L!=='object')return{st:'?',h:a.rate_limits_available===true?'tom':'ukjent'};
    const v=(x,m,n)=>x?vindu(m,x.utilization_precise??x.utilization,Date.parse(x.resets_at),n):[],w=[...v(L.five_hour,300),...v(L.seven_day,10080),...v(L.seven_day_opus,10080,'Opus'),...v(L.seven_day_sonnet,10080,'Sonnet'),...(Array.isArray(L.model_scoped)?L.model_scoped:[]).slice(0,4).flatMap(x=>v(x,10080,x?.display_name||'One model'))];return w.length?{st:'ok',w}:{st:'?',h:'tom'}};
  const grenseX=async()=>{const r=await kjor('codex',['app-server'],{linjer:[{id:1,method:'initialize',params:{clientInfo:{name:'maya',title:'MAYA',version:d.versjon||'0'},capabilities:null}},{method:'initialized'},{id:2,method:'account/rateLimits/read'}],svar:o=>o?.id===2||o?.id===1&&o.error?o:undefined});
    if(!r)return{st:'uten'};if(!r.o)return{st:'?',h:r.h||'stopp'};if(r.o.error)return/authentication required/i.test(r.o.error.message||'')?{st:'ut'}:{st:'?',h:/method not found|unknown (method|variant)|invalid request/i.test(r.o.error.message||'')||r.o.error.code===-32601?'gammel':'tom'};const L=r.o.result?.rateLimits,w=[L?.primary,L?.secondary].flatMap(x=>x?vindu(x.windowDurationMins>0?x.windowDurationMins:0,x.usedPercent,x.resetsAt*1e3):[]);return w.length?{st:'ok',w}:{st:'ingen'}};
  let grenseT=0,grenseSvar=null;const grense=()=>{if(d.spiller?.())return'{"st":"spill"}';const alder=Date.now()-grenseT;if(!grenseSvar||alder<0||alder>6e4){grenseT=Date.now();grenseSvar=Promise.all([grenseC(),grenseX()]).then(async([c,x])=>{if(c.st==='ingen'){const i=await kjor('claude',['auth','status','--json']);if(/"loggedIn"\s*:\s*false/.test(i?.t||''))c={st:'ut'}}return JSON.stringify({t:Date.now(),c,x})})}return grenseSvar};
  const kopi=t=>{if(!t||t.length>1e5)throw Error('EINVAL: text');klipp(t);return'ok'};
  /* ---------- Reglene som gjelder overalt ---------- */
  const vedLås=async gjor=>{
    for(let i=0;;i++)try{return await gjor()}catch(e){
      if(i>=3||!['EBUSY','EPERM','EACCES'].includes(e.code))throw e;
      await new Promise(r=>setTimeout(r,25))
    }
  };
  const hash=s=>crypto.createHash('sha256').update(s).digest('hex').slice(0,24),les=async f=>{let b;try{b=await vedLås(()=>P.readFile(f))}catch(e){if(e.code==='ENOENT')return null;throw e}const t=b.toString('utf8');if(!Buffer.from(t).equals(b))throw Error('KODING');return t},rot={c:()=>process.env.CLAUDE_CONFIG_DIR||path.join(HOME,'.claude'),x:()=>process.env.CODEX_HOME||path.join(HOME,'.codex')},FIL={c:()=>path.join(rot.c(),'rules','maya.md'),x:()=>path.join(rot.x(),'AGENTS.md')};
  const skrevet=async()=>{
    let t;try{t=await vedLås(()=>P.readFile(SKREV,'utf8'))}catch(e){if(e.code==='ENOENT')return{};throw e}
    let o;try{o=JSON.parse(t)}catch{}
    if(o&&typeof o==='object'&&!Array.isArray(o))return o;
    await vedLås(()=>P.copyFile(SKREV,SKREV+'.skadet'));return {}
  };
  // Filen til Claude Code er vår alene. Hos Codex eier vi bare det som står mellom merkene.
  const del=(k,t)=>{if(t===null)return{naa:null,for:'',etter:''};if(k==='c')return{naa:t.replace(/\r\n/g,'\n').trim(),for:'',etter:''};const a=t.split(START),b=t.split(SLUTT);if(a.length===1&&b.length===1)return{naa:null,for:t,etter:''};if(a.length!==2||b.length!==2||t.indexOf(SLUTT)<t.indexOf(START))return null;return{for:a[0],naa:a[1].split(SLUTT)[0].replace(/\r\n/g,'\n').trim(),etter:b[1]}};
  const stand=async k=>{const fil=FIL[k]();try{if(k==='x'&&(await les(path.join(rot.x(),'AGENTS.override.md')))?.trim())return{st:'overstyrt',fil};const t=await les(fil),D=del(k,t);if(!D)return{st:'merker',fil};return{st:D.naa===null?'av':(await skrevet())[k]===hash(D.naa)?'paa':'endret',fil,naa:D.naa||'',h:hash(t??'')}}catch(e){return{st:e.message==='KODING'?'koding':'feil',fil}}};
  const regler=async()=>JSON.stringify({c:{...await stand('c'),har:await finnes(rot.c())},x:{...await stand('x'),har:await finnes(rot.x())}});
  // Bare en fil som blir helt lik når teksten skrives tilbake, røres. Den første kopien blir stående, og den nyeste ligger ved siden av.
  const trygt=async(f,t,før)=>{
    const n=f+'.maya-ny';if(t)await vedLås(()=>P.writeFile(n,t));
    return vedLås(async()=>{
      if(før!==undefined&&await les(f)!==før)return false;
      if(t)await P.rename(n,f);else await P.rm(f,{force:true});
      return true
    })
  };
  const settRegler=async t=>{const o=JSON.parse(t),k=o.sted,tekst=typeof o.tekst==='string'?o.tekst.replace(/\r\n?/g,'\n').trim():null;if(!['c','x'].includes(k)||tekst===null||tekst.length>1e5||tekst.includes(START)||tekst.includes(SLUTT))throw Error('EINVAL: rules');const s=await stand(k);if(!s.h)return s.st;if(s.h!==o.h)return'byttet';let f=s.fil;const gml=await les(f),D=del(k,gml);if(!D||hash(gml??'')!==o.h)return'byttet';if(tekst===''&&D.naa===null)return'ok';
    let ny;if(k==='c')ny=tekst?tekst+'\n':'';else if(tekst){const b=`${START}\n${tekst}\n${SLUTT}`;ny=D.naa===null?(D.for&&D.for+'\n\n')+b+'\n':D.for+b+D.etter}else{const a=D.for.replace(/\n\n$/,''),b=D.etter.replace(/^\r?\n/,'');ny=a+(a&&b&&!/\n$/.test(a)&&!/^\r?\n/.test(b)?'\n':'')+b}
    if(k==='x'&&tekst&&Buffer.byteLength(ny)>32768)return'stor';await P.mkdir(path.dirname(f),{recursive:true});try{f=await P.realpath(f)}catch{}if(gml!==null){await P.writeFile(f+'.before-maya',gml,{flag:'wx'}).catch(e=>{if(e.code!=='EEXIST')throw e});await P.writeFile(f+'.before-maya-last',gml);if(await les(f)!==gml)return'byttet'}
    const S=await skrevet();if(!await trygt(f,ny,gml))return'byttet';if(tekst)S[k]=hash(tekst);else delete S[k];await trygt(SKREV,JSON.stringify(S));return'ok'};
  // Begge klienter bruker den samme oversikten. Les neste valg først når begge filene er byttet.
  let kø=Promise.resolve();
  const etter=fn=>t=>{const svar=kø.then(()=>fn(t));kø=svar.catch(()=>{});return svar};
  return{mappe:id=>M.get(id)||'',LES:{'prosjektmulig:':mulig,'prosjektmappe:':mappe,'regler:':etter(regler),'aistatus:':aistatus,'aigrense:':grense},SKRIV:{'prosjekt:':start,'kopier:':kopi,'aiapp:':skyen,'regler:':etter(settRegler)}};
};
