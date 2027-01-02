// Spillsiden. Kjør etter build.py med node side/sporc-spill-test.js
const hode=require('./testhjelp.js').start(),Async=Object.getPrototypeOf(async()=>{}).constructor;
new Async('require','__dirname',hode+String.raw`
try{
 const n='Valheim',dag=a=>({a,h:Array(24).fill(0),ai:[]}),app={c:'Spill'},fil='~/AppData/Local/AltMulig/app/data.json';
 const side=async(days,sess=[],navn=n,mer={},sone='Europe/Oslo')=>{
   const data={v:1,days,sess,apps:{[navn]:app},links:[],hide:[],imported:true,...mer};
   const p=await mk(1400,1000,{__own:1,'auto:':'1','synlig:':'2',[D]:JSON.stringify(data)},{timezoneId:sone});
   p.setDefaultTimeout(3000);
   await p.evaluate(n=>location.hash='spill/'+encodeURIComponent(n),navn);await p.clock.runFor(500);
   p.trykk=async s=>{await p.locator(s).first().press('Enter');await p.clock.runFor(100)};
   return p;
 };
 const tid=Date.parse('2026-12-26T12:00Z'),okt=(s,m,navn=n)=>({n:navn,s,e:s+m*60000,m}),id='2026-12-26';
 {const p=await side({});ok('uten økter',!await p.locator('.sgfa,.ssd').count()&&/No time/.test(await p.textContent('#view')));await p.close()}
 async function enOkt(navn){
   const p=await side({[id]:dag({[navn]:75})},[okt(tid,75,navn)],navn);
   const t=await p.innerText('#view');ok('én økt på siden '+navn.slice(0,11),t.includes('1 h 15 min')&&!!await p.locator('.sgfa').count(),t.slice(0,350));
   ok('Played viser hele økten '+navn.slice(0,11),(await p.textContent('.sgtn>button >> nth=0'))==='1 h 15 minplayed',t.slice(0,350));
   if(navn===n){
     const r=p.locator('.sgc[data-do]').last();ok('samme i grafhint',(await r.getAttribute('data-tip')).includes('1 h 15 min'));
     await r.press('Enter');await p.clock.runFor(100);ok('samme i grafboksen',/1 h 15 min, 1 session/.test(await p.textContent('#view')));
     await p.trykk('.sgfa [data-id=okter]');ok('samme i Sessions og måneden',await p.locator('.sgol b').last().textContent()==='1 h 15 min'&&/1 h 15 min in 1 session/.test(await p.textContent('[data-sgmnd]')));
     await p.trykk('.sgfa [data-id=""]');await p.trykk('.sgtn>button >> nth=1');await p.locator('.sgtb [data-do=sgdag]').press('Enter');await p.clock.runFor(100);ok('Enter på sist spilt åpner Sessions',await p.evaluate(()=>location.hash)==='#okter');
   }
   await p.close()
 }
 await enOkt(n);await enOkt('<&🎮'+'x'.repeat(155));
 for(const antall of [1,12]){
   const lenker=Array.from({length:antall},(_,i)=>({id:String(i),n:i?'Ekstra '+i:'A',u:'https://example.org/'+i}));
   const p=await side({},[],n,{sider:{[n]:{lenker}}});
   await p.trykk('#sgvalg');await p.trykk('#smeny button:has-text("Change A")');await p.trykk('#sglx');
   await p.trykk('#sgmer');await p.trykk('#smeny button:has-text("Add a link")');await p.fill('#sglu','https://example.org/b');await p.fill('#sgln','B');await p.trykk('#sgl .bk');await p.trykk('#undo');
   const L=await p.evaluate(async f=>JSON.parse(await __lagret(f)).sider.Valheim.lenker.map(x=>x.n),fil);
   ok('Undo beholder nye lenker og rekkefølgen ved '+antall+' lenker',L.join()===lenker.map(x=>x.n).concat('B').join(),L);
   if(antall===12){await p.trykk('#sgmer');ok('ny lenke kan åpnes også etter Undo',await p.locator('#smeny button').filter({hasText:/^B$/}).count()===1,await p.locator('#smeny button').allTextContents())}
   await p.close()
 }
 for(const [sone,start] of [['Europe/Oslo','2025-12-31T22:40Z'],['America/New_York','2026-01-01T04:40Z']]){
   const p=await side({'2025-12-31':dag({[n]:20}),'2026-01-01':dag({[n]:55})},[okt(Date.parse(start),75)],n,{},sone);
   ok('årsskiftet, hele økten '+sone,(await p.textContent('.sgtn')).includes('1 h 15 minplayed'));
   await p.trykk('#sgtid');await p.trykk('#smeny button:has-text("This year")');
   await p.trykk('.sgtn>button >> nth=0');const t=await p.textContent('.sgtb');ok('årsskiftet etter lokal midnatt '+sone,t.includes('Played55 min')&&t.includes('Longest session55 min'),t);
   await p.trykk('.sgfa [data-id=okter]');const r=await p.textContent('.sgol');ok('hele økten i Sessions '+sone,r.includes('23:40 to 00:55')&&r.includes('1 h 15 min'),r);await p.close()
 }
 {const days={},sess=[];for(let i=0;i<1826;i++){const s=tid-i*86400000,k=new Date(s).toISOString().slice(0,10);days[k]=dag({Skjult:15});if(i%2===0||i<174){days[k].a[n]=60;sess.unshift(okt(s,60))}}
   const p=await side(days,sess,n,{apps:{[n]:app,Skjult:app},skjulte:['Skjult'],sider:{[n]:{duell:'Skjult'}}});
   ok('skjult motstander utelatt',!await p.locator('.sgdu').count()&&!(await p.innerText('#view')).includes('Skjult'));
   const s='.sgfa [data-id=okter]';ok('tusen økter',sess.length===1000&&+(await p.textContent(s+' span')).replace(/\D/g,'')===1000);
   for(const v of ['okter','hist','']){
     const tab='.sgfa [data-id="'+v+'"]';
     await p.locator(tab).dblclick();await p.clock.runFor(100);
     ok('dobbelttrykk '+(v||'oversikt'),await p.getAttribute(tab,'aria-pressed')==='true');
     await p.locator(tab).focus();await p.clock.runFor(5200);ok('fokus etter ny tegning '+v,await p.locator(tab).evaluate(e=>e===document.activeElement));
     const t=await p.evaluate(v=>{const start=__ekteTid();for(let i=0;i<3;i++){document.querySelector('.sgfa [data-id="'+v+'"]').click();void document.querySelector('#view').offsetHeight}return (__ekteTid()-start)/3},v);
     console.log('Fem år, ms per tegning med oppsett',v||'oversikt',Math.round(t))
   }
   await p.close()
 }
 {const p=await side({[id]:dag({[n]:75})},[okt(Date.parse('2026-12-26T15:45Z'),75)]);
   await p.evaluate(()=>__send({k:'t',n:'Valheim',p:'D:\\Valheim.exe',t:'',i:0}));await p.clock.runFor(5000);
   await p.trykk('.sgfa [data-id=okter]');const t=await p.textContent('.sgol');ok('økten pågår',t.includes('to now')&&t.includes('1 h 15 min'),t);await p.close()
 }
 await enOkt('constructor');
 ok('ingen sidefeil',!errs.length,errs);console.log(pass,'ok',fail,'feil');if(fail)process.exitCode=1
}finally{await b.close()}
`)(require,__dirname).catch(e=>{console.error(e);process.exitCode=1});
