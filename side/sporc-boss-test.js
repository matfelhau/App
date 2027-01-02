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
 const n='Alfa <& 🎲',lag='[data-do=bosslag]',boss='[data-do=fane][data-id=boss]';
 const kamp=(m=60,s=Date.parse('2026-12-24T19:00Z'))=>({apps:{[n]:{c:'Spill'},Skjult:{c:'Spill'}},days:{'2026-12-24':dag({[n]:m,Skjult:120})},skjulte:['Skjult'],sess:[{n,s,e:s+m*60000,m}],boss:{id:'lag',fra:'2026-12-21',liv:600,igjen:600,lag:[n],hist:[],sv:['kveld','kveld']}});
 for(const sone of ['America/New_York','Europe/Oslo']){
  const p=await apne('challenges',kamp(),sone);
  const skade=sone==='Europe/Oslo'?108:72,liv=600-skade;
  ok('helse på Arcade '+sone,(await p.innerText('#view')).includes(liv+' health left'));await p.tast(boss);
  const r=await p.textContent('.ukbossr'),t=await p.textContent('.ukbossk');
  ok('samme skade i lag, siste treff og oversikt '+sone,await p.textContent('.ukbossliv b')===String(liv)&&r.includes(n+skade)&&t.includes(n+skade+' damage')&&await p.textContent('.ukbosssl b')===String(skade),[r,t]);
  await p.tast(lag);ok('skjult spill ikke valgbart',await p.locator('.ukbossvalg button').count()===1);
  await p.dobbelt('.ukbossvalg button');ok('to trykk beholder spillet',await p.getAttribute('.ukbossvalg button','aria-checked')==='true');
  await p.keyboard.press('Escape');await p.clock.runFor(5100);ok('fokus etter ny tegning',await p.locator(lag).evaluate(e=>e===document.activeElement));await p.context().close()
 }
 {const p=await apne('challenges');await p.tast(boss);ok('ingen kamp på tom PC',(await p.innerText('#view')).includes('No boss yet'));await p.context().close()}
 {const d=kamp(400,Date.parse('2026-12-24T10:00Z'));d.boss.igjen=300;d.boss.sv=['',''];
  const p=await apne('challenges',d,'Europe/Oslo','2027-01-01T00:30Z');await p.tast(boss);
  ok('seier fra forrige år beholdes én gang',await p.locator('.ukbosssam .ukbosskort').count()===1&&(await p.innerText('.ukbosssam')).includes('24 Dec'));await p.context().close()
 }
 {const d=kamp();for(let i=1;i<=1826;i++)if(!d.days[dato(i)])d.days[dato(i)]=dag({[n]:35});
  for(let i=0;i<1000;i++)d.apps['Test '+i+(i===555?'🎲'+'z'.repeat(200):'')]={c:'Spill'};
  const p=await apne('challenges',d);console.log('Boss fem år',await p.ms(boss),'ms');
  await p.tast(lag);await p.fill('#bossq','555');ok('ett søketreff i tusen spill i tillegg til valgt',await p.locator('.ukbossvalg button:visible').count()===2);
  await p.tast('.ukbossvalg button:visible[aria-checked=false]','Space');await p.tast('#dlg .bk');
  ok('lag endret med tastatur',await p.locator('.ukbossk article').count()===2);
  await p.context().close()
 }
 {const d=kamp(400,Date.parse('2026-12-24T10:00Z'));d.boss.igjen=300;d.boss.sv=['',''];
  const p=await apne('challenges',d);await p.tast(boss);await p.tast('[data-do=bosskort]');
  ok('seier, dato og siste slag i boks og på siden',(await p.textContent('#dlg .ukbosskort')).includes('24 Dec')&&/^You beat/.test(await p.textContent('.bsny'))&&(await p.textContent('.bsny')).includes('15:10'));
  await p.context().close()
 }
 {const p=await apne('challenges',kamp());await p.tast(boss);
  await p.evaluate(n=>__send({k:'t',n,p:'D:\\Alfa.exe',t:'',i:0}),n);await p.clock.runFor(5100);
  await p.gaa('okter');await p.gaa('challenges');
  ok('ingen lagendring under spilling',await p.locator(lag).isDisabled()||await p.getAttribute(lag,'aria-disabled')==='true');await p.context().close()
 }
 ok('ingen sidefeil',!errs.length,errs);console.log(pass,'ok',fail,'feil');if(fail)process.exitCode=1
}finally{await b.close()}
`)(require,__dirname).catch(e=>{console.error(e);process.exitCode=1});
