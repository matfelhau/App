/* Tall som må tas vare på mens de skjer. Bare lagring, ingenting vises her. Settes inn foran start.js av build.py.
   days[dato].bt = {time: bytter mellom programmer}. .lh = {time: [målinger, sum prosessor, målinger av skjermkort, sum skjermkort, sum minne]}, i prosent.
   days[dato].sv = {'c|prosjekt' eller 'x|prosjekt': [ja, nei, sekunder spørsmålene ventet]}: svarene du ga Claude og Codex i MAYA. Aldri kommandoen.
   days[dato].hs = {nummeret i store.lytt: ganger sangen ble byttet før halvveis}. .tf = [sanger begynt, av dem med tilfeldig rekkefølge], bare når Spotify har sagt det.
   store.gacha[].hd = {dag: 1 haket av, 2 lest fra opptak, 0 haken tatt bort}, .hu = {mandagen i uken: det samme}, .he = [[når, energien du skrev]].
   store.valg = {nøkkel: verdi}: valgene som ellers bare ligger i nettleserdelen av MAYA, så de blir med i sikkerhetskopien. */
const laTimer=o=>{for(const h in o)if(!/^(1?\d|2[0-3])$/.test(h))delete o[h]},laNr=v=>Number.isFinite(v)&&v>=0,laListe=n=>L=>Array.isArray(L)&&L.length===n&&L.every(laNr);
const laBytte=(nå=Date.now())=>loggPluss(day(nå).bt||={},new Date(nå).getHours(),1);
// Målingen MAYA gjør fra før, lagt sammen per time.
function laTungt(m,nå=Date.now()){
  const c=+m.c,r=+m.r,g=m.g===null||m.g===undefined?NaN:+m.g;if(!laNr(c)||!laNr(r))return;const L=(day(nå).lh||={})[new Date(nå).getHours()]||=[0,0,0,0,0];L[0]++;L[1]+=Math.min(100,c);if(laNr(g)){L[2]++;L[3]+=Math.min(100,g)}L[4]+=Math.min(100,r);
}
// q er spørsmålet slik programmet viste det. Prosjektet er navnet på mappen, som alt står på AI-siden.
function laSvar(q,ja,nå=Date.now()){
  if(!loaded||demo||pauset||!q||!/^[cx]/.test(q.id))return;const w=ais.find(x=>x.a+x.id===q.id)?.w||q.b?.w||String(q.mappe||'').split(/[\\/]+/).filter(Boolean).pop()||'',L=(day(nå).sv||={})[q.id[0]+'|'+w]||=[0,0,0];
  L[ja?0:1]++;if(q.t>0&&q.t<=nå)L[2]+=Math.min(86400,Math.round((nå-q.t)/1e3));dirty=true;
}
// En sang er hoppet over når tittelen skifter før halvveis. p er hvor langt den var kommet da den nye begynte.
function laHopp(k,i,p,len){if(len>0&&Number.isFinite(len)&&p<len/2&&store.days[k]){litenDag(k);loggPluss(store.days[k].hs||={},i,1);dirty=true}}
function laTilfeldig(k,app){if(app!=='Spotify'||!MUS?.k?.[4])return;const L=day(+from(k)).tf||=[0,0];L[0]++;if(MUS.sh)L[1]++}
/* ---------- Gacha ---------- */
const laHak=(x,k,nokkel,på)=>{const H=x[k==='d'?'hd':'hu']||={};H[nokkel]=på?1:0},laEnergi=(x,v,t)=>{(x.he||=[]).push([t,v])};
// Det som er lest fra opptakene. En dag du har haket av, eller tatt bort haken fra opptaket for, endres aldri. En hake satt og tatt bort før noe var lest, er ikke et svar.
function laLest(H){
  if(!loaded||demo)return;for(const h of H){
    const k=h.type==='dailies'?'hd':h.type==='ukesboss'&&h.igjen===0?'hu':'';if(!k||!h.bevis||typeof h.spill!=='string'||laVenter(h.spill)||laVenter(gsNavn(h.spill))||catOf(gsNavn(h.spill))===HIDE)continue;
    const n=gsNavn(h.spill);let x=gqL().find(x=>likt(x.n)===likt(n));if(x?.nei?.includes(h.nokkel))continue;const I=gqValg(n,x);if(k==='hu'&&I.uk===null)continue;
    const d=k==='hd'?gqDag(I.nt,h.kl):gqUke(I.nt,I.uk,h.kl);if(x?.[k]?.[d])continue;
    // Har spillet en liste for uken, er uken gjort først når alt på den er det.
    if(k==='hu'&&gqUkeTing(n,x).length&&!(d===gqUke(I.nt,I.uk)&&gqFerdig(n,x,I).u))continue;
    if(!x)(store.gacha||=[]).push(x={n});(x[k]||={})[d]=2;dirty=true}
}
// Én gang i døgnet, når du ikke spiller, også om du aldri åpner Gacha.
let laLestDag='';function laDaglig(nå=Date.now()){const k=key(nå);if(laLestDag===k||!own||playing())return;laLestDag=k;gqLes()}
function laGachaRens(x){
  for(const k of['hd','hu'])if(x[k]!==undefined){if(!erObj(x[k])){delete x[k];continue}for(const d in x[k])if(!pzErDag(d)||![0,1,2].includes(x[k][d]))delete x[k][d]}
  if(x.he!==undefined)x.he=Array.isArray(x.he)?x.he.filter(r=>Array.isArray(r)&&r.length===2&&r.every(laNr)):[];for(const k of['hd','hu','he'])if(x[k]&&!Object.keys(x[k]).length)delete x[k];
}
// To navn blir ett spill: y blir stående. Det du haket av selv, går foran det som er lest.
function laGachaFlytt(x,y){
  for(const k of['hd','hu'])for(const d in x[k]||{}){const H=y[k]||={},a=x[k][d],b=H[d];H[d]=b===undefined?a:b===1||a===1?1:Math.min(a,b)}
  if(x.he)y.he=[...x.he,...(y.he||[])].sort((a,b)=>a[0]-b[0]);const har=new Set((y.ev||[]).map(e=>e[0])),E=(x.ev||[]).filter(e=>!har.has(e[0]));if(E.length)y.ev=[...(y.ev||[]),...E];
}
/* ---------- Sletting og rens ---------- */
function laSlett(s,N){
  const L=new Set(N.map(likt));if(Array.isArray(s.gacha))for(const x of s.gacha)if(x&&L.has(likt(x.n||'')))for(const k of['hd','hu','he','e','d','u','ul'])delete x[k];
  for(const[n,a]of[['Claude','c|'],['ChatGPT','x|']])if(N.includes(n))for(const d of Object.values(s.days||{}))if(d?.sv){for(const k in d.sv)if(k.startsWith(a))delete d.sv[k];if(!Object.keys(d.sv).length)delete d.sv}
}
// Sangene som er borte, sier bort(i).
const laMusSlett=(s,bort,spotify=!bort)=>{for(const d of Object.values(s.days||{})){if(!d)continue;if(d.hs)for(const i in d.hs)if(!bort||bort(+i))delete d.hs[i];if(d.hs&&!Object.keys(d.hs).length)delete d.hs;if(spotify)delete d.tf}};
const laLestNavn=n=>typeof n==='string'&&n.length<=512&&!!n.trim();
function laRensVenter(s){
  const V=s.lestVenter;
  if(V===undefined||V==='alt')return;
  const N=Array.isArray(V)?V.filter(laLestNavn):[];
  if(!N.length)delete s.lestVenter;
  else if(N.length!==V.length)s.lestVenter=N
}
function laRens(s){
  laRensVenter(s);
  for(const d of Object.values(s.days)){if(!loggObj(d))continue;for(const k of['bt','lh','sv','hs'])if(d[k]!==undefined&&!loggObj(d[k]))delete d[k];
    const tall=(o,ok)=>{for(const k in o||{})if(!ok(o[k]))delete o[k]};tall(d.bt,laNr);tall(d.lh,laListe(5));tall(d.sv,laListe(3));tall(d.hs,laNr);laTimer(d.bt);laTimer(d.lh);for(const k in d.sv||{})if(!/^[cx]\|/.test(k))delete d.sv[k];for(const i in d.hs||{})if(!/^\d+$/.test(i))delete d.hs[i];if(d.tf!==undefined&&!laListe(2)(d.tf))delete d.tf}
  if(s.valg!==undefined){if(!loggObj(s.valg))delete s.valg;else for(const k in s.valg)if(!laValgOk(k,s.valg[k]))delete s.valg[k]}
}
/* ---------- Valgene ---------- */
// Lagre og lister som hentes på nytt, og det som bare gjelder akkurat nå på denne PC-en, er ikke valg. En ny nøkkel blir med av seg selv.
const LAIKKE=/^(altmulig-(sist|spill|egne|eide|logg|versjon|okt|side|faner|pause|pausespill|steamikoner|hoyobilde|bilde.*|ikon.*|nyikon.*)|maya-(acsendt|mensborte|ikon.*|steam.*|bilde.*))$/;
const laValgOk=(k,v)=>/^(altmulig|maya)-[\w-]{1,60}$/.test(k)&&!LAIKKE.test(k)&&k!==IKL&&k!==IKDAG&&k!==BILN&&typeof v==='string'&&v.length<=4e3;
function laValg(){
  if(!own||!loaded||demo)return;const V={};try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i),v=localStorage.getItem(k);if(laValgOk(k,v))V[k]=v}}catch{return}
  const S=Object.fromEntries(Object.entries(V).sort(([a],[b])=>a<b?-1:1));if(JSON.stringify(S)!==JSON.stringify(store.valg||{})){store.valg=S;dirty=true}
}
// På en ny PC er det valgene i kopien du vil ha. De gjelder fra neste gang MAYA åpnes.
const laValgInn=V=>{try{for(const k in V||{})if(laValgOk(k,V[k]))localStorage.setItem(k,V[k])}catch{}};
/* ---------- Tallene fra opptakene ligger i egne filer hos programmet ---------- */
// Lagre bestillingen sammen med slettingen. En eldre utgave lar feltet stå.
// Bare den uttrykkelige verdien «alt» kan slette alle tall fra opptak.
const laFeil='The numbers read from your recordings weren’t deleted yet. MAYA keeps trying.';
let laRunde=0,laKo=Promise.resolve();
const laVenter=n=>store.lestVenter==='alt'||!!store.lestVenter?.some(x=>likt(x)===likt(n||''));
function laBestill(N){
  if(!own)return;
  laRunde++;
  if(!N)store.lestVenter='alt';
  else if(store.lestVenter!=='alt')store.lestVenter=[...new Set([...(store.lestVenter||[]),...N])];
}
function laAvslutt(s,N){
  if(!N)delete s.lestVenter;
  else if(Array.isArray(s.lestVenter)){
    s.lestVenter=s.lestVenter.filter(n=>!N.includes(n));
    if(!s.lestVenter.length)delete s.lestVenter;
  }
}
// En pågående sletting må bli ferdig før Undo legger tallene tilbake.
function laNeste(f){const t=laKo.then(f);laKo=t.catch(()=>{});return t}
async function laLestSlett(N,igjen=false){
  const s=store,v=s.lestVenter;
  let før=null,skrevet=false;
  if(!own||!v)return {ok:true};
  const ok=await laNeste(async()=>{
    if(s!==store||s.lestVenter!==v)return false;
    try{
      if(N&&!igjen)før=JSON.parse(await desk.fs.readFile('lestalt:','utf8'));
      if(s!==store||s.lestVenter!==v)return false;
      await desk.fs.writeFile('lestslett:',N?JSON.stringify(N):'','utf8');skrevet=true;
      if(s!==store||s.lestVenter!==v)return false;
      laAvslutt(s,N);laRunde++;
      return await save();
    }catch(e){console.warn(e);return false}
    finally{if(s===store){gqLest={};gqHend=[];sistGlem('gachalest');gqLes()}}
  });
  return {ok,angre:()=>laNeste(async()=>{
    // Et automatisk forsøk kan ha lykkes etter det første.
    if(før&&(skrevet||!N.some(laVenter)))await desk.fs.writeFile('lesthent:',JSON.stringify({...før,angre:true,spill:N}),'utf8');
    laRunde++;gqLes()
  })};
}
function laPrøvIgjen(){
  if(!own||!loaded||demo||!store.lestVenter||$('dlg').open)return;
  const v=store.lestVenter;
  return laLestSlett(v==='alt'?null:v,true);
}
setInterval(laPrøvIgjen,60000);
