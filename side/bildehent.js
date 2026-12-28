/* Bildene i Library: settes på plass etter hvert som de kommer, og hentes på forhånd så de ligger på PC-en. Settes inn foran start.js av build.py. */
// Et bilde som blir ferdig, bytter ut ikonet der det står, uten at siden tegnes på nytt. Ellers måtte alle vente på det siste.
let bhT=0;const bhNytt=()=>{bhT||=setTimeout(()=>{bhT=0;bhFyll()},120)};
function bhFyll(){
  if(document.hidden)return;for(const e of document.querySelectorAll('#view .spk .bi.uten')){const k=e.closest('.spk'),x=VIST.get(k.dataset.spill);if(!x)continue;const staa=k.classList.contains('os');if(!(staa?staaBilde(x):spillBilde(x)))continue;
    const n=document.createElement('span');n.className='bi bhinn';n.dataset[staa?'stp':'pic']=x.id;e.replaceWith(n);settBilder(n.parentElement)}
}
// Et spill MAYA ikke kjenner fra Steam, for eksempel et fra Epic, kan likevel ha bilde i butikken der. Navnet slås opp én gang, og bare et helt likt navn godtas.
// BNAVN={navn: [id eller '', når]}. Fantes det ikke, spørres det igjen etter en måned. Har du valgt bilde selv, gjelder det.
// Butikken viser ikke spill som er tatt ut av salg eller har fått nytt navn når man søker, men bildene finnes fortsatt under id-en. De vanligste står her. Sjekket mot Steam 28.12.2026.
const BNFAST=Object.fromEntries(Object.entries({'Rocket League':'252950','Zenless Zone Zero':'4162040','Honkai Impact 3rd':'1671200','Grand Theft Auto V':'271590','Grand Theft Auto V Legacy':'271590','GTA V':'271590','GTA V Legacy':'271590','Football Manager 2019':'872790','Football Manager 2020':'1100600','Football Manager 2021':'1263850','Football Manager 2022':'1569040','Football Manager 2023':'1904540','Football Manager 2024':'2252570','Football Manager 26':'3551340','Football Manager 2026':'3551340','Counter-Strike: Global Offensive':'730','CS2':'730','Payday 2':'218620','Payday 3':'1272080','PUBG':'578080','PLAYERUNKNOWN’S BATTLEGROUNDS':'578080','Rainbow Six Siege':'359550','Tom Clancy’s Rainbow Six Siege':'359550','The Witcher 3: Wild Hunt':'292030','The Witcher 3':'292030','Apex Legends':'1172470','Call of Duty':'1938090','Marvel Rivals':'2767030','MarvelRivals':'2767030','Sekiro':'814380','Dark Souls III':'374320','Skyrim Special Edition':'489830'}).map(([n,id])=>[likt(n),id])),BNAVN=new Map;let bnLest=false;
function bnLes(){if(bnLest)return;bnLest=true;try{for(const[n,v]of JSON.parse(localStorage.getItem('altmulig-bildenavn')))if(/^\d{0,10}$/.test(v[0]))BNAVN.set(n,v)}catch{}}
function bildeSteam(x){const s=steamPaa(x);if(s||!own||x.sa)return s;bnLes();const id=navnene(x).map(n=>has(BNFAST,n)?BNFAST[n]:'').find(Boolean)||BNAVN.get(x.n)?.[0];return id?{id}:undefined}
// Svarer butikken ikke, prøver vi navnene igjen om en halvtime. Bildene av spill MAYA kjenner, hentes likevel.
async function bnFinn(x){
  if(bildeSteam(x)||x.sa||egetBilde(x)||bnTell>=4||Date.now()<bnVent||playing())return;const f=BNAVN.get(x.n);if(f&&Date.now()-f[1]<(f[0]?30:3)*864e5)return;bnTell++;
  let id;try{id=await desk.fs.readFile('steamnavn:'+x.n,'utf8')}catch{bnVent=Date.now()+18e5;return}BNAVN.set(x.n,[/^\d{1,10}$/.test(id)?id:'',Date.now()]);try{localStorage.setItem('altmulig-bildenavn',JSON.stringify([...BNAVN].slice(-3e3)))}catch{}if(id)soft()}
let bnTell=0,bnVent=0;
// Hvert spill på Steam får bildene sine hentet én gang, noen om gangen, og aldri mens du spiller. De lagres av core.js.
let BHHAR=null,bhGang=false,bhVent=0;const BHFEIL=new Map,bhHusk=()=>{try{localStorage.setItem('altmulig-bildehent2',JSON.stringify([...BHHAR].slice(-5e3)))}catch{}};
async function forhent(){
  if(bhGang||!own||demo||!loaded||playing()||Date.now()<bhVent)return;if(!BHHAR){BHHAR=new Set;try{for(const k of JSON.parse(localStorage.getItem('altmulig-bildehent2')))BHHAR.add(String(k))}catch{}}
  hentEide();bhGang=true;bnTell=0;let n=0;
  try{for(const x of synlige()){await bnFinn(x);const id=(bildeSteam(x)||{}).id;if(!id||!/^\d{1,10}$/.test(id)||BHHAR.has(id)||Date.now()-BHFEIL.get(id)<18e5)continue;if(playing())break;
    // Kommer ett bilde ikke, skal det ikke holde igjen de andre. Det prøves igjen om en halvtime.
    try{for(const s of['/staa','','/scene'])if(!await desk.fs.readFile(`steambilde:${id}${s}`))await desk.fs.readFile(`varebilde:${id}${s}`);BHHAR.add(id)}catch{BHFEIL.set(id,Date.now())}if(++n>=4)break}
    if(n)bhHusk();if(!n&&!bnTell)bhVent=Date.now()+6e5}catch(e){bhVent=Date.now()+3e5;if(n)bhHusk()}finally{bhGang=false}
}
// Et spill uten bilde i butikken viser et av dine egne fra spillmappen: en favoritt, ellers det nyeste. Aldri et bilde fra Windows eller Game Bar, for det kan vise hva som helst.
let bhSB=null,bhEgne=new Map;
function bhSkjerm(x,stort){
  if(!SB){hentSkjerm(3e5);return null}if(bhSB!==SB){bhSB=SB;bhEgne=new Map;for(const b of sbListe().L)if(!b.sky&&!b.gjett&&b.k!=='Windows'&&b.k!=='Game Bar'){const f=bhEgne.get(b.n);if(!f||b.f&&!f.f)bhEgne.set(b.n,b)}}
  const b=bhEgne.get(x.n);return b?bilde((stort?'egetstort:':'egetlite:')+b.id,async()=>stort?(await skBilde(b)).toDataURL('image/jpeg',.86):desk.fs.readFile('litebilde:'+b.id)):null;
}
