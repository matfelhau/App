// Oppdater Electron fra den signerte, aktive utgaven. Bare installasjonsfilen får starte et bytte.
const versjon=v=>typeof v==='string'&&/^[1-9]\d{0,4}(?:\.(?:0|[1-9]\d{0,4})){2}$/.test(v);
const gyldig=x=>x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).length===4&&versjon(x.electron)&&
  x.fil==='skall-'+x.electron+'/Alt-mulig-installer.exe'&&Number.isSafeInteger(x.byte)&&x.byte>0&&x.byte<=1073741824&&
  typeof x.sha256==='string'&&/^[a-f0-9]{64}$/.test(x.sha256);
module.exports=({fs,path,spawn,crypto,DIR,PROG,state,saveState,put,adresse,hent,versjonNå,nyere,fri,kanBytte,lagre,taKopi,avslutt,vis,tid=Date.now,frist=15*60000})=>{
  const P=fs.promises,fil=path.join(PROG,'motor.exe'),tmp=fil+'.tmp',feil=path.join(DIR,'skall-feil.txt');
  let klar=null,arbeid=false,nedlasting;
  // Et spill kan ha rukket å lukke seg før nedlastingen svarer.
  let avbrutt=false;
  const avbryt=()=>{if(nedlasting){avbrutt=true;nedlasting.abort()}};
  function vent(x){
    const sist=state.skallBytte,nå=tid();
    if(sist?.v!==x.electron||!Number.isFinite(sist.t))return false;
    if(nå<sist.t){sist.t=nå;saveState()}
    return nå-sist.t<86400000
  }
  function mislykket(){
    let v;try{v=fs.readFileSync(feil,'utf8').trim()}catch(e){if(e.code!=='ENOENT')throw e}
    if(versjon(v)&&!state.skallFeil?.includes(v)){
      state.skallFeil=[...state.skallFeil||[],v];saveState();
    }
  }
  function startet(x){
    if(!x&&state.skallVenter!==versjonNå)return;
    try{if(versjon(versjonNå))put(path.join(DIR,'skall-ok.txt'),versjonNå)}catch{}
  }
  const tillatt=x=>fri()&&state.auto!==false&&!state.skallFeil?.includes(x.electron);
  async function last(x){
    avbrutt=false;const a=nedlasting=new AbortController,t=setTimeout(()=>a.abort(),frist);
    try{
      const s=await hent(adresse+x.fil,{signal:a.signal,credentials:'omit',cache:'no-store'});
      if(!s.ok||!s.body||a.signal.aborted||!tillatt(x))throw Error();
      const h=await P.open(tmp,'wx'),sum=crypto.createHash('sha256');let n=0;
      try{
        for await(const b of s.body){
          if(a.signal.aborted||!tillatt(x)||(n+=b.length)>x.byte)throw Error();
          sum.update(b);await h.writeFile(b);
        }
        if(a.signal.aborted||n!==x.byte||sum.digest('hex')!==x.sha256)throw Error();
        await h.sync();
      }finally{await h.close()}
      await P.rename(tmp,fil);
    }finally{clearTimeout(t);a.abort();nedlasting=null;await P.unlink(tmp).catch(()=>{})}
  }
  async function sjekk(x){
    const sum=crypto.createHash('sha256');let n=0;
    for await(const b of fs.createReadStream(fil)){
      if((n+=b.length)>x.byte)return false;
      sum.update(b);
    }
    return n===x.byte&&sum.digest('hex')===x.sha256;
  }
  async function kjør(x,valg,synlig=false){
    const bytt=valg==='/BYTT';
    if(!await sjekk(x).catch(()=>false)){klar=null;await P.unlink(fil).catch(()=>{});return false}
    mislykket();if(!tillatt(x)||bytt&&!kanBytte(synlig))return false;
    // Lagres før prosessen startes, slik at også den gamle motoren ser forsøket ved retur.
    if(bytt){state.skallVenter=x.electron;state.skallBytte={v:x.electron,t:tid()};saveState()}
    return new Promise((ja,nei)=>{
      // Også en eldre installatør må bli i utpakkingsmodus hvis den ikke kjenner /SJEKK.
      const p=spawn(fil,['/S',valg,...valg==='/SJEKK'?['/PAKKUT']:[],...bytt&&!synlig?['--skjult']:[]],
        {cwd:PROG,windowsHide:true,stdio:'ignore',detached:bytt});
      p.once('error',nei);
      if(bytt)p.once('spawn',()=>{p.unref();ja(true)});
      else p.once('exit',n=>ja(n===0));
    });
  }
  async function prøv(x){
    if(arbeid)return;
    arbeid=true;
    try{
      mislykket();
      if(state.skallVenter===versjonNå){
        await P.unlink(fil).catch(()=>{});delete state.skallVenter;saveState();
      }
      if(fri()&&state.skallFeil?.length){
        const v=state.skallFeil.at(-1);
        if(state.skallVarslet!==v){vis('MAYA could not start after an update. Your previous version is back.');state.skallVarslet=v;saveState()}
      }
      if(!gyldig(x)||!versjon(versjonNå)||!nyere(x.electron,versjonNå)||!tillatt(x)||klar)return;
      const {bavail,bsize}=await P.statfs(PROG);
      if(!(bavail*bsize>=1073741824)||!tillatt(x))return;
      if(!await sjekk(x).catch(()=>false)){
        await P.unlink(fil).catch(()=>{});await P.unlink(tmp).catch(()=>{});
        if(!tillatt(x)||Math.abs(tid()-state.skallForsøk)<86400000)return;
        state.skallForsøk=tid();saveState();
        try{await last(x)}catch(e){
          if(avbrutt){delete state.skallForsøk;saveState()}
          throw e
        }
      }
      if(tillatt(x)&&await kjør(x,'/PAKKUT'))klar=x;
    }catch{}finally{arbeid=false}
  }
  async function bytt(synlig){
    const x=klar;if(!x||arbeid||!tillatt(x))return false;
    arbeid=true;
    try{
      if(!kanBytte(synlig)||!synlig&&vent(x))return false;
      // Installasjonsfilen sjekker plassen på måldisken og alle utpakkede filer mens MAYA kjører.
      if(!await kjør(x,'/SJEKK')){klar=null;return false}
      if(!tillatt(x)||!kanBytte(synlig)||!await lagre()||!tillatt(x))return false;
      taKopi(x.electron);
      if(!await kjør(x,'/BYTT',synlig))return false;
      klar=null;avslutt();return true;
    }catch{return false}finally{arbeid=false}
  }
  return{prøv,bytt,avbryt,startet,klar:()=>klar?.electron};
};
module.exports.gyldig=gyldig;
