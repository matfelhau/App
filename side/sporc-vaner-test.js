// Habits, med egne økter og uavhengige summer. Kjør etter build.py.
const {start,les}=require('./testhjelp.js'),Async=Object.getPrototypeOf(async()=>{}).constructor;
new Async('require','__dirname','kilde',start()+String.raw`
try{
 const dag=i=>new Date(Date.UTC(2026,11,26-i,12)).toISOString().slice(0,10);
 // Tell hvor ofte hele datolisten blir lest bare for å finne første måledag.
 let lest=0;const dager=Array.from({length:1826},(_,i)=>dag(i));
 const beregn=new Function('maalteDager','maaltDag','key','pluss','perDag','store',kilde+';return vaner');
 beregn(()=>{lest++;return dager},()=>true,()=>dag(0),(k,i)=>new Date(Date.parse(k)+i*864e5).toISOString().slice(0,10),()=>new Map,{days:Object.fromEntries(dager.map(k=>[k,{}]))})([]);
 ok('finner første måledag én gang for åtte uker',lest===1,lest);
 const vis='[data-do=oktvis2][data-id=vaner]',tilbake='[data-do=vaapne][data-id=""]';
 const side=async(sess,sone='Europe/Oslo',skjulte=[],fem=false)=>{
   const days={},apps={},f=(k,n,m)=>{const d=days[k]||={a:{},h:Array(24).fill(0),ai:[]};d.a[n]=(Object.hasOwn(d.a,n)?d.a[n]:0)+m};
   if(fem)for(let i=0;i<1826;i++)f(dag(i),'Kode',10);
   const dato=new Intl.DateTimeFormat('sv-SE',{timeZone:sone});
   for(const x of sess){apps[x.n]={c:'Spill'};f(dato.format(x.s),x.n,x.m)}
   const data={v:1,days,sess,apps,links:[],hide:[],skjulte,imported:true};
   const p=await mk(1400,940,{__own:1,'auto:':'1','synlig:':'2',[D]:JSON.stringify(data)},{timezoneId:sone});
   p.setDefaultTimeout(4000);await p.evaluate(()=>location.hash='okter');await p.clock.runFor(250);
   if(sess.length){await p.locator(vis).press('Enter');await p.clock.runFor(100)}
   return p
 };
 const okt=(n,s,m=30)=>({n,s,e:s+m*60000,m}),liste=(n,ant)=>Array.from({length:ant},(_,i)=>okt(n,Date.parse(dag(ant-i)+'T13:00Z')));
 for(const ant of [0,1]){const p=await side(liste('Alfa',ant));ok(ant+' økter, ingen vaner eller rekker',!await p.locator('.vak,.vrk').count()&&(!ant||await p.locator('.vnt,.tms').count()===1));await p.context().close()}
 for(const [sone,kl] of [['Europe/Oslo','14:00'],['America/New_York','08:00']]){
   const navn='<&🎮'+'a'.repeat(135),p=await side(liste(navn,56),sone);
   const r=p.locator('.vrk button').first(),t=await r.getAttribute('data-tip');
   ok('56 dager og 28 timer i hint og kort '+sone,t.includes('56 days')&&t.includes('28 h')&&(await p.textContent('.vtl')).includes('56 days'+navn),t);
   // I New York er 31. oktober fremdeles sommertid. Den første av 56 økter ligger klokka 09.
   const snitt=sone==='Europe/Oslo'?30:Math.round(30*55/56),start=await p.textContent('.val');
   ok('vanlig start i vane, døgn og hint '+sone,(await p.textContent('.vak')).includes('around '+kl)&&start.includes(kl)&&!!await p.locator('.vad [data-tip^="'+kl+'"][data-tip$="'+snitt+' min"]').count(),start);
   await r.press('Enter');await p.clock.runFor(100);const tekst=await p.textContent('.okud .t');
   ok('samme tid bak rekka',tekst.includes('56 days of '+navn)&&tekst.includes('28 h'),tekst);
   ok('tastaturet følger inn i rekka',await p.locator(tilbake).evaluate(e=>e===document.activeElement));
   await p.locator(tilbake).press('Enter');await p.clock.runFor(100);
   ok('tastaturet tilbake på valgt rekke',await r.evaluate(e=>e===document.activeElement));
   const kort=p.locator('.vtl button').first();await kort.press('Enter');await p.clock.runFor(100);await p.locator(tilbake).press('Enter');await p.clock.runFor(100);
   ok('tilbake på kortet ved åpning derfra',await kort.evaluate(e=>e===document.activeElement));
   await p.context().close()
 }
 {const S=['2025-12-30','2025-12-31','2026-01-01'].map(k=>okt('constructor',Date.parse(k+'T23:05Z')));
   const p=await side(S);const t=await p.textContent('#view');ok('lokal dato over nyttår med constructor',t.includes('3 daysconstructor')&&t.includes('31 Dec to 2 Jan'),t.slice(-550));await p.context().close()}
 {const p=await side([...liste('Alfa',56),okt('Alfa',Date.parse('2026-12-26T15:00Z'),120)]);
   const b=p.locator('.lnb button[data-id="2"]');
   ok('søyle og navn viser 56 halvtimer',await b.textContent().then(t=>t.startsWith('56'))&&(await b.getAttribute('aria-label')).includes('56 sessions'));
   await b.press('Enter');await p.clock.runFor(100);ok('56 økter bak søylen',(await p.textContent('.ln')).includes('56 sessions, newest first'));
   await p.evaluate(()=>__send({k:'t',n:'Alfa',p:'D:\\Alfa.exe',t:'',i:0}));await p.clock.runFor(5000);await p.locator(vis).press('Enter');await p.clock.runFor(100);
   const t=await p.textContent('.ln');ok('pågående økt ikke blant ferdige',t.includes('56 sessions, last')&&t.includes('56 sessions, newest first'),t);
   await p.context().close()
 }
 {const S=liste('Alfa',1000);for(const x of S.slice(-10))x.n='Skjult';
   const p=await side(S,'Europe/Oslo',['Skjult'],true);
   ok('ingen skjulte navn i vaner eller hint',!(await p.innerText('#view')).includes('Skjult')&&!await p.locator('#view [data-tip*="Skjult"]').count());
   const t=await p.evaluate(s=>{const a=__ekteTid();for(let i=0;i<3;i++){document.querySelector(s).click();void document.querySelector('#view').offsetHeight}return (__ekteTid()-a)/3},vis);
   console.log('Fem år og tusen økter, ms per tegning med oppsett',Math.round(t));
   const k=p.locator('.vtl button').first();await k.focus();await p.clock.runFor(5200);
   ok('kortet beholder fokus ved ny tegning',await k.evaluate(e=>e===document.activeElement));
   await k.dblclick();await p.clock.runFor(100);ok('dobbelttrykk åpner én detalj',await p.locator('.okud').count()===1);await p.context().close()
 }
 ok('ingen sidefeil',!errs.length,errs);console.log(pass,'ok',fail,'feil');if(fail)process.exitCode=1
}finally{await b.close()}
`)(require,__dirname,les('vaner.js')).catch(e=>{console.error(e);process.exitCode=1});
