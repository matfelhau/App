// En hard kveld for opptaket: seks timer, og flere ting som går galt samtidig. Ingen skjermfangst og ingen lang venting: bitene lages én gang og lenkes, og klokka flyttes her.
// Bruk: node hardkveld-test.js [FFmpeg] [del]. Delene er 1: seks timer, 2: biter som ikke lar seg lese, 3: dvale og full disk under lagringen, 4: klokka, 5: krasj, mange deler og to spill om hverandre.
const fs=require('fs'),path=require('path'),os=require('os'),crypto=require('crypto'),{EventEmitter}=require('events'),{spawn,execFileSync,spawnSync}=require('child_process'),win32=process.platform==='win32';
const ffmpeg=process.argv[2]||'ffmpeg',DEL=process.argv[3]||'12345';let feil=0;const ok=(n,c,x='')=>{if(!c)feil++;console.log((c?'ok   ':'FEIL ')+n,c?'':typeof x==='string'?x:JSON.stringify(x))};
const vent=ms=>new Promise(r=>ekteTid(r,ms)),til=async(f,ms=2e4)=>{const t=performance.now();while(performance.now()-t<ms){const v=await f();if(v)return v;await vent(30)}return false};
// Klokka på PC-en, og alle tidsfrister som venter, så dvale kan prøves uten å vente.
const ekteTid=setTimeout,ekteHver=setInterval,N=Date.now;let skift=0;Date.now=()=>N()+skift;
const frister=new Map;let pulsen=null;
global.setTimeout=(f,ms,...a)=>{const k=ekteTid((...x)=>{frister.delete(k);f(...x)},ms,...a);frister.set(k,[f,ms]);return k};
global.setInterval=(f,ms,...a)=>{if(ms===5e3){pulsen=f;return ekteHver(()=>{},1e8)}const k=ekteHver(f,ms,...a);frister.set(k,[f,ms,1]);return k};
const cT=clearTimeout,cI=clearInterval;global.clearTimeout=k=>{frister.delete(k);cT(k)};global.clearInterval=k=>{frister.delete(k);cI(k)};
// PC-en sover så lenge: hver frist som gikk ut imens, går én gang når den våkner.
const sov=ms=>{for(const[k,[f,t,hver]]of[...frister])if(t<=ms){if(!hver){frister.delete(k);cT(k)}f()}};
const ROT=fs.mkdtempSync(path.join(os.tmpdir(),'hardkveld-')),BIT=path.join(ROT,'bit.mkv'),WAV=path.join(ROT,'bit.wav');
execFileSync(ffmpeg,['-v','error','-f','lavfi','-i','testsrc2=s=160x90:r=10','-t','5','-pix_fmt','yuv420p','-c:v','libx264','-g','20','-bf','0',BIT]);execFileSync(ffmpeg,['-v','error','-f','lavfi','-i','sine=440:r=48000:d=5','-ac','2','-c:a','pcm_s16le','-bitexact',WAV]);
// Én fil kan ha høyst 1023 navn i Windows, så det lages en ny kopi for hver 900.
let lenket=0;const kopier={},lenk=(fra,t)=>{const k=fra+Math.floor(lenket++/900);if(!kopier[k]){kopier[k]=path.join(ROT,'k'+Object.keys(kopier).length);fs.copyFileSync(fra,kopier[k])}fs.linkSync(kopier[k],t)};
const fem=i=>String(i).padStart(5,'0');
// n biter av et bilde eller et kamera, slik FFmpeg hadde skrevet dem, og lyd fra og med bit a.
const bilde=(m,navn,n,a=0)=>{let t='';for(let i=a;i<n;i++){lenk(BIT,path.join(m,`${navn}-${fem(i)}.mkv`));t+=`${navn}-${fem(i)}.mkv,${(i*5).toFixed(6)},${((i+1)*5).toFixed(6)}\n`}fs.appendFileSync(path.join(m,navn+'.csv'),t)},lyd=(m,navn,n,a=0)=>{for(let i=a;i<n;i++)lenk(WAV,path.join(m,`lyd-${navn}-${fem(i)}.wav`))};
// Et opptak der FFmpeg bare later som om det tar opp, og hjelperen er her i prøven. Alt annet er ekte.
let nummer=0;const ny=(H=path.join(ROT,'h'+nummer++),x={})=>{fs.mkdirSync(H,{recursive:true});const M={H,st:null,startet:0,vindu:[1280,720],lydStart:()=>Date.now(),grep:null,fangst:[]};
  const falsk=(kode,ut='')=>spawn(process.execPath,['-e',kode],{stdio:['pipe','ignore','pipe'],env:{...process.env,UT:ut},windowsHide:true});
  const sp=(p,a,v)=>{if(a.includes('segment')){const c=falsk(`process.stderr.write('\\n'+process.env.UT+' \\n');process.stdin.on('data',()=>process.exit(0)).on('end',()=>process.exit(0))`,`${Math.round(M.t0?.()??Date.now())}000.000000`);M.fangst.push(c);return c}return M.grep?.(a,v,falsk)||spawn(p,a,v)};
  const hjelper=()=>{const c=new EventEmitter,si=(...a)=>setImmediate(()=>c.stdout.emit('data',a.join('\t')+'\n'));Object.assign(c,{stdout:Object.assign(new EventEmitter,{setEncoding(){}}),stderr:new EventEmitter,kill(){},stdin:{on(){},write(l){const a=l.trim().split('\t');if(a[0]==='vindu')si('vindu','1','42',...M.vindu);if(a[0]==='lyd'){si('lyd',a[1],M.lydStart(a[1])*1e3)}if(a[0]==='lydstopp')si('stoppet');if(a[0]==='ferdig')setImmediate(()=>c.emit('close',0))}}});M.si=si;return c};
  const VID=path.join(H,'V');M.fs={...fs,promises:{...fs.promises}};const o=M.o=require('./src/opptak.js')({fs:M.fs,path,spawn:sp,crypto,DIR:path.join(H,'A'),HOME:H,win32,fetch:()=>{throw Error('NETT')},kode:'',videoer:()=>VID,nedlastinger:()=>H,bilder:()=>H,ffmpeg,kodere:['libx264'],kilde:()=>[],kamera:()=>[],hjelper,ledig:async()=>M.plass??9e12,papirkurv:async()=>{},vis(){},apne(){},pip(){},si:t=>M.st=JSON.parse(t),taster(){},...x});
  M.valg=x=>o.SKRIV['opptakvalg:'](JSON.stringify({paa:true,sek:30,okt:true,...x}));M.spill=(n='Spill',x={})=>o.SKRIV['opptakspill:'](JSON.stringify({n,exe:n,...x}));M.S=()=>o._.S();M.puls=async()=>{const s=M.S();pulsen();await til(()=>!s.pulser)};M.liste=()=>o.liste();M.logg=()=>o.LES['opptaklogg:']();
  M.biter=()=>{try{return fs.readdirSync(path.join(VID,'MAYA Clips/Recording now')).map(n=>path.join(VID,'MAYA Clips/Recording now',n))}catch{return[]}};M.start=async(n,x)=>{M.spill(n,x);return til(()=>M.st?.tar?.n===(n||'Spill')&&M.S())};M.ferdig=async()=>{await til(()=>!M.st.tar&&!M.st.lagrer,3e5);await o._.ferdig()};M.stopp=async()=>{M.valg({paa:false});await M.ferdig()};return M};
