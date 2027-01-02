/* Gacha-spillene MAYA kjenner, med energien og tidene deres. Regelen fra Mathias 29.12.2026: «Husk at alle gachaene skal stille seg selv». Et nytt spill får reset her, og MAYA spør aldri om den. Alt kan likevel rettes i Settings. Settes inn foran start.js av build.py. */
// [navn, [energi, tak, minutter per poeng] eller null, når en ny dag begynner i minutter etter midnatt UTC (null = ukjent, [tidssone, minutter] = følger klokken der), ukedagen en ny uke begynner (0 = mandag, null = ukjent), andre navn, energi som fylles helt opp når en ny dag begynner: [[navn, antall]]].
// Europa-serveren begynner dagen 03.00 UTC hele året, for serverne følger ikke sommertid.
// Neverness to Everness: 05 på serveren i Europa, som også står fast på UTC+1. Det er 04.00 UTC hele året, altså 05 norsk tid om vinteren og 06 om sommeren. Opptaket fra 29.12.2026 viste 04 UTC, og Dexerto skrev «5 AM BST and 6 AM CEST» i mai 2026.
const GSPILL=[
  ['Genshin Impact',['Original Resin',200,8],180,0],['Honkai: Star Rail',['Trailblaze Power',300,6],180,0],['Zenless Zone Zero',['Battery Charge',240,6],180,0],['Wuthering Waves',['Waveplates',240,6],180,0],
  ['Brown Dust 2',null,0,0,[],[['Cooked Rice',90],['Torch',60]]],['AFK Journey',['AFK rewards',12,60],0,null],
  ['Neverness to Everness',['Stamina',360,6],240,0,['Neverness','NTE','HTGame']],
  // Resten: to kilder eller flere er enige om tiden (tabellen til Game Time Master på GitHub og GachaList 29.12.2026, og guider for de fleste). Uken står bare der en kilde sier dagen.
  ['Honkai Impact 3rd',null,180,0],['Duet Night Abyss',null,240,0],['Epic Seven',null,180,null],['Punishing: Gray Raven',null,300,0],['Infinity Nikki',['Vital Energy',350,5],120,null],['Path to Nowhere',null,180,null],['Silver Palace',['Vitality',240,6],180,0],
  // Én tid for hele verden, eller Europa sammen med Amerika.
  ['Arknights: Endfield',['Sanity',null,7.2],540,0,['Endfield']],['Arknights',null,660,0],['NIKKE',null,1200,1,['Goddess of Victory: NIKKE']],// Spillet skriver selv 04.00 (UTC+9). GachaList sier det samme.
  ['StarSavior',['Willpower',240,6],1140,0],['Reverse: 1999',null,600,null],['Blue Archive',['AP',null,6],1140,0],['Limbus Company',null,1260,null],['Stella Sora',['Vigor',240,6],1200,null],['Heaven Burns Red',null,420,null],['Morimens',null,60,null],['The Seven Deadly Sins: Origin',null,420,0],['Chaos Zero Nightmare',['Aether',240,6],1080,null],
  ['Umamusume: Pretty Derby',['TP',100,10],900,null,['UmamusumePrettyDerby','Umamusume']],['Girls’ Frontline 2: Exilium',null,540,null,['Girls Frontline 2 Exilium','GF2_Exilium']],['Persona5: The Phantom X',['Stamina',240,6],1200,0,['P5X']],['Snowbreak: Containment Zone',null,1200,null,['SNOWBREAK']],['Azur Lane',null,420,null],['Aether Gazer',null,720,null],['CookieRun: Kingdom',null,900,null],['Dragon Ball Z Dokkan Battle',null,0,null],['RAID: Shadow Legends',null,0,null],
  // Følger klokken i New York, som skifter til sommertid to uker før Norge.
  ['Tower of Fantasy',['Vitality',180,8],['America/New_York',300],0],
  // Midnatt på serveren i Europa, som følger norsk tid. Derfor sa kildene både 22 og 23 UTC.
  ['Summoners War',null,['Europe/Berlin',0],null],
  // Ingen sikker kilde for Europa. Da vises ingen tid, og ingen blir spurt.
  ['Etheria: Restart',null,null,null],['Ark ReCode',null,null,null]];
// Når en ny dag begynner, i minutter etter midnatt UTC akkurat nå. [tidssone, minutter etter midnatt der] følger sommertiden på stedet.
const gsNyDag=(v,t=Date.now())=>{if(!Array.isArray(v))return v??null;const[h,m]=new Intl.DateTimeFormat('en-GB',{timeZone:v[0],hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(t).split(':').map(Number),u=new Date(t);return((u.getUTCHours()*60+u.getUTCMinutes()-h*60-m+v[1])%1440+1440)%1440};
const GSNAVN=new Map(GSPILL.flatMap(g=>[g[0],...(g[4]||[])].map(n=>[likt(n),g])));
// Flere som er gacha, uten tall. Navnene uten mellomrom og tegn. Det første passer hele navnet, også med litt etter, som «Honkai: Star Rail Global».
const GACHASPILL=['genshinimpact','honkaistarrail','zenlesszonezero','honkaiimpact3','wutheringwaves','punishinggrayraven','arknights','nevernesstoeverness','toweroffantasy','browndust','afkjourney','infinitynikki','reverse1999','bluearchive','goddessofvictorynikke','azurlane','azurpromilia','fategrandorder','umamusume','limbuscompany','pathtonowhere','snowbreakcontainmentzone','girlsfrontline','chaoszeronightmare','stellasora','persona5thephantomx','dragonballzdokkanbattle','sevenknightsrebirth','summonerswar','cookierunkingdom','epicseven','blackbeacon','etheriarestart','ananta','strinova','aethergazer','eversoul','outerplane','raidshadowlegends','mementomori','counterside','lostsword','silverpalace'];
// Har du gitt et spill det rette navnet selv, er det navnet som kjennes igjen.
const gachaInfo=n=>{const m=navnEkte(n);return gsFinn(n)||(m!==n?gsFinn(m):null)},gsFinn=n=>{const l=likt(n);return GSNAVN.get(l)||[...GSNAVN].filter(([k])=>k.length>9&&l.startsWith(k)&&k!=='arknights').sort((a,b)=>b[0].length-a[0].length)[0]?.[1]||null};
// Er de to navnene det samme spillet? Leseren kaller Neverness to Everness det, også når det heter NTE på PC-en.
const gsSamme=(a,b)=>{if(likt(a)===likt(b))return true;const g=gachaInfo(a);return!!g&&g===gachaInfo(b)};
// Navnet spillet har hos deg.
const gsNavn=n=>has(store.apps,n)?n:Object.keys(store.apps).find(m=>store.apps[m]?.c==='Spill'&&gsSamme(m,n))||n;
const erGacha=n=>{const l=likt(navnEkte(n));return!!l&&(!!gachaInfo(n)||GACHASPILL.some(g=>l.startsWith(g))||Object.hasOwn(INLISTE,l)&&!!INLISTE[l]?.includes('g'))};
// Dager der spillet selv fyller energien fortere enn vanlig, med ukjent fart. Da er tiden til fullt omtrentlig. Endfield: Weekly Travelogue i 2.0.
const GSCA=[['Arknights: Endfield','2027-01-11','2027-02-22']],gsCa=n=>{const g=gachaInfo(n)?.[0],d=key(Date.now());return GSCA.some(([m,a,b])=>m===g&&d>=a&&d<=b)};
// De fire første spillene har én server per del av verden.
const GSERVER=[[180,'Europe'],[540,'America'],[1200,'Asia']],GSFIRE=GSPILL.slice(0,4).map(g=>g[0]);
