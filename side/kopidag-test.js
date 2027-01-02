// Sikkerhetskopien skal ikke mangle en dag: låst fil, spill som starter, dvale midt i kopien, og midnatt. Siden snakker med den ekte kopi.js, og filene skrives på disken. Kjør etter build.py: node side/kopidag-test.js
process.env.TZ='Europe/Oslo';
const{chromium}=require(process.env.PLAYWRIGHT||'playwright'),fs=require('fs'),path=require('path'),os=require('os'),crypto=require('crypto');
const mock=fs.readFileSync(__dirname+'/test.js','utf8').match(/const mock=(\(seed\)=>\{[\s\S]*?\n fs:[\s\S]*?\}\}\}\}\}\});/)[1],FIL='~/AppData/Local/AltMulig/data.json';
const SIDE=fs.readFileSync(__dirname+'/index.html','utf8').replace('let myEndret=0;',()=>'window.__e=f=>eval(f);let myEndret=0;');
let pass=0,feil=0;const ok=(n,c,x='')=>{c?pass++:feil++;console.log((c?'ok   ':'FAIL ')+n,c?'':String(typeof x==='string'?x:JSON.stringify(x)).slice(0,700))},errs=[],MIN=6e4,TIME=36e5;
const STED='C:\\Users\\p\\Backup',lokal=t=>+new Date(t),dg=m=>({a:{Valheim:m},h:Array(24).fill(0),ai:[]});
(async()=>{const b=await chromium.launch(),rot=fs.mkdtempSync(path.join(os.tmpdir(),'kopidag-'));let nr=0;
const apne=async(t,o={})=>{
  // Hver prøve har sin egen PC: data.json, mappen til kopiene, og en klokke som siden og kopi.js deler.
  const R=path.join(rot,String(++nr)),DATA=path.join(R,'app'),M=path.join(R,'Backup'),q={feil:null,naa:t,F:[],T:[]};fs.mkdirSync(DATA,{recursive:true});fs.mkdirSync(M);
  const Ekte=Date,Dato=class extends Ekte{constructor(...a){a.length?super(...a):super(q.naa)}static now(){return q.naa}};
  const K=new Function('module','require','Date',fs.readFileSync(__dirname+'/../program/src/kopi.js','utf8')+';return module.exports')({},require,Dato)({fs,path,crypto,DIR:R,DATA,HOME:R,win32:false,dev:false,disker:()=>[],env:{},state:{inst:'abcdef',kopimapper:[M]},saveState(){}});
  const d={v:1,imported:true,hide:[],off:false,links:[],apps:{Valheim:{c:'Spill'},Notepad:{c:'Annet'}},days:{'2026-12-30':dg(60)},sess:[],diskkopi:STED,kopidisk:[STED],diskkopiT:lokal('2026-12-30T12:00:00'),...o};
  const p=await(await b.newContext({viewport:{width:1300,height:900},locale:'nb-NO',timezoneId:'Europe/Oslo'})).newPage();p.on('pageerror',e=>errs.push(e.message));
  await p.exposeFunction('__kopi',async(linje,t,data)=>{q.naa=t;q.T.push(t);if(q.foer){const f=q.foer;q.foer=null;await f()}if(q.feil){const x=q.feil;if(q.engang)q.feil=null;return x}fs.writeFileSync(path.join(DATA,'data.json'),data);try{await K.SKRIV['diskkopi:'](linje.replace(STED,()=>M));q.F.push(linje);return''}catch(e){return e.message}});
  await p.addInitScript(`(${mock})(${JSON.stringify({__own:1,'hjemdisk:':'C:',[FIL]:JSON.stringify(d),['~/AppData/Local/AltMulig/app/data.json']:JSON.stringify(d)})})`);require('./testhjelp.js').rolig(p);await p.clock.install({time:t});await p.route(/index\.html/,r=>r.fulfill({contentType:'text/html; charset=utf-8',body:SIDE}));await p.goto('file://'+__dirname+'/index.html');await p.clock.runFor(300);
  p.e=f=>p.evaluate(f=>__e(f),f);await p.e(`(()=>{const w=desk.fs.writeFile;desk.fs.writeFile=async(f,...a)=>{if(f!=='diskkopi:')return w(f,...a);const x=await __kopi(a[0],Date.now(),JSON.stringify(store));if(x)throw Error(x)};return 1})()`);
  p.i=async(n,min=0)=>{for(let i=0;i<=min*12;i++){await p.evaluate(n=>__send({k:'t',n,p:'',d:n==='valheim'?'Valheim':'Notepad',t:'',i:0}),n);await new Promise(r=>setTimeout(r,min>2?0:15));if(i<min*12)await p.clock.runFor(5000)}await new Promise(r=>setTimeout(r,60));await p.clock.runFor(50)};
  p.hopp=async ms=>{await p.clock.fastForward(ms);await p.clock.runFor(50)};
  p.filer=()=>fs.readdirSync(M).filter(f=>f.endsWith('.json')).map(f=>f.slice(5,15)).sort();p.les=k=>JSON.parse(fs.readFileSync(path.join(M,`MAYA ${k} abcdef.json`),'utf8'));p.q=q;p.M=M;return p};
const G='2026-12-31',N='2027-01-01';
await Promise.all([
async()=>{ // Det som ga rødt i nyttårsprøven: PC-en våknet rett inn i et spill, som varte til etter midnatt.
  const p=await apne(lokal(G+'T23:50:00'));await p.i('valheim',12);ok('ingen kopi mens spillet er i gang',!p.filer().length,p.filer());await p.i('notepad',1);ok('like etter midnatt venter kopiene på det siste fra i går',!p.filer().length&&!p.q.T.length,p.q.T);await p.hopp(8*MIN);await p.i('notepad',.5);ok('dagen som ble hoppet over, får filen sin når spillet er slutt',p.filer().join()===[G,N].join(),p.filer());
  const m=p.les(G).days[G]?.a?.Valheim;ok('og den har hele kvelden',m>9&&m<=10.1,m);await p.i('notepad',3);ok('og bare én gang',p.q.F.length===2,p.q.F);await p.context().close()},
async()=>{ // Fredag ble hoppet over, og PC-en sto av i helgen.
  const p=await apne(lokal('2027-01-04T09:00:00'),{days:{'2026-12-30':dg(60),[N]:dg(90)}});await p.i('notepad',.5);ok('også når PC-en var av noen dager imellom',p.filer().join()===N+',2027-01-04'&&p.les(N).days[N].a.Valheim===90,p.filer());await p.context().close()},
async()=>{ // En dag som har en fil, røres ikke, selv om siden ikke vet om den.
  const p=await apne(lokal(N+'T10:00:00'),{days:{'2026-12-30':dg(60),[G]:dg(45)}});fs.writeFileSync(path.join(p.M,`MAYA ${G} abcdef.json`),'min egen');await p.i('notepad',.5);/* På en treg maskin er ikke dagens fil skrevet ennå. */for(let n=0;n<100&&p.filer().length<2;n++)await new Promise(r=>setTimeout(r,100));const min=fs.readFileSync(path.join(p.M,`MAYA ${G} abcdef.json`),'utf8');ok('en fil som finnes for dagen, skrives aldri over',p.filer().join()===[G,N].join()&&min==='min egen',[p.filer(),min.slice(0,40)]);await p.context().close()},
async()=>{ // Går den ekstra filen galt, lages dagens likevel.
  const p=await apne(lokal(N+'T10:00:00'),{days:{'2026-12-30':dg(60),[G]:dg(45)}});p.q.feil='EBUSY';p.q.foer=()=>setTimeout(()=>p.q.feil=null,0);await p.i('notepad',.5);ok('dagens fil lages selv om den for i går svikter',p.filer().join()===N,p.filer());await p.context().close()},
async()=>{ // Filen er låst, først i to minutter, så lenge.
  const p=await apne(lokal(G+'T18:00:00'));p.q.feil='EBUSY: locked';await p.i('notepad',.5);ok('låst fil: ingen kopi ennå',!p.filer().length&&p.q.T.length===1,p.q.T.length);p.q.feil=null;await p.i('notepad',2.2);ok('prøver igjen etter to minutter samme dag',p.filer().join()===G,p.filer());await p.context().close();
  const r=await apne(lokal(G+'T12:00:00'));r.q.feil='ENOENT: disk';for(let i=0;i<60*4;i++){await r.hopp(MIN);await r.i('notepad')}const D=r.q.T.map((t,i,A)=>i?Math.round((t-A[i-1])/MIN):0).slice(1);ok('en disk som er borte, prøves sjeldnere og sjeldnere, og så hver time',D.length>=5&&D.length<=7&&D[0]<=3&&D[1]>=10&&D[1]<=12&&D[2]>=30&&D[2]<=32&&D.slice(3).every(x=>x>=60&&x<=62),D);await r.context().close()},
async()=>{ // Svikter, og så starter et spill. Etterpå prøves den igjen.
  const p=await apne(lokal(G+'T20:00:00'));p.q.feil='EBUSY';await p.i('notepad',.3);p.q.feil=null;await p.i('valheim',5);ok('ikke mens du spiller',!p.filer().length);await p.i('notepad',1);ok('rett etter spillet',p.filer().join()===G,p.filer());await p.context().close()},
async()=>{ // Spillet starter midt i kopien: den som er i gang, blir ferdig.
  const p=await apne(lokal(G+'T20:00:00'));p.q.foer=()=>p.evaluate(()=>__send({k:'t',n:'valheim',p:'',d:'Valheim',t:'',i:0}));await p.i('notepad',.1);await p.i('valheim',.5);ok('en kopi som er i gang når spillet starter, blir hel',p.filer().join()===G&&!!p.les(G)._med.sum,p.filer());await p.context().close()},
async()=>{ // Dvale midt i kopien: svaret kommer åtte timer senere, som en feil, eller aldri.
  const p=await apne(lokal(G+'T22:00:00'));p.q.feil='ETIMEDOUT';p.q.engang=true;p.q.foer=()=>p.clock.fastForward(8*TIME);await p.i('notepad',.1);p.q.feil=null;await p.i('notepad',3);ok('etter dvale midt i kopien får begge dagene filen sin',p.filer().join()===[G,N].join()||p.filer().join()===N&&!(await p.e(`!!store.days['${G}']`)),p.filer());await p.context().close();
  const r=await apne(lokal(G+'T14:00:00'));r.q.foer=()=>new Promise(()=>{});await r.i('notepad',.1);const n=r.q.T.length;for(let i=0;i<10;i++){await r.hopp(MIN);await r.i('notepad')}ok('to kopier skrives aldri samtidig',r.q.T.length===n,r.q.T.length);await r.hopp(55*MIN);await r.i('notepad',.2);ok('kommer det aldri svar, prøves den på nytt etter en time',r.filer().join()===G,r.filer());await r.context().close()},
async()=>{ // Midnatt faller mens kopien skrives.
  const p=await apne(lokal(G+'T23:59:50'));p.q.foer=async()=>{await p.clock.fastForward(20e3);p.q.naa+=20e3};await p.i('notepad',.1);for(let j=0;j<100&&!p.filer().length;j++)await new Promise(r=>setTimeout(r,50));ok('midnatt midt i kopien: filen har dagen den ble begynt',p.filer()[0]===G,p.filer());await p.i('notepad',1.2);ok('ikke dagens fil de første ti minuttene',p.filer().join()===G,p.filer());await p.hopp(9*MIN);await p.i('notepad',.5);ok('og den nye dagen får sin egen',p.filer().join()===[G,N].join(),p.filer());await p.context().close()},
async()=>{ // Slått på i dag, eller slettet: ingen filer for dagene før.
  const p=await apne(lokal(N+'T10:00:00'),{diskkopiT:0,days:{'2026-12-30':dg(60),[G]:dg(45)}});await p.i('notepad',.5);ok('første gang lages bare dagens',p.filer().join()===N,p.filer());await p.context().close()},
async()=>{ // Navnet på dagen kommer fra siden og kontrolleres i kopi.js.
  const p=await apne(lokal(N+'T10:00:00')),svar=x=>p.evaluate(([l,d])=>__kopi(l,Date.now(),d),[STED+x,JSON.stringify({days:{}})]);const R=[];for(const x of['\n2027-01-02','\n2026-12-24','\n../../x','\n2026-12-31\n','\n','\n2026-13-01','\nI dag'])R.push(await svar(x));ok('andre dager og annen tekst avvises',R.every(x=>/EINVAL/.test(x))&&!p.filer().length&&fs.readdirSync(path.dirname(p.M)).sort().join()==='Backup,app',R);await p.context().close()},
].map(f=>f().catch(e=>{feil++;console.log('FAIL krasj '+e.stack.slice(0,600))})));
ok('ingen feil på siden',!errs.filter(e=>!/network error/.test(e)).length,errs);await b.close();fs.rmSync(rot,{recursive:true,force:true});console.log(pass,'ok',feil,'feil');process.exit(feil?1:0)})();
