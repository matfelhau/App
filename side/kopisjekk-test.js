// Etter python3 side/build.py. Bare oppdiktede dager, kjører den pakkede lesekommandoen.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),a=require('node:assert/strict'),historikk=require('../program/ytelse-data');
const les=n=>fs.readFileSync(require('node:path').resolve(__dirname,n),'utf8'),J=JSON.stringify;
const html=les('index.html').replace('../program/src/web/geist.woff2','app://alt/geist.woff2').replace(/<script type="application\/json"[^]*?<\/script>\n?/,'');
const bundle=JSON.parse(J({files:{'index.html':html,'kopi.js':les('../program/src/kopi.js'),'core.js':les('../program/src/core.js')}}));
const m={exports:{}},k=bundle.files['core.js'].split("last('kopi.js',{DATA,kontroll:")[1].split(',dev,state')[0];
new Function('module','require','process',bundle.files['kopi.js'])(m,require,process);
const kontroll=new Function('bundle','return '+k)(bundle);a.ok(kontroll);
const rot=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'kopidom-')),ute=path.join(rot,'disk-D'),skriv=(f,t)=>fs.writeFileSync(path.join(rot,f),t);
const d={a:{A:15},h:Array(24).fill(0)},x={days:{'2025-01-01':d},sess:[]},valg={fs,path,crypto,DATA:rot,DIR:rot,HOME:rot,dev:true,win32:false,state:{inst:'123456'},saveState(){},kontroll};
const {LES,SKRIV}=m.exports(valg),dom=async n=>JSON.parse(await LES['kopidom:'](n)),fil='data-kopi.json';
async function sjekk(tekst,naa=J(x)){
  skriv(fil,tekst);skriv('data.json',naa);return (await dom(fil)).svar
}
async function test(){
  for(const t of ['','{',J(x).slice(0,25),J({days:{k:{a:4}}})])a.equal(await sjekk(t),'skadet');
  a.equal(await sjekk(J(x)),'ok');a.equal(await sjekk(J(x),'{'),'grunnlag');a.equal(les(path.relative(__dirname,path.join(rot,fil))),J(x));
  a.equal(await sjekk(J({...x,dekning:{feil:{}}})),'skadet');
  a.equal(await sjekk(J({...x,dekning:{'2025-01-01':{t:[0,15]}}})),'ok');
  const tom=J({days:{}});a.equal(await sjekk(tom),'ulik');a.equal(await sjekk(J(x),tom),'mer');
  a.equal(await sjekk(J(x),J({tilbake:1,days:{}})),'endret');
  for(const f of ['data.json','data-kopi-2.txt','../data-kopi.json','data-for-1.2.json.tmp','data-kopi-m12.json','data-kopi-u13.json'])a.equal((await dom(f)).svar,'ukjent');
  skriv('data.json',J(x));skriv('data-for-1.2.3.json',J(x));skriv('data-for-ukjent.json','');
  a.deepEqual(JSON.parse(await LES['kopiutgaver:']()),['data-for-1.2.3.json']);
  a.equal((await dom('data-for-1.2.3.json')).svar,'ok');
  const g=i=>'disk-D/MAYA 2001-01-0'+i+' 123456.json',svar=async()=>(await dom('ute:D:')).svar;
  fs.mkdirSync(ute);skriv('disk-D/MAYA 2099-12-31 abcdef.json','');a.equal(await svar(),'ukjent');
  skriv(g(1),J(x));a.equal(await svar(),'ok');
  for(let i=2;i<=7;i++)skriv(g(i),i===7?J({...x,_med:{sum:'feil',filer:{}}}):'{');
  a.equal(await svar(),'skadet');skriv(g(7),'{}');a.equal(await svar(),'ukjent');skriv(g(7),'');a.equal(await svar(),'skadet');
  await SKRIV['diskkopi:']('D:');a.equal(await LES['diskkopier:']('D:'),'7');a.equal(await svar(),'ok');
  a.ok(fs.existsSync(path.join(rot,g(1)))&&fs.existsSync(path.join(ute,'MAYA 2099-12-31 abcdef.json')));
  const t=J(historikk(5).data);skriv(fil,t);skriv('data.json',t);
  const jobb=dom(fil);await dom('stopp');a.equal((await jobb).svar,'ukjent');
  await målTid(fil);
  const grunn=JSON.parse(t),filer={'spillbilde-1.txt':'data:image/jpeg;base64,'+'A'.repeat(50*1048576)};
  const sum=crypto.createHash('sha256').update(J([grunn,filer])).digest('hex');
  skriv('disk-D/MAYA 2098-12-31 123456.json',J({...grunn,_med:{sum,filer}}));
  await målTid('ute:D:')
}
async function målTid(n){
  globalThis.gc?.();
  const før=process.memoryUsage.rss();let topp=før,sist=performance.now(),ms=0;
  const mål=setInterval(()=>{topp=Math.max(topp,process.memoryUsage.rss());ms=Math.max(ms,performance.now()-sist);sist=performance.now()},2);
  try{a.equal((await dom(n)).svar,'ok')}finally{clearInterval(mål)}
  console.log(n,'Fem år, ekstra MiB og lengste venting i ms',Math.round((topp-før)/1048576),ms.toFixed(1))
}
test().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>fs.rmSync(rot,{recursive:true,force:true}));
