// Spor C. War med oppdiktede økter, samme klokkeslett i to tidssoner.
const {chromium}=require(process.env.PLAYWRIGHT||'playwright'),{rolig,ro,les}=require('./testhjelp.js'),a=require('node:assert/strict');
function prøve(){
 const navn=['Alfa','Beta','Gamma','Delta','Epsilon','Zeta','Theta','Iota','Hidden'];
 const dag=(k,A)=>store.days[k]={a:A,h:Array(24).fill(0),ai:[]};
 window.øy=(ant,frem=false)=>{
  cur=null;demo=false;store=fresh();velgFane('krig');
  for(const n of navn)store.apps[n]={c:'Spill'};
  dag('2026-11-01',Object.fromEntries(navn.slice(0,ant).map(n=>[n,60])));
  if(frem)dag('2027-02-01',{Hidden:60});
  if(ant===9){krigSjekk();store.skjulte=['Hidden']}
  draw();return krigRad()
 };
 window.lang=()=>{
  cur=null;demo=false;store=fresh();velgFane('krig');
  const N=['constructor','Alfa <& 🎲 '+'z'.repeat(160),...navn];
  for(const n of N)store.apps[n]={c:'Spill'};
  for(let i=0;i<1000;i++)dag(pluss('2022-01-01',Math.floor(i*1.79)),{[N[i%N.length]]:60});
  krigSjekk(+from('2026-12-30'));const t=__ekteTid();draw();krigTegn();$('view').getBoundingClientRect();
  return {ms:__ekteTid()-t,rad:krigRad(),navn:N}
 };
 window.gjenopprett=()=>{
  const før=structuredClone(store),kart=JSON.stringify(krigVis.d.E);
  slettMaalt(store,['constructor']);const etter=structuredClone(store);draw();
  const borte=!$('twoy').getAttribute('aria-label').includes('constructor');
  dag('2026-12-05',{Annet:13});
  store=medNytt(før,etter,store);draw();
  return borte&&store.days['2026-12-05'].a.Annet===13&&$('twoy').getAttribute('aria-label').includes('constructor')&&kart===JSON.stringify(krigVis.d.E)
 };
 window.stille=()=>{
  const c=$('twoy'),før=c.toDataURL();cur={n:'Alfa'};krigUtsnitt.k=2;krigTegn();
  const ok=krigSjekk()===null&&c.toDataURL()===før;cur=null;return ok
 };
}
(async()=>{
 const b=await chromium.launch(),feil=[];
 try{
  const html=les('index.html').replace('</script></body>',()=>';('+prøve+')();</script></body>');
  const side=async sone=>{
   const p=await b.newPage({timezoneId:sone,viewport:{width:1400,height:1500}});
   p.on('pageerror',e=>feil.push(e.message));p.setDefaultTimeout(4000);
   await p.route(/index\.html/,r=>r.fulfill({contentType:'text/html; charset=utf-8',body:html}));
   rolig(p);await p.clock.install({time:new Date('2026-12-31T23:30Z')});
   await p.goto('file://'+__dirname+'/index.html#challenges');await p.clock.runFor(250);return p
  };
  const p=await side('America/New_York');
  a.match((await p.evaluate(()=>øy(0))).tom,/needs eight/);
  a.match((await p.evaluate(()=>øy(1))).tom,/You have 1 so far/);
  const v=await p.evaluate(()=>øy(7,true));console.log('Klar til neste måned:',v.tom);
  const r=await p.evaluate(()=>øy(9));const n=await p.textContent('.twn b');console.log('Oversikt og kart:',r.under,n);
  await ro(p);await p.locator('[data-zoom]').first().press('Enter');await p.clock.runFor(400);
  const pos=()=>p.locator('.twp').first().evaluate(e=>parseFloat(e.style.left)),før=await pos();
  await p.focus('#twoy');await p.keyboard.press('ArrowRight');const etter=await pos();
  console.log('Flytting med piltast:',før,etter);
  a.ok(etter<før);a.match(v.tom,/You have 7 so far/);
  a.equal(r.under,n+' games left');a.equal(n,'8');
  for(const [q,dato]of [[p,'31 December'],[await side('Europe/Oslo'),'1 January']]){
   const {ms,rad,navn}=await q.evaluate(()=>lang());console.log(dato,'fem år og tusen rader:',Math.round(ms),'ms');
   a.equal(await q.textContent('.tws h2'),dato);a.equal(await q.getAttribute('.twg input','aria-valuetext'),dato);
   // Etter første trykk flytter knappen ned med radene. Tilstanden må fortsatt passe med listen.
   await q.locator('.twr').dblclick();
   const åpen=await q.getAttribute('.twr','aria-expanded')==='true';
   a.equal(await q.locator('.twt>div').count(),åpen?navn.length:5);if(åpen)await q.locator('.twr').press('Enter');
   await q.evaluate(()=>{for(let i=0;i<2;i++)document.querySelector('.twr').click()});a.equal(await q.getAttribute('.twr','aria-expanded'),'false');
   await q.locator('.twr').press('Enter');a.equal(await q.locator('.twr:focus').count(),1);
   const rader=await q.locator('.twt>div').evaluateAll(E=>E.map(e=>[e.querySelector('small').textContent,+e.querySelector('b').textContent])),etikett=await q.getAttribute('#twoy','aria-label');
   a.equal(rader.length,navn.length);a.equal(rader.reduce((s,r)=>s+r[1],0),navn.length*17);a.equal(rad.merke,rader[0][1]+' of '+navn.length*17+' tiles');
   for(const [n,t]of rader){a.ok(navn.includes(n));a.ok(etikett.includes(n+': '+t))}
   await q.hover('#twoy');const h=await q.textContent('.twb');a.ok(rader.some(([n,t])=>h.startsWith(n+'Land '+t+'Last played')),h);
   if(dato==='31 December'){
    await q.locator('.twg input').press('ArrowLeft');a.equal(await q.textContent('.tws h2'),'30 December');a.equal(await q.locator('.twg input:focus').count(),1);
    await q.locator('.twg input').press('End');await q.locator('#twspill').press('Enter');await q.clock.runFor(700);a.equal(await q.textContent('.tws h2'),'2 December');a.equal(await q.locator('#twspill:focus').count(),1);
    await q.locator('#twspill').press('Enter');await q.locator('.twg input').press('End');
    a.ok(await q.evaluate(()=>gjenopprett()))
   }else a.ok((await q.textContent('.twv')).includes(await q.textContent('.twland').then(t=>t.replace(/ tiles?$/,' of '+navn.length*17+' tiles'))));
   a.ok(await q.evaluate(()=>stille()));await q.close()
  }
  a.deepEqual(feil,[]);
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
