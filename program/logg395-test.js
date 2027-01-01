// #395. Bare syntetiske logger, en fil om gangen. Kjør med node program/logg395-test.js
const fs=require('node:fs'),path=require('node:path'),a=require('node:assert/strict'),{EventEmitter}=require('node:events');
const rot=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'logg395-')),id='00000000-0000-4000-8000-000000000001',f=path.join(rot,id+'.jsonl');
const kode=fs.readFileSync(path.join(__dirname,'src/core.js'),'utf8'),del=(x,y)=>{const i=kode.indexOf(x),j=kode.indexOf(y,i);a.ok(i>=0&&j>i);return kode.slice(i,j)};
const lag=Function('fs','path','HOME','DIR','process','require','bestilling',"const spiller=false,lib=require('./src/lib');"+del('  const AIMAPPE=k','  // Loggene slettes etter')+del('  /* AI-siden:','  // En snarvei til ett spill')+'aiBestilling=bestilling;return{aiLesLogg,aiHode,aiLogg}');
let lest=0,gammelt=0,grense=0,starter=0;
const FS={...fs,promises:{...fs.promises,open:async(n,m)=>{
  a.equal(n,f);a.equal(m,'r');const h=await fs.promises.open(n,m);
  return{stat:()=>h.stat(),close:()=>h.close(),read:async(b,o,l,p)=>{const r=await h.read(b,o,l,p);lest+=r.bytesRead;gammelt+=Math.min(r.bytesRead,Math.max(0,grense-p));return r}}
}}};
const spawn=()=>{starter++;const p=Object.assign(new EventEmitter,{stdout:new EventEmitter,stderr:new EventEmitter});setImmediate(()=>{p.stdout.emit('data','1.2.3');p.emit('close',0)});return p};
const d={fs:FS,path,DIR:rot,HOME:rot,spawn,win32:true,crypto:require('node:crypto'),http:require('node:http'),finnProgram:()=>rot,spiller:()=>false};
const linje=o=>JSON.stringify(o)+'\n',timestamp='2026-12-29T15:00:00Z',cwd='D:/Test';
function fil(k,mb){
  const melding=t=>linje(k==='c'?{timestamp,type:'user',cwd,message:{role:'user',content:t}}:{timestamp,type:'event_msg',payload:{type:'user_message',message:t}});
  const start=(k==='x'?linje({timestamp,type:'session_meta',payload:{id,cwd,originator:'Codex Desktop',source:'vscode'}}):'')+melding('test395 gammel');
  const rad=t=>linje(k==='c'?{timestamp,type:'user',message:{content:[{type:'tool_result',content:t}]}}:{timestamp,type:'response_item',payload:{type:'function_call_output',output:t}});
  const blokk=Buffer.from((rad('z'.repeat(65536))+melding('vanlig')).repeat(16));
  fs.writeFileSync(f,start);let n=mb*1e6-start.length;
  while(n>=blokk.length+rad('').length){fs.appendFileSync(f,blokk);n-=blokk.length}
  fs.appendFileSync(f,rad('s'.repeat(n-rad('').length)));a.equal(fs.statSync(f).size,mb*1e6);
  return melding('test395 ny')
}
// Bytt hele filen, men behold samme lengde og slutt. Et mislykket oppslag skal ikke huskes.
async function bytt(){
  const chat=require('./src/aichat')(d)._,inn=t=>linje({type:'session_meta',payload:{cwd:t}})+linje({timestamp,type:'event_msg',payload:{type:'user_message',message:'test395 '+'z'.repeat(200)}});
  let navn=0,hoder=0;
  const sok=require('./src/aisok')({...d,linje:chat.linje,lesbar:chat.lesbar,filer:async k=>k==='x'?[{f,id,hale:id.slice(-12)}]:[],
    hode:async()=>{if(!hoder++)throw Error('EBUSY');return{source:'vscode'}},
    logg:async()=>{if(!navn++)return null;return{mappe:JSON.parse(fs.readFileSync(f,'utf8').split('\n')[0]).payload.cwd}}});
  const w=async()=>JSON.parse(await sok.LES['aisok:']('{"q":"test395"}')).L[0].w;
  fs.writeFileSync(f,inn('D:/Fersk'));a.equal(await w(),'');a.equal(await w(),'Fersk');a.equal(await w(),'Fersk');
  fs.writeFileSync(f+'.ny',inn('D:/Annen'));fs.renameSync(f+'.ny',f);a.equal(await w(),'Annen');
  a.equal(navn,3);a.equal(hoder,3)
}
// Bare kontrollen av de siste 128 bytene for å kjenne igjen omskriving tillates.
const feil=[];
async function runde(k,mb){
  const ny=fil(k,mb),logg=lag(FS,path,rot,rot,{env:{}},require,require('./src/nylogg')({svar(){},avslag(){}}));
  const chat=require('./src/aichat')(d)._,sok=require('./src/aisok')({...d,linje:chat.linje,lesbar:chat.lesbar,hode:logg.aiHode,logg:logg.aiLogg,filer:async t=>t===k?[{f,id,hale:id.slice(-12)}]:[]});
  const prosjekt=require('./src/prosjekt')(d);
  for(const steg of ['start','tillegg','lik']){
    if(steg==='tillegg')fs.appendFileSync(f,ny);
    const st=fs.statSync(f);grense=steg==='start'?0:steg==='tillegg'?mb*1e6:st.size;
    async function maal(n,jobb){
      lest=gammelt=starter=0;let maks=process.memoryUsage.rss();const timer=setInterval(()=>maks=Math.max(maks,process.memoryUsage.rss()),5),t=performance.now();
      try{await jobb()}finally{clearInterval(timer)}
      console.log(k,mb,steg,n,+(performance.now()-t).toFixed(2),+(Math.max(maks,process.memoryUsage.rss())/1e6).toFixed(1),lest,gammelt,starter);
      if(steg!=='start'&&gammelt>(n==='aisok'?128:0))feil.push({k,mb,steg,n,gammelt})
    }
    await maal('nylogg',async()=>{const S=await logg.aiLesLogg(f,k,st,false);a.equal(S.o,st.size);a.ok(S.hel);a.equal(lest,st.size-grense)});
    await maal('aisok',async()=>{let fra=0,r;for(let i=0;i<100;i++){r=JSON.parse(await sok.LES['aisok:'](JSON.stringify({q:'test395',fra})));a.equal(r.st,'ok');if(!r.mer)break;fra=r.til}a.equal(r.L.length,1);a.equal(r.L[0].w,'Test');a.equal(r.L[0].n,steg==='start'?1:2)});
    await maal('prosjekt',async()=>{const r=JSON.parse(await prosjekt.LES['aistatus:']());a.equal(r.c.v,'1.2.3');a.equal(r.x.v,'1.2.3');a.equal(starter,4);a.equal(lest,0)})
  }
}
(async()=>{
  console.log('type MB steg modul ms RSS_MB lest_B gammelt_B startforsøk');
  try{await bytt();for(const mb of process.argv.includes('--kort')?[5]:[5,50,500])for(const k of ['c','x'])await runde(k,mb);a.deepEqual(feil,[])}
  finally{fs.rmSync(f+'.ny',{force:true});fs.rmSync(f,{force:true});fs.rmdirSync(rot)}
})().catch(e=>{console.error(e);process.exitCode=1});