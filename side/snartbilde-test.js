// Bildene av spill du følger er der fra første tegning på Coming up, også når mange andre bilder har fylt lageret. Kjør etter build.py: node side/snartbilde-test.js
const{chromium}=require(process.env.PLAYWRIGHT||'playwright'),fs=require('fs'),os=require('os'),path=require('path');const mock=fs.readFileSync(__dirname+'/test.js','utf8').match(/const mock=(\(seed\)=>\{[\s\S]*?\n fs:[\s\S]*?\}\}\}\}\}\});/)[1];
let pass=0,feil=0;const ok=(n,c,x='')=>{c?pass++:feil++;console.log((c?'ok   ':'FAIL ')+n,c?'':typeof x==='string'?x:JSON.stringify(x))},errs=[],vent=ms=>new Promise(r=>setTimeout(r,ms));
const dag=k=>{const d=new Date(Date.now()-k*864e5);return`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`},days={};
for(let k=0;k<30;k++)days[dag(k)]={a:{Rust:90},h:Array(24).fill(0),ai:[]};
const følg=n=>Array.from({length:n},(_,i)=>({id:'s'+(9000+i),q:'',s:String(9000+i),f:'',n:'Later game '+'ABCDEF'[i],d:dag(-20-i*9),sd:dag(-20-i*9)}));
const D=n=>JSON.stringify({v:1,imported:true,hide:[],off:false,links:[],sess:[],apps:{Rust:{c:'Spill',p:'C:\\Games\\Rust\\Rust.exe'}},days,slipp:følg(n)});
(async()=>{const mappe=fs.mkdtempSync(path.join(os.tmpdir(),'snartbilde-')),b=await require('./proveprofil.js')(chromium,mappe);
 if(!b){fs.rmSync(mappe,{recursive:true,force:true});return}
 const f=await b.newPage(),B=await f.evaluate(()=>['#1080e0','#e01010'].map(f=>{const c=document.createElement('canvas');c.width=460;c.height=215;const g=c.getContext('2d');g.fillStyle=f;g.fillRect(0,0,460,215);return c.toDataURL('image/jpeg')}));await f.close();
 const start=async(treg,hash,n=5,spiller=false)=>{const p=await b.newPage();p.on('pageerror',e=>errs.push(e.message));
  await p.addInitScript(`(${mock})(${JSON.stringify({__own:true,'~/AppData/Local/AltMulig/app/data.json':D(n)})});{const u=claude.use;claude.use=async(...a)=>{const d=await u(...a);if(!d?.fs||d.__treg)return d;const les=d.fs.readFile;return{...d,__treg:1,fs:{...d.fs,readFile:async(p,...r)=>{if(/^varebilde:/.test(p)){(window.__spurt||=[]).push(p);await new Promise(r=>setTimeout(r,${treg}));return ${JSON.stringify(B[0])}}if(/^(stor)?ikon:/.test(p))return ${JSON.stringify(B[1])};return les(p,...r)}}}}}`);
  await p.addInitScript(()=>{window.__sett=[];const t=()=>{if(location.hash==='#snart'){const L=[...document.querySelectorAll('#main .milb,#main .mlf .app[data-spill^="Later"],#main .mlk .app[data-spill^="Later"],#main .mlr .app[data-spill^="Later"]')];if(L.length)window.__sett.push(L.filter(e=>e.querySelector('img')).length+'/'+L.length)}requestAnimationFrame(t)};requestAnimationFrame(t)});
  await p.goto('file://'+__dirname+'/index.html'+hash);if(hash!=='#snart')setTimeout(()=>p.evaluate(()=>window.__send({k:'t',a:'',t:'',i:0})).catch(()=>{}),1500);return p};
 const db=(p,f,...a)=>p.evaluate(`(async()=>{const d=await new Promise(j=>{const r=indexedDB.open('altmulig-bildelager',1);r.onsuccess=()=>j(r.result)}),t=d.transaction('b','readwrite').objectStore('b'),s=r=>new Promise(j=>r.onsuccess=()=>j(r.result));const ut=await(${f})(t,s,...${JSON.stringify(a)});d.close();return ut})()`),varer=p=>db(p,'async(t,s)=>(await s(t.getAllKeys())).filter(k=>/^vare:/.test(k))');
 // Bildene hentes i ro etter oppstart, uten at siden er åpnet.
 let p=await start(200,'#oversikt');await vent(9000);let s=await p.evaluate(()=>[...new Set(window.__spurt||[])].length);ok('bildene av spill du følger hentes i ro etter oppstart',s===5,s);
 await p.evaluate(()=>{location.hash='snart'});await vent(6000);s=await p.evaluate(()=>window.__sett);ok('første gang Coming up åpnes, er alle der',s.length>0&&s.every(x=>x.split('/')[0]===x.split('/')[1]),[...new Set(s)]);
 // Et stort bibliotek med nyere bilder fyller lageret.
 await db(p,`async(t,s,u)=>{for(let i=0;i<1300;i++)t.put({k:'steam:'+i,u,t:Date.now()+1e6+i});await s(t.count())}`,B[1]);await p.close();
 p=await start(200,'#oversikt');await vent(9000);s=await varer(p);ok('de ryddes ikke bort selv om lageret er fullt',s.length===5,s);s=await db(p,'(t,s)=>s(t.count())');ok('lageret holder seg innenfor grensen',s<=1201,s);await p.close();
 // Omstart der hentingen er svært treg.
 p=await start(3e4,'#snart');await vent(2500);s=await p.evaluate(()=>window.__sett);ok('etter omstart er alle bildene der fra første tegning',s.length>0&&s.every(x=>x==='5/5'||x.split('/')[0]===x.split('/')[1]),[...new Set(s)]);if(process.env.BILDER)await p.screenshot({path:process.env.BILDER+'/snart.png'});await p.close();
 // Slutter du å følge et spill, ryddes bildet bort.
 p=await start(10,'#oversikt',3);await vent(9000);s=await varer(p);ok('bildet av et spill du ikke følger lenger, ryddes bort',s.length===3,s);await p.close();
 ok('ingen feil på siden',!errs.length,errs.join('\n'));await b.close();fs.rmSync(mappe,{recursive:true,force:true});console.log(pass,'ok',feil,'feil');process.exit(feil?1:0)})().catch(e=>{console.error(e);process.exit(1)});
