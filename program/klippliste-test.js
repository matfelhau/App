// Prøver listen over klipp og kopiene når disken svikter (#78, #112, #113). FFmpeg er liksom, så ingenting tas opp. Bruk: node klippliste-test.js [en annen opptak.js]
const fs=require('fs'),path=require('path'),os=require('os'),crypto=require('crypto'),{EventEmitter}=require('events');
let feil=0;const ok=(n,c,x='')=>{if(!c)feil++;console.log((c?'ok   ':'FEIL ')+n,c?'':JSON.stringify(x))};
const H=fs.mkdtempSync(path.join(os.tmpdir(),'klippliste-')),DIR=path.join(H,'AltMulig'),VID=path.join(H,'Videos'),NED=path.join(H,'Downloads'),MP=path.join(VID,'MAYA Clips','Valheim'),LISTE=path.join(DIR,'opptak/liste.json');for(const m of[MP,NED,path.dirname(LISTE)])fs.mkdirSync(m,{recursive:true});
let ffFeil='',bytt='',st={},vist=0;
// Liksom-FFmpeg skriver filen den ble bedt om. Med ffFeil skriver den litt og stopper, som når disken blir full.
const spawn=(p,a)=>{const c=new EventEmitter;c.stderr=new EventEmitter;c.kill=()=>{};setTimeout(()=>{fs.writeFileSync(a.at(-1),'video');const galt=ffFeil&&a.at(-1).endsWith('.mp4');if(galt)c.stderr.emit('data',ffFeil);c.emit('close',galt?1:0)},5);return c};
const FS={...fs,renameSync:(a,b)=>{if(bytt&&b===LISTE)throw Object.assign(Error(bytt+': simulert'),{code:bytt});return fs.renameSync(a,b)}};
const ny=()=>require(path.resolve(process.argv[2]||path.join(__dirname,'src/opptak.js')))({fs:FS,path,crypto,DIR,HOME:H,win32:false,spawn,fetch(){},videoer:()=>VID,nedlastinger:()=>NED,si:t=>st=JSON.parse(t),taster(){},pip(){},vis:()=>vist++,papirkurv:async f=>fs.rmSync(f),ffmpeg:'/bin/true',kodere:['libx264']});
const paa=()=>{try{return JSON.parse(fs.readFileSync(LISTE,'utf8'))}catch{return[]}},prov=async f=>{try{return await f()}catch(e){return e}},er=(e,t)=>e instanceof Error&&e.message.includes(t);
const x=(id,q={})=>{const f=path.join(MP,id+'.mp4');fs.writeFileSync(f,'x');return{id,type:'okt',n:'Valheim',s:18e11,l:180,b:9,f,spor:[],m:[],...q}};
(async()=>{
  // #78: skrivingen feiler én gang, og det samme prøves igjen uten omstart
  let o=ny();const A=x('aaaaaa');bytt='EBUSY';ok('en låst liste gir feil',er(await prov(()=>o.SKRIV['opptakhent:'](JSON.stringify([A]))),'EBUSY'));bytt='';ok('neste forsøk henter klippet',await o.SKRIV['opptakhent:'](JSON.stringify([A]))===1&&paa().length===1,paa());o=ny();ok('og det er der etter omstart',o.liste().length===1);
  bytt='ENOSPC';const n1=await prov(()=>o.SKRIV['opptaknavn:']('aaaaaa|Boss')),n2=await prov(()=>o.SKRIV['opptakhold:']('aaaaaa|1'));bytt='';ok('navn og Keep som ikke ble lagret, står ikke i minnet',er(n1,'ENOSPC')&&er(n2,'ENOSPC')&&!o.liste()[0].navn&&!o.liste()[0].hold,o.liste());
  await o.SKRIV['opptaknavn:']('aaaaaa|Boss');await o.SKRIV['opptakhold:']('aaaaaa|1');ok('og går neste gang',paa()[0].navn==='Boss'&&paa()[0].hold===1,paa());
  let ganger=0;const ekte=FS.renameSync;FS.renameSync=(a,b)=>{if(b===LISTE&&ganger++<2)throw Object.assign(Error('EPERM'),{code:'EPERM'});return fs.renameSync(a,b)};ok('en lås som varer et øyeblikk, merkes ikke',await prov(()=>o.SKRIV['opptaknavn:']('aaaaaa|Troll'))===true&&paa()[0].navn==='Troll'&&ganger===3,ganger);FS.renameSync=ekte;
  // #124: korte skrivinger, også midt i et tegn. Ved null fremdrift må begge hele filene stå.
  const likListe=()=>fs.readFileSync(LISTE,'utf8')===fs.readFileSync(LISTE+'.kopi','utf8');
  FS.writeSync=(h,t)=>fs.writeSync(h,Buffer.from(t).subarray(0,1));
  const navn='Kveld på øya 🏝';
  ok('korte skrivinger gir to hele lister',await prov(()=>o.SKRIV['opptaknavn:']('aaaaaa|'+navn))===true&&paa()[0]?.navn===navn&&likListe());
  let kall=0;FS.writeSync=(h,t)=>kall++?0:fs.writeSync(h,Buffer.from(t).subarray(0,17));
  const stopp=await prov(()=>o.SKRIV['opptaknavn:']('aaaaaa|Neste'));
  ok('ingen fremdrift beholder listen, kopien og minnet',stopp instanceof Error&&kall===2&&paa()[0]?.navn===navn&&likListe()&&o.liste()[0].navn===navn);
  FS.writeSync=fs.writeSync;ok('kan prøve igjen',await o.SKRIV['opptaknavn:']('aaaaaa|Troll')===true&&paa()[0].navn==='Troll'&&likListe());
  // Stjernen på et klipp: den huskes, og rydder ikke bort en annen økt enn før.
  {const R=async hold=>{const F=[x('stjerne1',{type:'klipp',s:1e12,b:12e9}),x('gammel01',{s:11e11,b:12e9}),x('nyere001',{s:12e11,b:12e9})],før=paa();fs.writeFileSync(LISTE,JSON.stringify(F));fs.writeFileSync(LISTE+'.kopi',JSON.stringify(F));o=ny();if(hold)await o.SKRIV['opptakhold:']('stjerne1|1');const husket=paa()[0].hold;await o.SKRIV['opptakvalg:'](JSON.stringify({paa:false,plass:25}));await o._.rydd();const I=paa().map(y=>y.id).join();fs.writeFileSync(LISTE,JSON.stringify(før));fs.writeFileSync(LISTE+'.kopi',JSON.stringify(før));o=ny();return[husket,I]};
    const uten=await R(false),med=await R(true);ok('stjernen på et klipp huskes',med[0]===1&&uten[0]===undefined,[uten,med]);ok('og endrer ikke hvilke økter som slettes',uten[1]===med[1]&&uten[1]==='stjerne1,nyere001',[uten,med])}
  // #112: to utsnitt med lik start, med omstart mellom
  const snitt=(a,b)=>o.SKRIV['opptaksnitt:'](JSON.stringify({id:'aaaaaa',a,b}));
  o=ny();await snitt(15,25);o=ny();await snitt(15,45);let K=paa().filter(y=>y.type==='klipp');ok('to utsnitt får hver sin id',K.length===2&&K[0].id!==K[1].id&&K[0].l===10&&K[1].l===30,K);
  await o.SKRIV['opptakslett:'](K[1].id);ok('Delete tar det riktige',!fs.existsSync(K[1].f)&&fs.existsSync(K[0].f)&&paa().some(y=>y.id===K[0].id));
  const B=x('bbbbbb'),C={...x('cccccc'),id:'bbbbbb'};fs.writeFileSync(LISTE,JSON.stringify([...paa(),B,C]));o=ny();const I=o.liste().map(y=>y.id);ok('like id-er fra før skilles når listen leses',new Set(I).size===I.length&&I.includes('bbbbbb'),I);await o.SKRIV['opptakslett:'](o.liste().find(y=>y.f===C.f).id);ok('og Delete tar riktig fil',!fs.existsSync(C.f)&&fs.existsSync(B.f));o=ny();ok('id-en er den samme etter omstart',o.liste().some(y=>y.id==='bbbbbb'&&y.f===B.f));
  // #113: full disk mens et utsnitt og en kopi lages
  const før=paa().length,F=fs.readdirSync(MP).length;ffFeil='av_interleaved_write_frame(): No space left on device';const s1=await prov(()=>snitt(30,40)),s2=await prov(()=>o.SKRIV['opptakdel:']('aaaaaa|'));ffFeil='';
  ok('Save clip sier at disken er full',er(s1,'ENOSPC'),String(s1));ok('kopien også',er(s2,'ENOSPC')&&!vist,String(s2));ok('ingen halve filer og ingen rad',paa().length===før&&fs.readdirSync(MP).length===F&&!fs.readdirSync(NED).length,[fs.readdirSync(MP),fs.readdirSync(NED)]);ok('feilen vises ikke en gang til på Clips',!st.feil&&!st.lagrer,st);
  bytt='ENOSPC';const s3=await prov(()=>snitt(30,40));bytt='';ok('feiler bare listen, tas filen bort',er(s3,'ENOSPC')&&fs.readdirSync(MP).length===F&&o.liste().length===før,fs.readdirSync(MP));
  ok('neste jobb i køen går',await prov(()=>snitt(30,40))===true&&await prov(()=>o.SKRIV['opptakdel:']('aaaaaa|'))===true&&vist===1&&paa().length===før+1);
  // #149: en kamerafil som ligger der fra før, blir aldri byttet ut, heller ikke når noe går galt etterpå
  {const m=path.join(VID,'MAYA Clips','Recording now','prove'),t0=18e11,D={p:'bilde',t0,seg:[['b0.mkv',0,20]]},s={n:'Kamera',m,lyd:{},merker:[],brudd:[],klipp:[],deler:[D,{p:'kamera',t0,seg:[['k0.mkv',0,20]]}]},K=path.join(VID,'MAYA Clips','Kamera'),lag=()=>{fs.mkdirSync(m,{recursive:true});for(const f of['b0.mkv','k0.mkv'])fs.writeFileSync(path.join(m,f),'x')},ett=async()=>{lag();const id=await prov(()=>o._.bygg(s,D,t0,t0+2e4,'okt'));return id instanceof Error?id:paa().find(y=>y.id===id)};
    o=ny();const a=await ett(),kam=a.k;ok('en økt med kamera får to filer',!!kam&&fs.existsSync(a.f)&&fs.existsSync(kam),a);fs.rmSync(a.f);fs.writeFileSync(kam,'GAMMEL');const b=await ett();ok('ligger kamerafilen der fra før, får begge de nye neste nummer',fs.readFileSync(kam,'utf8')==='GAMMEL'&&/ \(2\)\.mp4$/.test(b.f)&&/ \(2\) camera\.mp4$/.test(b.k)&&fs.existsSync(b.f)&&fs.existsSync(b.k),b);
    // Filene dukker opp akkurat mens den lagrer, eller hovedfilen kan ikke flyttes.
    const P=fs.promises,for1=fs.readdirSync(K).length;FS.promises={...P,rename:async(a,b)=>{if(/\(3\)\.mp4$/.test(b))throw Object.assign(Error('EACCES'),{code:'EACCES'});return P.rename(a,b)}};o=ny();const c=await ett();ok('kan hovedfilen ikke flyttes, tas bare det den selv lagde bort',er(c,'EACCES')&&fs.readdirSync(K).length===for1&&fs.readFileSync(kam,'utf8')==='GAMMEL',[String(c),fs.readdirSync(K)]);
    let kom='';FS.promises={...P,access:async f=>{if(/\(3\) camera\.mp4$/.test(f)&&!kom++)try{return await P.access(f)}finally{fs.writeFileSync(f,'NYSS')}return P.access(f)}};o=ny();const d=await ett();ok('en fil som dukker opp underveis, blir stående',fs.readFileSync(path.join(K,fs.readdirSync(K).find(f=>/\(3\) camera/.test(f))),'utf8')==='NYSS'&&fs.existsSync(d.f)&&!d.k,d);FS.promises=P}
  fs.rmSync(H,{recursive:true,force:true});console.log(feil,'feil');process.exit(feil?1:0)})().catch(e=>{console.error(e);process.exit(1)});
