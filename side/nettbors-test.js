// Torn (et nettspill) på børsen: legges til fra søket, får pris fra den dagen, og endrer ingenting bakover. Kjør etter build.py: node side/nettbors-test.js
const{chromium}=require(process.env.PLAYWRIGHT||'playwright'),fs=require('fs');
const mock=fs.readFileSync(__dirname+'/test.js','utf8').match(/const mock=(\(seed\)=>\{[\s\S]*?\n fs:[\s\S]*?\}\}\}\}\}\});/)[1],FIL='~/AppData/Local/AltMulig/data.json';
const SIDE=fs.readFileSync(__dirname+'/index.html','utf8').replace('let myEndret=0;',()=>'window.__e=f=>eval(f);let myEndret=0;');
let pass=0,feil=0;const ok=(n,c,x='')=>{c?pass++:feil++;console.log((c?'ok   ':'FAIL ')+n,c?'':String(typeof x==='string'?x:JSON.stringify(x)).slice(0,700))},errs=[];
const T=(k,t='12:00')=>+new Date(`${k}T${t}:00+01:00`),pl=(k,n)=>new Date(T(k)+n*864e5).toISOString().slice(0,10),nær=(a,b,e=.02)=>Math.abs(a-b)<=e;
// Regelen kom fredag 1. januar 2027. Den første hele uken begynner mandag 4., og det første utbyttet kommer mandag 4. for lørdag og søndag.
// Lønnen (lonn-test.js) begynner aldri her, så dette er den gamle regelen.
const L9='2099-01-01',D0='2027-01-01',SP={Alfa:60,Beta:120,Gamma:90};
function data(til,{spill=()=>1,av=()=>false,market=[],...o}={}){
  const days={},sess=[];for(let k=pl(D0,-60);k<=til;k=pl(k,1)){if(av(k))continue;const a={YouTube:20};let t=T(k,'10:00');for(const[g,m]of Object.entries(SP)){const x=m/7*spill(k,g);if(!x)continue;a[g]=x;sess.push({n:g,s:t,e:t+x*6e4,m:x});t+=x*6e4+6e5}days[k]={a,h:Array(24).fill(0),ai:[]}}
  return{v:1,imported:true,hide:[],off:false,links:[],apps:{YouTube:{c:'Video'},...Object.fromEntries(Object.keys(SP).map(g=>[g,{c:'Spill'}]))},days,sess,hvile:pl(D0,-60),nykurs:{d:pl(D0,-40),f:'prove',m:pl(D0,-39),t:L9},mynt:{d:D0,l:L9,u:{}},market,...o};
}
(async()=>{const b=await chromium.launch();
const apne=async(d,nu,w=1400)=>{const p=await(await b.newContext({viewport:{width:w,height:940},locale:'nb-NO',timezoneId:'Europe/Oslo'})).newPage();p.on('pageerror',e=>errs.push(e.message));await p.addInitScript(`(${mock})(${JSON.stringify({[FIL]:JSON.stringify(d)})})`);require('./testhjelp.js').rolig(p);await p.clock.install({time:nu});await p.route(/index\.html/,r=>r.fulfill({contentType:'text/html; charset=utf-8',body:SIDE}));await p.goto('file://'+__dirname+'/index.html');await p.clock.runFor(300);await p.evaluate(()=>document.getElementById('tb').click());await p.clock.runFor(300);p.e=f=>p.evaluate(f=>__e(f),f);p.tikk=()=>p.e('utbSist=0;selgSist=0;cnSist=0;soft();1').then(()=>p.clock.runFor(200));return p};
const trykk=async(p,s)=>{await p.evaluate(s=>document.querySelector(s).click(),s);await p.clock.runFor(200)},marked=async(p,v)=>{await p.evaluate(()=>location.hash='challenges');await new Promise(r=>setTimeout(r,60));await p.clock.runFor(300);await p.e(`fane='market';mvis='${v}';draw();1`);await p.clock.runFor(200)},t=(p,s)=>p.textContent(s).then(x=>x.replace(/[\u00a0\u202f]/g,' '));

const alt="(()=>{const K=kurser(),D=ldrTavle(K);return{pris:[...K].filter(([g])=>g!=='Torn').map(([g,P])=>[g,...P.slice(0,-1)]),ldr:D.L.slice(1).map(o=>[o.n,...o.V.slice(0,-1)]),torn:K.get('Torn'),fra:K.fra.get('Torn'),n:K.get('Alfa').length}})()";
const torn=(til,min,o={})=>{const d=data(til,{...o,torn:{}});d.apps.Torn={c:'Spill'};for(const k in d.days)if(min(k))d.days[k].a.Torn=min(k);return d};
{const N='2027-01-08',d=torn(N,k=>k<N?45:0),p=await apne(d,T(N,'20:00'));await marked(p,'t');const før=await p.e(alt);ok('spilt, men ikke lagt til: ingen pris',!før.torn);
 await p.e("gmsQ='torn';draw();1");await p.clock.runFor(200);ok('søket finner Torn',await p.locator('[data-do=gmsinn][data-id=Torn]').count()===1);await trykk(p,'[data-do=gmsinn][data-id=Torn]');
 ok('sier at det er på markedet',/Torn is on the market/.test(await t(p,'#msg')),await t(p,'#msg'));ok('og raden står i listen',await p.locator('.gmsr[data-do=maksje][data-id=Torn]').count()===1);
 const e=await p.e(alt);ok('startprisen, uten tiden fra før',e.torn&&nær(e.torn.at(-1),await p.e('BK.NY'),3)&&e.fra===e.n-1,[e.torn?.at(-1),e.fra,e.n]);ok('de andre prisene og spillerne er som før',JSON.stringify([e.pris,e.ldr])===JSON.stringify([før.pris,før.ldr]));
 await p.e("handle('Torn',2);1");ok('kan kjøpes',await p.e("eier('Torn')")===2);await p.clock.runFor(500);const s=await p.e('store');await p.context().close();
 const q=await apne(s,T(N,'20:05'));await marked(q,'t');ok('står der etter omstart',await q.locator('.gmsr[data-do=maksje][data-id=Torn]').count()===1&&await q.e("eier('Torn')")===2);await q.context().close()}
{// Lagt til 31. desember, da det ikke virket. Dagene fram til i dag er de samme for alt annet, og neste dag gir spilling høyere pris.
 const N='2027-01-01',d=torn(N,()=>60),f=async x=>{const p=await apne(x,T(N,'20:00'));const r=await p.e(alt);await p.context().close();return r},A=await f(d),B=await f({...d,notert:{Torn:'2026-12-31'}});
 ok('forsøket fra før virker av seg selv',!!B.torn&&B.fra===B.n-2,B.fra);ok('og endrer ingen andre priser eller spillere bakover',JSON.stringify([A.pris,A.ldr])===JSON.stringify([B.pris,B.ldr]));
 const g=torn('2027-01-08',()=>60,{notert:{Torn:'2026-12-31'}}),h=torn('2027-01-08',k=>k<'2026-12-31'?60:0,{notert:{Torn:'2026-12-31'}}),[x,y]=[await f2(g),await f2(h)];ok('spilling flytter prisen opp',x.torn.at(-1)>y.torn.at(-1)+2,[x.torn.at(-1),y.torn.at(-1)])}
async function f2(x){const p=await apne(x,T('2027-01-08','20:00')),r=await p.e(alt);await p.context().close();return r}
ok('ingen feil på siden',!errs.length,errs);console.log(pass,'ok',feil,'feil');await b.close();process.exit(feil?1:0)})().catch(e=>{console.error(e);process.exit(1)});
