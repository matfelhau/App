// Chatter som skal starte, eller gå videre, når en annen er ferdig eller på et klokkeslett. Ligger i utgaven og lastes av core.js.
// Alt her er noe du har skrevet og trykket på selv. Oppgavene ligger i ai-vent.json på PC-en til de er startet, så de tåler en omstart. Filen er utenfor mappen med dataene, og teksten står aldri i loggen eller i en feil.
// v: {nr, h: 'ny' eller 'send', k: 'c' eller 'x', id: chatten som skal gå videre, m: mappen, w: navnet på prosjektet, tekst, e: chatten den venter på, kl: når, st, t: når den ble laget}
// E: flere den venter på, når en stor oppgave er delt (deling.js): id-er, eller 'v' og nummeret til en annen som venter her. Alle må være ferdige. a er den som holder igjen.
// sak: «eier/lager#nummer» når den kom fra «Fix it» på en sak. Da får siden vite hvilken chat det ble.
// st: '' venter, 'spor' den andre spør om noe, 'feil' den andre stoppet, 'borte' den andre finnes ikke, 'grense' ingenting igjen av kvoten, 'sent' MAYA var lukket da den skulle starte, 'nei' den lot seg ikke starte.
module.exports=d=>{
  const{fs,path,DIR,A}=d,F=path.join(DIR,'ai-vent.json'),SF=path.join(DIR,'ai-vent-sak.json'),SAKRE=/^[^#\s]{3,140}#[1-9]\d{0,6}$/,ID=/^[cx][0-9a-f]{12}$/,MAKS=10,SENT=18e5,nå=d.nå||Date.now,tekst=(t,n)=>typeof t==='string'&&t.trim()&&t.length<=n&&!t.includes('\0');
  const gyldig=v=>v&&Number.isSafeInteger(v.nr)&&(v.h==='ny'&&(v.k==='c'||v.k==='x')&&tekst(v.m,2e3)||v.h==='send'&&ID.test(v.id))&&tekst(v.tekst,2e4)&&(ID.test(v.e)||Number.isFinite(v.kl))&&(v.E===undefined||Array.isArray(v.E)&&v.E.length<=8&&v.E.every(e=>ID.test(e)||/^v\d{1,15}$/.test(e)));
  // Er filen låst når MAYA starter, prøves den igjen, og den skrives aldri over før den er lest.
  let V=[],lest=false,går=false,borte=null,sist='[]';const les=()=>{if(lest)return true;let t;try{t=fs.readFileSync(F,'utf8')}catch(e){if(e.code!=='ENOENT')return false;lest=true;return true}
    try{const L=JSON.parse(t);if(!Array.isArray(L))throw 0;const gml=L.filter(gyldig).slice(0,MAKS),N=new Set(V.map(v=>v.nr));for(const v of gml){if(N.has(v.nr)){const g='v'+v.nr;v.nr=Math.max(...N,...gml.map(x=>x.nr))+1;for(const x of gml)if(x.E)x.E=x.E.map(e=>e===g?'v'+v.nr:e)}N.add(v.nr);if(v.kl&&nå()-v.kl>SENT)v.st='sent'}V=[...gml,...V]}catch{try{fs.copyFileSync(F,F+'.skadet')}catch{return false}}lest=true;return true};
  // Den som er på vei ut, står aldri i filen.
  const lagre=()=>{if(!les())return false;const L=V.filter(v=>!v.i),t=JSON.stringify(L.map(({i,tving,a,...v})=>v));if(t===sist)return true;try{if(!L.length)fs.rmSync(F,{force:true});else{fs.writeFileSync(F+'.tmp',t,{mode:0o600,flush:true});fs.renameSync(F+'.tmp',F)}sist=t;return true}catch{return false}};
  // Chattene som er startet for en sak, til siden har tatt imot dem. Bare id-er. Siden kan være lukket, og MAYA kan starte på nytt imens.
  let SAK=null;const saker=()=>{if(!SAK){SAK=[];try{const L=JSON.parse(fs.readFileSync(SF,'utf8'));if(Array.isArray(L))SAK=L.filter(x=>x&&SAKRE.test(x.sak)&&ID.test(x.ny)).slice(-20)}catch{}}return SAK},settSak=L=>{SAK=L.slice(-20);try{if(!SAK.length)fs.rmSync(SF,{force:true});else{fs.writeFileSync(SF+'.tmp',JSON.stringify(SAK),{mode:0o600});fs.renameSync(SF+'.tmp',SF)}}catch{}};
  // En kvote som er brukt opp, starter ingenting. Kan den ikke leses, sier programmet fra selv når det starter.
  const tomTil=async k=>{let o;try{o=(await d.grense())?.[k]}catch{return 0}if(o?.st!=='ok'||!Array.isArray(o.w))return 0;return Math.max(0,...o.w.filter(w=>Array.isArray(w)&&!w[3]&&w[1]>=99.5).map(w=>w[2]>nå()?w[2]:0))};
  const sett=(v,st)=>{if(v.st!==st){v.st=st;lagre()}},bort=v=>{V=V.filter(x=>x!==v);lagre()};
  async function prøv(v){
    if(v.i)return;if(!v.tving){if(v.st==='nei'||v.st==='sent')return;
      if(v.e){let s='ferdig',a='';for(const e of[v.e,...(v.E||[])]){const x=e[0]==='v'?V.some(q=>'v'+q.nr===e)?'jobb':'borte':await A.ro(e);if(!V.includes(v))return;if(x!=='ferdig'&&(s==='ferdig'||s==='jobb')){s=x;a=e}}v.a=s==='jobb'?'':a;if(s!=='ferdig')return sett(v,s==='jobb'?'':s)}else if(nå()<v.kl)return sett(v,'');else if(nå()-v.kl>SENT&&v.st!=='grense'&&!v.spilt)return sett(v,'sent')}
    if(d.spiller()){v.spilt=true;return}const k=v.h==='ny'?v.k:v.id[0];if(v.g>nå()&&!v.tving)return;const g=await tomTil(k);if(!V.includes(v)||d.spiller())return;if(g){v.g=Math.min(g+6e4,nå()+6e5);v.tving=false;return sett(v,'grense')}
    // Herfra er den på vei ut, så den kan ikke fjernes. Den tas ut av filen først: lukkes MAYA akkurat nå, startes den aldri to ganger.
    v.i=true;V=V.filter(x=>x!==v);const lagret=lagre();V=[v,...V].sort((a,b)=>a.nr-b.nr);let s='feil',ny='';if(lagret)try{s=v.h==='ny'?d.erMappe(v.m)?await A.start(v.k,v.m,v.tekst,v.b).then(r=>{ny=r.id||'';return r.st}):'flyttet':await A.sendUt(v.id,v.tekst)}catch{}
    v.i=false;if(s==='sender'||s==='koe'){if(ny&&v.sak)settSak([...saker(),{sak:v.sak,ny}]);if(ny)for(const q of V)if(q.E)q.E=q.E.map(e=>e==='v'+v.nr?ny:e);return bort(v)}v.tving=false;v.f=String(s).slice(0,20);if(s==='spill'||s==='opptatt'){v.spilt=true;return lagre()}v.st='nei';lagre();
  }
  const runde=async()=>{if(går||!les()||!V.length)return;går=true;try{for(const v of[...V])if(V.includes(v))await prøv(v)}catch{}finally{går=false}};
  setInterval(runde,d.hvert||4e3).unref?.();
  const gjør=async t=>{const o=JSON.parse(t);if(o.gjor==='saksett'){const N=Array.isArray(o.ny)?o.ny:[];settSak(saker().filter(x=>!N.includes(x.ny)));return'ok'}if(o.gjor==='angre'){const v=borte;if(!v||v.nr!==o.nr||V.length>=MAKS)return'borte';borte=null;if(V.some(x=>x.nr===v.nr))v.nr=Math.max(...V.map(x=>x.nr))+1;V.push(v);V.sort((a,b)=>a.nr-b.nr);lagre();return'ok'}if(o.gjor==='bort'||o.gjor==='naa'){const v=V.find(v=>v.nr===o.nr);if(!v||v.i)return'borte';if(o.gjor==='bort'){bort(v);borte=v;return'ok'}if(d.spiller())return'spill';v.tving=true;v.st='';await runde();return'ok'}
    if(!les())return'feil';if(V.length>=MAKS)return'full';const v={nr:Math.max(0,...V.map(v=>v.nr))+1,h:o.gjor,t:nå(),...(Array.isArray(o.b)&&o.b.length?{b:o.b.filter(x=>/^[0-9a-f]{24}$/.test(x)).slice(0,4)}:{}),tekst:typeof o.tekst==='string'?o.tekst.replace(/\r\n/g,'\n').trim():'',w:typeof o.w==='string'?o.w.slice(0,200):'',...(o.gjor==='ny'&&SAKRE.test(o.sak)?{sak:o.sak}:{}),st:'',...(ID.test(o.e)?{e:o.e}:{kl:o.kl})};
    if(v.kl!==undefined&&!(Number.isFinite(v.kl)&&v.kl>nå()-6e4&&v.kl<nå()+12096e5))throw Error('EINVAL: later');if(o.gjor==='send'){v.id=o.id;if(v.e===v.id)throw Error('EINVAL: later')}else{v.k=o.k;v.m=await d.mappe(String(o.fra));if(!v.m||!d.erMappe(v.m))return'flyttet';if(!d.finnProgram(v.k==='c'?'claude':'codex'))return'uten'}
    if(!gyldig(v))throw Error('EINVAL: later');if(V.length>=MAKS)return'full';if(v.h==='send')V=V.filter(x=>x.h!=='send'||x.id!==v.id||x.i);V.push(v);if(!lagre()){V=V.filter(x=>x!==v);return'feil'}return'ok'};
  // En del av en stor oppgave. E er de den venter på, og den første er alltid en chat som er startet. Svarer med nummeret.
  const legg=async({k,m,w,tekst:t,E,b=[],sak})=>{if(!les())return'feil';if(V.length>=MAKS)return'full';const[e,...F]=E,v={nr:Math.max(0,...V.map(v=>v.nr))+1,h:'ny',t:nå(),...(b.length?{b}:{}),tekst:t,w,...(SAKRE.test(sak)?{sak}:{}),st:'',e,k,m,...(F.length?{E:F}:{})};if(!gyldig(v))throw Error('EINVAL: later');V.push(v);if(!lagre()){V=V.filter(x=>x!==v);return'feil'}return v.nr};
  // Siden får teksten og id-ene, aldri mappen.
  // Det som er startet for en sak, står sist, uten nr.
  const vis=()=>{les();return[...V.map(({nr,h,k,id,w,sak,tekst,e,E,a,kl,st,f,i,g,t})=>({nr,h,k:k||id[0],...(id?{id}:{}),w,...(sak?{sak}:{}),tekst:tekst.slice(0,400),...(e?{e}:{kl}),...(E?{E:E.length,...(ID.test(a)?{a}:{})}:{}),st,...(f?{f}:{}),...(i?{i:true}:{}),...(st==='grense'?{g}:{}),t})),...saker()]};
  return{LES:{},SKRIV:{'aivent:':gjør},vis,legg,plass:()=>les()?MAKS-V.length:0,bilder:()=>{les();return[...V,...(borte?[borte]:[])].flatMap(v=>v.b||[])},_:{runde}};
};
