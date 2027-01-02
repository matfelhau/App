// «Build all» på Ideas (natt-300, ai-byggalle): køen som starter én chat for hver idé du har sagt ja til. Ligger i utgaven og lastes av core.js.
// Ingenting starter før du trykker. Køen ligger bare i minnet, så den er borte når MAYA har vært lukket, og da trengs et nytt trykk.
// Hvilke idéer som er startet, står i byggalle.json: prosjektmappen som et fingeravtrykk, id-er, versjonen og tiden. Aldri tekst og aldri en sti.
// Regelen som aldri brytes: idéen skrives i filen før chatten startes. Stopper MAYA midt imellom, regnes den som startet, og bygges aldri av køen igjen. «Build this» på idéen virker alltid.
module.exports=d=>{
  const{fs,path,crypto,DIR,win32,erMappe}=d,FIL=path.join(DIR,'byggalle.json'),SAMTIDIG=2,CHAT=/^[cx][0-9a-f]{12}$/,IDE=/^[a-z\d][a-z\d_-]{0,63}$/i,JA=['yes','a','b','both'],TAKT=d.takt||3e3,IGJEN=d.igjen||6e4,nå=Date.now;
  const merke=m=>{const r=path.resolve(m);return crypto.createHash('sha256').update(win32?r.toLowerCase():r).digest('hex').slice(0,16)},hel=(n,a,b)=>Number.isInteger(n)&&n>=a&&n<=b;
  /* ---------- Det som er startet ---------- */
  // R=[{p: prosjektet, i: idéen, n: versjonen, t: når, c: chatten eller '' når vi ikke vet om den rakk å starte, k: AI-en, a: 1 når køen startet den}]
  const rens=o=>(Array.isArray(o?.B)?o.B:[]).filter(e=>e&&/^[0-9a-f]{16}$/.test(e.p)&&IDE.test(e.i)&&hel(e.n,1,1e9)&&e.t>0&&(e.k==='c'||e.k==='x')).map(e=>({p:e.p,i:e.i,n:e.n,t:e.t,c:CHAT.test(e.c)?e.c:'',k:e.k,...(e.a?{a:1}:{})}));
  // Kan filen ikke leses, vet vi ikke hva som er startet. Da starter køen ingenting. Er den skadet, brukes kopien ved siden av.
  let R=null,skitten=false;const lesEn=f=>{let t;try{t=fs.readFileSync(f,'utf8')}catch(e){if(e.code==='ENOENT')return null;throw e}try{const o=JSON.parse(t);return Array.isArray(o?.B)?rens(o):false}catch{return false}};
  const lesInn=()=>{if(R)return true;try{const a=lesEn(FIL),b=a||lesEn(FIL+'.kopi');if(a===null&&b===null)R=[];else if(b)R=b}catch{}return!!R};
  const lagre=()=>{const t=JSON.stringify({v:1,B:R=R.slice(-3000)});for(const f of[FIL+'.kopi',FIL]){fs.writeFileSync(f+'.tmp',t,{mode:0o600,flush:true});fs.renameSync(f+'.tmp',f)}skitten=false},prov=()=>{try{lagre();return true}catch{skitten=true;return false}};
  // Også når idéen har fått en ny versjon siden: køen tar den aldri igjen.
  const finn=(p,i)=>R.findLast(e=>e.p===p&&e.i===i);
  // Er mappen flyttet siden sist, hører idéene fortsatt til den. Chatten vet hvor den ligger nå.
  const SETT=new Set,flyttet=p=>{if(SETT.has(p))return;SETT.add(p);let ny=false;for(const e of R)if(e.p!==p&&e.c){const m=d.husket(e.c);if(m&&merke(m)===p){e.p=p;ny=true}}if(ny)prov()};
  /* ---------- Køen ---------- */
  // Q: {prosjekt: {fra, L: [{i,n,v,k,tekst}], gen, starter, grunn, S: {c|x|alle: [hvorfor, til]}, prov, vent}}. FULGT: chatter vi venter på at skal komme i gang, {chat: prosjektet}. TAR: «Build this» som er på vei.
  const Q=new Map,FULGT=new Map,TAR=new Map;let ur=null;
  const ko=(p,fra)=>{let q=Q.get(p);if(!q)Q.set(p,q={fra,L:[],gen:0,starter:null,grunn:'',S:{},prov:{c:0,x:0},vent:0,gaar:false});if(fra)q.fra=fra;return q};
  const stans=(q,k,hv,til=0)=>{q.S[k]=[hv,til];q.L=k==='alle'?[]:q.L.filter(e=>e.k!==k);if(!q.L.length)q.grunn=''};
  // En chat som nettopp er stoppet, holder plassen til vi har sett hvordan det gikk. Ellers kunne den neste startet før vi så at den første feilet.
  const igang=p=>R.filter(e=>e.p===p&&e.c&&(d.travel(e.c)||FULGT.has(e.c))).length+[...TAR.values()].filter(x=>x===p).length;
  const idag=k=>{const t=new Date;t.setHours(0,0,0,0);return R.filter(e=>e.a&&e.k===k&&e.t>=+t).length};
  const sperret=()=>d.slutter()||!!d.spiller(),mappen=async fra=>{const m=await d.mappeTil(fra);return m&&erMappe(m)?m:''};
  // Grensene i Settings, AI: det som er spart til deg, og oppgaver om dagen. De samme som for AI-sjefen, og sjefens oppgaver i dag teller med. Svarer '' når det er plass, 'vent' når vi ikke vet det ennå, ellers hvorfor ikke.
  const grensen=async(q,k)=>{
    let g=null,b=null;try{g=(await d.grense())?.[k];b=d.bruk()}catch{}const w=b?.W?.[k];if(g?.st==='ingen')return['perbruk'];if(g?.st==='ut'||g?.st==='uten')return[g.st];if(g?.st!=='ok'||!Array.isArray(g.w)||!w)return++q.prov[k]<3?['vent']:['ukjent'];
    const L=g.w.filter(v=>!v[3]&&(!v[2]||v[2]>nå()));if(!L.length)return++q.prov[k]<3?['vent']:['ukjent'];q.prov[k]=0;const over=L.filter(v=>100-v[1]<=w.h);if(over.length)return['kvote',over.every(v=>v[2]>0)?Math.max(...over.map(v=>v[2])):0];
    const plass=()=>idag(k)+(b.N?.[k]||0)<w.d;return plass()?['',0,plass]:['dag']};
  // Har en chat stoppet før den kom i gang, er idéen ikke startet, og resten til den AI-en venter på et nytt trykk. Ellers ville hele køen gått tapt på et minutt når du er logget ut.
  const følg=async()=>{for(const[c,p]of[...FULGT]){if(d.travel(c))continue;let x;try{x=JSON.parse(await d.chat(c))}catch{continue}if(x.kan==='ser'&&!x.S?.length)continue;if(d.travel(c))continue;FULGT.delete(c);const e=R.findLast(e=>e.c===c),q=Q.get(p),tom=x.kan==='borte'&&!x.S?.length&&x.send?.st==='feil';if(tom){R=R.filter(x=>x!==e);prov()}if((tom||x.send?.st==='feil')&&e?.a&&q)stans(q,e.k,'stopp')}};
  const gaa=async p=>{
    const q=Q.get(p);if(!q||q.gaar||!q.L.length||q.vent>nå())return;q.gaar=true;
    try{for(;q.L.length;){
      if(sperret()){q.grunn='spill';return}if(igang(p)>=SAMTIDIG){q.grunn='full';return}q.grunn='';const e=q.L[0],k=e.k,g=q.gen,lik=()=>q.gen===g&&q.L[0]===e&&e.k===k;
      if(skitten&&!prov()){stans(q,'alle','disk');return}
      if(!d.finnProgram(k==='c'?'claude':'codex')){stans(q,k,'uten');continue}
      const[hv,til,plass]=await grensen(q,k);if(!lik())continue;if(hv==='vent'){if(!sperret())q.grunn='ukjent';q.vent=nå()+IGJEN;return}if(hv){stans(q,k,hv,til);continue}
      const m=await mappen(q.fra);if(!lik())continue;if(!m||merke(m)!==p){stans(q,'alle','flyttet');return}
      // Svaret ditt leses på nytt like før. Har du ombestemt deg, eller bygger noen idéen alt, tas den ut.
      let o;try{o=JSON.parse(await d.ideer(q.fra))}catch{q.grunn=sperret()?'spill':'';q.vent=nå()+TAKT;return}if(!lik())continue;if(o.st!=='ok'){stans(q,'alle',o.st==='lenke'?'lenke':'flyttet');return}
      const x=o.L.find(x=>x.id===e.i);if(!x||x.nr!==e.n||x.s?.v!==e.v||x.st||finn(p,e.i)||TAR.has(p+e.i)){q.L.shift();continue}
      const s=await d.klar(q.fra);if(!lik())continue;if(s==='spill'){q.grunn='spill';return}if(s!=='ok'){stans(q,'alle',s);return}
      // Fra her til chatten er startet, er det ingen ventetid. Spillet kan ha kommet imens, og en annen kan ha tatt plassen.
      if(sperret()){q.grunn='spill';return}if(igang(p)>=SAMTIDIG){q.grunn='full';return}
      if(!plass())continue;const r={p,i:e.i,n:e.n,t:nå(),c:'',k,a:1};R.push(r);if(!prov()){R=R.filter(x=>x!==r);stans(q,'alle','disk');return}
      q.L.shift();q.starter=e;let n;try{n=JSON.parse(await d.ny(JSON.stringify({k,fra:q.fra,tekst:e.tekst})))}catch{/* Vi vet ikke om den rakk å starte. Da regnes den som startet. */stans(q,k,'start');return}finally{q.starter=null}
      if(n?.st==='sender'&&CHAT.test(n.id)){r.c=n.id;r.t=nå();prov();FULGT.set(n.id,p);continue}
      R=R.filter(x=>x!==r);prov();if(n?.st==='spill'){if(q.gen===g)q.L.unshift(e);q.grunn='spill';return}if(n?.st==='flyttet'){stans(q,'alle','flyttet');return}stans(q,k,n?.st==='uten'?'uten':'start');
    }}finally{q.gaar=false}};
  const takt=async()=>{if(takt.gaar||!R)return;takt.gaar=true;try{await følg();await Promise.all([...Q.keys()].map(p=>gaa(p).catch(()=>{})))}finally{takt.gaar=false}if(![...Q.values()].some(q=>q.L.length)&&!FULGT.size){clearInterval(ur);ur=null}},vekk=()=>{if(!ur){ur=setInterval(takt,TAKT);ur.unref?.()}setImmediate(takt)};
  /* ---------- Siden ---------- */
  // Siden sier bare hvilken chat i prosjektet det gjelder, aldri mappen.
  const vis=async fra=>{
    if(!lesInn())return'{"st":"ulest"}';const m=await mappen(fra);if(!m)return'{"st":"flyttet"}';const p=merke(m);flyttet(p);const q=Q.get(p);
    return JSON.stringify({st:'ok',B:R.filter(e=>e.p===p).map(e=>[e.i,e.n,e.c,e.k,!e.c&&(q?.starter?.i===e.i||TAR.has(p+e.i))?'starter':e.c&&d.travel(e.c)?'jobb':'']),K:(q?.L||[]).map(e=>[e.i,e.n,e.k]),g:q?.L.length?sperret()?'spill':q.grunn:'',S:q?.S||{},D:{c:idag('c'),x:idag('x')}})};
  const gjor=async t=>{
    const o=JSON.parse(t);if(!lesInn())return'ulest';const m=await mappen(o.fra);if(!m)return'flyttet';const p=merke(m);flyttet(p);
    if(o.gjor==='bygg'){
      if(!Array.isArray(o.L)||!o.L.length||o.L.length>200||!o.L.every(e=>IDE.test(e?.id)&&hel(e.nr,1,1e9)&&JA.includes(e.v)&&(e.k==='c'||e.k==='x')&&typeof e.tekst==='string'&&e.tekst.trim()&&e.tekst.length<=2e4&&!e.tekst.includes('\0')))throw Error('EINVAL: ideas');if(sperret())return'spill';
      const q=ko(p,o.fra);q.S={};q.prov={c:0,x:0};q.vent=0;for(const e of o.L)if(!q.L.some(x=>x.i===e.id)&&q.starter?.i!==e.id&&!TAR.has(p+e.id)&&!finn(p,e.id))q.L.push({i:e.id,n:e.nr,v:e.v,k:e.k,tekst:e.tekst});vekk();return'ok'}
    // Det som er i gang, får bli ferdig. Resten er klart til et nytt trykk.
    const q=Q.get(p),e=q?.L.find(e=>e.i===o.id);
    if(o.gjor==='stopp'){if(q){q.gen++;q.L=[];q.S={};q.grunn=''}return'ok'}if(!IDE.test(o.id))throw Error('EINVAL: idea');
    if(o.gjor==='ut'){if(e)q.L=q.L.filter(x=>x!==e);return'ok'}
    if(o.gjor==='bytt'){if(o.k!=='c'&&o.k!=='x')throw Error('EINVAL: AI');if(!e)return'borte';e.k=o.k;q.vent=0;return'ok'}
    // «Build this» går utenom køen, men skrives i den samme filen, så «Build all» aldri tar den samme etterpå.
    if(!hel(o.nr,1,1e9)||o.k!=='c'&&o.k!=='x')throw Error('EINVAL: idea');const h=p+o.id;
    if(o.gjor==='ta'){if(q?.starter?.i===o.id||TAR.has(h))return'opptatt';if(e)q.L=q.L.filter(x=>x!==e);TAR.set(h,p);setTimeout(()=>TAR.delete(h),12e4).unref?.();R.push({p,i:o.id,n:o.nr,t:nå(),c:'',k:o.k});prov();return'ok'}
    if(o.gjor==='knytt'){TAR.delete(h);const r=R.findLast(e=>e.p===p&&e.i===o.id&&e.n===o.nr&&!e.c);if(r){if(CHAT.test(o.chat)){r.c=o.chat;r.k=o.chat[0];FULGT.set(r.c,p);vekk()}else R=R.filter(x=>x!==r)}prov();return'ok'}
    throw Error('EINVAL: build')};
  return{LES:{'byggalle:':vis},SKRIV:{'byggalle:':gjor},_:{takt,Q,reg:()=>R}};
};
