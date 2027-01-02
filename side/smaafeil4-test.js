// Små feil i Music, Milestones, Cards, Achievements, Boss, World og War rundt nyttår. Alt er oppdiktet. Kjør etter build.py: node side/smaafeil4-test.js [mappe for bilder]
const fs=require('fs'),{chromium}=require('playwright'),{itur,utenGlid}=require('./testhjelp.js'),mappe=process.argv[2];
const les=f=>fs.readFileSync(__dirname+'/'+f,'utf8'),mock=les('test.js').split('const mock=')[1].split('const D=')[0].trim().replace(/;$/,''),FIL='~/AppData/Local/AltMulig/app/data.json',T=s=>+new Date(s);
const html=les('index.html'),i=html.lastIndexOf('</script>'),SIDE=__dirname+'/smaafeil4-'+process.pid+'.tmp.html';fs.writeFileSync(SIDE,html.slice(0,i)+';globalThis.INNE=s=>eval(s);'+html.slice(i));process.on('exit',()=>fs.rmSync(SIDE,{force:true}));
const dagnr=(a,n)=>new Date(T(a+'T12:00:00Z')+n*864e5).toISOString().slice(0,10),dag=(a={},x={})=>({a,h:Array(24).fill(0),ai:[],...x}),rekke=(a,b,f)=>{const D={};for(let n=0,k;(k=dagnr(a,n))<=b;n++)D[k]=f(k,n);return D};
let pass=0,feil=0;const ok=(t,v,x)=>{v?pass++:feil++;console.log((v?'ok   ':'FAIL ')+t+(v||x===undefined?'':' -> '+(JSON.stringify(x)||'').slice(0,400)))},errs=[];
(async()=>{const b=await chromium.launch();
const apne=async(D,nu,hash,filer={})=>{const c=await b.newContext({viewport:{width:1400,height:900},timezoneId:'Europe/Oslo',locale:'en-GB',reducedMotion:'reduce'}),p=await c.newPage();p.setDefaultTimeout(2e4);p.setDefaultNavigationTimeout(9e4);p.on('pageerror',e=>{if(!/network error/.test(e.message))errs.push(e.message)});await utenGlid(p);
  await p.addInitScript(n=>{const D0=Date;window.__NU=n;window.Date=class extends D0{constructor(...a){a.length?super(...a):super(window.__NU)}static now(){return window.__NU}}},nu);
  await p.addInitScript(`(${mock})(${JSON.stringify({__own:true,[FIL]:JSON.stringify({version:1,imported:true,apps:{},sess:[],...D}),'musikk:':'{"s":"ingen"}','sangko:':'{"s":""}',...filer})})`);await p.goto('file://'+SIDE+'#'+hash);await p.waitForFunction(()=>{try{return INNE('!!(store&&loaded)')}catch{return false}},null,{timeout:9e4});
  p.e=s=>p.evaluate(s=>INNE(`(async()=>{${s}})()`),s);p.ro=()=>p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));p.gaa=async h=>{await p.evaluate(h=>{location.hash=h},h);await p.ro();await p.e('draw()');await p.ro()};p.v=()=>p.textContent('#view');return p};
