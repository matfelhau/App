// Jakten på neste ramme. Kjør etter build.py: node side/jakt-test.js [mappe for bilder]
const{chromium}=require(process.env.PLAYWRIGHT||'playwright'),fs=require('fs');const mock=fs.readFileSync(__dirname+'/test.js','utf8').match(/const mock=(\(seed\)=>\{[\s\S]*?\n fs:[\s\S]*?\}\}\}\}\}\});/)[1],FIL='~/AppData/Local/AltMulig/data.json';
const NU=+new Date('2026-12-26T21:20:00+01:00'),dag=k=>new Date(NU-k*864e5+36e5).toISOString().slice(0,10),kl=(d,t)=>+new Date(d+'T'+t+':00+01:00');
let pass=0,feil=0;const ok=(n,c,x='')=>{c?pass++:feil++;console.log((c?'ok   ':'FAIL ')+n,c?'':String(typeof x==='string'?x:JSON.stringify(x)).slice(0,500))},errs=[];
const data=(days,o={})=>({v:1,imported:true,hide:[],off:false,links:[],sess:[],apps:{},days:Object.fromEntries(Object.entries(days).map(([d,a])=>[d,{a,h:Array(24).fill(0),ai:[]}])),...o}),sp=(...n)=>Object.fromEntries(n.map(x=>[x,{c:'Spill'}]));
(async()=>{const b=await chromium.launch();
const apne=async(d,side,w=1400)=>{const p=await(await b.newContext({viewport:{width:w,height:940},locale:'nb-NO',timezoneId:'Europe/Oslo'})).newPage();p.on('pageerror',e=>errs.push(e.message));await p.addInitScript(`(${mock})(${JSON.stringify({[FIL]:JSON.stringify(d)})})`);await p.clock.install({time:NU});await p.goto('file://'+__dirname+'/index.html');await p.clock.runFor(200);await p.click('#tb');p.gå=async v=>{await p.evaluate(v=>location.hash=v,v);await new Promise(r=>setTimeout(r,40));await p.clock.runFor(300)};p.t=s=>p.textContent(s).then(x=>x.replace(/[\u00a0\u202f]/g,' '));p.alle=s=>p.locator(s).allTextContents().then(a=>a.map(x=>x.replace(/[\u00a0\u202f]/g,' ')));p.bred=()=>p.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth);await p.gå(side);return p};
const bilder=process.argv[2],ta=async(p,n)=>{if(!bilder)return;for(const w of[1280,900,600,420]){await p.setViewportSize({width:w,height:940});await p.clock.runFor(100);await p.screenshot({path:`${bilder}/${n}-${w}.png`,fullPage:true})}await p.setViewportSize({width:1280,height:940})};
const S=(n,d,t,m,k)=>({n,s:kl(d,t),e:kl(d,t)+m*6e4,m,...(k?{k}:{})}),dager=L=>{const D={};for(const x of L){const k=dag(Math.round((kl(dag(0),'12:00')-kl(new Date(x.s+36e5).toISOString().slice(0,10),'12:00'))/864e5));(D[k]||={})[x.n]=(D[k][x.n]||0)+x.m}return D};
const pass420=async(p,n)=>{for(const w of[1280,900,600,420]){await p.setViewportSize({width:w,height:900});await p.clock.runFor(50);const ut=await p.evaluate(()=>{const v=document.getElementById('view').getBoundingClientRect().right+1;return[...document.querySelectorAll('#view *')].filter(e=>!e.closest('svg,.scroll')&&e.getBoundingClientRect().width&&e.getBoundingClientRect().right>v).map(e=>e.className).slice(0,4)});ok(n+' får plass ved '+w,!ut.length&&await p.bred(),ut)}await p.setViewportSize({width:1280,height:940})};
// 2026-12-26 er en lørdag, så uka startet mandag 21.
// Fast fart: like mange minutter hver dag de siste dagene. 2026-12-26 er dag 0.
const jevn=(n,min,fra,x={})=>Object.fromEntries(Array.from({length:fra+1},(_,k)=>[dag(k),{[n]:min,...x}])),lagret=async p=>{await p.clock.runFor(200);await new Promise(r=>setTimeout(r,60));return JSON.parse(await p.evaluate(f=>window.__F[f],FIL))};
await Promise.all([
async()=>{ // Velge kort og dato
  const D=jevn('Valheim',60,59);D[dag(59)]={Valheim:60,Minecraft:15300,Terraria:300};const p=await apne(data(D,{apps:sp('Valheim','Minecraft','Terraria')}),'samlekort',1280);
  await p.click('#view a[href="#jakten"]');await new Promise(r=>setTimeout(r,60));await p.clock.runFor(200);const k=await p.alle('.ks>div');ok('kort som kan jaktes på, nærmest først, uten holo',k.length===2&&/^5 h to bronze/.test(k[0])&&/^40 h to gold/.test(k[1]),k);
  ok('Cards er valgt i menyen',/Cards/.test(await p.t('#side nav a[aria-current]')));
  const dra=v=>p.evaluate(v=>{const e=document.getElementById('jegen');e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}))},v);
  await p.click('[data-do=jdato][data-id=Valheim]');await p.clock.runFor(50);ok('starter åtte uker fram',/20 February5 h a week/.test(await p.t('.jdr')),await p.t('.jdr'));await dra(28);ok('tallet følger datoen',/23 January10 h a week/.test(await p.t('.jdr')),await p.t('.jdr'));await dra(1);ok('første dag er i morgen, i timer til sammen',/27 December40 h in all/.test(await p.t('.jdr')),await p.t('.jdr'));
  await dra(56);await p.click('#dlg .bk');await p.clock.runFor(100);const s=await lagret(p);ok('jakten er lagret',JSON.stringify(s.jakt)==='{"n":"Valheim","r":"Gold","til":"2027-02-20"}',s.jakt);
  const t=await p.t('.jak');ok('i rute',/Valheim in gold/.test(t)&&/On track/.test(t)&&/5 h a week is enough/.test(t)&&/You play it for 7 h a week now/.test(t)&&/around 4 February/.test(t),t);ok('fra forrige ramme til neste',/Silver at 50 h60 hGold at 100 h/.test(t),t);
  ok('uker som holder, er merket',await p.locator('.juk .nok').count()>=8&&await p.locator('.juk>s').count()===1);await pass420(p,'Jakten');
  await p.click('[data-do=jdato][data-id=Terraria]');await p.clock.runFor(50);ok('spør før kortet byttes',/only hunt one card/.test(await p.t('#dlg')),await p.t('#dlg'));await p.click('#dlg .bk');await p.clock.runFor(50);await p.click('#dlg .bk');await p.clock.runFor(100);ok('byttet',(await lagret(p)).jakt.n==='Terraria'&&/Your hunt: Terraria in bronze/.test(await p.t('#view')));
  await p.gå('samlekort');ok('linjen på Cards',/Your hunt: Terraria in bronze/.test(await p.t('.jl')),await p.t('#view'));await p.gå('jakten');await p.click('[data-do=jstopp]');await p.clock.runFor(50);ok('stoppet',!(await lagret(p)).jakt&&!await p.locator('.jak').count());await p.click('#undo');await p.clock.runFor(50);ok('og angret',(await lagret(p)).jakt.n==='Terraria');
  await p.fill('#q','your hunt');ok('søket finner siden',/Your hunt/.test((await p.alle('#hits button')).join('|')));await p.context().close()},
