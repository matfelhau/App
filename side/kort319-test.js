// Månedskort samme dag som en lesing fra et opptak. Bare oppdiktede kjøp. Kjør med node side/kort319-test.js.
process.env.TZ='Europe/Oslo';
const a=require('node:assert/strict'),les=n=>require('node:fs').readFileSync(__dirname+'/'+n+'.js','utf8'),i=les('innst'),kode=les('penger')+i.slice(i.indexOf('function tilFør('),i.indexOf('// Sletting beholder tomme'));
const lag=new Function('Date','document',"const addEventListener=()=>{},iAar=()=>new Date().toLocaleDateString('sv-SE').slice(0,4),p2=n=>String(n).padStart(2,'0');"+kode+`
  const store={},loaded=true,demo=false,venterPåFil=()=>false,save=()=>{},say=()=>{},draw=()=>{},$=()=>({close(){}}),
    has=Object.hasOwn,glBort=()=>{},erObj=x=>!!x&&typeof x==='object'&&!Array.isArray(x),uid=()=>'manuell'+ ++nr;
  const p2=n=>String(n).padStart(2,'0'),mndFlytt=(m,d)=>{const[y,n]=m.split('-');return key(new Date(+y,n-1+d,1)).slice(0,7)},iAar=()=>key(Date.now()).slice(0,4);
  const key=t=>new Date(t).toLocaleDateString('sv-SE'),from=d=>new Date(d+'T00:00:00'),pluss=(d,n)=>{const x=from(d);x.setDate(x.getDate()+n);return key(x)};
  // Ett spill med ett navn, og en dag som begynner kl. 05. Navnene og dagene har egne prøver i gachagjennomgang-test.
  const gsNavn=n=>n,gsSamme=(a,b)=>a===b,gqValg=()=>({nt:240}),gqStart=(nt,t)=>key(t-5*36e5);
  let undone,nr=0;
  const n='Neverness to Everness';
  return {
    les:v=>pzForslag({[n]:{kort:{v,kl:Date.now()}}}),
    svar:ja=>pzSvar(store.penger.f[0].id,ja),
    legg:()=>pzInn({d:key(Date.now()),n,t:'kort',p:'Riftcrystal Mining Permit',b:59,k:'selv'}),
    last:()=>{store.penger=JSON.parse(JSON.stringify(store.penger));renskPenger(store)},
    p:()=>store.penger,slutt:()=>pzKort()[0]?.slutt
  }
`);
function ny(d){
  let t=+new Date(d+'T12:00:00');
  return {...lag(class extends Date {static now(){return t}},{addEventListener(){}},()=>{}),senere:()=>t+=36e5}
}
for(const d of ['2026-12-29','2026-12-31','2027-03-28','2027-10-31']){
  const x=ny(d);x.les(60);x.svar(true);x.senere();x.legg();x.last();x.senere();x.les(90);
  a.equal(x.p().f,undefined,'Tre kort er allerede ført '+d);
  a.equal(x.p().kj.reduce((s,x)=>s+x.b,0),177);
  if(d==='2026-12-29')a.equal(x.slutt(),'2027-03-28');
  x.les(120);a.equal(x.p().f.length,1);a.equal(x.p().f[0].ant??1,1);
  x.svar(true);x.last();x.les(120);a.equal(x.p().f,undefined);
}
{
  const x=ny('2026-12-29');x.legg();x.les(60);x.last();x.svar(true);x.legg();x.les(90);
  a.equal(x.p().f,undefined);x.les(120);a.equal(x.p().f.length,1,'Første manuelle kjøp teller bare én gang');
}
{
  const x=ny('2026-12-29');x.les(60);x.svar(false);x.legg();x.les(90);
  a.equal(x.p().f,undefined,'Avvist forslag er også avklart');
}
{
  const x=ny('2026-12-31');x.les(60);x.svar(true);
  for(let i=0;i<36;i++)x.p().kj.push({...x.p().kj[0],k:'selv',id:'gammel'+i,d:new Date(2023,i,15).toLocaleDateString('sv-SE')});
  x.legg();x.last();for(let i=0;i<13;i++)x.senere();x.legg();x.les(119);
  a.equal(x.p().f,undefined,'Kort før og etter midnatt ved årsskiftet');
  x.les(149);a.equal(x.p().f[0].ant??1,1);
}
for(const rest of [undefined,42,[null,{}]]){
  const x=ny('2026-12-29');x.les(60);x.svar(true);x.legg();x.p().kortlest=rest;x.last();x.les(90);
  a.equal(x.p().f.length,1,'Gamle lesinger bruker dato som før');a.equal(x.p().kortlest?.length,1);
}
console.log('OK #319, månedskort før og etter lesing, omstart og eldre data');
