// Game Market: timene under grafen. Kjør etter build.py: node side/gmvisning-test.js. Alle tall er funnet på.
process.env.TZ='Europe/Oslo';
const{chromium}=require('playwright'),fs=require('fs'),{rolig}=require('./testhjelp.js');
const mock=fs.readFileSync(__dirname+'/test.js','utf8').replace(/\r/g,'').match(/const mock=(\(seed\)=>\{[\s\S]*?\n fs:[\s\S]*?\}\}\}\}\}\});/)[1],SIDE=fs.readFileSync(__dirname+'/index.html','utf8').replace('let myEndret=0;',()=>'window.__e=f=>eval(f);let myEndret=0;');
let feil=0,pass=0;const ok=(n,c,x)=>{c?pass++:feil++;console.log((c?'ok   ':'FEIL ')+n,c?'':String(JSON.stringify(x??'')).slice(0,900))};
const NU=+new Date('2027-01-20T20:00:00+01:00'),dag=k=>{const d=new Date(NU);d.setDate(d.getDate()-k);return d.toLocaleDateString('sv')},kl=(k,t)=>+new Date(dag(k)+'T'+t+':00+01:00');
const SP={'Honkai: Star Rail':k=>k%3?0:70,'Marvel Rivals':k=>k%2?55:0,'Genshin Impact':k=>k%5<2?90:0,Balatro:k=>k%7?0:25,'Hades II':k=>k>40?80:k%9?0:30,'Football Manager 26':k=>k%4?0:45,Hemmelig:k=>k%3?0:60};
const ART='art:velvet harbor',SANG='sang:velvet harbor¦slowneon';
function data(N=80,o={}){
  const days={},sess=[];for(let k=N-1;k>=0;k--){const a={YouTube:20+k%5*8,Claude:k%3*10};let t=kl(k,'08:00');for(const g in SP){const m=SP[g](k);if(!m)continue;a[g]=m;sess.push({n:g,s:t,e:t+m*6e4,m,b:[]});t+=m*6e4+6e5}days[dag(k)]={a,h:Array(24).fill(0),ai:[],...(k<18?{ly:Array.from({length:4+k%3},(_,i)=>[0,64800+i*400,240]).flat()}:{})}}
  return{v:1,imported:true,hide:[],off:false,links:[],days,sess,lytt:[['Slow Neon','Velvet Harbor',240,'Two']],apps:{YouTube:{c:'Video'},Claude:{c:'AI'},...Object.fromEntries(Object.keys(SP).map(g=>[g,{c:'Spill'}]))},hvile:dag(80),nykurs:{d:dag(60),f:'prove',o:dag(50),m:dag(59),kd:dag(50),t:dag(50)},mynt:{d:dag(40),u:{},ut:dag(-9),sett:{u:'2099-01-01',n:7}},mkvitt:5000,ldr:{t:dag(30),p:1,m:'2027-01',r:kl(30,'12:00')},musbors:{d:dag(18),n:{[ART]:[dag(14),'Velvet Harbor'],[SANG]:[dag(14),'Slow Neon','Velvet Harbor','Two']}},market:[],...o};
}
(async()=>{const b=await chromium.launch(),F=[];try{
const aapne=async(d,w=1400,h=900,tema='light')=>{const p=await(await b.newContext({viewport:{width:w,height:h},locale:'en-GB',timezoneId:'Europe/Oslo',colorScheme:tema})).newPage();p.on('pageerror',e=>F.push(e.stack.slice(0,600)));await rolig(p);await p.clock.install({time:NU});await p.addInitScript(`(${mock})(${JSON.stringify({'~/AppData/Local/AltMulig/data.json':JSON.stringify(d)})})`);await p.route(/index\.html/,r=>r.fulfill({contentType:'text/html; charset=utf-8',body:SIDE}));await p.goto('file://'+__dirname+'/index.html');await p.clock.runFor(300);await p.evaluate(()=>document.getElementById('tb')?.click());await p.clock.runFor(600);p.e=f=>p.evaluate(f=>__e(f),f);p.tegn=async f=>{await p.e(f+';draw();1');await p.clock.runFor(300)};await p.e("location.hash='challenges';1");await p.clock.runFor(400);await p.tegn("fane='market';mvis='t'");return p};
/* ---------- Timene under grafen ---------- */
{const p=await aapne(data());
  const les=()=>p.evaluate(()=>({S:[...document.querySelectorAll('#bsg .bsti')].map(e=>{const r=e.getBoundingClientRect(),g=e.parentElement.getBoundingClientRect();return{x:r.left+r.width/2,h:r.height/g.height,bunn:Math.abs(r.bottom-g.bottom)<1}}),C:[...document.querySelectorAll('#bsg .col')].map(e=>{const r=e.getBoundingClientRect();return{x:r.left+r.width/2,b:r.width,t:e.dataset.tip}})}));
  for(const form of['linje','lys']){await p.tegn(`aksje='Genshin Impact';bsV='m';blForm='${form}'`);const{S,C}=await les(),med=C.filter(c=>/\nPlayed\t1 h 30 min\n/.test(c.t)),vent=Array.from({length:30},(_,k)=>SP['Genshin Impact'](k)).filter(Boolean).length;
    ok('én søyle for hver dag du spilte, '+form,S.length===vent&&med.length===vent&&C.length===30,[S.length,med.length,vent,C.length]);ok('boksen sier ingenting om timer de andre dagene, '+form,C.filter(c=>!/\n(Played|Used|Listened)\t/.test(c.t)).length===30-vent);
    ok('søylen står midt i dagen du peker på, '+form,S.every((s,i)=>Math.abs(s.x-med[i].x)<1),[S.map(s=>s.x),med.map(c=>c.x)]);ok('nederst i grafen, og aldri over en fjerdedel av den, '+form,S.every(s=>s.bunn&&s.h<=.25&&s.h>.2),S)}
  await p.tegn("blForm='linje';bsV='a'");{const{S,C}=await les(),sum=await p.e("Object.values(store.days).reduce((s,d)=>s+(d.a['Genshin Impact']||0),0)"),min=C.reduce((s,c)=>{const m=/\nPlayed\t(?:(\d+) h)?(?: ?(\d+) min)?/.exec(c.t);return s+(m?(+m[1]||0)*60+(+m[2]||0):0)},0);ok('All har alle timene, også når flere dager deler en søyle',S.length>5&&C.length<80&&min===sum,[S.length,C.length,min,sum])}
  for(const v of['x','d','w']){await p.tegn(`bsV='${v}'`);ok('ingen søyler i '+v,!await p.locator('.bsti').count())}
  await p.tegn("bsV='m';bsMed='Marvel Rivals'");ok('ingen søyler når to spill sammenlignes',!await p.locator('.bsti').count());
  await p.tegn("bsMed='';mvis='p';aksje='YouTube'");ok('et program er brukt, ikke spilt',(await les()).C.some(c=>/\nUsed\t/.test(c.t))&&!(await les()).C.some(c=>/Played/.test(c.t)));
  for(const[g,n]of[[ART,'artisten'],[SANG,'sangen']]){await p.tegn(`mvis='m';aksje=${JSON.stringify(g)}`);const{S,C}=await les(),vis=C.map(c=>/\nListened\t(\d+) min/.exec(c.t)?.[1]).filter(Boolean).map(Number),vent=JSON.parse(await p.e(`JSON.stringify(Array.from({length:15},(_,i)=>Math.round(mkTid(key(dayAt(14-i)),${JSON.stringify(g)}))))`));ok('lyttetiden for '+n+', i ekte minutter',S.length===15&&JSON.stringify(vis)===JSON.stringify(vent)&&vent.every(m=>m>=16&&m<=24),[vis,vent])}
  await p.context().close()}
ok('ingen feil på siden',!F.length,F);
}finally{await b.close()}
console.log(pass,'ok',feil,'feil');process.exit(feil?1:0)})().catch(e=>{console.error(e);process.exit(2)});
