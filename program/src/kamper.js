// Gjør lesingene fra en kamp i Honkai: Star Rail om til angrep og tall. Bare regning, ingen filer. Lesingene lagres som de er (pakk), så nye tall kan regnes ut senere uten å lese videoen på nytt.
// En lesing er {t, tot, sp, av, navn}, der hvert felt er [tekst, sikkerhet] fra leseren eller mangler. t er sekunder i opptaket. Det trengs fem bilder i sekundet.
// Et tall som ikke kan leses sikkert, blir null. Det gjettes aldri.
const TOM=4,PAUSE=25;
// TOTAL DAMAGE teller oppover gjennom ett angrep. Faller tallet, eller har feltet vært tomt en stund, er det et nytt angrep. Er pausen kort, slås de sammen, så summen heller blir litt for lav enn for høy.
// Bakgrunnen kan bli lest som bokstaver foran et stort tall. Et tall på tre sifre etter et ord er derimot noe annet, som «Dragon Reactor Core 102» på siden Traces.
const skadetall=x=>{const s=x?.[1]>=.85?String(x[0]).replace(/[\s,.]/g,''):'',m=/(\d{3,9})$/.exec(s);return m&&!(m[1].length<4&&/[a-z]{2}/i.test(s.replace(/(crit)?hit/i,'')))?+m[1]:null};
function angrep(R){
  const V=R.map(r=>({t:r.t,v:skadetall(r.tot)})),S=[];let c=null,tom=0;
  for(let i=0;i<V.length;i++){const{t,v}=V[i];if(v===null){tom++;continue}
    const n=[1,2,3].map(j=>V[i+j]?.v).filter(x=>x),igjen=n.includes(v);
    if(c&&v===c.v){c.til=t;c.n++;tom=0;continue}
    // De fremste sifrene kan mangle i ett bilde. Slutten av tallet er da den samme.
    if(c&&String(c.v).endsWith(String(v)))continue;
    if(c&&v>c.v&&tom<TOM){if(n.some(x=>x>=v)){c.v=v;c.til=t;c.n=1;tom=0}continue}
    if(!igjen&&!n.some(x=>x>v)||c&&v<c.v&&n.some(x=>x>=c.v))continue;
    c={t,til:t,v,n:1};S.push(c);tom=0}
  return S.filter(s=>s.n>1).map(({t,til,v})=>({t,til,v}))}
// Skill points: summen av hver gang tallet går ned. Endrer det seg mens det er skjult, eller er det borte på slutten, vet vi ikke hvor mange som ble brukt, og da er svaret null.
function skillpoints(R,skjult=6,til){
  let q=null,b=0,sist=null;const L=[];for(const r of R){const m=/^(\d{1,2})$/.exec(r.sp?.[0]||'');if(!m||r.sp[1]<.95)continue;const v=+m[1];if(v===q)L.push([r.t,v]);q=v}
  if(L.length<2)return null;for(const[t,v]of L){if(sist&&v!==sist[1]){if(t-sist[0]>skjult)return null;b+=Math.max(0,sist[1]-v)}sist=[t,v]}return til!==undefined&&til-sist[0]>skjult?null:b}
// Action value teller ned fra det runden starter med. Bare tall som aldri går opp, gjelder.
function turverdi(R){
  const L=[];let q=null;for(const r of R){const m=/^(\d{1,4})$/.exec(r.av?.[0]||'');if(!m||r.av[1]<.95)continue;const v=+m[1];if(v===q&&L.at(-1)!==v)L.push(v);q=v}
  return L.length<2||L.some((v,i)=>i&&v>L[i-1])?null:L[0]-L.at(-1)}