const info=f=>spawnSync(ffmpeg,['-hide_banner','-i',f],{encoding:'utf8'}).stderr,lengde=f=>{const m=/Duration: (\d+):(\d+):([\d.]+)/.exec(info(f));return m?m[1]*3600+m[2]*60+ +m[3]:0},bygging=a=>a.includes('concat')&&a.at(-1).endsWith('.mp4'),kam=a=>!a.includes('-c:v');
const T=f=>{const t=performance.now();return Promise.resolve(f()).then(()=>Math.round(performance.now()-t))};
// Tiden går i ett minutt, med hjerteslag underveis.
const gaa=async M=>{for(let i=0;i<4;i++){skift+=15e3;await M.puls()}};
const deler={
async 1(){
  // Seks timer: 4320 biter av hvert slag
  const n=+process.env.BITER||4320,M=ny(),t0=Date.now()-n*5e3;M.t0=()=>t0;M.lydStart=()=>t0;M.valg({mik:!!process.env.ALT,discord:false,kam:'K'});const s=await M.start();await til(()=>s.deler.length===2&&s.deler.every(D=>D.t0));
  const spor=process.env.ALT?['spill','mikrofon','discord']:['spill'];if(process.env.ALT)s.lyd.discord=t0;bilde(s.m,'bilde0',n);bilde(s.m,'kamera0',n);/* Lyden kodes på nytt, og seks timer av den tar mange minutter her. Alt er med når ALT=1, ellers de første to minuttene. */for(const k of spor)lyd(s.m,k,process.env.ALT?n:24);
  // Et vindu som skifter størrelse hele tiden og musikk hele kvelden gjør oversikten så stor som den kan bli.
  for(let i=0;i<400;i++)M.si('storrelse',1000+i,700);for(let i=0;i<2200;i++)s.hort.length<2000&&s.hort.push([t0+i*9e3,t0+i*9e3+8e3,'Sang '+i,'Artist','Spotify']);await vent(300);
  const tid=[];let forrige=performance.now(),stans=0;const u=ekteHver(()=>{const t=performance.now();stans=Math.max(stans,t-forrige-5);forrige=t},5);for(let i=0;i<10;i++)tid.push(await T(M.puls));cI(u);global.gc?.();
  const json=fs.statSync(path.join(s.m,'okt.json')).size,mem0=process.memoryUsage().heapUsed;for(let i=0;i<100;i++)await M.puls();global.gc?.();const vekst=(process.memoryUsage().heapUsed-mem0)/1e6;
  console.log(`     ${n} biter: hjerteslag ${Math.max(...tid)} ms på det meste, MAYA sto ${Math.round(stans)} ms, okt.json ${Math.round(json/1e3)} kB, minne ${vekst.toFixed(1)} MB mer etter 100 slag`);
  ok('hjerteslaget er raskt etter seks timer',Math.max(...tid)<1500,tid);ok('oversikten er liten',json<1e6,json);ok('alt ligger der',s.deler[0].seg.length===n&&M.S()===s);
  const bt=await T(()=>M.stopp()),x=M.liste().find(x=>x.type==='okt');console.log(`     lagret på ${(bt/1e3).toFixed(1)} s`);
  ok('hele økten er lagret',x&&Math.abs(x.l-n*5)<1&&x.spor.length===spor.length,[x&&{...x,sp:0,vindu:0},await M.logg()]);if(!x)return;ok('filen er like lang',Math.abs(lengde(x.f)-n*5)<2,lengde(x.f));ok('og kameraet',Math.abs(lengde(x.k)-n*5)<2,lengde(x.k));ok('bitene er ryddet bort',!M.biter().length);
  // Bare klipp hele kvelden: de gamle bitene slettes, også i deler som er ferdige, og bare én gang
  const K=ny(),m=40;K.t0=K.lydStart=()=>Date.now()-m*5e3;K.valg({okt:false});const q=await K.start();await til(()=>q.lyd.spill);bilde(q.m,'bilde0',m);lyd(q.m,'spill',m);K.fangst[0].kill();await til(()=>!q.deler[0].c);let slettet=0;const rm=K.fs.promises.rm;K.fs.promises.rm=(...a)=>{slettet++;return rm(...a)};await K.puls();const a=slettet;await K.puls();ok('bitene slettes én gang',a>20&&slettet===a,[a,slettet]);ok('og de siste er der til neste klipp',fs.readdirSync(q.m).filter(f=>f.endsWith('.mkv')).length===m-a/2,[a,fs.readdirSync(q.m).length]);await K.stopp();
},
async 2(){
  const opp=async(x={},v={})=>{const M=ny(undefined,x),t0=Date.now()-6e4;M.t0=M.lydStart=()=>t0;M.valg(v);const s=await M.start();bilde(s.m,'bilde0',12);lyd(s.m,'spill',12);await M.puls();return[M,s]};
  const bytt=(f,t)=>{fs.rmSync(f);fs.writeFileSync(f,t)};
  for(const navn of['bilde0-00006.mkv','lyd-spill-00006.wav']){
    // En annen app holder filen akkurat når økten settes sammen. Da kan FFmpeg ikke åpne den, men slutter likevel med kode 0.
    const[M,s]=await opp(),f=path.join(s.m,navn);let n=0;M.grep=(a,v)=>{if(!bygging(a)||n++)return;const d=fs.readFileSync(f);bytt(f,'');const c=spawn(ffmpeg,a,v);c.prependListener('close',()=>bytt(f,d));return c};
    await M.stopp();const x=M.liste()[0],t=x&&spawnSync(ffmpeg,['-hide_banner','-i',x.f,'-map',navn[0]==='b'?'0:v':'0:a:0','-f','null','-'],{encoding:'utf8'}).stderr,l=+/time=\d+:(\d+):/.exec(t?.slice(t.lastIndexOf('time=')))?.[1]*60+ +/time=\d+:\d+:([\d.]+)/.exec(t?.slice(t.lastIndexOf('time=')))?.[1];ok(`${navn} var låst et øyeblikk: hele økten er lagret`,x&&Math.abs(l-60)<1.5&&!M.st.feil&&!M.biter().length,[l,x,M.st,await M.logg()])}
  // Låst i over et sekund: det ventes på den
  {const[M,s]=await opp(),f=path.join(s.m,'bilde0-00011.mkv'),d=fs.readFileSync(f),apne=M.fs.promises.open;let n=0;bytt(f,'');M.fs.promises.open=(a,...r)=>{if(a===f){if(++n<5)throw Object.assign(Error("EBUSY: resource busy or locked, open '"+a+"'"),{code:'EBUSY'});if(n===5)bytt(f,d)}return apne(a,...r)};await M.stopp();ok('en bit som er låst i et sekund, ventes det på',n>=5&&M.liste()[0]?.l===60&&!M.st.feil&&!M.biter().length,[n,M.liste(),M.st,await M.logg()])}
  // En bit er låst så lenge at klippet ikke lar seg lagre. Det kommer når biten er fri, og ellers når økten er over.
  for(const naar of['imens','etterpå']){const[M,s]=await opp({laasVent:300,klippVent:naar==='imens'?1500:1e6},{okt:false}),f=path.join(s.m,'bilde0-00009.mkv'),d=fs.readFileSync(f),apne=M.fs.promises.open;let laast=true;bytt(f,'');M.fs.promises.open=(a,...r)=>{if(a===f&&laast)throw Object.assign(Error('EBUSY'),{code:'EBUSY'});return apne(a,...r)};const fri=()=>{laast=false;bytt(f,d)};
   await M.o.SKRIV['opptakklipp:']();await til(async()=>/trying again/.test(await M.logg()));const tomt=!M.liste().length;if(naar==='imens'){fri();await til(()=>M.liste().length&&!M.st.lagrer);ok('et klipp med en låst bit kommer når den er fri',tomt&&M.liste()[0]?.type==='klipp'&&!M.st.feil&&!s.klipp.length,[M.liste(),M.st,await M.logg()]);await M.stopp()}
   else{await M.puls();fri();await M.stopp();ok('og ellers når økten er over',tomt&&M.liste().length===1&&M.liste()[0].type==='klipp'&&!M.st.feil&&!M.biter().length,[M.liste(),M.st,await M.logg()])}}
  {const[M,s]=await opp(),f=path.join(s.m,'bilde0-00006.mkv'),d=fs.readFileSync(f);bytt(f,'');await M.stopp();ok('en bit midt i kan ikke leses: ingenting vises som lagret, og bitene er der',!M.liste().length&&M.st.feil==='LAGRE'&&M.st.rester.n===1&&fs.readdirSync(s.m).filter(f=>f.endsWith('.mkv')).length===12&&!fs.readdirSync(s.m).some(f=>f.endsWith('.mp4')),[M.liste(),M.st,fs.existsSync(s.m)]);
   if(fs.existsSync(s.m)){bytt(f,d);await M.o.SKRIV['opptakrester:']('igjen');await til(()=>M.liste().length&&!M.st.lagrer);ok('og Try again lagrer alt når den kan leses',M.liste()[0]?.l===60&&!M.st.feil&&!M.biter().length,[M.liste(),M.st])}}
  // En lyd som er ødelagt for godt, hindrer ikke at økten lagres
  {const[M,s]=await opp();bytt(path.join(s.m,'lyd-spill-00006.wav'),'ødelagt'.repeat(20));await M.stopp();ok('en ødelagt lyd stopper ikke økten, og det står i loggen',M.liste()[0]?.l===60&&/a part could not be read/.test(await M.logg())&&!M.biter().length,[M.liste(),M.st,await M.logg()])}
  // Listen ble lest da et klipp ble lagret, og er låst når opptaket slutter. Da mangler bare den siste biten.
  {const[M,s]=await opp(),les=M.fs.readFileSync;s.deler[0].seg=s.deler[0].seg.slice(0,11);M.fs.readFileSync=(f,...a)=>{if(/\.csv$/.test(f))throw Object.assign(Error('EBUSY'),{code:'EBUSY'});return les(f,...a)};await M.stopp();ok('bare den siste biten mangler i en låst liste: den er med',M.liste()[0]?.l>=59&&M.liste()[0].l<61||M.biter().length===1&&M.st.rester.n===1,[M.liste(),M.st,M.biter()])}
  // Listen over bitene er låst når opptaket slutter
  {const[M,s]=await opp(),les=M.fs.readFileSync;s.deler[0].seg=[];M.fs.readFileSync=(f,...a)=>{if(/\.csv$/.test(f))throw Object.assign(Error('EBUSY'),{code:'EBUSY'});return les(f,...a)};await M.stopp();ok('listen over bitene er låst: økten kastes ikke',M.liste()[0]?.l>=59&&M.liste()[0].l<61||M.biter().length===1&&M.st.rester.n===1,[M.liste(),M.st,M.biter()])}
},
async 3(){
  const opp=async v=>{const M=ny(),t0=Date.now()-6e4;M.t0=M.lydStart=()=>t0;M.valg(v);const s=await M.start();await til(()=>s.deler.length===(v?.kam?2:1)&&s.deler.every(D=>D.t0));bilde(s.m,'bilde0',12);if(v?.kam)bilde(s.m,'kamera0',12);lyd(s.m,'spill',12);await M.puls();return[M,s]};
  const treg=(a,v)=>spawn(process.execPath,['-e',`setTimeout(()=>{const r=require('child_process').spawnSync(process.argv[1],process.argv.slice(2),{stdio:'inherit'});process.exit(r.status)},1500)`,ffmpeg,...a],v);
  // PC-en sover i to timer mens økten lagres. Fristen på en time skal ikke regne med den tiden.
  {const[M,s]=await opp();let i=0;M.grep=(a,v)=>{if(!bygging(a)||i++)return;ekteTid(()=>sov(72e5),500);return treg(a,v)};await M.stopp();ok('to timer dvale mens økten lagres: den blir lagret',M.liste()[0]?.l===60&&!M.st.feil&&!M.biter().length,[M.liste(),M.st,(await M.logg()).split('\n').slice(-4)])}
  const full=falsk=>falsk(`process.stderr.write('Error writing trailer: No space left on device');process.exitCode=228`);
  for(const[hva,f]of[['bildet',a=>!kam(a)],['kameraet',kam]]){const[M,s]=await opp({kam:'K'});let fullt=true;M.grep=(a,v,falsk)=>fullt&&bygging(a)&&f(a)?full(falsk):undefined;await M.stopp();
    ok(`disken blir full når ${hva} settes sammen: ingenting vises som lagret, og alle bitene er der`,!M.liste().length&&M.st.feil==='LAGRE'&&M.st.rester.n===1&&fs.readdirSync(s.m).filter(f=>f.endsWith('.mkv')).length===24&&!fs.readdirSync(s.m).some(f=>f.endsWith('.mp4')),[M.liste(),M.st,M.biter()]);
    fullt=false;if(M.biter().length){await M.o.SKRIV['opptakrester:']('igjen');await til(()=>M.liste().length&&!M.st.lagrer);ok('med plass igjen kommer økten, med kameraet',M.liste().length===1&&!!M.liste()[0].k&&!M.biter().length&&!M.st.feil,[M.liste(),M.st])}}
  // Et antivirus holder den ferdige kamerafilen
  {const[M]=await opp({kam:'K'}),rn=M.fs.promises.rename;let laast=true;M.fs.promises.rename=async(a,b)=>{if(laast&&/ camera\.mp4$/.test(b))throw Object.assign(Error('EBUSY'),{code:'EBUSY'});return rn(a,b)};await M.stopp();ok('kameraet kan ikke flyttes: bitene er der',!M.liste().length&&M.st.feil==='LAGRE'&&M.biter().length===1,[M.liste(),M.st]);laast=false;if(M.biter().length){await M.o.SKRIV['opptakrester:']('igjen');await til(()=>M.liste().length&&!M.st.lagrer);ok('og økten kommer med kamera etterpå',!!M.liste()[0]?.k&&!M.biter().length,M.liste())}}
  // MAYA avsluttes mens kameraet settes sammen
  {const[M]=await opp({kam:'K'});let midt=false;M.grep=(a,v)=>{if(!bygging(a)||!kam(a)||midt)return;midt=true;return treg(a,v)};M.valg({paa:false,kam:'K'});await til(()=>midt);await M.o.slutt();await M.o._.ferdig();const E=ny(M.H);E.valg({paa:false});await til(()=>E.liste().length&&!E.st?.lagrer&&!E.biter().length);ok('avsluttet mens kameraet ble satt sammen: økten kommer én gang, med kamera',E.liste().length===1&&!!E.liste()[0].k&&!E.biter().length,[E.liste(),E.biter(),await E.logg()])}
},
async 4(){
  // Klokka stilles en time tilbake midt i opptaket, og skjermen bytter oppløsning rett etterpå, før neste hjerteslag
  {const M=ny(),t0=Date.now()-6e4;M.t0=M.lydStart=()=>t0;M.valg();const s=await M.start('Spill',{sang:['Hemmelig','Artist']});bilde(s.m,'bilde0',12);lyd(s.m,'spill',24);await M.puls();
   await M.o.SKRIV['opptakhort:'](JSON.stringify({v:['Hemmelig','Artist'],s:Date.now(),f:Date.now()-3e4}));skift=-36e5;M.t0=()=>Date.now();M.vindu=[1920,1080];M.fangst[0].kill();await til(()=>s.deler.length===2&&s.deler[1].t0,6e3);
   const d=s.deler[1].t0-t0;ok('den nye delen kommer etter den gamle',d>59e3&&d<75e3,d);await gaa(M);bilde(s.m,'bilde1',12);ok('og den nye størrelsen på vinduet',s.storr.at(-1)[0]>t0+59e3,s.storr);
   // Hjelperen teller tiden jevnt fra den startet, så en lyd som kommer til nå, er alt på klokka til opptaket.
   const dt=s.deler[1].t0;M.si('lyd','discord',dt*1e3);await til(()=>s.lyd.discord);ok('lyd som kommer til etterpå, står riktig',s.lyd.discord===dt,s.lyd.discord-dt);lyd(s.m,'discord',12);
   await M.puls();ok('opptaket går videre',M.S()===s);await M.o.SKRIV['opptakhort:'](JSON.stringify({v:['Ny sang','Artist'],s:Date.now(),f:Date.now()}));ok('musikken noteres fortsatt',s.hort.at(-1)[2]==='Ny sang',s.hort);
   await M.o.SKRIV['opptakklipp:']();await M.o.SKRIV['opptaksang:']('');await M.stopp();const L=M.liste(),O=L.filter(x=>x.type==='okt').sort((a,b)=>a.s-b.s);ok('begge delene er lagret, i riktig rekkefølge',O.length===2&&O.every(x=>x.l===60)&&O[1].s>=O[0].s+59e3,O);ok('med lyden som kom til',O[1]?.spor.includes('Discord'),O[1]?.spor);ok('en slettet sang kommer ikke tilbake',L.some(x=>x.type==='klipp')&&!L.some(x=>x.sang||x.sp),L);
   // Neste opptak er på den nye klokka. Det som spilles da, er ikke slettet.
   M.valg();await M.start('Spill',{sang:['Senere','Artist']});await M.o.SKRIV['opptakhort:'](JSON.stringify({v:['Senere','Artist'],s:Date.now(),f:Date.now()}));ok('musikk i neste opptak er ikke slettet',JSON.parse(fs.readFileSync(path.join(M.S().m,'okt.json'))).hort.length===1);await M.stopp();skift=0}
  // Klokka stilles en time fram: økten slutter der, og en ny begynner
  {const M=ny(),t0=Date.now()-6e4;M.t0=M.lydStart=()=>t0;M.valg();const s=await M.start();bilde(s.m,'bilde0',12);lyd(s.m,'spill',12);await M.puls();skift=36e5;M.t0=M.lydStart=()=>Date.now();await M.puls();await til(()=>!M.S());await M.start();const q=M.S();ok('en time fram: et nytt opptak tar over',q&&q!==s);await gaa(M);bilde(q.m,'bilde0',12);lyd(q.m,'spill',12);await M.stopp();const O=M.liste();ok('begge er lagret, uten overlapp',O.length===2&&O[0].l>50&&O[0].l<=61&&O[1].l===60&&O[1].s>O[0].s+35e5&&!M.biter().length&&!M.st.feil,[O,M.st]);skift=0}
},
async 5(){
  // Skjermen har byttet oppløsning, et klipp og en økt venter, og så krasjer MAYA mens den siste biten skrives
  {const M=ny(),t0=Date.now()-12e4;M.t0=M.lydStart=()=>t0;M.valg();const s=await M.start();bilde(s.m,'bilde0',12);lyd(s.m,'spill',24);M.t0=()=>t0+62e3;M.fangst[0].kill();await til(()=>s.deler[1]?.t0,6e3);bilde(s.m,'bilde1',11);fs.writeFileSync(path.join(s.m,'bilde1-00011.mkv'),fs.readFileSync(BIT).subarray(0,300));
   await M.puls();M.grep=a=>bygging(a)?spawn(process.execPath,['-e','setTimeout(()=>{},1e6)'],{stdio:['ignore','ignore','pipe']}):undefined;M.o.SKRIV['opptakklipp:']();await vent(300);
   // Denne utgaven er borte nå. Bare filene er igjen.
   const Q=path.join(ROT,'etter');fs.cpSync(M.H,Q,{recursive:true});fs.rmSync(path.join(Q,'A/opptak/mapper.json'));const E=ny(Q);E.valg({paa:false});await til(()=>E.liste().length>=3&&!E.st.lagrer,4e4);const L=E.liste(),O=L.filter(x=>x.type==='okt');ok('etter krasjet: klippet og begge delene av økten, én gang',L.length===3&&O.length===2&&O[0].l===60&&O[1].l===55&&L.some(x=>x.type==='klipp'&&x.l>15)&&!E.biter().length&&!E.st.feil,[L,E.st,await E.logg()]);for(const c of M.fangst)c.kill();clearInterval(s.klokke);s.stopper=Promise.resolve()}
  // Mange deler: tiden som er igjen på disken, skal følge det som tas opp nå
  {const M=ny();M.valg();const s=await M.start();await M.puls();M.plass=5e10;await M.puls();const før=M.st.tar.igjen;for(let i=1;i<7;i++)s.deler.push({p:'bilde',i,t0:Date.now(),seg:[],slutt:Promise.resolve()});await M.puls();ok('mange deler gir ikke varsel om full disk',!før&&!M.st.tar.igjen,[før,M.st.tar.igjen]);await M.stopp()}
  // To spill om hverandre, fort
  {const M=ny();M.valg();await til(()=>M.st?.verktoy==='klar');for(let i=0;i<30;i++){M.spill('Spill '+'AB'[i%2]);await vent(i%7*15)}ok('det siste spillet tas opp til slutt',await til(()=>M.st.tar?.n==='Spill B'&&M.biter().length===1&&!M.st.lagrer),[M.st,M.biter()]);const s=M.S();await gaa(M);bilde(s.m,'bilde0',12);lyd(s.m,'spill',12);await M.stopp();ok('og lagres, uten rester',M.liste().length===1&&M.liste()[0].n==='Spill B'&&!M.biter().length&&!M.st.feil,[M.liste(),M.biter(),M.st]);ok('ingen opptak står og går',M.fangst.every(c=>c.exitCode!==null||c.signalCode),M.fangst.length)}
}};
(async()=>{for(const d of DEL){console.log('Del '+d);const t=await T(deler[d]);console.log(`     ${Math.round(t/1e3)} s`)}})().catch(e=>{feil++;console.log('FEIL prøven stoppet',e)}).finally(()=>{try{fs.rmSync(ROT,{recursive:true,force:true,maxRetries:10,retryDelay:200})}catch(e){console.log('mappen ble ikke ryddet',e.code)}console.log(feil+' feil');process.exit(feil?1:0)});
