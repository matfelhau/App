// node program/klipprunde-test.js. Kun tomme filer i en egen mappe.
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),crypto=require('node:crypto'),a=require('node:assert/strict');
const DIR=fs.mkdtempSync(path.join(os.tmpdir(),'maya-klipp-')),vid=path.join(DIR,'Videos'),mappe=path.join(vid,'MAYA Clips','Test');
const start=()=>require('./src/opptak.js')({fs,path,crypto,DIR,HOME:DIR,win32:false,spawn(){throw Error('Skal ikke ta opp')},videoer:()=>vid,si(){},taster(){}}).SKRIV['opptakhent:'];
const les=()=>JSON.parse(fs.readFileSync(path.join(DIR,'opptak','liste.json')));
(async()=>{
  try{
    fs.mkdirSync(mappe,{recursive:true});
    const fil=n=>path.join(mappe,n+'.mp4');
    for(const n of ['a','b','kamera'])fs.writeFileSync(fil(n),'');
    const x={id:'klipp1',n:'Test',type:'klipp',s:20000,l:20,b:10,f:fil('a'),k:fil('borte'),ka:1,ks:'ov',kb:2};
    const y={...x,id:'klipp2',s:10000,f:fil('b'),k:fil('kamera')};
    const liste=JSON.stringify([x,{...x,id:'klipp3'},{...y,id:x.id},y]);
    a.equal(await start()(liste),2);
    const L=les();a.deepEqual(L.map(x=>x.id),[y.id,x.id]);
    for(const f of ['k','ka','ks','kb']){a.equal(L[0][f],y[f]);a.ok(!(f in L[1]))}
    a.equal(await start()(liste),0);a.deepEqual(les(),L);
    console.log('OK: duplikat av fil og id, kamera, rekkefølge og gjentatt import etter omstart');
  }finally{fs.rmSync(DIR,{recursive:true,force:true})}
})();
