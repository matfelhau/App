// Gå tilbake til før en oppgave (valgt av Mathias 2.1.2027, natt-300: ai-tilbake). Før en melding du sender fra MAYA, tas det en kopi av prosjektet i det samme lageret som sjefen bruker (prosjektkopi.js), og her huskes hvilken kopi som hører til hvilken melding.
// gaatilbake.json har bare id-er og tider. Ingenting går tilbake uten at du har sett filene og trykket, og sjefen og chattene har ingen vei hit.
module.exports=d=>{
  const{fs,path,DIR,HOME,kopi}=d,P=fs.promises,FIL=path.join(DIR,'gaatilbake.json'),ID=/^[cx][0-9a-f]{12}$/,KOPI=/^\d{13}$/,MAKS=300,FRIST=d.frist||6e3;
  // L er [id, når meldingen gikk, kopien], de siste 300.
  let L=[];try{L=JSON.parse(fs.readFileSync(FIL,'utf8')).L.filter(x=>Array.isArray(x)&&ID.test(x[0])&&x[1]>0&&KOPI.test(x[2])).slice(-MAKS)}catch{}
  const lagre=()=>{try{fs.writeFileSync(FIL+'.ny',JSON.stringify({L}),{mode:0o600});fs.renameSync(FIL+'.ny',FIL)}catch(e){console.warn('gaatilbake:',e.code||'error')}};
  const gaar=new Set,nei=new Map,ANGRE=new Map,PAKK=new Map,nokkel=m=>{const r=path.resolve(m);return d.win32?r.toLowerCase():r},spiller=()=>!!d.spiller?.();
  const ok=m=>!!kopi&&path.isAbsolute(m||'')&&d.erMappe(m)&&nokkel(m)!==nokkel(HOME)&&path.dirname(path.resolve(m))!==path.resolve(m);
  // Kopien må være ferdig før AI-en begynner, ellers er den ikke slik det var. Tar den for lang tid (den første i et stort prosjekt), går meldingen likevel, og da kan du ikke gå tilbake til akkurat den.
  async function for_(m){
    if(!ok(m)||spiller())return'';const n=nokkel(m);if(gaar.has(n)||nei.get(n)>Date.now())return'';gaar.add(n);
    const p=kopi.kopier(m,'oppgave',true).then(k=>k.id,e=>{nei.set(n,Date.now()+36e5);console.warn('gaatilbake: no copy,',['utengit','plass','stor'].includes(e?.message)?e.message:'error');return''}).finally(()=>gaar.delete(n));
    let ur;const r=await Promise.race([p,new Promise(r=>{ur=setTimeout(()=>r(''),FRIST)})]);clearTimeout(ur);return r;
  }
  async function sett(id,m,k,t=Date.now()){if(!ID.test(id)||!KOPI.test(k||''))return;L=[...L.slice(1-MAKS),[id,t,k]];
    // Gamle kopier ryddes bort i lageret. Da skal knappen også bort.
    try{const R=new Set(await kopi.har(m)),B=new Set(await Promise.all(L.filter(x=>x[2]<k&&!R.has(x[2])).map(async x=>{const m2=await d.mappeTil(x[0]).catch(()=>'');return m2&&nokkel(m2)===nokkel(m)?x:null})));L=L.filter(x=>!B.has(x))}catch{}lagre();
    // Det som gikk ut av listen, skal også bort fra disken, som etter oppgavene til sjefen. Det venter til du ikke har sendt noe på fem minutter, for pakkingen står i samme kø som neste kopi.
    const n=nokkel(m);clearTimeout(PAKK.get(n));const u=setTimeout(()=>{PAKK.delete(n);Promise.resolve(kopi.pakk?.(m)).catch(()=>{})},d.pakkVent??3e5);u.unref?.();PAKK.set(n,u)}
  const punkter=id=>L.filter(x=>x[0]===id).map(x=>[x[1],x[2]]);
  const gyldig=(id,k)=>{if(!ID.test(id)||!KOPI.test(k))throw Error('EINVAL: copy');return L.some(x=>x[0]===id&&x[2]===k)||ANGRE.get(id)===k};
  const sjekk=async t=>{const[id,k]=String(t).split('|');if(!gyldig(id,k))return'{"st":"borte"}';const m=await d.mappeTil(id);if(!ok(m))return'{"st":"flyttet"}';const x=(await kopi.liste(m)).find(x=>x.id===k);if(!x)return'{"st":"borte"}';return JSON.stringify({st:'ok',...await kopi.sjekk(m,k),U:x.U.filter(u=>!['lages','lenke','arbeid'].includes(u[1])).slice(0,20)})};
  const gaa=async t=>{const o=JSON.parse(t);if(!gyldig(o.id,o.kopi))return'borte';const m=await d.mappeTil(o.id);if(!ok(m))return'flyttet';if(spiller())return'spill';if(gaar.has(nokkel(m))||await d.opptatt?.(m))return'opptatt';const r=await kopi.tilbake(m,o.kopi,false);if(r.angre)ANGRE.set(o.id,r.angre);return JSON.stringify(r)};
  return{for:for_,sett,punkter,LES:{'aitilbake:':sjekk},SKRIV:{'aitilbake:':gaa}};
};
