// Spor C. Kjør etter side/build.py. Egen nettleserprofil med oppdiktede målinger.
const hjelp=require('./testhjelp.js'),Async=Object.getPrototypeOf(async()=>{}).constructor;
new Async('require','__dirname',hjelp.start()+String.raw`
try{
 const apne=async(hash,x={},sone='Europe/Oslo',tid)=>{
  const p=await mk(1440,980,{__own:1,'auto:':'1','synlig:':'2',[D]:JSON.stringify({v:1,imported:true,apps:{},days:{},sess:[],links:[],hide:[],...x})},{timezoneId:sone||undefined,reducedMotion:'reduce'});
  p.setDefaultTimeout(3500);
  if(!sone){p.cdp=await p.context().newCDPSession(p);await p.cdp.send('Emulation.setTimezoneOverride',{timezoneId:'Europe/Oslo'})}
  if(tid)await p.clock.fastForward(Date.parse(tid)-await p.evaluate(()=>Date.now()));
  p.gaa=async h=>{await p.evaluate(h=>location.hash=h,h);await p.clock.runFor(350)};
  p.tast=async(s,k='Enter')=>{await p.locator(s).first().press(k);await p.clock.runFor(200)};
  p.dobbelt=async s=>{await p.locator(s).first().dblclick();await p.clock.runFor(250)};
  p.ms=s=>p.evaluate(s=>{const t=__ekteTid();document.querySelector(s).click();void document.querySelector('#view').offsetHeight;return Math.round(__ekteTid()-t)},s);
  await p.gaa(hash);return p
 };
 const dag=a=>({a,h:Array(24).fill(0),ai:[]}),dato=i=>new Date(Date.UTC(2026,11,26-i,12)).toISOString().slice(0,10);
 const n='Tekst <& 🎲',stort='Y'.repeat(250),s='#plot>.col[data-id="2026-12-31"]';
 for(const sone of [null,'America/New_York']){
  const p=await apne('pc-tid',{apps:{[n]:{c:'Video'},[stort]:{c:'Nett'},Borte:{c:'Ikke mål'}},pcti:'2026-12-01',pc:[[Date.parse('2026-12-31T08:00Z'),Date.parse('2026-12-31T09:20Z')]],days:{'2026-12-01':dag({[n]:3}),'2026-12-31':dag({[n]:75,Borte:200,[stort]:5}),'2027-01-01':dag({[n]:30})}},sone,'2027-01-01T00:31Z');
  const v=sone?'1 h 15 min':'1 h 45 min',alt=sone?'1 h 20 min':'1 h 50 min',r=p.locator('tr[data-prog]').filter({hasText:n});
  ok('kort, ring og programliste', (await p.textContent('.hlv>div')).includes(alt)&&(await p.textContent('.r>section >> nth=1')).includes(v)&&(await r.textContent()).includes(v)&&!(await p.innerText('#view')).includes('Borte'));
  await p.hover(s);await p.clock.runFor(100);const t=await p.textContent('#tip');
  ok('hint uten skjult tid',t.includes('1 h 20 min')&&t.includes('Video1 h 15 min')&&t.includes('Web5 min'),t);
  await p.tast(s);const ring=await p.locator('.r>section').nth(1).textContent();ok('valgt dag og hint',ring.includes('1 h 20 min')&&ring.includes('Video1 h 15 min'),ring);
  await p.keyboard.press('Escape');await p.clock.runFor(5100);ok('fokus etter Escape og ny tegning',await p.locator(s).evaluate(e=>document.activeElement===e));
  if(!sone){
   await p.cdp.send('Emulation.setTimezoneOverride',{timezoneId:'America/New_York'});await p.clock.runFor(5500);await require(__dirname+'/testhjelp.js').pcGraf(p,'s')
  }
  const k=await p.locator('#plot>.col:has(s small)').evaluateAll(L=>L.map(e=>[e.dataset.id,e.querySelector('small').textContent]));
  ok('03 lokal tid hører til kvelden før '+(sone||'etter bytte'),k.some(([d,t])=>d==='2026-12-30'&&t==='03:00–04:20'),k);
  await p.context().close()
 }
 for(const ant of [0,1,1000]){
  const days={},apps={constructor:{c:'Video'}},sort='[data-do=pcsort][data-id=navn]';
  for(let i=0;i<ant;i++)apps['App '+i]={c:'Video'};
  if(ant)days[dato(0)]=dag(Object.fromEntries(Object.keys(apps).map(n=>[n,1])));
  if(ant===1000)for(let i=1;i<1826;i++)days[dato(i)]=dag({'App 1':15});
  const p=await apne('pc-tid',{apps,days});
  if(!ant)ok('tom PC-liste',!await p.locator('tr[data-prog]').count());
  if(ant===1){
   await p.tast('tr[data-prog="App 0"] [data-do=pcrett]');await p.fill('#pcri','Ny <& 🎲');await p.tast('#pcri');
   await p.dobbelt(sort);const retning=await p.locator('th[aria-sort]').first().getAttribute('aria-sort');
   await p.tast('#undo');ok('Angre og dobbel sortering',await p.locator('tr[data-prog="App 0"]').count()===1&&!(await p.innerText('#view')).includes('Ny <&')&&retning===await p.locator('th[aria-sort]').first().getAttribute('aria-sort'));
  }
  if(ant===1000){
   console.log('Fem år og tusen programmer, sortering med oppsett',await p.ms(sort),'ms');
   ok('1001 min i dag og 6 ganger 15 min i perioden',(await p.textContent('.hlv>div')).split('18 h 11 min').length===2&&await p.locator('tr[data-prog]').count()===12)
  }
  await p.context().close()
 }
 ok('ingen sidefeil',!errs.length,errs);console.log(pass,'ok',fail,'feil');if(fail)process.exitCode=1
}finally{await b.close()}
`)(require,__dirname).catch(e=>{console.error(e);process.exitCode=1});
