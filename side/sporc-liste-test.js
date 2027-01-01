// Spillelister. Kjør etter build.py. Alle sanger og målinger er oppdiktet.
const hjelp=require('./testhjelp.js'),Async=Object.getPrototypeOf(async()=>{}).constructor;
new Async('require','__dirname',hjelp.start()+String.raw`
try{
 const navn='Liste <& 🎧'+'x'.repeat(110),kort='.lstg [data-l=mix] a',tall='.lsth .snhn p',rad='.lstl>li',mer='#view [data-do=msflere]';
 const sang=i=>[i?'Tone '+i:'constructor','Artist <& 🎧','Album',120];
 const liste=async(ant,sone)=>{
   const days={};
   if(ant===1000)for(let i=0;i<1826;i++)days[new Date(Date.UTC(2026,11,25-i)).toISOString().slice(0,10)]={a:{},h:Array(24).fill(0),ai:[],ly:[0,3600,120]};
   const data={v:1,days,apps:{},sess:[],links:[],hide:[],imported:true,lytt:[['constructor','Artist <& 🎧',120,'Album']],lister:[{id:'mix',n:navn,s:Array.from({length:ant},(_,i)=>sang(i))}]};
   const p=await mk(1440,960,{__own:1,'auto:':'1','synlig:':'2',[D]:JSON.stringify(data)},{timezoneId:sone,reducedMotion:'reduce'});
   p.setDefaultTimeout(4000);
   p.gaa=async h=>{await p.evaluate(h=>location.hash=h,h);await p.clock.runFor(350)};
   p.tast=async(s,k='Enter')=>{await p.locator(s).press(k);await p.clock.runFor(150)};
   p.lagret=async()=>JSON.parse(await p.evaluate(()=>__lagret())).lister[0].s;
   await p.gaa('musikk');await require('./testhjelp.js').fane(p,'msfane','mulister');await p.clock.runFor(300);
   const under=await p.textContent(kort+' .m');
   await p.tast(kort);
   ok('navnet og tallene følger listen, '+ant,await p.textContent('.lsth h1')===navn&&await p.textContent(tall)===under&&under===({0:'0 songs',1:'1 song, 2 min',1000:'1,000 songs, 33 h 20 min'})[ant],under);
   return p
 };
 for(const ant of [0,1]){
   const p=await liste(ant,'America/New_York');
   ok('sanger og avspillingsknapp, '+ant,await p.locator(rad).count()===ant&&await p.locator('.lstsp').count()===ant);
   if(ant){
     await p.tast('.lstx');ok('tom etter fjerning',await p.textContent(tall)==='0 songs'&&!(await p.lagret()).length);
     await p.tast('#undo');ok('angret med tastaturet',await p.textContent(tall)==='1 song, 2 min'&&(await p.lagret())[0][0]==='constructor')
   }
   await p.context().close()
 }
 const p=await liste(1000,'Europe/Oslo');
 const n=await p.locator(rad).count(),lovet=Number((await p.textContent(mer)).match(/\d+/)[0]);
 const ms=await p.evaluate(s=>{const t=__ekteTid();document.querySelector(s).click();void document.querySelector('#view').offsetHeight;return __ekteTid()-t},mer);
 console.log('Spilleliste, tusen sanger og fem års lytting, vis flere',Math.round(ms),'ms');
 const flere=await p.locator(rad).count()-n;
 ok('Show more lover like mange som legges til',flere===lovet,[lovet,flere]);
 await p.locator(mer).dblclick();await p.clock.runFor(250);
 const nr=await p.locator(rad).evaluateAll(L=>L.map(e=>e.dataset.lst));
 ok('dobbelttrykk gir ikke doble eller manglende rader',nr.length>n+flere&&nr.every((v,i)=>+v===i)&&(await p.lagret()).length===1000);
 await p.gaa('musikk');await p.tast(kort);
 await p.tast('[data-lstd="'+(n-1)+'"]','ArrowDown');
 ok('pil ned over siste synlige rad flytter sangen', (await p.lagret())[n][0]===sang(n-1)[0]);
 ok('fokus følger sangen til neste bolk',await p.evaluate(()=>document.activeElement.dataset.lstd)===String(n));
 await p.tast('.lstx[data-id="0"]');await p.tast('[data-lstd="0"]','ArrowDown');await p.tast('#undo');
 const s=await p.lagret();
 ok('Angre gir sangen tilbake og beholder den senere flyttingen',s.length===1000&&[0,2,1].every((j,i)=>s[i][0]===sang(j)[0])&&await p.textContent(tall)==='1,000 songs, 33 h 20 min',s.slice(0,3));
 await p.context().close();
 ok('ingen sidefeil',!errs.length,errs);console.log(pass,'ok',fail,'feil');if(fail)process.exitCode=1
}finally{await b.close()}
`)(require,__dirname).catch(e=>{console.error(e);process.exitCode=1});
