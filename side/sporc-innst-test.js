// Spor C. Settings med én del åpen om gangen. Bare oppdiktede målinger og filer i minnet.
const hjelp=require('./testhjelp.js'),Async=Object.getPrototypeOf(async()=>{}).constructor;
new Async('require','__dirname',hjelp.start()+String.raw`
try{
 const dag=a=>({a,h:Array(24).fill(0),ai:[]});
 const apne=async(del,x={},timezoneId='Europe/Oslo',tid)=>{
   const p=await mk(1440,980,{__own:1,'auto:':'1','synlig:':'2',[D]:JSON.stringify({v:1,imported:true,apps:{},days:{},sess:[],links:[],hide:[],...x})},{timezoneId,reducedMotion:'reduce'});
   p.setDefaultTimeout(4000);
   if(tid)await p.clock.fastForward(Date.parse(tid)-await p.evaluate(()=>Date.now()));
   await p.evaluate(n=>{sessionStorage.setItem('altmulig-idel',n);location.hash='innstillinger'},del);await p.clock.runFor(400);
   p.tast=async(s,k='Enter')=>{await p.locator(s).first().press(k);await p.clock.runFor(250)};
   p.les=async()=>JSON.parse(await p.evaluate(()=>__lagret()));
   return p
 };
 {const p=await apne('General');
  await p.fill('#idq','autoplay');await p.tast('#lstetter','Space');
  ok('mellomrom slår av videre avspilling i søket',(await p.les()).lstetter===false);
  ok('bryteren beholder fokus',await p.evaluate(()=>document.activeElement.id==='lstetter'));
  await p.tast('#idq','Escape');await p.tast('.idl [data-id=Music]');
  ok('valget står fortsatt av etter bytte av del',!await p.isChecked('#lstetter'));
  await p.locator('#lstetter').dblclick();await p.clock.runFor(400);
  ok('to raske trykk beholder valget',!await p.isChecked('#lstetter')&&(await p.les()).lstetter===false);
  await p.tast('#lstetter','Space');await p.fill('#idq','keep the music going');
  ok('kan slås på igjen',await p.isChecked('#lstetter')&&(await p.les()).lstetter!==false);
  await p.context().close()}
 {const navn='Editor "A" <& 🎮 '+'x'.repeat(100),p=await apne('Tracking',{apps:{[navn]:{c:'Lage'},constructor:{c:'Lage'}},borte:{prog:{[navn]:20,constructor:30}}});
  await p.tast('.idd [data-id="Own limit for each program"]');
  const felt=p.locator('.brt b.el').filter({hasText:'Editor'}).locator('..').locator('select');
  ok('hele programnavnet brukes i feltet',await felt.getAttribute('id')==='bp-'+navn&&await felt.getAttribute('aria-label')===navn+', away after');
  await felt.selectOption('60');await p.clock.runFor(400);
  const prog=(await p.les()).borte.prog;
  ok('bare programmet som ble valgt får ny grense',prog[navn]===60&&prog.constructor===30&&Object.keys(prog).length===2,prog);
  await p.tast('.idt');ok('tilbake på Tracking med fokus',await p.evaluate(()=>document.activeElement.dataset.id==='Tracking'));
  await p.context().close()}
 {const p=await apne('Tracking',{apps:{'Notepad++':{c:'Lage'}},borte:{prog:{'Notepad++':20}}});
  await p.tast('.idd [data-id="Own limit for each program"]');const felt=p.locator('[id="bp-Notepad++"]');
  await felt.focus();await felt.selectOption('60');await p.clock.runFor(400);
  ok('felt med spesialtegn i navnet beholder fokus og verdi',await felt.inputValue()==='60'&&await felt.evaluate(e=>e===document.activeElement));
  await p.context().close()}
 for(const [sone,tid] of [['Europe/Oslo','0:30'],['America/New_York','1:15']]){
  const p=await apne('Look',{tidsform:'kl',apps:{Alfa:{c:'Spill'},Skjult:{c:'Ikke mål'}},days:{'2026-12-31':dag({Alfa:75,Skjult:15}),'2027-01-01':dag({Alfa:30,Skjult:15})}},sone,'2027-01-01T00:31Z');
  const tekst=()=>p.locator('.row',{has:p.locator('#tidsform')}).locator('p').textContent();
  ok('lokal dag ved årsskiftet '+sone,await tekst()==='Today: '+tid,await tekst());
  await p.fill('#idq','How time is written');
  ok('samme tall i søket '+sone,await tekst()==='Today: '+tid,await tekst());
  await p.context().close()
 }
 {const p=await apne('Look',{morkt:{paa:true,fra:'20:00',til:'07:00'}},'Europe/Oslo','2026-12-31T23:20Z');
  const tema=()=>p.evaluate(()=>document.documentElement.dataset.theme);
  ok('etter midnatt er kveldsvalget på',await tema()==='dark');
  await p.tast('[data-do=ylapne]');
  for(const v of ['light','dark']){
   await p.tast('[data-do=ylsett][data-id="theme|'+v+'"]');await p.tast('[data-do=ylbruk]');
   ok('Use it tar i bruk '+v+' samme kveld',await tema()===v,await tema())
  }
  await p.tast('[data-do=ylut]');await p.selectOption('#tidsform','m');await p.tast('#undo');
  ok('Undo lar senere tidsformat stå',await tema()==='light'&&await p.inputValue('#tidsform')==='m');
  await p.context().close()}
 {const days={},apps={};for(let i=0;i<1000;i++){const n='Program '+i;apps[n]={c:'Annet'};days[new Date(Date.UTC(2022,0,1+Math.floor(i*1.819),12)).toISOString().slice(0,10)]=dag({[n]:30})}
  const p=await apne('General',{days,apps});
  const ms=await p.evaluate(()=>{const t=__ekteTid();document.querySelector('.idl [data-id=Tracking]').click();void document.querySelector('.idd').offsetHeight;return __ekteTid()-t});
  console.log('Settings, fem år og tusen programmer',Math.round(ms),'ms');
  await p.tast('.idd [data-id="Own limit for each program"]');
  ok('programvelgeren viser inntil førti nyere programmer',await p.locator('#btny option:not([hidden])').count()===40);
  await p.context().close()}
 ok('ingen sidefeil',!errs.length,errs);console.log(pass,'ok',fail,'feil');if(fail)process.exitCode=1
}finally{await b.close()}
`)(require,__dirname).catch(e=>{console.error(e);process.exitCode=1});
