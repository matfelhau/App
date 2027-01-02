// Opptak og Clips: filer som blir borte og kommer tilbake, og tall som finnes i to opptak. node program/opptakgjennomgang-test.js
// Bare små prøvefiler i en midlertidig mappe. Navnene og tallene er oppdiktede.
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),a=require('node:assert/strict'),test=require('node:test');
const T0=Date.UTC(2027,0,5,18),mappe=t=>{const D=fs.mkdtempSync(path.join(os.tmpdir(),'gjennomgang-'));t.after(()=>fs.rmSync(D,{recursive:true,force:true}));return D};
const lag=(DIR,mer={})=>require('./src/opptak')({DIR,HOME:DIR,fs,path,videoer:()=>DIR,si(){},papirkurv:async f=>fs.renameSync(f,path.join(DIR,'kurv',path.basename(f))),...mer});
const start=(t,N=['Alfa'],mer)=>{const DIR=mappe(t),L=[];fs.mkdirSync(path.join(DIR,'kurv'));fs.mkdirSync(path.join(DIR,'opptak'));N.forEach((n,i)=>{const m=path.join(DIR,'MAYA Clips',n);fs.mkdirSync(m,{recursive:true});const f=path.join(m,`${n} ${i}.mp4`);fs.writeFileSync(f,'x'.repeat(10+i));L.push({id:'prove'+i,f,type:i%2?'okt':'klipp',n,s:T0+i,l:15,b:10+i,spor:[],m:[],hold:1,navn:'Navn '+i})});
  fs.writeFileSync(path.join(DIR,'opptak','liste.json'),JSON.stringify(L));const o=lag(DIR,mer);return{DIR,o,L,les:async(q=o)=>JSON.parse(await q.LES['opptakliste:']()).l,kurv:x=>path.join(DIR,'kurv',path.basename(x.f))}};

