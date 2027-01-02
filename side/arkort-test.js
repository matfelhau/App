// Cards og Achievements, seks ønsker fra 2.1.2027: plass på veien, programmer og rammer på vei, fjoråret bak kurven, søk i prestasjonene og det som mangler. Alt er oppdiktet. Kjør etter build.py: node side/arkort-test.js [mappe for bilder]
const fs=require('fs'),F=fs.readFileSync(__dirname+'/nyere-test.js','utf8'),A=Object.getPrototypeOf(async()=>{}).constructor;
const kode=F.slice(0,F.indexOf('await Promise.all([')).replace('(async()=>{const b','const b').replace("const NU=+new Date('2026-12-26T21:20:00+01:00'),","let NU=0;const ").replace('const apne=async(d,side,w=1400,egen=0)=>{','const apne=async(d,side,w=1400,egen=0,nu)=>{').replace('install({time:NU})','install({time:nu})')+`
const trykk=async(p,s)=>{await p.click(s);await p.clock.runFor(150)},mappe=process.argv[2],bilde=async(p,n)=>{if(mappe)await p.screenshot({path:mappe+'/arkort-'+n+'.png'})},T=s=>s.replace(/\\u00a0/g,' ');
const TID=s=>+new Date(s+'T20:00:00+01:00'),dagen=(nu,k)=>new Date(nu-k*864e5+36e5).toISOString().slice(0,10),JAN=TID('2027-01-02');
const bredde=async(p,w)=>{await p.setViewportSize({width:w,height:940});await new Promise(r=>setTimeout(r,120));await p.clock.runFor(150)};
const rent=async(p,n)=>ok(n+': ingen rare tall',!/NaN|Infinity|undefined|null|Invalid/.test(await p.innerHTML('#view')),(await p.innerHTML('#view')).match(/.{60}(NaN|Infinity|undefined|null|Invalid).{20}/)?.[0]);
const K=[];
// ar-bunke: fem kort med nesten like mange timer før Silver. Ingen dekker en annen, og rekkefølgen er den samme. Under 720 går veien i smale svinger, og der er det som før.
K.push(async()=>{const D={[dagen(JAN,200)]:{Aa:1140,Bb:2640,Cc:2700,Dd:2760,Ee:2940,Solv:3600}},p=await apne(data(D,{apps:sp('Aa','Bb','Cc','Dd','Ee','Solv')}),'veien',1400,0,JAN);
  for(const w of[1400,1150,1000,760]){await bredde(p,w);ok('veien får plass ved '+w,await p.bred());await bilde(p,'bunke-'+w);if(w<1100)continue;const r=await p.evaluate(()=>{const E=[...document.querySelectorAll('.vko')].map(e=>[e.dataset.id,e.getBoundingClientRect()]).filter(q=>q[0]!=='Solv').sort((a,b)=>a[1].left-b[1].left);return{rekke:E.map(q=>q[0]).join(),dekker:E.slice(1).map((q,i)=>Math.round(E[i][1].right-q[1].left)).filter(v=>v>1),silver:[...document.querySelectorAll('.vst')][1].getBoundingClientRect().right-E.at(-1)[1].left}});
   ok('kortene før Silver dekker ikke hverandre ved '+w,!r.dekker.length,r);ok('samme rekkefølge, og ingen er forbi Silver ved '+w,r.rekke==='Aa,Bb,Cc,Dd,Ee'&&r.silver>0,r);}await rent(p,'veien');await p.context().close()});
//NESTE
await Promise.all(K.map(f=>f().catch(e=>ok('krasj',false,e.stack))));ok('ingen feil på siden',!errs.length,errs);await b.close()`;
new A('require','__dirname','process',kode+';return[pass,feil]')(require,__dirname,process).then(([o,f])=>{console.log(o,'ok',f,'feil');process.exit(f?1:0)}).catch(e=>{console.log('FAIL',e.stack);process.exit(1)});
