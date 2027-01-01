// Bare oppdiktede regler og programmer i en egen mappe.
const test=require('node:test'),a=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),os=require('node:os'),crypto=require('node:crypto');
function lag(t,over={}){
  const DIR=fs.mkdtempSync(path.join(fs.realpathSync.native(os.tmpdir()),'maya395-')),fil=path.join(DIR,'airegler.json'),c=path.join(DIR,'.claude','rules','maya.md'),synk=[];
  t.after(()=>fs.rmSync(DIR,{recursive:true,force:true}));
  const F={...fs,promises:{...fs.promises,...over}};
  for(const n of ['readFileSync','copyFileSync','existsSync'])F[n]=(...v)=>{synk.push(n);return fs[n](...v)};
  const m={};new Function('module','process','require',fs.readFileSync(path.join(__dirname,'src/prosjekt.js'),'utf8'))(m,{env:{}},require);
  const R=m.exports({DIR,HOME:DIR,fs:F,path,crypto,finnProgram:()=>DIR,spawn(){throw Error('prøve')}});
  return{fil,c,synk,les:async()=>JSON.parse(await R.LES['regler:']()),status:R.LES['aistatus:'],sett:(sted,tekst,h)=>R.SKRIV['regler:'](JSON.stringify({sted,tekst,h}))}
}
const låst=()=>Object.assign(Error('låst'),{code:'EBUSY'});
test('Låst oversikt og skadet fil. Tidsuret går mens MAYA venter',async t=>{
  const spor=[];
  const p=lag(t,{readFile:async(f,...v)=>{
    if(f===p.fil){spor.push('les');if(spor.length===1){setTimeout(()=>spor.push('tikk'),0);throw låst()}}
    return fs.promises.readFile(f,...v)
  }});
  fs.writeFileSync(p.fil,'{');await p.status();
  a.equal(await p.sett('c','En',(await p.les()).c.h),'ok');
  a.deepEqual(p.synk,[]);a.deepEqual(spor,['les','tikk','les']);
  a.equal(fs.readFileSync(p.fil+'.skadet','utf8'),'{')
});
test('To klienter, samme oversikt. Første skriving skal bli ferdig først',async t=>{
  const bytte=[];
  const p=lag(t,{rename:async(f,g)=>{
    if(g===p.c)await new Promise(r=>setTimeout(r,60));
    bytte.push(path.basename(g));return fs.promises.rename(f,g)
  }}),s=await p.les();
  a.deepEqual(await Promise.all([p.sett('c','En',s.c.h),p.sett('x','To',s.x.h),p.sett('c','Tre',s.c.h)]),['ok','ok','byttet']);
  a.deepEqual(bytte,['maya.md','airegler.json','AGENTS.md','airegler.json']);
  const r=await p.les();a.equal(r.c.st,'paa');a.equal(r.x.st,'paa')
});
test('Kort lås ved bytte, varig lås ved lesing og et nytt forsøk',async t=>{
  let kort=true,stengt=false;
  const p=lag(t,{rename:async(f,g)=>{if(kort){kort=false;throw låst()}return fs.promises.rename(f,g)},
    readFile:async(f,...v)=>{if(stengt&&f===p.fil)throw låst();return fs.promises.readFile(f,...v)}
  }),s=await p.les();
  a.equal(await p.sett('c','En',s.c.h),'ok');stengt=true;
  await a.rejects(p.sett('x','To',s.x.h),{code:'EBUSY'});stengt=false;
  a.equal((await p.les()).x.st,'av');a.equal(await p.sett('x','To',s.x.h),'ok');
  a.equal((await p.les()).c.st,'paa')
});
test('Brukeren endrer filen mens byttet venter',async t=>{
  let vent=false;
  const p=lag(t,{rename:async(f,g)=>{
    if(vent&&g===p.c){vent=false;await fs.promises.writeFile(g,'Egne regler');throw låst()}
    return fs.promises.rename(f,g)
  }});
  await p.sett('c','En',(await p.les()).c.h);vent=true;
  a.equal(await p.sett('c','To',(await p.les()).c.h),'byttet');a.equal(fs.readFileSync(p.c,'utf8'),'Egne regler')
});
