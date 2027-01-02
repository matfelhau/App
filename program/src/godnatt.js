// God natt (Mathias valgte A 2.1.2027, natt-400: ai-godnatt): PC-en holdes våken til AI-ene er ferdige, og settes i dvale etterpå når du har valgt det. Ligger i utgaven og lastes av core.js.
// Skjermen får slukke som vanlig. MAYA endrer ingen innstillinger i Windows: den ber bare om å ikke sovne, og det slutter når alt er ferdig, når du slår det av, eller når MAYA lukkes.
// Valget ligger i ai-godnatt.json på PC-en, så det overlever en omstart av MAYA. Der står bare valget, tiden og id-ene, aldri noe tekst.
module.exports=d=>{
  const{fs,path,DIR,A,vent}=d,F=path.join(DIR,'ai-godnatt.json'),ID=/^[cx][0-9a-f]{12}$/,nå=d.nå||Date.now,LENGST=14*36e5,RO=d.ro||3e5,BORTE=600;
  // N er natten: {vaken, sov, t, til, I: chattene som var i gang}. null når det er av.
  let N=null,slipp=null,stille=0,går=false,sov=false;
  const gyldig=n=>n&&n.vaken===true&&typeof n.sov==='boolean'&&Number.isFinite(n.til)&&Array.isArray(n.I);
  const lagre=()=>{try{if(!N)fs.rmSync(F,{force:true});else{fs.writeFileSync(F+'.tmp',JSON.stringify(N),{mode:0o600,flush:true});fs.renameSync(F+'.tmp',F)}}catch{}};
  const hold=()=>{if(!slipp)slipp=d.hold()},av=()=>{N=null;stille=0;if(slipp){const f=slipp;slipp=null;f()}lagre()};
  // Er noe i gang, eller starter noe i natt? Kan noe ikke leses, regnes det som i gang, så PC-en aldri sovner fra en AI.
  const iGang=async()=>{
    for(const v of vent?.vis()||[])if(!v.st||v.st==='grense'){if(v.i||v.st==='grense'||v.kl&&v.kl<N.til)return true;if(v.e&&(!v.E||!v.a))return true}
    if(d.sjef?.()||d.sky?.())return true;const I=new Set([...N.I,...A.gang()]);for(const id of I){let s='jobb';try{s=await A.ro(id)}catch{}if(s==='jobb'){if(!N)return true;if(!N.I.includes(id)){N.I=[...N.I,id].slice(-60);lagre()}return true}}
    const S=await Promise.resolve(d.status()).catch(()=>null);return!Array.isArray(S)||S.some(a=>a.status==='busy')};
  async function runde(){
    if(!N||går)return;går=true;try{
      const n=N;if(nå()>n.til)return av();hold();if(await iGang()){stille=0;return}if(N!==n)return;if(!stille){stille=nå();return}if(nå()-stille<RO)return;
      // Alt har vært stille en stund. Uten dvale er vi ferdige, og Windows bestemmer selv.
      if(!n.sov)return av();
      // Dvale bare når ingen er ved PC-en, og ingenting annet er i gang. Er du der, eller spiller noe, venter vi.
      if(d.borte()<BORTE||d.opptatt())return;av();sov=true;try{await d.sov()}catch{}finally{sov=false}
    }finally{går=false}
  }
  try{const n=JSON.parse(fs.readFileSync(F,'utf8'));if(gyldig(n)&&n.til>nå()){N={vaken:true,sov:n.sov,t:+n.t||nå(),til:Math.min(n.til,nå()+LENGST),I:n.I.filter(i=>ID.test(i)).slice(0,60)};hold()}else fs.rmSync(F,{force:true})}catch{}
  setInterval(()=>runde().catch(()=>{}),d.hvert||3e4).unref?.();
  const gjor=async t=>{const o=JSON.parse(t);if(o.paa===false){av();return'ok'}if(o.paa!==true||typeof o.vaken!=='boolean'||typeof o.sov!=='boolean'||!Array.isArray(o.I))throw Error('EINVAL: night');if(!o.vaken){av();return'ok'}
    N={vaken:true,sov:o.sov,t:nå(),til:nå()+LENGST,I:[...new Set(o.I.filter(i=>ID.test(i)))].slice(0,60)};stille=0;lagre();hold();return'ok'};
  return{LES:{},SKRIV:{'godnatt:':gjor},vis:()=>N?{t:N.t,sov:N.sov}:null,slutt:()=>{if(slipp){slipp();slipp=null}},_:{runde,holder:()=>!!slipp}};
};
