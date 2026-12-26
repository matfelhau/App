// Dataene skal aldri bli borte: skadet, tom, låst eller manglende fil, full disk og strømbrudd midt i lagring.
// Hvert tilfelle får sitt eget hjem og kjører samtidig med de andre. På Windows: sett PROVE_EXE til den installerte appen.
const{_electron}=require(process.env.PLAYWRIGHT||'playwright'),fs=require('fs'),os=require('os'),path=require('path'),{execSync}=require('child_process');
const ROT=fs.mkdtempSync(path.join(os.tmpdir(),'data-')),wait=ms=>new Promise(r=>setTimeout(r,ms));let feil=0;
const ok=(n,c,x='')=>{if(!c)feil++;console.log((c?'ok   ':'FAIL ')+n+(c?'':' | '+String(x).slice(0,300)))};
const DATA=(min=90)=>({v:1,days:{'2026-12-20':{a:{Valheim:min},h:Array(24).fill(0),ai:[]}},sess:[{n:'Valheim',s:1766200000000,e:1766205400000,m:min}],apps:{Valheim:{c:'Spill'}},imported:true});
const PS='#!/bin/sh\nwhile true; do node -e \'console.log(Buffer.from(JSON.stringify({k:"t",n:"cs2",p:"",d:"",t:"",i:0})).toString("base64"))\'; sleep 1; done\n';
const les=f=>{try{return JSON.parse(fs.readFileSync(f,'utf8'))}catch{return null}},valheim=f=>les(f)?.days?.['2026-12-20']?.a?.Valheim||0;
const hjem=(n,filer,H=path.join(ROT,n))=>{const A=path.join(H,'AppData/Local/AltMulig/app');fs.mkdirSync(A,{recursive:true});fs.writeFileSync(H+'/ps.sh',PS,{mode:0o755});for(const[k,v]of Object.entries(filer))fs.writeFileSync(path.join(A,k),v);return{H,A,P:path.join(A,'../program')}};
const start=async h=>{const a=await _electron.launch({executablePath:'node_modules/electron/dist/electron',args:['--no-sandbox','src/main.js'],env:{...process.env,ALTMULIG_HOME:h.H,ALTMULIG_PS:h.H+'/ps.sh',ALTMULIG_URL:'http://127.0.0.1:9/x'},timeout:40000}),p=await a.firstWindow();
  const s={a,p,feil:[]};p.on('pageerror',e=>s.feil.push(e.message));await p.waitForSelector('h1',{timeout:30000});await wait(6000);s.msg=(await p.textContent('#msg').catch(()=>''))||'';s.tekst=await p.evaluate(()=>document.body.innerText);return s};
const stopp=async s=>{const pid=s.a.process().pid;try{process.kill(pid,'SIGKILL')}catch{}await wait(1500)};
const T={
  async vanlig(){const h=hjem('vanlig',{'data.json':JSON.stringify(DATA())}),s=await start(h);ok('vanlig fil: data med og kopi laget',valheim(h.A+'/data.json')===90&&valheim(h.A+'/data-kopi.json')===90,s.msg);await stopp(s)}
};
for(const[n,inn]of Object.entries({tom:'',nuller:Buffer.alloc(4000),halv:JSON.stringify(DATA()).slice(0,80),'bare null':'null','uten dager':'{"v":1}'}))T[n]=async()=>{
  const h=hjem(n.replace(/ /g,''),{'data.json':inn,'data-kopi.json':JSON.stringify(DATA(80))});let s=await start(h);
  ok(n+': appen starter uten sidefeil',!s.feil.length,s.feil);ok(n+': den skadede filen er tatt vare på',fs.readdirSync(h.A).some(x=>x.startsWith('data-skadet-')),fs.readdirSync(h.A));
  ok(n+': timene hentes fra kopien',valheim(h.A+'/data.json')===80,s.msg);await stopp(s);s=await start(h);
  ok(n+': den gode kopien finnes fortsatt etter neste start',fs.readdirSync(h.A).some(x=>valheim(path.join(h.A,x))>=80),fs.readdirSync(h.A));await stopp(s)};
T['rare felt']=async()=>{const d=DATA();const h=hjem('rare',{'data.json':JSON.stringify({...d,sess:null,apps:null,days:{...d.days,'2026-12-21':null,'2026-12-22':{a:null}}})}),s=await start(h);ok('rare felt: ingen sidefeil og timene beholdt',!s.feil.length&&valheim(h.A+'/data.json')===90,s.feil+' '+s.msg);await stopp(s)};
T.mangler=async()=>{const h=hjem('mangler',{'data.json.tmp':JSON.stringify(DATA()),'data-kopi.json':JSON.stringify(DATA(80))}),s=await start(h);ok('mangler: timene hentes fra kopien når filen er borte',valheim(h.A+'/data.json')>=80,s.msg);await stopp(s)};
T['halv lagring']=async()=>{const h=hjem('tmp',{'data.json':JSON.stringify(DATA()),'data.json.tmp':'{"v":1,"da'}),s=await start(h);ok('strømbrudd midt i lagring: timene beholdt',valheim(h.A+'/data.json')===90,s.msg);await stopp(s)};
T['skadet state']=async()=>{const h=hjem('state',{'data.json':JSON.stringify(DATA())});for(const v of['{"v','null','[]','{"bad":"x"}']){fs.mkdirSync(h.P,{recursive:true});fs.writeFileSync(h.P+'/state.json',v);const s=await start(h).catch(e=>({e}));ok('innstillingsfil '+v+': appen starter, timene beholdt',!s.e&&valheim(h.A+'/data.json')===90,s.e);if(s.a)await stopp(s)}};
// En fil som ikke kan leses akkurat nå (virusskann, sikkerhetskopi): her en mappe med samme navn, på Windows en ekte lås.
T['låst']=async()=>{const h=hjem('laast',{'ekte.json':JSON.stringify(DATA())}),f=h.A+'/data.json';fs.mkdirSync(f);const s=await start(h);console.log('     låst, melding:',s.msg);fs.rmdirSync(f);fs.renameSync(h.A+'/ekte.json',f);
  const maalt=()=>Object.values(les(f).days).some(d=>'Counter-Strike 2'in d.a);for(let i=0;i<90&&!maalt();i++)await wait(1000);ok('låst: timene beholdt',valheim(f)===90);ok('låst: målingen kommer i gang av seg selv når filen er ledig',maalt(),await s.p.textContent('#msg'));await stopp(s)};
