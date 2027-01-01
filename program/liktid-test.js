// Åtte sekunder deles mellom filene. Simulerte filer, klokke og omstart mellom kallene.
const a=require('node:assert/strict'),tekst=require('node:fs').readFileSync(__dirname+'/src/core.js','utf8'),S=tekst.slice(tekst.indexOf('  const AIFEIL='),tekst.indexOf('  /* Faste jobber:'));
async function test(tider,antall){
  let t=1800000000000,inn='[]',tmp='',til='',mer=true;
  const fs={readFileSync:()=>inn,writeFileSync:(f,s)=>tmp=s,renameSync:()=>inn=tmp,promises:{stat:async f=>({mtimeMs:1700000000000+tider[f]})}};
  const h={fs,path:require('node:path'),DIR:'.',spiller:false,Date:{now:()=>t},AIS:new Map,aiFiler:async k=>Object.assign(k==='c'?tider.map((_,f)=>({f,hale:f.toString(16).padStart(12,'0')})):[],{ulest:[]}),aiAgenter:async()=>[],aiSettSoner:async()=>{},aiNye:()=>[],AIGJORT:8,aiLesLogg:async()=>{t+=8100/antall;return{P:[],cd:new Map,tok:new Map,fd:[],mer:new Map}}};
  const lag=new Function(...Object.keys(h),S+';return ailogg'),sett=new Set;
  for(let i=0;mer&&i<=tider.length;i++){
    const r=JSON.parse(await lag(...Object.values(h))(til));
    for(const x of r.L){a.ok(!sett.has(x.id));sett.add(x.id)}
    mer=r.mer;til=String(r.til);
  }
  a.equal(mer,false);a.equal(sett.size,tider.length);a.equal(JSON.parse(await lag(...Object.values(h))(til)).L.length,0);
}
(async()=>{await test([0,1],1);await test([0,0],1);await test([.1,.9,1.2],1);await test(Array(650).fill(0),20);console.log('OK: like og avrundede tider, 650 økter og omstart mellom hvert kall.')})()
