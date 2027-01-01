// De andre spillerne rundt deg: hvem som eier, og ansiktene på grafen. Kjør etter build.py: node side/levende-test.js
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

const N='2027-01-20',nu=T(N,'20:00'),lag=(til=N,o={})=>data(til,{spill:(k,g)=>1+Math.sin(+new Date(k)/3e8+g.length),market:[[T('2026-12-28'),'Alfa',8,20],[T('2027-01-05'),'Beta',10,22]],ldr:{r:T('2026-12-29'),t:'2026-12-28',p:3,m:'2027-01'},...o});
{const p=await apne(lag(),nu);await marked(p,'t');await p.e("MDO.maksje('Beta');bsV='m';draw();1");await p.clock.runFor(200);
 const E=await p.e("ldrAlleSp(kurser()).map(o=>[o.n,o.E.get('Beta')||0]).filter(x=>x[1]>0).sort((a,b)=>b[1]-a[1])"),x=await t(p,'.lveier');ok('de største eierne og du står der',E.length>0&&E.slice(0,2).every(([n])=>x.includes(n))&&/You\s*10/.test(x),[E,x]);ok('med mange eiere står to, du og resten, på én linje',E.length>4&&await p.locator('.lveier>:is(button:not(.lvsist),.lvdeg)').count()===3&&x.includes(`and ${E.length+1-3} more`)&&await p.evaluate(()=>document.querySelector('.lveier').offsetHeight)<56,[E.length,x]);
 const S=await p.e("ldrAlleSp(kurser()).flatMap(o=>o.N.filter(h=>h[1]==='Beta').map(h=>[h[0],o.n])).sort((a,b)=>b[0]-a[0])[0][1]");ok('den siste handelen stemmer',(await t(p,'.lvsist')).includes(S),S);
 const a=await p.$$eval('.lvans',L=>L.map(e=>[parseFloat(e.style.left),e.dataset.tip]));ok('ansikter på grafen, aldri oppå hverandre',a.length>0&&a.length<=6&&a.every((q,i)=>/(bought|sold)/.test(q[1])&&a.every((r,j)=>i===j||Math.abs(q[0]-r[0])>=9)),a);
 ok('ingen bud og ingen duell',!/wants to buy|No thanks/.test(await t(p,'#main')));await trykk(p,'.lveier [data-do=ldrvelg]');ok('trykk åpner spilleren',await p.locator('.ldre').count()===1);
 for(const w of[1400,900,420]){await p.setViewportSize({width:w,height:900});await marked(p,'t');const q=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);ok(`uten sideveis rulling: ${w}`,q<=0,q)}await p.context().close();
 const h=await apne(lag(N,{skjulte:['Beta']}),nu);await marked(h,'t');ok('skjulte spill nevnes ikke',!/Beta/.test(await h.evaluate(()=>document.querySelector('#main').innerHTML.replace(/data-id="[^"]*"/g,''))));await h.context().close()}
ok('ingen feil på siden',!errs.length,errs);console.log(pass,'ok',feil,'feil');await b.close();process.exit(feil?1:0)})().catch(e=>{console.error(e);process.exit(1)});
