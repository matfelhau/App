/* Sikkerhetskopien utenfor MAYA: én fil hver dag på en annen disk eller i en mappe du har valgt, som Google Disk eller OneDrive. MAYA logger ikke inn noe sted, og skriver bare filen.
   Filen er data.json som den er, med ett felt til: _med={v, laget, sum, filer}. Derfor kan den også legges inn for hånd, og kopier fra før feltet fantes, kan fortsatt hentes. */
module.exports=d=>{
  const{fs,path,crypto,DIR,DATA,HOME,win32,dev,state,saveState}=d,P=fs.promises,env=d.env||process.env,BEHOLD=7,MAKS=5e8;
  const tid=(p,ms=2500)=>{let t;return Promise.race([p,new Promise((r,j)=>{t=setTimeout(()=>j(Error('ETIMEDOUT')),ms)})]).finally(()=>clearTimeout(t))},finnes=f=>tid(P.access(f)).then(()=>true,()=>false);
  // Navnet på filen har en merkelapp for denne installasjonen, så kopier fra en annen PC aldri byttes ut eller slettes.
  const inst=()=>{if(!/^[0-9a-f]{6}$/.test(state.inst)){state.inst=crypto.randomBytes(3).toString('hex');saveState()}return state.inst};
  const under=(f,m)=>{const n=x=>path.resolve(x).replace(/[\\/]+$/,'').toLowerCase(),a=n(f),b=n(m);return a===b||a.startsWith(b+path.sep)};
  /* Google Disk ligger som en egen disk, eller speilet i hjemmemappen. Navnet på mappen følger språket. .shortcut-targets-by-id finnes bare på disken til Google. */
  const MIN=['My Drive','Min disk','Mit drev','Min enhet','Oma Drive','Meine Ablage','Mon Drive','Mi unidad','Il mio Drive','Mijn Drive'],googleRot=async()=>{
    const disker=d.disker?d.disker():win32?[...'GHIJKLMNOPQRSTUVWXYZDEF'].map(b=>b+':\\'):[];
    const en=async r=>{if(!await finnes(path.join(r,'.shortcut-targets-by-id')))return'';const N=(await tid(P.readdir(r,{withFileTypes:true})).catch(()=>[])).filter(x=>x.isDirectory()&&!/^[.$]/.test(x.name)).map(x=>x.name),n=MIN.find(m=>N.includes(m))||(N.length===1?N[0]:'');return n?path.join(r,n):''};
    const G=(await Promise.all(disker.map(en))).find(Boolean);if(G)return G;for(const n of MIN.slice(0,2))if(await finnes(path.join(HOME,n)))return path.join(HOME,n);return''};
  const onedrive=async()=>{const m=env.OneDriveConsumer||env.OneDrive||'';return m&&path.isAbsolute(m)&&await finnes(m)?m:''};
  const steder=async()=>{const[g,o]=await Promise.all([googleRot(),onedrive()]);return[...(g?[['Google Drive',g]]:[]),...(o?[['OneDrive',o]]:[])].map(([navn,rot])=>({navn,rot,sti:path.join(rot,'MAYA backup')}))};
  // Hvem som ser ut til å synkronisere mappen. Mapper lagt til under «Min datamaskin» står i Google Disk sin egen liste. Den leses bare, og bare etter akkurat denne mappen.
  const sky=async sti=>{const S=(await steder()).find(x=>under(sti,x.rot));if(S)return S.navn;const a=/[\\/](Proton Drive|Dropbox)([\\/]|$)/i.exec(sti);if(a)return a[1];
    const db=path.join(env.LOCALAPPDATA||path.join(HOME,'AppData','Local'),'Google','DriveFS','root_preference_sqlite.db');let t='';for(const f of[db,db+'-wal'])try{if((await P.stat(f)).size<5e7)t+=(await P.readFile(f)).toString('utf8').toLowerCase()+'\0'}catch{}
    if(t)for(let m=path.resolve(sti);path.dirname(m)!==m&&!under(HOME,m);m=path.dirname(m)){const n=m.replace(/^[a-z]:/i,'').toLowerCase();for(const q of new Set([n,n.replaceAll('\\','/')]))for(let i=t.indexOf(q);i>=0;i=t.indexOf(q,i+1))if(!/[\\/]/.test(t[i+q.length]||''))return'Google Drive'}return''};
  // Siden kan bare bruke en disk, et av forslagene, eller en mappe du selv har valgt i vinduet til Windows.
  const kjent=()=>(Array.isArray(state.kopimapper)?state.kopimapper:[]).filter(x=>typeof x==='string'),husk=m=>{if(!kjent().includes(m)){state.kopimapper=[...kjent(),m].slice(-20);saveState()}};
  const mappe=async s=>{
    if(/^[a-z]:$/i.test(s)){if(dev)return path.join(HOME,'disk-'+s[0]);if(!await finnes(s+'\\'))throw Error('ENOENT: disk');return path.join(s+'\\','MAYA backup')}
    if(!kjent().includes(s)){if(!(await steder()).some(x=>x.sti===s))throw Error('EINVAL: disk');husk(s)}
    if(!await finnes(path.dirname(s)))throw Error(await finnes(path.parse(s).root)?'ENOENT: folder':'ENOENT: disk');return s};
  const velg=async()=>{let m=await d.velgMappe();if(!m)return'';m=path.resolve(m);if(under(m,DIR))throw Error('EINVAL: own folder');const S=(await steder()).find(x=>x.rot===m);if(S)m=S.sti;else if(path.dirname(m)===m)m=path.join(m,'MAYA backup');husk(m);return JSON.stringify({sti:m,sky:await sky(m)})};
  const mine=async(M,tmp)=>(await P.readdir(M).catch(e=>{if(e.code==='ENOENT'&&!dev)return[];throw e})).filter(x=>new RegExp(`^MAYA \\d{4}-\\d\\d-\\d\\d ${inst()}\\.json${tmp?'(?:\\.\\d+)?\\.tmp':''}$`).test(x)).sort();
  // Venter på en kopi som er på vei til samme sted. Ellers la den seg der igjen etter slettingen, med de gamle tallene.
  const slett=async s=>{const M=await mappe(s);return iKo(M,async her=>{let feil;for(const n of[...await mine(M),...await mine(M,true)])try{her();await P.rm(path.join(M,n),{force:true})}catch(e){feil||=e}if(feil)throw feil;return true})};
  /* Innholdet. Nøklene til Steam og Torn ligger i egne filer som aldri tas med. Adresser som virker som en nøkkel, tas ut av teksten. */
  const SMAA=[['prestasjoner.json',DATA],['verdener.json',DATA],['liste.json',path.join(DIR,'opptak')],['aimapper.json',DIR]],HEMMELIG=/https:\/\/[^\s"\\]*(?:\/api\/webhooks\/|hooks\.slack\.com\/)[^\s"\\]*/gi,rent=t=>t.replace(HEMMELIG,''),summen=o=>crypto.createHash('sha256').update(JSON.stringify(o)).digest('hex');
  const objekt=o=>o!==null&&typeof o==='object'&&!Array.isArray(o),gyldig=D=>objekt(D)&&objekt(D.days);
  const innhold=async M=>{const D=JSON.parse(rent(await P.readFile(path.join(DATA,'data.json'),'utf8')));if(!gyldig(D))throw Error('EINVAL: data');delete D._med;const filer={},skadet=new Set;
    const hel=(n,v)=>n.endsWith('.txt')?typeof v==='string'&&/^data:image\/jpeg;base64,[A-Za-z0-9+/]+={0,2}$/.test(v):n==='liste.json'?Array.isArray(v):objekt(v);
    for(const[n,m]of SMAA)try{
      const t=await P.readFile(path.join(m,n),'utf8');let v;
      try{v=JSON.parse(rent(t))}catch{skadet.add(n);continue}
      if(hel(n,v))filer[n]=v;else skadet.add(n)
    }catch(e){if(e.code!=='ENOENT')throw e}
    // Tallene som er lest fra opptakene. Aldri bilder.
    const L=d.lest?.();if(L&&(Object.keys(L.funn).length||L.nokler.length))filer['lest.json']=JSON.parse(rent(JSON.stringify(L)))
    for(const n of new Set([...Object.values(D.bilder||{}),...Object.values(D.musbild||{}).map(x=>x?.f)]))if(/^spillbilde-\w+\.txt$/.test(n))try{const t=await P.readFile(path.join(DATA,n),'utf8');if(hel(n,t))filer[n]=t;else skadet.add(n)}catch(e){if(e.code!=='ENOENT')throw e}
    // En manglende fil kan være slettet med vilje. Bare skadet innhold hentes fra en kontrollert kopi.
    if(skadet.size)for(const navn of (await mine(M)).reverse()){
      let gammel;
      try{gammel=(await lesData(path.join(M,navn),P,crypto,MAKS)).filer}
      catch(e){if(e.code==='ENOENT'||e.message.startsWith('KOPI:'))continue;throw e}
      for(const n of skadet)if(hel(n,gammel[n])){filer[n]=JSON.parse(rent(JSON.stringify(gammel[n])));skadet.delete(n)}
      if(!skadet.size)break
    }
    return JSON.stringify({...D,_med:{v:1,laget:Date.now(),sum:summen([D,filer]),filer}})};
  const p2=n=>String(n).padStart(2,'0');
  // Filen skrives helt ferdig og leses igjen før den får sitt navn, så en halv kopi aldri tar plassen til en hel.
  // Siden kan si hvilken dag filen gjelder, på linjen etter stedet: i dag rett før midnatt, eller en dag den siste uken som ble hoppet over. En tidligere dag som har filen sin, skrives aldri på nytt.
  const dagen=d=>`${d.getFullYear()}-${p2(d.getMonth()+1)}-${p2(d.getDate())}`;
  // Siden har ikke generell slettetilgang. Bare egne, midlertidige kopier.
  const rest=async n=>{
    if(!/^data-kopi(?:-(?:vern|[0-6]|u(?:\d|1[012])|m(?:\d|1[01])))?\.json\.tmp$/.test(n))throw Error('EINVAL: copy');
    await P.rm(path.join(DATA,n),{force:true});return true
  };
  const vent=ms=>new Promise(r=>setTimeout(r,ms));
  async function bytt(f,t,her){
    const tmp=`${f}.${++forsok}.tmp`;
    try{
      const h=await P.open(tmp,'w');try{
        await h.writeFile(t);her();
        // Virtuelle disker kan avvise sync med ulike koder. Les alltid filen tilbake før byttet.
        try{await h.sync()}catch(e){
          if(['ENOSPC','EDQUOT','EIO','EROFS'].includes(e.code))throw e
        }
      }finally{await h.close()}
      if(await P.readFile(tmp,'utf8')!==t)throw Error('EIO: copy');
      for(let i=0;;i++)try{her();await P.rename(tmp,f);return}catch(e){
        const kode=e.code||/\b(?:EBUSY|EPERM|EACCES)\b/.exec(e.message)?.[0];
        if(!i)console.warn('Backup rename:',kode||'unknown');
        if(i>=8||!['EPERM','EACCES','EBUSY'].includes(kode))throw e;
        await vent(250)
      }
    }catch(e){await P.rm(tmp,{force:true}).catch(x=>console.warn('Backup cleanup:',x.code));throw e}
  }
  // To bestillinger for samme sted må ikke rydde hverandres arbeidsfil. Slutter disken å svare uten å gi feil, slippes den neste til etter noen minutter. Hver kopi har sin egen arbeidsfil, og en som våkner senere, stopper ved her() før den bytter eller sletter noe.
  const kø=new Map,GRENSE=d.grense||3e5;let forsok=0;
  const lag=async linje=>{const M=await mappe(String(linje).split('\n')[0]);return iKo(M,her=>lagHer(M,linje,her))};
  const iKo=async(M,f)=>{
    const jobb=(kø.get(M)||Promise.resolve()).catch(()=>{}).then(()=>{let slutt=false;const j=f(()=>{if(slutt)throw Error('ETIMEDOUT')});return tid(j,GRENSE).catch(e=>{slutt=true;j.catch(()=>{});throw e.message==='ETIMEDOUT'?Error('EIO: copy'):e})});kø.set(M,jobb);
    try{return await jobb}finally{if(kø.get(M)===jobb)kø.delete(M)}
  };
  const lagHer=async(M,linje,her)=>{const[,...X]=String(linje).split('\n'),n=new Date,naa=dagen(n),dag=X.length?X.join('\n'):naa;if(!Array.from({length:8},(_,i)=>dagen(new Date(n.getFullYear(),n.getMonth(),n.getDate()-i))).includes(dag))throw Error('EINVAL: day');
    const f=path.join(M,`MAYA ${dag} ${inst()}.json`);
    await P.mkdir(M,{recursive:true});
    for(const g of await mine(M,true))await P.rm(path.join(M,g),{force:true}).catch(e=>console.warn('Backup cleanup:',e.code));
    if(dag<naa&&(await mine(M)).includes(path.basename(f)))return true;
    const t=await innhold(M);her();await bytt(f,t,her);
    // Klokken kan ha gått bakover. Hold dagens fil utenfor sorteringen og behold seks andre.
    const egne=await mine(M),navn=path.basename(f);if(!egne.includes(navn))throw Error('EIO: copy');
    // Bare en kjent skadet fil går foran den eldste i køen. Ikke hent gamle skyfiler for å rydde.
    const andre=egne.filter(g=>g!==navn),vernet=sjekket.get(M);
    if(vernet)andre.sort((a,b)=>Number(b===vernet.skadet)-Number(a===vernet.skadet)||Number(a===vernet.god)-Number(b===vernet.god));
    // Er en gammel låst, er dagens likevel tatt. Den gamle ryddes ved neste kopi.
    for(const g of andre.slice(0,1-BEHOLD)){her();await P.rm(path.join(M,g),{force:true}).catch(e=>console.warn('Backup cleanup:',e.code))}
    await P.access(f);return true};
  /* Hente inn en kopi. Filen leses bare. Siden viser hva som skjer, og bytter først når du sier ja. */
  // Opererer også i kopitråden. Alt den trenger kommer inn som argumenter.
  async function lesData(f,P,crypto,maks){
    if((await P.stat(f)).size>maks)throw Error('KOPI: skadet');
    let D;try{D=JSON.parse((await P.readFile(f,'utf8')).replace(/^\ufeff/,''))}catch(e){if(e instanceof SyntaxError)throw Error('KOPI: skadet');throw e}
    const obj=o=>o!==null&&typeof o==='object'&&!Array.isArray(o);
    if(!obj(D)||!obj(D.days))throw Error('KOPI: ukjent');
    const m=D._med;delete D._med;
    if(m!==undefined&&(!obj(m)||!obj(m.filer)||m.sum!==crypto.createHash('sha256').update(JSON.stringify([D,m.filer])).digest('hex')))throw Error('KOPI: skadet');
    return {d:D,laget:+m?.laget||0,filer:m?.filer||{}}
  }
  const les=async f=>{const o=await lesData(f,P,crypto,MAKS);return JSON.stringify({n:path.basename(f),...o})};
  // Bare installert kode fra samme bundle som kopi.js. Siden kan be om et navn, aldri sende kode.
  const sjekket=new Map,ukjent='{"svar":"ukjent"}';
  let arbeid,nr=0;
  async function dom(n){
    if(n==='stopp'){nr++;await arbeid?.terminate();return ukjent}
    if(arbeid||!d.kontroll)return ukjent;
    const r=++nr,ute=n.startsWith('ute:');let M=DATA,w,t;
    try{
      if(ute){M=await mappe(n.slice(4));n=(await mine(M)).at(-1);if(!n)return ukjent}
      else if(!/^data-kopi(?:-(?:vern|[0-6]|u(?:\d|1[012])|m(?:\d|1[01])))?\.json$/.test(n)&&!JSON.parse(await utgaver()).includes(n))return ukjent;
      if(r!==nr||arbeid)return ukjent;
      const info={fil:path.join(M,n),grunn:path.join(DATA,'data.json'),ute,dag:ute?n.slice(5,15):'',maks:MAKS};
      // V8: 512 MiB for gamle og 32 MiB for nye objekter. RSS har også buffere og tråden selv.
      w=arbeid=new (require('node:worker_threads').Worker)('const lesData=('+lesData.toString()+');\n'+d.kontroll,{eval:true,workerData:info,resourceLimits:{maxOldGenerationSizeMb:512,maxYoungGenerationSizeMb:32}});
      const x=await new Promise(ok=>{
        t=setTimeout(()=>ok(null),15000);w.once('message',ok);w.once('error',()=>ok(null));w.once('exit',()=>ok(null))
      });
      if(!x||nr!==r)return ukjent;
      if(ute&&x.svar==='skadet')sjekket.set(M,{...sjekket.get(M),skadet:n});
      else if(ute&&['ok','mer','ulik','endret'].includes(x.svar))sjekket.set(M,{god:n});
      return JSON.stringify(x)
    }catch{return ukjent}
    finally{if(w){clearTimeout(t);await w.terminate().catch(()=>{});arbeid=null}}
  }
  const utgaver=async()=>JSON.stringify((await P.readdir(DATA)).filter(n=>/^data-for-(?:skall-)?[0-9]+(?:\.[0-9]+){0,2}\.json$/.test(n)));
  return{LES:{'kopiutgaver:':utgaver,'kopidom:':n=>tid(dom(n),16000).catch(()=>ukjent),'kopisteder:':async()=>JSON.stringify((await steder()).map(({navn,sti})=>({navn,sti}))),'kopimappe:':velg,'kopisky:':sky,'diskkopier:':async s=>String((await mine(await mappe(s))).length),'kopifil:':async s=>{let i='';try{if(s)i=await mappe(s)}catch{}const f=await d.velgFil(i);return f?les(f):''}},
    SKRIV:{'kopirest:':rest,'diskkopi:':lag,'slett-diskkopier:':slett}};
};
