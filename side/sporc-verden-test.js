// World. Fiktive dager og spill i egen nettleserprofil. Kjør etter build.py.
const {start}=require('./testhjelp.js'),Async=Object.getPrototypeOf(async()=>{}).constructor;
new Async('require','__dirname',start()+String.raw`
try{
 const dato=i=>new Date(Date.UTC(2026,11,26-i,12)).toISOString().slice(0,10),dag=(mus,a={})=>({a,mus,h:Array(24).fill(0),ai:[]});
 const side=async(days,verden={},sone='Europe/Oslo')=>{
   const apps=Object.fromEntries(Object.values(days).flatMap(d=>Object.keys(d.a).map(n=>[n,{c:'Spill'}])));
   const data={v:1,days,sess:[],apps,links:[],hide:[],skjulte:['Skjult'],imported:true,norge:{verden:{fra:dato(0),vist:59,...verden}}};
   const p=await mk(1400,940,{__own:1,'auto:':'1','synlig:':'2',[D]:JSON.stringify(data)},{timezoneId:sone});
   p.setDefaultTimeout(5000);await p.evaluate(()=>location.hash='challenges');await p.clock.runFor(200);
   // Kartet glir til målet når du zoomer eller går hjem, så der ventes det til det står.
   p.kn=async(s,k='Enter',ms=150)=>{await p.locator(s).first().press(k);await p.clock.runFor(ms)};
   await p.kn('[data-do=fane][data-id=norge]');return p
 };
 const km=p=>p.textContent('.vewb b').then(t=>Number(t.replace(/\D/g,''))),passknapp='[data-do=vepass]',kart='#vekart';
 const ant=async(p,n)=>{const v=n+' of 59 places';ok(v+' på kart og pass',await p.textContent('.vewb em')===v&&await p.textContent('.vewpas header span')===v&&await p.locator('.vews figure:not(.tom)').count()===n)};
 {const p=await side({});ok('uten data',await km(p)===0);await ant(p,0);await p.context().close()}
 {const p=await side({[dato(0)]:dag(30,{Alfa:500})});ok('seks timer og tre kilometer med mus',await km(p)===363,await km(p));await ant(p,1);await p.context().close()}
 for(const sone of ['Europe/Oslo','America/New_York']){
   const n='Test <&🎮'+'x'.repeat(95),p=await side({'2025-12-31':dag(19010),'2026-01-01':dag(5000,{[n]:19,Skjult:300})},{fra:'2025-12-31'},sone);
   await ant(p,2);const t=await p.textContent('.vewr'),hint=await p.locator('.vews figure').first().getAttribute('data-tip');
   ok('ankomst og stempel ved nyttår '+sone,await km(p)===2420&&t.includes('Rovaniemi'+n+'1 Jan')&&hint.includes('Finland, Rovaniemi, 1 Jan, '+n)&&!hint.includes('Skjult'),[await km(p),t,hint]);
   await p.kn('#velinje','Home');await ant(p,1);ok('spol tilbake til North Cape',await km(p)===1901&&await p.textContent('.vewx small')==='519 km left'&&await p.textContent('.velinje span')==='31 Dec 2025');
   await p.kn('[data-do=veidag]');ok('Today setter fokus tilbake på tidslinjen',await km(p)===2420&&await p.evaluate(()=>document.activeElement.id==='velinje'));
   // Mål posisjonen til reisemerket, uavhengig av kantutjevning og når skriften lastes.
   const sted=()=>p.locator('.vewp').evaluate(e=>[e.style.left,e.style.top].join());const a=await sted();
   for(const k of ['ArrowRight','ArrowLeft','ArrowUp','ArrowDown']){
     await p.kn(kart,k);ok(k+' flytter globusen',(await sted())!==a);await p.kn(kart,'Home',1500);ok('Home setter globusen tilbake',(await sted())===a)
   }
   await p.kn(kart,'+');ok('tastaturzoom',(await sted())!==a);await p.kn('[data-do=vezoom][data-id="0"]','Enter',1500);ok('tilbake til ruten',(await sted())===a);
   await p.context().close()
 }
 {const days={};for(let i=1825;i>=0;i--)days[dato(i)]=dag(i<1000?30:0);
   const p=await side(days,{fra:dato(1825)});ok('tusen reisedager',await km(p)===3000&&await p.getAttribute('#velinje','max')==='999');
   await p.locator(passknapp).dblclick();await p.clock.runFor(150);ok('dobbelttrykk på passet',await p.getAttribute(passknapp,'aria-expanded')==='false');
   await p.kn(passknapp);ok('alle 59 stempelplassene',await p.locator('.vews figure').count()===59);
   await p.clock.runFor(5200);ok('fokus ved ny tegning',await p.locator(passknapp).evaluate(e=>document.activeElement===e));
   const t=await p.evaluate(s=>{const a=__ekteTid();for(let i=0;i<4;i++){document.querySelector(s).click();void document.querySelector('#view').offsetHeight}return (__ekteTid()-a)/4},passknapp);
   console.log('World, fem år, ms per tegning med oppsett',Math.round(t));await p.context().close()
 }
 try{const p=await side({[dato(0)]:dag(30,{constructor:500})});ok('seks timer og tre kilometer med mus, constructor',await km(p)===363,await km(p));await ant(p,1);await p.context().close()}
 catch(e){ok('åpne World med constructor',false,e.message.split('\n')[0])}
 ok('ingen sidefeil',!errs.length,errs);console.log(pass,'ok',fail,'feil');if(fail)process.exitCode=1
}finally{await b.close()}
`)(require,__dirname).catch(e=>{console.error(e);process.exitCode=1});
