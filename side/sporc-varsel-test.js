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
 const varsel=(id,i,n)=>({id,t:'kort',T:'Test '+i+' <& 🎲',s:'abc',n,at:Date.parse('2026-12-26T12:00Z')-60000*i,k:['Show','#spill']}),v='#vp [data-do=vgjor]';
 {const p=await apne('okter',{varsler:[varsel('constructor',0),varsel('to <& "🎲',1),varsel('tre',2,'Borte')],skjulte:['Borte'],meny:'fliser'});
  await p.tast('#bj');ok('bare synlige varsler telles',await p.getAttribute('#bj','aria-label')==='Notifications'&&await p.locator(v).count()===2);
  const id=await p.locator(v).nth(1).getAttribute('data-id');
  await p.locator(v).nth(1).focus();await p.evaluate(()=>document.querySelector('[data-do=vlest]').click());
  ok('samme varsel har fokus etter lesemerking',await p.evaluate(()=>document.activeElement.dataset.id)===id,await p.evaluate(()=>document.activeElement.dataset.id));
  const l=await p.evaluate(async()=>JSON.parse(await __lagret()).varsler.map(x=>x.l));
  ok('bare synlige varsler merkes lest',l.join()==='true,true,false',l);
  await p.gaa('samlekort');const m=await p.locator('a[href="#samlekort"]').allTextContents();
  ok('menyen teller ikke kortet til et skjult spill',m.length&&!m.some(t=>t.includes(' new')),m);
  await p.context().close()
 }
 for(const sone of ['Europe/Oslo','America/New_York']){
  const p=await apne('okter',{apps:{Alfa:{c:'Spill'},Borte:{c:'Spill'}},days:{'2026-12-01':dag({Alfa:12}),'2026-12-31':dag({Alfa:75,Borte:100}),'2027-01-01':dag({Alfa:30})},skjulte:['Borte']},sone,'2027-01-01T00:31Z');
  for(const q of ['Alfa this month','Alfa today','Alfa last 7 days','Borte today']){await p.fill('#q',q);await p.clock.runFor(250);const t=await p.innerText('#hits'),ny=sone==='Europe/Oslo',tid=q.endsWith('month')?ny?'30 min':'1 h 27 min':q.endsWith('days')&&ny?'1 h 45 min':ny?'30 min':'1 h 15 min';
   ok(q+' '+sone,q.startsWith('Borte')?!t.includes('played')&&!t.includes('1 h 40 min'):t.startsWith('Alfa')&&t.includes(tid+'\nplayed'),t);
   if(q.endsWith('days'))ok('dagsminutter i ukens hint', (await p.locator('.svd [data-tip]').last().getAttribute('data-tip')).includes(ny?'30 min':'1 h 15 min'))}
  await p.context().close()
 }
 {const p=await apne('okter');await p.tast('#bj');ok('ingen varsler',await p.locator('#vp .vtom').count()===1);await p.context().close()}
 {const days={},apps={Alfa:{c:'Spill'},constructor:{c:'Video'}},varsler=Array.from({length:1000},(_,i)=>varsel('r'+i,i,'Alfa'));
  for(let i=0;i<1826;i++){const n='Test '+i%1000;apps[n]={c:'Spill'};days[dato(i)]=dag({[n]:30,Alfa:10})}
  const p=await apne('okter',{days,apps,varsler});
  console.log('Varsler med fem år',await p.ms('#bj'),'ms');
  ok('tusen varsler avgrenses til 60, og nye rammer gir ikke noe tall',await p.locator(v).count()===60&&await p.getAttribute('#bj','aria-label')==='Notifications'&&await p.isHidden('#bja'),[await p.locator(v).count(),await p.getAttribute('#bj','aria-label')]);
  {const f=await apne('okter',{varsler:Array.from({length:1000},(_,i)=>({...varsel('f'+i,i),t:'feil',k:['Try again','maal']}))});ok('tusen feil: bjella viser 9+',await f.textContent('#bja')==='9+'&&await f.getAttribute('#bj','aria-label')==='Notifications, 60 need you',await f.getAttribute('#bj','aria-label'));await f.context().close()}
  await p.tast('[data-do=vsmeny]');await p.tast('#smeny button:has-text("Only hide")');
  await p.keyboard.press('Escape');await p.clock.runFor(150);await p.tast('#undo');
  if(!await p.isVisible('#vp'))await p.tast('#bj');
  ok('Angre etter lukking beholder de andre radene',await p.locator(v).count()===60);
  await p.tast('#bj');await p.dobbelt('#bj');ok('dobbelttrykk lukker panelet',!await p.isVisible('#vp'));
  await p.keyboard.press('/');await p.fill('#q','Alfa last 7 days');await p.clock.runFor(250);
  const ms=await p.evaluate(()=>{const q=document.getElementById('q'),t=__ekteTid();q.value='Alfa today';q.dispatchEvent(new Event('input',{bubbles:true}));q.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowDown',bubbles:true}));void document.getElementById('hits').offsetHeight;return Math.round(__ekteTid()-t)});
  console.log('Søk med fem år',ms,'ms');await p.clock.runFor(5200);
  ok('dagssvar og tastaturfokus etter tegning',(await p.innerText('#hits')).includes('10 min')&&await p.evaluate(()=>document.activeElement.id==='q'&&!!document.getElementById(document.activeElement.getAttribute('aria-activedescendant'))));
  await p.context().close()
 }
 ok('ingen sidefeil',!errs.length,errs);console.log(pass,'ok',fail,'feil');if(fail)process.exitCode=1
}finally{await b.close()}
`)(require,__dirname).catch(e=>{console.error(e);process.exitCode=1});
