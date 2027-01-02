// De første dagene i en ny periode: januar, mandag morgen og den første i en vanlig måned, med to års oppdiktede data. Kjør etter build.py: node side/nyperiode-test.js
// Sidene skal ikke love noe de ikke vet ennå: ingen -100%, ingen prosent mot nesten ingenting, ingen strek for ting som ikke har skjedd, og ingen årsoppsummering.
// Perioder som er ferdige, skal vise de samme tallene hver dag etterpå.
//   node side/nyperiode-test.js 2027-01-05          bare øyeblikkene som begynner slik
//   SKRIV=for.json node side/nyperiode-test.js      skriver de ferdige periodene til en fil
//   MOT=for.json node side/nyperiode-test.js        sammenligner dem med en annen utgave av MAYA
process.env.TZ='Europe/Oslo';const{chromium}=require(process.env.PLAYWRIGHT||'playwright'),fs=require('fs'),os=require('os'),lag=require('./talldata.js'),FIL='~/AppData/Local/AltMulig/app/data.json';
const mock=fs.readFileSync(__dirname+'/test.js','utf8').split('const mock=')[1].split('const D=')[0].trim().replace(/;$/,''),HTML=os.tmpdir()+'/nyperiode-'+process.pid+'.html';{const h=fs.readFileSync(__dirname+'/index.html','utf8'),i=h.lastIndexOf('</script>');fs.writeFileSync(HTML,h.slice(0,i)+';globalThis.INNE=s=>eval(s);'+h.slice(i))}process.on('exit',()=>fs.rmSync(HTML,{force:true}));
let pass=0,feil=0;const ok=(n,L)=>{L.length?feil++:pass++;console.log((L.length?'FAIL ':'ok   ')+n+(L.length?'\n'+[...new Set(L)].map(x=>'       '+x).join('\n'):''))};
// [klokka, når dataene slutter]. Slutter de før klokka, er ingenting brukt i den nye perioden.
const TIDER=[['2027-01-01T13:00'],['2027-01-02T12:20'],['2027-01-05T20:10'],['2027-01-15T20:10'],['2027-01-31T20:10'],['2027-04-01T20:10'],
  ['2027-01-01T08:00','2026-12-31T23:50'],['2027-01-02T12:00','2026-12-31T23:50'],['2027-01-05T12:00','2026-12-31T23:50'],['2027-01-15T12:00','2026-12-31T23:50'],['2027-02-08T07:30','2027-02-07T23:20'],['2027-04-01T08:00','2027-03-31T23:20']].filter(t=>!process.argv[2]||t[0].startsWith(process.argv[2]));
const SIDER={
  overview:['oversikt'],
  uka:['uka'],
  timestats:['spill',`sfane='tid';haAar='';peri={v:'aar'}`],
  pcaar:['pc-tid',`pcFane='pcover';peri={v:'aar'}`],
  pckal:['pc-tid',`pcFane='pckal'`],
  allgames:['stats/games'],
  allpc:['stats/pc'],
  allmusic:['stats/music'],
  allai:['stats/ai'],
  cards:['samlekort',`serie=iAar();valgt='';krRamme=''`],
  album:['albumet'],
  frames:['jakten',`kfVis='hunt'`],
  framesaar:['jakten',`kfVis='aar';kfAar=iAar()`],
  framesrace:['jakten',`kfVis='race'`],
  snart:['snart'],
  league:['challenges',`fane='league';lgSide='u'`],
  lgcup:['challenges',`fane='league';lgSide='c'`],
  market:['challenges',`fane='market'`],
  arcade:['challenges',`fane='alt'`],
  milepaeler:['milepaeler'],
  spending:['spending',`pzAar=iAar()`],
  prest:['prest',`pqVis='mnd';pqAar=iAar();pqSp='';pqM=''`],
  sessweeks:['okter',`oktV=''`],
  sessmnd:['okter',`oktV='mnd'`],
  sessaar:['okter',`oktV='aar';oaV=0`],
  sesshabits:['okter',`oktV='vaner'`],
  muuke:['musikk',`muFane='muover';draw();msPer='uke';msBak=0`],
  mumnd:['musikk',`muFane='muover';draw();msPer='mnd';msBak=0`],
  muaar:['musikk',`muFane='muover';draw();msPer='aar';msBak=0`],
  aitid:['ai',`aiFane='aitid';peri={v:'aar'}`],
  gacha:['gacha']};
