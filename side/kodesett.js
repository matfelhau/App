/* Codes: en kode du brukte inne i spillet, krysses av når MAYA ser det i opptaket (Mathias valgte ga-kodesett A 2.1.2027). Settes inn etter koder.js av build.py. */
// Programmet svarer bare med koder der både koden og svaret fra spillet sto i et ferdig opptak (koder i sider.js). Koden må være akkurat den samme som i listen, i det samme spillet, ellers blir den stående.
// Krysset får stedet i opptaket som det åttende feltet i store.koder: «id|sekund». Tar du bort et slikt kryss, settes det ikke igjen av seg selv.
let kdsSist=0,kdsGaar=false;const KDSSTED=/^([0-9a-z]{6,24})\|(\d+(?:\.\d+)?)$/;
const kdsNei=()=>{try{const v=JSON.parse(localStorage.getItem('altmulig-kodesett')||'[]');return new Set(Array.isArray(v)?v:[])}catch{return new Set}},kdsSiNei=i=>bsHusk('kodesett',JSON.stringify([...kdsNei().add(i)].slice(-300)));
const kdsHvor=i=>{const m=kdrBrukt(i)&&KDSSTED.exec(kdrB()[i][7]||'');return m?{id:m[1],t:+m[2]}:null};
async function kdsSe(){
  if(kdsGaar||!own||demo||!loaded||playing()||Math.abs(Date.now()-kdsSist)<3e4)return;kdsGaar=true;kdsSist=Date.now();const s=store;
  try{const L=JSON.parse(await desk.fs.readFile('lestkoder:','utf8'));if(s!==store||!Array.isArray(L)||!L.length)return;const nei=kdsNei(),A=kdrAlle(),G={};
    for(const e of L){if(!erObj(e)||typeof e.k!=='string'||typeof e.spill!=='string'||!Number.isFinite(e.kl)||!KDSSTED.test(`${e.id}|${e.t}`))continue;const x=A.find(([n])=>gkfSamme(e.spill,n))?.[1].find(x=>x.k.toLowerCase()===e.k);if(x&&!kdrBrukt(x.i)&&!nei.has(x.i)&&!G[x.i])G[x.i]=[e.kl,x.k,x.n,x.spill,x.t,x.b||'',0,`${e.id}|${e.t}`]}
    if(!Object.keys(G).length||venterPåFil())return;store.koder={...kdrB(),...G};save();if(kdrLop&&G[kdrLop.i])kdrLop=null;if(['koder','oversikt'].includes(page))soft();
  }catch(e){if(!/EINVAL|ENOENT/.test(e.message))console.warn(e)}finally{kdsGaar=false}
}
setTimeout(kdsSe,9e4);setInterval(kdsSe,6e5);addEventListener('hashchange',()=>{if(location.hash==='#koder')setTimeout(kdsSe,800)});
const kdsNaar=t=>{const d=sbDag(t);return`Used ${/^(today|yesterday)$/i.test(d)?d.toLowerCase():kdrDag(t)} at ${sbKlokke(t)}`};
// Raden under «Used»: når koden ble brukt, og rett til stedet i opptaket. Er opptaket slettet, står bare tiden.
function kdsRad(x){
  const h=kdsHvor(x.i);if(!h)return null;if(!OQL&&!kdsOq){kdsOq=true;oqLes().then(()=>{if(page==='koder')soft()},()=>{})}
  return[`<span class="kdsn m">${ic('video')}${kdsNaar(kdrB()[x.i][0])}</span>`,oqFinn(h.id)?`<button class="bt" data-do="kdsspill" data-id="${esc(x.i)}" aria-label="Play where ${esc(x.k)} was used">${ic('play')}Play</button>`:'<span></span>'];
}
let kdsOq=false;const KDSDO={kdsspill:i=>{const h=kdsHvor(i);if(h){kvFra=Math.max(0,h.t-3);oqVis(h.id)}}};
