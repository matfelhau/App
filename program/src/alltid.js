// «Always» på et spørsmål fra Claude Code (Mathias valgte A 2.1.2027, natt-100: ai-alltid). Du sier ja én gang til akkurat den kommandoen i akkurat den mappen. Ligger i utgaven og lastes av aichat.js.
// Listen er MAYA sin egen, og Claude Code sine innstillinger røres ikke. Derfor ses kommandoen etter på nytt hver gang: er skriptet bak den, eller en fil det henter inn, endret siden du sa ja, blir du spurt som før.
// Alt her er lister over det som er kjent. Det MAYA ikke kjenner eller ikke kan følge, får ingen Always-knapp. Det et prøveprogram finner selv (filene med prøver), leses ikke.
module.exports=({fs,path,DIR,win32,crypto,sletter})=>{
  const P=fs.promises,F=path.join(DIR,'ai-alltid.json'),MAKS=100,STOR=3e5,re=(...L)=>new RegExp(`^(?:${L.join('|')})$`,'i');
  // Navn i package.json du kan velge: test, test:unit, lint-fix, build.
  const NAVN=/^(?:test|tests|lint|build|check|checks|type-?check|types|tsc|compile|format|fmt|e2e|unit|coverage|verify)(?:[:_.-][\w:.-]*)?$/i;
  // Programmene som prøver, ser etter eller bygger, og ordet som må stå først når programmet også kan annet.
  const VERK=re('vitest','jest','tsc','vue-tsc','svelte-check','eslint','prettier','mocha','ava','stylelint','biome','oxlint','playwright','vite','webpack','rollup','esbuild','tsup'),ORDRE={playwright:['test'],vite:['build'],biome:['check','lint','format','ci']},PYVERK=re('pytest','unittest','mypy','ruff','black','flake8','pyright');
  const PAKKE=re('npm','pnpm','yarn','bun'),TSKJOR=re('tsx','ts-node');
  // Valgene som kan følge med. Alt annet kan peke på en fil eller et program som MAYA ikke har sett.
  const FLAGG=/^(?:--|-[qvxsku]|-vv|-\d+|--(?:run|silent|quiet|verbose|coverage|ci|fix|write|check|noemit|no-emit|pretty|strict|release|all|bail|passwithnotests|runinband|no-color|color|stat|oneline|cached|staged|name-only|name-status|short|porcelain|graph|lf|test|grep|testnamepattern|skiplibcheck|ext|max-warnings|no-coverage|watch=false|watchall=false|minify|bundle|test-only|test-concurrency|(?:test-)?reporter=(?:dot|spec|verbose|default|tap|list|line|json))(?:=[\w.,-]*)?)$/i;
  // Ord som sier at noe går ut av PC-en eller koster penger.
  const UT=/(?:^|[^a-z])(?:push|publish\w*|deploy\w*|releas(?!e(?![a-z]))\w*|upload\w*|send\w*|e?mail\w*|notify|webhooks?|pay\w*|purchas\w*|buy|checkout|stripe|vipps|paypal|curl|wget|ssh|scp|sftp|ftp|rsync|rclone|gh|vercel|netlify|wrangler|firebase|butler|twine|iwr|irm|aws|gcloud|az|heroku|flyctl|docker|kubectl|terraform)(?![a-z])/i;
  // I kode: det som åpner nettet, starter et annet program, sletter, eller lager kode mens den kjører.
  const KODE=/\bfetch\b|\baxios\b|\bXMLHttpRequest\b|\bWebSocket\b|\bEventSource\b|\bsendBeacon\b|\bchild_process\b|\b(?:exec|spawn|fork|execFile)(?:Sync)?\s*\(|\bBun\b|\bDeno\b|\beval\b|\bFunction\s*\(|\bgetBuiltinModule\b|\bcreateRequire\b|\bprocess\s*\.\s*(?:binding|dlopen|mainModule)|\b(?:globalThis|global|process|module|window)\s*\[|\[[^\]\n]*['"`][^\]\n]*\+[^\]\n]*\]|\b(?:rm|rmdir|unlink|del|remove|rmtree|truncate)(?:Sync)?\b|\brimraf\b|\bemptyDir|\bremoveSync\b|\bsubprocess\b|\bos\s*\.\s*(?:system|popen|exec\w*|spawn\w*|startfile)|\b__import__\b|\b__builtins__\b|\bimportlib\b|\bgetattr\s*\(|\bctypes\b|\bgit\s+push\b|\\u[0-9a-f{]|\\x[0-9a-f]/i;
  // Pakkene en fil kan hente uten at noe går ut: de i Node og Python som bare regner og leser, og de som hører til prøving og bygging.
  const INNPAKKE=re('(?:node:)?(?:fs|fs/promises|path|os|util|assert|assert/strict|url|crypto|events|perf_hooks|readline|timers|timers/promises|buffer|stream|zlib|string_decoder|querystring)','node:test','vite','vitest','vitest/config','jest','@jest/globals','mocha','chai','expect','sinon','typescript','typescript-eslint','globals','eslint(?:-[\\w-]+)?(?:/[\\w-]+)?','@eslint/[\\w/.-]+','@typescript-eslint/[\\w-]+','@vitejs/[\\w-]+','@sveltejs/[\\w/-]+','@playwright/test','@babel/[\\w-]+','@testing-library/[\\w/-]+','tailwindcss','autoprefixer','postcss','react','react-dom','vue','svelte','jsdom','yaml','semver','picocolors','chalk');
  const PYPAKKE=re('json','sys','os','os\\.path','re','math','cmath','pathlib','time','datetime','random','collections(?:\\.abc)?','itertools','functools','operator','typing','dataclasses','unittest(?:\\.mock)?','pytest','csv','io','string','enum','copy','hashlib','argparse','textwrap','statistics','decimal','fractions','abc','contextlib','logging','numpy','bisect','heapq','pprint','traceback','__future__');
  // Oppsettet til prøveprogrammene, øverst i mappen. De leses av seg selv når programmet starter.
  const OPPSETT=/^(?:\.?[a-z]+(?:\.[a-z]+)?\.config\.[cm]?[jt]s|\.[a-z]+rc\.[cm]?js|conftest\.py|setup\.py)$/i;
  const SKRIPT=/\.(?:[cm]?js|[cm]?ts|[jt]sx|py)$/i,INNE=x=>!!x&&x[0]!=='-'&&x.length<200&&!/^(?:[a-z]:|[\\/~])/i.test(x)&&!x.split(/[\\/]/).includes('..');
  // Ordene i kommandoen, eller null når den er satt sammen av flere, har jokertegn, anførsel eller variabler.
  const del=k=>typeof k==='string'&&k.length<=300&&/^[A-Za-z0-9][\w@.:=+,/\\ -]*$/.test(k)&&k===k.trim()?k.split(/ +/):null;
  const lesF=async f=>{try{const s=await P.stat(f);if(!s.isFile()||s.size>STOR)return null;return await P.readFile(f,'utf8')}catch{return null}},finnes=async f=>{try{await P.stat(f);return true}catch{return false}};
  const NEI=()=>{throw NEI},krev=x=>x||NEI();
  /* ---------- Følg kommandoen ---------- */
  // m er mappen, L er alt som er lest (til avtrykket), S er skriptene i package.json.
  const folg=(m,L)=>{
    let S=null;const sett=new Set,ny=k=>{if(sett.has(k))return false;sett.add(k);krev(sett.size<=80);return true};
    const pakke=async()=>{if(S)return S;const t=krev(await lesF(path.join(m,'package.json')));let J;try{J=JSON.parse(t)}catch{NEI()}krev(J&&typeof J==='object'&&J.scripts&&typeof J.scripts==='object');const rc=await lesF(path.join(m,'.npmrc'));krev(!rc||!/script-shell|node-options|prefix|shell-emulator/i.test(rc));L.push(['npmrc',rc||'']);return S=J.scripts};
    // Oppsettet som står i selve package.json, kan peke på filer. Da følges det ikke.
    const oppsett=async()=>{if(!ny('oppsett'))return;const t=await lesF(path.join(m,'package.json'));if(t!==null){let J;try{J=JSON.parse(t)}catch{NEI()}const o=JSON.stringify(['jest','ava','mocha','babel','eslintConfig','prettier','stylelint','vitest'].map(k=>J?.[k]??0));krev(!/rootDir|\.\/|\.[cm]?[jt]s\b|require|setup/i.test(o));L.push(['oppsett',o])}
      let D;try{D=await P.readdir(m)}catch{NEI()}for(const f of D.filter(f=>OPPSETT.test(f)).sort())await fil(f)};
    const fil=async f=>{krev(INNE(f));f=path.normalize(f);if(!ny('f:'+f))return;const t=await lesF(path.join(m,f));krev(t!==null);L.push([f,t]);if(/\.json$/i.test(f))return;krev(SKRIPT.test(f)&&!KODE.test(t));const D=path.dirname(f);
      if(/\.py$/i.test(f)){krev(!/\\\r?\n/.test(t));for(const[,fra,hva,rett]of t.matchAll(/(?:^|[;:])[ \t]*(?:from[ \t]+(\.*[\w.]*)[ \t]*import\b[ \t]*([^\n;#]*)|import[ \t]+([^\n;#]+))/gm)){
          const navn=(hva??rett).split(',').map(x=>x.trim().split(/\s/)[0]).filter(Boolean),prik=fra?fra.match(/^\.*/)[0].length:0,base=(fra||'').slice(prik);
          for(const x of fra!==undefined?[base,...navn.map(y=>'+'+y)]:navn){const til=x[0]==='+',g=(til?(base?base+'.':'')+x.slice(1):x).replace(/\./g,'/');if(!g)continue;let fant=false;for(const r of prik?[path.join(D,'../'.repeat(prik-1))]:[D,'.'])for(const e of['.py','/__init__.py']){const h=path.join(r,g+e);krev(INNE(h));if(await finnes(path.join(m,h))){fant=true;await fil(h)}}
            if(fant&&!til)krev(!/\(/.test(hva||''));if(!fant&&!til)krev(!prik&&PYPAKKE.test(x))}}return}
      const H=[...t.matchAll(/(?:\brequire\s*\(\s*|\bimport\s*\(\s*|\bimport\s*|\bfrom\s*)(['"`])([^'"`\n]*)\1/g)];krev((t.match(/\brequire\b/g)||[]).length===H.filter(h=>/^require/.test(h[0])).length&&(t.match(/\bimport\s*\(/g)||[]).length===H.filter(h=>/^import\s*\(/.test(h[0])).length);
      for(const[,,x]of H){krev(!x.includes('$'));if(x[0]!=='.'){krev(INNPAKKE.test(x));continue}const V=['','.js','.cjs','.mjs','.ts','.mts','.cts','.tsx','.jsx','.json','/index.js','/index.ts'].map(e=>x+e);if(/\.[cm]?js$/.test(x))V.push(x.replace(/js$/,'ts'));let fant=false;
        krev(!await finnes(path.join(m,D,x+'.node'))&&!await finnes(path.join(m,D,x,'package.json')));for(const v of V){const h=path.join(D,v);krev(INNE(h)||h==='.');if(await lesF(path.join(m,h))!==null){fant=true;await fil(h)}}krev(fant)}};
    const flagg=A=>A.every(x=>x[0]==='-'?FLAGG.test(x):INNE(x));
    const skript=async navn=>{const S=await pakke();krev(typeof navn==='string'&&Object.hasOwn(S,navn)&&typeof S[navn]==='string');for(const x of['pre'+navn,navn,'post'+navn]){const t=Object.hasOwn(S,x)?S[x]:'';if(!t||!ny('s:'+x))continue;krev(typeof t==='string'&&t.length<=2e3&&!/[`$<>()\n\\]|%\w+%|https?:/.test(t)&&!UT.test(t));L.push(['skript '+x,t]);
        for(const d of t.split(/&&|\|\||[;&|]/)){const A=krev(d.trim()).split(/\s+/).map(y=>y.replace(/^(["'])(.*)\1$/,'$2'));krev(!A.some(y=>/["']/.test(y)));await start(A,false)}}};
    // A er ordene i én kommando. valgt: Mathias ser den selv, så navnet må si at den prøver eller bygger.
    const start=async(A,valgt)=>{const k=A[0].toLowerCase(),b=A[1]||'',R=A.slice(1);
      if(PAKKE.test(k)){const kjor=/^(?:run|run-script)$/.test(b),navn=kjor?A[2]:/^(?:test|t|tst)$/.test(b)?'test':k!=='npm'&&k!=='bun'?b:NEI();krev(!(k==='bun'&&!kjor)&&(!valgt||NAVN.test(navn||''))&&flagg(A.slice(kjor?3:2)));return skript(navn)}
      if(k==='cross-env'){krev(!valgt);const i=R.findIndex(x=>!x.includes('='));krev(i>0&&R.slice(0,i).every(x=>/^(?:NODE_ENV|CI|TZ|FORCE_COLOR|NO_COLOR)=[\w./-]*$/.test(x)));return start(R.slice(i),false)}
      if(k==='npx'){krev(VERK.test(b));return start(R,valgt)}
      if(VERK.test(k)){krev(!ORDRE[k]||ORDRE[k].includes(b));const T=[...R];if(k==='tsc'){const i=T.findIndex(x=>/^(?:-p|--project|-b|--build)$/.test(x));if(i>=0)T.splice(i,1)}krev(flagg(T));if(!/^(?:tsc|vue-tsc)$/.test(k))await oppsett();return}
      if(PYVERK.test(k)){krev(flagg(R));return oppsett()}
      if(/^(?:python3?|py)$/.test(k)){if(b==='-m'){krev(PYVERK.test(A[2]||'')&&flagg(A.slice(3)));return oppsett()}krev(/\.py$/i.test(b)&&flagg(A.slice(2)));return fil(b)}
      if(k==='node'&&b==='--test'){krev(flagg(A.slice(2)));for(const f of A.slice(2))if(f[0]!=='-'&&SKRIPT.test(f)&&!/[*?{]/.test(f))await fil(f);return}
      if(k==='node'||TSKJOR.test(k)){krev(SKRIPT.test(b)&&flagg(A.slice(2)));return fil(b)}
      if(k==='cargo'||k==='go'){krev(/^(?:test|build|check|clippy|fmt|vet)$/.test(b)&&flagg(A.slice(2))&&!await finnes(path.join(m,'build.rs'))&&!await finnes(path.join(m,'.cargo')));return}
      if(k==='git'){krev(/^(?:status|diff|log|show)$/.test(b)&&A.slice(2).every(x=>x[0]==='-'?FLAGG.test(x):INNE(x)));return}
      NEI()};
    return start};
  // Kan du velge Always for dette? Svaret er et avtrykk av alt som ble lest, eller false. Det samme spørres hver gang regelen skal brukes.
  const kan=async(v,inn,mappe)=>{
    if(!sletter||v!=='Bash'&&v!=='PowerShell'||!inn||typeof inn!=='object'||Object.keys(inn).some(k=>!['command','description','timeout'].includes(k))||typeof mappe!=='string'||!path.isAbsolute(mappe))return false;
    const A=del(inn.command),L=[];if(!A||UT.test(A.join(' ')))return false;
    try{await folg(mappe,L)(A,true)}catch(e){if(e===NEI)return false;throw e}
    if(await sletter(v,inn,mappe,mappe)!==null)return false;
    return crypto.createHash('sha256').update(JSON.stringify(L)).digest('hex').slice(0,32)};
  /* ---------- Listen ---------- */
  // {id, v: verktøyet, c: kommandoen, m: mappen, t: når, n: ganger brukt, a: avtrykket av det du sa ja til}. Er filen låst, er den ikke tom: da gjelder ingen regel, og den skrives ikke over.
  const gyldig=x=>x&&/^[0-9a-f]{12}$/.test(x.id)&&(x.v==='Bash'||x.v==='PowerShell')&&!!del(x.c)&&typeof x.m==='string'&&path.isAbsolute(x.m)&&Number.isFinite(x.t)&&/^[0-9a-f]{32}$/.test(x.a);
  let L=[],lest=false;const les=()=>{if(lest)return true;let t;try{t=fs.readFileSync(F,'utf8')}catch(e){if(e.code!=='ENOENT')return false;lest=true;return true}try{const J=JSON.parse(t);if(!Array.isArray(J))throw 0;L=J.filter(gyldig).slice(-MAKS).map(({id,v,c,m,t,n,a})=>({id,v,c,m,t,a,n:Number.isInteger(n)&&n>0?n:0}))}catch{try{fs.copyFileSync(F,F+'.skadet')}catch{return false}L=[]}lest=true;return true};
  const lagre=ny=>{fs.writeFileSync(F+'.tmp',JSON.stringify(ny),{mode:0o600,flush:true});fs.renameSync(F+'.tmp',F);L=ny};
  const mp=m=>{const x=path.resolve(m);return win32?x.toLowerCase():x},finn=(v,c,m)=>L.find(x=>x.v===v&&x.c===c&&mp(x.m)===mp(m));
  return{kan,
    // Brukes regelen, telles det, så du ser på listen at den er i bruk.
    er:async(v,inn,m)=>{if(!les()||typeof inn?.command!=='string'||typeof m!=='string')return false;const x=finn(v,inn.command,m);if(!x||await kan(v,inn,m)!==x.a||!L.includes(x))return false;try{lagre(L.map(y=>y===x?{...x,n:x.n+1}:y))}catch{}return true},
    legg:(v,inn,m,a)=>{if(!/^[0-9a-f]{32}$/.test(a))throw Error('EINVAL: always');if(!les())throw Error('EBUSY: ai-alltid.json');const x=finn(v,inn.command,m);if(x&&x.a===a)return x.id;const ny={id:crypto.randomBytes(6).toString('hex'),v,c:inn.command,m,t:Date.now(),n:0,a};lagre([...L.filter(y=>y!==x),ny].slice(-MAKS));return ny.id},
    // Siden får bare navnet på mappen.
    liste:()=>{if(!les())throw Error('EBUSY: ai-alltid.json');return JSON.stringify(L.map(x=>({id:x.id,c:x.c,w:path.basename(x.m),t:x.t,n:x.n})))},
    bort:id=>{if(!les())throw Error('EBUSY: ai-alltid.json');const ny=id==='alle'?[]:L.filter(x=>x.id!==id);if(ny.length===L.length)return'borte';lagre(ny);return'ok'}};
};
