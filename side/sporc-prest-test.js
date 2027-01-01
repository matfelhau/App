// Spor C. Bare oppdiktede, lokalt lagrede Steam-svar. Kjør etter build.py.
const hjelp=require('./testhjelp.js'),Async=Object.getPrototypeOf(async()=>{}).constructor;
new Async('require','__dirname',hjelp.start()+'\n'+new Function('return`'+hjelp.hode()+'`')()+String.raw`
try{
 const tid=Date.parse('2026-12-26T17:00Z'),spill=g=>({t:tid,st:tid,p:[['a',tid/1000-3600]],s:[['a','First Steps','Walk',0,''],['b','Silent Winter','Walk again',0,''],['c','Secret Gold','Never seen',1,'']],n:[],tall:[],h:[],...g});
 const side=async(g={},x={},sone='Europe/Oslo',dato)=>{
  const f={'steamauto:':'1',[MAPPE+'/prestasjoner.json']:JSON.stringify({spill:{892970:spill(g),1145350:spill({s:[['a','Forbidden place','',0,'']]})}})};
  const p=await mk(1400,990,seed({skjulte:['Hades II'],...x},f),{timezoneId:sone});
  p.setDefaultTimeout(3500);if(dato)await p.clock.setFixedTime(new Date(dato));
  await p.evaluate(l=>__send({k:'b',l}),SPILL);await p.clock.runFor(350);
  p.t=s=>p.textContent(s);p.til=async h=>{await p.evaluate(h=>location.hash=h,h);await p.clock.runFor(250)};
  p.tast=async(s,k='Enter')=>{await p.locator(s).first().press(k);await p.clock.runFor(200)};
  p.fane=k=>p.tast('[data-do=pqfane][data-id='+k+']');
  p.aar=async()=>{await p.til('spill');await p.tast('[data-do=sfane][data-id=tid]');await p.tast('[data-do=pqaar]')};
  p.sok=async s=>{await p.fill('#q',s);await p.clock.runFor(200);return p.t('#hits')};
  return p
 };
 {const p=await side();await p.til('spill/Valheim');await p.tast('.sgfa [data-id=prest]');await p.tast('[data-do=prdel][data-id=igjen]');
  const r=await p.t('.prl');ok('gjenstående prestasjon uten ikon har navn på spillsiden',r.includes('Silent Winter')&&!r.includes('Secret Gold'),r);
  await p.til('oversikt');const h=await p.sok('silent winter');ok('samme navn i søket uten ikon',h.includes('Silent Winter')&&h.includes('not yet'),h);
  ok('ingen skjulte treff',!(await p.sok('secret gold')).includes('Secret Gold')&&!(await p.sok('forbidden place')).includes('Forbidden place'));await p.close()}
 {const p=await side({n:[['constructor','Roads built']],tall:[['constructor',42]],h:[[tid-864e5,{constructor:32}]]});
  await p.til('spill/Valheim');await p.tast('.sgfa [data-id=prest]');
  const t=await p.t('#view');ok('constructor gir 42 og endring på 10',t.includes('Roads built4210 more than last time'),errs);await p.close()}
 {const p=await side({p:[]});await p.aar();ok('ingen opplåste', (await p.t('#view')).includes('No achievements in 2026'));await p.close()}
 {const p=await apne({},{'steamnokkel:':'1','steamauto:':''});await p.til('spill/Valheim');const f='.sgfa [data-id=prest]';
  await p.trykk(f);await p.trykk('[data-do=prnei]');ok('No thanks skjuler fanen',!await p.locator(f).count());
  await p.til('spill/Hades%20II');await p.trykk('#undo');ok('Angre etter spillbytte henter fanen tilbake',await p.locator(f).count()===1);await p.close()}
 {const p=await side({t:tid-3*864e5});await p.evaluate(()=>window.__les=[]);
  for(let i=0;i<5;i++){await p.evaluate(v=>__send({k:'t',n:'valheim',p:v,d:'Valheim',t:'',i:0}),V);await p.clock.runFor(5000)}
  await p.til('spill/Valheim');await p.tast('.sgfa [data-id=prest]');ok('lagret antall uten henting under spill',(await p.t('#view')).includes('1 of 3 achievements')&&!await p.evaluate(()=>__les.some(k=>k.startsWith('steampr:'))));await p.close()}
 for(const [sone,aar,maaned,kl] of [['Europe/Oslo','2027','01','00:30'],['America/New_York','2026','12','18:30']]){
  const navn='Sky <& 🎲 '+'a'.repeat(180),sek=Date.parse('2026-12-31T23:30Z')/1000;
  const p=await side({p:[['a',sek],['a',sek]],s:[['a',navn,'',0,''],['a','Duplicate','',0,'']]},{},sone,'2027-01-01T00:00Z');
  await p.aar();const m='[data-do=pqmnd][data-id="'+aar+'-'+maaned+'"]',v=await p.t('#view');
  ok('teller én gang i rett år, '+sone,v.includes('Unlocked in '+aar+'1')&&!v.includes('Forbidden place'),v.slice(0,160));
  await p.locator(m).dblclick();await p.clock.runFor(200);ok('to raske trykk lukker måneden igjen',!await p.locator('.pqd').count());
  await p.tast(m);const l=await p.t('.pqd');ok('riktig tid ved nyttår og fokus etter ny tegning',l.includes(navn)&&l.includes(kl)&&await p.locator(m+':focus').count()===1,l);
  await p.fane('vegg');const k='.pqfelt button',t=await p.getAttribute(k,'data-tip');
  ok('samme tall og navn på veggen og i hint',await p.locator(k).count()===1&&t.includes(navn)&&(await p.t('.pqrad')).includes('All 1'),t);
  await p.tast(k);ok('samme navn og år i boksen',(await p.t('.pqbh')).includes(navn)&&(await p.t('.pqbh')).includes(aar));await p.close()}
 {const s=[],p=[],days={},sess=[];
  for(let i=0;i<1000;i++){const kl=Date.UTC(2022,0,1+Math.floor(i*1.819),11),id='Probe'+i;s.push([id,'Prize '+i,'',0,'']);p.push([id,kl/1000]);days[new Date(kl).toISOString().slice(0,10)]=dg({Valheim:60});sess.push({n:'Valheim',s:kl-18e5,e:kl+18e5,m:60})}
  const q=await side({s,p},{days,sess});await q.aar();
  const ms=await q.evaluate(()=>{const t=__ekteTid();document.querySelector('[data-do=pqfane][data-id=vegg]').click();document.querySelector('#view').getBoundingClientRect();return __ekteTid()-t});
  console.log('Wall, fem år og tusen prestasjoner',Math.round(ms),'ms');
  ok('300 ruter og lenke til de siste 700',await q.locator('.pqfelt button').count()===300&&await q.t('.pqrest')==='+700');
  await q.tast('.pqfelt button','ArrowRight');ok('pil flytter fokus',await q.locator('.pqfelt button:nth-child(2):focus').count()===1);
  await q.til('spill/Valheim');
  const [ant,tid]=await q.evaluate(()=>{
   const M=window.Map;let n=0;
   try{window.Map=class extends M{constructor(a){super(a);if(a?.length===1000&&a[0]?.[0]==='Probe0'&&a[0].length===2)n++}};
    const t=__ekteTid();document.querySelector('.sgfa [data-id=prest]').click();document.querySelector('#view').getBoundingClientRect();return[n,__ekteTid()-t]
   }finally{window.Map=M}
  });
  console.log('Spillside, tusen prestasjoner',Math.round(tid),'ms,',ant,'oppslagstabeller');
  ok('ikke én oppslagstabell per prestasjon',ant<100,ant);
  ok('reisen og veggen har alle tusen',(await q.t('#view')).includes('1,000 of 1,000 achievements'));
  await q.close()}
 ok('ingen sidefeil',!errs.length,errs);console.log(pass,'ok',fail,'feil');process.exitCode=fail?1:0
}finally{await b.close()}`)(require,__dirname).catch(e=>{console.error(e);process.exit(1)});
