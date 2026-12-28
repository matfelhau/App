// node side/felt-test.js. Les de samme radkontrollene og samme del av load som i appen.
const fs=require('node:fs'),a=require('node:assert/strict');
const les=f=>fs.readFileSync(__dirname+'/'+f+'.js','utf8');
const rad=(f,k)=>les(f).split('\n').find(l=>l.startsWith('const '+k+'='));
const f=les('reddlogg-test'),kode=f.slice(0,f.indexOf('const dag=')).replace('const helMus=',[
  "const key=t=>new Date(t).toISOString().slice(0,10),from=d=>new Date(d+'T12:00:00Z');",
  rad('penger','pzNy'),rad('programlogg','plOk'),rad('skjermkort','stmOkNaa'),'const helMus='
].join('\n').replaceAll('\\','\\\\'));
const lag=new Function('require','__dirname',kode+';return lag')(require,__dirname);
const k='2026-12-28',ny=()=>({days:{[k]:{a:{},h:Array(24).fill(0),hs:{0:4,1:2}}},lytt:[['A','B'],['A','B',1,'','TIDAL']],installert:[['A','2026-12-21','2026-12-24'],['B','']],gpue:[[100,2,200,3,'D',575],[300,4,400,5,'D',575]]});
async function test(){
  async function rett(d,K=ny(),skade=true){
    const spor=[],r=lag(K,spor);a.equal(r.helFil(d),!skade);await r.les(d);
    a.ok(r.helFil(d));a.deepEqual(spor,[skade?'skadet':'kopiert']);
  }
  for(const v of [null,7,'feil']){
    const d=ny();d.days[k].hs=d.installert=d.gpue=v;await rett(d);a.deepEqual(d,ny());
  }
  const d=ny();d.lytt.reverse();d.days[k].hs={0:7,1:null};d.installert[0][1]='2026-02-30';d.installert[1][1]=k;d.gpue[0][3]=-1;d.gpue[1][5]=800;
  await rett(d);a.deepEqual(d.days[k].hs,{0:7,1:4});a.deepEqual(d.installert,[ny().installert[0],['B',k]]);a.deepEqual(d.gpue[0],ny().gpue[0]);a.equal(d.gpue[1][5],800);
  for(const L of [[],[['A','B'],['A','B']],[['A','C']]]){
    const x=ny();x.lytt=L;x.days[k].hs=null;await rett(x);a.ok(!x.days[k].hs);
  }
  const x=ny();delete x.installert;delete x.gpue;delete x.days[k].hs;const før=structuredClone(x);await rett(x,ny(),false);a.deepEqual(x,før);
  const y=ny();y.days[k].hs={0:null};y.installert=[['C',null]];y.gpue=[[900,null]];
  await rett(y);a.deepEqual(y.days[k].hs,{0:4});a.ok(!y.gpue&&!y.installert);
  // Åpen tid for spill: et skadet stykke hentes fra kopien, det hele står, og et spill som mangler er slettet.
  const med=A=>{const o=ny();o.days[k].aap=A;return o},å=med({A:[10,null,300,400],B:[5,9]});
  await rett(å,med({A:[10,200],B:[5,9],C:[1,2]}));a.deepEqual(å.days[k].aap,{A:[10,200,300,400],B:[5,9]});
  console.log('OK: skadde felt, flytting, tvetydige treff, nyere rader og sletting');
}
test().catch(e=>{console.error(e);process.exitCode=1});
