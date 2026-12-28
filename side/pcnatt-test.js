// node side/pcnatt-test.js. Timene i PC time ved nattgrensen og klokkeskifte.
process.env.TZ='Europe/Oslo';
const fs=require('node:fs'),test=require('node:test'),a=require('node:assert/strict');
const les=n=>fs.readFileSync(__dirname+'/'+n+'.js','utf8');
function lag(idag){
  const store={days:{},apps:{},sess:[]},dag=new Date(idag+'T00:00:00');
  const dayAt=k=>new Date(dag.getFullYear(),dag.getMonth(),dag.getDate()-k),key=d=>new Date(d).toLocaleDateString('sv-SE');
  const lik=x=>x,tom=()=>'',h={Date:class extends Date{static now(){return +dayAt(-1)-1}},store,dayAt,key,age:()=>60,mins:()=>30,catOf:()=> 'Spill',HIDE:'Ikke mål',skjulteNavn:()=>new Set,likt:lik,vis:lik,esc:lik,dur:lik,ico:tom,ic:tom,rank:M=>[...M].sort((a,b)=>b[1]-a[1]),add:L=>L.reduce((x,y)=>x+y,0),hdr:(t,v)=>t+' '+v,pkFarge:tom,ringF:tom,bar:tom,navnProg:lik,heleTimer:lik,p2:x=>String(x).padStart(2,'0'),pcNaa:()=>false,fmt:tom,pcSpenn:k=>store.pc?.[k],from:k=>new Date(k+'T00:00:00')};
  return new Function(...Object.keys(h),les('pcdogn').split('function pdHelg')[0]+'\n'+les('pcuke')+`
    return {store,dag:k=>key(dayAt(k)),puTimer,pdStart,pdKl,pdForstSpill,hvem:(f,l,u=-1)=>{pdR=[pdJ(f),pdJ(l)];pdU=u;return pdHvem(3,0)}}`)(...Object.values(h));
}
test('Fire ulike dager, bare én av timene hver dag',()=>{
  const {store,dag,hvem}=lag('2026-12-28');
  for(let k=0;k<4;k++)store.days[dag(k)]={t:{A:{[k<2?9:10]:30}}};
  a.match(hvem(9,10),/120 in all, 30 a day/);
  store.days[dag(0)].t.A[10]=20;a.match(hvem(9,10),/140 in all, 35 a day/);
});
test('Mandag kveld og tirsdag natt hører sammen',()=>{
  const {store,dag,hvem}=lag('2026-12-29');
  for(const k of [1,8])store.days[dag(k)]={t:{A:{23:30}}};
  store.days[dag(0)]={t:{A:{1:30}}};store.days[dag(14)]={t:{A:{1:30}}};
  a.match(hvem(23,1,0),/120 in all, 40 a day/);
});
test('Åtte hele uker, også etter flytting av natten',()=>{
  const {store,dag,puTimer}=lag('2026-12-28');
  for(let k=0;k<=56;k++)store.days[dag(k)]={t:{[k===56?'Old':'New']:{9:30}}};
  store.days[dag(55)].t.Forrige={5:45};
  const {R,dager}=puTimer();a.equal(dager,56);a.deepEqual([...R[0][3].M],[['New',240]]);a.equal(R[0][23].M.size,0);
});
for(const dato of ['2026-03-29','2026-10-25','2026-04-12'])test(dato+' lokal tid og plassering',()=>{
  const {store,pdStart,dag}=lag(dato);
  const tid=(k,h)=>+new Date(dag(k)+'T'+h+':00:00');
  store.pc=Array.from({length:8},(_,k)=>[tid(k,'11'),tid(k,'13')]);
  store.sess=store.pc.map((_,k)=>({s:tid(k,'12'),n:'A'}));
  const s=pdStart();a.equal(s.match(/First game\t12:00/g)?.length,8);a.equal(s.match(/11:00–13:00/g)?.length,8);
  a.match(s,/usually sit down at 11:00 and stop at 13:00/);
});
