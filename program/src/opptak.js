// Opptak av spill: klipp av de siste minuttene, hele økter, lyd på egne spor og kamera. Ligger i utgaven og lastes av core.js.
// Bildet hentes av FFmpeg med skjermfangsten i Windows, bare fra vinduet til spillet. Lyden hentes av opptak.cs. Ingenting legges inn i spillet eller over det.
// Alt som kan gå galt, skjer i egne prosesser. En feil her stopper opptaket, aldri MAYA eller målingen.
const FF={url:'https://github.com/GyanD/codexffmpeg/releases/download/8.1/ffmpeg-8.1-essentials_build.zip',zip:'8748283d821613d930b0e7be685aaa9df4ca6f0ad4d0c42fd02622b3623463c6',exe:'1a65d5b0b10d8d9a81d2824a3538046a40ed3607c906b335a166add87613f705'},
  // Den neste utgaven hentes i bakgrunnen når ingen spill er åpne, og tas bare i bruk når den klarer det samme på denne PC-en som den gamle.
  NYFF={v:'9.1',url:'https://github.com/GyanD/codexffmpeg/releases/download/9.1/ffmpeg-9.1-essentials_build.zip',zip:'b9bbbb3acece000cbeec994f856649354e52c773807841e78908374b24d658fd',exe:'ed8f66cb877087a96f5bbb40a2944f0e764f2ad8870d5cb647360d912e62bc07'};
const BIT=5,GB=1e9,LUFT=5*GB;
// Startprogrammene til Riot er ikke spill og tas aldri opp.
// Spillene til Riot tas bare opp når Mathias selv har slått på akkurat det spillet, for Riot har ikke sagt noe om opptak sammen med Vanguard. De tas opp med samme skjermfangst i Windows som andre spill.
// Går det galt der, eller blir bildet svart, stopper det stille, og det prøves ikke på noen annen måte.
const NEI=/^(leagueclient.*|riot ?client.*)$/i,RIOT=/^(valorant.*|league ?of ?legends.*|lor|legends ?of ?runeterra.*|2xko.*|tft.*|teamfight ?tactics.*)$/i,
  // Et spill fra Riot kjennes også på navnet, så det er av fra før selv om programfilen får et nytt navn.
  erRiot=x=>[x.exe,x.n,x.valg].some(n=>RIOT.test(n||''));
