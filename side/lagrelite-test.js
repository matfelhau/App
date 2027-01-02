// node side/lagrelite-test.js. Strømbrudd på hvert trinn, deretter oppdiktede ett, tre og fem år.
process.env.TZ='Europe/Oslo';
const fs=require('node:fs'),a=require('node:assert/strict'),historikk=require('../program/ytelse-data'),les=f=>fs.readFileSync(__dirname+'/'+f+'.js','utf8'),rad=(f,p)=>require('./testhjelp.js').setning(les(f),p);
const F='app/data.json',L='app/data-kopi-naa.json',J=JSON.stringify,start=+new Date('2026-12-31T12:00:00+01:00');
const lag=new Function('store','desk','FILE','Date','document',`
const DIR='app',own=true,playing=()=>document.spill,erObj=o=>o&&typeof o==='object'&&!Array.isArray(o),helFil=s=>Array.isArray(s.sess),gone=e=>e.message.startsWith('ENOENT'),fnAlle=()=>[],p2=x=>String(x).padStart(2,'0');
let kopiT=0,kopiert='',kopiFeil='',dirty=false;
const kopiTid=()=>document.kopi,kopier=()=>{document.ant++;kopiert=key(Date.now())};
${rad('start','const dayAt=')}
${rad('liga','const LAG=')}
${rad('program','const day=')}
${rad('lagring','const erLive=')}
${rad('lagring','function lagreTekst(')}
${les('lagrelite')}
${les('logg').slice(les('logg').indexOf('function soneDogn'),les('logg').indexOf('function loggAi()'))}
const loggPluss=(d,k,n=1)=>d[k]=(d[k]||0)+n;
${rad('lagrealt','function laHopp')}
return {skriv:litenSkriv,les:litenLes,tekst:lagreTekst,day,loggAiTid,laHopp,key,pluss,merket:()=>litenEndring!==litenLagret}
`);
function prøve(s={days:{},sess:[]},nå=start){
 const M=new Map(),D={ant:0},tid={nå},steg=[];
 const disk={
  readFile:async f=>{if(!M.has(f))throw Error('ENOENT');return M.get(f)},
  writeFile:async(f,t)=>{if(f===F+'.tmp'&&D.full)throw Error('ENOSPC');if(D.feil)throw Error(D.feil);M.set(f,t);steg.push(new Map(M));D.under?.()},
  rename:async(f,g)=>{if(g===F&&D.låstFil)throw Error('EBUSY');if(D.lås||g===L&&D.litenLås)throw Error('EBUSY');a.ok(M.has(f));M.set(g,M.get(f));M.delete(f);steg.push(new Map(M))}
 };
 const ny=()=>lag(s,{fs:disk},F,class extends Date{static now(){return tid.nå}},D),x=ny();
 async function les(m=M){const t=m.get(F);return lag(s,{fs:{readFile:async f=>m.get(f)??''}},F,Date,D).les(t,JSON.parse(t))}
 return {s,x,D,tid,M,steg,les,disk}
}
async function test(){
 const {x,s,D,tid,M,steg,les}=prøve();s.n=1;await x.skriv();a.equal(D.ant,1);s.n=2;await x.skriv(true);a.equal((await les()).n,2);
 steg.length=0;s.n=3;await x.skriv(true);s.n=4;await x.skriv();
 a.equal(steg.length,7);for(const [i,m]of steg.entries())a.equal((await les(m)).n,[2,3,3,4,4,4,4][i]);
 a.ok(!M.has(L)&&!M.get(L+'.tmp'));
 s.n=5;await x.skriv(true);const l=M.get(L);
 for(const v of ['','[]',l.slice(0,-1),l.replace('"n":5','"n":7'),l.replace('2026-12-28','2026-12-29')]){
   M.set(L,v);a.equal((await les()).n,4)
 }
 M.set(L,l);M.set(F,M.get(F)+' ');a.equal((await les()).n,4);
 M.set(F,J({...s,n:9}));a.equal((await les()).n,9);
 for(const liten of [false,true])for(const feil of ['EACCES','ENOSPC','EBUSY']){
   const r=prøve();await r.x.skriv();r.s.n=2;
   if(feil==='EBUSY')r.D.lås=true;else r.D.feil=feil;
   await a.rejects(r.x.skriv(liten),new RegExp(feil));a.equal((await r.les()).n,undefined);a.equal(r.D.ant,1)
 }
 {
   const r=prøve();await r.x.skriv();r.s.n=1;await r.x.skriv(true);const gammel=r.M.get(L);
   r.D.litenLås=true;r.s.n=2;await r.x.skriv(true);
   a.equal(r.M.get(L),gammel);a.equal((await r.les()).n,2);
   r.D.kopi=true;r.s.n=3;await r.x.skriv(true);a.equal(r.D.ant,2);a.equal((await r.les()).n,3);
   r.D.kopi=r.D.litenLås=false;await r.x.skriv();a.ok(!r.M.has(L));
   r.s.n=4;await r.x.skriv(true);a.ok(r.M.has(L));a.equal((await r.les()).n,4)
 }
 {
   const r=prøve();r.s.n=1;await r.x.skriv();const før=r.M.get(F);
   r.s.n=2;await r.x.skriv(true);r.D.litenLås=true;r.s.n=1;await r.x.skriv();
   a.equal(r.M.get(F),før+'\n');a.equal((await r.les()).n,1);
   r.D.litenLås=false;r.s.n=3;await r.x.skriv(true);a.equal((await r.les()).n,3);
   await r.x.skriv();a.equal(r.M.get(F),J(r.s));a.ok(!r.M.has(L))
 }
 for(const feil of ['låstFil','full']){
   const r=prøve();await r.x.skriv();const før=r.M.get(F);
   r.D[feil]=true;r.s.n=6;r.D.kopi=true;
   await a.rejects(r.x.skriv(true),/EBUSY|ENOSPC/);a.equal(r.M.get(F),før);a.equal((await r.les()).n,6);a.equal(r.D.ant,1);
   r.x.day(start-10*864e5).a.A=5;await a.rejects(r.x.skriv(),/EBUSY|ENOSPC/);a.deepEqual(await r.les(),r.s);
   r.s.tilbake=start;r.s.n=0;await a.rejects(r.x.skriv(),/EBUSY|ENOSPC/);a.equal((await r.les()).n,6)
 }
 {
   // Disken har litt igjen, men ikke nok til hele filen. En halv arbeidsfil skal ikke ta plassen til minuttfilen.
   const r=prøve();await r.x.skriv();let ledig=Infinity;const w=r.disk.writeFile;
   r.disk.writeFile=async(f,t)=>{const har=r.M.get(f)?.length||0,rom=ledig+har;if(t.length>rom){r.M.set(f,t.slice(0,rom));ledig=0;throw Error('ENOSPC')}await w(f,t);ledig=rom-t.length};
   r.x.day(start-10*864e5).a.B='x'.repeat(2000);await r.x.skriv();const hel=r.M.get(F);
   r.x.day(start).a.A=7;r.D.kopi=true;ledig=1000;
   await a.rejects(r.x.skriv(true),/ENOSPC/);a.equal(r.M.get(F),hel);a.equal((await r.les()).days['2026-12-31']?.a.A,7)
 }
 for(const [skjult,spill,frist]of [[false,false,15],[true,false,30],[false,true,30]]){
   const r=prøve();Object.assign(r.D,{hidden:skjult,spill});await r.x.skriv();
   r.tid.nå+=(frist*60-1)*1000;await r.x.skriv(true);a.ok(r.M.has(L));
   r.tid.nå+=1000;await r.x.skriv(true);a.ok(!r.M.has(L))
 }
 for(const [t,delta,stor]of [['2026-12-31T23:59:59',2,true],['2027-03-28T01:59:58+01:00',5,false],['2027-10-31T02:59:58+02:00',5,false],['2027-01-01T18:00:00',-20,true],['2027-01-01T18:00:00',7200,true]]){
   const r=prøve(undefined,+new Date(t));await r.x.skriv();r.tid.nå+=delta*1000;r.x.day(r.tid.nå).a.A=2;
   await r.x.skriv(true);a.equal(!r.M.has(L),stor);a.deepEqual(await r.les(),r.s)
 }
 const r=prøve(),g=start-10*864e5;await r.x.skriv();
 const gamle=()=>J(Object.entries(r.s.days).filter(([k])=>k<'2026-12-28'));
 async function vakt(endre){const før=gamle();endre();a.notEqual(gamle(),før);a.ok(r.x.merket());await r.x.skriv(true);a.ok(!r.M.has(L));a.deepEqual(await r.les(),r.s)}
 await vakt(()=>r.x.day(g).a.A=3);await vakt(()=>r.x.laHopp(r.x.key(g),1,10,100));await vakt(()=>r.x.loggAiTid('c0',{t:g+10000},g));
 r.D.under=()=>r.x.day(g).a.A++;await r.x.skriv();delete r.D.under;a.ok(r.x.merket());await r.x.skriv(true);a.deepEqual(await r.les(),r.s);
 r.D.kopi=true;await r.x.skriv(true);a.equal(r.D.ant,2);
 console.log('OK: strømbrudd, skade, eldre utgave, diskfeil, klokke, gamle dager, samtidige endringer og kopi');
 for(const år of [1,3,5]){
   const {data}=historikk(år,new Date(start));data.sanger=[['First','Artist',180]];data.sess.at(-1).mu=[0,1,20];
   const r=prøve(data),mål=async liten=>{const T=[];for(let i=0;i<3;i++){const t=performance.now();await r.x.skriv(liten);T.push(performance.now()-t)}return T.sort((a,b)=>a-b)[1].toFixed(1)};
   const før=await mål(false);data.lytt.push(['Last','Artist',180]);data.sanger.push(['New','Artist',100]);
   r.x.day(start).ly=[data.lytt.length-1,200,15];data.sess.at(-1).mu.push(1,21,15);delete data.days['2026-12-30'];
   const etter=await mål(true);a.deepEqual(await r.les(),JSON.parse(r.x.tekst(data)));
   console.log(år,'år, byte og median ms (i minnet)',Buffer.byteLength(r.M.get(F)),før,Buffer.byteLength(r.M.get(L)),etter)
 }
}
test().catch(e=>{console.error(e);process.exitCode=1});
