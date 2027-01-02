// Apostrof i Go to date, timen klokka stilles tilbake i Your day som bilder, og mikrofontid i korte stykker. Alt er oppdiktet. Kjør etter build.py: node side/smaafunn-test.js
const{chromium}=require(process.env.PLAYWRIGHT||'playwright'),fs=require('fs');
const mock=fs.readFileSync(__dirname+'/test.js','utf8').match(/const mock=(\(seed\)=>\{[\s\S]*?\n fs:[\s\S]*?\}\}\}\}\}\});/)[1],FIL='~/AppData/Local/AltMulig/data.json';
const SIDE=fs.readFileSync(__dirname+'/index.html','utf8').replace('let myEndret=0;',()=>'window.__e=f=>eval(f);let myEndret=0;');
let pass=0,feil=0;const ok=(n,c,x='')=>{c?pass++:feil++;console.log((c?'ok   ':'FAIL ')+n,c?'':String(JSON.stringify(x)).slice(0,500))},errs=[];
const NU=Date.UTC(2027,10,10,18),dag=k=>new Date(NU-k*864e5).toISOString().slice(0,10),T=(...L)=>Object.assign(Array(24).fill(0),Object.fromEntries(L));
const S=(n,k,t,m,x)=>({n,s:Date.parse(dag(k)+'T'+t+':00+01:00'),e:Date.parse(dag(k)+'T'+t+':00+01:00')+m*6e4,m,...x}),spill=n=>Array.from({length:n},(_,i)=>'Spill '+String(i+1).padStart(2,'0'));
function data(o={}){
  const days={},sess=[S('Alfa',9,'12:00',100),...Array.from({length:9},(_,i)=>S('Alfa',8,10+i+':00',10)),S('Alfa',3,'18:00',50,{k:'Co-op'}),S("Baldur's Gate",2,'18:00',40)];
  for(let k=40;k>=0;k--)days[dag(k)]={a:{Alfa:0,...(k===1?{Beta:60,Gamma:180}:{})},h:Array(24).fill(0),ai:[]};for(const x of sess){const d=days[new Date(x.s).toISOString().slice(0,10)];d.a[x.n]=(d.a[x.n]||0)+x.m}
  days['2027-10-31']={a:{Alfa:120},h:T([2,120]),t:{Alfa:{2:120}},ai:[]};
  return{v:1,imported:true,hide:[],off:false,links:[],apps:Object.fromEntries(['Alfa','Beta','Gamma',"Baldur's Gate",...spill(21)].map(n=>[n,{c:'Spill'}])),days,sess,...o};
}
(async()=>{const b=await chromium.launch();
const apne=async(d,side)=>{const c=await b.newContext({viewport:{width:1400,height:940},locale:'nb-NO',timezoneId:'Europe/Oslo'}),p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));await p.addInitScript(`(${mock})(${JSON.stringify({[FIL]:JSON.stringify(d)})})`);await p.route('**/index.html',r=>r.fulfill({body:SIDE,contentType:'text/html'}));require('./testhjelp.js').rolig(p);await p.clock.install({time:NU});await p.goto('file://'+__dirname+'/index.html');await p.clock.runFor(300);await p.evaluate(()=>document.getElementById('tb').click());p.e=f=>p.evaluate(f=>__e(f),f);if(side){await p.evaluate(s=>location.hash=s,side);await p.clock.runFor(400)}return p};
{const p=await apne(data());
 const q=await p.e(`[["baldur's gate first"],['baldur’s gate first'],['baldurs gate first']].map(([q])=>doTreff(q).length)`);ok('Go to date finner et navn med apostrof',q.every(n=>n>0),q);
 const Z=await p.e(`(()=>{const k=[...Array(40).keys()].find(k=>key(dayAt(k))==='2027-10-31'),L=()=>zbStykker(k).map(x=>[x.n,x.a/36,x.b/36,x.m]);const a=L(),d=store.days['2027-10-31'];d.a={Alfa:70,Beta:50};d.t={Alfa:{2:70},Beta:{2:50}};return[a,L()]})()`);
 ok('120 minutter i timen som kommer to ganger',JSON.stringify(Z[0])==='[["Alfa",200,300,120]]',Z[0]);ok('to programmer deler den, og ingen faller ut',Z[1].length===2&&Z[1][0][3]===70&&Z[1][1][3]===50&&Math.abs(Z[1][1][2]-300)<.01,Z[1]);
 const M=await p.e(`(()=>{const t=Date.now(),s=t-36e5;store.sess.push({n:'Alfa',s,e:t,m:60});pxBrukt.clear();pxBruktT.mic=s;delete day(t).mic;for(let a=s+4e3;a<=t;a+=4e3)pxBruk('mic',{n:'Discord.exe',s,e:0},a);return[Object.values(day(t).mic),store.sess.at(-1).mi]})()`);ok('en time mikrofon i stykker på fire sekunder er 60 minutter',Math.abs(M[0][0]-60)<.1&&Math.abs(M[1]-60)<.1,M);await p.context().close()}
ok('ingen feil på siden',!errs.length,errs);console.log(pass+' ok '+feil+' feil');await b.close();process.exit(feil?1:0)})();
