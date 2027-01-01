// Kan dette slette noe? Spørres før hver kommando og endring i en oppgave fra AI-sjefen, for Mathias skal alltid si ja først (1.1.2027).
// Det er bare tekst og filer i prosjektet som leses, aldri noe som kjøres. Heller ett spørsmål for mye: alt som ikke kan leses, spørres det om.
// Svarer null når ingenting tyder på sletting, ellers det du skal få se: [[merke, tekst], …].
module.exports=({fs,path})=>{
  const P=fs.promises,MAKS=3e5,
  // I en kommando: ordet må stå der en kommando kan stå, så «--rm» og «format» ikke teller.
  ORD=/(?:^|[\s;&|({'"`/\\=@])(?:rm|rmdir|rd|ri|del|erase|unlink|shred|truncate|trash|trash-put|gio trash|rimraf|del-cli|sdelete|remove-item(?:property)?|clear-content|clc|clear-item|clear-recyclebin|format-volume|remove|delete|uninstall|purge|prune|destroy|drop|wipe|clean|cleanup|clear-cache|distclean|mrproper|trash-cli|diskpart|flushall|flushdb|clean[A-Z]\w*|remove-\w+|clear-(?:disk|recyclebin))(?:\.exe|\.cmd)?(?=$|[\s;&|)}'"`:/])/i,
  ANDRE=/\s-delete\b|\brobocopy\b[^;&|\n]*\/(?:mir|purge|mov)|\brsync\b[^;&|\n]*--(?:del|remove)|\/dev\/null\s+>|(?:^|[;&|\n])\s*(?::|true)?\s*>\s*[^\s&>]|\b(?:cp|install)\b[^;&|\n]*\s\/dev\/null\b|\bmv\b[^;&|\n]*(?:\s\/(?:dev\/null|tmp)\b|trash|recycle)|\bdd\b[^;&|\n]*\bof=|--remove-files\b|\b7z\w?\b[^;&|\n]*\s(?:d\s|-sdel\b)|\bzip\b[^;&|\n]*\s-\w*m\b|\brclone\b[^;&|\n]*\s(?:sync|delete\w*|purge|move\w*|rmdirs?)\b|\bexpand-archive\b[^;&|\n]*\s-f|(?:^|[\s;&|@])format\s+[a-z]:|\bdocker(?:-compose|\s+compose)\b[^;&|\n]*\sdown\b[^;&|\n]*\s(?:-v|--volumes)\b|\bprisma\b[^;&|\n]*(?:\breset\b|--force-reset|--accept-data-loss)|\bmsbuild\b[^;&|\n]*[/-]t(?:arget)?:\S*(?:clean|rebuild)|\b(?:npm|pnpm|yarn|bun)\b[^;&|\n]*\s(?:un|unlink)\s|\bdropDatabase\b/i,
  // I kode, på kommandolinjen eller i et skript.
  KODE=/\brm(?:Sync|dir(?:Sync)?|tree)\b|\brm\s*\(|\b(?:removeSync|emptyDir(?:Sync)?|remove_dir|rm_rf|rm_r|rm_f|deleteSync|deleteAsync)\s*\(|\.Delete(?:Folder|File|Directory)\b|\b(?:VisualBasic|FileSystem)\b[^\n]*::Delete|\bfs-extra\b[\s\S]*\bremove\s*\(|(?:from\s+|require\()['\"]del['\"]|\bBun\.file\([^)]*\)\.delete\b|\bunlink(?:Sync)?\b|\bos\.(?:remove|unlink|rmdir|removedirs|truncate|Remove(?:All)?)\b|\b(?:fs|fsp|promises|fsPromises|shutil|Deno|FileUtils|fse)\.(?:rm|remove|removeSync|rmtree|emptyDir|emptyDirSync|rm_rf|rm_r|rm_f|truncate|truncateSync|unlink)\b|\bsend2trash\b|\brimraf\b|\bDirectory\]?(?:::|\.)Delete\b|\bFile\]?(?:::|\.)[dD]elete\b|\.unlink\(|\.rmdir\(|\bfs::remove_|\bstd::filesystem::remove|\bSHFileOperation|\bDeleteFile|\bRemoveDirectory|\b(?:DROP|TRUNCATE)\s+(?:TABLE|DATABASE|SCHEMA|INDEX)\b|\bDELETE\s+FROM\b|\bRemove-Item\b|\bClear-Content\b/i,
  // Med stor D er det .NET. Med liten er det som regel en liste i JavaScript.
  NETT=/\.Delete\(/,
  // Det som skjuler hva som kjøres, eller åpner noe det kan skrives kommandoer i etterpå.
  SKJULT=/(?:^|\s)-e(?:nc|ncodedcommand|c)?\s+[A-Za-z0-9+/=]{24,}|\bbase64\b|\bfrombase64string\b|\binvoke-expression\b|\biex\b|(?:^|[\s;&|])eval\b|\|\s*(?:sudo\s+)?(?:ba|z|da)?sh\b|\|\s*(?:python\d?|node|pwsh|powershell|cmd)\b(?!\s+-m\s+json\.tool\b)/i,
  SKALL=/^\s*(?:\S*[\\/])?(?:ba|z|da|fi)?sh(?:\.exe)?(?:\s+-[il]+)*\s*$|^\s*(?:\S*[\\/])?(?:cmd|powershell|pwsh|py|python[\d.]*|ipython|node|deno|bun|irb|ruby|php|perl|lua|sqlite3|psql|mysql|redis-cli|mongosh?|ftp|sftp|ssh)(?:\.exe)?(?:\s+(?:-[a-z]+|-?-no\w+|\/k))*\s*$/i,
  SKRIPT=/\.(?:py|pyw|js|mjs|cjs|ts|mts|cts|ps1|psm1|sh|bash|zsh|bat|cmd|rb|pl|php|lua|vbs)$/i,ERSKALL=/\.(?:ps1|psm1|sh|bash|zsh|bat|cmd)$/i;
  // Tegn som bare deler opp et ord (r\m, r"m", r^m) skal ikke skjule det. Begge utgavene sjekkes.
  const uten=s=>s.replace(/["'`^]|\\(?=[a-z])/gi,''),ord=s=>(s.match(/"[^"\n]*"|'[^'\n]*'|[^\s;&|<>(){}]+/g)||[]).map(x=>x.replace(/^["']|["']$/g,'')),
    // Git: hva kommandoen gjør, leses av ordene etter git. finnes sier om et ord er en fil i prosjektet, for «git checkout navn» er både å bytte gren og å kaste endringer.
    gitSlem=(s,finnes)=>{for(const m of s.matchAll(/(?:^|[\s;&|({'"`/\\=@])git(?:\.exe)?\s+([^;&|\n]*)/gi)){const A=ord(m[1]);while(A.length&&A[0][0]==='-')A.splice(0,/^(?:-C|-c|--git-dir|--work-tree|--namespace|--exec-path)$/.test(A[0])?2:1);const k=(A.shift()||'').replace(/["'`)\]]+$/,'').toLowerCase(),har=re=>A.some(a=>re.test(a)),F=A.filter(a=>a[0]!=='-'),f0=(F[0]||'').toLowerCase();
        if(/^(?:reset|restore|rebase|clean|rm|filter-branch|filter-repo|read-tree|prune|checkout-index)$/.test(k)||k==='gc'&&har(/^--(?:prune|aggressive)/)||k==='stash'&&!/^(?:list|show|apply|create|store|branch)$/.test(f0)||/^(?:merge|cherry-pick|revert|am)$/.test(k)&&har(/^--(?:abort|quit|skip)$/)||k==='branch'&&har(/^(?:-[a-z]*[dDfMC][a-z]*|--(?:delete|force))$/)||k==='tag'&&har(/^(?:-[a-z]*[df][a-z]*|--(?:delete|force))$/)||k==='push'&&(har(/^(?:-[a-z]*[df][a-z]*|--(?:delete|force|mirror|prune).*)$/)||har(/^[:+]/))||k==='reflog'&&/^(?:expire|delete)$/.test(f0)||/^(?:update-ref|symbolic-ref|replace)$/.test(k)&&har(/^(?:-d|--delete|--stdin)$/)||/^(?:worktree|remote|notes|submodule|lfs|bundle)$/.test(k)&&/^(?:remove|rm|prune|deinit)$/.test(f0))return true;
        if(k==='switch'&&har(/^(?:-[a-zA-Z]*[fC][a-zA-Z]*|--(?:force|force-create|discard-changes))$/))return true;
        if(k==='checkout'){if(har(/^(?:-[a-zA-Z]*[fBp][a-zA-Z]*|--(?:force|patch|ours|theirs|merge|pathspec-from-file.*)|--)$/))return true;if(!har(/^(?:-[a-z]*b|--orphan|--track|-t)$/)&&(F.length>1||F[0]&&(/^(?:HEAD|\.{1,2}[\\/]?|:.*)$|[*?]/.test(F[0])||finnes(F[0]))))return true}}return false},
    slem=(s,finnes=()=>false)=>[s,uten(s)].some(x=>ORD.test(x)||ANDRE.test(x)||KODE.test(x)||NETT.test(x)||SKJULT.test(x)||gitSlem(x,finnes)),
    // Kommentarer i en kommando eller et skript er ikke noe som kjøres.
    rens=s=>s.normalize('NFKC').replace(/\p{Cf}/gu,'').replace(/^\s*(?:#(?!!)|\/\/|::|@?rem\s).*$/gim,'');
  // Tekst som bare er tekst, teller ikke: meldingen til en commit, og det det søkes etter eller leses i. Er det det minste tvil om hvor teksten slutter, blir alt stående.
  const TEKSTDOK=/(\bgit\b[^\n;&|"'`]*\bcommit\b[^\n;&|"'`]*\s-[a-z]*m\s+)"\$\(cat <<(['"])(\w+)\2\n(?:(?!\3\n)[^\n]*\n)*\3\n\s*\)"/g,LES=/^(?:grep|egrep|fgrep|rg|ag|findstr|select-string|sls|cat|type|get-content|gc|head|tail|less|more|wc|ls|dir|get-childitem|gci|stat)(?:\.exe)?$/i;
  const barestekst=s=>{s=s.replace(/\r\n/g,'\n').replace(TEKSTDOK,'$1""');if(/\\["']|`|\$\(|@["'(]|[\u2018-\u201f]|""|''(?!\s|$)/.test(s.replace(/ -[a-z]*m ""/g,'')))return s;
    const D=[];let d='',q='';for(const c of s){if(q){d+=c;if(c===q)q='';continue}if(c==='"'||c==="'"){q=c;d+=c;continue}if(/[;&|\n(){}<>]/.test(c)){D.push(d,c);d='';continue}d+=c}if(q)return s;D.push(d);
    return D.map((x,i)=>{if(i%2)return x;const a=ord(x),k=(a[0]||'').split(/[\\/]/).pop();if(/^(?:git|git\.exe)$/i.test(k)){if(/^(?:commit|log|grep)$/.test(a[1]||'')&&!/--(?:output|open-files-in-pager|ext)|\s-O/.test(x))return a[1]==='commit'?x.replace(/(\s(?:-[a-z]*m|--message)[ =]?)("[^"]*"|'[^']*')/g,'$1""'):` git ${a[1]}`;return x}
      if(LES.test(k)&&!/\s--(?:pre|hostname-bin)/.test(x))return' '+k+' ';if(/^(?:npm|pnpm|yarn|bun)(?:\.cmd)?$/i.test(k)&&/^(?:i|install|add)$/.test(a[1]||''))return` ${k} ${a[1]}`;
      if(k==='sed')return x.replace(/(["'])s([/|#,])(?:(?!\2|\1).)*\2(?:(?!\2|\1).)*\2[gIi\d]*\1/g,'""');if(/^(?:echo|write-host|write-output)$/i.test(k)&&!/[|<>]/.test(s))return' '+k;return x}).join('')};
  const finn=async(x,M)=>{for(const m of M)if(m){const f=path.resolve(m,x),s=await P.stat(f).catch(()=>null);if(s?.isFile())return{f,n:s.size}}return null};
  // $PWD, %CD% og slikt er mappen selv, og /c/ er C:\ i bash på Windows.
  const sti=x=>{x=x.replace(/^(?:\$PSScriptRoot|\$\{?PWD\}?|%CD%|%~dp0|\$\(pwd\))[\\/]*/i,'./');return path.sep==='\\'?x.replace(/^\/([a-z])\//i,'$1:/'):x};
  // Alle mappene kommandoen nevner (cd app, --prefix app, -C app), så skriptene leses der de faktisk ligger.
  const mapper=async(s,M)=>{const ut=[...new Set(M.filter(Boolean))],O=[...new Set(ord(s).map(x=>sti(x.replace(/^--?[\w-]+=/,''))))].filter(x=>x&&x[0]!=='-'&&x.length<300).slice(0,60);for(let n=0;n<2;n++)for(const o of O)for(const m of[...ut]){if(ut.length>40)break;const f=path.resolve(m,o);if(!ut.includes(f)&&(await P.stat(f).catch(()=>null))?.isDirectory?.())ut.push(f)}return ut};
  // Kommandoer et program starter selv: os.system('…'), execSync('…'), spawn('git',['clean']).
  const startet=t=>[...t.matchAll(/\b(?:system|popen|Popen|run|call|check_call|check_output|getoutput|exec|execSync|execFile|execFileSync|execa\w*|spawn|spawnSync|shell_exec|passthru|proc_open|Command|Start)\s*[(`]([^\n]{0,400}(?:\n[^\n]{0,200}){0,3})|\$`([^`]*)`/g)].some(m=>{const x=m[1]||m[2]||'';const k=' '+(/^\s*[fru]?(["'])(?:(?!\1).)*\1/.exec(x)?.[0]||'').replace(/^\s*[fru]?["']|["']$/g,'')+' ',l=' '+x.split(/\)\s*(?:[;\n]|$)/)[0].replace(/["',[\]]+/g,' ')+' ';return[k,l].some(y=>ORD.test(y)||ANDRE.test(y)||gitSlem(y,()=>false))});
  const TOLK=/^(?:(?:ba|z|da)?sh|source|\.|python[\d.]*|py|node|bun|deno|ruby|perl|php|pwsh|powershell)(?:\.exe)?$/i;
  // Leser et skript, og det det henter inn fra prosjektet selv.
  const leserSkript=async(f,n,sett)=>{if(sett.has(f)||sett.size>40)return null;sett.add(f);if(n>(sett.ute?3e6:MAKS))return f;const raa=await P.readFile(f,'utf8').catch(()=>null);if(raa===null)return f;const t=rens(raa),skall=ERSKALL.test(f)||!SKRIPT.test(f)&&!/^#!.*(?:python|node|ruby|perl|php|deno|bun)/.test(raa);if(skall?slem(t):KODE.test(t)||NETT.test(t)||startet(t)){if(!sett.ute||sett.ute(t,skall))return f}
    const m=path.dirname(f),I=[];for(const x of raa.matchAll(/(?:\bfrom\s+|\brequire\(\s*|\bimport\s*\(?\s*)["'](\.{1,2}\/[^"'\n]+)["']/g))for(const e of['','.js','.mjs','.cjs','.ts','/index.js'])I.push(x[1]+e);if(/\.pyw?$/i.test(f))for(const x of raa.matchAll(/^\s*(?:from\s+(\.*[\w.]+)\s+import|import\s+([\w., ]+))/gm))for(const y of(x[1]||x[2]).split(',')){const b=y.trim().split(/\s/)[0].replace(/^\.+/,'').replace(/\./g,'/');if(b)I.push(b+'.py',b+'/__init__.py')}
    if(skall)for(const o of ord(t))if(SKRIPT.test(o)&&!/[*?]/.test(o))I.push(sti(o));
    for(const i of I.slice(0,200)){const h=await finn(i,[m]);if(!h||/[\\/]node_modules[\\/]/.test(h.f))continue;const d=await leserSkript(h.f,h.n,sett);if(d)return d}return null};
  // package.json lenger nede i prosjektet, for --filter, -w og workspace med bare navnet.
  const pakker=async m=>{const ut=[];const ned=async(x,n)=>{if(ut.length>60)return;for(const e of await P.readdir(x,{withFileTypes:true}).catch(()=>[]))if(e.isFile()&&e.name==='package.json')ut.push(path.join(x,e.name));else if(e.isDirectory()&&n<3&&!/^(?:node_modules|\..*)$/.test(e.name))await ned(path.join(x,e.name),n+1)};await ned(m,0);return ut};
  // Målene i en Makefile: bare det som kjøres, og det målet trenger.
  const make=async(A,M)=>{let h=null;for(const n of['GNUmakefile','makefile','Makefile'])h||=await finn(n,M);if(!h||h.n>MAKS)return h?h.f:null;const R=new Map;let m=[];for(const l of(await P.readFile(h.f,'utf8').catch(()=>'')).split('\n')){const x=/^([\w./ -]+?)\s*:(?![:=])\s*([^#=]*)$/.exec(l);if(x){m=x[1].split(/\s+/);for(const n of m)R.set(n,[x[2].split(/\s+/).filter(Boolean),R.get(n)?.[1]||''])}else if(/^\t/.test(l))for(const n of m)R.get(n)[1]+=l.slice(1).replace(/^[@+-]+/,'')+'\n'}
    const K=A.filter(a=>R.has(a)),sett=new Set;const ser=n=>{if(sett.has(n)||!R.has(n))return false;sett.add(n);const[d,t]=R.get(n);return slem(t)||d.some(ser)};return(K.length?K:[[...R.keys()].find(n=>n[0]!=='.')]).some(ser)?h.f:null};
  // Et skript i kommandoen leses, og det samme med det som står under «scripts» i package.json.
  const skript=async(s,M0,dybde,sett=new Set)=>{
    const M=await mapper(s,M0);
    for(const d of s.split(/[;&|\n(){}]+/)){const A=ord(d);for(let i=0;i<A.length;i++){const o=sti(A[i]),foer=i?A[i-1].split(/[\\/]/).pop():'',tolket=TOLK.test(foer)||i>1&&A[i-1][0]==='-'&&TOLK.test(A[0]);
        if(foer==='-m'&&TOLK.test(A[0].split(/[\\/]/).pop())){for(const e of['.py','/__main__.py']){const h=await finn(o.replace(/\./g,'/')+e,M),x=h&&await leserSkript(h.f,h.n,sett);if(x)return x}continue}
        if(!SKRIPT.test(o)&&!(path.basename(o).indexOf('.')<0&&(tolket||i===0&&/[\\/]/.test(o))))continue;if(/[*?]/.test(o))continue;if(/[$%]/.test(o)){if(i===0||tolket)return o;continue}const h=await finn(o,M);if(!h)continue;const x=await leserSkript(h.f,h.n,sett);if(x)return x}
      if(/^(?:make|gmake|mingw32-make|nmake)(?:\.exe)?$/i.test(A[0]||'')){const x=await make(A.slice(1),M);if(x)return x}
      if(dybde>3||!/(?:^|[\s"'\\/])(?:npm|pnpm|yarn|bun|npx|turbo|nx|lerna)(?:\.cmd)?(?=\s|$)|\bnode\b.*\s--run\b/i.test(d))continue;
      const N=new Set(A.slice(1).map(x=>x.replace(/^--run=/,'')));if(N.has('t'))N.add('test');if(['i','install','ci','add'].some(x=>N.has(x))||A.length===1)for(const x of['preinstall','install','postinstall','prepare'])N.add(x);
      const F=new Set;for(const m of M){const h=await finn('package.json',[m]);if(h)F.add(h.f)}if(/\s(?:-w|-F|-r|--workspaces?|--filter|--recursive|workspaces?|turbo|nx|lerna)\b/.test(' '+d))for(const m of M0)if(m)for(const f of await pakker(m))F.add(f);
      for(const f of F){let S;try{S=JSON.parse(await P.readFile(f,'utf8')).scripts}catch{continue}if(!S||typeof S!=='object')continue;
        for(const k of N)for(const n of['pre'+k,k,'post'+k]){const t=Object.hasOwn(S,n)?S[n]:'';if(typeof t!=='string'||!t||sett.has(f+'\0'+n))continue;sett.add(f+'\0'+n);if(slem(rens(t))&&(!sett.ute||sett.ute(rens(t),true)))return f;const x=await skript(t,[path.dirname(f)],dybde+1,sett);if(x)return x}}}
    return null};
  const patch=t=>[...t.matchAll(/^\*\*\* Delete File: (.+)$/gm)].map(m=>['Deletes',m[1].trim()]);
  /* ---------- Codex i sin egen kopi (oppgaver fra Claude i skyen) ---------- */
  // Inne i kopien trengs ikke et ja, heller ikke til å slette (Mathias 1.1.2027). Veggen er sandkassen til Codex, som bare lar den skrive i kopien. Dette er en ekstra sjekk på teksten: peker noe som sletter ut av kopien, eller på noe annet enn filer, spørres du.
  const UTESTED=/(?:^|[^\w$])~(?=[\\/\s"']|$)|\$(?:env:|\{env:)?\{?(?:HOME|USERPROFILE|APPDATA|LOCALAPPDATA|TE?MP|TMPDIR|PROGRAM\w*|SYSTEM\w*|WINDIR|ONEDRIVE\w*|PUBLIC)\b|%(?!CD%)[A-Z_][\w()]*%|\b(?:homedir|expanduser|Path\.home|GetFolderPath|GetTempPath|process\.env|os\.environ)\b/i,
    ANNET=/\b(?:docker|diskpart|format-volume|format\s+[a-z]:|clear-(?:disk|recyclebin)|gio|trash[\w-]*|sdelete|flushall|flushdb|psql|mysql|mongosh?|redis-cli|prisma|rclone|winget|choco|scoop|schtasks|wmic|gh|dropdatabase|reg(?:\.exe)?\s+delete|git(?:\.exe)?\s[^;&|\n]*\bpush|uninstall-\w+|remove-(?!item\b|variable\b|job\b|module\b|event\b)\w+)\b|\bHK(?:CU|LM|CR|U|CC)\b|\bregistry::|\s(?:-g|--global)(?=\s|$)/i,
    ABS=/(?:[a-z]:[\\/]|[\\/]{2}[^\s"'\\/]|(?<![\w.:)\]}*-])[\\/](?=[\w.]))[^\s"'`;&|<>(),]*/gi;
  const ekte=async f=>{for(let x=f,r='';;){try{return path.join(await P.realpath(x),r)}catch{const o=path.dirname(x);if(o===x)return f;r=path.join(path.basename(x),r);x=o}}},
    inni=(f,m)=>{const r=path.relative(m,f);return!r||r!=='..'&&!r.startsWith('..'+path.sep)&&!path.isAbsolute(r)};
  // Lenker i mappen som går ut av den. Noen programmer sletter det lenken peker på.
  const lenkerUt=async m=>{let n=0;const ned=async x=>{for(const e of await P.readdir(x,{withFileTypes:true}).catch(()=>[])){if(++n>6e4)return true;const f=path.join(x,e.name);if(e.isSymbolicLink()){if(!inni(await ekte(f),m))return true}else if(e.isDirectory()&&await ned(f))return true}return false};return ned(m)};
  // Null når det holder seg i kopien. Ellers hvorfor du spørres: ute (peker ut), uklart (MAYA ser ikke hva det gjelder) eller annet (ikke filer).
  const kopi=async(v,inn,cwd,mappe,L)=>{
    const M=await ekte(path.resolve(mappe)),C=await ekte(path.resolve(mappe,typeof cwd==='string'&&cwd?cwd:'.'));if(!inni(C,M))return'ute';if(/^mcp__/.test(v))return'annet';
    const t=typeof inn?.command==='string'?inn.command:Array.isArray(inn?.command)?inn.command.join(' '):typeof inn?.input==='string'?inn.input:typeof inn?.chars==='string'?inn.chars:null;if(t===null)return'uklart';
    const ute=async x=>{x=sti(x);if(/^\/dev\/null$/.test(x))return false;if(path.sep==='/'){if(/^(?:[a-z]:|\\\\)/i.test(x))return true;x=x.replace(/\\/g,'/')}return!inni(await ekte(path.resolve(C,x)),M)},D=patch(t);for(const[,f]of D)if(await ute(f))return'ute';if(v==='apply_patch')return null;
    const s=rens(t.replace(/^\*\*\* Begin Patch[\s\S]*?^\*\*\* End Patch.*$/gm,'')),b=barestekst(s),SL=slem(b);if(SKJULT.test(b)||SKALL.test(b)||SKJULT.test(uten(b)))return'uklart';
    if(SL){if(ANNET.test(b)||ANNET.test(uten(b)))return'annet';if(UTESTED.test(b)||UTESTED.test(uten(b)))return'ute';
      const flagg=x=>/^\/[a-z?]{1,2}$/i.test(x)&&/\b(?:cmd|del|erase|rd|rmdir)\b/i.test(b);for(const m of b.matchAll(ABS))if(!flagg(m[0])&&await ute(m[0]))return'ute';
      const O=ord(b).map(sti),cd=/(?:^|[\s;&|(])(?:cd|chdir|sl|set-location|pushd|push-location)\b/i.test(b);for(const o of O){if(/(?:^|[\\/"'=(])\.\.(?:[\\/"')]|$)/.test(o)&&(cd||await ute(o)))return'ute';if(o[0]!=='-'&&!flagg(o)&&o.length<1e3&&await ute(o))return'ute'}
      // Sletter selve kommandoen noe den har regnet ut, kan ikke MAYA se hva det er.
      const skall=ORD.test(b.replace(/"[^"\n]*"|'[^'\n]*'/g,x=>KODE.test(x)?'""':x))||ANDRE.test(b);if(skall&&/\$(?!PWD\b|null\b|true\b|false\b|PSScriptRoot\b)[\w({]|`/i.test(b.replace(/"[^"\n]*"|'[^'\n]*'/g,x=>KODE.test(x)?'""':x)))return'uklart';
      if(await lenkerUt(M))return'ute'}
    // Et skript: bare det som står i selve slettingen. Resten holder sandkassen.
    const sett=new Set;sett.ute=(t,skall)=>skall?t.split(/\r?\n|;|&&?|\|\|?/).some(l=>slem(l)&&(UTESTED.test(l)||ANNET.test(l)||/(?:^|[\s"'=])[a-z]:[\\/]/i.test(l))):[...t.matchAll(new RegExp(KODE.source+'|'+NETT.source,'gi'))].some(m=>{const a=(/^[^\n;]{0,160}/.exec(t.slice(m.index+m[0].length))||[''])[0];return/^\s*\(?\s*(?:\w+\.)?(?:tmpdir|gettempdir)\(\)\s*[,)]/.test(a)||/^\s*\(?\s*(?:[\w.]+\(\s*)*(?:["'`](?:[a-z]:[\\/]|~|[\\/]{1,2}\w)|[\w.]*(?:homedir|expanduser|Path\.home|process\.env|os\.environ)\b)/i.test(a)});
    return await skript(b,[cwd,mappe],0,sett)?'ute':null};
  const svar=async(verktoy,inn,cwd,mappe)=>{
    const v=String(verktoy||''),t=typeof inn?.command==='string'?inn.command:Array.isArray(inn?.command)?inn.command.join(' '):typeof inn?.input==='string'?inn.input:null;
    /* Ingenting er skrevet: Codex ser bare etter mer fra noe som alt går. */if(/^write_stdin$/i.test(v)&&t===null){if(inn?.chars==='')return null;if(typeof inn?.chars==='string')return svar(v,{command:inn.chars},cwd,mappe)}
    if(v==='apply_patch'){if(t===null)return[['',JSON.stringify(inn??null)]];const D=patch(t);return D.length?D:null}
    if(/^mcp__/.test(v))return/delet|remov|eras|trash|purge|wipe|unlink|drop|destroy|clear|truncat|reset/i.test(v.split('__').slice(2).join('__')||v)?[['',JSON.stringify(inn??null,null,1)]]:null;
    if(!/^(?:Bash|PowerShell|shell|shell_command|exec_command|local_shell|unified_exec|write_stdin)$/i.test(v))return null;
    if(t===null)return[['',JSON.stringify(inn??null)]];
    const D=patch(t);if(D.length)return[...D,['',t]];
    // Det som står i en endring av filer, er innhold. Endringen har sin egen sjekk.
    const s=barestekst(rens(t.replace(/^\*\*\* Begin Patch[\s\S]*?^\*\*\* End Patch.*$/gm,''))),MM=await mapper(s,[cwd,mappe]),FI=new Set;for(const o of ord(uten(s)).slice(0,80))if(await P.stat(path.resolve(cwd||mappe||'.',sti(o))).catch(()=>null)||(await finn(sti(o),MM)))FI.add(o);if(SKALL.test(s)||slem(s,x=>FI.has(x)||FI.has(uten(x))))return[['',t]];
    const f=await skript(s,[cwd,mappe],0);return f?[['',t],['Can delete files',f]]:null};
  return Object.assign(svar,{kopi});
};
