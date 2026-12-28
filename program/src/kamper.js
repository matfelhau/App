// Gjør lesingene fra en kamp i Honkai: Star Rail om til angrep og tall. Bare regning, ingen filer. Lesingene lagres som de er (pakk), så nye tall kan regnes ut senere uten å lese videoen på nytt.
// En lesing er {t, tot, sp, av, navn}, der hvert felt er [tekst, sikkerhet] fra leseren eller mangler. t er sekunder i opptaket. Det trengs fem bilder i sekundet.
// Et tall som ikke kan leses sikkert, blir null. Det gjettes aldri.
const TOM=4,PAUSE=25;
// TOTAL DAMAGE teller oppover gjennom ett angrep. Faller tallet, eller har feltet vært tomt en stund, er det et nytt angrep. Er pausen kort, slås de sammen, så summen heller blir litt for lav enn for høy.
function angrep(R){
  const V=R.map(r=>{const m=/(\d{3,9})$/.exec((r.tot?.[0]||'').replace(/[\s,.]/g,''));return{t:r.t,v:m&&r.tot[1]>=.85?+m[1]:null}}),S=[];let c=null,tom=0;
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
function hvem(R,A,finn){
  const N=[];for(const r of R){if(!r.navn||r.navn[1]<.8)continue;const s=finn(r.navn[0]);if(!s)continue;const c=N.at(-1);if(c&&c.navn===s.navn&&c.hvem===s.hvem&&r.t-c.til<1.2)c.til=r.t;else N.push({...s,t:r.t,til:r.t})}
  return A.map(a=>{const n=N.filter(n=>n.t<=a.t+.6).at(-1);return n&&a.t-n.til<3.5?{...a,hvem:n.hvem,navn:n.navn}:a})}
// Deler et opptak i kamper: en kamp slutter når ingen av feltene i kampen har vært lest på en stund.
function kamper(R,finn=()=>null){
  const ut=[];let K=null;for(const r of R){if(!(r.tot?.[1]>=.85&&/\d{3}$/.test(r.tot[0].replace(/[\s,.]/g,''))||r.av?.[1]>=.95&&/^\d{1,4}$/.test(r.av[0])))continue;if(!K||r.t-K.til>PAUSE)ut.push(K={t:r.t,til:r.t});K.til=r.t}
  return ut.map(k=>{const L=R.filter(r=>r.t>=k.t-4&&r.t<=k.til),A=hvem(L,angrep(L),finn);return{...k,angrep:A,skade:A.reduce((s,a)=>s+a.v,0),sp:skillpoints(L,6,k.til),av:turverdi(L)}}).filter(k=>k.angrep.length)}
// Det samme feltet står ofte likt i mange bilder. Da lagres teksten én gang, med nummeret på det første bildet og hvor mange det gjaldt. Usikker tekst tas ikke med.
const FELT={tot:.85,sp:.95,av:.95,hp:.95,navn:.8};
function pakk(R,fps=5){
  const t0=R[0]?.t??0,f={};for(const k in FELT){const L=[];let c=null;R.forEach(r=>{const x=r[k],i=Math.round((r.t-t0)*fps);if(!x||!x[0]||!(x[1]>=FELT[k]))return c=null;if(c&&c[2]===x[0]&&c[0]+c[1]===i)c[1]++;else L.push(c=[i,1,x[0]])});f[k]=L}return{t0,fps,n:R.length?Math.round((R.at(-1).t-t0)*fps)+1:0,f}}
function utvid(K){const R=Array.from({length:K.n},(_,i)=>({t:+(K.t0+i/K.fps).toFixed(2)}));for(const k in FELT)for(const[i,n,t]of K.f?.[k]||[])for(let j=i;j<Math.min(i+n,K.n);j++)R[j][k]=[t,1];return R}
// Samme kamp kan være med i to opptak. L er [{s (når den begynte, ms), e, ...}]. Den lengste gjelder, og de som overlapper den, telles ikke.
function uten(L){const ut=[];for(const x of[...L].sort((a,b)=>(b.e-b.s)-(a.e-a.s)))if(!ut.some(y=>x.s<y.e&&y.s<x.e))ut.push(x);return ut.sort((a,b)=>a.s-b.s)}
module.exports={pakk,utvid,uten,angrep,skillpoints,turverdi,hvem,kamper};
