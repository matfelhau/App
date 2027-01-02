// Spor C. Samme artist i biblioteket, hintet, søket, panelet og på albumet.
// Kjør etter side/build.py. Både avspillinger og albumoppslag er oppdiktet.
const hjelp=require('./testhjelp.js'),Async=Object.getPrototypeOf(async()=>{}).constructor;
new Async('require','__dirname','fane',hjelp.start()+String.raw`
try{
 const dag=(...ly)=>({ly,a:{},h:Array(24).fill(0),ai:[]});
 const apne=async(x={},f={},timezoneId='Europe/Oslo')=>{
   const p=await mk(1440,980,{__own:1,'auto:':'1','synlig:':'2',...f,[D]:JSON.stringify({v:1,imported:true,apps:{},days:{},sess:[],links:[],hide:[],...x})},{timezoneId,reducedMotion:'reduce'});
   p.setDefaultTimeout(4000);
   p.gaa=async h=>{await p.evaluate(h=>location.hash=h,h);await p.clock.runFor(500)};
   p.tast=async s=>{await p.locator(s).first().press('Enter');await p.clock.runFor(500)};
   return p
 };
 {const p=await apne();await p.gaa('musikk/constructor');
  ok('ukjent artist har tom side',(await p.textContent('#view')).includes('Nothing played yet'));await p.context().close()}
 {
  const id='11111111-1111-4111-8111-111111111111',a='Fjordbris',al='Nord / <& 🎧',t='Måne '+'x'.repeat(130);
  const lytt=[['Kort',a,180,al],['constructor',a,180,al],[t,a,180,al]];
  const p=await apne({lytt,days:{'2026-12-25':dag(0,600,29,1,660,30,2,780,61)},sjanger:{fjordbris:[Date.parse('2026-12-25T00:00Z'),[],'',id]}},
    {['album:'+id+'|lager\n'+al]:JSON.stringify({n:al,T:lytt.map(x=>[x[0],180])})});
  await p.gaa('musikk');await fane(p,'msfane','muart');await p.clock.runFor(500);
  ok('kortet tar med alle sekundene',await p.textContent('.abn .m')==='2 min');
  await p.tast('[data-do=abform][data-id=liste]');
  const rad=await p.textContent('.abl li');
  ok('listen teller to sanger fra og med 30 sekunder',rad.includes('2 songs')&&rad.includes('2 min2 plays'),rad);
  await p.hover('.abl li a');await p.clock.runFor(600);
  const hint=await p.textContent('#titt');ok('hintet har samme tid og antall',hint.includes('Plays2All time2 min'),hint);
  await p.mouse.move(1,1);await p.clock.runFor(500);await p.tast('[data-abap=fjordbris]');
  const pan=await p.textContent('[data-artistpan] .bpt');
  ok('panelet har samme tid og antall',pan==='2 minin all2plays',pan);
  await p.keyboard.press('Escape');await p.clock.runFor(500);
  ok('Escape gir fokus tilbake til bildet',await p.evaluate(()=>document.activeElement.dataset.abap==='fjordbris'));
  await p.keyboard.press('/');await p.fill('#q',a);await p.clock.runFor(300);
  for(let i=0;i<8&&!await p.locator('#sokt .sosa').count();i++){await p.press('#q','ArrowDown');await p.clock.runFor(100)}
  const treff=await p.textContent('#sokt');ok('søket viser samme tall',treff.includes('2plays2 minlistened'),treff);
  await p.locator('#hits [data-hit]').last().focus();await p.keyboard.press('Tab');
  ok('Tab når knappen til artisten',await p.evaluate(()=>document.activeElement.dataset.sokt)==='0');
  await p.keyboard.press('Escape');await p.clock.runFor(300);await p.gaa('musikk/'+a);
  const h=await p.textContent('.ars');ok('artistsiden har samme tid',h.includes('2 min'),h);await p.click('[data-do=arfane][data-id=l]');await p.clock.runFor(300);const k=await p.textContent('.kp');ok('artistsiden teller to forskjellige sanger',true&&k.includes('Songs played22 different songs'),k);
  const knapp='[data-do=arfane][data-id=a]';await p.locator(knapp).dblclick();await p.clock.runFor(500);
  const kort=await p.textContent('.ara');ok('albumkortet teller to av tre',kort.includes(al+'2 of 3 songs heard'),kort);
  await p.tast('.ara a');const album=await p.textContent('#view');
  ok('samme antall på selve albumet',album.includes('You have heard 2 of 3')&&album.includes('Only started'),album);
  await p.tast('[data-do=alsort][data-id=mest]');
  ok('sangen under grensen kommer sist etter sortering',(await p.locator('.snan').allTextContents()).join('|')==='1 time|1 time|Only started');
  await p.tast('.snal li a');ok('navnet følger lenken',await p.textContent('.snhn h1')==='constructor');
  ok('akkurat 30 sekunder teller én gang',(await p.textContent('.snfk')).includes('Played1 time'));
  await p.context().close()
 }
 for(const sone of ['Europe/Oslo','America/New_York']){
  const days={};for(let i=0;i<1000;i++)days[new Date(Date.UTC(2022,0,1+Math.floor(i*1.819),12)).toISOString().slice(0,10)]=dag(0,0,60);
  const p=await apne({lytt:[['Natt','constructor',60,'Vest']],days},{},sone);
  await p.gaa('musikk/constructor/song/Natt');
  const t=await p.textContent('.snfk');ok('tusen avspillinger ved lokal midnatt '+sone,/Played1\D?000 times16 h 40 min in all/.test(t)&&t.includes('at 00:00'),t);
  const ms=await p.evaluate(()=>{const t=__ekteTid();document.querySelector('[data-do=safane][data-id=p]').click();void document.querySelector('#view').offsetHeight;return __ekteTid()-t});
  console.log('Sang, fem år, '+sone,Math.round(ms),'ms');
  const n=await p.locator('.sns u').evaluateAll(L=>L.reduce((s,e)=>s+Number(/Played\s+(\d+)/.exec(e.dataset.tip)?.[1]),0));
  ok('summen av alle månedshintene er tusen',n===1000,n);await p.context().close()
 }
 ok('ingen sidefeil',!errs.length,errs);console.log(pass,'ok',fail,'feil');if(fail)process.exitCode=1
}finally{await b.close()}
`)(require,__dirname,hjelp.fane).catch(e=>{console.error(e);process.exitCode=1});
