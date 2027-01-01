// Library, hyller og sidepanel. Test med den samme lokale målingen i to tidssoner.
const hjelp=require('./testhjelp.js'),Async=Object.getPrototypeOf(async()=>{}).constructor;
new Async('require','__dirname',hjelp.start()+String.raw`
try{
 const dag=a=>({a,h:Array(24).fill(0),ai:[]}),navn='Alfa <& 🎲',lang='Beta '+'x'.repeat(260),rad='.bib .blr[data-spill]',valg='[data-do=bform][data-id=liste]';
 for(const [sone,min] of [['Europe/Oslo',90],['America/New_York',60]]){
  const t=Date.parse('2026-12-31T22:00Z'),data={v:1,imported:true,apps:{[navn]:{c:'Spill'},[lang]:{c:'Spill'},Borte:{c:'Spill'}},skjulte:['borte'],days:{'2026-12-31':dag({[navn]:60,Borte:500}),'2027-01-01':dag({[navn]:30})},sess:[{n:navn,s:t,e:t+3600000,m:60}],links:[],hide:[],hyller:[{id:'a',n:'Hylle <& 🎲',s:['alfa','borte']}]};
  const p=await mk(1400,950,{__own:1,'auto:':'1','synlig:':'2',[D]:JSON.stringify(data)},{timezoneId:sone});
  p.setDefaultTimeout(3000);
  await p.clock.fastForward(Date.parse('2027-01-01T00:31Z')-await p.evaluate(()=>Date.now()));
  await p.evaluate(()=>location.hash='spill');await p.clock.runFor(300);
  const tast=async(s,k='Enter')=>{await p.locator(s).first().press(k);await p.clock.runFor(250)};
  await tast('[data-do=sfane][data-id=bib]');
  const tid=min===90?'1 h 30 min':'1 h';
  ok('kort og hylle uten skjult spill '+sone,await p.locator('.bib .spk').count()===1&&(await p.innerText('.bib')).includes(tid)&&!(await p.innerText('.bib')).includes('Borte'));
  await tast(valg);
  ok('liste med samme tid og riktig navn',await p.locator(rad).count()===1&&(await p.textContent(rad)).startsWith(navn+tid));
  await p.clock.runFor(5100);ok('fokus etter tegning',await p.locator(valg).evaluate(e=>e===document.activeElement));
  await p.locator(rad).first().press('Enter');await p.clock.runFor(1500);
  ok('Enter på raden åpner sidepanelet',await p.locator('.bpt').count()===1);

  ok('panel og siste sju dager',JSON.stringify(await p.locator('.bpt b').allTextContents())===JSON.stringify([tid,tid]),await p.locator('.bpt b').allTextContents());
  await p.evaluate(()=>location.hash='hylle/a');await p.clock.runFor(300);
  ok('hylla teller spillet én gang',await p.textContent('.hst strong')===tid&&await p.locator(rad).count()===1);
  ok('år og måned følger lokal midnatt',(await p.innerText('#view')).includes(min===90?'30 min in 2027':'1 h in 2026'));
  await tast('[data-do=hyendre]');await p.fill('#hyn','Ny <& 🎲');await tast('#hyk');await tast('[data-do=bksort][data-id=mest]');await tast('#undo');
  ok('Undo etter sortering',(await p.innerText('#view')).includes(navn)&&await p.locator('[data-id=mest]').getAttribute('aria-pressed')==='true'&&(await p.innerText('body')).includes('Hylle <& 🎲'));
  await p.context().close()
 }
 for(const ant of [0,1000]){
  const apps={},days={},sess=[],gamle=Date.UTC(2021,11,27,12);
  for(let i=0;i<ant;i++)apps[i?'Test '+i:lang]={c:'Spill'};
  if(ant)for(let i=0;i<1826;i++){
   const s=gamle+i*86400000,n=i%ant?'Test '+i%ant:lang;
   days[new Date(s).toISOString().slice(0,10)]=dag({[n]:60});sess.push({n,s,e:s+36e5,m:60})
  }
  const p=await mk(1400,950,{__own:1,'auto:':'1','synlig:':'2',[D]:JSON.stringify({v:1,days,sess,apps,links:[],hide:[],imported:true})});
  await p.evaluate(()=>location.hash='spill');await p.clock.runFor(300);
  await p.locator('[data-do=sfane][data-id=bib]').press('Enter');await p.clock.runFor(300);
  if(ant){
   const ms=await p.evaluate(s=>{const t=__ekteTid();document.querySelector(s).click();void document.querySelector('#view').offsetHeight;return __ekteTid()-t},valg);
   console.log('Library fem år, liste med oppsett',Math.round(ms),'ms');
   ok('tusen rader',await p.locator(rad).count()===1000,await p.locator(rad).count());
   await p.fill('#bsok','Beta');await p.clock.runFor(400);ok('ett langt navn i søk',await p.locator(rad).count()===1&&(await p.textContent(rad)).includes(lang));
   await p.fill('#bsok','');await p.clock.runFor(300);
   for(const k of ['kort','vegg','aar','liste']){
    const s='[data-do=bform][data-id='+k+']';await p.locator(s).dblclick();await p.clock.runFor(300);ok('dobbelttrykk '+k,await p.getAttribute(s,'aria-pressed')==='true')
   }
  }else ok('tomt bibliotek',await p.locator('.bib').count()===1&&!await p.locator('.bib [data-spill]').count());
  await p.context().close()
 }
 ok('ingen sidefeil',!errs.length,errs);if(fail)process.exitCode=1
}finally{await b.close()}
`)(require,__dirname).catch(e=>{console.error(e);process.exitCode=1});
