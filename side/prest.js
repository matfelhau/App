/* Prestasjoner og spillets egne tall fra Steam, på siden for et spill. Settes inn foran start.js av build.py. */
// Alt ligger i prestasjoner.json, utenfor data.json, for det kan hentes igjen: {spill: {appid: {t: hentet, st: når navnene ble hentet, p, s, n, tall, h}}}.
// p er [id, sekunder] for det som er klart, s er [id, navn, forklaring, skjult, ikon], n er navnene på tallene, tall er tallene nå, og h er endringene, [tid, tallene som endret seg, slik de var før]. Hentet etter hver økt gir det tallene før og etter.
// prPaa er bryteren. Den bor hos hovedprogrammet, sammen med konto-id-en, som siden aldri får se.
let PR=null,prPaa=false,prFeil={},prVis='klart',prSok='',prAlle=false,prLeser=false,prGaa=null,prLesefeil=false,prKo=Promise.resolve(),prFilKo=Promise.resolve(),prRunde=0;
const PRFIL=()=>DIR+'/prestasjoner.json',PRI=new Map,PRTID=new Map,prObj=o=>o&&typeof o==='object'&&!Array.isArray(o);
// Id-en i Steam, enten spillet ligger på PC-en eller har gjort det. Er det avinstallert, huskes id-en sammen med tiden (bid). To spill med samme navn er ett spill i MAYA, med hver sin id.
const prBid=x=>x.m&&!(store.butikkerAv||[]).includes('Steam')?bidAv(x.m).filter(i=>i.startsWith('Steam:')).map(i=>i.slice(6)):[];
const prId=x=>x?.k?x.k.find(e=>e.b==='Steam')?.id||steamId(x)||(prBid(x).find(id=>prHar(PR?.[id]))||prBid(x)[0]||''):'';
const prIder=x=>{const L=x.k.filter(e=>e.b==='Steam').map(e=>e.id);return L.length?[...new Set(L)]:[prId(x)].filter(Boolean)};
// Spillet en id hører til. Det som ligger på PC-en, går foran det MAYA husker.
const prSpill=B=>{const M=new Map;for(const x of B)for(const e of x.k)if(e.b==='Steam'&&!M.has(e.id))M.set(e.id,x);for(const x of B)if(!x.k.some(e=>e.b==='Steam')){const id=prId(x);if(id&&!M.has(id))M.set(id,x)}return M};
// Det samme to ganger i et svar teller én gang.
const prListe=(L,n)=>{const S=new Set;return(Array.isArray(L)?L:[]).filter(q=>Array.isArray(q)&&typeof q[0]==='string'&&q.length>=n&&!S.has(q[0])&&S.add(q[0]))};
// Filene ved siden av data.json. Er filen låst, prøves den igjen, og går det fortsatt ikke, kastes feilen: da må ingen tro at den er tom og skrive over den. Er den ødelagt, tas den vare på først.
async function lesEgenFil(f){
  let t='';for(let i=0;;i++)try{t=await desk.fs.readFile(f,'utf8');break}catch(e){if(gone(e))return{};if(i>=3)throw e;await new Promise(r=>setTimeout(r,250<<i))}
  try{return JSON.parse(t)}catch{await desk.fs.copyFile(f,f+'.skadet');return{}}
}
async function prLes(){
  if(own&&loaded&&!pgNr)pgLes();
  if(PR||prLeser||!own||!loaded)return;
  const runde=prRunde,leser=prLeser={},gjelder=()=>runde===prRunde&&prLeser===leser;
  let d={};try{
    const på=await desk.fs.readFile('steamauto:','utf8')==='1';
    if(!gjelder())return;prPaa=på;dekSteam(prPaa)
  }catch{}
  if(!gjelder())return;
  try{d=await lesEgenFil(PRFIL())}catch(e){
    if(!gjelder())return;
    console.warn(e);setTimeout(()=>{if(gjelder()){prLeser=false;prLes()}},6e4);if(!prLesefeil){prLesefeil=true;if(page==='prest')soft()}return
  }
  if(!gjelder())return;
  prLesefeil=false;PR={};for(const[id,o]of Object.entries(prObj(d?.spill)?d.spill:{}))if(/^\d+$/.test(id)&&prObj(o))PR[id]={...o,t:+o.t||0,p:prListe(o.p,2),s:prListe(o.s,5),n:prListe(o.n,2),tall:prListe(o.tall,2).filter(q=>Number.isFinite(q[1])),h:(Array.isArray(o.h)?o.h:[]).filter(q=>Array.isArray(q)&&prObj(q[1]))};
  prSumt=Object.fromEntries(Object.entries(prObj(d?.sum)?d.sum:{}).filter(([k,v])=>/^\d+$/.test(k)&&prPar(v)));prSumT=+d?.sumt||0;sjekkNokkel();prLeser=false;
  // Veggen er siden etter omstart: ikonene øverst er lest før den tegnes.
  if(own&&!demo){const v=prLager(prKlarte(),PRTAK);if(page==='prest'){await Promise.race([v,new Promise(r=>setTimeout(r,250))]);if(runde!==prRunde)return}}
  if(page!=='spill'||prPaa||Object.keys(PR).length||Object.keys(prSumt).length)soft();
}
// Svaret er feilen hvis filen ikke ble skrevet. Vanlig lagring prøver igjen neste gang, men sletting må vite det.
// Mens mange spill hentes etter hverandre, skrives filen høyst hvert halve minutt (prSpar), og alltid til slutt.
let prSpar=false,prSkrevet=0,prUskrevet=false;
const prSkriv=()=>{if(prSpar&&Date.now()-prSkrevet<3e4&&Date.now()>=prSkrevet){prUskrevet=true;return prFilKo}prUskrevet=false;prSkrevet=Date.now();return prFilKo=prFilKo.then(()=>desk.fs.writeFile(PRFIL()+'.tmp',JSON.stringify({spill:PR||{},sum:prSumt,sumt:prSumT}),'utf8')).then(()=>desk.fs.rename(PRFIL()+'.tmp',PRFIL())).then(()=>null,e=>{console.warn(e);return e})},prSkrivRest=()=>{prSpar=false;if(prUskrevet)prSkriv()};
// Henter ett spill, og gir hvor mange nye som er klart. Ett om gangen, og aldri mens et spill er foran. prVei er dem som er på vei.
const prVei=new Set;
const prHent=id=>(prVei.add(id),prKo=prKo.then(async()=>{
  if(!PR||!prPaa||playing()||!/^\d{1,10}$/.test(id))return 0;const g=PR[id],nå=Date.now(),runde=prRunde;let navn=!g?.s?.length||alderNaa(g.st||0,nå)>30*864e5;PRTID.set(id,nå);
  try{const spør=async()=>JSON.parse(await desk.fs.readFile(`steampr:${id}${navn?'|s':''}`,'utf8'));let r=await spør();if(runde!==prRunde)return 0;
    // Har spillet fått nye prestasjoner, og du har klart en av dem, mangler navnet. Da hentes navnene med en gang, høyst én gang i døgnet.
    if(!navn&&alderNaa(g.st||0,nå)>864e5&&prListe(r.p,2).some(q=>!g.s.some(k=>k[0]===q[0]))){navn=true;try{r=await spør()}catch{navn=false}if(runde!==prRunde)return 0}
    prFeil={};if(r.ingen||r.nekt){PR[id]={...g,t:nå,t0:g?.t0||g?.t,ingen:r.ingen&&!g?.s?.length&&!g?.tall?.length?1:undefined,nekt:r.nekt?1:undefined,p:g?.p||[],s:g?.s||[],n:g?.n||[],tall:g?.tall||[],h:g?.h||[]};prSkriv();return 0}
    // Det Steam ikke svarte på, eller ikke har med lenger, beholdes slik det var.
    const med=(ny,gml=[])=>{const K=new Set(ny.map(q=>q[0]));return[...ny,...gml.filter(q=>!K.has(q[0]))]},p=med(prListe(r.p,2),g?.p),tall=med(prListe(r.t,2),g?.tall),før=new Set((g?.p||[]).map(q=>q[0])),gml=Object.fromEntries(g?.tall||[]),endret=g?.tall?.length&&tall.some(([k,v])=>gml[k]!==v);
    PR[id]={t:nå,st:navn?nå:g.st,p,s:navn?med(prListe(r.s,5),g?.s?.filter(q=>p.some(k=>k[0]===q[0]))):g.s,n:navn?med(prListe(r.n,2),g?.n):g.n,tall,h:endret?[...g.h,[nå,Object.fromEntries(tall.filter(([k,v])=>gml[k]!==v&&k in gml).map(([k])=>[k,gml[k]]))]].slice(-2000):g?.h||[]};prSkriv();return g?p.filter(q=>!før.has(q[0])).length:0}
  catch(e){if(/BUSY/.test(e.message))return 0;if(runde===prRunde)prFeil={id,hva:/STEAM: (\w+)/.exec(e.message)?.[1]||'svar'};return 0}
}).then(n=>{prVei.delete(id);if(page==='spill'&&sideNavn||page==='okt')soft();return n}));
// Til stripene i Library: {appid: [klart, i alt]} for alle Steam-spillene i ett kall, høyst én gang om dagen.
let prSumt={},prSumT=0,prSumSist=0;const prPar=v=>Array.isArray(v)&&v.every(Number.isSafeInteger)&&v[0]>=0&&v[1]>0&&v[0]<=v[1];
function prSum(A){
  if(!own||demo)return;if(!PR)return void prLes();const nå=Date.now(),I=[...new Set(A.map(prId).filter(id=>/^\d{1,10}$/.test(id)))];if(!prPaa||!I.length||playing()||alderNaa(prSumT,nå)<864e5||alderNaa(prSumSist,nå)<36e5)return;prSumSist=nå;const runde=prRunde;
  desk.fs.readFile('steamprsum:'+I.join(),'utf8').then(t=>{if(runde!==prRunde)return;const r=JSON.parse(t);for(const[id,v]of Object.entries(r))if(prPar(v)){const g=prSumt[id];prSumt[id]=[Math.min(v[1],Math.max(v[0],g?.[0]||0)),v[1]]}prSumT=nå;prSkriv();soft()}).catch(()=>{});
}
// Det som er hentet for akkurat det spillet, er nyere enn det felles kallet.
const prFremd=x=>{const id=prId(x),g=id&&PR?.[id];return prHar(g)?[prAntall(g),g.s.length]:id&&has(prSumt,id)?prSumt[id]:null};
// Siden for et spill er åpnet. Det som er hentet siste døgn, hentes ikke på nytt. Uten svar prøver vi ikke igjen før det har gått en stund.
function prSe(x){
  if(!own||demo)return null;if(!PR){prLes();return null}const id=prId(x),g=id&&PR[id];if(!id)return null;const gammel=alderNaa(g?.t||0)>(g?.ingen?30:g?.nekt?7:1)*864e5;
  if(prPaa&&gammel&&!playing()&&alderNaa(PRTID.get(id)||0)>6e5){PRTID.set(id,Date.now());prHent(id)}return g||null;
}
// Noen sekunder etter at spillet er lukket, så siden for det stemmer når du åpner den. Så en gang til etter trekvart minutt, for det siste du klarte kan komme litt sent fram til Steam, og etter fem minutter hvis ingenting var nytt.
const PRETTER=[4e3,45e3,3e5];
function prEtter(e,nå){
  if(!prPaa||!PR)return;const i=e.pr||0,id=prId(medNavn(e.n));if(!id||i>2||nå-e.lukket<PRETTER[i])return;
  e.pr=i+1;if(i===2&&e.prNy)return;prHent(id).then(k=>{if(k)e.prNy=true});
}
const prHar=g=>!!g&&!g.ingen&&g.s.length>0,prAntall=g=>{const K=prKlar(g);return g.s.filter(q=>K.has(q[0])).length},prKlar=g=>new Map(g.p);
// Klart, det nyeste først. Uten dato sist.
const prFaatt=g=>{const K=prKlar(g);return g.s.filter(q=>K.has(q[0])).map(q=>({id:q[0],n:q[1]||q[0],d:q[2],i:q[4],t:K.get(q[0])*1e3})).sort((a,b)=>b.t-a.t)},prIgjen=g=>{const K=prKlar(g);return g.s.filter(q=>!K.has(q[0])).map(q=>({id:q[0],n:q[3]?'Hidden achievement':q[1]||q[0],d:q[3]?'':q[2],i:q[3]?'':q[4],t:0,igjen:true,skjult:!!q[3]}))};
const prIkon=o=>`<i class="pri${o.igjen?' gra':''}"${o.i?` data-pri="${esc(o.i)}"`:''}>${ic('trophy')}</i>`;
const prNaar=t=>t?fmt(t,{...SH,...(new Date(t).getFullYear()===new Date().getFullYear()?{}:{year:'numeric'})}):'Date unknown',prTimer=(x,t)=>t?sbTimer({n:x.n,t}):'';
function prRader(x,g){
  const q=prSok.trim().toLowerCase(),K=moPare(SBV,prFaatt(g)),A=(prVis==='klart'?prFaatt(g):prIgjen(g)).filter(o=>!q||(o.n+' '+o.d).toLowerCase().includes(q)),L=prAlle||q?A:A.slice(0,24);
  if(!A.length)return`<p class="m prtom">${q?'No achievement matches that.':prVis==='klart'?`None yet. ${nf(g.s.length)} to find.`:'You have them all.'}</p>`;
  const rad=o=>{const b=K.get(o.id);return`<div data-prid="${esc(o.id)}">${prIkon(o)}<div><b class="el">${esc(o.n)}</b><span class="m el"${o.d?` title="${esc(o.d)}"`:''}>${esc(o.d)}</span></div>${b?`<button class="sbk" data-do="sbapne" data-id="${b.id}" data-sb="${b.id}" aria-label="The picture you took then"><i>${ic('image')}</i></button>`:''}${o.t&&pviOpptak(x,o.t)?`<button class="bt ikon uten pvsp" data-do="pvispill" data-id="${esc(pviId(x,o))}" aria-label="Watch it" title="Watch it">${ic('play')}</button>`:''}${o.igjen?'':(til=>`${til||'<span class="m">'}${prNaar(o.t)}<br>${prTimer(x,o.t)}${til?'</button>':'</span>'}`)(o.t?ptTil(o.t):'')}</div>`};
  // Det du har, står måned for måned. Et søk, og det som er igjen, er én liste.
  if(prVis==='klart'&&!q)return prMaaneder(x,A,rad);
  return`<div class="prl">${L.map(rad).join('')}</div>${L.length<A.length?`<button class="bt" data-do="pralle">Show all ${nf(A.length)}</button>`:''}`;
}
// Siden åpnes på nytt. Kommer du fra et treff i søket, åpnes fanen med det treffet.
const prNull=()=>{ptValgt='';ptAlle=false;prVis=prGaa?.igjen?'igjen':'klart';prSok=prGaa?.n||'';prAlle=false;if(prGaa)sgFane='prest';prGaa=null};
// Et navn som bare er en kode, sier ingenting. Da vises ikke tallet.
const prTallene=g=>{const N=new Map(g.n);return g.tall.map(([k,v])=>({k,v,n:has(STTNAVN,k)?STTNAVN[k]:(N.get(k)||'').trim()})).filter(o=>o.n&&o.n!==o.k&&/[a-z]/i.test(o.n)&&!/^\w*_\w*$/.test(o.n))};
function prFane(x,g){
  const F=prFaatt(g),D=F.filter(o=>o.t).reverse(),n=Math.min(6,D.length),V=Array.from({length:n},(_,i)=>D[n<2?0:Math.round(i*(D.length-1)/(n-1))]),alt=F.length===g.s.length,m=x.min>=1?` in ${tt(x.min)}`:'',T=prTallene(g).length;
  // Avstanden mellom punktene følger timene, men aldri så tett at tekstene går i hverandre.
  const S0=maalteOkter().filter(s=>s.n===(x.m||x.n)),T0=V.map(o=>add(S0.filter(s=>s.s<o.t).map(s=>s.m))),bredde=V.map((_,i)=>i<n-1?Math.max(1,T0[i+1]-T0[i]):alt?0:Math.max(1,(T0[i]||1)/4)),kol=bredde.map(v=>v?`minmax(72px,${Math.round(v)}fr)`:'44px').join(' ')+(alt?'':' 52px');
  const reise=n?`<div class="prr" style="--k:${kol}">${V.map((o,i)=>`<div data-tip="${esc(o.n)}\n${prNaar(o.t)}">${prIkon(o)}<span class="m">${prTimer(x,o.t).replace(/ in.*$/,'')||prNaar(o.t)}</span></div>`).join('')}${alt?'':`<div class="ute"><i class="pri">${ic('flag')}</i><span class="m">All ${nf(g.s.length)}</span></div>`}</div>`:'';
  return`<section>${hdr('Your journey',`${nf(F.length)} of ${fl(g.s.length,'achievement')}${m}`,`<div class="ctl prv"><label class="sfl">${ic('search')}<input class="in" type="search" id="prq" placeholder="Find an achievement" aria-label="Find an achievement" value="${esc(prSok)}" autocomplete="off"></label><div class="ss" role="group" aria-label="Achievements"><button data-do="prdel" data-id="klart" aria-pressed="${prVis==='klart'}">Got</button><button data-do="prdel" data-id="igjen" aria-pressed="${prVis!=='klart'}">Left, ${nf(g.s.length-F.length)}</button></div></div>`)}${reise}<div id="prl">${prRader(x,g)}</div></section>`+
    (T?prTallfelt(g):`<section class="m prtom">Updated ${prSist(g.t)}</section>`);
}
const prSist=t=>`${sbDag(t)} at ${sbKlokke(t)}`;
// Små merker på kurven i ukene du fikk noe. Peking viser hva.
function prMerker(B,y,x){
  const g=PR&&prId(medNavn(sideNavn))&&PR[prId(medNavn(sideNavn))];if(!prHar(g))return'';const F=prFaatt(g).filter(o=>o.t);
  return B.map((o,i)=>{const f=+dayAt(o.a),t=+dayAt(o.b-1),L=F.filter(q=>q.t>=f&&q.t<t);return L.length&&o.m>=1?`<button class="prm" data-do="sguke" data-id="${o.a}" style="left:${x(i)}%;top:${y(o.m)}%" aria-label="${fl(L.length,'achievement')}" data-tip="${esc(L.slice(0,6).map(q=>q.n).join('\n')+(L.length>6?`\nand ${L.length-6} more`:''))}">${L.length>1?L.length:''}</button>`:''}).join('');
}
// Hva fanen viser. Ingen fane når spillet ikke er fra Steam eller ikke har noe, og ingen beskjed om at noe mangler.
// Første gang et spill hentes, holdes plassen til fanen av mens svaret er på vei, så About ikke flytter seg. Tallet er som regel kjent fra Library (prSum), og er spillet ikke med der, har det ingen prestasjoner.
function prStand(x){
  const g=prSe(x),id=prId(x);if(!own||demo||!PR||!id)return null;const hva=prPaa&&prFeil.id===id&&prFeil.hva,nekt=prPaa&&g?.nekt;
  if(prHar(g))return{m:'har',g,why:hva||(nekt?'nekt':'')};if(g&&prTallene(g).length)return{m:'tall',g,why:hva};if(!prPaa)return harNokkel&&!store.prnei?{m:'av'}:null;if(nekt)return{m:Object.values(PR).some(o=>!o.nekt&&!o.ingen)?'uten':'nekt'};if(hva)return{m:'stopp',why:hva};
  return!g&&(sgFane==='prest'||prVei.has(id)&&(!prSumT||has(prSumt,id)))?{m:'henter',n:prSumt[id]}:null;
}
const prBoks=(i,t,u,k)=>`<section class="prb"><i class="pri gra">${ic(i)}</i><div><h2>${t}</h2><p class="m">${u}</p></div><div class="ctl">${k}</div></section>`,PRIGJEN='<button class="bt" data-do="prigjen">Try again</button>',PRSETT='<a class="bt" href="#innstillinger" data-del="Games">Open Settings</a>',prNokkel=f=>['nokkel','mangler'].includes(f);
function prInnhold(x,o){
  if(!o)return'';if(o.m==='av')return prBoks('trophy','See your achievements here','MAYA asks Steam with your own key after you play, and saves the dates on this PC. Your account ID is stored encrypted here and sent only to Steam.','<button class="bt" data-do="prnei">No thanks</button><button class="bt bk" data-do="prpaa">Get them from Steam</button>');
  if(o.m==='henter')return`<section><p class="m">Getting your achievements from Steam</p><div class="prl prh">${'<div><i class="pri gra"></i><div><i></i><i></i></div></div>'.repeat(4)}</div></section>`;
  if(o.m==='uten')return prBoks('trophy','Nothing from Steam','Steam has nothing on this game for your account.',PRIGJEN);
  if(o.m==='nekt')return prBoks('lock','Your Steam profile hides your games','Set Game details to Public on Steam, and MAYA can read them.',`<button class="bt" data-do="prsynlig">Open Steam settings</button>${PRIGJEN}`);
  if(o.m==='stopp')return prNokkel(o.why)?prBoks('lock','Your Steam key doesn’t work any more','Put in a new one in Settings, and MAYA can get your achievements.',PRSETT):o.why==='konto'?prBoks('lock','Which Steam account is yours?','MAYA can’t read the one it stored on this PC. Choose it again.','<button class="bt bk" data-do="prpaa">Get them from Steam</button>'):prBoks('trophy','Couldn’t get your achievements','Steam didn’t answer. MAYA tries again after your next session.',PRIGJEN);
  const f=o.why,rad=f?`<section class="srad prf"><div>${f==='nekt'?'Your Steam profile hides your games now.':prNokkel(f)?'Your Steam key doesn’t work any more.':f==='konto'?'MAYA can’t read the account it stored on this PC.':'Steam didn’t answer.'} This is from ${prSist(o.g.t0||o.g.t)}.</div>${prNokkel(f)?PRSETT:f==='konto'?'<button class="bt" data-do="prpaa">Choose it again</button>':PRIGJEN}</section>`:'';
  return rad+(o.m==='tall'?prTallfelt(o.g):prFane(x,o.g));
}
const prValg=(row,sw)=>{if(!PR)prLes();return row('Achievements from Steam','After you play, MAYA asks Steam for your achievements and the game’s own numbers. Your account ID is stored encrypted on this PC and sent only to Steam',sw('prpaa',prPaa),'prpaa')};
// Kontoen kan være en annen enn sist, så det som lå der, tømmes og hentes på nytt.
async function prSlaaPaa(v=''){
  try{const r=JSON.parse(await desk.fs.readFile('steamkonto:'+v,'utf8'));if(r.velg){box('Which account is yours?',`<p class="m">Found on this PC.</p>${r.velg.map((n,i)=>`<button class="bt" data-do="prkonto" data-id="${i}">${esc(n)}</button>`).join('')}`);return draw()}
    $('dlg').open&&$('dlg').close();prPaa=true;dekSteam(true);await prNullstill().catch(()=>{});draw();say('Your achievements show up on the page for each Steam game.')}
  catch(e){prPaa=false;draw();say(/STEAM: konto/.test(e.message)?'Couldn’t find a Steam account on this PC.':steamFeil(e))}
}
document.addEventListener('change',e=>{if(e.target.id!=='prpaa')return;if(e.target.checked)return prSlaaPaa();desk.fs.writeFile('steamauto:','','utf8').then(()=>{prPaa=false;dekSteam(false);draw();say('MAYA no longer asks Steam for achievements. The ones you have stay here.')},x=>{draw();say('Couldn’t turn it off: '+grunn(x))})});
document.addEventListener('input',e=>{if(e.target.id!=='prq')return;prSok=e.target.value;const x=medNavn(sideNavn),g=prStand(x)?.g;if(g&&$('prl')){$('prl').innerHTML=prRader(x,g);prIkoner();settSkjerm()}});
// Søket øverst: det du har klart først. Et skjult spill og en skjult prestasjon kommer aldri fram.
function prTreff(m){
  if(!PR)return[];const S=nSkjult(),B=prSpill(bibliotek()),R=[];for(const id in PR){const g=PR[id];if(!prHar(g))continue;const x=B.get(id);if(!x||S(x.n)||S(x.m||x.n))continue;for(const o of[...prFaatt(g),...prIgjen(g).filter(o=>!o.skjult)])if(m(o.n))R.push([o.igjen?1:0,-o.t,x,o])}
  return R.sort((a,b)=>a[0]-b[0]||a[1]-b[1]).slice(0,sokN(3)).map(([,,x,o])=>[ic('trophy'),o.n,`${x.n}, ${o.igjen?'not yet':prNaar(o.t)}`,()=>{const h=sideAdr(sideFor(x));prGaa=o;if(location.hash===h){sgNull();draw()}else location.hash=h}]);
}
// Ikonene hentes når de trengs, seks om gangen, og huskes av hovedprogrammet. PRI={adressen: ferdig Image}, og null når det er på vei eller ikke finnes.
let prJobb=0,PRKO=[];const PRIKSAMT=6;
function prIkoner(){
  const E=[...document.querySelectorAll('.pri[data-pri]')];for(const e of E)if(PRI.get(e.dataset.pri))prFyll(e);const U=E.map(e=>e.dataset.pri);if(U.some(prUlest))prLager(U).then(()=>prVarm(U,true));else prVarm(U,true);
}
// Alt som ligger på PC-en, leses i samme slengen, også mens et spill er foran. PRLEST er det som er spurt om, og prMinne hvor mye som holdes klart i minnet.
const PRLEST=new Set,PRTAK=25e6,prHash=u=>/\/([0-9a-f]{40})\.jpg$/.exec(u||'')?.[1],prUlest=u=>!PRI.get(u)&&!PRLEST.has(u)&&!!prHash(u);let prMinne=0;
async function prLager(U,tak=Infinity){
  U=[...new Set(U)].filter(prUlest);
  for(let i=0;i<U.length&&prMinne<tak;i+=250){
    const D=U.slice(i,i+250).filter(prUlest);if(!D.length)continue;for(const u of D)PRLEST.add(u);let r;try{r=JSON.parse(await desk.fs.readFile('prlager:'+D.map(prHash).join(),'utf8'))}catch{return}
    if(!prObj(r))return;for(const u of D){const src=r[prHash(u)];if(typeof src==='string'&&!PRI.get(u)){PRI.set(u,{src});prMinne+=src.length}}
    for(const e of document.querySelectorAll('.pri[data-pri]'))if(PRI.get(e.dataset.pri))prFyll(e);
  }
}
// Ikonene til det du har klart, spillet med den nyeste først.
const prNyest=o=>o.p.reduce((a,q)=>Math.max(a,+q[1]||0),0),prKlarte=(P=Object.values(PR||{}))=>P.filter(o=>o.s?.length).sort((a,b)=>prNyest(b)-prNyest(a)).flatMap(o=>{const K=new Set(o.p.map(q=>q[0]));return o.s.filter(q=>K.has(q[0])).map(q=>q[4]).filter(Boolean)});
// Det som er på skjermen, går foran det som bare gjøres klart.
function prVarm(U,foran=false){U=[...new Set(U)].filter(u=>u&&!PRI.has(u));if(!U.length&&!PRKO.length)return;PRKO=foran?[...U,...PRKO.filter(u=>!U.includes(u))]:[...PRKO,...U.filter(u=>!PRKO.includes(u))];prIkonNeste()}
function prIkonNeste(){
  while(prJobb<PRIKSAMT&&PRKO.length&&!playing()){const u=PRKO.shift();if(PRI.has(u))continue;PRI.set(u,null);prJobb++;
    (async()=>{const b=await desk.fs.readFile('prikon:'+u,'utf8');if(!b)return;const i=new Image;i.src=b;await i.decode().catch(()=>{});PRI.set(u,i);for(const e of document.querySelectorAll('.pri[data-pri]'))if(e.dataset.pri===u)prFyll(e)})().catch(e=>{if(/BUSY/.test(e?.message))PRI.delete(u)}).finally(()=>{prJobb--;prIkonNeste()})}
}
const prFyll=e=>{const i=new Image;i.alt='';i.decoding='sync';i.src=PRI.get(e.dataset.pri).src;e.replaceChildren(i);delete e.dataset.pri};
// Er et svar på vei når alt tømmes, kastes det.
const prNullstill=()=>{prRunde++;prSpar=false;prLeser=false;PR={};prFeil={};prSumt={};prSumT=0;prSumSist=0;PRTID.clear();return slettFerdig(prSkriv)};
// Tømmer en egen fil. Er den låst, prøves det tre ganger til med en gang, og så hvert halve minutt så lenge MAYA er åpen. Kaster når den ikke er tømt ennå.
const slettFerdig=async skriv=>{let e=await skriv();for(let i=0;e&&i<3;i++){await new Promise(r=>setTimeout(r,250));e=await skriv()}if(e){const igjen=()=>setTimeout(async()=>{if(await skriv())igjen()},3e4);igjen();throw e}};
const PRDO={prigjen:()=>{if(playing())return say('MAYA asks Steam again when you have closed the game.');const x=medNavn(sideNavn),id=x&&prId(x);if(!id)return;prFeil={};if(PR[id]?.nekt){PR[id].t0||delete PR[id]}prHent(id).then(()=>prFeil.id===id||PR[id]?.nekt?say('Still no luck. Steam gave the same answer.'):0);draw()},prsynlig:()=>launch({n:'Steam',u:'https://steamcommunity.com/my/edit/settings'}),prdel:k=>{prVis=k;prAlle=false;draw()},pralle:()=>{prAlle=true;draw()},prpaa:()=>prSlaaPaa(),prkonto:i=>prSlaaPaa(i),prnei:()=>{store.prnei=true;sgFane='';undone=()=>delete store.prnei;save();draw();say('You can still turn it on in Settings.',true)}};
