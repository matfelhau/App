const a=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),{EventEmitter}=require('node:events');
const ut=[],kall=[],p={argv:['node','alle.js','--jobs','1'],platform:'win32'};
const svar={ok:[[0,'ok']],tom:[[0,''],[0,'ok']],rod:[[0,'FAIL nei'],[1,'nei']],tid:[[null,'stopp']],mangler:[[77,'HOPPET OVER: mangler Chromium']],blandet:[[77,'FAIL feil\nHOPPET OVER: annet'],[77,'HOPPET OVER: annet']]};
const cp={execFileSync(){},spawn(_,args){
  const navn=require('node:path').basename(args[0]).split('-')[0],e=new EventEmitter;
  e.stdout=e.stderr={setEncoding(){return this},on(_,f){e.skriv=f}};
  kall.push(navn);const [kode,s]=svar[navn].shift();
  queueMicrotask(()=>{e.skriv(s);if(kode===null)e.frist();e.emit('close',kode)});
  cp.siste=e;return e
}};
const kode=fs.readFileSync(__dirname+'/alle.js','utf8');
vm.runInNewContext(kode,{__dirname,process:p,console:{log:(...d)=>ut.push(d.join(' ')),error:console.error},require:n=>n==='node:child_process'?cp:n==='node:fs'?{readdirSync:()=>Object.keys(svar).map(x=>x+'-test.js')}:require(n),setTimeout:f=>cp.siste.frist=f,clearTimeout:()=>{}}).then(()=>{

 a.deepEqual(kall,['ok','tom','rod','tid','mangler','blandet','tom','rod','blandet']);
 a.equal(p.exitCode,1);a.match(ut.join('\n'),/1 grønne, 3 røde, 1 over tiden, 1 hoppet over/);
 a.ok(ut.includes('HOPPET OVER: mangler Chromium'));console.log('OK alle.js')
});
