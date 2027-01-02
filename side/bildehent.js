/* Bildene i Library: settes på plass etter hvert som de kommer, og hentes på forhånd så de ligger på PC-en. Settes inn foran start.js av build.py. */
// Et bilde som blir ferdig, bytter ut ikonet der det står, uten at siden tegnes på nytt. Ellers måtte alle vente på det siste.
let bhT=0;const bhNytt=()=>{bhT||=setTimeout(()=>{bhT=0;bhFyll()},120)};
function bhFyll(){
  if(document.hidden)return;for(const e of document.querySelectorAll('#view .spk .bi.uten')){const k=e.closest('.spk'),x=VIST.get(k.dataset.spill);if(!x)continue;const staa=k.classList.contains('os');if(!(staa?staaBilde(x):spillBilde(x)))continue;
    const n=document.createElement('span');n.className=glRolig()?'bi':'bi bhinn';n.dataset[staa?'stp':'pic']=x.id;e.replaceWith(n);settBilder(n.parentElement)}
}
// Et spill MAYA ikke kjenner fra Steam, for eksempel et fra Epic, kan likevel ha bilde i butikken der. Navnet slås opp én gang, og bare et helt likt navn godtas.
// BNAVN={navn: [id eller '', når]}. Fantes det ikke, spørres det igjen etter en måned. Har du valgt bilde selv, gjelder det.
// Butikken viser ikke spill som er tatt ut av salg eller har fått nytt navn når man søker, men bildene finnes fortsatt under id-en. De vanligste står her. Sjekket mot Steam 28.12.2026.
const BNFAST=Object.fromEntries(Object.entries({'Rocket League':'252950','Zenless Zone Zero':'4162040','Honkai Impact 3rd':'1671200','Grand Theft Auto V':'271590','Grand Theft Auto V Legacy':'271590','GTA V':'271590','GTA V Legacy':'271590','Football Manager 2019':'872790','Football Manager 2020':'1100600','Football Manager 2021':'1263850','Football Manager 2022':'1569040','Football Manager 2023':'1904540','Football Manager 2024':'2252570','Football Manager 26':'3551340','Football Manager 2026':'3551340','Counter-Strike: Global Offensive':'730','CS2':'730','Payday 2':'218620','Payday 3':'1272080','PUBG':'578080','PLAYERUNKNOWN’S BATTLEGROUNDS':'578080','Rainbow Six Siege':'359550','Tom Clancy’s Rainbow Six Siege':'359550','The Witcher 3: Wild Hunt':'292030','The Witcher 3':'292030','Apex Legends':'1172470','Call of Duty':'1938090','Marvel Rivals':'2767030','MarvelRivals':'2767030','Sekiro':'814380','Dark Souls III':'374320','Skyrim Special Edition':'489830','EA SPORTS FC 24':'2195250','EA SPORTS FIFA 23':'1811260','F1 Manager 2023':'2287220','Rec Room':'471710','The Crew':'241560','Battlefield: Bad Company 2':'24960','MapleStory 2':'560380','Robocraft':'301520','Heroes & Generals':'227940','Ring of Elysium':'755790','Age of Empires II (2013)':'221380','Age of Empires III (2007)':'105450','Fall Guys':'1097150','Steel Ocean':'390670','Business Tour - Online Multiplayer Board Game':'397900','Overwatch 2':'2357570','F1 23':'2108330','Tap Adventure: Time Travel':'596650','Horizon Zero Dawn':'1151640'}).map(([n,id])=>[likt(n),id])),BNAVN=new Map;let bnLest=false;
// Navnene som ikke ble funnet av det gamle søket, prøves på nytt av det nye.
function bnLes(){if(bnLest)return;bnLest=true;try{const ny=localStorage.getItem('altmulig-bildenavn2');for(const[n,v]of JSON.parse(ny||localStorage.getItem('altmulig-bildenavn')))if(/^\d{0,10}$/.test(v[0])&&(ny||v[0]))BNAVN.set(n,v);let bort=false;for(const n of[...BNAVN.keys()])if(nettSp(n))bort=BNAVN.delete(n);if(bort)bnHusk()}catch{}}
const bnHusk=()=>{try{localStorage.setItem('altmulig-bildenavn2',JSON.stringify([...BNAVN].slice(-3e3)))}catch{}};
// ['', når, 1] er «Not this game»: navnet er likt, men spillet er et annet. Det spørres aldri igjen, og det glemmes ikke når lista over spill du eier, gjør det.
const bnNei=n=>{bnLes();return BNAVN.get(n)?.[2]===1};
function bnGlem(){bnLes();for(const[n,v]of BNAVN)if(v[2]!==1)BNAVN.delete(n);if(BNAVN.size)bnHusk()}
// Funnet bare på navnet, ikke i en butikk på PC-en eller i listen over kjente spill.
const bnGjett=x=>{if(!own||x.sa||steamPaa(x)||bidAv(x.m).some(i=>i.startsWith('Steam:')))return'';const id=bildeSteam(x)?.id;return id&&id===BNAVN.get(x.n)?.[0]&&!navnene(x).some(n=>has(BNFAST,n))?id:''};
function bildeSteam(x){if(nettSp(x.n)&&!x.sa)return;const s=steamPaa(x);if(s||!own||x.sa)return s;const h=[...bidAv(x.m),...x.k.filter(e=>e.b==='Steam').map(bibId)].find(i=>/^Steam:\d{1,10}$/.test(i));if(h)return{id:h.slice(6)};bnLes();const id=navnene(x).map(n=>has(BNFAST,n)?BNFAST[n]:'').find(Boolean)||BNAVN.get(x.n)?.[0]||ktSteam(x.n);return id?{id}:undefined}
// Svarer nettet ikke, prøves det spillet igjen om en halvtime. Tre feil på rad betyr at nettet er borte, og da venter alle. Bildene av spill MAYA kjenner, hentes likevel.
const BNFEIL=new Map;let bnTell=0,bnVent=0,bnRad=0;
async function bnFinn(x){
  if(nettSp(x.n)||has(BUTIKKB,x.n)||bnNei(x.n)||bildeSteam(x)||x.sa||egetBilde(x)||bnTell>=4||iVente(bnVent,18e5)||playing())return;const f=BNAVN.get(x.n);if(f&&alderNaa(f[1])<(f[0]?30:3)*864e5||alderNaa(BNFEIL.get(x.n))<18e5)return;bnTell++;
  const id=await bnSpor(x);if(id===null){if(++bnRad>=3){bnRad=0;bnVent=Date.now()+18e5}}else{bnRad=0;if(id)soft()}
}
// Svaret er id-en, tomt når spillet ikke finnes på Steam, eller null når nettet ikke svarte.
async function bnSpor(x){
  if(nettSp(x.n)||bnNei(x.n))return'';let id;try{id=await desk.fs.readFile('steamnavn:'+x.n,'utf8')}catch{BNFEIL.set(x.n,Date.now());return null}id=/^\d{1,10}$/.test(id)?id:'';BNFEIL.delete(x.n);BNAVN.set(x.n,[id,Date.now()]);bnHusk();return id}
