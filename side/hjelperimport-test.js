// Eldre økter fra loggen skal behandles likt før og etter første oppslag.
const a=require('node:assert/strict'),les=n=>require('node:fs').readFileSync(__dirname+'/'+n+'.js','utf8');
const hoved='x123456abcdef',hjelp='xabcdef123456',dag='2026-12-01',t=+new Date(dag+'T12:00:00');
const lag=new Function('desk','setInterval',`
 let store={days:{}},dirty=false,loaded=true;
 const key=k=>k===5?'2026-12-01':'2026-12-06',dayAt=k=>k,has=Object.hasOwn,loggObj=Boolean,pauseMerk=()=>{},playing=()=>false,own=true,demo=false,page='',loggSlaaI=x=>x,aiMin=()=>1;
 ${les('ailogg').split('async function aiTell')[0]}
 ${les('aiunder').split('function auRens')[0]}
 ${les('aisammen').split('const aiDeler')[0]}
 return {start:()=>{store=structuredClone(store)},ta:aiTaTelling,hent:auHent,antall:()=>Object.keys(aiDag(5).ak).length}
`);
(async()=>{
 for(const tidlig of [true,false]){
  const kall=[],p=lag({fs:{readFile:async s=>{kall.push(s);return JSON.stringify({[hjelp]:hoved,[hoved]:null})}}},()=>{});
  if(tidlig)await p.hent();
  p.ta({L:[hoved,hjelp].map(id=>({id,w:'Prosjekt',D:{[dag]:[[43200,43260],[1,0,0],0,0,0,t,t+60000]}}))});
  await p.hent();await p.hent();a.equal(p.antall(),1);a.equal(kall.length,1);a.ok(kall[0].includes(hjelp))
 }
 for(const omstart of [false,true]){
  const kall=[],p=lag({fs:{readFile:async s=>{kall.push(s);return JSON.stringify(kall.length<3?{[hoved]:null}:{[hjelp]:hoved})}}},()=>{});
  await p.hent();
  p.ta({L:[hoved,hjelp].map(id=>({id,w:'Prosjekt',D:{[dag]:[[43200,43260],[1,0,0],0,0,0,t,t+60000]}}))});
  const nå=Date.now;let kl=nå();Date.now=()=>kl;
  try{
   await p.hent();a.equal(p.antall(),2);await p.hent();a.equal(kall.length,1);
   if(omstart)p.start();else kl+=30000;
   await p.hent();a.equal(kall.length,2);a.ok(kall[1].includes(hjelp));
   if(!omstart){a.ok(!kall[1].includes(hoved));kl+=30000;await p.hent();a.equal(kall.length,2)}
   kl+=60000;await p.hent();a.equal(p.antall(),1);await p.hent();a.equal(kall.length,3)
  }finally{Date.now=nå}
 }
 console.log('OK: én økt og ett oppslag uansett rekkefølge')
})().catch(e=>{console.error(e);process.exitCode=1});
