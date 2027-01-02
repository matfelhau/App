/* Gjør sidene klare like etter start, så de ikke må laste inn når du åpner dem. Settes inn foran start.js av build.py. */
// Først det som ligger på PC-en: listen over opptak og bilder, sakene i prosjektene dine og ikonene til de nyeste prestasjonene.
// Så, stille og ett om gangen, det som aldri er hentet: prestasjonene i spill, alle ikonene deres, og About til spillene du bruker. Aldri mens et spill er foran.
let klarT=0;
function klarStart(){
  clearTimeout(klarT);if(!own||demo)return;lmVarm();alsVarm();
  // Åpnet du AI-siden før dataene var lest, ventet chattene ellers på neste runde, i opptil seks sekunder.
  if(page==='ai')setTimeout(aiHent);
  klarT=setTimeout(async()=>{
    if(playing())return klarSenere();if((store.opptak||OQ)&&!OQL)oqLes();klarIkoner();hentSkjerm(3e5);klarSaker();klarMusikk();
    klarT=setTimeout(klarPrest,4e4)
  },3e3);
}
const klarSenere=()=>{klarT=setTimeout(klarStart,6e4)};
const klarIkoner=()=>{if(loaded&&PR&&!playing())prLager(prKlarte(),PRTAK).then(()=>prVarm(medBuf(()=>pqData().L.slice(0,PVIVIS).map(q=>q.o.i))))};
async function klarPrest(){if(!loaded)return;if(playing())return klarSenere();await pqHent(false,true);klarIkoner();await klarDisk();await klarOm();await sptHent()}
async function klarSaker(){try{if(!SKR?.length)await skRep();for(const r of[...new Set([skVelg()?.r,...skAlle().map(x=>x.r)].filter(Boolean))].slice(0,4))if(!SKD.has(r))await skLes(r,'')}catch{}}
// Artistene og albumene du har hørt mest på, leses inn fra PC-en, så bildene står der når Music åpnes. Nye hentes ikke her.
let klarMusT=false;
async function klarMusikk(){
  if(klarMusT||!loaded||!lyPaa()||!store.lytt?.length)return;klarMusT=true;const st=store,A=new Map,B=new Map;
  for(const x of msAlle()){A.set(x.ar,(A.get(x.ar)||0)+x.m);if(x.al){const k=albKey(x.a,x.al),r=B.get(k)||{q:[x.a,x.al],m:0};r.m+=x.m;B.set(k,r)}}
  const nei=()=>playing()||!loaded||store!==st;
  for(const[k]of[...A].sort((a,b)=>b[1]-a[1]).slice(0,48)){if(nei()){klarMusT=false;return}const id=artId(k);if(id&&!ARTB.has(id)){await artFra(id);await klarRo(30)}}
  for(const[k,{q}]of[...B].sort((a,b)=>b[1].m-a[1].m).slice(0,80)){if(nei()){klarMusT=false;return}if(!KOPI.has(k))await kopiLes(...q).catch(()=>{});if(!KOPI.get(k)&&!ALBUM.has(k)&&artId(sjNokkel(q[0])))await albFra(...q,k);await klarRo(30)}
}
// Det som er lagt på PC-en før, huskes, så det ikke leses en gang til ved hver start. sistTa('klart')={i: {Steam-id: antall ikoner}, o: [Steam-id]}.
const klarHusk=()=>{const o=sistTa('klart');return{i:{...loggObj(o?.i)?o.i:{}},o:Array.isArray(o?.o)?o.o:[]}},klarRo=ms=>new Promise(r=>setTimeout(r,ms));
let klarGaar=false;const KLARMAKS=800;
// Ikonene til alle prestasjonene: først dem du har klart, for det er de som står på veggen. Så resten, det nyeste spillet først. Hvert ikon hentes én gang noensinne, og det som alt ligger på PC-en, teller ikke med i taket. Svarer ikke Steam, prøves resten ved neste start.
async function klarDisk(){
  if(klarGaar||!PR||!prPaa)return;klarGaar=true;const mine=PR,st=store,spurt=new Set;let n=0,feil=0;
  const hel=o=>[...new Set(o.s.map(q=>q[4]).filter(Boolean))],utenfor=async U=>{U=[...new Set(U)];const D=new Set;try{for(let i=0;i<U.length;i+=1000)for(const h of JSON.parse(await desk.fs.readFile('prlager:?'+U.slice(i,i+1000).map(prHash).filter(Boolean).join(),'utf8')))D.add(h)}catch{}return U.filter(u=>!D.has(prHash(u)))};
  try{const S=Object.entries(PR).filter(x=>x[1].s?.length&&klarHusk().i[x[0]]!==hel(x[1]).length).sort((a,b)=>prNyest(b[1])-prNyest(a[1]));
    for(const[id,o]of[['',null],...S]){
      const U=o?hel(o):prKlarte(S.map(x=>x[1]));let mangler=0;
      for(const u of await utenfor(U)){if(playing()||!loaded||PR!==mine||n>=KLARMAKS||feil>2)return;if(PRI.get(u)||spurt.has(u))continue;n++;try{await desk.fs.readFile('prikon:'+u,'utf8');feil=0;spurt.add(u)}catch{feil++;mangler++}await klarRo(60)}
      if(!id||mangler||PR!==mine||st!==store)continue;const H=klarHusk();H.i[id]=U.length;sistGjem('klart',H)}
  }catch(e){console.warn(e)}finally{klarGaar=false}
}
// About til de åtte spillene du spilte sist, og siden til dem du venter på: teksten og bildene fra Steam. Mangler et bilde hos Steam, hentes resten likevel, men etter tre feil på rad ventes det til neste start.
async function klarOm(){
  const st=store,H=klarHusk(),S=skjulteNavn(),L=[...new Set(gameSess().slice(-300).reverse().map(s=>s.n))].filter(n=>!S.has(likt(n))).map(n=>omSteam(medNavn(n))).filter((i,j,A)=>i&&A.indexOf(i)===j).slice(0,8).filter(i=>!H.o.includes(i));
  let feil=0;const les=async k=>{try{const r=await desk.fs.readFile(k,'utf8');feil=0;return r}catch(e){if(++feil>2)throw e;return null}};
  try{for(const id of L){if(playing()||!loaded||st!==store)return;const t=await les('omspill:'+id);let hel=t!==null;for(const b of(hel&&JSON.parse(t)?.s)||[]){if(playing()||st!==store)return;if(await les('ombilde:'+b)===null)hel=false}
      // Ble alt slettet mens svaret var underveis, skal ikke spillet skrives opp igjen.
      if(st!==store)return;if(hel){const N=klarHusk();N.o=[...N.o,id].slice(-60);sistGjem('klart',N)}await klarRo(3e3)}
    for(const x of(store.slipp||[]).slice(0,12)){if(playing()||!loaded||st!==store)return;if(!x.s||KOMV.has(x.s)||sistTa('kom:'+x.s,6048e5))continue;await hentKom(x.s);await klarRo(3e3)}}catch{}
}
