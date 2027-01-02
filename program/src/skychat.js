// Claude i skyen (valgt av Mathias 2.1.2027, natt-500: ai-skykobling, ai-skystart, ai-skyliste og ai-skyvidere). Byggearket er runde5/sky.md.
// Du lager oppgaven selv på claude.ai og limer inn nøkkelen. Hvert kall starter en ekte chat, så det skjer bare når du trykker, og aldri en gang til av seg selv.
// Nøkkelen ligger låst i egen fil. Den vises aldri igjen, og står aldri i et svar til siden, en feil eller loggen. Siden sender id-en til en chat, aldri en mappe.
module.exports=d=>{
  const{fs,path,spawn,crypto,https,DIR,laas,win32}=d,P=fs.promises,nå=d.nå||Date.now,NOKKEL=path.join(DIR,'skychat.bin'),FIL=path.join(DIR,'skychat.json'),DOGN=864e5,TOMT=path.join(DIR,'ingen'),MAKS=65536,MAKSF=400,MAKSB=2e7;
  const URL1=/^https:\/\/api\.anthropic\.com\/v1\/claude_code\/routines\/trig_[A-Za-z0-9_-]{4,80}\/fire$/,NOK=/^sk-ant-oat01-[A-Za-z0-9_-]{16,400}$/,ID=/^[cxp][0-9a-f]{12}$/,GREN=/^(?![-/.])(?!.*(?:\.\.|\/\/|@\{|\.lock(?:\/|$)))[\w./+#-]{1,150}(?<![/.])$/;
  const åtte=()=>{const A='abcdefghijkmnpqrstuvwxyz23456789',b=crypto.randomBytes(8);return[...b].map(x=>A[x%32]).join('')},kort=(t,n)=>d.tekst(String(t||'').replace(/\s+/g,' '),n);
  // gaar er chatten som er på vei ut, også mens filene sendes og før den står i listen.
  let B=null,starter=false,gaar=null;const SENDT=new Map;
  // Lukkes MAYA midt i et kall, vet vi ikke om chatten startet.
  const base=()=>{if(B)return B;try{B=JSON.parse(fs.readFileSync(FIL,'utf8'))}catch{}if(!B||!Array.isArray(B.L))B={L:[]};B.L=B.L.filter(x=>x&&typeof x.nr==='string'&&typeof x.r==='string'&&x.t>0);for(const x of B.L)if(x.st==='sender')x.st='uviss';return B};
  const lagre=()=>{base().L=B.L.filter(x=>nå()-x.t<14*DOGN).slice(-60);fs.mkdirSync(DIR,{recursive:true});fs.writeFileSync(FIL+'.ny',JSON.stringify(B),{flush:true});fs.renameSync(FIL+'.ny',FIL)};
  const harNokkel=()=>fs.existsSync(NOKKEL),nokkel=async()=>{const t=await laas.les(NOKKEL,t=>{const o=JSON.parse(t);return NOK.test(o.n)&&URL1.test(o.u)});return t?JSON.parse(t):null};
  // Limt i feil felt byttes de om. Det finnes ikke noe prøvekall, så dette lagrer bare.
  const koble=async t=>{const o=JSON.parse(t);let n=String(o.n||'').trim(),u=String(o.u||'').trim();if(URL1.test(n)||NOK.test(u))[n,u]=[u,n];if(!NOK.test(n))return'nokkel';if(!URL1.test(u))return'adresse';
    if(!await laas.kan())return'laas';try{if(!await laas.lagre(NOKKEL,JSON.stringify({n,u})))return'laas'}catch{return'laas'}base();delete B.feil;delete B.ok;lagre();return'ok'};
  const fra=()=>{laas.slett(NOKKEL);base();delete B.feil;delete B.ok;lagre();return'ok'};

  // --- git ---
  // Ingen kroker, filtre eller hjelpeprogrammer fra prosjektet startes, og bare https og ssh er lov.
  const git=(cwd,a,{env={},inn=null,uten=false,tid=3e4,maks=4e6,bin=false}={})=>new Promise(ja=>{const m=d.finnProgram('git');if(!m)return ja({k:-1,t:'',e:'GIT'});const B=[];let n=0,e='',q;const E={};for(const[k,v]of Object.entries(process.env))if(!/^GIT_/i.test(k))E[k]=v;
    try{q=spawn(path.join(m,win32?'git.exe':'git'),['-c','core.fsmonitor=false','-c','core.hooksPath='+TOMT,'-c','core.quotePath=false','-c','core.longpaths=true','-c','commit.gpgsign=false','-c','gc.auto=0','-c','submodule.recurse=false','-c','push.recurseSubmodules=no','-c','push.followTags=false','-c','push.gpgSign=false','-c','protocol.allow=never',...(d.protokoller||['https','ssh']).flatMap(p=>['-c',`protocol.${p}.allow=always`]),'-c','user.name=MAYA','-c','user.email=maya@localhost',...uten?['-c','credential.helper=']:[],'--no-pager','--no-optional-locks',...a],{cwd,windowsHide:true,stdio:[inn===null?'ignore':'pipe','pipe','pipe'],timeout:tid,env:{...E,LC_ALL:'C',GIT_TERMINAL_PROMPT:'0',GCM_INTERACTIVE:'never',GIT_ASKPASS:'',SSH_ASKPASS:'',GIT_SSH_COMMAND:'ssh -oBatchMode=yes',GIT_NO_LAZY_FETCH:'1',GIT_EXTERNAL_DIFF:'',NoDefaultCurrentDirectoryInExePath:'1',...uten?{GIT_CONFIG_GLOBAL:TOMT,HOME:TOMT,USERPROFILE:TOMT,XDG_CONFIG_HOME:TOMT}:{},...env}})}catch{return ja({k:-1,t:'',e:'GIT'})}
    q.stdout.on('data',b=>{n+=b.length;if(n<=maks)B.push(b);else q.kill()});q.stderr.setEncoding('utf8');q.stderr.on('data',b=>{if(e.length<2e4)e+=b});q.on('error',()=>ja({k:-1,t:'',e:'GIT'}));q.on('close',k=>{const b=Buffer.concat(B);ja({k:n>maks?-2:k,t:bin?b:b.toString('utf8'),e})});if(inn!==null){q.stdin.on('error',()=>{});q.stdin.end(inn)}});
  const linje=async(m,a,x)=>{const r=await git(m,a,x);return r.k===0?r.t.trim():''};
  // Lenken til lageret, uten navn eller nøkler som kan stå i den.
  const REPO=/^(?:https?:\/\/(?:[^@/\s]*@)?github\.com\/|(?:ssh:\/\/)?git@github\.com[:/])([\w.-]{1,40})\/([\w.-]{1,100}?)(?:\.git)?\/?$/i;
  const lenke=u=>{const e=d.kilde?.(u);if(e)return e;const m=REPO.exec(u);if(!m||/^\.+$/.test(m[2]))return null;const r=`${m[1]}/${m[2]}`;return{r,u:/^https?:/i.test(u)?`https://github.com/${r}.git`:`git@github.com:${r}.git`,aapen:`https://github.com/${r}.git`}};
  // Bare mappen selv eller en over den, og git må høre til akkurat der. Innstillingene i prosjektet kan peke et annet sted.
  const ekte=async p=>{try{const r=await P.realpath(p);return win32?r.toLowerCase():r}catch{return''}},topp=async m=>{const t=await linje(m,['rev-parse','--show-toplevel']);if(!t)return'';const r=path.resolve(t),[a,b]=await Promise.all([ekte(r),ekte(m)]);if(!a||!b||!fs.existsSync(path.join(r,'.git')))return null;const f=path.relative(a,b);return f===''||!path.isAbsolute(f)&&f.split(path.sep)[0]!=='..'?r:null};
  const rot=async m=>{const t=await topp(m);if(t!=='')return t||'';let N=[];try{N=(await P.readdir(m,{withFileTypes:true})).filter(e=>e.isDirectory()&&fs.existsSync(path.join(m,e.name,'.git')))}catch{}if(N.length!==1)return'';const u=path.join(m,N[0].name),h=await topp(u);return h&&await ekte(h)===await ekte(u)?h:''};
  // Hvor prosjektet ligger på GitHub, og hvilken gren chatten kan begynne på: den du står på når den også ligger der, ellers hovedgrenen.
  async function lager(id){
    if(!ID.test(id))throw Error('EINVAL: project');const m0=await d.mappeTil(id);if(!m0||!path.isAbsolute(m0)||!d.erMappe(m0))return{st:'flyttet'};if(!d.finnProgram('git'))return{st:'git'};const m=await rot(m0);if(!m)return{st:'ikke'};
    const u=await linje(m,['config','--get','remote.origin.url']),l=u&&lenke(u);if(!l)return{st:'ikke'};const ref=async b=>b&&GREN.test(b)&&await linje(m,['rev-parse','-q','--verify',`refs/remotes/origin/${b}^{commit}`]);
    const her=await linje(m,['symbolic-ref','-q','--short','HEAD']),hoved=(await linje(m,['symbolic-ref','-q','--short','refs/remotes/origin/HEAD'])).replace(/^origin\//,'');
    for(const g of[her,hoved,'main','master']){const s=await ref(g);if(s)return{st:'ok',m,...l,gren:g,spiss:s,ved:await linje(m,['merge-base','HEAD',s])||s}}return{st:'tom'};
  }
  // Filer som ser ut som nøkler, kan aldri velges. Navnet sjekkes her, og innholdet både her og i det som faktisk sendes.
  const NAVN=/(?:^|\/)(?:\.env(?!\.(?:example|sample|template|dist)$)(?:\.[^/]*)?|[^/]*\.env|[^/]*\.(?:pem|key|pfx|p12|jks|keystore|ppk|kdbx|asc|ovpn|mobileprovision)|id_(?:rsa|dsa|ecdsa|ed25519)[^/]*|\.npmrc|\.envrc|[^/]*\.tfvars(?:\.json)?|[^/]*\.tfstate(?:\.[^/]*)?|wp-config[^/]*\.php|\.netrc|_netrc|\.pypirc|\.git-credentials|\.pgpass|\.htpasswd|credentials?(?:\.[^/]*)?|[^/]*(?:secret|credential|service[-_]?account|client_secret)[^/]*\.(?:json|ya?ml|toml|ini|txt|cfg|conf|properties|xml))$/i;
  const INNH=/-----BEGIN [A-Z ]*PRIVATE KEY|\bsk-(?:ant-|proj-|live-)?[A-Za-z0-9_-]{24,}|\b(?:gh[pousr]_[A-Za-z0-9]{30,}|github_pat_\w{30,}|glpat-[\w-]{18,}|hf_[A-Za-z0-9]{30,}|npm_[A-Za-z0-9]{30,}|xox[abeprs]-[\w-]{12,}|(?:sk|rk)_live_\w{16,}|whsec_\w{20,}|AKIA[0-9A-Z]{16}|AIza[\w-]{35}|ya29\.[\w-]{20,}|SG\.[\w-]{16,}\.[\w-]{16,}|eyJ[\w-]{10,}\.eyJ[\w-]{10,}\.[\w-]{10,}|[MNO][\w-]{23,27}\.[\w-]{6}\.[\w-]{27,})|discord(?:app)?\.com\/api\/webhooks\/\d+\/[\w-]{20,}|hooks\.slack\.com\/services\/\w+|:\/\/[^\s:/@'"]{1,60}:[^\s/@'"$<{]{6,}@|(?:api[_-]?key|access[_-]?key|secret|token|passwd|password|passord|client[_-]?secret|private[_-]?key)["']?\s*(?::=?|=>?)\s*["'`][^"'`\s${}<>]{12,}["'`]/i;
  // I filer med innstillinger står verdiene ofte uten hermetegn.
  const INNF=/\.(?:ini|ya?ml|properties|conf|cfg|cnf|config|toml|env|txt|sh|bat|cmd|ps1)$/i,INNU=/^[ \t]*(?:(?:export|set|-)[ \t]+)?["'$]?[\w.-]*(?:api[_-]?key|access[_-]?key|secret|token|passwd|password|passord|pwd|private[_-]?key)["']?[ \t]*[:=][ \t]*["']?(?![$%<{!]|(?:null|none|true|false|undefined)\b)[^\s"'#;$<>{}()]{6,}/im;
  const nokkelI=(b,f='')=>{const har=t=>INNH.test(t)||INNF.test(f)&&INNU.test(t);return har(b.toString('latin1'))||b.length>3&&(b[0]===255&&b[1]===254||b.includes(Buffer.from('\0k\0e\0y')))&&har(b.toString('utf16le').replace(/^\ufeff/,''))};
  // Filtrene i prosjektet kan være programmer. De slås av ved navn, og filer som bruker dem, kan ikke sendes.
  const filtre=async m=>{const r=await git(m,['config','--name-only','--get-regexp','^filter\\..*\\.(clean|process|smudge|required)$']);return[...new Set(r.t.split('\n').map(x=>x.replace(/\.(?:clean|process|smudge|required)$/i,'')).filter(x=>x&&!/[=\r]/.test(x)))].flatMap(f=>['-c',f+'.clean=','-c',f+'.process=','-c',f+'.smudge=','-c',f+'.required=false'])};
  // Alt som er annerledes på PC-en enn på GitHub: [fil, slag, hvorfor den ikke kan sendes, ny for git, sha og modus på GitHub]
  // Er det for mange, leses ingen av dem. bare: det holder å vite hvor mange det er.
  async function endret(G,bare=false){
    const F=await filtre(G.m),r=await git(G.m,[...F,'diff','--raw','-z','--no-renames','--no-ext-diff','--no-textconv','--abbrev=40','--ignore-submodules=none',G.ved]),n=await git(G.m,['ls-files','-z','--others','--exclude-standard']);if(r.k!==0||n.k!==0)return null;
    const L=[],D=r.t.split('\0');for(let i=0;i+1<D.length;i+=2){const x=/^:(\d{6}) (\d{6}) [0-9a-f]+ [0-9a-f]+ ([A-Z])/.exec(D[i]);if(!x)return null;L.push({f:D[i+1],s:x[3]==='D'?'borte':x[3]==='A'?'ny':'endret',mod:x[2],h:x[3]==='U'||x[3]==='T'||/^(?:12|16)/.test(x[1])||/^(?:12|16)/.test(x[2])?'slag':''})}
    for(const f of n.t.split('\0').filter(Boolean))L.push({f,s:'ny',mod:'100644',h:f.endsWith('/')?'slag':'',u:true});
    if(bare||L.length>MAKSF*5)return L;
    const A=L.length?await git(G.m,['check-attr','-z','--stdin','filter'],{inn:L.map(x=>x.f).join('\0')+'\0'}):{k:0,t:''};if(A.k!==0)return null;const W=A.t.split('\0');for(let i=0;i+2<W.length;i+=3)if(!/^(?:unspecified|unset)$/.test(W[i+2])){const x=L.find(x=>x.f===W[i]);if(x)x.h||='stor'}
    for(const x of L){if(d.spiller())throw Error('EBUSY');if(NAVN.test(x.f)&&x.s!=='borte')x.h='nokkel';if(x.h||x.s==='borte')continue;try{const s=await P.lstat(path.join(G.m,x.f));x.z=s.size;x.v=s.mtimeMs;if(!s.isFile())x.h='slag';else if(s.size>MAKSB)x.h='stor';else if(nokkelI(await P.readFile(path.join(G.m,x.f)),x.f))x.h='nokkel'}catch{x.h='laast'}}
    return L.sort((a,b)=>!!a.u-!!b.u||(a.f<b.f?-1:1));
  }
  const merke=(G,L)=>crypto.createHash('sha256').update(JSON.stringify([G.r,G.ved,L.map(x=>[x.f,x.s,x.h,x.z||0,x.v||0])])).digest('hex').slice(0,24);
  // Uten innlogging svarer GitHub bare på åpne lagre. Alt annet enn et klart nei er «ukjent», og da spørres det.
  const aapent=async G=>{const r=await git(DIR,['ls-remote','--heads',G.aapen],{uten:true,tid:2e4});return r.k===0?'ja':/could not read username|terminal prompts disabled|authentication failed/i.test(r.e)?'nei':'ukjent'};
  const hvorfor=r=>r.e==='GIT'?'git':/could not resolve|unable to access|timed out|failed to connect|connection|network/i.test(r.e)&&!/40[13]/.test(r.e)?'nett':/authentication|could not read|terminal prompts|40[13]|denied|not found|publickey/i.test(r.e)?'inn':/GH013|push protection|rule violations|secret/i.test(r.e)?'stoppet':'feil';
  const filer=async id=>{if(d.spiller())throw Error('EBUSY');const G=await lager(id);if(G.st!=='ok')return JSON.stringify({st:G.st});const L=await endret(G);if(!L)return'{"st":"feil"}';return JSON.stringify({st:L.length>MAKSF*5?'mange':'ok',r:G.r,gren:G.gren,h:merke(G,L),F:L.slice(0,MAKSF*5).map(x=>[x.f,x.s,x.h,x.u?1:0])})};
  // Lager en lagring oppå det som alt er på GitHub, med bare filene du valgte, og sender den som en ny gren. Grenen, filene og lageret på PC-en røres ikke: alt skrives i en egen mappe som fjernes.
  async function send(G,o){
    let L;try{L=await endret(G)}catch(e){if(e.message==='EBUSY')return{st:'spill'};throw e}if(!L||L.length>MAKSF*5)return{st:'feil'};if(merke(G,L)!==o.h)return{st:'byttet'};const V=new Set(Array.isArray(o.F)?o.F:[]),S=L.filter(x=>V.has(x.f));if(!S.length||S.length!==V.size||S.length>MAKSF||S.some(x=>x.h))return{st:'byttet'};
    const kl=crypto.createHash('sha256').update(JSON.stringify([o.h,[...V].sort()])).digest('hex');if(SENDT.has(kl))return{st:'ok',gren:SENDT.get(kl),n:S.length};if(!o.apen){const a=await aapent(G);if(a!=='nei')return{st:'apent',a,n:S.length}}
    const til=path.join(DIR,'skyut-'+åtte()),felles=path.resolve(G.m,await linje(G.m,['rev-parse','--git-common-dir'])),env={GIT_INDEX_FILE:path.join(til,'index'),GIT_OBJECT_DIRECTORY:path.join(til,'objects'),GIT_ALTERNATE_OBJECT_DIRECTORIES:path.join(felles,'objects')};
    try{
      await P.mkdir(path.join(til,'objects'),{recursive:true});const N=S.filter(x=>x.s!=='borte'),F=await filtre(G.m),sha=new Map;if(N.some(x=>/[\n\r]/.test(x.f)||x.f.startsWith('"')))return{st:'navn'};
      if(N.length){const r=await git(G.m,[...F,'hash-object','-w','--stdin-paths'],{env,inn:N.map(x=>x.f).join('\n')+'\n',tid:12e4}),H=r.t.trim().split('\n');if(r.k!==0||H.length!==N.length||!H.every(h=>/^[0-9a-f]{40,64}$/.test(h)))return{st:'feil'};N.forEach((x,i)=>sha.set(x.f,H[i]));
        // Det som sendes, leses på nytt her. En fil kan være endret siden listen ble laget.
        const c=await git(G.m,['cat-file','--batch'],{env,inn:H.join('\n')+'\n',tid:12e4,maks:1e9,bin:true});if(c.k!==0)return{st:'feil'};let p=0;for(let i=0;i<H.length;i++){const e=c.t.indexOf(10,p),z=+/ blob (\d+)$/.exec(c.t.subarray(p,e).toString())?.[1];if(!Number.isFinite(z))return{st:'feil'};if(nokkelI(c.t.subarray(e+1,e+1+z),N[i].f))return{st:'byttet'};p=e+2+z}}
      if((await git(G.m,['read-tree',G.ved],{env})).k!==0)return{st:'feil'};const i=await git(G.m,['update-index','-z','--index-info'],{env,inn:S.map(x=>x.s==='borte'?`0 ${'0'.repeat(40)}\t${x.f}\0`:`${x.mod==='100755'?'100755':'100644'} ${sha.get(x.f)}\t${x.f}\0`).join('')});if(i.k!==0)return{st:'feil'};
      const tre=await linje(G.m,['write-tree'],{env}),c=tre&&await linje(G.m,['commit-tree',tre,'-p',G.ved,'-m','Changes from this PC, sent by MAYA'],{env});if(!c)return{st:'feil'};if(d.spiller())return{st:'spill'};
      
      // Sendes fra et tomt lager, så ingenting i innstillingene til prosjektet gjelder for det som går ut.
      const ut=path.join(til,'lager'),form=await linje(G.m,['rev-parse','--show-object-format']);if((await git(til,['init','-q','--bare','--template=',...form==='sha256'?['--object-format=sha256']:[],ut])).k!==0)return{st:'feil'};if(fs.existsSync(path.join(felles,'shallow')))await P.copyFile(path.join(felles,'shallow'),path.join(ut,'shallow'));
      const gren='maya/'+åtte(),r=await git(ut,['push','-q','--no-verify',G.u,`${c}:refs/heads/${gren}`],{env:{GIT_DIR:ut,GIT_OBJECT_DIRECTORY:env.GIT_OBJECT_DIRECTORY,GIT_ALTERNATE_OBJECT_DIRECTORIES:env.GIT_ALTERNATE_OBJECT_DIRECTORIES},tid:3e5});if(r.k!==0)return{st:hvorfor(r)};SENDT.set(kl,gren);return{st:'ok',gren,n:S.length};
    }finally{await P.rm(til,{recursive:true,force:true,maxRetries:3}).catch(()=>{})}
  }

  // --- kallet ---
  // Ett kall, uten videresending til en annen adresse. ute: forbindelsen kom i stand, så chatten kan ha startet selv om svaret uteble.
  const kall=d.kall||((u,n,tekst)=>new Promise(ja=>{let ute=false,ferdig=false;const slutt=x=>{if(!ferdig){ferdig=true;clearTimeout(ur);ja(x)}},b=Buffer.from(JSON.stringify({text:tekst}));
    const q=https.request(u,{method:'POST',agent:false,headers:{Authorization:'Bearer '+n,'anthropic-version':'2026-10-21','Content-Type':'application/json','Content-Length':b.length,'User-Agent':'MAYA'}},r=>{const D=[];let z=0;r.on('data',x=>{z+=x.length;if(z<2e5)D.push(x)});r.on('end',()=>slutt({k:r.statusCode,ra:r.headers['retry-after'],t:Buffer.concat(D).toString('utf8')}));r.on('error',()=>slutt({k:0,ute:true}))});
    const ur=setTimeout(()=>{q.destroy();slutt({k:0,ute})},9e4);q.on('socket',s=>s.once('secureConnect',()=>{ute=true}));q.on('error',()=>slutt({k:0,ute}));q.end(b)}));
  const svar=r=>{let o={};try{o=JSON.parse(r.t)||{}}catch{}
    if(r.k===200){const id=String(o.claude_code_session_id||''),u=String(o.claude_code_session_url||'');return{st:'ok',id:/^[\w-]{6,80}$/.test(id)?id:'',url:/^https:\/\/claude\.ai\/code\/[\w-]{6,100}$/.test(u)?u:''}}
    if(r.k===429){const s=+r.ra,t=Number.isFinite(s)&&r.ra?nå()+s*1e3:Date.parse(r.ra||'');return{st:'mange',til:t>nå()&&t<nå()+DOGN?t:0}}
    if(r.k===400)return{st:/paused/i.test(o.error?.message||'')?'pauset':'avvist'};if(r.k===401||r.k===404)return{st:'nokkel'};if(r.k===403)return{st:'konto'};if(r.k===503)return{st:'travel'};if(!r.k&&!r.ute)return{st:'nett'};return r.k>=400&&r.k<500?{st:'avvist'}:{st:'uviss'}};
  // o: {id: en chat i prosjektet, w: navnet, tekst, send: {h, F} når filer skal med, apen: du har sagt ja til et åpent lager, foran: oppsummeringen, tit}
  async function start(t){
    const o=JSON.parse(t),E=Array.isArray(o.etter)?o.etter.slice(0,10).map(n=>d.vent?.tekst(n)||''):[],tekst=[String(o.tekst||'').replace(/\r\n?/g,'\n').trim(),...E].filter(Boolean).join('\n\nWhen that is done, do this next:\n'),foran=String(o.foran||'').trim();if(!tekst||typeof o.w!=='string'||o.w.length>300)throw Error('EINVAL: text');if(E.some(t=>!t))return'{"st":"etter"}';if(d.spiller())return'{"st":"spill"}';if(starter)return'{"st":"opptatt"}';starter=true;gaar=o.videre===true?[o.id,nå(),'','sender']:null;let x=null;
    try{
      const G=await lager(o.id);if(G.st!=='ok')return JSON.stringify({st:G.st});const nr=åtte(),gren='claude/maya-'+nr,hel=fraG=>`Repository: ${G.r}\nStart from: ${fraG}\nWork on: ${gren}\nPull request: yes\n\n${foran?foran+'\n\n':''}${tekst}`;if(hel(G.gren).length>MAKS-200)return'{"st":"lang"}';
      const N=await nokkel();if(!N)return JSON.stringify({st:harNokkel()?'laas':'uten'});let fraG=G.gren;if(o.send){const s=await send(G,{...o.send,apen:o.apen===true});if(s.st!=='ok')return JSON.stringify(['apent','byttet','spill'].includes(s.st)?s:{st:'send',hva:s.st});fraG=s.gren}
      if(d.spiller())return'{"st":"spill"}';x={nr,r:G.r,w:o.w,fra:o.id,base:fraG,tit:kort(o.tit||tekst.split('\n')[0],120),tekst:tekst.slice(0,2e4),t:nå(),st:'sender',b0:G.spiss,...(E.length?{E:o.etter.slice(0,10).map(n=>[n,d.vent.tid(n)])}:{}),...(o.videre===true?{v:1}:{}),...(o.natt===true?{n:1}:{})};base().L.push(x);lagre();
      const s=svar(await kall(N.u,N.n,hel(fraG)));if(s.st==='ok'){Object.assign(x,{st:'ok',url:s.url,sid:s.id});B.ok=nå();delete B.feil;tatt(x)}else if(s.st==='uviss')x.st='uviss';else{B.L=B.L.filter(y=>y!==x);if(['nokkel','pauset','konto'].includes(s.st))B.feil=s.st}lagre();return JSON.stringify({...s,nr:x.nr,id:undefined})}
    catch(e){if(x&&x.st==='sender'){x.st='uviss';try{lagre()}catch{}return JSON.stringify({st:'uviss',nr:x.nr})}console.warn('skychat:',e.code||e.name||'error');return'{"st":"feil"}'}finally{starter=false;gaar=null}
  }

  // --- listen ---
  // Grenene og pull requestene leses fra GitHub med git, så private lagre også virker. Om en pull request er lukket, vet vi bare når lageret er åpent for alle.
  // Det som ventet på chatten på PC-en, ble med til skyen. Kom det ikke noe svar, tas det først bort når grenen er kommet.
  // Er listen låst akkurat da, prøves det igjen ved neste lesing.
  const tatt=x=>{const E=(x.E||[]).filter(([n,t])=>d.vent?.ta(n,t)===false);if(E.length)x.E=E;else delete x.E};
  let lest=0,leser=null;const PRK=x=>Number.isInteger(x?.number)&&x.number>0;
  async function hent(){
    const L=base().L.filter(x=>!x.borte),R=Map.groupBy(L,x=>x.r);let nytt=false;
    for(const[r,X]of R){if(d.spiller())return;const G=await lager(X.at(-1).fra).catch(()=>null);const u=G?.st==='ok'&&G.r===r?G.u:`https://github.com/${r}.git`,q=await git(DIR,['ls-remote',u,...X.map(x=>`refs/heads/claude/maya-${x.nr}`),...new Set(X.map(x=>x.base).filter(b=>GREN.test(b||'')).map(b=>'refs/heads/'+b)),'refs/pull/*/head'],{tid:3e4});if(q.k!==0)continue;
      const H=new Map,N=new Map,S=new Map;let topp=0;for(const l of q.t.split('\n')){const h=/^([0-9a-f]{40,64})\trefs\/heads\/(.+)$/.exec(l);if(h)S.set(h[2],h[1]);const m=/^([0-9a-f]{40,64})\trefs\/(?:heads\/claude\/maya-([a-z0-9]{8})|pull\/(\d+)\/head)$/.exec(l);if(m?.[2])H.set(m[2],m[1]);else if(m){N.set(m[1],Math.max(+m[3],N.get(m[1])||0));topp=Math.max(topp,+m[3])}}
      let A=null;if(X.some(x=>H.has(x.nr)||x.pr))try{const p=await d.nettJson('api.github.com',`/repos/${r}/pulls?state=all&sort=created&direction=desc&per_page=60`);if(Array.isArray(p))A=p.filter(PRK)}catch{}
      for(const x of X){const s=H.get(x.nr);if(s&&!x.g){x.g=nå();nytt=true}if(s&&x.st==='uviss'){x.st='ok';nytt=true}if(x.E&&x.st==='ok'){tatt(x);nytt=true}const a=A?.find(p=>p.head?.ref==='claude/maya-'+x.nr),
        // En ny gren uten lagringer peker på det samme som den begynte på, og det kan en gammel pull request også gjøre.
        g=s&&s!==S.get(x.base)&&s!==x.b0&&N.get(s),n=a?.number||(g>(x.p0||0)?g:0);if(!s&&!x.g&&topp>(x.p0||0)){x.p0=topp;nytt=true}if(n&&x.pr!==n){x.pr=n;nytt=true}if(a&&(a.state==='closed')){x.borte=1;nytt=true}}}
    if(nytt)lagre();
  }
  const vis=()=>{const b=base();return JSON.stringify({paa:harNokkel(),prov:!!b.ok,feil:b.feil||'',L:b.L.filter(x=>!x.borte&&x.st!=='sender'&&nå()-x.t<14*DOGN).sort((p,q)=>q.t-p.t).map(({nr,r,w,fra,tit,tekst,t,st,url,g,pr,base,n})=>({...(n?{n}:{}),nr,r,w,fra,tit,tekst,t,st,url:url||'',g:g||0,pr:pr||0,base})),V:[...b.L.filter(x=>x.v&&!(gaar&&x.st==='sender')).map(x=>[x.fra,x.t,x.nr,x.st]),...(gaar?[gaar]:[])]})};
  const les=async v=>{if(v==='ny'&&!d.spiller()&&base().L.some(x=>!x.borte)){if(nå()-lest>=3e5||nå()<lest){lest=nå();leser=hent().catch(()=>{}).finally(()=>{leser=null})}await leser}return vis()};
  const bort=nr=>{const x=base().L.find(x=>x.nr===nr);if(!x)return'borte';x.borte=1;lagre();return'ok'},tilbake=nr=>{const x=base().L.find(x=>x.nr===nr);if(!x)return'borte';delete x.borte;lagre();return'ok'};
  const info=async id=>{const G=await lager(id);if(G.st!=='ok')return JSON.stringify({st:G.st});if(d.spiller())return JSON.stringify({st:'ok',r:G.r,gren:G.gren,n:0});const L=await endret(G,true);return JSON.stringify({st:'ok',r:G.r,gren:G.gren,n:L?L.length:0})};
  return{LES:{'skychat:':les,'skychatlager:':info,'skychatfiler:':filer,'skychatapen:':async id=>{const G=await lager(id);return G.st==='ok'&&!d.spiller()?aapent(G):'ukjent'}},SKRIV:{'skychatkoble:':koble,'skychatfra:':fra,'skychatstart:':start,'skychatbort:':bort,'skychattilbake:':tilbake},start,lager,send,iGang:()=>starter,_:{git,svar,kall,nokkelI,NAVN,lenke,nullstill:()=>{lest=0;B=null}}};
};
