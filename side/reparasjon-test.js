// node side/reparasjon-test.js. Ingen ekte profiler eller filer i bruk.
const fs=require('node:fs'),sjekk=require('node:assert/strict');
function del(f,a,b){
  const s=fs.readFileSync(__dirname+'/'+f+'.js','utf8'),i=s.indexOf(a),j=s.indexOf(b,i);
  sjekk(i>=0&&j>i);return s.slice(i,j);
}
const {skadet,redd}=new Function('has','key','from',
  "const erObj=x=>!!x&&typeof x==='object'&&!Array.isArray(x);"+
  del('lagring','const feltForm=','async function load()')+
  del('penger','const PZT=','function renskPenger')+
  ';return {skadet:feltSkadet,redd:reddPenger}')(Object.hasOwn,d=>new Date(d).toISOString().slice(0,10),k=>new Date(k));
const frisk={market:[[1,'Test',5,10]],ko:['Test'],pris:{'2026-12-31':{Test:[1,2,3,4]}}};
const feil={market:{x:1},ko:{x:1},pris:[1]};
const rad=(id,b)=>({id,n:'Test',b,d:'2026-12-31',t:'annet',p:'Test'});
const abo=(id,b)=>({id,n:'Test',h:'mnd',pr:[['2026-12-31',b]]});
const data=(id,b)=>({penger:{kj:[rad('a',10),rad(id,b)],ab:[abo('a',10),abo(id,b)]}});
let antall=0;
for(const [navn,test] of [
  ['#80 skadet kopi',()=>{
    sjekk.deepEqual(skadet(frisk,feil),[]);
    sjekk.deepEqual(skadet({market:[],ko:[],pris:{}},feil),[]);
    sjekk.deepEqual(skadet(feil,frisk).sort(),['ko','market','pris']);
    sjekk.deepEqual(skadet({market:'feil',ko:null},frisk).sort(),['ko','market']);
    sjekk.deepEqual(skadet({market:'feil'},feil),[]);
    sjekk.deepEqual(skadet({},frisk),[]);
    sjekk.deepEqual(skadet({ukjent:[1],annet:{}},{ukjent:{a:1},annet:[1]}),[]);
    for(const k of ['skjulte','festet','plan','spilldag','koer','nettsted','norge','torn','strom','opptak','npregler']){
      for(const v of ['skadet',42])for(const b of [[1],{a:1}])sjekk.deepEqual(skadet({[k]:v},{[k]:b}),[k],k);
      for(const v of [undefined,null,[],{}])sjekk.deepEqual(skadet({[k]:v},{[k]:[1]}),[]);
      for(const b of [[],{},null,5])sjekk.deepEqual(skadet({[k]:'skadet'},{[k]:b}),[]);
    }
    for(const k of ['league','jakt','bibmeny'])sjekk.deepEqual(skadet({[k]:null},{[k]:{a:1}}),[]);
    sjekk.deepEqual(skadet({theme:'dark'},{theme:['lys']}),[]);
  }],
  ['#81 kjent id',()=>{
    const d=data('c','skadet'),K=data('b',90);redd(d,K);
    sjekk.deepEqual(d.penger,{kj:[rad('a',10)],ab:[abo('a',10)]});
    sjekk.deepEqual(K,data('b',90));
    const x=data('b','skadet');redd(x,K);sjekk.deepEqual(x,K);
    x.penger.ab[1].pr[0][1]=1;sjekk.equal(K.penger.ab[1].pr[0][1],90);
  }]
]){
  try{test();antall++}catch(e){console.error('FAIL',navn,e.message);process.exitCode=1}
}
console.log(antall,'ok',2-antall,'feil');