// Perioder som er ferdige. Teksten på siden skal være den samme uansett hvilken dag du ser på den.
const DES=`peri={fra:'2026-12-01',til:'2026-12-31'};motV='f'`,FERDIG={'Time and stats 2026':['spill',`sfane='tid';peri=null;haAar='2026'`],'Time and stats desember':['spill',`sfane='tid';haAar='';sptAar='2026';${DES}`],'PC time desember':['pc-tid',`pcFane='pcover';${DES}`],'Cards 2026':['samlekort',`serie='2026';valgt='';krRamme=''`],'Frames 2026':['jakten',`kfVis='aar';kfAar='2026'`],'Spending 2026':['spending',`pzAar='2026'`],'Achievements 2026':['prest',`pqVis='mnd';pqAar='2026';pqSp='';pqM=''`],'Sessions 2026':['okter',`oktV='aar';oaV=2026`],'Sessions desember':['okter',`oktV='mnd';mnd='2026-12'`],'Music 2026':['musikk',`muFane='muover';draw();msPer='aar';msBak=+iAar()-2026`],'Music desember':['musikk',`muFane='muover';draw();msPer='mnd';msBak=(+iAar()-2026)*12+new Date().getMonth()-11`],'AI Time desember':['ai',`aiFane='aitid';${DES}`]};
// Reglene: hver får det som står på siden, som [tekst, tekst, ...], og gir det som er galt.
const par=(L,f)=>L.flatMap((x,i)=>f(x,i)?[L.slice(Math.max(0,i-2),i+3).join(' | ')]:[]),del=(L,a,b)=>{const i=L.indexOf(a);if(i<0)return[];const j=b?L.indexOf(b,i+1):-1;return L.slice(i+1,j<0?undefined:j)},PST=/^[+−]\d+%$/;
const REGLER=[
  ['rare tall',(s,L)=>par(L,x=>/NaN|Infinity|undefined|Invalid Date|\bnull\b/.test(x))],
  ['−100%',(s,L)=>s==='market'?[]:par(L,x=>x==='−100%')],
  ['årsoppsummeringen synes',(s,L,x)=>x.i<'2027-12'?par(L,x=>/^Your year$|Your 20\d\d is ready/.test(x)):[]],
  ['prosent når perioden bare er i dag',(s,L,x)=>['timestats','pcaar'].includes(s)&&x.i.endsWith('01-01')?par(L.slice(0,40),x=>PST.test(x)):[]],
  ['spill som ikke er spilt i perioden',(s,L)=>s==='timestats'?par(del(L,'Most played','Your days'),(x,i)=>x==='0 sessions'):[]],
  ['helgen før det er helg',(s,L,x)=>/^all/.test(s)&&x.ukedag<5?par(L,(x,i)=>L[i-2]==='On weekends'&&/%$/.test(x)):[]],
  ['kappløp før noen er framme',(s,L)=>s==='framesrace'&&/ is in \w+ yet\./.test(L.join(' '))?par(L,x=>/got there first/.test(x)||x==='–'):[]],
  ['musikk mot nesten ingenting',(s,L,x)=>s==='muaar'&&x.i.slice(5)<'01-07'||s==='mumnd'&&+x.i.slice(8)<7?par(L,x=>PST.test(x)||/^(Up \d+|Down \d+|Back)$/.test(x)):[]],
  ['Most used uten noe brukt',(s,L,x)=>s==='overview'&&x.tomDag?par(del(L,'Most used'),x=>x==='–'):[]],
  ['poeng i League uten spill',(s,L,x)=>s==='league'&&x.tomUke?par(L,x=>{const c=x.split('\t').slice(-4);return /^\d+$/.test(c.at(-1))&&c.length===4&&(c[0]==='0%'||c[2]!=='0')}):[]],
  ['Per hour played uten tall',(s,L)=>s==='spending'?par(L,(x,i)=>L[i-1]==='Per hour played'&&x==='–'):[]],
  ['spill som aldri rører seg på Arcade',(s,L)=>s==='arcade'?par(L,(x,i)=>x==='0.0%'&&L[i-1]==='10.0'):[]],
];
// Det på siden for en ferdig periode som med vilje handler om nå: rekka du er på, de siste to timene, ukedagene og klokka de siste ukene, det som er bygget denne uka, boksen for denne måneden, det som kommer, det du kan spille igjen i Music, og året bak en dato.
const FAST=L=>{const ut=[];for(let i=0;i<L.length;i++){const x=L[i];if(x==='Your days'||x==='Built this week'||/^When you use /.test(x))break;if(x==='Last two hours'){while(i<L.length&&L[i]!=='On the PC')i++;i--;continue}if(x==='Play again'){while(i<L.length&&L[i]!=='Listened')i++;i--;continue}if(x==='Coming up'){while(i<L.length&&L[i]!=='Where it went')i++;i--;continue}
  if(x==='Days in a row'){i++;while(/^(Record|Start a (?:session|chat) today|Play today to start)$/.test(L[i+1]))i++;continue}if(x==='January'&&/kr$/.test(L[i+1])){i+=2;continue}if(/games? did not answer/.test(x)){i++;continue}if(/^(Still going|Ended 31 December|Went on into 2027)$/.test(x))continue;ut.push(x.replace(/, yesterday$/,', 31 Dec').replace(/(\d+ \w+) 2026$/,'$1'))}return ut};
