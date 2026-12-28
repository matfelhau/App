// node program/opptakliste-test.js. Bare en tom prøvefil og en lokal kopi av fs.
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),a=require('node:assert/strict'),test=require('node:test');
test('Låst klippliste ved import, navn og vern',async t=>{
  const DIR=fs.mkdtempSync(path.join(os.tmpdir(),'klippliste-')),mappe=path.join(DIR,'MAYA Clips');
  t.after(()=>fs.rmSync(DIR,{recursive:true,force:true}));
  fs.mkdirSync(mappe);
  const f=path.join(mappe,'test.mp4'),id='prove1';
  fs.writeFileSync(f,'');
  let låst=true;
  const start=()=>require('./src/opptak')({DIR,HOME:DIR,path,videoer:()=>DIR,si(){},fs:{...fs,renameSync(f,g){
    if(låst&&path.basename(g)==='liste.json')throw Object.assign(Error('EBUSY'),{code:'EBUSY'});
    fs.renameSync(f,g);
  }}});
  const o=start(),les=async x=>JSON.parse(await x.LES['opptakliste:']()).l;
  const hent=()=>o.SKRIV['opptakhent:'](JSON.stringify([{id,f,type:'klipp',n:'Alfa',s:1,l:15,b:0}]));
  await a.rejects(hent,/EBUSY/);a.deepEqual(await les(o),[]);
  låst=false;a.equal(await hent(),1);a.equal(await hent(),0);a.equal((await les(start())).length,1);
  for(const [k,felt,v]of [['opptakhold:','hold',1],['opptaknavn:','navn','Eksempel']]){
    const skriv=()=>o.SKRIV[k](id+'|'+v);
    låst=true;a.throws(skriv,/EBUSY/);a.equal((await les(o))[0][felt],undefined);
    låst=false;skriv();a.equal((await les(start()))[0][felt],v);
  }
});
