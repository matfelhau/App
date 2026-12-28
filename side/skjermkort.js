/* Strømmen skjermkortet bruker mens du spiller. Bare lagring, ingenting vises her. Settes inn foran start.js av build.py.
   Driveren til NVIDIA teller energien selv. Måleskriptet leser telleren én gang i minuttet når ingen spill er åpne, og rett etter at det siste er lukket. Mens et spill er åpent, leses den aldri, heller ikke av Riot sine spill.
   store.gpunaa = [når, millijoule, sekunder PC-en har vært våken, driveren], den siste lesingen.
   store.gpue = [[når før, millijoule før, når etter, millijoule etter, driveren, grensen til kortet i watt]], råtallene rundt hver gang du spilte. Spillene er øktene i tidsrommet. Tallet er hele kortet, ikke bare spillet.
   Før det vises noe sted, skal telleren sjekkes på PC-en (samordning/maa-sjekkes/62). */
let stmSendt=null;
// Navnene på programfilene til spillene dine, så skriptet vet når det skal la være. Uten filen leses ingenting.
function stmSkriv(){
  const N=new Set(['javaw',...Object.keys(GAMES)]);for(const n in store.apps)if(catOf(n)==='Spill'){const f=filnavn(n);if(f&&!Object.values(KIND).some(r=>r.test(f)))N.add(f)}
  const t='|'+[...N].sort().join('|')+'|';if(t===stmSendt)return;stmSendt=t;return desk.fs.writeFile(DIR+'/gpu.txt',t).catch(()=>{stmSendt=null});
}
function stmMaal(m,nå=Date.now()){
  const e=+m.e,b=+m.b,d=String(m.d||'').slice(0,40),w=Math.round(+m.w/1e3)||0;if(!(e>0)||!(b>0)||playing())return;const f=store.gpunaa;store.gpunaa=[nå,e,b,d];if(!stmOkNaa(f)||nå<=f[0])return;
  const sek=(nå-f[0])/1e3,S=store.sess.filter(s=>s.e>f[0]&&s.s<nå),start=Math.min(...S.map(s=>s.s));
  // Ikke spilt imens, eller så lenge siden forrige lesing at tallet mest er noe annet enn spillet.
  if(!(add(S.map(s=>s.m))>=1)||start-f[0]>GAP)return;
  // Ny driver, omstart, dvale, stilt klokke eller pause: da hører ikke de to tallene sammen. Høyere enn kortet får lov til, kan ikke stemme.
  if(d!==f[3]||e<f[1]||Math.abs(b-f[2]-sek)>30||w&&(e-f[1])/1e3/sek>w*1.05||add(utenPause(f[0],nå).map(([p,q])=>q-p))<nå-f[0]-1e3)return;
  (store.gpue||=[]).push([f[0],f[1],nå,e,d,w]);dirty=true;
}
const stmOkNaa=x=>Array.isArray(x)&&x.length===4&&x.slice(0,3).every(v=>Number.isFinite(v)&&v>0)&&typeof x[3]==='string',stmOk=x=>Array.isArray(x)&&x.length===6&&x.slice(0,4).every(v=>Number.isFinite(v)&&v>0)&&x[2]>x[0]&&x[3]>=x[1]&&typeof x[4]==='string'&&Number.isFinite(x[5]);
const stmRens=s=>{if(s.gpunaa!==undefined&&!stmOkNaa(s.gpunaa))delete s.gpunaa;if(s.gpue===undefined)return;s.gpue=Array.isArray(s.gpue)?s.gpue.filter(stmOk):[];if(!s.gpue.length)delete s.gpue};
// Slettes tiden til et spill, går også tallene fra da det ble spilt.
const stmSlett=(s,N)=>{if(!Array.isArray(s.gpue))return;const S=(s.sess||[]).filter(x=>N.includes(x?.n));s.gpue=s.gpue.filter(g=>!S.some(x=>x.e>g[0]&&x.s<g[2]));if(!s.gpue.length)delete s.gpue};
