// Sessions: tilbake dit du var, en ny visning begynner øverst, måneden i kanten når toppen, og radene i den åpne dagen. Alt er oppdiktet. Kjør etter build.py: node side/oktsted-test.js
// Verktøyene er de samme som i enokt-test.js.
const fs=require('fs'),felles=fs.readFileSync(__dirname+'/enokt-test.js','utf8'),i=felles.indexOf('\nawait Promise.all(['),j=felles.lastIndexOf('].map(f=>f().catch(');
const deler=String.raw`
async()=>{
  const L=[];for(let i=0;i<500;i++)L.push(S('Alfa',dag(i),'12:00',60),...(i%2?[S('Beta',dag(i),'18:00',i%3?34:100)]:[]));
  const p=await apne(lag(L),'okter'),rull=()=>p.evaluate(()=>Math.round(Math.max(document.scrollingElement.scrollTop,document.getElementById('main').scrollTop))),til=async y=>{await p.evaluate(y=>[document.scrollingElement,document.getElementById('main')].forEach(e=>e.scrollTo({top:y,behavior:'instant'})),y);await vent(p)},vis=async k=>{await p.evaluate(k=>document.querySelector('#nav [data-do=oktvis2][data-id="'+k+'"]').click(),k);await vent(p)};
  // Fra lista og tilbake.
  await vis('alle');await til(900);const y=await rull();ok('lista er rullet',y===900,y);await p.evaluate(()=>document.querySelectorAll('.oat tr[data-okt] td:nth-child(2)')[20].click());await vent(p);const y1=await rull();await p.evaluate(()=>document.querySelector('.bpk a').click());await vent(p);ok('økta begynner øverst',/^#okt\\//.test(await her(p))&&await rull()===0,[await her(p),await rull()]);
  await p.goBack();await vent(p);ok('tilbake fra økta: samme sted',await her(p)==='#okter'&&Math.abs(await rull()-y1)<2&&y1>500,[y1,await rull()]);
  await vis('lengst');ok('en ny visning begynner øverst',await rull()===0,await rull());
  // En gammel uke du åpnet selv, står åpen også etter siden til spillet.
  await vis('');const u=await p.getAttribute('.ukf>button >> nth=1','data-id');await p.evaluate(u=>document.querySelector('.ukf>button[data-id="'+u+'"]').click(),u);await vent(p);await p.evaluate(u=>document.querySelector('.uk[data-uke="'+u+'"] .ur').click(),u);await vent(p);await til(400);const y2=await rull(),apen=()=>p.evaluate(u=>!!document.querySelector('.uk[data-uke="'+u+'"] .ur[aria-expanded=true]'),u);ok('dagen er åpen',await apen()&&y2>200,y2);
  await p.evaluate(()=>location.hash='spill/Alfa');await vent(p);await p.goBack();await vent(p);ok('tilbake fra spillet: uka, dagen og stedet',await her(p)==='#okter'&&await apen()&&Math.abs(await rull()-y2)<2,[await apen(),y2,await rull()]);
  await p.evaluate(()=>location.hash='spill');await vent(p);await p.evaluate(()=>location.hash='okter');await vent(p);ok('fra menyen begynner den på nytt',await rull()===0&&!await apen(),[await rull(),await apen()]);
  // Måneden i kanten.
  await vis('mnd');await vis('');await p.evaluate(()=>document.querySelector('[data-do=kantmnd][data-id="2026-05"]').click());for(let i=0;i<12;i++)await vent(p);ok('måneden du trykker på, blir den du ser',/May/.test(await p.t('.okuk [aria-current]')),await p.t('.okuk [aria-current]'));
  // En økt i en lukket uke sier hvilket spill den er.
  await til(0);const st=p.locator('.ukf .ust u').first();await st.scrollIntoViewIfNeeded();await vent(p);const bx=await st.boundingBox();await p.mouse.move(bx.x+1,bx.y-60);await vent(p);await p.mouse.move(bx.x+1,bx.y+bx.height/2,{steps:3});for(let i=0;i<3;i++)await vent(p);const tt=await p.evaluate(()=>document.getElementById('titt')?.hidden===false&&document.getElementById('titt').innerText.replace(/\\s+/g,' ')||'');ok('boksen over streken i en lukket uke',/(Alfa|Beta) .*(1 h|34 min|1 h 40 min) .*\\d\\d:\\d\\d to \\d\\d:\\d\\d/.test(tt),tt);
  // Radene i den åpne dagen.
  await p.evaluate(()=>document.querySelectorAll('.ur[data-do=dag]')[1].click());await vent(p);const k=()=>p.evaluate(()=>[...document.querySelectorAll('.ud .okx')].map(r=>[r.querySelector('.rtk').getBoundingClientRect().left,r.querySelector('.slb').getBoundingClientRect().top-r.getBoundingClientRect().top,r.offsetHeight].map(Math.round)));
  for(const w of[1400,1000,760]){await p.setViewportSize({width:w,height:900});await vent(p);const R=await k();ok('klokkeslettene står under hverandre, én linje per økt, ved '+w,R.length===2&&R[0][0]===R[1][0]&&R.every(r=>r[1]<12&&r[2]<=50),R)}
  // Feltet for tiden kommer ikke tilbake når du angrer.
  await p.setViewportSize({width:1400,height:900});await p.evaluate(()=>document.querySelector('.ud .rtk').click());await vent(p);ok('feltet er åpent',await p.locator('#rett').count()===1);await p.evaluate(()=>document.querySelector('.ud .okx:has(#rett) .slb').click());await vent(p);await p.evaluate(()=>document.querySelector('[data-do=slettangre]').click());await vent(p);ok('angret: økta er der, uten feltet',await p.locator('.ud .okx').count()===2&&!await p.locator('#rett').count());await p.context().close()},
`;
new Function('require','__dirname','process',felles.slice(0,i)+'\nawait Promise.all(['+deler+felles.slice(j))(require,__dirname,process);
