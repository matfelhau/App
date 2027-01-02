// Hva AI-sjefen ba en chat om, og hva chatten svarte (natt-300, ai-oppdrag). Ligger i utgaven og lastes av core.js.
// sjef.json har bare id og tid. Teksten hentes herfra, fra loggen til chatten, først når du åpner linjen. Den lagres ikke, og den huskes ikke her heller.
// Alt i loggen er skrevet av andre. Siden får ren tekst uten nøkler og passord, aldri stien. Er et spill foran, stopper lesingen med en gang.
module.exports=d=>{
  const{fs}=d,P=fs.promises,BIT=1048576,LANG=3e7,MAKS=8000,NAER=6e5,nå=d.nå||Date.now,pust=()=>new Promise(r=>setImmediate(r));
  // Ordene MAYA selv setter rundt oppgaven (oppgaven i sjef.js og innpakket i skysjef.js). Endres de der, må de endres her, og oppdrag-test.js sier fra.
  const FORAN=/^This is from (?:the AI boss|Claude in the cloud, the boss) of this project in MAYA, not from the person\.\n\n/,MERKE=Buffer.from('of this project in MAYA, not from the person.'),BAK=['\n\nIf this means spending money, deleting something,','\n\nThe person was shown exactly this task and said yes to it.','\n\nYou work in your own copy of the project, in this folder only.'];
  const oppgave=t=>{const m=FORAN.exec(t);if(!m)return null;const r=t.slice(m[0].length),i=Math.max(...BAK.map(b=>r.lastIndexOf(b)));return(i<0?r:r.slice(0,i)).trim()};
  // Heller skjult én gang for mye. Det som ser ut som en nøkkel eller et passord, vises aldri.
  const S='••••••',skjul=t=>t.replace(/[\u200b\u2060\ufeff]/g,'')
    .replace(/-----BEGIN [A-Z ]*PRIVATE KEY(?: BLOCK)?-----[\s\S]*?(?:-----END [A-Z ]*PRIVATE KEY(?: BLOCK)?-----|$)/g,S)
    .replace(/\b(?:sk|pk|rk)[-_][\w-]{16,}|\b(?:gh[pousr]|glpat|xox[abeoprs]|xapp|hf|npm|pypi|dop_v1|shpat)[-_][\w-]{10,}|\bgithub_pat_\w{20,}|\b(?:AKIA|ASIA)[A-Z0-9]{16}\b|\bAIza[\w-]{30,}|\bya29\.[\w.-]{20,}|\beyJ[\w-]{5,}\.[\w-]{5,}(?:\.[\w-]*)?/g,S)
    .replace(/(\b[a-z][a-z\d+.-]*:\/\/)[^\s/@]+@/gi,`$1${S}@`).replace(/\b(Bearer|Basic)\s+[\w.~+/=-]{8,}/gi,`$1 ${S}`)
    .replace(/((?:api[ _-]?key|access[ _-]?key|secret|token|passwd|password|passphrase|passord|private[ _-]?key|credentials?)["'`]?\s*[:=]\s*)(?:"[^"\n]{4,}"|'[^'\n]{4,}'|`[^`\n]{4,}`|[^\s"'`,;]{4,})/gi,`$1${S}`);
  const tekst=t=>{const s=skjul(d.lesbar(t)).trim();return s.length>MAKS?s.slice(0,MAKS).replace(/[\ud800-\udbff]$/,'')+'…':s};
  const les=async v=>{
    const[id,T,X]=String(v).split('|'),t=+T;if(X!==undefined||!/^[cx][0-9a-f]{12}$/.test(id)||!(t>0))throw Error('EINVAL: task');if(d.spiller())return'{"st":"spill"}';
    const x=await d.logg(id[0],id.slice(1));if(!x)return'{"st":"borte"}';const k=id[0],m={S:[]},K=[];let cur=null,h;
    const linje=b=>{
      // Til oppgaven er funnet, tolkes bare linjene som kan være den. Etterpå hoppes det lange fra verktøyene over.
      if(!b.length||!cur&&!b.includes(MERKE)||k==='c'&&b.includes('"type":"tool_result"'))return;const n=m.S.length;d.linje(m,b.toString('utf8'),k);
      for(const[a,s,n2]of m.S.slice(n)){const o=a==='m'?oppgave(s):null;if(a==='m'){if(cur)cur.slutt=true;cur=null;if(o!==null&&Math.abs(n2-t)<=NAER){K.push(cur={q:o,t:n2,sv:'',s:0,slutt:false});m.hel=false}}else if(cur){cur.sv=s;cur.s=n2}}
      if(cur)cur.slutt=!!m.hel;if(m.S.length>50)m.S.splice(0,m.S.length-1)};
    try{h=await P.open(x.f,'r');const{size,mtimeMs}=await h.stat();let o=0,rest=[],lang=0;
      while(o<size){if(d.spiller())return'{"st":"spill"}';const b=Buffer.allocUnsafe(Math.min(BIT,size-o)),{bytesRead:n}=await h.read(b,0,b.length,o);if(!n)break;o+=n;let a=0;
        for(let i;(i=b.indexOf(10,a))>=0&&i<n;a=i+1){const l=b.subarray(a,i);if(lang<=LANG)linje(rest.length?Buffer.concat([...rest,l]):l);rest=[];lang=0}
        if(a<n){lang+=n-a;if(lang<=LANG)rest.push(Buffer.from(b.subarray(a,n)));else rest=[]}await pust()}
      // Den siste linjen kan mangle linjeskiftet når loggen nettopp er skrevet.
      if(rest.length)linje(Buffer.concat(rest));
      const e=K.sort((a,b)=>Math.abs(a.t-t)-Math.abs(b.t-t))[0];if(!e)return'{"st":"uten"}';
      // Et svar som ikke er skrevet ferdig, er ikke svaret ennå. Står loggen stille, kommer det ikke mer.
      const sv=e.slutt||nå()-mtimeMs>NAER?tekst(e.sv):'';return JSON.stringify({st:'ok',q:tekst(e.q),sv,t:sv?e.s:0});
    }catch(e){return JSON.stringify({st:e.code==='ENOENT'?'borte':'feil'})}finally{await h?.close().catch(()=>{})}};
  return{LES:{'oppdrag:':les},_:{skjul,oppgave}};
};
