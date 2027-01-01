// Node uten vindu. Mål hovedprogrammets arbeid til et simulert signal om første bilde.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),a=require('node:assert/strict');
const src=path.join(__dirname,'src'),files={};
for(const n of fs.readdirSync(src))if(/\.(js|cs)$/.test(n))files[n]=fs.readFileSync(path.join(src,n),'utf8');
const tom=()=>{},navn=(n,e)=>Array.from({length:n},(_,i)=>i+e);
async function start(full=false){
  const kopier=navn(10,'.json').map(n=>'data-for-'+n),data=[...kopier,...navn(10000,'.txt')],logger=navn(5000,'.jsonl'),spill=navn(20000,'.exe');
  const kall=[],slett=[],etter=[],feil=[],m={};let ms,viste=false,lest=0;
  const les=p=>{kall.push('liste');if(path.basename(p)==='app')return data;lest++;return p.includes('log')?logger:spill};
  const stat=p=>{kall.push('stat');return{mtimeMs:kopier.indexOf(path.basename(p))}},fjern=p=>slett.push(path.basename(p));
  const disk={mkdirSync:tom,rmSync:fjern,statSync:stat,readdirSync:les,existsSync:()=>true,readFileSync:()=>'{}',
    copyFileSync(){kall.push('kopi');if(full)throw Object.assign(Error(),{code:'ENOSPC'})},renameSync(){kall.push('bytte')},
    promises:{readdir:async p=>les(p),stat:async p=>stat(p),rm:async p=>fjern(p)}};
  const stub=new Proxy(function(){return stub},{get:(_,k)=>k===Symbol.toPrimitive?()=>"0":k==='then'?undefined:stub});
  const vindu={isDestroyed:()=>false,isFullScreen:()=>false,isVisible:()=>false,setBounds:tom,getBounds:()=>({width:1400,height:940}),isMaximized:()=>false,on:tom,once(k,f){if(k==='ready-to-show')etter.push(f)},show(){ms=performance.now()-t;viste=true},isMinimized:()=>false,focus:tom,removeMenu:tom,webContents:stub,loadURL:tom};
  const api=new Proxy({app:{getLoginItemSettings:()=>({}),setName:tom,getPath:()=>"H",on:tom,commandLine:stub,whenReady:()=>Promise.resolve()},BrowserWindow:function(){return vindu},screen:{getAllDisplays:()=>[],on:tom,getPrimaryDisplay:()=>({workArea:{x:0,y:0,width:1920,height:1080}})}},{get:(o,k)=>o[k]||stub});
  const hent=k=>{if(k==='electron')return api;if(k==='fs')return disk;if(k==='child_process')return{spawn(){throw Error('start')}};if(['crypto','path','http','os','stream','url','zlib','util','events'].includes(k))return require(k);throw Error(k)};
  const state={},t=performance.now();
  vm.runInNewContext(files['core.js'],{global:{},module:m,require:hent,process:{env:{},argv:[],platform:'win32'},console:{warn:tom,error:e=>feil.push(String(e))},Buffer,URL,AbortController,AbortSignal,setTimeout:()=>stub,setInterval:()=>stub,clearTimeout:tom,clearInterval:tom,setImmediate});
  m.exports({HOME:'H',DIR:'D',PROG:'P',base:'base',bundle:{files,v:'1'},saveState:tom,state,lib:stub});
  await new Promise(r=>setImmediate(r));
  const før=kall.slice();for(const f of etter)await f();
  console.log('ms til simulert bilde',Math.round(ms),før,feil);
  a.ok(viste);a.equal(lest,0);a.deepEqual(feil,full?['Error']:[]);
  a.equal(state.data,full?undefined:'1');a.deepEqual(før.filter(k=>k==='kopi'||k==='bytte'),full?['kopi']:['kopi','bytte']);
  a.equal(før.includes('stat'),false);a.deepEqual(slett.filter(n=>kopier.includes(n)),full?[]:kopier.slice(0,5).reverse())
}
require('node:test')('Behold kopien før første bilde, vent med opprydding',async()=>{await start();await start(true)});
