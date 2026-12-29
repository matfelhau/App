/* Ikoner når det ikke finnes en programfil å spørre: det Steam alt har på PC-en, snarveien i startmenyen, og til slutt bildeserveren til Steam. Settes inn foran start.js av build.py. */
const IKDAG='altmulig-steamikoner';let ikNok='',ikBib=null,ikM=new Map,ikEier=null,ikHentet=false;
// Fra listen over spill du eier: navn til app-id og ikon. Ligger på PC-en og fornyes én gang om dagen.
function ikEide(){if(ikEier)return ikEier;ikEier=new Map;try{const o=JSON.parse(localStorage.getItem(IKDAG)||'null');for(const r of o?.L||[])if(/^\d{1,10}$/.test(r?.[0])&&typeof r[1]==='string'&&/^[0-9a-f]{40}$/.test(r[2]))ikEier.set(likt(butNavn(r[1])),r)}catch{}return ikEier}
function ikKilder(n,spill){
  if(nettSp(n))return[];
  const nok=BIB.length+'|'+start.length+'|'+STIER.length+'|'+ikEide().size+'|'+BNAVN.size;if(nok!==ikNok||ikBib!==BIB){ikNok=nok;ikBib=BIB;ikM=new Map}const mk=(spill?'s|':'|')+n;if(ikM.has(mk))return ikM.get(mk);
  const K=[],x=spill&&medNavn(n);if(x){const S=ikonStier(n,spillSti(x));for(const p of S)K.push('ikon:'+p);if(S[0]&&n!=='Minecraft')K.push('naboikon:'+n+'|'+S[0]);const e=ikEide().get(likt(n))||ikEide().get(likt(x.n)),id=x.k.find(k=>k.b==='Steam')?.id||x.sa||e?.[0];if(/^\d{1,10}$/.test(id||''))K.push('steamikon:'+id);if(e)K.push(`prikon:https://media.steampowered.com/steamcommunity/public/images/apps/${e[0]}/${e[2]}.jpg`)}
  if(/^[^\\/:*?"<>|]{1,80}$/.test(n))K.push('startikon:'+n);if(x){
    // Et spill som er installert, men aldri startet: ikonet ligger i mappen butikken har lagt det i.
    const d=(x.k.find(k=>k.b==='Xbox'&&k.d&&k.s!=='borte')||x.k.find(k=>k.d&&k.s!=='borte'))?.d;if(d)K.push(`mappeikon:${n}|${d}`);const id=bildeSteam(x)?.id;if(/^\d{1,10}$/.test(id||''))K.push('nettikon:'+id);const h=hoyoId(x);if(h)K.push('hoyoikon:'+h);if(appMed(x))K.push('appikon:'+x.n)}ikM.set(mk,K);return K;
}
// Første kilde som har svart med et bilde. Den neste spørres først når den forrige er tom, og ingenting hentes fra nettet mens du spiller.
function ikFra(n,spill){
  for(const k of ikKilder(n,spill)){const u=ikKilde(k,()=>k.startsWith('ikon:')?ikFil(n,k.slice(5)):k.startsWith('hoyoikon:')?hoyoIkon(k.slice(9)):k.startsWith('appikon:')?desk.fs.readFile(`appbilde:${k.slice(8)}|ikon`,'utf8').then(u=>u?ikLiten(u):''):k.startsWith('mappeikon:')?desk.fs.readFile(k,'utf8').then(u=>u?ikLiten(u):''):desk.fs.readFile(k,'utf8'),/^(pr|nett|hoyo|mappe|app)ikon:/.test(k));if(u)return u;if(u===null)return''}
  if(spill)ikHent();return'';
}
// Hentes det første ikonet fortsatt, vises en tom flate, ikke et tegn som straks byttes ut.
const ikVenter=(n,spill)=>own&&ikKilder(n,spill).some(k=>ICO.get(k)===null);
async function ikHent(){
  if(ikHentet||!own||!loaded||playing())return;ikHentet=true;try{if(JSON.parse(localStorage.getItem(IKDAG)||'null')?.d===key(Date.now()))return}catch{}
  try{if(await desk.fs.readFile('steamauto:','utf8')!=='1')return;const R=JSON.parse(await desk.fs.readFile('steameide:','utf8')).spill;if(!Array.isArray(R))return;localStorage.setItem(IKDAG,JSON.stringify({d:key(Date.now()),L:R.filter(r=>/^[0-9a-f]{40}$/.test(r?.[3])).map(r=>[r[0],r[1],r[3]])}));ikEier=null;soft()}catch{setTimeout(()=>ikHentet=false,18e5)}
}
