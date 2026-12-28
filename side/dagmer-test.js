// Overview: stopp på kartet, og dagene rundt plassen i måneden. Settings: at alt er lagret. Kjør etter build.py: node side/dagmer-test.js
const fs=require('fs'),hele=fs.readFileSync(__dirname+'/norge-test.js','utf8'),AsyncF=Object.getPrototypeOf(async()=>{}).constructor;
let kode;new Function('require','__dirname','ut',hele.slice(hele.indexOf('const fs='),hele.indexOf('await Promise.all([\nasync()=>'))+'`;ut(kode)')(require,__dirname,k=>kode=k);
kode=kode.replace(/localStorage\.getItem\("altmulig-fane"\)\|\|localStorage\.setItem\("altmulig-fane","norge"\)/,'localStorage.setItem("altmulig-spillfane","tid")')+`
const T0=(k,h,m=0)=>+new Date(k+'T'+String(h).padStart(2,'0')+':'+String(m).padStart(2,'0')+':00+01:00');
// Økter: [spill, dag, time, minutter]. Dagene regnes ut av dem.
const lag=(L,mer={})=>{const d={},sess=[];for(const[n,k,h,m]of L){const D=d[k]||={a:{},h:Array(24).fill(0),ai:[]};D.a[n]=(D.a[n]||0)+m;sess.push({n,s:T0(k,h),e:T0(k,h)+m*6e4,m})}sess.sort((a,b)=>a.s-b.s);return raa(d,{sess,apps:{...sp(...new Set(L.map(x=>x[0]))),Skjult:{c:'Ikke mål'},...(mer.apps||{})},...mer.o})};
const send=(p,o)=>p.evaluate(o=>window.__send(o),o);
const B=process.env.BILDE;await Promise.all([
async()=>{ // Plassen, og feltet der du pleier å slutte
  const L=[];for(let i=0;i<40;i++)L.push(['Alfa',dag(i),i?21:19,i===3?200:i===5?190:i?100:150]);const d=lag(L);for(const k in d.days)d.days[k].h=Array.from({length:24},(_,h)=>k===dag(0)?h===19||h===20?70:0:h===21||h===22?50:0);
  const p=await apne(d,'oversikt');ok('plassen står på tallet',/ of your record, /.test(await p.t('.dmp >> nth=0')),await p.t('.kp'));if(B)await p.screenshot({path:B+'-1.png'});
  await trykk(p,'.dmp >> nth=0');ok('trykket velger ikke typen',await p.getAttribute('.kf >> nth=1','aria-pressed')==='false');const D=await p.alle('.dml button');ok('alle søylene er like lange',await p.evaluate(()=>new Set([...document.querySelectorAll('.dml .bar')].map(e=>Math.round(e.getBoundingClientRect().width))).size)===1);ok('dagene etter tid',/^1/.test(D[0])&&/^2/.test(D[1])&&/^3Today/.test(D[2])&&await p.locator('.dml [aria-current]').count()===1,D.slice(0,4));if(B)await p.screenshot({path:B+'-2.png'});await trykk(p,'.dml button >> nth=0');ok('trykk åpner dagen',!await p.evaluate(()=>document.getElementById('dlg').open)&&await p.getAttribute('[data-do=dagv][data-id="'+dag(3)+'"]','aria-pressed')==='true');
  await p.context().close()},
async()=>{ // Stoppene. 1901 km er 19010 meter, og Kristiansand er det første
  const d=lag([['Alfa',dag(0),12,60]]);d.days[dag(1)]={a:{Alfa:20},h:Array(24).fill(0),ai:[],mus:100,mt:{12:100}};Object.assign(d.days[dag(0)],{h:Array.from({length:24},(_,h)=>h>9&&h<20?40:0),mus:2900,mt:{12:1000,14:900,16:1000}});const p=await apne(d,'oversikt');await p.selectOption('#dagform','dogn');await p.clock.runFor(150);ok('ingen prikker over søylene',await p.locator('.dsy .col').count()===24&&!await p.locator('.hnd').count());if(B)await p.screenshot({path:B+'-3.png'});await p.selectOption('#dagform','sum');await p.context().close();
  for(const mt of[undefined,'x',{12:'a',13:-5},{}]){d.days[dag(0)].mt=mt;const q=await apne(d,'oversikt');ok('uten timer: '+JSON.stringify(mt),!/The mouse/.test(await q.t('#view'))&&!/NaN|undefined/.test(await q.t('#view')));await q.context().close()}},
...[1280,420].map(w=>async()=>{const p=await apne(lag([['Alfa',dag(0),12,60]]),'innstillinger',w);ok('lagret, '+w,await p.locator('.dmg>div').count()===3||!await p.locator('.dmg').count(),await p.t('#view').then(t=>t.slice(0,300)));ok('plass på '+w,await p.bred());if(B)await p.screenshot({path:B+'-i'+w+'.png'});await p.context().close()}),
].map(f=>f().catch(e=>{feil++;console.log('FAIL krasj '+e.stack.slice(0,700))})));ok('ingen feil på siden',!errs.length,errs);await b.close();console.log(pass,'ok',feil,'feil');process.exit(feil?1:0)`;
new AsyncF('require','__dirname','process',kode)(require,__dirname,process);
