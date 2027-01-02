// node side/pristid-test.js. Bare dagen på PC-en flytter seg, aldri tallene på disken.
const a=require('node:assert/strict'),les=f=>require('node:fs').readFileSync(__dirname+'/'+f+'.js','utf8');
const p=les('penger'),g=les('gacha'),fra=p.indexOf('function pzGrupper(');
const spill='Test',kjøp=[{n:spill,t:'spill',b:100,d:'2026-12-28'}],store={days:{}};
for(const [d,m] of [['2025-12-31',120],['2026-12-28',60],['2026-12-29',540],['2027-01-01',30]])store.days[d]={a:{[spill]:m}};
const før=JSON.stringify(store);
const s0=p.split('\n').find(l=>l.startsWith('const pzMaaneder='));
const lesTid=new Function('store','key','pzAar','pzDag1','likt','pzAlt','PZ12','p2',s0+'\n'+p.slice(fra,p.indexOf('\n}',fra)+2)+'\n'+require('./testhjelp.js').setning(g,'function gqSum(')+'\nreturn {pzGrupper,gqSum}');
for(const [dag,min] of [['2026-12-28',60],['2026-12-29',600]]){
 const {pzGrupper,gqSum}=lesTid(store,()=>dag,'2026',()=>kjøp[0].d,n=>n,()=>kjøp,'siste12',x=>String(x).padStart(2,'0'));
 const [x]=pzGrupper(kjøp);
 a.equal(x.m/x.t,100*60/min);
 for(const fra of ['2026','2026-12']){
   const y=gqSum(fra)(spill);
   a.equal(y.t,min);a.equal(y.m*60/y.t,100*60/min)
 }
 a.equal(gqSum('2025')(spill).t,120);a.equal(gqSum('2027')(spill).t,0);
 a.equal(JSON.stringify(store),før)
}
console.log('OK: pris per time, måned, år og uendrede fremtidige dager')
