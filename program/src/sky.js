// Skylagring: klipp og økter med stjerne kopieres til brukerens eget, private område hos Backblaze B2. Går som en jobb i køen i jobber.js, så aldri mens et spill er åpent.
// Fasiten på hva som ligger der, er listen fra Backblaze selv. Hver fil har id-en til opptaket med seg, så en ny PC ikke laster opp det samme en gang til.
// Taket er hardt: en fil som ikke får plass, lastes ikke opp, og det som er halvveis, teller med. Ingenting slettes på PC-en herfra, og i skyen bare det brukeren selv ber om.
// Ligger et opptak bare i skyen, kan det hentes tilbake. Det lastes ned i deler til en egen fil, og legges på plass først når alt er kommet. Kopien i skyen blir liggende.
// Beskrivelsen av tjenesten: backblaze.com/apidocs (b2_authorize_account, b2_start_large_file, b2_upload_part, b2_list_file_versions, b2_download_file_by_id).
module.exports=d=>{
  const{fs,path,DIR,crypto,laas,opptak}=d,P=fs.promises,NOKKEL=path.join(DIR,'sky.bin'),FIL=path.join(DIR,'opptak','sky.json'),logg=t=>opptak.logg('cloud: '+t),DEL=d.del||2e7,DOGN=864e5,GB=1e9;
  // opp={'id|f' eller 'id|k': [filnavn, fileId, byte]}, halv={samme nøkkel: {id, navn, b, mt, sha: [én per del som er kommet fram], del}}. andre er byte i bøtta som ikke er fra MAYA.
  let D={bok:'',bid:'',tak:10,kam:false,opp:{},halv:{},andre:0,lest:0,feil:'',neste:0,forsok:0,usikker:false,ned:{}},okt=null,gang=0,vent=[],full=0,naa=null;
  // Det brukeren endrer mens noe lastes opp, gjelder med en gang: frakobling, kameraet, stjernen og taket. naa={k: nøkkelen i opp, c: bryteren}.
  const bryt=vil=>{if(naa&&vil(naa.k))naa.c.abort()};
  // D.ned={id: {f: målet på PC-en, k: målet for kameraet, sk: [fileId for hver]}} er det brukeren har bedt om å få tilbake. nedP er prosenten, og nedF hvorfor det stoppet. Filene heter .part til alt er kommet.
  const nedP={},nedF={};
  let lest=false;
  const lesValg=()=>{
    if(lest)return;
    let t;
    for(let i=0;;i++)try{t=fs.readFileSync(FIL,'utf8');break}catch(e){
      if(e.code==='ENOENT'){lest=true;return}
      if(i>=5||!['EBUSY','EPERM','EACCES'].includes(e.code))throw e;
      Atomics.wait(new Int32Array(new SharedArrayBuffer(4)),0,0,40)
    }
    brukValg(t)
  };
  const brukValg=t=>{
    if(lest)return;
    let x;try{x=JSON.parse(t)}catch{}
    if(!x||typeof x!=='object'||Array.isArray(x))fs.copyFileSync(FIL,FIL+'.skadet');
    else D={...D,...x,opp:x.opp||{},halv:x.halv||{},ned:x.ned||{}};
    if(D.feil==='nett')D.neste=0; // Etter en omstart prøves nettet igjen med en gang.
    lest=true;
    if(RETTES.includes(D.feil))D.neste=0
  };
  // Feil brukeren retter hos Backblaze. MAYA spør igjen ved start og høyst hver time, og da logges det inn på nytt og bøtta sjekkes før noe sendes.
  const RETTES=['aapen','lov','bok'];
  const lagre=()=>{try{fs.mkdirSync(path.dirname(FIL),{recursive:true});fs.writeFileSync(FIL+'.tmp',JSON.stringify(D));fs.renameSync(FIL+'.tmp',FIL)}catch(e){logg('sky.json: '+e.message)}};
  const har=()=>fs.existsSync(NOKKEL),feil=k=>Object.assign(Error('SKY: '+k),{sky:k}),iVente=(t,maks)=>{const n=t-Date.now();return n>0&&n<=maks};
  // Det som er halvveis, betaler man også for. Det regnes med til det er ferdig eller avbrutt.
  const halvt=h=>Math.min(h.b,h.sha.length*h.del),brukt=()=>D.andre+Object.values(D.opp).reduce((a,x)=>a+x[2],0)+Object.values(D.halv).reduce((a,h)=>a+halvt(h),0);
  const status=()=>JSON.stringify({har:har(),bok:D.bok,brukt:brukt(),antall:new Set(Object.keys(D.opp).map(k=>k.split('|')[0])).size,tak:D.tak,venter:vent.length+full,full:full>0&&!vent.length,kam:!!D.kam,feil:D.feil,ids:[...new Set(Object.keys(D.opp).map(k=>k.split('|')[0]))],ub:Object.fromEntries((opptak.skyen?.alle()||[]).map(x=>[x.id,nedB(x.id)])),ned:Object.fromEntries(Object.keys(D.ned).filter(id=>!D.ned[id].stopp).map(id=>[id,Math.floor(nedP[id]??-1)])),nedfeil:nedF});
  const nedB=id=>(D.opp[id+'|f']?.[2]||0)+(D.opp[id+'|k']?.[2]||0);
  let sagt='',sagtI='';const si=()=>{const t=status();if(t!==sagt){sagt=t;d.si?.(t)}const i=Object.keys(D.opp).filter(k=>k.endsWith('|f')).sort().join();if(i!==sagtI){sagtI=i;opptak.skyen?.nytt()}};
  /* ---------- Samtalen med Backblaze ---------- */
  const gyldig=t=>{const x=JSON.parse(t);return Array.isArray(x)&&x.length===2&&x.every(s=>/^[A-Za-z0-9/+=_-]{8,120}$/.test(s))};
  // Bare tjenesten selv får se nøkkelen eller filene, uansett hvilken adresse svaret oppgir. Filene sendes til pod-….backblaze.com, alt annet til backblazeb2.com.
  const adresse=u=>{const x=new URL(u);if(x.protocol!=='https:'||!/(^|\.)backblaze(b2)?\.com$/.test(x.hostname)){logg('an address outside Backblaze was refused');throw feil('nett')};return x.href};
  // Sendes med Node sin egen https. Electron sin fetch merker alt som en nettleser uten nettside (sec-fetch-mode: no-cors), og da svarer Backblaze 400 på alt unntatt innloggingen.
  // Node sin fetch gir opp når svaret ikke er kommet etter fem minutter, også mens filen fortsatt sendes, så på en treg linje kom en stor del aldri fram. Her er det bare stillhet som teller: så lenge noe går ut eller kommer inn, ventes det.
  const fetch=d.fetch||((u,{method,headers,body,signal})=>new Promise((ja,nei)=>{const til=new URL(d.til?d.til(u):u),B=body===undefined?null:Buffer.from(body),STILLE=d.stille||6e5;let ur=0;
    const q=require(til.protocol==='http:'?'http':'https').request(til,{method,signal,agent:false,headers:{'user-agent':d.navn||'MAYA',...headers,...(B?{'content-length':B.length}:{})}}),liv=()=>{clearTimeout(ur);ur=setTimeout(()=>q.destroy(Error('ETIMEDOUT')),STILLE)},feilet=e=>{clearTimeout(ur);nei(e)};liv();q.on('error',feilet);
    q.on('response',r=>{const D=[];let n=0;r.on('error',feilet);r.on('data',b=>{liv();D.push(b);if((n+=b.length)>4e7)q.destroy(Error('EFBIG'))});r.on('end',()=>{clearTimeout(ur);ja({ok:r.statusCode>=200&&r.statusCode<300,status:r.statusCode,hode:n=>r.headers[n],kropp:async()=>Buffer.concat(D),json:async()=>JSON.parse(Buffer.concat(D).toString('utf8'))})})});
    let i=0;const mer=()=>{while(B&&i<B.length){const b=B.subarray(i,i+=65536);liv();if(!q.write(b)&&i<B.length)return q.once('drain',mer)}q.end()};mer()}));
  async function hent(u,o,stopp,ms=6e4,raa=false){
    let r;try{r=await fetch(adresse(u),{method:'POST',...o,signal:stopp?AbortSignal.any([stopp,AbortSignal.timeout(ms)]):AbortSignal.timeout(ms)})}catch(e){if(stopp?.aborted)throw Error('STOPPET');if(!e.sky)logg(`no answer: ${String(e.code||e.name||'').replace(/[^\w-]/g,'').slice(0,40)}`);throw e.sky?e:feil('nett')}
    if(raa&&r.ok)return r;let j={};try{j=await r.json()}catch{if(r.ok)throw feil('nett')}if(r.ok)return j;
    const k=String(j?.code||'');// Forklaringen fra tjenesten tas med uten ord med tall i, for de kan være fra nøkkelen eller bøtta.
    logg(`answer ${r.status} ${k.replace(/[^\w-]/g,'').slice(0,40)}${typeof j?.message==='string'&&j.message?': '+j.message.replace(/[^\s]*\d[^\s]*/g,'#').replace(/[^\w\s#=.,-]/g,'').slice(0,120):''}`);
    throw Object.assign(/cap_exceeded/.test(k)?feil('tak'):r.status===401&&/unauthorized/.test(k)||r.status===403?feil('lov'):r.status===401?feil('utlopt'):feil('nett'),{status:r.status,kode:k})}
  async function logginn(n,stopp){
    let j;try{j=await hent('https://api.backblazeb2.com/b2api/v4/b2_authorize_account',{method:'GET',headers:{authorization:'Basic '+Buffer.from(n.join(':')).toString('base64')}},stopp)}catch(e){throw e.status===401||e.status===400?feil('nokkel'):e}
    const a=j.apiInfo?.storageApi,B=a?.allowed?.buckets,L=a?.allowed?.capabilities||[];if(!a?.apiUrl||!j.authorizationToken)throw feil('nett');
    if(!Array.isArray(B)||B.length!==1||!B[0]?.id)throw feil('bok');if(!['listBuckets','listFiles','writeFiles'].every(x=>L.includes(x)))throw feil('lov');
    return{t:Date.now(),api:a.apiUrl,tegn:j.authorizationToken,konto:j.accountId,bid:B[0].id,slett:L.includes('deleteFiles'),hent:L.includes('readFiles'),ned:a.downloadUrl||a.apiUrl}}
  async function inne(stopp){if(okt&&Math.abs(Date.now()-okt.t)<72e6)return okt;const g=gang,t=await laas.les(NOKKEL,gyldig);if(!t)throw feil('laast');const o=await logginn(JSON.parse(t),stopp);if(g!==gang)throw Error('STOPPET');return okt=o}
  // Går innloggingen ut midt i, logges det inn én gang til.
  async function kall(navn,kropp,stopp){for(let i=0;;i++){const o=await inne(stopp);try{return await hent(`${o.api}/b2api/v4/${navn}`,{headers:{authorization:o.tegn,'content-type':'application/json'},body:JSON.stringify(kropp(o))},stopp)}catch(e){if(e.sky!=='utlopt'||i)throw e.sky==='utlopt'?feil('nokkel'):e;okt=null}}}
  const privat=async stopp=>{const b=(await kall('b2_list_buckets',o=>({accountId:o.konto,bucketId:o.bid}),stopp)).buckets?.[0];if(!b)throw feil('bok');if(b.bucketType!=='allPrivate')throw feil('aapen');return b};
  // Alt som ligger i bøtta, også eldre utgaver av en fil, for alt teller mot taket.
  async function les(stopp){
    const b=await privat(stopp),opp={},g=gang;let andre=0,fra={};
    for(let i=0;i<500;i++){const r=await kall('b2_list_file_versions',o=>({bucketId:o.bid,maxFileCount:1000,...fra}),stopp);
      for(const f of r.files||[]){const n=+f.contentLength||0,k=f.fileInfo?.maya;if(f.action==='upload'&&/^[a-z0-9]{4,40}\|[fk]$/.test(k||'')&&!opp[k])opp[k]=[f.fileName,f.fileId,n];else andre+=n}
      if(!r.nextFileName)break;fra={startFileName:r.nextFileName,startFileId:r.nextFileId}}
    // Halve filer fra MAYA som ingen lenger fortsetter på, tar plass uten å være til noe.
    const K=new Set(Object.values(D.halv).map(h=>h.id)),u=await kall('b2_list_unfinished_large_files',o=>({bucketId:o.bid,maxFileCount:100}),stopp);for(const f of u.files||[])if(f.fileInfo?.maya&&!K.has(f.fileId))await avbryt(f.fileId,stopp);
    for(const k in D.halv)if(opp[k]){await avbryt(D.halv[k].id,stopp);delete D.halv[k]}
    if(g!==gang)throw Error('STOPPET');Object.assign(D,{opp,andre,usikker:false,lest:Date.now(),bok:b.bucketName||D.bok,bid:b.bucketId||D.bid});lagre();opptak.skyen?.lest?.();si()}
  const avbryt=(id,stopp)=>kall('b2_cancel_large_file',()=>({fileId:id}),stopp).then(()=>true,e=>{if(e.message==='STOPPET'||e.sky==='nett'&&!e.status)throw e;return false});
  /* ---------- Hva som skal opp ---------- */
  // Klipp med stjerne først, så resten av klippene, så øktene med stjerne. De nyeste først i hver gruppe.
  const rang=x=>x.type==='klipp'?x.hold?0:1:2,skal=x=>x.type==='klipp'||x.type==='okt'&&x.hold,filer=x=>[['f',x.f],...(D.kam&&x.k?[['k',x.k]]:[])];
  async function finn(){
    // Jobbkøen tar nye forsøk ved lås. Ikke erstatt et nyere valg fra siden.
    if(!lest){
      let t;try{t=await P.readFile(FIL,'utf8')}catch(e){if(e.code!=='ENOENT')throw e;lest=true}
      if(d.spiller?.())return[];
      brukValg(t)
    }
    vent=[];full=0;if(!har()){return[]}
    const ned=Object.keys(D.ned).filter(id=>!D.ned[id].stopp&&opptak.skyen?.finn(id)).map(id=>{const x=opptak.skyen.finn(id);return{for:id,v:2,vis:{n:x.n,s:x.s,ned:1},foran:true}});if(ned.length)return ned;
    if(['nokkel','laast'].includes(D.feil)||iVente(D.neste,216e5)){for(const x of opptak.liste())if(skal(x)&&filer(x).some(([k])=>!D.opp[x.id+'|'+k]))full++;const n=full;full=0;vent.length=0;vent=Array(n);si();return[]}
    const L=opptak.liste(),finnes=new Set(L.filter(skal).map(x=>x.id)),ut=[];let ledig=D.tak*GB*.99-brukt();
    for(const x of L.filter(skal).sort((a,b)=>rang(a)-rang(b)||b.s-a.s)){let b=0,mangler=false,borte=false;for(const[k,f]of filer(x)){const n=x.id+'|'+k;if(D.opp[n])continue;let s;try{s=await P.stat(f)}catch{borte=true}if(d.spiller?.())return[];if(borte)break;mangler=true;b+=s.size-(D.halv[n]?halvt(D.halv[n]):0)}
      if(borte||!mangler)continue;if(b>ledig){full++;continue}ledig-=b;ut.push({for:x.id,v:1,vis:{n:x.n,s:x.s},foran:true})}
    // Noe som var halvveis, og som er slettet eller har mistet stjernen, skal ikke fortsette.
    const rydd=Object.keys(D.halv).filter(k=>!finnes.has(k.split('|')[0])||k.endsWith('|k')&&!D.kam);
    vent=ut;si();if(!ut.length&&(rydd.length||RETTES.includes(D.feil)||Math.abs(Date.now()-D.lest)>30*DOGN))return[{for:'sky',v:1,vis:{n:'',s:0},omigjen:.5}];return ut}
  // En feil som går over av seg selv, skal ikke brukes opp av de tre forsøkene i køen. Da ventes det lenger og lenger, høyst seks timer.
  const kjor=async(j,{stopp:ytre,pst})=>{if(j.v===2)return hentNed(j.for,ytre,pst);const g=gang,c=new AbortController,stopp=AbortSignal.any([ytre,c.signal]);naa={k:'',c};try{const igjen=RETTES.includes(D.feil);if(igjen)okt=null;
      for(const k of Object.keys(D.halv)){const x=opptak.liste().find(x=>x.id===k.split('|')[0]);if(!x||!skal(x)||k.endsWith('|k')&&!D.kam){await avbryt(D.halv[k].id,stopp);delete D.halv[k];lagre()}}
      if(!D.lest||Math.abs(Date.now()-D.lest)>DOGN||D.usikker||igjen||j.for==='sky')await les(stopp);
      const x=opptak.liste().find(x=>x.id===j.for);if(x&&skal(x)){const F=filer(x).filter(([k])=>!D.opp[x.id+'|'+k]);for(const[i,[k,f]]of F.entries()){naa.k=x.id+'|'+k;await last(x,k,f,stopp,p=>pst((i+p)/F.length*100))}naa.k=''}
      if(D.feil||D.forsok){D.feil='';D.neste=D.forsok=0;lagre()}}
    catch(e){if(!ytre.aborted&&(c.signal.aborted||g!==gang))return; // Køen regner ut på nytt hva som skal opp.
      if(ytre.aborted||e.message==='STOPPET')throw Error('STOPPET');if(!e.sky)throw e;D.feil=e.sky==='utlopt'?'nett':e.sky;D.forsok++;D.neste=Date.now()+(D.feil==='tak'?216e5:Math.min(RETTES.includes(D.feil)?36e5:216e5,3e5*2**Math.min(D.forsok-1,7)));lagre();logg(`waits, ${{tak:'the limit is reached',nett:'no connection',nokkel:'the key',bok:'the bucket',lov:'not allowed by the key',svar:'an unexpected answer',laast:'the key can’t be opened',aapen:'the bucket is public'}[D.feil]||D.feil}`)}finally{naa=null;si()}};
  /* ---------- Én fil ---------- */
  const navnFor=(x,f)=>`${x.n.replace(/[\\/:*?"<>|\x00-\x1f\x7f]/g,'').trim().slice(0,80)||'Game'}/${path.basename(f.replace(/\\/g,'/')).replace(/[\x00-\x1f\x7f]/g,'')}`,sha=b=>crypto.createHash('sha1').update(b).digest('hex');
  // Adressen for opplasting gjelder til den feiler. Da hentes en ny, slik Backblaze ber om, høyst fem ganger.
  async function send(ny,b,hoder,stopp,fra){let feilen;for(let i=0;i<5;i++){let a=fra?.a;try{a=a||await ny();if(fra){fra.a=a;fra.n=i}return await hent(a.uploadUrl,{headers:{authorization:a.authorizationToken,'content-type':'application/octet-stream',...hoder},body:b},stopp,36e5)}catch(e){if(fra)fra.a=null;if(!e.sky||!['nett','utlopt'].includes(e.sky)||e.status===400||fra?.en&&a&&!e.status)throw e;feilen=e;await new Promise(r=>setTimeout(r,(d.pause??1e3)*2**i));if(stopp.aborted)throw Error('STOPPET')}}throw feilen.sky==='utlopt'?feil('nett'):feilen}
  async function last(x,k,f,stopp,pst){
    const n=x.id+'|'+k,h=await P.open(f,'r');try{
      const s=await h.stat(),navn=navnFor(x,f);if(!s.size)throw Error('EINVAL: empty');
      let H=D.halv[n];if(H&&(H.b!==s.size||H.mt!==Math.round(s.mtimeMs)||H.navn!==navn)){await avbryt(H.id,stopp);delete D.halv[n];lagre();H=null}
      const plass=()=>brukt()-(H?halvt(H):0)+s.size<=D.tak*GB;if(!plass())return; // Taket er senket imens. Neste runde regner på nytt.
      const sjekk=()=>{const y=opptak.liste().find(y=>y.id===x.id);if(!y||!skal(y)||k==='k'&&!D.kam||!plass())naa?.c.abort();if(stopp.aborted)throw Error('STOPPET')};sjekk();
      const lesDel=async(fra,til)=>{const b=Buffer.allocUnsafe(til-fra);let i=0;while(i<b.length){const{bytesRead:r}=await h.read(b,i,b.length-i,fra+i);if(!r)throw Error('EINVAL: the file changed');i+=r}return b};
      if(s.size<=DEL){const b=await lesDel(0,s.size),en={en:true};usikker();const r=await send(()=>kall('b2_get_upload_url',o=>({bucketId:o.bid}),stopp),b,{'x-bz-file-name':navn.split('/').map(encodeURIComponent).join('/'),'content-type':'video/mp4','x-bz-content-sha1':sha(b),'x-bz-info-maya':encodeURIComponent(n)},stopp,en);return ferdig(n,r,navn,s.size,en.n>0)}
      if(!H){const r=await kall('b2_start_large_file',o=>({bucketId:o.bid,fileName:navn,contentType:'video/mp4',fileInfo:{maya:n}}),stopp);H=D.halv[n]={id:r.fileId,navn,b:s.size,mt:Math.round(s.mtimeMs),sha:[],del:DEL};lagre()}
      const antall=Math.ceil(s.size/H.del),url={};
      try{while(H.sha.length<antall){sjekk();const i=H.sha.length,b=await lesDel(i*H.del,Math.min(s.size,(i+1)*H.del)),q=sha(b);if(stopp.aborted)throw Error('STOPPET');await send(()=>kall('b2_get_upload_part_url',()=>({fileId:H.id}),stopp),b,{'x-bz-part-number':String(i+1),'x-bz-content-sha1':q},stopp,url);H.sha.push(q);lagre();pst(H.sha.length/antall);si()}
        const efter=await h.stat();if(efter.size!==s.size||Math.round(efter.mtimeMs)!==H.mt)throw Error('EINVAL: the file changed');sjekk();usikker();
        ferdig(n,await kall('b2_finish_large_file',()=>({fileId:H.id,partSha1Array:H.sha}),stopp),navn,s.size)}
      catch(e){if(e.status===400||e.status===404||/^EINVAL/.test(e.message)){/* Den halve filen finnes ikke lenger der, eller klippet er endret. Begynn på nytt neste gang. */delete D.halv[n];lagre()}throw e}
    }finally{await h.close()}}
  /* ---------- Tilbake til PC-en ---------- */
  const DELV=f=>f+'.part',bortDel=async N=>{for(const f of[N?.f,N?.k])if(f)await P.rm(DELV(f),{force:true,maxRetries:3}).catch(e=>logg('part: '+e.message))};
  async function bit(fid,fra,til,stopp){
    for(let i=0,ny=false;;i++){const o=await inne(stopp);if(!o.hent)throw feil('lesing');
      try{const r=await hent(`${o.ned}/b2api/v4/b2_download_file_by_id?fileId=${encodeURIComponent(fid)}`,{method:'GET',headers:{authorization:o.tegn,range:`bytes=${fra}-${til-1}`}},stopp,36e5,true),b=await r.kropp().catch(()=>{throw feil('nett')});
        if(b.length!==til-fra)throw feil('nett');const s=r.hode('x-bz-content-sha1');if(r.status===200&&fra===0&&/^[0-9a-f]{40}$/.test(s||'')&&sha(b)!==s)throw feil('nett');return b}
      catch(e){if(stopp.aborted)throw Error('STOPPET');if(e.sky==='utlopt'&&!ny){ny=true;okt=null;continue}if(e.status===404)throw feil('borte');if(e.sky==='lov')throw feil('lesing');if(e.sky!=='nett'||i>=4)throw e.sky==='utlopt'?feil('nokkel'):e;
        await new Promise(r=>setTimeout(r,(d.pause??1e3)*2**i));if(stopp.aborted)throw Error('STOPPET')}}}
  async function hentNed(id,ytre,pst){
    const N=D.ned[id],c=new AbortController,stopp=AbortSignal.any([ytre,c.signal]);if(!N||N.stopp||!opptak.skyen.finn(id))return;naa={k:id+'|ned',c};delete nedF[id];
    try{const K=['k','f'].filter(k=>N[k]&&D.opp[id+'|'+k]),alt=K.reduce((a,k)=>a+D.opp[id+'|'+k][2],0);let inn=0;if(!K.includes('f'))throw feil('borte');let med=K.includes('k');
      for(const k of K)try{const[,fid,b]=D.opp[id+'|'+k],f=N[k];await P.mkdir(path.dirname(f),{recursive:true});N.sk??={};if(N.sk[k]!==fid){await P.rm(DELV(f),{force:true});N.sk[k]=fid;lagre()}
        /* Er resten lengre enn filen, begynner vi på nytt. Den slettes før den åpnes, for Windows lar ingen forkorte en fil som er åpnet for å legge til. */if((await P.stat(DELV(f)).catch(()=>null))?.size>b)await P.rm(DELV(f),{force:true,maxRetries:3});
        const h=await P.open(DELV(f),'a');try{let n=(await h.stat()).size;
          while(n<b){nedP[id]=(inn+n)/alt*100;pst(nedP[id]);si();const til=Math.min(b,n+DEL),B=await bit(fid,n,til,stopp);if(stopp.aborted)throw Error('STOPPET');await h.appendFile(B);n=til}await h.sync()}finally{await h.close()}
        if((await P.stat(DELV(f))).size!==b)throw feil('nett');inn+=b}
      // Mangler bare kameraet der, hentes spillet uten det.
      catch(e){if(k!=='k'||e.sky!=='borte'||stopp.aborted)throw e;await bortDel({k:N.k});delete D.opp[id+'|k'];delete N.k;med=false;D.usikker=true;lagre();logg(`no camera file for ${id}`)}
      nedP[id]=100;si();if(stopp.aborted)throw Error('STOPPET');
      // Kameraet først. Filen med spillet er den som setter raden tilbake.
      // Navnet sjekkes på nytt, så noe som er lagt der imens, aldri skrives over.
      const T=await opptak.skyen.maal(id);if(!T)throw feil('borte');for(const k of K)if(k==='f'||med)await P.rename(DELV(N[k]),T[k]);try{await opptak.skyen.tilbake(id,T.f,med?T.k:'')}catch(e){/* Uten rad i Clips skal filen ikke bli liggende heller. */for(const k of K)await P.rename(T[k],DELV(N[k])).catch(()=>{});throw e}delete D.ned[id];lagre();logg(`fetched ${id}, ${(alt/1e6).toFixed(0)} MB`)}
    catch(e){if(ytre.aborted&&!c.signal.aborted)throw Error('STOPPET');if(c.signal.aborted||e.message==='STOPPET')return;
      const k=e.sky||(e.code==='ENOSPC'?'plass':'fil');logg(`couldn’t fetch ${id}: ${e.sky||e.code||e.message}`);nedF[id]=k==='utlopt'?'nett':k;/* Det som er kommet, blir liggende, så neste forsøk fortsetter der. */if(k==='plass'||k==='borte'||k==='fil'){delete D.ned[id];await bortDel(N)}else N.stopp=1;if(k==='borte'){delete D.opp[id+'|f'];D.usikker=true}lagre()}
    finally{naa=null;delete nedP[id];si()}}
  // '<id>' henter, '<id>|0' avbryter. Plassen sjekkes før noe lastes ned, med litt luft så disken ikke blir full.
  const hentTil=async t=>{lesValg();const[id,av]=t.split('|');
    if(av==='0'){const N=D.ned[id];if(N){delete D.ned[id];bryt(k=>k===id+'|ned');lagre();si();setTimeout(()=>{if(!D.ned[id])bortDel(N)},d.pause??1e3).unref?.()}return true}
    if(!har())throw feil('nokkel');if(!opptak.skyen.finn(id)||!D.opp[id+'|f'])throw feil('borte');if(D.ned[id]&&!D.ned[id].stopp)return true;if(D.ned[id]){delete D.ned[id].stopp;delete nedF[id];lagre();si();d.runde?.();return true}const M=await opptak.skyen.maal(id);if(M.ledig<nedB(id)+(d.luft??5e8))throw feil('plass');
    D.ned[id]={f:M.f,...(D.opp[id+'|k']&&M.k?{k:M.k}:{})};delete nedF[id];lagre();si();d.runde?.();return true};
  // Kommer ikke svaret fram, kan filen likevel ligge der. Da hentes listen først neste gang, så den ikke lastes opp én gang til og går over taket.
  const usikker=()=>{D.usikker=true;lagre()};
  // Først når Backblaze svarer med samme størrelse, regnes filen som kopiert.
  const ferdig=(n,r,navn,b,flere=false)=>{if(!r.fileId||+r.contentLength!==b)throw feil('nett');delete D.halv[n];D.opp[n]=[navn,r.fileId,b];D.usikker=flere;lagre();logg(`copied ${n.split('|')[0]}, ${(b/1e6).toFixed(0)} MB`);si()};
  /* ---------- Fra Settings og Clips ---------- */
  const settNokkel=async t=>{lesValg();
    if(!t){gang++;bryt(()=>true);const G=Object.values(D.ned);if(G.length)setTimeout(()=>G.forEach(bortDel),d.pause??1e3).unref?.();okt=null;laas.slett(NOKKEL);D={...D,bok:'',bid:'',opp:{},halv:{},ned:{},andre:0,lest:0,feil:'',neste:0,forsok:0};lagre();vent=[];full=0;si();d.runde?.();return true}
    let n;try{n=JSON.parse(t)}catch{}if(!Array.isArray(n)||!n.every(s=>typeof s==='string')||!gyldig(JSON.stringify(n)))throw feil('form');if(!await laas.kan())throw feil('kryptering');
    const o=await logginn(n),g=++gang;bryt(()=>true);const gml=okt;okt=o;let b;try{b=await privat()}catch(e){okt=gml;/* Nøkkelen er godtatt, og nettet virker. */throw e.sky==='nett'&&e.status?feil('svar'):e}if(g!==gang)throw feil('nett');
    if(!await laas.lagre(NOKKEL,JSON.stringify(n)))throw feil('nett');if(D.bid!==o.bid)Object.assign(D,{opp:{},halv:{},andre:0});Object.assign(D,{bok:b.bucketName,bid:o.bid,lest:0,feil:'',neste:0,forsok:0});lagre();
    await les().catch(e=>logg('list: '+e.message));d.runde?.();return true};
  // Sletter kopien i skyen. Bare når brukeren har valgt det for akkurat disse.
  const slett=async t=>{lesValg();for(const id of t.split(',')){if(D.ned[id])await hentTil(id+'|0');/* Kameraet først. Raden følger filen med spillet, så stopper det midt i, kan resten fortsatt slettes herfra. */for(const k of[id+'|k',id+'|f']){const H=D.halv[k],x=D.opp[k];if(H){await avbryt(H.id);delete D.halv[k];lagre()}if(x){await kall('b2_delete_file_version',()=>({fileName:x[0],fileId:x[1]})).catch(e=>{if(e.kode!=='file_not_present')throw e});delete D.opp[k];lagre()}}await opptak.skyen?.slettet(id);delete nedF[id]}si();d.runde?.();return true};
  const valg=t=>{lesValg();const o=JSON.parse(t);if(o.tak!==undefined){if(!(o.tak>=1&&o.tak<=1e5))throw Error('EINVAL: space');D.tak=Math.round(o.tak)}if(o.kam!==undefined){D.kam=o.kam===true;if(!D.kam)bryt(k=>k.endsWith('|k'))}if(D.feil==='tak'){D.feil='';D.neste=0}if(o.igjen===true)D.neste=0;lagre();si();d.runde?.();return true};
  opptak.skyen?.koble(id=>{lesValg();return!!D.opp[id+'|f']});
  return{LES:{'sky:':()=>{lesValg();return status()}},SKRIV:{'skynokkel:':settNokkel,'skyvalg:':valg,'skyslett:':slett,'skyhent:':hentTil},jobb:{navn:'sky',foran:true,finn,kjor:(...a)=>{lesValg();return kjor(...a)}}};
};
