// «Always» på et spørsmål fra Claude Code (Mathias valgte A 2.1.2027, natt-100: ai-alltid). Du sier ja én gang til akkurat den kommandoen i akkurat den mappen. Ligger i utgaven og lastes av aichat.js.
// Listen er MAYA sin egen, og Claude Code sine innstillinger røres ikke. Derfor ses kommandoen etter på nytt hver gang: har skriptet bak den endret seg og kan slette eller sende noe, blir du spurt som før.
// Bare kjente kommandoer som prøver, bygger eller leser, kan velges. Alt MAYA ikke kjenner, får ingen Always-knapp.
module.exports=({fs,path,DIR,win32,crypto,sletter})=>{
  const P=fs.promises,F=path.join(DIR,'ai-alltid.json'),MAKS=100,STOR=3e5;
  // Ett navn på noe som prøver eller bygger: test, test:unit, lint-fix, build.
  const ORD='(?:test|tests|lint|build|check|checks|type-?check|types|tsc|compile|format|fmt|e2e|unit|coverage|verify)',NAVN=new RegExp(`^${ORD}(?:[:_.-][\\w:.-]*)?$`,'i'),VERK=/^(?:vitest|jest|tsc|eslint|prettier|mocha|ava|stylelint|biome|playwright)$/i,PYVERK=/^(?:pytest|unittest|mypy|ruff|black|flake8|pyright)$/i;
  // Ord som sier at noe går ut av PC-en, koster penger eller flytter noe ut på nettet.
  const UT=/(?:^|[^a-z])(?:push|publish\w*|deploy\w*|releas\w*|upload\w*|send\w*|e?mail\w*|notify|webhooks?|pay\w*|purchas\w*|buy|checkout|stripe|vipps|paypal|curl|wget|ssh|scp|sftp|ftp|rsync|rclone|gh|vercel|netlify|wrangler|firebase|butler|twine|iwr|irm|invoke-webrequest|invoke-restmethod|aws|gcloud|az|heroku|flyctl|docker|kubectl|terraform)(?![a-z])/i,
    // I kode: det som åpner nettet, eller starter et av programmene over.
    UTKODE=/\bfetch\s*\(|\baxios\b|\bXMLHttpRequest\b|\bnodemailer\b|\bsmtplib\b|\burllib\b|\bhttpx\b|\baiohttp\b|\brequests\.\w+\s*\(|\bsocket\.(?:socket|create_connection)\b|\bhttps?\.(?:request|get)\s*\(|\b(?:net|tls)\.(?:connect|createConnection)\s*\(|\bWebSocket\s*\(|\bsendBeacon\b|\bgit\s+push\b|['"`]push['"`]|\b(?:npm|yarn|pnpm|cargo)\s+publish\b|(?:^|['"`;&|\s])(?:curl|wget|ssh|scp|sftp|rsync|rclone|twine|vercel|netlify|wrangler|butler)(?=['"`\s])/im;
  const SKRIPT=/\.(?:js|mjs|cjs|ts|mts|cts|py|sh|bash|ps1|bat|cmd)$/i,INNE=x=>!!x&&x[0]!=='-'&&x.length<200&&!/^(?:[a-z]:|[\\/~])/i.test(x)&&!x.split(/[\\/]/).includes('..');
  // Ordene i kommandoen, eller null når den er satt sammen av flere, har jokertegn, anførsel eller variabler.
  const del=k=>typeof k==='string'&&k.length<=300&&/^[A-Za-z0-9][\w@.:=+,/\\ -]*$/.test(k)&&k===k.trim()?k.split(/ +/):null;
  const PAKKE=/^(?:npm|pnpm|yarn|bun)$/i;
  // Hva kommandoen starter: {skript: navnet i package.json} eller {fil: et skript} eller {}. null er ukjent.
  const kjent=A=>{
    const[a,b,c]=A,k=a.toLowerCase();if(A.slice(1).some(x=>/^(?:-C|-F|-w|-c|-e|-p|-r|--(?:prefix|cwd|dir|filter|workspaces?|recursive|config|rootdir|root|eval|print|require|import|loader|exec|output|o|ext-diff|textconv|upload-pack|receive-pack|open-files-in-pager|global|script-shell|node-options|max-old-space.*)(?:=.*)?)$/.test(x)))return null;
    if(PAKKE.test(k)){if(/^(?:run|run-script)$/.test(b))return c&&NAVN.test(c)?{skript:c}:null;if(k==='bun'&&b==='test')return{};return b&&/^(?:test|t|tst)$/.test(b)?{skript:'test'}:k!=='npm'&&k!=='bun'&&b&&NAVN.test(b)?{skript:b}:null}
    if(k==='npx')return b&&VERK.test(b)?{}:null;if(VERK.test(k))return k==='playwright'&&b!=='test'?null:{};if(PYVERK.test(k))return{};
    if(/^(?:python3?|py)$/.test(k)){if(b==='-m')return c&&PYVERK.test(c)?{}:null;return INNE(b)&&/\.py$/i.test(b)?{fil:b}:null}
    if(k==='node')return/^--test(?:$|-reporter)/.test(b||'')?A.slice(2).every(x=>INNE(x)||/^--test-/.test(x))?{filer:A.slice(2).filter(INNE)}:null:INNE(b)&&/\.[cm]?js$/i.test(b)?{fil:b}:null;
    if(k==='cargo'||k==='go'||k==='dotnet')return/^(?:test|build|check|clippy|fmt|vet)$/.test(b||'')?{}:null;if(/^(?:make|gmake)$/.test(k))return b&&A.slice(1).every(x=>NAVN.test(x))?{make:true}:null;
    if(k==='git')return/^(?:status|diff|log|show)$/.test(b||'')?{}:null;return null;
  };
  const lesF=async f=>{try{const s=await P.stat(f);if(!s.isFile()||s.size>STOR)return null;return await P.readFile(f,'utf8')}catch{return null}};
  // Det som står bak navnet i package.json, og filene det nevner. Kan noe av det ikke leses, er svaret nei.
  const skriptOk=async(m,navn,n,sett)=>{
    if(n>5)return false;let S;try{S=JSON.parse(await lesF(path.join(m,'package.json'))).scripts}catch{return false}if(!S||typeof S!=='object'||typeof S[navn]!=='string'||!Object.hasOwn(S,navn))return false;
    for(const x of['pre'+navn,navn,'post'+navn]){const t=Object.hasOwn(S,x)?S[x]:'';if(typeof t!=='string')return false;if(!t||sett.has('s:'+x))continue;sett.add('s:'+x);if(t.length>2e3||/[`$<]|%\w+%|https?:/.test(t)||UT.test(t)||UTKODE.test(t))return false;
      for(const d of t.split(/&&|\|\||[;&|\n]/)){const A=d.trim().split(/\s+/).map(y=>y.replace(/^["']|["']$/g,''));if(PAKKE.test(A[0])){const k=/^(?:run|run-script)$/.test(A[1])?A[2]:A[1]==='t'?'test':A[1];if(k&&Object.hasOwn(S,k)&&!await skriptOk(m,k,n+1,sett))return false}for(const y of A)if(SKRIPT.test(y)&&!/[*?{]/.test(y)&&!await filOk(m,y,sett))return false}}
    return true};
  const filOk=async(m,f,sett)=>{if(!INNE(f))return false;if(sett.has('f:'+f))return true;sett.add('f:'+f);const t=await lesF(path.join(m,f));return t!==null&&!UTKODE.test(t)};
  // Kan du velge Always for dette? Det samme spørres hver gang regelen skal brukes.
  const kan=async(v,inn,mappe)=>{
    if(!sletter||v!=='Bash'&&v!=='PowerShell'||!inn||typeof inn!=='object'||Object.keys(inn).some(k=>!['command','description','timeout'].includes(k))||typeof mappe!=='string'||!path.isAbsolute(mappe))return false;
    const A=del(inn.command),K=A&&kjent(A);if(!K||UT.test(A.join(' ')))return false;const sett=new Set;
    if(K.skript&&!await skriptOk(mappe,K.skript,0,sett)||K.fil&&!await filOk(mappe,K.fil,sett))return false;for(const f of K.filer||[])if(SKRIPT.test(f)&&!await filOk(mappe,f,sett))return false;
    if(K.make){let t=null;for(const n of['GNUmakefile','makefile','Makefile'])t??=await lesF(path.join(mappe,n));if(t===null||UT.test(t)||UTKODE.test(t))return false}
    return await sletter(v,inn,mappe,mappe)===null};
  /* ---------- Listen ---------- */
  // {id, v: verktøyet, c: kommandoen, m: mappen, t: når, n: ganger brukt}. Er filen låst, er den ikke tom: da gjelder ingen regel, og den skrives ikke over.
  const gyldig=x=>x&&/^[0-9a-f]{12}$/.test(x.id)&&(x.v==='Bash'||x.v==='PowerShell')&&!!del(x.c)&&typeof x.m==='string'&&path.isAbsolute(x.m)&&Number.isFinite(x.t);
  let L=[],lest=false;const les=()=>{if(lest)return true;let t;try{t=fs.readFileSync(F,'utf8')}catch(e){if(e.code!=='ENOENT')return false;lest=true;return true}try{const J=JSON.parse(t);if(!Array.isArray(J))throw 0;L=J.filter(gyldig).slice(-MAKS).map(({id,v,c,m,t,n})=>({id,v,c,m,t,n:Number.isInteger(n)&&n>0?n:0}))}catch{try{fs.copyFileSync(F,F+'.skadet')}catch{return false}L=[]}lest=true;return true};
  const lagre=ny=>{fs.writeFileSync(F+'.tmp',JSON.stringify(ny),{mode:0o600,flush:true});fs.renameSync(F+'.tmp',F);L=ny};
  const mp=m=>{const x=path.resolve(m);return win32?x.toLowerCase():x},finn=(v,c,m)=>L.find(x=>x.v===v&&x.c===c&&mp(x.m)===mp(m));
  return{kan,
    // Brukes regelen, telles det, så du ser på listen at den er i bruk.
    er:async(v,inn,m)=>{if(!les()||typeof inn?.command!=='string'||typeof m!=='string')return false;const x=finn(v,inn.command,m);if(!x||!await kan(v,inn,m)||!L.includes(x))return false;try{lagre(L.map(y=>y===x?{...x,n:x.n+1}:y))}catch{}return true},
    legg:(v,inn,m)=>{if(!les())throw Error('EBUSY: ai-alltid.json');const x=finn(v,inn.command,m);if(x)return x.id;const ny={id:crypto.randomBytes(6).toString('hex'),v,c:inn.command,m,t:Date.now(),n:0};lagre([...L,ny].slice(-MAKS));return ny.id},
    // Siden får bare navnet på mappen.
    liste:()=>{if(!les())throw Error('EBUSY: ai-alltid.json');return JSON.stringify(L.map(x=>({id:x.id,c:x.c,w:path.basename(x.m),t:x.t,n:x.n})))},
    bort:id=>{if(!les())throw Error('EBUSY: ai-alltid.json');const ny=id==='alle'?[]:L.filter(x=>x.id!==id);if(ny.length===L.length)return'borte';lagre(ny);return'ok'}};
};
