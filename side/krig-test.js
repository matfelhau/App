// node side/krig-test.js. Bare oppdiktede minutter.
process.env.TZ='Europe/Oslo';
const fs=require('node:fs'),assert=require('node:assert/strict'),kilde=fs.readFileSync(__dirname+'/krig.js','utf8');
const key=t=>{const d=new Date(t);return[d.getFullYear(),d.getMonth()+1,d.getDate()].map(n=>String(n).padStart(2,'0')).join('-')};
const tid=k=>+new Date(k+'T00:00:00'),pluss=(k,n)=>{const d=new Date(tid(k));return key(d.setDate(d.getDate()+n))};
const lagret=x=>JSON.parse(JSON.stringify(x,(_,v)=>typeof v==='number'?Math.round(v*100)/100:v));
const storrelse=x=>Buffer.byteLength(JSON.stringify(x));
function lag(K=8,aar=0,start='2026-01-01'){
  const store={days:{},skjulte:[],navn:{}};
  let foran=false;
  function spill(k,i,m){(store.days[k]||={a:{}}).a['G'+i]=m}
  for(let i=0;i<K;i++)spill(pluss(start,-1-i),i,60);
  for(let i=1;i<=365*aar;i++)spill(pluss(start,-i),i%K,75);
  function last(){
    const hjelp={key,pluss,store,playing:()=>foran,catOf:n=>n.startsWith('G')?'Spill':'Annet',likt:n=>n,vis:n=>store.navn[n]||n,navnEkte:n=>store.navn[n]||n,skjulteNavn:()=>new Set(store.skjulte)};
    const f=new Function(...Object.keys(hjelp),'let dirty=false;'+kilde+';return krig')(...Object.values(hjelp));
    f.rensk(store);return f;
  }
  const f=last(),sjekk=k=>f.sjekk(tid(k));
  return{store,f,spill,last,sjekk,spiller:x=>foran=x};
}
const start='2026-01-01';
for(const K of [0,7,8,20,40,60]){
  const {sjekk,store,spill,spiller}=lag(K);
  spiller(true);assert.equal(sjekk(start),null);assert.equal(store.krig,undefined);spiller(false);
  store.days['2025-12-31']={a:{G0:K?60:0,Editor:500,G999:59.99}};
  const r=sjekk(start);
  if(K<8){assert.equal(r.ant,K);continue}
  const n=Math.min(40,K);
  assert.equal(r.navn.length,n);assert.equal(r.navn.at(-1),'G'+(n-1));
  assert.equal(r.idag.E.length,17*n);assert(r.land.every(x=>x>0));assert(r.idag.S.every((i,k)=>r.idag.E[i]===k));
  assert.equal(sjekk(start),r);
  spill(start,200,120);assert.deepEqual(sjekk(start).navn,r.navn);
  assert.deepEqual(sjekk('2026-01-08').idag,r.idag);
}
{
  const {f}=lag(),v=f.vaner([],8),kart=f.oy(21,8),d=f.startDag(21,kart,8);
  assert.equal(v.F,3.07);assert.equal(v.su,1);
  const vaner=f.vaner(Array.from({length:60},()=>[60,0,0,0,0,0,0,0]),8);
  assert.equal(vaner.u[0],7);assert.equal(vaner.su,7);assert.equal(vaner.F,3.07);
  assert.equal(f.leder([4,4,3],[2,1,0]),1);
  const G=Array(8).fill(0);G[1]=9.99;
  assert.deepEqual(f.dag(kart,v,d,G),d);
  G[1]=60;
  const liten=f.dag(kart,{...vaner,F:.1},d,G);
  assert.equal(liten.rest[1],.9);assert.equal(liten.spilt,1);
  d.E=d.E.map(e=>e===1?0:e);
  const tilbake=f.dag(kart,v,d,G);
  assert.equal(tilbake.E[d.S[1]],1);assert(tilbake.E.filter(e=>e===1).length>1);
  let ettern=f.dag(kart,v,tilbake,G);
  for(let i=0;i<7;i++)ettern=f.dag(kart,v,ettern,G.map(()=>0));
  assert.equal(ettern.spilt,2);
}
{
  const {store,spill,sjekk,f,last}=lag(20);
  const r=sjekk(start);spill(start,0,130);
  const spilt=sjekk(start);assert.notDeepEqual(spilt.land,r.land);
  spill(start,0,0);assert.deepEqual(sjekk(start).land,r.land);
  spill(start,0,130);spill('2026-01-02',1,100);
  const svar=sjekk('2026-01-02');
  spill(start,0,0);assert.deepEqual(sjekk('2026-01-02').idag,svar.idag);
  store.krig=lagret(store.krig);assert.deepEqual(last().sjekk(tid('2026-01-02')).idag,svar.idag);
  const kopi=JSON.stringify(store.krig);assert.equal(sjekk(start),null);assert.equal(JSON.stringify(store.krig),kopi);
  store.skjulte=['G0'];const skjult=sjekk('2026-01-02');
  assert.equal(skjult.navn[0],null);assert.equal(skjult.vaken[0],false);
  assert(!JSON.stringify(skjult).includes('"G0"'));
  store.skjulte=[];const foer=sjekk('2026-01-03');
  f.flytt(store,'G1','G0');const etter=sjekk('2026-01-03');
  assert.equal(etter.land[0],foer.land[0]+foer.land[1]);assert.equal(etter.land[1],0);
  f.flytt(store,'G0','G90');assert.equal(sjekk('2026-01-03').navn[0],'G90');
  store.krig.dager[1]='ødelagt';f.rensk(store);assert.equal(store.krig.dager[1],null);
  assert.deepEqual(sjekk('2026-01-03').land,etter.land);
}
// Verken Arcade eller månedsvisningen kan lese en skadet dag som en kartstreng.
{
  const {sjekk,f}=lag(20);
  const r=sjekk('2026-01-06'),D=r.dager.slice();
  // Et gyldig slag på dag 1. Ingen ekstra erobringer i hullet på dag 2 og 3.
  D[1]+='AB';D[0]=D[2]=D[3]=null;
  const L=f.visDager({...r,dager:D});
  assert.equal(L.length,D.length+1);assert.equal(L.at(-1),r.idag);
  for(const i of [0,2,3]){assert.deepEqual(L[i].E,L[1].E);assert.deepEqual(L[i].tatt,[]);assert.equal(D[i],null)}
  assert.deepEqual(L[1].tatt,[[0,1]]);assert.deepEqual(L[4],f.les(D[4],20));
}
// Feil dato ved oppstart skal ikke avslutte desember. Prøv også omstart i mai.
{
  const des='2026-12-15',mai='2027-05-12',jan='2027-01-02';
  const {store,sjekk,spill,last}=lag(8,0,'2026-12-01');
  spill(des,0,90);const før=sjekk(des);
  const fram=sjekk(mai);assert.equal(fram.m,'2027-05');
  store.krig=lagret(store.krig);
  const f=last(),tilbake=f.sjekk(tid(des));
  assert.ok(tilbake);assert.deepEqual(tilbake.idag,før.idag);
  spill(des,1,80);const rett=f.sjekk(tid(des));assert.notDeepEqual(rett.land,før.land);
  f.sjekk(tid(mai));
  const januar=f.sjekk(tid(jan));assert.equal(januar.m,'2027-01');
  assert.deepEqual(januar.hist.map(h=>h.m),['2026-12']);
  assert.deepEqual(januar.hist[0].land,rett.land);
  spill(jan,0,20);f.sjekk(tid(jan));
  assert.equal(f.sjekk(tid(des)),null);assert.equal(store.krig.hist.length,1);
}
for(const [start,ant] of [['2026-02-01',28],['2024-02-01',29],['2026-03-01',31],['2026-10-01',31],['2026-12-01',31]]){
  const {store,spill,sjekk,f}=lag(8,0,start);
  spill(pluss(start,ant-1),1,190);sjekk(start);
  const slutt=sjekk(pluss(start,ant-1));assert.equal(slutt.dager.length,ant);
  spill(pluss(start,ant+2),0,30);
  const ny=sjekk(pluss(start,ant+2));assert.equal(ny.hist.length,1);
  assert.deepEqual(ny.hist[0].land,slutt.land);assert.equal(ny.hist[0].vinner,slutt.vinner);
  assert.notDeepEqual(ny.kart.L,slutt.kart.L);
  const kopi=JSON.stringify(store.krig);assert.equal(sjekk(start),null);assert.equal(JSON.stringify(store.krig),kopi);
  store.krig.hist.unshift(null,{...ny.hist[0],kart:'feil'});f.rensk(store);assert.equal(store.krig.hist.length,1);
  store.skjulte=['G1'];assert(!JSON.stringify(sjekk(pluss(start,ant+2))).includes('"G1"'));
}
{
  const {store,sjekk,spill,last}=lag(36,3);
  for(let i=0;i<31;i++){spill(pluss(start,i),i%7,120);spill(pluss(start,i),(i+1)%7,60)}
  const r=sjekk('2026-01-31'),aktiv=storrelse(store.krig);
  const kopi=lagret(store.krig);store.krig=kopi;
  assert.deepEqual(last().sjekk(tid('2026-01-31')).idag,r.idag);
  spill('2026-02-01',0,30);sjekk('2026-02-01');
  console.log('36 spill etter tre år. Aktiv 31. januar:',aktiv,'byte. Avsluttet:',storrelse(store.krig.hist[0]),'byte.');
}
// Skjulte visningsnavn skal heller ikke lekke fra avsluttede måneder.
{
  const {store,sjekk}=lag(9);
  store.navn.G0='Privat';store.skjulte=['Privat'];
  assert(!sjekk(start).navn.includes('G0'));
  store.skjulte=[];sjekk('2026-02-01');
  store.skjulte=['Nytt'];delete store.days['2025-12-30'].a.G1;sjekk('2026-03-01');
  store.navn.G1='Nytt';
  const r=sjekk('2026-03-01');
  assert(!JSON.stringify(r).includes('"G1"'));
}
// Én sovende nabo på seks ruter. Under ti minutter gir ikke slag.
// Hovedstaden ved grensen er den eneste ruten angriperen grenser til.
{
  const {f}=lag(),NB=Array.from({length:12},(_,i)=>[i-1,i+1].filter(j=>j>=0&&j<12));
  const d={E:Array.from({length:12},(_,i)=>+(i>=6)),S:[0,6],sist:[-99,-99],rest:[0,0],rekkefolge:[],spilt:0,fro:123,tatt:[]};
  const v={u:[1,1],su:1,F:1};
  for(const alder of [1,2,3,4]){
    const før={...d,spilt:4,sist:[4,5-alder]};
    const r=f.dag({NB},v,før,[60,0]);
    assert.equal(r.E[6],alder===4?0:1);
    assert.deepEqual(r.tatt,alder===4?[[0,1]]:[]);
    assert.equal(r.E.filter(e=>e===1).length,alder===4?0:6);
  }
  const stor={...d,E:d.E.map((e,i)=>i===5?1:e),S:[0,5]};
  assert.deepEqual(f.dag({NB},v,stor,[60,0]).E,stor.E);
}
// Samme måned i én omgang eller med omstart hver kveld.
{
  const a=lag(40,3),b=lag(40,3);a.sjekk(start);
  for(let i=0;i<31;i++){
    const k=pluss(start,i);
    for(const x of [a,b]){x.spill(k,i%5,90.125);x.spill(k,10+i%3,32.789)}
    b.last().sjekk(tid(k));b.store.krig=lagret(b.store.krig);
  }
  const r=a.sjekk('2026-02-01'),t=b.last().sjekk(tid('2026-02-01'));
  assert.deepEqual(r.hist,t.hist);assert.equal(r.hist[0].land.reduce((x,y)=>x+y),680);
}
console.log('OK: spillutvalg, balanse, øy, gjenkomst, skjuling, sammenslåing, retting, omstart, datoer og klokke.');
