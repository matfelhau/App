// Bruk save og minuttfilen fra siden. Hold igjen oppstartsjobben og filbyttet hver for seg.
process.env.TZ='Europe/Oslo';
const fs=require('node:fs'),a=require('node:assert/strict'),crypto=require('node:crypto'),les=n=>fs.readFileSync(__dirname+'/'+n+'.js','utf8'),rad=(n,t)=>require('./testhjelp.js').setning(les(n),t);
const s=les('lagring'),F='app/data.json',L='app/data-kopi-naa.json',stille=()=>new Promise(setImmediate);
const lag=new Function('store','desk','scheduler',`
 const globalThis={scheduler,crypto:global.crypto},FILE='${F}',DIR='app',own={version:'test'},p2=n=>String(n).padStart(2,'0');
 const document={},playing=()=>false,kopiTid=()=>false,fnAlle=()=>[],helFil=()=>true,erObj=o=>o&&typeof o==='object',gone=e=>e.message.startsWith('ENOENT');
 const linje=()=>{},laasSerier=linje,laasMaaneder=linje,laasMester=linje,varselBorte=linje,say=linje,varsle=linje,grunn=String;
 let veGrunn,bibBuf,angreVenter=null,loaded=true,lastSave=0,dirty=false,lagreFeil=false,saving=Promise.resolve(),kopiFeil='',starting=true;
 ${rad('start','const dayAt=')}
 ${rad('liga','const LAG=')}
 let kopiert=key(Date.now());
 ${les('lagrelite')}
 ${rad('lagring','const erLive=')}
 ${s.slice(s.indexOf('let startKø='))}
 return {start(friskStart=true){return ${rad('lagring','  save(friskStart').trim()}},save,tekst:lagreTekst,les:litenLes,sum:()=>litenSum,bytt:x=>store=x}
`);
function ny(){
 const d={days:{},sess:[],apps:{},t:1},M=new Map(),p={d,M,ant:0};
 const disk={mkdir:async()=>{},readFile:async f=>M.get(f),writeFile:async(f,t)=>{if(p.full)throw Error('ENOSPC');M.set(f,t);if(f===F+'.tmp'){p.ant++;await p.vent?.()}},rename:async(f,g)=>{M.set(g,M.get(f));M.delete(f)}};
 return Object.assign(p,lag(d,{fs:disk},{postTask:async f=>{p.klar=f}}))
}
const frist=setTimeout(()=>{throw Error("Lagringen svarte ikke")},15000);
(async()=>{
 const x=ny(),før=x.start();await stille();a.equal(x.ant,0);
 x.d.t=2;const nyeste=x.save();x.d.t=3;a.equal(x.save(),før);a.equal(nyeste,før);a.ok(await nyeste);a.equal(x.ant,1);
 x.klar();await stille();a.equal(x.ant,1);
 const t=x.M.get(F);a.equal(t,x.tekst(x.d));a.equal(x.sum(),crypto.createHash('sha256').update(t).digest('hex'));
 x.d.t=4;await x.save('minutt');a.ok(x.M.get(L));a.equal(x.M.get(F),t);a.equal((await x.les(t,JSON.parse(t))).t,4);
 const y=ny();a.ok(await y.start(false));a.equal(y.ant,1);a.equal(y.klar,undefined);
 const z=ny(),venter=z.start();z.klar();a.ok(await venter);a.equal(z.ant,1);
 const q=ny();q.full=true;const låst=q.start();a.equal(await q.save(),false);a.equal(await låst,false);q.full=false;a.ok(await q.save());
 const r=ny(),bytte=r.start();r.bytt({...r.d,t:9});a.ok(await r.save());a.equal(await bytte,false);a.equal(r.ant,1);a.equal(JSON.parse(r.M.get(F)).t,9);
 const v=ny(),jobb=v.start();let klar;v.vent=()=>new Promise(ok=>klar=ok);v.klar();
 for(let i=0;i<50&&!klar;i++)await stille();a.ok(klar);
 v.vent=null;v.d.t=5;const nyJobb=v.save();a.notEqual(nyJobb,jobb);klar();a.ok(await nyJobb);a.equal(v.ant,2);a.equal(JSON.parse(v.M.get(F)).t,5);
 console.log('OK: samlet skriving, sum, minuttfil, reparasjon, full disk, bytte og endring mens disken skriver')
})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>clearTimeout(frist));