test('En spillmappe som flyttes bort og tilbake, har navn og stjerner igjen',async t=>{
  const{DIR,les}=start(t,['Alfa','Beta']),m=path.join(DIR,'MAYA Clips','Alfa');fs.renameSync(m,m+' flyttet');a.deepEqual((await les()).map(x=>x.id),['prove1']);
  fs.renameSync(m+' flyttet',m);const L=await les(lag(DIR));a.deepEqual(L.map(x=>[x.id,x.navn,x.hold]),[['prove0','Navn 0',1],['prove1','Navn 1',1]]);a.ok(L.every(x=>!('vekk'in x)));
});
test('Et klipp slettet i MAYA og hentet fra papirkurven er tilbake, også etter omstart',async t=>{
  const{DIR,o,L,les,kurv}=start(t,['Alfa','Alfa','Beta']);await o.SKRIV['opptakslett:']('prove0,prove2');a.deepEqual((await les()).map(x=>x.id),['prove1']);
  fs.renameSync(kurv(L[0]),L[0].f);a.deepEqual((await les()).map(x=>x.id),['prove0','prove1']);const ny=lag(DIR);fs.renameSync(kurv(L[2]),L[2].f);const S=await les(ny);a.deepEqual(S.map(x=>x.navn),['Navn 0','Navn 1','Navn 2']);
  await ny.SKRIV['opptakslett:']('prove0');a.deepEqual((await les(ny)).map(x=>x.id),['prove1','prove2']);
});
test('En annen fil med det samme navnet er ikke opptaket som ble slettet',async t=>{
  const{o,L,les}=start(t);await o.SKRIV['opptakslett:']('prove0');fs.writeFileSync(L[0].f,'noe helt annet, og lengre');a.deepEqual(await les(),[]);
});
test('Et opptak tatt ut av Clips med disken borte, kommer ikke tilbake av seg selv',async t=>{
  const{DIR,o,les}=start(t),m=path.join(DIR,'MAYA Clips');fs.renameSync(m,m+'2');await o.SKRIV['opptakglem:']('prove0');fs.renameSync(m+'2',m);a.deepEqual(await les(),[]);
});
test('Slettes musikkhistorikken, går sangen på slettede klipp også',async t=>{
  const{DIR,o,L,les,kurv}=start(t);o.SKRIV['opptaksang:'](JSON.stringify({prove0:['Sang','Artist']}));await o.SKRIV['opptakslett:']('prove0');o.SKRIV['opptaksang:']('');
  a.ok(!fs.existsSync(path.join(DIR,'opptak','borte.json'))||!fs.readFileSync(path.join(DIR,'opptak','borte.json'),'utf8').includes('Artist'));fs.renameSync(kurv(L[0]),L[0].f);a.equal((await les())[0].sang,undefined);
});
test('Sangene som spilte i et opptak: pause, hull og sletting',async t=>{
  const{DIR,o,les}=start(t,['Alfa','Beta']),{leggHort,spilt}=o._,H=[],m=(s,f,...v)=>leggHort(H,{v,s:s*1e3,f:f*1e3}),A=['A','X','Spotify'],B=['B','Y','TIDAL'];
  m(1030,1000,...A);m(1060,1000,...A);m(1090,1075,...B);a.deepEqual(H,[[1e6,1075e3,...A],[1075e3,109e4,...B]]);
  // Pause i ti minutter, så fortsetter den samme sangen: pausen står tom
  m(1690,1630,...B);m(1720,1630,...B);a.deepEqual(H.slice(2),[[163e4,172e4,...B]]);m(2500,1800,...B);a.deepEqual(H.at(-1),[243e4,25e5,...B]);m(3100,2450,...B);a.deepEqual(H.at(-1),[31e5,31e5,...B]);m(3000,2900,...A);a.equal(H.length,5);
  a.deepEqual(spilt(H,107e4,3e4),[[0,5,...A],[5,20,...B]]);a.deepEqual(spilt([[0,5,...A],[5,20,...B]],4,6,1e3),[[0,1,...A],[1,6,...B]]);a.deepEqual(spilt(H,12e5,3e4),[]);a.deepEqual(spilt(undefined,0,9),[]);
  const sp=[[0,5,...A],[5,15,...B]],W=x=>o.SKRIV['opptaksang:'](typeof x==='string'?x:JSON.stringify(x));W({prove0:{sang:A,sp}});a.deepEqual((await les())[0].sp,sp);W({prove0:{sp:[sp[1]]}});let x=(await les())[0];a.deepEqual([x.sang,x.sp,x.navn],[undefined,[sp[1]],'Navn 0']);
  W({prove0:{sang:A,sp:[['feil']]}});x=(await les())[0];a.deepEqual([x.sang,x.sp],[A,undefined]);W({prove0:{sang:A,sp}});W('');a.ok(!fs.readFileSync(path.join(DIR,'opptak','liste.json'),'utf8').includes('Spotify'));W({prove0:{sang:A,sp}});W({prove0:null});x=(await les())[0];a.deepEqual([x.sang,x.sp],[undefined,undefined]);
});
test('Listen over slettede kan ikke skrives: klippet er slettet likevel',async t=>{
  const DIR0=[];const s=start(t,['Alfa'],{fs:{...fs,renameSync(f,g){if(path.basename(g)==='borte.json')throw Object.assign(Error('ENOSPC'),{code:'ENOSPC'});fs.renameSync(f,g)}}});await s.o.SKRIV['opptakslett:']('prove0');a.deepEqual(await s.les(),[]);
});
test('Show in folder sier fra når filen er borte',async t=>{
  let vist=0;const{o,L}=start(t,['Alfa'],{vis:()=>vist++});await o.SKRIV['opptakvis:']('prove0');a.equal(vist,1);fs.rmSync(L[0].f);await a.rejects(async()=>o.SKRIV['opptakvis:']('prove0'),/ENOENT/);a.equal(vist,1);
});