T['full disk']=async()=>{const D=path.join(ROT,'full');fs.mkdirSync(D);try{execSync(`mount -t tmpfs -o size=60m tmpfs ${D}`,{stdio:'pipe'})}catch(e){return console.log('hopp full disk: '+e.message.split('\n')[1])}
  try{const h=hjem('full',{'data.json':JSON.stringify(DATA())},D);let s=await start(h);try{execSync(`dd if=/dev/zero of=${D}/fyll bs=4k`,{stdio:'pipe'})}catch{}
    await s.p.evaluate(()=>location.hash='innstillinger');await s.p.click('[data-do=theme][data-id=dark]').catch(()=>{});let m='';for(let i=0;i<75&&!/lagre/.test(m);i++){await wait(1000);m=await s.p.textContent('#msg')}
    ok('full disk: appen sier fra',/Klarte ikke å lagre/.test(m),m);console.log('     melding:',m);ok('full disk: timene ligger fortsatt på disken',valheim(h.A+'/data.json')===90);ok('full disk: ingen sidefeil',!s.feil.length,s.feil);
    await stopp(s);const s2=await start(h).catch(e=>({e}));ok('full disk: appen starter',!s2.e,s2.e);if(s2.a){console.log('     melding:',s2.msg);await stopp(s2)}ok('full disk: timene der etter ny start',valheim(h.A+'/data.json')===90);
    fs.rmSync(D+'/fyll');const s3=await start(h),maalt=()=>!!Object.values(les(h.A+'/data.json').days).find(d=>'Counter-Strike 2'in d.a);for(let i=0;i<75&&!maalt();i++)await wait(1000);ok('plass igjen: måler og lagrer videre',maalt()&&valheim(h.A+'/data.json')===90,s3.msg);await stopp(s3)}finally{try{execSync(`umount -l ${D}`)}catch{}}};
// Kopiene: slettet er slettet, en liten ny fil skal ikke vinne over en god kopi, og alle kopier skadet gir en ærlig ny start.
T['slett alt']=async()=>{const h=hjem('slett',{'data.json':JSON.stringify(DATA()),'data-kopi-2.json':JSON.stringify(DATA(80)),'data-for-0.4.0.json':JSON.stringify(DATA(70))});let s=await start(h);await s.p.evaluate(()=>location.hash='innstillinger');await wait(300);await s.p.click('[data-do=wipe]');await s.p.click('[data-do=wipeyes]');await wait(2500);
  ok('slett alt: ingen kopi igjen',!fs.readdirSync(h.A).some(x=>valheim(path.join(h.A,x))),fs.readdirSync(h.A));await stopp(s);fs.writeFileSync(h.A+'/data.json','');s=await start(h);ok('slett alt: kommer ikke tilbake etter skade',!valheim(h.A+'/data.json'),s.msg);await stopp(s)};
T['liten fil']=async()=>{const lite=DATA();lite.days={'2026-12-21':{a:{Valheim:2},h:Array(24).fill(0),ai:[]}};const uke={};for(let i=0;i<7;i++)uke[`data-kopi-${i}.json`]=JSON.stringify(DATA(80));const h=hjem('liten',{'data.json':JSON.stringify(lite),'data-kopi.json':JSON.stringify(DATA(80)),...uke});for(let i=0;i<2;i++){const s=await start(h);await stopp(s)}
  ok('liten fil: ingen god kopi er byttet ut',fs.readdirSync(h.A).filter(x=>/^data-kopi/.test(x)&&valheim(path.join(h.A,x))===80).length===8,fs.readdirSync(h.A))};
T['alt skadet']=async()=>{const h=hjem('alt',{'data.json':'x','data-kopi.json':'{','data-kopi-1.json':'','data-for-0.5.1.json':JSON.stringify(DATA(60))});let s=await start(h);ok('alt skadet: henter fra kopien før oppdateringen',valheim(h.A+'/data.json')===60,s.msg);console.log('     melding:',s.msg);await stopp(s)};
(async()=>{const bare=process.argv[2];const L=Object.entries(T).filter(([n])=>!bare||n===bare);
  const ko=[...L];await Promise.all([1,2,3,4].map(async()=>{for(let t;t=ko.shift();)try{await t[1]()}catch(e){ok(t[0]+' kjørte',false,e.message)}}));console.log(feil,'feil');process.exit(feil?1:0)})();
