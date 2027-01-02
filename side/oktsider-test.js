// Øktene på Overview, Sessions og PC time: to spill om hverandre, over midnatt og nyttår, dagene klokka stilles, retting, og Undo etter en sletting. Alt er oppdiktet. Kjør etter build.py: node side/oktsider-test.js
// Verktøyene er de samme som i enokt-test.js.
const fs=require('fs'),felles=fs.readFileSync(__dirname+'/enokt-test.js','utf8'),i=felles.indexOf('\nawait Promise.all(['),j=felles.lastIndexOf('].map(f=>f().catch(');
const for_=String.raw`
const inne=(p,f,a)=>p.evaluate(([f,a])=>INNE('('+f+')')(a),[f.toString(),a]);
const E=(n,a,b,m,o={})=>({n,s:+new Date(a),e:+new Date(b),m,...o}),D=(n,o)=>({a:o,h:Array(24).fill(0),ai:[]});
const plass=(p,v)=>p.evaluate(v=>{const e=document.querySelector(v);return e&&[parseFloat(e.style.left),parseFloat(e.style.width)]},v);
`;
const deler=String.raw`
async()=>{ // Slettes en økt der dagen ikke står, som i All, er det ingen rad med Undo
  const L=()=>[S('Alfa',dag(3),'18:00',60),S('Beta',dag(2),'18:00',30),S('Alfa',dag(1),'18:00',90)];
  for(const v of['alle','lengst','mnd']){const p=await apne(lag(L()),'okter');await trykk(p,'[data-do=oktvis2][data-id='+v+']');await vent(p);const før=await dager(p);await inne(p,()=>{oktSlett(store.sess[1])});await vent(p);
    ok(v+': økta er slettet',(await lagret(p)).sess.length===2);const u=p.locator('[data-do=slettangre]:visible, #undo:visible');ok(v+': Undo vises ett sted',await u.count()===1,await u.count());
    if(await u.count()){await u.first().click();await vent(p);ok(v+': Undo gir økta og timene tilbake',(await lagret(p)).sess.length===3&&await dager(p)===før)}await p.context().close()}
  {const p=await apne(lag(L()),'okter');await trykk(p,'[data-do=oktvis2][data-id=alle]');await vent(p);await trykk(p,'.oat tbody tr[data-okt] >> nth=1');await p.clock.runFor(700);await vent(p);ok('panelet er åpent',await p.locator('.bpn').count()===1);await inne(p,()=>{oktSlett(store.sess[1])});await vent(p);ok('panelet lukkes når økta er slettet',!await p.locator('.bpn').count());
    await inne(p,()=>{location.hash='oversikt'});await vent(p);if(await p.locator('#undo:visible').count())await p.click('#undo');await vent(p);ok('Undo virker også etter et bytte av side',(await lagret(p)).sess.length===3);await inne(p,()=>angreSlett());ok('og bare én gang',(await lagret(p)).sess.length===3);await p.context().close()}
  // Den eneste økta denne uka
  {const p=await apne({...lag([S('Alfa',dag(12),'18:00',60),S('Alfa',dag(9),'18:00',60)]),sess:[S('Alfa',dag(12),'18:00',60),S('Alfa',dag(9),'18:00',60),{...S('Beta',dag(0),'10:00',30)}],apps:sp('Alfa','Beta')},'okter');await inne(p,()=>{oktSlett(store.sess[2])});await vent(p);ok('den eneste økta i uka: Undo står',await p.locator('[data-do=slettangre]:visible, #undo:visible').count()===1);await p.context().close()}
  // Et spill med nytt navn, eller som er skjult
  {const p=await apne(lag(L()),'okter');const r=await inne(p,()=>{store.skjulte=['Beta'];oktSlett(store.sess[1]);return[document.querySelector('.sld')?.innerText||'',visX({n:'Beta'})]});ok('navnet på et skjult spill står ikke i raden',r[0].includes(r[1])&&!r[0].includes('Beta'),r);await p.context().close()}},
async()=>{ // To spill om hverandre: Beta spilles mens Alfa står åpent
  const x=S('Alfa',dag(1),'18:00',120,{m:80}),y=S('Beta',dag(1),'18:40',30,{m:30}),p=await apne(lag([x,y]),'kveld/'+dag(1));await vent(p);
  const t=await inne(p,()=>{const b=document.querySelector('[data-aften]'),q=document.querySelector('[data-aften] [data-spill=Beta]').getBoundingClientRect();b.dispatchEvent(new PointerEvent('pointermove',{bubbles:true,clientX:q.left+q.width/2,clientY:q.top+q.height/2}));return b.querySelector('.afs b').textContent});ok('minuttet under musa sier spillet du peker på',/Beta/.test(t),t);
  const n=await inne(p,()=>{dklN={a:0,b:20,t0:16,t1:24,B:dklStykker(gameSess(),key(store.sess[0].s),20)};const f=document.createElement('div');f.id='dklf';f.style.cssText='position:fixed;left:0;top:0;width:1000px;height:400px';document.body.append(f);const r=dklTreff({clientX:25,clientY:(18+50/60-16)/8*400})?.n;f.remove();dklN=null;return r});ok('Timeline: økta som ligger øverst',n==='Beta',n);await p.context().close()},
async()=>{ // Ny ramme på den andre økta samme dag
  const a=S('Alfa',dag(5),'12:00',560),x=S('Alfa',dag(1),'12:00',30),y=S('Alfa',dag(1),'18:00',60),p=await apne(lag([a,x,y]),'okter');await vent(p);
  const r=await inne(p,()=>{const R=eoRammer([...gameSess()].reverse());return gameSess().map(x=>[!!nyttIOkta(x).ramme,R.has(x)])});ok('merket New frame står på økta som ga den',r.some(q=>q[0])&&r.every(q=>q[0]===q[1]),r);await p.context().close()},
async()=>{ // En økt over midnatt, og en til neste kveld
  const x=S('Alfa',dag(2),'22:00',240),y=S('Alfa',dag(1),'18:00',60),p=await apne(lag([x,y]),adr(y)),r=await inne(p,()=>{const[a,b]=gameSess().map(eoTall);return[a.før,a.etter,b.før,b.etter].map(Math.round)});ok('timene i spillet tar med tiden etter midnatt',r.join()==='0,240,240,300',r);await p.context().close()},
async()=>{ // Nyttår: økta gir ikke en ramme den ikke ga
  const L=[E('Alfa','2026-12-20T10:00+01:00','2026-12-20T20:30+01:00',630),E('Alfa','2026-12-31T23:30+01:00','2027-01-01T01:30+01:00',120)],p=await apne({...lag(L),__nu:'2027-01-01T12:00:00+01:00'},'okter'),r=await inne(p,()=>{const N=nyttIOkta(gameSess()[1]);return[N.k.m,N.ramme&&N.ramme[0]]});ok('nyttår: ingen ny ramme',Math.round(r[0])===660&&!r[1],r);await p.context().close()},
async()=>{ // Klokka stilles tilbake: 02:40 kommer to ganger
  const x=()=>E('Alfa','2026-10-25T00:30+02:00','2026-10-25T02:40+01:00',190),d=()=>({...data({'2026-10-25':{Alfa:190}},{apps:sp('Alfa'),sess:[x()]}),__nu:'2026-10-25T20:00:00+01:00'}),p=await apne(d(),'okter');
  const r=await inne(p,()=>{const x=store.sess[0],e=x.e,f=rettSlutt(x,klok(x.e)),a=[f,x.e-e,x.m];rettSlutt(x,'02:30');return[...a,(e-x.e)/6e4]});ok('Save uten endring tar ikke en time',r[0]===''&&r[1]===0&&r[2]===190,r);ok('02:30 er ti minutter før slutten',r[3]===10,r);await p.context().close()},
async()=>{ // Linjen for dagen følger klokka over, også når dagen har 23 eller 25 timer
  for(const[k,z,nå]of[['2026-10-25','+01:00','2026-10-25T23:30:00+01:00'],['2026-03-29','+02:00','2026-03-29T23:30:00+02:00']]){
    const L=[E('Alfa',k+'T18:00'+z,k+'T21:00'+z,180)],p=await apne({...data({[k]:{Alfa:180}},{apps:sp('Alfa'),sess:L,pc:[[L[0].s,L[0].e]],pcti:'2026-01-01'}),__nu:nå},'okter');await vent(p);
    const r=await plass(p,'.dgn i[data-okt]'),q=await plass(p,'.dgn .opc');/* Linjen begynner når den første økta gjør det, her 18. */ok(k+': 18 til 21 står på 18 til 21',r&&Math.abs(r[0])<.1&&Math.abs(r[1]-50)<.1&&await p.getAttribute('.akl','data-h')==='18',r);ok(k+': PC-en på samme sted',q&&Math.abs(q[0])<.1&&Math.abs(q[1]-50)<.1,q);
    const m=await inne(p,k=>{const a=+from(k),b=+from(pluss(k,1)),S=oktPc.length;return[a,b]&&document.querySelectorAll('.dgn i[data-okt]').length},k);ok(k+': én blokk',m===1,m);await p.context().close()}
  // En kort økt som begynner før klokka stilles og slutter etterpå
  const L=[E('Alfa','2026-10-25T02:50+02:00','2026-10-25T02:20+01:00',30)],p=await apne({...data({'2026-10-25':{Alfa:30}},{apps:sp('Alfa'),sess:L}),__nu:'2026-10-25T23:30:00+01:00'},'okter');await vent(p);
  const r=await inne(p,()=>dklStykker(gameSess(),key(store.sess[0].s),1).map(s=>[s.a,s.e]));ok('økta over skiftet finnes på Timeline',r.length===1&&Math.abs(r[0][1]-r[0][0]-.5)<.01,r);const w=await plass(p,'.dgn i[data-okt]');ok('og på linjen for dagen',w&&Math.abs(w[1]-2.08)<.1,w);
  await inne(p,()=>{dagForm='sum'});await p.gå('oversikt');await vent(p);const f=await inne(p,()=>[...document.querySelectorAll('.spf')].map(e=>e.style.width));ok('og i Your day',f.length===1&&parseFloat(f[0])>1,f);await p.context().close()},
async()=>{ // Du sitter ved PC-en etter midnatt
  const nå=+new Date('2026-12-27T00:30:00+01:00'),p=await apne({...data({'2026-12-26':{Kode:300},'2026-12-27':{Kode:30}},{apps:sp('Kode'),pc:[[nå-198e5,nå-6e4]],pcti:'2026-01-01'}),__nu:'2026-12-27T00:30:00+01:00'},'pc-tid'),r=await inne(p,()=>[pcKlokke(1),pcKlokke(0)]);ok('kvelden pågår fortsatt',/now$/.test(r[0]),r);await p.context().close()},
`;
// Sidens egne funksjoner, så tallene kan leses rett fra dem.
const inn=k=>k.replace("felles.slice(0,i)","felles.slice(0,i).replace('body:SIDEN','body:(j=>SIDEN.slice(0,j)+\";globalThis.INNE=s=>eval(s);\"+SIDEN.slice(j))(SIDEN.lastIndexOf(\"</script>\"))')");
new Function('require','__dirname','process',inn(felles.slice(0,i))+for_.replaceAll('`','\\`')+'\nawait Promise.all(['+deler+felles.slice(j))(require,__dirname,process);
