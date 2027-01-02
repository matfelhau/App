/* Ikonene ligger klare fra sist, så de står der med en gang når en side eller en boks åpnes, og de er så skarpe som programmet har dem. Settes inn etter ikoner.js av build.py. */
// Lageret er [nøkkel, bilde]. De nyeste ligger i localStorage, og alle i databasen til bildelager.js, for et stort bibliotek har flere ikoner enn localStorage har plass til. Det gjelder også for kilder som ikke hadde noe, så MAYA vet hvor det ekte ligger. Hver kilde leses én gang til i hver økt, og siden tegnes bare på nytt når noe er endret.
const IKL='altmulig-ikonlager',IKLMAKS=160,IKLSTOR=6e4,IKLSUM=3e6,IKBILDE=/^data:image\/(png|jpeg|webp);base64,[\w+/=]+$/;
let ikLager=null,ikVent=0;
function ikLes(){if(ikLager)return ikLager;ikLager=new Map;try{const o=JSON.parse(localStorage.getItem(IKL)||'null');if(o?.v===1&&Array.isArray(o.L))for(const r of o.L)if(typeof r?.[0]==='string'&&(r[1]===''||typeof r[1]==='string'&&IKBILDE.test(r[1])))ikLager.set(r[0],r[1])}catch{}return ikLager}
function ikUtvalg(maks,storst){const L=[];let sum=0;for(const r of[...ikLes()].reverse()){if(r[1].length>IKLSTOR)continue;sum+=r[1].length+r[0].length;if(L.length>=maks||sum>storst)break;L.push(r)}return L.reverse()}
function ikSkriv(){ikVent=0;try{localStorage.setItem(IKL,JSON.stringify({v:1,L:ikUtvalg(IKLMAKS,IKLSUM)}))}catch{}bilIkoner()}
// Ikonene fra databasen, lest inn før siden tegnes første gang. Det som ligger i localStorage, er nyest og vinner.
function ikInn(L){if(!Array.isArray(L)){if(ikLes().size)bilIkoner(9e3);return}const M=ikLes(),N=[...M];M.clear();for(const r of L)if(typeof r?.[0]==='string'&&typeof r[1]==='string'&&(!r[1]||IKBILDE.test(r[1])))M.set(r[0],r[1]);for(const[k,u]of N){M.delete(k);M.set(k,u)}}
function ikTom(){clearTimeout(ikVent);ikVent=0;ikLager=new Map}
// Egen klokke: ico.t sier at siden må tegnes på nytt (tegning.js), og det trengs ikke for et ikon som settes rett inn.
let ikT=0;const ikGjem=(k,u)=>{const M=ikLes();M.delete(k);M.set(k,u);if(!ikVent)ikVent=setTimeout(ikSkriv,3e3)},ikTegn=()=>{clearTimeout(ikT);ikT=setTimeout(()=>{medBuf(ikPaaPlass);soft()},150)};
// Siden tegnes ikke på nytt mens en liste er åpen. Da byttes de tomme flatene ut der de står, ellers ble de stående tomme til listen ble lukket.
function ikPaaPlass(){for(const e of document.querySelectorAll('.app.ikvent[data-spill],.app.ikvent[data-prog]')){const c=[...e.classList].filter(k=>k!=='app'&&k!=='ikvent').join(' '),h=e.dataset.spill!==undefined?spillIko(medNavn(e.dataset.spill),c):ico(e.dataset.prog,c);if(!/ ikvent /.test(h))e.outerHTML=h}}
// Svaret for en kilde: bildet, '' når den ikke har noe, og null mens den spørres for første gang. nett er kilder på nettet, som aldri spørres mens du spiller.
async function ikLesbart(u){
  if(!IKBILDE.test(u))return '';
  try{const i=new Image;i.src=u;await i.decode();return u}catch{return ''}
}
// Kilder på nettet som ikke svarte. De prøves igjen om en halvtime, eller når nettet er tilbake. Spillet beholder tegnet sitt til da, uten å blinke.
const IKFEIL=new Set,ikIgjen=()=>{let n=0;for(const k of IKFEIL)if(ICO.get(k)===''){ICO.delete(k);n++}if(n)ikTegn()};
function ikKilde(k,les,nett=false){
  if(ICO.has(k))return ICO.get(k);const før=ikLes().get(k);if(nett&&playing())return før??null;
  const lager=ikLes(),igjen=IKFEIL.delete(k);ICO.set(k,før??(igjen?'':null));
  // Er alt slettet mens svaret var på vei (ikTom), skal navnet på spillet ikke tilbake i lageret.
  const sett=u=>{if(ICO.get(k)===u)return;ICO.set(k,u);if(lager===ikLager)ikGjem(k,u);ikTegn()};
  // Et gammelt bilde kan være ødelagt selv om teksten ser riktig ut.
  if(før)ikLesbart(før).then(u=>{if(!u&&ICO.get(k)===før)sett('')});
  const uten=()=>{IKFEIL.add(k);setTimeout(()=>{if(IKFEIL.has(k)&&ICO.get(k)===''){ICO.delete(k);ikTegn()}},18e5);if(!før&&ICO.get(k)!==''){ICO.set(k,'');ikTegn()}};
  les().then(ikLesbart,()=>{if(nett){uten();return null}return''}).then(u=>{if(u||u===''&&!før)sett(u)});
  return ICO.get(k);
}
// Det store ikonet i programfilen, gjort om til 128 punkter og til PNG. Windows gir bare 32, og det blir uskarpt på en skjerm med skalering. Et ikon i formatet til Windows (.ico) kan ikke lagres som det er.
async function ikLiten(u){
  try{const i=new Image;i.src=u;await i.decode();const w=i.naturalWidth,h=i.naturalHeight;if(!w||w<=128&&h<=128&&/^data:image\/png/.test(u))return u;
    const s=Math.min(1,128/Math.max(w,h)),c=document.createElement('canvas');c.width=Math.round(w*s);c.height=Math.round(h*s);const g=c.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(i,0,0,c.width,c.height);return c.toDataURL('image/png')}catch{return''}
}
const ikFil=async(n,p)=>{const stor=await desk.fs.readFile('storikon:'+p,'utf8').catch(()=>'');if(stor){const u=await ikLiten(has(HOYONAVN,n)?await hoyoKutt(stor):stor);if(u)return u}const u=await desk.fs.readFile('ikon:'+p,'utf8');return has(HOYONAVN,n)?hoyoKutt(u):u};
// Alle spillene dine, og det du har brukt de siste ukene, gjøres klart i ro etter oppstart, så ikonene er der før du åpner siden.
let ikKlart=false,ikKø=null,ikFølg=[];
function ikForvarm(){
  if(ikKlart||!own||demo||!loaded||playing())return;ikKlart=true;
  if(!ikKø){
    const N=new Set(samling().slice(0,40).map(x=>x.n)),alle=samling().slice(40);for(let k=0;k<30&&N.size<80;k++)for(const n of Object.keys(store.days[key(dayAt(k))]?.a||{}))if(catOf(n)!==HIDE)N.add(n);
    ikKø=[...new Set([...[...N].slice(0,80),...alle.map(x=>x.n)])].slice(0,500);
    // Spill du følger, vises på Coming up og Up next, og de i ligaen på League. Bildene hentes nå, så de er der når du åpner sidene.
    ikFølg=[...(store.slipp||[]).map(x=>slippSpill(x)),...(store.league?.lag||[])];
  }
  function neste(){
    if(playing()){ikKlart=false;return}
    for(const x of ikFølg.splice(0,4))spillBilde(typeof x==='string'?medNavn(x):x);
    for(const n of ikKø.splice(0,4)){ico(n);if(catOf(n)==='Spill'){motiv(n);spillBilde(medNavn(n))}}
    if(ikKø.length||ikFølg.length)setTimeout(neste,250);else kxlVarm(5e3);
  }
  setTimeout(neste,1500);
}
