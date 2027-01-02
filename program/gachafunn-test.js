// Achievements fra gacha-spill: sammenligningen mot listen, lageret, spørsmålene og det som vises. node program/gachafunn-test.js
// Navnene er oppdiktede. Skiltet selv er ikke prøvd her, for MAYA har ikke sett et ekte ennå. Leseren svarer med det prøven sier.
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),crypto=require('node:crypto'),zlib=require('node:zlib'),a=require('node:assert/strict'),test=require('node:test'),{EventEmitter}=require('node:events');
const src=n=>require('./src/'+n),O=src('oppskrifter.js')({battlepass:src('battlepass.js')}),SD=src('sider.js')(),GFM=src('gachafunn.js'),G='Genshin Impact',H='Honkai: Star Rail',Z='Zenless Zone Zero',D=864e5,S0=Date.UTC(2027,0,5,18);
const FYLL=Array.from({length:120},(_,i)=>['Filler '+String.fromCharCode(97+i%26).repeat(3)+' number '+(i+1000),'Do it',0]),NAVN=[['Nobody’s Left Behind','Help everyone',0],['Over — and Out','Say goodbye',0],['The Long Road (I)','Walk',0],['The Long Road (II)','Walk more',0],['Silver Lantern','Light it',0],['Silver Lantarn','Light it too',0],['Secret Garden Party','Hush',1],['Secret Garden Parti','Hush',1],['Perfect Timing','Be on time {NICKNAME}',0],['BOOM','Loud',0],['The {NICKNAME} Show','x',0]],LISTE=[...NAVN,...FYLL];
const srFil=L=>Buffer.from(JSON.stringify(Object.fromEntries(L.map(([title,desc,hide],i)=>[i,{title,desc,hide:!!hide}])))),giFil=L=>zlib.gzipSync(JSON.stringify({data:{English:{achievements:Object.fromEntries(L.map(([title,description,h],i)=>[i,{name:title,isHidden:!!h,stage1:{title,description}}]))}}}));
const start=(t,{liste=[],svar=()=>[],DIR=fs.mkdtempSync(path.join(os.tmpdir(),'gfunn-')),nett,ledig=async()=>true}={})=>{
  t.after(()=>fs.rmSync(DIR,{recursive:true,force:true}));let si=0;const logg=[],kall=[];
  const spawn=()=>{const c=new EventEmitter;c.pid=-1;c.kill=()=>{};c.stdout=Object.assign(new EventEmitter,{setEncoding(){}});c.stderr=new EventEmitter;c.stdin=Object.assign(new EventEmitter,{write(l){const o=JSON.parse(l.trim().split('\n')[1]);setImmediate(()=>c.stdout.emit('data',JSON.stringify({R:svar(o),til:o.l||60,ferdig:true})+'\n'))},end(){setImmediate(()=>c.emit('close',0))}});return c};
  const m={exports:{}};new Function('module','require','process',fs.readFileSync(path.join(__dirname,'src/leseopptak.js'),'utf8').replace(/for\(const H of HENT\)/,'for(const H of [])'))(m,require,process);
  const L=m.exports({fs,path,DIR,crypto,kode:{},oppskrifter:O,spawn,opptak:{exe:'ff',klar:async()=>{},liste:()=>liste,logg:t=>logg.push(t),rydd:async()=>{},stripe:async()=>({h:1080})},sidejobb:src('sidejobb.js'),sider:SD,kampjobb:src('kampjobb.js'),kamper:src('kamper.js'),kontroll:src('kontroll.js'),gachafunn:GFM,nett:async(v,vei)=>{kall.push(v+vei);if(nett)return nett(vei);const b=/StarRail/.test(vei)?srFil(LISTE):giFil(LISTE);return{arrayBuffer:async()=>b}},ledig,si:()=>si++,gittOpp:()=>false});L.SKRIV['lestvalg:']('1');
  const ro=async()=>{for(let i=0;i<12;i++)await new Promise(r=>setImmediate(r))};
  return{L,DIR,kall,logg,ro,si:()=>si,les:k=>JSON.parse(L.LES[k]()),K:id=>JSON.parse(L.LES['lestkontroll:']()).find(x=>x.id===id),rett:(id,nr,v)=>L.SKRIV['lestkontrollrett:'](JSON.stringify({id,nr,v})),angre:(id,nr)=>L.SKRIV['lestkontrollangre:'](JSON.stringify({id,nr})),kjor:async n=>{const J=L.jobber.find(j=>j.navn===n);for(const j of J.finn())await J.kjor(j,{stopp:new AbortController().signal,pst(){}});await ro()}}};
