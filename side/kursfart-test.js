// Prisene i Game Market: en ny dag legges til de gamle, og svaret er det samme som når alt regnes på nytt. Kjør etter build.py: node side/kursfart-test.js. Alle navn er funnet på.
const{chromium}=require(process.env.PLAYWRIGHT||'playwright'),fs=require('fs');
const mock=fs.readFileSync(__dirname+'/test.js','utf8').match(/const mock=(\(seed\)=>\{[\s\S]*?\n fs:[\s\S]*?\}\}\}\}\}\});/)[1],FIL='~/AppData/Local/AltMulig/data.json';
const SIDE=fs.readFileSync(__dirname+'/index.html','utf8').replace('let myEndret=0;',()=>'window.__e=f=>eval(f);let myEndret=0;');
let pass=0,feil=0;const ok=(n,c,x='')=>{c?pass++:feil++;console.log((c?'ok   ':'FAIL ')+n,c?'':String(typeof x==='string'?x:JSON.stringify(x)).slice(0,700))},errs=[];
const T=(k,t='12:00')=>+new Date(`${k}T${t}:00+01:00`),pl=(k,n)=>new Date(T(k)+n*864e5).toISOString().slice(0,10),nær=(a,b,e=.02)=>Math.abs(a-b)<=e;
const D0='2026-12-31',SP={Alfa:60,Beta:120,Gamma:90};
// Sangene: [navn, artist, lengde, album]. Nummeret er plassen i lytt.
const S=[['Lost Letters','Velvet Harbor',200,'One'],['Lost Letters (feat. Other)','Velvet Harbor',200,'One'],['Slow Neon','Velvet Harbor',200,'Two'],['Night Seat','Nora Lune',180,'Three'],['Paper Sky','Nora Lune',180,''],['No Artist','',180,''],['Long Talk','Talk Show',3600,''],['Short','Skip Me',200,''],['Two Days','Milo Frost',200,''],['Old One','Early Bird',200,''],['Nine','Kid Aurora',200,'']];
// hva(k) gir [sang, sekunder] for dagen.
function data(til,hva,o={}){
  const days={},sess=[];for(let k=pl(D0,-50);k<=til;k=pl(k,1)){const a={YouTube:20};let t=T(k,'10:00');for(const[g,m]of Object.entries(SP)){const x=m/7*(1+Math.sin(T(k)/3e8+g.length));if(!(x>=1))continue;a[g]=x;sess.push({n:g,s:t,e:t+x*6e4,m:x});t+=x*6e4+6e5}const ly=[];let s=14*3600;for(const[i,m]of hva(k)){ly.push(i,s,m);s+=m+5}days[k]={a,h:Array(24).fill(0),ai:[],...(ly.length?{ly}:{})}}
  return{v:1,imported:true,hide:[],off:false,links:[],apps:{YouTube:{c:'Video'},Spotify:{c:'Musikk'},...Object.fromEntries(Object.keys(SP).map(g=>[g,{c:'Spill'}]))},days,sess,lytt:S.map(x=>[...x]),hvile:pl(D0,-50),nykurs:{d:pl(D0,-40),f:'prove',o:pl(D0,-30),m:pl(D0,-39),kd:pl(D0,-20),t:pl(D0,-20)},mynt:{d:pl(D0,-9),u:{}},market:[],ldr:{r:T('2026-12-29'),t:'2026-12-28',p:3,m:'2027-01'},...o};
}
const ALT="JSON.stringify((K=>[[...K],[...K.kon],K.ldr.map(o=>[o.c,o.N,[...o.E],o.V]),store.mynt,[...K.st].map(([g,T])=>[g,T.map(x=>x&&[x.L,x.S,x.tom,x.r,x.o?.h])])])(kurser()))",TELL='(()=>{window.__n=0;window.__g=bkGrunn;bkGrunn=(...a)=>{window.__n++;return __g(...a)};return 1})()';
(async()=>{const b=await chromium.launch();
const apne=async(d,nu,eget)=>{const p=await(await b.newContext({viewport:{width:1400,height:940},locale:'en-GB',timezoneId:'Europe/Oslo'})).newPage();p.on('pageerror',e=>errs.push(e.message));await p.addInitScript(`(${mock})(${JSON.stringify({...(eget?{__own:1,'hjemdisk:':'C:','auto:':'1','startspill:':'','synlig:':'2'}:{}),[eget?FIL.replace('AltMulig/','AltMulig/app/'):FIL]:JSON.stringify(d)})})`);require('./testhjelp.js').rolig(p);await p.clock.install({time:nu});await p.route(/index\.html/,r=>r.fulfill({contentType:'text/html; charset=utf-8',body:SIDE}));await p.goto('file://'+__dirname+'/index.html');await p.clock.runFor(300);if(!eget)await p.evaluate(()=>document.getElementById('tb').click());await p.clock.runFor(eget?200:300);p.e=f=>p.evaluate(f=>__e(f),f);return p};
const VH='art:velvet harbor',NL='art:nora lune',hele='2027-05-20',hver=k=>k<'2027-01-02'?[]:[[0,200],[2,200],[2,200],...(k<'2027-02-10'||k>='2027-05-12'?[[3,180],[3,180]]:[])];
const MB={d:'2027-01-02',n:{[VH]:['2027-01-06','Velvet Harbor'],[NL]:['2027-01-14','Nora Lune'],'sang:velvet harbor¦slowneon':['2027-05-16','Slow Neon','Velvet Harbor','Two']}};
{const p=await apne(data(hele,hver,{musbors:MB}),T('2027-05-12','23:00'));
 await p.e('window.__D=store.days;window.__S=store.sess;1');
 const til=async(k,kl)=>{await p.clock.setFixedTime(T(k,kl));await p.e(`(()=>{const nå=Date.now(),D={};for(const q in __D)if(q<'${k}'||q==='${k}'&&'${kl}'>'12')D[q]=structuredClone(__D[q]);store.days=D;store.sess=__S.filter(x=>x.e<=nå);return 1})()`)};
 const nytt=()=>p.e('(()=>{const h=lmHusk,e=new Map(lmEgen);lmHusk=null;lmEgen.clear();const s='+ALT+';return s})()');
 await til('2027-05-12','23:00');await p.e(ALT);let like=0,n=0;const ulik=[];
 for(let k='2027-05-13';k<='2027-05-20';k=pl(k,1))for(const kl of['00:01','20:00']){await til(k,kl);const a=await p.e(ALT),f=await nytt();n++;if(a===f)like++;else ulik.push(k+kl)}
 ok('dag for dag gir det samme som å regne alt på nytt, også over en mandag og når en sang er ny',like===n&&n===16,ulik);
 await til('2027-05-19','20:00');await p.e(ALT);await til('2027-05-20','00:01');await p.e(TELL);await p.e(ALT);const få=await p.e('__n');await p.e('__n=0;1');await nytt();const alt=await p.e('__n');ok('etter midnatt regnes bare den nye dagen',få>0&&få<alt/30,[få,alt]);
 // En endring i en gammel dag når fram, og går helt tilbake igjen.
 const før=await p.e(ALT);await p.e("store.days['2027-03-10'].a.Alfa+=90;1");const midt=await p.e(ALT);ok('en endret gammel dag regnes på nytt',midt!==før&&midt===await nytt());await p.e("store.days['2027-03-10'].a.Alfa-=90;1");ok('og tilbake igjen',await p.e(ALT)===før);
 await p.e("store.days['2027-02-01'].ly.push(3,80000,180);1");const mus=await p.e(ALT);ok('en endret musikkdag også',mus!==før&&mus===await nytt());await p.e("store.days['2027-02-01'].ly.splice(-3);1");ok('og den tilbake',await p.e(ALT)===før);
 // Konkursen til Nora Lune er låst. Låsen endrer ingenting, og gir ikke ny regning for de andre.
 await p.e('delete store.nykurs.kn;1');const uten=await p.e(ALT);await p.e('__n=0;knSjekk();1');ok('låsen for en konkurs endrer ingenting',await p.e('!!store.nykurs.kn')&&await p.e(ALT)===uten&&await p.e('__n')<alt/30,await p.e('__n'));
 await p.e("store.nykurs={...store.nykurs,kn:{...store.nykurs.kn,'art:velvet harbor':['2027-04-01']}};1");const l=await p.e(ALT);ok('en annen lås regnes ut på nytt',l!==uten&&l===await nytt());await p.context().close()}
// En hel gammel dag med bare programmer fjernes, fra før den nye balansen. Da hviler prisene den dagen, også for spillene. Og timer i et program i forrige uke gir lønn, selv om ingen spill er endret.
{const d=data(hele,hver,{musbors:MB});d.nykurs.d=pl(D0,-30);d.nykurs.m=pl(D0,-29);d.hvile=pl(D0,-50);const G=pl(D0,-36);d.days[G].a={YouTube:20};d.sess=d.sess.filter(x=>new Date(x.s+36e5).toISOString().slice(0,10)!==G);d.mynt={d:pl(D0,-9),l:'2027-05-01',u:{}};
 const p=await apne(d,T(hele,'21:00'));await p.clock.setFixedTime(T(hele,'21:00'));const nytt=()=>p.e('(()=>{lmHusk=null;lmEgen.clear();return '+ALT+'})()'),før=await p.e(ALT);
 await p.e(`window.__g1=store.days['${G}'];delete store.days['${G}'];1`);const a=await p.e(ALT);ok('en fjernet dag med bare programmer når fram til spillene',a!==før&&a===await nytt());await p.e(`store.days['${G}']=__g1;1`);ok('og tilbake igjen med dagen',await p.e(ALT)===før);
 await p.e("store.days['2027-05-12'].a.YouTube+=600;1");const l=await p.e(ALT);ok('mer tid i et program forrige uke gir lønn med en gang',l!==før&&l===await nytt());await p.context().close()}
// Like etter start gjøres prisene klare i små biter, og det som sjekkes i bakgrunnen, venter.
{const d=data(hele,hver,{musbors:MB}),p=await apne(d,T(hele,'21:00'),true);ok('det som sjekkes i bakgrunnen, venter imens',await p.e('roStart=-1e5;lmVarm();lmVarmer()&&!roKlar()'));await p.clock.runFor(4e3);
 ok('prisene er klare uten at siden er åpnet',await p.e('!!lmHusk&&lmEgen.size>1&&!lmVarmer()'));await p.e(TELL);await p.e(ALT);ok('da regnes bare dagen i dag når siden åpnes',await p.e('__n')<1e3,await p.e('__n'));
 const a=await p.e(ALT);await p.e('__n=0;1');ok('og svaret er det samme',await p.e('(()=>{lmHusk=null;lmEgen.clear();return '+ALT+'})()')===a&&await p.e('__n')>5e3,await p.e('__n'));
 // Biter som er halvveis når siden åpnes.
 await p.e('lmHusk=null;lmEgen.clear();window.__G=kursGang(true);for(let i=0;i<12;i++)__G.next();1');ok('åpnes siden midt i, er svaret det samme',await p.e(ALT)===a);await p.e('for(const _ of __G);1');ok('og resten av bitene endrer ingenting',await p.e(ALT)===a);
 await p.e("lmHusk=null;lmEgen.clear();cur={n:'Alfa',s:Date.now()};lmVarm();1");ok('aldri mens et spill er foran',await p.e('!!playing()&&!lmVarmFra'));await p.e("cur=null;lmVarm();cur={n:'Alfa',s:Date.now()};clearTimeout(klarT);1");await p.clock.runFor(400);ok('starter et spill før bitene, venter de',await p.e('lmEgen.size===0||!lmVarmFra'));await p.context().close()}
ok('ingen feil på siden',!errs.length,errs);console.log(pass,'ok',feil,'feil');await b.close();process.exit(feil?1:0)})().catch(e=>{console.error(e);process.exit(1)});
