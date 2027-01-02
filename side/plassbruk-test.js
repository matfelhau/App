// Settings, Data: stripen over det MAYA bruker på disken. Kjør etter build.py: node side/plassbruk-test.js
const{kjor,data}=require('./boksprove.js'),G=1e9,D=(x={})=>JSON.stringify({deler:{okt:{b:318*G},klipp:{b:42*G},bilder:{b:9*G},skjerm:{b:6*G},kopier:{b:2*G},resten:{b:1.4*G},...x}});
const aapne=async(p,d='Data')=>{await p.gaa('innstillinger');await p.e(`(velgDel(${JSON.stringify(d)}),draw(),1)`);await p.vent(600)};
const tell=p=>p.e(`(globalThis.__n=0,globalThis.__plles=desk.fs.readFile,desk.fs.readFile=(f,...a)=>{if(f==='plassbruk:')globalThis.__n++;return globalThis.__plles.call(desk.fs,f,...a)},1)`),antall=p=>p.evaluate(()=>globalThis.__n);
kjor('plassbruk',[
async({apne,ok})=>{
  const p=await apne(data({opptak:{paa:true}}),{F:{'plassbruk:':D()}});await tell(p);await aapne(p,'General');ok('ingenting måles før siden åpnes',await antall(p)===0);
  await p.e('(info={...info,disks:[["C:",212,900]]},1)');await aapne(p);await p.til(()=>p.locator('.hplk').count());ok('én måling når siden åpnes',await antall(p)===1,await antall(p));
  ok('summen står øverst',/^378 GB used by MAYA/.test(await p.t('.hplb header')),await p.t('.hplb header'));ok('og ledig plass på disken',/212 GB free on C:$/.test(await p.t('.hplb header')),await p.t('.hplb header'));
  ok('hver del har navn og størrelse',await p.t('.hplk')==='Whole sessions 318 GB Clips 42 GB Pictures 9 GB Screenshots 6 GB Copies 2 GB The rest 1.4 GB',await p.t('.hplk'));
  const b=await p.evaluate(()=>[...document.querySelectorAll('.hpls i')].map(e=>e.getBoundingClientRect().width));ok('stripen følger størrelsene, og det minste synes',b.length===6&&b[0]>b[1]*5&&b[1]>b[2]&&b.every(x=>x>=6),b);await p.bilde('1400');
  for(let i=0;i<5;i++){await p.e('(draw(),1)');await p.vent(500)}ok('den måler ikke igjen ved hver tegning',await antall(p)===1,await antall(p));
  for(const[n,h]of[['Whole sessions','#clips/sessions'],['Clips','#clips/clips'],['Screenshots','#clips/screenshots']]){await aapne(p);await p.click(`.hplk button:has(b:text-is("${n}"))`);await p.vent(400);ok(n+' åpner siden der du kan rydde',await p.evaluate(()=>location.hash)===h,await p.evaluate(()=>location.hash))}
  await aapne(p);await p.click('.hplk button:has(b:text-is("Copies"))');await p.vent();ok('Copies åpner kopiene',/Bring back a copy/.test(await p.t('.idd h2')),await p.t('.idd h2'));
  // Aldri mens et spill er foran, og det sist målte står
  await p.e(`(plbSist=0,cur={n:'Valheim',t:Date.now()},1)`);await aapne(p);const n=await antall(p);ok('ingenting måles mens et spill er foran, og det sist målte står',n===1&&/378 GB/.test(await p.t('.hplb')),[n,await p.t('.hplb')]);
  await p.e(`(cur=null,plbSist=0,globalThis.__ek=globalThis.__plles,globalThis.__plles=async(f,...a)=>f!=='plassbruk:'?globalThis.__ek.call(desk.fs,f,...a):${JSON.stringify(D({klipp:{b:12*G,feil:true},skjerm:{b:0,feil:true}}))},1)`);await aapne(p,'General');await aapne(p);ok('en del som ikke kan leses, sier det',/Clips Over 12 GB\. Some of it can’t be read/.test(await p.t('.hplk'))&&/Screenshots Can’t be read right now/.test(await p.t('.hplk'))&&/not counting all of Clips and Screenshots/.test(await p.t('.hplb header')),await p.t('.hplb'));await p.bilde('ulest');
  await p.e(`(plbSist=0,globalThis.__plles=async(f,...a)=>{if(f!=='plassbruk:')return globalThis.__ek.call(desk.fs,f,...a);throw Error('SPILL')},draw(),1)`);await p.vent();ok('åpnes et spill underveis, står det gamle, og det prøves igjen',/342 GB/.test(await p.t('.hplb'))&&await p.e('plbSist')===0&&!await p.e('plbFeil'));
  await p.context().close()},
async({apne,ok})=>{
  const p=await apne(data(),{F:{'plassbruk:':D({okt:{b:0},klipp:{b:0},skjerm:{b:0},kopier:{b:3e6},bilder:{b:2e7}})},mork:true});await aapne(p);await p.til(()=>p.locator('.hplk').count());ok('det som ikke finnes, står ikke der',await p.t('.hplk')==='Pictures 20 MB Copies 3 MB The rest 1.4 GB',await p.t('.hplk'));
  for(const w of[1400,1000,760,420]){await p.setViewportSize({width:w,height:900});await p.vent(200);const r=await p.evaluate(()=>{const s=document.querySelector('.hplb'),b=s.getBoundingClientRect();return[document.documentElement.scrollWidth<=innerWidth,[...s.querySelectorAll('button,header>*,.m')].every(e=>{const r=e.getBoundingClientRect();return r.right<=b.right+9&&e.scrollWidth<=e.clientWidth+1||getComputedStyle(e).display==='inline'&&r.right<=b.right+9})]});ok(w+': alt får plass',r.every(Boolean),r);await p.bilde(w+'-mork')}
  await p.fill('#idq','copy');await p.vent();ok('stripen er ikke et treff i søket alene',!/used by MAYA/.test(await p.t('.idd')));await p.context().close();
  const q=await apne(data());await q.e(`(desk.fs.readFile=(f=>(n,...a)=>n==='plassbruk:'?Promise.reject(Error('ukjent')):f(n,...a))(desk.fs.readFile.bind(desk.fs)),1)`);await aapne(q);ok('uten svar sies det',/couldn’t read how much/.test(await q.t('.hplb')),await q.t('.hplb'));ok('og resten av Data står der',/Bring back a copy/.test(await q.t('.idd')));await q.context().close()}
]);