async()=>{ // Bak, over datoen, nådd, siste dag og for lite tall
  const J=til=>({apps:sp('Valheim'),jakt:{n:'Valheim',r:'Silver',til}}),en=async(D,o,navn,...R)=>{const p=await apne(data(D,o),'jakten',1280),t=await p.t('#view');R.forEach((r,i)=>ok(navn+(i?' '+(i+1):''),r.test(t),t));ok(navn+': ingen rare tall',!/NaN|Infinity|undefined|null|-\d/.test(await p.innerHTML('#view').then(h=>h.replace(/<[^>]+>/g,' '))),t);await p.context().close()};
  await Promise.all([
   en(jevn('Valheim',30,29),J('2027-02-20'),'bak',/Behind/,/53 min more a week/,/3 h 30 min a week now/),
   en(jevn('Valheim',30,29),J('2026-12-20'),'over datoen',/Time’s up/,/You were 35 h short/,/Keep going or pick another date/),
   en(jevn('Valheim',120,29),J('2026-12-20'),'nådd',/Done/,/Valheim is silver/),
   en(jevn('Valheim',30,29),J('2026-12-26'),'siste dag',/that is today/,/35 h to go/),
   en(jevn('Valheim',30,9),J('2027-02-20'),'for lite tall',/You need 5 h 38 min a week/,/two weeks of numbers/),
   en({...jevn('Valheim',30,60),...Object.fromEntries(Array.from({length:40},(_,k)=>[dag(k),{}]))},J('2027-02-20'),'ikke spilt på fire uker',/You haven’t played it in the last four weeks/),
   en({},{},'tomt',/Play a game first/),
   en(jevn('Valheim',600,29),{apps:sp('Valheim')},'alt i holo',/All your cards are holo already/),
   ...[[],'x',{n:5},{n:'Valheim',r:'Platinum',til:'2027-01-01'},{n:'Valheim',r:'Gold',til:'snart'},{n:'Borte',r:'Gold',til:'2027-01-01'}].map((j,i)=>en(jevn('Valheim',30,29),{apps:sp('Valheim'),jakt:j},'skadet jakt '+i,/Pick a card/))])},
].map(f=>f()));
ok('ingen sidefeil',!errs.length,errs);await b.close();console.log(pass,'ok',feil,'feil');process.exit(feil?1:0)})().catch(e=>{console.error(e);process.exit(2)});
