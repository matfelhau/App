/* Tallene fra opptakene, til undersidene for ett spill på All stats og til den lille delen i Library. Settes inn foran start.js av build.py. */
// Filen regner bare ut tall. Rammen (allstat.js) tegner dem. Bare Honkai: Star Rail er med ennå. Alt kommer fra kampene MAYA har lest fra opptakene, og et tall som ikke er lest, vises aldri som 0.
const SVSPILL=/star ?rail/i;let svNavnS={},svK=[],svF={},svR=[],svB={},svLaster=0,svSist=0,svM=null,svTekst=null;
const svAdr=(n,...r)=>['stats/games/'+encodeURIComponent(n),...r.map(encodeURIComponent)].join('/');
// Etter et år er dette flere megabyte. Er teksten den samme som sist, står alt som er regnet ut, og siden åpnes med en gang.
async function svLes(){
  if(!own||!loaded)return;svSist=Date.now();const nr=++svLaster,st=store,T=[];for(const k of['lestkamper:','lestrunder:','lestsider:','lestfolk:','bdnavn:','lestusikre:','lestmerker:'])T.push(await desk.fs.readFile(k,'utf8').catch(()=>''));if(nr!==svLaster||st!==store)return;
  if(svTekst?.st===st&&T.every((t,i)=>t===svTekst.T[i]))return svForut();svTekst={st,T};const les=(i,tom)=>{try{return JSON.parse(T[i])||tom}catch{return tom}},K=les(0,{}),R=les(1,[]),GL=les(2,[]),GF=les(3,{}),BN=les(4,{}),US=les(5,[]),usFoer=JSON.stringify(gkUs);{const M=les(6,{});clLest=erObj(M)?M:{};if(page==='clips')setTimeout(soft);setTimeout(kvOyNy)}gkUs=Array.isArray(US)?US.filter(u=>erObj(u)&&typeof u.k==='string'&&erObj(u.d)&&Number.isFinite(u.kl)):[];
  const tall=Number.isFinite,k=erObj(K)&&Array.isArray(K.kamper)?K.kamper.filter(k=>erObj(k)&&tall(k.s)&&tall(k.e)&&tall(k.skade)&&Array.isArray(k.angrep)&&Array.isArray(k.lag)&&typeof k.n==='string'):[],f=erObj(K.folk)?K.folk:{},r=Array.isArray(R)?R.filter(x=>erObj(x)&&tall(x.kl)&&tall(x.v)&&tall(x.tak)&&typeof x.spill==='string'):[],foer=JSON.stringify([svK,svF,svR]),gkNy=gkTaImot(GL,GF,BN);
  svNavnS=erObj(K.slag)?K.slag:{};svK=k;svF=f;svR=r;svM=null;if((gkNy||JSON.stringify(gkUs)!==usFoer||JSON.stringify([svK,svF,svR])!==foer)&&(['stats','spill','utenom','uka','kveld','okter'].includes(page)||page==='pc-tid'&&pcFane==='pckal')){if(typeof alsM==='object')alsM.t=0;draw()}svForut();
}
addEventListener('hashchange',()=>{if(/^#(stats|spill)\b/.test(location.hash)){svLes();svBHent()}});
/* ---------- Bildene av karakterene ---------- */
// Hvert bilde hentes én gang, aldri mens et spill er foran, og blir liggende på PC-en. Det store hentes først når du åpner siden til karakteren.
const svBProvd=new Map,svBFil=(id,s)=>`${DIR}/${gkBildeId.test(id)?'':'srbilde-'}${id}${s?'-stor':''}.txt`,svBOk=u=>typeof u==='string'&&/^data:image\/(webp|png);base64,/.test(u);let svBGang=false;
const svBHer=()=>{const m=/^#stats\/games\/[^/]+\/characters\/(\d{4}|(?:gi|nt|bd)[A-Za-z0-9]+)$/.exec(location.hash);return m?m[1]:''};
// Kom det ikke noe bilde, spørres det ikke igjen. Svarte de ikke, prøves det på nytt etter en halv time.
const svBVent=k=>{const t=svBProvd.get(k);return t===0||alderNaa(t)<18e5};
// Bildene som ligger på PC-en, leses alle på én gang, og siden tegnes én gang når de er klare. Bare de som mangler, hentes fra nettet, fire om gangen.
const svBIder=()=>{const h=svBHer();return[...(h?[h+'S']:[]),...(svM?.P||[]).map(x=>x.id),...gkAlle().flatMap(x=>[x.id,...(x.drakter||[]).map(d=>d.id)]),...[...gkM.values()].flatMap(D=>D?.B?bruBannerId(D):[])].filter((k,i,A)=>(/^\d{4}S?$/.test(k)||gkBildeId.test(k)&&(!k.startsWith('bd')||bruBildeId(k.replace(/S$/,''))))&&!svB[k]&&!svBVent(k)&&A.indexOf(k)===i)};
async function svBHent(){
  if(svBGang||!own||demo||!loaded||!svM&&!gkM.size)return;svBGang=true;const del=k=>{const s=k===svBHer()+'S';return[s?k.slice(0,-1):k,s]};
  try{for(let L;(L=svBIder()).length;){
    const naa=L.map(k=>[k,...del(k)]),lest=await Promise.all(naa.map(async([k,id,s])=>{try{const u=await desk.fs.readFile(id.startsWith('nt')?svBNFil(id,s):svBFil(id,s),'utf8');if(svBOk(u))return svB[k]=u}catch{}})),M=naa.filter((_,i)=>!lest[i]);if(M.length<naa.length)svBTegn();if(!M.length)continue;if(playing())break;
    let nytt=0;const en=async()=>{for(let x;x=M.shift();){if(playing())return;const[k,id,s]=x,gi=gkBildeId.test(id)?gkAlle().find(x=>x.id===id)?.navn:'';
      if(id.startsWith('bd')){if(await svBBd(k,id,s)){nytt++;if(s)svBTegn()}continue}
      if(id.startsWith('nt')&&gi&&await svBNte(k,id,s,gi)){nytt++;if(s)svBTegn();continue}
      try{const r=await desk.fs.readFile(`${gi?(id.startsWith('nt')?'lestbilde:':'gibilde:')+gi:'srbilde:'+id}${s?'|stor':''}`,'utf8');if(svBOk(r)){const i=new Image;i.src=r;await i.decode();const m=Math.min(1,(s?1280:256)/i.naturalWidth),c=document.createElement('canvas');c.width=Math.round(i.naturalWidth*m);c.height=Math.round(i.naturalHeight*m);const g=c.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(i,0,0,c.width,c.height);const u=c.toDataURL('image/webp',.86);await desk.fs.writeFile(svBFil(id,s),u,'utf8').catch(()=>{});if(svBOk(u)){svB[k]=u;nytt++;if(s)svBTegn()}}svBProvd.set(k,0)}catch(e){console.warn(e);svBProvd.set(k,Date.now())}}};
    await Promise.all([en(),en(),en(),en()]);if(nytt)svBTegn();if(playing())break}}
  finally{svBGang=false}
}
// Brown Dust 2: det store bildet er 2 til 1 med ansiktet midt på, og ikonet er klippet ut rundt ansiktet. Et spyd eller et sverd ved siden av hodet skal ikke flytte utsnittet, så bare midten avgjør hvor toppen er.
async function svBBd(k,id,s){
  try{const r=await desk.fs.readFile('bdbilde:'+bruBildeId(id),'utf8');if(!svBOk(r)){svBProvd.set(k,0);return false}let u=r;
    if(!s){const i=new Image;i.src=r;await i.decode();const W=i.naturalWidth,H=i.naturalHeight,S=Math.round(H*.625),X=Math.round((W-S)/2),c=document.createElement('canvas');c.width=W;c.height=H;let g=c.getContext('2d',{willReadFrequently:true});g.drawImage(i,0,0);const D=g.getImageData(X,0,S,H).data;let y=0;while(y<H&&!Array.from({length:S},(_,x)=>D[(y*S+x)*4+3]).some(a=>a>40))y++;
      const Y=Math.max(0,Math.min(y-Math.round(H*.02),Math.round(H*.18)));c.width=c.height=256;g=c.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(i,X,Y,S,S,0,0,256,256);u=c.toDataURL('image/webp',.9)}
    if(!svBOk(u))return false;await desk.fs.writeFile(svBFil(id,s),u,'utf8').catch(()=>{});svB[k]=u;return true}catch(e){console.warn(e);svBProvd.set(k,Date.now());return false}
}
// Neverness to Everness: det offisielle ikonet går foran bildet fra opptaket, som blir stående når det ikke finnes noe ikon eller nettet er borte.
const svBNFil=(id,s)=>`${DIR}/ikon-${id}${s?'-stor':''}.txt`;
// Hovedkarakteren står med navnet du ga den selv, så det finnes ikke i listen. Den er Cosmos og Solid. Er det flere slike uten et kjent navn, kan de ikke skilles, og da brukes bildet fra opptaket.
const svBMeg=async navn=>{const L=[...new Set(gkAlle().filter(x=>/^nt/.test(x.id)&&x.element==='Cosmos'&&x.art==='Solid').map(x=>x.navn))];if(!L.includes(navn))return false;for(const n of L)if(n!==navn&&!await desk.fs.readFile('ntebilde:'+n,'utf8'))return false;return true};
async function svBNte(k,id,s,navn){
  try{const u=await desk.fs.readFile(svBNFil(id,s),'utf8');if(svBOk(u)){svB[k]=u;return true}}catch{}
  try{const spor=n=>desk.fs.readFile(`ntebilde:${n}${s?'|stor':''}`,'utf8');let r=await spor(navn);if(!r&&await svBMeg(navn))r=await spor('Zero');if(svBOk(r)){const i=new Image;i.src=r;await i.decode();
    // Det store er hele figuren i høyden. Toppen er med hodet og overkroppen, i samme form som bildene fra opptakene.
    const h=s?Math.min(i.naturalHeight,Math.round(i.naturalWidth*.5625)):i.naturalHeight,m=Math.min(1,(s?1280:256)/i.naturalWidth),c=document.createElement('canvas');c.width=Math.round(i.naturalWidth*m);c.height=Math.round(h*m);const g=c.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(i,0,0,i.naturalWidth,h,0,0,c.width,c.height);const u=c.toDataURL('image/webp',.9);if(svBOk(u)){await desk.fs.writeFile(svBNFil(id,s),u,'utf8').catch(()=>{});svB[k]=u;return true}}}catch(e){console.warn(e)}
  try{const u=await desk.fs.readFile(svBFil(id,s),'utf8');if(svBOk(u)){svB[k]=u;return true}}catch{}return false;
}
// Bildene gjøres klare når MAYA starter og når et opptak er lest, så de står der når du åpner siden.
function svForut(){if(!own||demo||!loaded)return;setTimeout(smkSe);for(const n in store.apps)if(catOf(n)==='Spill')if(SVSPILL.test(n))svData(n);else if(gkSpill(n))gkData(n);svBHent();svIkoner()}
// Ikonene til filtrene, våpen, talenter og relics også: delene regnes ut én gang, og da melder hvert ikon seg selv. De hentes bare én gang, og aldri mens et spill er foran.
function svIkoner(){
  for(const[n,D]of gkM)if(D)for(const x of D.P){for(const[f,v]of[['element',x.element],['vaapen',x.vtype],['arc',x.art]])if(v)tkVerdier(n,f,[v]);for(const g of[x.vaapen,x.talenter,x.artifakter].some(Boolean)?gkKarakter(x,n).grupper:[])if(g.eget)g.eget()}
  if(svM)for(const x of svM.P){const F=svF[x.id];if(F){tkVerdier(svM.n,'element',[F[1]].filter(Boolean));tkVerdier(svM.n,'path',[F[2]].filter(Boolean))}for(const g of kabgGrupper(x))if(g.eget)g.eget();kabgUtSr(x.bygg)?.lys()}
}
const svBTegn=()=>{if(typeof alsM==='object')alsM.t=0;if(['stats','spill','events','gacha','utenom','uka','kveld','okter'].includes(page))soft()};
/* ---------- Kampene ---------- */
const svFolk=id=>svF[id]?.[0]||'';
// Runden får navnet på utfordringen fra en annen kamp i samme runde når den ikke sto på skjermen.
function svData(n){
  if(!SVSPILL.test(n)||skjultSpill(n))return null;if(own&&loaded&&Math.abs(Date.now()-svSist)>6e4){svSist=Date.now();setTimeout(svLes)}if(svM)return svM;const K=svK.filter(k=>SVSPILL.test(k.n)).sort((a,b)=>b.s-a.s),bygg=kabgSr();if(!K.length&&!svR.length&&!bygg.size)return null;
  const mod=new Map;for(const k of K){const r=k.runde||k.res?.runde,m=k.modus||k.res?.modus;if(r&&m)mod.set(r,m)}
  const L=K.map(k=>{const runde=k.runde||k.res?.runde||'',modus=k.modus||k.res?.modus||mod.get(runde)||'',noder=k.res?.noder,node=noder?.length||k.node||0;return{...k,runde,modus,node,grad:k.grad||k.res?.grad||0,poeng:noder?noder.at(-1):null,sum:k.res?.poeng??null,sekunder:Math.round((k.e-k.s)/1e3),folk:[...new Set([...k.lag.map(x=>x.id),...k.angrep.map(a=>a.hvem)].filter(Boolean))],hva:k.sted||[modus||runde,node?`node ${node}`:''].filter(Boolean).join(', ')||'Fight'}});
  const P=new Map,p=id=>P.get(id)||P.set(id,{id,skade:0,ant:0,topp:null,kamper:[],best:null,trekk:new Map}).get(id);
  for(const k of L){for(const id of k.folk){const x=p(id);x.kamper.push(k);if(k.sum!==null&&(!x.best||k.sum>x.best.sum))x.best=k}
    for(const a of k.angrep)if(a.hvem){const x=p(a.hvem),t=x.trekk.get(a.navn)||x.trekk.set(a.navn,{navn:a.navn,type:a.type||'',skade:0,ant:0,topp:0}).get(a.navn);x.skade+=a.v;x.ant++;t.skade+=a.v;t.ant++;t.topp=Math.max(t.topp,a.v);if(!x.topp||a.v>x.topp.v)x.topp={...a,k}}}
  // Karakterer du har åpnet siden til, er med også uten en kamp.
  for(const[id,b]of bygg)p(id).bygg=b;
  const A=L.flatMap(k=>k.angrep.map(a=>({...a,k}))).sort((a,b)=>b.v-a.v);
  setTimeout(svBHent);return svM={n,K:L,A,P:[...P.values()].sort((a,b)=>b.skade-a.skade||b.kamper.length-a.kamper.length),skade:add(L.map(k=>k.skade)),siden:L.length?key(L.at(-1).s):''};
}
const svHel=t=>({html:`<span class="svh">${esc(t)}</span>`}),svKort=v=>v>=1e6?nf(v/1e6,1)+' M':v>=1e4?nf(v/1e3,0)+' K':nf(v),svVar=s=>s<60?s+' s':`${Math.floor(s/60)} min${s%60?` ${s%60} s`:''}`,svKl=t=>{const d=new Date(t);return`${p2(d.getHours())}:${p2(d.getMinutes())}`};
const svPers=(D,id)=>({navn:svFolk(id),bilde:svBilde(id),gaa:svAdr(D.n,'characters',id)});
// Nye tall hentes når du går til siden, og ellers høyst én gang i minuttet mens den brukes.
// Bildet av karakteren. Finnes det ikke, står forbokstavene, aldri et annet bilde.
// Små ruter får en kopi i akkurat den størrelsen skjermen viser. Nettleseren krymper 256 punkter til 30 ganske grovt, så her tas snittet av alle punktene under hvert nye punkt.
const svSm=new Map;let svSmGang=false;
const svLiten=(id,n)=>{const u=svB[id],p=Math.min(256,Math.round(n*(devicePixelRatio||1))),k=id+'|'+p;if(!u)return'';let x=svSm.get(k);if(x?.fra!==u){svSm.delete(k);svSm.set(k,x={fra:u,til:'',p});if(!svSmGang){svSmGang=true;setTimeout(svSmaa)}}return x.til||u};
function svKrymp(D,W,H,n){
  const S=Math.min(W,H),ox=(W-S)/2,oy=(H-S)/2,f=S/n,ut=new Uint8ClampedArray(n*n*4),del=(o,M)=>Array.from({length:n},(_,i)=>{const a=o+i*f,b=a+f,L=[];for(let q=Math.floor(a+1e-9);q<Math.min(M,Math.ceil(b-1e-9));q++)L.push([q,Math.min(q+1,b)-Math.max(q,a)]);return L}),X=del(ox,W),Y=del(oy,H);
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){let r=0,g=0,b=0,a=0,v=0;for(const[q,h]of Y[y])for(const[z,w]of X[x]){const o=(q*W+z)*4,A=D[o+3]*w*h;r+=D[o]*A;g+=D[o+1]*A;b+=D[o+2]*A;a+=A;v+=w*h}const o=(y*n+x)*4;if(a){ut[o]=r/a;ut[o+1]=g/a;ut[o+2]=b/a}ut[o+3]=a/v}
  return ut;
}
async function svSmaa(){
  let nytt=0;try{for(const x of svSm.values()){if(x.til||x.feil)continue;try{const i=new Image;i.src=x.fra;await i.decode();const W=i.naturalWidth,H=i.naturalHeight,n=x.p,c=document.createElement('canvas');if(Math.min(W,H)<=n){x.til=x.fra;continue}c.width=W;c.height=H;let g=c.getContext('2d',{willReadFrequently:true});g.drawImage(i,0,0);const P=svKrymp(g.getImageData(0,0,W,H).data,W,H,n);c.width=c.height=n;g=c.getContext('2d');g.putImageData(new ImageData(P,n,n),0,0);x.til=c.toDataURL('image/png');nytt++}catch(e){console.warn(e);x.feil=1}}}finally{svSmGang=false}
  if(nytt)svBTegn();
}
const SVLITEN=30,SVLAG=48,SVRAD=36; // Rutene i kampene, i Teams og i listene. Tallene står også i statvideo.css.
const svImg=(id,n)=>`<img src="${esc(n?svLiten(id,n):svB[id])}" alt="" decoding="sync">`;
const svBilde=(id,n)=>`<span class="svb" data-svk="${esc(id)}" data-el="${esc(svF[id]?.[1]||'')}">${svB[id]?svImg(id,n):`<i>${esc(svFolk(id).split(/[\s•★]+/).filter(Boolean).slice(0,2).map(x=>x[0]).join(''))}</i>`}</span>`;
const svLag=(k,n=SVLITEN)=>k.lag.length?`<span class="svlag">${k.lag.map(x=>x.id?`<span role="img" aria-label="${esc(svFolk(x.id))}">${svBilde(x.id,n)}</span>`:`<span data-tip="${esc(x.n)}"><span class="svb"><i>${esc(x.n[0])}</i></span></span>`).join('')}</span>`:null;
const svSe=k=>!oqStedI(k.id,k.t)?null:{html:`<button class="lnk" data-do="oqfra" data-id="${esc(k.id)}|${Math.round(k.t*10)/10||0}">Watch</button>`};
/* ---------- Gruppene ---------- */
// Alle kampene i én liste, med datoen i det første feltet. De femti nyeste først, så kommer femti til for hvert trykk.
const SVMANGE=50,svNaar=t=>{const d=new Date(t);return{html:`<span class="svnaar">${esc(fmt(d,{...SH,...(d.getFullYear()===new Date().getFullYear()?{}:{year:'numeric'})}))}<small>${svKl(t)}</small></span>`}};let svVist=['',SVMANGE];
// Feltene i kol kan sorteres fra overskriften: navnet på feltet og tallet til en kamp. Det største først, og et nytt trykk snur. Det som ikke er lest, står alltid sist, og er to like, står den nyeste først.
let svSort=['','',true];const svStd=()=>/\/relics$/.test(location.hash)?'CRIT Rate':'Date'; // Det listen er sortert på før du velger noe.
const svSorter=k=>{const h=location.hash,naa=svSort[0]===h&&svSort[1]||svStd();svSort=[h,k,k===naa?!(svSort[0]===h?svSort[2]:true):true];svVist=['',SVMANGE];if(typeof alsM==='object')alsM.t=0;draw();document.querySelector(`[data-do=svsorter][data-id="${CSS.escape(k)}"]`)?.focus({preventScroll:true})};
const svKampliste=(L0,lag,kol)=>{const h=location.hash,n=svVist[0]===h?svVist[1]:SVMANGE,igjen=L0.length-n,her=svSort[0]===h&&kol[svSort[1]],k=her?svSort[1]:Object.keys(kol)[0],ned=her?svSort[2]:true,f=kol[k],r=ned?-1:1,L=k==='Date'&&ned?L0:L0.map(x=>[f(x),x]).sort(([a,x],[b,y])=>{const ua=!Number.isFinite(a),ub=!Number.isFinite(b);return ua||ub?ua-ub||y.s-x.s:(a-b)*r||y.s-x.s}).map(x=>x[1]),T=lag(L.slice(0,n));return{...T,hode:L0.length>1?T.hode.map(t=>kol[t]?{navn:t,naa:t===k,ned}:t):T.hode,under:igjen>0?`<p class="alsfl"><button class="lnk" data-do="svflere">Show ${nf(Math.min(SVMANGE,igjen))} more</button></p>`:''}};
// Kampene samlet per kveld når listen står på dato: dagen, hvor mange, skaden og veien inn i opptaket. Etter midnatt hører kampen til kvelden før. Er det flere lange opptak samme kveld, har hver kamp sin egen Watch.
const svKveld=t=>key(t-5*36e5);
function svKvelder(T,K){
  if(!T.hode.some(h=>h.navn==='Date'&&h.naa))return T;const M=new Map;for(const k of K){const d=svKveld(k.s);M.has(d)?M.get(d).push(k):M.set(d,[k])}let sist='';
  return{...T,rader:T.rader.map(R=>{const k=R.k,d=svKveld(k.s);R[0]=svKl(k.s);if(d===sist)return R;sist=d;const L=M.get(d),s=add(L.map(k=>k.skade)),ids=[...new Set(L.map(k=>k.id))].map(id=>OQL?.find(x=>x.id===id)).filter(Boolean),lange=ids.filter(x=>x.type==='okt'),o=lange.length===1?lange[0]:!lange.length&&ids.length===1?ids[0]:null,dag=new Date(`${d}T12:00`);
    R.over=`<div><b>${fmt(dag,{weekday:'long',day:'numeric',month:'long',...(dag.getFullYear()===new Date().getFullYear()?{}:{year:'numeric'})})}</b><span class="m">${fl(L.length,'fight')}${s?`, ${svKort(s)} damage`:''}</span>${o?`<button class="lnk" data-do="oqvis" data-id="${esc(o.id)}">Open recording</button>`:''}</div>`;return R})}}
const svFlere=()=>{const h=location.hash;svVist=[h,(svVist[0]===h?svVist[1]:SVMANGE)+SVMANGE];if(typeof alsM==='object')alsM.t=0;draw()};
// Hele kampen på en tidslinje: én linje per karakter, én prikk per treff, større jo mer det gjorde. Et trykk på et treff åpner videoen der.
let svKampApen='';const svKampId=k=>k.id+'|'+k.t,svKTid=s=>`${Math.floor(s/60)}:${p2(Math.floor(s%60))}`;
function svTidslinje(k){
  const T=Math.max(1,k.sekunder),m=Math.max(...k.angrep.map(a=>a.v)),kan=!!svSe(k),brukt={},ids=[...new Set([...k.lag.map(x=>x.id),...k.angrep.map(a=>a.hvem)].filter(Boolean))],uten=k.angrep.filter(a=>!a.hvem);
  const rad=(bilde,navn,A,farge)=>`<div class="svtl"><span class="svtb">${bilde}</span><b class="el">${esc(navn)}</b><div>${[...A].sort((a,b)=>b.v-a.v).map(a=>{const t=Math.max(0,Math.min(T,a.t-k.t)),s=`style="--x:${(t/T*100).toFixed(2)}%;--s:${Math.round(9+17*Math.sqrt(a.v/m))}px;--f:${farge}"`,tip=esc(`${a.navn||'Move not read'}\t${nf(a.v)} at ${svKTid(t)}`);return kan?`<button data-do="oqfra" data-id="${esc(k.id)}|${Math.round(a.t*10)/10}" data-tip="${tip}" aria-label="${esc(a.navn||'Move not read')}, ${nf(a.v)} at ${svKTid(t)}. Watch" ${s}></button>`:`<i data-tip="${tip}" ${s}></i>`}).join('')}</div><span class="${A.length?'':'m'}">${A.length?svKort(add(A.map(a=>a.v))):'Not read'}</span></div>`;
  const steg=[15,30,60,120,300,600].find(s=>T/s<=5)||1800,M=[];for(let t=0;t<T-steg*.45;t+=steg)M.push(t);
  return`<div class="svtid">${ids.map(id=>{const f=KPFARGE[svF[id]?.[1]]||'#5b7fd6',n=brukt[f]=(brukt[f]??-1)+1;return rad(svBilde(id,SVRAD),svFolk(id),k.angrep.filter(a=>a.hvem===id),n?`color-mix(in srgb,${f},${SVNYANSE[Math.min(n,3)]})`:f)}).join('')}${uten.length?rad('','Move not read',uten,'var(--mut)'):''}<div class="svta" aria-hidden="true">${M.map(t=>`<span style="left:${t/T*100}%">${svKTid(t)}</span>`).join('')}<span style="left:100%">${svKTid(T)}</span></div></div>`}
// En rad i listen over kamper. Er noe av skaden lest, åpner et trykk tidslinjen.
const svKampRad=(k,R)=>{if(svVelg){const id=svKampId(k),paa=svVelg.A.includes(id);R[1]={html:`<button class="svkk svvl" data-do="svplukk" data-id="${esc(id)}" aria-pressed="${paa}"><i>${paa?ic('check'):''}</i>${esc(R[1])}</button>`};R.rad={id,gjor:'svplukk',paa};return R}if(!k.angrep.length)return R;const id=svKampId(k),paa=svKampApen===id;R[1]={html:`<button class="svkk" data-do="svkamp" data-id="${esc(id)}" aria-expanded="${paa}">${esc(R[1])}</button>`};R.rad={id,gjor:'svkamp',under:paa?svTidslinje(k):''};return R};
const svKamper=(D,L,id,dato)=>{const m=id?k=>add(k.angrep.filter(a=>a.hvem===id).map(a=>a.v)):null;return{hode:[dato?'Date':'Time','Fight','Team','Damage',m?'Share':'Attacks','Length','Score',''],rader:L.map(k=>Object.assign(svKampRad(k,[dato?svNaar(k.s):svKl(k.s),k.hva,svLag(k)?{html:svLag(k)}:null,k.angrep.length&&(m?m(k):k.skade)?nf(m?m(k):k.skade):null,m?(m(k)?Math.round(m(k)/k.skade*100)+'%':null):k.angrep.length?String(k.angrep.length):null,svHel(svVar(k.sekunder)),k.poeng!==null?nf(k.poeng):k.sum!==null?nf(k.sum):k.runde||k.modus?null:'',svSe(k)]),{id:k.id+'|'+k.s})).map((R,i)=>(R.k=L[i],R))}};
const svKol=id=>{const m=k=>id?add(k.angrep.filter(a=>a.hvem===id).map(a=>a.v)):k.skade;return{Date:k=>k.s,Damage:k=>k.angrep.length&&m(k)?m(k):null,Length:k=>k.sekunder,Score:k=>k.poeng??k.sum,...(id?{Share:k=>m(k)?m(k)/k.skade:null}:{Attacks:k=>k.angrep.length||null})}};
const svMnd=(D,f)=>()=>{const M=stsSamlet(D.K,k=>key(k.s));return stsMaaneder(D.siden,m=>M.has(m)?f(M.get(m)):null)};
function svAlt(D,id=''){
  const P=id?D.P.find(x=>x.id===id):null,K=P?P.kamper:D.K;if(!K.length)return[];const sum=L=>add(L.map(k=>P?add(k.angrep.filter(a=>a.hvem===id).map(a=>a.v)):k.skade)),ang=L=>add(L.map(k=>P?k.angrep.filter(a=>a.hvem===id).length:k.angrep.length)),topp=L=>{let b=null,K;for(const k of L)for(const a of k.angrep)if((!P||a.hvem===id)&&(!b||a.v>b.v)){b=a;K=k}return b&&{...b,k:K}},u=stsUke(),U=K.filter(k=>key(k.s)>=u),T=topp(K),best=stsStoerst(K.filter(k=>k.sum!==null),k=>k.sum),R=[],E={K,siden:key(K.at(-1).s)};
  if(sum(K))R.push({id:'skade',navn:'Damage done',v:sum(K),f:'tall',uke:sum(U),pluss:true,siden:E.siden,mnd:svMnd(E,sum),sok:'total damage'});
  if(T)R.push({id:'topp',navn:'Strongest attack',v:T.v,f:'tall',uke:topp(U)?.v,siden:E.siden,naar:{k:key(T.k.s),tekst:P?T.navn:[svFolk(T.hvem),T.navn].filter(Boolean).join(', ')},mnd:svMnd(E,L=>{const t=topp(L);return t?[t.v,{k:key(t.k.s),tekst:P?t.navn:svFolk(t.hvem)}]:null})});
  R.push({id:'kamper',navn:'Fights',v:K.length,f:'tall',uke:U.length,pluss:true,siden:E.siden,mnd:svMnd(E,L=>L.length)});
  if(ang(K))R.push({id:'angrep',navn:'Attacks',v:ang(K),f:'tall',uke:ang(U),pluss:true,siden:E.siden,mnd:svMnd(E,ang)});
  if(best)R.push({id:'poeng',navn:'Best score',v:best.sum,f:'tall',siden:E.siden,naar:{k:key(best.s),tekst:best.modus||best.runde}});
  if(!P){const m=stsStoerst(K,k=>k.skade);if(m.skade)R.push({id:'mest',navn:'Most damage in one fight',v:m.skade,f:'tall',siden:E.siden,naar:{k:key(m.s),tekst:m.hva}});}
  return R;
}
// Rundene byttes hver sjette uke. Når spillet har vist hvor lenge runden varer, brukes det.
const SVMODI=[['skygge','Apocalyptic Shadow'],['fiksjon','Pure Fiction'],['hall','Memory of Chaos']];
// Spillet viser bare tiden som er igjen for den utfordringen som er valgt. Ellers brukes datoene fra spillets egne nyheter (store.evdato): første gang en runde begynner eller slutter etter opptaket. Brukes også av siden Gacha.
const GQRUNDE={hall:'Memory of Chaos',fiksjon:'Pure Fiction',skygge:'Apocalyptic Shadow'},gqRundeSlutt=(n,f,kl)=>Math.min(...evlL().filter(x=>x.k==='sr'&&x.n===GQRUNDE[f]).flatMap(x=>[evlMs(x.a,n),evlMs(x.b,n)]).filter(t=>t>kl)),svNaaR=r=>(r.slutt||r.kl+42*864e5)>Date.now();
function svRunder(D){
  const ut=[],D6=42*864e5;for(const[felt,navn]of SVMODI){const L=svR.filter(r=>r.felt===felt&&SVSPILL.test(r.spill)).sort((a,b)=>a.kl-b.kl),R=[];
    for(const r0 of L){const s0=r0.slutt||gqRundeSlutt(D.n,felt,r0.kl),r={...r0,slutt:Number.isFinite(s0)?s0:0},c=R.at(-1),ny=!c||(c.slutt?r.kl>=c.slutt:r.v<c.v);if(ny)R.push({felt,navn,v:r.v,tak:r.tak,kl:r.kl,slutt:r.slutt||0});else{if(r.v>c.v)c.kl=r.kl;c.v=Math.max(c.v,r.v);c.tak=r.tak;if(r.slutt)c.slutt=r.slutt}}
    if(R.length)ut.push({felt,navn,R:R.reverse()})}
  return ut;
}
// Når tallene på kortet ble tatt opp. Står ikke det, står bare hvor de kommer fra.
const svFra=(...K)=>{const t=Math.max(...K.map(k=>+k?.kl||0));return t>0?'Recorded '+fmt(new Date(t),{day:'numeric',month:'long',...(Date.now()-t>300*864e5?{year:'numeric'}:{})}):'From your recordings'};
const svIgjen=t=>{const n=t=>{const d=new Date(t);return Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())},d=Math.round((n(t)-n(Date.now()))/864e5);return d>1?`Resets in ${fl(d,'day')}`:d===1?'Resets tomorrow':'Resets today'},svDato=t=>fmt(new Date(t),{day:'numeric',month:'long'});
const svStj=r=>`<span class="svst">${ic('star')}${r.v} of ${r.tak}</span>`;
const svRute=(r,na)=>({html:`<span class="svru${r.v>=r.tak?' alt':''}${na?' na':''}">${svStj(r)}<span>${svDato(r.kl)}</span></span>`});
// Alle forsøkene på samme runde og vanskegrad, det nyeste først: {sum, noder, K: kampen på hver node når den ble tatt opp, s}. Kampen på node 2 viser poengene fra node 1 også, og da hører de sammen.
// Et forsøk som stoppet etter første node, har ikke en sum som kan måles mot de andre, og er ikke med.
function svForsok(D,b){
  const A=[];for(const k of D.K.filter(k=>k.runde===b.runde&&k.grad===b.grad&&k.sum!==null&&k.res?.noder?.length).sort((x,y)=>x.s-y.s)){const n=k.res.noder,f=A.at(-1),i=(k.node||n.length)-1;
    if(f&&k.s-f.s<864e5&&f.noder.length<n.length&&f.noder.every((p,i)=>p===n[i])){f.K[i]=k;f.noder=n;f.sum=k.sum;f.s=k.s}else A.push({noder:n,sum:k.sum,s:k.s,K:{[i]:k}})}
  const m=Math.max(...A.map(a=>a.noder.length)),H=A.filter(a=>a.noder.length===m);return H.map((a,i)=>({...a,opp:i?a.sum-H[i-1].sum:null})).reverse()}
function svForsokRader(D,b){
  const H=svForsok(D,b);if(H.length<2)return'';const topp=Math.max(...H.map(a=>a.sum)),dag=t=>fmt(new Date(t),{day:'numeric',month:'short',...(Date.now()-t>300*864e5?{year:'numeric'}:{})});
  // Det nyeste forsøket som kan ses, mot det beste av de andre, på den første noden begge kan ses på. Der kan du bytte til et annet.
  let to='';for(const A of H){for(const b of H.filter(b=>b!==A).sort((a,b)=>b.sum-a.sum))for(const i of Object.keys(A.K).sort())if(b.K[i])to||=kvtKnapp(b.K[i],A.K[i]);if(to)break}
  return`<h3 class="svfh">Your tries${to}</h3><div class="svfo">${H.map(a=>{const k=a.K[Object.keys(a.K).sort()[0]],se=svSe(k);return`<div><span>${dag(a.s)}</span><span class="svfn">${a.noder.map((p,i)=>`<span>${a.K[i]&&svLag(a.K[i])||'<span class="m">Not recorded</span>'}<b>${nf(p)}</b></span>`).join('')}</span><span class="svfp"><span><b>${nf(a.sum)}</b>${a.opp?`<small class="sttvo${a.opp<0?' ned':''}">${a.opp>0?'+':'−'}${nf(Math.abs(a.opp))}</small>`:''}</span><u class="svm${a.sum===topp?' topp':''}"><i style="width:${topp?a.sum/topp*100:0}%"></i></u></span><span>${se?.html||''}</span></div>`}).join('')}</div>`}
// De siste rundene som søyler, den eldste først. En runde opptakene ikke har sett, gir et tomt felt. Når lagene fra runden er lest, står de når du peker.
const SVRUNDER=8;
function svRundeS(D,q){
  const ut=[],R=q.R;for(let i=0;i<R.length&&ut.length<SVRUNDER;i++){const r=R[i],f=R[i-1],slutt=r=>r.slutt||r.kl+21*864e5;if(f)for(let n=Math.floor((slutt(f)-slutt(r))/42/864e5-1+(f.slutt&&r.slutt?.2:-.5));n>0&&ut.length<SVRUNDER-1;n--)ut.push(null);
    const til=r.slutt||r.kl+864e5,K=D.K.filter(k=>k.modus===q.navn&&k.lag.length&&k.s<til&&k.s>til-42*864e5&&(!R[i+1]||k.s>R[i+1].kl+36e5)),best=new Map;for(const k of K){const b=best.get(k.node);if(!b||(k.poeng??0)>(b.poeng??0))best.set(k.node,k)}
    ut.push({...r,na:!i&&svNaaR(r),tip:[`${r.v} of ${r.tak}, ${svDato(r.kl)}`,...[...best].sort((a,b)=>a[0]-b[0]).slice(0,4).map(([n,k])=>(n?`Node ${n}: `:'')+k.lag.map(x=>x.id?svFolk(x.id):x.n).filter(Boolean).join(', '))].join('\n')})}
  return ut.reverse()}
function svEndgame(D,kort){
  const Q=svRunder(D),nå=Q.map(q=>({...q,r:q.R[0]})).filter(q=>svNaaR(q.r)),G=[];
  if(nå.length)G.push({id:'endgame-na',navn:'Endgame now',rader:[],tabell:{hode:[''],rader:[[{html:`<div class="sveg">${nå.map(({navn,r})=>`<div><b>${esc(navn)}</b>${svStj(r)}<u class="svm"><i style="width:${r.tak?r.v/r.tak*100:0}%"></i></u>${r.v>=r.tak?`<span class="svok">Done ${svDato(r.kl)}</span>`:`<span>Last read ${svDato(r.kl)}</span>`}${r.slutt?`<span>${svIgjen(r.slutt)}</span>`:''}</div>`).join('')}</div>`}]]}});if(kort)return G;
  // Den beste gangen i hver runde og vanskegrad, med lagene og poengene for hver node.
  const M=new Map;for(const k of D.K)if(k.runde&&k.res&&k.sum!==null){const id=k.runde+'|'+k.grad,x=M.get(id);if(!x||k.sum>x.sum)M.set(id,k)}
  for(const b of M.values()){const N=(b.res.noder||[]).map((p,i)=>{const k=D.K.filter(k=>k.runde===b.runde&&k.grad===b.grad&&k.s<=b.s&&(k.node===i+1)&&(k.res?.noder?.[i]===p||k===b)).sort((x,y)=>y.s-x.s)[0],t=k&&stsStoerst(k.angrep,a=>a.v);return[`Node ${i+1}`,k&&svLag(k)?{html:svLag(k)}:null,nf(p),k?nf(k.skade):null,k?.mot||null,t?nf(t.v):null,Number.isFinite(k?.av)?nf(k.av):null,k?svSe(k):null,k]}),S=N.filter(n=>n.at(-1)?.angrep.length),SK=add(S.map(n=>n.at(-1).skade)),sn=S.map(n=>n[0].slice(5));for(const n of N)n.pop();
    G.push({id:'runde-'+b.runde+b.grad,navn:[b.modus,b.runde].filter(Boolean).join(': ')+(b.grad?`, difficulty ${b.grad}`:''),stor:true,rader:[{id:'poeng',navn:'Score',v:b.sum,f:'tall',naar:{k:key(b.s),tekst:[b.res.starward?'Starward Mode':'',b.res.rekord?'New record':''].filter(Boolean).join(', ')}},...(S.length?[{id:'skade',navn:'Damage',v:SK,f:'tall',naar:{tekst:'Node '+(sn.length>1?sn.slice(0,-1).join(', ')+' and '+sn.at(-1):sn[0])}}]:[])],...(N.length?{tabell:{hode:['','Team','Score','Damage','Boss','Strongest','Action value',''],rader:N,under:svForsokRader(D,b)}}:{})})}
  const Rr=Q.map(q=>({...q,S:svRundeS(D,q)}));if(Q.length)G.push({id:'runder',navn:'All your rounds',rader:[],eget:()=>`<div class="svrs">${Rr.map(({navn,S,R})=>{const t=Math.max(...R.map(r=>r.v)),tak=Math.max(...R.map(r=>r.tak));return`<div><div><b>${esc(navn)}</b><span class="m">Best ${t} of ${tak}</span></div><div>${S.map(r=>r?`<div class="${r.v>=r.tak?'alt':''}${r.na?' na':''}" role="img" aria-label="${r.v} of ${r.tak}, ${svDato(r.kl)}" data-tip="${esc(r.tip)}"><b>${r.v}</b><i style="height:${Math.max(3,Math.round(r.v/tak*92))}px"></i><span>${r.na?'Now':fmt(new Date(r.kl),{month:'short'})}</span></div>`:'<div class="tom" role="img" aria-label="Not recorded" data-tip="Not recorded"><i></i></div>').join('')}</div></div>`}).join('')}</div>`});
  return G;
}
const svLagene=D=>{const M=new Map;for(const k of D.K){if(k.lag.length<3||k.lag.some(x=>!x.id))continue;const F=k.lag.map(x=>x.id),id=[...F].sort().join(),x=M.get(id)||M.set(id,{F,K:[]}).get(id);x.K.push(k)}return[...M.values()].map(x=>({...x,skade:add(x.K.map(k=>k.skade)),best:stsStoerst(x.K.filter(k=>k.poeng!==null),k=>k.poeng),topp:stsStoerst(x.K.flatMap(k=>k.angrep),a=>a.v)})).sort((a,b)=>b.skade-a.skade)};
// De beste lagene en karakter har vært med i, og hvor mye av skaden den gjorde i den beste kampen. Lag uten poeng står under, med den samlede skaden.
function svBesteLag(D,x){
  const L=svLagene(D).filter(l=>l.F.includes(x.id)&&(l.best||l.skade)).sort((a,b)=>(b.best?.poeng||0)-(a.best?.poeng||0)||b.skade-a.skade).slice(0,5);if(!L.length)return[];
  return[{id:'bestelag',navn:`Best teams with ${svFolk(x.id)}`,rader:[],eget:()=>`<div class="svbl">${L.map(l=>{const k=l.best||stsStoerst(l.K,k=>k.skade),A=l.best?k.angrep:l.K.flatMap(k=>k.angrep),s=add(A.map(a=>a.v)),m=add(A.filter(a=>a.hvem===x.id).map(a=>a.v)),F=[x.id,...l.F.filter(id=>id!==x.id)];
    return`<div>${svLag({lag:F.map(id=>({id}))},SVLAG)}<span><b>${l.best?nf(l.best.poeng):svKort(l.skade)+' damage'}</b><span class="m">${esc([k.hva,fmt(new Date(k.s),SH)].join(', '))}</span></span><span>${m?`<b>${Math.round(m/s*100)}%</b><span class="m">of damage</span>`:''}</span><span>${svSe(k)?.html||''}</span></div>`}).join('')}</div>`}]}
const svTrekk=x=>({hode:['Move','Type','','Damage','Times','Strongest'],rader:[...x.trekk.values()].sort((a,b)=>b.skade-a.skade).map((t,i,L)=>[{html:`<span class="svsn">${svSlagIkon(x.id,t.type,0,false)}${esc(t.navn)}</span>`},t.type,{andel:L[0].skade?t.skade/L[0].skade:0},nf(t.skade),String(t.ant),nf(t.topp)])});
/* ---------- Én karakter ---------- */
// Gruppene regnes ut først når siden til karakteren vises. Med hundre karakterer tok de mesteparten av tiden på alle de andre sidene.
function svKarGrupper(D,x){
  const f=svF[x.id]||[],G=kabgGrupper(x);if(x.kamper.length)G.push({id:'alt',navn:'In your fights',stor:true,kilde:'From your recordings',rader:svAlt(D,x.id).filter(r=>r.id!=='angrep').map(({uke,...r})=>r)});if(x.trekk.size)G.push({id:'trekk',navn:'Damage by move',rader:[],tabell:svTrekk(x)});
  if(x.kamper.length)G.push({id:'hver',navn:'Fights',rader:[],tabell:svKampliste(x.kamper,L=>svKamper(D,L,x.id,true),svKol(x.id))});if(x.kamper.length)G.splice(-1,0,...svBesteLag(D,x));const M=new Map;for(const k of x.kamper)for(const id of k.folk)if(id!==x.id)M.set(id,(M.get(id)||0)+1);
  if(M.size)G.push({id:'sammen',navn:'Most together with',rader:[],bilder:[...M].sort((a,b)=>b[1]-a[1]).slice(0,5).map(([id,n])=>({...svPers(D,id),v:n,f:v=>fl(v,'fight')}))});
  return G;
}
function svKarakter(D,x){
  const f=svF[x.id]||[];let G=null;return{id:x.id,navn:f[0]||'',ikon:svBilde(x.id),bilde:svB[x.id+'S']?`<img class="svstor" data-id="${esc(x.id)}" data-el="${esc(f[1])}" src="${esc(svB[x.id+'S'])}" alt="">`:'',fakta:[['Element',f[1]],['Path',f[2]],['Rarity',f[3]?f[3]+' stars':'']].filter(y=>y[1]).map(([navn,verdi])=>({navn,verdi})),sml:()=>svSml(x),get grupper(){return G||=svKarGrupper(D,x)}};
}
// Kolonnene når karakterene står i en liste: [id, navn, slik tallet skrives]. Cellene er tallet det sorteres på, eller [tallet, teksten]. Det som ikke er lest, er tomt.
const svNiv=L=>Array.isArray(L)&&L.length?[add(L),L.join(', ')]:null,SVKOLONNER=[['niva','Level'],['vaapen','Light cone'],['talenter','Traces'],['krit','CRIT Rate','pst2'],['kritskade','CRIT DMG','pst2'],['skade','Damage',svKort]];
const svCeller=x=>{const b=x.bygg||{};return{under:svF[x.id]?.[1]||'',niva:b.karakter?.niva,vaapen:b.vaapen?.navn,talenter:svNiv(b.talenter?.nivaer?.slice?.(0,4)),krit:b.karakter?.krit,kritskade:b.karakter?.kritskade,skade:x.skade||null}};
// To karakterer ved siden av hverandre: [navn, tallet eller teksten, slik tallet skrives].
const svSml=x=>{const b=x.bygg||{},k=b.karakter||{};return[['Level',k.niva],['Eidolon',b.constellation?.v],...KABGTALL.map(([f,n,s])=>[n,k[f],s]),['Traces',b.talenter?.nivaer?.slice?.(0,4).join(', ')],['Light cone',b.vaapen?.navn],['Damage done',x.skade||null,svKort],['Strongest attack',x.topp?.v],['Fights',x.kamper.length||null]]};
/* ---------- Lagene ---------- */
// Én rad per lag: hvem som gjorde skaden, kampene og det beste på én node. Et trykk åpner tallene. Har to på laget samme element, får den andre en annen nyanse.
let svLagApen='',svHver=false;const SVNYANSE=['','#fff 42%','#000 34%','#fff 66%'];
function svLagDeler(x){
  const A=x.K.flatMap(k=>k.angrep),sum=add(A.map(a=>a.v)),brukt={};if(!sum)return[];const L=x.F.map(id=>({id,navn:svFolk(id),v:add(A.filter(a=>a.hvem===id).map(a=>a.v))})).filter(y=>y.v).sort((a,b)=>b.v-a.v),uten=sum-add(L.map(y=>y.v));
  for(const y of L){const f=KPFARGE[svF[y.id]?.[1]]||'#5b7fd6',n=brukt[f]=(brukt[f]??-1)+1;y.farge=n?`color-mix(in srgb,${f},${SVNYANSE[Math.min(n,3)]})`:f}
  return[...L,...(uten>0?[{navn:'Not read',v:uten,farge:'var(--line)'}]:[])].map(y=>({...y,d:y.v/sum}))}
// Det hver på laget har på seg, og tallene fra siden sin (st-lagutstyr). Support står bare på en Path som er det, når ingen skade er lest.
const svLagKort=(D,x)=>`<div class="svlk">${x.F.map(id=>{const b=D.P.find(p=>p.id===id)?.bygg,u=kabgUtSr(b),k=b?.karakter||{},v=add(x.K.flatMap(k=>k.angrep).filter(a=>a.hvem===id).map(a=>a.v)),T=KABGTALL.filter(([f])=>['spd','krit','kritskade'].includes(f)&&Number.isFinite(k[f])).sort((a,b)=>(a[0]==='spd')-(b[0]==='spd')),d=u?.del()||'';
  return`<div><a href="${sttAdr(D.n,'characters',id)}"><span>${svBilde(id,SVLAG)}</span><span><b class="el">${esc(svFolk(id))}</b><span class="m">${v?svKort(v)+' damage':/^(Harmony|Abundance|Preservation)$/.test(svF[id]?.[2])?'Support':''}</span></span></a>${u?.v?`<div class="svll">${u.lys()}<span>${esc(u.v)}</span></div>`:''}${d?`<div class="svlu">${d}</div>`:''}${T.length?`<dl>${T.map(([f,n,s='tall'])=>`<div><dt>${n}</dt><dd>${esc(alsT(k[f],s))}</dd></div>`).join('')}</dl>`:''}</div>`}).join('')}</div>`;
// Ikonet til slaget i fargen til elementet, med ansiktet i hjørnet (st-slagikon). Er typen ukjent eller ikonet borte, står ansiktet som før.
const svSlagIkon=(id,type,n=SVRAD,ansikt=true)=>{const t=KABGTREKK.find(k=>k[0]===type)?.[1],i=t&&kabgIkon(`sr|trekk|${id} ${t}`);return i?`<span class="svsl" style="--t:${KPFARGE[svF[id]?.[1]]||'#8a8a8a'}">${i}${ansikt?svBilde(id,20):''}</span>`:ansikt?svBilde(id,n):''};
const svLagRader=(D,lag,gruppe)=>`<div class="svlr">${lag.map((x,i)=>{const id=[...x.F].sort().join(),ap=svLagApen===id,P=svLagDeler(x);return`<div class="svlrr${ap?' apn':''}"><button data-do="svlag" data-id="${esc(id)}" aria-expanded="${ap}" aria-label="${esc(x.F.map(svFolk).join(', '))}, ${fl(x.K.length,'fight')}${x.best?`, best score ${nf(x.best.poeng)}`:''}"><span class="svlag">${x.F.map(f=>`<span>${svBilde(f,SVLAG)}</span>`).join('')}</span><span class="svld">${P.length?`<u>${P.map(p=>`<i style="flex:${p.d.toFixed(4)};background:${p.farge}"></i>`).join('')}</u><span>${P.map(p=>`<span><i style="background:${p.farge}"></i><span class="el">${esc(p.navn)}</span>${p.d<.01?'<1':Math.round(p.d*100)}%</span>`).join('')}</span>`:'<span class="m">Damage wasn’t read</span>'}</span><span class="svlt"><b>${nf(x.K.length)}</b><span class="m">${x.K.length===1?'fight':'fights'}</span></span><span class="svlt">${x.best?`<b>${nf(x.best.poeng)}</b><span class="m">best score</span>`:''}</span>${ic('chevron-down')}</button>${ap?sttGruppe(D.n,gruppe(x,i))+svLagKort(D,x):''}</div>`}).join('')}</div>`;
// Det samme slaget står én gang, med det høyeste tallet. Et slag uten navn kan være hva som helst, så de slås ikke sammen.
function svSlag(D){const M=new Map;for(const a of D.A){const k=a.hvem&&a.navn?a.hvem+'|'+a.navn:M.size+'|',x=M.get(k);x?x.ganger++:M.set(k,{...a,ganger:1})}return[...M.values()]}
// Skaden til hver karakter: alt samlet, snittet i kampene der minst ett av slagene er lest, eller det sterkeste slaget. Valget gjelder Overview og Damage, og huskes.
const SVSKADE=[['','In all',x=>x.skade],['kamp','Per fight',x=>x.skade/Math.max(1,x.kamper.filter(k=>k.angrep.some(a=>a.hvem===x.id)).length)],['topp','Strongest',x=>x.topp?.v||0]];
let svSkadeV=(()=>{try{return localStorage.getItem('altmulig-stskade')||''}catch{return''}})();const svSkadeN=()=>SVSKADE.find(x=>x[0]===svSkadeV)||SVSKADE[0];
const svSkadeKn=()=>`<div class="svvk" role="group" aria-label="Show">${SVSKADE.map(([v,n])=>`<button class="bt" data-do="svskade" data-id="${v}" aria-pressed="${svSkadeN()[0]===v}">${n}</button>`).join('')}</div>`;
const svSkade=(v,knapp)=>{const g=knapp.closest('section')?.dataset.alsg;svSkadeV=v;try{localStorage.setItem('altmulig-stskade',v)}catch{}if(typeof alsM==='object')alsM.t=0;draw();document.querySelector(`[data-alsg="${g}"] [data-do=svskade][data-id="${v}"]`)?.focus({preventScroll:true})};
// Hver gang det sterkeste slaget ble slått, den eldste først.
const svTrinn=D=>{const ut=[];for(const a of D.A.map(a=>({...a,kl:a.k.s+Math.max(0,a.t-a.k.t)*1e3})).sort((a,b)=>a.kl-b.kl))if(!ut.length||a.v>ut.at(-1).v)ut.push(a);return ut};
function svStige(D){
  // Den samme kampen gir mange trinn på få minutter. Bare det høyeste fra hver kamp er et trinn.
  const L=svTrinn(D).filter((a,i,L)=>L[i+1]?.k!==a.k);if(L.length<2)return[];const t0=L[0].kl,T=Math.max(1,Date.now()-t0),x=a=>(a.kl-t0)/T*100,m=L.at(-1).v*1.12,y=a=>100-a.v/m*100,l=L.at(-1),dag=a=>fmt(new Date(a.kl),{...SH,...(Date.now()-t0>300*864e5?{year:'numeric'}:{})}),d='M'+L.map((a,i)=>`${i?'H'+x(a).toFixed(2)+'V':'0 '}${y(a).toFixed(2)}`).join('')+'H100',se=a=>svSe({id:a.k.id,t:Math.max(0,a.t-3)});
  let sist=-99;const V=L.map((a,i)=>{const X=x(a),vis=!i||X-sist>11;if(vis)sist=X;return vis?`<span style="left:${X}%"${i?'':' class="f"'}>${dag(a)}</span>`:''}).join('');
  return[{id:'stige',navn:'Your strongest attack over time',rader:[],mer:se(l)?.html.replace('>Watch','>Watch the record')||'',eget:()=>`<div class="svsg"><div><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path class="fl" d="${d}V100H0Z"/><path class="li" d="${d}"/></svg>${L.map(a=>{const s=`style="left:${x(a)}%;top:${y(a)}%"`,n=[svFolk(a.hvem),a.navn||'Move not read'].filter(Boolean).join(', '),tip=`data-tip="${esc(`${nf(a.v)}, ${dag(a)}\n${n}`)}"`;return se(a)?`<button data-do="oqfra" data-id="${esc(a.k.id)}|${Math.round(a.t*10)/10}" aria-label="${esc(n)}, ${nf(a.v)}, ${dag(a)}. Watch" ${tip} ${s}></button>`:`<i ${tip} ${s}></i>`}).join('')}<b class="f" style="top:${y(L[0])}%">${svKort(L[0].v)}</b></div><b style="top:${y(l)}%">${svKort(l.v)}</b><div>${V}</div></div><p class="svsh">${l.hvem?svBilde(l.hvem,SVRAD):''}<span>${esc([svFolk(l.hvem),l.navn||'Move not read',dag(l)].filter(Boolean).join(', '))}</span></p>`}]}
// Hva slags kamp: utfordringen, eller stedet uten navnet på den ene banen.
const svSlagKamp=k=>k.modus||(k.sted||'').split(':')[0].trim()||'Other fights';
function svKampgruppe(D){
  const V=sttVis(D.n,'kamper').f,n=new Map,s=new Map;for(const k of D.K){for(const id of k.folk)n.set(id,(n.get(id)||0)+1);const t=svSlagKamp(k);s.set(t,(s.get(t)||0)+1)}
  const filtre=[{id:'folk',navn:'Character',verdier:[...n].filter(([id])=>svFolk(id)).sort((a,b)=>b[1]-a[1]).map(([id])=>[id,svFolk(id),{html:svBilde(id,20)}])},{id:'slag',navn:'Kind of fight',verdier:[...s].sort((a,b)=>b[1]-a[1]).map(x=>x[0])}].filter(f=>f.verdier.length>1),har=f=>filtre.some(x=>x.id===f&&x.verdier.some(v=>sttPar(v)[0]===V[f]));
  const L=D.K.filter(k=>(!har('folk')||k.folk.includes(V.folk))&&(!har('slag')||svSlagKamp(k)===V.slag));return{filtre,...(D.K.length>1?{valg:svVelgKn()}:{}),tabell:svKvelder(svKampliste(L,L=>svKamper(D,L,'',true),svKol()),L)}}
/* ---------- Bossene ---------- */
// Endgame viser navnet på bossen. I Echo of War står bare stedet på skjermen, så navnet kommer herfra når stedet er kjent. Ellers står stedet.
const SVBOSS={destructionsbeginning:'Doomsday Beast',endoftheeternalfreeze:'Cocolia',divineseed:'Phantylia',boreholeplanetsoldcrater:'Skaracabaz',salutationsofashendreams:'The Great Septimus',innerbeastsbattlefield:'Shadow of Feixiao'};
const svBoss=k=>{const e=/^Echo of War\s*:\s*(.+)$/i.exec(k.sted||''),n=k.mot||e&&(SVBOSS[kabgBokst(e[1])]||e[1].trim())||'';return n&&kabgBokst(n)?{id:kabgBokst(n),navn:n,slag:k.modus||(e?'Echo of War':svSlagKamp(k))}:null};
// Best er flest poeng når kampene har poeng, ellers den raskeste. Den som sist ble møtt, står først.
function svBosser(D){
  const M=new Map;for(const k of D.K){const b=svBoss(k);if(b)(M.get(b.id)||M.set(b.id,{...b,K:[]}).get(b.id)).K.push(k)}
  return[...M.values()].map(b=>{const P=b.K.filter(k=>k.poeng!==null),poeng=P.length>0,best=poeng?stsStoerst(P,k=>k.poeng):[...b.K].sort((a,c)=>a.sekunder-c.sekunder)[0];return{...b,poeng,best,K:[...b.K].sort((a,c)=>poeng?(c.poeng??-1)-(a.poeng??-1)||c.s-a.s:a.sekunder-c.sekunder||c.s-a.s)}})}
const svBossKort=(D,B)=>`<div class="svbk">${B.map(b=>{const k=b.best,l=b.K.find(x=>x===k&&x.lag.length)||b.K.find(x=>x.lag.length),se=svSe(k);return`<div data-alsn="${esc(b.navn)}"><a href="${sttAdr(D.n,'fights','bosses',b.id)}"><b>${esc(b.navn)}</b></a><span class="m">${esc(b.slag)}</span>${l?svLag(l,SVLAG):'<span class="svbt"></span>'}<div><span><b>${b.poeng?nf(k.poeng):svVar(k.sekunder)}</b><small>${b.poeng?'Best score':'Fastest'}</small></span><span><b>${nf(b.K.length)}</b><small>${b.K.length===1?'Fight':'Fights'}</small></span>${se?se.html.replace('class="lnk"','class="bt"').replace('>Watch',`>${ic('play')}Watch`):''}</div></div>`}).join('')}</div>`;
// Listen bak kortene: alle kampene under hver boss, den du trykket på først.
const svBossListe=(D,valgt)=>{const B=svBosser(D),i=B.findIndex(b=>b.id===valgt);if(i>0)B.unshift(...B.splice(i,1));
  return B.map(b=>({id:'boss-'+b.id,navn:b.navn,rader:[],mer:`<span class="m">${fl(b.K.length,'fight')}</span>`,eget:()=>`<div class="svbr">${b.K.map(k=>`<div><span>${esc(fmt(new Date(k.s),{...SH,...(new Date(k.s).getFullYear()===new Date().getFullYear()||Date.now()-k.s<300*864e5?{}:{year:'numeric'})}))}</span><span>${svLag(k)||'<span class="m">Not recorded</span>'}</span><span>${b.poeng?k.poeng===null?'<span class="m">Not recorded</span>':nf(k.poeng):svVar(k.sekunder)}${k===b.best&&b.K.length>1?` <em>${b.poeng?'Best':'Fastest'}</em>`:''}</span><span>${k.angrep.length&&k.skade?nf(k.skade):''}</span><span>${svSe(k)?.html||''}</span></div>`).join('')}</div>`}))};
/* ---------- To kamper mot hverandre ---------- */
// Trykk Compare, og så på to kamper i listen. Når den første er valgt, foreslår MAYA den forrige kampen mot den samme bossen. null er når ingenting velges.
let svVelg=null;addEventListener('hashchange',()=>{svVelg=null});
const svTegnVelg=s=>{if(typeof alsM==='object')alsM.t=0;draw();document.querySelector(s)?.focus({preventScroll:true})};
const svForrige=(D,k)=>{const b=svBoss(k);return b&&D.K.find(x=>x.s<k.s&&svBoss(x)?.id===b.id)};
const svVelgKn=()=>svVelg?`<button class="bt" data-do="svvelg" data-id="av">Cancel</button><button class="bt bk" data-do="svvelg" data-id="ja"${svVelg.A.length<2?' disabled':''}>Compare</button>`:'<button class="bt" data-do="svvelg" data-id="paa">Compare</button>';
const SVKDO={svvelg:v=>{if(v==='ja'){if(svVelg?.A.length===2)location.hash=sttAdr(alsHer().v,'fights','compare',svVelg.A.join('~')).slice(1);return}svVelg=v==='paa'?{A:[],f:false}:null;svTegnVelg(`[data-do=svvelg][data-id="${v==='paa'?'av':'paa'}"]`)},
  svplukk:id=>{const D=svM,V=svVelg;if(!D||!V)return;if(V.f&&id===V.A[1])V.f=false;/* Det første trykket på forslaget godtar det. */else if(V.A.includes(id)){V.A=V.A.filter(x=>x!==id);V.f=false}else if(!V.A.length){const k=D.K.find(k=>svKampId(k)===id),f=k&&svForrige(D,k);V.A=f?[id,svKampId(f)]:[id];V.f=!!f}else{V.A=[V.A[0],id];V.f=false}svTegnVelg(`button[data-do=svplukk][data-id="${CSS.escape(id)}"]`)},
  // Et slag uten navn: svaret lagres som de andre rettelsene, og den samme teksten kjennes igjen neste gang.
  svslag:async x=>{const[id,t,hvem,...r]=x.split('|'),navn=r.join('|'),nr=`k|slag|${t}`;try{await desk.fs.writeFile('lestkontrollrett:',JSON.stringify({id,nr,v:hvem+'|'+navn}));const foer=svUten();await svLes();const n=foer-svUten();undone=async()=>{try{await desk.fs.writeFile('lestkontrollangre:',JSON.stringify({id,nr}));await svLes()}catch(e){say('Couldn’t undo it: '+grunn(e))}};say(n>1?`${navn}. MAYA knew ${n-1} more.`:navn,true)}catch(e){say('Couldn’t save it: '+grunn(e))}},
  svslagmer:x=>{const a=svUkjent(x),r=trykket.getBoundingClientRect();if(!a)return;meny(svSlagFolk(a).flatMap(id=>[svFolk(id),...(svNavnS[id]||[]).map(([n,t])=>[`<span class="tkik sttan1">${svBilde(id,20)}</span>`,n,()=>SVKDO.svslag(`${x}|${id}|${n}`)])]),r.left,r.bottom+6)}};
const svToId=()=>{const{u}=alsHer();return(u[1]==='compare'&&u[2]||'').split('~')},svTo=D=>svToId().map(id=>D.K.find(k=>svKampId(k)===id)).filter(Boolean).sort((a,b)=>b.s-a.s);
// Forskjellen står ved den nyeste. Grønt er bedre: mer av alt, men mindre tid og færre trekk brukt.
function svToHtml(D){
  const[a,b]=svTo(D);if(!b)return'<p class="m sttig">One of these fights is no longer here</p>';const A=[a,b],like=svBoss(a)?.id&&svBoss(a)?.id===svBoss(b)?.id,topp=k=>k.angrep.length?Math.max(...k.angrep.map(x=>x.v)):null,delvis=A.some(k=>k.angrep.some(x=>!x.hvem)||!k.angrep.length);
  const R=[['Score',k=>k.poeng??k.sum,nf,1],['Damage',k=>k.angrep.length?k.skade:null,nf,1,delvis?'Read so far':''],['Strongest attack',topp,nf,1],['Attacks',k=>k.angrep.length||null,nf,1],['Action value',k=>Number.isFinite(k.av)?k.av:null,nf,-1],['Length',k=>k.sekunder,svVar,-1]].map(([n,f,t,god,u])=>[n,f(a),f(b),t,god,u]).filter(r=>r[1]!==null||r[2]!==null);
  const M=A.map(k=>{const m=new Map;for(const x of k.angrep)m.set(x.hvem||'',(m.get(x.hvem||'')||0)+x.v);return m}),folk=[...new Set([...M[0].keys(),...M[1].keys()])].sort((x,y)=>(x===''?1:0)-(y===''?1:0)||(M[0].get(y)||0)+(M[1].get(y)||0)-(M[0].get(x)||0)-(M[1].get(x)||0)),T=Math.max(1,...M.flatMap(m=>[...m.values()])),tom='<span class="m">Not recorded</span>';
  return`${kvtKnapp(b,a).replace('class="bt"','class="bt svtov"')}<div class="svto" role="table"><div role="row"><span class="m" role="columnheader">${like?esc(svBoss(a).navn):''}</span>${A.map(k=>`<span role="columnheader"><b>${esc(fmt(new Date(k.s),SH))}, ${svKl(k.s)}</b>${like||a.hva===b.hva?'':`<small>${esc([svBoss(k)?.navn,k.hva].filter(Boolean).join(', '))}</small>`}${svLag(k)||''}</span>`).join('')}</div>
  ${R.map(([n,x,y,t,god,u])=>{const d=x!==null&&y!==null?x-y:0;return`<div role="row"><span role="rowheader">${n}${u?`<small>${u}</small>`:''}</span><span role="cell">${x===null?tom:`<b>${t(x)}</b>${d?` <em${d*god<0?' class="ned"':''}>${d>0?'+':'−'}${t(Math.abs(d))}</em>`:''}`}</span><span role="cell">${y===null?tom:t(y)}</span></div>`}).join('')}
  ${folk.map(id=>`<div role="row"><span role="rowheader" class="svtoh">${id?`<span>${svBilde(id,SVLITEN)}</span>`:''}${id?esc(svFolk(id)):'Move not read'}</span>${A.map((k,i)=>{const v=M[i].get(id),med=!id||k.folk.includes(id);return`<span role="cell" class="svtos">${v?`<u class="svm"><i style="width:${v/T*100}%"></i></u><b>${svKort(v)}</b>`:`<span class="m">${id?med?'No damage read':'Not in the team':''}</span>`}</span>`}).join('')}</div>`).join('')}</div>`}
const svKampSider=D=>[{id:'bosses',navn:'Bosses',get grupper(){return svBossListe(D,alsHer().u[2])}},{id:'compare',get navn(){const[a,b]=svTo(D);return b&&a.hva===b.hva?a.hva:'Two fights'},get grupper(){return[{id:'to',navn:'',rader:[],hel:true,eget:()=>svToHtml(D)}]}}];
/* ---------- Slag uten navn ---------- */
// De tre sterkeste slagene uten navn spør hvilket slag det var, med slagene laget har brukt ellers. Resten står bak «Another move».
const svUten=()=>svM?svM.A.filter(a=>!a.hvem).length:0,svUkjent=x=>{const[id,t]=x.split('|');return svM?.A.find(a=>a.k.id===id&&String(a.t)===t)},svSlagFolk=a=>a.k.folk.filter(id=>svNavnS[id]?.length);
const svSporsmaal=D=>{if(!own||demo)return new Map;return new Map(D.A.filter(a=>!a.hvem&&svSlagFolk(a).length).slice(0,3).map(a=>{const x=`${a.k.id}|${a.t}`,F=svSlagFolk(a),L=D.P.filter(p=>F.includes(p.id)).flatMap(p=>[...p.trekk.values()].filter(t=>svNavnS[p.id].some(s=>s[0]===t.navn)).map(t=>({id:p.id,...t}))).sort((b,c)=>Math.abs(b.topp-a.v)-Math.abs(c.topp-a.v)).slice(0,3);
  return[a,`<div class="svsv">${L.map(t=>`<button class="bt" data-do="svslag" data-id="${esc(`${x}|${t.id}|${t.navn}`)}"><span class="sttan1">${svBilde(t.id,20)}</span>${esc(t.navn)}</button>`).join('')}<button class="bt" data-do="svslagmer" data-id="${esc(x)}" aria-haspopup="menu">${L.length?'Another move':'Choose the move'}</button></div>`]}))};
/* ---------- Alle relics i én liste ---------- */
// Tallet er det relicen gir av egenskapen, enten det er hovedegenskapen eller ikke. ATK er bare prosenten, for den legges aldri sammen med den faste.
const SVRKOL=['CRIT Rate','CRIT DMG','ATK','SPD'],svRTall=(r,n)=>[r.hoved,...r.del].find(d=>String(d[0]).replace(/ %$/,'')===n&&(n!=='ATK'||kabgPst(d)));
function svRelikker(D){
  const A=D.P.flatMap(x=>KABGPLASS.filter(p=>x.bygg?.relics?.[p]).map(p=>({id:x.id,p,r:x.bygg.relics[p],s:x.bygg.relics[p].kl})));if(!A.length)return null;const V=sttVis(D.n,'relics').f,sett=r=>Array.isArray(r.sett)?r.sett[0]:'';
  const filtre=[{id:'plass',navn:'Slot',verdier:KABGPLASS.filter(p=>A.some(a=>a.p===p))},{id:'sett',navn:'Set',verdier:[...new Set(A.map(a=>sett(a.r)).filter(Boolean))].sort()},{id:'folk',navn:'Used by',verdier:[...new Set(A.map(a=>a.id))].map(id=>[id,svFolk(id),{html:svBilde(id,20)}]).sort((a,b)=>a[1].localeCompare(b[1],'en'))}].filter(f=>f.verdier.length>1),paa=(f,v)=>{const g=filtre.find(x=>x.id===f);return!g||V[f]===undefined||!g.verdier.some(x=>sttPar(x)[0]===V[f])||v===V[f]};
  const L=A.filter(a=>paa('plass',a.p)&&paa('sett',sett(a.r))&&paa('folk',a.id)),kol=Object.fromEntries(SVRKOL.map(n=>[n,a=>svRTall(a.r,n)?.[1]]));
  return{antall:A.length,gruppe:{id:'relics',navn:'Relics',kilde:'On your characters',rader:[],filtre,tabell:svKampliste(L,L=>({hode:['Relic','Main stat',...SVRKOL],rader:L.map(a=>{const[n,v]=kabgEgen(a.r.hoved);return[{html:`<a class="svrl" href="${sttAdr(D.n,'characters',a.id)}" aria-label="${esc(`${a.p}, +${a.r.niva}, ${svFolk(a.id)}`)}"><span>${svBilde(a.id,SVRAD)}</span><span>${kabgIkon('sr|relikk|'+kabgBokst(a.r.navn))}</span><span><b>${esc(a.p)}, +${nf(a.r.niva)}</b><small>${esc(sett(a.r)||a.r.navn)}</small></span></a>`},`${n.replace(/ DMG Boost$/,' DMG')} ${v}`,...SVRKOL.map(k=>{const d=svRTall(a.r,k);return d?kabgEgen(d)[1]:''})]})}),kol)}}}
/* ---------- Til rammen ---------- */
// Undersidene til ett spill: [{id, navn, antall, grupper, under}], eller null når det ikke er lest noe.
function statVideo(n){
  if(gkSpill(n))return gkSider(n);const D=svData(n);if(!D)return null;const K=D.K,ut=[],P=D.P,G=(id,navn,x)=>({id,navn,rader:[],...x}),med=P.filter(x=>x.skade),lag=svLagene(D);
  const mest=L=>L.map(x=>({navn:svFolk(x.id),ikon:svBilde(x.id,SVRAD),v:svSkadeN()[2](x),f:svKort})).sort((a,b)=>b.v-a.v),spor=svSporsmaal(D),sterk=L=>L.map(a=>({navn:a.navn||(a.spor?'Which move was this?':'Move not read'),svar:a.spor,under:[svFolk(a.hvem),a.ganger?a.type:'',a.ganger&&a.hvem&&a.navn?a.ganger===1?'used once':a.ganger===2?'used twice':`used ${nf(a.ganger)} times`:''].filter(Boolean).join(', '),ikon:a.hvem?svSlagIkon(a.hvem,a.type):'',v:a.v,f:'tall',knapp:svSe({id:a.k.id,t:Math.max(0,a.t-3)})?.html||'',...(a.hvem?{gaa:svAdr(D.n,'characters',a.hvem)}:{})}));
  const ukjent=add(D.A.filter(a=>!a.hvem).map(a=>a.v)),typer=new Map;for(const a of D.A)typer.set(a.type||'Move not read',(typer.get(a.type||'Move not read')||0)+a.v);
  ut.push({id:'overview',navn:'Overview',grupper:[...svEndgame(D,true),G('alt','All time',{stor:true,kilde:'From your recordings',rader:svAlt(D).filter(r=>['skade','topp','poeng','kamper'].includes(r.id)).map(({uke,...r})=>r.id==='skade'?{...r,f:svKort,naar:{tekst:'Since '+fmt(new Date(`${r.siden}T12:00`),{day:'numeric',month:'long'})}}:r)}),G('mest','Most damage',{soyler:mest(med).slice(0,6),over:med.length>1?svSkadeKn():''}),...(lag.length?[G('lagene','Teams',{soyler:[...lag].sort((a,b)=>(b.best?.poeng||0)-(a.best?.poeng||0)).slice(0,5).map(x=>({navn:'',ikon:svLag({lag:x.F.map(id=>({id}))},SVLAG),v:x.best?x.best.poeng:x.skade,f:v=>x.best?nf(v)+' best score':svKort(v)+' damage'}))})]:[]),G('siste','Latest fights',{tabell:svKamper(D,K.slice(0,5))})]});
  if(P.length)ut.push({id:'characters',navn:'Characters',antall:P.length,grupper:[G('alle','Characters',{kort:P.map(x=>({id:x.id,navn:svFolk(x.id),ikon:svBilde(x.id),under:x.skade?svKort(x.skade):x.kamper.length?fl(x.kamper.length,'fight'):x.bygg?.karakter?`Level ${x.bygg.karakter.niva}`:'',gaa:svAdr(D.n,'characters',x.id),f:{element:svF[x.id]?.[1]||'',path:svF[x.id]?.[2]||'',rarity:svF[x.id]?.[3]?svF[x.id][3]+' stars':''},s:{skade:x.skade,topp:x.topp?.v||0,kamper:x.kamper.length,navn:svFolk(x.id)},c:svCeller(x),ut:kabgUtSr(x.bygg),egen:!!x.bygg})),kol:SVKOLONNER,
    filtre:[['element','Element',1],['path','Path',2],['rarity','Rarity',3]].map(([id,navn,i])=>({id,navn,verdier:[...new Set(P.map(x=>svF[x.id]?.[i]).filter(Boolean))].sort()})).map(f=>({...f,verdier:f.id==='rarity'?f.verdier.map(v=>v+' stars'):tkVerdier(D.n,f.id,f.verdier)})).filter(f=>f.verdier.length>1),sortering:[{id:'skade',navn:'Most damage'},{id:'topp',navn:'Strongest attack',vis:v=>v?nf(v):''},{id:'kamper',navn:'Most fights',vis:v=>v?fl(v,'fight'):''},{id:'navn',navn:'Name'}]})],under:P.map(x=>svKarakter(D,x))});
  {const g=kabgGear('sr',P.filter(x=>x.bygg).map(x=>({id:x.id,navn:svFolk(x.id),v:x.bygg.vaapen,sett:kabgSettene(x.bygg.relics),ansikt:n=>svBilde(x.id,n),gaa:svAdr(D.n,'characters',x.id)})));if(g.length)ut.push({id:'gear',navn:'Gear',grupper:g})}
  {const r=svRelikker(D);if(r)ut.push({id:'relics',navn:'Relics',antall:r.antall,grupper:[r.gruppe]})}
  const E=svEndgame(D);if(E.length)ut.push({id:'endgame',navn:'Endgame',grupper:E});
  if(D.A.length)ut.push({id:'damage',navn:'Damage',grupper:[...svStige(D),G('alle','In your fights',{rader:svAlt(D)}),(S=>G('sterkest','Strongest attacks',{liste:sterk((svHver?D.A:S).slice(0,100).map(a=>{const s=!a.hvem&&[...spor].find(([b])=>b.k===a.k&&b.t===a.t)?.[1];return s?{...a,spor:s}:a})),knapp:S.length<D.A.length?`<button class="lnk" data-do="svhver">${svHver?'Show each attack once':'Show every attack'}</button>`:''}))(svSlag(D)),G('hvem','By character',{over:med.length>1?svSkadeKn():'',soyler:[...mest(med),...(ukjent&&!svSkadeN()[0]?[{navn:'Move not read',v:ukjent,f:svKort}]:[])]}),G('type','By type',{soyler:[...typer].sort((a,b)=>b[1]-a[1]).map(([navn,v])=>({navn,v,f:svKort}))})]});
  if(lag.length)ut.push({id:'teams',navn:'Teams',antall:lag.length,grupper:[G('lag','Teams',{eget:()=>svLagRader(D,[...lag].sort((a,b)=>(b.best?.poeng||0)-(a.best?.poeng||0)||b.skade-a.skade),(x,i)=>G('lag'+i,x.F.map(svFolk).join(', '),{rader:[{id:'skade',navn:'Damage done',v:x.skade,f:'tall'},{id:'kamper',navn:'Fights',v:x.K.length,f:'tall'},...(x.best?[{id:'poeng',navn:'Best score on one node',v:x.best.poeng,f:'tall',naar:{k:key(x.best.s),tekst:x.best.hva}}]:[]),...(x.topp?[{id:'topp',navn:'Strongest attack',v:x.topp.v,f:'tall',naar:{tekst:[svFolk(x.topp.hvem),x.topp.navn].filter(Boolean).join(', ')}}]:[])]}))})]});
  if(K.length){const B=svBosser(D);ut.push({id:'fights',navn:'Fights',antall:K.length,grupper:[...(B.length?[G('bosser','Bosses',{eget:()=>svBossKort(D,B)})]:[]),G('kamper',B.length?'All fights':'Fights',svKampgruppe(D))],under:svKampSider(D)})}
  return ut.map(s=>({...s,grupper:s.grupper.filter(g=>['rader','soyler','bilder','liste','kort'].some(f=>g[f]?.length)||g.tabell?.rader.length||g.eget||g.filtre?.length)})).filter(s=>s.grupper.length);
}
// Den korte delen på siden til spillet i Library. null når det ikke er noe å vise.
function statVideoKort(n){
  if(gkSpill(n))return gkKort(n);const D=svData(n);if(!D)return null;const q=svRunder(D).map(q=>q.R[0]).filter(svNaaR),A=svAlt(D),K=[];
  if(q.length)K.push({navn:'Endgame now',rader:q.map(r=>({navn:r.navn,verdi:`${r.v} of ${r.tak}`,stjerne:true,sub:r.slutt?svIgjen(r.slutt):'',til:svAdr(D.n,'endgame')}))});
  const m=D.P.filter(x=>x.skade).slice(0,3);if(m.length)K.push({navn:'Most damage',kort:m.map(x=>({navn:svFolk(x.id),ikon:svB[x.id]||'',verdi:svKort(x.skade),til:svAdr(D.n,'characters',x.id)})),mer:{navn:fl(D.P.length,'character'),til:svAdr(D.n,'characters')}});
  const r=A.filter(x=>['topp','poeng','mest'].includes(x.id));if(r.length)K.push({navn:'Records',rader:r.map(x=>({navn:x.navn,verdi:nf(x.v),til:svAdr(D.n,x.id==='topp'?'damage':x.id==='mest'?'fights':'endgame')}))});
  return K.length?{navn:'Star Rail stats',til:svAdr(D.n),kolonner:K}:null;
}
