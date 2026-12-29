/* Når siden skal tegnes på nytt av seg selv: aldri når vinduet er borte, og sjelden mens et spill er i gang. Settes inn foran start.js av build.py. */
// document.hidden er alltid false i dette vinduet (backgroundThrottling er av), så skallet blir spurt: 0 er borte, 1 er synlig bak noe annet eller på en annen skjerm, 2 er framme.
const ROSPILL=6e4;let roFramme=true,roGammel=false,roT=0,roSpor=false,roSynlig='1';
const roTegn=()=>{roGammel=false;roT=Date.now();soft()};
// Beskjedene fra målingen kommer hvert femte sekund. Varsler, kurser og regler går som før, bare selve siden venter.
async function roMaling(){
  if(document.hidden)return;if(!own||roFramme&&document.hasFocus())return roTegn();
  roGammel=true;medBuf(roligSjekk);if(roSpor)return;roSpor=true;
  // Et kort avbrudd skal ikke vekke et skjult vindu. Fokus tar igjen det som mangler.
  try{roSynlig=await desk.fs.readFile('synlig:','utf8')}catch{}finally{roSpor=false}
  const v=roSynlig;
  if(roGammel&&v!=='0'&&(v==='2'||!playing()||Date.now()-roT>=ROSPILL))roTegn();
}
// Også når målingen er av. Etter venting kan noen ha tegnet eller begynt å skrive.
const roNyDag=()=>roDag&&roDag!==key(Date.now());
async function roDato(){
  const vent=()=>!roNyDag()||document.hidden||$('dlg').open||document.activeElement?.matches('input,textarea,select,[contenteditable]');
  if(vent())return;
  if(own&&(!roFramme||!document.hasFocus())){
    const v=await desk.fs.readFile('synlig:','utf8').catch(()=>'0');
    if(v==='0'||vent())return;
  }
  const r=faRuller(),y=r.scrollTop;roTegn();r.scrollTop=y
}
addEventListener('blur',()=>{roFramme=false;roT=Date.now()});addEventListener('focus',()=>{roFramme=true;if(roNyDag())roDato();else if(roGammel)roTegn()});
// Game Market regnes først når siden har vært framme i to sekunder, så oppstarten slipper å vente på det.
let roStart=0;
function roKlar(){if(!own||demo||!loaded)return true;if(!roStart){roStart=performance.now();setTimeout(()=>medBuf(roligSjekk),2100)}return performance.now()-roStart>=2e3}
