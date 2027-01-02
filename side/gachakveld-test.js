// En kveld med gacha-spill: haker, kjøp og nivåer mens et spill går, kl. 04.00, et trykk over et minuttskifte, og like høye kort. Kjør etter build.py: node side/gachakveld-test.js
const{chromium}=require(process.env.PLAYWRIGHT||'playwright'),fs=require('fs'),os=require('os'),path=require('path'),T=require('./testhjelp.js');
const mock=fs.readFileSync(__dirname+'/test.js','utf8').match(/const mock=(\(seed\)=>\{[\s\S]*?\n fs:[\s\S]*?\}\}\}\}\}\});/)[1],FIL='~/AppData/Local/AltMulig/app/data.json',HTML=path.join(os.tmpdir(),`gachakveld-${process.pid}.html`);
{const h=fs.readFileSync(__dirname+'/index.html','utf8'),i=h.lastIndexOf('</script>');fs.writeFileSync(HTML,h.slice(0,i)+';globalThis.INNE=s=>eval(s);'+h.slice(i))}
let pass=0,feil=0;const ok=(n,c,x='')=>{c?pass++:feil++;console.log((c?'ok   ':'FAIL ')+n,c?'':String(typeof x==='string'?x:JSON.stringify(x)).slice(0,600))},errs=[];
// Søndag kveld: ukene nullstilles samme natt.
const NAA=+new Date('2027-01-03T21:00:00+01:00'),H=36e5,dag=k=>new Date(NAA-k*864e5+H).toISOString().slice(0,10),G='Genshin Impact',S='Honkai: Star Rail',Z='Zenless Zone Zero',N='Neverness to Everness';
const data=(L,o={})=>({v:1,imported:true,hide:[],off:false,links:[],sess:[],days:Object.fromEntries([1,2].map(k=>[dag(k),{a:Object.fromEntries([...L,'Valheim'].map(n=>[n,30])),h:Array(24).fill(0),ai:[]}])),apps:Object.fromEntries([...L,'Valheim'].map(n=>[n,{c:'Spill',p:'C:\\G\\x.exe'}])),...o});
(async()=>{const b=await chromium.launch();
const apne=async(D,side,{w=1400,F={}}={})=>{const p=await(await b.newContext({viewport:{width:w,height:1000},locale:'en-GB',timezoneId:'Europe/Oslo',reducedMotion:'reduce'})).newPage();p.on('pageerror',e=>{if(!/network error/i.test(e.message))errs.push(e.message)});await p.addInitScript(`(${mock})(${JSON.stringify({__own:true,'synlig:':'2',[FIL]:JSON.stringify(D),...F})})`);T.rolig(p);await p.clock.install({time:NAA});await p.goto('file://'+HTML+'#'+side);
 p.i=s=>p.evaluate(s=>INNE(s),s);await T.til(p,()=>p.i('!!(store&&loaded)').catch(()=>0),{steg:200});await p.clock.runFor(800);p.t=async s=>(await p.evaluate(s=>[...document.querySelectorAll(s)].map(e=>e.innerText.replace(/\s+/g,' ')).join(' / '),s));
 p.til=async h=>{await p.evaluate(h=>location.hash=h,h);await p.clock.runFor(400)};p.trykk=async s=>{const v=await p.evaluate(s=>{const e=document.querySelector(s);e?.click();return!!e},s);await p.clock.runFor(150);if(!v)throw Error('finner ikke '+s)};
 p.maal=async(n,ant=3)=>{for(let i=0;i<ant;i++){await p.evaluate(n=>window.__send({k:'t',n:n.toLowerCase(),d:n,t:'',p:'C:\\G\\x.exe',u:1,i:0}),n);await p.clock.fastForward(5000)}await p.clock.runFor(200)};
 p.haker=()=>p.evaluate(()=>[...document.querySelectorAll('#main [data-do=gqhak]')].map(b=>b.dataset.id+(b.getAttribute('aria-pressed')==='true'?'*':'')).sort().join());return p};
const kort=(k=27)=>({val:'kr',ab:[],kj:[{id:'k1',d:dag(k),n:G,t:'kort',p:'Welkin Moon',b:59,k:'selv'}]});
await T.itur([
async()=>{ // Next følger med mens et spill er åpent
 const p=await apne(data([G,S,Z],{penger:kort()}),'next');await p.maal('Valheim');ok('kortet som snart er ute, står på Next',/Welkin Moon/.test(await p.t('.nxt')),await p.t('.nxt'));
 for(const n of[G,S,Z])for(const k of'du')await p.trykk(`.dlrad [data-id="${k}|${n}"]`);ok('alt er haket av mens et spill går, og ingenting står igjen',!/ailies|eeklies/.test(await p.t('#view')),await p.t('#view'));
 await p.trykk('.nxt [data-do=pzigjen]');ok('kjøpt igjen: raden er borte, så det ikke føres to ganger',!await p.evaluate(()=>!!document.querySelector('[data-do=pzigjen]')),await p.t('.nxt'));await p.trykk('#undo');ok('og tilbake når du angrer',/Welkin Moon/.test(await p.t('.nxt')));
 // Kl. 04.00 passerer mens spillet går
 for(let i=0;i<7;i++){await p.maal('Valheim',1);await p.clock.fastForward(H)}await p.maal('Valheim',2);const alt=[G,S,Z].flatMap(n=>['d|'+n]).sort().join();ok('etter kl. 04.00 er dailies nye',await p.haker()===alt,await p.haker());
 await p.trykk(`.dlrad [data-id="d|${G}"]`);const a=await p.haker();await p.til('oversikt');const c=await p.haker();await p.til('gacha');const d=(await p.haker()).split(',').filter(x=>x[0]==='d').join();ok('sidene er enige',a===c&&c===d&&/Genshin Impact\*/.test(a),[a,c,d]);await p.context().close()},
async()=>{ // Et trykk som varer over et minuttskifte
 const p=await apne(data([G,S,Z],{gacha:[{n:G,e:{v:10,t:NAA-H}}]}),'gacha'),k=p.locator(`[data-id="d|${G}"]`),q=await k.boundingBox();await p.mouse.move(q.x+20,q.y+20);await p.mouse.down();await p.clock.runFor(61e3);await p.mouse.up();await p.clock.runFor(200);ok('et trykk går ikke tapt når minuttet skifter',await k.getAttribute('aria-pressed')==='true');
 const tip=()=>p.getAttribute('.gqe [data-tip^="In "]','data-tip'),t0=await tip();await p.clock.runFor(125e3);ok('og siden følger fortsatt klokken',await tip()!==t0,[t0,await tip()]);await p.context().close()},
async()=>{ // Beskjeden om dailies, når du haker av og angrer
 const p=await apne(data([G,S,Z]),'gacha');await T.til(p,async()=>/Left in/.test(await p.t('#itk')),{steg:5000});const a=await p.t('#itk');await p.trykk(`[data-id="d|${S}"]`);const c=await p.t('#itk');await p.trykk('#undo');const d=await p.t('#itk');ok('beskjeden om dailies følger haken, også når du angrer',/Star Rail/.test(a)&&!/Star Rail/.test(c)&&/Star Rail/.test(d),[a,c,d]);await p.context().close()},
async()=>{ // Et lavere nivå enn før er en retting: det for høye er borte, og farten regnes ikke bakover
 const p=await apne(data([G],{pass:[{id:'p1',n:G,s:'',max:50,slutt:dag(-10),L:[[NAA-4*864e5,10],[NAA-864e5,40]]}]}),'gacha');await p.i('passSettNiva(passer()[0],20)');await p.clock.runFor(200);
 const f=async()=>JSON.stringify(await p.i('passer()[0].L.map(x=>x[1]).concat(Math.round(passTall(passer()[0]).fart*10)/10)'));ok('feil nivå er borte når det rettes',await f()==='[10,20,2.5]',await f());await p.trykk('#undo');ok('og Undo gir det tilbake',await f()==='[10,40,10]',await f());await p.context().close()},
async()=>{ // Et skjult gacha-spill har ikke noe kort, og nevnes ikke
 const p=await apne(data([G,S,Z],{skjulte:[S],penger:{val:'kr',ab:[],kj:[{id:'k1',d:dag(5),n:S,t:'kort',p:'Supply',b:59,k:'selv'}]}}),'gacha');const f=()=>p.evaluate(()=>[document.querySelectorAll('#view .gqk').length,/Hidden game|Star Rail/.test(document.querySelector('#view').innerHTML)].join());ok('et skjult spill har ikke noe kort på Gacha',await f()==='2,false',await f());await p.context().close()},
async()=>{ // Klokka stilles i Los Angeles natt til 14. mars: den neste dagen kl. 04.00 der begynner en time før
 const p=await apne(data([G]),'gacha');const f=async t=>{await p.clock.setFixedTime(new Date(t));return p.i("new Date(gqNyDag(gqNt(['America/Los_Angeles',240]))).toISOString().slice(0,16)")},a=[await f('2027-03-12T20:00Z'),await f('2027-03-13T20:00Z'),await f('2027-03-14T20:00Z')];ok('ny dag til rett tid også natten klokka stilles',a.join()==='2027-03-13T12:00,2027-03-14T11:00,2027-03-15T11:00',a);await p.context().close()},
async()=>{ // Energi fra i går: navnet står helt ut, og kortene er like høye
 const les={'lestsiste:':JSON.stringify({[S]:{energi:{v:10,kl:NAA-24.5*H,sikker:true,tak:300,res:1240}}})};
 for(const w of[1400,1390,1250,1101,1000,700])for(const F of[{},les]){const p=await apne(data([G,S,Z],{gacha:[G,S,Z].map((n,i)=>({n,e:{v:10,t:NAA-24.6*H+i*6e4}}))}),'gacha',{w,F});
  const R=await p.evaluate(()=>[...document.querySelectorAll('.gq>.gqk')].map(k=>{const e=k.querySelector('.gqe'),m=e.querySelector('.m');return{h:e.offsetHeight,k:k.offsetHeight,kutt:m.scrollWidth-m.clientWidth,linjer:Math.round(m.offsetHeight/20),n:m.textContent,t:e.querySelector('.gqk1').innerText}}));
  ok(`like høye, og hele navnet, ved ${w}${F===les?' med reserve':''}`,R.length===3&&R.every(x=>x.h===R[0].h&&x.k===R[0].k&&x.kutt<=0&&x.linjer===1&&x.t==='Yesterday'),R);if(w===1400&&F!==les)ok('klokkeslettet står ved peking',/yesterday 20:2/.test(await p.getAttribute('.gqk1','data-tip')),await p.getAttribute('.gqk1','data-tip'));await p.context().close()}},
async()=>{ // Stjernene samlet, ved siden av «+1»
 const st=(v,tak)=>({v,tak,kl:NAA-H,sikker:true}),p=await apne(data([G,S,Z],{pass:[9,18].map(k=>({id:'q'+k,n:S,s:'',max:50,slutt:dag(-k),L:[[NAA-864e5,4]]}))}),'gacha',{w:1320,F:{'lestsiste:':JSON.stringify({[S]:{hall:st(30,36),fiksjon:st(3,12)}})}});
 const v=await p.evaluate(()=>{const n=document.querySelector('.gqt:has(>.gqfl)>.gqtn');return[n?.textContent,n?.scrollWidth-n?.clientWidth]});ok('navnet på stjernene er ikke kuttet av «+1»',v[0]==='Stars'&&v[1]<=0,v);await p.context().close()},
async()=>{ // Et pass under et av de andre navnene til spillet, og et spill du følger som er skjult
 const p=await apne(data([N,G],{skjulte:['Zyqwer'],slipp:[{id:'s1',n:'Zyqwer',q:'',s:'',f:'',d:dag(-3)},{id:'s2',n:'Harbour Lights',q:'',s:'',f:'',d:dag(-4)}],pass:[{id:'p1',n:'NTE',s:'',max:50,slutt:dag(-9),L:[[NAA-864e5,4]]}]}),'gacha');
 ok('passet står på kortet, og ikke en gang til under',(await p.t('#view')).split('4 of 50').length===2&&!/other games/.test(await p.t('#view')),await p.t('#view'));
 await p.til('next');const t=await p.t('#view');ok('et skjult spill du følger, nevnes ikke under Coming up',!/Zyqwer/.test(t)&&/Harbour Lights/.test(t),t);await p.context().close()},
].map(f=>()=>f().catch(e=>ok('stoppet: '+e.message.slice(0,300),false))),2);
ok('ingen feil på sidene',!errs.length,errs);console.log(`${pass} ok, ${feil} feil`);await b.close();fs.unlinkSync(HTML);process.exit(feil?1:0)})();