const ANDRE=['C1','C2','C3','C4','C5','C6','C7'];
const LYTT=[['Nordlys','Björk Dal',200,'Vinter'],['Sommer','Lav Sol',200,'Dager']];
await itur([
// Music
async()=>{const p=await apne({lytt:LYTT,days:rekke('2026-11-01','2026-12-31',k=>dag({Spotify:60},{ly:[k<'2026-12-20'?0:1,3600,190]}))},T('2026-12-31T23:50:00+01:00'),'musikk');
  await p.e("muFane='muhist';draw();HIDO.higaa(hiDager().at(-2));HIDO.higaa(hiDager().at(-1))");
  ok('History følger med over midnatt',await p.e("__NU+=40*6e4;store.days['2027-01-01']={a:{},h:Array(24).fill(0),ai:[],ly:[0,300,190]};lyNr++;draw();return hiNaa()")==='2027-01-01');
  ok('en dag du har valgt, blir stående',await p.e("HIDO.higaa('2026-12-20');draw();return hiNaa()")==='2026-12-20');
  const ab=q=>p.e(`muFane='muart';abQ=${JSON.stringify(q)};draw();return[...document.querySelectorAll('.abn a')].map(e=>e.textContent).join()+'|'+(document.querySelector('#view .ro,#view')?.textContent.match(/Not in this period|No artists fit/)||'')`);
  await p.e("msPer='alt'");ok('bjork finner Björk',await ab('bjork')==='Björk Dal|',await ab('bjork'));ok('ordene kan stå i motsatt rekkefølge',await ab('sol lav')==='Lav Sol|',await ab('sol lav'));
  await p.e("msPer='mnd';msBak=0");ok('en artist fra før perioden',await ab('lav sol')==='|Not in this period',await ab('lav sol'));if(mappe)await p.screenshot({path:mappe+'/periode.png'});
  await p.click('[data-do=abalt]');ok('Show all time beholder søket',await p.e("return[msPer,abQ,document.querySelectorAll('.abn a').length].join()")==='alt,lav sol,1');
  await p.e("msPer='mnd';msBak=0");ok('ingen treff noe sted er som før',await ab('zzz')==='|No artists fit',await ab('zzz'));
  // Grafen for året
  const graf=()=>p.e("msPer='aar';msBak=0;muFane='muover';abQ='';draw();return document.querySelector('.mqg svg')?msPunkter(msPeriode())[0].k.length===7?'Hours a month':'Hours a day':''");
  await p.e("muFane='muover';draw()");const g1=await graf();ok('én dag inn i året er det ingen graf',g1==='',g1);
  await p.e("for(let i=2;i<21;i++)store.days['2027-01-'+p2(i)]={a:{},h:Array(24).fill(0),ai:[],ly:[i%2,3600,190]};__NU=+new Date('2027-01-20T12:00:00+01:00');lyNr++");
  ok('20. januar: dag for dag',await graf()==='Hours a day',await graf());if(mappe)await p.screenshot({path:mappe+'/aar.png'});
  ok('fjoråret er kuttet på den samme dagen',await p.e("const p=msPeriode(),F=msForrige(p);return!F||msPunkter({a:F.a,b:F.b},'mnd').length<=20"));
  await p.e("for(const[m,n]of[['02',28],['03',10]])for(let i=1;i<=n;i++)store.days['2027-'+m+'-'+p2(i)]={a:{},h:Array(24).fill(0),ai:[],ly:[i%2,3600,190]};__NU=+new Date('2027-03-10T12:00:00+01:00');lyNr++");
  ok('i mars: måned for måned',await graf()==='Hours a month',await graf());
  // Singler før albumet
  const al=await p.e("const spill=(t,al)=>{for(let i=0;i<3;i++){__NU+=20e3;lySett({t,a:'Ny Artist',l:200,al,p:2+i*20})}__NU+=200e3},R=()=>store.lytt.filter(s=>s[1]==='Ny Artist').map(s=>s[3]).join();spill('En','En');spill('To','To');spill('Tre','Albumet');const a=R();spill('Fire','Albumet');spill('En','Albumet');spill('To','Albumet');const b=R();spill('En','Samlingen');return[a,b,R()]");
  ok('singlene flyttes til albumet, men ikke til en samleplate',JSON.stringify(al)===JSON.stringify(['En,To,Albumet','Albumet,Albumet,Albumet,Albumet','Albumet,Albumet,Albumet,Albumet']),al);
},
// Milestones og Cards
async()=>{const D=rekke('2026-11-01','2027-01-05',(k,n)=>dag(k>='2026-12-21'||n<13?{Valheim:60}:{Kode:60})),p=await apne({days:D,apps:{Valheim:{c:'Spill'},Kode:{c:'Annet'}}},T('2027-01-05T20:00:00+01:00'),'milepaeler');
  const r=()=>p.e("const x=mmTall().find(x=>x.id==='rekke');return[x.v,x.har,x.n]");ok('rekka nå og rekorden',String(await r())==='16,16,30',await r());
  ok('en lang rekke er ikke nesten framme like etter et trinn',await p.e("return mmTall().find(x=>x.id==='rekke').naer.toFixed(3)")==='0.125');
  // En brutt rekke
  await p.e("for(const k of['2026-12-21','2026-12-22','2026-12-23'])store.days[k].a={Kode:60};store.days['2027-01-05'].a={Kode:60};store.days['2027-01-04'].a={Kode:60};if(bibBuf)bibBuf=null;draw()");
  ok('brutt rekke: 14 dager mangler, ikke én',String(await r())==='13,0,14',await r());const n=await p.textContent('.mmn');ok('og den står ikke som nærmest',!/days in a row/.test(n),n);if(mappe)await p.screenshot({path:mappe+'/mile.png'});
  ok('et stort tall er ikke nært like etter et trinn',await p.e("const f=v=>{const n=rundeTimer(v),fra=mmForrige(rundeTimer,v);return[fra,n]};return String([f(3001),f(3000),f(7),f(49)])")==='3000,3100,3000,3100,0,10,25,50');
  await p.e("for(const k of['2026-12-21','2026-12-22','2026-12-23','2027-01-04','2027-01-05'])store.days[k].a={Valheim:60}");
  const kr=y=>p.e(`const x=serieKort('${y}').find(x=>x.n==='Valheim');return kortRekka(x).match(/aria-label="([^"]*)/)[1]`);
  ok('rekka på kortet for 2027 begynner 1. januar',await kr('2027')==='5 days in a row now, your best is 5',await kr('2027'));ok('All time har hele rekka',/^16 days/.test(await kr('alle')),await kr('alle'));
},
// Cards, Programs i et nytt år
async()=>{const prog=Object.fromEntries(Array.from({length:8},(_,i)=>['Program '+i,(8-i)*60])),p=await apne({days:{...rekke('2026-12-01','2026-12-31',()=>dag(prog)),'2027-01-02':dag({'Program 0':60})},apps:Object.fromEntries(Object.keys(prog).map(n=>[n,{c:'Annet'}]))},T('2027-01-02T12:00:00+01:00'),'progkort');await p.ro();
  const les=()=>p.evaluate(()=>[document.querySelectorAll('.kfj .ks a').length,document.querySelector('.kfj h2')?.textContent||'',document.querySelector('.kfj .bt')?.textContent||''].join('|'));
  ok('programkortene fra i fjor står under de tomme',await les()==='6|Your 2026 programs|Show all 8',await les());if(mappe)await p.screenshot({path:mappe+'/prog.png'});
  await p.click('.kfj .bt');await p.ro();ok('Show all går til 2026',await p.evaluate(()=>document.querySelectorAll('.kpg .kg a').length)===8&&!(await les()).startsWith('6'));
  await p.e("serie='';for(let i=3;i<10;i++)store.days['2027-01-0'+i]={a:{'Program 0':120},h:Array(24).fill(0),ai:[]};__NU=+new Date('2027-01-09T12:00:00+01:00');draw()");ok('borte når det nye året har kort, og uka er over',await les()==='0||',await les());
},
// Achievements: veggen og filen
async()=>{const N=30,L=Array.from({length:N},(_,i)=>'Spill '+i),p=await apne({days:{'2026-12-20':dag(Object.fromEntries(L.map(n=>[n,60]))),'2027-01-05':dag({[L[0]]:60})},apps:Object.fromEntries(L.map(n=>[n,{c:'Spill'}]))},T('2027-01-05T20:00:00+01:00'),'oversikt');
  const s=await p.e("const skr=desk.fs.writeFile;let n=0;desk.fs.writeFile=(f,...a)=>{if(/prestasjoner/.test(f)){n++;return Promise.resolve()}return skr(f,...a)};const r=desk.fs.rename;desk.fs.rename=(f,...a)=>/prestasjoner/.test(f)?Promise.resolve():r(f,...a);PR={};prSpar=true;prSkrevet=0;for(let i=0;i<20;i++){prSkriv();__NU+=2e3}await prFilKo;const a=n;prSkrivRest();await prFilKo;const b=n;prSkrivRest();await prFilKo;prSkriv();await prFilKo;return[a,b,n]");
  ok('tjue spill på rad skrives to ganger, og én gang til slutt',String(s)==='2,3,4',s);
},
// Achievements når hentingen er slått av, og når filen ikke kan leses. About før artisten er slått opp. Et fjorårskort som lukkes.
async()=>{const p=await apne({days:{...rekke('2026-12-01','2026-12-31',()=>dag({Alfa:60},{ly:[0,3600,190]})),'2027-01-02':dag({Alfa:60},{ly:[0,3600,190]})},apps:{Alfa:{c:'Spill'}},lytt:LYTT},T('2027-01-02T12:00:00+01:00'),'samlekort');
  const s=["const S=[['A','Første','x','','']]","prPaa=false","PR={'5':{t:Date.now(),st:Date.now(),p:[['A',1.79e9]],s:S,n:[],tall:[],h:[]}}"].join(';');
  ok('hentingen er av, og det som er lagret, vises',await p.e(s+";const a=pqKan();PR={};const b=pqKan();PR=null;return[a,b,pqKan()].join()")==='true,false,false');
  const t=await p.e("const l=lesEgenFil;PR=null;prLeser=false;lesEgenFil=f=>/prest/.test(f)?Promise.reject(Error('EBUSY')):l(f);location.hash='prest';await new Promise(r=>setTimeout(r,300));PR=null;prLeser=false;await prLes();draw();const a=document.querySelector('#view').textContent;lesEgenFil=l;prLeser=false;await prLes();draw();return[/can’t be read right now/.test(a),/can’t be read/.test(document.querySelector('#view').textContent)].join()");ok('en låst fil sier fra, og går bort når den er lest',t==='true,false',t);
  await p.gaa('musikk/'+encodeURIComponent('Lav Sol'));const om=f=>p.e(f+";arFane='om';draw();const t=document.querySelector('#view').textContent;return(t.match(/Looking for this artist|Couldn’t look up this artist|MAYA found nothing/)||[t.slice(0,200)])[0]");
  await p.e("location.hash=artAdr('Björk Dal').slice(1);await new Promise(r=>setTimeout(r,200))");
  let v=await om("store.sjanger={};SJFEIL.clear()");ok('About: ikke slått opp ennå',v==='Looking for this artist',v);v=await om("koFeil(SJFEIL,sjNokkel('Björk Dal'))");ok('About: oppslaget feilet',v==='Couldn’t look up this artist',v);
  v=await om("SJFEIL.clear();store.sjanger={[sjNokkel('Björk Dal')]:[Date.now(),[],'','']}");ok('About: slått opp, uten treff',v==='MAYA found nothing',v);
  await p.gaa('samlekort');await p.e("serie='';draw()");await p.click('.kfj [data-do=albumfjor]');const k=[await p.e('return valgtSerie()')];await p.e('krLukk()');k.push(await p.e('return valgtSerie()'));await p.e("SDO.albumfjor('2026|Alfa');SDO.serie('2026');krLukk()");k.push(await p.e('return valgtSerie()'));ok('et fjorårskort som lukkes, gir året du kom fra',k.join()==='2026,2027,2026',k);
},
// World og War
async()=>{const p=await apne({days:rekke('2026-12-01','2027-01-12',(k,n)=>dag(k==='2027-01-03'?{Alfa:60,Beta:90}:k==='2027-01-12'?{Alfa:8,Beta:60}:k<'2027-01-01'?{Alfa:60,Beta:30,...Object.fromEntries(ANDRE.map(n=>[n,20]))}:{Beta:60},{mus:3e3})),apps:Object.fromEntries(['Alfa','Beta',...ANDRE].map(n=>[n,{c:'Spill'}]))},T('2027-01-12T20:00:00+01:00'),'krig');
  await p.e("location.hash='challenges'");await p.ro();await p.e("velgFane('krig');draw()");const w=await p.e("const r=krigVis.r,d=krigDager(r).at(-1),j=r.navn.indexOf('Alfa');return[d.siste[j],d.sterk[j]].join()");ok('Last played tar med åtte minutter',w==='2027-01-12,true',w);
  ok('årstallet står bare når det er et annet år',await p.e("return[veDatoAar('2026-12-21'),veDatoAar('2027-01-04')].join()")==='21 Dec 2026,4 Jan',await p.e("return veDatoAar('2026-12-21')"));
}],2);
ok('ingen feil på siden',!errs.length,errs);console.log(pass,'ok',feil,'feil');await b.close();process.exit(feil?1:0)})().catch(e=>{console.error(e);process.exit(1)});
