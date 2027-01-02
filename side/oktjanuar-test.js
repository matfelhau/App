// Sessions og Calendar i januar: året i All har plass, bordet er aldri bredere enn siden, «last saturday» i Go to date, og tiden i kalenderen dekkes ikke. Kjør etter build.py: node side/oktjanuar-test.js
// Oppsettet er det samme som i oktliste-test.js. Bare delene er andre.
const fs=require('fs'),f=fs.readFileSync(__dirname+'/oktliste-test.js','utf8').replace(/\r/g,''),i=f.indexOf('await Promise.all([\n'),j=f.lastIndexOf('].map(f=>f().catch('),AF=Object.getPrototypeOf(async()=>{}).constructor;
const DELER=String.raw`const L=()=>[S('The Witcher 3: Wild Hunt Complete Edition','2025-09-24','10:00',142),S('Alfa','2025-09-27','20:00',90),S('Alfa','2026-12-31','20:00',60,{k:'Ranked'}),S('Beta','2027-01-02','13:00',100),S('Alfa','2027-01-04','20:00',75)],åpne=(w,side='okter')=>apne({...lag(L()),__nu:'2027-01-05T20:00:00+01:00'},side,w);
await Promise.all([
async()=>{for(const w of[1240,1000,760]){const p=await åpne(w);await vis(p,'alle');
  const mål=()=>p.evaluate(()=>{const s=document.querySelector('.oat'),R=[...s.querySelectorAll('tr[data-okt]')];return{for_bred:s.scrollWidth-s.clientWidth,luft:Math.min(...R.map(r=>{const q=document.createRange();q.selectNodeContents(r.cells[0]);return r.cells[1].getBoundingClientRect().left-q.getBoundingClientRect().right}))}});
  let m=await mål();ok(w+': dagen med år går ikke inn i ikonet, og bordet har plass',m.luft>=2&&m.for_bred<=0,m);ok(w+': året står på den gamle økta, ikke på den fra desember',/Wed 24 Sep 2025/.test(await p.t('.oat'))&&!/Dec 2026/.test(await p.t('.oat')),await p.t('.oat'));
  ok(w+': hele navnet når du peker',await p.locator('.oat [title^="The Witcher 3: Wild Hunt Complete"]').count()===1);
  await vis(p,'');await vis(p,'alle');await trykk(p,'[data-do=oasam][data-id=spill]');m=await p.evaluate(()=>{const s=document.querySelector('.oat');return s.scrollWidth-s.clientWidth});ok(w+': Group by Game har plass når alle er lukket',m<=0,m);
  await trykk(p,'[data-do=oasam][data-id=""]');if(w>760){await trykk(p,'.oat tbody tr[data-okt] >> nth=4');await p.clock.runFor(700);m=await mål();ok(w+': også ved siden av panelet',m.luft>=2&&await p.locator('.bpi .oat').count()===1,m)}
  await p.context().close()}},
async()=>{const p=await åpne(1400);await trykk(p,'[data-do=datoapne]');await p.fill('#gdato','last saturday');await p.clock.runFor(150);ok('last saturday er 2. januar',/1 session, 1 h 40 min/.test(await p.t('#gsvar')),await p.t('#gsvar'));await p.keyboard.press('Enter');await p.clock.runFor(300);ok('og dagen åpnes',await p.getAttribute('.ur[aria-expanded=true]','data-id')==='2027-01-02');await p.context().close()},
async()=>{const p=await åpne(760,'spill');await require(__dirname+'/testhjelp.js').fane(p,'sfane','ko');await p.clock.runFor(200);await trykk(p,'[data-do=kovis][data-id=kal]');await p.clock.runFor(300);const m=await p.evaluate(()=>{const b=[...document.querySelectorAll('.kru>button')];return b.map(k=>k.scrollHeight-k.clientHeight)});ok('kalenderen: ingenting stikker ut av dagen med to kort',m.length>=35&&Math.max(...m)<=0,m);await p.context().close()}
`;
new AF('require','__dirname','process',f.slice(0,i)+DELER+f.slice(j))(require,__dirname,process);
