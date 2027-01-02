// Tallboksene øverst på en side: prosenten står i overskriften, strekene under tallene er på linje, og ingenting kuttes. Your graphs og Spending sier hva tallene gjelder. Kjør etter build.py: node side/tallbokser-test.js
const fs=require('fs'),felles=fs.readFileSync(__dirname+'/nyere-test.js','utf8'),i=felles.indexOf('await Promise.all(['),AsyncF=Object.getPrototypeOf(async()=>{}).constructor;
const kode=felles.slice(0,i).replace('(async()=>{const b','const b')+`

const fyll=(n,f)=>Object.fromEntries(Array.from({length:n},(_,k)=>[dag(k),f(k)])),apps={...sp('Alfa','Beta'),Claude:{c:'AI'},YouTube:{c:'Video'}};
const tid=async p=>{await p.gå('spill');await p.evaluate(()=>document.querySelector('.ss.faner [data-id=tid],[data-id=tid]')?.click());await p.clock.runFor(200)};
const D=fyll(60,k=>({Alfa:k<7?452:178,Beta:50,Claude:k<7?75:20,YouTube:25})),sess=Array.from({length:20},(_,k)=>({n:'Alfa',s:+new Date(dag(k)+'T12:00:00+01:00'),e:+new Date(dag(k)+'T14:0'+k%7+':00+01:00'),m:120+k%7})).reverse();
const ruter=p=>p.evaluate(()=>[...document.querySelectorAll('.kp>div')].map(d=>{const h=d.querySelector('h3'),e=h.querySelector('.d'),s=d.querySelector('p'),b=e?.getBoundingClientRect(),k=d.getBoundingClientRect(),q=document.createRange();q.selectNodeContents([...h.childNodes].find(n=>n.nodeType===3&&n.data.trim())||h.querySelector('.tph,.el')||h);const t=q.getBoundingClientRect(),a=d.querySelector('.kpa')?.getBoundingClientRect();return{t:h.textContent,topp:Math.round(k.top),strek:Math.round(s.getBoundingClientRect().top),kutt:s.scrollWidth>s.clientWidth+1,ved:!!d.querySelector('.v .d'),pros:!!e,inni:!e||b.right<=k.right&&b.left>=t.right&&Math.abs((b.top+b.bottom)/2-(t.top+t.bottom)/2)<4&&(!a||a.left>=t.right-2&&a.right<=b.left+2)}}));
await Promise.all([
...[1200,1240,1300,1366,1440].map(w=>async()=>{const p=await apne(data(D,{apps,sess}),'spill',w);await tid(p);await p.evaluate(()=>{const d=document.querySelectorAll('.kp>div')[2].querySelector('.d');d.textContent='+24%'});const r=await p.evaluate(()=>[...document.querySelectorAll('.kp>div')].slice(2,4).map(e=>[Math.round(e.querySelector('.v b').getBoundingClientRect().top),e.querySelector('h3').scrollWidth<=e.querySelector('h3').clientWidth]));ok('Longest session: på én linje, så tallet står på linje med det ved siden av, ved '+w,r[0][0]===r[1][0]&&r.every(x=>x[1]),r);await p.context().close()}),
...[1440,1300,1200,1000,420].map(w=>async()=>{
  const p=await apne(data(D,{apps,sess}),'pc-tid',w);
  for(const[s,n]of[['pc-tid',3],['spill',1],['uka',0]]){
    await p.gå(s);if(s==='spill')await tid(p);await p.clock.runFor(200);const R=await ruter(p),v=s+' '+w+': ';
    ok(v+'fire bokser',R.length===(v.startsWith('uka')?3:4)&&R.filter(r=>r.pros).length>=n,R);ok(v+'prosenten står i overskriften, ikke ved tallet',R.every(r=>!r.ved&&r.inni),R);
    ok(v+'strekene er på linje',R.every(r=>R.every(q=>q.topp!==r.topp||Math.abs(q.strek-r.strek)<=2)),R);ok(v+'ingen linje kuttes',!R.some(r=>r.kutt),R);
  }
  await p.context().close()}),
async()=>{ // Your week og Your graphs
  const p=await apne(data(D,{apps,sess}),'uka');ok('dager med spill: tallet er et snitt',/Days with games.*\\d on average|Days with games.* on average/.test(await p.t('#view'))&&!/on those days/.test(await p.t('#view')),await p.t('.kp'));
  await p.gå('graf');ok('siden heter det samme som i menyen',(await p.textContent('#head h1')).trim()==='Your graphs'&&!await p.locator('.tvei').count(),await p.t('#head'));
  ok('tallet på kortet er alt du har spilt',/in all$/.test(await p.textContent('.g .sum >> nth=0')),await p.textContent('.g .sum >> nth=0'));
  await p.click('[data-do=glagre]');await p.clock.runFor(150);await p.fill('#gnavn','Mine');await p.keyboard.press('Enter');await p.clock.runFor(300);ok('en lagret graf har veien tilbake',(await p.textContent('#head .tvei button')).trim()==='Your graphs'&&(await p.textContent('#head h1')).trim()==='Mine',await p.t('#head'));
  await p.click('#head .tvei button');await p.clock.runFor(200);ok('og den går til en ny graf',(await p.textContent('#head h1')).trim()==='Your graphs'&&await p.evaluate(()=>location.hash)==='#graf'&&!await p.locator('#head .tvei').count(),await p.t('#head'));await p.context().close()},
async()=>{ // Spending: pengene og timene som gir prisen, står ved siden av den
  const kj=(id,k,n,b)=>({id,d:dag(k),n,t:'topp',p:'Pakke',b,k:'selv'}),d=fyll(5,()=>({Alfa:120,Beta:60})),p=await apne(data(d,{apps,penger:{val:'kr',ab:[],kj:[kj('a',2,'Alfa',100),kj('b',40,'Alfa',900),kj('c',1,'Beta',50),kj('d',60,'Borte',300)]}}),'spending'),T=async s=>(await p.textContent(s)).replace(/\\u00a0/g,' ');
  const A=await p.evaluate(()=>[...document.querySelectorAll('.pzl1 .pzr')].map(e=>[e.querySelector('.pzh').textContent,e.dataset.tip||''].map(t=>t.replace(/\\u00a0/g,' '))));ok('bare prisen per time på raden',A[0][0]==='10 kr per hour',A);ok('timene når du peker, og hva som er betalt imens når bare noe er med',A[0][1]==='Played\\t10 h\\nPaid in that time\\t100 kr',A);
  ok('er alt med, står bare timene',A.some(a=>a[0]==='10 kr per hour'&&a[1]==='Played\\t5 h'),A);await p.context().close()}
].map(f=>f().catch(e=>{feil++;console.log('FAIL krasj '+e.stack.slice(0,700))})));ok('ingen feil på siden',!errs.length,errs);await b.close();console.log(pass,'ok',feil,'feil');process.exit(feil?1:0)`;
new AsyncF('require','__dirname','process',kode)(require,__dirname,process);
