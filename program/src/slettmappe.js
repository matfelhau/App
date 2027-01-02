// Legger mappen til et prosjekt i papirkurven i Windows, etter at Mathias har sett hva som ligger der og trykket. Ligger i utgaven og lastes av core.js.
// Siden sender bare den korte id-en til en økt, aldri en sti. Ingenting slettes for godt: kan ikke mappen legges i papirkurven, blir den stående.
// Loggene til Claude Code og Codex, lageret på GitHub og timene i MAYA røres aldri.
module.exports=d=>{
  const{fs,path,spawn,crypto,DIR,HOME,win32}=d,P=fs.promises,TID=d.tid||8e3,LETE=d.lete||6e4,MAKS=d.maks||3e5;
  const lik=p=>{const r=path.resolve(p);return win32?r.toLowerCase():r},under=(a,b)=>{const r=path.relative(lik(b),lik(a));return!!r&&r!=='..'&&!r.startsWith('..'+path.sep)&&!path.isAbsolute(r)},samme=(a,b)=>lik(a)===lik(b);
  // Mappene til Windows og til deg. De kan aldri slettes herfra, og heller ikke en mappe som har en av dem inni seg.
  const E=process.env,EGNE=()=>[...(d.dine?.()||[]),...['Desktop','Documents','Downloads','Pictures','Videos','Music','OneDrive'].flatMap(n=>[path.join(HOME,n),...(E.OneDrive?[path.join(E.OneDrive,n)]:[])])],SYS=()=>[E.SystemRoot,E.ProgramFiles,E['ProgramFiles(x86)'],E.ProgramData,path.join(HOME,'AppData'),path.join(HOME,'.claude'),path.join(HOME,'.codex'),DIR,...(d.egne?.()||[])].filter(Boolean);
  const vern=p=>path.dirname(p)===p||path.dirname(path.dirname(p))===path.dirname(p)&&!win32||/^[\\/]{2}/.test(p)||samme(p,HOME)||under(HOME,p)||!!E.OneDrive&&samme(p,E.OneDrive)||EGNE().some(x=>samme(p,x)||under(x,p))||SYS().some(x=>samme(p,x)||under(x,p)||under(p,x));
  const git=(p,a)=>new Promise(ja=>{const m=d.finnProgram('git');if(!m)return ja(null);let t='',q;
    // Innstillingene i prosjektet kan be git om å starte et program. Det er slått av her, og ingenting i mappen endres.
    try{q=spawn(path.join(m,win32?'git.exe':'git'),['-c','core.fsmonitor=false','-c','core.hooksPath='+path.join(DIR,'ingen'),'--no-optional-locks',...a],{cwd:p,windowsHide:true,stdio:['ignore','pipe','ignore'],timeout:TID,env:{...E,GIT_TERMINAL_PROMPT:'0',NoDefaultCurrentDirectoryInExePath:'1'}})}catch{return ja(null)}
    q.stdout.setEncoding('utf8');q.stdout.on('data',b=>{if(t.length<4e6)t+=b});q.on('error',()=>ja(null));q.on('close',k=>ja(k===0?t:null))});
  const linjer=t=>t===null?null:t.split('\n').filter(Boolean).length;
  // Det git ser bort fra, som .env og en lokal database, finnes bare her. Mapper som lages på nytt av seg selv, nevnes ikke.
  const LAGES=/^(node_modules|__pycache__|\.venv|venv|\.next|\.turbo|\.cache|\.parcel-cache|\.pytest_cache|\.gradle)$/,sett=t=>t===null?null:t.split('\0').filter(x=>x.startsWith('!! ')).map(x=>x.slice(3).replace(/\/$/,'')).filter(x=>!x.split('/').some(y=>LAGES.test(y)));
  // Hva git sier om én mappe. tre er et arbeidstre: grenene telles der lageret er, så bare det som er hentet fram, telles her.
  const ett=async(p,tre)=>{const[u,s,b,r,o]=await Promise.all([git(p,['log',...(tre?[]:['--branches','--tags']),'HEAD','--not','--remotes','--format=%h','-n','1000']),git(p,['status','--porcelain','--untracked-files=all']),tre?'':git(p,['stash','list','--format=%h']),git(p,['remote']),git(p,['status','--porcelain','-z','--untracked-files=normal','--ignored=matching'])]);return{upushet:linjer(u),endret:linjer(s),lagt:linjer(b),ute:linjer(r)>0,sett:sett(o)}};
  // Selve lageret, og arbeidstrær og submoduler inni det. Mangler ett svar, er hele tallet ukjent (null).
  const gitInfo=async(p,inni)=>{const A=[await ett(p,false)];for(const[m,tre]of inni){const a=await ett(m,tre);if(a.sett)a.sett=a.sett.map(x=>path.relative(p,m)+'/'+x);A.push(a)}const sum=k=>A.some(a=>a[k]===null)?null:A.reduce((n,a)=>n+a[k],0),S=A.some(a=>a.sett===null)?null:A.flatMap(a=>a.sett);return{upushet:sum('upushet'),endret:sum('endret'),lagt:sum('lagt'),ute:A[0].ute,nsett:S&&S.length,sett:(S||[]).slice(0,3)}};
  // Går gjennom hele mappen uten å følge snarveier ut av den. Størrelsen kan stoppe underveis, men letingen etter andre prosjekter må bli ferdig: hel er false når noe ikke ble sett.
  const tell=async(p,maal=true)=>{const start=Date.now(),ko=[p],lager=[],inni=[];let n=0,b=0,mer=false,hel=true;while(ko.length){if(Date.now()-start>LETE){hel=false;break}const m=ko.pop();let L;try{L=await P.readdir(m,{withFileTypes:true})}catch{hel=false;break}
      if(m!==p){const g=L.find(x=>x.name.toLowerCase()==='.git');if(g?.isFile()){let t='';try{t=await P.readFile(path.join(m,g.name),'utf8')}catch{}inni.push([m,/[\\/]worktrees[\\/]/.test(t)])}else if(g||!under(m,path.join(p,'.git'))&&L.some(x=>x.name==='HEAD'&&x.isFile())&&['objects','refs'].every(k=>L.some(x=>x.name===k&&x.isDirectory()))&&!samme(m,path.join(p,'.git')))lager.push(m)}
      const F=[];for(const x of L){if(x.isSymbolicLink())continue;const f=path.join(m,x.name);if(x.isDirectory())ko.push(f);else if(x.isFile())F.push(f)}n+=F.length;
      if(maal&&!mer){if(Date.now()-start>TID||n>MAKS)mer=true;else for(let i=0;i<F.length;i+=64)for(const s of await Promise.all(F.slice(i,i+64).map(f=>P.stat(f).catch(()=>null))))b+=s?.size||0}}return{n,b,mer,lager,inni,hel}};
  // Et arbeidstre et annet sted på PC-en slutter å virke uten denne mappen.
  const trær=async p=>{let L;try{L=await P.readdir(path.join(p,'.git','worktrees'))}catch{return false}for(const x of L)try{const m=path.dirname((await P.readFile(path.join(p,'.git','worktrees',x,'gitdir'),'utf8')).trim());if(path.isAbsolute(m)&&!under(m,p)&&d.erMappe(m))return true}catch{}return false};
  // Alt som må være i orden inni mappen. Svarer med grunnen til nei, eller med tallene.
  const se=async(f,maal)=>{const t=await tell(f.p,maal);if(!t.hel)return{nei:'ulest'};if(t.lager.length||t.inni.length>(f.git?30:0))return{nei:'flere'};if(f.git&&await trær(f.p))return{nei:'koblet'};return{t,g:f.git?await gitInfo(f.p,t.inni):null}};
  const finn=async id=>{if(!/^[cx][0-9a-f]{12}$/.test(id))throw Error('EINVAL: session');const m=await d.mappeTil(id);if(!m||!path.isAbsolute(m))return{nei:'borte'};let s;try{s=await P.lstat(m)}catch{return{nei:'borte'}}if(!s.isDirectory()||s.isSymbolicLink())return{nei:'lenke',sti:m};
    let p;try{p=await P.realpath(m)}catch{return{nei:'borte'}}if(vern(p)||vern(m))return{nei:'vern',sti:p};
    let g=null;try{g=await P.lstat(path.join(p,'.git'))}catch{}if(g?.isFile())return{nei:'arbeidstre',sti:p};if(await d.iBruk(p,under,samme))return{nei:'bruk',sti:p};
    // Andre prosjekter inni mappen: en mappe du har brukt AI i, når den har sitt eget git-lager, eller denne ikke har noe.
    const eget=x=>{try{return fs.lstatSync(path.join(x,'.git')).isDirectory()}catch{return false}};if(d.mapper().some(x=>under(x,p)&&d.erMappe(x)&&(!g||eget(x))))return{nei:'flere',sti:p};return{p,s,git:!!g}};
  const vist=new Map;
  const info=async id=>{const f=await finn(id);if(f.nei)return JSON.stringify(f);const{nei,t,g}=await se(f,true);if(nei)return JSON.stringify({nei,sti:f.p});const nr=crypto.randomBytes(8).toString('hex');vist.clear();vist.set(nr,{id,p:f.p,ino:f.s.ino,t:Date.now(),g,n:t.n});return JSON.stringify({nr,sti:f.p,navn:path.basename(f.p),n:t.n,b:t.b,mer:t.mer,git:g})};
  // Alt sjekkes på nytt rett før. Er mappen byttet ut, har en økt startet der, eller finnes det mer bare her enn det som ble vist, skjer ingenting.
  const mer=(a,b)=>!a!==!b||!!b&&['upushet','endret','lagt','nsett'].some(k=>a[k]!==null&&(b[k]===null||b[k]>a[k]));
  const slett=async nr=>{const v=vist.get(nr);vist.delete(nr);const alder=Date.now()-v?.t;if(!(alder>=0&&alder<=6e5))return'gammel';const f=await finn(v.id);if(f.nei)return f.nei;if(!samme(f.p,v.p)||f.s.ino!==v.ino)return'gammel';const{nei,t,g}=await se(f,false);if(nei)return nei;if(mer(v.g,g)||!f.git&&t.n!==v.n)return'gammel';if(await d.iBruk(f.p,under,samme))return'bruk';try{await d.papirkurv(f.p)}catch{return'kurv'}return await P.lstat(f.p).then(()=>'kurv',()=>'ok')};
  return{LES:{'prosjektslett:':info},SKRIV:{'prosjektslett:':slett}};
};
