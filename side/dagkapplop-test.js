// Your day som kappløp. Kjør etter build.py: node side/dagkapplop-test.js
// Bruker oppsettet i bildedag-test.js, med egne prøver.
const fs=require('fs'),bd=fs.readFileSync(__dirname+'/bildedag-test.js','utf8'),i=bd.indexOf('await Promise.all([\nasync')+20,j=bd.lastIndexOf('\nok(\'ingen feil på siden\'');
const prover=()=>[
async()=>{ // Klokka på siden er 20:00. Løpet går av seg selv én gang om dagen
  const lop=async p=>{await p.evaluate(()=>{const s=document.getElementById('dagform');s.value='lop';s.dispatchEvent(new Event('change',{bubbles:true}))});await p.vent()},rad=p=>p.evaluate(()=>[...document.querySelectorAll('.lopl:not([data-ute])')].sort((a,b)=>a.style.getPropertyValue('--y')-b.style.getPropertyValue('--y')).map(e=>e.querySelector('b').textContent.trim()+' '+e.querySelector('.lopv').textContent.replace(/\u00a0/g,' '))),t=async(p,s)=>(await p.textContent(s)).replace(/\u00a0/g,' ');
  const p=await apne(D({[k(0)]:dagen(F1),[k(1)]:dagen({Valheim:[[h(16),h(17)]],Claude:[[h(17),h(19)]]}),[k(2)]:{a:{Valheim:60,Claude:30},h:Array(24).fill(0).map((_,i)=>i===16?90/60*40:0),ai:[]}}));await lop(p);ok('begynner av seg selv',await p.getAttribute('[data-do=lopspill]','title')==='Pause');await p.vent(20000);ok('ferdig på Now',await t(p,'.lopt')==='Now',await t(p,'.lopt'));
  ok('riktig rekkefølge og tid',(await rad(p)).slice(0,3).join()==='Claude 1 h 17 min,Valheim 50 min,Hades II 50 min',await rad(p));ok('sier hvem som ledet',/Claude (took the lead at \d\d:\d\d and kept it|led all the way)/.test(await t(p,'.lopu')),await t(p,'.lopu'));
  await p.focus('.lopd input');for(let q=0;q<4;q++)await p.keyboard.press('ArrowLeft');ok('pilene går en time tilbake',/^\d\d:00$/.test(await t(p,'.lopt')),await t(p,'.lopt'));
  await p.click('[data-do=dagv][data-id="'+k(1)+'"]');await p.vent();ok('en annen dag',(await rad(p)).join()==='Claude 2 h,Valheim 1 h'&&/Claude took the lead at 18:00/.test(await t(p,'.lopu')),[await rad(p),await t(p,'.lopu')]);
  await p.click('[data-do=dagv][data-id="'+k(2)+'"]');await p.vent();ok('dag uten timer per program sier det',/No race for this day/.test(await t(p,'.dgr')),await t(p,'.dgr'));await p.context().close()},
async()=>{ // Ett program, og skjulte spill
  const p=await apne(D({[k(0)]:dagen(F1)},{skjulte:['Valheim','Hades II'],apps:{...apps,Claude:{c:'Ikke mål'}}}));await p.evaluate(()=>{const s=document.getElementById('dagform');s.value='lop';s.dispatchEvent(new Event('change',{bubbles:true}))});await p.vent();ok('skjulte er ikke med',!/Valheim|Hades|Claude/.test(await p.textContent('.lop')),await p.textContent('.dgr'));await p.context().close();
  const q=await apne(D({[k(0)]:dagen({Valheim:[[h(16),h(17)]]})}));await q.evaluate(()=>{const s=document.getElementById('dagform');s.value='lop';s.dispatchEvent(new Event('change',{bubbles:true}))});await q.vent();ok('ett program: sier hva som trengs',/at least two programs/.test(await q.textContent('.dgr')));await q.context().close()},
]
new (Object.getPrototypeOf(async()=>{}).constructor)('require','__dirname','process',bd.slice(0,i)+prover.toString().slice(6,-1).replace(/,\s*$/,'')+'].map(f=>f()));'+bd.slice(j))(require,__dirname,process);
