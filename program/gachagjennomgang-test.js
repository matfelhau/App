// Gacha og Characters: dagen dailies hører til, og at det Mathias har rettet, alltid gjelder. node program/gachagjennomgang-test.js
// Bare små prøvefiler i en midlertidig mappe. Navnene og tallene er oppdiktede.
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),crypto=require('node:crypto'),a=require('node:assert/strict'),test=require('node:test'),{EventEmitter}=require('node:events');
const src=n=>require('./src/'+n),O=src('oppskrifter.js')({battlepass:src('battlepass.js')}),SD=src('sider.js')(),G='Genshin Impact',N='Neverness to Everness',H='Honkai: Star Rail',D=864e5;
// Verktøyet for lesingen er ikke her. Prøven hopper over sjekken av det, og bruker en leser som svarer med det prøven sier.
const start=(t,{liste=[],svar=()=>[],DIR=fs.mkdtempSync(path.join(os.tmpdir(),'gacha-'))}={})=>{
  t.after(()=>fs.rmSync(DIR,{recursive:true,force:true}));const put=(m,id,o)=>{const f=path.join(DIR,'opptak',m,id+'.json');fs.mkdirSync(path.dirname(f),{recursive:true});fs.writeFileSync(f,JSON.stringify(o))};
  const spawn=()=>{const c=new EventEmitter;c.pid=-1;c.kill=()=>{};c.stdout=Object.assign(new EventEmitter,{setEncoding(){}});c.stderr=new EventEmitter;c.stdin=Object.assign(new EventEmitter,{write(l){const o=JSON.parse(l.trim().split('\n')[1]);setImmediate(()=>c.stdout.emit('data',JSON.stringify({R:svar(o),til:o.l||60,ferdig:true})+'\n'))},end(){setImmediate(()=>c.emit('close',0))}});return c};
  const kilde=fs.readFileSync(path.join(__dirname,'src/leseopptak.js'),'utf8').replace(/for\(const H of HENT\)/,'for(const H of [])');
  const m={exports:{}};new Function('module','require','process',kilde)(m,require,process);
  const L=m.exports({fs,path,DIR,crypto,kode:{},oppskrifter:O,spawn,opptak:{exe:'ff',klar:async()=>{},liste:()=>liste,logg(){},rydd:async()=>{},stripe:async()=>({h:1080})},sidejobb:src('sidejobb.js'),sider:SD,kampjobb:src('kampjobb.js'),kamper:src('kamper.js'),kontroll:src('kontroll.js'),ledig:async()=>true,gittOpp:()=>false});L.SKRIV['lestvalg:']('1');
  return{L,put,DIR,les:k=>JSON.parse(L.LES[k]()),kjor:async n=>{const J=L.jobber.find(j=>j.navn===n);for(const j of J.finn())await J.kjor(j,{stopp:new AbortController().signal,pst(){}})}}};
const funn=(felt,t,til,v,tak,x={})=>({t,til,felt,v,tak,n:3,sikker:true,...x});

