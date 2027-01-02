// Det Mathias valgte 2.1.2027 for Time and stats, Sessions, Spending og Compare: hva som gikk opp og ned, ikonene i måneden, de eldre ukene, topp tre, spillet hver ukedag, listen med endringen og linjen for abonnementene.
// Alt er oppdiktet. Kjør etter build.py: node side/tid200-test.js [del av navnet på en prøve]
process.env.TZ='Europe/Oslo';const{chromium}=require(process.env.PLAYWRIGHT||'playwright'),fs=require('fs'),os=require('os'),T=require('./testhjelp.js'),mock=fs.readFileSync(__dirname+'/test.js','utf8').split('const mock=')[1].split('const D=')[0].trim().replace(/;$/,''),FIL='~/AppData/Local/AltMulig/app/data.json';
let pass=0,feil=0;const ok=(n,c,x='')=>{c?pass++:feil++;console.log((c?'ok   ':'FAIL ')+n,c?'':String(typeof x==='string'?x:JSON.stringify(x)).slice(0,700))};
const HTML=os.tmpdir()+'/tid200-'+process.pid+'.html';{const h=fs.readFileSync(__dirname+'/index.html','utf8'),i=h.lastIndexOf('</script>');fs.writeFileSync(HTML,h.slice(0,i)+';globalThis.INNE=s=>eval(s);'+h.slice(i))}process.on('exit',()=>fs.rmSync(HTML,{force:true}));
const NAA=+new Date('2026-12-28T21:00:00+01:00'),p2=x=>String(x).padStart(2,'0'),kl=(k,t,m=0)=>{const d=new Date(NAA);return+new Date(d.getFullYear(),d.getMonth(),d.getDate()-k,t,m)},dag=k=>{const d=new Date(kl(k,12));return d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate())};
// L er øktene som [dager siden, time, spill, minutter]. Dagene imellom er målt, også uten spill.
function data(L,x={},n=0){
  const days={},sess=[],N=Math.max(n,...L.map(r=>r[0]));for(let k=N;k>=0;k--)days[dag(k)]={a:{Discord:30},h:Array(24).fill(0),ai:[]};
  for(const[k,t,g,m]of L){const s=kl(k,Math.floor(t),Math.round(t%1*60));sess.push({n:g,s,e:s+m*6e4,m});const a=days[dag(k)].a;a[g]=(a[g]||0)+m}sess.sort((a,b)=>a.s-b.s);
  return{v:1,imported:true,hide:[],off:false,links:[],steam:[],days,sess,foer:{},apps:{...Object.fromEntries([...new Set(L.map(r=>r[2]))].map(n=>[n,{c:'Spill',p:'C:\\G\\'+n+'.exe'}])),Discord:{c:'Prat'}},...x};
}
const errs=[];let b;
async function apne(D,hash,{w=1400,modus='light'}={}){
  const p=await(await b.newContext({viewport:{width:w,height:1000},locale:'en-GB',timezoneId:'Europe/Oslo',reducedMotion:'reduce',colorScheme:modus})).newPage();p.on('pageerror',e=>{if(!/network error/i.test(e.message))errs.push(e.message)});await p.addInitScript(`(${mock})(${JSON.stringify({__own:true,[FIL]:JSON.stringify(D)})})`);T.rolig(p);await p.clock.install({time:NAA});await p.goto('file://'+HTML+'#'+hash);
  p.e=s=>p.evaluate(s=>INNE(s),s);p.vent=n=>p.clock.runFor(n||300);await T.til(p,()=>p.e('!!(store&&loaded)').catch(()=>0),{steg:200});await p.vent(600);p.alle=s=>p.evaluate(s=>[...document.querySelectorAll(s)].map(e=>e.innerText.replace(/\s+/g,' ').trim()),s);return p;
}
const min=t=>{const m=/^([+−]?)(?:([\d,]+) h)? ?(?:(\d+) min)?/.exec(t.trim());return(m[1]==='−'?-1:1)*((+(m[2]||'0').replace(/,/g,''))*60+(+m[3]||0))};
const bredt=p=>p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&document.querySelector('#main').scrollWidth<=document.querySelector('#main').clientWidth+1);
const P={
 async hvorfor(){
  let f=7;const r=()=>(f=f*16807%2147483647)/2147483647,L=[];for(let k=40;k>=0;k--)for(let i=0;i<3;i++)L.push([k,[9,13,18][i],'Game '+(1+Math.floor(r()*14)),20+r()*90]);
  const p=await apne(data(L,{skjulte:['Game 3']}),'spill');await p.e("(DO.sfane('tid'),DO.per('7'),1)");await p.vent();
  const rader=()=>p.evaluate(()=>[...document.querySelectorAll('.hvfp>div')].map(d=>[d.querySelector('span').textContent,d.querySelector('b').textContent]));
  const stemmer=async(t,nr=0)=>{const K=await p.evaluate(i=>{const d=document.querySelectorAll('.kp>div')[i];return[d.querySelector('.v b').textContent,d.querySelector('p').textContent]},nr),d=min(K[0])-min(K[1]),R=await rader(),h=await p.textContent('.hvfp header b'),s=R.reduce((a,x)=>a+min(x[1]),0);ok(t+': radene og overskriften går opp med de to tallene på boksen',d&&s===d&&min(h)===Math.abs(d)&&h.includes(d>0?'more':'less'),[K,h,d,s,R]);return R};
  await p.click('.hvfk');await p.vent();let R=await stemmer('Played');ok('få rader, og resten er Others',R.length===10&&R.at(-1)[0]==='Others',R);await p.click('[data-do=hvfalle]');await p.vent();R=await stemmer('alle');ok('de fra mest opp til mest ned',R.length>10&&R.every((x,i)=>!i||min(R[i-1][1])>=min(x[1])),R);
  ok('et skjult spill heter Hidden game',!(await p.innerHTML('.hvfp')).includes('Game 3"')&&!R.some(x=>x[0]==='Game 3'),R);
  // De samme tallene som i Most played, bortsett fra minuttet som forsvinner i avrundingen.
  await p.e('(DO.allespill(),1)');await p.vent();const M=Object.fromEntries(await p.evaluate(()=>[...document.querySelectorAll('.msp')].map(e=>[e.dataset.msp,e.querySelector('.d')?.textContent]))),ulikt=R.filter(([n,t])=>M[n]&&M[n]!=='Same'&&Math.abs(min(M[n])-min(t))>1);ok('som i Most played',Object.keys(M).length>5&&!ulikt.length,[M,ulikt]);
  await p.keyboard.press('Escape');await p.vent();ok('Escape lukker, og fokus er på prosenten',!await p.locator('.hvfp').count()&&await p.evaluate(()=>document.activeElement.matches('.hvfk')));await p.keyboard.press('Enter');await p.vent();ok('Enter åpner',await p.locator('.hvfp').count()===1);await p.mouse.click(1300,960);await p.vent();ok('et trykk utenfor lukker',!await p.locator('.hvfp').count());
  for(const q of['30','7']){await p.e(`(DO.per('${q}'),1)`);await p.vent()}await p.e("(DO.telle('Game 1'),1)");await p.vent();await p.click('.hvfk');await p.vent();R=await stemmer('uten Game 1');ok('og det du har tatt bort, er ikke med',!R.some(x=>x[0]==='Game 1'));
  await p.evaluate(()=>location.hash='pc-tid');await p.vent(600);ok('en ny side har ingen åpen boks',!await p.locator('.hvfp').count());const n=await p.locator('.kp>div').count();let sett=0;for(let i=0;i<n;i++){const k=p.locator('.kp>div').nth(i).locator('.hvfk');if(!await k.count())continue;await k.click();await p.vent();const t=await p.textContent(`.hvfp header b`);if(/^The same/.test(t))continue;await stemmer('PC time '+i,i);sett++}ok('prosentene på PC time også',sett>0,n);
  for(const w of[1000,760,420]){await p.setViewportSize({width:w,height:1000});await p.vent();ok('plass på '+w,await bredt(p)&&await p.evaluate(()=>{const r=document.querySelector('.hvfp').getBoundingClientRect(),m=document.querySelector('#main').getBoundingClientRect();return r.left>=m.left&&r.right<=m.right}))}
  await p.context().close();const q=await apne(data([[0,18,'Alfa',60]]),'spill');await q.e("(DO.sfane('tid'),1)");await q.vent();ok('uten en periode før er det ingen knapp',!await q.locator('.hvfk').count());await q.context().close()},

 async navnrad(){
  const L=[];for(let k=59;k>=0;k--){L.push([k,10,'Lang',k<21?200:320]);if(k%2)L.push([k,18,'Alfa & Beta',k<21?60:20]);if(k<21)L.push([k,20,'Ny',15])}for(let k=41;k>=0;k--)L.push([k,22,'Gjemt',10]);
  const p=await apne(data(L,{skjulte:['Gjemt']}),'to');await p.e("(DO.cmvis('dato'),1)");await p.vent();const rader=()=>p.evaluate(()=>[...document.querySelectorAll('.dphv tbody tr')].map(r=>[...r.cells].map(c=>c.textContent.trim()))),R=await rader();
  ok('navnet, begge tidene og endringen',R.length===5&&R.find(r=>r[0]==='Alfa & Beta')?.[3].startsWith('+')&&R.find(r=>r[0]==='Ny')?.slice(1).join()==='–,5 h 15 min,+5 h 15 min'&&R.find(r=>r[0]==='Gjemt')===undefined&&R.find(r=>r[0]==='Hidden game')?.[3]==='Same',R);
  ok('endringen er forskjellen mellom tallene som står der',R.every(r=>{const a=min(r[1]==='–'?'0 min':r[1]),b=min(r[2]==='–'?'0 min':r[2]),d=r[3]==='Same'?0:min(r[3]);return b-a===d}),R);ok('også over hundre timer',R.some(r=>/^1\d\d h$/.test(r[1])),R);
  const H=await p.alle('.dphv thead th');ok('over tallene står datoene som i valgene øverst',H[2]==='Change'&&(await p.alle('.dpkw [id^=dpn]')).every((t,i)=>t===H[i]),H);for(const w of[1000,760,420]){await p.setViewportSize({width:w,height:1000});await p.vent();ok('plass på '+w,await bredt(p)&&await p.evaluate(()=>{const t=document.querySelector('.dphv');return t.offsetWidth<=t.parentElement.clientWidth&&[...t.querySelectorAll('b')].every(b=>b.offsetWidth>12)}))}
  await p.context().close()},
};
(async()=>{b=await chromium.launch();for(const n in P)if(!process.argv[2]||n.includes(process.argv[2])){console.log('— '+n);await P[n]()}ok('ingen feil på siden',!errs.length,errs);await b.close();console.log(pass,'ok',feil,'feil');process.exit(feil?1:0)})().catch(e=>{console.error(e);process.exit(1)});
