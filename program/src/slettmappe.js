// Legger mappen til et prosjekt i papirkurven i Windows, etter at Mathias har sett hva som ligger der og trykket. Ligger i utgaven og lastes av core.js.
// Siden sender bare den korte id-en til en økt, aldri en sti. Ingenting slettes for godt: kan ikke mappen legges i papirkurven, blir den stående.
// Loggene til Claude Code og Codex, lageret på GitHub og timene i MAYA røres aldri.
module.exports=d=>{
  const{fs,path,spawn,crypto,DIR,HOME,win32}=d,P=fs.promises,TID=d.tid||8e3,MAKS=3e5;
  const lik=p=>{const r=path.resolve(p);return win32?r.toLowerCase():r},under=(a,b)=>{const r=path.relative(lik(b),lik(a));return!!r&&r!=='..'&&!r.startsWith('..'+path.sep)&&!path.isAbsolute(r)},samme=(a,b)=>lik(a)===lik(b);
  // Mappene til Windows og til deg. De kan aldri slettes herfra, og heller ikke en mappe som har en av dem inni seg.
  const E=process.env,EGNE=()=>[...(d.dine?.()||[]),...['Desktop','Documents','Downloads','Pictures','Videos','Music','OneDrive'].flatMap(n=>[path.join(HOME,n),...(E.OneDrive?[path.join(E.OneDrive,n)]:[])])],SYS=()=>[E.SystemRoot,E.ProgramFiles,E['ProgramFiles(x86)'],E.ProgramData,path.join(HOME,'AppData'),path.join(HOME,'.claude'),path.join(HOME,'.codex'),DIR,...(d.egne?.()||[])].filter(Boolean);
  const vern=p=>path.dirname(p)===p||path.dirname(path.dirname(p))===path.dirname(p)&&!win32||/^[\\/]{2}/.test(p)||samme(p,HOME)||under(HOME,p)||!!E.OneDrive&&samme(p,E.OneDrive)||EGNE().some(x=>samme(p,x)||under(x,p))||SYS().some(x=>samme(p,x)||under(x,p)||under(p,x));
  const git=(p,a)=>new Promise(ja=>{const m=d.finnProgram('git');if(!m)return ja(null);let t='',q;
    // Innstillingene i prosjektet kan be git om å starte et program. Det er slått av her, og ingenting i mappen endres.
    try{q=spawn(path.join(m,win32?'git.exe':'git'),['-c','core.fsmonitor=false','-c','core.hooksPath='+path.join(DIR,'ingen'),'--no-optional-locks',...a],{cwd:p,windowsHide:true,stdio:['ignore','pipe','ignore'],timeout:TID,env:{...E,GIT_TERMINAL_PROMPT:'0',NoDefaultCurrentDirectoryInExePath:'1'}})}catch{return ja(null)}
    q.stdout.setEncoding('utf8');q.stdout.on('data',b=>{if(t.length<4e6)t+=b});q.on('error',()=>ja(null));q.on('close',k=>ja(k===0?t:null))});
  const linjer=t=>t===null?null:t.split('\n').filter(Boolean).length;
  // [det som ikke er sendt til GitHub, det som ikke er lagret i git, om det finnes et lager utenfor PC-en]. null er det git ikke svarte på.
  const gitInfo=async p=>{const[u,s,b,r]=await Promise.all([git(p,['log','--branches','HEAD','--not','--remotes','--format=%h','-n','1000']),git(p,['status','--porcelain','--untracked-files=normal']),git(p,['stash','list','--format=%h']),git(p,['remote'])]);return{upushet:linjer(u),endret:linjer(s),lagt:linjer(b)||0,ute:linjer(r)>0}};
  // Teller filene uten å følge snarveier ut av mappen.
  const tell=async p=>{const frist=Date.now()+TID,ko=[p],git=[];let n=0,b=0,mer=false;while(ko.length){if(Date.now()>frist||n>MAKS){mer=true;break}const m=ko.pop();let L;try{L=await P.readdir(m,{withFileTypes:true})}catch{mer=true;continue}
      if(m!==p&&L.some(x=>x.name==='.git'))git.push(m);const F=[];for(const x of L){if(x.isSymbolicLink())continue;const f=path.join(m,x.name);if(x.isDirectory())ko.push(f);else if(x.isFile())F.push(f)}n+=F.length;
      for(let i=0;i<F.length;i+=64)for(const s of await Promise.all(F.slice(i,i+64).map(f=>P.stat(f).catch(()=>null))))b+=s?.size||0}return{n,b,mer,git}};
  const finn=async id=>{if(!/^[cx][0-9a-f]{12}$/.test(id))throw Error('EINVAL: session');const m=await d.mappeTil(id);if(!m||!path.isAbsolute(m))return{nei:'borte'};let s;try{s=await P.lstat(m)}catch{return{nei:'borte'}}if(!s.isDirectory()||s.isSymbolicLink())return{nei:'lenke',sti:m};
    let p;try{p=await P.realpath(m)}catch{return{nei:'borte'}}if(vern(p)||vern(m))return{nei:'vern',sti:p};
    let g=null;try{g=await P.lstat(path.join(p,'.git'))}catch{}if(g?.isFile())return{nei:'arbeidstre',sti:p};if(await d.iBruk(p,under,samme))return{nei:'bruk',sti:p};
    // Andre prosjekter inni mappen: en mappe du har brukt AI i, når den har sitt eget git-lager, eller denne ikke har noe.
    const eget=x=>{try{return fs.lstatSync(path.join(x,'.git')).isDirectory()}catch{return false}};if(d.mapper().some(x=>under(x,p)&&d.erMappe(x)&&(!g||eget(x))))return{nei:'flere',sti:p};return{p,s,git:!!g}};
  const vist=new Map;
  const info=async id=>{const f=await finn(id);if(f.nei)return JSON.stringify(f);const t=await tell(f.p);if(t.git.length>(f.git?1e3:0))return JSON.stringify({nei:'flere',sti:f.p});const g=f.git?await gitInfo(f.p):null,nr=crypto.randomBytes(8).toString('hex');vist.clear();vist.set(nr,{id,p:f.p,ino:f.s.ino,t:Date.now()});return JSON.stringify({nr,sti:f.p,navn:path.basename(f.p),n:t.n,b:t.b,mer:t.mer,git:g})};
  // Alt sjekkes på nytt rett før. Er mappen byttet ut, eller har en økt startet der, skjer ingenting.
  const slett=async nr=>{const v=vist.get(nr);vist.delete(nr);if(!v||Date.now()-v.t>6e5)return'gammel';const f=await finn(v.id);if(f.nei)return f.nei;if(!samme(f.p,v.p)||f.s.ino!==v.ino)return'gammel';try{await d.papirkurv(f.p)}catch{return'kurv'}return await P.lstat(f.p).then(()=>'kurv',()=>'ok')};
  return{LES:{'prosjektslett:':info},SKRIV:{'prosjektslett:':slett}};
};
