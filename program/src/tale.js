// Tale til tekst: gjør det du sier i mikrofonen, om til tekst på denne PC-en. Lyden sendes aldri ut på nettet og lagres aldri på disken.
// Gjenkjenningen er whisper.cpp (MIT) med NB-Whisper fra Nasjonalbiblioteket (Apache 2.0), som er trent på norsk. Engelske ord midt i går greit, men hele setninger på engelsk oversetter den, så språket kan ikke velges. Alt hentes én gang, når du har sagt ja, og brukes bare når innholdet er akkurat det som er prøvd.
// Programmet startes når du er ferdig med å snakke. Lyden går rett inn i det, og det avslutter når det har svart, så ingenting ligger i minnet ellers.
const DELER=[
  {f:'motor.zip',b:7982101,sha:'7d8be46ecd31828e1eb7a2ecdd0d6b314feafd82163038ab6092594b0a063539',url:'https://github.com/ggml-org/whisper.cpp/releases/download/v1.9.1/whisper-bin-x64.zip'},
  {f:'stille.bin',b:885098,sha:'2aa269b785eeb53a82983a20501ddf7c1d9c48e33ab63a41391ac6c9f7fb6987',url:'https://raw.githubusercontent.com/ggml-org/whisper.cpp/v1.9.1/models/for-tests-silero-v6.2.0-ggml.bin'},
  {f:'norsk.bin',b:1081140203,sha:'feb5951ae694a62cfeb81fb501f6cfa8cc50d96bcddb1e4e8215f7006bac23a2',url:'https://huggingface.co/NbAiLab/nb-whisper-large/resolve/8c6249fdeeb4dcd05e5735a4c39640607eb6e4ac/ggml-model-q5_0.bin'}];
