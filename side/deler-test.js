// De felles delene i deler.css. Kjør etter build.py: node side/deler-test.js
const fs=require('fs'),felles=fs.readFileSync(__dirname+'/nyere-test.js','utf8'),i=felles.indexOf('await Promise.all(['),AsyncF=Object.getPrototypeOf(async()=>{}).constructor;
const kode=felles.slice(0,i).replace('(async()=>{const b','const b')+`
const L=Object.fromEntries(Array.from({length:20},(_,k)=>[dag(k),{Alfa:60,Beta:40}])),sann=ms=>new Promise(r=>setTimeout(r,ms));
await Promise.all([
async()=>{ // Nedtrekkslistene tegnes av oss, og ikke av Windows
  const p=await apne(data(L,{apps:sp('Alfa','Beta')}),'pc-tid'),åpen=()=>p.evaluate(()=>!!document.querySelector('select:open'));
  for(const s of['pc-tid','spill','innstillinger']){await p.gå(s);const S=await p.$$eval('#main select',E=>E.map(e=>[e.id||e.dataset.app,getComputedStyle(e).appearance,getComputedStyle(e,'::picker(select)').appearance]));ok('alle lister er våre egne: '+s,S.length>0&&S.every(x=>x[1]==='base-select'&&x[2]==='base-select'),S)}
  await p.gå('pc-tid');await p.click('#per');ok('listen åpner',await åpen());await p.keyboard.press('Escape');ok('Escape lukker uten å bytte',!await åpen()&&await p.inputValue('#per')==='7');
  await p.click('#per');await p.evaluate(()=>window.__send({k:'t',n:'alfa',p:'',d:'Alfa',t:'',i:0}));await p.clock.runFor(5000);ok('listen blir stående når nye tall kommer',await åpen());
  await p.keyboard.press('ArrowDown');await p.keyboard.press('Enter');await p.clock.runFor(200);ok('valgt med tastaturet',await p.inputValue('#per')==='30'&&/Last 30 days/.test(await p.t('#view')),await p.inputValue('#per'));
  await p.click('#per');await sann(250);await p.click('option[value="365"]');await p.clock.runFor(200);ok('valgt med musa',await p.inputValue('#per')==='365');
  const r=await p.$eval('select.st',e=>[...e.options].map(o=>getComputedStyle(o,'::before').backgroundColor));ok('typene har fargen sin foran',new Set(r).size>=7,r);
  for(const[w,h]of[[1280,500],[420,700]]){await p.setViewportSize({width:w,height:h});await p.clock.runFor(100);await p.evaluate(()=>[...document.querySelectorAll('select.st')].at(-1).scrollIntoView());await p.clock.runFor(100);await p.click('select.st >> nth=-1');await sann(250);const q=await p.evaluate(()=>[...document.querySelector('select:open').options].map(o=>o.getBoundingClientRect()).map(r=>[r.left,r.right])),høyde=await p.evaluate(()=>innerWidth);ok('listen holder seg i vinduet på '+w,q.every(([a,b])=>a>=0&&b<=høyde),q[0]);await p.keyboard.press('Escape')}
  await p.gå('innstillinger');const langt=()=>p.evaluate(()=>{const e=document.querySelector('#away');e.options[2].textContent='Et veldig langt spillnavn, Ultimate Collectors Edition, som aldri tar slutt';e.value=e.options[0].value;e.value=e.options[2].value});
  for(const w of[1400,420]){await p.setViewportSize({width:w,height:900});await sann(60);await langt();const r=await p.$eval('#away',e=>{const c=e.querySelector('selectedcontent'),s=getComputedStyle(c),q=c.getBoundingClientRect(),b=e.closest('.sel').getBoundingClientRect();return[s.overflowX,s.textOverflow,b.right<=innerWidth,b.right-q.right>=24&&c.scrollWidth>c.clientWidth]});ok('langt navn kortes av i knappen på '+w,r.join()==='hidden,ellipsis,true,true',r);
    await p.click('#away');await sann(250);const h=await p.$eval('#away option:checked',e=>{const s=getComputedStyle(e);return[e.scrollWidth>e.clientWidth,s.textOverflow,s.paddingRight,e.textContent]});ok('og i listen på '+w+', med plass til haken',h[0]&&h[1]==='ellipsis'&&parseFloat(h[2])>=30,h);await p.keyboard.press('Escape')}
  await p.context().close()},
].map(f=>f().catch(e=>{feil++;console.log('FAIL krasj '+e.stack.slice(0,700))})));ok('ingen feil på siden',!errs.length,errs);await b.close();console.log(pass,'ok',feil,'feil');process.exit(feil?1:0)`;
new AsyncF('require','__dirname','process',kode)(require,__dirname,process);
