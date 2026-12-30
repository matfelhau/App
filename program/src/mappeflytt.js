// Finner igjen mappen til et prosjekt som er flyttet på PC-en, og husker mappen du velger selv. Ligger i utgaven og lastes av core.js.
// Bare navnene på mapper leses, og ingenting flyttes, endres eller slettes. Ligger mappen der den lå, gjelder alltid den.
// En mappe med samme navn er ikke nok: filene AI-en endret i prosjektet, må ligge på samme plass der, minst to og minst halvparten, og ikke bare filer alle har. Er det tvil, velger MAYA ingen, og du kan peke på den selv.
module.exports=d=>{
  const{fs,path,DIR,HOME,win32}=d,P=fs.promises,FIL=path.join(DIR,'aiflytt.json'),DYBDE=4,MAKS=d.maks||6000,TID=d.tid||4000,IGJEN=6e5;
  const lik=p=>{const r=path.resolve(p);return win32?r.toLowerCase():r},under=(a,b)=>{const r=path.relative(lik(b),lik(a));return!!r&&r!=='..'&&!r.startsWith('..'+path.sep)&&!path.isAbsolute(r)},rotenAv=p=>path.dirname(p)===p;
  // En disk som bare er koblet fra, er ikke en mappe som er flyttet. Da letes det ikke, og bare en mappe du har valgt selv, brukes i stedet.
  const disk=d.disk||(p=>d.erMappe(path.parse(path.resolve(p)).root));
  // [[hvor den lå, hvor den ligger, 1 når du valgte den selv]], den nyeste først.
  let M=null;const alle=()=>{if(!M)try{const o=JSON.parse(fs.readFileSync(FIL,'utf8'));M=(Array.isArray(o)?o:[]).filter(x=>Array.isArray(x)&&(x.length===2||x.length===3&&x[2]===1)&&x.slice(0,2).every(s=>typeof s==='string'&&s.length<=1000&&path.isAbsolute(s))).slice(0,300)}catch{M=[]}return M};
  // Mappen slik den er nå. Et prosjekt inne i en mappe som er flyttet, følger med den. Finnes ingen av dem, er svaret det samme som før.
  const naa=p=>{if(typeof p!=='string'||!p||!path.isAbsolute(p)||!alle().length||d.erMappe(p))return p;let q=p;for(let n=0;n<6;n++){const er=disk(q),x=alle().filter(([a,,selv])=>(selv||er)&&(lik(a)===lik(q)||under(q,a))).sort((a,b)=>b[0].length-a[0].length)[0];if(!x)return p;q=path.join(x[1],path.relative(x[0],q));if(d.erMappe(q))return q}return p};
  const sett=(fra,til,selv)=>{if(!fra||!path.isAbsolute(fra)||!path.isAbsolute(til)||rotenAv(fra)||d.erMappe(fra)||!d.erMappe(til)||lik(fra)===lik(til))return false;M=[selv?[fra,til,1]:[fra,til],...alle().filter(([a])=>lik(a)!==lik(fra))].slice(0,300);d.put(FIL,JSON.stringify(M));return true};
  // Angrer: mappen som ligger her nå, er ikke den prosjektet lå i.
  const bort=til=>{const n=alle().length;M=alle().filter(([,b])=>lik(b)!==lik(til||'.'));if(M.length===n)return false;d.put(FIL,JSON.stringify(M));return true};
  const glem=()=>{M=[];fs.rmSync(FIL,{force:true})};
  /* ---------- Letingen ---------- */
  const HOPP=/^(?:[.$].*|node_modules|appdata|windows|program files.*|programdata|__pycache__|venv|site-packages|system volume information|recovery|steam|steamapps|steamlibrary|epic games|xboxgames|riot games|gog galaxy|my games|hoyoplay|onedrive.*|dropbox|google drive|iclouddrive)$/i;
  // Nærmeste mappe som fortsatt finnes over der den lå.
  const over=p=>{let q=path.dirname(p);while(!rotenAv(q)&&!d.erMappe(q))q=path.dirname(q);return d.erMappe(q)?q:''};
  const steder=p=>{const L=[over(p),...d.kjente().filter(x=>d.erMappe(x)).map(x=>path.dirname(x)),...d.dine()],ut=[];for(const x of L)if(x&&!(win32&&/^[\\/]{2}/.test(x))&&!rotenAv(x)&&!ut.some(y=>lik(y)===lik(x)))ut.push(x);return ut.slice(0,30)};
  const kandidater=async p=>{const navn=path.basename(p),samme=n=>win32?n.toLowerCase()===navn.toLowerCase():n===navn,ut=[],sett=new Set,frist=Date.now()+TID;let ko=steder(p).map(x=>[x,0]),n=0;
    while(ko.length){const[m,dyp]=ko.shift();if(sett.has(lik(m)))continue;sett.add(lik(m));if(d.spiller())return null;if(++n>MAKS||Date.now()>frist)break;let L;try{L=await P.readdir(m,{withFileTypes:true})}catch{continue}
      // Snarveier følges ikke.
      for(const x of L){if(!x.isDirectory()||HOPP.test(x.name))continue;const f=path.join(m,x.name);if(samme(x.name)&&lik(f)!==lik(p)){if(!ut.some(y=>lik(y)===lik(f)))ut.push(f)}else if(dyp+1<DYBDE)ko.push([f,dyp+1])}}
    return ut};
  // Filene AI-en endret i prosjektet, slik de står i loggene. Bare stiene brukes, og de blir i dette programmet.
  const filer=async p=>{const S=new Set,ta=f=>{f=f.replace(/\\/g,path.sep==='\\'?'\\':'/');if(path.isAbsolute(f)){if(!under(f,p))return;f=path.relative(p,f)}f=path.normalize(f);if(f&&!f.startsWith('..')&&S.size<80)S.add(f)};
    for(const f of(await d.logger(p)).slice(0,4)){let h;try{h=await P.open(f,'r');const b=Buffer.alloc(1048576);let o=0,rest='';while(o<25165824&&S.size<80){if(d.spiller())return null;const{bytesRead:n}=await h.read(b,0,b.length,o);if(!n)break;o+=n;const t=rest+b.toString('latin1',0,n);
        for(const m of t.matchAll(/"(?:file_path|notebook_path)":\s?"((?:[^"\\]|\\.){1,1000})"/g))try{ta(JSON.parse(`"${Buffer.from(m[1],'latin1').toString('utf8')}"`))}catch{}
        for(const m of t.matchAll(/\*\*\* (?:Update|Add) File: ([^\\"\r\n]{1,400})\\/g))ta(Buffer.from(m[1],'latin1').toString('utf8').trim());rest=t.slice(-2048)}}catch{}finally{await h?.close().catch(()=>{})}}
    return[...S]};
  // Filer nesten alle prosjekter har øverst. Er bare de like, sier det ikke hvilket prosjekt det er.
  const VANLIG=/^(?:readme(?:\.\w+)?|license(?:\.\w+)?|package(?:-lock)?\.json|claude\.md|agents\.md|\.[^\\/]+|index\.html|main\.\w+|requirements\.txt|tsconfig\.json|vite\.config\.\w+)$/i;
  const finn=async p=>{const K=await kandidater(p);if(!K?.length)return'';const F=await filer(p);if(!F?.length)return'';
    const R=[];for(const k of K){let n=0,egne=0;for(const f of F)try{await P.lstat(path.join(k,f));n++;if(!VANLIG.test(f))egne++}catch{}if(egne&&n>=2&&n*2>=F.length)R.push([n,k])}
    R.sort((a,b)=>b[0]-a[0]);return R.length&&(R.length===1||R[0][0]>R[1][0])?R[0][1]:''};
  // Kalles med stiene til prosjekter uten mappe. Går i bakgrunnen, én om gangen, og høyst hvert tiende minutt for hver.
  const T=new Map;let gaar=null;const let_=L=>{const N=[...new Set(L)].filter(p=>typeof p==='string'&&path.isAbsolute(p)&&!rotenAv(p)&&!(Math.abs(Date.now()-(T.get(lik(p))||0))<IGJEN)).slice(0,40);if(!N.length||gaar||d.spiller())return gaar;
    return gaar=(async()=>{for(const p of N){if(d.spiller())break;T.set(lik(p),Date.now());if(d.erMappe(naa(p))||!disk(p))continue;try{const til=await finn(p);if(til)sett(p,til)}catch{}}})().finally(()=>{gaar=null})};
  return{naa,sett,bort,glem,over,let:let_};
};
