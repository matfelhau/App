// How long you play at a time nederst på Habits i Sessions. Kjør etter build.py: node side/lengder-test.js
// Bruker oppsettet i compare-test.js, med egne prøver.
const fs=require('fs'),cmp=fs.readFileSync(__dirname+'/compare-test.js','utf8'),i=cmp.indexOf('await Promise.all([\nasync')+20,j=cmp.lastIndexOf('\n].map(f=>f()');
const VANER=`
const vaner=async p=>{await p.gå('spill');await trykk(p,'[data-do=sfane][data-id=tid]');ok('ikke lenger på Time and stats',!await p.locator('.ln').count());await p.gå('okter');await trykk(p,'[data-do=oktvis2][data-id=vaner]')};`;
const prover=()=>[
async()=>{ // Søylene, grensene, listen og ett spill
  const m=[14,14.6,15,29,30,59,60,89,90,119,120,200],L=m.map((x,q)=>S(q%2?'Alfa':'Beta',dag(q+1),'12:00',x)),p=await Q(lag([...L,S('Alfa',dag(100),'12:00',300),S('Skjult',dag(2),'18:00',300)],{skjulte:['Skjult']}));await vaner(p);
  const tall=()=>p.alle('.lnb b').then(a=>a.join());ok('tolv økter i seks søyler, uten den gamle og den skjulte',await tall()==='1,3,2,2,2,2',await tall());ok('halvparten er lengre enn',/12 sessions, last 12 weeks\. Half are longer than (59 min|1 h)/.test(await p.t('.ln')),await p.t('.ln'));ok('hvert spill for seg',await p.locator('.lnh').count()===2);
  await trykk(p,'[data-do=lnvelg][data-id="5"]');ok('trykk viser øktene, nyeste først',/Over 2 hours2 sessions, newest first/.test(await p.t('.ln'))&&(await p.alle('.ln .tso>b')).map(min).join()==='120,200',await p.alle('.ln .tso>b'));await trykk(p,'[data-do=lnvelg][data-id="1"]');ok('en annen søyle',await p.locator('.ln .tso').count()===3);
  await p.selectOption('#lnspill','Alfa');await p.clock.runFor(100);ok('ett spill',await tall()==='0,2,1,1,1,1'&&/A usual session/.test(await p.t('.ln')),await tall());ok('tom søyle kan ikke trykkes',await p.isDisabled('[data-do=lnvelg][data-id="0"]'));
  await trykk(p,'[data-do=lnvelg][data-id="2"]');await trykk(p,'.ln .tso');ok('en økt åpnes',/^#okt\//.test(await p.evaluate(()=>location.hash)),await p.evaluate(()=>location.hash));await p.context().close()},
async()=>{ // Lange lister, og for få økter
  const p=await Q(lag(Array.from({length:30},(_,q)=>S('Alfa',dag(q+1),'12:00',45))));await vaner(p);const h=()=>p.evaluate(()=>document.querySelector('.ln').offsetHeight),a=await h();await trykk(p,'[data-do=lnvelg][data-id="2"]');ok('fire vises, og resten bak en knapp',await p.locator('.ln .tso').count()===4&&/Show all 30/.test(await p.t('.ln')));const b1=await h();ok('siden under står stille',Math.abs(b1-a)<=2,[a,b1]);await trykk(p,'[data-do=lnalle]');ok('alle',await p.locator('.ln .tso').count()===30);ok('listen ruller for seg selv',Math.abs(await h()-b1)<=60,[b1,await h()]);await p.context().close();
  const q=await Q(lag([S('Alfa',dag(1),'12:00',45)]));await vaner(q);ok('for få økter: ingen graf',!await q.locator('.ln').count());await q.context().close()},
];
new (Object.getPrototypeOf(async()=>{}).constructor)('require','__dirname','process',cmp.slice(0,i).replace('\nawait Promise.all([\n',()=>VANER+'\nawait Promise.all([\n')+prover.toString().slice(6,-2).replace(/\\/g,'\\\\')+cmp.slice(j))(require,__dirname,process);
