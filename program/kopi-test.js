// Sikkerhetskopien utenfor MAYA (program/src/kopi.js): stedene, innholdet uten nøkler, de sju siste, og filer som avvises. Alt er oppdiktet. Kjør: node program/kopi-test.js
const fs=require('fs'),path=require('path'),crypto=require('crypto'),os=require('os');let f=0;const ok=(n,c,x='')=>{if(!c)f++;console.log((c?'ok   ':'FAIL ')+n,c?'':String(typeof x==='string'?x:JSON.stringify(x)).slice(0,500))},feil=p=>Promise.resolve().then(p).then(()=>'gikk bra',e=>e.message);
(async()=>{const R=fs.mkdtempSync(os.tmpdir()+'/kopi-'),HOME=R+'/hjem',DIR=HOME+'/AltMulig',DATA=DIR+'/app',G=R+'/G',OD=R+'/OneDrive',state={inst:'123456'},W=(p,t)=>{fs.mkdirSync(path.dirname(p),{recursive:true});fs.writeFileSync(p,typeof t==='string'?t:JSON.stringify(t))},J=p=>JSON.parse(fs.readFileSync(p,'utf8'));let valgt='',fil='',fra='',lest=null;
 const env={OneDriveConsumer:OD,LOCALAPPDATA:HOME+'/Local'},m=require('./src/kopi.js')({fs,path,crypto,DIR,DATA,HOME,win32:false,dev:false,state,saveState(){},env,disker:()=>[R+'/X',G],velgMappe:async()=>valgt,velgFil:async i=>{fra=i;return fil},lest:()=>lest}),{LES,SKRIV}=m;
 const data={v:1,days:{'2026-12-20':{a:{Valheim:60},h:[]}},apps:{'Secret token':{c:'Spill'}},bilder:{valheim:'spillbilde-ab1.txt',x:'../torn.bin'},musbild:{'a|x':{f:'spillbilde-mus1.txt',u:[1,2,1]}},lister:[{id:'l1',n:'Kveld',s:[['S','A','B',60]]}],notat:'se https://discord.com/api/webhooks/123/HEMMELIG-HOOK nå'};
 W(DATA+'/data.json',data);W(DATA+'/prestasjoner.json',{spill:{1:{t:1}}});W(DATA+'/verdener.json',{v:{a:{}}});W(DATA+'/spillbilde-ab1.txt','data:image/jpeg;base64,AAAA');W(DATA+'/spillbilde-mus1.txt','data:image/jpeg;base64,BBBB');W(DIR+'/opptak/liste.json',[{id:'abcdef'}]);W(DIR+'/torn.bin','TORNNOKKEL');W(DIR+'/steam.bin','STEAMNOKKEL');W(DIR+'/torn-graf.json','{"x":1}');
 ok('uten skylagring: ingen forslag',await LES['kopisteder:']()==='[]');fs.mkdirSync(G+'/.shortcut-targets-by-id',{recursive:true});fs.mkdirSync(G+'/Min disk');fs.mkdirSync(G+'/Delte disker');fs.mkdirSync(OD);
 const S=JSON.parse(await LES['kopisteder:']());ok('Google Disk først, så OneDrive',S.map(x=>x.navn).join()==='Google Drive,OneDrive'&&S[0].sti===path.join(G,'Min disk','MAYA backup'),S);
 ok('en mappe siden finner på selv, avvises',/EINVAL/.test(await feil(()=>SKRIV['diskkopi:'](R+'/hvor som helst'))));await SKRIV['diskkopi:'](S[0].sti);const N=fs.readdirSync(S[0].sti),k=J(S[0].sti+'/'+N[0]),T=JSON.stringify(k);
 {
  const M=S[0].sti,h=path.join(M,N[0]),g=fs.promises.rename;
  let låst=Date.now()+1000,ant=0;
  fs.promises.rename=async(a,b)=>{if(b===h&&Date.now()<låst){ant++;throw Object.assign(Error('EPERM'),{code:'EPERM'})}return g(a,b)};
  try{
    await SKRIV['kopirest:']('data-kopi-2.json.tmp');
    ok('andre arbeidsfiler er fredet',/EINVAL/.test(await feil(()=>SKRIV['kopirest:']('data-kopi-naa.json.tmp'))));
    W(h,'skadet');await SKRIV['diskkopi:'](M);ok('lås slipper etter ett sekund',ant>0&&J(h).days);
    låst=Infinity;W(h,'før');W(h+'.tmp','rest');W(M+'/annen.tmp','min');
    const L=await Promise.allSettled(S.map(x=>SKRIV['diskkopi:'](x.sti)));
    ok('to steder, én lås',L[0].status==='rejected'&&L[1].status==='fulfilled');
    ok('den gamle filen og andres tmp står',fs.readFileSync(h,'utf8')==='før'&&!fs.existsSync(h+'.tmp')&&fs.existsSync(M+'/annen.tmp'));
    fs.unlinkSync(M+'/annen.tmp')
  }finally{fs.promises.rename=g}
  await SKRIV['diskkopi:'](M)
 }
 ok('én fil med alt',N.length===1&&/^MAYA \d{4}-\d\d-\d\d [0-9a-f]{6}\.json$/.test(N[0])&&k.days['2026-12-20'].a.Valheim===60&&Object.keys(k._med.filer).sort().join()==='liste.json,prestasjoner.json,spillbilde-ab1.txt,spillbilde-mus1.txt,verdener.json'&&k.lister[0].n==='Kveld',Object.keys(k._med.filer));ok('aldri nøkler eller webhooks',!/NOKKEL|HEMMELIG/.test(T)&&k.apps['Secret token'].c==='Spill',T);
 for(let i=1;i<10;i++)W(S[0].sti+`/MAYA 2026-01-0${i} ${state.inst}.json`,'{}');W(S[0].sti+'/MAYA 2026-01-01 abcdef.json','{}');W(S[0].sti+'/ferie.jpg','x');await SKRIV['diskkopi:'](S[0].sti);const N2=fs.readdirSync(S[0].sti);ok('de sju siste, og andre filer er urørt',N2.filter(x=>x.includes(state.inst)).length===7&&N2.includes('MAYA 2026-01-01 abcdef.json')&&N2.includes('ferie.jpg')&&await LES['diskkopier:'](S[0].sti)==='7',N2);
 // Tallene fra opptakene og hvor prosjektene ligger blir med. Et tomt sett lages det ikke noe av.
 lest={funn:{abcdef:{v:4,n:'Genshin Impact',type:'okt',s:1,l:2,e:[{felt:'energi',t:1,til:2,v:77,sikker:true}]}},nokler:[{k:'a|b|c',fra:1,til:2}]};W(DIR+'/aimapper.json',{c0123456789ab:['D:\\kode\\Website',5]});await SKRIV['diskkopi:'](S[0].sti);{const F=J(S[0].sti+'/'+N[0])._med.filer;ok('tallene fra opptakene og mappene til prosjektene er med',JSON.stringify(F['lest.json'])===JSON.stringify(lest)&&F['aimapper.json'].c0123456789ab[0]==='D:\\kode\\Website',F);fil=S[0].sti+'/'+N[0];const o=JSON.parse(await LES['kopifil:'](''));ok('og leses inn igjen som de var',JSON.stringify(o.filer['lest.json'])===JSON.stringify(lest),o.filer)}
 // En lesefeil må aldri erstatte dagens komplette kopi med et gyldig, men ufullstendig innhold.
 const helKopi=fs.readFileSync(fil,'utf8'),les=fs.promises.readFile;
 for(const [n,kode] of [['aimapper.json','EBUSY'],['spillbilde-ab1.txt','EACCES'],['liste.json','EIO']]){
   fs.promises.readFile=async(p,...args)=>{if(path.basename(p)===n)throw Object.assign(Error(kode),{code:kode});return les(p,...args)};
   try{ok(n+' '+kode,await feil(()=>SKRIV['diskkopi:'](S[0].sti))===kode&&fs.readFileSync(fil,'utf8')===helKopi)}finally{fs.promises.readFile=les}
 }
 W(DATA+'/data.json',{...data,dag:1});W(DIR+'/aimapper.json','{');W(DATA+'/spillbilde-ab1.txt','feil');
 await SKRIV['diskkopi:'](S[0].sti);const frisk=J(fil);
 ok('dagens tall sammen med forrige hele tilleggsfil og bilde',frisk.dag===1&&frisk._med.filer['aimapper.json'].c0123456789ab[1]===5&&frisk._med.filer['spillbilde-ab1.txt']==='data:image/jpeg;base64,AAAA');
 const nytt=path.join(HOME,'ny');fs.mkdirSync(nytt);valgt=nytt;await LES['kopimappe:']();
 W(DATA+'/data.json',{...data,dag:2});await SKRIV['diskkopi:'](nytt);const uten=J(path.join(nytt,N[0]));
 ok('dagens tall også uten tidligere kopi',uten.dag===2&&!('aimapper.json' in uten._med.filer)&&!('spillbilde-ab1.txt' in uten._med.filer)&&!!uten._med.filer['liste.json']);
 W(DATA+'/data.json',data);W(DATA+'/spillbilde-ab1.txt','data:image/jpeg;base64,AAAA');
 lest={funn:{},nokler:[]};fs.rmSync(DIR+'/aimapper.json');await SKRIV['diskkopi:'](S[0].sti);ok('ingen tall, ingen fil',!('lest.json' in J(S[0].sti+'/'+N[0])._med.filer));fil='';
 // En egen mappe
 valgt=path.join(HOME,'Desktop','Backup');fs.mkdirSync(valgt,{recursive:true});let v=JSON.parse(await LES['kopimappe:']());ok('mappe på skrivebordet: ser ikke ut til å bli lastet opp',v.sti===valgt&&v.sky==='',v);W(HOME+'/Local/Google/DriveFS/root_preference_sqlite.db','SQLite\0\u0001'+valgt+'\0');ok('står den i listen til Google Disk, sier MAYA det',await LES['kopisky:'](valgt)==='Google Drive');ok('en annen mappe gjør ikke det',await LES['kopisky:'](HOME+'/Desktop/Annet')==='');ok('under OneDrive',await LES['kopisky:'](OD+'/Desktop/Backup')==='OneDrive');
 await SKRIV['diskkopi:'](valgt);ok('kopien ligger rett i mappen',fs.readdirSync(valgt).length===1);valgt=path.join(G,'Min disk');ok('hele Google Disk valgt: egen undermappe',JSON.parse(await LES['kopimappe:']()).sti===S[0].sti);valgt=DATA;ok('MAYA sin egen mappe avvises',/own folder/.test(await feil(()=>LES['kopimappe:']())));valgt='';ok('avbrutt',await LES['kopimappe:']()==='');
 // Hente inn
 fil=S[0].sti+'/'+N[0];let o=JSON.parse(await LES['kopifil:'](S[0].sti));ok('hentes inn igjen, og vinduet åpner i mappen',fra===S[0].sti&&o.d.days['2026-12-20'].a.Valheim===60&&!o.d._med&&o.filer['liste.json'][0].id==='abcdef'&&o.laget>0,o);W(R+'/gammel.json',data);fil=R+'/gammel.json';o=JSON.parse(await LES['kopifil:'](''));ok('en gammel kopi uten feltet kan hentes',o.d.days['2026-12-20'].a.Valheim===60&&!Object.keys(o.filer).length);
 const hel=fs.readFileSync(S[0].sti+'/'+N[0],'utf8');for(const[n,t,r]of[['kuttet',hel.slice(0,-40),/skadet/],['bare nuller','\0'.repeat(400),/skadet/],['ett tall endret',hel.replace('"Valheim":60','"Valheim":61'),/skadet/],['en annen JSON-fil','{"a":1}',/ukjent/],['en liste','[]',/ukjent/]]){W(R+'/x.json',t);fil=R+'/x.json';ok('avvises: '+n,r.test(await feil(()=>LES['kopifil:'](''))))}
 // Et skadet utgangspunkt skriver aldri over en god kopi
 const før=fs.readFileSync(HOME+'/Desktop/Backup/'+fs.readdirSync(HOME+'/Desktop/Backup')[0],'utf8');W(DATA+'/data.json','{"days":');ok('er data.json skadet, står gårsdagens kopi',await feil(()=>SKRIV['diskkopi:'](path.join(HOME,'Desktop','Backup')))!=='gikk bra'&&fs.readFileSync(HOME+'/Desktop/Backup/'+fs.readdirSync(HOME+'/Desktop/Backup')[0],'utf8')===før&&fs.readdirSync(HOME+'/Desktop/Backup').length===1);W(DATA+'/data.json',data);
 fs.renameSync(G,R+'/borte');ok('Google Disk er ikke startet: feil, og ingenting lages på C:',/ENOENT/.test(await feil(()=>SKRIV['diskkopi:'](S[0].sti)))&&!fs.existsSync(G));fs.renameSync(R+'/borte',G);await SKRIV['slett-diskkopier:'](S[0].sti);ok('sletter bare sine egne',fs.readdirSync(S[0].sti).sort().join()==='MAYA 2026-01-01 abcdef.json,ferie.jpg',fs.readdirSync(S[0].sti));
 // En dagsliste som ikke kan hentes inn, må heller ikke erstatte dagens kopi.
 const mappe=path.join(HOME,'Desktop','Backup');
 fil=path.join(mappe,fs.readdirSync(mappe)[0]);
 for(const days of [null,[]]){
   W(fil,før);W(DATA+'/data.json',{...data,days});
   const avvist=await feil(()=>SKRIV['diskkopi:'](mappe));
   ok('beholder lesbar kopi når days er '+JSON.stringify(days),/EINVAL/.test(avvist)&&fs.readFileSync(fil,'utf8')===før&&JSON.parse(await LES['kopifil:'](mappe)).d.days['2026-12-20'].a.Valheim===60);
 }
 // Klokken ble stilt tilbake. Sju filer har dato foran dagens, men ingen har de siste minuttene.
 const fremtid=i=>path.join(mappe,`MAYA 2099-01-0${i} ${state.inst}.json`);
 fs.unlinkSync(fil);for(let i=1;i<=7;i++)W(fremtid(i),før);
 W(DATA+'/data.json',{...data,days:{'2026-12-20':{a:{Valheim:120},h:[]}}});
 const lagret=await SKRIV['diskkopi:'](mappe);
 ok('dagens kopi finnes og kan hentes etter rydding',lagret===true&&fs.existsSync(fil)&&JSON.parse(await LES['kopifil:'](mappe)).d.days['2026-12-20'].a.Valheim===120);
 ok('beholder seks andre kopier',await LES['diskkopier:'](mappe)==='7'&&!fs.existsSync(fremtid(1))&&[2,3,4,5,6,7].every(i=>fs.existsSync(fremtid(i))));
 // En annen prosess fjerner den ferske filen mens MAYA rydder.
 W(fremtid(1),før);
 const borte=require('./src/kopi.js')({path,crypto,DIR,DATA,HOME,state,fs:{promises:{...fs.promises,async rm(...a){await fs.promises.rm(...a);await fs.promises.rm(fil,{force:true})}}}});
 ok('melder ikke suksess når den nye filen forsvinner',await feil(()=>borte.SKRIV['diskkopi:'](mappe))!=='gikk bra'&&!fs.existsSync(fil));
 // Disken svikter midt i. Feilene kastes fra fs, og en full disk legger igjen en halv fil, som i Windows.
 {
  const M=path.join(HOME,'Desktop','Svikt');fs.mkdirSync(M);valgt=M;await LES['kopimappe:']();
  const E=k=>Object.assign(Error(k+': x'),{code:k}),idag=path.basename(fil),F=()=>fs.readdirSync(M).sort(),egen=i=>`MAYA 2026-01-0${i} ${state.inst}.json`;let P={};
  const K=require('./src/kopi.js')({path,crypto,DIR,DATA,HOME,state,saveState(){},fs:{promises:new Proxy(fs.promises,{get:(o,k)=>P[k]||o[k]})}}),lag=()=>feil(()=>K.SKRIV['diskkopi:'](M));
  for(let i=1;i<=6;i++)W(path.join(M,egen(i)),før);W(path.join(M,idag),før);const alle=F().join(),hele=()=>F().join()===alle&&F().every(n=>fs.readFileSync(path.join(M,n),'utf8')===før);
  const skriver=(k,borte)=>({open:async(f,a)=>{const h=await fs.promises.open(f,a);return{writeFile:async t=>{await h.writeFile(t.slice(0,t.length/2));if(borte){/* Windows flytter ikke en mappe med en åpen fil. */await h.close();fs.renameSync(M,M+'-ute')}throw E(k)},sync:()=>h.sync(),close:async()=>{if(h.fd>=0)await h.close()}}}});
  P=skriver('ENOSPC');ok('full disk midt i skrivingen: feilen sies, alle sju står som før, og ingen halv fil ligger igjen',/ENOSPC/.test(await lag())&&hele(),F());
  P=skriver('EIO',true);const ut=await lag();P={};fs.renameSync(M+'-ute',M);ok('disken koblet fra midt i: feilen sies, og alle sju står',/EIO/.test(ut)&&F().filter(n=>!n.endsWith('.tmp')).every(n=>fs.readFileSync(path.join(M,n),'utf8')===før)&&F().filter(n=>!n.endsWith('.tmp')).join()===alle,[ut,F()]);
  ok('koblet til igjen: ny kopi, og den halve er ryddet',await lag()==='gikk bra'&&F().join()===alle&&JSON.parse(fs.readFileSync(path.join(M,idag),'utf8'))._med.sum,F());
  // Google Disk eller et annet program holder den eldste. Dagens kopi er likevel hel og på plass.
  W(path.join(M,egen(7)),før);P={rm:async(f,o)=>{if(path.basename(f)===egen(1))throw E('EBUSY');return fs.promises.rm(f,o)}};const l=await lag();ok('den eldste er låst: dagens kopi er tatt, og det sier MAYA',l==='gikk bra'&&F().includes(egen(1)),l);P={};await lag();ok('og den ryddes neste gang',F().length===7&&!F().includes(egen(1)),F());
  // Hele disken er borte, eller bare mappen
  const w=path.win32,K2=r=>require('./src/kopi.js')({path:w,crypto,DIR:'C:\\M',DATA:'C:\\M\\app',HOME:'C:\\U',win32:true,env:{},disker:()=>[],state:{inst:'123456',kopimapper:['G:\\My Drive\\MAYA backup']},saveState(){},fs:{promises:{access:async p=>{if(!r.includes(p))throw E('ENOENT')}}}}),S2=r=>feil(()=>K2(r).SKRIV['diskkopi:']('G:\\My Drive\\MAYA backup'));
  ok('disken mappen ligger på, er borte: ikke at mappen er borte',await S2([])==='ENOENT: disk'&&await S2(['G:\\'])==='ENOENT: folder',[await S2([]),await S2(['G:\\'])]);
 }
 {// Disken slutter å svare midt i en kopi, uten å gi feil. Den neste slippes til, og den gamle rører ingenting når den våkner.
  const DD=R+'/heng',V=R+'/hengdisk/MAYA';fs.mkdirSync(DD+'/app',{recursive:true});fs.mkdirSync(R+'/hengdisk');const sett=n=>fs.writeFileSync(DD+'/app/data.json',JSON.stringify({v:1,days:{},n}));sett(1);let heng='open',vaakn;const P2={...fs.promises};for(const k of['open','rename'])P2[k]=async(...a)=>{if(heng===k){heng='';await new Promise(r=>vaakn=r)}return fs.promises[k](...a)};
  const K3=require('./src/kopi.js')({fs:{...fs,promises:P2},path,crypto,DIR:DD,DATA:DD+'/app',HOME:R,win32:false,dev:false,state:{inst:'123456',kopimapper:[V]},saveState(){},env:{},disker:()=>[],grense:400}),lag=()=>K3.SKRIV['diskkopi:'](V).then(()=>'gikk bra',e=>e.message),n=()=>{const L=fs.readdirSync(V).filter(f=>/\.json$/.test(f));return[L.length,JSON.parse(fs.readFileSync(path.join(V,L[0]),'utf8')).n,fs.readdirSync(V).length]};
  ok('disken svarer ikke: feilen sies',await lag()==='EIO: copy');sett(2);ok('den neste slippes til',await lag()==='gikk bra');vaakn();await new Promise(r=>setTimeout(r,200));ok('den gamle våkner og rører ingenting, og etterlater ingen halv fil',n().join()==='1,2,1',n());
  heng='open';const a=lag(),s=K3.SKRIV['slett-diskkopier:'](V).then(()=>'slettet',e=>e.message);ok('sletting i kø går også videre',await a==='EIO: copy'&&await s==='slettet');vaakn();await new Promise(r=>setTimeout(r,200));ok('og kopien kommer ikke tilbake etterpå',!fs.readdirSync(V).length,fs.readdirSync(V))}
 // Listen over klipp
 const klipp=DIR+'2',vid=R+'/Videos';fs.mkdirSync(vid+'/MAYA Clips/Valheim',{recursive:true});fs.writeFileSync(vid+'/MAYA Clips/Valheim/a.mp4','x');fs.writeFileSync(R+'/privat.mp4','x');const O=require('./src/opptak.js')({fs,path,crypto,DIR:klipp,HOME,win32:false,spawn(){},fetch(){},videoer:()=>vid,si(){},taster(){},ffmpeg:'/bin/false'}),x=(id,f,q={})=>({id,type:'klipp',n:'Valheim',s:1,l:5,b:9,spor:[],m:[],f,...q});
 const n=await O.SKRIV['opptakhent:'](JSON.stringify([x('aaaaaa',vid+'/MAYA Clips/Valheim/a.mp4',{navn:'Bossen',hold:1}),x('bbbbbb',R+'/privat.mp4'),x('cccccc',vid+'/MAYA Clips/../../privat.mp4'),x('dddddd',vid+'/MAYA Clips/Valheim/borte.mp4')])),L=J(klipp+'/opptak/liste.json');ok('klipp: bare det som finnes i MAYA sine mapper',n===1&&L.length===1&&L[0].navn==='Bossen'&&L[0].hold===1,L);ok('klipp: det som er der fra før, røres ikke',await O.SKRIV['opptakhent:'](JSON.stringify([x('aaaaaa',vid+'/MAYA Clips/Valheim/a.mp4',{navn:'Annet'})]))===0&&J(klipp+'/opptak/liste.json')[0].navn==='Bossen');
 fs.rmSync(klipp+'/opptak',{recursive:true});const O2=require('./src/opptak.js')({fs,path,crypto,DIR:klipp,HOME,win32:false,spawn(){},fetch(){},videoer:()=>vid,si(){},taster(){},ffmpeg:'/bin/false'});ok('klipp: en ny PC med et annet brukernavn',await O2.SKRIV['opptakhent:'](JSON.stringify([x('aaaaaa','C:\\Users\\gammel\\Videos\\MAYA Clips\\Valheim\\a.mp4')]))===1);
 fs.rmSync(R,{recursive:true,force:true});console.log(f,'feil');process.exit(f?1:0)})().catch(e=>{console.error(e);process.exit(1)});
