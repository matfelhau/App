// Tale til tekst: gjør det du sier i mikrofonen, om til tekst på denne PC-en. Lyden sendes aldri ut på nettet og lagres aldri på disken.
// Det er to modeller å velge mellom i Settings. Den vanlige er whisper.cpp (MIT) med NB-Whisper fra Nasjonalbiblioteket (Apache 2.0), som er trent på norsk. Engelske ord midt i går greit, men hele setninger på engelsk oversetter den, så språket kan ikke velges.
// Den andre er Nordlyd 1.7b, en forhåndsutgave fra Nasjonalbiblioteket (Apache 2.0). Den treffer flere navn og lar engelsk være engelsk. Den kjøres av maya-tale.exe, som bygges av .github/workflows/motor.yml fra kilden i program/motor.
// En modell hentes én gang, når du har sagt ja til akkurat den, og brukes bare når innholdet er akkurat det som er prøvd.
// Programmet startes når du er ferdig med å snakke. Lyden går rett inn i det, og det avslutter når det har svart, så ingenting ligger i minnet ellers.
const DELER=[
  {f:'motor.zip',b:7982101,sha:'7d8be46ecd31828e1eb7a2ecdd0d6b314feafd82163038ab6092594b0a063539',url:'https://github.com/ggml-org/whisper.cpp/releases/download/v1.9.1/whisper-bin-x64.zip'},
  {f:'stille.bin',b:885098,sha:'2aa269b785eeb53a82983a20501ddf7c1d9c48e33ab63a41391ac6c9f7fb6987',url:'https://raw.githubusercontent.com/ggml-org/whisper.cpp/v1.9.1/models/for-tests-silero-v6.2.0-ggml.bin'},
  {f:'norsk.bin',b:1081140203,sha:'feb5951ae694a62cfeb81fb501f6cfa8cc50d96bcddb1e4e8215f7006bac23a2',url:'https://huggingface.co/NbAiLab/nb-whisper-large/resolve/8c6249fdeeb4dcd05e5735a4c39640607eb6e4ac/ggml-model-q5_0.bin'}];
const MOTOR='https://raw.githubusercontent.com/matfelhau/App/6b583a9c91b521788233746719dcb9942b6e9cb3/program/motor/';
const NORDLYD=[
  {f:'maya-tale.exe',b:4430848,sha:'2828e0ff5674fa015f42944473ffdfc2c43c20fe8021c28d7c897af630149d22',url:MOTOR+'maya-tale.exe'},
  {f:'LICENSES.txt',b:5847,sha:'716a30f3575463df7ed93222b221d7c8b4453cb04d63bdf9493214497bcd00c9',url:MOTOR+'LICENSES.txt'},
  {f:'nordlyd.bin',b:2185030880,sha:'0df54b4b0b27108316e71a55c28b5f594997dbccfb72698e5d8d5228ffffcdb4',url:'https://huggingface.co/icebit-app/nordlyd-asr-qwen17b-dec26preview-gguf/resolve/b8f155b7722c212677903207dfa5d0f035a7f769/nordlyd-asr-qwen17b-dec26preview-Q8_0.gguf'}];
// Kommandoene i søkefeltet bruker en liten modell, som er rundt seks ganger raskere enn den vanlige. Den ligger for seg selv med sin egen motor, så den ikke er avhengig av hva du har valgt til diktering.
const KOMMANDO=[...DELER.filter(x=>x.f==='motor.zip'),
  {f:'liten.bin',b:175209680,sha:'2a9025afb6e825fc4ae6a46671e0cb2f43e62f1dec87270deea6fe61b5285a20',url:'https://huggingface.co/NbAiLab/nb-whisper-small/resolve/e9bb5cb83cb74c96239fd506163aa97cff2fce4c/ggml-model-q5_0.bin'}];
