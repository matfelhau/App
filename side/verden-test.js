// World: kilometerne, avstandene, hvem som får æren, og at Across Norway står urørt. Bare oppdiktede dager. Kjør med node side/verden-test.js.
process.env.TZ='Europe/Oslo';
const fs=require('node:fs'),a=require('node:assert/strict'),{setning}=require('./testhjelp.js'),les=n=>fs.readFileSync(__dirname+'/'+n+'.js','utf8');
const del=(n,fra,til)=>{const t=les(n),i=t.indexOf(fra),j=t.indexOf(til,i);a.ok(i>=0&&j>i);return t.slice(i,j)};
const prøv=new Function('store','bibBuf',[
  'let dirty=false;const demo=false,addEventListener=()=>{},document={addEventListener},sammeSom=n=>store.samme?.[n]||n,catOf=n=>store.apps?.[n]?.c,likt=n=>n.toLowerCase(),vis=n=>n,navnEkte=n=>n,HIDE="Ikke mål",aktiv=(x,s,e)=>Math.max(0,e-s),clamp=x=>x;',
  'const pluss=(k,n)=>{const d=new Date(k+"T12:00");d.setDate(d.getDate()+n);return key(d)};',del('start','const $=','// Datoene'),setning(les('rette'),'delAv'),les('kart'),del('norgemer','const nEgne','/* ---------- Etappene'),
  del('norgemer','function renskNorge2','const NMDO'),setning(les('norgekart'),'function renskAlbum'),les('norge'),les('verden'),
  'return {verdenKm,VESTEG,verdenReise,verdenTil,vePassert,verdenNaar,veTurer,veNeste,veIgjen,veIdag,reise,nVei,renskNorge,skittent:()=>dirty}'
].join('\n'));
const nær=(x,y,t)=>a.ok(Math.abs(x-y)<1e-6,`${t||''} ${x} mot ${y}`),T=(d,kl)=>+new Date(d+'T'+kl),I='2026-01-31';
const apps={A:{c:'Spill'},B:{c:'Spill'},Skjult:{c:'Spill'},Kode:{c:'AI'},Borte:{c:'Ikke mål'},constructor:{c:'Spill'}},tom=()=>({apps,days:{},sess:[],skjulte:['Skjult']});
// Øktene legges etter hverandre, og dagen får de samme minuttene.
const spilt=(s,d,...L)=>{let t=T(d,'10:00');const D=s.days[d]||={a:{}};for(const[n,m]of L){D.a[n]=(Object.hasOwn(D.a,n)?D.a[n]:0)+m;s.sess.push({n,s:t,e:t+m*6e4,m});t+=m*6e4}return s};
// Regelen: én time er 10 000 km.
const P=prøv(tom());a.equal(P.verdenKm(60),1e4);a.equal(P.verdenKm(0),0);nær(P.verdenKm(1),166.66666666666666);
a.deepEqual(P.VESTEG.map(x=>x[1]),[40075,384400,449197,768800,1500000,4371000,38000000,54600000,149600000]);
// Ingenting spilt.
{const R=P.verdenReise(I);a.deepEqual([R.m,R.V.length,R.spill.size,P.vePassert(0),P.veTurer(0)],[0,0,0,0,'']);a.equal(P.verdenNaar(R,40075),null);a.deepEqual(P.veNeste(0),{n:'Around the Earth',igjen:40075,del:0})}
// Teksten under tallet er den største avstanden, rundet ned.
for(const[km,t]of[[40074,''],[40075,'Around the Earth'],[80149,'Around the Earth'],[80150,'2 times around the Earth'],[384399,'9 times around the Earth'],[384400,'To the Moon'],[768799,'To the Moon'],[768800,'To the Moon and back'],[1537599,'To the Moon and back'],[1537600,'Twice to the Moon and back'],[2306400,'3 times to the Moon and back']])a.equal(P.veTurer(km),t,String(km));
a.equal(P.veTurer(1537600,'2 times'),'2 times to the Moon and back');a.equal(P.vePassert(2e8),9);a.equal(P.veNeste(2e8),null);
// Akkurat på en avstand, også når minuttene er brøkdeler, og et halvt minutt før.
for(const[,km]of P.VESTEG){const m=km*.006,s=spilt(tom(),'2026-01-02',['A',m*.3],['A',m*.7]),p=prøv(s),R=p.verdenReise(I);nær(p.verdenKm(R.m),km);a.equal(p.verdenNaar(R,km)?.n,'A',String(km));a.equal(p.vePassert(p.verdenKm(R.m)),P.VESTEG.findIndex(x=>x[1]===km)+1);
  const q=prøv(spilt(tom(),'2026-01-02',['A',m-.5]));a.equal(q.verdenNaar(q.verdenReise(I),km),null)}
