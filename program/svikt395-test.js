// Ingen programmer startes. Klokke, disk, Windows og nett er erstattet i prøven.
const test=require('node:test'),a=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs'),{EventEmitter}=require('node:events');
const kilde=n=>fs.readFileSync(path.join(__dirname,'src',n+'.js'),'utf8');
test('En ekstra start gir seg før innlasting og skriving',()=>{
  let eier=false,av=0,les=0;
  const app={isPackaged:false,setPath(){},setAppUserModelId(){},requestSingleInstanceLock(){if(eier)return false;eier=true;return true},quit(){av++}};
  const disk={mkdirSync(){},readFileSync(f){if(f.endsWith('bundle.json')){les++;throw Error('første har låsen')}return'{}'}};
  const start=()=>Function('require','process','__dirname',kilde('main'))(k=>k==='electron'?{app}:k==='fs'?disk:k==='path'?path:{},{env:{ALTMULIG_HOME:'H'}},'.');
  a.throws(start,/første har låsen/);start();a.deepEqual([les,av],[1,1])
});
function lag(t,ekstra={}){
  let tid=1e9;const m={},fil='{"spill":["spill"]}';
  Function('module','Date',kilde('jobber'))(m,{now:()=>tid});
  const k=m.exports({path,DIR:'.',fs:{promises:{readFile:async()=>fil},readFileSync:()=>fil},spiller:()=>false,opptatt:()=>false,venter:{tikk:1e7,start:0,nett:100,feil:[100]},...ekstra});
  t.after(()=>k.slutt());return {k,steg:ms=>{tid+=ms;return k.runde()}}
}
test('Nettbrudd dobler pausen, en vellykket jobb nullstiller den',async t=>{
  const {k,steg}=lag(t);let n=0,ferdig=false;
  k.type({navn:'hent',nett:true,finn:()=>ferdig?[]:[{for:'a'}],kjor(){if(++n===9)ferdig=true;else throw Error('fetch failed')}});
  for(let i=0;i<8;i++)await steg(100);await steg(100);a.equal(n,8);await steg(100);a.equal(n,9);
  ferdig=false;await steg(1);await steg(100);a.equal(n,11)
});
test('Windows svarer aldri eller sender uleselig liste. Ikke begynn på arbeidet',async t=>{
  let frist=0;
  const {k}=lag(t,{win32:true,spawn:(p,v,o)=>{frist=o.timeout;const c=Object.assign(new EventEmitter,{stdout:new EventEmitter});
    queueMicrotask(()=>{c.stdout.emit('data','???');c.emit('close',0)});return c}});
  a.equal(await k.ledig(),false);a.ok(frist>0&&frist<=15000)
});
test('Full disk ved filbytte bevarer forrige innhold',t=>{
  let gammel='{"pause":false}',ny,full=true;
  const {k}=lag(t,{fs:{readFileSync:()=>gammel,mkdirSync(){},writeFileSync(f,s){ny=s},renameSync(){if(full)throw Object.assign(Error(),{code:'ENOSPC'});gammel=ny}}});
  const pause=k.SKRIV['jobberpause:'];a.throws(()=>pause('1'),{code:'ENOSPC'});a.equal(JSON.parse(gammel).pause,false);
  a.equal(JSON.parse(k.LES['jobber:']()).pause,false);full=false;pause('1');a.equal(JSON.parse(gammel).pause,true)
});
test('Tregt, frakoblet, manglende og feilformet svar i felles nettleser',async()=>{
  const linjer=kilde('core').split('\n').filter(l=>/let wikiNeste=|const nettJson=/.test(l)).join('\n');
  let svar,frist;
  const les=Function('net','AbortSignal','const dev=false,bundle={v:1},tak=x=>x,spillForan=()=>false;'+linjer+';return nettJson')(
    {fetch:(_,o)=>svar(o.signal)},{timeout:ms=>{frist=ms;return AbortSignal.timeout(5)}});
  const hent=()=>les('maya.invalid','/');
  svar=async()=>{throw Error()};await a.rejects(hent,/NETT: nett/);
  svar=async()=>({ok:true,json:async()=>null});await a.rejects(hent,/NETT: svar/);
  svar=async()=>{await new Promise(r=>setImmediate(r));return{ok:true,json:async()=>({ok:1})}};a.equal((await hent()).ok,1);
  svar=s=>new Promise((_,nei)=>s.addEventListener('abort',()=>nei(Error())));
  const v=setTimeout(()=>{},500);try{await a.rejects(hent,/NETT: nett/);a.equal(frist,15000)}finally{clearTimeout(v)}
});
test('Et skadet butikksvar erstatter ikke lagret beskrivelse eller typer',async t=>{
  const mappe=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'butikk395-'));
  t.after(()=>fs.rmSync(mappe,{recursive:true,force:true}));
  const data=path.join(mappe,'1.json'),typer=path.join(mappe,'typer.json');
  fs.writeFileSync(data,JSON.stringify({t:1,k:'lagret'}));
  fs.writeFileSync(typer,JSON.stringify({1:['Studio',['Action'],1,['Action']]}));
  const m=require('./src/omspill')({mappe,spiller:()=>false,tekst:String,nettJson:async()=>({1:{success:true,data:[]}}),steamvarer:async()=>[]});
  const om=JSON.parse(await m.om('1')),lik=JSON.parse(await m.lik('1'));
  a.deepEqual([om.k,lik[1][0]],['lagret','Studio']);
  a.equal(JSON.parse(fs.readFileSync(data)).k,'lagret');a.equal(JSON.parse(fs.readFileSync(typer))[1][2],1)
});
test('Sene svar fra butikken lager ingen ny fil mens spillet er foran',async t=>{
  const mappe=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'sent395-'));
  t.after(()=>fs.rmSync(mappe,{recursive:true,force:true}));
  let spill=false;
  const m=require('./src/omspill')({mappe,spiller:()=>spill,tekst:String,
    nettJson:async()=>{spill=true;return{1:{success:true,data:{short_description:'Hei'}}}},
    nett:async()=>({arrayBuffer:async()=>{spill=true;return Buffer.from([255,216,1])}})});
  await m.om('1');spill=false;await m.bilde('steam/apps/1/'+'b'.repeat(40)+'/ss_'+'a'.repeat(40)+'.1920x1080.jpg');
  a.deepEqual(fs.readdirSync(mappe),[])
});
