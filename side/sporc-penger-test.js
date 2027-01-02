// Spor C. Spending uten ekte kjøp eller opptak. Kjør etter build.py.
const hjelp=require('./testhjelp.js'),Async=Object.getPrototypeOf(async()=>{}).constructor;
new Async('require','__dirname',hjelp.start()+String.raw`
try{
 const rad=(id,n,b,d='2026-12-26')=>({id,n,p:'Pack '+id,b,d,t:'topp',k:'selv'});
 const side=async(kj=[],ab=[],x={},sone='Europe/Oslo',tid)=>{
  const d={v:1,imported:true,days:{},apps:{},links:[],hide:[],sess:[],penger:{val:'kr',kj,ab},...x};
  const p=await mk(1400,990,{__own:1,'auto:':'1','synlig:':'2',[D]:JSON.stringify(d)},{timezoneId:sone});
  p.setDefaultTimeout(4000);
  if(tid)await p.clock.setFixedTime(new Date(tid));
  await p.evaluate(()=>location.hash='spending');await p.clock.runFor(250);
  p.tast=async(s,k='Enter')=>{await p.locator(s).first().press(k);await p.clock.runFor(200)};
  p.t=s=>p.textContent(s);p.kpi=i=>require('./testhjelp.js').pengetall(p,i);
  return p
 };
 {const p=await side([rad('a','constructor',125)]);await p.tast('[data-do=pzny]');
  ok('constructor kan velges igjen',await p.locator('#dlg[open] [data-pzk="0"]').count()===1,errs);await p.close()}
 {const p=await side();ok('ingen kjøp', (await p.t('#view')).includes('Nothing here yet'));
  await p.tast('[data-do=pzny]');await p.fill('[data-pzb="0"]','59,90');await p.tast('[data-pzb="0"]');
  ok('Enter på pakkepris fører bare den pakken',!await p.locator('#dlg[open]').count()&&await p.locator('[data-do=pzendre]').count()===1&&(await p.kpi(0)).includes('59.90 kr'));await p.close()}
 {const n='Alpha <& 🎲 '+'z'.repeat(100),days={'2026-12-26':{a:{[n]:120},h:Array(24).fill(0),ai:[]}};
  const p=await side([rad('a',n,125.25),rad('b','Beta',20),rad('c','Gamma',40,'2025-12-01')],[],{days,apps:{[n]:{c:'Spill'},Beta:{c:'Spill'}},skjulte:['Beta']});
  const g='.pzg button[data-tip]',h=await p.getAttribute(g,'data-tip'),v=await p.kpi(0),r=await p.t('.pzl1 li');
  ok('måned, år og grafhint stemmer til øret',h.includes('December\t145.25 kr')&&h.includes('Games\t145.25 kr')&&v.includes('145.25 kr')&&(await p.kpi(1)).includes('145.25 kr'),[h,v]);
  ok('navn og pris per time',r.includes(n)&&r.includes('125.25 kr')&&r.includes('62.63 kr per hour'),r);
  await p.focus(g);ok('grafhint med tastatur',await p.isVisible('#tip')&&(await p.t('#tip')).includes('145.25 kr'));
  await p.tast('[data-do=pzny]');ok('skjult spill mangler blant forslagene',!(await p.t('#dlg')).includes('Beta'));
  await p.keyboard.press('Escape');await p.clock.runFor(200);
  await p.locator('[data-do=pzendre]').first().click();await p.clock.runFor(200);await p.locator('[data-do=kjfrett]').click();await p.clock.runFor(200);await p.locator('#pzs').dblclick();await p.clock.runFor(200);
  ok('dobbelttrykk sletter kun ett kjøp',await p.locator('[data-do=pzendre]').count()===1);
  await p.tast('[data-do=pzaar][data-id="2025"]');await p.tast('#undo');
  ok('Angre etter årsbytte gjenoppretter kjøpet uten å flytte året',await p.locator('[data-do=pzendre]').count()===1&&(await p.kpi(1)).includes('202540 kr'),await p.kpi(1));await p.tast('[data-do=pzaar][data-id="2026"]');ok('kjøpet er tilbake i sitt eget år',await p.locator('[data-do=pzendre]').count()===2);await p.tast('[data-do=pzaar][data-id="2025"]');
  await p.fill('#q','Pack a');await p.clock.runFor(150);ok('ikke beløp i søk',!(await p.t('#hits')).includes('125.25 kr'));await p.close()}
 {const t=(d,m)=>[d,{a:{Alfa:m},h:Array(24).fill(0),ai:[]}],days=Object.fromEntries([t('2025-11-30',600),t('2025-12-20',300),t('2026-12-20',120)]);
  const p=await side([rad('a','Alfa',100),rad('b','Alfa',300,'2025-12-02')],[],{days,apps:{Alfa:{c:'Spill'}}}),r=async()=>(await p.t('.pzl1 li')).replace(/\u00a0/g,' ');
  ok('pris per time deler årets penger på årets timer',(await r()).includes('50 kr per hour'),await r());
  await p.tast('[data-do=pzaar][data-id="2025"]');ok('og det samme for året før',(await r()).includes('20 kr per hour'),await r());await p.close()}
 {const p=await side([rad('a','Alfa',7313)],[{id:'x',n:'Plan',h:'mnd',pr:[['2026-12-01',7373]]}]),M=[],m=async()=>M.push((await p.t('#msg')).replace(/[\u00a0,.]/g,'')),lagre=async()=>{await p.locator('#pzf .bk').click();await p.clock.runFor(200);await m()};
  await p.tast('[data-do=pzendre]');await p.tast('[data-do=kjfrett]');await p.fill('#pzb','7413');await lagre();await p.tast('[data-do=pzabovis]');await p.fill('#pzb','7473');await lagre();await p.tast('[data-do=pzabovis]');await p.tast('#pzst');await m();await p.tast('[data-do=pzendre]');await p.tast('[data-do=kjfrett]');await p.tast('#pzs');await m();
  ok('ingen beløp i beskjedene når noe rettes, stoppes eller slettes',M.length===4&&M.every(t=>t.trim()&&!/7[34][17]3|kr/.test(t))&&new Set(M).size===4,M);await p.close()}
 {const H='Honkai: Star Rail',p=await side([{...rad('a',H,59),t:'kort',p:'Supply'},rad('b',H,20)],[],{skjulte:[H],apps:{[H]:{c:'Spill'}},penger:{val:'kr',kj:[{...rad('a',H,59,'2026-12-01'),t:'kort',p:'Supply'},rad('b',H,20)],ab:[],f:[{id:'q',d:'2026-12-25',n:H,t:'topp',p:'Shards',b:30}]}});
  const les=()=>p.evaluate(()=>{const e=document.querySelector('#view');return[e.textContent,...[...e.querySelectorAll('*')].flatMap(x=>['title','aria-label','data-tip','alt'].map(a=>x.getAttribute(a)||''))].join(' ')}),t=await les();
  ok('et skjult spill heter Hidden game alle steder på siden',!t.includes(H)&&(await p.locator('#view .pzl b,#view .pzl small').allTextContents()).filter(x=>x.includes('Hidden game')).length===5,t.slice(0,900));await p.close()}
 for(const [sone,navn,beløp] of [['Europe/Oslo','January','71 kr'],['America/New_York','December','30 kr']]){
  const p=await side([rad('a','Alpha',11,'2027-01-01')],[{id:'x',n:'Plan',h:'mnd',pr:[['2026-12-01',30],['2027-01-01',60]]}],{},sone,'2026-12-31T23:30Z');
  const t=await p.kpi(0),h=await p.getAttribute('.pzg .na','data-tip');ok('midnatt, nyttår og endret pris i '+sone,t.includes(navn+beløp)&&h.includes(navn+'\t'+beløp),[t,h]);await p.close()}
 {const p=await side([],[{id:'x',n:'Plan',h:'mnd',pr:[['2026-12-31',150]]}],{},'Europe/Oslo','2027-02-28T11:00Z');
  const v=await p.kpi(0),h=await p.kpi(1);ok('31. og kort februar',v.includes('February150 kr')&&v.includes('The same as Jan by now')&&h.includes('12 months450 kr'),[v,h]);
  await p.tast('[data-do=pzabo]');const s=await p.t('#dlg');ok('neste fornyelse på siden, og beløpet og summen i dialogen',s.includes('150 kr a month')&&s.includes('450 kr in all')&&(await p.t('.pzl')).includes('31 Mar'),s);await p.close()}
 {const p=await side([rad('a','Alfa',60)],[],{apps:{Alfa:{c:'Spill'}},days:{'2026-12-26':{a:{Alfa:60},h:Array(24).fill(0),ai:[]}}});
  for(let i=0;i<5;i++){await p.evaluate(()=>__send({k:'t',n:'alfa',p:'',d:'Alfa',t:'',i:0}));await p.clock.runFor(5000)}
  await p.tast('[data-do=pzny]');await p.keyboard.press('Escape');
  const t=(await p.t('.pzl1 .pzh')).replace(/\u00a0/g,' '),v=await p.getAttribute('.pzl1 button','data-tip'),m=/Played\t(?:(\d+) h)? ?(?:(\d+) min)?/.exec(v);ok('prisen per time følger den pågående økten',Math.abs(parseFloat(t)-60/((+m[1]||0)+(+m[2]||0)/60))<.6&&/per hour/.test(t),[v,t]);await p.close()}
 {const kj=Array.from({length:1000},(_,i)=>rad('a'+i,'Game '+i%10,10,new Date(Date.UTC(2022+i%5,Math.floor(i/5)%12,1)).toISOString().slice(0,10)));
  const p=await side(kj);const ms=await p.evaluate(()=>{const t=__ekteTid();document.querySelector('[data-do=pzalle]').click();document.querySelector('#view').getBoundingClientRect();return __ekteTid()-t});
  console.log('Spending, fem år og tusen kjøp',Math.round(ms),'ms');ok('alle kjøp i året, riktig årssum',await p.locator('[data-do=pzendre]').count()===200&&(await p.kpi(1)).includes('2,000 kr'),await p.kpi(1));await p.close()}
 ok('ingen sidefeil',!errs.length,errs);console.log(pass,'ok',fail,'feil');process.exitCode=fail?1:0
}finally{await b.close()}`)(require,__dirname).catch(e=>{console.error(e);process.exit(1)});
