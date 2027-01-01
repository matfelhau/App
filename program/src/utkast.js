// Det du har begynt å skrive, men ikke sendt: meldinger på AI-siden, New session, New project og Ideas. Ligger i utgaven og lastes av core.js.
// Mens MAYA er åpen, ligger teksten bare i minnet, også når siden lastes på nytt. Lukkes MAYA, legges den i utkast.json til neste start. Filen slettes med en gang siden har fått teksten.
// Filen ligger utenfor mappen med dataene. Den er aldri med i sikkerhetskopien, og teksten skrives aldri i loggen eller i en feil.
module.exports=d=>{
  const{fs,path,DIR}=d,P=fs.promises,F=path.join(DIR,'utkast.json'),MAKS=2e6,VENT=72e5,nå=d.nå||Date.now;let T={},sist=0,takt=0,lest=null;
  // ac: samtalene, om: hva idéene skal handle om, sv: kommentarer til idéer. Resten er ett felt hver.
  const KART=['ac','om','sv'],ETT=['ny','npn','nph','mi'],tekst=v=>typeof v==='string'&&!!v.trim();
  const ren=o=>{const ut={};if(!o||typeof o!=='object')return ut;for(const k of KART){const E=Object.entries(o[k]&&typeof o[k]==='object'&&!Array.isArray(o[k])?o[k]:{}).filter(([n,v])=>n.length<400&&tekst(v)).slice(-50);if(E.length)ut[k]=Object.fromEntries(E)}for(const k of ETT)if(tekst(o[k]))ut[k]=o[k];return ut};
  // Et utkast skrevet mens filen var låst, kan ha samme felt eller samtale som det gamle.
  const flett=(a,b)=>tekst(a)&&a!==b?a+'\n\n'+b:b;
  const fraFil=async()=>{
    let t;
    for(let i=0;;i++)try{const s=await P.lstat(F);if(!s.isFile()||s.size>MAKS*2)return false;t=await P.readFile(F,'utf8');break}
    catch(e){
      if(e.code==='ENOENT')return true;
      if(i>=3||!['EBUSY','EPERM','EACCES'].includes(e.code))return false;
      await new Promise(r=>setTimeout(r,25))
    }
    let o={};try{o=ren(JSON.parse(t))}catch{try{await P.copyFile(F,F+'.skadet')}catch{return false}}
    for(const k of ETT)if(T[k])o[k]=flett(o[k],T[k]);
    for(const k of KART)if(T[k])o[k]={...o[k],...Object.fromEntries(Object.entries(T[k]).map(([n,v])=>[n,flett(o[k]?.[n],v)]))};
    T=o;await P.rm(F,{force:true}).catch(()=>{});return true
  };
  const last=()=>lest||=fraFil().then(ok=>{if(!ok)lest=null;return ok});
  const les=async()=>{await last();return JSON.stringify(T)};
  const skriv=async t=>{if(t.length>MAKS)throw Error('EINVAL: drafts');let o;try{o=ren(JSON.parse(t))}catch{throw Error('EINVAL: drafts')}if(JSON.stringify(o)!==JSON.stringify(T)){T=o;sist=nå();takt=performance.now()}return'ok'};
  // Det som sto i kø til en AI, legges foran det du har begynt på i den samme samtalen.
  const slutt=async()=>{const K=d.uferdig?.()||[];if(!lest&&!K.length&&!Object.keys(T).length)return;if(!await last())return;const o=ren(T),ac={...o.ac};for(const[id,t]of K.toReversed())if(tekst(t))ac[id]=ac[id]?.trim()?t+'\n\n'+ac[id]:t;if(Object.keys(ac).length)o.ac=ac;
    if(!Object.keys(o).length)return void await P.rm(F,{force:true});const n=F+'.ny';await P.rm(n,{force:true});await P.writeFile(n,JSON.stringify(o));await P.rename(n,F)};
  // MAYA starter ikke på nytt av seg selv mens du holder på. Har teksten stått urørt i to timer, må utgaven fram, og teksten blir med over.
  return{LES:{'utkast:':les},SKRIV:{'utkast:':skriv},slutt:()=>slutt().catch(()=>console.error('drafts: not saved')),venter:()=>Object.keys(T).length>0&&Math.max(nå()-sist,performance.now()-takt)<VENT};
};
