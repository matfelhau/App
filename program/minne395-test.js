// node --expose-gc program/minne395-test.js. Én runde per time, samme moduler i en hel uke.
// Måler Node samlet og antall rader i tre langtlevende oppslag. Ingen vinduer, klienter eller nett.
const a=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),os=require('node:os'),crypto=require('node:crypto');
const start=Date.UTC(2027,0,1),time=36e5,brukte=new Set,sett={},senere=new Map;
let nå=start;
class Klokke extends Date{constructor(...v){super(...(v.length?v:[nå]))}static now(){return nå}}
function vent(fn,ms){const id={unref(){return this}};senere.set(id,{fn,t:nå+ms});return id}
function last(n){
  const m={exports:{}},kode=fs.readFileSync(path.join(__dirname,'src',n+'.js'),'utf8');brukte.add(n);
  // Svake referanser påvirker ikke hvilke tabeller som overlever en runde.
  const spor=K=>class extends K{constructor(...v){super(...v);(sett[n]??=[]).push(new WeakRef(this))}};
  const hent=k=>{if(['path','fs','crypto','zlib','worker_threads'].includes(k))return require(k);throw Error('Uventet modul '+k)};
  new Function('module','require','process','Date','setTimeout','clearTimeout','Map','Set','__dirname',kode)(
    m,hent,{env:{}},Klokke,vent,id=>senere.delete(id),['appbilde','mappeflytt'].includes(n)?spor(Map):Map,n==='nylogg'?spor(Set):Set,path.join(__dirname,'src'));
  return m.exports
}
async function mål(døgn){
  await new Promise(r=>setImmediate(r));global.gc?.();
  const rader=Object.fromEntries(Object.entries(sett).map(([k,L])=>[k,Math.max(0,...L.map(x=>x.deref()?.size||0))]));
  const {heapUsed,rss}=process.memoryUsage();
  console.log({døgn,heapUsed,rss,gc:!!global.gc,rader,tidtakere:senere.size});
  return rader
}
// Samme forespørsler gjennom broen og hovedprogrammet. Her er også disken simulert.
// Klokken går i hele timer. Vi måler kallene, ikke Electron, videolesing eller bakgrunnsurene.
async function hovedprogram(){
  const vm=require('node:vm'),src=path.join(__dirname,'src'),files={},tom=()=>{},ipc={},etter=[],feil=[];
  for(const n of fs.readdirSync(src))if(/\.(js|cs)$/.test(n))files[n]=fs.readFileSync(path.join(src,n),'utf8');
  const stub=new Proxy(function(){return stub},{get:(_,k)=>k===Symbol.toPrimitive?()=>'0':k==='then'?undefined:stub});
  let bro,avsluttet=0,starter=0;
  const disk={mkdirSync:tom,rmSync:tom,readdirSync:()=>[],existsSync:()=>false,readFileSync:()=>'{}',writeFileSync:tom,
    copyFileSync:tom,renameSync:tom,promises:{readdir:async()=>[],lstat:async()=>{throw Object.assign(Error(),{code:'ENOENT'})}}};
  const vindu={isDestroyed:()=>false,isFullScreen:()=>false,isVisible:()=>false,setBounds:tom,getBounds:()=>({width:1400,height:940}),
    isMaximized:()=>false,on:tom,once(k,f){if(k==='ready-to-show')etter.push(f)},show:tom,isMinimized:()=>false,focus:tom,removeMenu:tom,webContents:stub,loadURL:tom};
  const e={sender:vindu.webContents,senderFrame:{url:'app://alt/'}};
  const api=new Proxy({
    app:{getLoginItemSettings:()=>({}),setName:tom,getPath:()=>'H',setPath:tom,setAppUserModelId:tom,on:tom,commandLine:stub,whenReady:()=>Promise.resolve(),
      requestSingleInstanceLock:()=>false,quit(){avsluttet++}},
    BrowserWindow:function(){return vindu},screen:{getAllDisplays:()=>[],on:tom,getPrimaryDisplay:()=>({workArea:{x:0,y:0,width:1920,height:1080}})},
    ipcMain:{on:(k,f)=>ipc[k]=f,handle:(k,f)=>ipc[k]=f},contextBridge:{exposeInMainWorld:(k,v)=>bro=v},
    ipcRenderer:{on:tom,invoke:(k,...v)=>ipc[k](e,...v),sendSync:k=>{ipc[k](e);return e.returnValue}}
  },{get:(o,k)=>o[k]||stub});
  const hent=k=>{
    if(k==='electron')return api;if(k==='fs')return disk;if(k==='child_process')return{spawn(){starter++;throw Error('start')}};
    if(k==='os')return{homedir:()=>'H',cpus:()=>[{}]};if(['module','./lib','http'].includes(k))return stub;
    if(['crypto','path','stream','url','zlib','util','events','worker_threads'].includes(k))return require(k);throw Error(k)
  };
  function kjør(n){
    const m={exports:{}};brukte.add(n);
    vm.runInNewContext(files[n+'.js'],{global:{},module:m,require:hent,process:{env:{},argv:[],platform:'win32'},
      console:{warn:tom,error:e=>feil.push(String(e))},Date:Klokke,Buffer,URL,AbortController,AbortSignal,setTimeout:()=>stub,setInterval:()=>stub,clearTimeout:tom,clearInterval:tom,setImmediate});
    return m.exports
  }
  kjør('core')({HOME:'H',DIR:'D',PROG:'P',base:'base',bundle:{files,v:'1'},saveState:tom,state:{},lib:stub});
  await new Promise(r=>setImmediate(r));for(const f of etter)await f();
  kjør('preload');const desk=await bro.use('desktop');
  const leser=await kjør('leser')({verk:'V',kode:{...files,'lesbilde.js':'module.exports=async()=>({les:async()=>[{t:String(Date.now())}]})'}});
  const felt={felt:'nivå',utsnitt:[0,0,100,80],finn:L=>({v:+L[0].t,kjent:true,p:1})};
  const navn=['ginavn','ntenavn'].map(n=>Object.values(kjør(n)));
  return async h=>{
    if(h%24===0){kjør('main');a.equal(avsluttet,h/24)}
    for(const L of navn)a.ok(L[h%L.length].length);
    const x=await leser.lesFelt(felt,{w:1920,h:1080},1080);a.equal(x.v,nå);a.ok(x.ok);
    await desk.fs.writeFile('lagret:',String(h%2));
    for(const [n,p] of [['aichat','aispor:'],['sjef','sjef:'],['minide','minliste:'],['opptak','opptak:']]){
      a.ok(JSON.parse(await desk.fs.readFile(p)));brukte.add(n)
    }
    a.equal(starter,0);a.deepEqual(feil,[])
  }
}
async function uke(DIR){
  const fil=n=>path.join(DIR,n),f=fil('test.jsonl'),tekst=(s,n)=>String(s||'').slice(0,n);
  fs.mkdirSync(fil('opptak'));fs.writeFileSync(fil('data-for-1.json'),'{}');
  const d={DIR,DATA:DIR,HOME:DIR,ARTDIR:DIR,VAREB:DIR,EPIC:fil('tom'),fs,path,crypto,tekst,likn:s=>s.toLowerCase(),
    spiller:()=>false,opptatt:()=>false,erMappe:v=>v===DIR,mappeTil:async()=>DIR,finnProgram:()=>'',mappe:async()=>DIR,
    nett:async()=>({arrayBuffer:async()=>Buffer.alloc(0)}),nettJson:async()=>({results:[]}),laas:{les:async()=>null,slett(){}},
    spawn(){throw Error('Ingen programstart')},state:{},env:{},asynkronStatus:true};
  const lag=(n,x)=>last(n)({...d,...x}),app=lag('appbilde'),flytt=lag('mappeflytt',{disk:()=>false}),endret=lag('endringer'),kilde=lag('bildekilde'),
    om=lag('omspill',{mappe:DIR,steamvarer:async I=>I.map(appid=>({appid,tags:[{tagid:19,weight:10}]}))}),spillfiler=lag('spillfiler'),
    forslag=lag('ideer'),grok=lag('grokfunn'),prosjekt=lag('prosjekt'),utkast=lag('utkast'),saker=lag('saker'),slett=lag('slettmappe',{mappeTil:async()=>fil('borte')}),
    kopi=lag('kopi'),sang=lag('sangko'),tale=lag('tale'),språk=lag('sangsprak',{pinyin:''}),twitch=lag('twitch'),ikon=lag('typeikon',{hentJs:()=>last('srnavn')}),
    lib=last('lib'),skall=last('skall'),bilde=last('lesbilde'),kamp=last('kamper'),pass=last('battlepass'),O=last('oppskrifter')(pass),SD=last('sider')(),
    plass=lag('vindusplass',{screen:{getPrimaryDisplay:()=>({workArea:{x:0,y:0,width:1920,height:1080}})}}),
    opptak={liste:()=>[{id:'abc123',n:'Genshin Impact',s:nå,l:60,type:'okt',f}],logg(){}},
    les=lag('leseopptak',{opptak,oppskrifter:O,kamper:kamp,sider:SD,kampjobb:last('kampjobb'),sidejobb:last('sidejobb'),kontroll:last('kontroll')}),
    sky=lag('sky',{opptak}),kø=lag('jobber',{venter:{tikk:1e9,start:1e9,feil:[1]}}),
    søk=lag('aisok',{filer:async k=>k==='c'?[{f,hale:'0123456789ab'}]:[],linje:(m,t)=>m.S.push(['u',JSON.parse(t).tekst,nå]),lesbar:t=>t,logg:async()=>({mappe:DIR})});
  let svar=0;const ny=lag('nylogg',{svar:()=>svar++}),S={},send=(type,payload)=>ny.linje(S,{type,payload},true);
  send('session_meta',{id:'01234567-0123-0123-0123-0123456789ab',originator:'Codex Desktop',source:'vscode'});
  les.jobber.forEach(kø.type);kø.type(sky.jobb);les.SKRIV['lestvalg:']('1');
  try{
    const timeprøve=await hovedprogram();
    await mål(0);
    for(let h=1;h<=168;h++){
      nå=start+h*time;
      await timeprøve(h);
      for(const [id,x] of senere)if(x.t<=nå){senere.delete(id);await x.fn()}
      a.equal(søk._.C.size,0);
      for(let i=0;i<8;i++){
        const nr=h*8+i,turn_id='tur'+nr,navn='Spill '+nr;
        await app.appbilde(navn);await app.appbilde(navn+'|ikon');
        await flytt.let([fil('flyttet'+nr)]);await endret.LES['aiendringer:']('c'+nr.toString(16).padStart(12,'0'));
        send('event_msg',{type:'task_started',turn_id});
        send('turn_context',{turn_id,cwd:DIR,approval_policy:'on-request',sandbox_policy:{type:'read-only'}});
        send('event_msg',{type:'agent_message',phase:'final_answer',message:'MAYA new chat: '+turn_id});
        send('event_msg',{type:'task_complete',turn_id});
      }
      a.equal(svar,h*8);
      const id='x'+h.toString(16).padStart(12,'0');
      fs.appendFileSync(f,JSON.stringify({tekst:'linje '+id})+'\n');
      a.equal(JSON.parse(await søk.LES['aisok:']('{"q":"linje"}')).L[0].n,h);
      await kø.runde();a.ok(JSON.parse(kø.LES['jobber:']()).venter>0);
      a.equal(JSON.parse(les.LES['lestkontroll:']()).length,1);JSON.parse(sky.LES['sky:']());
      await utkast.SKRIV['utkast:'](JSON.stringify({ac:{[id]:id}}));a.equal(JSON.parse(await utkast.LES['utkast:']()).ac[id],id);
      await prosjekt.LES['regler:']();await forslag.LES['ideer:'](id);await grok.LES['grokfunn:']();await slett.LES['prosjektslett:'](id);
      await saker.LES['aisaker:']('test/p'+h);await kopi.LES['kopiutgaver:']();await twitch.LES['twitchsist:']('navn'+h);
      await tale.LES['tale:']();a.ok(JSON.parse(await språk.LES['uttale:'](JSON.stringify({sp:'ko',L:['사랑'+h]}))).L[0]);await ikon.LES['typeikon:']('sr|trekk|'+(1000+h)+' skill');
      sang.LES['sanglenker:'](JSON.stringify([[id,'Artist']]));await spillfiler.epicbilde('a:'+id+':b');
      a.equal(JSON.parse(await om.lik(String(h)))[h][1][0],'Action');kilde.rot(id+' Complete Edition');
      a.ok(O.finnSpill('Genshin Impact'));a.ok(SD.versjon('Genshin Impact'));kamp.sted([{t:id,p:1}]);
      pass.vurder({nivaa:h%50,igjenMin:1},{nivaa:1},nå);bilde.bokser(new Float32Array(64),8,8);
      a.ok(lib.newer('1.0.'+h,'1.0.0'));plass.start();
      a.ok(skall.gyldig({electron:'1.0.'+h,fil:'skall-1.0.'+h+'/Alt-mulig-installer.exe',byte:h,sha256:'a'.repeat(64)}));
      if(h===24)await mål(1)
    }
    console.log('Lastet',brukte.size,'Utenfor',fs.readdirSync(path.join(__dirname,'src')).filter(n=>n.endsWith('.js')&&!brukte.has(n.slice(0,-3))));
    const r=await mål(7);
    a.ok(r.appbilde>0&&r.appbilde<=256,'for mange bildesøk');
    a.ok(r.mappeflytt>0&&r.mappeflytt<=512,'for mange ventetider');
  }finally{kø.slutt();språk.lukk()}
}
const rot=fs.mkdtempSync(path.join(os.tmpdir(),'uke395-'));
uke(rot).catch(e=>{console.error(e);process.exitCode=1}).finally(()=>fs.rmSync(rot,{recursive:true,force:true}));
