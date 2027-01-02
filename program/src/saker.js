// Sakene på GitHub i prosjektene dine, hentet i bakgrunnen, så de er klare når du åpner dem. Bare åpne lagre, uten innlogging.
// GitHub svarer på 60 spørsmål i timen uten innlogging. Derfor hentes alt én gang i døgnet, og ellers bare det som er endret siden sist.
// aisaker.json: {lager: listen siden viser}. aisaktekst.json: {lager: {full, siden, ks, vent, hull, T: {nr: [hvem, teksten]}, K: {nr: {id: [hvem, når, teksten]}}}}.
module.exports=({fs,path,DIR,win32,spawn,finnProgram=()=>'',nettJson,tekst,spiller,foran=()=>false,nå=()=>Date.now()})=>{
  const REP=/^[a-z\d](?:[a-z\d-]{0,38})\/(?!\.{1,2}$)[\w.-]{1,100}$/i,LISTE=path.join(DIR,'aisaker.json'),TEKST=path.join(DIR,'aisaktekst.json'),VERT='api.github.com',DOGN=864e5;
  const fersk=(t,grense)=>{const alder=nå()-t;return alder>=0&&alder<grense};
  const obj=o=>!!o&&typeof o==='object'&&!Array.isArray(o),liste=x=>Array.isArray(x)?x:[],tid=x=>Date.parse(x)||0,gaar=new Map;let H=null,B=null;
  const les=f=>{try{const o=JSON.parse(fs.readFileSync(f,'utf8'));return obj(o)?o:{}}catch{return{}}},hode=()=>H||=les(LISTE),lager=()=>B||=les(TEKST);
  const skriv=(f,o)=>{const t=f+'.ny';fs.writeFileSync(t,JSON.stringify(o));fs.renameSync(t,f)};
  const siste=(O,n)=>Object.fromEntries(Object.entries(O).sort((a,b)=>(b[1].t||0)-(a[1].t||0)).slice(0,n));
  // Teksten er skrevet av andre. Skjulte kommentarer, styretegn og tegn som snur leseretningen tas bort.
  const kort=s=>{s=String(s||'').replace(/\r\n?/g,'\n').replace(/<!--[\s\S]*?-->/g,'').replace(/[\x00-\x08\x0b-\x1f\x7f-\x9f\u200e\u200f\u202a-\u202e\u2066-\u2069]/g,'').trim();return s.length>2e4?s.slice(0,2e4)+'\n…':s};
  // GitHub gir pull requests i det samme svaret som sakene. pr: 1 er en pull request, 2 er en som er flettet. ut: et utkast.
  const pull=x=>x.pull_request?{pr:x.pull_request.merged_at?2:1,...(x.draft&&x.state!=='closed'?{ut:1}:{})}:{};
  const rad=x=>({nr:+x.number,cx:/^\[codex\]/i.test(x.title)?1:0,...(/^\[grok\]/i.test(x.title)?{gx:1}:{}),t:tekst(String(x.title).replace(/^\[(?:codex|grok)\]\s*/i,''),200),lukket:x.state==='closed',ikke:x.state_reason==='not_planned'?1:0,merk:liste(x.labels).map(l=>tekst(l?.name,40)).filter(Boolean).slice(0,8),n:+x.comments||0,laget:tid(x.created_at),endret:tid(x.updated_at),slutt:tid(x.closed_at),...pull(x)});
  const sak=x=>x&&x.number>0,svar=c=>[tekst(c?.user?.login,60),tid(c?.created_at),kort(c?.body)];
  async function hent(r,k){
    const V=`/repos/${r}/issues`,h=hode()[k],g=lager()[k],delvis=h&&g?.pr&&Array.isArray(g.hull)&&obj(g?.T)&&obj(g.K)&&g.siden&&fersk(g.full,DOGN);let L,b,ny=[];
    if(delvis){const x=liste(await nettJson(VERT,`${V}?state=all&sort=updated&direction=desc&since=${new Date(g.siden).toISOString()}&per_page=100`));if(x.length<100){ny=x.filter(sak);b=structuredClone(g);const M=new Map(h.L.map(q=>[q.nr,q]));ny=ny.filter(q=>{const f=M.get(+q.number),n=rad(q);M.set(n.nr,n);return!f||f.endret!==n.endret||!b.T[n.nr]});L=[...M.values()];b.siden=Math.max(b.siden,...x.map(q=>tid(q?.updated_at)))}}
    if(!L){const o=liste(await nettJson(VERT,V+'?state=open&per_page=100')),l=liste(await nettJson(VERT,V+'?state=closed&sort=updated&per_page=100'));ny=[...o,...l].filter(sak);L=ny.map(rad);b={full:nå(),siden:Math.max(1,...[...o,...l].map(q=>tid(q?.updated_at))),ks:0,T:{},K:obj(g?.K)?structuredClone(g.K):{},mer:l.length===100?1:0,pr:1,sist:h?.sist||0,hull:liste(g?.hull),grunn:Array.isArray(g?.hull)?g.ks||g.grunn||0:0}}
    for(const x of ny)b.T[+x.number]=[tekst(x.user?.login,60),kort(x.body)];
    const lukkede=p=>L.filter(x=>x.lukket&&!x.pr===!p).sort((p,q)=>q.endret-p.endret).slice(0,60);L=[...L.filter(x=>!x.lukket).sort((p,q)=>q.nr-p.nr).slice(0,200),...lukkede(0),...lukkede(1)];const med=new Map(L.map(x=>[String(x.nr),x]));
    // Svarene i alle sakene kommer i ett kall. Går det galt, står sakene der likevel, og svarene hentes når en sak åpnes.
    // Antallet svar er uendret ved redigering. Husk også mislykkede hentinger
    // når neste liste bare inneholder saker som er endret siden sist.
    const vent=new Set([...liste(b.vent),...ny.map(x=>+x.number)].filter(n=>med.get(String(n))?.n>0));
    // Hentes det ikke langt nok bakover, kan en sak ha gammel tekst selv om antallet stemmer. Den står i hull til den leses direkte.
    // grunn er tiden kopiene fra i går gjelder til. En sak er sikker når alle svarene ble sett nå, eller alt etter ks eller grunn er hentet.
    const hull=new Set(liste(b.hull)),sett=new Map,fra=b.ks||b.grunn||0,alle=x=>(sett.get(String(x.nr))?.size||0)>=x.n;let eldst=Infinity,slutt=false;
    if(vent.size)try{for(let s=1;s<=3;s++){const K=liste(await nettJson(VERT,`${V}/comments?sort=updated&direction=desc&per_page=100${b.ks?`&since=${new Date(b.ks).toISOString()}`:''}&page=${s}`));
      for(const c of K){const n=/\/issues\/(\d+)$/.exec(c?.issue_url)?.[1];b.sist=Math.max(b.sist||0,tid(c?.created_at));if(n&&med.has(n)&&c.id>0){(b.K[n]||={})[c.id]=svar(c);if(!sett.has(n))sett.set(n,new Set);sett.get(n).add(c.id)}}
      b.nyks=Math.max(b.nyks||0,...K.map(c=>tid(c?.updated_at)));eldst=Math.min(eldst,...K.map(c=>tid(c?.updated_at)));slutt=K.length<100;if(slutt||fra&&eldst<fra||L.every(alle))break}
      const dekket=slutt||fra>0&&eldst<fra;if(!dekket)for(const n of vent)hull.add(n);if(slutt&&!b.ks)hull.clear();for(const x of L)if(alle(x))hull.delete(x.nr);
      b.ks=b.nyks||b.ks;vent.clear()}catch{}delete b.nyks;
    b.vent=[...vent];b.hull=[...hull].filter(n=>med.get(String(n))?.n>0);
    for(const x of L)if(Object.keys(b.K[x.nr]||{}).length>x.n)delete b.K[x.nr]; // et svar er slettet
    for(const F of[b.T,b.K])for(const n in F)if(!med.has(n))delete F[n];
    const y={t:nå(),r:tekst(r,140),L,mer:b.mer||0,sist:b.sist||0,...(obj(hode()[k]?.prov)?{prov:hode()[k].prov}:{})};b.t=nå();hode()[k]=y;lager()[k]=b;H=siste(H,20);B=siste(B,8);skriv(LISTE,H);skriv(TEKST,B);return JSON.stringify(y);
  }
  const aisaker=async t=>{const[r,ny]=t.split('|');if(!REP.test(r))throw Error('EINVAL: repo');const k=r.toLowerCase(),x=hode()[k];if(!ny||spiller())return x?JSON.stringify(x):'null';if(x&&fersk(x.t,3e5))return JSON.stringify(x);if(!gaar.has(k))gaar.set(k,hent(r,k).finally(()=>gaar.delete(k)));return gaar.get(k)};
  // Med «|lager» svares det bare med det som er hentet fra før. hel sier om alle svarene er med.
  const aisak=async t=>{const m=/^(.+)#(\d{1,7})(\|lager)?$/.exec(t);if(!m||!REP.test(m[1]))throw Error('EINVAL: issue');const k=m[1].toLowerCase(),n=String(+m[2]),b=lager()[k],x=hode()[k]?.L.find(x=>x.nr===+n),T=b?.T?.[n];
    if(x&&T){const K=Object.values(b.K?.[n]||{}).sort((p,q)=>p[1]-q[1]),hel=![...liste(b.vent),...liste(b.hull)].includes(x.nr)&&K.length>=Math.min(100,x.n);if(hel||m[3])return JSON.stringify({nr:x.nr,t:x.t,lukket:x.lukket,pr:x.pr,ut:x.ut,av:T[0],laget:x.laget,b:T[1],K:K.slice(-100),n:x.n,hel})}
    if(m[3])return'null';if(spiller())throw Error('EBUSY');const V=`/repos/${m[1]}/issues/${n}`,q=await nettJson(VERT,V),sider=Math.ceil((+q.comments||0)/100),R=[];
    // Er det over hundre svar, vises de hundre siste. De står på de to siste sidene.
    for(let s=Math.max(1,sider-1);s<=sider;s++)R.push(...liste(await nettJson(VERT,`${V}/comments?per_page=100&page=${s}`)));R.splice(0,R.length-100);
    if(x&&b){for(const f of['vent','hull'])if(b[f])b[f]=liste(b[f]).filter(nr=>nr!==x.nr);b.T[n]=[tekst(q.user?.login,60),kort(q.body)];b.K[n]=Object.fromEntries(R.filter(c=>c?.id>0).map(c=>[c.id,svar(c)]));try{skriv(TEKST,B)}catch{}}
    return JSON.stringify({nr:+n,t:tekst(q.title,250),lukket:q.state==='closed',...pull(q),av:tekst(q.user?.login,60),laget:tid(q.created_at),b:kort(q.body),K:R.map(svar),n:+q.comments||0,hel:true})};
  // Testene på de åpne pull requestene (ai-prsjekk): bare check-runs, og bare lesing. De spørres det om når listen alt er hentet, og svaret ligger sammen med den (prov i aisaker.json), så det står der med en gang.
  // prov: {nr: {sha, e: endret da sha ble lest, t: når testene ble lest, k: '', 'ingen', 'gaar', 'ok', 'feil' eller 'stopp', F: [navnene på dem som feilet]}}. Uten innlogging er det 60 kall i timen til alt, så testene får høyst 20 av dem, og sakene går foran.
  const TAK=20,OMG=10,provT=[];let provStopp=0;const provG=new Map;
  const provTa=()=>{const n=nå();while(provT.length&&!fersk(provT[0],36e5))provT.shift();if(provT.length>=TAK||n<provStopp&&provStopp-n<=36e5)return false;provT.push(n);return true};
  // Når testene er ferdige og endringen er den samme, spørres det ikke igjen. En som feilet, kan være kjørt på nytt, så den leses hver halvtime. Uten tester ses det etter den første halvtimen, for de kan begynne litt etter endringen.
  const provNaar=(p,x)=>!p?.sha?false:!p.t?true:p.k==='gaar'?!fersk(p.t,fersk(x.endret,864e5)?3e5:36e5):p.k==='ingen'?fersk(x.endret,18e5)&&!fersk(p.t,3e5):p.k==='feil'||p.k==='stopp'?!fersk(p.t,18e5):false;
  const provLes=o=>{const R=liste(o?.check_runs).filter(obj),alle=+o?.total_count===R.length,ferdig=R.filter(c=>c.status==='completed'),navn=c=>skjult(tekst(c.name,80)),F=ferdig.filter(c=>['failure','timed_out','startup_failure','action_required'].includes(c.conclusion)),S=ferdig.filter(c=>c.conclusion==='cancelled');
    const k=!R.length?'ingen':F.length?'feil':ferdig.length<R.length?'gaar':S.length?'stopp':alle&&ferdig.some(c=>c.conclusion==='success')?'ok':'ingen',L=k==='feil'?F:k==='stopp'?S:[];return{k,n:L.length,F:L.slice(0,20).map(navn)}};
  const skjult=s=>kort(s).replace(/\s+/g,' ');
  async function provHent(r,k){
    const V=`/repos/${r}`,y=hode()[k],O=liste(y?.L).filter(x=>x.pr&&!x.lukket).sort((a,b)=>b.nr-a.nr),G=obj(y?.prov)?y.prov:{},P={};if(!y)return'null';for(const x of O)if(obj(G[x.nr]))P[x.nr]=G[x.nr];
    try{
      // sha står bare i listen over pull requests. Den hentes når en av dem er endret siden sist.
      if(O.some(x=>P[x.nr]?.e!==x.endret)&&provTa()){const M=new Map(liste(await nettJson(VERT,V+'/pulls?state=open&sort=updated&direction=desc&per_page=100')).filter(obj).map(q=>[+q.number,String(q.head?.sha||'')]));
        for(const x of O){const sha=/^[0-9a-f]{40}$/.test(M.get(x.nr)||'')?M.get(x.nr):'',f=P[x.nr];P[x.nr]=f&&f.sha===sha?{...f,e:x.endret}:{sha,e:x.endret,t:0,k:'',F:[]}}}
      for(const x of O.filter(x=>provNaar(P[x.nr],x)).sort((a,b)=>P[a.nr].t-P[b.nr].t).slice(0,OMG)){if(spiller()||!provTa())break;P[x.nr]={...P[x.nr],t:nå(),...provLes(await nettJson(VERT,`${V}/commits/${P[x.nr].sha}/check-runs?per_page=100`))}}
    }catch(e){if([403,429].includes(e?.kode))provStopp=nå()+36e5}
    // Listen kan være hentet på nytt imens. Da legges testene på den som ligger der nå.
    const z=hode()[k]||y;if(JSON.stringify(z.prov||{})!==JSON.stringify(P)){z.prov=P;hode()[k]=z;try{skriv(LISTE,H)}catch{}}return JSON.stringify(P);
  }
  const aiprov=async r=>{if(!REP.test(r))throw Error('EINVAL: repo');const k=r.toLowerCase();if(spiller())return JSON.stringify(hode()[k]?.prov||{});if(!provG.has(k))provG.set(k,provHent(r,k).finally(()=>provG.delete(k)));return provG.get(k)};
  // En ny sak (ai-nysak). Alt over leser uten innlogging. Skal noe skrives, gjør gh det: GitHubs eget program på PC-en, som selv holder innloggingen. MAYA ber aldri om nøkkelen og ser den aldri.
  // Finnes ikke gh, eller er du ikke logget inn der, svares det 'uten', og siden åpner ny sak i nettleseren. Ingenting prøves om igjen av seg selv, for da kan saken bli lagt inn to ganger.
  const gh=(a,inn)=>new Promise(ja=>{const m=finnProgram('gh'),f=m&&path.join(m,win32?'gh.exe':'gh');if(!f||!fs.existsSync(f))return ja({k:-1,t:'',e:''});let t='',e='',q,tid=false;
    try{q=spawn(f,a,{cwd:DIR,windowsHide:true,stdio:['pipe',inn===undefined?'ignore':'pipe','pipe'],env:{...process.env,GH_PROMPT_DISABLED:'1',GH_NO_UPDATE_NOTIFIER:'1',NO_COLOR:'1',NoDefaultCurrentDirectoryInExePath:'1'}})}catch{return ja({k:-1,t:'',e:''})}
    const k=setTimeout(()=>{tid=true;q.kill()},3e4);q.stdout?.setEncoding('utf8').on('data',b=>{if(t.length<4e3)t+=b});q.stderr.setEncoding('utf8').on('data',b=>{if(e.length<4e3)e+=b});q.on('error',()=>{clearTimeout(k);ja({k:-1,t:'',e:''})});q.on('close',c=>{clearTimeout(k);ja({k:c,t,e,tid})});q.stdin.on('error',()=>{});q.stdin.end(inn||'')});
  let nyGaar=false;const nysak=async d=>{const o=JSON.parse(d),t=typeof o?.t==='string'?skjult(o.t).slice(0,250):'';if(!REP.test(o?.r||'')||!t)throw Error('EINVAL: issue');if(spiller())return'{"st":"spill"}';if(nyGaar)return'{"st":"opptatt"}';nyGaar=true;
    try{if((await gh(['auth','token','--hostname','github.com'])).k!==0)return'{"st":"uten"}';
      const x=await gh(['issue','create','--repo=github.com/'+o.r,'--title='+t,'--body-file=-'],''),nr=+(/^https:\/\/github\.com\/[\w.-]+\/[\w.-]+\/issues\/(\d{1,7})\s*$/m.exec(x.t)?.[1]||0);
      if(!nr)return JSON.stringify({st:x.tid?'usikker':x.k===4||/auth|40[1347]|permission|not accessible|disabled|archived|Could not resolve to a Repository/i.test(x.e)?'uten':/could not resolve host|error connecting|dial tcp|timeout|no such host/i.test(x.e)?'nett':x.k===0?'usikker':'feil'});
      // Den står i listen med en gang, og teksten leses når listen hentes neste gang.
      const k=o.r.toLowerCase(),y=hode()[k];if(y&&!y.L.some(q=>q.nr===nr)){const n=nå();y.L=[rad({number:nr,title:t,created_at:n,updated_at:n}),...y.L];y.L[0].laget=y.L[0].endret=n;try{skriv(LISTE,H)}catch{}}return JSON.stringify({st:'ok',nr})}finally{nyGaar=false}};
  // Teamene som jobber på MAYA i skyen. De skriver selv en kort status i en åpen fil, og den leses høyst hvert femte minutt. Bare ren tekst og kjente tilstander slipper gjennom.
  // Neste steg, utgaven, når det ble spurt om et svar, og de forrige meldingene. Alt er valgfritt.
  const STAND=['working','waiting','idle'],mer=x=>({neste:tekst(x.next,120),v:/^\d{1,3}(\.\d{1,4}){1,3}$/.test(x.version)?x.version:'',du:tid(x.you),L:liste(x.log).filter(r=>Array.isArray(r)&&STAND.includes(r[0])&&typeof r[1]==='string'&&r[1].trim()&&tid(r[2])).slice(0,10).map(r=>[r[0],tekst(r[1],160),tid(r[2])]),
    // Det teamet spør deg om, høyst tre. Bare to slag, og bare navnet på en side i MAYA. Aldri en adresse.
    sp:liste(x.asks).filter(s=>obj(s)&&['answer','try'].includes(s.k)&&typeof s.t==='string'&&s.t.trim()&&tid(s.at)).slice(0,3).map(s=>[s.k,tekst(s.t,120),tekst(s.s,120),tid(s.at),s.k==='try'&&/^[a-z-]{2,20}$/.test(s.p)?s.p:'']),
    // Hjelperne inne i teamet (samordning/team-helpers.md): navn, tilstand, hva den gjør og når. Navnet er nøkkelen, så det samme navnet står bare én gang. helped er når listen sist ble skrevet, og siden skjuler de gamle selv.
    H:(S=>liste(x.helpers).slice(0,400).filter(h=>obj(h)&&['working','done'].includes(h.s)&&typeof h.n==='string'&&tid(h.at)).map(h=>[tekst(h.n,30),h.s,typeof h.w==='string'?tekst(h.w,80):'',tid(h.at)]).filter(h=>{const n=h[0].toLowerCase();return n.trim()&&!S.has(n)&&S.add(n)}).slice(0,40))(new Set),hj:tid(x.helped)});
  let TM=null;const aiteam=async()=>{if(TM&&fersk(TM.lest,3e5)||spiller()&&!foran())return JSON.stringify(TM);const o=await nettJson('raw.githubusercontent.com','/matfelhau/App/claude/project-thread-p6xjgy/teams.json');if(o?.v!==1)throw Error('NETT: svar');
    TM={lest:nå(),L:liste(o.teams).slice(0,30).filter(x=>obj(x)&&STAND.includes(x.status)&&tid(x.updated)).map(x=>[tekst(x.name,40),x.status,tekst(x.doing,160),tid(x.updated),mer(x)]),opp:tid(o.updated),
      // Oppgavene i skyen som går av seg selv: navn, minutter mellom hver gang, sist, neste, og om den er på. Aldri mer enn det.
      J:liste(o.jobs).slice(0,20).filter(x=>obj(x)&&typeof x.name==='string'&&x.name.trim()).map(x=>[tekst(x.name,60),x.every>=5&&x.every<=5e4?Math.round(x.every):0,tid(x.last),tid(x.next),x.off!==true]),jopp:tid(o.jobsAt)};return JSON.stringify(TM)};
  const glem=()=>{H=B=null;for(const f of[LISTE,TEKST])for(const n of[f,f+'.ny'])fs.rmSync(n,{force:true})};
  return{REP,glem,LES:{'aisaker:':aisaker,'aisak:':aisak,'aiprov:':aiprov,'aiteam:':aiteam},SKRIV:{'nysak:':nysak}};
};
