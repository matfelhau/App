// Samme sang fra to apper skal samles i søket, men beholde kilden for siste avspilling.
const a=require('node:assert/strict'),les=n=>require('node:fs').readFileSync(__dirname+'/'+n+'.js','utf8');
const del=(n,f,t)=>{const s=les(n),i=s.indexOf(f),j=s.indexOf(t,i);a.ok(i>=0&&j>i,f);return s.slice(i,j)};
const lag=new Function('store','Date','from','key','dayAt','catOf',[
 'const setTimeout=()=>0,likN=String,add=L=>L.reduce((a,b)=>a+b,0),p2=String,sjNokkel=String,lyNr=0,MSFULL=30,HIDE="hidden",ico=String,rank=M=>[...M],datoRekke=()=>Object.keys(store.days);',
 del('lytt','const LYMAKS',';let lySist')+';',
 del('lytt','let LYKAN=','/* ---------- Av og på'),
 del('musikkside','let msHusk=','function msPeriode'),
 del('musikkside','function msSum','/* ---------- Sjangrene'),
 del('musikk','function musSiste','const musNaar'),
 del('statmusikk','let stmHusk=','// Én avspilling som'),
 del('statmusikk','function stmApper','/* ---------- Til rammen'),
 del('soksang','const sosNorm','const sosOrd'),
 'return {msAlle,msSum,musSiste,stmApper:()=>stmApper(stmKol()),sosAlle}'
].join('\n'));
for(const zone of ['Europe/Oslo','America/New_York']){
 process.env.TZ=zone;
 const from=k=>new Date(k+'T00:00:00'),key=t=>new Date(t).toLocaleDateString('sv-SE'),ny=+from('2027-01-01');
 let tid=ny-1000,skjul='';
 const navn='constructor',sang='🎵 <&'+'ø'.repeat(160),store={days:{},lytt:[[sang,navn,180,'A'],[sang,navn,180,'B','TIDAL']]};
 const m=lag(store,class extends Date{static now(){return tid}},from,key,b=>tid-b*864e5,n=>n===skjul?'hidden':'music');
 a.equal(m.musSiste(),null);
 store.days['2026-12-31']={ly:[0,86000,60,1,86300,30]};
 store.days['2027-01-01']={ly:[0,60,120]};
 const sjekk=(ant,sek)=>{
   const P=m.msAlle(),T=m.msSum(P),R=m.sosAlle().S;
   a.equal(R.length,1);a.equal(R[0].t,sang);a.deepEqual([T.m,T.n,R[0].m,R[0].c],[sek,ant,sek,ant]);
   a.equal(m.stmApper().soyler.reduce((s,r)=>s+r.v*60,0),sek,'Tid per app før og etter nyttår');
 };
 sjekk(2,90);
 a.equal(m.musSiste().ap,'TIDAL');a.equal(m.musSiste().al,'B');
 skjul='TIDAL';a.equal(m.musSiste().al,'A');skjul='';
 tid=ny+60000;sjekk(3,210);a.equal(m.musSiste().ap,'Spotify');
 tid=ny-1;sjekk(2,90);
}
console.log('OK Music, søk, tid per app og siste sang i to tidssoner');
