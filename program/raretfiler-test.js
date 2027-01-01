// node program/raretfiler-test.js. Bare egne filer og lokale kopier av fs.
const test=require('node:test'),a=require('node:assert/strict'),fs=require('fs'),path=require('path'),crypto=require('crypto'),os=require('os');
function prove(n,fn){
  test(n,{timeout:8000},async t=>{
    const DIR=fs.mkdtempSync(path.join(os.tmpdir(),'rare-')),p=(...x)=>path.join(DIR,...x);
    t.after(()=>fs.rmSync(DIR,{recursive:true,force:true}));
    const lag=(f,d={})=>require('./src/'+f)({fs,path,crypto,DIR,HOME:DIR,DATA:DIR,env:{},...d});
    await fn(lag,p);
  })
}
const laast=()=>{throw Object.assign(Error('EBUSY'),{code:'EBUSY'})};
prove('#361 Utkast overlever lesefeil og avslutning',async(lag,p)=>{
  const f=p('utkast.json'),s='{"ny":"Test"}';
  fs.writeFileSync(f,s);
  const u=lag('utkast',{fs:{...fs,promises:{...fs.promises,readFile:async()=>laast()}}});
  await u.LES['utkast:']().catch(laastFeil);await u.slutt();
  a.equal(await lag('utkast').LES['utkast:'](),s)
});
function laastFeil(e){a.match(e.message,/EBUSY/)}
prove('#361 Utkast som er skrevet under lås, flettes med eldre tekst',async(lag,p)=>{
  const f=p('utkast.json'),g={ny:'Før',ac:{x:'En',y:'To'}};
  fs.writeFileSync(f,JSON.stringify(g));let låst=true;
  const u=lag('utkast',{fs:{...fs,promises:{...fs.promises,readFile:async(...v)=>låst?laast():fs.promises.readFile(...v)}}});
  await u.LES['utkast:']().catch(laastFeil);
  await u.SKRIV['utkast:'](JSON.stringify({ny:'Etter',ac:{x:'Tre',z:'Fire'}}));
  låst=false;await u.slutt();
  a.deepEqual(JSON.parse(await lag('utkast').LES['utkast:']()),{ny:'Før\n\nEtter',ac:{x:'En\n\nTre',y:'To',z:'Fire'}})
});
prove('Utkast: låst helt til MAYA lukkes, også to ganger, mister ingen tekst',async(lag,p)=>{
  const f=p('utkast.json'),g=JSON.stringify({ny:'Før',ac:{x:'En'}});fs.writeFileSync(f,g);
  const P=fs.promises,uten={...fs,promises:{...P,readFile:async(n,...v)=>n===f?laast():P.readFile(n,...v)}};
  for(const [ny,ko] of [['Andre',[]],['Tredje',[['x','I kø']]]]){
    const u=lag('utkast',{fs:uten,uferdig:()=>ko});await u.LES['utkast:']();
    await u.SKRIV['utkast:'](JSON.stringify({ny}));await u.slutt();a.equal(fs.readFileSync(f,'utf8'),g)
  }
  const tom=lag('utkast',{fs:uten,uferdig:()=>[['x',' ']]});await tom.slutt();a.equal(fs.readFileSync(f,'utf8'),g);
  a.deepEqual(JSON.parse(await lag('utkast').LES['utkast:']()),{ny:'Før\n\nAndre\n\nTredje',ac:{x:'En\n\nI kø'}});
  a.deepEqual(fs.readdirSync(p('.')),[])
});
prove('Utkast: filen låses mens MAYA lukkes',async(lag,p)=>{
  const f=p('utkast.json'),P=fs.promises,u=lag('utkast',{fs:{...fs,promises:{...P,rename:async(x,y)=>y===f?laast():P.rename(x,y)}}});
  await u.LES['utkast:']();await u.SKRIV['utkast:']('{"ny":"Test"}');await u.slutt();
  const v=lag('utkast');a.equal(await v.LES['utkast:'](),'{"ny":"Test"}');a.deepEqual(fs.readdirSync(p('.')),[])
});
prove('#362 Gamle mappevalg blir med når leselåsen slipper',async(lag,p)=>{
  const f=p('aiflytt.json'),par=[p('a'),p('b'),1];fs.writeFileSync(f,JSON.stringify([par]));
  let laas=true;
  const m=lag('mappeflytt',{fs:{...fs,readFileSync:(...x)=>laas?laast():fs.readFileSync(...x)},erMappe:x=>[p('b'),p('d')].includes(x),put:fs.writeFileSync});
  a.equal(m.naa(p('a')),p('a'));a.equal(m.sett(p('c'),p('d'),true),false);a.equal(m.bort(p('b')),false);
  a.deepEqual(JSON.parse(fs.readFileSync(f)),[par]);
  laas=false;a.ok(m.sett(p('c'),p('d'),true));
  a.ok(JSON.parse(fs.readFileSync(f)).some(x=>x[0]===par[0]&&x[1]===par[1]))
});
prove('Regler med delt tegn og en mappe i stedet for fil',async(lag,p)=>{
  const gammel={...process.env};
  try{
    process.env.CODEX_HOME=process.env.CLAUDE_CONFIG_DIR=p('.');
    fs.writeFileSync(p('AGENTS.md'),Buffer.from([0xc3]));fs.mkdirSync(p('rules','maya.md'),{recursive:true});
    const r=JSON.parse(await lag('prosjekt').LES['regler:']());
    a.equal(r.x.st,'koding');a.equal(r.c.st,'feil')
  }finally{for(const k of ['CODEX_HOME','CLAUDE_CONFIG_DIR'])if(gammel[k]===undefined)delete process.env[k];else process.env[k]=gammel[k]}
});
prove('Ideer blant tusen filer, BOM, tomme og avbrutte filer og en lenke i ring',async(lag,p)=>{
  const m=p('.maya','ideas');fs.mkdirSync(m,{recursive:true});
  for(let i=0;i<1000;i++)fs.writeFileSync(path.join(m,i+'.txt'),'');
  for(const [n,s] of Object.entries({a:'',b:'{"title":',c:'{"title":[]}',d:'\ufeff{"title":"Test"}'}))fs.writeFileSync(path.join(m,n+'.json'),s);
  fs.symlinkSync(m,path.join(m,'ring.json'),'junction');
  const I=lag('ideer',{spiller:()=>null,mappeTil:async()=>p('.'),erMappe:fs.existsSync});
  a.deepEqual(JSON.parse(await I.LES['ideer:']('c0123456789ab')).L.map(x=>x.id),['d'])
});
prove('Gammel kopi, fil som forsvinner eller byttes etter stat',async(lag,p)=>{
  const f=p('kopi.json'),s='\ufeff{"days":{},"v":1}',les=promises=>lag('kopi',{velgFil:()=>f,fs:{...fs,promises}}).LES['kopifil:']();
  fs.writeFileSync(f,s);a.deepEqual(JSON.parse(await les(fs.promises)).d,{days:{},v:1});
  for(const b of [null,'{"days":', '{"days":[]}']){
    fs.writeFileSync(f,s);await a.rejects(les({...fs.promises,stat:async x=>{const r=await fs.promises.stat(x);fs.unlinkSync(x);if(b)fs.writeFileSync(x,b);return r}}),/ENOENT|KOPI/)
  }
});
prove('#363 Opptak beholder gode rader ved lås og leser samme klipp bare én gang',async(lag,p)=>{
  fs.mkdirSync(p('opptak'));const f=p('opptak','liste.json'),x={id:'abcdef',f:p('a.mp4'),type:'klipp',n:'Test',s:1,l:10,b:1};
  fs.writeFileSync(x.f,'x');fs.writeFileSync(f,JSON.stringify([null,{f:2},{...x,id:x.id+'x1'},x,x]));
  let laas=true;
  const o=lag('opptak',{videoer:()=>p('.'),si(){},fs:{...fs,readFileSync:(n,...r)=>laas&&n===f?laast():fs.readFileSync(n,...r)}});
  const les=async()=>JSON.parse(await o.LES['opptakliste:']()).l;
  await a.rejects(les(),/EBUSY/);laas=false;a.deepEqual((await les()).map(y=>y.id),[x.id]);
  a.equal(fs.readFileSync(x.f,'utf8'),'x');
  const y={...x,n:'Annet'},z={...x,f:p('b.mp4')};fs.writeFileSync(z.f,'z');
  fs.writeFileSync(f,JSON.stringify([x,y,z]));
  const ny=lag('opptak',{videoer:()=>p('.'),si(){}});
  a.deepEqual(JSON.parse(await ny.LES['opptakliste:']()).l.map(r=>r.id).sort(),['abcdef','abcdefx1','abcdefx2']);
  const id='a'.repeat(20),ids=[id+'x1',id+'x2'];
  fs.writeFileSync(f,JSON.stringify([123456,[x.id],...ids].map(id=>({...x,id}))));
  const flere=lag('opptak',{videoer:()=>p('.'),si(){}});
  a.deepEqual(JSON.parse(await flere.LES['opptakliste:']()).l.map(r=>r.id).sort(),ids)
});
prove('Codex bytter fil midt i en tur',async lag=>{
  const svar=[],l=lag('nylogg',{svar:x=>svar.push(x)}),S={};
  l.følg(S,'x',{ino:1,size:0});
  for(const v of [null,{}, {payload:1},{type:'event_msg',payload:{type:'task_started',turn_id:'t'}}])l.motta(S,v,0);
  l.følg(S,'x',{ino:2,size:1});l.motta(S,{type:'event_msg',payload:{type:'task_complete',turn_id:'t',last_agent_message:'Test'}},2);
  a.deepEqual(svar,[])
});
const id='00000000-0000-0000-0000-111111111111',rad=(t,s)=>JSON.stringify({type:'user',timestamp:new Date(t).toISOString(),message:{role:'user',content:s}});
prove('Søk hopper over 50 MB, tåler delt UTF-8 og teller ikke på nytt',async(lag,p)=>{
  const f=p(id+'.jsonl'),nå=Date.now();
  fs.writeFileSync(f,Buffer.alloc(50*1024*1024,97));fs.appendFileSync(f,'\n'+rad(-1,'før')+'\n'+rad(nå+864e5,'etter')+'\n'+rad(nå,'søkeord')+'\n{"a":"');
  fs.appendFileSync(f,Buffer.from([0xc3]));
  const A=lag('aichat',{finnProgram:()=>'',spiller:()=>null})._;
  const x=id.replace(/1/g,'2'),g=p('rollout-'+x+'.jsonl');
  fs.writeFileSync(g,'{"type":"session_meta","payload":{}}\n{\n'+JSON.stringify({type:'event_msg',timestamp:new Date(nå).toISOString(),payload:{type:'user_message',message:'søkeord'}})+'\n{"type":');
  const S=lag('aisok',{filer:async k=>k==='c'?[{f,id,hale:id.slice(-12)}]:[{f:g,id:x,hale:x.slice(-12)}],hode:async()=>({}),logg:async()=>({mappe:p('.')}),spiller:()=>null,linje:A.linje,lesbar:A.lesbar});
  for(let i=0;i<2;i++){
    const r=JSON.parse(await S.LES['aisok:'](JSON.stringify({q:'søkeord',fra:0})));
    a.deepEqual(r.L.map(x=>x.n),[1,1]);if(!i)fs.appendFileSync(f,Buffer.from([0xa6,34,125,10]))
  }
});
prove('ainaa og ailogg leser samme avbrutte logg uten dobbel telling',async(lag,p)=>{
  const k=fs.readFileSync(path.join(__dirname,'src/core.js'),'utf8'),del=(a,b)=>k.slice(k.indexOf(a),k.indexOf(b));
  const m=p('c','projects','Test'),f=path.join(m,id+'.jsonl'),t=Date.now()-60000;
  fs.mkdirSync(m,{recursive:true});
  fs.writeFileSync(f,[rad(t,'Test'),'{"type":',JSON.stringify({type:'assistant',timestamp:new Date(t+1000).toISOString(),message:{role:'assistant',id:'m',usage:{input_tokens:7,output_tokens:3},content:[]}}),'{"type":'].join('\n'));
  const K=new Function('fs','path','spawn','win32','HOME','DIR','process','Buffer','require',
    "const lib=require('./src/lib.js');let spiller=false;"+del('  const AIMAPPE=k','  // Loggene slettes etter')+del('  const programSteder=','  const aiokt=')+del('  /* AI-siden:','  // En snarvei til ett spill')+'return{ainaa,ailogg}')
    (fs,path,()=>{throw Error('ENOENT')},false,p('.'),p('.'),{env:{CLAUDE_CONFIG_DIR:p('c'),CODEX_HOME:p('x'),PATH:''}},Buffer,require);
  const les=async()=>JSON.parse(await K.ainaa('')).L.map(x=>x.tok);
  const før=await les();a.equal(før.length,1);a.ok(JSON.parse(await K.ailogg('0')).L.length);
  fs.appendFileSync(f,'"ukjent"}\n');a.deepEqual(await les(),før)
});