// Navnet på angrepet står på skjermen rett før skaden. finn(tekst) gir {hvem, navn} eller null.
// Et tydelig navn som ikke står i listen, er en karakter MAYA ikke kjenner ennå. Skaden etter det har ingen navn, og går aldri til den forrige.
const UKJENT={hvem:null,navn:null};
function hvem(R,A,finn){
  // «Bloom!gWinerFTakeisAll» rett etter «Bloom! Winner Takes All» er det samme navnet, lest dårlig. Et nytt navn må stå i minst to lesinger.
  const b=s=>s.toLowerCase().replace(/[^\p{L}]/gu,'').slice(0,5),lik=(a,c)=>!!c&&(b(a).startsWith(b(c))||b(c).startsWith(b(a)));
  let N=[];for(const r of R){if(!r.navn||r.navn[1]<.8)continue;const s=finn(r.navn[0])||(!lik(r.navn[0],N.at(-1)?.navn)&&r.navn[1]>=.9&&/^\p{Lu}[\p{L} ,.:;!?'’&-]{5,}$/u.test(r.navn[0].trim())?{...UKJENT,lest:r.navn[0].trim()}:null);if(!s)continue;const c=N.at(-1);if(c&&c.navn===s.navn&&c.hvem===s.hvem&&r.t-c.til<1.2)c.til=r.t;else N.push({...s,t:r.t,til:r.t})}
  N=N.filter(n=>n.hvem||n.til>n.t);
  return A.map(a=>{const n=N.filter(n=>n.t<=a.t+(n.hvem?.6:0)).at(-1);return n?.hvem&&a.t-n.til<3.5?{...a,hvem:n.hvem,navn:n.navn,...(n.type?{type:n.type}:{})}:n&&!n.hvem&&n.lest&&a.t-n.til<3.5?{...a,lest:n.lest}:a})}
// Deler et opptak i kamper: en kamp slutter når ingen av feltene i kampen har vært lest på en stund. Skill points står nederst gjennom hele kampen, så uten dem er det en annen side i spillet, og ingen kamp.
function kamper(R,finn=()=>null){
  const ut=[];let K=null;for(const r of R){if(!(skadetall(r.tot)!==null||r.av?.[1]>=.95&&/^\d{1,4}$/.test(r.av[0])))continue;if(!K||r.t-K.til>PAUSE)ut.push(K={t:r.t,til:r.t});K.til=r.t}
  return ut.map(k=>{const L=R.filter(r=>r.t>=k.t-4&&r.t<=k.til),A=hvem(L,angrep(L),finn);return{...k,angrep:A,skade:A.reduce((s,a)=>s+a.v,0),sp:skillpoints(L,6,k.til),av:turverdi(L),poeng:L.filter(r=>r.sp?.[1]>=.95&&/^\d{1,2}$/.test(r.sp[0])).length}}).filter(k=>k.angrep.length&&k.poeng>2).map(({poeng,...k})=>k)}
// Det samme feltet står ofte likt i mange bilder. Da lagres teksten én gang, med nummeret på det første bildet og hvor mange det gjaldt. Usikker tekst tas ikke med.
const FELT={tot:.85,sp:.95,av:.95,hp:.95,navn:.8};
function pakk(R,fps=5){
  const t0=R[0]?.t??0,f={};for(const k in FELT){const L=[];let c=null;R.forEach(r=>{const x=r[k],i=Math.round((r.t-t0)*fps);if(!x||!x[0]||!(x[1]>=FELT[k]))return c=null;if(c&&c[2]===x[0]&&c[0]+c[1]===i)c[1]++;else L.push(c=[i,1,x[0]])});f[k]=L}return{t0,fps,n:R.length?Math.round((R.at(-1).t-t0)*fps)+1:0,f}}
function utvid(K){const R=Array.from({length:K.n},(_,i)=>({t:+(K.t0+i/K.fps).toFixed(2)}));for(const k in FELT)for(const[i,n,t]of K.f?.[k]||[])for(let j=i;j<Math.min(i+n,K.n);j++)R[j][k]=[t,1];return R}
// Samme kamp kan være med i to opptak. L er [{s (når den begynte, ms), e, ...}]. Den lengste gjelder, og de som overlapper den, telles ikke.
function uten(L){const ut=[];for(const x of[...L].sort((a,b)=>(b.e-b.s)-(a.e-a.s)))if(!ut.some(y=>x.s<y.e&&y.s<x.e))ut.push(x);return ut.sort((a,b)=>a.s-b.s)}
// Hvor kampen er, ut fra det spillet selv skriver rett før den begynner. Bare disse linjene tas med, aldri annen tekst fra skjermen. L er linjene [{t, x, y, b, h, p}] i 1920 x 1080.
const MODUS='Apocalyptic Shadow|Pure Fiction|Memory of Chaos|Forgotten Hall|Anomaly Arbitration|Isee.?s Odyssey',ren=t=>t.replace(/^[^A-Za-z(]+/,'').replace(/[\s.…·]+$/,'').replace(/\s+/g,' '),lin=re=>new RegExp('^\\W*(?:'+re+')\\W*$','i');
const RE_MODUS=lin(`(${MODUS})\\s*:\\s*([A-Z][\\w' -]{3,40})`),RE_GRAD=lin(`([A-Z][\\w' ]{3,40}?)\\s*:\\s*(?:Difficulty|Stage)\\s*(\\d{1,2})`),RE_NODE=/^\W*Node\s*([1-4])\s+([A-Z].{3,60})$/i,RE_STED=/^\W*((?:Calyx\s*\([A-Z][a-z]+\)|Stagnant Shadow|Cavern of Corrosion|Echo of War)\s*:\s*[A-Z].{2,50})$/i;
function sted(L){const s={};for(const{t,p}of L){if(p<.93)continue;let m;if(m=RE_STED.exec(t))s.sted=ren(m[1]);else if(m=RE_MODUS.exec(t)){s.modus=ren(m[1]);s.runde=ren(m[2])}else if(m=RE_GRAD.exec(t)){s.runde=ren(m[1]);s.grad=+m[2]}else if(m=RE_NODE.exec(t)){s.node=+m[1];s.mot=ren(m[2])}}return Object.keys(s).length?s:null}
// Laget står i en rad til høyre: tre eller fire navn under hverandre. Et navn kan gå over to linjer.
const lagnavn=L=>{const N=L.filter(l=>l.p>=.9&&l.x>1590&&l.x<1790&&l.y>285&&l.y<650&&/[a-z]{3}|^\W*\d{2,4}\W*$/i.test(l.t)&&l.t.length<26).sort((a,b)=>a.y-b.y),ut=[];for(const l of N){const f=ut.at(-1);if(f&&l.y-f.y<=52)f.t+=' '+l.t,f.y=l.y;else if(/[a-z]{3}/i.test(l.t))ut.push({t:l.t,y:l.y})}return ut.length>2&&ut.length<5?ut.map(x=>ren(x.t)):null};
// Siden der laget velges før en kamp («Start Challenge»): navnet under hver av de fire, og veien rett under navnet. Mangler det ene av de to, er bildet på vei inn eller ut, og svaret er null.
const PLASS=[169,620,1117,1465],lagside=L=>{
  if(!L.some(l=>/challenge\W*$/i.test(l.t)&&l.x>1540&&l.x<1620&&l.y>940&&l.y<1000)||!L.some(l=>/^quick lineup$/i.test(l.t.trim())&&l.y>940))return null;const ut=[];
  for(const x of PLASS){const N=L.filter(l=>Math.abs(l.x-x)<=14&&l.y>715&&l.y<870&&/[a-z]{3}/i.test(l.t)).sort((a,b)=>a.y-b.y);if(!N.length)continue;if(N.length!==2||N[1].y-N[0].y<24||N[1].y-N[0].y>52||N.some(l=>l.p<.9))return null;
    const v=L.find(l=>l.x<x&&l.x>x-75&&Math.abs(l.y+l.h/2-(N[0].y+N[1].y+N[1].h)/2)<26&&/^\d{1,2}$/.test(l.t)&&l.p>=.97);ut.push({n:ren(N[0].t),vei:ren(N[1].t),...(v&&+v.t>0&&+v.t<=80?{niva:+v.t}:{})})}
  return ut.length?ut:null};
// Resultatet etter en kamp i endgame. Poengene for hver node må gå opp med summen, ellers er det ikke sikkert og tas ikke med.
function resultat(L){
  if(!L.some(l=>/challenge\s*(ended|failed|complete)/i.test(l.t)&&l.h>50))return null;const s={};let m;
  for(const l of L){if(l.p<.9)continue;if(m=/^\W*score\s*:?\s*(\d{3,6})\b/i.exec(l.t)){if(l.p>=.93)s.poeng=+m[1]}else if(m=RE_GRAD.exec(l.t)){s.runde=ren(m[1]);s.grad=+m[2]}else if(m=new RegExp(`^return to\\s*(${MODUS})`,'i').exec(l.t))s.modus=m[1];else if(/^\W*starward\s*mode/i.test(l.t))s.starward=true;if(/new\s*record/i.test(l.t))s.rekord=true}
  // Vanskegraden kan stå som to linjer ved siden av hverandre.
  if(!s.grad){const a=L.find(l=>/:\s*difficulty\W*$/i.test(l.t)),b=a&&L.find(l=>/^\W*\d\W*$/.test(l.t)&&l.x>=a.x+a.b-12&&l.x<a.x+a.b+40&&Math.abs(l.y+l.h/2-a.y-a.h/2)<a.h);if(b){s.runde=ren(a.t.replace(/:.*/,''));s.grad=+b.t.replace(/\D/g,'')}}
  const N=[];for(const l of L)if(m=/^\W*node\s*([1-4])\W*$/i.exec(l.t)){const v=L.find(x=>x.x>l.x+400&&Math.abs(x.y+x.h/2-l.y-l.h/2)<16&&/^\d{2,6}$/.test(x.t.trim()));if(v&&v.p>=.93)N[+m[1]-1]=+v.t}
  if(s.poeng!==undefined&&N.length&&!N.includes(undefined)&&[...N].every(Number.isFinite)&&N.reduce((a,b)=>a+b,0)===s.poeng)s.noder=N;
  return s.poeng===undefined?null:s}
// Finner karakteren og angrepet i navnelisten (srnavn.js), også når ett eller to tegn er lest feil. Er to navn like nære, blir svaret null.
function navneverk(SR){
  const u=s=>s.toLowerCase().replace(/α/g,'a').replace(/[^a-z0-9]/g,''),A=new Map,C=new Map;for(const[id,[n,,,,T]]of Object.entries(SR)){if(!C.has(u(n)))C.set(u(n),id);for(const[type,L]of Object.entries(T))for(const x of L)if(u(x).length>3&&!A.has(u(x)))A.set(u(x),{hvem:id,navn:x,type})}
  const av=(a,b)=>{let p=Array.from({length:b.length+1},(_,i)=>i);for(let i=1;i<=a.length;i++){const q=[i];for(let j=1;j<=b.length;j++)q[j]=Math.min(p[j]+1,q[j-1]+1,p[j-1]+(a[i-1]!==b[j-1]));p=q}return p.at(-1)},husk=new Map;
  const let_=(M,k,min)=>{if(M.has(k))return M.get(k);if(k.length<min)return null;const maks=Math.max(1,Math.floor(k.length*.15));let b=null,d=9,likt=false;for(const[q,x]of M){if(Math.abs(q.length-k.length)>maks)continue;const v=av(q,k);if(v<d){d=v;b=x;likt=false}else if(v===d)likt=true}return d<=maks&&!likt?b:null};
  const med=(f,t)=>{if(!husk.has(f+t)){if(husk.size>5e3)husk.clear();husk.set(f+t,f==='a'?let_(A,u(t.replace(/^U(?=[A-Z])/,'').replace(/\d+%?$/,'')),6)||let_(A,u(t),6):let_(C,u(t),5))}return husk.get(f+t)};
  return{angrep:t=>med('a',t),karakter:t=>med('k',t)}}
module.exports={navneverk,sted,lagnavn,lagside,resultat,pakk,utvid,uten,angrep,skillpoints,turverdi,hvem,kamper};
