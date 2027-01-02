// Gacha. Kun manuelle tall og oppdiktede spill. Kjør etter build.py.
const {les,start}=require('./testhjelp.js'),Async=Object.getPrototypeOf(async()=>{}).constructor;
new Async('require','__dirname','kilde',start()+String.raw`
try{
 // Tell navnesammenligninger for en lang liste, uten å måle hastigheten på maskinen.
 let kall=0;const gacha=Array.from({length:1000},(_,i)=>({n:'Navn '+i,lagt:1,av:i===42}));
 const spill=new Function('store','likt','nSkjult','has','addEventListener','setInterval',kilde+';return gqSpill()')({gacha,apps:{}},n=>{kall++;return n},()=>n=>n==='Navn 20',Object.hasOwn,()=>{},()=>{});
 ok('tusen navn, to er tatt bort',spill.length===998&&!spill.includes('Navn 42')&&!spill.includes('Navn 20'));
 ok('navn slås opp uten å lese hele listen for hvert spill',kall<10000,kall);
 const tid=Date.parse('2026-12-26T17:00Z'),n='Genshin Impact',d='2026-12-26',hake='[data-do=gqhak][data-id^="d|"]';
 const side=async(L,o={},sone='Europe/Oslo')=>{
   const data={v:1,days:{},sess:[],apps:Object.fromEntries(L.map(x=>[x.n,{c:'Spill'}])),links:[],hide:[],imported:true,gacha:L,...o};
   const p=await mk(1400,940,{__own:1,'auto:':'1','synlig:':'2',[D]:JSON.stringify(data)},{timezoneId:sone});
   p.setDefaultTimeout(4500);await p.evaluate(()=>location.hash='gacha');await p.clock.runFor(300);
   p.kn=async s=>{await p.locator(s).first().press('Enter');await p.clock.runFor(100)};
   p.lagret=()=>p.evaluate(async()=>JSON.parse(await __lagret()).gacha);
   return p
 };
 {const p=await side([]);ok('ingen spill',(await p.textContent('#view')).includes('No gacha games yet'));await p.context().close()}
 const dag=a=>({a,h:Array(24).fill(0),ai:[]}),kjop=(id,d,b)=>({n,id,d,b,t:'kort',p:'Kort',k:'selv'});
 {const p=await side([{n}],{days:{[d]:dag({[n]:30})},sess:[{n,s:tid-18e5,e:tid,m:30}]});
   await p.evaluate(n=>__send({k:'t',n,p:'D:\\GenshinImpact.exe',t:'',i:0}),n);await p.clock.runFor(5000);
   await p.kn(hake);const v=await p.textContent('.gqk');ok('aktiv økt og dagens tid i månedssummen',v.includes('Playing now')&&v.includes('December0 kr30 min played'),v);await p.context().close()
 }
 for(const [sone,kl] of [['Europe/Oslo','04:00'],['America/New_York','22:00']]){
   const p=await side([{n,e:{v:110,t:tid-80*60000}}],{days:{[d]:dag({[n]:75}),'2026-12-01':dag({[n]:45}),'2026-11-30':dag({[n]:500})},penger:{val:'kr',kj:[kjop('a',d,41),kjop('b','2026-12-01',39),kjop('c','2026-11-30',80)],ab:[]}},sone);
   const t=await p.textContent('.gqk');ok('dag, måned, utgifter og ny dag '+sone,t.includes('Played 1 h 15 min today')&&t.includes('December80 kr2 h played')&&t.includes('Until '+kl),t);
   ok('energi i kort og hint '+sone,await p.textContent('.gqr b')==='120'&&await p.getAttribute('.gqe b[data-tip]','data-tip')==='In 10 h 40 min');
   await p.kn('.gqe .bt[data-do=gqring]');ok('oppdatering foreslår samme energi',await p.inputValue('#gqri')==='120');await p.fill('#gqri','127');await p.kn('[data-do=gqrlagre]');
   await p.kn(hake);const x=(await p.lagret())[0];ok('riktig spilldag og energi',x.d===d&&x.e.v===127,x);
   await p.kn('#undo');const y=(await p.lagret())[0];ok('angre haken beholder energiendringen',!y.d&&y.e.v===127,y);
   await p.locator(hake).dblclick();await p.clock.runFor(100);ok('to trykk ender uten hake',await p.getAttribute(hake,'aria-pressed')==='false');
   await p.kn(hake);await p.clock.runFor(61000);ok('fokus etter ny tegning',await p.locator(hake).evaluate(e=>document.activeElement===e));
   await p.clock.fastForward(Date.parse('2027-01-01T02:59Z')-await p.evaluate(()=>Date.now()));await p.kn(hake);
   ok('før serverens midnatt er det fortsatt desember',(await p.lagret())[0].d==='2026-12-31');
   await p.clock.runFor(61000);ok('nytt år på serveren uten gammel hake',await p.getAttribute(hake,'aria-pressed')==='false');await p.context().close()
 }
 {const navn='Test <&🎮'+'x'.repeat(100),L=[n,'AFK Journey','Wuthering Waves','constructor',navn,'Skjult'].map(n=>({n,lagt:tid,e:{v:20,t:tid},c:{nt:180,uk:0,e:['Kraft',200,5]}})),days={};
   for(let i=0;i<1826;i++)days[new Date(tid-i*864e5).toISOString().slice(0,10)]=dag({[n]:15});
   const p=await side(L,{days,skjulte:['Skjult']});const v=await p.innerText('#view');
   ok('lange navn, constructor og skjulte',v.includes(navn)&&v.includes('constructor')&&!v.includes('Skjult'),v.slice(-400));
   const k='.gkrs .gkrk',sm=p.locator('.gkrs').last(),id=await sm.getAttribute('data-gkr'),e0=await sm.locator('.gqr b').textContent();await p.kn('.gkrs[data-gkr="'+id+'"] '+hake);const h0=await p.locator('[data-gkr="'+id+'"] '+hake).getAttribute('aria-pressed');await p.kn('.gkrs[data-gkr="'+id+'"] .gkrk');
   ok('lite og stort kort har samme energi',e0==='20'&&await p.locator('.gkra').getAttribute('data-gkr')===id&&await p.locator('.gkra .gqr b').textContent()==='20',[e0,id]);
   ok('haken på det smale kortet følger med når det åpnes',h0==='true'&&await p.locator('.gkra '+hake).getAttribute('aria-pressed')==='true',h0);
   const t=await p.evaluate(k=>{const a=__ekteTid();for(let i=0;i<4;i++){document.querySelector(k).click();void document.querySelector('#view').offsetHeight}return (__ekteTid()-a)/4},k);
   console.log('Fem år, ms per tegning med oppsett',Math.round(t));await p.context().close()
 }
 ok('ingen sidefeil',!errs.length,errs);console.log(pass,'ok',fail,'feil');if(fail)process.exitCode=1
}finally{await b.close()}
`)(require,__dirname,les('gacha.js')).catch(e=>{console.error(e);process.exitCode=1});
