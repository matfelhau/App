// Kontrollsiden: hva MAYA leste i hvert opptak, og et lite utsnitt av bildet der hvert tall sto, så du kan se at det stemmer.
// Utsnittene lages av opptaket når det er lest, bare når ingen spill er åpne. De ligger på denne PC-en og sendes aldri ut.
const tall=Number.isFinite,ID=/^[0-9a-z]{6,24}$/;
// Feltet med tallet, for sidene i spillet. Alle andre har det i v. Det som bare er navn eller tid, er ikke med.
const FELT={karakter:'niva',vaapen:'niva',talenter:'nivaer',kort:'igjen',utforsk:'pst'},MED=new Set(['karakter','vaapen','talenter','constellation','affinitiv','kort','utforsk','valuta','dag','uke','oppdrag','lager','rang','garanti','pass','kafe','samling']);
const verdi=e=>e.d[FELT[e.type]||'v'],gyldig=v=>tall(v)&&v>=0||Array.isArray(v)&&v.length>0&&v.every(tall);
// Det nyeste av hvert tall. Et usikkert tall er bare med når det ikke finnes et sikkert etter det.
const nyeste=(L,k)=>{const M=new Map;for(const e of[...L].sort((a,b)=>a.til-b.til||(a.sikker?1:0)-(b.sikker?1:0)))M.set(k(e),e);return[...M.values()]};
// Det andre tallet på samme sted, når lesingen ikke ble enig med seg selv: den andre måten å lese på, eller bildene rett før og etter.
const andre=(e,L,v)=>{const U=[];for(const a of[e.alt,...L.filter(x=>x!==e&&x.til>=e.t-30&&x.t<=e.til+30).map(v)])if(gyldig(a)&&Array.isArray(a)===Array.isArray(v(e))&&![v(e),...U].some(b=>String(b)===String(a)))U.push(a);return U.length?{andre:U.slice(0,2)}:{}};
module.exports=({opptak,O,SD,funn,sider,skilt=()=>[],kamper,delvis=()=>({f:[],s:[]}),feilet,ugjort,klar,kjor,ledig,logg,fs,path,ROT,paa=()=>true,vis,laan,TAK=1e8})=>{
  const finn=id=>{const x=ID.test(id)&&opptak.liste().find(x=>x.id===id);if(!x)throw Error('ENOENT: no such recording');return x};
  // Tallene i ett opptak: {nr, slag, felt, k, v, tak, t, sikker, rettet}. nr er det siden viser til når noe rettes, og endres ikke når opptaket er lest.
  // alt: også det et nyere tall i det samme opptaket har tatt over for.
  const kort=(id,alt)=>tallene(funn(id)||[],sider(id)||[],kamper(id),alt,skilt(id));
  function tallene(F,S,kampene,alt,skiltene=[]){const nyest=alt?L=>L:nyeste;
    const ut=[];
    for(const e of nyest(F,e=>e.felt))ut.push({nr:`f|${e.felt}|${e.t}`,felt:e.felt,v:e.v,...(e.tak?{tak:e.tak}:{}),t:e.t,til:e.til,sikker:!!e.sikker,...(e.sikker?{}:andre(e,F.filter(x=>x.felt===e.felt),x=>x.v)),...(e.rettet?{rettet:1}:{}),...(e.rettet&&e.lest!==undefined&&e.lest!==e.v?{galt:1,...(alt?{lest:e.lest}:{})}:{})});
    // Sidene: et tall som bare ble sett én gang, er bare med når det samme ikke er lest sikkert noe sted i opptaket.
    const N=S.filter(e=>MED.has(e.type)&&gyldig(verdi(e))),sikre=new Set(N.filter(e=>e.sikker).map(e=>e.type+'|'+e.k));
    for(const e of nyest(N.filter(e=>alt||e.sikker||!sikre.has(e.type+'|'+e.k)),e=>e.type+'|'+e.k))ut.push({nr:`s|${e.type}|${e.k}|${e.t}`,felt:e.type,k:e.k,v:verdi(e),...(e.d.tak||e.d.maks?{tak:e.d.tak||e.d.maks}:{}),t:e.t,til:e.til,sikker:!!e.sikker,...(e.sikker?{}:andre(e,N.filter(x=>x.type===e.type&&x.k===e.k),verdi)),...(e.rettet&&!(e.rf&&e.feil===undefined)?{rettet:1}:{}),...(e.rettet&&e.feil!==undefined&&String(e.feil)!==String(verdi(e))?{galt:1,...(alt?{lest:e.feil}:{})}:{}),...(e.mv?{mv:e.mv}:{})});
    for(const k of kampene){const s=k.angrep.reduce((a,b)=>b.v>(a?.v||0)?b:a,null);if(s)ut.push({nr:`k|skade|${s.t}`,felt:'skade',v:s.v,t:s.t,til:s.til,sikker:true,...(s.rettet?{rettet:1,galt:1}:{})});if(tall(k.res?.poeng))ut.push({nr:`k|poeng|${k.res.t}`,felt:'poeng',k:[k.res.modus,k.res.runde].filter(Boolean).join(': '),v:k.res.poeng,t:k.res.t,til:k.res.t+2,sikker:true,...(k.res.rettet?{rettet:1,galt:1}:{})})}
    ut.push(...skiltene);return ut.sort((a,b)=>(a.sikker?1:0)-(b.sikker?1:0)||a.t-b.t)}
  /* ---------- Det som er funnet så langt, mens opptaket leses ---------- */
  // Valgt av Mathias 2.1.2027 (kl-sett): de siste seks tallene, det nyeste først. Ingenting lagres, og ingenting spørres det om, for tallene er ikke endelige før opptaket er lest.
  let NB={id:'',b:{}},nbGar=false;
  function naa(id){
    const x=finn(id),{f,s}=delvis(id),K=tallene(f,s,[]).filter(k=>k.sikker&&!k.mv).sort((a,b)=>b.til-a.til).slice(0,6);if(NB.id!==id)NB={id,b:{}};const min=NB,M=K.filter(k=>!(k.nr in min.b));
    if(M.length&&!nbGar){nbGar=true;(async()=>{if(!await ledig())return;await opptak.klar();const A=new AbortController,vakt=setInterval(()=>ledig().then(l=>{if(!l)A.abort()}),3e3);try{await kjor({gjor:'utklipp',spill:x.n,ff:opptak.exe,fil:x.f,P:M.map(k=>({nr:k.nr,F:[k.t,k.til],T:[(k.t+k.til)/2,k.til,k.t],S:skrevet(k)}))},A.signal,m=>{if(m.nr===undefined)return;min.b[m.nr]=m.b||null;vis?.(JSON.stringify({id,naa:{[m.nr]:m.b||null}}))})}finally{clearInterval(vakt)}})().catch(e=>{if(e.message!=='AVBRUTT')logg('pictures of the numbers: '+e.message)}).finally(()=>{nbGar=false})}
    return{K,b:Object.fromEntries(K.filter(k=>k.nr in min.b).map(k=>[k.nr,min.b[k.nr]]))}}
  /* ---------- Svarene dine ---------- */
  // Valgt av Mathias 2.1.2027 (kl-svarene). svar.json husker når du svarte, og hva MAYA så da. Selve tallet står i lesingen, så listen sier alltid det som gjelder nå. Et svar fra før filen fantes, står sist, uten tid.
  const SVARFIL=path.join(ROT,'svar.json');let SV=null;const svarene=()=>{if(!SV){let t;/* Bare en fil som ikke finnes, er en tom liste. Er den låst, skrives ingenting over den. */try{t=fs.readFileSync(SVARFIL,'utf8')}catch(e){if(e.code!=='ENOENT')return[]}SV=[];if(t!==undefined)try{const L=JSON.parse(t);if(Array.isArray(L))SV=L.filter(x=>ID.test(x?.id)&&typeof x.nr==='string'&&tall(x.kl)&&Array.isArray(x.sa))}catch{try{fs.copyFileSync(SVARFIL,SVARFIL+'.skadet')}catch{}}}return SV},
    skrivSvar=L=>{if(!SV)return logg('your answers: the file can’t be read now');SV=L;try{fs.writeFileSync(SVARFIL+'.tmp',JSON.stringify(L));fs.renameSync(SVARFIL+'.tmp',SVARFIL)}catch(e){logg('your answers: '+e.message)}};
  // Kalles rett før et svar lagres, og svarer med det som skal kalles når det er lagret, som igjen svarer med det som angrer. Endrer du et svar, står det MAYA så første gang.
  const svarer=(id,nr)=>{const f=svarene().find(x=>x.id===id&&x.nr===nr),k=f?null:kort(id,true).find(k=>k.nr===nr);return()=>{if(f||k)skrivSvar([...svarene().filter(x=>x!==f),{id,nr,kl:Date.now(),sa:f?f.sa:[k.lest??k.v,...(k.andre||[])]}].slice(-400));return()=>skrivSvar([...svarene().filter(x=>!(x.id===id&&x.nr===nr)),...(f?[f]:[])])}},
    svarBort=id=>{if(svarene().some(x=>x.id===id))skrivSvar(SV.filter(x=>x.id!==id))};
  const svar=()=>{const H=new Map(svarene().map(x=>[x.id+'|'+x.nr,x]));return opptak.liste().flatMap(x=>kort(x.id,true).filter(k=>k.rettet).map(k=>{const h=H.get(x.id+'|'+k.nr);return{id:x.id,n:x.n,s:x.s,nr:k.nr,felt:k.felt,...(k.k?{k:k.k}:{}),v:k.v,...(k.tak?{tak:k.tak}:{}),t:k.t,sa:h?h.sa:[k.lest??k.v],kl:h?.kl||0}})).sort((a,b)=>b.kl-a.kl||b.s-a.s).slice(0,100)};
  const liste=()=>opptak.liste().map(x=>{const K=kort(x.id);return{id:x.id,n:x.n,s:x.s,l:x.l,type:x.type,st:feilet(x.id)?'stopp':ugjort(x)?'venter':K.some(k=>!k.sikker)?'sjekk':K.length?'ferdig':'tomt',K}}).sort((a,b)=>b.s-a.s);
  /* ---------- Utsnittene ---------- */
  // Slik tallet kan ha stått på skjermen: med og uten skille mellom tusenene, og med taket bak.
  const skrevet=k=>{const s=v=>[...new Set([String(v),v.toLocaleString('en-US')])];if(Array.isArray(k.v))return k.v.flatMap(s);return[...(k.tak?s(k.v).flatMap(a=>s(k.tak).map(b=>a+'/'+b)):[]),...s(k.v)]};
  // Utsnittene lages når opptaket er lest, og ligger på denne PC-en, én fil per opptak (Mathias, 2.1.2027). De er ikke med i sikkerhetskopien eller skyen. Er det fullt, går de eldste først, og de går sammen med opptaket og tallene.
  // liste.json sier hvor store filene er og hvilke tall de har, så køen slipper å lese dem.
  const MAPPE=path.join(ROT,'utsnitt'),LISTE=path.join(MAPPE,'liste.json'),filen=id=>path.join(MAPPE,id+'.json'),P=fs.promises,merke=K=>K.map(k=>k.nr).sort().join('\n'),sum=t=>{let h=5381;for(let i=0;i<t.length;i++)h=h*33+t.charCodeAt(i)|0;return t.length+'.'+(h>>>0)};
  let I=null;const indeks=()=>{if(!I){let t='null';/* En låst liste er ikke en tom liste. Da slettes ingen utsnitt, og det leses igjen neste gang. */try{t=fs.readFileSync(LISTE,'utf8')}catch(e){if(e.code!=='ENOENT')return{}}I={};try{const o=JSON.parse(t);for(const[id,x]of Object.entries(o||{}))if(ID.test(id)&&Number.isFinite(x?.b)&&typeof x.k==='string')I[id]={b:x.b,k:x.k}}catch{}try{for(const n of fs.readdirSync(MAPPE))if(n!=='liste.json'&&!I[n.replace(/\.json$/,'')])fs.rmSync(path.join(MAPPE,n),{force:true})}catch{}}return I};
  const lagreI=()=>{try{fs.mkdirSync(MAPPE,{recursive:true});fs.writeFileSync(LISTE+'.tmp',JSON.stringify(I));fs.renameSync(LISTE+'.tmp',LISTE)}catch(e){logg('pictures of the numbers: '+e.message)}};
  const bort=L=>{let n=0;for(const id of L)if(indeks()[id]){try{fs.rmSync(filen(id),{force:true});delete I[id];n++}catch(e){logg('pictures of the numbers: '+e.message)}}if(n)lagreI()};
  const plass=()=>Object.values(indeks()).reduce((a,x)=>a+x.b,0);
  async function legg(id,U,K){const t=JSON.stringify(U);indeks();if(!I)throw Error('EBUSY: liste.json');await P.mkdir(MAPPE,{recursive:true});await P.writeFile(filen(id)+'.tmp',t);await P.rename(filen(id)+'.tmp',filen(id));I[id]={b:Buffer.byteLength(t),k:sum(merke(K))};
    const naar=new Map(opptak.liste().map(x=>[x.id,x.s])),E=Object.keys(I).sort((a,b)=>(naar.get(a)||0)-(naar.get(b)||0)),ut=[];for(let n=plass();n>TAK&&E.length;){const e=E.shift();n-=I[e].b;ut.push(e)}lagreI();bort(ut)}
  // Er økta ryddet, er bare noen biter av videoen igjen. Her står sekundene slik de er i filen nå, og ingen når stedet er klippet bort.
  const iFil=(x,T)=>opptak.naa?T.map(t=>opptak.naa(x,t)).filter(t=>t!==null):T,spenn=(x,k)=>{const a=iFil(x,[k.t])[0],b=iFil(x,[k.til])[0];return a===undefined&&b===undefined?[]:[a??Math.max(0,b-(k.til-k.t)),b??a+(k.til-k.t)]};
  // Utsnittet husker sekundet det ble funnet på. Det lagres i den opprinnelige tiden, som alt annet som er lest.
  const gammelTid=(x,b)=>b?.s&&x.ku?{...b,s:[opptak.opprinnelig(x,b.s[0]),...b.s.slice(1)]}:b;
  // Bildene som tas vare på før resten av en økt slettes: hver side til en karakter eller et relic, og stedet hvert tall sto.
  const bildetider=id=>{let F={};try{F=JSON.parse(fs.readFileSync(filen(id),'utf8'))||{}}catch{}return[...new Set([...kort(id,true).map(k=>F[k.nr]?.s?.[0]??(k.t+k.til)/2),...(sider(id)||[]).filter(e=>SD.KARAKTER?.test(e.type)||e.type==='relikk').flatMap(e=>[(e.t+e.til)/2,e.til])].map(t=>Math.round(t*10)/10))].sort((a,b)=>a-b)};
  let ser='';const gar=new Map;
  // flere: du venter på dem, så flere letes fram samtidig på en PC med mange kjerner.
  async function hent(id,{stopp,pst,flere}={}){
    const x=finn(id);let K=kort(id),F={};if(indeks()[id])try{F=JSON.parse(await P.readFile(filen(id),'utf8'))||{}}catch{}
    const U={};for(const k of K)if(Object.hasOwn(F,k.nr))U[k.nr]=F[k.nr];const si=b=>{if(ser===id)vis?.(JSON.stringify({id,b}))};if(Object.keys(U).length)si(U);
    const M=K.filter(k=>!(k.nr in U)&&iFil(x,[(k.t+k.til)/2,k.til,k.t]).length);if(!M.length){if(indeks()[id]&&I[id].k!==sum(merke(K)))await legg(id,U,K).catch(e=>logg('pictures of the numbers: '+e.message));return U}
    if(!stopp&&!await ledig())throw Error('EBUSY: a game is open');
    await klar(stopp||new AbortController().signal);await opptak.klar();const A=new AbortController,av=()=>A.abort(),vakt=stopp?0:setInterval(()=>ledig().then(l=>{if(!l)av()}),3e3);if(stopp?.aborted)av();stopp?.addEventListener('abort',av);
    // Tall fra samme side står i samme bilde, og leses av den samme leseren.
    const G=[];for(const k of M){const g=G.at(-1);g&&Math.abs(g.at(-1).t-k.t)<3?g.push(k):G.push([k])}const n=flere?Math.max(1,Math.min(3,G.length,Math.floor(require('os').cpus().length/8))):1,D=Array.from({length:n},()=>[]);G.forEach((g,i)=>D[i%n].push(...g));let har=0,sett=0;
    try{const R=await Promise.allSettled(D.map(d=>kjor({gjor:'utklipp',spill:x.n,ff:opptak.exe,fil:x.f,P:d.map(k=>({nr:k.nr,...(SD.KARAKTER?.test(k.felt)&&k.nr[0]==='s'?{V:k.k,...(k.rettet?{}:{laan:1})}:{}),F:spenn(x,k),T:iFil(x,[(k.t+k.til)/2,k.til,k.t,k.t+.5,Math.max(0,k.t-.5)]),S:[...(k.felt==='funn'&&k.lest?[k.lest]:[]),k.v,...(k.andre||[])].flatMap(v=>skrevet({...k,v}))}))},A.signal,m=>{if(m.nr===undefined)return;if(m.laan){const k=M.find(k=>k.nr===m.nr);laan?.(id,k.k,k.t);sett++}U[m.nr]=gammelTid(x,m.b)||null;har++;if(m.b)sett++;pst?.(har/M.length*100);si({[m.nr]:U[m.nr]})}))),f=R.find(r=>r.status==='rejected');if(f)throw f.reason;
      // Finnes ikke ett eneste tall igjen, er det noe med videoen, og da huskes det ikke.
      if(M.length>3&&!sett)throw Error('none of the numbers were found again')}
    catch(e){if(!A.signal.aborted)logg('pictures of the numbers: '+e.message);throw e}
    finally{clearInterval(vakt);stopp?.removeEventListener('abort',av);K=kort(id);if(sett&&opptak.liste().some(x=>x.id===id))await legg(id,U,K.filter(k=>k.nr in U)).catch(e=>logg('pictures of the numbers: '+e.message))}
    return U}
  // Ett opptak lages bare ett sted om gangen. Åpner du det mens køen holder på med det, følger du med på det samme.
  const ett=(id,o)=>{if(gar.has(id))return gar.get(id);const p=hent(id,o).finally(()=>gar.delete(id));gar.set(id,p);return p};
  const jobb={navn:'utsnitt',flere:'en',etter:['les','kamp','side'],stille:true,finn(){if(!paa())return[];indeks();if(!I)return[];const L=opptak.liste(),finnes=new Set(L.map(x=>x.id));if(L.length)bort(Object.keys(indeks()).filter(id=>!finnes.has(id)));/* Er det nesten fullt, lages bare de som er nyere enn det eldste som ligger der. Det eldste går da ut. */const S=new Map(L.map(x=>[x.id,x.s])),etter=plass()>TAK*.9?Math.min(...Object.keys(indeks()).map(id=>S.get(id)??1/0)):-1/0;
      return L.filter(x=>x.s>etter&&!x.ku&&!ugjort(x)&&!feilet(x.id)&&!gar.has(x.id)).filter(x=>{const K=kort(x.id);return K.length&&indeks()[x.id]?.k!==sum(merke(K))&&fs.existsSync(x.f)}).sort((a,b)=>b.s-a.s).map(x=>({for:x.id,v:1,...(Date.now()-x.s-x.l*1e3>7*864e5?{omigjen:1.5}:{}),vis:{n:x.n,s:x.s}}))},
    kjor:(j,{stopp,pst})=>ett(j.for,{stopp,pst})};
  let nå=null;const HUSK=new Map;
  // Ett tall på siden til en karakter: det samme utsnittet, men bare for det ene. Er tallet rettet, letes det etter det som ble lest. Tallet skal stå på linjen med navnet sitt, så det ikke merkes et annet sted der det samme tallet står.
  // Constellation leses av ikonene, ikke av et tall, så den har ikke noe utsnitt.
  const NAVNET={hp:'\\bhp\\b',atk:'\\batk\\b',def:'\\bdef\\b',em:'elemental\\s*mastery',spd:'\\bspd\\b|speed',krit:'crit\\s*rate',kritskade:'crit\\s*dmg',dmg:'dmg\\s*bonus',vennskap:'friendship'};
  async function etTall(q){
    const{id,type,k,t,felt,i}=q,x=finn(id),e=(sider(id)||[]).find(e=>e.type===type&&e.k===k&&e.t===t);if(!e)throw Error('ENOENT: no such reading');const nr=`t|${type}|${k}|${t}|${felt}|${i??''}`,husk=HUSK.get(id+'|'+nr);if(husk!==undefined)return husk;
    const hoved=felt===(FELT[type]||'v'),lest=hoved?e.feil??verdi(e):e.rf?.[felt]??e.d[felt],v=Array.isArray(lest)?lest[i]:lest;if(type==='constellation'||!tall(v)||!iFil(x,[(e.t+e.til)/2,e.til,e.t]).length)return null;if(!await ledig())throw Error('EBUSY: a game is open');
    const s=[...new Set([String(v),v.toLocaleString('en-US'),v.toFixed(1)])],S=type==='talenter'?[`Lv.${v}`,`Lv. ${v}`,`Level ${v}`]:hoved?[...(e.d.maks?[`Level ${v}/${e.d.maks}`,`Lv.${v}/${e.d.maks}`,`${v}/${e.d.maks}`]:[]),`Level ${v}`,`Lv.${v}`,String(v)]:/^(krit|kritskade|dmg)$/.test(felt)?[...s.map(a=>a+'%'),...s]:s;
    await klar(new AbortController().signal);await opptak.klar();const A=new AbortController,vakt=setInterval(()=>ledig().then(l=>{if(!l)A.abort()}),3e3);let b=null;
    try{await kjor({gjor:'utklipp',ff:opptak.exe,fil:x.f,P:[{nr,T:iFil(x,[(e.t+e.til)/2,e.til,e.t]),S,...(NAVNET[felt]?{N:NAVNET[felt]}:{}),en:type==='talenter'?1:0}]},A.signal,m=>{if(m.nr!==undefined)b=m.b||null})}finally{clearInterval(vakt)}
    HUSK.set(id+'|'+nr,b);return b}
  // Ett opptak om gangen. Et nytt som åpnes, venter på det forrige. Ble køen stoppet midt i, og ingen spill er åpne, lages resten her.
  const utsnitt=id=>{ser=id;const p=(nå||Promise.resolve()).catch(()=>{}).then(async()=>{try{return await ett(id,{flere:true})}catch(e){if(/^E/.test(e.message))throw e;if(!await ledig())throw Error('EBUSY: a game is open');if(e.message!=='AVBRUTT')throw e;return ett(id,{flere:true})}});nå=p;return p.finally(()=>{if(nå===p)nå=null})};
  // Hele skjermen fra et sekund i den opprinnelige videoen. Er det ryddet bort, brukes bildet som ble lagret da.
  async function skjermen(x,t){const D=[],kilde=opptak.bildeKilde?opptak.bildeKilde(x.id,Math.round(t*10)/10):['-ss',t.toFixed(2),'-i',x.f];if(!kilde)throw Error('KLIPPET');await new Promise((r,j)=>{const c=require('child_process').spawn(opptak.exe,['-v','error',...kilde,'-frames:v','1','-vf',"scale='min(1600,iw)':-2",'-q:v','3','-f','mjpeg','-'],{windowsHide:true,stdio:['ignore','pipe','ignore']}),vakt=setTimeout(()=>c.kill(),2e4);c.stdout.on('data',d=>D.push(d));c.on('error',j);c.on('close',()=>{clearTimeout(vakt);r()})});
    if(!D.length)throw Error('no picture at that second');return'data:image/jpeg;base64,'+Buffer.concat(D).toString('base64')}
  // Siden til en karakter slik den sto i spillet, til siden for en ryddet økt (kl-tattvare). Bare sekunder der en slik side er lest.
  async function side(s){
    const m=/^([0-9a-z]{6,24})\|(\d{1,6}(?:\.\d{1,3})?)$/.exec(s),x=m&&finn(m[1]),t=x&&bildetider(x.id).filter(t=>Math.abs(t-m[2])<.2).sort((a,b)=>Math.abs(a-m[2])-Math.abs(b-m[2]))[0];if(t===undefined||t===null)throw Error('ENOENT: no such page');if(!await ledig())throw Error('EBUSY: a game is open');await opptak.klar();return skjermen(x,t)}
  // Hele skjermen fra det sekundet, med stedet tallet sto (valgt av Mathias 2.1.2027, kl-helbilde). Hentes fra videoen når du trykker, og lagres ikke. Et utsnitt fra før vet ikke stedet, så da letes det fram først.
  async function hele(q){
    const{id,nr}=q,x=finn(id),k=kort(id).find(k=>k.nr===nr);if(!k)throw Error('ENOENT: no such number');if(!await ledig())throw Error('EBUSY: a game is open');await opptak.klar();
    let u=null;try{u=JSON.parse(await P.readFile(filen(id),'utf8'))?.[nr]}catch{}
    if(u&&!u.s&&iFil(x,[(k.t+k.til)/2,k.til,k.t]).length){await klar(new AbortController().signal);const A=new AbortController,vakt=setInterval(()=>ledig().then(l=>{if(!l)A.abort()}),3e3);try{await kjor({gjor:'utklipp',spill:x.n,ff:opptak.exe,fil:x.f,P:[{nr,F:spenn(x,k),T:iFil(x,[(k.t+k.til)/2,k.til,k.t]),S:[...(k.felt==='funn'&&k.lest?[k.lest]:[]),k.v,...(k.andre||[])].flatMap(v=>skrevet({...k,v}))}]},A.signal,m=>{if(m.b)u=gammelTid(x,m.b)})}finally{clearInterval(vakt)}}
    const t=u?.s?.[0]??(k.t+k.til)/2,b=await skjermen(x,t);return{b,t,...(u?.s?{r:u.s.slice(1)}:{})}}
  const ettTall=t=>{const q=JSON.parse(t),p=(nå||Promise.resolve()).catch(()=>{}).then(()=>etTall(q));nå=p;return p.finally(()=>{if(nå===p)nå=null})};
  return{kort,liste,jobb,svarer,bildetider,
    LES:{'lestside:':t=>{const p=(nå||Promise.resolve()).catch(()=>{}).then(()=>side(t));nå=p;return p.finally(()=>{if(nå===p)nå=null})},'lestnaa:':id=>JSON.stringify(naa(id)),'lestsvarene:':()=>JSON.stringify(svar()),'lesthele:':async t=>{const q=JSON.parse(t),p=(nå||Promise.resolve()).catch(()=>{}).then(()=>hele(q));nå=p;return JSON.stringify(await p.finally(()=>{if(nå===p)nå=null}))},'lesttall:':async t=>JSON.stringify(await ettTall(t)),'lestkontroll:':()=>JSON.stringify(liste()),'lestutsnitt:':async id=>{const U=await utsnitt(id),ut={};for(const k of kort(id))ut[k.nr]=U[k.nr]||null;return JSON.stringify(ut)}},
    glem:id=>{bort([id]);svarBort(id);for(const k of HUSK.keys())if(k.startsWith(id+'|'))HUSK.delete(k)}};
};
