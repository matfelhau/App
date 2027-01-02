/* Når siden skal tegnes på nytt av seg selv: aldri når vinduet er borte, og sjelden mens et spill er i gang. Settes inn foran start.js av build.py. */
// document.hidden er alltid false i dette vinduet (backgroundThrottling er av), så skallet blir spurt: 0 er borte, 1 er synlig bak noe annet eller på en annen skjerm, 2 er framme, 3 er helt dekket av spillet.
const ROSPILL=6e4;let roGammel=false,roMaalt=0,roLeser=null,roT=0;
// Borte er lukket til skuffen eller minimert. Da står alt. Bak et spill står bare det som går i ring. Uten dette tegner nettleseren et lukket vindu like ofte som et åpent.
// var og function, fordi bevegelse.js spør før denne filen er kjørt.
var roFramme=true,roErBorte=false,roDekket=false;function roBorte(){return document.hidden||!!roErBorte}
// Når et spill dekker hele vinduet, er det ingen som ser det heller.
function roSkjult(){return roBorte()||roDekket&&!roHer()&&!!playing()}
// Det som bare trengs når noen ser på, hentes ikke mens vinduet er borte. Det som står her, kjøres med en gang det er framme igjen, så du aldri venter på neste runde.
var roKom;function roNaar(...F){(roKom||=[]).push(...F)}
function roHer(){return roFramme!==false&&document.hasFocus()}
function roSpillForan(){return own&&!roHer()&&!!playing()&&!demo}
function roStille(){const e=document.documentElement,v=roErBorte?'borte':!roHer()&&playing()?'spill':'';if(v!==(e.dataset.stille||'')){if(v)e.dataset.stille=v;else delete e.dataset.stille}}
function roSett(v){const f=roErBorte;roDekket=v==='3';roErBorte=v==='0';if(roErBorte&&!f)oqStopp();roStille();if(f&&!roErBorte)for(const g of roKom||[])setTimeout(g)}
// Uten fokus blir skallet spurt hvert femte sekund, også når målingen er av, og når MAYA startet rett i skuffen og aldri har hatt fokus.
// Under et spill holder det med én gang i minuttet, rett før siden tegnes.
function roSeEtter(tving){
  if(!own||roHer())return;
  if(playing()&&tving!==true){roStille();return}
  if(!roLeser)roLeser=(async()=>{try{const v=await desk.fs.readFile('synlig:','utf8');if(!roHer()&&(tving===true||!playing()))roSett(v)}catch{}})().finally(()=>{roLeser=null});
  return roLeser
}
setInterval(()=>{if(Math.abs(Date.now()-roMaalt)>=5e3)roSeEtter()},5e3);
const roTegn=()=>{roGammel=false;roT=Date.now();soft()};
// Står MAYA synlig på en annen skjerm mens du spiller, er tallene på siden høyst ett minutt gamle.
const roTur=()=>!roSpillForan()||Math.abs(Date.now()-roT)>=ROSPILL;
async function roMaling(){
  if(document.hidden)return;if(!own||roHer())return roTegn();
  roMaalt=Date.now();roGammel=true;medBuf(roligSjekk);if(roBorte()&&playing())return;const tur=roTur();await roSeEtter(tur&&!!playing());
  // Dekker spillet hele vinduet, tegnes ingenting. Da spørres det igjen ved neste måling, så siden er fersk få sekunder etter at den synes.
  if(roGammel&&!roBorte()&&!(roDekket&&playing())&&tur&&roTur())roTegn();
}
// Også når målingen er av. Etter venting kan noen ha tegnet eller begynt å skrive.
const roNyDag=()=>roDag&&roDag!==key(Date.now());
async function roDato(){
  const vent=()=>!roNyDag()||roSpillForan()||document.hidden||$('dlg').open||document.activeElement?.matches('input,textarea,select,[contenteditable]');
  if(vent())return;
  if(own&&(!roFramme||!document.hasFocus())){
    const v=await desk.fs.readFile('synlig:','utf8').catch(()=>'0');
    if(v==='0'||vent())return;
  }
  const r=faRuller(),y=r.scrollTop;roTegn();r.scrollTop=y
}
addEventListener('blur',()=>{roFramme=false;roT=Date.now();setTimeout(roSeEtter,400)});addEventListener('focus',()=>{roFramme=true;roSett('2');if(roNyDag())roDato();else if(roGammel)roTegn()});
// Game Market regnes først når siden har vært framme i to sekunder, så oppstarten slipper å vente på det.
let roStart=0;
function roKlar(){if(!own||demo||!loaded)return true;if(!roStart){roStart=performance.now();setTimeout(()=>medBuf(roligSjekk),2100)}return performance.now()-roStart>=2e3&&!lmVarmer()}
