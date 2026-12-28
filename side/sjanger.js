/* Sjangrene til artistene du hører på, fra MusicBrainz. Settes inn foran start.js av build.py. */
// store.sjanger={nøkkelen til artisten: [når det ble spurt, [sjangrene, flest stemmer først], land, id-en hos MusicBrainz]}. Fant de ingen artist med det navnet, er listen tom.
// Bare navnet på artisten sendes. Hver artist slås opp én gang, én om gangen, og aldri mens du spiller.
const SJIGJEN=90*864e5,SJMAKS=6e3,sjNokkel=a=>String(a||'').normalize('NFC').trim().toLowerCase();let sjGang=false,sjVent=0,sjPause=0;
// Tjenestene er ofte travle en kort stund. Første gang venter vi ett minutt, så lenger og lenger, høyst en halv time.
const nettPause=n=>Math.min(18e5,6e4*2**n);
const sjTrengs=(k,nå)=>{const x=has(store.sjanger||{},k)&&store.sjanger[k];return!x||!x[1].length&&nå-x[0]>SJIGJEN};
// Den du har hørt mest på, kommer først, så de vanligste sjangrene er på plass tidlig.
function sjNeste(nå){
  const T=new Map;for(const k in store.days)for(const x of lyDag(k))T.set(x.i,(T.get(x.i)||0)+x.m);
  const M=new Map;for(const[i,m]of T){const[,a,,al]=store.lytt[i],k=sjNokkel(a);if(!k||!sjTrengs(k,nå))continue;const r=M.get(k)||{k,a,m:0,A:new Set};r.m+=m;if(al)r.A.add(al);M.set(k,r)}
  return[...M.values()].sort((a,b)=>b.m-a.m)[0];
}
async function hentSjanger(nå=Date.now()){
  if(sjGang||!own||demo||!loaded||!lyPaa()||playing()||!store.lytt?.length||nå<sjVent||Object.keys(store.sjanger||{}).length>=SJMAKS)return;const r=sjNeste(nå);if(!r){sjVent=nå+3e5;return}
  sjGang=true;const for_=store;
  // Uten svar lagres ingenting. Da prøver vi igjen senere, for artisten kan godt finnes.
  try{const x=JSON.parse(await desk.fs.readFile('sjanger:'+[r.a,...[...r.A].slice(0,8)].join('\n'),'utf8'));if(for_===store&&store.lytt){(store.sjanger||={})[r.k]=[nå,(Array.isArray(x.g)?x.g:[]).filter(g=>typeof g==='string'&&g),x.l||'',x.id||''];dirty=true}sjVent=nå+5e3;sjPause=0}
  catch{sjVent=Date.now()+nettPause(sjPause++)}finally{sjGang=false}
}
function renskSjanger(s){
  if(s.sjanger===undefined)return;const T=s.sjanger;if(!T||typeof T!=='object'||Array.isArray(T)||!s.lytt){delete s.sjanger;return}
  for(const k in T){const x=T[k];if(!Array.isArray(x)||!Number.isFinite(x[0])||!Array.isArray(x[1])){delete T[k];continue}T[k]=[x[0],x[1].filter(g=>typeof g==='string'&&g).slice(0,3),/^[A-Z]{2}$/.test(x[2])?x[2]:'',/^[0-9a-f-]{36}$/.test(x[3])?x[3]:'']}
}