test('Siden med dailies sto fremme da dagen skiftet: de hører til dagen før',t=>{
  // Ny dag kl. 03.00 UTC. Siden sto der fra 02.59.40 til 03.00.25.
  const s=Date.UTC(2027,0,5,2,59),{put,les}=start(t);put('funn','okt0001',{v:O.VERSJON,n:H,type:'okt',s,l:900,e:[funn('daglig',40,85,500,500)]});
  const h=les('lesthendelser:');a.equal(h.length,1);a.equal(h[0].nokkel,H+'|dailies|2027-01-04');a.ok(h[0].kl<Date.UTC(2027,0,5,3),new Date(h[0].kl).toISOString());
  a.ok(les('lestsiste:')[H].daglig.kl<Date.UTC(2027,0,5,3));
});
test('Et tall Mathias har sagt ikke var der, kommer ikke tilbake når opptaket leses på nytt',async t=>{
  const v=path.join(os.tmpdir(),'gacha-v-'+process.pid+'.mp4');fs.writeFileSync(v,'x');t.after(()=>fs.rmSync(v,{force:true}));const s=Date.UTC(2027,0,5,18),x={id:'okt0001',n:G,type:'okt',s,l:60,f:v},R=[0,1,2].map(i=>({t:10+i,felt:'energi',v:148,tak:200,p:1,ok:true,n:1}));
  const p=start(t,{liste:[x],svar:o=>o.gjor==='opptak'?R:[]});await p.kjor('les');const e=p.les('lestsiste:')[G]?.energi;a.equal(e?.v,148);
  await p.L.SKRIV['lestrett:'](JSON.stringify({id:e.id,felt:'energi',t:e.t,v:null}));a.equal(p.les('lestsiste:')[G]?.energi,undefined);
  const kopi=p.les('lestalt:');
  // En ny utgave av oppskriftene leser alt om igjen.
  const f=path.join(p.DIR,'opptak/funn/okt0001.json'),o=JSON.parse(fs.readFileSync(f));fs.writeFileSync(f,JSON.stringify({...o,v:o.v-1}));const q=start(t,{DIR:p.DIR,liste:[x],svar:o=>o.gjor==='opptak'?R:[]});await q.kjor('les');a.equal(q.les('lestsiste:')[G]?.energi,undefined);
  // Heller ikke på en ny PC, der tallene kommer fra sikkerhetskopien.
  kopi.funn.okt0001.v--;const r=start(t,{liste:[x],svar:o=>o.gjor==='opptak'?R:[]});r.L.SKRIV['lesthent:'](JSON.stringify(kopi));await r.kjor('les');a.equal(r.les('lestsiste:')[G]?.energi,undefined);
});
const kar=(t,niva,x={})=>({t,til:t+4,type:'karakter',k:'Testina',d:{element:'Pyro',niva,maks:90,atk:1000+t},n:3,sikker:true,...x}),nyeste=(les,type)=>les('lestsider:').filter(e=>e.type===type&&e.k==='Testina').sort((a,b)=>a.kl-b.kl).at(-1);
test('Et nivå Mathias har rettet, blir ikke byttet med den samme feilen i et nytt opptak',async t=>{
  const s=Date.UTC(2027,0,5,18),p=start(t),tal=(t,L)=>({t,til:t+4,type:'talenter',k:'Testina',d:{element:'Pyro',nivaer:L},n:3,sikker:true});
  p.put('sider','okt0001',{v:SD.VERSJON,n:G,type:'okt',s,l:600,e:[kar(10,60),tal(20,[1,8,9])]});p.put('sider','okt0002',{v:SD.VERSJON,n:G,type:'okt',s:s+D,l:600,e:[kar(10,60),tal(20,[1,8,9])]});
  await p.L.SKRIV['lestkontrollrett:'](JSON.stringify({id:'okt0001',nr:'s|karakter|Testina|10',v:80}));await p.L.SKRIV['lestkontrollrett:'](JSON.stringify({id:'okt0001',nr:'s|talenter|Testina|20',v:[1,8,10]}));
  a.equal(nyeste(p.les,'karakter').d.niva,80);a.deepEqual(nyeste(p.les,'talenter').d.nivaer,[1,8,10]);
  // Resten av den nye siden gjelder fortsatt, og et nytt, høyere nivå også.
  a.equal(nyeste(p.les,'karakter').kl,s+D+14e3);p.put('sider','okt0003',{v:SD.VERSJON,n:G,type:'okt',s:s+2*D,l:600,e:[kar(10,90)]});const q=start(t,{DIR:p.DIR});a.equal(nyeste(q.les,'karakter').d.niva,90);
});
test('Rettes et tall i økten, gjelder det også klippet fra det samme øyeblikket',async t=>{
  const s=Date.UTC(2027,0,5,18),p=start(t);p.put('sider','klipp01',{v:SD.VERSJON,n:G,type:'klipp',s,l:60,e:[kar(30,60)]});p.put('sider','klipp02',{v:SD.VERSJON,n:G,type:'klipp',s:s+20e3,l:60,e:[kar(12,66)]});
  await p.L.SKRIV['lestkontrollrett:'](JSON.stringify({id:'klipp01',nr:'s|karakter|Testina|30',v:80}));a.equal(nyeste(p.les,'karakter').d.niva,80);
  p.put('funn','klipp01',{v:O.VERSJON,n:G,type:'klipp',s,l:60,e:[funn('energi',30,34,48,200,{sikker:false})]});p.put('funn','klipp02',{v:O.VERSJON,n:G,type:'klipp',s:s+20e3,l:60,e:[funn('energi',12,16,48,200,{sikker:false})]});
  const q=start(t,{DIR:p.DIR});await q.L.SKRIV['lestrett:'](JSON.stringify({id:'klipp01',felt:'energi',t:30,v:148}));const e=q.les('lestsiste:')[G].energi;a.equal(e.v,148);a.equal(e.sikker,true);
});
test('Når karakteren senere virkelig når tallet som var feil, gjelder det',async t=>{
  const s=Date.UTC(2027,0,5,18),p=start(t),tal=(t,L)=>({t,til:t+4,type:'talenter',k:'Testina',d:{element:'Pyro',nivaer:L},n:3,sikker:true}),put=(i,...e)=>p.put('sider','okt000'+i,{v:SD.VERSJON,n:G,type:'okt',s:s+i*D,l:600,e}),vises=type=>start(t,{DIR:p.DIR}).les('lestsider:').filter(e=>e.type===type).map(e=>type==='karakter'?e.d.niva:e.d.nivaer.join('/')).join(' ');
  put(1,kar(10,90),tal(20,[1,9,9]));await p.L.SKRIV['lestkontrollrett:'](JSON.stringify({id:'okt0001',nr:'s|karakter|Testina|10',v:80}));await p.L.SKRIV['lestkontrollrett:'](JSON.stringify({id:'okt0001',nr:'s|talenter|Testina|20',v:[1,6,9]}));
  // Den samme feilen, det rette tallet og feilen igjen: rettelsen står. Så et nytt tall, og da er 90 ikke en feil lenger.
  put(2,kar(10,90),tal(20,[1,9,9]));put(3,kar(10,80));put(4,kar(10,90));a.equal(vises('karakter'),'80 80 80 80');put(5,kar(10,85),tal(20,[1,7,9]));put(6,kar(10,90),tal(20,[1,9,9]));
  a.equal(vises('karakter'),'80 80 80 80 85 90');a.equal(vises('talenter'),'1/6/9 1/6/9 1/7/9 1/9/9');
});
