// node program/kall395-test.js. Bare Node. Hovedprogrammet får verken disk, nett, vinduer eller ekte prosesser.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),a=require('node:assert/strict');
const {Worker,isMainThread,parentPort}=require('node:worker_threads');
if(isMainThread){
  const w=new Worker(__filename,{argv:process.argv.slice(2)});let sist='start',vakt;
  w.on('message',n=>{sist=n;clearTimeout(vakt);vakt=setTimeout(()=>{console.error('Fristen gikk ut ved '+sist);process.exitCode=1;w.terminate()},5000)});
  w.on('exit',n=>{clearTimeout(vakt);if(n||sist!=='ferdig'){console.error('Stanset ved '+sist);process.exitCode=1}})
}else prøv().catch(e=>{console.error(e);process.exitCode=1});

async function prøv(){
  parentPort.postMessage('oppstart');
  const src=path.join(__dirname,'src'),files={},tom=()=>{},ipc={},etter=[],G={},DIR=path.resolve('prøve');
  for(const n of fs.readdirSync(src))if(/\.(js|cs)$/.test(n))files[n]=fs.readFileSync(path.join(src,n),'utf8');
  const stub=new Proxy(function(){return stub},{get:(_,k)=>k===Symbol.toPrimitive?()=>'0':k==='then'?undefined:stub});
  const mangler=()=>{throw Object.assign(Error('ENOENT'),{code:'ENOENT'})},nei=async()=>mangler();
  const fil=path.join(DIR,'app','test.json');
  const disk={constants:fs.constants,mkdirSync:tom,rmSync:tom,readdirSync:()=>[],existsSync:()=>false,readFileSync:mangler,writeFileSync:tom,
    openSync:mangler,statSync:mangler,lstatSync:mangler,unlinkSync:tom,copyFileSync:tom,renameSync:tom,promises:{readdir:async()=>[],statfs:nei,rmdir:nei,readFile:async f=>f===fil?'{}':mangler(),lstat:nei,stat:nei,access:nei,
      open:async(f,m)=>m==='w'?{writeFile:tom,sync:tom,close:tom}:mangler(),copyFile:async()=>{},rename:async()=>{},mkdir:async()=>{},rm:async()=>{},writeFile:async()=>{}}};
  const vindu={isDestroyed:()=>false,isFullScreen:()=>false,isVisible:()=>false,setBounds:tom,getBounds:()=>({width:1400,height:940}),
    isMaximized:()=>false,on:tom,once(k,f){if(k==='ready-to-show')etter.push(f)},hide:tom,show:tom,isMinimized:()=>false,focus:tom,removeMenu:tom,webContents:stub,loadURL:tom,setOverlayIcon:tom};
  const e={sender:vindu.webContents,senderFrame:{url:'app://alt/'}};
  const electron=new Proxy({
    app:{getLoginItemSettings:()=>({}),setLoginItemSettings:tom,setName:tom,getPath:()=>DIR,setPath:tom,setAppUserModelId:tom,on:tom,commandLine:stub,whenReady:()=>Promise.resolve(),
      requestSingleInstanceLock:()=>false,quit:tom},
    BrowserWindow:function(){return vindu},screen:{getAllDisplays:()=>[],on:tom,getPrimaryDisplay:()=>({workArea:{x:0,y:0,width:1920,height:1080}})},
    net:{fetch:nei},ipcMain:{on:(k,f)=>ipc[k]=f,handle:(k,f)=>ipc[k]=f,once:(k,f)=>ipc[k]=f,removeListener:tom}
  },{get:(o,k)=>o[k]||stub});
  const hent=k=>{
    if(k==='electron')return electron;if(k==='fs')return disk;if(k==='child_process')return{spawn:mangler};
    if(k==='os')return{homedir:()=>DIR,cpus:()=>[{}]};if(k==='http')return{createServer:mangler};if(['module','./lib'].includes(k))return stub;
    if(['crypto','path','stream','url','zlib','util','events'].includes(k))return require(k);throw Error(k)
  };
  const m={},core=files['core.js'],felt=core.slice(core.indexOf('const special='),core.indexOf('const eksport='));
  const les=core.slice(core.indexOf('const api={'),core.indexOf('spawn(id,c,a)'));
  const liste=s=>s.match(/for\(const m of(\[[\w,]+\])\)/)[1];
  const kode=core.replace("ipcMain.handle('kall',","global.kart={api,LES,R:"+liste(core.slice(core.indexOf('const lesAichat=')))+",W:"+liste(felt)+",opptak,twitch,flush};ipcMain.handle('kall',");
  vm.runInNewContext(kode,{global:G,module:m,require:hent,process:{env:{},argv:[],platform:'win32',execPath:'test',uptime:()=>200},
    console:{warn:tom,error:tom},performance,Date,Buffer,URL,URLSearchParams,AbortController,AbortSignal,TextEncoder,structuredClone,
    setTimeout:(f,ms)=>G.klar?setImmediate(f):stub,setInterval:()=>stub,clearTimeout:t=>{if(t!==stub)clearImmediate(t)},clearInterval:tom,setImmediate});
  m.exports({HOME:DIR,DIR,PROG:DIR,base:'base',bundle:{files,v:'1'},confirm:tom,saveState:tom,state:{},lib:stub});
  await new Promise(setImmediate);for(const f of etter)await f();
  G.klar=true;const {api,LES,R,W,opptak,twitch,flush}=G.kart;
  const navn=s=>Array.from(s.matchAll(/(?:p===|startsWith\()'([\w-]+:)'/g),m=>m[1]);
  const kart=(L,k)=>[...L,opptak,twitch].flatMap(x=>Object.keys(x[k]));
  const lesing=new Set([...Object.keys(LES),...kart(R,'LES'),...navn(les)]),skriving=new Set([...kart(W,'SKRIV'),...navn(felt)]);
  a.ok(lesing.has('nyheter:')&&lesing.has('storikon:')&&skriving.has('bilde:')&&skriving.has('slett-kopier:'));
  const kall=Object.keys(api).map(n=>[n,v=>[n,v,v,v]]);
  for(const k of lesing)kall.push(['read '+k,v=>['read',k+(typeof v==='string'?v:JSON.stringify(v))]]);
  for(const k of skriving)kall.push(['write '+k,v=>['write',k,v]]);

  for(const n of ['read','write','copy','rename'])kall.push([n+' fil',v=>[n,fil,n==='copy'||n==='rename'?fil+'.tmp':v]]);
  kall.push(['copy eksport',()=>['copy',fil,'nedlastinger:']]);
  const kort=process.argv.includes('--kort'),lang='x'.repeat(65536);
  let antall=0;
  for(const [navn,args] of kall){
    parentPort.postMessage(navn);
    const ett=async v=>{
      const svar=await ipc.kall(e,...args(v));antall++;
      a.ok(Object.hasOwn(svar,'ok')||typeof svar.err==='string'&&svar.err.length,navn);
      if(navn.endsWith(' fil')||navn==='ready')a.ok('ok' in svar,navn+' '+svar.err)
    };
    await ett('');if(kort)continue;
    await ett({test:true});await ett(lang);await Promise.all(Array.from({length:10},()=>ett('1')));
  }
  // Disse to meldingene har ingen nyttelast. Ekstra argumenter skal ikke hindre svar.
  const melding=async v=>{
    const ny={...e};ipc.info(ny,v);a.equal(ny.returnValue.v,'1');
    const ferdig=flush();ipc.avsluttet(ny,v);a.equal(await ferdig,true)
  };
  parentPort.postMessage('info og avsluttet');
  await melding('');await melding({});await melding(lang);await Promise.all(Array.from({length:10},()=>melding('1')));
  await new Promise(setImmediate);
  parentPort.postMessage("ferdig");console.log(Object.keys(api).length+' hovedkall, '+lesing.size+' lesetyper, '+skriving.size+' skrivetyper, '+antall+' svar og info/avsluttet')
}
