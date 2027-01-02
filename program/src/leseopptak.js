// Jobben som leser tall fra ferdige opptak, med leser.js i en egen prosess. Funnene ligger i opptak/funn/<id>.json, ett per opptak: hvor i videoen, hvilket tall, og om det er sikkert.
// Klokkeslettet er da bildet ble tatt i spillet. Et opptak leses bare på nytt når oppskriftene er blitt bedre, og da byttes funnene ut, så ingenting telles to ganger.
const HENT=[{url:'https://files.pythonhosted.org/packages/95/6b/9867b4316ef83931a631470c9a79145a4f1206866085363b012b7bf58c75/rapidocr-3.10.1-py3-none-any.whl',b:27292350,sum:'2ee479ab844a802aaffb22b8dd3ae05b5a5f73094578cfdd533c16bf8431a31d',fra:'rapidocr/models/',ut:{'PP-OCRv6_det_small.onnx':'090f04abcd9d9a7498bc4ebf677e4cb9bdce1fe4197ddb7e529f1ef44e1ff94f','PP-OCRv6_rec_small.onnx':'6f327246b50388f3c176ae304bd95767ea6dc0c9ae92153ef8cbe210b3c14884'}},
  {url:'https://registry.npmjs.org/onnxruntime-web/-/onnxruntime-web-1.20.1.tgz',b:20439316,sum:'0a38facf0672dfaaeaf352e8a9f44533732b60b4af93b9dd507fe7c2d2be437b',fra:'package/dist/',ut:{'ort.wasm.min.js':'e66568724f8848e57cc2a56e4bea3a5b86ce3ff81b2da11eac8ed7ab02b27bd4','ort-wasm-simd-threaded.mjs':'745eb7c0ce6f18a6aa521971b2877babc7ffb27eecb58ab3bc6e5ef4692672e8','ort-wasm-simd-threaded.wasm':'207d02be4591c156b0a98f024f3d58005b5b04c92274d759fb390338c63559ea'}}];
