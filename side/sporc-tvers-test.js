// Fire bredder med nøyaktig samme historikk fra 27.12.2024 til 26.12.2026.
// Kjør etter build.py. Ett vindu om gangen, uten lyd, bare lokale prøvedata.
const {chromium}=require(process.env.PLAYWRIGHT||'playwright'),{les,rolig,ro,fane}=require('./testhjelp.js');
const mock=eval(les('test.js').split('const mock=')[1].split('const D=')[0].trim().replace(/;$/,''));
const tid=Date.parse('2026-12-26T17:00Z'),dag=i=>new Date(tid-i*864e5).toISOString().slice(0,10);
const spill=['Valheim','Hades II','Genshin Impact','Stardew Valley','constructor','Fjord <& 🎮 '+'Nord '.repeat(18),'Hollow Knight','Factorio','Celeste'];
const days={},sess=[];
for(let i=729;i>=0;i--){
 const n=spill[i%spill.length],s=tid-i*864e5-5*36e5,h=Array(24).fill(0);h[13]=60;
 days[dag(i)]={a:{[n]:60,Editor:30},h,ai:[],ly:[0,36000,180]};sess.push({n,s,e:s+36e5,m:60})
}
const data={v:1,imported:true,days,sess,links:[],hide:[],apps:{...Object.fromEntries(spill.map(n=>[n,{c:'Spill'}])),Editor:{c:'Lage'}},
 hyller:[{id:'a',n:'Mine spill',s:['valheim','hades ii']}],ko:spill.slice(1,4),spilldag:{[dag(0)]:['Valheim']},
 slipp:[{id:'s1',n:'Fjord',d:dag(-2)}],gacha:[{n:spill[2],e:{v:100,t:tid}}],
 penger:{val:'kr',kj:[{id:'k1',d:dag(1),n:spill[2],t:'kjop',p:'Test',b:99,k:'selv'}],ab:[]},
 lytt:[['Natt','Nord',180,'Vest']],sjanger:{nord:[tid,['pop']]},lister:[{id:'mix',n:'Test',s:[['Natt','Nord','Vest',180]]}],
 onsker:{t:tid,l:[{s:'7',n:'Fjord',e:1,p:4900,f:9800,h:[[dag(1),9800],[dag(0),4900]]}]},
 varsler:[{id:'test',t:'kort',T:'Valheim',s:'Test',at:tid-1e4,k:['Show','#spill']}]};
