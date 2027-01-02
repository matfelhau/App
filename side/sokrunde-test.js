// Søket øverst: navn med tegn, romertall og ord i annen rekkefølge, «open …», norske navn på sidene, hele navnet først, og at Enter åpner det som er merket. Alt er oppdiktet. Kjør etter build.py: node side/sokrunde-test.js
const fs=require('fs'),K=fs.readFileSync(__dirname+'/veiene-test.js','utf8'),slutt=K.indexOf('\n',K.indexOf('const lukk='))+1,AsyncF=Object.getPrototypeOf(async()=>{}).constructor;
const kode=K.slice(0,slutt)+`
b=await chromium.launch();
const TID={'Honkai: Star Rail':40,Hades:5,'Pokémon Prism':7,'Final Saga VII':9,'Final Saga XV':90,'Grand Tour Auto V':8,'The Witcher 3: Wild Hunt':6,'Hemmelig: Det Siste':60,'Genshin Impact':60,'Hades II':69,Valheim:80,'Rocket League':30};
const D=(o={})=>{const d=data(o),T=o.lol?{...TID,'League of Legends':4}:TID;Object.keys(T).forEach((n,i)=>{d.apps[n]={c:'Spill',p:'C:\\\\G\\\\s'+i+'.exe'};for(let k=0;k<3;k++)d.days[dag(k)].a[n]=T[n]});d.skjulte=['Hemmelig: Det Siste'];return d};
const ny=async(o={},w=1280)=>{const p=await apne(D(o),{hash:'oversikt',w});
  p.skriv=async q=>{await p.fill('#q',q);await p.vent(150)};p.g=()=>p.evaluate(()=>{const R=[];let t='';for(const e of document.querySelectorAll('#hits h6,#hits button[data-hit]'))e.tagName==='H6'?t=e.textContent:R.push(t+'|'+(e.querySelector('b')?.firstChild?.textContent||'')+'|'+(e.querySelector('.s')?.textContent||''));return R});
  p.paa=()=>p.evaluate(()=>[...document.querySelectorAll('#hits .on')].map(e=>e.querySelector('b').textContent).join());p.hash=()=>p.evaluate(()=>decodeURIComponent(location.hash));return p};
await Promise.all([
async()=>{const p=await ny();
  for(const[q,n]of[['honkai star rail','Honkai: Star Rail'],['honkai: star','Honkai: Star Rail'],['pokemon','Pokémon Prism'],['final saga 7','Final Saga VII'],['gta 5','Grand Tour Auto V'],['gta v','Grand Tour Auto V'],['wild hunt witcher','The Witcher 3: Wild Hunt'],['open valheim','Valheim'],['spill valheim','Valheim'],['play hades','Hades'],['hades','Hades'],['hades 2','Hades II'],['valhiem','Valheim']]){await p.skriv(q);const G=await p.g();ok('spillet: '+q,G[0]?.startsWith('Games|'+n+'|'),G)}
  await p.skriv('final saga 7');ok('romertallet treffer bare det ene',!(await p.g()).some(x=>x.includes('XV')),await p.g());
  for(const[q,n]of[['innstillinger','Settings'],['bibliotek','Library'],['musikk','Music'],['klipp','Clips'],['koder','Codes'],['økter','Sessions'],['ønskeliste','Wishlist'],['penger','Spending'],['spill','Games'],['åpne musikk','Music']]){await p.skriv(q);const G=await p.g();ok('siden på norsk: '+q,G[0]?.startsWith('Pages and settings|'+n+'|'),G);ok('og bare én gang: '+q,G.filter(x=>x.startsWith('Pages and settings|'+n+'|')&&!x.includes('Settings,')).length===1,G)}
  for(const q of['hemmelig','hemmelig det','det siste hemmelig','open hemmelig','hds']){await p.skriv(q);ok('skjult spill nevnes ikke: '+q,!/Hemmelig: /.test(await p.textContent('#hits')),await p.g())}
  for(const q of['?',':','//','’','™']){await p.skriv(q);ok('bare tegn treffer ikke alt: '+q,!(await p.g()).some(x=>/^(Songs|Artists)[|](?!Find)/.test(x)||x.startsWith('Games|Valheim')),await p.g())}ok('ingen feil',!p.feil.length,p.feil);await p.context().close()},
async()=>{ // Hele navnet på en side mot et spill som bare har ordet i navnet
  let p=await ny();await p.skriv('league');let G=await p.g();ok('«league» er siden League, ikke Rocket League',G[0]?.startsWith('Pages and settings|League|')&&G.some(x=>x.startsWith('Games|Rocket League|')),G);await p.skriv('rocket');G=await p.g();ok('og spillet finnes fortsatt',G[0]?.startsWith('Games|Rocket League|'),G);await p.context().close();
  p=await ny({lol:true});await p.skriv('league');G=await p.g();ok('et spill som begynner med ordet, står først',G[0]?.startsWith('Games|League of Legends|'),G);await p.context().close()},
async()=>{ // Tastene
  const p=await ny();await p.skriv('musikk');ok('første treff er merket',await p.paa()==='Music',await p.paa());
  for(let i=0;i<8&&await p.evaluate(()=>document.activeElement.id)!=='hit1';i++)await p.keyboard.press('Tab');const navn=await p.evaluate(()=>document.activeElement.querySelector('b').textContent);ok('Tab til en rad merker den, og bare den',await p.paa()===navn&&navn!=='Music',[await p.paa(),navn]);ok('feltet ved siden av følger med',await p.textContent('#sokt b')===await p.evaluate(()=>document.activeElement.querySelector('b').firstChild.textContent),await p.textContent('#sokt'));
  await p.keyboard.press('ArrowUp');ok('pil opp går videre derfra',await p.paa()==='Music'&&await p.evaluate(()=>document.activeElement.id)==='q',await p.paa());ok('tastene står nederst én gang',await p.locator('#hits .svt').count()===1&&await p.evaluate(()=>document.querySelector('#hits').lastElementChild.className.includes('svt')));
  await p.keyboard.press('Enter');await p.vent(300);ok('Enter åpner den som er merket',await p.hash()==='#musikk',await p.hash());
  await p.skriv('valheim');await p.keyboard.press('ArrowDown');const v=await p.paa();ok('teksten ved Enter og Tab gjelder den nye raden',v!=='Valheim'&&!/More choices/.test(await p.textContent('#hits .svt')),[v,await p.textContent('#hits .svt')]);
  // Nye rader kommer til over den du har valgt, slik bildene gjør.
  await p.e("(()=>{const r=n=>['',n,'',()=>{}];sokInn({ikon:'',navn:'x',H:[r('En'),r('To'),r('Tre')]})})();0");await p.keyboard.press('ArrowDown');const f=await p.paa();await p.e("(()=>{sokVed.H.unshift(['','Ny rad','',()=>{}]);find()})();0");ok('merket følger raden når det kommer nye rader over den',f==='To'&&await p.paa()==='To',[f,await p.paa()]);await p.keyboard.press('Escape');
  await p.skriv('mu');await p.keyboard.press('Control+Alt+Digit2');await p.vent(200);ok('AltGr og 2 skriver et tegn og velger ikke rad 2',await p.isVisible('#hits'));
  await p.keyboard.press('Escape');ok('Esc lukker',!await p.isVisible('#hits')&&await p.inputValue('#q')==='');ok('ingen feil',!p.feil.length,p.feil);await p.context().close()},
].map(f=>f().catch(e=>{feil++;console.log('FAIL kræsj',e.message.slice(0,400))})));
console.log(pass,'ok',feil,'feil');await b.close();try{fs.unlinkSync(HTML)}catch{}process.exit(feil?1:0)`;
new AsyncF('require','__dirname','process',kode)(require,__dirname,process).catch(e=>{console.error(e);process.exit(1)});
