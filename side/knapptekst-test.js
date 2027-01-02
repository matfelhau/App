// Teksten på knappene: aldri kuttet, på noen side eller fane, i vanlige bredder. Kjør etter build.py: node side/knapptekst-test.js
const{chromium}=require('playwright');let antall=0,feil=0;const ok=(n,v,x)=>{v?antall++:feil++;console.log((v?'ok   ':'FAIL ')+n+(v?'':' '+JSON.stringify(x)))};
const SIDER=['oversikt','next','uka','snart','spill','okter','samlekort','challenges','pc-tid','ytelse','musikk','snarveier','ai','to','graf','innstillinger','versjoner','utenom','jakten','milepaeler','progkort','ferdig'];
// Navn på spill, sanger og folk (.el) kan være hvor lange som helst og får tre prikker. Navnet på en avtale (.avb) vises helt eller ikke. Alt annet på en knapp skal vises helt.
const kuttet=p=>p.evaluate(()=>{const U=new Set,rot=document.querySelector('dialog[open]')||document.body;
  for(const k of rot.querySelectorAll('button,.bt,[role=button],summary,label:has(input)')){if(!k.checkVisibility({visibilityProperty:true,opacityProperty:true})||k.closest('[inert]'))continue;const w=document.createTreeWalker(k,4);
    for(let n;n=w.nextNode();){if(!n.data.trim()||n.parentElement.closest('.el,.skjul,.avb,svg'))continue;const r=document.createRange();r.selectNodeContents(n);const R=[...r.getClientRects()].filter(q=>q.width>1&&q.height>1);
      for(let e=n.parentElement;e;e=e===k?null:e.parentElement){const s=getComputedStyle(e);if(s.overflowX==='visible'&&s.overflowY==='visible')continue;const b=e.getBoundingClientRect();if(R.some(q=>q.right>b.right+1.5||q.left<b.left-1.5||q.bottom>b.bottom+4||q.top<b.top-4)){U.add(`${k.dataset.do||k.className}: ${n.data.trim().slice(0,50)}`);break}}}}
  return[...U]});
// Demoen regner fra klokka, så den er fast: midt på en vanlig dag, og rett etter midnatt, når dagen i dag nesten er tom.
(async()=>{const b=await chromium.launch();await Promise.all([[1400,'12:00'],[1100,'12:00'],[900,'12:00'],[900,'00:20']].map(async([w,kl])=>{
  const p=await(await b.newContext({viewport:{width:w,height:800},timezoneId:'Europe/Oslo',reducedMotion:'reduce'})).newPage();await p.clock.install({time:new Date('2026-12-29T'+kl+':00+01:00')});await p.goto('file://'+__dirname+'/index.html');await p.waitForTimeout(500);
  for(const h of SIDER){await p.evaluate(h=>{location.hash=h},h);await p.waitForTimeout(150);const F=await p.evaluate(()=>[...document.querySelectorAll('#head .fnr button,#nav .undut button,#nav .unda button')].map(x=>[x.dataset.do,x.dataset.id])),U=new Set(await kuttet(p));
    for(const[d,i]of F){const k=p.locator(`#main [data-do="${d}"][data-id="${i}"]`).first();if(!await k.count())continue;await k.click();await p.waitForTimeout(80);for(const u of await kuttet(p))U.add(i+' '+u)}ok(`${h} ${w} kl. ${kl}`,!U.size,[...U])}
  await p.evaluate(()=>{location.hash='oversikt'});await p.keyboard.press('/');for(const q of['','a','league','music']){await p.fill('#q',q);await p.waitForTimeout(150);const U=await kuttet(p);ok(`søket «${q}» ${w} kl. ${kl}`,!U.length,U)}}));
  await b.close();console.log(antall,'ok',feil,'feil');process.exit(feil?1:0)})();
