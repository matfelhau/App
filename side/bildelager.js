/* Bildene av spillene og de store ikonene ligger på PC-en fra gang til gang, så de er der fra første tegning, også etter at MAYA er startet på nytt. Settes inn foran samlekort.js av build.py. */
// Lageret er i nettleserens egen database: [nøkkel, bilde]. Bare det som kan hentes på nytt, ligger her, så det kan slettes når som helst.
// Ikonene ligger i én rad for seg (bilIkoner), for localStorage har ikke plass til alle.
// Det skal være plass til to eller tre bilder av hvert spill i et stort bibliotek. Var det for lite, ble hele Library lest på nytt hver gang. Derfor pakkes store bilder tettere, i samme størrelse.
const BILN='altmulig-bildelager',BILMAKS=2200,BILSTOR=9e5,BILSUM=9e7,BILSLAG=/^(stor|steam|staa|vare|epic|hoyo|kilde|app|liten|eget|egetlite|gratis|kort):/,BILPAKK=/^(steam|staa|vare|epic|app):/,BILUKE=6048e5;
let bilDb=null,bilNy=new Map,bilT=0,bilBrukt=new Set,bilEndret=false,bilGaar=false,bilGang=0;
const BILI=new Map; // bildene fra lageret, lest inn. De pakkes ut først når de tegnes, for et bilde på 1280 punkter tar 3 MB da
const BILX=new Map; // hva som ligger i lageret: nøkkelen til [lengden, sist brukt, sist sett etter et nytt, merket på bildet slik det kom]
const bilAapne=()=>bilDb||=new Promise((ja,nei)=>{const r=indexedDB.open(BILN,1);r.onupgradeneeded=()=>r.result.createObjectStore('b',{keyPath:'k'});r.onsuccess=()=>ja(r.result);r.onerror=()=>nei(r.error)});
const bilSpor=r=>new Promise((ja,nei)=>{r.onsuccess=()=>ja(r.result);r.onerror=()=>nei(r.error)});
const bilMerke=u=>{let h=5381;for(let i=0;i<u.length;i+=7)h=(h*33^u.charCodeAt(i))>>>0;return u.length+'.'+h.toString(36)};
// Merket i localStorage kan gå tapt når MAYA lukkes rett etter den første lagringen. Da spørres databasen selv.
const bilFinnes=async()=>localStorage.getItem(BILN)==='1'||(await indexedDB.databases()).some(d=>d.name===BILN);
// Leses med en gang siden lastes, mens dataene også leses. Når hvert bilde sist ble brukt, står i en egen liten rad, så bildene ikke må skrives på nytt.
const bilKlar=(async()=>{
  try{if(!await bilFinnes())return;const d=await bilAapne(),les=f=>bilSpor(f(d.transaction('b').objectStore('b'))),T=(await les(s=>s.get('__t')))?.T||{};ikInn((await les(s=>s.get('__i')))?.L);
    // Femti om gangen, og de neste leses mens disse gjøres klare. Ble alt lest på én gang, satt MAYA igjen med flere kopier av hvert bilde: 100 MB mer med 2100 bilder.
    const N=(await les(s=>s.getAllKeys())).filter(k=>!k.startsWith('__')),bolk=a=>{const p=a<N.length?les(s=>s.getAll(IDBKeyRange.bound(N[a],N[Math.min(N.length,a+50)-1]))):Promise.resolve([]);p.catch(()=>{});return p};
    for(let a=0,neste=bolk(0);a<N.length;a+=50){const L=await neste;neste=bolk(a+50);
      await Promise.all(L.map(async r=>{if(typeof r?.u!=='string'||!/^data:image\/(png|jpeg|webp|x-icon)[;,]/.test(r.u))return;const i=new Image,m=Array.isArray(T[r.k])?T[r.k]:[],n=r.u.length,lest=await new Promise(ja=>{i.onload=()=>ja(true);i.onerror=()=>ja(false);i.src=r.u});i.onload=i.onerror=null;r.u='';
        if(lest){BILI.set(r.k,i);BILX.set(r.k,[n,+m[0]||+r.t||0,+m[1]||0,String(m[2]||'')])}}))}
  }catch{}
})();
// Alle ikonene, skrevet samlet når noe er endret, aldri mens et spill er foran.
let bilIkT=0;
function bilIkoner(ms=2e3){if(bilStopp||!own||demo||bilIkT)return;bilIkT=setTimeout(async()=>{bilIkT=0;if(playing())return bilIkoner(6e4);const gang=bilGang,L=ikUtvalg(2500,3e7);if(!L.length)return;try{const d=await bilAapne();if(gang!==bilGang)return;await bilSpor(d.transaction('b','readwrite').objectStore('b').put({k:'__i',u:'',L}));if(gang===bilGang)localStorage.setItem(BILN,'1')}catch{}},ms)}
const bilSnart=(ms=4e3)=>{if(!bilT)bilT=setTimeout(bilSkriv,ms)};
// Etter «Delete everything» skrives ingen bilder før neste start. Ellers la de til spillene på skjermen seg rett inn igjen.
let bilStopp=false;
function bilGjem(k,u){if(bilStopp||!own||demo||!BILSLAG.test(k)||u.length>BILSTOR*3)return;bilNy.set(k,u);bilSnart()}
// Et bilde i samme størrelse, men tettere pakket. Gjøres utenfor siden, så den ikke hakker.
async function bilPakk(u){
  if(u.length<6e4||typeof OffscreenCanvas!=='function')return u;
  try{const i=new Image;i.src=u;await i.decode();const m=Math.min(1,1920/i.naturalWidth),c=new OffscreenCanvas(Math.round(i.naturalWidth*m),Math.round(i.naturalHeight*m)),g=c.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(i,0,0,c.width,c.height);
    const b=await c.convertToBlob({type:'image/webp',quality:.86}),n=await new Promise((ja,nei)=>{const r=new FileReader;r.onload=()=>ja(r.result);r.onerror=()=>nei(r.error);r.readAsDataURL(b)});return/^data:image\/webp;base64,/.test(n)&&n.length<u.length*.9?n:u}catch{return u}
}
// Raden som sier når hvert bilde ble brukt og sett etter. Skrives underveis også, ellers begynte pakkingen forfra når MAYA ble lukket midt i den.
const bilRad=t=>bilSpor(t.put({k:'__t',u:'',t:Date.now()*2,T:Object.fromEntries([...BILX].map(([k,x])=>[k,x.slice(1)]))}));
async function bilSkriv(){
  bilT=0;if(bilGaar)return;if(playing())return bilSnart(6e4);bilGaar=true;const gang=bilGang;let n=0;
  try{const d=await bilAapne(),lager=()=>d.transaction('b','readwrite').objectStore('b');
    // Ett bilde om gangen. Lukkes MAYA imens, er det som er lagret, der neste gang.
    for(const[k,u]of bilNy){if(playing())break;bilNy.delete(k);const p=BILPAKK.test(k)?await bilPakk(u):u;if(gang!==bilGang)return;if(p.length>BILSTOR)continue;const nå=Date.now();await bilSpor(lager().put({k,u:p,t:nå}));if(gang!==bilGang)return;localStorage.setItem(BILN,'1');BILX.set(k,[p.length,nå,nå,bilMerke(u)]);bilEndret=true;if(++n%20===0){await bilRad(lager());if(gang!==bilGang)return}await new Promise(r=>setTimeout(r,15))}
    // Er det blitt mye, ryker det som er brukt for lengst siden, men aldri bildene av spill du følger eller har i køen. Er et spill tatt ut derfra, ryker bildet, om det ikke er vist i denne økten.
    if(bilEndret){bilEndret=false;const t=lager(),F=bilFast(),O=bilOnsket(),UT=loaded&&!demo?kxlUt():new Set,E=loaded&&!demo?new Set(Object.values(store.bilder||{})):null;let sum=0,i=0;for(const[k,x]of[...BILX].sort((a,b)=>F.has(b[0])-F.has(a[0])||b[1][1]-a[1][1])){sum+=x[0];if(++i>BILMAKS||sum>BILSUM||loaded&&k.startsWith('vare:')&&!F.has(k)&&!O.has(k)&&!BIL.has(k)||UT.has(k)||E&&k.startsWith('eget:')&&!E.has(k.slice(5))&&!BIL.has(k)){t.delete(k);BILX.delete(k)}}
      await bilRad(t)}
  }catch{}finally{bilGaar=false;if(bilNy.size||bilEndret)bilSnart(playing()?6e4:4e3)}
}
// «Delete everything»: bildene og numrene på spillene går også, og et bilde som var på vei inn, skrives ikke etterpå.
async function bilTom(){bilStopp=true;bilGang++;clearTimeout(bilIkT);bilIkT=0;ikTom();kxlM=null;KXLKO.clear();bilNy.clear();BILI.clear();BILX.clear();bilEndret=false;try{if(!await bilFinnes())return;localStorage.removeItem(BILN);const t=(await bilAapne()).transaction('b','readwrite').objectStore('b');await bilSpor(t.clear())}catch{}}
const bilFast=()=>new Set([...(store.slipp||[]),...Object.values(store.koi||{})].filter(x=>x?.s).map(x=>'vare:'+x.s));
// Bildene på Wishlist blir også liggende, men går ikke foran andre bilder når det er fullt.
const bilOnsket=()=>new Set((store.onsker?.l||[]).filter(olnMed).map(x=>'vare:'+x.s));
// Bildet fra sist, til det er lest på nytt. Hvert bilde merkes som brukt én gang i hver økt.
function bilFra(k){const i=BILI.get(k),x=BILX.get(k);if(i&&!bilBrukt.has(k)){bilBrukt.add(k);if(x){x[1]=Date.now();bilEndret=true;bilSnart()}}return i||null}
// Har bildet ligget her i mindre enn en uke, vises det uten å spørre på nytt. Spørres det en gang til i samme økt, er det fordi noen ba om et nytt.
// Det gjelder også de store ikonene fra programfilene, ellers ble filen til hvert eneste spill åpnet på nytt ved hver start.
const bilFersk=k=>/^(steam|staa|vare|epic|app|stor):/.test(k)&&!bilBrukt.has(k)&&!!BILX.get(k)?.[3]&&alderNaa(BILX.get(k)[2])<BILUKE;
// Svaret er det samme bildet som ligger her fra før. Da byttes ingenting, og det går en uke til neste gang.
function bilLikt(k,u){const x=BILX.get(k);if(!x)return false;const lik=x[3]?x[3]===bilMerke(u):BILI.get(k)?.src===u;if(lik&&!x[3]&&u.length>=6e4&&BILPAKK.test(k)){bilGjem(k,u);return true}if(lik){x[2]=Date.now();x[3]=bilMerke(u);bilEndret=true;bilSnart()}return lik}
