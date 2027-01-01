// De siste endringene som er lagret i git i ett prosjekt. Bare lesing, og bare det som ligger på PC-en: ingenting hentes fra nettet.
// Siden sender den korte id-en til en økt, aldri en sti.
module.exports=d=>{
  const{path,spawn,DIR,win32}=d,FRA=/^[cxp][0-9a-f]{12}$/,husk=new Map;
  // Innstillingene i prosjektet kan be git om å starte et program eller hente noe. Det er slått av her, og ingenting i mappen endres.
  const git=(p,a)=>new Promise(ja=>{const m=d.finnProgram('git');if(!m)return ja(null);let t='',q;
    try{q=spawn(path.join(m,win32?'git.exe':'git'),['-c','core.fsmonitor=false','-c','core.hooksPath='+path.join(DIR,'ingen'),'-c','log.showSignature=false','-c','protocol.allow=never','--no-pager','--no-optional-locks',...a],{cwd:p,windowsHide:true,stdio:['ignore','pipe','ignore'],timeout:8e3,env:{...process.env,GIT_TERMINAL_PROMPT:'0',GIT_NO_LAZY_FETCH:'1',NoDefaultCurrentDirectoryInExePath:'1'}})}catch{return ja(null)}
    q.stdout.setEncoding('utf8');q.stdout.on('data',b=>{if(t.length<1e6)t+=b});q.on('error',()=>ja(null));q.on('close',k=>ja(k===0?t:null))});
  // st: ok, flyttet (mappen er borte), uten (ikke i git, eller git finnes ikke). L er [[kort nummer, når, teksten]], nyeste først.
  const les=async id=>{
    if(!FRA.test(id))throw Error('EINVAL: project');if(d.spiller())throw Error('EBUSY');const h=husk.get(id),alder=Date.now()-h?.t;if(alder>=0&&alder<2e4)return h.s;
    const m=await d.mappeTil(id);if(!m||!path.isAbsolute(m)||!d.erMappe(m))return'{"st":"flyttet","L":[]}';
    // Ligger prosjektet inni et større lager, er det bare endringene i denne mappen som gjelder.
    const inne=await git(m,['rev-parse','--is-inside-work-tree']);let s='{"st":"uten","L":[]}';
    if(inne?.trim()==='true'){const t=await git(m,['log','-n','20','--no-color','--no-show-signature','--format=%h%x1f%ct%x1f%s%x1e','--','.']);
      s=JSON.stringify({st:'ok',L:(t||'').split('\x1e').map(r=>r.trim().split('\x1f')).filter(r=>r.length===3&&+r[1]>0).map(([n,k,x])=>[n.slice(0,16),+k*1e3,d.tekst(x,200)])})}
    husk.set(id,{t:Date.now(),s});if(husk.size>40)husk.delete(husk.keys().next().value);return s};
  return{LES:{'aiendringer:':les},SKRIV:{}};
};