// Biter som ikke lot seg lagre, på en disk som er koblet fra. Trenger ffmpeg på PATH, men den lager ingenting.
test('Biter på en disk som er koblet fra, er ikke slettet, og glemmes ikke',{skip:process.platform==='win32'},async t=>{
  const DIR=mappe(t),A=path.join(DIR,'MAYA Clips'),m=path.join(A,'Recording now','abcdefg'),kurv=[];let st;fs.mkdirSync(m,{recursive:true});fs.writeFileSync(m+'/bilde0-00001.mkv','x');
  const o=lag(DIR,{win32:false,spawn:require('node:child_process').spawn,ffmpeg:'ffmpeg',kodere:['libx264'],taster(){},si:t=>st=JSON.parse(t),papirkurv:async f=>{kurv.push(f);fs.rmSync(f,{recursive:true})}});await o.SKRIV['opptakvalg:']('{"paa":false}');for(let i=0;i<200&&st?.rester?.n!==1;i++)await new Promise(r=>setTimeout(r,25));a.equal(st.rester.n,1);
  fs.renameSync(A,A+'2');for(const v of['slett','igjen']){await a.rejects(async()=>o.SKRIV['opptakrester:'](v),/FRAKOBLET/);a.equal(st.rester.n,1)}
  fs.renameSync(A+'2',A);await o.SKRIV['opptakrester:']('slett');a.deepEqual(kurv,[m]);a.equal(st.rester.n,0);
});

