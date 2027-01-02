const fs=require('node:fs'),a=require('node:assert/strict'),les=n=>fs.readFileSync(__dirname+'/'+n+'.js','utf8');
const del=(n,fra,til)=>{const s=les(n),i=s.indexOf(fra);a.ok(i>=0);return s.slice(i,s.indexOf(til,i))};
let tid=+new Date(2026,11,30,12);
const dato=(d,t=0)=>+new Date(2026,11,d,t),key=t=>new Date(t).toLocaleDateString('sv-SE');
const store={days:{'2026-12-30':{a:{Alfa:10}},'2026-12-31':{a:{Alfa:30,Beta:20}},'2027-01-01':{a:{Beta:20}}},
  sess:[11,14].map(t=>({n:'Alfa',s:dato(30,t),e:dato(30,t)+300000,m:5}))};
const før=JSON.stringify(store),h={store,key,Date:class extends Date{constructor(...p){super(...(p.length?p:[tid]))}static now(){return tid}},
  dayAt:i=>new Date(tid-i*864e5),from:k=>new Date(k+'T00:00:00'),p2:n=>String(n).padStart(2,'0'),ALLE:'All',hvType:()=>false,hvLag:()=>false,hvMed:()=>true};
const s=les('regning'),f=new Function(...Object.keys(h),'const bibBuf=null;'+
  (s.includes('function maalteDager()')?del('regning','function maalteDager()','// Et filter'):'')+
  del('bibliotek','let bibTidMinne','function bibLag')+del('bibaar','const baAarene','\n')+'\n'+
  del('forsiden','const mndFlytt','\n')+'\n'+del('bibaar','const baMnd','\n')+'\n'+del('bibaar','function baTid','\n')+del('bibhylle','function hsMnd','\n')+del('bibkol','const BKTID','\n')+'\n'+
  del('compare','const forsteDag','\n')+'\n'+del('presttall','const ptOkt','\n')+
  '\nreturn {bibTider,baAarene,baTid,hsMnd,bkOkter,forsteDag,ptOkt,baMnd}')(...Object.values(h));
const alfa={m:'Alfa'};
for(const [d,t,min,ant] of [[30,12,10,1],[30,15,10,2],[31,12,40,2],[30,12,10,1]]){
  tid=dato(d,t);
  const r=f.bibTider(),siste=store.sess[ant-1];
  a.equal(r.tid.get('Alfa'),min);a.equal(r.sist.get('Alfa'),d===31?dato(31):siste.e);
  a.equal(f.bkOkter(alfa).length,ant);a.strictEqual(f.ptOkt('Alfa',dato(31)),siste);
  a.equal(f.baTid(f.baMnd('2026')).get('Alfa')[11],min);a.equal(f.hsMnd([alfa],'2026')[11],min);
  a.deepEqual(f.baAarene(),['2026']);a.equal(f.forsteDag('Beta'),d===31?'2026-12-31':undefined);
  a.equal(f.forsteDag('All'),'2026-12-30');
}
tid=dato(33,12);const M=f.baMnd('12'),T=f.baTid(M);a.deepEqual([M[0],M[11],M.length],['2026-02','2027-01',12]);a.equal(T.get('Beta')[11],20);a.equal(T.get('Alfa')[10],40);a.equal(T.get('Alfa')[11],0);
a.equal(JSON.stringify(store),før);
console.log('OK: Library, Compare og Achievements etter flyttet klokke, uten sletting');
