// Fanene og overskriften står på samme sted når du bytter visning på en side. Kjør etter build.py: node side/fanestill-test.js
const{chromium}=require(process.env.PLAYWRIGHT||'playwright');let pass=0,feil=0;const ok=(n,c,x='')=>{c?pass++:feil++;console.log((c?'ok   ':'FAIL ')+n,c?'':JSON.stringify(x).slice(0,600))},errs=[];
const SIDER=['okter','spill','pc-tid','samlekort','challenges','ai','to'];
(async()=>{const b=await chromium.launch();await Promise.all([1000,1200,1300,1440].map(async w=>{
  const p=await(await b.newContext({viewport:{width:w,height:900},reducedMotion:'reduce'})).newPage();p.on('pageerror',e=>errs.push(e.message));await p.goto('file://'+__dirname+'/index.html');await p.waitForTimeout(700);
  for(const s of SIDER){await p.evaluate(s=>location.hash=s,s);await p.waitForTimeout(200);const F='#head .fnr [aria-pressed]',n=await p.locator(F).count(),R=[];
    for(let i=0;i<n;i++){await p.locator(F).nth(i).click();await p.waitForTimeout(120);R.push(await p.evaluate(F=>{const h=document.getElementById('head');return[Math.round(h.getBoundingClientRect().height),...[...document.querySelectorAll(F)].map(e=>e.getBoundingClientRect().left)]},F))}
    // Et spill til kan komme med i Arcade, så bare visninger med like mange faner sammenlignes. Den valgte er litt tykkere.
    const L=R.filter(r=>r.length===R[0].length);ok(`${s} ved ${w}: høyden er den samme`,n>1&&new Set(R.map(r=>r[0])).size===1,R.map(r=>r[0]));ok(`${s} ved ${w}: fanene flytter seg ikke`,L[0].every((_,i)=>!i||Math.max(...L.map(r=>r[i]))-Math.min(...L.map(r=>r[i]))<4),L)}
  await p.context().close()}));
  const p=await(await b.newContext({viewport:{width:420,height:900}})).newPage();await p.goto('file://'+__dirname+'/index.html');await p.waitForTimeout(600);const T={};for(const s of['next','uka','gacha','snarveier','spending']){await p.evaluate(s=>location.hash=s,s);await p.waitForTimeout(200);T[s]=await p.$eval('#head h1',e=>Math.round(e.getBoundingClientRect().top))}ok('smalt: tittelen står like høyt på alle sidene',new Set(Object.values(T)).size===1,T);
  await p.evaluate(()=>location.hash='spill');await p.waitForTimeout(250);for(const i of[0,4,0,4]){await p.evaluate(i=>document.querySelectorAll('#head .fnr button')[i].click(),i);await p.waitForTimeout(150);const[l,r]=await p.$eval('#head .fnr [aria-pressed=true]',e=>{const r=e.getBoundingClientRect();return[r.left,r.right]});ok('smalt: den valgte fanen er synlig, '+i,l>=0&&r<=420,[l,r])}
  ok('ingen feil på siden',!errs.length,errs);await b.close();console.log(pass,'ok',feil,'feil');process.exit(feil?1:0)})();
