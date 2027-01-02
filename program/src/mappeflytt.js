// Finner igjen mappen til et prosjekt som er flyttet på PC-en, og husker mappen du velger selv. Ligger i utgaven og lastes av core.js.
// Bare navnene på mapper leses, og ingenting flyttes, endres eller slettes. Ligger mappen der den lå, gjelder alltid den.
// En mappe med samme navn er ikke nok: filene AI-en endret i prosjektet, må ligge på samme plass der, minst to og minst halvparten, og ikke bare filer alle har. Er det tvil, velger MAYA ingen, og du kan peke på den selv.
module.exports=d=>{
  const{fs,path,DIR,HOME,win32}=d,P=fs.promises,FIL=path.join(DIR,'aiflytt.json'),DYBDE=4,MAKS=d.maks||6000,TID=d.tid||4000,IGJEN=6e5;
  const lik=p=>{const r=path.resolve(p);return win32?r.toLowerCase():r},under=(a,b)=>{const r=path.relative(lik(b),lik(a));return!!r&&r!=='..'&&!r.startsWith('..'+path.sep)&&!path.isAbsolute(r)},rotenAv=p=>path.dirname(p)===p;
  // En disk som bare er koblet fra, er ikke en mappe som er flyttet. Da letes det ikke, og bare en mappe du har valgt selv, brukes i stedet.
  const disk=d.disk||(p=>d.erMappe(path.parse(path.resolve(p)).root));
  // [[hvor den lå, hvor den ligger, 1 når du valgte den selv]], den nyeste først.
  let M=null,leser=null,laast=-Infinity,runde=0;
  const rensk=o=>o.filter(x=>Array.isArray(x)&&(x.length===2||x.length===3&&x[2]===1)&&x.slice(0,2).every(s=>typeof s==='string'&&s.length<=1000&&path.isAbsolute(s))).slice(0,300)
  const tolk=t=>{try{const o=JSON.parse(t);if(Array.isArray(o))return rensk(o)}catch{}};
  const lås=e=>['EBUSY','EPERM','EACCES'].includes(e.code);
  const les=async()=>{
    const maks=Math.abs(Date.now()-laast)<5e3?0:3;
    for(let i=0;!M;i++){
      let t;try{t=await P.readFile(FIL,'utf8')}catch(e){
        if(e.code==='ENOENT'){M=[];return}
        if(i>=maks||!lås(e)){laast=Date.now();throw e}
        await new Promise(r=>setTimeout(r,25));continue
      }
      if(M)return;
      const o=tolk(t);if(!o)await P.copyFile(FIL,FIL+'.skadet');
      M??=o||[]
    }
  };
  const klar=()=>M?undefined:leser??=les().finally(()=>{leser=null});
  // Hovedprogrammet venter på klar(). Direkte brukere med synkront grensesnitt får ingen venting.
  const alle=()=>{
    if(M||d.ventPåValg||leser)return M||[];
    for(let i=0;;i++)try{
      const o=tolk(fs.readFileSync(FIL,'utf8'));if(!o)fs.copyFileSync(FIL,FIL+'.skadet');
      return M=o||[]
    }catch(e){if(e.code==='ENOENT')return M=[];if(i>=3||!lås(e))return[]}
  };
  // Mappen slik den er nå. Et prosjekt inne i en mappe som er flyttet, følger med den. Finnes ingen av dem, er svaret det samme som før.
  const naa=p=>{if(typeof p!=='string'||!p||!path.isAbsolute(p)||!alle().length||d.erMappe(p))return p;let q=p;for(let n=0;n<6;n++){const er=disk(q),x=alle().filter(([a,,selv])=>(selv||er)&&(lik(a)===lik(q)||under(q,a))).sort((a,b)=>b[0].length-a[0].length)[0];if(!x)return p;q=path.join(x[1],path.relative(x[0],q));if(d.erMappe(q))return q}return p};
  // Det siste du valgte selv, og koblingen som var der før. Undo setter den tilbake.
  let sist=null;
  const sett=(fra,til,selv)=>{if(!fra||!path.isAbsolute(fra)||!path.isAbsolute(til)||rotenAv(fra)||d.erMappe(fra)||!d.erMappe(til)||lik(fra)===lik(til))return false;alle();if(!M)return false;if(selv)sist={fra:lik(fra),til:lik(til),før:alle().find(([a])=>lik(a)===lik(fra))};M=[selv?[fra,til,1]:[fra,til],...alle().filter(([a])=>lik(a)!==lik(fra))].slice(0,300);d.put(FIL,JSON.stringify(M));return true};
  // Angrer: mappen som ligger her nå, er ikke den prosjektet lå i.
  const bort=til=>{alle();if(!M)return false;if(sist&&sist.til===lik(til||'.')&&alle().some(([a,b])=>lik(a)===sist.fra&&lik(b)===sist.til)){const{fra,før}=sist;sist=null;M=[...(før?[før]:[]),...alle().filter(([a])=>lik(a)!==fra)];d.put(FIL,JSON.stringify(M));return true}const n=alle().length;M=alle().filter(([,b])=>lik(b)!==lik(til||'.'));if(M.length===n)return false;d.put(FIL,JSON.stringify(M));return true};
  const glem=()=>{fs.rmSync(FIL,{force:true});runde++;M=[];sist=null;T.clear()};
  /* ---------- Letingen ---------- */
  const HOPP=/^(?:[.$].*|node_modules|appdata|windows|program files.*|programdata|__pycache__|venv|site-packages|system volume information|recovery|steam|steamapps|steamlibrary|epic games|xboxgames|riot games|gog galaxy|my games|hoyoplay|onedrive.*|dropbox|google drive|iclouddrive)$/i;
  // Nærmeste mappe som fortsatt finnes over der den lå.
  const over=p=>{let q=path.dirname(p);while(!rotenAv(q)&&!d.erMappe(q))q=path.dirname(q);return d.erMappe(q)?q:''};
  const steder=p=>{const L=[over(p),...d.kjente().filter(x=>d.erMappe(x)).map(x=>path.dirname(x)),...d.dine()],ut=[];for(const x of L)if(x&&!(win32&&/^[\\/]{2}/.test(x))&&!rotenAv(x)&&!ut.some(y=>lik(y)===lik(x)))ut.push(x);return ut.slice(0,30)};
  // Leter etter alle på en gang, så disken bare gås gjennom én gang uansett hvor mange prosjekter som mangler mappe. Svaret er {sti: [mapper med samme navn]}.
  const kandidater=async L=>{const nk=n=>win32?n.toLowerCase():n,ut=new Map(L.map(p=>[p,[]])),navn=new Map,sett=new Set,deler=Math.min(3,L.length),frist=Date.now()+TID*deler,ko=[];let n=0;
    for(const p of L){const k=nk(path.basename(p));navn.has(k)?navn.get(k).push(p):navn.set(k,[p])}const S=L.map(steder);for(let i=0;i<30;i++)for(const x of S)if(x[i]&&!sett.has(lik(x[i]))){sett.add(lik(x[i]));ko.push([x[i],0])}
    for(let i=0;i<ko.length;i++){const[m,dyp]=ko[i];if(d.spiller())return null;if(++n>MAKS*deler||Date.now()>frist)break;let D;try{D=await P.readdir(m,{withFileTypes:true})}catch{continue}
      // Snarveier følges ikke. En mappe inne i en med samme navn er ikke en egen kandidat.
      for(const x of D){if(!x.isDirectory()||HOPP.test(x.name))continue;const f=path.join(m,x.name);for(const p of navn.get(nk(x.name))||[])if(lik(f)!==lik(p)&&!ut.get(p).some(y=>lik(y)===lik(f)||under(f,y)))ut.get(p).push(f);if(dyp+1<DYBDE&&!sett.has(lik(f))){sett.add(lik(f));ko.push([f,dyp+1])}}}
    return ut};
  // Filene AI-en endret i prosjektet, slik de står i loggene. Bare stiene brukes, og de blir i dette programmet.
  const filer=async p=>{const S=new Set,ta=f=>{f=f.replace(/\\/g,path.sep==='\\'?'\\':'/');if(path.isAbsolute(f)){if(!under(f,p))return;f=path.relative(p,f)}f=path.normalize(f);if(f&&!f.startsWith('..')&&S.size<80)S.add(f)};
    for(const f of(await d.logger(p)).slice(0,4)){let h;try{h=await P.open(f,'r');const b=Buffer.alloc(1048576);let o=0,rest='';while(o<25165824&&S.size<80){if(d.spiller())return null;const{bytesRead:n}=await h.read(b,0,b.length,o);if(!n)break;o+=n;const t=rest+b.toString('latin1',0,n);
        for(const m of t.matchAll(/"(?:file_path|notebook_path)":\s?"((?:[^"\\]|\\.){1,1000})"/g))try{ta(JSON.parse(`"${Buffer.from(m[1],'latin1').toString('utf8')}"`))}catch{}
        for(const m of t.matchAll(/\*\*\* (?:Update|Add) File: ([^\\"\r\n]{1,400})\\/g))ta(Buffer.from(m[1],'latin1').toString('utf8').trim());rest=t.slice(-2048)}}catch{}finally{await h?.close().catch(()=>{})}}
    return[...S]};
  // Filer nesten alle prosjekter har øverst. Er bare de like, sier det ikke hvilket prosjekt det er.
  const VANLIG=/^(?:readme(?:\.\w+)?|license(?:\.\w+)?|package(?:-lock)?\.json|claude\.md|agents\.md|\.[^\\/]+|index\.html|main\.\w+|requirements\.txt|tsconfig\.json|vite\.config\.\w+)$/i;
  const finn=async(p,K)=>{if(!K?.length)return'';const F=await filer(p);if(!F?.length)return'';
    const R=[];for(const k of K){let n=0,egne=0;for(const f of F)try{await P.lstat(path.join(k,f));n++;if(!VANLIG.test(f))egne++}catch{}if(egne&&n>=2&&n*2>=F.length)R.push([n,k])}
    R.sort((a,b)=>b[0]-a[0]);return R.length&&(R.length===1||R[0][0]>R[1][0])?R[0][1]:''};
  // Kalles med stiene til prosjekter uten mappe. Går i bakgrunnen, én om gangen. En mappe som ikke finnes igjen, letes det etter sjeldnere og sjeldnere: etter ti minutter, tjue, førti, og så videre opp til seks timer.
  const T=new Map;let gaar=null;const let_=L=>{const N=[...new Set(L)].filter(p=>{if(typeof p!=='string'||!path.isAbsolute(p)||rotenAv(p))return false;const x=T.get(lik(p));return!x||Math.abs(Date.now()-x[0])>=x[1]}).slice(0,40);if(!N.length||gaar||d.spiller())return gaar;
    // Bare ventetiden har et tak på antall mapper. Selve flyttingene ligger i M.
    const nr=runde;return gaar=(async()=>{await klar();if(nr!==runde||d.spiller())return;const V=N.filter(p=>{const k=lik(p),x=T.get(k);T.delete(k);T.set(k,[Date.now(),Math.min(x?x[1]*2:IGJEN,216e5)]);if(T.size>512)T.delete(T.keys().next().value);return!d.erMappe(naa(p))&&disk(p)});if(!V.length)return;const K=await kandidater(V);if(!K){for(const p of V)T.delete(lik(p));return}
      for(const p of V){if(d.spiller())break;if(d.erMappe(naa(p)))continue;try{const til=await finn(p,K.get(p));if(til&&nr===runde){sett(p,til);T.delete(lik(p))}}catch{}}})().catch(()=>{}).finally(()=>{gaar=null})};
  return{klar,naa,sett,bort,glem,over,let:let_};
};
