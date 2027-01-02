// Cards, World og Achievements, fem ønsker fra 2.1.2027: bilde på milepælene, albumet per spill, klippene bak kortet, kilometer dag for dag og veggen som tidslinje. Alt er oppdiktet. Kjør etter build.py: node side/ar200-test.js [mappe for bilder]
const fs=require('fs'),F=fs.readFileSync(__dirname+'/nyere-test.js','utf8'),A=Object.getPrototypeOf(async()=>{}).constructor;
const kode=F.slice(0,F.indexOf('await Promise.all([')).replace('(async()=>{const b','const b').replace("const NU=+new Date('2026-12-26T21:20:00+01:00'),","let NU=0;const ").replace('const apne=async(d,side,w=1400,egen=0)=>{','const apne=async(d,side,w=1400,egen=0,nu)=>{').replace('install({time:NU})','install({time:nu})').replace("'AltMulig/app/')]:JSON.stringify(d)}","'AltMulig/app/')]:JSON.stringify(d),...egen}")+`
const trykk=async(p,s)=>{await p.click(s);await p.clock.runFor(150)},mappe=process.argv[2],bilde=async(p,n)=>{if(mappe)await p.screenshot({path:mappe+'/ar200-'+n+'.png'})},T=s=>s.replace(/\\u00a0/g,' ');
const TID=s=>+new Date(s+'T20:00:00+01:00'),dagen=(nu,k)=>new Date(nu-k*864e5+36e5).toISOString().slice(0,10),JAN=TID('2027-01-02');
const bredde=async(p,w)=>{await p.setViewportSize({width:w,height:940});await new Promise(r=>setTimeout(r,120));await p.clock.runFor(150)};
const rent=async(p,n)=>ok(n+': ingen rare tall',!/NaN|Infinity|undefined|null|Invalid/.test(await p.innerHTML('#view')),(await p.innerHTML('#view')).match(/.{60}(NaN|Infinity|undefined|null|Invalid).{20}/)?.[0]);
const K=[];
// ar-milebilde: spillet du spilte mest sist du klarte det, i hele uka når det er uka som teller. Aldri et skjult spill.
K.push(async()=>{const S=(n,k,h,m)=>({n,s:JAN-k*864e5-(20-h)*36e5,e:JAN-k*864e5-(20-h)*36e5+m*6e4,m}),D={};for(let k=0;k<12;k++)D[dagen(JAN,k)]={Alfa:80,Beta:50,Hemmelig:k===2?400:0};D[dagen(JAN,3)].Beta=320;
  const x={apps:sp('Alfa','Beta','Hemmelig'),skjulte:['Hemmelig'],sess:[S('Beta',3,14,200),S('Hemmelig',2,14,300)]},p=await apne(data(D,x),'milepaeler',1400,1,JAN);
  const L=()=>p.evaluate(()=>Object.fromEntries([...document.querySelectorAll('[data-do=mmapne]')].map(b=>{const i=b.querySelector('.mmbi [data-ikn],.mmbi [data-pic],.mmbi [data-spill]');return[b.dataset.id,b.querySelector('.mmbi').innerHTML?(b.querySelector('.mmbi').innerHTML.match(/Alfa|Beta|Hemmelig/)||['?'])[0]:'']}))),R=await L();
  ok('uka har spillet med flest timer i uka, ikke det fra dagen',R.uke==='Beta',R);ok('dagen hopper over det skjulte',R.dag==='Alfa',R);ok('en økt i et skjult spill har ikke bilde',R.okt==='',R);ok('ti dager på rad viser spillet sitt',R.ti==='Beta',R);ok('det skjulte står ingen steder',!/Hemmelig/.test(await p.innerHTML('#view')));
  await rent(p,'milepælene');for(const w of[1400,1000,760,420]){await bredde(p,w);ok('milepælene får plass ved '+w,await p.bred()&&await p.evaluate(()=>{const e=document.querySelector('.mmbi');return e.offsetHeight===104&&e.offsetWidth===e.parentElement.clientWidth}));await bilde(p,'milebilde-'+w)}
  await p.locator('[data-do=mmapne]').first().focus();await p.keyboard.press('Enter');await p.clock.runFor(200);ok('Enter åpner milepælen',await p.evaluate(()=>/^#milepaeler.+/.test(location.hash)));await p.context().close();
  const ly=[];for(let i=0;i<101;i++)ly.push(0,3600+i*300,200);const E=data({[dagen(JAN,0)]:{Alfa:60}},{apps:sp('Alfa'),lytt:[['En sang','Artisten',200,'Plata']]});E.days[dagen(JAN,0)].ly=ly;const q=await apne(E,'milepaeler',1400,1,JAN);ok('sangen viser coveret',await q.locator('[data-id=sang] .mmbi [data-omsl]').count()===1,await q.t('#view'));await q.context().close()});

//NESTE
await Promise.all(K.map(f=>f().catch(e=>ok('krasj',false,e.stack))));ok('ingen feil på siden',!errs.length,errs);await b.close()`;
new A('require','__dirname','process',kode+';return[pass,feil]')(require,__dirname,process).then(([o,f])=>{console.log(o,'ok',f,'feil');process.exit(f?1:0)}).catch(e=>{console.log('FAIL',e.stack);process.exit(1)});