const KVAL={liten:[1920,1080,5],vanlig:[1920,1080,8],stor:[2560,1440,14]},HJ=['ov','oh','nv','nh'],STR={liten:.16,vanlig:.22,stor:.3};
const KLIPPTAST=['Control+Shift+S','Control+Shift+X','Alt+F9','Alt+F10'],OKTTAST=['Control+Shift+R','Alt+F7','Alt+F8'],BILDETAST=['Control+Shift+P','Alt+F6','Alt+F11'];
// Kameraet der Mathias har lagt det selv: hvor langt inn i den ledige plassen fra venstre og ovenfra, fra 0 til 1, og hvor bredt av bildet.
const kampos=p=>Array.isArray(p)&&p.length===3&&p.every(Number.isFinite)&&p[0]>=0&&p[0]<=1&&p[1]>=0&&p[1]<=1&&p[2]>=.1&&p[2]<=.5?p:null;
module.exports=d=>{
  const{fs,path,spawn,DIR,win32}=d,P=fs.promises,ROT=path.join(DIR,'opptak'),VERK=path.join(ROT,'verktoy'),LISTE=path.join(ROT,'liste.json'),MAPPER=path.join(ROT,'mapper.json'),LOGG=path.join(ROT,'logg.txt'),BILDER=path.join(ROT,'bilder'),BITER=path.join(ROT,'biter'),exe=d.ffmpeg||path.join(VERK,'ffmpeg.exe'),NULLUT='-';
  const vent=ms=>new Promise(r=>setTimeout(r,ms)),finnes=f=>P.access(f).then(()=>true,()=>false),borte=f=>P.rm(f,{recursive:true,force:true,maxRetries:3}).catch(()=>{});
  let V={paa:false},S=null,forrigeStatus='',verktoy='',pst=0,koder='',bruddet='',tastFeil=false,bygger=0,slutter=0,bygd=Promise.resolve(),liste=null,skrevet='[]',nr=0,ryddet=0,tatt=0,sistBilde=0,sisteSpill=null,sperr=null;
  // Mapper med biter som er i bruk eller i kø, og de som ikke lot seg lagre. De siste slettes bare når noen velger det.
  const iBruk=new Set,rester=new Map;
  // Loggen er til å finne feil: tider, koder og tall. Den sier ikke hvor filene ligger, og ikke hvilket spill eller program det gjelder (#280).
  const skjul=t=>String(t).replaceAll(d.HOME,'~').replaceAll(d.HOME.replaceAll('\\','/'),'~'),utenSti=t=>skjul(t).replace(/(?:\b[A-Za-z]:|~)[\\/][^|"'\r\n:]*/g,'<file>'),logg=t=>{try{fs.mkdirSync(ROT,{recursive:true});if(fs.existsSync(LOGG)&&fs.statSync(LOGG).size>1e6)fs.renameSync(LOGG,LOGG+'.gammel');fs.appendFileSync(LOGG,`${new Date().toISOString().slice(0,19)} ${utenSti(t)}\n`)}catch{}};
  const utmappe=()=>V.disk?path.join(d.disk?d.disk(V.disk):V.disk+'\\','MAYA Clips'):path.join(d.videoer(),'MAYA Clips'),arbeid=()=>path.join(utmappe(),'Recording now'),
  // Opptaket blir på disken det begynte på. En ny disk gjelder fra neste spill. Alle steder som er brukt, huskes, så ingenting blir glemt når disken byttes.
    hjem=s=>path.dirname(path.dirname(s.m)),lesMapper=()=>lesFil(MAPPER)||[],huskMappe=m=>{const L=lesMapper();if(!L.includes(m)){fs.mkdirSync(ROT,{recursive:true});fs.writeFileSync(MAPPER+'.tmp',JSON.stringify([...L,m]));fs.renameSync(MAPPER+'.tmp',MAPPER)}},
    // Navnet må være ledig. rename bytter ellers ut filen som ligger der, uten å si fra (#149).
    flytt=async(a,b)=>{
      if(!await P.access(b).then(()=>false,e=>e.code==='ENOENT'))throw Object.assign(Error('EEXIST: '+path.basename(b)),{code:'EEXIST'});
      try{await P.rename(a,b)}catch(e){
        if(e.code!=='EXDEV')throw e;
        try{await P.copyFile(a,b,fs.constants.COPYFILE_EXCL)}catch(e){if(e.code!=='EEXIST')await borte(b);throw e}
        await borte(a);
      }
    };
  // Skrives helt ut på disken før den gamle byttes, så strømbrudd ikke gir en tom fil. Er listen likevel ødelagt, brukes kopien, og den ødelagte tas vare på.
  const skrivTrygt=(f,t)=>{const b=Buffer.from(t),h=fs.openSync(f+'.tmp','w');
    try{
      // writeSync teller byte, og kan stoppe midt i et UTF-8-tegn uten å kaste feil.
      for(let i=0;i<b.length;){
        const n=fs.writeSync(h,b.subarray(i));
        if(!Number.isInteger(n)||n<=0||n>b.length-i)throw Error('Couldn’t finish writing the file.');
        i+=n;
      }
      fs.fsyncSync(h);
    }finally{fs.closeSync(h)}
    // Et antivirus kan holde på filen et øyeblikk. Da går det som regel med en gang etterpå.
    for(let i=0;;i++)try{return fs.renameSync(f+'.tmp',f)}catch(e){if(i>4||!['EBUSY','EPERM','EACCES'].includes(e.code))throw e;Atomics.wait(new Int32Array(new SharedArrayBuffer(4)),0,0,40)}};
  // To klipp med samme id kunne før komme i listen (#112). Det siste av dem får en ny, ellers ville Delete ta feil fil.
  const nyId=(id,L)=>{let q=id;for(let i=1;L.some(x=>x.id===q);i++)q=id.slice(0,20)+'x'+i.toString(36);return q};
  // Gamle kopier kan alt ha fått x1. Sammenlign alle andre felt før id-kollisjoner rettes.
  const ulike=L=>{
    const filer=new Map,U=[],rader=[],lik=require('util').isDeepStrictEqual;
    for(const {id,...rad} of L){
      const R=filer.get(rad.f)||[];
      if(R.some(x=>x.id===id&&lik(x.rad,rad)))continue;
      const x={id,rad};R.push(x);rader.push(x);filer.set(rad.f,R)
    }
    for(const {id,rad} of rader){
      const kopiAv=annen=>{
        const start=annen.slice(0,20)+'x';
        if(!id.startsWith(start)||!/^[1-9a-z][0-9a-z]*$/.test(id.slice(start.length)))return false;
        // To forkortede id-er med samme start er ikke bevis på hvilken som er originalen.
        return annen.length<=20||!/^x[1-9a-z][0-9a-z]*$/.test(annen.slice(20))
      };
      if(filer.get(rad.f).some(x=>kopiAv(x.id)&&lik(x.rad,rad)))continue;
      U.push({...rad,id:nyId(id,U)})
    }
    return U
  };
  // Går skrivingen galt, er listen i minnet igjen den som ligger på disken. Ellers ville neste forsøk tro at alt var lagret.
  // En fil som finnes, men ikke kan leses nå, er ikke en tom liste. Da sies det fra, ingenting huskes, og ingenting skrives før den er lest (#166).
  const lesFil=f=>{let t;for(let i=0;;i++)try{t=fs.readFileSync(f,'utf8');break}catch(e){if(e.code==='ENOENT')return null;if(i>4||!['EBUSY','EPERM','EACCES'].includes(e.code))throw Object.assign(Error('LISTE: '+e.message),{code:e.code});Atomics.wait(new Int32Array(new SharedArrayBuffer(4)),0,0,40)}
    try{const L=JSON.parse(t);if(f===MAPPER)return L.filter(x=>typeof x==='string');return ulike(L.filter(x=>x&&typeof x.id==='string'&&/^[0-9a-z]{6,24}$/.test(x.id)&&typeof x.f==='string'))}catch(e){logg(`${path.basename(f)} can’t be read: ${e.message}`);fs.copyFileSync(f,f+'.skadet');return null}};
  const lesListe=()=>{if(!liste){const L=lesFil(LISTE)||lesFil(LISTE+'.kopi')||[];liste=L;skrevet=JSON.stringify(L)}return liste},skrivListe=(ny=liste)=>{if(!ny)return;const t=JSON.stringify(ny);try{fs.mkdirSync(ROT,{recursive:true});skrivTrygt(LISTE,t)}catch(e){liste=JSON.parse(skrevet);throw e}liste=ny;skrevet=t;try{skrivTrygt(LISTE+'.kopi',t)}catch(e){logg('copy of the list: '+e.message)}nr++};
  // Det som er slettet, i MAYA eller utenfor, huskes i 90 dager. Hentes filen tilbake fra papirkurven, eller flyttes mappen tilbake, står opptaket i Clips igjen med navnet og stjernen.
  const BORTE=path.join(ROT,'borte.json');let vekk=null;const /* Det som fortsatt ligger i skyen, blir stående til det er slettet der også. */skyHar=id=>{try{return!!d.skyHar?.(id)}catch{return true}},/* isky settes når det slettes her mens kopien er i skyen. Det holder på raden også mens nøkkelen er koblet fra. Bare en ferdig liste fra Backblaze, eller sletting der, tar det bort. */iSky=x=>!!x.isky||skyHar(x.id),lesVekk=()=>vekk||=(lesFil(BORTE)||[]).filter(x=>Date.now()-x.vekk<7776e6||iSky(x)),skrivVekk=L=>{if(L.length>1000){const n=L.length-1000;L=L.filter((x,i)=>i>=n||iSky(x))}skrivTrygt(BORTE,JSON.stringify(L));vekk=L},
    husk=X=>{if(X.length)try{const I=new Set(X.flatMap(x=>[x.id,filnavn(x.f)]));skrivVekk([...lesVekk().filter(x=>!I.has(x.id)&&(iSky(x)||!I.has(filnavn(x.f)))),...X.map(x=>({...x,vekk:Date.now(),...(skyHar(x.id)?{isky:1}:{})}))])}catch(e){logg('deleted list: '+e.message)}};
  const ledig=async m=>{while(!await finnes(m)){const o=path.dirname(m);if(o===m)break;m=o}const s=await P.statfs(m);return s.bavail*s.bsize},ledigNaa=d.ledig||ledig;
  const status=()=>{const s={paa:!!V.paa,verktoy,pst,koder,tar:S&&S.t0?{n:S.n,fra:S.t0,okt:S.okt||0,kam:!!S.kam&&!S.kamAv,sek:sekFor(S),...(S.igjen?{igjen:S.igjen}:{})}:null,venter:!!S&&!S.t0,lagrer:bygger+slutter,feil:bruddet,tastFeil,nr,ryddet,tatt,rester:{n:rester.size,b:[...rester.values()].reduce((a,b)=>a+b,0)}},t=JSON.stringify(s);if(t!==forrigeStatus){forrigeStatus=t;d.si(t)}return t};
  const brudd=(kode,t)=>{bruddet=kode;logg(`ERROR ${{BORTE:'DISK GONE',MAPPE:'FOLDER',LAGRE:'SAVE'}[kode]||kode} ${t||''}`);status()},
  // Etter en feil prøves ikke det samme spillet igjen med en gang.
    // Ble klokka på PC-en stilt tilbake, ligger tidspunktet lenger fram enn det noen gang settes. Da ventes det ikke.
    iVente=(t,maks)=>{const igjen=t-Date.now();return igjen>0&&igjen<=maks},
    hvil=s=>{sperr={exe:s.exe,m:s.m,til:erRiot(s)?Infinity:Date.now()+6e5}},
  // I spillene til Riot sies det ikke fra om feil mens du spiller. Det står i loggen.
    spillfeil=(s,kode)=>erRiot(s)?logg(`${kode} in a game from Riot, stopping without trying anything else`):brudd(kode,s.n);

  /* Verktøyet hentes én gang, fra en fast adresse, og brukes bare når innholdet er akkurat det som er prøvd. */
  const sum=f=>new Promise((r,j)=>{const h=d.crypto.createHash('sha256');fs.createReadStream(f).on('data',b=>h.update(b)).on('end',()=>r(h.digest('hex'))).on('error',j)});
  // Siden melder spillet hvert femte sekund. Gikk det ikke å gjøre verktøyet klart, venter MAYA derfor før neste forsøk av seg selv: ett minutt, så to, fire og opptil en halv time.
  // Var filen feil, hentes over 100 MB for hvert forsøk, så da er det en halv time med en gang. Et trykk i Settings prøver alltid med én gang.
  // Kommer det ikke mer på ett minutt, gir den opp. Ellers sto både køen og et nytt trykk i Settings og ventet på en nedlasting som aldri ble ferdig.
  const innen=(p,ms=d.stille||6e4)=>{let k;return Promise.race([p,new Promise((_,j)=>k=setTimeout(()=>j(Error('NETT stopped')),ms))]).finally(()=>clearTimeout(k))};
  // Er filen som ligger der, akkurat den som er prøvd? Henter aldri noe.
  const ny=d.nyff||NYFF,GMLEXE=path.join(VERK,'ffmpeg-old.exe'),NEIFF=path.join(VERK,'nei.txt');let utg='';const neiFF=()=>{try{return fs.readFileSync(NEIFF,'utf8').trim()}catch{return''}};
  const kjent=async()=>{const k=async()=>{const x=await sum(exe).catch(()=>'');utg=x===(d.ff||FF).exe?'gml':x===ny.exe?'ny':'';return!!utg};if(await k())return true;
    // Gikk strømmen midt i byttet, ligger den gamle ved siden av.
    if(await finnes(exe)||!await finnes(GMLEXE))return false;await P.rename(GMLEXE,exe).catch(()=>{});return k()};
  // Henter en utgave og legger programmet i mappen. Bare akkurat den filen som er prøvd, blir liggende.
  const hentFF=async(u,mappe,stopp)=>{const z=path.join(VERK,stopp?'neste.zip':'ny.zip'),ut=path.join(mappe,'ffmpeg.exe'),av=()=>{if(stopp?.aborted)throw Error('AVBRUTT')};
    const r=await innen(d.fetch(u.url));if(!r.ok||!r.body)throw Error('NETT '+r.status);const n=+r.headers.get('content-length')||109e6,w=await P.open(z,'w');let har=0;const les=(r.body[Symbol.asyncIterator]||r.body[Symbol.iterator]).call(r.body);
    try{for(let q;!(q=await innen(Promise.resolve(les.next()))).done;){av();const b=q.value;await w.write(b);har+=b.length;const p=Math.floor(har/n*100);if(!stopp&&p!==pst){pst=Math.min(99,p);status()}}}catch(e){Promise.resolve(les.return?.()).catch(()=>{});await w.close();if(stopp)await borte(z);throw e}await w.close();
    if(await sum(z)!==u.zip){await borte(z);throw Error('SUM')}await P.mkdir(mappe,{recursive:true});await(d.pakkUt||((z,m)=>kjor(path.join(process.env.SystemRoot||'C:\\Windows','System32','tar.exe'),['-xf',z,'-C',m,'--strip-components','2','*/bin/ffmpeg.exe'],6e4)))(z,mappe);await borte(z);if(await sum(ut)!==u.exe){await borte(ut);throw Error('SUM')}av()};
  const kanKode=(x,k,o)=>kjor(x,['-hide_banner','-v','error','-f','lavfi','-i','testsrc2=s=1280x720:r=30','-frames:v','20','-vf','format=nv12','-c:v',k,'-b:v','4M','-f','null',NULLUT],2e4,o);
  // Virusvernet holder ofte på en exe rett etter at den er kjørt. Da ventes det til den er fri.
  const flyttExe=async(fra,til,ms=d.laasVent??3e4)=>{const frist=performance.now()+ms;for(;;)try{return await P.rename(fra,til)}catch(e){if(!['EBUSY','EPERM','EACCES'].includes(e.code)||performance.now()>frist)throw e;await new Promise(r=>setTimeout(r,250))}};
  // Byttet til en ny utgave. Den gamle blir liggende til den nye har tatt opp et spill i over ett minutt.
  const nyttVerktoy={navn:'ffmpeg',stille:true,nett:true,finn:()=>!d.ffmpeg&&V.paa&&verktoy==='klar'&&utg==='gml'&&!S&&neiFF()!==ny.v?[{for:ny.v,v:1,vis:{n:'FFmpeg',s:0}}]:[],
    async kjor(j,{stopp}){const m=path.join(VERK,'neste'),x=path.join(m,'ffmpeg.exe'),klarX=path.join(VERK,'ffmpeg-neste.exe'),nei=t=>{logg(`FFmpeg ${ny.v} is not used on this PC: ${t}`);return P.writeFile(NEIFF,ny.v)};
      try{if(await ledigNaa(VERK)<GB)throw Error('DISK');logg(`getting FFmpeg ${ny.v}`);await hentFF(ny,m,stopp);
        try{await kanKode(x,koder,{stopp});if(win32)await kjor(x,['-hide_banner','-v','error','-f','lavfi','-i','testsrc2=d=1','-filter_complex','gfxcapture=window_exe=MAYA-no-such-window','-f','null',NULLUT],2e4,{stopp}).catch(e=>{if(/No such filter|Option not found/i.test(e.message))throw Error('no window capture')})}catch(e){if(stopp.aborted)throw e;return await nei(`${koder}: ${e.message}`)}
        /* Den nye må være fri før den gamle flyttes, så MAYA aldri står uten. */await flyttExe(x,klarX);await borte(GMLEXE);if(stopp.aborted||S)throw Error('AVBRUTT');await flyttExe(exe,GMLEXE,d.laasVent??5e3);try{await flyttExe(klarX,exe,d.laasVent??5e3)}catch(e){await flyttExe(GMLEXE,exe);throw e}utg='ny';logg(`FFmpeg ${ny.v} is in use`)}
      finally{await borte(klarX).catch(()=>{});await P.rm(m,{recursive:true,force:true}).catch(()=>{})}}};
  // Klarer ikke den nye å ta opp et spill, tas den gamle i bruk igjen med en gang, og den nye prøves ikke mer.
  let darlig=0;const provd=async(k,D)=>{if(utg!=='ny'||!await finnes(GMLEXE))return;if(D.t0&&performance.now()-D.start>6e4){darlig=0;return borte(GMLEXE)}if(D.t0||!k||++darlig<2)return;
    darlig=0;try{await flyttExe(exe,path.join(VERK,'ffmpeg-bad.exe'));await flyttExe(GMLEXE,exe);utg='gml';await P.writeFile(NEIFF,ny.v);logg(`FFmpeg ${ny.v} could not record, using the old one again`)}catch(e){logg('FFmpeg: '+e.message)}};
  nyttVerktoy.provd=provd;
  let sjekket=false;const godkjent=async()=>!!d.ffmpeg||verktoy==='klar'||sjekket||(sjekket=await kjent());
  let klarer=null,uheldig=0,ventTil=0;const klar=()=>klarer||=(async()=>{
    if(!d.ffmpeg){const god=await kjent();
      if(!god){verktoy='henter';pst=0;status();await P.mkdir(VERK,{recursive:true});const z=path.join(VERK,'ny.zip');if(await ledigNaa(VERK)<GB)throw Error('DISK');logg('getting FFmpeg');
        await hentFF(d.ff||FF,VERK);utg='gml'}borte(path.join(VERK,'ffmpeg-bad.exe'))}
    if(!koder){for(const k of d.kodere||['av1_nvenc','av1_amf','av1_qsv','h264_nvenc','h264_amf','h264_qsv','h264_mf'])try{await kanKode(exe,k);koder=k;break}catch{}if(!koder)throw Error('KODER');logg('encoder '+koder)}
    verktoy='klar';uheldig=0;if(/^(NETT|DISK|SUM|KODER|VERKTOY)$/.test(bruddet))bruddet='';status()})().catch(e=>{klarer=null;verktoy='feil';ventTil=Date.now()+(/^SUM/.test(e.message)?30:Math.min(30,2**uheldig++))*6e4;brudd(/^DISK/.test(e.message)?'DISK':/^(SUM|KODER)/.test(e.message)?e.message:/^NETT|fetch|net::|network/i.test(e.message)?'NETT':'VERKTOY',e.message);throw e});
  // Kjører et program til det er ferdig, og gir det siste det skrev.
  // Det som lages i mappen til en økt, stoppes når MAYA avslutter, for det lages på nytt fra bitene neste gang.
  const barn=new Set;let avslutter=false;
  // Fristen telles i ti like deler. Sov PC-en imens, går bare én av dem når den våkner, så en økt som lagres, blir ikke stoppet av dvalen.
  // Med `stopp` er det en jobb i bakgrunnen: lavest prioritet, og den drepes med en gang et spill starter.
  const kjor=(p,a,ms=6e5,{stopp,...x}={})=>new Promise((r,j)=>{if(stopp?.aborted)return j(Error('AVBRUTT'));if(x.cwd&&avslutter)return j(Error('MAYA is closing'));const c=spawn(p,a,{windowsHide:true,stdio:['ignore','ignore','pipe'],...x});let t='';if(stopp){try{require('os').setPriority(c.pid,19)}catch{}const av=()=>c.kill();stopp.addEventListener('abort',av);c.on('close',()=>stopp.removeEventListener('abort',av))}if(x.cwd){barn.add(c);c.on('close',()=>barn.delete(c))}let n=0;const k=setInterval(()=>{if(++n<10)return;clearInterval(k);c.kill();j(Error('took too long: '+a.slice(-1)))},ms/10);c.stderr.on('data',b=>t=(t+b).slice(-4000));c.on('error',e=>{clearInterval(k);j(e)});c.on('close',n=>{clearInterval(k);n===0?r(t):j(Error(`code ${n>>>0>9e8?'0x'+(n>>>0).toString(16):n}: ${t.trim().split('\n').slice(-4).join(' | ')}`))})});
  const maksbit=(k,m)=>Math.round((k.startsWith('av1')?m:m*1.8)*10)/10+'M';
  const kodevalg=(k,m)=>['-c:v',k,'-b:v',maksbit(k,m),'-maxrate',maksbit(k,m),'-bufsize',maksbit(k,m*2),'-g','120',...(k.includes('nvenc')?['-forced-idr','1','-force_key_frames','expr:gte(t,n_forced*2)']:[]),...(k==='libx264'?['-preset','ultrafast']:[])];
  // Bildet deles i biter på fem sekunder. Krasjer noe, er alt til og med forrige bit i orden, og klipp lages uten å kode på nytt.
  const biter=(n,i)=>['-an','-f','segment','-segment_time',String(BIT),'-segment_format','matroska','-reset_timestamps','1','-segment_list',`${n}${i}.csv`,'-segment_list_type','csv',`${n}${i}-%05d.mkv`],KLOKKE="setpts='PTS+0*if(eq(N,0),print(RTCTIME),0)'";
  const kilde=(w,s)=>{if(d.kilde)return d.kilde(w,KLOKKE,kvalFor(s));const[b,h]=kvalFor(s),gpu=/nvenc|amf/.test(koder);return['-filter_complex',`gfxcapture=hwnd=${w.hwnd}:max_framerate=60:width=${b}:height=${h}:resize_mode=scale_aspect:capture_cursor=1,${KLOKKE}${gpu?'':',hwdownload,format=bgra,format=nv12'}[v]`,'-map','[v]']};

  /* En økt: S={n, exe, m: arbeidsmappen, deler:[{p:'bilde'|'kamera', i, t0, seg:[[fil,a,b]]}], lyd:{navn:t0}, okt, vent:[[fra,til,kutt]], klipp:[{til,sang}], merker:[]}. Alle tider er millisekunder på klokka. */
  // Musikk som slettes mens noe tas opp, eller venter på å bli lagret: [når, appene eller null for alle]. Selve notatene røres ikke før opptaket er lagret, så Undo virker, men de skrives aldri til disken igjen.
  // Er klokka stilt tilbake, går tiden i opptaket foran den på PC-en. Da gjelder tidspunktet slik det var i det opptaket (q).
  const hortBort=[],slettNaa=A=>hortBort.push([Date.now(),A,S,S?klokka(S):0]),slettetSang=(s,til,v)=>hortBort.some(([t,A,q,tq])=>til<=(q===s?tq:t+(s.bak||0))&&(!A||A.includes(v[2]||'Spotify'))),utenSlettet=s=>(s.hort||[]).filter(h=>!slettetSang(s,h[1],h.slice(2)));
  const skrivOkt=s=>{const{n,exe,deler,lyd,okt,vent,merker,koder,ferdig,storr,borte}=s,hort=utenSlettet(s),klipp=s.klipp.map(({sang,...k})=>sang&&!slettetSang(s,k.til,sang)?{...k,sang}:k);try{skrivTrygt(path.join(s.m,'okt.json'),JSON.stringify({n,exe,deler:deler.map(({p,i,t0})=>({p,i,t0})),lyd,okt,vent,klipp,merker,koder,ferdig,storr,hort,borte}))}catch(e){logg('okt.json: '+e.message)}};
  // Bitene som er skrevet ferdig, slik FFmpeg fører dem i listen sin.
  const lesBiter=(s,D)=>{let t='';try{t=fs.readFileSync(path.join(s.m,`${D.p}${D.i}.csv`),'utf8')}catch(e){/* En låst liste er ikke en tom liste. */if(e.code!=='ENOENT'){D.ulest=true;return}}D.ulest=false;D.seg=t.split('\n').slice(0,-1).map(l=>l.trim().split(',')).filter(x=>x.length===3&&!D.bort?.has(x[0])).map(x=>[x[0],+x[1],+x[2]])};
  const ffstart=(s,p,i,args,ferdig)=>{const D={p,i,t0:0,seg:[]},c=spawn(exe,['-hide_banner','-y','-v','info','-stats_period','5',...args,...biter(p,i)],{cwd:s.m,windowsHide:true,stdio:['pipe','ignore','pipe']});let hale='',fart='';D.c=c;D.start=performance.now();s.deler.push(D);c.stdin.on('error',()=>{});
    if(c.pid)s.hj?.si('vakt',c.pid);
    c.stderr.on('data',b=>{hale=(hale+b).slice(-6000);if(!D.t0){const m=/(?:^|[\r\n]|\])\s*(\d{16}\.\d{6})\s/.exec(hale);if(m){/* Klokka kan være stilt tilbake etter forrige hjerteslag. */klokka(s);D.t0=Math.round(+m[1]/1e3)+(s.bak||0);if(p==='bilde'&&!s.t0){s.t0=D.t0;s.klar()}skrivOkt(s);status()}}const f=[...hale.matchAll(/frame=\s*(\d+) fps=\s*([\d.]+)/g)].at(-1);if(f)fart=`${f[1]} bilder, ${f[2]}/s`});
    D.slutt=new Promise(r=>{let en=false;const f=k=>{if(en)return;en=true;D.c=null;lesBiter(s,D);logg(`${p==='bilde'?'picture':p==='lyd'?'sound':p==='kamera'?'camera':p} ${i} done after ${Math.round((performance.now()-D.start)/1e3)} s, ${fart||'no pictures'}, code ${typeof k==='number'?(k>>>0>9e8?'0x'+(k>>>0).toString(16):k):k}${s.stopper||D.av?'':' (unexpected) '+hale.trim().split(/[\r\n]+/).filter(l=>!/^frame=/.test(l)).slice(-3).join(' | ').slice(-400)}`);r();ferdig(k,D)};c.on('error',e=>f(e.message));c.on('close',f)});return D};
  const hjelper=s=>{const c=d.hjelper?d.hjelper():spawn('powershell.exe',['-NoProfile','-NonInteractive','-InputFormat','None','-Command',"$ErrorActionPreference='Stop'; $r=New-Object IO.StreamReader ([Console]::OpenStandardInput()),([Text.Encoding]::UTF8); $k=[Text.Encoding]::UTF8.GetString([Convert]::FromBase64String($r.ReadLine())); Add-Type -TypeDefinition $k; [Hjelper]::Kjor($r)"],{windowsHide:true});let buf='',feil='';
    const si=(...a)=>{try{c.stdin.write(a.join('\t')+'\n')}catch{}};c.stdin.on('error',()=>{});c.stdout.setEncoding('utf8');c.stdout.on('data',t=>{buf+=t;const L=buf.split('\n');buf=L.pop();for(const l of L)try{svar(s,l.trim().split('\t'))}catch(e){logg('reply: '+e.message)}});c.stderr.on('data',b=>feil=(feil+b).slice(-1500));
    c.on('error',e=>logg('helper: '+e.message));c.on('close',k=>{s.hjDod=true;s.lydFerdig?.();if(!s.stopper){logg(`the helper stopped, code ${k} ${feil.replace(/\s+/g,' ').slice(-400)}`);spillfeil(s,'HJELPER');hvil(s);stopp('the helper stopped')}});if(!d.hjelper)si(Buffer.from(d.kode,'utf8').toString('base64'));return{si,c}};
  function svar(s,a){
    if(a[0]==='vindu'){if(!s.stopper)startBilde(s,{hwnd:/^\d+$/.test(a[1])?a[1]:'0',pid:+a[2],b:+a[3],h:+a[4]})}
    else if(a[0]==='storrelse')nyStorr(s,+a[1],+a[2]);
    // Ingen har rørt tastatur, mus eller kontroller på tre minutter: [fra, til] i klokkeslett. Uten til er du ikke tilbake ennå.
    else if(a[0]==='borte'||a[0]==='tilbake'){const B=s.borte||=[],fra=Math.round(+a[1]/1e3)+(s.lydBak||0),til=Math.round(+a[2]/1e3)+(s.lydBak||0),x=B.find(x=>x[0]===fra);if(fra>0){if(!x)B.push(a[2]?[fra,til]:[fra]);else if(a[2])x[1]=til;skrivOkt(s)}}
    else if(a[0]==='lyd'){if(/^(spill|mikrofon|discord)$/.test(a[1])){/* Hjelperen teller jevnt fra den første lyden, uansett hva klokka stilles til etterpå. */s.lyd[a[1]]=Math.round(+a[2]/1e3)+(s.lydBak||0);skrivOkt(s)}}
    else if(a[0]==='ute'){if(!s.stopper){if(sisteSpill?.exe===s.exe)sisteSpill=null;stopp('the game is closed',s)}}
    else if(a[0]==='stoppet')s.lydFerdig?.();
    else if(a[0]==='lydfeil')logg(`sound ${a[1]}: ${a[2]}`);else if(a[0]==='lydslutt')logg(`sound ${a[1]} done, loudest ${+a[2]?Math.round(20*Math.log10(a[2]/32768))+' dB':'silent'}`);
    else if(a[0]==='topp')s.topp[a[1]]=+a[2];else if(a[0]==='feil')logg('helper: '+a[1]);
  }
  // Størrelsen på vinduet, og når den endret seg: [[tid, bredde, høyde]].
  const nyStorr=(s,b,h)=>{const L=s.storr||=[];if(b>0&&h>0&&L.length<200&&(L.at(-1)?.[1]!==b||L.at(-1)[2]!==h)){L.push([klokka(s),b,h]);skrivOkt(s)}};
  function startBilde(s,w){
    s.hwnd=w.hwnd;nyStorr(s,w.b,w.h);    const i=s.deler.filter(x=>x.p==='bilde').length;logg(`recording, window ${w.b}x${w.h}, part ${i}`);
    ffstart(s,'bilde',i,[...kilde(w,s),...kodevalg(koder,kvalFor(s)[2])],(k,D)=>{
      provd(s.stopper?0:k||1,D).catch(()=>{});if(s.stopper)return;s.brudd.push(performance.now()-D.start);skrivOkt(s);if(erRiot(s)&&s.brudd.at(-1)<15e3){spillfeil(s,'OPPTAK');hvil(s);return stopp('the recording failed',s)}
      // Vinduet kan være byttet ut, som når et spill går fra oppstart til meny. Da begynner en ny del når spillet er foran igjen.
      if(s.brudd.length>=5&&s.brudd.slice(-5).every(x=>x<15e3)){spillfeil(s,'OPPTAK');hvil(s);return stopp('too many errors',s)}
      setTimeout(()=>{if(!s.stopper)s.hj.si('vindu',s.exe)},2e3)});
    if(!s.lydPaa){s.lydPaa=true;klokka(s);s.lydBak=s.bak||0;s.hj.si('lyd','spill',w.pid,s.m);if(V.mik)s.hj.si('lyd','mikrofon',0,s.m);if(V.discord)s.hj.si('discord',s.m)}
    if(V.kam&&!s.kam){s.kam=true;const start=()=>ffstart(s,'kamera',s.deler.filter(x=>x.p==='kamera').length,[...(d.kamera?d.kamera():['-f','dshow','-rtbufsize','200M','-i','video='+V.kam]),'-vf',`fps=30,scale=-2:'min(720,ih)',format=nv12,${KLOKKE}`,...kodevalg(koder,2.5)],()=>{if(!s.stopper&&!s.kamAv&&s.kamN++<3)setTimeout(()=>!s.stopper&&!s.kamAv&&start(),5e3)});s.kamN=0;start()}
  }
  // Slår du av mikrofonen, Discord eller kameraet mens noe tas opp, stopper det med en gang. Det som alt er tatt opp, blir med. Slås det på igjen, gjelder det fra neste opptak.
  const slaaAv=s=>{if(!s||s.stopper)return;const av=s.lydAv||={};if(s.lydPaa)for(const[k,paa]of[['mikrofon',V.mik],['discord',V.discord]])if(!paa&&!av[k]){av[k]=true;s.hj.si('lydav',k)}
    if(s.kam&&!V.kam&&!s.kamAv){s.kamAv=true;logg('the camera was turned off');for(const D of s.deler)if(D.p==='kamera'&&D.c){D.av=true;try{D.c.stdin.write('q\n')}catch{}const c=D.c;setTimeout(()=>D.c===c&&c.kill(),3e3)}}};
  // valg er det opprinnelige navnet. n vises i klipplisten og kan være endret.
  // ute er navn du skrev inn før MAYA så spillet. Treffer navnet eller programfilen, tas det ikke opp.
  const norm=t=>String(t).toLowerCase().replace(/\.exe$/,'').normalize('NFD').replace(/[^\p{L}\p{N}]/gu,''),utelatt=x=>!!V.ute?.length&&[x.n,x.valg,x.exe].some(n=>n&&V.ute.includes(norm(n)));
  // Egen lengde på klippene og kvalitet for et spill. Ellers gjelder valget for alle.
  const egen=(k,x)=>{const n=x?.valg??x?.n;return V[k]&&Object.hasOwn(V[k],n)?V[k][n]:null},sekFor=x=>egen('psek',x)||V.sek,kvalFor=x=>KVAL[egen('pkval',x)||V.kval]||KVAL.vanlig;
  const modus=x=>V.spill&&Object.hasOwn(V.spill,x.valg??x.n)?V.spill[x.valg??x.n]:(erRiot(x)||utelatt(x)?'nei':V.okt||V.gacha&&x.gacha?'okt':'klipp');
  let rekke=Promise.resolve();const etter=f=>rekke=rekke.then(f,f).catch(e=>logg('queue: '+e.message));
  // Kalles hver gang siden ser et spill foran. x er {n, valg, exe}. Er det samme spill, skjer ingenting.
  /* Skjermbilder av spillet. Ett bilde av vinduet, i full størrelse, med samme fangst som opptaket. Virker også når opptak er av. */
  let bildeSpill;const kanBilde=x=>V.bilde&&x&&!NEI.test(x.exe)&&modus(x)!=='nei';
  const bildekilde=x=>d.kilde?d.kilde({},'null'):['-filter_complex',`gfxcapture=${S?.exe===x.exe&&S.hwnd?'hwnd='+S.hwnd:`window_exe='(?i)^${x.exe.replace(/[^a-z0-9]/gi,'.')}.exe$'`}:capture_cursor=0,hwdownload,format=bgra[v]`,'-map','[v]'];
  // Et nytt navn i mappen for bildene av spillet, med klokkeslettet i navnet.
  const bildefil=async(n,tid)=>{const navn=mappenavn(n),m=path.join(d.bilder(),'MAYA Screenshots',navn);await P.mkdir(m,{recursive:true});if(await ledigNaa(m)<GB/2)throw Error('DISK');const f=path.join(m,`${navn} ${tidsnavn(new Date(tid))}`);let i=1;while(await finnes(f+(i>1?` (${i})`:'')+'.jpg'))i++;return f+(i>1?` (${i})`:'')+'.jpg'};
  // Bildet der videoen står, i full størrelse, som et vanlig skjermbilde fra det øyeblikket. Kameraet er ikke med.
  const bildeFra=async t=>{const m=/^([0-9a-z]{6,24})\|(\d+(?:\.\d+)?)$/.exec(t);if(!m)throw Error('EINVAL: picture');const x=finn(m[1]),s=Math.max(0,Math.min(+m[2],x.l-.1));await klar();const f=await bildefil(x.n,x.s+s*1e3);
    try{for(const q of[s,Math.max(0,s-1)]){await kjor(exe,['-hide_banner','-y','-v','error','-ss',q.toFixed(3),'-i',x.f,'-map','0:v:0','-frames:v','1','-update','1','-q:v','2','-pix_fmt','yuvj444p',f],3e4);if(await P.stat(f).then(s=>s.size>0,()=>false))break}if(!((await P.stat(f)).size>0))throw Error('empty picture')}catch(e){await borte(f);throw e}
    const id=d.crypto?d.crypto.createHash('sha1').update(f+'|'+(await P.stat(f)).mtimeMs).digest('hex').slice(0,16):'',k=!!d.kopierBilde&&await d.kopierBilde(f).then(()=>true,e=>{logg('clipboard: '+e.message);return false});tatt++;logg('picture taken from a video');status();return JSON.stringify({id,k})};
  const bilde=()=>{const x=sisteSpill;if(!kanBilde(x))return false;const naa=Date.now();if(naa-sistBilde<700)return true;sistBilde=naa;(async()=>{await klar();const f=await bildefil(x.n,naa);
    try{await kjor(exe,['-hide_banner','-y','-v','error',...bildekilde(x),'-frames:v','1','-update','1','-q:v','2','-pix_fmt','yuvj444p',f],1e4);if(!((await P.stat(f)).size>0))throw Error('empty picture')}catch(e){await borte(f);throw e}
    tatt++;if(bruddet==='BILDE')bruddet='';d.pip();logg('screenshot taken');status()})().catch(e=>{if(!/^(NETT|SUM|KODER|VERKTOY)$/.test(bruddet))brudd(e.message==='DISK'?'BILDEDISK':'BILDE',e.message)});return true};
  const spill=x=>{sisteSpill=x;if(S&&x&&S.exe===x.exe)S.sang=x.sang;if(x&&S?.exe===x.exe)S.foran=Date.now();if(V.bilde&&x?.exe!==bildeSpill){bildeSpill=x?.exe;d.taster()}if(avslutter)return;if(!x||!V.paa||NEI.test(x.exe)||modus(x)==='nei'){if(S&&(!V.paa||x))stopp('not to be recorded',S);return}if(S?.exe===x.exe||sperr?.exe===x.exe&&(sperr.til===Infinity||iVente(sperr.til,6e5)))return;return etter(()=>start(x))};
  // «Never» kan komme mens opptaket gjøres klart.
  const vil=x=>!avslutter&&V.paa&&sisteSpill?.exe===x.exe&&modus(sisteSpill)!=='nei';
  async function start(x){
    // Spillet går ofte videre mens MAYA lukkes, for eksempel ved en oppdatering. Da begynner ikke et nytt opptak som straks blir brutt.
    if(!vil(x)||S?.exe===x.exe)return;if(S)await stopp('another game',S);if(verktoy==='feil'&&!klarer&&iVente(ventTil,18e5))return;try{await klar()}catch{return}hentIgjen()?.catch(e=>logg('restore: '+e.message));if(!vil(x))return;
    let l=await ledigNaa(utmappe()).catch(()=>-1);
    // Økter som ventet på å bli lest, kan være klare til å slettes nå. Ellers kunne en full disk stoppe opptakene for godt.
    if(l>=0&&l<LUFT){await rydd().catch(e=>logg('cleanup: '+e.message));l=await ledigNaa(utmappe()).catch(()=>-1);if(S||!vil(x))return}if(l<0){const k=savnet.size?'BORTE':'MAPPE';return bruddet===k?undefined:brudd(k,'')}if(l<LUFT){hvil(x);return brudd('DISK',Math.round(l/GB)+' GB free')};
    const m=path.join(arbeid(),Date.now().toString(36));iBruk.add(m);try{huskMappe(arbeid());await P.mkdir(m,{recursive:true})}catch(e){iBruk.delete(m);return brudd('MAPPE',e.message)}
    // Ble opptak slått av, eller et annet spill kom foran, mens dette ble gjort klart, begynner det ikke.
    if(!vil(x)){await borte(m);iBruk.delete(m);return}bruddet='';ryddet=0;const s=S={n:x.n,valg:x.valg,gacha:x.gacha,exe:x.exe,m,koder,deler:[],lyd:{},topp:{},vent:[],klipp:[],puls:Date.now(),merker:[],brudd:[],svart:0,okt:0,t0:0,laas:0,ferdig:[],hort:[],sang:x.sang,start:Date.now(),foran:Date.now(),klar(){if(modus(s)==='okt'&&!s.okt)s.okt=s.t0;d.taster()}};skrivOkt(s);s.hj=hjelper(s);s.hj.si('vindu',s.exe);/* Én om gangen. Er den forrige ikke ferdig, ses det bare etter om PC-en har sovet. */s.klokke=setInterval(()=>{if(s.pulser){if(!s.stopper)sov(s);return}s.pulser=true;puls(s).catch(e=>logg('heartbeat: '+e.message)).finally(()=>s.pulser=false)},5e3);status();
  }
  // Så mye tar det som er tatt opp, når det skal lagres. H.264 trenger nesten dobbelt så mye som AV1.
  const lagres=s=>s.deler.reduce((a,D)=>a+D.seg.reduce((a,g)=>a+g[2]-g[1],0)*(parseFloat(maksbit(koder,D.p==='kamera'?2.5:kvalFor(s)[2]))+(D.p==='kamera'?0:1))*1.25e5,0);
  // Har klokka hoppet siden sist, har PC-en sovet. Bildet står stille gjennom hele hoppet, så økten slutter der den sovnet, og en ny begynner når spillet er foran.
  // Stilles klokka tilbake midt i et opptak, går tiden i opptaket videre fra der den var. Ellers sluttet økten før den startet.
  const klokka=s=>{const naa=Date.now();if(naa<s.sett-2e3)s.bak=(s.bak||0)+s.sett-naa;s.sett=naa;return naa+(s.bak||0)};
  const sov=s=>{const sist=s.puls,naa=klokka(s);if(naa-sist<2e4){s.puls=naa;return false}if(s.okt)s.vent.push([s.okt,sist,1]);s.okt=0;skrivOkt(s);stopp(`the PC slept for ${Math.round((naa-sist)/1e3)} s`,s);return true};
  const erSvart=async s=>{const D=s.deler.findLast(D=>D.p==='bilde'),g=D?.seg.at(-1);if(!g)return null;try{const t=await kjor(exe,['-hide_banner','-v','info','-skip_frame','nokey','-i',path.join(s.m,g[0]),'-vf','blackframe=99:24','-f','null',NULLUT],2e4);return/pblack:/.test(t)}catch{return false}};
  async function puls(s){
    if(s.stopper||sov(s))return;if(await utenDisk(s.m)&&!s.stopper)return stopp('the disk is gone',s);
    // Kommer det ikke noe bilde, er spillet lukket igjen, eller det lar seg ikke ta opp. Da skal ikke MAYA stå og vente. Står det foran neste gang, prøves det på nytt.
    if(!s.t0&&Date.now()-s.start>(d.ventVindu||12e4)){if(Date.now()-s.foran<15e3){spillfeil(s,'OPPTAK');hvil(s)}return stopp('no picture found, in front '+Math.round((Date.now()-s.foran)/1e3)+' s ago',s)}for(const D of s.deler)if(D.c)lesBiter(s,D);
    // Er bildet svart tre ganger på rad det første minuttet, slipper ikke spillet til skjermfangsten. Da kastes det som er tatt opp.
    if(erRiot(s)&&s.t0&&s.svart<3&&klokka(s)-s.t0>(d.svart||2e4)*(s.svart+1)){const q=await erSvart(s);if(s.stopper)return;if(q!==null)s.svart=q?s.svart+1:9;if(s.svart===3){spillfeil(s,'SVART');hvil(s);s.okt=0;s.vent=[];s.klipp=[];return stopp('the picture is black',s)}}
    // Når det snart er fullt, stoppes alt mens det fortsatt er plass til å lagre økten ved siden av bitene.
    const okt=s.okt||s.vent[0]?.[0],n=okt?lagres(s):0,rom=await ledigNaa(s.m)-LUFT/2-n;if(rom<0){brudd('FULL',s.n);hvil(s);return stopp('the disk is almost full',s)}
    // Hvor mange minutter det er igjen, i tiere, når det er en time eller mindre. En økt tar dobbel plass, for den lagres ved siden av bitene. Deler som er ferdige, tar ikke mer plass.
    const takt=s.okt?(parseFloat(maksbit(koder,kvalFor(s)[2]))+1+(s.kam&&!s.kamAv?parseFloat(maksbit(koder,2.5)):0))*1.25e5*120:0,igjen=takt?Math.ceil(rom/takt/10)*10:99;s.igjen=igjen<=60?Math.max(10,igjen):0;
    if(s.laas)return;const grense=Math.min(klokka(s)-(sekFor(s)+20)*1e3,s.okt||Infinity,...s.vent.map(v=>v[0]),...s.klipp.map(K=>K.til-K.sek*1e3))-1e3*BIT;
    for(const D of s.deler)for(const g of D.seg.filter(g=>D.t0&&D.t0+g[2]*1e3<grense)){(D.bort||=new Set).add(g[0]);await borte(path.join(s.m,g[0]))}
    for(const D of s.deler)if(D.bort)D.seg=D.seg.filter(g=>!D.bort.has(g[0]));
    for(const k in s.lyd){s.slettet||={};for(let i=s.slettet[k]||0;s.lyd[k]+(i+1)*BIT*1e3<grense;i++){await borte(path.join(s.m,lydfil(k,i)));s.slettet[k]=i+1}}status();
  }
  const lydfil=(k,i)=>`lyd-${k}-${String(i).padStart(5,'0')}.wav`;
  const stopper=new Set;
  function stopp(hvorfor,s=S){
    if(!s)return Promise.resolve();if(s.stopper)return s.stopper;logg(`stopping: ${hvorfor}`);
    s.stopper=(async()=>{slutter++;clearInterval(s.klokke);if(S===s)S=null;d.taster();status();
      for(const D of s.deler)if(D.c){try{D.c.stdin.write('q\n')}catch{}}await Promise.race([Promise.all(s.deler.map(D=>D.slutt)),vent(8e3)]);for(const D of s.deler)D.c?.kill();
      if(!s.hjDod){const f=new Promise(r=>s.lydFerdig=r);s.hj.si('lydstopp');await Promise.race([f,vent(6e3)]);s.hj.si('ferdig');setTimeout(()=>s.hjDod||s.hj.c.kill(),3e3)}
      if(s.okt)s.vent.push([s.okt,klokka(s)]);s.okt=0;skrivOkt(s);if(!s.avbryt)lagOkter(s)})().finally(()=>{stopper.delete(s.stopper);slutter--;status()});
    stopper.add(s.stopper);return s.stopper;
  }
  // En brå slutt kan etterlate video uten den siste linjen i segmentlisten.
  // Bruk tidene fra listen der de finnes. Mål bare de manglende bitene.
  // Ble MAYA drept, er den siste biten i hver del ofte bare påbegynt. Den hoppes over, og økten lages av de hele bitene.
  async function finnBiter(s){
    const F=await P.readdir(s.m),video=F.filter(f=>f.endsWith('.mkv')),sett=new Set;
    // En del som så vidt var startet, kan mangle i okt.json. Filene viser at den finnes.
    for(const f of video){const x=/^(bilde|kamera)(\d+)-\d+\.mkv$/.exec(f);if(x&&!s.deler.some(D=>D.p===x[1]&&D.i===+x[2]))s.deler.push({p:x[1],i:+x[2],t0:0,seg:[]})}
    const lengde=async f=>{const u=await kjor(exe,['-hide_banner','-v','info','-i',f,'-map','0:v:0','-c','copy','-progress','pipe:2','-f','null','-'],3e4,{cwd:s.m});
      const tid=/Duration: (\d+):(\d+):([\d.]+)/.exec(u),l=tid?tid[1]*3600+tid[2]*60+Number(tid[3]):Number([...u.matchAll(/out_time_us=(\d+)/g)].at(-1)?.[1])/1e6;
      if(!(l>0))throw Error('code 0: no picture');return l};
    // Bare en fil som lar seg lese helt fra disken, men som FFmpeg ikke forstår, er ødelagt. En låst fil og en disk som er borte, stopper redningen, så den kan prøves igjen.
    const odelagt=async(f,e)=>{if(!/^code /.test(e.message)||/Permission denied|No such file/i.test(e.message))return false;await new Promise((r,j)=>fs.createReadStream(path.join(s.m,f)).on('error',j).on('end',r).resume());return true};
    // Er filen helt fersk, kan den fortsatt bli skrevet ferdig. Derfor prøves den to ganger. Svaret er 0 når den er ødelagt.
    const maal=async f=>{try{return await lengde(f)}catch(e){if(!await odelagt(f,e))throw e}await vent(3e3);try{return await lengde(f)}catch(e){if(!await odelagt(f,e))throw e;logg(`a part of the recording is damaged: ${f}`);return 0}};
    for(const D of s.deler){
      lesBiter(s,D);
      const fil=D.p+D.i+'-',L=video.filter(f=>f.startsWith(fil)&&/^\d+\.mkv$/.test(f.slice(fil.length))).sort();
      const M=new Map(D.seg.map(g=>[g[0],g])),G=[];
      let t=0;
      for(const f of L){
        sett.add(f);const g=M.get(f);
        if(g&&g[1]>=0&&g[2]>g[1]&&Number.isFinite(g[2])){G.push(g);t=g[2];continue}
        const l=await maal(f);
        if(l){G.push([f,t,t+l]);t+=l;continue}
        // En ødelagt bit midt i bildet er noe annet enn en brå slutt. Da røres ingenting. Kameraet brukes så langt det er helt.
        if(D.p==='bilde'){if(f!==L.at(-1))throw Error('Incomplete recording');s.skadet=true}else{for(const f of L)sett.add(f);break}
      }
      // Starten på delen ble ikke skrevet ned. Den første biten ble ferdig da filen sist ble endret.
      if(!D.t0&&G.length)D.t0=Math.round((await P.stat(path.join(s.m,G[0][0]))).mtimeMs-G[0][2]*1e3);
      D.seg=G;D.tom=!G.length
    }
    if(sett.size!==video.length||!s.deler.some(D=>D.p==='bilde'&&!D.tom))throw Error('Incomplete recording')
  }
  // Lot listen seg ikke lese, ligger det flere biter der enn MAYA vet om. Da måles de, så økten ikke slettes som om den var tom. Den siste biten kan mangle når FFmpeg ble drept.
  // Var listen låst sist, kan også én bit være nok: da ble den ferdig etter at listen ble lest.
  const ulest=async s=>{if(s.deler.some(D=>D.ulest))return true;const F=await P.readdir(s.m).catch(()=>[]);return s.deler.some(D=>{const K=new Set(D.seg.map(g=>g[0]));return F.filter(f=>f.startsWith(D.p+D.i+'-')&&f.endsWith('.mkv')&&!K.has(f)).length>1})};
  // Øktene lages ferdig etter at spillet er lukket, én om gangen.
  const lagOkter=s=>ibygg(async()=>{while(s.laas)await vent(300);if(await utenDisk(s.m))return savn(s.m);let feil='';
    if(s.redning||(s.vent.length||s.klipp.length)&&await ulest(s))try{await finnBiter(s)}catch(e){await rest(s.m);brudd('LAGRE',e.message);return}
    s.ferdig||=[];s.klipp||=[];
    // Klipp som ikke rakk å bli laget før MAYA ble borte.
    for(const K of[...s.klipp]){const D=s.deler.findLast(D=>D.p==='bilde'&&D.t0&&!D.tom&&D.t0<K.til);try{if(!D&&s.redning)throw Error('Incomplete clip');if(D)await bygg(s,D,K.til-K.sek*1e3,K.til,'klipp',K.sang)}catch(e){if(e.message!=='KORT'){feil=e.message||'ukjent';continue}}s.klipp=s.klipp.filter(x=>x!==K);skrivOkt(s)}
    for(const[fra,til,kutt]of s.vent)for(const D of s.deler.filter(D=>D.p==='bilde'&&D.t0&&!D.tom)){const k=D.i+'|'+fra;if(s.ferdig.includes(k))continue;try{await bygg(s,D,fra,til,'okt',null,kutt);s.ferdig.push(k);skrivOkt(s)}catch(e){if(e.message!=='KORT')feil=e.message||'ukjent'}}
    // Er det hele som er igjen, for kort til en økt, og noe var ødelagt, slettes ingenting av seg selv.
    if(s.skadet&&s.vent.length&&!s.ferdig.length)feil||='KORT';
    // Gikk det galt, blir bitene liggende til det går, eller til noen sletter dem. Det som alt er lagret, lages ikke en gang til.
    if(avslutter)return;if(feil&&await utenDisk(s.m))return savn(s.m);if(feil){await rest(s.m);brudd('LAGRE',feil)}else{s.borte=true;await borte(s.m);iBruk.delete(s.m);rester.delete(s.m);if(bruddet==='LAGRE'&&!rester.size)bruddet=''}await rydd()});
  /* Disken kan bli koblet fra mens noe tas opp. Bitene ligger der, så økten lages ferdig når disken er tilbake, uten at noen gjør noe. Ingenting slettes imens. */
  const savnet=new Set,utenDisk=async m=>!await finnes(m)&&!await finnes(path.dirname(path.dirname(m)));let leter=null;
  const savn=m=>{savnet.add(m);brudd('BORTE','');leter||=setInterval(async()=>{for(const m of savnet)if(!avslutter&&await finnes(path.join(m,'okt.json'))&&savnet.delete(m)){iBruk.delete(m);if(bruddet==='BORTE'&&!savnet.size)bruddet='';if(sperr?.m===m&&sperr.til<Infinity)sperr=null;logg('the disk is back');await gjenopprett().catch(e=>logg('disk: '+e.message));status()}if(!savnet.size){clearInterval(leter);leter=null}},d.letHver||15e3);leter.unref?.()};
  const rest=async m=>{let b=0;try{for(const f of await P.readdir(m))b+=(await P.stat(path.join(m,f))).size}catch{}rester.set(m,b);iBruk.add(m)};
  // si: den som ba om jobben, får feilen selv og viser den. Køen går videre uansett.
  const ibygg=(f,si)=>{bygger++;status();const r=bygd.then(f),p=r.catch(e=>{si?logg('ERROR copy '+e.message):brudd('LAGRE',e.message)}).finally(()=>{bygger--;status()});bygd=p;return si?p.then(()=>r):p};
  // En fil jobben lagde selv, tas bort når den ikke ble ferdig. FFmpeg sier fra om full disk med egne ord.
  const utfil=async(ut,a)=>{const før=await finnes(ut);try{await kjor(exe,a,36e5)}catch(e){if(!før)await borte(ut);throw/no space left/i.test(e.message)?Error('ENOSPC: '+e.message):e}};
  const mappenavn=n=>n.replace(/[\\/:*?"<>|\x00-\x1f]/g,'').replace(/[. ]+$/,'').trim().slice(0,60)||'Game',p2=x=>String(x).padStart(2,'0'),tidsnavn=q=>`${q.getFullYear()}-${p2(q.getMonth()+1)}-${p2(q.getDate())} ${p2(q.getHours())}.${p2(q.getMinutes())}.${p2(q.getSeconds())}`;
  // Setter sammen bitene som dekker [fra, til] til én fil. Bildet kopieres som det er. Første lydspor er alt blandet, og så følger hver lyd for seg.
  // Musikken som spilte mens noe ble tatt opp: [fra, til, sang, artist, app], først i klokkeslett og på det ferdige opptaket (`sp`) i sekunder fra starten. Loggen over avspillinger i siden vet ikke når en sang sto på pause, så det skrives ned her.
  // Siden sender hver måling av musikken. `s` er når den ble målt, `f` når sangen begynte etter plassen i den. Det som ligger mellom to målinger over HORTHULL fra hverandre, vet vi ikke, og da står det tomt.
  const HORTHULL=7e4,leggHort=(H,x)=>{const q=H.at(-1),nær=q&&x.s-q[1]<=HORTHULL;if(q&&x.s<q[1])return;if(nær&&x.v.length===q.length-2&&x.v.every((v,i)=>v===q[i+2])){q[1]=x.s;return}
    if(H.length>=2000)return;const a=Math.min(x.s,nær?Math.max(x.f,q[1]):q&&x.f<q[1]?x.s:Math.max(x.f,x.s-HORTHULL));if(nær)q[1]=a;H.push([a,x.s,...x.v])};
  const hort=t=>{const x=JSON.parse(t);if(S&&erSang(x.v)&&[x.s,x.f].every(Number.isFinite)&&Math.abs(x.s-Date.now())<=HORTHULL){klokka(S);const q=S.hort.at(-1);x.s+=S.bak||0;x.f+=S.bak||0;if(q&&slettetSang(S,q[1],q.slice(2)))S.hort.push([x.s,x.s,...x.v]);else leggHort(S.hort,x);skrivOkt(S)}return true};
  const spilt=(H,a,l,e=1)=>{const R=v=>Math.round(v*e)/1e3;return(H||[]).filter(h=>h[1]>a&&h[0]<a+l).map(([f,t,...v])=>[R(Math.max(0,f-a)),R(Math.min(l,t-a)),...v])};
  // FFmpeg slutter med kode 0 også når den ikke får åpnet en bit, og da mangler alt etter den. Windows kan holde på en bit i noen sekunder etter at den er skrevet, så det ventes på den i inntil 15 sekunder, og prøves på nytt. Er den fortsatt låst, feiler lagringen og bitene blir liggende.
  // Bildet må være helt. En ødelagt lyd eller et ødelagt kamera er med så langt det er helt, som etter et krasj. Fristen er en time og så lenge som opptaket varte.
  const sy=async(s,a,F,ms)=>{for(let i=0;;i++){const t=await kjor(exe,a,ms,{cwd:s.m});if(!/Impossible to open|Error during demuxing/.test(t))return;const frist=performance.now()+(d.laasVent??15e3);for(const f of F)for(;;)try{await(await P.open(path.join(s.m,f))).close();break}catch(e){if(avslutter||!['EBUSY','EPERM','EACCES'].includes(e.code)||performance.now()>frist)throw e;await vent(250)}if(i>1){if(/\[in#0\//.test(t)&&F[0].startsWith('bilde'))throw Error('Incomplete recording');return logg('a part could not be read: '+t.trim().split('\n').at(-1))}}};
  async function bygg(s,D,fra,til,type,sang,kutt){
    if(!D.seg.length)lesBiter(s,D);const G=D.seg.filter(g=>D.t0+g[2]*1e3>fra&&D.t0+g[1]*1e3<til&&fs.existsSync(path.join(s.m,g[0])));if(!G.length)throw Error('KORT');
    const A=D.t0+G[0][1]*1e3,L=(Math.min(D.t0+G.at(-1)[2]*1e3,type==='klipp'||kutt?til:Infinity)-A)/1e3;if(L<(type==='okt'?10:1))throw Error('KORT');
    const id=nyId(Math.round(A).toString(36)+type[0],lesListe()),navn=mappenavn(s.n),mappe=path.join(hjem(s),navn),tid=tidsnavn(new Date(A));
    const cat=async(n,F)=>{const f=path.join(s.m,`${id}-${n}.txt`);await P.writeFile(f,'ffconcat version 1.0\n'+F.map(([f,l])=>`file '${f}'\n${l?`duration ${l.toFixed(6)}\n`:''}`).join(''));return['-f','concat','-safe','0','-i',f]};
    const inn=await cat('b',G.map(g=>[g[0],g[2]-g[1]])),flt=[],spor=[],brukt=G.map(g=>g[0]),frist=36e5+L*1e3,
      // Er disken full, en bit låst, eller avslutter MAYA, lagres ikke økten uten kameraet. Bitene blir liggende til det går. Et klipp er bedre uten kamera enn borte. Et ødelagt kamera stopper aldri noe.
      utenKam=e=>avslutter||type==='okt'&&(/no space left/i.test(e.message)||!/^code /.test(e.message));
    for(const[k,t]of[['spill','Game'],['mikrofon','Microphone'],['discord','Discord']]){if(!s.lyd[k])continue;const i0=Math.max(0,Math.floor((A-s.lyd[k])/1e3/BIT)),F=[];for(let i=i0;s.lyd[k]+i*BIT*1e3<A+L*1e3;i++){const f=lydfil(k,i);let b=0;try{b=(await P.stat(path.join(s.m,f))).size}catch{}if(b<=44)break;F.push([f])}
      if(!F.length)continue;const av=(A-s.lyd[k])/1e3-i0*BIT;inn.push(...await cat(k,F));brukt.push(...F.flat());flt.push(`[${spor.length+1}:a]${av>=0?`atrim=start=${av.toFixed(4)},asetpts=PTS-STARTPTS`:`adelay=${Math.round(-av*1e3)}:all=1`}`);spor.push(t)}
    const n=spor.length,kart=[];let fc='';if(n===1){fc=flt[0]+'[a0]';kart.push('-map','[a0]','-metadata:s:a:0','handler_name=Game')}else if(n){fc=flt.map((f,i)=>`${f},asplit=2[m${i}][s${i}]`).join(';')+`;${spor.map((_,i)=>`[m${i}]`).join('')}amix=inputs=${n}:normalize=0:duration=longest,alimiter=limit=0.95:level=0[alt]`;kart.push('-map','[alt]','-metadata:s:a:0','handler_name=All',...spor.flatMap((t,i)=>['-map',`[s${i}]`,`-metadata:s:a:${i+1}`,'handler_name='+t]))}
    const unik=Date.now().toString(36),tmp=path.join(s.m,`${id}-${unik}.mp4`);await sy(s,['-hide_banner','-y','-v','error',...inn,...(fc?['-filter_complex',fc]:[]),'-map','0:v',...kart,'-c:v','copy','-c:a','aac','-b:a','160k','-t',L.toFixed(3),...(type==='klipp'?['-movflags','+faststart']:[]),tmp],brukt,frist).catch(async e=>{await borte(tmp);throw e});
    // Kameraet er en egen fil ved siden av, så det kan skrus av når du ser på.
    let kam=null;const K=s.deler.filter(x=>x.p==='kamera'&&x.t0&&!x.tom).map(x=>{if(!x.seg.length)lesBiter(s,x);return[x,x.seg.filter(g=>x.t0+g[2]*1e3>A&&x.t0+g[1]*1e3<A+L*1e3&&fs.existsSync(path.join(s.m,g[0])))]}).sort((a,b)=>b[1].length-a[1].length)[0];
    if(K?.[1].length){const t=path.join(s.m,`${id}-${unik}k.mp4`);try{await sy(s,['-hide_banner','-y','-v','error',...await cat('k',K[1].map(g=>[g[0],g[2]-g[1]])),'-map','0:v','-c','copy',t],K[1].map(g=>g[0]),frist);kam=[t,(K[0].t0+K[1][0][1]*1e3-A)/1e3]}catch(e){await borte(t);if(utenKam(e)){await borte(tmp);throw e}logg('camera: '+e.message)}}
    await P.mkdir(mappe,{recursive:true});let f=path.join(mappe,`${navn} ${tid}${type==='okt'?' session':''}`),i=1;for(;;i++){const g=f+(i>1?` (${i})`:'');if(!await finnes(g+'.mp4')&&!(kam&&await finnes(g+' camera.mp4'))){f=g;break}}
    // Bildet og størrelsen tas før filen flyttes, så den står i listen med en gang den er på plass. Ble MAYA lukket imellom, lå filen igjen uten rad, og neste start laget den en gang til.
    let b=(await P.stat(tmp)).size;await lagBilde({id,type,l:L,f:tmp}).catch(e=>logg('picture: '+e.message));const kb=kam?(await P.stat(kam[0])).size:0;
    if(kam)try{await flytt(kam[0],f+' camera.mp4')}catch(e){await borte(kam[0]);if(e.code!=='EEXIST'&&utenKam(e)){await borte(tmp);await borteBilde(id);throw e}logg('camera: '+e.message);kam=null}try{await flytt(tmp,f+'.mp4')}catch(e){await borte(tmp);await borteBilde(id);if(kam)await borte(f+' camera.mp4');throw e}
    if(kam)b+=kb;
    const SV=s.storr||[],v0=Math.max(0,SV.findLastIndex(v=>v[0]<=A)),vindu=SV.slice(v0).filter(v=>v[0]<A+L*1e3).map(([t,b,h])=>[Math.max(0,Math.round((t-A)/100)/10),b,h]);
    const sp=spilt(utenSlettet(s),A,L*1e3);if(sang&&slettetSang(s,til,sang))sang=undefined;
    const x={id,type,n:s.n,s:Math.round(A),l:Math.round(L*100)/100,b,f:f+'.mp4',...(kam?{k:f+' camera.mp4',ka:Math.round(kam[1]*1e3)/1e3,ks:V.kamsted||'oh',kb:V.kamstr||'vanlig',...(V.kampos?{kp:V.kampos}:{})}:{}),spor,...(sang?{sang}:{}),...(sp.length?{sp}:{}),...(vindu.length?{vindu}:{}),m:type==='okt'?s.merker.filter(t=>t>A&&t<A+L*1e3).map(t=>Math.round((t-A)/1e3)):[]};if(type==='okt'){const pu=(s.borte||[]).map(([a,b])=>[Math.max(0,Math.round((a-A)/1e3)),Math.min(Math.floor(L),b?Math.round((b-A)/1e3):1e9)]).filter(([a,b])=>b-a>=BORTESEK);if(pu.length)x.pu=pu}lesListe().push(x);try{skrivListe()}catch(e){liste=liste.filter(y=>y!==x);await borte(f+'.mp4');await borteBilde(id);if(kam)await borte(f+' camera.mp4');throw e}logg(`saved ${{klipp:'clip',okt:'session'}[type]||type}, ${Math.round(L)} s, ${Math.round(b/1e6)} MB, sound ${spor.join('+')||'none'}${kam?', camera':''}`);status();return id;
  }
  // Bildet på kortet, og stripen med seks små som vises når du peker på en økt.
  const borteBilde=async(id,beholdSider)=>{for(const n of['.jpg','-s.jpg'])await borte(path.join(BILDER,id+n));await borteBiter(id);if(!beholdSider)await RY?.glem(id)},borteBiter=async id=>{for(const n of await P.readdir(BITER).catch(()=>[]))if(n.startsWith(id+'-'))await borte(path.join(BITER,n))};
  // Bildene på Moments: ett lite fra sekundet kampen eller trekket er lest. De lages når kortet vises, og blir liggende på PC-en så lenge opptaket finnes. Det lages på et midlertidig navn, så et halvt bilde aldri blir stående.
  const bitBilde=async(id,t)=>{const x=finnAlt(id),f=path.join(BITER,`${x.id}-${Math.round(t*10)}.jpg`);try{return await P.readFile(f)}catch{}if(S||x.vekk||!await godkjent())return null;const tmp=f+'.ny.jpg';await P.mkdir(BITER,{recursive:true});try{await kjor(exe,['-hide_banner','-y','-v','error','-threads','2','-ss',Math.max(0,Math.min(t,x.l-.2)).toFixed(2),'-i',x.f,'-frames:v','1','-vf','scale=480:-2','-q:v','4',tmp],3e4);await P.rename(tmp,f)}finally{await borte(tmp)}return P.readFile(f)};
  const lagBilde=async(x,t=x.type==='klipp'?x.l*.7:x.l/2,f=path.join(BILDER,x.id+'.jpg'),o)=>{await P.mkdir(BILDER,{recursive:true});await kjor(exe,['-hide_banner','-y','-v','error','-ss',String(Math.max(0,t)),'-i',x.f,'-frames:v','1','-vf','scale=640:-2','-q:v','4',f],6e4,o);return f};
  // Midten av en økt er ofte en lasteskjerm eller en meny. Når PC-en er ledig, ses det på tolv bilder fra økten, og på kampene som er lest, og det beste blir bildet på kortet.
  // Et bilde trekkes ned når det er svart, hvitt eller består av store ensfargede flater, og opp når det har farger og kontrast. Målt på 160 x 90 punkter.
  const BV=1,BVB=160,BVH=90,bildepoeng=d=>{const n=BVB*BVH,Y=new Float32Array(n);let s=0,s2=0,k=0,mork=0,lys=0,flat=0,ruter=0;
    for(let i=0;i<n;i++){const r=d[i*3],g=d[i*3+1],b=d[i*3+2],y=.3*r+.59*g+.11*b;Y[i]=y;s+=y;s2+=y*y;k+=Math.max(r,g,b)-Math.min(r,g,b);if(y<16)mork++;if(y>235)lys++}
    for(let y=0;y+6<=BVH;y+=6)for(let x=0;x+8<=BVB;x+=8){let a=255,c=0;for(let j=0;j<6;j++)for(let i=0;i<8;i++){const v=Y[(y+j)*BVB+x+i];if(v<a)a=v;if(v>c)c=v}ruter++;if(c-a<9)flat++}
    const m=s/n,sd=Math.sqrt(Math.max(0,s2/n-m*m));return Math.min(sd,60)/60+1.2*Math.min(k/n,45)/45-2*flat/ruter-2*Math.max(0,lys/n-.1)-1.5*Math.max(0,mork/n-.25)-Math.abs(m-115)/200};
  // Tiden du var borte. Stille i en filmsekvens er ikke det samme som borte, så bildet må nesten stå stille også. pu er tiden uten noe trykk, pa er det som er igjen når bildet er sjekket.
  // Målt på opptak av fire spill: to bilder med ti sekunder mellom er rundt 45 av 255 ulike mens det spilles, og under 8 når en meny står oppe.
  const BORTESEK=d.borteSek||180,STILLE=10,pausejobb={navn:'pause',flere:'en',stille:true,finn:()=>lesListe().filter(x=>x.type==='okt'&&x.pu?.length&&!x.pa&&fs.existsSync(x.f)).map(x=>({for:x.id,v:1,omigjen:2,vis:{n:x.n,s:x.s}})),
    async kjor(j,{stopp}){await klar();const x=finn(j.for),tmp=path.join(BILDER,x.id+'.graa'),ut=[];await P.mkdir(BILDER,{recursive:true});
      try{for(const[a,b]of x.pu){const n=Math.max(2,Math.min(40,Math.floor((b-a-2)/10))),T=Array.from({length:n+1},(_,i)=>a+1+(b-a-2)*i/n);let sist=null,fra=null,til=null;const ta=()=>{if(fra!==null&&til-fra>=BORTESEK-15)ut.push([Math.round(fra),Math.round(til)]);fra=til=null};
          for(const t of T){let d=null;try{await kjor(exe,['-hide_banner','-y','-v','error','-threads','2','-noaccurate_seek','-ss',t.toFixed(2),'-i',x.f,'-frames:v','1','-vf','scale=32:18,format=gray','-f','rawvideo',tmp],3e4,{stopp});d=await P.readFile(tmp)}catch{}finally{await borte(tmp)}if(stopp.aborted)throw Error('AVBRUTT');if(d?.length!==576)continue;
            if(sist&&d.reduce((s,v,i)=>s+Math.abs(v-sist[i]),0)/576>STILLE)ta();if(fra===null)fra=t;til=t;sist=d}ta()}}finally{await borte(tmp)}
      endreRad(x.id,y=>{y.pa=ut})}};
  const bildejobb={navn:'bilde',flere:'en',stille:true,finn:()=>lesListe().filter(x=>x.type==='okt'&&!(x.bv>=BV)&&x.l>0&&fs.existsSync(x.f)).sort((a,b)=>b.s-a.s).map(x=>({for:x.id,v:BV,omigjen:2,vis:{n:x.n,s:x.s}})),
    async kjor(j,{stopp}){await klar();const x=finn(j.for),tmp=path.join(BILDER,x.id+'.rgb'),ny=path.join(BILDER,x.id+'.ny.jpg'),T=[...Array.from({length:12},(_,i)=>[x.l*(i+.5)/12,0]),...(d.kamptider?.(x.id)||[]).map(t=>naa(x,t)).filter(t=>t>0&&t<x.l).slice(0,4).map(t=>[t,.4])];const alle=[];let best=null;await P.mkdir(BILDER,{recursive:true});
      try{for(const[t,pluss]of T){if(stopp.aborted)throw Error('AVBRUTT');let b;try{await kjor(exe,['-hide_banner','-y','-v','error','-threads','2','-ss',t.toFixed(2),'-i',x.f,'-frames:v','1','-vf',`scale=${BVB}:${BVH}`,'-f','rawvideo','-pix_fmt','rgb24',tmp],3e4,{stopp});b=await P.readFile(tmp)}catch{if(stopp.aborted)throw Error('AVBRUTT');continue}finally{await borte(tmp)}if(b.length!==BVB*BVH*3)continue;const p=bildepoeng(b)+pluss;alle.push({p,t});if(!best||p>best.p)best={p,t}}
        if(!best)throw Error('no picture could be read');if(stopp.aborted)throw Error('AVBRUTT');await lagBilde(x,best.t,ny,{stopp});const S=Array.from({length:6},(_,i)=>alle.filter(a=>Math.floor(a.t/x.l*6)===i).sort((a,b)=>b.p-a.p)[0]?.t??best.t),stripe=path.join(BILDER,x.id+'-s.ny.jpg');
        try{await kjor(exe,['-hide_banner','-y','-v','error',...S.flatMap(t=>['-threads','1','-ss',t.toFixed(2),'-i',x.f]),'-filter_complex',S.map((_,i)=>`[${i}:v]scale=384:216:force_original_aspect_ratio=increase,crop=384:216,setsar=1[v${i}]`).join(';')+';'+S.map((_,i)=>`[v${i}]`).join('')+'hstack=6[ut]','-map','[ut]','-frames:v','1','-q:v','5',stripe],6e4,{stopp});if(stopp.aborted)throw Error('AVBRUTT');await P.rename(stripe,path.join(BILDER,x.id+'-s.jpg'))}finally{await borte(stripe)}await P.rename(ny,path.join(BILDER,x.id+'.jpg'))}finally{await borte(ny)}
      endreRad(x.id,y=>{y.bv=BV})}};
  // Bare hele økter du ikke har valgt å beholde, slettes av seg selv, de eldste først. Klipp røres aldri. En økt som skal leses, blir liggende til den er lest, og ingen nyere slettes i stedet.
  // Det som ligger på en disk som er koblet fra, røres ikke og regnes ikke med. Lar en økt seg ikke slette, blir den stående i listen, og ingen andre slettes i stedet for den.
  // En eldre kopiliste kan ha samme fil på flere rader, også som kamera.
  const filnavn=f=>win32?f.toLowerCase():f,delt=(x,f)=>lesListe().some(y=>y.id!==x.id&&(filnavn(y.f)===filnavn(f)||y.k&&filnavn(y.k)===filnavn(f)));
  const paaDisk=async x=>await finnes(path.parse(x.f).root||'/')&&await finnes(path.dirname(path.dirname(x.f))),slettFil=(x,f)=>P.rm(f,{force:true,maxRetries:3}).then(()=>paaDisk(x),e=>{logg(`can’t delete ${path.basename(f)}: ${e.code||e.message}`);return false});
  // Én rydding om gangen. Gikk to samtidig, etter et klipp og etter en lesing, telte de samme økten hver for seg, og en for mye ble slettet.
  let ryddes=null,rydder=Promise.resolve();const rydd=()=>{const p=rydder.then(rydd1);rydder=p.catch(()=>{});return p};
  async function rydd1(){const maks=(V.plass||100)*GB;await sjekkListe();const H=[],D=new Map;for(const x of lesListe()){const m=path.dirname(path.dirname(x.f));if(!D.has(m))D.set(m,await paaDisk(x));if(D.get(m))H.push(x)}let sum=H.reduce((a,x)=>a+x.b,0);const O=H.filter(x=>x.type==='okt'&&!x.hold).sort((a,b)=>a.s-b.s);O.pop();
    for(const valgt of O){
      if(sum<=maks)break;
      // Behold plassen i regnestykket ved avbrudd. Ingen nyere økt skal slettes i stedet.
      sum-=valgt.b;
      const hent=()=>lesListe().find(x=>x.id===valgt.id&&x.f===valgt.f&&x.type==='okt');
      // Startet ikke delen som leser opptakene, vet vi ikke hva som er lest. Da slettes ingenting av seg selv.
      const fri=x=>x&&!x.hold&&!!d.venter&&!d.venter(x);
      let x=hent();if(!fri(x))continue;
      const kamera=x.k;let kam=0;
      if(kamera){
        try{kam=(await P.stat(kamera)).size}catch{}
        x=hent();if(!fri(x)||x.k!==kamera)continue;
      }
      // Fra første sletting til listen er lagret, kan vi ikke lenger love å beholde filene.
      ryddes=x.id;
      try{
        if(kamera){
          if(!delt(x,kamera)&&!await slettFil(x,kamera))continue;
          x=hent();if(!x||x.k!==kamera)continue;
          for(const k of ['k','ka','ks','kb','kp'])delete x[k];
          x.b=Math.max(0,x.b-kam);
          if(!fri(x)){skrivListe();continue}
        }
        if(!delt(x,x.f)&&!await slettFil(x,x.f)){skrivListe();continue}
        logg(`deleted a session from ${new Date(x.s).toISOString().slice(0,10)}, more than ${V.plass} GB`);
        const sky=skyHar(x.id);if(!sky)await borteBilde(x.id);
        x=hent();if(x){liste=liste.filter(y=>y!==x);skrivListe();if(sky)husk([x]);ryddet++}
      }finally{ryddes=null}
    }
  }
  // En fil som er flyttet eller slettet utenfor MAYA, går ut av listen. Er hele disken borte, blir den stående.
  // Bare når Windows sier at filen ikke finnes. Andre feil kan gå over, som når en annen app holder på den.
  const borteNaa=f=>P.access(f).then(()=>false,e=>e.code==='ENOENT');
  // Mappene leses én gang hver. Med tusen klipp er det mye raskere enn å spørre etter hver fil, og bare de som mangler der, spørres det etter.
  // Størrelsen må stemme, for et nytt utsnitt kan få navnet til et som er slettet. Er bare kameraet borte, kommer opptaket tilbake uten det.
  const hentTilbake=async()=>{if(!lesVekk().length||bygger+slutter)return;const M=new Map,T=[];for(const x of lesVekk()){const m=path.dirname(x.f);if(!M.has(m))M.set(m,new Set(await P.readdir(m).catch(()=>[])));if(!M.get(m).has(path.basename(x.f)))continue;
      const b=await P.stat(x.f).then(s=>s.size,()=>0),kb=x.k?await P.stat(x.k).then(s=>s.size,()=>0):0;if(!b||(x.k&&!kb?b>=x.b:b+kb!==x.b))continue;const{vekk,isky,...y}=x;if(x.k&&!kb){for(const q of['k','ka','ks','kb','kp'])delete y[q];y.b=b}T.push(y)}
    if(!T.length||bygger+slutter)return;const L=lesListe(),I=new Set(L.map(x=>x.id)),F=new Set(L.map(x=>filnavn(x.f))),ny=T.filter(x=>!I.has(x.id)&&!F.has(filnavn(x.f)));if(ny.length){skrivListe([...L,...ny].sort((a,b)=>a.s-b.s));logg(`${ny.length} deleted recordings are back`)}const B=new Set(T.map(x=>x.id));skrivVekk(lesVekk().filter(x=>!B.has(x.id)))};
  const sjekkListe=async()=>{const U=[],M=new Map;for(const x of lesListe()){const m=path.dirname(x.f);if(!M.has(m))M.set(m,new Set(await P.readdir(m).catch(()=>[])));if(!M.get(m).has(path.basename(x.f))&&await borteNaa(x.f)&&await paaDisk(x))U.push(x)}if(U.length){liste=liste.filter(x=>!U.includes(x));skrivListe();husk(U)}await hentTilbake().catch(e=>logg('deleted list: '+e.message))};
  const klipp=()=>{
    const s=S,D=s?.deler.findLast(x=>x.p==='bilde'&&x.t0);if(!D||sov(s))return false;const til=klokka(s);if(til-(s.sistKlipp||0)<1500)return true;s.sistKlipp=til;s.merker.push(til);const K={til,sek:sekFor(s),sang:s.sang};s.klipp.push(K);skrivOkt(s);d.pip();
    // Kan klippet ikke lagres, for eksempel fordi en annen app holder på en bit, blir det stående, og bitene med. Det prøves tre ganger til mens det tas opp, og til slutt når økten er over (lagOkter).
    const lag=nr=>{s.laas++;ibygg(async()=>{let igjen=false;try{if(!s.klipp.includes(K))return;for(let i=0;i<40;i++){lesBiter(s,D);const g=D.seg.at(-1);if(g&&D.t0+g[2]*1e3>=til||!D.c)break;await vent(400)}await vent(600);await bygg(s,D,til-K.sek*1e3,til,'klipp',K.sang);await rydd()}catch(e){igjen=e.message!=='KORT';if(!avslutter){if(igjen&&nr<4){logg('the clip was not saved, trying again: '+e.message);setTimeout(()=>{if(!avslutter&&!s.stopper&&s.klipp.includes(K))lag(nr+1)},d.klippVent??3e4).unref?.()}else brudd(igjen?'LAGRE':'KORT',e.message)}}finally{s.laas--;if(!avslutter&&!igjen){s.klipp=s.klipp.filter(x=>x!==K);if(!s.borte)skrivOkt(s)}}})};lag(1);return true};
  const okt=paa=>{const s=S;if(!s?.t0)return false;if(paa&&!s.okt)s.okt=klokka(s);else if(!paa&&s.okt){s.vent.push([s.okt,klokka(s)]);s.okt=0}else return true;skrivOkt(s);d.pip();status();return true};
  // Det som lå igjen etter et krasj eller en omstart, lages ferdig.
  async function gjenopprett(){let M=[];/* Er listen over mapper låst, hentes det som ligger her, og resten neste gang. */try{M=lesMapper()}catch(e){hentet='';logg('list of folders: '+e.message)}for(const A of new Set([arbeid(),...M])){let N=[];try{N=await P.readdir(A)}catch{continue}for(const n of N){const m=path.join(A,n);if(!/^[0-9a-z]{6,12}$/.test(n)||iBruk.has(m))continue;iBruk.add(m);let o;
    try{o=JSON.parse(await P.readFile(path.join(m,'okt.json'),'utf8'))}catch{if((await P.readdir(m).catch(()=>['.mkv'])).some(f=>f.endsWith('.mkv'))){logg('a session is missing its index');await rest(m)}else{await borte(m);iBruk.delete(m)}status();continue}
    const s={...o,m,redning:true,laas:0,okt:0,deler:(o.deler||[]).map(D=>({...D,seg:[]})),vent:o.vent||[],lyd:o.lyd||{},merker:o.merker||[],klipp:o.klipp||[],ferdig:o.ferdig||[]};/* Alt som ble tatt opp etter at økten startet, hører til den, også når klokka er stilt tilbake etterpå. */if(o.okt)s.vent.push([o.okt,Math.max(Date.now(),o.okt+864e5)]);if(!s.vent.length&&!s.klipp.length){if((await P.readdir(m).catch(()=>['.mkv'])).some(f=>f.endsWith('.mkv'))){await rest(m);status();continue}await borte(m);iBruk.delete(m);continue}logg('restoring a session');lagOkter(s)}}}
  // Det som ikke lot seg lagre: prøv igjen, eller legg det i papirkurven.
  const resterGjor=async t=>{if(t!=='igjen'&&t!=='slett')throw Error('EINVAL: action');const alle=[...rester.keys()],uten=[];for(const m of alle)if(await utenDisk(m))uten.push(m);const L=alle.filter(m=>!uten.includes(m));if(t==='slett')for(const m of L)if(await finnes(m))await d.papirkurv(m);for(const m of L){rester.delete(m);iBruk.delete(m)}if(bruddet==='LAGRE'&&!uten.length)bruddet='';status();if(t==='igjen')await gjenopprett();if(uten.length)throw Error('FRAKOBLET');return true};
  // Startes MAYA på nytt mens et spill tas opp, fortsetter opptaket av det samme spillet med en gang. Ellers begynte det først neste gang spillet lå foran, og en kamp på en annen skjerm ble borte.
  const FORTSETT=path.join(ROT,'fortsett.json');let sett=false;
  const fortsett=async()=>{if(sett)return;sett=true;let x;for(let i=0;i<5;i++)try{x=JSON.parse(await P.readFile(FORTSETT,'utf8'));break}catch(e){/* Låst et øyeblikk etter omstarten. */if(!['EBUSY','EPERM','EACCES'].includes(e.code))break;await new Promise(r=>setTimeout(r,200))}await borte(FORTSETT).catch(()=>{});if(x&&!sisteSpill&&V.paa&&typeof x.n==='string'&&typeof x.exe==='string'&&Math.abs(Date.now()-x.t)<18e4)spill({n:x.n,valg:x.valg,exe:x.exe,gacha:x.gacha===true})};
  // Det som lå igjen etter et krasj, lages ferdig så snart FFmpeg er klar, også når den først kom på et senere forsøk.
  let hentet='';const hentIgjen=()=>{if(hentet!==arbeid()){hentet=arbeid();return gjenopprett()}};
  const valg=t=>{
    const o=JSON.parse(t),r=(v,L,s)=>L.includes(v)?v:s,før=V;V={paa:o.paa===true,sek:r(o.sek,[30,60,120,300,600],120),tast:r(o.tast,KLIPPTAST,KLIPPTAST[0]),okttast:o.okttast===''?'':r(o.okttast,OKTTAST,OKTTAST[0]),okt:o.okt===true,gacha:o.gacha===true,kval:r(o.kval,Object.keys(KVAL),'vanlig'),mik:o.mik===true,discord:o.discord===true,kam:typeof o.kam==='string'&&/^[^\x00-\x1f"]{1,120}$/.test(o.kam)?o.kam:'',kamsted:r(o.kamsted,HJ,'oh'),kamstr:r(o.kamstr,Object.keys(STR),'vanlig'),kampos:kampos(o.kampos),plass:r(o.plass,[25,50,100,200,500,1000],100),disk:/^[A-Z]:$/.test(o.disk)?o.disk:'',/* Bokstavene er det som blir igjen: k kampene, p trekkene, d dagens oppgaver og r resten. null er av. */rydd:o.paa===true&&o.les!==false&&o.rydd?.paa===true&&/^k?p?d?r?$/.test(o.rydd.v)?o.rydd.v:null,bilde:o.bilde===true,bildetast:r(o.bildetast,BILDETAST,BILDETAST[0]),spill:Object.fromEntries(Object.entries(o.spill||{}).filter(([,v])=>['klipp','okt','nei'].includes(v))),psek:Object.fromEntries(Object.entries(o.psek||{}).filter(([,v])=>[30,60,120,300,600].includes(v))),pkval:Object.fromEntries(Object.entries(o.pkval||{}).filter(([,v])=>Object.hasOwn(KVAL,v))),ute:(Array.isArray(o.ute)?o.ute:[]).filter(n=>typeof n==='string').map(norm).filter(Boolean).slice(0,200)};
    slaaAv(S);if(V.bilde&&!V.paa)klar().catch(()=>{});else if(!V.bilde)bildeSpill=undefined;if(!V.bilde&&/^BILDE/.test(bruddet))bruddet='';
    sperr=null;if(!V.paa){bruddet='';stopp('turned off');
      // Også når opptak er av, lages det som lå igjen etter et krasj, ferdig. Da lastes det aldri ned noe.
      if(!hentet)godkjent().then(j=>{if(j&&!V.paa&&!hentet){hentet=arbeid();return gjenopprett()}}).catch(()=>{})}else{klar().then(hentIgjen).catch(()=>{});if(sisteSpill)spill(sisteSpill);else fortsett()}if(['tast','okttast','bilde','bildetast'].some(k=>før[k]!==V[k]))d.taster();status();return true};
  // Sangen som gikk da klippet ble lagret, [sang, artist, app]. Siden sender den bare når Music history er på. Uten innhold slettes den fra alle klipp, {id: null} sletter fra ett, og {id: sang} setter den tilbake.
  const erSang=x=>Array.isArray(x)&&(x.length===2||x.length===3)&&x.every(t=>typeof t==='string'&&t.length<121)&&!!x[0],sanger=t=>{const o=t?JSON.parse(t):{};const nå=o[''];delete o[''];
    // Nøkkelen '' gjelder det som tas opp nå: navnene på appene som slettes, eller 'igjen' når det angres.
    if(!t)slettNaa(null);else if(Array.isArray(nå)&&nå.every(a=>typeof a==='string'))slettNaa(nå);else if(nå==='igjen')hortBort.pop();if(S){if(S.sang&&slettetSang(S,klokka(S),S.sang))S.sang=undefined;skrivOkt(S)}
    // Verdien er null, en sang, eller {sang, sp} når noe av det som spilte, blir stående.
    const erSp=p=>Array.isArray(p)&&p.length<=2000&&p.every(h=>Array.isArray(h)&&Number.isFinite(h[0])&&Number.isFinite(h[1])&&erSang(h.slice(2))),bort=x=>!t||o[x.id]===null,uten=({sang,sp,...x})=>x;
    const sett=x=>{const v=o[x.id];if(bort(x))return x.sang||x.sp?uten(x):x;if(erSang(v))return{...x,sang:v};if(v&&typeof v==='object'&&!Array.isArray(v))return{...uten(x),...(erSang(v.sang)?{sang:v.sang}:{}),...(erSp(v.sp)&&v.sp.length?{sp:v.sp}:{})};return x};
    const L=lesListe().map(sett);if(L.some((x,i)=>x!==liste[i])){skrivListe(L);status()}const B=lesVekk().map(sett);if(B.some((x,i)=>x!==vekk[i]))skrivVekk(B);return true};
  const finn=id=>{const x=lesListe().find(x=>x.id===id);if(!x)throw Error('ENOENT: no such recording');return x};
  // Er disken eller mappen borte for godt, kan raden tas ut av listen. Selve filen røres aldri, så den er der fortsatt hvis disken kommer tilbake.
  const glem=async id=>{const fri=await d.slipp?.([id]);try{const x=finn(id);if(await paaDisk(x))throw Error('TILKOBLET');if(skyHar(id))husk([x]);else await borteBilde(id);liste=liste.filter(y=>y!==x);d.glem?.(id)}finally{fri?.();skrivListe();status()}return true};
  // Bare et sikkert fravær betyr at filen alt er borte. En lås kan gå over.
  // Windows kan tillate lesing og samtidig nekte flytting.
  const finnesVedSletting=(f,flytt=false)=>P.access(f).then(()=>flytt?P.rename(f,f):undefined).then(()=>true,e=>{if(e.code==='ENOENT'||e.code==='ENOTDIR')return false;throw e});
  const slett=async I=>{
    const ids=I.split(','),fri=await d.slipp?.(ids),slettet=[];let feil;
    try{
      for(const id of ids)try{
        const x=finn(id),gml={...x};
        if(!await finnesVedSletting(path.parse(x.f).root||'/')||!await finnesVedSletting(path.dirname(path.dirname(x.f))))throw Error('FRAKOBLET');
        // Sjekk begge før vi flytter noen. Behold hovedfilen til slutt, så raden også tåler en ny lasting.
        const hoved=!delt(x,x.f)&&await finnesVedSletting(x.f,true),kamera=x.k&&!delt(x,x.k)&&await finnesVedSletting(x.k,true);
        if(kamera)await d.papirkurv(x.k);
        if(hoved)try{await d.papirkurv(x.f)}catch(e){
          if(x.k&&!await finnesVedSletting(x.k).catch(()=>true)){
            for(const k of ['k','ka','ks','kb','kp'])delete x[k];
            try{x.b=(await P.stat(x.f)).size}catch{}
          }
          throw e
        }
        if(!skyHar(id))await borteBilde(id);liste=liste.filter(y=>y!==x);if(hoved||skyHar(id))slettet.push(gml);d.glem?.(id)
      }catch(e){feil??=e}
    }finally{fri?.();skrivListe();husk(slettet);status()}
    if(feil)throw feil;return true
  };
  // Et utsnitt av noe som er tatt opp. Bildet kopieres, så det begynner på nærmeste hele bilde, høyst to sekunder før.
  const utsnitt=t=>{const o=JSON.parse(t);if(o.biter)return biterKlipp(o);const x=finn(o.id),gml=o.av?finn(o.av):null,a=Math.max(0,+o.a),b=Math.min(x.l,+o.b);if(!(b-a>=1))throw Error('EINVAL: length');return ibygg(async()=>{await klar();return(await lagDel(x,a,b,gml)).id},1).then(id=>gml?id:true)};
  // `streng` når resten av økta skal slettes etterpå: da må også kameraet bli med, så langt det varte (kl, i sekunder).
  const klippfil=async x=>{const brukt=new Set(lesListe().flatMap(y=>[y.f,y.k])),opptatt=f=>brukt.has(f)||P.access(f).then(()=>true,e=>{if(e.code==='ENOENT')return false;throw e});
    if(!/\.mp4$/i.test(x.f))throw Error("EINVAL: filename");
    let i=0,f,g;
    do{f=x.f.replace(/\.mp4$/i,` clip ${++i}.mp4`);g=f.replace(/\.mp4$/,' camera.mp4')}while(await opptatt(f)||await opptatt(g));return[f,g]};
  const lagDel=async(x,a,b,gml,streng)=>{const id=nyId(Math.round(x.s+a*1e3).toString(36)+'u'+(nr%36).toString(36),lesListe());
    const[f,g]=await klippfil(x);
    const lag=(inn,ut,a,l)=>utfil(ut,['-hide_banner','-n','-v','error','-ss',a.toFixed(3),'-i',inn,'-t',l.toFixed(3),'-map','0','-c','copy','-movflags','+faststart',ut]);await lag(x.f,f,a,b-a);let k={},n=(await P.stat(f)).size;
    if(x.k&&b>x.ka&&!(streng&&a-x.ka>=streng.kl-1))try{await lag(x.k,g,Math.max(0,a-x.ka),b-Math.max(a,x.ka));n+=(await P.stat(g)).size;k={k:g,ka:Math.max(0,x.ka-a),ks:x.ks,kb:x.kb,...(x.kp?{kp:x.kp}:{})}}catch(e){if(streng){await borte(f);throw e}logg('camera: '+e.message)}const sp=spilt(x.sp,a,b-a,1e3),sist=sp.at(-1),sang=x.sp?sist&&sist.slice(2):x.sang;const y={id,type:'klipp',fra:[x.id,Math.round(opprinnelig(x,a)*100)/100],n:x.n,s:Math.round(x.s+opprinnelig(x,a)*1e3),l:Math.round((b-a)*100)/100,b:n,f,...k,spor:x.spor,...(x.lydav?{lydav:x.lydav}:{}),...(sang?{sang}:{}),...(sp.length?{sp}:{}),...(gml?.navn?{navn:gml.navn}:{}),...(gml?.hold?{hold:gml.hold}:{}),...(gml?.lydav&&!x.lydav?{lydav:gml.lydav}:{}),m:[]};await lagBilde(y).catch(()=>{});try{skrivListe([...lesListe(),y])}catch(e){for(const g of[f,k.k])if(g)await borte(g);throw e}return y};
  // Behold bare noen deler av en økt: {id, deler: [[fra, til, navn]]}. Alle delene lages og sjekkes først. Økta går i papirkurven først når hver del er hel, og bare når den er ferdig lest og ikke har stjerne.
  // Går én del galt, tas bare de nye delene bort, og økta står som den sto.
  const filmLengde=async f=>{let m=null;const t=await kjor(exe,['-hide_banner','-v','error','-xerror','-i',f,'-map','0:v:0','-c','copy','-progress','pipe:2','-f','null','-'],36e5);for(const q of String(t).matchAll(/out_time=(-?)(\d+):(\d+):([\d.]+)/g))m=(q[1]?-1:1)*(+q[2]*3600+ +q[3]*60+ +q[4]);return m};
  const krymp=t=>{const o=JSON.parse(t),sjekk=()=>{const x=finn(o.id);if(x.type!=='okt')throw Error('EINVAL: not a session');if(x.hold)throw Error('STJERNE');if(!d.ferdigLest?.(x.id)||d.venter?.(x))throw Error('ULEST');if(ryddes===x.id)throw Error('This recording is being deleted.');return x},x=sjekk();
    const D=(Array.isArray(o.deler)?o.deler:[]).map(q=>[Math.max(0,+q?.[0]),Math.min(x.l,+q?.[1]),typeof q?.[2]==='string'?q[2].replace(/\s+/g,' ').trim().slice(0,80):'']);if(!D.length||D.length>200||D.some(([a,b])=>!(b-a>=1)))throw Error('EINVAL: parts');
    return ibygg(async()=>{await klar();sjekk();const nye=[],kl=x.k&&await finnes(x.k)?await filmLengde(x.k)||0:0,rom=x.b*Math.min(1,D.reduce((n,[a,b])=>n+b-a+4,0)/x.l)*1.1;if(await ledigNaa(path.dirname(x.f))<rom+GB/2)throw Error('ENOSPC: no room for the parts');
      try{for(const[a,b,navn]of D){const y=await lagDel(x,a,b,{navn},{kl});nye.push(y);for(const f of[y.f,y.k])if(f){const l=await filmLengde(f),skal=f===y.f?b-a:b-Math.max(a,x.ka);if(!(l>=skal-1.5)&&!(f===y.k&&l>0))throw Error(`a part is ${l} s, not ${skal.toFixed(1)} s`)}}
        sjekk()}
      catch(e){for(const y of nye){for(const f of[y.f,y.k])if(f)await borte(f).catch(()=>{});await borteBilde(y.id)}if(nye.length){liste=lesListe().filter(r=>!nye.some(y=>y.id===r.id));skrivListe()}throw e}
      logg(`kept ${nye.length} parts of a session`);try{await slett(x.id)}catch(e){logg('the session is still there: '+e.message);throw Error('BLEIGJEN')}return true},1)};
  // Ett klipp av to til åtte biter: {id, biter: [[fra, til]]}, i sekunder i filen. Bildet kodes på nytt, så hver bit begynner og slutter akkurat der den er merket. Opptaket den er fra, røres aldri.
  // Raden får `bi`, bitene i den opprinnelige tiden. En bit etter den første står ikke der klokka i klippet sier, så MAYA leser ingenting fra et slikt klipp (økta er lest).
  const biterKlipp=o=>{const x=finn(o.id),B=(Array.isArray(o.biter)?o.biter:[]).map(q=>[Math.max(0,+q?.[0]),Math.min(x.l,+q?.[1])]).sort((p,q)=>p[0]-q[0]);if(B.length<2||B.length>8||B.some(([a,b],i)=>!(b-a>=1)||i&&a<B[i-1][1]))throw Error('EINVAL: parts');if(S)throw Error('OPPTATT');
    const l=B.reduce((n,[a,b])=>n+b-a,0),r2=v=>Math.round(v*100)/100;
    return ibygg(async()=>{await klar();if(S)throw Error('OPPTATT');if(finn(x.id).f!==x.f)throw Error('ENOENT: the recording has changed');const sp=x.b/x.l*8e-6/(koder.startsWith('av1')?1:1.8),m=Math.min(80,Math.max(kvalFor(x)[2],sp)),[f,g]=await klippfil(x);if(await ledigNaa(path.dirname(x.f))<l*parseFloat(maksbit(koder,m))*1.25e5*1.3+GB/2)throw Error('ENOSPC: no room for the clip');
      const sett=async(inn,ut,D,m,navn)=>{const A=navn.length,ls=D.map((_,i)=>`[${i}:v:0]`+navn.map((_,j)=>`[${i}:a:${j}]`).join('')).join('');
        await utfil(ut,['-hide_banner','-n','-v','error',...D.flatMap(([a,b])=>['-ss',a.toFixed(3),'-t',(b-a).toFixed(3),'-i',inn]),'-filter_complex',`${ls}concat=n=${D.length}:v=1:a=${A}[v]${navn.map((_,j)=>`[a${j}]`).join('')};[v]format=nv12[u]`,'-map','[u]',...navn.flatMap((n,j)=>['-map',`[a${j}]`,'-metadata:s:a:'+j,'handler_name='+n]),...kodevalg(koder,m),...(A?['-c:a','aac','-b:a','160k']:[]),'-movflags','+faststart',ut]);
        const ny=await filmLengde(ut),skal=D.reduce((n,[a,b])=>n+b-a,0);if(!(Math.abs(ny-skal)<=1)){await borte(ut);throw Error(`the clip is ${ny} s, not ${skal.toFixed(1)} s`)}};
      await sett(x.f,f,B,m,x.spor?.length>1?['All',...x.spor]:x.spor||[]);let k={},n=(await P.stat(f)).size;
      // Kameraet begynner og slutter for seg, men er helt imellom, så bitene av det henger sammen i klippet også.
      if(x.k)try{const kl=await filmLengde(x.k)||0,K=[];let p=0,ka=0;for(const[a,b]of B){const c=Math.max(a,x.ka),e=Math.min(b,x.ka+kl);if(e-c>=.2){if(!K.length)ka=p+c-a;K.push([c-x.ka,e-x.ka])}p+=b-a}if(K.length){await sett(x.k,g,K,2.5,[]);n+=(await P.stat(g)).size;k={k:g,ka:r2(ka),ks:x.ks,kb:x.kb,...(x.kp?{kp:x.kp}:{})}}}catch(e){logg('camera: '+e.message)}
      let p=0;const sang=B.flatMap(([a,b])=>{const H=spilt(x.sp,a,b-a,1e3).map(([f,t,...v])=>[Math.round((f+p)*1e3)/1e3,Math.round((t+p)*1e3)/1e3,...v]);p+=b-a;return H}),sist=x.sp?sang.at(-1)?.slice(2):x.sang,a=B[0][0];
      const y={id:nyId(Math.round(x.s+a*1e3).toString(36)+'u'+(nr%36).toString(36),lesListe()),type:'klipp',fra:[x.id,r2(opprinnelig(x,a))],bi:B.map(([a,b])=>[r2(opprinnelig(x,a)),r2(opprinnelig(x,b))]),n:x.n,s:Math.round(x.s+opprinnelig(x,a)*1e3),l:r2(l),b:n,f,...k,spor:x.spor,...(x.lydav?{lydav:x.lydav}:{}),...(sist?{sang:sist}:{}),...(sang.length?{sp:sang}:{}),m:[]};
      await lagBilde(y).catch(()=>{});try{skrivListe([...lesListe(),y])}catch(e){for(const q of[f,k.k])if(q)await borte(q);throw e}return y.id},1)};
  // Lyden uten det som er slått av (lydav). Filen har først alt blandet, og så hver kilde for seg i samme rekkefølge som spor. Er bare noen av dem på, blandes de på samme måte som i opptaket.
  const lydvalg=x=>{const S=x.spor||[],A=S.map((t,i)=>x.lydav?.includes(t)?0:i+1).filter(Boolean);if(S.length<2||A.length===S.length)return{kart:['-map','0:a:0?'],kode:['-c:a','copy']};if(!A.length)return{kart:['-an'],kode:[]};if(A.length===1)return{kart:['-map',`0:a:${A[0]}`],kode:['-c:a','copy']};
    return{fc:A.map(i=>`[0:a:${i}]`).join('')+`amix=inputs=${A.length}:normalize=0:duration=longest,alimiter=limit=0.95:level=0[lyd]`,kart:['-map','[lyd]'],kode:['-c:a','aac','-b:a','160k']}};
  const settSpor=t=>{const i=t.indexOf('|'),av=t.slice(i+1).split(',').filter(Boolean);return endreRad(t.slice(0,i),x=>{const A=(x.spor||[]).filter(s=>av.includes(s));if(A.length)x.lydav=A;else delete x.lydav})};
  const kamlag=(x,B)=>{const kp=kampos(x.kp),[v,h]=[x.ks?.[1]==='v',x.ks?.[0]==='o'];return`[0:v]scale=${B}:-2[b];[1:v]scale=${Math.round(B/2*(kp?kp[2]:STR[x.kb]||.22))*2}:-2[k];[b][k]overlay=${kp?`(W-w)*${kp[0]}:(H-h)*${kp[1]}`:`${v?'W*0.02':'W-w-W*0.02'}:${h?'W*0.02':'H-h-W*0.02'}`}:eof_action=pass`};
  // To runder med fast størrelse, så filen aldri blir for stor. Blir den det likevel, prøves det én gang til med litt mindre.
  const liten=async(x,f,kam,p,maks,ly)=>{const m=path.join(ROT,'deling-'+process.pid),logg2=path.join(m,'r'),B=Math.round(p.h*16/9);await P.mkdir(m,{recursive:true});try{for(let v=p.v,i=0;;i++){
    const inn=['-hide_banner','-y','-v','error','-i',x.f,...(kam?['-itsoffset',String(x.ka||0),'-i',x.k]:[])],bilde=(kam?kamlag(x,B):`[0:v]scale='min(${B},iw)':-2`)+',format=yuv420p[v]',kode=['-map','[v]','-fpsmax',String(p.f),'-c:v','libx264','-preset','medium','-b:v',Math.round(v*1e3)+'k','-maxrate',Math.round(v*1500)+'k','-bufsize',Math.round(v*2e3)+'k','-passlogfile',logg2];
    await kjor(exe,[...inn,'-filter_complex',bilde,...kode,'-pass','1','-an','-f','null',NULLUT],36e5);
    await utfil(f,[...inn,'-filter_complex',bilde+(ly.fc?';'+ly.fc:''),...kode,...ly.kart,'-pass','2',...(ly.kart.includes('-map')?['-c:a','aac','-b:a','96k']:[]),'-map_metadata','-1','-movflags','+faststart',f]);
    const n=(await P.stat(f)).size;if(n<=maks)return;await borte(f);if(i)throw Error('FORLANG');v*=maks/n*.95}}finally{await P.rm(m,{recursive:true,force:true}).catch(()=>{})}};
  // En kopi til å dele, i Downloads. Bildet kodes på nytt, så det gjøres aldri mens noe tas opp.
  // d og b er små nok for Discord og Discord Nitro Basic, og m er bare lyden. Samme regning som kvDel i side/klippvis.js.
  const STORRELSE={d:19,b:49},delplan=(mb,l)=>{const v=Math.min(12,mb*8/l*.97-.1);return v<.74?null:{v,h:v>=4.1?1080:720,f:v>=1.9?60:30}};
  const dele=t=>{const[id,kam,hva='']=t.split('|'),x=finn(id),T0=Date.now(),mb=STORRELSE[hva],lyd=hva==='m',plan=mb&&delplan(mb,x.l);if(S)throw Error('OPPTATT');if(mb&&!plan)throw Error('FORLANG');return ibygg(async()=>{await klar();const m=d.nedlastinger(),n=path.basename(x.f,'.mp4')+(mb?' small':''),ende=lyd?'.mp3':'.mp4';let f=path.join(m,n+ende),i=1;while(await finnes(f))f=path.join(m,`${n} (${++i})${ende}`);
      // Telefoner flest kan ikke vise AV1, så kopien er alltid i H.264.
      const ly=lydvalg(x);if(lyd){if(!ly.kart.includes('-map'))throw Error('UTENLYD');await utfil(f,['-hide_banner','-n','-v','error','-i',x.f,...(ly.fc?['-filter_complex',ly.fc]:[]),...ly.kart,'-vn','-c:a','libmp3lame','-b:a','192k','-map_metadata','-1',f])}
      else if(mb)await liten(x,f,kam&&x.k,plan,mb*1e6,ly);
      else{const kode=[...kodevalg(koder.replace('av1','h264'),8),...ly.kode,'-map_metadata','-1','-movflags','+faststart',f];if(kam&&x.k){await utfil(f,['-hide_banner','-n','-v','error','-i',x.f,'-itsoffset',String(x.ka||0),'-i',x.k,'-filter_complex',`${kamlag(x,1920)},format=nv12[v]${ly.fc?';'+ly.fc:''}`,'-map','[v]',...ly.kart,...kode])}else await utfil(f,['-hide_banner','-n','-v','error','-i',x.f,...(ly.fc?['-filter_complex',ly.fc]:[]),'-map','0:v',...ly.kart,'-vf',"scale='min(1920,iw)':-2,format=nv12",...kode])}d.vis(f);
      // Kopien kan limes rett inn i et annet program. Tok den lang tid, kan du ha kopiert noe annet imens, og det skal få stå.
      return!!d.kopier&&Date.now()-T0<(mb?18e4:3e4)&&await d.kopier(f).then(()=>true,e=>{logg('clipboard: '+e.message);return false})},1).then(k=>k?'utklipp':true)};
  // Kameraene Windows kjenner. Kameraet åpnes ikke av dette.
  const kameraer=async()=>{await klar();const t=await new Promise(r=>{const c=spawn(exe,['-hide_banner','-list_devices','true','-f','dshow','-i','dummy'],{windowsHide:true,stdio:['ignore','ignore','pipe']});let t='';c.stderr.on('data',b=>t+=b);c.on('error',()=>r(''));c.on('close',()=>r(t))});return JSON.stringify([...t.matchAll(/"([^"\n]+)" \(video\)/g)].map(m=>m[1]).slice(0,12))};
  // Bildet og lyden til avspilleren på siden. Bare filer i listen, og bare den delen den spør om.
  // Det øverste av ett bilde, til et prøvebilde. h er høyden på hele bildet.
  // Er økta ryddet (ku), er bare noen biter av den igjen i filen. Alle lesinger har den opprinnelige tiden. naa() gir sekundet i filen slik den er nå, eller null når det er klippet bort. opprinnelig() er veien tilbake.
  const naa=(x,t)=>{if(!x.ku)return t;let p=0;for(const[a,b]of x.ku){if(t>=a-.05&&t<=b+.05)return Math.max(p,Math.min(p+b-a,t-a+p));p+=b-a}return null},opprinnelig=(x,t)=>{if(!x.ku)return t;let p=0;for(const[a,b]of x.ku){if(t<=p+b-a)return a+Math.max(0,t-p);p+=b-a}return x.ku.at(-1)[1]};
  // Det som skal stå foran -i for ett bilde: et sted i videoen, eller bildet som ble tatt vare på før resten ble slettet.
  const bildeKilde=(id,t)=>{const x=lesListe().find(x=>x.id===id),n=x&&naa(x,t);if(x&&n!==null&&fs.existsSync(x.f))return['-ss',n.toFixed(2),'-i',x.f];const f=RY?.bildefil(id,t);return f&&fs.existsSync(f)?['-i',f]:null};
  const stripe=async(f,t,til,del)=>{await klar();await P.mkdir(path.dirname(til),{recursive:true});const u=await kjor(exe,['-hide_banner','-y','-v','info','-ss',String(t),'-i',f,'-frames:v','1','-vf',`crop=iw:trunc(min(iw/1920\\,ih/1080)*1080*${del}/2+1)*2:0:0`,til],6e4),m=/Video:.*?\b\d{3,5}x(\d{3,5})\b/.exec(u);return{h:m?+m[1]:1080}};
  const fil=async(navn,range)=>{const m=/^([0-9a-z]{6,24})(-k)?\.mp4$/.exec(navn),x=m&&lesListe().find(x=>x.id===m[1]),f=x&&(m[2]?x.k:x.f);if(!f)return null;SETT.set(x.id,Date.now());let n;try{n=(await P.stat(f)).size}catch{return null}const r=/^bytes=(\d*)-(\d*)$/.exec(range||'');let a=0,b=n-1;if(r&&(r[1]||r[2])){if(r[1]){a=+r[1];if(r[2])b=Math.min(b,+r[2])}else a=Math.max(0,n-+r[2])}if(a>b)return{kode:416,hode:{'content-range':`bytes */${n}`}};
    return{kode:r?206:200,strom:()=>fs.createReadStream(f,{start:a,end:b}),hode:{'content-type':'video/mp4','accept-ranges':'bytes','content-length':String(b-a+1),...(r?{'content-range':`bytes ${a}-${b}/${n}`}:{})}}};
  /* ---------- Det som bare ligger i skyen ---------- */
  // Raden ligger i listen over slettede opptak, og vises så lenge kopien er i skyen. sky.js laster ned og sier fra her.
  const iSkyen=()=>{const I=new Set(lesListe().map(x=>x.id)),L=lesVekk();return L.length?L.filter(x=>!I.has(x.id)&&d.skyHar&&skyHar(x.id)):[]},finnSky=id=>iSkyen().find(x=>x.id===id),finnAlt=id=>lesListe().find(x=>x.id===id)||finnSky(id)||finn(id);
  // Filen skal tilbake der den lå. Er disken borte, legges den i mappen som brukes nå. Ligger det noe annet der, får den et nytt navn.
  const skyMaal=async id=>{const x=finnSky(id);if(!x)return null;const m=await finnes(path.parse(x.f).root||'/')?path.dirname(x.f):path.join(utmappe(),path.basename(path.dirname(x.f))),ledigNavn=async f=>{const e=path.extname(f),b=path.join(m,path.basename(f,e));for(let i=1;;i++){const g=b+(i>1?` (${i})`:'')+e;if(!await finnes(g)&&!lesListe().some(y=>filnavn(y.f)===filnavn(g)||y.k&&filnavn(y.k)===filnavn(g)))return g}};return{f:await ledigNavn(x.f),...(x.k?{k:await ledigNavn(x.k)}:{}),ledig:await ledigNaa(m)}};
  const skyTilbake=async(id,f,k)=>{const x=finnSky(id);if(!x)throw Error('ENOENT: no such recording');const{vekk:_,isky:__,...y}=x;y.f=f;y.b=(await P.stat(f)).size;if(k){y.k=k;y.b+=(await P.stat(k)).size}else for(const q of['k','ka','ks','kb','kp'])delete y[q];
    skrivListe([...lesListe().filter(z=>z.id!==id),y].sort((a,b)=>a.s-b.s));skrivVekk(lesVekk().filter(z=>z.id!==id));logg('a recording is back from the cloud');status()};
  // Kopien i skyen er slettet. Finnes ikke opptaket på PC-en heller, trengs ikke bildet lenger.
  const skyMerk=har=>{try{let n=0;const L=lesVekk().map(x=>{const s=har(x);if(s===!!x.isky)return x;n++;const{isky,...y}=x;return s?{...y,isky:1}:y});if(n)skrivVekk(L)}catch(e){logg('deleted list: '+e.message)}},skyLest=()=>skyMerk(x=>skyHar(x.id)),skySlettet=async id=>{skyMerk(x=>x.id!==id&&!!x.isky);if(!lesListe().some(x=>x.id===id))await borteBilde(id)},skyNytt=()=>{nr++;status()};
  // Opptakene som står åpne i avspilleren. Siden sier fra, og er noe av videoen hentet det siste minuttet, regnes den også som åpen.
  const SETT=new Map;let APNE=new Set;const apen=id=>APNE.has(id)||Math.abs(Date.now()-(SETT.get(id)||0))<(d.settVent??6e4);
  const RY=d.ryddlest?.({fs,path,ROT,get exe(){return exe},klar,kjor,filmLengde,liste:lesListe,skriv:skrivListe,status,logg,delt,slettFil,borteBilde,borteBiter,ledig:ledigNaa,skyHar,skrivTrygt,paaDisk,apen,opptatt:()=>!!S||bygger+slutter>0,valg:()=>V.rydd??null,ved:d.ryddVed,lest:{kan:x=>d.lest?.kan?.(x)||'',lesbar:x=>d.lest?.lesbar(x),ferdig:id=>d.ferdigLest?.(id),venter:x=>d.venter?.(x),feilet:id=>d.lest?.feilet(id),usikre:x=>d.lest?.usikre(x)||0,deler:L=>d.lest?.deler(L)||new Map,bildetider:id=>d.lest?.bildetider(id)||[]}});
  const LES={'opptaktatt:':()=>tattliste(),'opptak:':()=>status()||forrigeStatus,'opptakliste:':async()=>{let L;try{await sjekkListe();L=lesListe()}catch(e){L=!liste&&lesFil(LISTE+'.kopi');if(!L)throw e}const rad=({f,k,vekk,isky,...x})=>({...x,k:k?1:0,e:d.funn?.(x.id)||[]}),U=(()=>{try{return iSkyen()}catch{return[]}})();return JSON.stringify({l:L.map(rad),...(U.length?{u:U.map(x=>({...rad(x),u:1}))}:{}),ledig:await ledigNaa(utmappe()).catch(()=>0),mappe:skjul(utmappe())})},'opptakbilde:':async id=>{const m=/^([^|]+)\|(\d{1,6}(?:\.\d)?)$/.exec(id);if(m)try{const b=await bitBilde(m[1],+m[2]);return b?'data:image/jpeg;base64,'+b.toString('base64'):''}catch{return''}const x=finnAlt(id),f=path.join(BILDER,x.id+'.jpg');try{return'data:image/jpeg;base64,'+(await P.readFile(f)).toString('base64')}catch{if(S||!await godkjent()||x.vekk)return'';try{return'data:image/jpeg;base64,'+(await P.readFile(await lagBilde(x))).toString('base64')}catch{return''}}},'opptakstripe:':async id=>{const x=finnAlt(id);return'data:image/jpeg;base64,'+(await P.readFile(path.join(BILDER,x.id+'-s.jpg'))).toString('base64')},'opptakkameraer:':kameraer,...(RY?{'opptakrydd:':K=>JSON.stringify(RY.info(K))}:{}),'opptaklogg:':async()=>(await P.readFile(LOGG,'utf8').catch(()=>'')).split('\n').slice(-300).join('\n')};
  // Fra en sikkerhetskopi: bare det som mangler i listen, og bare videoer som finnes i mappene MAYA bruker. En kopi kan aldri peke MAYA til en annen fil.
  const hentInn=async t=>{const L=JSON.parse(t),nye=[];if(!Array.isArray(L))throw Error('EINVAL: list');const M=[...new Set([utmappe(),...lesMapper().map(m=>path.dirname(m))])],lov=f=>typeof f==='string'&&/\.mp4$/i.test(f)&&path.isAbsolute(f)&&path.resolve(f)===f&&(M.some(m=>f.startsWith(m+path.sep))||win32&&/^[a-z]:\\MAYA Clips\\/i.test(f));
    // På en ny PC heter hjemmemappen noe annet. Da prøves den samme filen under mappen for klipp her.
    const her=async f=>{if(lov(f)&&await finnes(f))return f;const i=String(f).search(/[\\/]MAYA Clips[\\/]/i);if(i<0)return'';const g=path.join(utmappe(),...String(f).slice(i+12).split(/[\\/]/));return lov(g)&&await finnes(g)?g:''};
    for(const x of L.slice(0,2e4)){if(!x||typeof x!=='object'||!/^[0-9a-z]{6,24}$/.test(x.id)||typeof x.n!=='string'||!['klipp','okt'].includes(x.type)||![x.s,x.l,x.b].every(Number.isFinite)||lesListe().some(y=>y.id===x.id))continue;const f=await her(x.f);if(!f||lesListe().some(y=>y.id===x.id||y.f===f))continue;const y={...x,f,spor:Array.isArray(x.spor)?x.spor:[],m:Array.isArray(x.m)?x.m:[]},k=x.k&&await her(x.k);if(k)y.k=k;else for(const q of['k','ka','ks','kb','kp'])delete y[q];nye.push(y)}
    // Andre klipp kan ha kommet til mens vi ventet på filene.
    const nå=lesListe(),ider=new Set(nå.map(x=>x.id)),filer=new Set(nå.map(x=>filnavn(x.f))),klar=[];
    for(const x of nye)if(!ider.has(x.id)&&!filer.has(filnavn(x.f))){klar.push(x);ider.add(x.id);filer.add(filnavn(x.f))}
    // Alle hovedfiler har forrang. Behold den første koblingen til hvert ledige kamera.
    if(klar.length){
      const L=nå.concat(klar).map(x=>{
        if(!x.k)return x;
        const k=filnavn(x.k);if(!filer.has(k)){filer.add(k);return x}
        const y={...x};for(const q of['k','ka','ks','kb','kp'])delete y[q];return y
      });
      skrivListe(L.sort((a,b)=>a.s-b.s));status()
    }return klar.length};
  const endreRad=(id,endre)=>{if(ryddes===id)throw Error('This recording is being deleted.');const u=finnSky(id);if(u){const y={...u};endre(y);skrivVekk(lesVekk().map(r=>r===u?y:r));skyNytt();return true}const x=finn(id),y={...x};endre(y);skrivListe(liste.map(r=>r===x?y:r));status();return true};
  /* Bilder MAYA tar for deg fra ferdige opptak (Mathias valgte bi-autobilde A 2.1.2027). Siden sier hvilket opptak, sekundet og hva som skjedde. Bildet er hele ruten, det ligger i den samme mappen som skjermbildene, og det blir stående når opptaket slettes.
     tatt.json er [{k: nøkkelen, så det samme aldri tas to ganger, f: filen, h: hva som skjedde}]. Sletter du bildet, tas det ikke på nytt. Aldri mens noe tas opp. */
  const TATT=path.join(ROT,'tatt.json'),lesTatt=()=>{/* Er filen låst, kastes feilen, så den aldri skrives over med en tom liste. */let t,L;try{t=fs.readFileSync(TATT,'utf8')}catch(e){if(e.code==='ENOENT')return[];throw e}try{L=JSON.parse(t)}catch{fs.copyFileSync(TATT,TATT+'.skadet')}return(Array.isArray(L)?L:[]).filter(x=>x&&typeof x.k==='string'&&typeof x.h==='string'&&typeof x.f==='string')};let taKo=Promise.resolve();
  const tabilde=t=>{const jobb=taKo.then(async()=>{
    const o=JSON.parse(t);if(typeof o.k!=='string'||!o.k||o.k.length>200||typeof o.h!=='string'||!o.h||o.h.length>60||!Number.isFinite(o.t)||o.t<0)throw Error('EINVAL: picture');if(S||bygger)throw Error('BUSY: game');const L=lesTatt();if(L.some(x=>x.k===o.k))return true;
    const x=finn(o.id);if(!x.ku&&o.t>x.l)throw Error('EINVAL: time');await klar();const navn=mappenavn(x.n),m=path.join(d.bilder(),'MAYA Screenshots',navn);await P.mkdir(m,{recursive:true});if(await ledigNaa(m)<GB/2)throw Error('DISK');
    const naar=new Date(x.s+o.t*1e3),rot=path.join(m,`${navn} ${tidsnavn(naar)}`);let f=rot+'.jpg';for(let i=2;await finnes(f);i++)f=`${rot} (${i}).jpg`;
    // Kan ikke ruten leses, huskes det, så den samme ikke prøves hver dag.
    let feil='';try{/* Er økta ryddet, kan ruten stå på et annet sted i filen, eller være klippet bort, og da brukes bildet som ble tatt vare på, om det finnes. */const fra=x.ku?naa(x,o.t):o.t,K=fra===null?bildeKilde(x.id,o.t):['-ss',Math.min(fra,Math.max(0,x.l-.3)).toFixed(2),'-i',x.f];if(!K)throw Error('not in the file any more');await kjor(exe,['-hide_banner','-y','-v','error','-threads','2',...K,'-frames:v','1','-update','1','-q:v','2','-pix_fmt','yuvj444p',f],6e4);if(!((await P.stat(f)).size>0))throw Error('empty picture');await P.utimes(f,naar,naar)}catch(e){feil=e.message;await borte(f).catch(()=>{})}
    skrivTrygt(TATT,JSON.stringify([...lesTatt(),{k:o.k,f:feil?'':f,h:o.h}].slice(-4000)));if(feil){logg('picture from a recording: '+feil);return false}logg('picture taken from a recording');return true});taKo=jobb.catch(()=>{});return jobb};
  // {K: nøklene som er tatt, B: [[id-en bildet har i listen over skjermbilder, hva som skjedde]]}.
  const tattliste=async()=>{const L=lesTatt(),B=[];await Promise.all(L.filter(x=>x.f).map(async x=>{try{const s=await P.stat(x.f);B.push([d.crypto.createHash('sha1').update(x.f+'|'+s.mtimeMs).digest('hex').slice(0,16),x.h])}catch{}}));return JSON.stringify({K:L.map(x=>x.k),B})};
  const SKRIV={'opptaktabilde:':tabilde,'opptakhent:':hentInn,'opptakbildefra:':bildeFra,'opptakvalg:':valg,'opptakspill:':t=>{const x=t?JSON.parse(t):null;if(x&&!(typeof x.n==='string'&&x.n.length<200&&(x.valg===undefined||typeof x.valg==='string'&&x.valg.length>0&&x.valg.length<200)&&/^[^\\/\t\r\n]{1,100}$/.test(x.exe)))throw Error('EINVAL: game');if(x){x.sang=erSang(x.sang)?x.sang:undefined;x.gacha=x.gacha===true}spill(x);return true},'opptaksang:':sanger,'opptakhort:':hort,'opptakklipp:':()=>{if(!klipp())throw Error('INGENTING');return true},'opptakokt:':t=>{if(!okt(t==='1'))throw Error('INGENTING');return true},'opptakkopi:':t=>{const x=finn(t);if(!d.kopier)throw Error('EIO: clipboard');return finnes(x.f).then(j=>{if(!j)throw Error('ENOENT: no such recording');return d.kopier(x.f)}).then(()=>'')},'opptakslett:':slett,'opptakglem:':glem,'opptakrester:':resterGjor,'opptakapen:':t=>{APNE=new Set(t.split(',').filter(i=>/^[0-9a-z]{6,24}$/.test(i)));return true},'opptakskjermbilde:':()=>{if(!bilde())throw Error('INGENTING');return true},'opptakhold:':t=>{const[id,v]=t.split('|');return endreRad(id,x=>{if(v==='1')x.hold=1;else delete x.hold})},'opptakspor:':settSpor,'opptaknavn:':t=>{const i=t.indexOf('|');return endreRad(t.slice(0,i),x=>{x.navn=t.slice(i+1).replace(/\s+/g,' ').trim().slice(0,80)})},'opptaksnitt:':utsnitt,'opptakkrymp:':krymp,'opptakdel:':dele,'opptakvis:':async t=>{if(t){const f=finn(t).f;await P.access(f);d.vis(f)}else{fs.mkdirSync(utmappe(),{recursive:true});d.apne(utmappe())}return true}};
  // sovner sier fra akkurat når PC-en sovner, så økten slutter på sekundet.
  return{LES,SKRIV,fil,status,bildejobb,pausejobb,ryddjobb:RY?.jobb,naa,opprinnelig,bildeKilde,nyttVerktoy,liste:lesListe,skyen:{alle:iSkyen,finn:finnSky,maal:skyMaal,tilbake:skyTilbake,slettet:skySlettet,nytt:skyNytt,lest:skyLest,koble:f=>{d.skyHar=f;vekk=null}},/* Det som bare ligger i skyen, må kunne hentes, så de radene står. */glemVekk:()=>{const L=lesVekk().filter(iSky);if(L.length)return skrivVekk(L);fs.rmSync(BORTE,{force:true,maxRetries:3});vekk=[]},kobl:l=>{d.venter=l.venter;d.ferdigLest=l.ferdig;d.glem=l.glem;d.funn=l.funn;d.kamptider=l.kamptider;d.lest=l.rydding;d.slipp=l.slipp},klar,logg,exe,rydd,stripe,sovner:()=>{if(S&&!S.stopper)S.puls=klokka(S)},opptatt:()=>!!S||bygger+slutter>0,
    // Tastene gjelder bare mens noe tas opp. Tasten for skjermbilder gjelder når et spill er foran. Windows sier bare fra om akkurat disse.
    taster:reg=>{const F=[],ferdig=()=>{tastFeil=F.length?F:false;status()};if(kanBilde(sisteSpill)&&!reg(V.bildetast,bilde))F.push('bildetast');if(!S?.t0)return ferdig();if(!reg(V.tast,klipp))F.push('tast');if(V.okttast&&!reg(V.okttast,()=>okt(!S?.okt)))F.push('okttast');ferdig()},
    // Når MAYA avslutter: stopp pent, og la det som ikke er lagret ferdig, vente til neste gang.
    slutt:async()=>{
      avslutter=true;for(const c of barn)c.kill();
      if(S){try{fs.writeFileSync(FORTSETT,JSON.stringify({n:S.n,valg:S.valg,gacha:S.gacha,exe:S.exe,t:Date.now()}))}catch{}S.avbryt=true;stopp('MAYA is closing')}
      // S er null allerede mens FFmpeg lukker siste bit i forrige spill.
      let klokke;try{await Promise.race([Promise.allSettled(stopper),new Promise(r=>klokke=setTimeout(r,15e3))])}finally{clearTimeout(klokke)}
    },_:{leggHort,bildepoeng,klokka,spilt,sett:x=>Object.assign(d,x),bygg,S:()=>S,rydd,lagres,bildekilde,ferdig:()=>bygd}};
};
