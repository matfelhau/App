// Kjør node side/fart-test.js. Små kontroller av datasettet og den gamle kommandolinjen.
const assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),sti=require('node:path');
const {execFileSync}=require('node:child_process'),historikk=require('../program/ytelse-data');
for(const [aar,antall] of [[1,365],[3,1096],[5,1826]]){
  const {data:d,klipp}=historikk(aar,new Date(2026,11,27)),datoer=Object.keys(d.days);
  assert.equal(datoer.length,antall);assert.equal(datoer[0],(2026-aar)+'-12-27');assert.equal(datoer.at(-1),'2026-12-26');
  assert.equal(d.sess.length,antall*3);assert.equal(klipp.length,antall);assert.equal(d.market.length,antall);
  assert.equal(d.mcokt.length,d.sess.filter(x=>x.n==='Minecraft').length);
  for(const [k,x] of Object.entries(d.days)){
    assert.equal(x.ai.length,10);assert.equal(x.ly.length,180);
    assert.equal(Object.entries(x.f).filter(([n])=>d.apps[n].c!=='Spill').reduce((s,[,l])=>s+l.length/2,0),40);
    assert.equal(Object.values(x.a).reduce((s,v)=>s+v),x.h.reduce((s,v)=>s+v));
    assert.equal(x.ak[x.ai[0]][2],+new Date(k+'T09:00:00'));
    for(let j=0;j<x.ly.length;j+=3)assert.ok(d.lytt[x.ly[j]]);
  }
}
assert.throws(()=>historikk(0));
const mappe=fs.mkdtempSync(sti.join(os.tmpdir(),'maya-fart-')),fil=sti.join(mappe,'data.json');
try{
  for(const valg of [[],['sanger']]){
    const størrelse=execFileSync(process.execPath,[require.resolve('../program/ytelse-data'),fil,...valg]);
    const d=JSON.parse(fs.readFileSync(fil,'utf8'));
    assert.equal(Number(størrelse),fs.statSync(fil).size);
    assert.equal(Object.keys(d.days).length,1095);assert.equal(d.sess.length,3285);
    assert.equal(d.musokt,valg.length?true:undefined);assert.equal(d.lytt,undefined);
  }
}finally{if(fs.existsSync(fil))fs.unlinkSync(fil);fs.rmdirSync(mappe)}
console.log('OK: hele kalenderår, sommertid, summer, økter, sanger og begge gamle kall.');
