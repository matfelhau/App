// Spor C. Kalenderen og Your week leser samme plan, med oppdiktede data.
const hjelp=require('./testhjelp.js'),AsyncF=Object.getPrototypeOf(async()=>{}).constructor;
const kode=hjelp.start()+'\n'+new Function('return`'+hjelp.hode()+'`')()+String.raw`
try{
const tast=async(p,s,k='Enter')=>{await p.locator(s).first().press(k);await p.clock.runFor(200)};
const dobbelt=async(p,s)=>{await p.locator(s).first().dblclick();await p.clock.runFor(200)};
const kal=async p=>{
 p.setDefaultTimeout(5000);await p.evaluate(()=>location.hash='spill');await p.clock.runFor(300);
 await tast(p,'[data-do=sfane][data-id=ko]');await tast(p,'[data-do=kovis][data-id=kal]');return p
};
const dag=k=>'[data-do=kaldag][data-id="'+k+'"]',i='2026-12-26',j='2026-12-27',tom={apps:{},days:{},sess:[],ko:[]};
{const p=await kal(await apne(tom));
 ok('uten planer',!await p.locator('.kh-p,.kpr4').count());
 await dobbelt(p,'[data-do=kalplan]');ok('dobbelt plantrykk lukker igjen',!await p.locator('.kalpr').count());
 await p.close()}
{const n='Alpha <& 🎲 '+'z'.repeat(170),p=await kal(await apne({ko:[n,'constructor']}));
 await tast(p,'[data-do=kalplan]');await tast(p,'.kalpr [data-kpl]');
 await dobbelt(p,dag(j));ok('langt navn og ett spill etter to trykk',(await p.data()).spilldag?.[j]?.join()===n,await p.textContent('.kad'));
 await tast(p,'.kalpr [data-kpl=constructor]');await tast(p,dag(i));await tast(p,'[data-do=planbort]');
 await tast(p,dag(j));await tast(p,'#undo');const d=await p.data();
 ok('angre etter dagbytte beholder begge',d.spilldag[i]?.[0]==='constructor'&&d.spilldag[j]?.[0]===n);
 await p.til('uka');ok('uke og kalender deler plan',(await p.textContent('.upl')).includes(n)&&(await p.textContent('.upl')).includes('constructor'));
 await p.close()}
{const g={id:'epic:spill0001',n:'Valheim',b:'Epic',u:'https://store.epicgames.com/p/test',d:Date.parse('2026-12-30T22:59:00Z')};
 const p=await kal(await apne({skjulte:['Valheim'],spilldag:{[i]:['Valheim']},pass:[{id:'p',n:'Valheim',max:20,slutt:j,L:[[Date.parse(i),1]]}],slipp:[{id:'a',n:'Valheim',d:i,s:'1'},{id:'b',n:'Valheim',d:'2027-01',s:'2'}]},{'gratis:':JSON.stringify({l:[g],feil:[]})}));
 ok('skjulte slipp utelatt fra måned og liste',!await p.locator('.kmrd,.kliste [data-slipp]').count());
 const label=await p.getAttribute(dag(i),'aria-label'),r=await p.textContent('.kad');
 ok('skjult navn borte fra dag, merkelapp og detalj',!(/Valheim/.test(label+r+await p.textContent('.kru'))),[label,r]);
 await tast(p,'[data-do=kalsok]');await p.fill('#kalq','Valheim');
 ok('skjult navn borte fra søket',!await p.locator('#kalt button').count(),await p.textContent('#kalt'));
 await p.close()}
for(const [sone,k] of [['Europe/Oslo','2027-01-01'],['America/New_York','2026-12-31']]){
 const p=await mk(1400,1100,seed({slipp:[{id:'a',n:'Alpha',d:'2027-01-01',s:'1'}]}),{timezoneId:sone});
 await p.clock.fastForward(Date.parse('2026-12-31T23:30Z')-await p.evaluate(()=>Date.now()));await kal(p);
 ok('lokalt årsskifte '+sone,await p.locator(dag(k)+'.idag').count()===1);
 await tast(p,'[data-do=kalsok]');await p.fill('#kalq','Alpha');await tast(p,'#kalq','ArrowDown');await p.keyboard.press('Enter');
 ok('søk og måned er enige '+sone,await p.locator(dag('2027-01-01')+':focus').count()===1&&(await p.textContent('.kmrd [aria-pressed=true]')).includes('1 game'));
 await p.keyboard.press('ArrowLeft');ok('piltast over nyttår '+sone,await p.locator(dag('2026-12-31')+':focus').count()===1);await p.close()}
{const p=await kal(await apne({spilldag:{[i]:['Valheim']}}));await p.i('valheim',V,14);await p.clock.runFor(200);
 const t=[await p.textContent('.kpr4'),await p.textContent('.kad'),await p.getAttribute(dag(i),'aria-label')];await p.til('uka');t.push(await p.textContent('.upl'));
 ok('pågående økt i kalender, detalj, merkelapp og uke',t.every(s=>s.includes('1 min')),t);await p.close()}
{const days={},sess=[],spilldag={};
 for(let m=0;m<1000;m++){const s=Date.UTC(2022,0,1+Math.floor(m*1.8),11),k=new Date(s).toISOString().slice(0,10);days[k]=dg({Valheim:60});sess.push({n:'Valheim',s,e:s+36e5,m:60});spilldag[k]=['Valheim']}
 const p=await kal(await apne({days,sess,spilldag}));
 const ms=await p.evaluate(()=>{const t=__ekteTid();document.querySelector('[data-do=kalsteg][data-id="-1"]').click();document.querySelector('#view').getBoundingClientRect();return __ekteTid()-t});
 console.log('Kalender fem år, tusen økter:',Math.round(ms),'ms');
 await tast(p,'[data-do=kalsok]');await p.fill('#kalq','Valheim');ok('åtte synlige treff og resten oppsummert',await p.locator('#kalt button').count()===8&&(await p.textContent('#kalt')).includes('more'));
 await p.close()}
ok('ingen feil på siden',!errs.length,errs);console.log(pass,'ok',fail,'feil');process.exitCode=fail?1:0
}finally{await b.close()}`;
new AsyncF('require','__dirname','process',kode)(require,__dirname,process).catch(e=>{console.error(e);process.exit(1)});