// Dagen og spillet: 240,45 minutter er jorda rundt. Rekkefølgen på øktene avgjør, ikke hvem som har mest den dagen.
{
  const s=spilt(spilt(tom(),'2026-01-01',['A',200]),'2026-01-02',['B',30],['A',20],['B',300]),p=prøv(s),R=p.verdenReise(I);
  a.deepEqual(p.verdenNaar(R,40075),{k:'2026-01-02',n:'A'});a.equal(p.verdenTil(R,'2026-01-01'),200);a.equal(p.verdenTil(R,'2025-12-31'),0);a.equal(p.verdenTil(R,''),550);
  // En økt slettes, og avstanden er ikke lenger nådd.
  s.sess=s.sess.filter(x=>x.s<T('2026-01-02','10:50'));s.days['2026-01-02'].a={A:20,B:5};a.equal(p.verdenNaar(p.verdenReise(I),40075),null);
  // Et helt spill slettes.
  const u=spilt(spilt(tom(),'2026-01-01',['A',300]),'2026-01-03',['B',250]),q=prøv(u);a.equal(q.verdenNaar(q.verdenReise(I),40075).k,'2026-01-01');
  delete u.days['2026-01-01'].a.A;u.sess=u.sess.filter(x=>x.n!=='A');a.deepEqual(q.verdenNaar(q.verdenReise(I),40075),{k:'2026-01-03',n:'B'});
}
// Skjulte spill, koding og det som ikke måles, er i ingen tall. Musa og kodingen flytter deg ikke.
{
  const s=spilt(tom(),'2026-01-02',['Skjult',500],['Kode',500],['Borte',500],['constructor',60]);s.days['2026-01-02'].mus=5e4;const p=prøv(s),R=p.verdenReise(I);
  a.equal(R.m,60);a.deepEqual([...R.spill.keys()],['constructor']);s.skjulte.push('constructor');a.equal(p.verdenReise(I).m,0);
}
// To navn på samme spill er ett spill.
{const s=spilt(tom(),'2026-01-02',['Gammelt',60],['A',60]);s.samme={Gammelt:'A'};const R=prøv(s).verdenReise(I);a.deepEqual([...R.spill],[['A',120]])}
// Bare timer fra før MAYA: de har ingen dag. Med mer spill etterpå får det neste en dag.
{
  const s=tom();s.foer={A:300,Skjult:9e5};const p=prøv(s),R=p.verdenReise(I);a.deepEqual(p.verdenNaar(R,40075),{});a.equal(R.V.length,0);a.equal(p.verdenNaar(R,384400),null);
  spilt(s,'2026-01-05',['B',2100]);a.deepEqual(p.verdenNaar(p.verdenReise(I),384400),{k:'2026-01-05',n:'B'});a.equal(p.verdenTil(p.verdenReise(I),'2026-01-01'),300);
}
// En økt over midnatt deles på dagene. Uten økter får spillet med mest tid æren.
{
  const s=tom();s.days={'2026-01-01':{a:{A:60}},'2026-01-02':{a:{A:200,B:10}}};s.sess=[{n:'A',s:T('2026-01-01','23:00'),e:T('2026-01-02','03:20'),m:260},{n:'B',s:T('2026-01-02','04:00'),e:T('2026-01-02','04:10'),m:10}];
  const p=prøv(s);a.deepEqual(p.verdenNaar(p.verdenReise(I),40075),{k:'2026-01-02',n:'A'});s.sess=[];s.days={'2026-01-01':{a:{A:100,B:200}}};a.equal(p.verdenNaar(p.verdenReise(I),40075).n,'B');
}
// Dager fram i tid, og det ødelagte, teller ikke.
{const s=spilt(tom(),'2026-02-09',['A',60]);s.days.tull={a:{A:60}};s.days['2026-01-09']={a:{A:NaN,B:-4}};a.equal(prøv(s).verdenReise(I).m,0)}
// Ingenting skrives: World leser bare, og store.norge med verden står som den var.
{
  const s=spilt(tom(),'2026-01-02',['A',500]);s.days['2026-01-02'].mus=1000;s.norge={sett:20,verden:{fra:'2026-01-02',snudd:0,vist:7,tid:[220,90]},egne:[{n:'Egen',km:80}]};const før=structuredClone(s),p=prøv(s);
  p.renskNorge(s);p.verdenReise(I);a.deepEqual(s,før);a.ok(!p.skittent());
  // Across Norway beholder det som alt var låst, og går videre bare med musa.
  a.equal(p.nVei().m,1000+2200);s.days['2026-01-03']={a:{A:600},mus:50};a.equal(p.nVei().m,1000+2200+900+50);a.deepEqual(s.norge,før.norge);
  for(const[ut,inn]of[[{fra:'2026-01-02',snudd:0},{fra:'2026-01-02',snudd:'feil',tid:[1,'x']}],[undefined,{fra:'2026-02-29'}]]){s.norge.verden=inn;p.renskNorge(s);a.deepEqual(s.norge.verden,ut)}
}
a.deepEqual([P.reise(0).neste,P.reise(590).P[P.reise(590).i][0],P.reise(19010).igjen,P.reise(9e9).km],['Kristiansand','Kristiansand',0,1901]);
// Tre år med tusenvis av økter.
{
  const s=tom();for(let i=0;i<1095;i++){const k=new Date(Date.UTC(2023,1,i+1)).toISOString().slice(0,10);spilt(s,k,['A',70],['B',50],['A',30],['Skjult',20])}
  let t=1e9;for(let n=0;n<3;n++){const p=prøv(s),t0=performance.now(),R=p.verdenReise(I);a.equal(R.m,1095*150);nær([...R.spill.values()].reduce((x,y)=>x+y),R.m);for(const[,km]of P.VESTEG)p.verdenNaar(R,km);t=Math.min(t,performance.now()-t0)}a.ok(t<150,t+' ms');console.log('tre år:',t.toFixed(1),'ms')
}
console.log('OK: regelen, avstandene, økt for økt, skjult, slettet, før MAYA, midnatt, Across Norway urørt og tre år.');