const utgave=D=>D.map(x=>x.sha.slice(0,12)).join('-');
const MAKSLYD=2e7; // litt over ti minutter i 16 kHz mono
module.exports=d=>{
  const{fs,path,spawn,DIR}=d,P=fs.promises,ROT=path.join(DIR,'tale'),VALG=path.join(ROT,'valgt'),modell=(rot,deler)=>({rot,deler,merke:path.join(rot,'klar.json'),u:utgave(deler),alt:deler.reduce((a,x)=>a+x.b,0)});
  // Den vanlige ligger rett i mappen, som den alltid har gjort, så den ikke må hentes på nytt.
  const M={norsk:modell(ROT,d.deler||DELER),nordlyd:modell(path.join(ROT,'nordlyd'),d.nordlyd||NORDLYD),kommando:modell(path.join(ROT,'kommando'),d.kommando||KOMMANDO)};
  // droppet er en henting du har valgt bort mens den går. Den blir ferdig, men tas ikke i bruk.
  let henter=null,hv='',droppet='',pst=0,feil='',pauset=false,S=null,avbrutt=null,slutter=false;
  // En fil som er borte eller har feil størrelse, for eksempel fordi et antivirus har tatt den, betyr at modellen må hentes igjen. Pakken motoren kom i, trengs ikke for å skrive.
  const klar=v=>{const{rot,deler,merke,u}=M[v];try{return JSON.parse(fs.readFileSync(merke,'utf8')).u===u&&deler.every(x=>x.f==='motor.zip'||fs.statSync(path.join(rot,x.f)).size===x.b)&&(v==='nordlyd'||!!d.exe||fs.existsSync(path.join(rot,'whisper-cli.exe')))}catch{return false}};
  // Den vanlige brukes til du har valgt Nordlyd og den er hentet ferdig. Mangler den du har valgt, brukes den andre.
  const valgt=()=>{const n=klar('nordlyd');return n&&(fs.existsSync(VALG)||!klar('norsk'))?'nordlyd':'norsk'};
  // v er den som brukes, og hv er den som hentes nå, eller den hentingen med feil gjaldt.
  const lesKlar=async v=>{
    const{rot,deler,merke,u}=M[v];
    try{
      if(JSON.parse(await P.readFile(merke,'utf8')).u!==u)return false;
      for(const x of deler)if(x.f!=='motor.zip'&&(await P.stat(path.join(rot,x.f))).size!==x.b)return false;
      if(v!=='nordlyd'&&!d.exe)await P.access(path.join(rot,'whisper-cli.exe'));
      return true
    }catch{return false}
  };
  const lesStatus=async()=>{
    const K=Object.fromEntries(await Promise.all(Object.keys(M).map(async v=>[v,await lesKlar(v)])));
    const n=K.nordlyd&&(!K.norsk||await P.access(VALG).then(()=>true,()=>false));
    return svar(n?'nordlyd':'norsk',x=>K[x])
  };
  const status=()=>svar(valgt(),klar),svar=(v,har)=>{const st=x=>henter&&hv===x?'henter':har(x)?'klar':'mangler',mb=x=>Math.round(M[x].alt/1e6);return JSON.stringify({st:st(v),pst,feil,...(henter&&pauset?{vent:true}:{}),mb:mb(v),v,hv,M:Object.fromEntries(Object.keys(M).map(x=>[x,{st:st(x),mb:mb(x)}]))})},si=()=>d.si(status());
  const velg=async v=>{if(v==='nordlyd'){await P.mkdir(ROT,{recursive:true});await P.writeFile(VALG,'nordlyd')}else await P.rm(VALG,{force:true})};
  const sum=f=>new Promise((r,j)=>{const h=d.crypto.createHash('sha256');fs.createReadStream(f).on('data',b=>h.update(b)).on('end',()=>r(h.digest('hex'))).on('error',j)});
  const pakkUt=(f,rot)=>new Promise((r,j)=>{const c=d.pakkUt?d.pakkUt(f,rot):spawn(path.join(process.env.SystemRoot||'C:\\Windows','System32','tar.exe'),['-xf',f,'-C',rot,'--strip-components','1','Release/whisper-cli.exe','Release/whisper.dll','Release/ggml*.dll'],{windowsHide:true,stdio:'ignore'}),vakt=setTimeout(()=>c.kill(),d.pakktreg||12e4);c.on('error',e=>{clearTimeout(vakt);j(e)});/* Et program som ble stoppet, har ingen kode (null). */c.on('close',k=>{clearTimeout(vakt);k===0?r():j(Error('PAKKE'))})});
  function hent(v){
    if(!Object.hasOwn(M,v))v='norsk';if(henter||klar(v)){if(hv===v)droppet='';return status()}const{rot,deler,merke,u,alt}=M[v];hv=v;droppet='';feil='';pst=0;pauset=false;const A=avbrutt=new AbortController,stopp=A.signal;let stille=false,vakt;
    // En stor henting merkes i et spill. Er et spill foran, stopper den, og fortsetter der den slapp når spillet er lagt bort.
    const foran=()=>!!d.foran?.(),vente=async()=>{if(!foran())return;clearTimeout(vakt);pauset=true;si();while(foran()&&!stopp.aborted)await new Promise(r=>setTimeout(r,d.pust||2e3));pauset=false;if(stopp.aborted)throw Error('AVBRUTT');si()};
    // Et nett som blir borte uten å si fra, gir ellers en henting som aldri blir ferdig.
    const puls=()=>{clearTimeout(vakt);vakt=setTimeout(()=>{stille=true;A.abort()},d.stille||6e4)},lagt=f=>P.stat(f).then(x=>x.size,()=>0);
    henter=(async()=>{await P.mkdir(rot,{recursive:true});const s=await P.statfs(rot);let har=0;for(const x of deler)har+=Math.min(x.b,Math.max(await lagt(path.join(rot,x.f)),await lagt(path.join(rot,x.f+'.ny'))));if(s.bavail*s.bsize<alt-har+1e9)throw Error('DISK');har=0;
      for(const x of deler){const m=path.join(rot,x.f),ny=m+'.ny';if(await sum(m).catch(()=>'')===x.sha){har+=x.b;continue}
        // Det som kom før nettet ble borte, hentes ikke en gang til.
        for(let igjen=true;igjen;){igjen=false;await vente();let fra=await lagt(ny);if(fra>x.b)fra=0;const del=new AbortController,før=har;puls();
        if(fra<x.b){const r=await d.fetch(x.url,AbortSignal.any([stopp,del.signal]),fra);if(!r.ok||!r.body){if(r.status===416)await P.rm(ny,{force:true});throw Error('NETT '+r.status)}if(r.status!==206||!String(r.headers.get('content-range')).startsWith(`bytes ${fra}-`)){if(r.status===206&&fra)throw Error('NETT del');fra=0}const w=await P.open(ny,fra?'a':'w');har+=fra;
        try{for await(const b of r.body){if(stopp.aborted)throw Error('AVBRUTT');if(foran()){igjen=true;har=før;break}puls();await w.writeFile(b);har+=b.length;const p=Math.min(99,Math.floor(har/alt*100));if(p!==pst){pst=p;si()}}}finally{await w.close();if(igjen)del.abort()}}else har+=fra;clearTimeout(vakt)}
        if(await sum(ny)!==x.sha){await P.rm(ny,{force:true});throw Error('SUM')}await P.rename(ny,m)}
      if(stopp.aborted)throw Error('AVBRUTT');if(v!=='nordlyd')await pakkUt(path.join(rot,'motor.zip'),rot);await P.writeFile(merke,JSON.stringify({u}));if(hv!==droppet&&v!=='kommando')await velg(v)})()
      .catch(async e=>{feil=stopp.aborted&&!stille?'':/^(DISK|SUM|PAKKE)/.test(e.message)?e.message:/ENOSPC/.test(e.code||'')?'DISK':/^(EPERM|EACCES|EBUSY)$/.test(e.code||'')?'FIL':'NETT';if(feil)console.error('tale',e);
        // Stopper du selv, eller er disken full, blir ikke en halv modell liggende.
        if(!slutter&&(!feil||feil==='DISK'))for(const x of deler)await P.rm(path.join(rot,x.f+'.ny'),{force:true}).catch(()=>{})}).finally(()=>{clearTimeout(vakt);henter=null;pauset=false;si()});
    si();return status();
  }
  const bruk=async v=>{if(v!=='kommando'&&Object.hasOwn(M,v)&&klar(v)){if(henter)droppet=hv;await velg(v);si()}return status()};
  // Fjerner bare den modellen det gjelder. Den andre blir liggende.
  const slett=async v=>{
    if(!Object.hasOwn(M,v))v=valgt();if(henter&&hv===v){avbrutt.abort();await henter}if(v==='kommando')komAvbryt();else if(!S||S.v===v)avbryt();
    for(let i=0;i<10;i++)try{for(const f of await P.readdir(M[v].rot).catch(()=>[]))if(v!=='norsk'||!['nordlyd','kommando','valgt'].includes(f))await P.rm(path.join(M[v].rot,f),{recursive:true,force:true});if(v!=='norsk')await P.rm(M[v].rot,{recursive:true,force:true});if(v==='nordlyd')await velg('norsk');break}catch{await new Promise(r=>setTimeout(r,200))}
    await P.rmdir(ROT).catch(()=>{});feil='';si();return status()};
  const avbryt=()=>{const s=S;S=null;s?.p?.kill();return'ok'};
  // Navnene du bruker mye, gis med, så de blir skrevet riktig. Til den vanlige går de som et argument, og Windows gir dem ikke videre med æ, ø og å, så der blir bare rene navn med.
  const rene=(t,re)=>[...new Set([...FAG,...String(t).split('\n').map(x=>x.trim()).filter(x=>re.test(x)&&!x.startsWith('-'))])],kort=(L,n)=>L.filter(x=>(n-=x.length+2)>=0);
  function start(t){
    if(d.spiller())return'spill';const v=valgt(),nord=v==='nordlyd';if(!klar(v))return'mangler';avbryt();const L=rene(t,nord?/^[\p{L}\p{N}_ .:'’&+!-]{2,40}$/u:/^[\w .:'&+-]{2,40}$/);S={v,navn:kort(L,nord?1500:400),L,p:null};return'ok';
  }
  // Er filene ødelagt på disken, må modellen hentes igjen. Er de hele, legges motoren ut på nytt, i tilfelle det er den det er noe galt med.
  async function hel(v){const{rot,deler,merke}=M[v];for(const x of deler)if(x.f!=='motor.zip'&&await sum(path.join(rot,x.f)).catch(()=>'')!==x.sha){await P.rm(merke,{force:true}).catch(()=>{});si();return false}if(v==='nordlyd')return true;const zip=path.join(rot,'motor.zip');
    // Er pakken borte eller ødelagt, kan ikke motoren legges ut på nytt. Da må den hentes igjen, ellers ville hvert forsøk feile for alltid.
    try{await pakkUt(zip,rot)}catch{if(await sum(zip).catch(()=>'')!==deler.find(x=>x.f==='motor.zip')?.sha){await P.rm(merke,{force:true}).catch(()=>{});si();return false}}return true}
  const prov=(...a)=>{try{return spawn(...a)}catch(e){return{feil:e,kill(){}}}};
  async function kjor(s,b,nord){
    const{rot}=M[s.v],sek=b.length/32000,tr=String(Math.max(2,Math.min(16,require('os').cpus().length>>1))),
    // Den vanlige ser ellers alltid på 30 sekunder. For en kort melding holder det med litt mer enn halvparten, og da går det nesten dobbelt så fort.
      vindu=Math.min(1500,Math.max(768,Math.ceil((sek+2)*50/64)*64)),
    // Arbeidsmappen er der modellen ligger, så et brukernavn med æ, ø eller å i stien ikke er i veien. Uten -of skrives teksten til skjermen («CON») og ikke hit når lyden kommer rett inn. Ingen fil lages.
      A=nord?['nordlyd.bin',tr]:['-m','norsk.bin','-l','no','-t',tr,'-ac',String(vindu),'-np','-nt','-sns','-of','ut','--vad','-vm','stille.bin','--prompt',s.navn.join(', ')+'.','-f','-'],ord=Buffer.from(s.navn.join('\n')),
      inn=nord?Buffer.concat([Buffer.from(ord.length+'\n'),ord,b]):b,ut=[];let feil='',treg=false;
    // Er selve programfilen ødelagt, kaster Windows feilen med en gang.
    const p=s.p=prov(nord?d.nordexe||path.join(rot,'maya-tale.exe'):d.exe||path.join(rot,'whisper-cli.exe'),A,{cwd:rot,windowsHide:true,stdio:['pipe','pipe','pipe']}),vakt=setTimeout(()=>{treg=true;p.kill()},d.treg||Math.max(18e4,sek*6e3));
    // Starter et spill imens, får det maskinen først.
    const lav=setInterval(()=>{if(!d.spiller())return;clearInterval(lav);try{const os=require('os');os.setPriority(p.pid,os.constants.priority.PRIORITY_LOW)}catch{}},500);if(p.feil)feil=p.feil.message;else{p.stdin.on('error',()=>{});p.stdout.on('data',b=>ut.push(b));p.stderr.on('data',b=>feil=(feil+b).slice(-2000))}
    const k=p.feil?-1:await new Promise(r=>{p.on('error',e=>{feil=e.message;r(-1)});p.on('close',r);p.stdin.end(inn)});clearTimeout(vakt);clearInterval(lav);return{k,ut:Buffer.concat(ut).toString('utf8'),feil,treg};
  }
  async function skriv(t){
    const s=S,hele=Buffer.from(String(t),'base64');if(!s||s.p)return'{"st":"feil"}';if(hele.length>MAKSLYD||hele.toString('latin1',0,4)!=='RIFF'){avbryt();return'{"st":"feil"}'}
    const nord=s.v==='nordlyd',T=[];
    for(const b of nord?[hele]:bitene(hele)){
      const{k,ut,feil,treg}=await kjor(s,b,nord);if(S!==s)return'{"st":"avbrutt"}';
      // Et program som ble stoppet, har ingen kode (null).
      if(k!==0){console.error('tale',k,feil);const skadet=!treg&&!await hel(s.v);if(S!==s)return'{"st":"avbrutt"}';S=null;return JSON.stringify({st:skadet?'skadet':treg?'treg':'feil'})}T.push(ut);
    }
    S=null;const tekst=likne(rens(T.join(' ')),s.L);return JSON.stringify(tekst?{st:'ok',tekst}:{st:'tomt'});
  }
  /* ---------- Kommandoene ---------- */
  // Modellen hører enten norsk eller engelsk, så begge lytter til den samme lyden, og siden velger det som ligner mest på en kommando.
  // Programmene startes når du trykker på mikrofonen. Da er modellen lastet når du er ferdig å snakke, og svaret kommer med en gang. Kommer det ingen lyd, stopper de av seg selv.
  let K=null,komNr=0;const KOMVENT=45e3,KOMTREG=3e4,KOMNEST=8e3;
  // Et spill som er minimert eller ligger bak, er også åpent.
  const apent=()=>d.spiller()||!!d.spillBak?.();
  const komAvbryt=()=>{const k=K;K=null;komNr++;if(k){clearTimeout(k.vakt);for(const x of k.L)x.p.kill()}return'ok'};
  // Uten --vad: den delen starter fire tråder til i hvert program, og på en travel maskin sto de i veien for hverandre i over 20 sekunder. Siden klipper bort stillheten selv (tlkHor i talekom.js).
  function komStart(t,igjen){
    if(apent())return'spill';if(!klar('kommando'))return'mangler';komAvbryt();
    // Første linje er setningene på norsk, den andre på engelsk. Windows gir ikke æ, ø og å videre i argumenter, så navn med dem er tatt ut på forhånd.
    const{rot}=M.kommando,[no='',en='']=String(t).split('\n').map(x=>x.replace(/[^\x20-\x7e]|["\\%]/g,'').slice(0,600)),tr=String(Math.max(2,Math.min(8,require('os').cpus().length>>2)));
    const en1=(l,ord)=>{const p=spawn(d.exe||path.join(rot,'whisper-cli.exe'),['-m','liten.bin','-l',l,'-t',tr,'-ac','768','-bs','1','-bo','1','-nf','-np','-nt','-sns','-of','ut',...(ord?['--prompt',ord]:[]),'-f','-'],{cwd:rot,windowsHide:true,env:{...process.env,OMP_WAIT_POLICY:'passive',KMP_BLOCKTIME:'0'},stdio:['pipe','pipe','pipe']}),ut=[];p.stdin.on('error',()=>{});p.stdout.on('data',b=>ut.push(b));p.stderr.resume();return{p,slutt:new Promise(r=>{p.on('error',()=>r(null));p.on('close',k=>r(k===0?rens(Buffer.concat(ut).toString('utf8')):null))})}};
    const L=[];try{L.push(en1('no',no));L.push(en1('en',en))}catch(e){
      // Programfilen er ødelagt. Den legges ut på nytt og prøves én gang til, og er modellen ødelagt, må den hentes.
      for(const x of L)x.p.kill();console.error('tale',e.message);const nr=komNr;return igjen===true?'feil':hel('kommando').then(x=>nr!==komNr?'avbrutt':x?komStart(t,true):'mangler')}
    const k=K={L,t};k.vakt=setTimeout(()=>{if(K===k)komAvbryt()},d.komvent||KOMVENT);return'ok';
  }
  async function komSkriv(t,igjen){
    const k=K,b=Buffer.from(String(t),'base64');if(!k||k.sendt)return'{"st":"feil"}';if(b.length>5e5||b.toString('latin1',0,4)!=='RIFF'){komAvbryt();return'{"st":"feil"}'}if(apent()){komAvbryt();return'{"st":"spill"}'}
    k.sendt=true;clearTimeout(k.vakt);const stopp=()=>{k.treg=true;for(const x of k.L)x.p.kill()};k.vakt=setTimeout(stopp,d.komtreg||KOMTREG);
    // Har det ene språket svart og det andre henger, holder det med det ene.
    for(const x of k.L){x.slutt.then(v=>{if(v)k.nest??=setTimeout(stopp,d.komnest||KOMNEST)});x.p.stdin.end(b)}
    const[no,en]=await Promise.all(k.L.map(x=>x.slutt));clearTimeout(k.vakt);clearTimeout(k.nest);if(K!==k)return'{"st":"avbrutt"}';K=null;/* Det kan ha startet et spill mens modellen skrev. */if(apent())return'{"st":"spill"}';
    if(no===null&&en===null){
      // Krasjet begge, legges motoren ut på nytt, og den samme lyden prøves én gang til.
      const nr=komNr;if(!await hel('kommando'))return'{"st":"skadet"}';if(nr!==komNr)return'{"st":"avbrutt"}';if(k.treg||igjen===true)return'{"st":"feil"}';const s=await komStart(k.t);return s==='ok'?komSkriv(t,true):JSON.stringify({st:s==='mangler'?'skadet':s})}return JSON.stringify(no||en?{st:'ok',no:no||'',en:en||''}:{st:'tomt'});
  }
  // opptatt: MAYA skal ikke starte på nytt av seg selv nå. slipp: siden er borte, og med den det som ble sagt.
  return{opptatt:()=>!!(S||K||henter),slipp:()=>{avbryt();komAvbryt()},LES:{'tale:':d.asynkronStatus?lesStatus:status},SKRIV:{'talehent:':hent,'taleslett:':slett,'talevelg:':bruk,'talestopp:':()=>{avbrutt?.abort();return'ok'},'talestart:':start,'talelyd:':skriv,'taleavbryt:':avbryt,'komstart:':t=>komStart(t),'komlyd:':t=>komSkriv(t),'komavbryt:':komAvbryt},slutt:()=>{slutter=true;avbrutt?.abort();avbryt();komAvbryt()}};
};
// Lyder som er beskrevet i klammer eller stjerner, er ikke noe du sa.
// Noen navn høres ut som vanlige ord. Her er det alltid programmene det er snakk om.
const NAVN=[[/(?<![\p{L}\d])(?:maia|maja|maya|my[- ]?app(?:en)?)(?![\p{L}\d])/giu,'MAYA'],[/(?<![\p{L}\d])(?:claude|klaude|clod|klod) (?:kode|code|kod)(?![\p{L}\d])/giu,'Claude Code'],[/(?<![\p{L}\d])(?:kodeks|cadex|codex)(?![\p{L}\d])/giu,'Codex'],[/(?<![\p{L}\d])titch(?![\p{L}\d])/giu,'Twitch'],[/(?<![\p{L}\d])git ?hub(?![\p{L}\d])/giu,'GitHub']];
const rens=t=>NAVN.reduce((a,[r,n])=>a.replace(r,n),t.replace(/<\|[^|\n]{0,40}\|>|<lang_[a-z-]{2,12}>|\[[^\]\n]{0,60}\]|\*[^*\n]{0,60}\*|♪/g,' ')).replace(/\s+/g,' ').trim();
// Ord fra arbeidet med MAYA. De står først i listen modellen får, så de alltid får plass.
const FAG=['MAYA','Claude Code','Codex','GitHub','pull request','commit','branch','merge','workflow','changelog','dashboard','Electron','Opus','Steam','Discord','Twitch','Battle Pass'];
// Retter det som nesten er et navn i listen, som «Honka Star Rael». Bare lange egennavn, for korte ligner for mye på vanlige ord: «switch» er ikke Twitch, og «stream» er ikke Steam.
const enkel=x=>x.toLowerCase().replace(/[^\p{L}\d]/gu,'');
function avstand(a,b){let F=Array.from({length:b.length+1},(_,i)=>i);for(let i=1;i<=a.length;i++){const N=[i];for(let j=1;j<=b.length;j++)N[j]=Math.min(N[j-1]+1,F[j]+1,F[j-1]+(a[i-1]===b[j-1]?0:1));F=N}return F[b.length]}
function likne(t,L){
  const navn=L.filter(x=>/^[A-Z]/.test(x)).map(x=>[x,enkel(x)]).filter(x=>x[1].length>=8&&/^[a-z]+$/.test(x[1])),O=t.split(' '),tatt=O.map(()=>false),K=[];
  for(let i=0;i<O.length;i++)for(let n=1;n<=3&&i+n<=O.length;n++){if(n>1&&/[.,!?;]$/.test(O[i+n-2]))break;const a=enkel(O.slice(i,i+n).join(''));if(a.length>=6)for(const[x,b]of navn){if(Math.abs(a.length-b.length)>b.length/4)continue;const lik=a.startsWith(b)?a===b?1:0:1-avstand(a,b)/Math.max(a.length,b.length);if(lik>=(n>x.split(' ').length?.85:.75))K.push([lik,i,n,x])}}
  for(const[lik,i,n,x]of K.sort((a,b)=>b[0]-a[0]||a[2]-b[2])){if(tatt.slice(i,i+n).some(Boolean))continue;for(let k=i;k<i+n;k++)tatt[k]=true;if(lik===1&&n===x.split(' ').length)continue;const f=/^[^\p{L}\d]*/u.exec(O[i])[0],e=/[^\p{L}\d]*$/u.exec(O[i+n-1])[0];O[i]=f+x+e;for(let k=i+1;k<i+n;k++)O[k]=''}
  return O.filter(Boolean).join(' ');
}
// Modellen ser på 30 sekunder om gangen. Er lyden lengre, faller ordene der vinduene møtes ut, av og til en hel setning (målt på norsk tale 2.1.2027). Derfor deles den der det er stillest, 18 til 28 sekunder ut, og hver del skrives for seg.
const DELMAKS=28*32000,DELMIN=18*32000,STEG=640;
function bitene(b){
  const R=[];let a=44;while(b.length-a>DELMAKS){
    const S=[];for(let i=a+DELMIN;i+STEG<=a+DELMAKS;i+=STEG){let n=0;for(let j=i;j<i+STEG;j+=4)n+=Math.abs(b.readInt16LE(j));S.push(n)}
    // Stillest over en tredels sekund, så et kort hull midt i et ord ikke regnes som en pause.
    let best=0,lavest=1/0;for(let i=0;i+16<=S.length;i++){let n=0;for(let j=i;j<i+16;j++)n+=S[j];if(n<lavest){lavest=n;best=i}}
    const k=a+DELMIN+(best+8)*STEG;R.push(b.subarray(a,k));a=k}
  R.push(b.subarray(a));return R.length===1?[b]:R.map(d=>{const h=Buffer.from(b.subarray(0,44));h.writeUInt32LE(d.length+36,4);h.writeUInt32LE(d.length,40);return Buffer.concat([h,d])});
}
Object.assign(module.exports,{bitene,rens,likne,DELER,NORDLYD,KOMMANDO,FAG,utgave});
