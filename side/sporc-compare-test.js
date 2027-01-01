// Spor C. Samme tall i Compare, grafene og søket. Kjør etter build.py.
const hjelp=require('./testhjelp.js'),Async=Object.getPrototypeOf(async()=>{}).constructor;
new Async('require','__dirname',hjelp.start()+String.raw`
try{
 const side=async(dager,o={},sone='Europe/Oslo',tid)=>{
  const days=Object.fromEntries(Object.entries(dager).map(([k,a])=>[k,{a,h:Array(24).fill(0),ai:[]}]));
  const apps=Object.fromEntries(Object.values(dager).flatMap(a=>Object.keys(a).map(n=>[n,{c:'Spill'}])));
  const p=await mk(1400,990,{__own:1,'auto:':'1','synlig:':'2',[D]:JSON.stringify({v:1,imported:true,apps,days,sess:[],links:[],hide:[],...o})},{timezoneId:sone});
  p.setDefaultTimeout(3500);
  if(tid)await p.clock.fastForward(Date.parse(tid)-await p.evaluate(()=>Date.now()));
  await p.evaluate(()=>location.hash='to');await p.clock.runFor(250);
  p.tast=async(s,k='Enter')=>{await p.locator(s).first().press(k);await p.clock.runFor(200)};
  p.t=s=>p.textContent(s);p.hint=()=>p.locator('.cml .col').last().getAttribute('data-tip');
  return p
 };
 const total='[data-hva=peri][data-id=alt]';
 {const p=await side({'2026-12-01':{Alfa:60,Beta:120},'2026-12-26':{Alfa:15,Beta:15}},{foer:{Alfa:180}});
  await p.tast(total);const h=await p.t('.cmh'),t=await p.t('.cnn'),k=await p.t('.tok'),l=await p.hint();
  ok('tid fra før teller både i Total og i overskriften',h.includes('Alfa is 2 h ahead')&&t.includes('2 h aheadAlfa leads Beta'),[h,t]);
  ok('samme total i kort og graf',k.includes('4 h 15 min2 h 15 min')&&l.includes('Alfa\t4 h 15 min')&&l.includes('Beta\t2 h 15 min'),[k,l]);
  await p.fill('#q','alfa vs beta');await p.clock.runFor(200);const s=await p.t('.tsk');
  ok('samme total i søket',s.includes('4 h 15 minIn total2 h 15 min'),s);await p.close()}
 {const p=await side({'2026-12-24':{Alfa:60.2,Beta:59.8},'2026-12-26':{Alfa:60,Beta:60}});
  const h=await p.t('.cmh'),l=await p.hint();ok('forskjellen regnes fra samme viste minutter i hint og tittel',h.includes('1 min ahead')&&l.includes('Alfa ahead by\t1 min'),[h,l]);await p.close()}
 for(const d of [{},{'2026-12-26':{Alfa:120}}]){
  const p=await side(d);ok('tomt eller ett spill', (await p.t('#view')).includes('Two games are needed'));await p.close()}
 {const n='Delta <& 🎲 '+'z'.repeat(200),p=await side({'2026-12-26':{constructor:125,[n]:85,Gamma:20,Hidden:180}},{skjulte:['Hidden']});
  const h=await p.t('.cmh');ok('lange navn, spesialtegn, constructor og skjult spill',h.includes('constructor')&&h.includes(n)&&!h.includes('Hidden')&&h.includes('40 min'),h);
  await p.selectOption('#tosny','Gamma');await p.clock.runFor(200);await p.tast('#cmdiff','Space');
  const r=await p.t('.cmtb tbody tr');ok('tre spill, forskjell fra første og fokus etter ny tegning',r.includes('2 h 5 min−40 min−1 h 45 min')&&await p.locator('#cmdiff:focus').count()===1,r);await p.close()}
 for(const [sone,mnd] of [['Europe/Oslo','2027-01'],['America/New_York','2026-12']]){
  const dager={'2026-11-01':{Alfa:10,Beta:20},'2026-12-01':{Alfa:60,Beta:30},'2026-12-31':{Alfa:15,Beta:10}};
  if(mnd==='2027-01')dager['2027-01-01']={Alfa:25,Beta:5};
  const p=await side(dager,{},sone,'2026-12-31T23:30Z');
  await p.tast('[data-do=cmvis][data-id=mnd]');const kort=await p.locator('.tok').first().locator('b').allTextContents(),graf=await p.locator('.cmmd .lg2 b').allTextContents();
  ok('lokalt månedsskifte og summer i '+sone,await p.inputValue('#cmm1')===mnd&&kort.join()===graf.join()&&kort.join()===(mnd==='2027-01'?'30 min,1 h 30 min':'1 h 55 min,30 min'),[kort,graf]);await p.close()}
 {const p=await side({'2026-12-01':{Alfa:60,Beta:30},'2026-12-26':{Alfa:30,Beta:20}});
  await p.tast('#cmskb');await p.locator('#smeny button',{hasText:/^Save /}).first().press('Enter');await p.clock.runFor(200);
  await p.locator(total).dblclick();await p.clock.runFor(200);
  await p.tast('#undo');await p.tast('#cmskb');ok('Angre etter dobbelttrykk beholder perioden og fjerner lagret par',await p.locator(total+'[aria-pressed=true]').count()===1&&await p.locator('#smeny button',{hasText:/^Save /}).count()===1);await p.close()}
 {const p=await side({'2026-12-26':{Alfa:60,Beta:30}});
  for(let i=0;i<5;i++){await p.evaluate(()=>__send({k:'t',n:'alfa',p:'',d:'Alfa',t:'',i:0}));await p.clock.runFor(5000)}
  const t=await p.t('.cmh');ok('pågående økt, rett spill leder',t.includes('Alfa is running')&&t.includes('ahead of Beta'),t);await p.close()}
 {const dager={},sess=[];for(let i=0;i<1000;i++){const s=Date.UTC(2022,0,1+Math.floor(i*1.819),11),n=i%2?'Alfa':'Beta';dager[new Date(s).toISOString().slice(0,10)]={[n]:60};sess.push({n,s,e:s+36e5,m:60})}
  const p=await side(dager,{sess});const ms=await p.evaluate(()=>{const t=__ekteTid();document.querySelector('[data-do=tog][data-id=alt]').click();document.querySelector('#view').getBoundingClientRect();return __ekteTid()-t});
  console.log('Compare, fem år og tusen økter',Math.round(ms),'ms');
  const v=await p.t('.tok'),h=await p.hint();ok('500 timer per spill på kort og i hint',v.includes('500 h500 h')&&(h.match(/500 h/g)||[]).length===2,[v,h]);await p.close()}
 ok('ingen sidefeil',!errs.length,errs);console.log(pass,'ok',fail,'feil');process.exitCode=fail?1:0
}finally{await b.close()}`)(require,__dirname).catch(e=>{console.error(e);process.exit(1)});
