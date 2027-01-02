/* Game Market: konkurs. Et spill eller program som ikke brukes lenger, mister gulvet under prisen, faller mot null og går ut av børsen. Settes inn etter borskurs.js av build.py. */
// store.nykurs.kd er dagen regelen kom, og den gjelder fra midnatt etter. store.nykurs.kn={spill:[dagen det var borte fra]} låser konkursene som har skjedd, så de aldri flytter på seg.
// Andelene er tapt, også for de andre spillerne og for de som jobber for deg. Brukes det igjen, kommer det tilbake på BK.NY med nye eiere. Gamle priser og handler står.
const KN={VENT:28,KORT:14,LITE:60, // dager uten bruk før det faller. Er det brukt mindre enn en time til sammen, holder det med to uker
  MIN:10,                         // så mange minutter til sammen redder det
  HALV:7,BUNN:1};                 // halve verdien er borte hver uke, og på 1 er det slutt
const knPaa=k=>typeof store.nykurs?.kd==='string'&&k>store.nykurs.kd,knLaast=g=>store.nykurs?.kn?.[g]||[];
const knVent=(M,i)=>add(M.slice(0,i))<KN.LITE?KN.KORT:KN.VENT;
// Det som er igjen av grunnverdien når f av en dag i fritt fall er gått. Spilles det litt, bremser det, og ti minutter stopper det.
const knFall=(s,m,f)=>2**(-f/KN.HALV*Math.max(0,1-m/Math.max(.01,KN.MIN-s.kts)));
// store.nykurs.p er dagen pausene ble mildere. Den gjelder fra midnatt etter: det som er i fritt fall, står stille de dagene PC-en er av (og musikk de dagene ingenting er hørt), og den siste uken før pausen gir utbytte (utbytte.js).
// s.fra er hvor langt ut i dagen fallet begynner, og 1 er hele dagen. Musikk venter til den første sangen den dagen, og tar så igjen dagens fall, så ingenting hopper ved midnatt og en dag med musikk ender som før. Det som står stille, svinger som alt annet, og ikke mer.
const knStille=k=>typeof store.nykurs?.p==='string'&&k>store.nykurs.p,knFra=(fra,f)=>fra<1?Math.max(0,(f-fra)/(1-fra)):0;
const knSving=(s,fro,f)=>{const a=bkSvingFor(s.S,fro,f,{...s.o,u:s.o.u/RT.FALLURO});return a+knFra(s.fra,f)*(bkSving(s.S,fro,f,s.o)-a)};
// Dagene uten bruk. Dager PC-en var av, eller du hadde pause, teller ikke.
const knTell=(s,m,k,pause)=>{if(!knPaa(k)||pause)return{tom:s.tom||0,kts:s.kts||0};const t=(s.kts||0)+m;return t>=KN.MIN?{tom:0,kts:0}:{tom:(s.tom||0)+1,kts:t}};
// K.kon er [første dag borte, dagen det kom tilbake eller null] for hvert spill, som plasser i prisene.
const knVed=(K,g,i)=>!!K.kon?.get(g)?.some(([a,b])=>i>=a&&(b===null||i<b)),knBorte=(K,g)=>knVed(K,g,(K.get(g)?.length||0)-1);
// Prisen i går, som dagens endring måles mot. Kom det tilbake i dag, er det startprisen. Dagen i går står på null, så ingenting som er over, endres.
const knIgår=P=>P?.at(-2)===0?P.ny||BK.NY:P?.at(-2)??10;
const knSamme=(K,g,i,j)=>!K.kon?.get(g)?.some(([a])=>a>i&&a<=j);
// Er andeler fra dagen t tapt når det er k dager siden?
const knTapt=(K,g,t,k=0)=>{const L=K.kon?.get(g);if(!L?.length)return false;const n=K.get(g).length;return!knSamme(K,g,n-1-dgSiden(key(t)),n-1-k)};
// De andre mister det de har når dagen begynner.
function knTom(K,L,d){if(!K.kon?.size)return;for(const S of L)for(const g of[...S.E.keys()]){const P=K.kon.get(g),i=K.get(g)?.length-1-d,x=P?.findLast(([a])=>a<=i);if(!x||(S.kn||={})[g]===x[0])continue;S.kn[g]=x[0];const t=+dayAt(K.get(g).length-1-x[0]);if((S.N.findLast(h=>h[1]===g)?.[0]??0)>=t)continue;S.N.push([t,g,-S.E.get(g),0]);S.E.delete(g);delete S.kost[g]}}
// Dagene det er igjen med prisen den har nå, eller null når det ikke er i fare.
function knFare(K,g){const s=K.st?.get(g)?.at(-1);if(!s?.fall||knBorte(K,g)||s.kts+(K.min.get(g)?.at(-1)||0)>=KN.MIN)return null;return{d:Math.max(1,Math.ceil(KN.HALV*Math.log2(Math.max(1,s.L/KN.BUNN)))),tom:s.tom}}
/* ---------- Sjekken ---------- */
let knSist=0;
function knStart(nå=Date.now()){if(demo||!loaded||!store.nykurs?.o||store.nykurs.kd)return;store.nykurs={...store.nykurs,kd:key(nå)};dirty=true}
function knSjekk(nå=Date.now()){
  if(demo||!loaded||!store.nykurs?.kd||nå-knSist<3e4&&nå>=knSist)return;knSist=nå;const K=kurser();let ny=false;
  for(const[g,L]of K.kon||[])for(const[a]of L){
    const k=key(dayAt(K.get(g).length-1-a)),t=+from(k);if(!knLaast(g).includes(k)){store.nykurs={...store.nykurs,kn:{...store.nykurs.kn,[g]:[...knLaast(g),k].sort()}};ny=true}
    const n=eier(g,t);if(!(n>0)||handler().some(h=>h[1]===g&&h[4]==='x'+k))continue;
    const kost=knKost(g,t),M=[...handler()],i=M.findIndex(h=>h[0]>=t);M.splice(i<0?M.length:i,0,[t,g,-n,0,'x'+k]);store.market=M;ny=true;
    varsle('utfordring',{id:'konkurs'+k+g,n:g,T:`${mkVis(g)} went bankrupt`,s:`Your ${krAnt(n)} ${n===1?'is':'are'} gone${kost>=.5?`, bought for ${mtFl(kost)}`:''}`,k:['Show','knvis']});
  }
  // Et varsel når det begynner å falle, og et når det er en uke igjen. Bare for det du eier.
  for(const g of new Set(handler().map(h=>h[1]))){if(!K.has(g)||!(eier(g)>0))continue;const f=knFare(K,g);if(!f)continue;const s=K.st.get(g).at(-1),fra=pluss(key(nå),-s.tom),sist=f.d<=7,id=`fare${fra}${sist?'u':''}${g}`,M=store.varselMinne?.kn||{};if(M[g]===id||M[g]===`fare${fra}u${g}`)continue;
    store.varselMinne={...store.varselMinne,kn:{...M,[g]:id}};ny=true;varsle('utfordring',{id,n:g,T:sist?`${mkVis(g)} is about to go bankrupt`:`${mkVis(g)} may go bankrupt`,s:`${mxEr(g)||catOf(g)==='Spill'?'Play':'Use'} it or sell, or you lose your ${krAnt(eier(g))}`,k:['Show','knvis']})}
  if(ny){dirty=true;save()}
}
const knKost=(g,t)=>{let n=0,k=0;for(const[s,,a,p]of[...hrRad(g)].sort((a,b)=>a[0]-b[0]))if(s<t){if(a>0){k+=a*p;n+=a}else if(n>0){k-=k/n*Math.min(n,-a);n=Math.max(0,n+a)}if(!n)k=0}return k};
/* ---------- Det du ser ---------- */
const knMerke=(K,g)=>knFare(K,g)?'<span class="knm">At risk</span>':'';
// Det som gjenstår før det er reddet. Minuttene du alt har brukt det, er trukket fra, også for en sang.
const knRedd=(K,g)=>{const igjen=KN.MIN-K.st.get(g).at(-1).kts-(K.min.get(g)?.at(-1)||0),n=Math.max(1,Math.ceil(igjen/(mxEr(g)?MX.MIN[mxSlag(g)]:1)-1e-9));return`${n} ${igjen<KN.MIN?'more ':''}${n===1?'minute':'minutes'}${mxEr(g)?' of listening':''} saves it.`};
// Under prisen på et spill i fare, eller et som er borte.
function knLinje(K,g){
  if(knBorte(K,g))return`<div class="kna" role="status">${ic('triangle-alert')}<div><b>Bankrupt since ${fmt(dayAt(K.get(g).length-1-K.kon.get(g).at(-1)[0]),{day:'numeric',month:'long'})}</b><span class="m">${mxEr(g)?'Play it ten times in four weeks':`${catOf(g)==='Spill'?'Play':'Use'} it`}, and it comes back with new owners.</span></div></div>`;
  const f=knFare(K,g);if(!f)return'';const n=eier(g),s=mxEr(g)||catOf(g)==='Spill';
  return`<div class="kna" role="status">${ic('triangle-alert')}<div><b>At risk of going bankrupt</b><span class="m">${s?'Not played':'Not used'} for ${fl(f.tom+1,'day')}. ${knRedd(K,g)}${n>0?` If not, you lose your ${krAnt(n)}.`:''}</span></div></div>`;
}
// Det som har gått konkurs de siste 30 dagene.
function knNylig(K,G){
  const L=[...K.kon||[]].filter(([g])=>knBorte(K,g)&&G(g)).map(([g,P])=>({g,i:P.at(-1)[0]})).map(x=>({...x,d:K.get(x.g).length-1-x.i})).filter(x=>x.d<=30).sort((a,b)=>a.d-b.d);if(!L.length)return'';
  return`<div class="knb">${hdr('Bankrupt','')}${L.map(({g,d})=>{const t=+dayAt(d),n=handler().find(h=>h[1]===g&&h[0]===t&&h[4]?.[0]==='x'),k=n?knKost(g,t):0;return`<button class="hl" data-do="knse" data-id="${esc(g)}">${mkIko(g)}<div><b class="el">${esc(mkVis(g))}</b><span class="m">${d?fmt(dayAt(d),SH):'Today'}${n?`. Your ${krAnt(-n[2])} ${n[2]===-1?'is':'are'} gone`:''}</span></div>${k>=.5?`<b class="ned">−${mtal(k)}</b>`:''}</button>`}).join('')}</div>`;
}
const knTilbake=(K,g)=>K.kon?.get(g)?.at(-1)?.[1]===K.get(g).length-1;
const knRensk=o=>({...(typeof o.kd==='string'&&/^\d{4}-\d\d-\d\d$/.test(o.kd)?{kd:o.kd}:{}),...(o.kn&&typeof o.kn==='object'&&!Array.isArray(o.kn)?(N=>N.length?{kn:Object.fromEntries(N)}:{})(Object.entries(o.kn).map(([g,L])=>[g,(Array.isArray(L)?L:[]).filter(d=>typeof d==='string'&&/^\d{4}-\d\d-\d\d$/.test(d))]).filter(x=>x[0]&&x[1].length)):{})});
// Varselet åpner siden til det som er i fare. Er det alt borte, åpnes listen.
function knVis(id){const g=store.varsler?.find(v=>v.id===id)?.n,K=kurser();fane='market';if(g&&K.has(g)){gmsKart=false;aksje=g;if(knBorte(K,g)&&'xfhd'.includes(bsV))bsV='m';mvis=mkSlag(g)}if(page==='challenges')draw();else location.hash='challenges'}
const KNDO={knse:g=>{gmsKart=false;aksje=g;bsMed='';bsFri=null;if('xfhd'.includes(bsV))bsV='m';draw();$('main').scrollTo({top:0,behavior:'smooth'})}};
/* ---------- Grafen ---------- */
// Lyset fra a til b når det berører en konkurs, ellers undefined. Midnatt faller det fra siste pris til null, så er det tomt til det er tilbake, fra timen det ble brukt igjen.
function knLys(K,g,a,b){
  const L=K.kon?.get(g);if(!L?.length)return;const P=K.get(g),k=key(a),i=P.length-1-dgSiden(k),x=L.findLast(([d])=>d<=i);if(!x)return;
  if(x[1]===null||i<x[1])return i===x[0]&&a===+from(k)?{t0:a,t1:b,o:P[i-1],c:0,h:P[i-1],l:0,m:0}:null;
  if(i===x[1]){const s=store.sess.find(y=>y.n===g&&y.e>+from(k));if(s&&b<=new Date(Math.max(+from(k),s.s)).setMinutes(0,0,0))return null}
}
const knTomt=()=>`<div class="bsg knt"><p class="m">Not on the market</p></div>`;