const MAKSLYD=2e7; // litt over ti minutter i 16 kHz mono
module.exports=d=>{
  const{fs,path,spawn,DIR,win32}=d,P=fs.promises,deler=d.deler||DELER,ROT=path.join(DIR,'tale'),MERKE=path.join(ROT,'klar.json'),UTGAVE=deler.map(x=>x.sha.slice(0,12)).join('-'),alt=deler.reduce((a,x)=>a+x.b,0);
  let henter=null,pst=0,feil='',S=null,avbrutt=null;
  const klar=()=>{try{return JSON.parse(fs.readFileSync(MERKE,'utf8')).u===UTGAVE}catch{return false}};
  const status=()=>JSON.stringify({st:henter?'henter':klar()?'klar':'mangler',pst,feil,mb:Math.round(alt/1e6)}),si=()=>d.si(status());
  const sum=f=>new Promise((r,j)=>{const h=d.crypto.createHash('sha256');fs.createReadStream(f).on('data',b=>h.update(b)).on('end',()=>r(h.digest('hex'))).on('error',j)});
  const pakkUt=f=>new Promise((r,j)=>{const c=d.pakkUt?d.pakkUt(f,ROT):spawn(path.join(process.env.SystemRoot||'C:\\Windows','System32','tar.exe'),['-xf',f,'-C',ROT,'--strip-components','1','Release/whisper-cli.exe','Release/whisper.dll','Release/ggml*.dll'],{windowsHide:true,stdio:'ignore'});c.on('error',j);c.on('close',k=>k?j(Error('PAKKE')):r())});
  function hent(){
    if(henter||klar())return status();feil='';pst=0;avbrutt=new AbortController;const stopp=avbrutt.signal;
    henter=(async()=>{await P.mkdir(ROT,{recursive:true});const s=await P.statfs(ROT);if(s.bavail*s.bsize<alt+1e9)throw Error('DISK');let har=0;
      for(const x of deler){const m=path.join(ROT,x.f),ny=m+'.ny';if(await sum(m).catch(()=>'')===x.sha){har+=x.b;continue}
        const r=await d.fetch(x.url,stopp);if(!r.ok||!r.body)throw Error('NETT '+r.status);const w=await P.open(ny,'w');
        try{for await(const b of r.body){if(stopp.aborted)throw Error('AVBRUTT');await w.write(b);har+=b.length;const p=Math.min(99,Math.floor(har/alt*100));if(p!==pst){pst=p;si()}}}finally{await w.close()}
        if(await sum(ny)!==x.sha){await P.rm(ny,{force:true});throw Error('SUM')}await P.rename(ny,m)}
      if(stopp.aborted)throw Error('AVBRUTT');await pakkUt(path.join(ROT,'motor.zip'));await P.writeFile(MERKE,JSON.stringify({u:UTGAVE}))})()
      .catch(e=>{feil=stopp.aborted?'':/^(DISK|SUM|PAKKE)/.test(e.message)?e.message:/ENOSPC/.test(e.code||'')?'DISK':'NETT';if(feil)console.error('tale',e)}).finally(()=>{henter=null;si()});
    si();return status();
  }
  const slett=async()=>{avbrutt?.abort();await henter;avbryt();for(let i=0;i<10;i++)try{await P.rm(ROT,{recursive:true,force:true});break}catch{await new Promise(r=>setTimeout(r,200))}feil='';si();return status()};
  const avbryt=()=>{const s=S;S=null;s?.p?.kill();return'ok'};
  // Navnene du bruker mye, gis med, så de blir skrevet riktig. Windows gir dem ikke videre med æ, ø og å, så bare rene navn blir med.
  const rene=t=>[...new Set([...FAG,...String(t).split('\n').map(x=>x.trim()).filter(x=>/^[\w .:'&+-]{2,40}$/.test(x)&&!x.startsWith('-'))])],ord=L=>{let ut='';for(const x of L)if(ut.length+x.length<400)ut+=(ut?', ':'')+x;return ut};
  function start(t){
    if(d.spiller())return'spill';if(!klar())return'mangler';avbryt();const L=rene(t);S={navn:ord(L),L,p:null};return'ok';
  }
  async function skriv(t){
    const s=S,b=Buffer.from(String(t),'base64');if(!s||s.p)return'{"st":"feil"}';if(b.length>MAKSLYD||b.toString('latin1',0,4)!=='RIFF'){avbryt();return'{"st":"feil"}'}
    // Modellen ser ellers alltid på 30 sekunder. For en kort melding holder det med litt mer enn halvparten, og da går det nesten dobbelt så fort.
    const kjerner=require('os').cpus().length,vindu=Math.min(1500,Math.max(768,Math.ceil((b.length/32000+2)*50/64)*64)),
    // Arbeidsmappen er der modellen ligger, så et brukernavn med æ, ø eller å i stien ikke er i veien. Uten -of skrives teksten til skjermen («CON») og ikke hit når lyden kommer rett inn. Ingen fil lages.
      A=['-m','norsk.bin','-l','no','-t',String(Math.max(2,Math.min(16,kjerner>>1))),'-ac',String(vindu),'-np','-nt','-sns','-of','ut','--vad','-vm','stille.bin',...(s.navn?['--prompt',s.navn+'.']:[]),'-f','-'],ut=[];let feil='';
    const p=s.p=spawn(d.exe||path.join(ROT,'whisper-cli.exe'),A,{cwd:ROT,windowsHide:true,stdio:['pipe','pipe','pipe']}),vakt=setTimeout(()=>p.kill(),18e4);p.stdin.on('error',()=>{});p.stdout.on('data',b=>ut.push(b));p.stderr.on('data',b=>feil=(feil+b).slice(-2000));
    const k=await new Promise(r=>{p.on('error',e=>{feil=e.message;r(-1)});p.on('close',r);p.stdin.end(b)});clearTimeout(vakt);if(S!==s)return'{"st":"avbrutt"}';S=null;
    if(k){console.error('tale',k,feil);return'{"st":"feil"}'}const tekst=likne(rens(Buffer.concat(ut).toString('utf8')),s.L);return JSON.stringify(tekst?{st:'ok',tekst}:{st:'tomt'});
  }
  return{LES:{'tale:':status},SKRIV:{'talehent:':hent,'taleslett:':slett,'talestopp:':()=>{avbrutt?.abort();return'ok'},'talestart:':start,'talelyd:':skriv,'taleavbryt:':avbryt},slutt:()=>{avbrutt?.abort();avbryt()}};
};
// Lyder som er beskrevet i klammer eller stjerner, er ikke noe du sa.
// Noen navn høres ut som vanlige ord. Her er det alltid programmene det er snakk om.
const NAVN=[[/(?<![\p{L}\d])(?:maia|maja|maya|my[- ]?app(?:en)?)(?![\p{L}\d])/giu,'MAYA'],[/(?<![\p{L}\d])(?:claude|klaude|clod|klod) (?:kode|code|kod)(?![\p{L}\d])/giu,'Claude Code'],[/(?<![\p{L}\d])(?:kodeks|cadex)(?![\p{L}\d])/giu,'Codex'],[/(?<![\p{L}\d])titch(?![\p{L}\d])/giu,'Twitch'],[/(?<![\p{L}\d])git ?hub(?![\p{L}\d])/giu,'GitHub']];
const rens=t=>NAVN.reduce((a,[r,n])=>a.replace(r,n),t.replace(/<\|[^|\n]{0,40}\|>|\[[^\]\n]{0,60}\]|\*[^*\n]{0,60}\*|♪/g,' ')).replace(/\s+/g,' ').trim();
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
Object.assign(module.exports,{rens,likne,DELER,FAG});
