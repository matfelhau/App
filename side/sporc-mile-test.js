// Milestones og Frames med oppdiktede data. Kjør etter build.py.
const {start}=require('./testhjelp.js'),Async=Object.getPrototypeOf(async()=>{}).constructor;
new Async('require','__dirname',start()+String.raw`
try{
 const dag=i=>new Date(Date.UTC(2026,11,26-i,12)).toISOString().slice(0,10),okt=(n,s,m)=>({n,s,e:s+m*60000,m});
 const side=async(A,sess=[],mer={},sone='Europe/Oslo')=>{
   const data={v:1,days:Object.fromEntries(Object.entries(A).map(([k,a])=>[k,{a,h:Array(24).fill(0),ai:[]}])),sess,apps:Object.fromEntries(Object.values(A).flatMap(a=>Object.keys(a).map(n=>[n,{c:'Spill'}]))),hide:[],links:[],imported:true,...mer};
   const p=await mk(1400,940,{__own:1,'auto:':'1','synlig:':'2',[D]:JSON.stringify(data)},{timezoneId:sone});
   p.setDefaultTimeout(5000);p.gaa=async v=>{await p.evaluate(v=>location.hash=v,v);await p.clock.runFor(250)};
   p.kn=async s=>{await p.locator(s).first().press('Enter');await p.clock.runFor(200)};
   await p.gaa('milepaeler');return p
 };
 {const p=await side({});ok('ingen data',(await p.textContent('#view')).includes('No milestones yet'));await p.context().close()}
 {const n='Test <&🎮'+'x'.repeat(100),p=await side({[dag(0)]:{[n]:180}},[okt(n,Date.parse('2026-12-26T14:00Z'),180)]);
   await p.evaluate(n=>__send({k:'t',n,p:'D:\\Prøve.exe',t:'',i:0}),n);await p.clock.runFor(5000);
   const t=await p.textContent('.mmgt');ok('pågående økt telles én gang',/Sessions1Next: 10/.test(t)&&t.includes('3 hNext: 10 h'),t);
   await p.kn('[data-do=mmapne][data-id=okt]');ok('samme økt i detaljen',await p.textContent('.mmo b.el')===n&&await p.locator('.mmo button>b').textContent()==='3 h');
   await p.context().close()
 }
 for(const [sone,start] of [['Europe/Oslo','2025-12-31T22:40Z'],['America/New_York','2026-01-01T04:40Z']]){
   // Alfa spilte 30 + 35 minutter etter midnatt. Beta hadde den lengste enkeltøkten.
   const s=Date.parse(start),S=[okt('Alfa',s,50),okt('Beta',s+70*60000,45),okt('Alfa',s+130*60000,35)];
   const p=await side({'2025-12-31':{Alfa:20},'2026-01-01':{Alfa:65,Beta:45}},S,{},sone);
   const k='[data-do=mmapne][data-id=natt]';ok('én natt over nyttår '+sone,(await p.textContent(k)).includes('Once'));await p.kn(k);
   const t=await p.textContent('.mmo');ok('spillet med mest tid mellom 00 og 05 '+sone,t.includes('Alfa')&&t.includes('1 h 5 min')&&await p.locator('.mmo button').count()===1,t);
   await p.context().close()
 }
 // Åpner du en milepæl, vokser merket fra kortet til toppen av siden (an-mile).
 for(const w of [1400,1000,760]){const A={},S=[];for(let i=12;i>=0;i--){const k=dag(i*2);A[k]={Alfa:180};S.push(okt('Alfa',Date.parse(k+'T11:00Z'),180))}
  const p=await side(A,S),n=x=>'merket: '+x+' ved '+w;await p.emulateMedia({reducedMotion:'no-preference'});await p.setViewportSize({width:w,height:940});await p.clock.runFor(200);await require('./testhjelp.js').paaVent(p);
  await p.evaluate(()=>{window.__M=()=>{const e=document.querySelector('.mme .mmr')||document.querySelector('[data-do=mmapne][data-id=okt] .mmr'),r=e.getBoundingClientRect(),u=document.querySelector('.mmst>u'),h=document.querySelector('.mme h2');return{r:[r.left,r.top,r.width].map(Math.round),u:u?getComputedStyle(u).clipPath:'',o:h?+getComputedStyle(h.parentElement).opacity:1,view:document.getElementById('view').getAnimations().length,n:__G('#view *').length}};document.querySelector('[data-do=mmapne][data-id=okt]').scrollIntoView({block:'center'})});
  const nær=(a,b,d=2)=>a.every((v,i)=>Math.abs(v-b[i])<=d),f=await p.evaluate(()=>__M());await p.evaluate(()=>document.querySelector('[data-do=mmapne][data-id=okt]').click());await p.clock.runFor(200);const s=await p.evaluate(()=>__M()),r=await p.evaluate(async()=>{__til(200);const m=__M();__gaa();const e=document.querySelector('.mmr');__tegn();const t=__M(),ny=e!==document.querySelector('.mmr');await __slutt();const slutt=__M();__tegn();return{m,t,ny,slutt,stille:__M().n}});
  ok(n('det begynner i kortet'),nær(f.r,s.r)&&s.r[2]<60,[f,s]);ok(n('siden toner ikke inn som helhet, bare det rundt'),!s.view&&s.o===0,s);ok(n('streken er tom til å begynne med'),/100%/.test(s.u),s);ok(n('midt i er det på vei'),r.m.r[2]>f.r[2]+3&&r.m.r[2]<r.slutt.r[2],r);ok(n('tegnes siden på nytt midt i, går det videre derfra'),r.ny&&nær(r.m.r,r.t.r)&&Math.abs(r.m.o-r.t.o)<.03&&r.m.n===r.t.n&&!r.t.view,r);ok(n('etterpå er det stort, og alt står stille'),r.slutt.r[2]===96&&!r.slutt.n&&!r.stille&&r.slutt.o===1,r);
  await p.gaa('milepaeler');await p.evaluate(()=>__slutt());await p.emulateMedia({reducedMotion:'reduce'});await p.evaluate(()=>document.querySelector('[data-do=mmapne][data-id=okt]').click());await p.clock.runFor(200);const t=await p.evaluate(()=>__M());ok(n('med mindre bevegelse er det der med en gang'),!t.n&&!t.view&&t.r[2]===96,t);await p.context().close()
 }
 {const A={},S=[];for(let i=1825;i>=0;i--){const k=dag(i),n=i===0?'Skjult':'constructor';A[k]=i<1000?{[n]:180}:{Kode:1};if(i<1000)S.push(okt(n,Date.parse(k+'T11:00Z'),180))}
   const p=await side(A,S,{apps:{constructor:{c:'Spill'},Skjult:{c:'Spill'},Kode:{c:'Annet'}},skjulte:['Skjult']});
   const k='[data-do=mmapne][data-id=okt]',v=await p.textContent(k);ok('tusen tre-timersøkter på nivå 10',v.includes('1,000 times')&&v.includes('The highest level'),v);
   await p.locator(k).dblclick();await p.clock.runFor(250);
   const m=await p.textContent('.mme');ok('riktig nivå og antall i detaljen',m.includes('Level 10')&&m.includes('1,000 times')&&await p.getAttribute('.mmst','aria-label')==='1000 of 1000',m);
   ok('ikke skjult navn i detaljen',!(await p.innerText('#view')).includes('Skjult')&&(await p.innerText('.mmo')).includes('constructor'));
   const kn='[data-do=mmalle]';await p.locator(kn).focus();await p.setViewportSize({width:900,height:900});await p.clock.runFor(500);ok('fokus etter ny tegning',await p.locator(kn).evaluate(e=>document.activeElement===e));
   await p.kn(kn);ok('alle tusen rader',await p.locator('.mmo button').count()===1000);
   ok('tastaturet fortsetter på første nye rad',await p.locator('.mmo button').nth(40).evaluate(e=>document.activeElement===e));
   await p.gaa('snart');const t=await p.evaluate(()=>{const s=__ekteTid();for(const v of ['a','5','a','5']){document.querySelector('[data-do=milv][data-id="'+v+'"]').click();void document.querySelector('#view').offsetHeight}return (__ekteTid()-s)/4});
   console.log('Coming up, fem år, ms per tegning med oppsett',Math.round(t));
   await p.gaa('milepaeler/okt');await p.locator(kn).focus();
   try{await p.clock.runFor(5200);ok('fokus etter automatisk tegning med constructor',await p.locator(kn).evaluate(e=>document.activeElement===e))}catch(e){ok('automatisk tegning med constructor',false,e.message.split('\n')[0])}
   await p.context().close()
 }
 {const p=await side({[dag(0)]:{Alfa:120} },[],{jakt:{n:'Alfa',r:'Bronze',til:'2026-12-31'}});
   await p.gaa('jakten');await p.kn('[data-do=japne]');const t=await p.textContent('#view');
   await p.clock.runFor(5200);ok('fokus i Frames etter automatisk tegning',await p.locator('[data-do=japne]').evaluate(e=>document.activeElement===e));
   ok('8 timer igjen og 2 timer i ukehintet',t.includes('8 h to Bronze')&&(await p.locator('.juk i').last().getAttribute('data-tip')).includes('2 h'),t.slice(0,220));
   await p.kn('.kzo [data-do=jfolg]');await p.kn('#undo');ok('Undo beholder dato og mål',await p.evaluate(async()=>{const j=JSON.parse(await __lagret()).jakt;return j?.til==='2026-12-31'&&j.r==='Bronze'}));await p.context().close()
 }
 {// Spillene bak en uke: linjen er delt, og skjulte spill er én grå del uten navn.
   const A={};for(let i=0;i<7;i++)A['2026-12-'+(14+i)]={Alfa:120,Beta:60,Gamma:30,Hemmelig:20,'Også hemmelig':10};
   const p=await side(A,[],{skjulte:['Hemmelig','Også hemmelig']});await p.kn('[data-do=mmapne][data-id=uke]');
   const d=await p.evaluate(()=>{const r=document.querySelector('.mmo button'),b=r.querySelector('.mmbak>span'),i=[...b.children];return{navn:b.getAttribute('aria-label'),bredde:i.map(e=>Math.round(e.getBoundingClientRect().width)),tips:i.map(e=>e.dataset.tip),tekst:r.textContent,side:document.querySelector('#view').innerHTML.includes('emmelig')}});
   ok('uka er delt på spillene, mest først',d.navn==='Alfa, 14 h; Beta, 7 h; Gamma, 3 h 30 min; Hidden game, 3 h 30 min',d);
   ok('delene har riktig størrelse',Math.abs(d.bredde[0]/d.bredde[1]-2)<.1&&Math.abs(d.bredde[1]/d.bredde[2]-2)<.15&&d.tips[1]==='Beta, 7 h',d);
   ok('skjulte spill er uten navn',!d.side);await p.context().close()
 }
 ok('ingen sidefeil',!errs.length,errs);console.log(pass,'ok',fail,'feil');if(fail)process.exitCode=1
}finally{await b.close()}
`)(require,__dirname).catch(e=>{console.error(e);process.exitCode=1});
