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
 const n='Genshin Impact',kj=(id,d,b)=>({id,n,d,b,p:'Card C',t:'kort',k:'selv'});
 for(const sone of ['Europe/Oslo','America/New_York']){
  const data={apps:{[n]:{c:'Spill'}},gacha:[{n,lagt:true}],days:{'2026-12-31':dag({[n]:75}),'2027-01-01':dag({[n]:17})},penger:{val:'kr',kj:[kj('a','2026-12-31',59),kj('b','2027-01-01',79)],ab:[]}};
  const p=await apne('spending',data,sone,'2027-01-01T00:31:00Z');
  const a=[await require('./testhjelp.js').pengetall(p,0),await require('./testhjelp.js').pengetall(p,1)],sp=await p.innerText('#view');await p.gaa('gacha');const g=await p.innerText('#view');
  const ny=sone==='Europe/Oslo',kr=ny?'79 kr':'59 kr',tid=ny?'17 min':'1 h 15 min',til=ny?'28 Feb':'29 Jan',
   // Søylen for måneden etter den lokale datoen, og summen over grafen.
   sum=ny?'138 kr':'59 kr';
  // Spending åpner på de siste tolv månedene, så tiden der er begge dagene. Gacha viser bare måneden.
  ok('samme månedsbeløp og spilletid '+sone,a[0].includes(ny?'January':'December')&&a[0].includes(kr)&&a[1].endsWith(sum)&&g.endsWith(tid+' played')&&g.includes(kr),[a,g]);
  ok('bare kjøp til og med lokal dato forlenger kortet '+sone,sp.includes('runs out\n'+til)&&g.includes('Runs out '+til),g);
  await p.fill('#q','Genshin');await p.clock.runFor(300);
  ok('beløpet står ikke i søket',!(await p.textContent('#sf')).includes(kr));
  await p.context().close()
 }
 ok('ingen sidefeil',!errs.length,errs);console.log(pass,'ok',fail,'feil');if(fail)process.exitCode=1
}finally{await b.close()}
`)(require,__dirname).catch(e=>{console.error(e);process.exitCode=1});
