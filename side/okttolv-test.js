// Sessions: de siste tolv månedene først i Year, og de siste fem ukene først i Month. Alt er oppdiktet. Kjør etter build.py: node side/okttolv-test.js
// Verktøyene er de samme som i enokt-test.js, og oppsettet som i oktsider-test.js.
const fs=require('fs'),felles=fs.readFileSync(__dirname+'/enokt-test.js','utf8'),i=felles.indexOf('\nawait Promise.all(['),j=felles.lastIndexOf('].map(f=>f().catch(');
const for_=String.raw`
const inne=(p,f,a)=>p.evaluate(([f,a])=>INNE('('+f+')')(a),[f.toString(),a]);
const E=(n,a,m,o={})=>({n,s:+new Date(a),e:+new Date(a)+m*6e4,m,...o}),D0=(n,o)=>({a:o,h:Array(24).fill(0),ai:[]});
const nå_=(L,nu,o={})=>({...lag(L,o),__nu:nu}),visn=async(p,k)=>{await inne(p,k=>{DO.oktvis2(k)},k);await vent(p)};
`;
const deler=String.raw`
async()=>{ // 2. januar: tolv måneder over to år
  const L=[E('Alfa','2026-01-20T20:00+01:00',60),E('Alfa','2026-02-01T20:00+01:00',60),E('Beta','2026-07-01T12:00+02:00',120),E('Alfa','2026-12-31T23:00+01:00',150),E('Beta','2027-01-02T12:00+01:00',30)],p=await apne(nå_(L,'2027-01-02T21:00:00+01:00'),'okter');await visn(p,'aar');
  const T=()=>p.t('.oah'),K=()=>p.alle('.kp>div'),pil=async d=>{await trykk(p,'[data-do=oabla][data-id="'+d+'"]');await vent(p)},av=d=>p.getAttribute('[data-do=oabla][data-id="'+d+'"]','aria-disabled');
  ok('tolv måneder først, med perioden',/Last 12 months ?1 February 2026 to 2 January 2027/.test(await T())&&await av(1)==='true',await T());let k=await K();
  ok('kortene regner samme tidsrom',/Played6 h4 sessions/.test(k[0])&&/games5of 336 days$/.test(k[1])&&/2 h 30 min/.test(k[3]),k);ok('også knappene for spillene',(await p.alle('.oasp button')).slice(0,2).join()==='Alfa3 h,Beta2 h'||/Alfa.*3 h/.test((await p.alle('.oasp button')).join()),await p.alle('.oasp button'));
  const R=await p.alle('.oam');ok('februar til januar, og januar har år',R.length===12&&R[0]==='Feb'&&R[11]==='Jan 2027',R);ok('året står på dagene, så de to årene kan skilles',await p.locator('.oar [aria-label^="2 January 2027"]').count()===1&&!await p.locator('.oar [aria-label*="20 January"]').count());
  ok('hver måned har sine dager',await inne(p,()=>{const E=[...document.querySelectorAll('.oar>*')],r=i=>E.slice(33+i*33+1,33+i*33+32).filter(e=>e.matches('button,[class]')).length;return[r(0),r(1),r(2)].join()})==='28,31,30');
  await trykk(p,'[data-do=oalinje][data-id="1"]');await vent(p);ok('Timeline har den samme summen',/6 h in 4 sessions/.test(await p.t('#dkls')),await p.t('#dkls'));await trykk(p,'[data-do=oalinje][data-id=""]');
  await pil(-1);k=await K();ok('pilen går til året som nettopp begynte',/^2027 so far ?1 January to 2 January/.test(await T())&&/Played2 h/.test(k[0]),[await T(),k]);await pil(-1);ok('og til fjoråret',/^2026 ?20 January to 31 December/.test(await T())&&(await p.alle('.oam'))[0]==='Jan'&&await av(-1)==='true',await T());
  // Det du valgte, står når du går inn på en økt og tilbake.
  await trykk(p,'.oar [aria-label^="1 July"]');await vent(p);await trykk(p,'.mdd .okx');await vent(p);ok('inne på økta',(await her(p)).startsWith('#okt/'));await p.evaluate(()=>history.back());await vent(p);ok('tilbake til året du var i',/^2026/.test(await T()),await T());
  await pil(1);await pil(1);ok('og fram igjen til de tolv månedene',/^Last 12 months/.test(await T())&&await av(1)==='true');await trykk(p,'.oam >> nth=11');await vent(p);ok('januar åpner januar i år',/January 2027/.test(await p.t('.mdv h2')));await p.context().close()},
async()=>{ // Desember er det samme som året, og skuddår
  const p=await apne(nå_([E('Alfa','2025-05-01T20:00+02:00',60),E('Alfa','2026-05-01T20:00+02:00',60)],'2026-12-28T21:00:00+01:00'),'okter');await visn(p,'aar');ok('i desember begynner de tolv i januar',/Last 12 months ?1 January to 28 December/.test(await p.t('.oah'))&&(await p.alle('.oam')).join()==='Jan,Feb,Mar,Apr,May,Jun,Jul,Aug,Sep,Oct,Nov,Dec',await p.t('.oah'));
  await trykk(p,'[data-do=oabla][data-id="-1"]');ok('og pilen hopper over det samme året',/^2025/.test(await p.t('.oah')),await p.t('.oah'));await trykk(p,'[data-do=oabla][data-id="1"]');ok('begge veier',/^Last 12/.test(await p.t('.oah')));await p.context().close();
  const q=await apne(nå_([E('Alfa','2027-01-01T20:00+01:00',60),E('Alfa','2028-02-29T10:00+01:00',60)],'2028-02-29T21:00:00+01:00'),'okter');await visn(q,'aar');const k=await q.alle('.kp>div');ok('skuddår: 29. februar er med, og 366 dager',/1 March 2027 to 29 February 2028/.test(await q.t('.oah'))&&/of 366 days/.test(k[1])&&await q.locator('.oar [aria-label^="29 February 2028"]').count()===1,[await q.t('.oah'),k]);await q.context().close()},
async()=>{ // Month
  const L=[E('Beta','2026-11-29T12:00+01:00',300),E('Alfa','2026-11-30T20:00+01:00',60),E('Alfa','2026-12-31T23:00+01:00',120)],p=await apne(nå_(L,'2027-01-02T21:00:00+01:00'),'okter');await visn(p,'mnd');const t=await p.t('.mdv aside');
  ok('fem hele uker, fra mandag',/Last 5 weeks/.test(await p.t('.mdv h2'))&&await p.locator('.odr>:not(.mdus)').count()===35&&/^30 ?Nov/.test(await p.t('.odr>* >> nth=0')),await p.t('.odr>* >> nth=0'));ok('perioden, summen og øktene stemmer',/30 Nov 2026 to 2 Jan 2027 ?3 h/.test(t)&&/3 days with games, 2 sessions/.test(t),t);
  ok('nyttår har måneden på dagen',await p.locator('.odr b>small').allTextContents().then(a=>a.join())==='Nov,Dec,Jan');ok('ukene teller alle dagene',/^1 h/.test((await p.alle('.mdus'))[0])&&/^2 h/.test((await p.alle('.mdus'))[4]),await p.alle('.mdus'));
  await trykk(p,'.odr button >> nth=0');await vent(p);ok('en dag kan åpnes',/30 November/.test(await p.t('.mdd h2')));await trykk(p,'[data-do=mndbla][data-id="-1"]');ok('så januar',/January 2027/.test(await p.t('.mdv h2')));await trykk(p,'[data-do=mndbla][data-id="-1"]');ok('så desember',/December 2026/.test(await p.t('.mdv h2')));
  await inne(p,()=>{mnd='2026-11';draw()});ok('en måned som er åpnet fra et annet sted, er den måneden',/November 2026/.test(await p.t('.mdv h2')));await p.context().close();
  // De fem ukene før: fram til samme klokkeslett
  const M=[E('Alfa','2026-10-01T20:00+02:00',10),E('Alfa','2026-11-28T12:00+01:00',60),E('Alfa','2026-11-28T22:00+01:00',60),E('Alfa','2027-01-02T12:00+01:00',90)],q=await apne(nå_(M,'2027-01-02T21:00:00+01:00'),'okter');await visn(q,'mnd');ok('mot de fem ukene før, til samme klokkeslett',/^30 min more than the 5 weeks before$/.test(await q.t('.mdmot')),await q.t('.mdmot'));await q.context().close()},
`;
// Sidens egne funksjoner, så tallene kan leses rett fra dem.
const inn=k=>k.replace("felles.slice(0,i)","felles.slice(0,i).replace('body:SIDEN','body:(j=>SIDEN.slice(0,j)+\";globalThis.INNE=s=>eval(s);\"+SIDEN.slice(j))(SIDEN.lastIndexOf(\"</script>\"))')");
new Function('require','__dirname','process',inn(felles.slice(0,i))+for_.replaceAll('`','\\`')+'\nawait Promise.all(['+deler+felles.slice(j))(require,__dirname,process);
