// PC time: hvert tall står én gang, og alt du kan velge, ligger i én meny over grafen og én over listen. Kjør etter build.py: node side/pcmeny-test.js
const fs=require('fs'),felles=fs.readFileSync(__dirname+'/nyere-test.js','utf8'),i=felles.indexOf('await Promise.all(['),AsyncF=Object.getPrototypeOf(async()=>{}).constructor;
const kode=felles.slice(0,i).replace('(async()=>{const b','const b')+`

const trykk=async(p,s)=>{await p.click(s);await p.clock.runFor(150)},kp=p=>p.t('.hlv>div'),fyll=(n,f)=>Object.fromEntries(Array.from({length:n},(_,k)=>[dag(k),f(k)])),bilde=(p,n)=>process.env.BILDER?p.screenshot({path:process.env.BILDER+'/'+n+'.png',fullPage:true}):0;
const apps={...sp('Alfa','Beta'),Claude:{c:'AI'},YouTube:{c:'Video'},Chrome:{c:'Nett'},Discord:{c:'Prat'}},T=(d,t)=>kl(dag(d),t);
const uke=k=>({Alfa:[60,95,20,40,130,150,30][k%7],Claude:40+k%5*12,YouTube:25+k%3*10,Chrome:20,Discord:12});
const pc=[...Array(30).keys()].reverse().map(k=>[T(k,'13:26'),T(k,'16:53')]);
await Promise.all([
async()=>{ // Ett sted for hvert tall
  const mange=Object.fromEntries(Array.from({length:20},(_,i)=>['Prog '+i,{c:['Nett','Lage'][i%2]}])),p=await apne(data(fyll(40,k=>({...uke(k),...Object.fromEntries(Object.keys(mange).map((n,i)=>[n,3+i]))})),{apps:{...apps,...mange}}),'pc-tid',1400);
  ok('ingen ruter over grafen',!await p.locator('#view :is(.kp,.tph,.pvs)').count());const v=await p.t('.hlv>div b');ok('tiden i alt står ett sted',(await p.t('#view')).split(v).length===2,v);
  ok('endringen står i hjulet, og tiden før når du peker',/% (more|less) than before$/.test(await kp(p))&&/^The 7 days before\\t|^The week before\\t/.test(await p.getAttribute('.hlv>div [data-tip]','data-tip')),await kp(p));
  ok('alle typene står ved hjulet',(await p.$$eval('.rl[data-id]',E=>E.map(e=>e.dataset.id).sort().join()))==='AI,Lage,Nett,Prat,Spill,Video',await p.$$eval('.rl[data-id]',E=>E.map(e=>e.dataset.id)));
  ok('én knapp over grafen og én over listen',await p.locator('.r .gtop button').count()===1&&await p.locator('.tb [data-do=pclvelg]').count()===1&&!await p.locator('#view :is([data-do=pvvis],[data-do=pcgrp],[data-do=grain])').count());
  // Listen er kort, og resten ligger bak knappen under den.
  const rader=()=>p.locator('#pgl tbody tr').count(),n=await rader(),y=await p.evaluate(()=>document.querySelector('.pcalle').getBoundingClientRect().top>=document.querySelector('#pgl tbody tr:last-child').getBoundingClientRect().bottom-1);ok('Show all står under listen',y&&n<24&&/^Show all/.test(await p.t('.pcalle')),[n,y]);await trykk(p,'.pcalle');ok('hele listen',await rader()>n&&/^Show fewer/.test(await p.t('.pcalle')),await rader());await trykk(p,'.pcalle');ok('og kort igjen',await rader()===n);
  const pil=()=>p.$eval('.tett th .pckn',e=>{for(const a of document.getAnimations())a.finish();return getComputedStyle(e).opacity});await p.mouse.move(5,5);ok('pilene i kolonnene synes ikke',await pil()==='0',await pil());await p.focus('.tett th .pckn');ok('men når du går til dem med tastaturet',await pil()==='1',await pil());await p.context().close()},
async()=>{ // Menyen over grafen
  const p=await apne(data(fyll(420,uke),{apps}),'pc-tid',1400),valg=()=>p.$$eval('#smeny button',E=>E.map(e=>e.textContent.trim())),G='[data-do=pcgvelg]';await trykk(p,G);const V=await valg();ok('periodene, det som ligger bak, og hele vinduet',V.slice(0,4).join()==='Period,Day,Week,Month'&&V.at(-1)==='Fill the window'&&V.some(t=>/before/.test(t)),V);
  await p.keyboard.press('Escape');await p.clock.runFor(150);ok('Escape lukker',!await p.locator('#smeny').count());
  const bak=V.find(t=>/The same days in/.test(t)),bakT=()=>p.getAttribute('.hlv>div [data-tip]','data-tip'),før=await bakT();await trykk(p,G);await p.locator('#smeny button',{hasText:bak}).first().click();await p.clock.runFor(200);ok('det som ligger bak, kan byttes',/^The same week last year/.test(await bakT())&&!/last year/.test(før),[før,await bakT()]);
  await trykk(p,G);await p.locator('#smeny button',{hasText:'Week'}).first().click();await p.clock.runFor(200);ok('Week er valgt, og fokus er på knappen',await p.t(G)==='Week'&&await p.evaluate(()=>document.activeElement.dataset.do)==='pcgvelg',await p.t(G));
  await trykk(p,G);await p.locator('#smeny button',{hasText:'Fill the window'}).click();await p.clock.runFor(300);ok('grafen fyller vinduet og kan lukkes',await p.locator('.gstor').count()===1);await trykk(p,'[data-do=gstor]');ok('lukket',!await p.locator('.gstor').count());await p.context().close()},
async()=>{ // En type du brukte i går, men ikke i dag, teller med i tiden før
  const p=await apne(data(fyll(20,k=>k?{Alfa:60,YouTube:60}:{Alfa:60}),{apps}),'pc-tid',1400);await trykk(p,'#per');await trykk(p,'.pem [data-id=idag]');ok('halvparten av i går',await kp(p)==='1 h50% less than before',await kp(p));await p.context().close()},
async()=>{ // Menyen over listen, og typene ved hjulet
  const p=await apne(data(fyll(40,uke),{apps}),'pc-tid',1400),L='[data-do=pclvelg]',ta=async t=>{await trykk(p,L);await p.locator('#smeny button',{hasText:t}).first().click();await p.clock.runFor(200)};
  await ta('Map');ok('kartet',await p.locator('.pvk').count()===1&&await p.t(L)==='Map');await trykk(p,L);ok('grupper gjelder bare listen',!/Group by type/.test(await p.t('#smeny')));await p.keyboard.press('Escape');await p.clock.runFor(150);await ta('At a time');ok('hvor lenge om gangen',await p.t(L)==='At a time');await ta('List');
  const r=await p.t('#pgl');await ta('Group by type');ok('gruppert',await p.t('#pgl')!==r);await ta('Group by type');ok('og tilbake',await p.t('#pgl')===r);
  const g=await p.t('#plot');await trykk(p,'.rl[data-id=AI]');ok('et trykk på en type styrer grafen og listen',await p.t('#plot')!==g&&/AI over time/.test(await p.t('#view'))&&!/Chrome/.test(await p.t('#pgl')),await p.t('#view'));await trykk(p,'[data-do=ringtype][data-id=""]');
  await trykk(p,'.pvrh button');ok('det hjulet viser, velges ved overskriften',/When it starts/.test(await p.t('#smeny')),await p.t('#smeny').catch(()=>''));await p.keyboard.press('Escape');for(const w of[1000,760,420]){await p.setViewportSize({width:w,height:900});await p.clock.runFor(150);ok('får plass ved '+w,await p.bred())}await p.context().close()}
].map(f=>f().catch(e=>{feil++;console.log('FAIL krasj '+e.stack.slice(0,700))})));ok('ingen feil på siden',!errs.length,errs);await b.close();console.log(pass,'ok',feil,'feil');process.exit(feil?1:0)`;
new AsyncF('require','__dirname','process',kode)(require,__dirname,process);
