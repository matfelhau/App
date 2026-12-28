// Etter python3 side/build.py. Bare oppdiktede dager, prøver den samme arbeideren som i appen.
const fs=require('node:fs'),path=require('node:path'),a=require('node:assert/strict'),{Worker}=require('node:worker_threads'),historikk=require('../program/ytelse-data');
const kode=fs.readFileSync(__dirname+'/index.html','utf8').split('id="kopiarbeid">')[1].split('</script>')[0];
const J=JSON.stringify,rot=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'kopidom-')),fil=path.join(rot,'kopi'),grunn=path.join(rot,'data');
const d={a:{A:15},h:Array(24).fill(0)},x={days:{'2025-01-01':d},sess:[]};
async function sjekk(tekst,naa=J(x),ute){
  fs.writeFileSync(fil,tekst);fs.writeFileSync(grunn,naa);
  const w=new Worker(kode,{eval:true,workerData:{fil,grunn,ute}});
  try{return (await new Promise((ok,feil)=>{w.on('message',ok);w.on('error',feil)})).svar}finally{await w.terminate()}
}
async function test(){
  for(const t of ['','{',J(x).slice(0,25),J({days:{k:{a:4}}})])a.equal(await sjekk(t),'skadet');
  a.equal(await sjekk(J(x)),'ok');a.equal(await sjekk(J(x),'{'),'grunnlag');a.equal(fs.readFileSync(fil,'utf8'),J(x));
  const tom=J({days:{}});a.equal(await sjekk(tom),'ulik');a.equal(await sjekk(J(x),tom),'mer');
  a.equal(await sjekk(J(x),J({tilbake:1,days:{}})),'endret');
  a.equal(await sjekk('',J(x),J({skadet:true})),'skadet');
  a.equal(await sjekk('',J(x),J({d:x,n:'MAYA 2025-01-01 000000.json'})),'ok');
  const core=fs.readFileSync(__dirname+'/../program/src/core.js','utf8'),html=fs.readFileSync(__dirname+'/index.html','utf8');
  const reserve={LES:{'kopisjekk:':async()=>J({skadet:true})}};
  new Function('reserve','bundle','DATA','require','path',core.slice(core.indexOf('  if(reserve){\n    const kontroll='),core.indexOf('  const lesAichat=')))(reserve,{files:{'index.html':html}},rot,require,path);
  const dom=async f=>JSON.parse(await reserve.LES['kopidom:'](f)),navn='data-kopi.json';
  for(const f of ['data.json','data-kopi-2.txt','../data-kopi.json','data-for-1.2.json.tmp'])a.equal((await dom(f)).svar,'ukjent');
  const t=J(historikk(5).data);
  fs.writeFileSync(path.join(rot,navn),t);fs.writeFileSync(path.join(rot,'data.json'),t);
  a.equal((await dom('ute:D:')).svar,'skadet');
  const jobb=dom(navn);await dom('stopp');a.equal((await jobb).svar,'ukjent');
  const før=process.memoryUsage().rss;let topp=før,sist=performance.now(),ms=0;
  const m=setInterval(()=>{topp=Math.max(topp,process.memoryUsage.rss());ms=Math.max(ms,performance.now()-sist);sist=performance.now()},2);
  try{a.equal((await dom(navn)).svar,'ok')}finally{clearInterval(m)}
  console.log('Fem år, ekstra MiB og lengste venting i ms',Math.round((topp-før)/1048576),ms.toFixed(1))
}
test().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>fs.rmSync(rot,{recursive:true,force:true}));