// Også spill du bare følger og som ikke er ute, slås opp på navnet når de ikke har et nummer fra før.
// Hvert spill på Steam får bildene sine hentet én gang, noen om gangen, og aldri mens du spiller. De lagres av core.js.
let BHHAR=null,bhGang=false,bhVent=0;const BHFEIL=new Map,bhHusk=()=>{try{localStorage.setItem('altmulig-bildehent3',JSON.stringify([...BHHAR].slice(-5e3)))}catch{}};
async function forhent(){
  if(bhGang||!own||demo||!loaded||playing()||iVente(bhVent,6e5))return;if(!BHHAR){BHHAR=new Set;try{for(const k of JSON.parse(localStorage.getItem('altmulig-bildehent3')))BHHAR.add(String(k))}catch{}}
  hentEide();bhGang=true;bnTell=0;let n=0;
  try{for(const x of[...synlige(),...slippVises().map(slippSpill)]){await bnFinn(x);const id=(bildeSteam(x)||{}).id||x.sa;if(!id||!/^\d{1,10}$/.test(id)||BHHAR.has(id)||alderNaa(BHFEIL.get(id))<18e5)continue;if(playing())break;
    // Kommer ett bilde ikke, skal det ikke holde igjen de andre. Det prøves igjen om en halvtime.
    try{for(const s of['/staa','','/scene'])if(!await desk.fs.readFile(`steambilde:${id}${s}`))await desk.fs.readFile(`varebilde:${id}${s}`);BHHAR.add(id)}catch{BHFEIL.set(id,Date.now())}if(++n>=4)break}
    if(n)bhHusk();if(!n&&!bnTell)bhVent=Date.now()+6e5}catch(e){bhVent=Date.now()+3e5;if(n)bhHusk()}finally{bhGang=false}
}
// Et spill uten bilde i butikken viser et av dine egne fra spillmappen: en favoritt, ellers det nyeste. Aldri et bilde fra Windows eller Game Bar, for det kan vise hva som helst.
// Et spill fra Epic som ikke finnes på Steam, har bildet i katalogen til Epic på PC-en. Det brukes når Steam er spurt og ikke har det.
function epicBilde(x,slag=''){
  const e=own&&!demo&&x.k.find(e=>e.b==='Epic');if(!e)return null;bnLes();const f=BNAVN.get(x.n);return f&&!f[0]?bilde('epic:'+e.id+slag,()=>desk.fs.readFile('epicbilde:'+e.id+slag),1):null;
}
// Mange spill med egen launcher er mobilspill, og finnes i App Store når de verken er på Steam eller Epic. Spørres sist, og bare med navnet (program/src/appbilde.js).
const appMed=x=>{if(!own||demo||x.sa||!x.k.some(e=>!e.b)||nettSp(x.n)||hoyoId(x)||has(BUTIKKB,x.n)||bildeSteam(x))return false;bnLes();const f=BNAVN.get(x.n);return!!f&&!f[0]&&f[2]!==1};
const appBilde=(x,slag='')=>appMed(x)?bilde('app:'+likt(x.n)+slag,()=>desk.fs.readFile('appbilde:'+x.n+slag),1):null;
// League of Legends er ikke på Steam, men har reklamebildet sitt i butikken til Epic. Mathias valgte det foran bilder av én figur (30.12.2026). Adressen, og hvor midten er i det stående bildet, i prosent.
const BUTIKKB={'League of Legends':['offer/24b9b5e323bc40eea252a10cdd3b2f10/EGS_LeagueofLegends_RiotGames_S1_2560x1440-80471666c140f790f28dff68d72c384b',23]},butikkBilde=(x,staa)=>{if(!own||demo||x.sa||!has(BUTIKKB,x.n))return null;const[a,m]=BUTIKKB[x.n],k='epic:'+a+(staa?'|staa'+m:'');return bilde('app:'+k,()=>desk.fs.readFile('appbilde:'+k),1)};
// Er nettet tilbake, prøves alt som manglet med en gang, i stedet for om en halvtime.
addEventListener('online',()=>{
  if(!own||demo)return;BNFEIL.clear();BHFEIL.clear();bnVent=bnRad=bhVent=hoyoVent=0;for(const[k,i]of BIL)if(!i&&!BVENT.has(k)&&/^(steam|staa|vare|epic|app):/.test(k)){BIL.delete(k);BTOM.delete(k)}ikIgjen();soft();forhent();
});
let bhSB=null,bhEgne=new Map;
function bhSkjerm(x,stort){
  if(!SB){hentSkjerm(3e5);return null}if(bhSB!==SB){bhSB=SB;bhEgne=new Map;for(const b of sbListe().L)if(!b.sky&&!b.gjett&&b.k!=='Windows'&&b.k!=='Game Bar'){const f=bhEgne.get(b.n);if(!f||b.f&&!f.f)bhEgne.set(b.n,b)}}
  const b=bhEgne.get(x.n);return b?bilde((stort?'egetstort:':'egetlite:')+b.id,async()=>stort?(await skBilde(b)).toDataURL('image/jpeg',.86):desk.fs.readFile('litebilde:'+b.id)):null;
}
