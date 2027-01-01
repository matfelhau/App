// Bare minuttlagring kan velge den lille filen. Dager fra og med tre døgn
// tilbake erstattes i sin helhet. Resten av store, også sanglistene, følger med.
const litenFil=()=>DIR+'/data-kopi-naa.json';
let litenGrunn,litenTilbake,litenSum='',litenTid=0,litenDato='',litenFra='',litenEndring=0,litenLagret=0,litenFinnes=false,litenLest=false;
const litenDag=k=>{if(k<litenFra)litenEndring++};
const litenFrist=t=>t<litenTid||t-litenTid>=((document.hidden||playing())?30:15)*60000||key(t)!==litenDato;
async function litenSha(t){
  const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(t));
  return Array.from(new Uint8Array(b),n=>n.toString(16).padStart(2,'0')).join('');
}
function litenTekst(s,fra){
  const days={};for(const k in s.days)if(k>=fra)days[k]=s.days[k];
  return lagreTekst({...s,days});
}
// Summen av innholdet oppdager også skade som fremdeles er gyldig JSON.
// Ikke skriv sanglistene to ganger eller la gamle valg leve videre fra grunnfilen.
async function litenPakk(sum,fra,t){
  const rad=[1,sum,fra,await litenSha(fra+'|'+t)];
  return '['+JSON.stringify(rad)+','+t+']';
}
async function litenSettSammen(t,d,l){
  let r,s;try{[r,s]=JSON.parse(l)}catch{return d}
  if(!Array.isArray(r)||r[0]!==1||!erObj(s)||!erObj(s.days)||!/^\d{4}-\d\d-\d\d$/.test(r[2])||Object.keys(s.days).some(k=>k<r[2]))return d;
  if(r[1]!==await litenSha(t)||r[3]!==await litenSha(r[2]+'|'+JSON.stringify(s)))return d;
  const days={};for(const k in d.days)if(k<r[2])days[k]=d.days[k];
  s.days={...days,...s.days};
  return helFil(s)?s:d;
}
async function litenLes(t,d){
  litenGrunn=null;litenSum='';litenLest=false;litenFinnes=false;
  if(!own)return d;
  let l;try{l=await desk.fs.readFile(litenFil(),'utf8')}catch(e){
    if(!gone(e))throw e;
    // Et strømbrudd ved den første minuttfilen kan ha etterlatt bare en delvis skrevet fil.
    try{litenFinnes=!!await desk.fs.readFile(litenFil()+'.tmp','utf8')}catch(x){if(!gone(x))throw x}
    return d;
  }
  litenFinnes=true;
  if(!d)return d;
  const s=await litenSettSammen(t,d,l);
  if(s!==d){litenLest=true;kopiert='';kopiT=0}
  return s;
}
async function litenBytt(f,t){
  // En full disk legger igjen en halv arbeidsfil. Tøm den, ellers er det ikke plass til den lille filen heller.
  try{await desk.fs.writeFile(f+'.tmp',t,'utf8')}catch(e){await desk.fs.writeFile(f+'.tmp','','utf8').catch(()=>{});throw e}
  await desk.fs.rename(f+'.tmp',f);
}
// Skrivebordet har rename, ikke unlink. Bytt inn en tom fil før navnet
// flyttes bort. Da blir heller ingen navn liggende i en gammel midlertidig fil.
async function litenFjern(){
  if(!litenFinnes)return;
  const f=litenFil();await litenBytt(f,'');await desk.fs.rename(f,f+'.tmp');litenFinnes=false;
}
async function litenSkriv(minutt){
  const nå=Date.now(),dato=key(nå),ny=kopiert!==dato,kopi=kopiTid()||ny&&!kopiFeil;
  if(minutt&&own&&litenSum&&!kopi&&!litenFrist(nå)&&litenLagret===litenEndring){
    const t=litenTekst(store,litenFra);
    litenFinnes=true;
    const pakke=await litenPakk(litenSum,litenFra,t);
    try{await litenBytt(litenFil(),pakke);return}
    catch{} // Bare minuttfilen kan være låst. Prøv hele filen med en gang.
  }
  // En gammel dag kan endres mens disken arbeider. Kvitter bare for det
  // som faktisk ble gjort før JSON.stringify, også når flere lagringer står i kø.
  const nr=litenEndring,t=lagreTekst(store),sum=litenSum,st=store,tilbake=st.tilbake;
  // Ikke gjenskap en avbrutt sletting eller Undo ved neste oppstart.
  const reserve=sum&&st===litenGrunn&&tilbake===litenTilbake;
  litenSum='';
  try{await litenBytt(FILE,t)}catch(e){
    litenSum=sum;
    if(reserve)try{
      // Bruk samme øyeblikksbilde. Har eldre dager endret seg, må også de med.
      const fra=nr===litenLagret?litenFra:'0000-01-01';
      // Teksten er alt avrundet. Andelene i et fond er nøyaktige og må ikke rundes av her.
      const kort=()=>{const s=JSON.parse(t),days={};for(const k in s.days)if(k>=fra)days[k]=s.days[k];return JSON.stringify({...s,days})};
      const tekst=fra===litenFra?kort():t;
      litenFinnes=true;
      await litenBytt(litenFil(),await litenPakk(sum,fra,tekst));
    }catch{}
    throw e
  }
  litenGrunn=st;litenTilbake=tilbake;
  litenLest=false;
  // Hele filen er trygg. Behold litenFinnes ved feil og prøv ryddingen igjen senere.
  let hel=t;
  try{await litenFjern()}catch{
    // Samme innhold som før: bryt koblingen til en gammel, låst minuttfil.
    if(sum&&await litenSha(t)===sum){
      hel=t+'\n';
      await litenBytt(FILE,hel)
    }
  }
  litenTid=nå;litenDato=dato;litenFra=pluss(dato,-3);litenLagret=nr;
  if(own&&globalThis.crypto?.subtle)litenSum=await litenSha(hel).catch(()=>'');
  if(kopi)await kopier(store,ny,hel);
}