(async()=>{const b=await chromium.launch(),F={};
const kjor=async([tid,slutt])=>{const naa=+new Date(tid),D=lag(slutt?+new Date(slutt):naa),t=tid+(slutt?', ingenting brukt':'');for(const k in D.days)if(k<'2025-01-01')delete D.days[k];D.sess=D.sess.filter(x=>x.s>=+new Date(2025,0,1));
  const p=await(await b.newContext({viewport:{width:1300,height:900},timezoneId:'Europe/Oslo',locale:'en-GB'})).newPage(),AV=[];p.on('pageerror',e=>{if(!/network error/.test(e.message))AV.push('feil på siden: '+e.message)});await p.clock.install({time:naa});
  await p.addInitScript(`(${mock})(${JSON.stringify({__own:true,[FIL]:JSON.stringify(D),'steamnokkel:':'1','steamauto:':'1','~/AppData/Local/AltMulig/app/prestasjoner.json':JSON.stringify({spill:lag.prestasjoner(slutt?+new Date(slutt):naa)})})})`);await p.goto('file://'+HTML);
  const e=s=>p.evaluate(s=>INNE(s),s),vent=async ms=>{await p.clock.runFor(ms);await new Promise(r=>setTimeout(r,25))};for(let i=0;i<200&&!await e('!!(store&&loaded)').catch(()=>0);i++)await vent(200);await vent(3000);await p.evaluate(L=>__send({k:'b',l:L}),lag.STEAM.map(([n,id])=>({b:'Steam',n,d:'D:\\'+id,id,gb:1,s:'ok'})));await vent(1000);
  const les=async([side,kode])=>{await p.evaluate(s=>location.hash=s,side);await vent(200);if(kode)await e(kode+';draw()');await vent(1200);return p.evaluate(()=>(document.getElementById('head').innerText+'\n#\n'+document.getElementById('view').innerText).replace(/[ \u00a0]+/g,' ').split('\n').map(x=>x.trim()).filter(Boolean))};
  const i=tid.slice(0,10),d=new Date(tid),man=new Date(d);man.setDate(d.getDate()-(d.getDay()+6)%7);const x={i,ukedag:(d.getDay()+6)%7,tomDag:!!slutt,tomUke:!!slutt&&+new Date(slutt)<+man.setHours(0,0,0,0)};
  for(const s in SIDER){const L=await les(SIDER[s]);if(L.length<3)AV.push(s+': siden er tom');for(const[n,f]of REGLER)for(const y of f(s,L,x))AV.push(`${s}, ${n}: ${y}`)}
  // Timene på kortene rundes ned som ellers.
  if(await e(`kdur(59.6)!=='59 min'||kdur(119.7)!=='1 h 59'`))AV.push('cards: kortet runder timene opp');
  ok(`${t}: ${Object.keys(SIDER).length} sider`,AV);
  if(i.startsWith('2027-01'))for(const n in FERDIG){const L=await les(FERDIG[n]);if(n==='Sessions 2026'){const vil=slutt?tid<'2027-01-02'?'Still going':'Ended 31 December':'Went on into 2027';ok(t+': rekka som gikk over nyttår sier '+vil,L.includes(vil)?[]:[L.slice(0,30).join(' | ')])}((F[n]||={})[slutt||'med bruk']||={})[tid]=FAST(L.slice(L.indexOf('#')+1)).join(' | ')}
  await p.context().close()};
const KO=[...TIDER];await Promise.all([0,1,2].map(async()=>{for(let t;t=KO.shift();)await kjor(t)}));
const ulikt=(a,b)=>{const A=a.split(' | '),B=b.split(' | '),i=A.findIndex((x,i)=>x!==B[i]);return i<0?A.length===B.length?'':'flere linjer':`«${A.slice(Math.max(0,i-2),i+3).join(' | ')}» / «${B.slice(Math.max(0,i-2),i+3).join(' | ')}»`};
for(const n in F){const AV=[];for(const k in F[n]){/* Kjøpene og prestasjonene lages på nytt for hver dag når noe er brukt. */if(k==='med bruk'&&/^(Spending|Achiev)/.test(n))continue;const T=Object.keys(F[n][k]).sort();for(const t of T.slice(1)){const u=ulikt(F[n][k][T[0]],F[n][k][t]);if(u)AV.push(`${T[0]} og ${t} (${k}): ${u}`)}}ok('ferdig periode, lik hver dag: '+n,AV)}
if(process.env.SKRIV)fs.writeFileSync(process.env.SKRIV,JSON.stringify(F));
if(process.env.MOT){const G=JSON.parse(fs.readFileSync(process.env.MOT));for(const n in F){const AV=[];for(const k in F[n])for(const t in F[n][k])if(G[n]?.[k]?.[t]){const u=ulikt(G[n][k][t],F[n][k][t]);if(u)AV.push(`${t} (${k}): ${u}`)}ok('ferdig periode, lik som i den andre utgaven: '+n,AV)}}
await b.close();console.log(pass,'ok',feil,'feil');process.exit(feil?1:0)})().catch(e=>{console.error(e);process.exit(1)});