/* ---------- Tall som finnes i to opptak ---------- */
const NTE='Neverness to Everness',les=f=>{try{return JSON.parse(fs.readFileSync(f,'utf8'))}catch{return null}},skriv=(f,o)=>{fs.mkdirSync(path.dirname(f),{recursive:true});fs.writeFileSync(f,JSON.stringify(o))};
const dekket=(x,A)=>x.type==='klipp'&&A.some(o=>o.type==='okt'&&o.n===x.n&&o.s<=x.s+1e3&&o.s+o.l*1e3>=x.s+x.l*1e3-1e3);
const SD=require('./src/sider.js')(),kamp=(t,til,d)=>({t,til,type:'kamp',k:'Test Hall',d,n:9,sikker:true});
const jobber=(ROT,liste)=>{const f={fs,path,ROT,opptak:{exe:'ff',klar:async()=>{},liste:()=>liste},klar:async()=>{},les,skriv,iro:f=>f(),slettet:()=>false,dekket,paa:()=>true,logg(){}};return{side:require('./src/sidejobb.js')({...f,SD}),kamp:require('./src/kampjobb.js')({...f,KM:require('./src/kamper.js')})}};
test('En økt som er lest og slettet, dekker fortsatt klippet fra den',t=>{
  const R=mappe(t),v=path.join(R,'v.mp4');fs.writeFileSync(v,'x');for(const[n,m,V]of[[NTE,'sider',SD.VERSJON],['Honkai: Star Rail','kamper',1]]){
    const L=[{id:'klippa',n,type:'klipp',s:T0+60e3,l:60,f:v}],id='okt'+m;skriv(path.join(R,m,id+'.json'),{v:V,n,type:'okt',s:T0,l:600,e:[],k:[]});
    const J=jobber(R,L)[m==='sider'?'side':'kamp'];a.deepEqual(J.jobb.finn(),[]);L.push({id:'klippb',n,type:'klipp',s:T0+900e3,l:60,f:v});a.deepEqual(J.jobb.finn().map(x=>x.for),['klippb'])}
});
test('En kamp som er med i to klipp, telles én gang',t=>{
  const R=mappe(t),v=path.join(R,'v.mp4');fs.writeFileSync(v,'x');const K=(id,s,l,e)=>skriv(path.join(R,'sider',id+'.json'),{v:SD.VERSJON,n:NTE,type:'klipp',s,l,e});
  // Kampen ble vunnet kl. T0+100 s. Bare det første klippet har hele, og det finnes ikke lenger.
  K('klippa',T0,120,[kamp(60,100,{sek:40,fiender:4,hvem:[[42,7777],[42,8888]]})]);K('klippb',T0+80e3,120,[kamp(1,20.6,{fiender:4,hvem:[[42,8888]]}),kamp(60,100,{sek:40,fiender:4,hvem:[[42,7777],[42,8888]]})]);
  const F=jobber(R,[{id:'klippb',n:NTE,type:'klipp',s:T0+80e3,l:120,f:v}]).side.funn().filter(e=>e.type==='kamp');a.equal(F.length,2);a.equal(F[0].d.sek,40);a.equal(F[0].d.hvem.length,2);a.deepEqual([F[0].id,F[0].t],['klippb',1]);
});
test('Det ryddingen beholder: kampen fra starten, og trekket fra forrige gang telleren ble lest',t=>{
  const R=mappe(t),G=(t,til,v)=>({type:'garanti',k:'Limited Board',t,til,sikker:true,d:{v,tak:90}}),E=[{type:'kamp',t:1000,til:1151,sikker:true,d:{sek:151}},{type:'kamp',t:2000,til:2090,sikker:true,d:{}},G(100,110,10),G(150,200,20),G(290,300,30),G(900,910,1),G(3000,3001,1)],FOR=[{id:'for',spill:NTE,type:'garanti',k:'Limited Board',sikker:true,kl:T0-9e6,d:{v:3}},{id:'for',spill:NTE,type:'garanti',k:'Limited Board',sikker:true,kl:T0-8e6,d:{v:10}}];
  const ut=require('./src/leseopptak.js')({fs,path,DIR:R,spawn(){},crypto:require('node:crypto'),kode:{},oppskrifter:require('./src/oppskrifter.js')({battlepass:()=>null}),opptak:{liste:()=>[],logg(){}},gittOpp:()=>false,sider:SD,kampjobb:f=>({...require('./src/kampjobb.js')({...f,KM:require('./src/kamper.js')}),kamper:()=>[]}),sidejobb:()=>({ett:()=>E,funn:()=>FOR,daglig:()=>[]})}).rydding;
  const d=ut.deler([{id:'okt',n:NTE,s:T0,l:4000}]).get('okt');a.deepEqual(d.k,[[998,1153],[1998,2092]]);a.deepEqual(d.p,[[105,170],[195,310],[295,920]]);a.equal(d.pn,20);
  // Endte økta før på et annet tall, eller vet ikke MAYA hva den endte på, blir fem minutter før den første lesingen med.
  E.splice(0,99,G(900,910,40));const p=()=>ut.deler([{id:'okt',n:NTE,s:T0,l:4000}]).get('okt').p;a.deepEqual(p(),[[600,920]]);FOR.length=0;a.deepEqual(p(),[[600,920]]);
  for(const q of[{kl:T0+5e5},{spill:'Silver Palace'},{k:'Arc Board'},{id:'okt'}]){FOR.splice(0,9,{id:'for',spill:NTE,type:'garanti',k:'Limited Board',sikker:true,kl:T0-9e6,d:{v:40},...q});a.deepEqual(p(),[[600,920]],JSON.stringify(q))}
  FOR.splice(0,9,{id:'for',spill:NTE,type:'garanti',k:'Limited Board',sikker:true,kl:T0-9e6,d:{v:40}});a.deepEqual(p(),[]);
  // Lang tid mellom to lesinger: trekkene er et sted imellom, så alt imellom blir med.
  E.splice(0,99,G(100,110,40),G(1310,1320,80));a.deepEqual(p(),[[105,1330]]);
  for(const[n,v]of[[NTE,'pd'],['Honkai: Star Rail','kd'],['Genshin Impact','d'],['Brown Dust 2','pd'],['Silver Palace','pd'],['Wuthering Waves','d'],['Stella Sora',''],['Hades II','']])a.equal(ut.kan({n}),v,n);
});
test('To like kamper etter hverandre i samme opptak er to',t=>{
  const R=mappe(t);skriv(path.join(R,'sider','klippa.json'),{v:SD.VERSJON,n:NTE,type:'okt',s:T0,l:120,e:[kamp(10,14,{hvem:[[1,100]]}),kamp(15,18,{hvem:[[1,100]]})]});a.equal(jobber(R,[]).side.funn().length,2);
});
