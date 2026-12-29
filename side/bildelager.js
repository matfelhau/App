/* Bildene av spillene og de store ikonene ligger på PC-en fra gang til gang, så de er der fra første tegning, også etter at MAYA er startet på nytt. Settes inn foran samlekort.js av build.py. */
// Lageret er i nettleserens egen database: [nøkkel, bilde, sist brukt]. Bare det som kan hentes på nytt, ligger her, så det kan slettes når som helst.
const BILN='altmulig-bildelager',BILMAKS=260,BILSTOR=9e5,BILSUM=4e7,BILSLAG=/^(stor|steam|staa|vare|epic|hoyo|kilde|app):/;
let bilDb=null,bilNy=new Map,bilT=0,bilBrukt=new Set;
const BILI=new Map; // bildene fra lageret, lest inn. De pakkes ut først når de tegnes, for et bilde på 1280 punkter tar 3 MB da
const bilAapne=()=>bilDb||=new Promise((ja,nei)=>{const r=indexedDB.open(BILN,1);r.onupgradeneeded=()=>r.result.createObjectStore('b',{keyPath:'k'});r.onsuccess=()=>ja(r.result);r.onerror=()=>nei(r.error)});
const bilSpor=r=>new Promise((ja,nei)=>{r.onsuccess=()=>ja(r.result);r.onerror=()=>nei(r.error)});
// Leses med en gang siden lastes, mens dataene også leses.
const bilKlar=(async()=>{
  try{if(localStorage.getItem(BILN)!=='1')return;const L=await bilSpor((await bilAapne()).transaction('b').objectStore('b').getAll());
    await Promise.all(L.map(async r=>{if(typeof r?.u!=='string'||!/^data:image\/(png|jpeg|webp|x-icon)[;,]/.test(r.u))return;const i=new Image;if(await new Promise(ja=>{i.onload=()=>ja(true);i.onerror=()=>ja(false);i.src=r.u}))BILI.set(r.k,i)}))}catch{}
})();
function bilGjem(k,u){if(!own||demo||!BILSLAG.test(k)||u.length>BILSTOR)return;bilNy.set(k,u);if(!bilT)bilT=setTimeout(bilSkriv,4e3)}
async function bilSkriv(){
  bilT=0;const N=bilNy;bilNy=new Map;try{const d=await bilAapne(),t=d.transaction('b','readwrite').objectStore('b'),nå=Date.now();for(const[k,u]of N)t.put({k,u,t:nå});localStorage.setItem(BILN,'1');
    // Er det blitt mye, ryker det som er brukt for lengst siden, men aldri bildene av spill du følger eller har i køen. Er et spill tatt ut derfra, ryker bildet, om det ikke er vist i denne økten.
    const F=bilFast(),L=(await bilSpor(t.getAll())).sort((a,b)=>F.has(b.k)-F.has(a.k)||b.t-a.t);let sum=0;L.forEach((r,i)=>{sum+=r.u.length;if(i>=BILMAKS||sum>BILSUM||r.k.startsWith('vare:')&&!F.has(r.k)&&!BIL.has(r.k))t.delete(r.k)})}catch{}
}
const bilFast=()=>new Set([...(store.slipp||[]),...Object.values(store.koi||{})].filter(x=>x?.s).map(x=>'vare:'+x.s));
// Bildet fra sist, til det er lest på nytt. Hvert bilde merkes som brukt én gang i hver økt.
function bilFra(k){const i=BILI.get(k);if(i&&!bilBrukt.has(k)){bilBrukt.add(k);bilGjem(k,i.src)}return i||null}