// Ett opptak med skilt: [sekund, tekst, antall bilder].
const V=path.join(os.tmpdir(),'gfunn-'+process.pid+'.mp4');fs.writeFileSync(V,'x');process.on('exit',()=>fs.rmSync(V,{force:true}));
const opp=(id,n,s,x={})=>({id,n,type:'okt',s,l:600,f:V,...x}),skilt=(...T)=>{const M=new Map;for(const[t,k,n=3]of T)for(let i=0;i<n;i++){const s=+(t+i*.5).toFixed(2);M.set(s,[...(M.get(s)||[]),{type:'skilt',k,d:{}}])}return[...M].sort((p,q)=>p[0]-q[0]).map(([t,e])=>({t,e}))};
const med=(R,ekstra)=>o=>o.gjor==='sider'?(typeof R==='function'?R(o):R):[];
const leste=async(t,n,R,x)=>{const p=start(t,{liste:[opp('okt0001',n,S0)],svar:med(R),...x});await p.kjor('les');await p.kjor('kamp');await p.kjor('side');return p};

test('Navnet på listen: apostrof, tankestrek og små lesefeil',()=>{
  const f=t=>GFM.finn(LISTE,t);a.equal(f("Nobody's Left Behind").navn,'Nobody’s Left Behind');a.equal(f('NOBODYS LEFT BEHIND').navn,'Nobody’s Left Behind');a.equal(f('Over - and Out').navn,'Over — and Out');a.equal(f('Over – and Out').navn,'Over — and Out');
  const r=f('Nobody’s Leff Behind');a.equal(r.navn,'Nobody’s Left Behind');a.equal(r.helt,false);a.equal(f('Something else entirely').navn,undefined);a.deepEqual(f('Something else entirely').forslag,[]);a.deepEqual(f('').forslag,[]);a.deepEqual(f('?!').forslag,[]);
});
test('To som passer like godt, blir aldri gjettet',()=>{
  const f=t=>GFM.finn(LISTE,t);let r=f('Silver Lantrn');a.equal(r.navn,undefined);a.deepEqual(r.forslag.sort(),['Silver Lantarn','Silver Lantern']);a.equal(f('Silver Lantern').navn,'Silver Lantern');
  // Ett tegn i (I) og (II) er ikke en lesefeil.
  a.equal(f('The Long Road (II)').navn,'The Long Road (II)');r=f('The Long Road (l)');a.equal(r.navn,undefined);a.ok(r.forslag.includes('The Long Road (I)'),r);
  // Like navn med ulike tegn: bare det som er helt likt.
  const L=[['O Captain, Mine','x',0],['O Captain! Mine!','y',0]];a.equal(GFM.finn(L,'O Captain! Mine!').navn,'O Captain! Mine!');a.equal(GFM.finn(L,'O Captain Mine').navn,undefined);
});
test('Navnet på en skjult achievement blir aldri et forslag',()=>{const r=GFM.finn(LISTE,'Secret Garden Partl');a.equal(r.navn,undefined);a.deepEqual(r.forslag,[]);a.equal(GFM.finn(LISTE,'Secret Garden Party').navn,'Secret Garden Party')});
test('Fra opptaket til siden, med tid og sted, og uten at sidene får noe nytt',async t=>{
  const p=await leste(t,H,skilt([100,"Nobody's Left Behind"],[100,'Over - and Out'],[300,'Secret Garden Party']));const L=p.les('gachafunn:');a.deepEqual(L.map(x=>x.navn).sort(),['Nobody’s Left Behind','Over — and Out','Secret Garden Party']);
  const x=L.find(x=>/^Nob/.test(x.navn));a.equal(x.kl,S0+1e5);a.equal(x.id,'okt0001');a.equal(x.t,100);a.equal(x.besk,'Help everyone');a.equal(L[0].navn,'Secret Garden Party');
  a.deepEqual(p.les('lestsider:'),[]);a.deepEqual(JSON.parse(fs.readFileSync(path.join(p.DIR,'opptak/sider/okt0001.json'))).e,[]);
  const K=p.K('okt0001');a.equal(K.st,'ferdig');a.equal(K.K.length,3);a.ok(K.K.every(k=>k.sikker&&k.felt==='funn'));
  // Ingenting om hvor mange som finnes eller mangler.
  a.ok(!/134|131|130|left|total/i.test(p.L.LES['gachafunn:']().replace(/Left/g,'')));
});
test('Listen hentes én gang i uka, bare når den trengs, og aldri når et spill er åpent',async t=>{
  let p=start(t);p.les('gachafunn:');await p.ro();a.equal(p.kall.length,0);p=await leste(t,G,skilt([10,'Perfect Timing']));a.equal(p.kall.length,1);a.match(p.kall[0],/^raw\.githubusercontent\.com\/theBowja\/genshin-db-dist\//);a.equal(p.les('gachafunn:')[0].navn,'Perfect Timing');a.equal(p.les('gachafunn:')[0].besk,undefined);a.ok(p.si()>0);
  for(let i=0;i<3;i++){p.les('gachafunn:');await p.ro()}a.equal(p.kall.length,1);const q=start(t,{DIR:p.DIR});q.les('gachafunn:');await q.ro();a.equal(q.kall.length,0);
  const f=path.join(p.DIR,'opptak/gachalister.json'),o=JSON.parse(fs.readFileSync(f));o[G].t-=8*D;fs.writeFileSync(f,JSON.stringify(o));const aapent=start(t,{DIR:p.DIR,ledig:async()=>false});aapent.les('gachafunn:');await aapent.ro();a.equal(aapent.kall.length,0);const r=start(t,{DIR:p.DIR});r.les('gachafunn:');await r.ro();a.equal(r.kall.length,1);
  // Svarer kilden med noe annet, står den gamle listen.
  o[G].t-=8*D;fs.writeFileSync(f,JSON.stringify(o));const s=start(t,{DIR:p.DIR,nett:async()=>({arrayBuffer:async()=>Buffer.from('<html>')})});s.les('gachafunn:');await s.ro();a.equal(s.kall.length,1);a.ok(JSON.parse(fs.readFileSync(f))[G].L.length>100);a.equal(s.les('gachafunn:').length,1);
});
test('Uten listen spør MAYA ikke med en gang, og viser ingenting',async t=>{
  const nede=async()=>{throw Error('NETT: nett')},p=await leste(t,H,skilt([10,'Silver Lantern']),{nett:nede});a.deepEqual(p.les('gachafunn:'),[]);a.equal(p.K('okt0001').K.length,0);
  const f=path.join(p.DIR,'opptak/gachalister.json'),o=JSON.parse(fs.readFileSync(f));o[H].feil-=4*D;fs.writeFileSync(f,JSON.stringify(o));const q=start(t,{DIR:p.DIR,nett:nede,liste:[opp('okt0001',H,S0)]});a.equal(q.K('okt0001').K[0].v,'Silver Lantern');
  const r=start(t,{DIR:p.DIR,liste:[opp('okt0001',H,S0)]});r.les('gachafunn:');await r.ro();a.equal(r.les('gachafunn:')[0].navn,'Silver Lantern');
});
test('Et kort navn som bare sto i ett bilde, er ikke nok',async t=>{const p=await leste(t,H,skilt([10,'BOOM',1],[200,'Perfect Timing',1]));a.deepEqual(p.les('gachafunn:').map(x=>x.navn),['Perfect Timing']);const k=p.K('okt0001').K.find(k=>!k.sikker);a.equal(k.v,'BOOM')});
test('Zenless har ingen liste: MAYA spør, og svaret gjelder også klippet og neste gang',async t=>{
  const E=skilt([50,'Right on the Dot'],[200,'Not This One']),p=start(t,{liste:[opp('okt0001',Z,S0),opp('klipp01',Z,S0+D,{type:'klipp'})],svar:med(o=>E)});await p.kjor('les');await p.kjor('kamp');await p.kjor('side');a.equal(p.kall.length,0);a.deepEqual(p.les('gachafunn:'),[]);let K=p.K('okt0001');a.equal(K.st,'sjekk');a.equal(K.K.length,2);
  const nr=K.K.find(k=>/Dot/.test(k.v)).nr;await p.rett('okt0001',nr,'Right on the Dot!');let L=p.les('gachafunn:');a.equal(L.length,1);a.equal(L[0].navn,'Right on the Dot!');a.equal(L[0].kl,S0+5e4);a.equal(p.K('klipp01').K.find(k=>/Dot/.test(k.v)).sikker,true);
  // Ikke en achievement: borte begge steder, og kan angres.
  const nei=p.K('okt0001').K.find(k=>/Not/.test(k.v)).nr;await p.rett('okt0001',nei,null);a.equal(p.K('okt0001').K.length,1);a.equal(p.K('klipp01').K.length,1);p.angre('okt0001',nei);a.equal(p.K('okt0001').K.find(k=>/Not/.test(k.v)).sikker,false);a.equal(p.K('klipp01').K.length,2);
  p.angre('okt0001',nr);a.deepEqual(p.les('gachafunn:'),[]);for(const v of['','   ','?!','x'.repeat(81),5,['x']])await a.rejects(p.rett('okt0001',nr,v),/EINVAL/);await a.rejects(p.rett('okt0001','a|skilt|99|50','x'),/ENOENT/);
});
test('Den samme achievementen i to opptak er én, med den første tiden',async t=>{
  const p=start(t,{liste:[opp('okt0001',H,S0),opp('klipp01',H,S0+95e3,{type:'klipp',l:20}),opp('okt0002',H,S0+D)],svar:med(o=>skilt([o.l===20?5:100,'Perfect Timing']))});await p.kjor('les');await p.kjor('kamp');await p.kjor('side');const L=p.les('gachafunn:');a.equal(L.length,1);a.equal(L[0].kl,S0+1e5);
});
test('Lest litt forskjellig fra bilde til bilde er ett skilt',async t=>{const p=await leste(t,H,[...skilt([10,'Over and Oul',1]),...skilt([10.5,'Over - and Out',3])]);a.equal(p.K('okt0001').K.length,1);a.equal(p.les('gachafunn:')[0].navn,'Over — and Out')});
test('Leses opptaket på nytt, står svarene, og det samme spørres ikke om igjen',async t=>{
  let E=skilt([50,'Right on the Dot'],[200,'Blurry thing']);const p=start(t,{liste:[opp('okt0001',Z,S0)],svar:med(()=>E)});await p.kjor('les');await p.kjor('kamp');await p.kjor('side');await p.rett('okt0001',p.K('okt0001').K.find(k=>/Dot/.test(k.v)).nr,'Right on the Dot');
  const f=path.join(p.DIR,'opptak/sider/okt0001.json'),o=JSON.parse(fs.readFileSync(f));fs.writeFileSync(f,JSON.stringify({...o,v:1}));E=skilt([50.2,'Right on the Dof'],[200,'A Clear Thing']);const q=start(t,{DIR:p.DIR,liste:[opp('okt0001',Z,S0)],svar:med(()=>E)});await q.kjor('les');await q.kjor('side');
  const K=q.K('okt0001').K;a.deepEqual(K.map(k=>[k.v,k.sikker]),[['A Clear Thing',false],['Right on the Dot',true]]);
});
test('Sletting tar spillet, angre og sikkerhetskopien henter det tilbake',async t=>{
  const p=start(t,{liste:[opp('okt0001',H,S0),opp('okt0002',Z,S0)],svar:med(()=>skilt([50,'Perfect Timing']))});await p.kjor('les');await p.kjor('kamp');await p.kjor('side');await p.rett('okt0002',p.K('okt0002').K[0].nr,'Perfect Timing');a.equal(p.les('gachafunn:').length,2);const kopi=p.les('lestalt:');a.equal(kopi.gachafunn.length,2);
  p.L.SKRIV['lestslett:'](JSON.stringify([H]));a.deepEqual(p.les('gachafunn:').map(x=>x.spill),[Z]);p.L.SKRIV['lesthent:'](JSON.stringify({...kopi,angre:true,spill:[H]}));a.equal(p.les('gachafunn:').length,2);p.L.SKRIV['lesthent:'](JSON.stringify(kopi));a.equal(p.les('lestalt:').gachafunn.length,2);
  p.L.SKRIV['lestslett:']('');a.deepEqual(p.les('gachafunn:'),[]);const q=start(t);q.L.SKRIV['lesthent:'](JSON.stringify({...kopi,gachafunn:[...kopi.gachafunn,{i:'x'},null,5,{...kopi.gachafunn[0],n:'Hades II',t:9}]}));a.equal(q.les('gachafunn:').length,2);
});
test('Går et opptak bort, står achievementen igjen',async t=>{const liste=[opp('okt0001',H,S0)],p=start(t,{liste,svar:med(()=>skilt([50,'Perfect Timing']))});await p.kjor('les');await p.kjor('kamp');await p.kjor('side');liste.length=0;p.L.glem('okt0001');a.equal(p.les('gachafunn:').length,1)});
test('En ødelagt fil tas vare på, og siden får en tom liste',t=>{const DIR=fs.mkdtempSync(path.join(os.tmpdir(),'gfunn-'));fs.mkdirSync(path.join(DIR,'opptak'));fs.writeFileSync(path.join(DIR,'opptak/gachafunn.json'),'{"nr":');const p=start(t,{DIR});a.deepEqual(p.les('gachafunn:'),[]);a.ok(fs.existsSync(path.join(DIR,'opptak/gachafunn.json.skadet')))});
test('Ingen av spillene har en leser for skiltet før den er målt på et ekte bilde',()=>{a.ok(SD.SPILL.every(s=>!s.skilt));const e=SD.bilde({navn:H,les:[],skilt:L=>L.filter(x=>x.y<99).map(x=>x.t)},[{t:'  Perfect   Timing ',x:5,y:5,b:90,h:20,p:1},{t:'x',x:5,y:500,b:9,h:9,p:1}],null);a.deepEqual(e,[{type:'skilt',k:'Perfect Timing',d:{}}])});
test('Tre år med achievements er raskt',async t=>{
  const DIR=fs.mkdtempSync(path.join(os.tmpdir(),'gfunn-'));fs.mkdirSync(path.join(DIR,'opptak'));const L=Array.from({length:2000},(_,i)=>['Made up name '+i.toString(36)+' of '+(i*7919).toString(36),'x',0]);fs.writeFileSync(path.join(DIR,'opptak/gachalister.json'),JSON.stringify({[H]:{t:Date.now(),L}}));
  fs.writeFileSync(path.join(DIR,'opptak/gachafunn.json'),JSON.stringify({nr:2100,e:Array.from({length:2100},(_,i)=>({i,id:'okt'+String(i%900).padStart(4,'0'),n:H,spill:H,kl:S0-i*4e6,t:i%600,til:i%600+2,lest:i<2000?L[i][0]:'Nothing like it '+i,antall:3,...(i<2000?{navn:L[i][0]}:{})}))}));
  const p=start(t,{DIR,liste:Array.from({length:900},(_,i)=>opp('okt'+String(i).padStart(4,'0'),H,S0-i*1e7))});let T=performance.now();a.equal(p.les('gachafunn:').length,2000);const A=performance.now()-T;p.les('lestkontroll:');T=performance.now();p.les('lestkontroll:');const B=performance.now()-T;console.log('   ',A.toFixed(0)+' ms til listen,',B.toFixed(0)+' ms til kontrollsiden');a.ok(A<400,A);a.ok(B<1500,B);
});
