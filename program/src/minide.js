// Den private listen din: et privat lager på GitHub med huskelisten (todo.json), idéene og svarene dine. Ligger i utgaven og lastes av core.js.
// Lageret hentes og sendes med git på PC-en. Windows holder innloggingen, og MAYA ser den aldri. Lenken limer du inn selv, og den ligger bare i mappen til lageret.
// MAYA skriver bare i answers/ (ideer.js), own/ og reports/ (her) og replies/ (skysjef.js). Alt annet i lageret er skrevet av andre: det leses som tekst, renses og kortes ned.
module.exports=d=>{
  const{fs,path,spawn,DIR,win32}=d,P=fs.promises,ROT=path.join(DIR,'minliste'),M=path.join(ROT,'.maya'),NY=path.join(DIR,'minliste-ny'),FRA='0'.repeat(16),MINE=['answers','own','replies'],MAKS=500,STEG=['new','question','sketch','planned','testing','later','done'];
  const LENKE=/^https:\/\/github\.com\/([a-z\d](?:[a-z\d-]{0,38}))\/([\w.-]{1,100}?)(?:\.git)?\/?$/i,ID=/^[a-z\d][a-z\d_-]{0,63}$/i;
  const ren=(x,n)=>typeof x==='string'?x.replace(/[\x00-\x1f\x7f\u200b-\u200f\u202a-\u202e\u2060-\u2069\ufeff]+/g,' ').replace(/\s+/g,' ').trim().slice(0,n).toWellFormed():'';
  // Lenker i listen åpnes i nettleseren når du trykker. Bare https, uten navn og passord i adressen.
  const nett=x=>{try{const u=new URL(typeof x==='string'?x.trim():'');return u.protocol==='https:'&&!u.username&&!u.password&&u.href.length<=500?u.href:''}catch{return''}};
  let feil='',sist=0,jobber=null,venter=false,ko=Promise.resolve();const etterTur=f=>{const p=ko.then(f);ko=p.catch(()=>{});return p};
  // Innstillinger på PC-en og i lageret kan ikke starte noe herfra: ingen kroker, ingen underlager, ingen snarveier. Uten «spør» åpnes aldri et innloggingsvindu.
  const git=(cwd,a,{spor=false,uten=false,tid=6e4,env={}}={})=>new Promise(ja=>{const m=d.finnProgram('git');if(!m)return ja({k:-1,t:'',e:'GIT'});let t='',e='',q;
    try{q=spawn(path.join(m,win32?'git.exe':'git'),['-c','core.fsmonitor=false','-c','core.hooksPath='+path.join(DIR,'ingen'),'-c','core.symlinks=false',/* Skrives helt til disken, så et strømbrudd ikke gir halve filer. */'-c','core.fsync=added','-c','core.autocrlf=false','-c','commit.gpgsign=false','-c','gc.autoDetach=false','-c','submodule.recurse=false','-c','protocol.allow=never','-c',`protocol.${d.protokoll||'https'}.allow=always`,'-c','user.name=MAYA','-c','user.email=maya@localhost',...uten?['-c','credential.helper=']:[],'--no-pager',...a],{cwd,windowsHide:true,stdio:['ignore','pipe','pipe'],timeout:tid,env:{...process.env,LC_ALL:'C',GIT_TERMINAL_PROMPT:'0',GCM_INTERACTIVE:spor?'auto':'never',GIT_ASKPASS:'',SSH_ASKPASS:'',GIT_LFS_SKIP_SMUDGE:'1',NoDefaultCurrentDirectoryInExePath:'1',...env}})}catch{return ja({k:-1,t:'',e:'GIT'})}
    for(const[s,f]of[[q.stdout,b=>{if(t.length<2e5)t+=b}],[q.stderr,b=>{if(e.length<2e4)e+=b}]]){s.setEncoding('utf8');s.on('data',f)}q.on('error',()=>ja({k:-1,t:'',e:'GIT'}));q.on('close',k=>ja({k,t,e}))});
  // Hva som gikk galt, som ett ord. Selve teksten fra git vises aldri, for den kan ha lenken i seg.
  const hvorfor=r=>r.e==='GIT'?'git':/could not resolve|unable to access|timed out|failed to connect|connection|network/i.test(r.e)&&!/40[13]/.test(r.e)?'nett':/authentication|could not read|terminal prompts|40[13]|denied|not found|invalid username/i.test(r.e)?'inn':'feil';
  const mappe=async f=>{const s=await P.lstat(f).catch(()=>null);return!!s&&s.isDirectory()&&!s.isSymbolicLink()},koblet=()=>mappe(path.join(M,'.git'));
  const les=async f=>{const s=await P.lstat(f).catch(()=>null);if(!s?.isFile()||s.size>1e6)return null;try{const o=JSON.parse((await P.readFile(f,'utf8')).replace(/^\ufeff/,''));return o&&typeof o==='object'?o:null}catch{return null}};
  const klargjor=async m=>{for(const n of['ideas','images','status',...MINE])await P.mkdir(path.join(m,n),{recursive:true});const f=path.join(m,'.git','info','exclude');await P.mkdir(path.dirname(f),{recursive:true});await P.writeFile(f,'*.maya-ny\n')};
  // Er lageret åpent for alle, sier vi nei: svarene dine skal ikke ut på nettet. Uten innlogging svarer GitHub bare på åpne lagre.
  const spoerAapent=u=>git(DIR,['ls-remote','--heads',u],{uten:true,tid:2e4});
  const koble=async t=>{if(d.spiller())return'spill';const m=LENKE.exec(String(t).trim());if(!m)return'lenke';if(await koblet())return'ok';const u=d.kilde?.(m[1],m[2])||`https://github.com/${m[1]}/${m[2]}.git`;
    if(!d.finnProgram('git'))return'git';await P.mkdir(DIR,{recursive:true});if((await spoerAapent(u)).k===0&&!d.kilde)return'aapent';
    await P.rm(NY,{recursive:true,force:true});const r=await git(DIR,['clone','--no-recurse-submodules','--single-branch',u,NY],{spor:true,tid:3e5});if(r.k!==0){await P.rm(NY,{recursive:true,force:true}).catch(()=>{});return hvorfor(r)}
    await klargjor(NY);await P.mkdir(ROT,{recursive:true});await P.rename(NY,M);feil='';sist=Date.now();return'ok'};
  // Bare MINE legges til, og lagringen tar det som er lagt til. Mappene nevnes ikke der, for git feiler når en av dem er tom.
  // Først lagres det du har svart, så hentes det nye, så sendes ditt. Ingenting av ditt blir borte om nettet er nede: det sendes neste gang.
  // Et git fra før MAYA startet på nytt, kan fortsatt holde på. Låsen er da fersk, og den får gjøre seg ferdig. En gammel lås er etter noe som stoppet midt i.
  const ledig=async()=>{const g=path.join(M,'.git'),L=[...['index','HEAD','config','packed-refs'].map(n=>path.join(g,n+'.lock'))];for(const m of['refs/heads','refs/remotes/origin'])for(const n of await P.readdir(path.join(g,m)).catch(()=>[]))if(n.endsWith('.lock'))L.push(path.join(g,m,n));
    for(const f of L)for(let n=0;;n++){const s=await P.stat(f).catch(()=>null);if(!s)break;if(Math.abs(Date.now()-s.mtimeMs)>65e3){await P.rm(f,{force:true}).catch(()=>{});break}if(n>40)return false;await new Promise(r=>setTimeout(r,100))}return true};
  const kjor=async spor=>{if(!await koblet())return'uten';await klargjor(M);const G=(a,o)=>git(M,a,o);if(!await ledig())return'feil';
    // Gikk strømmen mens git skrev, kan listen over filer være ødelagt. Den lages på nytt av det som er lagret, og filene røres ikke.
    if((await G(['reset','-q'])).k!==0){await P.rm(path.join(M,'.git','index'),{force:true}).catch(()=>{});await G(['reset','-q'])}let r,nytt=false;/* Byttes en fil akkurat mens git leser den, kan den bli kuttet i lageret. Da leses den på nytt. */for(let n=0;n<5;n++){r=await G(['add','-A','--',...MINE]);if(r.k!==0)return hvorfor(r);nytt=(await G(['diff','--cached','--quiet'])).k===1;if(!nytt||(await G(['diff','--quiet','--',...MINE])).k===0)break}if(nytt){r=await G(['commit','-q','-m','Answers from MAYA']);if(r.k!==0)return'feil'}
    // Ble en henting avbrutt, kan filer som andre skriver, stå halvferdige og stoppe alt. De settes tilbake. Det du har skrevet, røres aldri.
    const ANDRE=['--','.',...MINE.map(m=>':(exclude)'+m)];if((await G(['status','--porcelain',...ANDRE])).t.trim()){await G(['merge','--abort']);await G(['checkout','-q','HEAD',...ANDRE]);await G(['clean','-fq',...ANDRE])}
    for(let n=0;n<3;n++){r=await G(['fetch','-q','--no-recurse-submodules','origin','HEAD'],{spor});if(r.k!==0)return hvorfor(r);if(d.spiller())return'spill';
      r=await G(['merge','-q','--no-edit','-X','ours','FETCH_HEAD']);if(r.k!==0){await G(['merge','--abort']);return'feil'}
      // Det andre skriver, skal være helt likt det som ble hentet. Er det ikke det, settes det rett før noe sendes.
      if((await G(['diff','--quiet','FETCH_HEAD','HEAD',...ANDRE])).k!==0){r=await G(['restore','--source=FETCH_HEAD','--staged','--worktree',...ANDRE]);if(r.k===0)r=await G(['commit','-q','-m','Answers from MAYA']);if(r.k!==0||(await G(['diff','--quiet','FETCH_HEAD','HEAD',...ANDRE])).k!==0)return'feil'}
      if(!+(await G(['rev-list','--count','FETCH_HEAD..HEAD'])).t)return'';r=await G(['push','-q','origin','HEAD'],{spor});if(r.k===0)return'';if(!/rejected|fetch first|non-fast-forward|cannot lock/i.test(r.e))return hvorfor(r)}return'feil'};
  const hent=async t=>{if(d.spiller())return'spill';if(jobber){venter=true;return jobber}jobber=(async()=>{let s;do{venter=false;try{s=await etterTur(()=>kjor(t==='1'))}catch{s='feil'}}while(venter&&s==='');if(s!=='spill'){feil=s;if(!s)sist=Date.now()}return s||'ok'})();try{return await jobber}finally{jobber=null}};
  // Det som ikke er framme ennå: svar som ikke er lagret i git, eller som ikke er sendt.
  const usendt=async()=>{const a=await git(M,['status','--porcelain','--',...MINE]);if(a.t.trim())return true;return+(await git(M,['rev-list','--count','@{upstream}..HEAD'])).t>0};
  const egne=async()=>{const u=path.join(M,'own');if(!await mappe(u))return[];const ut=[];for(const f of(await P.readdir(u)).filter(f=>/\.json$/.test(f)).slice(0,MAKS)){const id=f.slice(0,-5),o=ID.test(id)&&await les(path.join(u,f)),n=ren(o?.title,200);if(n)ut.push({id,n,t:Date.parse(o.at)||0})}return ut.sort((a,b)=>b.t-a.t)};
  // maya.json er frivillig: {project: lenken til prosjektet ditt på claude.ai}, så telefonen ved bjella finner den selv.
  const ring=async()=>{const u=(await les(path.join(M,'maya.json')))?.project;return typeof u==='string'&&/^https:\/\/claude\.ai\/(code\/)?project\/[\w-]{8,80}$/.test(u)?u:''};
  const liste=async()=>{if(d.spiller())throw Error('EBUSY');if(!await koblet())return'{"st":"uten"}';const o=await les(path.join(M,'todo.json')),sett=new Set,T=[],nei=await neiene();
    for(const x of(Array.isArray(o?.items)?o.items:[]).slice(0,2000)){const id=String(x?.id||''),n=ren(x?.n,200);if(!ID.test(id)||!n||sett.has(id))continue;sett.add(id);T.push({id,n,a:ren(x.area,40),st:STEG.includes(x.st)?x.st:'planned',q:ren(x.q,300),fra:ID.test(x.from||'')?x.from:'',b:ren(x.b,600),url:nett(x.url),steg:['building','testing'].includes(x.step)?x.step:x.step?'building':'',hva:ren(x.what,600),hvorfor:ren(x.why,600),gjor:ren(x.do,600),slag:['optional','pick'].includes(x.kind)?x.kind:'',nei:nei.has(id)})}
    return JSON.stringify({st:'ok',T,E:await egne(),usendt:await usendt(),ring:await ring(),sist,feil})};
  // «No thanks» til noe i listen. Det ligger i answers/ som de andre svarene, merket todo. Er det samme id som en idé du har svart på, tas det gamle svaret vare på, så Undo setter det tilbake.
  const svarFil=async id=>{const m=path.join(M,'answers');return await mappe(m)?path.join(m,id+'.json'):''};
  const neiene=async()=>{const m=path.join(M,'answers'),S=new Set;if(await mappe(m))for(const f of(await P.readdir(m)).filter(f=>/\.json$/.test(f)).slice(0,2000)){const o=await les(path.join(m,f));if(o?.todo===true&&o.answer==='no')S.add(f.slice(0,-5))}return S};
  let svarKo=Promise.resolve();const svar=t=>svarKo=svarKo.catch(()=>{}).then(async()=>{const o=JSON.parse(t);if(o.nytt===true)return svarNytt(o);if(!ID.test(o.id||'')||!['','no'].includes(o.v))throw Error('EINVAL: answer');if(!await koblet())return'uten';await klargjor(M);const f=await svarFil(o.id);if(!f)return'feil';
    try{const s=await P.lstat(f).catch(()=>null);if(s&&!s.isFile())return'feil';const g=s&&await les(f);if(s&&!g)return'feil';if(!o.v&&g?.todo!==true||o.v&&g?.todo===true)return'ok';
      const ny=o.v?{id:o.id,answer:'no',comment:'',version:1,at:new Date().toISOString(),todo:true,...g?{before:g}:{}}:g.before;if(!ny){await P.rm(f,{force:true});return'ok'}
      await P.rm(f+'.maya-ny',{force:true});await P.writeFile(f+'.maya-ny',JSON.stringify(ny,null,1),{flag:'wx',flush:true});await P.rename(f+'.maya-ny',f);return'ok'}catch{return'feil'}});
  // Answered: alt du har svart på utenfor MAYA, hvor langt det er kommet, og utgaven det kom i. Ligger i answered.json og skrives av andre. Har du svart på nytt her (Change), ligger det i answers/ og gjelder i stedet når det er nyere.
  const SV=['yes','no','later','a','b','both'],svarte=async()=>{if(d.spiller())throw Error('EBUSY');if(!await koblet())return'{"st":"uten"}';const o=await les(path.join(M,'answered.json')),m=path.join(M,'answers'),har=new Set(await mappe(m)?(await P.readdir(m)).slice(0,5000):[]),sett=new Set,L=[];
    for(const x of(Array.isArray(o?.items)?o.items:[]).slice(0,3000)){const id=String(x?.id||''),n=ren(x?.n,200);if(!ID.test(id)||!n||sett.has(id)||!SV.includes(x.v))continue;sett.add(id);const y={id,n,b:ren(x.b,600),v:x.v,k:ren(x.k,600),t:Date.parse(x.at)||0,hvor:['ideas','chat','github','maya'].includes(x.where)?x.where:'',g:['next','building','testing','out','later','dropped'].includes(x.g)?x.g:'next',ver:/^\d{1,3}\.\d{1,4}\.\d{1,4}$/.test(x.ver||'')?x.ver:'',til:/^[a-z][a-z\d-]{1,30}$/.test(x.to||'')?x.to:'',bilde:x.pic===true};
      const s=har.has(id+'.json')?await les(path.join(m,id+'.json')):null,t=s?.change===true&&SV.includes(s.answer)?Date.parse(s.at)||0:0;if(t>y.t)Object.assign(y,{v:s.answer,k:ren(s.comment,600),t,hvor:'maya',ny:true,g:s.answer==='no'?'dropped':s.answer==='later'?'later':y.g==='out'?'out':'next'});L.push(y)}
    return JSON.stringify({st:'ok',L:L.sort((a,b)=>b.t-a.t)})};
  // Et nytt svar på noe som alt er besvart. Tomt tar det bort igjen (Undo), og det som lå der fra før, settes tilbake.
  const svarNytt=async o=>{if(!ID.test(o.id||'')||o.v!==''&&!SV.includes(o.v))throw Error('EINVAL: answer');if(!await koblet())return'uten';const A=await les(path.join(M,'answered.json'));if(!(Array.isArray(A?.items)?A.items:[]).some(x=>x?.id===o.id))return'borte';await klargjor(M);const f=await svarFil(o.id);if(!f)return'feil';
    try{const s=await P.lstat(f).catch(()=>null);if(s&&!s.isFile())return'feil';const g=s&&await les(f);if(s&&!g)return'feil';if(!o.v&&g?.change!==true)return'ok';const før=g?.change===true?g.before:g,ny=o.v?{id:o.id,answer:o.v,comment:typeof o.k==='string'?ren(o.k,4000):'',version:1,at:new Date().toISOString(),change:true,...før?{before:før}:{}}:før;if(!ny){await P.rm(f,{force:true});return'ok'}
      await P.rm(f+'.maya-ny',{force:true});await P.writeFile(f+'.maya-ny',JSON.stringify(ny,null,1),{flag:'wx',flush:true});await P.rename(f+'.maya-ny',f);return'ok'}catch{return'feil'}};
  // En idé du skriver selv. Tom tekst tar den bort igjen (Undo).
  const egen=async t=>{const o=JSON.parse(t);if(!ID.test(o.id||''))throw Error('EINVAL: idea');if(!await koblet())return'uten';const u=path.join(M,'own');await klargjor(M);if(!await mappe(u))return'feil';const f=path.join(u,o.id+'.json'),n=ren(o.n,200);try{if(!n){await P.rm(f,{force:true});return'ok'}const ny=f+'.maya-ny';await P.rm(ny,{force:true});await P.writeFile(ny,JSON.stringify({title:n,at:new Date().toISOString()},null,1),{flag:'wx',flush:true});await P.rename(ny,f);return'ok'}catch{return'feil'}};
  /* En feil du melder med Ctrl + Shift + B: bildet og én setning, i reports/. Kontrollen er den samme som da lageret ble koblet til, og gjøres på nytt rett før hver sending.
     GitHub må svare at lageret krever innlogging. Svarer det uten, er lageret åpent. Svarer det ikke, vet vi det ikke. I begge tilfeller sendes ingenting.
     Meldingen lages som en egen lagring rett på det som ble hentet, uten å røre filene på PC-en. Går sendingen ikke, er det derfor ingenting igjen som kan bli sendt senere. */
  const privat=async u=>{const r=await spoerAapent(u);return r.k===0?'aapent':/could not read username|terminal prompts disabled|authentication failed/i.test(r.e)?'':r.e==='GIT'?'git':'ukjent'};
  const meldt=new Map,PNG=/^data:image\/png;base64,([\w+/]+=*)$/;
  const meld=async o=>{if(!await koblet())return'uten';if(!d.finnProgram('git'))return'git';if(!await ledig())return'feil';
    const G=(a,x)=>git(M,a,x),linje=async(a,x)=>{const r=await G(a,x);if(r.k!==0)throw Error('GIT: '+a[0]);return r.t.trim()},til=path.join(DIR,'melding-'+o.id),I={env:{GIT_INDEX_FILE:til+'.index'}};
    // Adressen det sendes til, må være den samme som den som kontrolleres.
    const A=(await linje(['remote','get-url','--push','--all','origin'])).split('\n'),u=A[0];if(A.length!==1||!d.kilde&&!LENKE.test(u))return'ukjent';const gren=await linje(['symbolic-ref','--short','HEAD']);
    try{
      await P.writeFile(til+'.png',o.b);await P.writeFile(til+'.json',JSON.stringify({text:o.t,page:o.side,width:o.bredde,version:o.utgave,image:o.id+'.png',at:new Date().toISOString()},null,1));
      const F=[];for(const e of['json','png'])F.push('--cacheinfo',`100644,${await linje(['hash-object','-w','--no-filters',til+'.'+e])},reports/${o.id}.${e}`);
      for(let n=0;n<3;n++){let r=await G(['fetch','-q','--no-recurse-submodules',u,gren],{spor:true});if(r.k!==0)return hvorfor(r);if(d.spiller())return'spill';const fra=await linje(['rev-parse','FETCH_HEAD']);
        if((await G(['cat-file','-e',`${fra}:reports/${o.id}.json`])).k===0)return'ok';/* Forrige forsøk kom fram, men svaret ble borte. */
        await linje(['read-tree',fra],I);await linje(['update-index','--add',...F],I);const c=await linje(['commit-tree',await linje(['write-tree'],I),'-p',fra,'-m','Report from MAYA']);
        const p=await privat(u);if(p)return p;r=await G(['push','-q',u,`${c}:refs/heads/${gren}`],{spor:true,tid:12e4});if(r.k===0)return'ok';if(!/rejected|fetch first|non-fast-forward|cannot lock/i.test(r.e))return hvorfor(r)}
      return'feil'}
    finally{for(const e of['png','json','index','index.lock'])await P.rm(til+'.'+e,{force:true}).catch(()=>{})}};
  const melding=t=>{const x=JSON.parse(t),b=PNG.exec(typeof x.bilde==='string'?x.bilde:'');if(!/^r[a-z\d]{8,40}$/.test(x.id||'')||!b||x.bilde.length>12e6)throw Error('EINVAL: report');const o={id:x.id,t:ren(x.t,2000),side:ren(x.side,80),bredde:Number.isInteger(x.bredde)&&x.bredde>0&&x.bredde<2e4?x.bredde:0,utgave:/^[\d.]{1,20}$/.test(x.utgave)?x.utgave:'',b:Buffer.from(b[1],'base64')};
    if(o.b.length<24||o.b.readUInt32BE(0)!==0x89504e47)throw Error('EINVAL: report');if(d.spiller())return'spill';
    // Et trykk til mens den samme meldingen sendes, får det samme svaret.
    if(!meldt.has(o.id))meldt.set(o.id,etterTur(()=>meld(o)).catch(()=>'feil').finally(()=>meldt.delete(o.id)));return meldt.get(o.id)};
  return{LES:{'minliste:':liste,'minsvarte:':svarte,'feilbilde:':async()=>d.spiller()?'':await d.bilde?.()||''},SKRIV:{'feilsend:':melding,'minkoble:':koble,'minhent:':hent,'minegen:':egen,'minsvar:':svar},FRA,mappe:async()=>await koblet()?ROT:'',hent,klar:async()=>{if(await koblet())await klargjor(M)}};
};
