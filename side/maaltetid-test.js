// #185. Ingen nettleser. Klokken går begge veier uten å endre det som er lagret.
const a=require('node:assert/strict'),les=f=>require('node:fs').readFileSync(__dirname+'/'+f+'.js','utf8');
process.env.TZ='Europe/Oslo';
const s=les('lengder'),k=les('ko'),start=les('start'),hent=new Function('store','Date',`
  const p2=n=>String(n).padStart(2,'0'),catOf=()=>'Spill',HIDE='-',ntPaa=0,pcMed=()=>true,pcPaa=false;
  ${start.slice(start.indexOf('const dayAt='),start.indexOf('const PER='))}
  const skjulteNavn=()=>new Set,page='okter',valgteS=[],pagar=()=>false,likt=n=>n;
  let bibBuf=null;
  ${require('./testhjelp.js').setning(k,'const medBuf=')}
  ${les('regning')}
  ${require('./testhjelp.js').setning(s,'const lnOkter=')}
  return {medBuf,lnOkter,gameSess,mins,span,group,age,key,okter:()=>maalteOkter(),dager:()=>maalteDager()}
`);
for(const dag of ['2026-12-31','2027-03-28','2027-10-31']){
  const midt=new Date(dag+'T00:00:00'),neste=new Date(+midt);neste.setDate(neste.getDate()+1);
  const n='Test',okt=(s,m)=>({s,e:s+m*60000,n,m}),f=+neste+3600000;
  const lag={days:{[dag]:{a:{Test:30}}},
    sess:[...Array.from({length:5},(_,i)=>okt(+midt+3600000-i*86400000,30)),okt(f,150)]};
  let t=+midt+12*3600000;
  const r=hent(lag,class extends Date{constructor(...x){super(...(x.length?x:[t]))}static now(){return t}});
  lag.days[r.key(f)]={a:{Test:150}};const før=JSON.stringify(lag);
  function se(){
    a.equal(r.lnOkter().length,5);a.equal(r.mins(-1),0);a.equal(r.span(0,-1),30);
    a.equal(r.group(0,-1,'','a').get(n),30);a.deepEqual(r.dager(),[dag]);a.equal(r.okter().length,5)
  }
  se();r.medBuf(()=>{se();a.equal(r.okter(),r.okter());a.equal(r.dager(),r.dager())});
  t=f;r.medBuf(()=>{a.equal(r.gameSess().length,6);a.equal(r.dager().length,2);a.equal(r.mins(0),150)});
  t=+midt+12*3600000;r.medBuf(se);a.equal(JSON.stringify(lag),før);
  t=+midt-60000;lag.sess=[okt(t,5)];a.equal(r.gameSess().length,1);a.equal(r.age(),-1);a.deepEqual(r.dager(),[]);
}
console.log('OK: Habits, døgn, klokke tilbake, midnatt, årsskifte og sommertid');
