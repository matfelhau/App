// Torn på børsen, dag for dag over nyttår, med lageret fra dagen før: fortiden til alle priser og spillere står, og de andre spillerne er som uten Torn før den kom. Kjør etter build.py: node side/torndag-test.js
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


const HIST="(()=>{const K=kurser(),D=ldrTavle(K),n=K.get('Alfa').length,dag=i=>key(dayAt(n-1-i));return{fra:key(dayAt(ldrFra())),torn:Object.fromEntries((K.get('Torn')||[]).map((p,i)=>[dag(i),p])),pris:Object.fromEntries([...K].filter(([g])=>g!=='Torn'&&!g.startsWith('ind:')).map(([g,P])=>[g,Object.fromEntries(P.map((p,i)=>[dag(i),p]))])),ldr:Object.fromEntries(D.L.slice(1).map(o=>[o.n,Object.fromEntries(o.V.map((p,i)=>[dag(i+n-o.V.length),p]))])),nk:JSON.stringify(store.nykurs)}})()";
const FK='2026-11-22',mk=(til,o={},m=()=>50)=>{const d=data(til,{...o,torn:{}});Object.assign(d.nykurs,{o:FK,kd:FK,t:FK});d.apps.Torn={c:'Spill'};for(const k in d.days)d.days[k].a.Torn=m(k);return d};
const les=async(d,t)=>{const p=await apne(d,t),r=await p.e(HIST);await p.context().close();return r};
const avvik=(a,b,før,fra='')=>{
 const ut=[];
 for(const k of new Set([...Object.keys(a),...Object.keys(b)])){
  const x=a[k]||{},y=b[k]||{};
  for(const d of new Set([...Object.keys(x),...Object.keys(y)]))if(d>=fra&&d<før&&!(Math.abs(x[d]-y[d])<=1e-6)){ut.push([k,d,x[d],y[d]]);break}
 }
 return ut;
};

{
 const d=pl(D0,-10),a={A:{[d]:55}};
 ok('en manglende dag gir avvik',avvik(a,{A:{}},D0).length===1);
 ok('en manglende serie gir avvik',avvik(a,{},D0).length===1);
 ok('også om dagen mangler i første rekke',avvik({A:{}},a,D0).length===1);
 ok('utenfor felles tidsrom teller ikke',!avvik(a,{},D0,pl(d,1)).length);
}

const plussD=(s,til)=>{const n=mk(til,{});for(const k in n.days)if(!s.days[k]){s.days[k]=n.days[k];s.sess.push(...n.sess.filter(x=>new Date(x.s+36e5).toISOString().slice(0,10)===k))}return s};
const kjede=async(nt,D)=>{const U={};let s=mk('2026-12-20');for(const N of['2026-12-20',...D]){s=plussD(s,N);if(nt===N)s.notert={...s.notert,Torn:N};const p=await apne(s,T(N,'20:00'));U[N]=await p.e(HIST);s=await p.e('store');s=JSON.parse(JSON.stringify(s));await p.context().close()}return U};
const D=['2026-12-30','2026-12-31','2027-01-01','2027-01-02','2027-01-03','2027-01-04','2027-01-05','2027-01-11'];
const [B,...R]=await Promise.all([kjede('',D),...['2026-12-31','2027-01-01','2027-01-03','2027-01-05'].map(n=>kjede(n,D))]);
// På noteringsdagen får Torn en ny serie med startpriser også bakover i tid. Bare fra da av har begge målingene den.
[B,...R].forEach((U,r)=>{const nt=['uten','2026-12-31','2027-01-01','2027-01-03','2027-01-05'][r];for(let i=1;i<D.length;i++){const a=U[D[i-1]],b=U[D[i]],l=avvik(a.ldr,b.ldr,D[i-1],b.fra),p=avvik(a.pris,b.pris,D[i-1]),t=avvik({T:a.torn},{T:b.torn},D[i-1],nt===D[i]?nt:"");ok(nt+' til '+D[i]+': fortiden står',!l.length&&!p.length&&!t.length,[t,l.slice(0,3),p.slice(0,3)])}
 if(r)for(const N of D){const l=avvik(B[N].ldr,U[N].ldr,nt,[B[N].fra,U[N].fra].sort()[1]),p=avvik(B[N].pris,U[N].pris,nt);ok(nt+' '+N+': som uten Torn før den kom',!l.length&&!p.length,[l.slice(0,3),p.slice(0,3)])}});
ok('ingen feil på siden',!errs.length,errs);console.log(pass,'ok',feil,'feil');await b.close();process.exit(feil?1:0)})().catch(e=>{console.error(e);process.exit(1)});