const prest={t:tid,st:tid,p:[['a',tid/1000-3600]],s:[['a','First Steps','Walk',0,''],['b','Winter','Walk again',0,'']],n:[],tall:[],h:[]};
const seed={__own:1,'steamauto:':'1','~/AppData/Local/AltMulig/app/prestasjoner.json':JSON.stringify({spill:{892970:prest}}),'auto:':'1','synlig:':'2',['~/AppData/Local/AltMulig/data.json']:JSON.stringify(data)};
function sjekk(){
 const ruter=new Set;
 // Ett tabbstopp i timekartet. Kontroller at piltastene faktisk når de øvrige rutene.
 const start=document.querySelector('.tkart [data-do=sgrute][tabindex="0"]');
 if(start){
  start.focus({preventScroll:true});ruter.add(start);
  for(const r of ruter)for(const key of ['ArrowLeft','ArrowRight','ArrowUp','ArrowDown']){
   r.focus({preventScroll:true});r.dispatchEvent(new KeyboardEvent('keydown',{key,bubbles:true,cancelable:true}));
   if(document.activeElement.matches('[data-do=sgrute]'))ruter.add(document.activeElement)
  }
  start.focus({preventScroll:true})
 }
 const feil=new Set,navn=e=>[e.localName,e.id,e.className,e.dataset.do,e.innerText?.trim().slice(0,25)].filter(Boolean).join(' ');
 for(const e of [document.documentElement,document.querySelector('#main')])if(e.scrollWidth>e.clientWidth+1)feil.add('bredde '+navn(e));
 for(const e of document.querySelectorAll('#main *,#vp *,#hits *,#sokt *,#dlg *')){
  if(!e.getClientRects().length||e.closest('[inert]')||e.matches(':disabled'))continue;
  const c=getComputedStyle(e);if(c.visibility!=='visible')continue;
  if(e.matches('a[href],button,input,select,textarea,summary,[data-do],[onclick],[role=button],[role=link],[role=slider],[role=tab]')&&e.tabIndex<0){
   // Liste over deler i Settings og dagene i History bruker piltaster fra den valgte. En etikett aktiverer feltet sitt.
   const gruppe=e.closest('.idl,.hist'),felt=e.closest('label')?.control;
   const kopi=e.matches('[aria-hidden=true][data-do]')&&[...e.parentElement.querySelectorAll('button')].some(b=>b.dataset.do===e.dataset.do&&b.dataset.id===e.dataset.id&&b.tabIndex>=0&&!b.disabled&&b.getClientRects().length);
   if(kopi||ruter.has(e))continue;
   if(!(gruppe?.querySelector('button:is([aria-current=true],[aria-pressed=true])')?.tabIndex===0||felt?.tabIndex>=0||e.parentElement?.closest('button,a[href]')?.tabIndex>=0))feil.add('tastatur '+navn(e));
  }
  if(e.clientWidth&&/auto|scroll/.test(c.overflowX)&&e.scrollWidth>e.clientWidth+1)feil.add('rulling '+navn(e));
  // Tekst kun for skjermleser har ingen synlig flate å måle.
  if(e.clientWidth<=1&&e.clientHeight<=1&&(c.clipPath!=='none'||c.opacity==='0'))continue;
  if(!e.clientWidth||e.closest('svg,select')||![...e.childNodes].some(n=>n.nodeType===3&&n.data.trim()))continue;

  if(!(e.scrollWidth>e.clientWidth+1&&/hidden|clip/.test(c.overflowX)||e.scrollHeight>e.clientHeight+2&&/hidden|clip/.test(c.overflowY)&&c.whiteSpace!=='nowrap'))continue;
  if(e.closest('[title]:not([title=""]),[data-tip]:not([data-tip=""])'))continue;
  // valgene.js gir også hint ved avkorting uten et fast title-attributt.
  if(e.closest('#main .el')||e.matches('#main :is(b,em,small,span)')&&c.overflowX==='hidden'&&(c.textOverflow==='ellipsis'||c.webkitLineClamp!=='none'))continue;
  feil.add('tekst '+navn(e));
 }
 return [...feil]
}
(async()=>{
 const b=await chromium.launch({headless:true,args:['--mute-audio']});let feil=0,ant=0;
 try{
 // #406. Kontroller første oppstart separat slik at en feil i League ikke stanser målingene på de andre sidene.
 const start=await b.newContext({viewport:{width:900,height:1000},timezoneId:'Europe/Oslo'}),q=rolig(await start.newPage());
 q.on('pageerror',e=>{feil++;console.error('FAIL oppstart',e.message)});
 await q.addInitScript(mock,seed);await q.clock.install({time:tid});
 try{await q.goto('file://'+__dirname+'/index.html');await q.clock.runFor(600)}
 catch(e){feil++;console.error('FAIL oppstart',e.message)}
 finally{await start.close()}
 // Den samme historikken med en allerede startet liga, lik for alle fire bredder.
 const klar={...seed,'~/AppData/Local/AltMulig/data.json':JSON.stringify({...data,league:{uke:'2026-12-21',lag:spill.slice(0,6),ut:{},hist:[]}})};
 for(const width of [900,1280,1920,2560]){
  const c=await b.newContext({viewport:{width,height:1000},locale:'nb-NO',timezoneId:'Europe/Oslo',reducedMotion:'reduce'});
  const p=rolig(await c.newPage());p.setDefaultTimeout(5000);const rapport=(h,v)=>{feil++;console.error('FAIL',width,h,v)};
  p.on('pageerror',e=>rapport(p.url().split('#').at(-1),e.message));
  p.on('console',m=>{if(m.type()==='error')rapport(p.url().split('#').at(-1),m.text())});
  await p.addInitScript(mock,klar);await p.clock.install({time:tid});await p.goto('file://'+__dirname+'/index.html');await p.clock.runFor(600);
  await p.evaluate(()=>__send({k:'b',l:[{b:'Steam',n:'Valheim',id:'892970',d:'D:/Spill/Valheim',gb:2,s:'ok'}]}));await p.clock.runFor(350);
  const maal=async h=>{await p.clock.runFor(350);await ro(p);ant++;const r=await p.evaluate(sjekk);if(r.length)rapport(h,r.slice(0,8))};
  const gaa=async h=>{await p.evaluate(h=>location.hash=h,h);await maal(h)};
  const valg=async(d,...ids)=>{for(const id of ids){await fane(p,d,id);await maal(d+' '+id)}};
  await gaa('spill');await valg('sfane','bib','ko');await p.evaluate(()=>document.querySelector('[data-do=kovis][data-id=kal]').click());await maal('kalender');
  await gaa('hylle/a');await gaa('spill/Valheim');for(const id of ['okter','hist','prest']){
   const knapp=p.locator('.sgfa [data-id='+id+']');
   if(!await knapp.count()){rapport('spill/Valheim','mangler '+id);continue}
   await knapp.first().press('Enter');await maal('Valheim '+id)
  }
  await gaa('pc-tid');await valg('pcfane','pckal','pcdogn','kapplop');
  await gaa('okter');await valg('oktvis2','vaner');await gaa('to');await valg('cmvis','mnd','dato');
  for(const h of ['spending','gacha','koder','samlekort','progkort','jakten','milepaeler','veien','albumet','snart','musikk'])await gaa(h);
  await valg('msfane','muart','musang','musjang','muhist','mulister');
  for(const h of ['musikk//mix','musikk/Nord','musikk/Nord/album/Vest','musikk/Nord/song/Natt','challenges'])await gaa(h);
  await valg('fane','boss','norge','krig');await gaa('wishlist');
  await p.locator('#bj').press('Enter');if(!await p.isVisible('#vp'))rapport('varsler','ikke åpnet');await maal('varsler');await p.keyboard.press('Escape');
  await p.keyboard.press('/');await p.fill('#q','Valheim');await maal('søk');if(!await p.isVisible('#hits'))rapport('søk','ingen treff');
  if(width>=1000){
   await p.locator('#hits [data-hit]').last().focus();
   for(const knapp of await p.locator('#sokt [data-sokt]').all()){
    await p.keyboard.press('Tab');if(!await knapp.evaluate(e=>e===document.activeElement))rapport('søk','Tab nådde ikke '+await knapp.textContent())
   }
  }
  await p.keyboard.press('Escape');
  await p.evaluate(()=>sessionStorage.setItem('altmulig-idel','General'));await gaa('innstillinger');
  const deler=await p.locator('.idl button').evaluateAll(L=>L.map(e=>e.dataset.id));
  if(!deler.length)rapport('Settings','mangler deler');
  for(const id of [...deler,'About MAYA']){
   await p.evaluate(id=>[...document.querySelectorAll('[data-do=idel]')].find(e=>e.dataset.id===id).click(),id);
   await maal('Settings '+id);
   const under=await p.locator('.idd [data-do=idel]:not(.idt)').evaluateAll(L=>L.map(e=>e.dataset.id));
   for(const del of under){
    await p.evaluate(del=>[...document.querySelectorAll('.idd [data-do=idel]')].find(e=>e.dataset.id===del).click(),del);
    await maal('Settings '+del);await p.locator('.idd .idt').first().press('Enter')
   }
  }
  console.log(width,'ferdig',ant,'visninger så langt');await c.close()
 }}finally{await b.close()}
 console.log(ant,'visninger',feil,'feil');if(feil)process.exitCode=1
})().catch(e=>{console.error(e);process.exitCode=1});
