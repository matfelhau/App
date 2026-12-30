/* Gacha-spillene MAYA kjenner, med energien og tidene deres. Tallene er fra guider, så alt kan rettes i Settings. Settes inn foran start.js av build.py. */
// [navn, [energi, tak, minutter per poeng] eller null, når en ny dag begynner i minutter etter midnatt UTC (null = ukjent), ukedagen en ny uke begynner (0 = mandag, null = ukjent), andre navn].
// Europa-serveren begynner dagen 03.00 UTC hele året, for serverne følger ikke sommertid.
// Neverness to Everness følger klokken i Europa: ny dag klokken 05 lokal tid, 04.00 UTC om vinteren og 03.00 UTC om sommeren.
// Tallet er for den neste nye dagen, så klokken stemmer også natten den stilles.
function gsTysk(t=Date.now()){const s=(y,m)=>{const d=new Date(Date.UTC(y,m+1,0,1));return+d-d.getUTCDay()*864e5},av=d=>{const y=new Date(d).getUTCFullYear();return d+72e5>=s(y,2)&&d+72e5<s(y,9)?180:240},D=Math.floor(t/864e5)*864e5,i=av(D);return t<D+i*6e4?i:av(D+864e5)}
const GSPILL=[
  ['Genshin Impact',['Original Resin',200,8],180,0],['Honkai: Star Rail',['Trailblaze Power',300,6],180,0],['Zenless Zone Zero',['Battery Charge',240,6],180,0],['Wuthering Waves',['Waveplates',240,6],180,0],
  ['Brown Dust 2',null,0,0],['AFK Journey',['AFK rewards',12,60],0,null],
  ['Neverness to Everness',['Character Pixels',360,6],240,0],
  ...['Honkai Impact 3rd','Arknights: Endfield','NIKKE','Reverse: 1999','Infinity Nikki','Blue Archive','Limbus Company','Stella Sora','Punishing: Gray Raven','Tower of Fantasy','Heaven Burns Red','Morimens','Summoners War','RAID: Shadow Legends','Duet Night Abyss','Epic Seven','The Seven Deadly Sins: Origin','Etheria: Restart','Chaos Zero Nightmare','Arknights','Path to Nowhere'].map(n=>[n,null,null,null]),
  ['Umamusume: Pretty Derby',null,null,null,['UmamusumePrettyDerby']],['Girls’ Frontline 2: Exilium',null,null,null,['Girls Frontline 2 Exilium','GF2_Exilium']],['Persona5: The Phantom X',null,null,null,['P5X']],['Snowbreak: Containment Zone',null,null,null,['SNOWBREAK']]];
// MAYA kan stå på i ukevis, så tiden regnes ut hver gang den brukes.
Object.defineProperty(GSPILL.find(g=>g[0]==='Neverness to Everness'),2,{get:()=>gsTysk(),enumerable:true});
const GSNAVN=new Map(GSPILL.flatMap(g=>[g[0],...(g[4]||[])].map(n=>[likt(n),g])));
// Flere som er gacha, uten tall. Navnene uten mellomrom og tegn. Det første passer hele navnet, også med litt etter, som «Honkai: Star Rail Global».
const GACHASPILL=['genshinimpact','honkaistarrail','zenlesszonezero','honkaiimpact3','wutheringwaves','punishinggrayraven','arknights','nevernesstoeverness','toweroffantasy','browndust','afkjourney','infinitynikki','reverse1999','bluearchive','goddessofvictorynikke','azurlane','azurpromilia','fategrandorder','umamusume','limbuscompany','pathtonowhere','snowbreakcontainmentzone','girlsfrontline','chaoszeronightmare','stellasora','persona5thephantomx','dragonballzdokkanbattle','sevenknightsrebirth','summonerswar','cookierunkingdom','epicseven','blackbeacon','etheriarestart','ananta','strinova','aethergazer','eversoul','outerplane','raidshadowlegends','mementomori','counterside','lostsword','silverpalace'];
const gachaInfo=n=>{const l=likt(n);return GSNAVN.get(l)||[...GSNAVN].filter(([k])=>k.length>9&&l.startsWith(k)&&k!=='arknights').sort((a,b)=>b[0].length-a[0].length)[0]?.[1]||null};
const erGacha=n=>{const l=likt(navnEkte(n));return!!l&&(!!gachaInfo(n)||GACHASPILL.some(g=>l.startsWith(g))||!!INLISTE[l]?.includes('g'))};
// De fire første spillene har én server per del av verden.
const GSERVER=[[180,'Europe'],[540,'America'],[1200,'Asia']],GSFIRE=GSPILL.slice(0,4).map(g=>g[0]);
