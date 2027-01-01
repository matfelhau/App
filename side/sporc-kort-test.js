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
 const n='Alfa <& 🎲',navn='constructor',kort='.ks [data-do=kort]',s=Date.parse('2026-12-31T22:30Z');
 const data={apps:{[n]:{c:'Spill'},Borte:{c:'Spill'},[navn]:{c:'Video'}},skjulte:['Borte'],days:{'2026-12-31':dag({[n]:30,Borte:300,[navn]:660}),'2027-01-01':dag({[n]:45})},sess:[{n,s,e:s+75*60000,m:75}]};
 const p=await apne('samlekort',data,'Europe/Oslo','2027-01-01T01:00Z');
 await p.evaluate(()=>{window.__tekst=[];const c=CanvasRenderingContext2D.prototype,f=c.fillText;c.fillText=function(...a){__tekst.push(String(a[0]));return f.apply(this,a)}});
 await p.tast('[data-do=krlagre]');
 const [L,bilde]=await p.evaluate(()=>[__tekst,(__F['bilde:Cards 2027']||'').startsWith('data:image/png;base64,')]);
 ok('PNG inneholder bare årets del av økten og riktig navn',bilde&&L.includes(n)&&L.filter(v=>v==='45 min').length===2&&!L.includes('Borte'),L);
 ok('ett spill, program og skjult spill utelatt',await p.locator(kort).count()===1);
 await p.tast(kort);await p.tast('[data-do=kvfane][data-id=tall]');const t=await p.innerText('#view');
 ok('samme tid, antall og lengste i tallene',t.includes('Hours played\n45 min')&&t.includes('Sessions\n1')&&t.includes('Longest session\n45 min'),t);
 const m=await p.locator('canvas[aria-label*="January"]').first().getAttribute('aria-label');
 ok('månedskortet leser også opp minuttene',m.includes('45 min played'),m);
 await p.tast('[data-do=kstlukk]');await p.clock.runFor(5200);ok('fokus tilbake på kortet',await p.locator(kort).evaluate(e=>e===document.activeElement));
 await p.gaa('progkort');await p.tast('[data-do=vmapne][data-id=serie]');await p.tast('[data-do=serie][data-id="2026"]');const q=await p.innerText('#view');ok('programmet constructor får et eget kort',await p.locator('.kpg canvas[aria-label^="constructor, Bronze"]').count()===1,q);
 await p.context().close();
 {const p=await apne('samlekort');ok('ingen kort uten økter',!await p.locator(kort).count());await p.context().close()}
 {const days={},sess=[],navn='Beta <& 🎲'+'x'.repeat(160);
  for(let i=0;i<1826;i++){
   days[dato(i)]=dag({});
   if(i<1000){const s=Date.parse(dato(i)+'T15:00Z'),k=i%2?n:navn;days[dato(i)].a[k]=60;sess.unshift({s,e:s+36e5,n:k,m:60})}
  }
  const p=await apne('samlekort',{days,sess,apps:{[n]:{c:'Spill'},[navn]:{c:'Spill'}},korden:[n,navn]});
  const L=()=>p.locator(kort).evaluateAll(K=>K.map(e=>e.dataset.id));
  ok('begge spill, også svært langt navn',(await L()).join()===[n,navn].join());
  await p.tast(kort,'Alt+ArrowRight');ok('tastaturet flytter kortet og følger det',(await L())[1]===n&&await p.locator(kort+':focus').getAttribute('data-id')===n);
  await p.dobbelt('[data-do=krsort][data-id=mest]');await p.tast('#undo');
  ok('Angre flytting etter dobbelt sortering',(await L()).join()===[n,navn].join()&&await p.locator('[data-do=krsort][data-id=mest][aria-pressed=true]').count()===1);
  console.log('Cards fem år og tusen økter',await p.ms('[data-do=krsort][data-id=mest]'),'ms');
  await p.context().close()
 }
 ok('ingen sidefeil',!errs.length,errs);console.log(pass,'ok',fail,'feil');if(fail)process.exitCode=1
}finally{await b.close()}
`)(require,__dirname).catch(e=>{console.error(e);process.exitCode=1});
