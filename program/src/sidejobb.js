// Jobben som leser sidene i spillene: karakterer, oppdrag, belønninger, valuta og hvor langt du er kommet. Den går etter de andre tallene, i den samme køen, og stopper når et spill starter.
// Funnene ligger i opptak/sider/<id>.json. Bare feltene i sider.js lagres, aldri annen tekst fra skjermen. I Neverness to Everness klippes bildet av karakteren ut av opptaket når siden Characters trenger det, og blir på PC-en.
const tall=Number.isFinite,erO=x=>x&&typeof x==='object'&&!Array.isArray(x),ID=/^[0-9a-z]{6,24}$/;
module.exports=({fs,path,ROT,spawn,ledig,opptak,SD,klar,kjor,les,skriv,iro,slettet,dekket,paa,logg,si,GI,SN,kjede})=>{
  const V=SD.VERSJON,vn=SD.versjon||(()=>V),MAPPE=path.join(ROT,'sider'),fil=(id,del)=>path.join(MAPPE,id+(del?'.del':'')+'.json');let cache=null,skadet=new Set;
  // Et navn som er lest litt feil, rettes også i det som alt er lagret, så karakteren ikke står flere ganger.
  const RN=SD.navnerett?.(GI),SR=SN&&SD.navnerett?.(Object.values(SN).reduce((a,x)=>{/* Trailblazer og March 7th finnes i flere Paths. */(a[x[0]]||=['',[]])[1].push(x[2]);return a},{})),ANDRE=new Map,folk=(n,e)=>{const S=SD.finnSpill(n),s=S?.navn;if(S?.folk&&!ANDRE.has(s))ANDRE.set(s,SD.navnerett(S.folk,S.kalles));const R=s==='Genshin Impact'?RN:s==='Honkai: Star Rail'?SR:ANDRE.get(s);return R?R(e):e};
  // Et tall som ikke kan stemme, er ikke sikkert. Filen røres ikke, og det Mathias har rettet, står. Se umulig og motsagt i sider.js.
  const NAVN=new Map,navnene=s=>{if(!NAVN.has(s))NAVN.set(s,new Set((s==='Genshin Impact'?Object.keys(GI||{}):s==='Honkai: Star Rail'?Object.values(SN||{}).map(x=>x[0]):Object.keys(SD.SPILL.find(x=>x.navn===s)?.folk||{})).map(SD.fold)));return NAVN.get(s)};
  const sikre=o=>{const s=SD.finnSpill(o.n)?.navn;return o.e.map(e=>e.sikker&&!e.rettet&&SD.umulig(s,e,o.s+e.til*1e3,navnene(s))?{...e,sikker:false}:e)},klasse=(s,k)=>s==='Genshin Impact'&&GI&&Object.hasOwn(GI,k)?GI[k][2]:null;
  // Det som ikke stemmer med de andre opptakene, regnet ut sist noe ble endret.
  let avvist=null;const merket=(e,id)=>`${id}|${e.type}|${e.k}|${e.t}`;
  const gyldig=o=>erO(o)&&tall(o.v)&&tall(o.s)&&tall(o.l)&&typeof o.n==='string'&&Array.isArray(o.e)&&o.e.every(e=>erO(e)&&tall(e.t)&&tall(e.til)&&typeof e.type==='string'&&typeof e.k==='string'&&e.k.length<=80&&erO(e.d));
  const alle=()=>{if(cache)return cache;const M=new Map;let N;try{N=iro(()=>fs.readdirSync(MAPPE))}catch(e){if(e.code!=='ENOENT')throw e;N=[]}
    for(const n of N){const m=/^([0-9a-z]{6,24})\.json$/.exec(n);if(!m)continue;const t=iro(()=>fs.readFileSync(path.join(MAPPE,n),'utf8'));try{const o=JSON.parse(t);if(!gyldig(o))throw 0;o.e=folk(o.n,o.e);M.set(m[1],o)}catch{skadet.add(m[1]);logg(`${n} is damaged`)}}return cache=M};
  const borte=id=>slettet(id)||alle().get(id)?.slettet;
  const ugjort=()=>{if(!paa())return[];let L;try{L=opptak.liste()}catch{return[]}/* En økt som er lest og så slettet, dekker fortsatt klippene fra den. */const A=[...L,...alle().values()];return L.filter(x=>SD.finnSpill(x.n)&&fs.existsSync(x.f)&&!borte(x.id)&&!((alle().get(x.id)?.v||0)>=vn(x.n))&&!dekket(x,A)).sort((a,b)=>b.s-a.s)};
  const jobb={navn:'side',etter:['les','kamp'],finn:()=>ugjort().map(x=>({for:x.id,v:vn(x.n),...(alle().get(x.id)?.v?{omigjen:1}:{}),vis:{n:x.n,s:x.s}})),
    async kjor(j,{stopp,pst}){
      await klar(stopp);await opptak.klar();const x=opptak.liste().find(x=>x.id===j.for),T0=Date.now();if(!x)return;let A=les(fil(x.id,1));const v=vn(x.n);if(A?.v!==v||!Array.isArray(A.R))A={v,til:0,R:[]};
      if(A.til<x.l)await kjor({gjor:'sider',ff:opptak.exe,fil:x.f,spill:x.n,l:x.l,fra:A.til},stopp,m=>{A.R.push(...m.R);A.til=Math.max(A.til,m.til);if(m.antall)A.n=m.antall;pst(A.til/x.l*100);if(!m.ferdig)skriv(fil(x.id,1),A)});
      // Det som bare sto i ett bilde, leses om igjen til to lesinger er enige.
      const samle=()=>SD.samle(A.R.map(r=>({...r,e:folk(x.n,r.e)}))),T=[...new Set(samle().filter(e=>!e.sikker).map(e=>e.t))].filter(t=>!(A.om||=[]).includes(t));if(T.length)await kjor({gjor:'siderom',ff:opptak.exe,fil:x.f,spill:x.n,T},stopp,m=>{if(m.ferdig)return;A.R=A.R.filter(r=>Math.abs(r.t-m.om)>.01||!m.R.length).concat(m.R);A.om.push(m.om);skriv(fil(x.id,1),A)});
      if(!opptak.liste().some(y=>y.id===x.id)||borte(x.id))return void fs.rmSync(fil(x.id,1),{force:true});
      // Det Mathias har rettet, står, også når opptaket leses på nytt.
      const gamle=(alle().get(x.id)?.e||[]).filter(e=>e.rettet),e=[...samle().filter(n=>!gamle.some(g=>g.type===n.type&&g.k===n.k&&g.t<=n.til+20&&g.til>=n.t-20)),...gamle].sort((a,b)=>a.t-b.t),o={v,n:x.n,type:x.type,s:x.s,l:x.l,e};skriv(fil(x.id),o);alle().set(x.id,o);avvist=null;for(const k of[...hel?.keys()||[]])if(k.startsWith(x.id+'|'))hel.delete(k);maler=null;fs.rmSync(fil(x.id,1),{force:true});logg(`pages in ${x.id}: ${e.length} found, ${e.filter(e=>e.sikker).length} certain, ${A.n||0} pictures read in ${Math.round((Date.now()-T0)/1e3)} s`);si?.()}};
  // Dagens oppdrag i den samme formen som de andre tallene, så dagen hukes av på samme måte.
  const daglig=id=>{const o=alle().get(id);return o&&!o.slettet?SD.daglig({...o,e:sikre(o)}):[]};
  // Alt som er sikkert, eldste først, med spillet, når det sto der, og hvilket opptak det er fra.
  // To klipp kan vise den samme kampen. Den telles én gang, med det som ble lest best, og med et opptak som fortsatt finnes.
  const enKamp=L=>{const ut=[];let siste=new Map,har;for(const e of L){const f=e.type==='kamp'&&siste.get(e.spill);if(e.type!=='kamp'||!f||f.id===e.id||e.kl-f.kl>5e3){if(e.type==='kamp')siste.set(e.spill,e);ut.push(e);continue}
      har||=new Set(opptak.liste().map(x=>x.id));const god=x=>(Number.isFinite(x.d.sek)?100:0)+(x.d.hvem?.length||0),b=god(e)>god(f)?e:f,a=b===e?f:e,y=!har.has(b.id)&&har.has(a.id)?{...b,id:a.id,t:a.t}:b;ut[ut.lastIndexOf(f)]=y;siste.set(e.spill,y)}return ut};
  // Det Mathias har rettet, går foran: også når et klipp viser det samme øyeblikket, og når et senere opptak gjør den samme feilen om igjen. Et nytt tall, som et høyere nivå, gjelder som før.
  const FELT={karakter:'niva',vaapen:'niva',talenter:'nivaer',kort:'igjen',utforsk:'pst'},STAAR=/^(karakter|vaapen|talenter|constellation|affinitiv|utforsk)$/,lik=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
  const rettede=L=>{const M=new Map,n=e=>`${e.spill}|${e.type}|${e.k}|${e.type==='vaapen'?e.d.navn:''}`;for(const e of L)if(e.rettet)M.set(n(e),[...(M.get(n(e))||[]),e]);
    // Har en senere lesing vist et annet tall enn både feilen og rettelsen, er karakteren kommet videre, og rettelsen gjelder ikke det som leses etterpå.
    const over=new Set;return L.map(({kl0,rettet,feil,n:_,...e})=>{const R=!rettet&&M.get(n(e)),f=FELT[e.type]||'v',gir=r=>({...e,d:{...e.d,[f]:r.d[f]}});if(!R)return e;const samme=R.find(r=>r.id!==e.id&&r.kl0<=e.kl+5e3&&r.kl>=kl0-5e3);if(samme)return gir(samme);
      const r=STAAR.test(e.type)&&R.findLast(r=>r.kl<=e.kl);if(!r||r.feil===undefined||over.has(r))return e;if(lik(r.feil,e.d[f]))return gir(r);if(!lik(r.d[f],e.d[f]))over.add(r);return e})};
  // Laget i en kamp er lagret som små merker, og får navn her. Er en karakter først sett på siden sin i et senere opptak, får de gamle kampene også navnet.
  const uten=e=>{if(e.type!=='kamp'||!e.d.lag)return e;const{lag,...d}=e.d;return{...e,d}};let maler=null;
  // Er alle fire kjent, huskes navnene på disken, så det ikke regnes på nytt ved hver oppstart. De andre prøves igjen når en ny karakter er sett, men bare de nyeste.
  const LAG=path.join(ROT,'lagnavn.json');let hel=null;
  const medLag=L=>{const M={};for(const e of L)if(e.type==='merke'&&typeof e.d.m==='string')((M[e.spill]||={})[e.k]||=[]).push(e.d.m);const n=Object.values(M).reduce((a,x)=>a+Object.values(x).flat().length,0)+'|'+L.findLast(e=>e.type==='merke')?.kl;if(maler?.n!==n)maler={n,M:Object.fromEntries(Object.entries(M).map(([s,x])=>[s,SD.rensMaler(x)])),K:new Map};
    if(!hel){const o=les(LAG);hel=new Map(Object.entries(erO(o)?o:{}).filter(([,N])=>Array.isArray(N)&&N.length<9&&N.every(n=>typeof n==='string')))}let ny=false,igjen=100;
    const ut=[...L].reverse().filter(e=>e.type!=='merke').map(e=>{if(e.type!=='kamp'||!Array.isArray(e.d.lag))return e;const i=e.id+'|'+e.t,T=maler.M[e.spill];let N=hel.get(i)||maler.K.get(i);if(!N&&T&&igjen-->0){N=SD.lagnavn(T,e.d.lag.filter(m=>typeof m==='string'));if(N.length===4&&N.every(Boolean)){hel.set(i,N);ny=true}else maler.K.set(i,N)}const u=uten(e);return N?.some(Boolean)?{...u,d:{...u.d,lag:N}}:u}).reverse();
    if(ny)try{skriv(LAG,Object.fromEntries(hel))}catch(e){logg(`the names of the teams were not saved: ${e.message}`)}return ut};
  const stemmer=L=>{const R=rettede(L),H=R.map((e,i)=>({...e,kl0:L[i].kl0,n:L[i].n,rettet:L[i].rettet})),M=SD.motsagt(H,{kjede,klasse});avvist=new Set([...M].map(e=>merket(e,e.id)));return R.filter((e,i)=>!M.has(H[i]))};
  const sikkert=()=>stemmer([...alle()].flatMap(([id,o])=>o.slettet?[]:sikre(o).filter(e=>e.sikker).map(e=>({id,spill:SD.finnSpill(o.n)?.navn||o.n,type:e.type,k:e.k,d:e.d,t:e.t,kl0:o.s+e.t*1e3,kl:Math.round(o.s+e.til*1e3),rettet:e.rettet,feil:e.feil,n:e.n}))).sort((a,b)=>a.kl-b.kl)),funn=()=>medLag(enKamp(sikkert()));
  // Et tall som er rettet, er sikkert. Nivåer kan ikke gå over taket.
  const rett=(id,type,k,t,v)=>{const o=alle().get(id),e=o?.e.find(e=>e.type===type&&e.k===k&&e.t===t);if(!e)throw Error('ENOENT: no such reading');const f=FELT[type]||'v',maks=e.d.maks||(type==='utforsk'?100:type==='pass'||type==='oppdrag'||type==='dag'?e.d.tak:type==='constellation'?6:type==='affinitiv'?1:0)||1e10,god=v=>Number.isInteger(v)&&v>=0&&v<=maks;
    if(Array.isArray(e.d[f])?!(Array.isArray(v)&&v.length===e.d[f].length&&v.every(god)):!god(v))throw Error('EINVAL: number');if(e.feil===undefined&&!lik(e.d[f],v))e.feil=e.d[f];e.d={...e.d,[f]:v};e.sikker=true;e.rettet=1;avvist=null;skriv(fil(id),o);si?.()};
  // Bildet av en karakter fra siden Info i Neverness to Everness. Bare karakteren midt på skjermen er med, aldri menyen, tallene eller UID-en. Siden snur karakteren når den åpnes, så det bildet der siden hadde stått lengst, er best.
  const bilde=async t=>{const[navn,stor]=t.split('|'),L=opptak.liste(),E=[...alle()].flatMap(([id,o])=>{const x=!o.slettet&&!slettet(id)&&SD.finnSpill(o.n)?.navn==='Neverness to Everness'&&L.find(x=>x.id===id);return x&&fs.existsSync(x.f)?o.e.filter(e=>e.type==='karakter'&&e.sikker&&e.k===navn).map(e=>({f:x.f,t:e.til,varte:e.til-e.t})):[]}).sort((a,b)=>b.varte-a.varte)[0];
    if(!E)throw Error('ENOENT: no picture');if(ledig&&!await ledig())throw Error('EBUSY: a game is open');await opptak.klar();const[b,h,x,y]=stor==='stor'?[1000,562,290,90]:[560,560,620,90];
    const d=await new Promise((r,j)=>{const D=[],c=spawn(opptak.exe,['-v','error','-ss',E.t.toFixed(2),'-i',E.f,'-an','-frames:v','1','-vf',`crop=iw*${b}/1920:ih*${h}/1080:iw*${x}/1920:ih*${y}/1080`,'-c:v','png','-f','image2pipe','-'],{windowsHide:true,stdio:['ignore','pipe','ignore']}),s=setTimeout(()=>c.kill(),2e4);c.stdout.on('data',b=>D.push(b));c.on('error',e=>{clearTimeout(s);j(e)});c.on('close',()=>{clearTimeout(s);r(Buffer.concat(D))})});
    return d.length>99&&d.length<12e6&&d.readUInt32BE(0)===0x89504e47?'data:image/png;base64,'+d.toString('base64'):''};
  return{jobb,VERSJON:V,versjon:vn,har:id=>alle().get(id)?.v>0,bilde,rett,ett:id=>{const o=alle().get(id);if(!o||o.slettet)return[];if(!avvist)sikkert();return sikre(o).filter(e=>e.type!=='merke').map(e=>uten(e.sikker&&avvist.has(merket(e,id))?{...e,sikker:false}:e))},funn,daglig,ferdig:x=>!SD.finnSpill(x.n)||(alle().get(x.id)?.v||0)>=vn(x.n),ugjort:id=>ugjort().some(x=>x.id===id),
    alt:()=>Object.fromEntries([...alle()].filter(([,o])=>!o.slettet)),
    glem:id=>fs.rmSync(fil(id,1),{force:true}),
    // Når tallene til spillet slettes, går disse også. Et opptak som fortsatt finnes, får et tomt funn, så det ikke leses på nytt.
    slett:(med,helt)=>{hel=new Map;maler=avvist=null;fs.rmSync(LAG,{force:true});const L=opptak.liste();alle();for(const id of[...skadet]){const x=L.find(x=>x.id===id);if(helt||x&&med(x)){fs.rmSync(fil(id,1),{force:true});fs.rmSync(fil(id),{force:true});skadet.delete(id)}}
      for(const x of L)if(SD.finnSpill(x.n)&&med(x)&&!alle().has(x.id))alle().set(x.id,{v:0,n:x.n,type:x.type,s:x.s,l:x.l,e:[]});
      for(const[id,o]of[...alle()])if(med(o)){fs.rmSync(fil(id,1),{force:true});if(L.some(x=>x.id===id)){const t={v:o.v,n:o.n,type:o.type,s:o.s,l:o.l,e:[],slettet:1};skriv(fil(id),t);alle().set(id,t)}else{fs.rmSync(fil(id),{force:true});alle().delete(id)}}},
    // Fra en sikkerhetskopi, eller når du angrer. Det som er her, står. Angrer du, leses også de opptakene som ikke var lest da du slettet.
    hent:(K,angre)=>{avvist=null;for(const[id,o]of Object.entries(erO(K)?K:{}))if(ID.test(id)&&SD.finnSpill(o?.n||'')&&gyldig(o)&&!o.slettet&&(!alle().has(id)||alle().get(id).slettet)){const x={v:o.v,n:o.n,type:o.type==='klipp'?'klipp':'okt',s:o.s,l:o.l,e:folk(o.n,o.e)};skriv(fil(id),x);alle().set(id,x)}
      if(angre)for(const[id,o]of[...alle()])if(o.slettet&&angre(o)){fs.rmSync(fil(id),{force:true});alle().delete(id)}}};
};
