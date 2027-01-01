// node program/funnfil-test.js. Ingen opptak eller leser startes.
const a=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const DIR=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'funn-')),m=path.join(DIR,'opptak','funn');
let låst='',fast='';const nekt=f=>{if(f===fast)throw Object.assign(Error('EPERM'),{code:'EPERM'})};
const start=()=>require('./src/leseopptak')({DIR,path,opptak:{liste:()=>[]},oppskrifter:{finnSpill:navn=>({navn}),enige:E=>E},
  fs:{...fs,readFileSync:(f,...a)=>{if(f===låst)throw Object.assign(Error('EBUSY'),{code:'EBUSY'});return fs.readFileSync(f,...a)},rmSync:(f,...a)=>{nekt(f);return fs.rmSync(f,...a)},renameSync:(f,t)=>{nekt(f);return fs.renameSync(f,t)}}});
try{
  const rad={n:'Eksempel',v:1,s:3,l:20,e:[{felt:'energi',t:1,til:2,v:42,rettet:1}]};
  start().SKRIV['lesthent:'](JSON.stringify({funn:{opptak1:rad,opptak2:rad}}));
  const x=start(),slett=()=>x.SKRIV['lestslett:']('');
  låst=path.join(m,'opptak2.json');a.throws(()=>x.alt(),/EBUSY/);a.throws(slett,/EBUSY/);
  a.equal(fs.readdirSync(m).length,2);
  // Kan leses, men ikke slettes: ingen av tallene går.
  låst='';for(const n of['opptak2.json','opptak1.json']){fast=path.join(m,n);a.throws(()=>start().SKRIV['lestslett:'](''),/EPERM/);a.equal(fs.readdirSync(m).length,2);a.equal(Object.keys(start().alt().funn).length,2)}fast='';
  fs.writeFileSync(path.join(m,'opptak3.json'),'{');
  a.equal(Object.keys(x.alt().funn).length,2);a.equal(slett(),true);
  a.deepEqual(fs.readdirSync(m),[]);a.deepEqual(start().alt().funn,{});
  console.log('OK: lås, ny lesing, skadet rad og sletting uten video')
}finally{fs.rmSync(DIR,{recursive:true,force:true})}
