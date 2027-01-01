// Kan dette slette noe? Spørres før hver kommando og endring i en oppgave fra AI-sjefen, for Mathias skal alltid si ja først (1.1.2027).
// Det er bare tekst og filer i prosjektet som leses, aldri noe som kjøres. Heller ett spørsmål for mye: alt som ikke kan leses, spørres det om.
// Svarer null når ingenting tyder på sletting, ellers det du skal få se: [[merke, tekst], …].
module.exports=({fs,path})=>{
  const P=fs.promises,MAKS=3e5,
  // I en kommando: ordet må stå der en kommando kan stå, så «--rm» og «format» ikke teller.
  ORD=/(?:^|[\s;&|({'"`/\\=])(?:rm|rmdir|rd|ri|del|erase|unlink|shred|truncate|trash|trash-put|gio trash|rimraf|del-cli|sdelete|remove-item(?:property)?|clear-content|clc|clear-item|clear-recyclebin|format-volume|remove|delete|uninstall|purge|prune|destroy|drop|wipe|clean|cleanup|clear-cache)(?:\.exe|\.cmd)?(?=$|[\s;&|)}'"`:/])/i,
  ANDRE=/\bgit\b[^;&|\n]*\b(?:reset|restore|rebase|filter-branch|filter-repo|gc|stash\s+(?:drop|clear|pop)|branch\s+(?:-\w*[dD]|--delete)|tag\s+(?:-d|--delete)|switch\s+(?:-f|--force|--discard)|checkout\s+(?:-f|--force|\.|--(?:\s|$)|HEAD))|\bgit\b[^;&|\n]*\scheckout\b[^;&|\n]*\s--\s|\s-delete\b|\brobocopy\b[^;&|\n]*\/(?:mir|purge|mov)|\brsync\b[^;&|\n]*--(?:delete|remove)|\/dev\/null\s+>|(?:^|[;&|\n])\s*(?::|true)?\s*>\s*[^\s&>]|\bcp\s+\/dev\/null\b|\bmv\b[^;&|\n]*\s\/(?:dev\/null|tmp)\b|\bdd\b[^;&|\n]*\bof=/i,
  // I kode, på kommandolinjen eller i et skript.
  KODE=/\brm(?:Sync|dir(?:Sync)?|tree)\b|\bunlink(?:Sync)?\b|\bos\.(?:remove|unlink|rmdir|removedirs|truncate|Remove(?:All)?)\b|\b(?:fs|fsp|promises|fsPromises|shutil|Deno|FileUtils|fse)\.(?:rm|remove|removeSync|rmtree|emptyDir|emptyDirSync|rm_rf|rm_r|rm_f|truncate|truncateSync|unlink)\b|\bsend2trash\b|\brimraf\b|\bDirectory\]?(?:::|\.)Delete\b|\bFile\]?(?:::|\.)[dD]elete\b|\.unlink\(|\.rmdir\(|\bfs::remove_|\bstd::filesystem::remove|\bSHFileOperation|\bDeleteFile|\bRemoveDirectory|\b(?:DROP|TRUNCATE)\s+(?:TABLE|DATABASE|SCHEMA|INDEX)\b|\bDELETE\s+FROM\b|\bRemove-Item\b|\bClear-Content\b/i,
  // Med stor D er det .NET. Med liten er det som regel en liste i JavaScript.
  NETT=/\.Delete\(/,
  // Det som skjuler hva som kjøres, eller åpner noe det kan skrives kommandoer i etterpå.
  SKJULT=/(?:^|\s)-e(?:nc|ncodedcommand|c)?\s+[A-Za-z0-9+/=]{24,}|\bbase64\b|\bfrombase64string\b|\binvoke-expression\b|\biex\b|(?:^|[\s;&|])eval\b|\|\s*(?:sudo\s+)?(?:ba|z|da)?sh\b|\|\s*(?:python\d?|node|pwsh|powershell|cmd)\b/i,
  SKALL=/^\s*(?:\S*[\\/])?(?:ba|z|da|fi)?sh(?:\.exe)?(?:\s+-[il]+)*\s*$|^\s*(?:\S*[\\/])?(?:cmd|powershell|pwsh|py|python[\d.]*|ipython|node|deno|bun|irb|ruby|php|perl|lua|sqlite3|psql|mysql|redis-cli|mongosh?|ftp|sftp|ssh)(?:\.exe)?(?:\s+(?:-[a-z]+|-?-no\w+|\/k))*\s*$/i,
  SKRIPT=/\.(?:py|pyw|js|mjs|cjs|ts|mts|cts|ps1|psm1|sh|bash|zsh|bat|cmd|rb|pl|php|lua|vbs)$/i,ERSKALL=/\.(?:ps1|psm1|sh|bash|zsh|bat|cmd)$/i;
  // Tegn som bare deler opp et ord (r\m, r"m", r^m) skal ikke skjule det. Begge utgavene sjekkes.
  const uten=s=>s.replace(/["'`^]|\\(?=[a-z])/gi,''),slem=s=>[s,uten(s)].some(x=>ORD.test(x)||ANDRE.test(x)||KODE.test(x)||NETT.test(x)||SKJULT.test(x)),
    // Kommentarer i en kommando eller et skript er ikke noe som kjøres.
    rens=s=>s.normalize('NFKC').replace(/\p{Cf}/gu,'').replace(/^\s*(?:#(?!!)|\/\/|::|@?rem\s).*$/gim,'');
  const ord=s=>(s.match(/"[^"\n]*"|'[^'\n]*'|[^\s;&|<>()]+/g)||[]).map(x=>x.replace(/^["']|["']$/g,''));
  const finn=async(x,M)=>{for(const m of M)if(m){const f=path.resolve(m,x),s=await P.stat(f).catch(()=>null);if(s?.isFile())return{f,n:s.size}}return null};
  // Et skript i kommandoen leses, og det samme med det som står under «scripts» i package.json.
  const skript=async(s,M,dybde)=>{
    for(const o of new Set(ord(s))){if(!SKRIPT.test(o)||/[*?$%]/.test(o))continue;const h=await finn(o,M);if(!h)continue;if(h.n>MAKS)return h.f;const t=rens(await P.readFile(h.f,'utf8').catch(()=>'rm x'));if(ERSKALL.test(h.f)?slem(t):KODE.test(t)||NETT.test(t))return h.f}
    if(dybde>3)return null;
    for(const m of s.matchAll(/\b(?:npm|pnpm|yarn|bun)(?:\.cmd)?\s+(?:(?:-\S+|--prefix[ =]\S+)\s+)*(?:run(?:-script)?\s+)?([\w:.-]+)/gi)){const h=await finn('package.json',M);if(!h)continue;let S;try{S=JSON.parse(await P.readFile(h.f,'utf8')).scripts}catch{continue}
      for(const n of['pre'+m[1],m[1],'post'+m[1]]){const t=S&&Object.hasOwn(S,n)?S[n]:'';if(typeof t!=='string'||!t)continue;if(slem(rens(t)))return h.f;const d=await skript(t,M,dybde+1);if(d)return d}}
    return null};
  const patch=t=>[...t.matchAll(/^\*\*\* Delete File: (.+)$/gm)].map(m=>['Deletes',m[1].trim()]);
  return async(verktoy,inn,cwd,mappe)=>{
    const v=String(verktoy||''),t=typeof inn?.command==='string'?inn.command:Array.isArray(inn?.command)?inn.command.join(' '):typeof inn?.input==='string'?inn.input:null;
    if(v==='apply_patch'){if(t===null)return[['',JSON.stringify(inn??null)]];const D=patch(t);return D.length?D:null}
    if(/^mcp__/.test(v))return/delet|remov|eras|trash|purge|wipe|unlink|drop|destroy|clear|truncat|reset/i.test(v.split('__').slice(2).join('__')||v)?[['',JSON.stringify(inn??null,null,1)]]:null;
    if(!/^(?:Bash|PowerShell|shell|shell_command|exec_command|local_shell|unified_exec|write_stdin)$/i.test(v))return null;
    if(t===null)return[['',JSON.stringify(inn??null)]];
    const D=patch(t);if(D.length)return[...D,['',t]];
    // Det som står i en endring av filer, er innhold. Endringen har sin egen sjekk.
    const s=rens(t.replace(/^\*\*\* Begin Patch[\s\S]*?^\*\*\* End Patch.*$/gm,''));if(SKALL.test(s)||slem(s))return[['',t]];
    const f=await skript(s,[cwd,mappe],0);return f?[['',t],['Can delete files',f]]:null};
};
