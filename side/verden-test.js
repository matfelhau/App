// Bare oppdiktede dager. Kjør med node side/verden-test.js.
process.env.TZ='Europe/Oslo';
const fs=require('node:fs'),a=require('node:assert/strict'),les=n=>fs.readFileSync(__dirname+'/'+n+'.js','utf8');
const del=(n,fra,til)=>{const t=les(n),i=t.indexOf(fra),j=t.indexOf(til,i);a.ok(i>=0&&j>i);return t.slice(i,j)};
const prøv=new Function('store',[
  'let dirty=false;const demo=false,addEventListener=()=>{},document={addEventListener},playing=()=>store.spiller,sammeSom=n=>store.samme?.[n]||n,catOf=n=>store.apps?.[n]?.c,likt=n=>n.toLowerCase(),vis=n=>n,navnEkte=n=>n,HIDE="Ikke mål";',
  'const pluss=(k,n)=>{const d=new Date(k+"T12:00");d.setDate(d.getDate()+n);return key(d)};',del('start','const $=','// Datoene'),les('kart'),del('norgemer','const nEgne','/* ---------- Etappene'),
  del('norgemer','function renskNorge2','const NMDO'),require('./testhjelp.js').setning(les('norgekart'),'function renskAlbum'),
  del('logg','function loggSlaaI','// Øktene'),del('musai','const maKutt','function maAktive'),del('musai','const maBiter','function maLedig'),
  les('norge'),les('verden-byer'),les('verden'),
  'return {verdenPass,verdenEtappe,B:VERDENBYER,reise,renskNorge:s=>{renskNorge(s);renskVerden(s)},verdenStart,verdenGrunn,verdenTall,skrevet:()=>dirty}'
].join('\n'));
const D='2026-01-01',s={days:{},apps:{A:{c:'Spill'},B:{c:'AI'},C:{c:'Annet'},X:{c:'Ikke mål'}}};
const {verdenPass,verdenEtappe,B,reise,renskNorge,verdenStart,verdenGrunn,verdenTall,skrevet}=prøv(s),nå=(k=D)=>verdenTall(verdenGrunn(k));
a.equal(B.length,96);a.equal(new Set(B.map(x=>x.land)).size,59);a.equal(B.filter(x=>x.fly).length,17);
const rad=x=>x*Math.PI/180;let km=0;
for(let i=1;i<B.length;i++){
  const p=B[i-1],q=B[i],b=rad(p.b),c=rad(q.b),l=rad(q.l-p.l);
  const lengde=6371*Math.acos(Math.sin(b)*Math.sin(c)+Math.cos(b)*Math.cos(c)*Math.cos(l));
  a.equal(q.km,q.fly?400:Math.round(lengde),q.n);km+=q.km;
  if(Math.abs(l)>Math.PI)a.deepEqual([p.n,q.n],['Sapporo','Anchorage']);
}
a.equal(km,57993);
s.spiller=true;verdenStart(D);a.equal(s.norge,undefined);a.equal(nå(),null);
s.spiller=false;verdenStart(D);a.ok(skrevet());a.equal(nå().m,0);a.equal(nå().naar(0),undefined);
s.days[D]={mus:590};a.equal(nå().r.P[nå().r.i][0],'Kristiansand');
s.days[D].mus=19010;a.equal(nå().r.neste,'Rovaniemi');a.equal(nå().r.km,1901);
const P=nå().r.P,ank=P.find(([n])=>n==='Anchorage')[1];s.days[D].mus=(ank-200)*10;
a.equal(nå().r.neste,'Anchorage');a.equal(nå().r.igjen,200);
const fly=verdenEtappe(nå());
a.ok(fly.fly);a.equal(fly.andel,.5);a.ok(fly.fra[0]>140&&fly.til[0]<-140);
s.days[D].mus=ank*10-1e-8;a.equal(nå().r.neste,'Vancouver');
s.days[D].mus=598940;
a.equal(verdenEtappe(nå()),null);a.equal(verdenPass(verdenGrunn(D),nå()).length,59);a.equal(nå().r.igjen,0);a.equal(nå().r.P.at(-1)[0],'Oslo');
s.days[D].mus=598940-1e-9;a.equal(nå().r.igjen,0);a.equal(nå().r.km,59894);
s.days[D].mus=598940+10;a.equal(nå().m,598950);a.equal(nå().r.km,59894);
// Gammel fil, eget stopp, passert North Cape og halvveis hjem.
const k1='2025-12-29',k2='2025-12-30',k3='2025-12-31';
s.days={[k1]:{mus:1000,a:{A:120}},[k2]:{mus:18010},[k3]:{mus:9505,a:{A:100}},[D]:{mus:50,a:{A:60}}};
s.norge={egne:[{n:'Egen',km:80}],sett:2000,maal:{n:'Alta',tur:1}};
const gammel=structuredClone(s),N=reise(28515);a.equal(N.nord,false);a.ok(Math.abs(N.km-950.5)<1e-6);
verdenStart(D);const g=verdenGrunn(D),t=verdenTall(g);
a.deepEqual(s.days,gammel.days);a.deepEqual(s.norge.egne,gammel.norge.egne);
a.deepEqual(s.norge.verden,{fra:D,snudd:955.5});a.equal(t.r.km,2916.5);
a.deepEqual(t.r.P.slice(0,N.P.length),N.P.slice().reverse().map(([n,k])=>[n,1901-k]));a.deepEqual(t.r.P,reise(0).P);
a.equal(t.naar(80),k1);a.equal(t.naar(1901),k2);a.equal(t.naar(1901+B[1].km),k3);
a.equal(verdenTall(g,k3).r.km,2851.5);a.equal(verdenTall(g,k2).naar(1902),undefined);
a.deepEqual(verdenPass(g,verdenTall(g,k2)),[{land:'Norway',by:'Lindesnes',k:k1,spill:'A'}]);
a.deepEqual(verdenPass(g,t)[1],{land:'Finland',by:'Rovaniemi',k:k3,spill:'A'});
s.days[k3].a={A:40,Tidligere:50,Z:70};s.apps.Z={c:'Spill'};s.samme={Tidligere:'A'};
a.equal(verdenPass(g,t)[1].spill,'A');
s.skjulte=['A'];a.equal(verdenPass(g,t)[1].spill,'Z');s.skjulte=[];
s.days[k3].a={A:100};
verdenStart('2026-01-02');a.equal(s.norge.verden.fra,D);
// Feil klokke ved innføring. Bare faktisk oppstart/datoskifte retter datoen, aldri spoling.
{
  const data={apps:s.apps,days:{[k3]:{a:{A:60}},[D]:{a:{A:300}},'2026-01-02':{a:{A:180}}}};
  const feil=prøv(data);feil.verdenStart('2026-10-28');
  const rett=prøv(data);rett.renskNorge(data);
  a.equal(rett.verdenTall(rett.verdenGrunn(D)).m,0);
  rett.verdenStart(D);a.equal(data.norge.verden.fra,D);a.ok(rett.skrevet());
  const g=rett.verdenGrunn('2026-01-02');
  a.equal(rett.verdenTall(g).r.km,480);a.equal(rett.verdenTall(g,k3).m,0);
  a.equal(data.norge.verden.fra,D);
  rett.verdenStart(k3);a.equal(data.norge.verden.fra,k3);
}
const kopiert=JSON.parse(JSON.stringify(s)),ny=prøv(kopiert);ny.renskNorge(kopiert);ny.verdenStart('2027-01-01');
a.ok(!ny.skrevet());a.deepEqual(ny.verdenTall(ny.verdenGrunn(D)).r,t.r);
s.norge.verden.snudd='feil';s.norge.verden.tid=[1,'x'];renskNorge(s);a.deepEqual(s.norge.verden,{fra:D,snudd:0});
s.norge.verden.fra='2026-02-29';renskNorge(s);a.equal(s.norge.verden,undefined);a.equal(s.norge.sett,2000);
// Slettes, skjules eller byttes et spill, står reisen og stemplene der de var.
{
  const d=i=>'2026-01-'+String(i).padStart(2,'0'),data={apps:structuredClone(s.apps),days:Object.fromEntries([1,2,3].map(i=>[d(i),{mus:7000,a:{A:200,Z:20}}]))};
  const p=prøv(data),tall=()=>{const g=p.verdenGrunn(d(3)),t=p.verdenTall(g);return[t.m,p.verdenPass(g,t).map(x=>x.land+x.k)]};
  p.verdenStart(d(1));p.verdenStart(d(3));const før=tall();a.equal(før[0],27600);a.deepEqual(data.norge.verden.tid,[220,220,220]);
  data.skjulte=['A'];a.deepEqual(tall(),før);data.skjulte=[];data.apps.A.c='Ikke mål';a.deepEqual(tall(),før);data.apps.A.c='Spill';
  for(const x of Object.values(data.days))delete x.a.A;a.deepEqual(tall(),før);
  const q=prøv(data);q.renskNorge(data);q.verdenStart(d(3));a.deepEqual(data.norge.verden.tid,[220,220,220]);
  data.days[d(3)].a.Z=300;q.verdenStart(d(3));a.equal(q.verdenTall(q.verdenGrunn(d(3))).m,28400);
  // MAYA ble lukket før dagen var ferdig, og åpnet igjen flere dager senere.
  data.days[d(3)].a.Z=320;data.days[d(5)]={a:{Z:30}};prøv(data).verdenStart(d(9));a.deepEqual(data.norge.verden.tid,[220,220,320,0,30]);
}
s.days={};verdenStart(D);s.days[D]={mus:80,a:{A:90,B:30,'VS Code':60,X:30,C:30},akt:{a:[0,3600],b:[0,3600]},t:{C:{0:20,1:10}}};
const h=verdenGrunn(D);a.equal(verdenTall(h).r.km,208);
s.days[D].a.A=420;a.equal(verdenTall(h).r.km,368);
s.skjulte=['A'];a.equal(nå().r.km,118);s.skjulte=[];
s.days[D]={a:{C:60},akt:{a:[0,3600]},t:{C:{18:60}}};a.equal(nå().m,0);
// Vår og høst. To klokketimer med samme nummer deler én pott.
const vår='2026-03-29',høst='2026-10-25';
s.days={[vår]:{a:{C:60},t:{C:{3:60}},akt:{a:[7200,10800]}},[høst]:{a:{C:90},t:{C:{2:90}},akt:{a:[7200,14400]}}};
a.equal(nå(vår).r.km,60);a.equal(nå(høst).r.km,150);
s.days={};for(let i=0;i<1095;i++){const k=new Date(Date.UTC(2026,0,i+1)).toISOString().slice(0,10);s.days[k]={mus:20,a:{A:10}}}
const lang=verdenGrunn('2029-01-01');a.equal(lang.V.length,1095);a.equal(verdenTall(lang).r.km,1095*12);
console.log('OK: 96 byer, 59 steder, 17 fly, 57 993 km, gammel fil, spoling, sommertid og tre år.');
