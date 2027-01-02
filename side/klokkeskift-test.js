// Nettene klokka stilles i 2027, og bytte av tidssone midt i en kveld: spill, musikk, AI-økter, Gacha og Game Market. Timen som mangler og timen som kommer to ganger, skal verken telles dobbelt eller bli borte. Kjør etter build.py: node side/klokkeskift-test.js [gm eller reise for bare den delen]
require('./testhjelp.js').raskKlokke('klokkeskift-test.js');
const{chromium}=require(process.env.PLAYWRIGHT||'playwright'),fs=require('fs');
const mock=fs.readFileSync(__dirname+'/test.js','utf8').match(/const mock=(\(seed\)=>\{[\s\S]*?\n fs:[\s\S]*?\}\}\}\}\}\});/)[1],FIL='~/AppData/Local/AltMulig/data.json';
const SIDE=fs.readFileSync(__dirname+'/index.html','utf8').replace('let myEndret=0;',()=>'window.__e=f=>eval(f);let myEndret=0;');
let pass=0,feil=0;const ok=(n,c,x='')=>{c?pass++:feil++;console.log((c?'ok   ':'FAIL ')+n,c?'':String(typeof x==='string'?x:JSON.stringify(x)).slice(0,500))},errs=[],sum=L=>(L||[]).reduce((a,b)=>a+b,0),nær=(a,b,e=.02)=>Math.abs(a-b)<=e,lengde=L=>(L||[]).reduce((s,v,i)=>s+(i%2?v:-v),0);
const MIN=6e4,TIME=36e5,DOGN=864e5,OSLO='Europe/Oslo';
// Tre uker med vanlig spilling før kvelden prøven begynner.
function data(nu,o={}){
  const days={},sess=[];for(let i=21;i>0;i--){const s=nu-i*DOGN,k=new Intl.DateTimeFormat('sv-SE',{timeZone:OSLO,year:'numeric',month:'2-digit',day:'2-digit'}).format(s),h=+new Intl.DateTimeFormat('en-GB',{timeZone:OSLO,hour:'2-digit',hourCycle:'h23'}).format(s);days[k]={a:{Valheim:60},h:Array.from({length:24},(_,j)=>j===h?60:0),ai:[]};sess.push({n:'Valheim',s,e:s+TIME,m:60})}
  const D0=Object.keys(days)[0];return{v:1,imported:true,hide:[],off:false,links:[],apps:{Valheim:{c:'Spill'},'Hades II':{c:'Spill'},'Genshin Impact':{c:'Spill'}},gacha:[{n:'Genshin Impact'}],days,sess,hvile:D0,nykurs:{d:D0,f:'prove',m:Object.keys(days)[1]},mynt:{d:D0,u:{}},market:[[nu-20*DOGN,'Valheim',4,30]],ailogg2:1,ailogg3:1,ailogg4:1,ailoggT:nu-60*DOGN,ailest:nu-60*DOGN,...o};
}
(async()=>{const b=await chromium.launch();
const apne=async(d,nu,sone=OSLO)=>{
  const p=await(await b.newContext({viewport:{width:1400,height:940},locale:'nb-NO'})).newPage(),c=await p.context().newCDPSession(p);p.sone=async z=>{await c.send('Emulation.setTimezoneOverride',{timezoneId:z})};await p.sone(sone);
  p.on('pageerror',e=>errs.push(e.message));await p.addInitScript(`(${mock})(${JSON.stringify({[FIL]:JSON.stringify(d)})})`);require('./testhjelp.js').rolig(p);await p.clock.install({time:nu});await p.route(/index\.html/,r=>r.fulfill({contentType:'text/html; charset=utf-8',body:SIDE}));await p.goto('file://'+__dirname+'/index.html');await p.clock.runFor(300);await p.evaluate(()=>document.getElementById('tb').click());await p.clock.runFor(300);
  p.e=f=>p.evaluate(f=>__e(f),f);p.nå=()=>p.evaluate(()=>Date.now());p.b=1e4;
  // Ett minutt om gangen: spillet er foran, sangen går, og Claude skriver i loggen. Hver sang er fire minutter.
  p.spill=async(n,min,{musikk=true,ai=true}={})=>{const t0=await p.nå();for(let i=0;i<min;i++){require('./testhjelp.js').framme(n+', minutt '+i+' av '+min);await p.clock.runFor(MIN);p.b+=60;const t=await p.nå(),s=Math.floor((t-nu)/1e3);await p.evaluate(([n,b,mu,ai])=>{__send({k:'t',n:n==='Valheim'?'valheim':'Hades2',p:'',d:n,t:'',i:0,b,m:100});if(mu)__send(mu);if(ai)__send(ai)},[n,p.b,musikk&&{k:'mu',t:'Sang '+Math.floor(s/240)%50,a:'Artist',p:s%240,l:240,al:'',ap:''},ai&&{k:'a',l:[{a:'c',id:'aaaaaaaaaa01',t,s:t-MIN,w:'Prosjekt'}]}])}return[t0,await p.nå()]};
  p.les=()=>p.evaluate(()=>__e('JSON.parse(JSON.stringify(store))'));p.ferdig=()=>p.context().close();return p};
// Alt som er lagret for et stykke spill, mot hvor lenge det varte i virkeligheten.
const tell=(d,f,til)=>{const K=Object.keys(d.days).filter(k=>k>=f&&k<=til);return{K,v:sum(K.map(k=>sum(Object.values(d.days[k].a)))),h:sum(K.map(k=>sum(d.days[k].h))),t:sum(K.map(k=>sum(Object.values(d.days[k].t||{}).map(x=>sum(Object.values(x)))))),f:sum(K.map(k=>sum(Object.values(d.days[k].f||{}).map(lengde)))),akt:sum(K.map(k=>sum(Object.values(d.days[k].akt||{}).map(lengde)))),ly:sum(K.map(k=>sum((d.days[k].ly||[]).filter((_,i)=>i%3===2))))}};
const DEL=process.argv[2]||'';
await Promise.all([
...[['sommertid','2027-03-28',Date.UTC(2027,2,28,1),82800,0],['vintertid','2027-10-31',Date.UTC(2027,9,31,1),90000,120]].map(([navn,k,S,D,to])=>async()=>{
  // Fra 23.30 kvelden før til 06.30, i ett strekk.
  const m0=+new Date(k+(D===90000?'T00:00:00+02:00':'T00:00:00+01:00')),nu=m0-30*MIN,p=await apne(data(nu),nu);await p.spill('Valheim',0);const slutt=m0+D*1e3-17.5*TIME;const n=Math.round((slutt-nu)/MIN);await p.spill('Valheim',n);let d=await p.les();const x=d.days[k],T=(slutt-m0)/MIN;
  ok(`${navn}: hele natten er talt, og ikke mer`,nær(x.a.Valheim,T,.5),[x.a.Valheim,T]);ok(`${navn}: timen klokka 2`,nær(x.h[2]||0,to,.1)&&nær(x.t.Valheim[2]||0,to,.1)&&nær(x.h[1],60,.1)&&nær(x.h[3],60,.1),x.h);
  ok(`${navn}: ett stykke foran`,x.f.Valheim.length===2&&x.f.Valheim[0]===0&&nær(x.f.Valheim[1],T*60,2),x.f);ok(`${navn}: én økt`,d.sess.filter(s=>s.e>nu).length===1&&nær(d.sess.at(-1).m,n-1,.1),d.sess.at(-1));
  ok(`${navn}: Claude jobbet hele tiden, én gang`,nær(lengde(x.akt?.caaaaaaaaaa01),T*60,70),x.akt);const L=x.ly,H=sum(L.filter((_,i)=>i%3===2));let ov=0;for(let i=3;i<L.length;i+=3)if(L[i+1]<L[i-2]+L[i-1]-2)ov++;ok(`${navn}: sangene, uten at noen ligger oppå hverandre`,nær(H,T*60,250)&&!ov&&nær(L.length/3,T/4,2),[H,T*60,ov,L.length/3]);
  // Resten av dagen, over midnatt, og åpnet på nytt.
  await p.clock.fastForward(16*TIME);p.b+=1;await p.clock.runFor(MIN);await p.spill('Valheim',120);d=await p.les();const y=d.days[k],f=y.f.Valheim;ok(`${navn}: kvelden slutter når døgnet faktisk er over`,f.at(-1)===D&&d.days[new Date(m0+D*1e3+12*TIME).toISOString().slice(0,10)]?.f.Valheim[0]===0,f);
  await p.e('save()');const q=await apne(d,await p.nå()),e=await q.les(),U=[];for(const g of['a','h','t','f','ak','akt','ly','lh','bt','hs','mt'])if(JSON.stringify(y[g])!==JSON.stringify(e.days[k][g]))U.push([g,y[g],e.days[k][g]]);ok(`${navn}: alt står når MAYA åpnes på nytt`,!U.length,U);
  // Hver side skal si det samme som lagret, og ingen side skal feile på en slik dag.
  const feilFør=errs.length;for(const s of['oversikt','spill','pc-tid','okter','samlekort','challenges','ai','musikk','spilldagbok','gacha','uken','stats']){await q.evaluate(s=>location.hash=s,s);await q.clock.runFor(400)}ok(`${navn}: ingen side feiler`,errs.length===feilFør,errs.slice(feilFør));await q.ferdig();await p.ferdig();
}),
...[['vestover','America/New_York',60],['litt vestover, midt i det som alt er spilt','Atlantic/Azores',180],['østover','Asia/Tokyo',60]].map(([navn,sone,før])=>async()=>{
  // Målingen begynner etter det første minuttet.
  const nu=+new Date('2027-05-12T19:00:00+02:00'),p=await apne(data(nu),nu);await p.spill('Valheim',før);await p.sone(sone);await p.spill('Valheim',240-før);const d=await p.les(),r=tell(d,'2027-05-12','2027-05-13');
  ok(`${navn}: fire timer er fire timer, i alt som lagres`,nær(r.v,239,.1)&&nær(r.h,239,.1)&&nær(r.t,239,.1)&&nær(r.f,239*60,3)&&nær(r.akt,239.5*60,35)&&nær(r.ly,240*60,300),r);ok(`${navn}: én økt`,d.sess.filter(s=>s.e>nu).length===1&&nær(d.sess.at(-1).m,239,.1),d.sess.at(-1));
  ok(`${navn}: ingen stykker går bakover`,Object.values(d.days).every(x=>[...Object.values(x.f||{}),...Object.values(x.akt||{})].every(L=>L.every((v,i)=>i%2===0||v>=L[i-1]))),r.K.map(k=>d.days[k].f));
  ok(`${navn}: dagen i dag er den samme overalt`,await p.e('dagNk(0)===key(Date.now())&&until(key(Date.now()))===0'),await p.e('[dagNk(0),key(Date.now()),until(key(Date.now()))]'));
  ok(`${navn}: sonen er lagret, så loggene til Claude deles der midnatt var`,d.soner?.length===2&&d.soner[0].join()==='0,'+OSLO&&d.soner[1][1]===sone&&nær((d.soner[1][0]-nu)/MIN,før,1.1),d.soner);
  // Døgnene i den gamle sonen, regnet etter byttet, mot det MAYA regnet før det. Også nettene klokka stilles.
  if(sone==='Asia/Tokyo'){const R=await p.e(`(()=>{const Z=store.soner,F=[];store.soner=[[0,'Europe/Oslo'],[4e12,'Asia/Tokyo']];for(const[t,d,m,n]of${JSON.stringify([['2027-05-12T22:59:59Z','2027-05-13','2027-05-12T22:00:00Z','2027-05-13T22:00:00Z'],['2027-03-28T18:00:00Z','2027-03-28','2027-03-27T23:00:00Z','2027-03-28T22:00:00Z'],['2027-10-31T22:30:00Z','2027-10-31','2027-10-30T22:00:00Z','2027-10-31T23:00:00Z'],['2027-10-30T22:00:00Z','2027-10-31','2027-10-30T22:00:00Z','2027-10-31T23:00:00Z'],['2027-01-01T04:00:00Z','2027-01-01','2026-12-31T23:00:00Z','2027-01-01T23:00:00Z']])}){const r=soneDogn(+new Date(t));if(r.join()!==[d,+new Date(m),+new Date(n)].join())F.push([t,r])}store.soner=Z;return F})()`);ok('døgnene hjemme regnes likt etter reisen',!R.length,R)}
  await p.sone(OSLO);await p.spill('Valheim',30);const e=await p.les(),h=tell(e,'2027-05-12','2027-05-13');ok(`${navn}: og hjem igjen`,nær(h.v,269,.1)&&nær(h.f,269*60,3)&&nær(h.akt,269.5*60,35),[h.v,h.f,h.akt,h.K.map(k=>e.days[k].akt),e.soner]);await p.ferdig();
}),
async()=>{ // Mandag kl. 06.00 kommer utbyttet og pengene fra Company, og kl. 06.01 kjøper Automatic. Etter en reise vestover er det søndag igjen, og så mandag én gang til.
  const nu=+new Date('2027-05-10T05:55:00+02:00'),p=await apne(data(nu,{market:[[nu-20*DOGN,'Valheim',4,30]],firma:{b:[{id:'a1',g:'Valheim',k:'kafe',n:'Prøven',f:0,p:0,l:[[nu-20*DOGN,1000]],i:{}}]},kjopregel:{Valheim:[{e:'c',n:5,naar:'tid',dg:[1,2,3,4,5,6,7],kl:['06:01'],luk:'kjop',h:15,maks:1,hold:0,p:0}]}}),nu),se=async()=>{const s=await p.les(),R=s.market.map(h=>h[4]).filter(Boolean);return JSON.stringify([R.filter(g=>g[0]==='u'),R.filter(g=>g[0]==='t').length,s.firma?.b?.[0]?.i])},T=[],F={};
  await p.spill('Valheim',12);T.push(await se());for(const[n,sone]of[['vestover','America/Los_Angeles'],['østover','Asia/Tokyo'],['hjem',OSLO]]){await p.sone(sone);await p.spill('Valheim',5);T.push(await se())}await p.sone('America/Los_Angeles');await p.clock.fastForward(9*TIME);await p.spill('Valheim',5);T.push(await se());
  const f=JSON.parse(T[0]);ok('mandagen gir utbytte, penger fra Company og kjøpet i Automatic',f[0].length===1&&f[1]===1&&Object.keys(f[2]||{}).length===1,T[0]);ok('og ingenting av det kommer igjen på reise vestover, østover og hjem',T.every(x=>x===T[0]),T);await p.ferdig()},
].filter((f,i,A)=>DEL==='gm'?i===A.length-1:DEL!=='reise'||i>1&&i<A.length-1).map(f=>f()));
ok('ingen feil på siden',!errs.length,errs);console.log(pass,'ok',feil,'feil');await b.close();process.exit(feil?1:0)})().catch(e=>{console.error(e);process.exit(1)});