// Prosessen får koden sin på stdin, så ingen programfil fra MAYA ligger løst på disken.
const START="const L=require('readline').createInterface({input:process.stdin});let F=null,k=Promise.resolve();const si=o=>process.stdout.write(JSON.stringify(o)+'\\n');L.on('line',t=>{const o=JSON.parse(t);k=k.then(async()=>{if(!F){const m={exports:{}};new Function('module','require','process',o.kode['leser.js'])(m,require,process);F=await m.exports({ort:require(require('path').join(o.verk,'ort.wasm.min.js')),kode:o.kode,verk:o.verk,si,...(o.traader?{traader:o.traader}:{})});return}await F[o.gjor](o)}).catch(e=>{si({feil:String(e&&e.message||e).slice(0,300)});process.exit(1)})});L.on('close',()=>process.exit(0))";
module.exports=d=>{
  const{fs,path,DIR,spawn,crypto,opptak}=d,P=fs.promises,O=d.oppskrifter,ROT=path.join(DIR,'opptak'),VERK=d.leseverk||path.join(ROT,'leser'),FUNN=path.join(ROT,'funn'),PROVE=path.join(ROT,'prove'),PROVFIL=path.join(PROVE,'prove.json'),logg=opptak.logg;
  // ute er spillene det ikke skal leses fra, valgt i Settings. Det som alt er lest, står.
  let paa=false,ute=new Set,cache=null,verkOk=false;const erId=id=>/^[0-9a-z]{6,24}$/.test(id),fil=(id,del)=>path.join(FUNN,id+(del?'.del':'')+'.json');
  // Et antivirus kan holde på filen et øyeblikk, så det prøves noen ganger. Skrives helt ut på disken før den gamle byttes, så strømbrudd ikke gir en tom fil.
  // Ved jobbsøk håndterer køen låsen uten å stanse hovedtråden.
  let leter=false;
  const LAAST=['EBUSY','EPERM','EACCES'],iro=gjor=>{for(let i=0;;i++)try{return gjor()}catch(e){if(leter||i>4||!LAAST.includes(e.code))throw e;Atomics.wait(new Int32Array(new SharedArrayBuffer(4)),0,0,40)}};
  const les=f=>{
    let t;try{t=iro(()=>fs.readFileSync(f,'utf8'))}catch(e){if(e.code==='ENOENT')return null;throw e}
    try{return JSON.parse(t)}catch{fs.copyFileSync(f,f+'.skadet');return null}
  },skriv=(f,o)=>{fs.mkdirSync(path.dirname(f),{recursive:true});const h=fs.openSync(f+'.tmp','w');try{fs.writeSync(h,JSON.stringify(o));fs.fsyncSync(h)}finally{fs.closeSync(h)}iro(()=>fs.renameSync(f+'.tmp',f))};
  // En låst fil er ikke en tom fil. Bare en fullført runde kan gjenbrukes.
  let skadet=new Set;
  const skrivFunn=(id,o)=>{
    const f=fil(id);if(skadet.has(id)){fs.copyFileSync(f,f+'.skadet');skadet.delete(id)}
    skriv(f,o)
  };
  const funn=()=>{
    if(cache)return cache;
    const M=new Map,U=new Set;let N;
    try{N=iro(()=>fs.readdirSync(FUNN))}catch(e){if(e.code!=='ENOENT')throw e;N=[]}
    for(const n of N){
      const m=/^([0-9a-z]{6,24})\.json$/.exec(n);if(!m)continue;
      const t=iro(()=>fs.readFileSync(path.join(FUNN,n),'utf8'));
      let o;try{o=JSON.parse(t)}catch{}
      if(Array.isArray(o?.e)&&typeof o.n==='string'){O.enige(o.e,O.finnSpill(o.n)?.les||[]);M.set(m[1],o)}else U.add(m[1])
    }
    skadet=U;cache=M;return M
  };
  // Er et klipp en del av en økt som også er tatt opp, står alt i økten.
  const dekket=(x,A)=>x.type==='klipp'&&A.some(o=>o.type==='okt'&&o.n===x.n&&o.s<=x.s+1e3&&o.s+o.l*1e3>=x.s+x.l*1e3-1e3);
  const ugjort=()=>{if(!paa)return[];let L;try{L=opptak.liste()}catch{return[]}const A=[...L,...[...funn().values()]];return L.filter(x=>O.finnSpill(x.n)&&!x.ku&&!x.bi&&fs.existsSync(x.f)&&!funn().get(x.id)?.slettet&&!((funn().get(x.id)?.v||0)>=O.VERSJON)&&!dekket(x,A)).sort((a,b)=>b.s-a.s)};

  const sum=f=>new Promise((r,j)=>{const h=crypto.createHash('sha256');fs.createReadStream(f).on('data',b=>h.update(b)).on('end',()=>r(h.digest('hex'))).on('error',j)});
  const innen=(p,ms=d.stille||6e4)=>{let k;return Promise.race([p,new Promise((_,j)=>k=setTimeout(()=>j(Error('NETT stopped')),ms))]).finally(()=>clearTimeout(k))};
  // Verktøyet hentes én gang, fra faste adresser, og brukes bare når innholdet er akkurat det som er prøvd.
  // Flere jobber kan spørre samtidig. Bare én henter.
  let klarKo=Promise.resolve();const klar=stopp=>verkOk?Promise.resolve():klarKo=klarKo.catch(()=>{}).then(()=>klarNa(stopp));
  async function klarNa(stopp){
    if(verkOk)return;for(const H of HENT){let god=true;for(const[n,s]of Object.entries(H.ut))if(await sum(path.join(VERK,n)).catch(()=>'')!==s)god=false;if(god)continue;
      if(d.leseverk)throw Error('VERKTOY');logg('getting what is needed to read recordings');await P.mkdir(VERK,{recursive:true});const z=path.join(VERK,'ny.pakke');
      try{const r=await innen(d.fetch(H.url));if(!r.ok||!r.body)throw Error('NETT '+r.status);const w=await P.open(z,'w');let n=0;const L=(r.body[Symbol.asyncIterator]||r.body[Symbol.iterator]).call(r.body);try{for(let q;!(q=await innen(Promise.resolve(L.next()))).done;){const b=q.value;if(stopp.aborted)throw Error('AVBRUTT');n+=b.length;if(n>H.b)throw Error('SUM');await w.write(b)}}catch(e){Promise.resolve(L.return?.()).catch(()=>{});throw e}finally{await w.close()}/* Kom ikke alt, ble nettet borte, eller siden til et nett du må logge inn på svarte i stedet. */if(n<H.b)throw Error('NETT stopped');if(await sum(z)!==H.sum)throw Error('SUM');
        await new Promise((r,j)=>{const c=spawn(path.join(process.env.SystemRoot||'C:\\Windows','System32','tar.exe'),['-xf',z,'-C',VERK,'--strip-components',String(H.fra.split('/').length-1),...Object.keys(H.ut).map(n=>H.fra+n)],{windowsHide:true,stdio:'ignore'});c.on('error',j);c.on('close',k=>k?j(Error('VERKTOY')):r())});
        for(const[n,s]of Object.entries(H.ut))if(await sum(path.join(VERK,n))!==s)throw Error('SUM')}finally{await P.rm(z,{force:true}).catch(()=>{})}}
    verkOk=true}
  // Kjører leseren på en oppgave. Den får lavest prioritet, og stoppes med en gang køen sier fra.
  const kjor=(o,stopp,ved,traader=d.traader?.())=>new Promise((r,j)=>{if(stopp.aborted)return j(Error('AVBRUTT'));const c=spawn(process.execPath,['-e',START],{windowsHide:true,stdio:['pipe','pipe','pipe'],env:{...process.env,ELECTRON_RUN_AS_NODE:'1'}});let buf='',feil='',ferdig=false;
    try{require('os').setPriority(c.pid,19)}catch{}const av=()=>c.kill();stopp.addEventListener('abort',av);c.stdin.on('error',()=>{});c.stdout.setEncoding('utf8');c.stderr.on('data',b=>feil=(feil+b).slice(-600));
    c.stdout.on('data',t=>{if(stopp.aborted)return;buf+=t;const L=buf.split('\n');buf=L.pop();for(const l of L){let m;try{m=JSON.parse(l)}catch{continue}if(m.feil)feil=m.feil;else{try{ved(m)}catch(e){feil=e.message;c.kill();return}if(m.ferdig||'svar'in m){ferdig=true;c.stdin.end()}}}});
    c.on('error',e=>{stopp.removeEventListener('abort',av);j(e)});c.on('close',()=>{stopp.removeEventListener('abort',av);stopp.aborted?j(Error('AVBRUTT')):ferdig?r():j(Error(feil.trim().split('\n').at(-1)||'the reader stopped'))});
    c.stdin.write(JSON.stringify({kode:d.kode,verk:VERK,traader})+'\n'+JSON.stringify(o)+'\n')});

  const jobb={navn:'les',flere:true,finn:()=>ugjort().map(x=>({for:x.id,v:O.VERSJON,...(funn().get(x.id)?.v?{omigjen:1}:{}),vis:{n:x.n,s:x.s}})),
    async kjor(j,{stopp,pst}){
      await klar(stopp);await opptak.klar();const x=opptak.liste().find(x=>x.id===j.for);if(!x)return;const S=O.finnSpill(x.n);let A=les(fil(x.id,1));if(A?.v!==O.VERSJON||!Array.isArray(A.R))A={v:O.VERSJON,til:0,R:[]};
      if(S.les.some(o=>!o.fra))await kjor({gjor:'opptak',ff:opptak.exe,fil:x.f,spill:x.n,fra:A.til},stopp,m=>{A.R.push(...m.R.filter(r=>!A.R.length||r.t>A.til||A.til===0));A.til=Math.max(A.til,m.til);pst(A.til/x.l*100);if(!m.ferdig)skriv(fil(x.id,1),A)});
      if(!opptak.liste().some(y=>y.id===x.id)||funn().get(x.id)?.slettet){await P.rm(fil(x.id,1),{force:true});return}
      // Det Mathias har rettet, står. Nye lesinger går aldri foran det.
      // Det samme gjelder et tall som ikke var der.
      const bort=funn().get(x.id)?.bort||[],gamle=(funn().get(x.id)?.e||[]).filter(e=>e.rettet),ved=(g,n)=>g.felt===n.felt&&g.t<=n.til+20&&g.til>=n.t-20,e=[...O.samle(A.R,S.les).filter(n=>!gamle.some(g=>ved(g,n))&&!bort.some(b=>b.v===n.v&&ved(b,n))),...gamle].sort((a,b)=>a.t-b.t),o={v:O.VERSJON,n:x.n,type:x.type,s:x.s,l:x.l,e,...(bort.length?{bort}:{})};
      skrivFunn(x.id,o);funn().set(x.id,o);await P.rm(fil(x.id,1),{force:true});logg(`read ${x.id}: ${e.length} found, ${e.filter(e=>e.sikker).length} certain`);d.si?.();await opptak.rydd()}};
  const KJ=d.kampjobb?.({fs,path,ROT,opptak,KM:d.kamper,SR:d.srnavn,klar,kjor,les,skriv,iro,logg,dekket,paa:()=>paa,slettet:id=>funn().get(id)?.slettet});
  const GF=d.gachafunn&&d.sider?d.gachafunn({fs,path,ROT,les,skriv,logg,SD:d.sider,nett:d.nett,ledig:d.ledig,si:d.si}):null;
  const KS=d.sidejobb&&d.sider?d.sidejobb({fs,path,ROT,spawn,ledig:d.ledig,opptak,SD:d.sider,klar,kjor,les,skriv,iro,logg,dekket,paa:()=>paa,slettet:id=>funn().get(id)?.slettet,si:d.si,GI:d.ginavn,SN:d.srnavn,NN:d.ntenavn,...(GF?{skilt:GF.ta}:{}),kjede:O.kjede,lesere:d.lesere}):null,medSider=(id,e)=>[...e,...(KS?.daglig(id)||[])];
  // Når en ny utgave av oppskriftene kommer, leses alle bildene som er rettet før, og treffene telles.
  const bilder=()=>{const o=les(PROVFIL);return Array.isArray(o?.b)?o:{v:0,b:[]}};
  const provJobb={navn:'prove',finn:async()=>{
      if(!paa)return[];
      // Bare se etter arbeid. Køen venter på låser, og bilder() sikrer en skadet fil før endring.
      let t;try{t=await P.readFile(PROVFIL,'utf8')}catch(e){if(e.code==='ENOENT')return[];throw e}
      let B;try{B=JSON.parse(t)}catch{return[]}
      return paa&&Array.isArray(B?.b)&&B.b.length&&(B.v!==O.VERSJON||B.antall!==B.b.length)?[{for:'bilder',v:O.VERSJON+'.'+B.b.length,vis:{}}]:[]},
    async kjor(j,{stopp,pst}){await klar(stopp);await opptak.klar();const B=bilder();let riktig=0,sikkerFeil=0,i=0;for(const b of B.b){let s;await kjor({gjor:'prov',ff:opptak.exe,fil:path.join(PROVE,b.f),spill:b.n,felt:b.felt,h:b.h},stopp,m=>s=m.svar);if(s?.v===b.v)riktig++;else if(s?.ok)sikkerFeil++;pst(++i/B.b.length*100)}
      const N=bilder();skriv(PROVFIL,{...N,v:O.VERSJON,antall:B.b.length,riktig,sikkerFeil});logg(`test pictures: ${riktig} of ${B.b.length} right, ${sikkerFeil} certain but wrong`)}};
  const ut=(id,o)=>medSider(id,o.e).map(e=>({...e,id,kl:o.s+e.til*1e3}));
  // Det nyeste tallet for hvert spill. Er det nyeste ikke sikkert, følger det siste sikre med.
  // Et sikkert tall som ikke kan stemme med de andre opptakene, regnes som usikkert.
  const siste=()=>{const S={};for(const[id,o]of funn()){const G=O.finnSpill(o.n);if(!G)continue;for(const e of ut(id,o))((S[G.navn]||={})[e.felt]||=[]).push({...e,kl0:o.s+e.t*1e3,video:opptak.liste().some(x=>x.id===id)?1:0})}
    for(const[n,F]of Object.entries(S))for(const[f,A]of Object.entries(F)){const o=O.SPILL.find(s=>s.navn===n).les.find(o=>o.felt===f);if(!o){delete F[f];continue}
      // Et klipp kan vise det samme øyeblikket som en lesing du har rettet. Da gjelder det du svarte, og MAYA spør ikke om igjen.
      const R=A.filter(e=>e.rettet),L=A.filter(e=>e.rettet||!R.some(r=>r.id!==e.id&&r.kl0<=e.kl+5e3&&r.kl>=e.kl0-5e3));if(f==='daglig')for(const e of L)e.kl=O.innenDag(o,e.kl0,e.kl);
      const god=new Set(O.kjede(o,L.filter(e=>e.sikker).sort((a,b)=>a.kl0-b.kl0)));for(const e of L)if(e.sikker&&!god.has(e))e.sikker=false;
      L.sort((a,b)=>b.kl-a.kl||b.sikker-a.sikker);const x=L[0],g=x.sikker?null:L.find(y=>y.sikker);for(const e of L)delete e.kl0;F[f]={...x,...(o.min?{min:o.min}:{}),...(g?{forrige:g}:{})}}
    // Månedskortet og den betalte rekken i Battle Pass står på sidene i spillet. Det nyeste gjelder.
    for(const e of KS?.funn()||[]){const x=e.type==='kort'?['kort',{v:e.d.igjen}]:e.type==='passkjop'?['passkjop',{v:e.d.kjopt,igjenMin:e.d.igjenMin}]:null;if(x&&!((S[e.spill]||={})[x[0]]?.kl>e.kl))S[e.spill][x[0]]={...x[1],kl:e.kl,sikker:true,id:e.id}}
    return S};
  // Det som ble gjort, regnet ut av alle sikre lesinger, det nyeste først. nokkel er den samme hver gang, så siden kan huske svaret og aldri spørre to ganger.
  // To klipp kan overlappe, og det eldste kan bli lest sist. Da får hendelsen et nytt opptak og sekund, men det er den samme. Derfor huskes nøkkelen med tiden den gjelder for.
  const NOKLER=path.join(ROT,'nokler.json');let nokler=null;
  const nokkel=A=>{const H=[];for(const h of A)if(h.fast){h.nokkel=`${h.spill}|${h.type}|${h.fast}`;delete h.fast}else H.push(h);
    hentNokler();
    const grupper=new Map;for(const x of nokler){const g=x.k.split('|',2).join('|');grupper.has(g)?grupper.get(g).push(x):grupper.set(g,[x])}
    const par=[];for(const h of H)for(const x of grupper.get(`${h.spill}|${h.type}`)||[])if(h.fraKl<x.til&&x.fra<h.kl)par.push([Math.abs(h.kl-x.til),h,x]);
    const tatt=new Set;let nytt=false;for(const[,h,x]of par.sort((a,b)=>a[0]-b[0]))if(!h.nokkel&&!tatt.has(x)){h.nokkel=x.k;tatt.add(x);if(x.fra!==h.fraKl||x.til!==h.kl){x.fra=h.fraKl;x.til=h.kl;nytt=true}}
    const brukt=new Set(nokler.map(x=>x.k));for(const h of H)if(!h.nokkel){let k=`${h.spill}|${h.type}|${h.id}|${h.t}`;while(brukt.has(k))k+='b';brukt.add(k);h.nokkel=k;nokler.push({k,fra:h.fraKl,til:h.kl});nytt=true}
    if(nytt){nokler=nokler.sort((a,b)=>a.til-b.til).slice(-50000);skrivNokler()}return A};
  const hendelser=()=>{const ut=[];for(const G of O.SPILL)for(const o of G.les){const L=[];for(const[id,f]of funn())if(O.finnSpill(f.n)===G)for(const e of medSider(id,f.e))if(e.felt===o.felt&&e.sikker)L.push({...e,id,kl0:f.s+e.t*1e3,kl:f.s+e.til*1e3});L.sort((a,b)=>a.kl0-b.kl0);for(const h of O.hendelser(o,O.kjede(o,L)))ut.push({nokkel:'',spill:G.navn,...h})}return nokkel(ut.sort((a,b)=>b.kl-a.kl).slice(0,500))};
  // Stjernene i utfordringene som går i runder, slik de sto hver gang: {spill, felt, navn, kl, v, tak, slutt når spillet viste hvor lenge runden varer}.
  const runder=()=>{const ut=[];for(const G of O.SPILL)for(const o of G.les){if(!O.RUNDER[o.felt])continue;const L=[];for(const[id,f]of funn())if(O.finnSpill(f.n)===G)for(const e of medSider(id,f.e))if(e.felt===o.felt&&e.sikker)L.push({...e,id,kl0:f.s+e.t*1e3,kl:f.s+e.til*1e3});L.sort((a,b)=>a.kl0-b.kl0);for(const e of O.kjede(o,L))ut.push({spill:G.navn,felt:o.felt,navn:O.RUNDER[o.felt],kl:e.kl,v:e.v,tak:e.tak,...(Number.isFinite(e.igjenMin)?{slutt:e.kl+e.igjenMin*6e4}:{})})}return ut.sort((a,b)=>a.kl-b.kl)};
  // Små merker på bildet av hver økt: d når dagens oppgaver sto som ferdige, og p for trekkene som ble gjort mens det ble tatt opp. Gikk tallet ned underveis, kom det en femstjerne, og da er ikke antallet kjent (0).
  // o er de samme med sekundet de sto der, til siden for videoen: ['e', t, energi, tak] første gang energien er lest, ['d', t] og ['p', t, antall].
  // Hver gang telleren for garantien har endret seg i opptaket: når den nye ble lest, hvor mye, og når den forrige sist sto der. Trekkene skjedde et sted imellom.
  // Første gang telleren leses i økta: de fem minuttene før kan ha trekk i seg, om ikke økta før endte på det samme tallet.
  const forstTrekk=(x,A)=>{const F=new Map,n=d.sider?.finnSpill(x.n)?.navn||x.n;for(const e of KS?.ett(x.id)||[])if(e.type==='garanti'&&e.sikker&&Number.isFinite(e.d.v)&&!(F.get(e.k)?.t<=e.t))F.set(e.k,e);return[...F.values()].filter(e=>{let f=null;for(const a of A)if(a.id!==x.id&&a.sikker&&a.spill===n&&a.k===e.k&&a.kl<x.s&&!(f?.kl>a.kl))f=a;return f?.d.v!==e.d.v}).map(e=>[e.t-300,e.t+20])};
  const trekk=id=>{const G=new Map,ut=[];for(const e of KS?.ett(id)||[])if(e.type==='garanti'&&e.sikker&&Number.isFinite(e.d.v))(G.get(e.k)||G.set(e.k,[]).get(e.k)).push(e);for(const L of G.values()){L.sort((a,b)=>a.t-b.t);for(let i=1;i<L.length;i++){const d=L[i].d.v-L[i-1].d.v;if(d)ut.push({t:L[i].t,d,fra:Math.max(L[i-1].til??0,L[i-1].t)})}}return ut};
  const merker=()=>{const M={};for(const[id,f]of funn()){if(f.slettet)continue;const m={},o=[],E=medSider(id,f.e).filter(e=>e.sikker).sort((a,b)=>a.t-b.t),en=E.find(e=>e.felt==='energi'),dag=E.find(e=>e.felt==='daglig'&&e.tak>0&&e.v>=e.tak);if(en)o.push(['e',en.t,en.v,...(en.tak>0?[en.tak]:[])]);if(dag){m.d=1;o.push(['d',dag.t])}
      let n=0,ukjent=false;for(const{t,d}of trekk(id)){if(d<0)ukjent=true;else n+=d;o.push(['p',t,Math.max(0,d)])}if(ukjent||n)m.p=ukjent?0:n;if(o.length)m.o=o.sort((a,b)=>a[1]-b[1]);if(o.length)M[id]=m}return M};
  async function rett(t){
    const o=JSON.parse(t),x=funn().get(erId(o.id)?o.id:''),e=x?.e.find(e=>e.felt===o.felt&&e.t===o.t);if(!e)throw Error('ENOENT: no such reading');const før=structuredClone(x);if(o.v===null){x.e=x.e.filter(y=>y!==e);x.bort=[...(x.bort||[]),{felt:e.felt,t:e.t,til:e.til,v:e.v}]}else{if(!Number.isInteger(o.v)||o.v<0||o.v>2400)throw Error('EINVAL: number');Object.assign(e,{...(o.v!==(e.lest??e.v)?{lest:e.lest??e.v}:{}),v:o.v,sikker:true,rettet:1})}
    // Gikk det ikke å lagre, er tallet som før også i minnet. Ellers ble det med neste gang noe lagres.
    try{skriv(fil(o.id),x)}catch(f){funn().set(o.id,før);throw f}d.si?.();
    // Det øverste av bildet blir et prøvebilde på denne PC-en. Er videoen borte, gjelder rettelsen likevel.
    const rad=opptak.liste().find(y=>y.id===o.id),f=rad?.f,tf=rad&&(opptak.naa?opptak.naa(rad,e.t):e.t);if(o.v!==null&&f&&tf!==null)try{const n=`${o.id}-${e.felt}-${e.t}.png`,{h}=await opptak.stripe(f,tf,path.join(PROVE,n),(e.felt==='energi'||e.felt==='pass'?O.BAND:O.HEL)/1080),B=bilder();skriv(PROVFIL,{...B,b:[...B.b.filter(b=>b.f!==n),{f:n,n:x.n,felt:e.felt,v:o.v,h}].slice(-300)})}catch(e){logg('test picture: '+e.message)}
    return true}
  // Er filen låst, kastes feilen, ellers ville en tom liste blitt skrevet over den. Er den ødelagt, brukes kopien.
  const hentNokler=()=>{if(!nokler){let o=[];for(const f of[NOKLER,NOKLER+'.kopi']){let t;try{t=iro(()=>fs.readFileSync(f,'utf8'))}catch(e){if(e.code==='ENOENT')continue;throw e}try{const L=JSON.parse(t);if(Array.isArray(L)){o=L;break}}catch{}fs.copyFileSync(f,f+'.skadet');logg(`${path.basename(f)} is damaged`)}nokler=o.filter(x=>typeof x?.k==='string'&&Number.isFinite(x.fra)&&Number.isFinite(x.til))}return nokler};
  const skrivNokler=()=>{skriv(NOKLER,nokler);try{skriv(NOKLER+'.kopi',nokler)}catch(e){logg('copy of the keys: '+e.message)}};
  // Alle tallene samlet, til sikkerhetskopien og til å angre en sletting.
  const alt=()=>({funn:Object.fromEntries([...funn()].filter(([,o])=>!o.slettet)),nokler:hentNokler(),...(KJ?{kamper:KJ.alt()}:{}),...(KS?{sider:KS.alt(),...(KS.ikkeMine().length?{ikkemine:KS.ikkeMine()}:{})}:{}),...(GF?.alt().length?{gachafunn:GF.alt()}:{})});
  // Tom tekst er alle spill. Finnes opptaket fortsatt, blir det stående et tomt funn, så det ikke leses på nytt og tallene kommer tilbake.
  const slettTall=t=>{const N=t?JSON.parse(t).map(n=>String(n).toLowerCase()):null,G=o=>[o.n,O.finnSpill(o.n)?.navn].filter(Boolean).map(n=>n.toLowerCase()),med=o=>!N||G(o).some(n=>N.includes(n)),borte=new Set;
    // Les også nøklene og opptakslisten før første endring. Uten spillnavn kan
    // en skadet fil bare knyttes til en bestemt sletting via videoen.
    const M=funn(),L=opptak.liste();hentNokler();
    // Kan én av filene leses, men ikke slettes, røres ingen av dem. Ellers går noen av tallene, mens svaret er at det ikke gikk.
    for(const f of[...[...M].filter(([,o])=>med(o)).map(([id])=>id),...(N?[]:skadet)].flatMap(id=>[fil(id,1),fil(id)]))
      /* Å gi filen sitt eget navn går på Windows selv når en annen bare lar den leses, så den åpnes også for skriving. */try{iro(()=>{fs.closeSync(fs.openSync(f,'r+'));fs.renameSync(f,f)})}catch(e){if(e.code!=='ENOENT')throw e}
    if(!N)for(const id of skadet)if(!M.has(id)&&!L.some(x=>x.id===id)){
      fs.rmSync(fil(id,1),{force:true});fs.rmSync(fil(id),{force:true});skadet.delete(id)
    }
    for(const x of L)if(O.finnSpill(x.n)&&med(x)&&!funn().has(x.id))funn().set(x.id,{v:0,n:x.n,type:x.type,s:x.s,l:x.l,e:[]});
    for(const[id,o]of[...funn()])if(med(o)){fs.rmSync(fil(id,1),{force:true});for(const n of G(o))borte.add(n);const B=bilder(),ut=B.b.filter(b=>b.f.startsWith(id+'-'));if(ut.length){for(const b of ut)fs.rmSync(path.join(PROVE,b.f),{force:true});skriv(PROVFIL,{...B,b:B.b.filter(b=>!ut.includes(b))})}
      if(L.some(x=>x.id===id)){const T={v:o.v,n:o.n,type:o.type,s:o.s,l:o.l,e:[],slettet:1};skriv(fil(id),T);funn().set(id,T)}else{fs.rmSync(fil(id),{force:true});funn().delete(id)}}
    nokler=hentNokler().filter(x=>N&&!N.includes(x.k.split('|')[0].toLowerCase())&&!borte.has(x.k.split('|')[0].toLowerCase()));skrivNokler();KJ?.slett(med,!N);KS?.slett(med,!N);GF?.slett(med,!N);for(const x of L)if(!N||med(x))KO?.glem(x.id);d.endret?.();return true};
  // Henter inn tall fra en kopi. Det som er her fra før, står.
  const hent=t=>{const o=JSON.parse(t),erO=x=>x&&typeof x==='object'&&!Array.isArray(x),tall=Number.isFinite;if(!erO(o))throw Error('EINVAL: numbers');
    for(const[id,x]of Object.entries(erO(o.funn)?o.funn:{})){const her=funn().get(id);if(!erId(id)||her&&!her.slettet||!erO(x)||typeof x.n!=='string'||!tall(x.v)||!tall(x.s)||!tall(x.l)||!Array.isArray(x.e))continue;
      const f={v:x.v,n:x.n,type:x.type==='klipp'?'klipp':'okt',s:x.s,l:x.l,e:x.e.filter(e=>erO(e)&&typeof e.felt==='string'&&tall(e.t)&&tall(e.til))},bort=(Array.isArray(x.bort)?x.bort:[]).filter(e=>erO(e)&&typeof e.felt==='string'&&tall(e.t)&&tall(e.til)&&tall(e.v));if(bort.length)f.bort=bort;if(x.v>0){skrivFunn(id,f);funn().set(id,f)}}
    // Opptak som ikke var lest da spillet ble slettet, leses igjen når du angrer.
    if(o.angre&&Array.isArray(o.fraFør)){
      const før=new Set(o.fraFør),spill=new Set((o.spill||[]).map(n=>String(n).toLowerCase()));
      for(const[id,x]of[...funn()])if(x.slettet&&!x.v&&!før.has(id)&&(o.spill===undefined||[x.n,O.finnSpill(x.n)?.navn].some(n=>n&&spill.has(n.toLowerCase())))){
        fs.rmSync(fil(id),{force:true});funn().delete(id)
      }
    }
    const har=new Set(hentNokler().map(x=>x.k));nokler=[...nokler,...(Array.isArray(o.nokler)?o.nokler:[]).filter(x=>typeof x?.k==='string'&&x.k.length<200&&tall(x.fra)&&tall(x.til)&&!har.has(x.k)).map(({k,fra,til})=>({k,fra,til}))];skrivNokler();KJ?.hent(o.kamper);KS?.hentMine(o.ikkemine);GF?.hent(o.gachafunn);KS?.hent(o.sider,o.angre?x=>o.spill===undefined||[x.n,O.finnSpill(x.n)?.navn].some(n=>n&&(o.spill||[]).some(m=>String(m).toLowerCase()===n.toLowerCase())):null);d.endret?.();d.si?.();return true};
  // Kontrollsiden i Settings: alt som er lest, per opptak, og hva som står fast.
  const sv=id=>KS.versjon(opptak.liste().find(x=>x.id===id)?.n||'');
  const typer=[['les',O.VERSJON],...(KJ?[['kamp',KJ.VERSJON]]:[]),...(KS?[['side',KS.VERSJON]]:[])],feilet=id=>typer.some(([n,v])=>d.gittOpp?.(`${n}|${id}|${n==='side'?sv(id):v}`));let KAMP=null;
  const KO=d.kontroll?.({opptak,O,SD:d.sider,funn:id=>{const o=funn().get(id);return o&&!o.slettet?o.e:[]},sider:id=>KS?.ett(id)||[],skilt:id=>GF?.kort(id)||[],kamper:id=>(KAMP||KJ?.kamper()||[]).filter(k=>k.id===id),/* Det som er lest så langt i et opptak som leses nå. */delvis:id=>{const x=opptak.liste().find(x=>x.id===id),S=x&&O.finnSpill(x.n),A=S&&les(fil(id,1)),o=funn().get(id);return{f:A&&Array.isArray(A.R)&&A.v===O.VERSJON?O.samle(A.R,S.les):o&&!o.slettet?o.e:[],s:KS?.delvis(id)||[]}},feilet,ugjort:x=>ugjort().some(y=>y.id===x.id)||!!KJ?.ugjort(x.id)||!!KS?.ugjort(x.id),klar,kjor,ledig:d.ledig||(async()=>true),logg,fs,path,ROT,paa:()=>paa,vis:d.vis,laan:(id,k,t)=>KS?.laan(id,k,t),...(d.utsnittak?{TAK:d.utsnittak}:{})});
  // nr er det kontrollsiden viser til: f for tallene øverst på skjermen, s for sidene i spillet og k for kampene.
  // Hver rettelse husker hvordan tallet sto, så den kan angres så lenge MAYA er åpen.
  const ANGRE=new Map,fkopi=(id,felt,t)=>{const finn=()=>{const x=funn().get(id);return[x,x?.e.findIndex(e=>e.felt===felt&&e.t===t)??-1]},[x,i]=finn();if(i<0)return null;const s=JSON.stringify(x.e[i]);return()=>{const[x,i]=finn();if(i<0)throw Error('ENOENT: no such reading');x.e[i]=JSON.parse(s);skrivFunn(id,x);
    /* Prøvebildet har svaret som nettopp ble tatt tilbake. */const n=`${id}-${felt}-${t}.png`,B=bilder();if(B.b.some(b=>b.f===n)){skriv(PROVFIL,{...B,b:B.b.filter(b=>b.f!==n)});fs.rmSync(path.join(PROVE,n),{force:true})}d.si?.()}};
  const kontrollangre=t=>{const{id,nr}=JSON.parse(t),n=id+'|'+nr,f=ANGRE.get(n);if(!f)throw Error('ENOENT: nothing to undo');f();ANGRE.delete(n);return true};
  const kontrollrett=async t=>{const{id,nr,v,felt}=JSON.parse(t),D=String(nr).split('|'),sek=Number(D.at(-1));if(!erId(id))throw Error('ENOENT: no such recording');const fo=D[0]==='f'?fkopi(id,D[1],sek):D[0]==='a'?GF?.kopi(id,+D[2]):D[0]==='s'?KS?.kopi(id,D[1],D.slice(2,-1).join('|'),sek):KJ?.kopi(id,D[1],sek);const husk=felt===undefined?KO?.svarer(id,nr):null;await kontrollsett(id,D,sek,v,felt);const svarAngre=husk?.();if(fo){const n=id+'|'+nr;ANGRE.delete(n);ANGRE.set(n,()=>{fo();svarAngre?.();if(D[0]==='k')d.si?.()});if(ANGRE.size>50)ANGRE.delete(ANGRE.keys().next().value)}return true};
  const kontrollsett=async(id,D,sek,v,felt)=>{if(D[0]==='f')return rett(JSON.stringify({id,felt:D[1],t:sek,v}));if(D[0]==='a'&&GF)GF.rett(id,+D[2],v);else if(D[0]==='s'&&KS)KS.rett(id,D[1],D.slice(2,-1).join('|'),sek,v,typeof felt==='string'?felt:undefined);else if(D[0]==='k'&&KJ){KJ.rett(id,D[1],sek,v);d.si?.()}else throw Error('ENOENT: no such reading');return true};
  // Når lesingen gikk, til siden Performance: [[start, slutt], …] i to uker. Bare klokkeslettene. To jobber rett etter hverandre er ett stykke.
  const TIDFIL=path.join(ROT,'lestid.json');let tider=null,tidNaa=null,tidSkrevet=0;
  const lesTider=()=>tider??=(()=>{try{const L=JSON.parse(fs.readFileSync(TIDFIL,'utf8'));return(Array.isArray(L)?L:[]).filter(x=>Array.isArray(x)&&x.length===2&&x.every(Number.isFinite)&&x[1]>=x[0])}catch{return[]}})(),lagreTid=()=>{const nå=Date.now();if(tidNaa)tidNaa[1]=nå;tidSkrevet=nå;tider=lesTider().filter(x=>x[1]>nå-14*864e5&&x[0]<=nå);try{skriv(TIDFIL,tider)}catch(e){logg('reading times: '+e.message)}};
  const merkTid=()=>{const nå=Date.now(),L=lesTider(),r=L.at(-1);if(r&&nå-r[1]<12e4&&nå>=r[0])tidNaa=r;else L.push(tidNaa=[nå,nå]);return()=>{lagreTid();tidNaa=null}};merkTid.naa=()=>{if(Math.abs(Date.now()-tidSkrevet)>6e4)lagreTid()};
  return{jobber:[jobb,provJobb,...(KJ?[KJ.jobb]:[]),...(KS?[KS.jobb]:[]),...(KO?[KO.jobb]:[])].map(T=>({...T,async kjor(j,x){const ferdig=merkTid();try{return await T.kjor(j,{...x,pst:v=>{merkTid.naa();x.pst(v)}})}finally{ferdig()}},nett:true,nyest:true,finn(){leter=true;try{const F=T.finn();return ute.size&&Array.isArray(F)?F.filter(j=>!ute.has(j.vis?.n)):F}finally{leter=false}}})),
    // Skal økten holdes unna plassgrensen? Ja, til alt er lest. Er den gitt opp etter tre forsøk, kan den bare slettes når en eldre utgave har lest den. Ellers ble det som står i den, borte for godt. Er lesingen slått av, gjelder grensen som vanlig, og er selve disken full, stopper opptaket. Kampene og sidene leses ikke når den første lesingen er gitt opp.
    venter:x=>paa&&!ute.has(x.n)&&[[()=>ugjort().some(y=>y.id===x.id),()=>funn().get(x.id)?.v>0],[()=>KJ?.ugjort(x.id),()=>KJ.har(x.id)],[()=>KS?.ugjort(x.id),()=>KS.har(x.id)]].some(([u,har])=>u()&&!(har()&&feilet(x.id))),
    // Er opptaket lest ferdig med den nyeste utgaven av oppskriftene? Opplasting skal spørre om dette først.
    ferdig:id=>opptak.liste().some(x=>x.id===id&&(x.ku||x.bi))||(funn().get(id)?.v||0)>=O.VERSJON&&(!KJ||KJ.ferdig({id,n:funn().get(id).n}))&&(!KS||KS.ferdig({id,n:funn().get(id).n})),funn:id=>funn().get(id)?.e||[],
    // Det ryddlest.js trenger å vite om en økt: om MAYA leser spillet, om lesingen feilet, hvor mange tall som venter på svar, og hvor i videoen kampene, trekkene og dagens oppgaver er (sekunder i den opprinnelige videoen).
    // En økt ryddes tidligst et døgn etter at den er over. Da er et usikkert tall for dagen eller energien for gammelt til å spørre om, som på kontrollsiden.
    // kan: bokstavene for det MAYA leser i spillet. Kan den ikke finne noe du vil beholde, blir økta stående hel.
    // Kampene i NTE er ikke med i kan: bare de du vant, blir lest, så en tapt kamp ville blitt slettet.
    rydding:{kan:x=>{const S=d.sider?.finnSpill(x.n);return(KJ?.leser(x.n)?'k':'')+(KS&&S?.trekk?'p':'')+(O.finnSpill(x.n)?.les.some(l=>l.felt==='daglig'&&(!l.fra||KS))?'d':'')},lesbar:x=>paa&&!!(O.finnSpill(x.n)||KS&&d.sider.finnSpill(x.n))&&!funn().get(x.id)?.slettet,feilet,usikre:x=>KO?KO.kort(x.id).filter(k=>!k.sikker&&!/^(energi|daglig|eksp|dag)$/.test(k.felt)).length:1,bildetider:id=>KO?.bildetider(id)||[],
      deler:L=>{const M=merker(),K=KJ?.kamper()||[],A=(KS?.funn?.()||[]).filter(e=>e.type==='garanti');return new Map(L.map(x=>{const o=M[x.id]?.o||[],P=trekk(x.id),D=o.filter(m=>m[0]==='d');return[x.id,{k:[...K.filter(k=>k.id===x.id&&k.e-k.s>=5e3).map(k=>[k.t-2,k.t+(k.e-k.s)/1e3+2]),...(KS?.ett(x.id)||[]).filter(e=>e.type==='kamp').map(e=>[e.t-2,Math.max(e.til??0,e.t+(e.d.sek||0))+2])],p:[...forstTrekk(x,A),...P.map(p=>[Math.min(p.t-20,p.fra-5),p.t+20])],pn:P.reduce((n,p)=>n+Math.max(0,p.d),0),d:D.map(m=>[m[1]-60,m[1]+60]),dag:D.map(m=>new Date(x.s+m[1]*1e3).toDateString())}]}))}},
    // Midt i hver kamp som er lest i opptaket, i sekunder, de lengste først.
    kamptider:id=>[...(KJ?.kamper()||[]).filter(k=>k.id===id).map(k=>[k.t+(k.e-k.s)/2e3,k.e-k.s]),...(KS?.ett(id)||[]).filter(e=>e.type==='kamp').map(e=>[e.t+(e.d.sek||0)/2,(e.d.sek||0)*1e3])].filter(x=>x.every(Number.isFinite)).sort((a,b)=>b[1]-a[1]).map(x=>x[0]),
    // Slettes et opptak, blir tallene stående, men aldri bildene. Tallene går når tallene til spillet slettes.
    glem:id=>{fs.rmSync(fil(id,1),{force:true});KJ?.glem(id);KS?.glem(id);KO?.glem(id);const B=bilder(),ut=B.b.filter(b=>b.f.startsWith(id+'-'));if(ut.length){for(const b of ut)fs.rmSync(path.join(PROVE,b.f),{force:true});skriv(PROVFIL,{...B,b:B.b.filter(b=>!ut.includes(b))})}},
    alt,LES:{...(KO?{...KO.LES,'lestkontroll:':()=>{KAMP=KJ?.kamper()||[];try{return KO.LES['lestkontroll:']()}finally{KAMP=null}}}:{}),'lestalt:':()=>JSON.stringify({...alt(),fraFør:[...funn().keys()]}),...(KS?{'lestbilde:':t=>KS.bilde(t)}:{}),'lestid:':()=>JSON.stringify(lesTider().map(x=>x===tidNaa?[x[0],Date.now()]:x)),'lestsiste:':()=>JSON.stringify(siste()),'lesthendelser:':()=>JSON.stringify(hendelser()),'lestrunder:':()=>JSON.stringify(runder()),'lestmerker:':()=>JSON.stringify(merker()),...(KJ?{'lestkamper:':()=>{const kamper=KJ.kamper(),folk={};for(const k of kamper)for(const id of[...k.lag.map(x=>x.id),...k.angrep.map(a=>a.hvem)])if(id&&!folk[id]&&d.srnavn?.[id])folk[id]=d.srnavn[id].slice(0,4);return JSON.stringify({kamper,folk,slag:KJ.slagene(kamper)})}}:{}),...(KS?{'lestsider:':()=>JSON.stringify(KS.funn()),'lestkoder:':()=>JSON.stringify(KS.funn().filter(e=>e.type==='kode').map(({spill,k,id,t,kl})=>({spill,k,id,t,kl}))),'lestusikre:':()=>JSON.stringify(KS.usikre()),'lestfolk:':()=>{const F={};for(const e of KS.funn())if(e.spill==='Genshin Impact'&&!F[e.k]&&d.ginavn&&Object.hasOwn(d.ginavn,e.k))F[e.k]=d.ginavn[e.k].slice(0,4);return JSON.stringify(F)}}:{}),...(GF?{'gachafunn:':()=>JSON.stringify(GF.vis())}:{}),'lestprove:':()=>{const{v,antall,riktig,sikkerFeil,b}=bilder();return JSON.stringify({v,antall:antall||0,riktig:riktig||0,sikkerFeil:sikkerFeil||0,bilder:b.length})}},
    SKRIV:{'lestvalg:':t=>{paa=t==='1';d.endret?.();return true},'lestute:':t=>{const L=JSON.parse(t);if(!Array.isArray(L)||L.some(n=>typeof n!=='string'))throw Error('EINVAL: games');ute=new Set(L);d.endret?.();return true},'lestrett:':rett,...(KO?{'lestkontrollrett:':kontrollrett,'lestkontrollangre:':kontrollangre,...(KS?{'lestikkemin:':KS.ikkemin,'lestsvar:':KS.sporsvar}:{}),'lestigjen:':id=>d.prøvIgjen?.(id)??true}:{}),'lestslett:':slettTall,'lesthent:':hent}};
};
