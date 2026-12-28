/* Overview: rekorden bak hvert tall, uka når du peker, fire tall til, det du pleier på denne ukedagen, mest på lenge, og året ditt i romjula. Settes inn foran start.js av build.py. */
const otDag=k=>fmt(dayAt(k),{day:'numeric',month:'long',...(dayAt(k).getFullYear()===new Date().getFullYear()?{}:{year:'numeric'})});
/* ---------- Mot rekorddagen ---------- */
// Trenger seks tidligere dager med tid. Uten dem finnes det ingen rekord å måle mot.
function rekordDag(f){let b=0,m=0,n=0;for(let k=age();k>=1;k--){const x=mins(k,f);if(x<1)continue;n++;if(x>=m){m=x;b=k}}return n>=6?{k:b,m}:null}
// Trykk på linjen viser månedens dager i rekkefølge. Er dagen i dag ikke med der, for eksempel rett etter midnatt, går trykket til rekorddagen.
function rekordLinje(f){const t=rekordTekst(f);if(t&&!dagPlass(f,0))return`<button class="dmp" data-do="rekdag" data-id="${key(dayAt(rekordDag(f).k))}">${t}</button>`;return t&&`<button class="dmp" data-do="dmplass" data-id="${f}|0" aria-haspopup="dialog">${t}</button>`}
function rekordTekst(f){
  const r=rekordDag(f),m=iDag(f);if(!r)return'';if(m<1)return`Your record is ${dur(r.m)}, ${otDag(r.k)}`;if(Math.round(m)>Math.round(r.m))return`<span class="up9">New record</span>, it was ${dur(r.m)}`;
  return`<b class="otp">${Math.min(99,Math.floor(m/r.m*100))}%</b> of your record, ${otDag(r.k)}`;
}
/* ---------- Uka i boksen ved et tall ---------- */
function ukeDel(f){
  const n=(new Date().getDay()+6)%7,D=Array.from({length:n+1},(_,i)=>n-i).map(k=>[k,k?mins(k,f):iDag(f)]),sum=add(D.map(d=>d[1])),M=Math.max(...D.map(d=>d[1]));if(!n||sum<1)return'';
  return`${ttL('This week',dur(sum))}<div class="otu">${D.map(([k,m])=>`<div class="${k?'':'na'}"><span>${k?ukedag(k):'Today'}</span><i><u style="width:${(m/M*100).toFixed(1)}%"></u></i><b>${Math.round(m/sum*100)}%</b></div>`).join('')}</div>`;
}
const igarLinje=f=>{if(age()<1)return'';const d=Math.round(iDag(f))-Math.round(mins(1,f));return d?ttL(d>0?'More than yesterday':'Less than yesterday',dur(Math.abs(d))):ttL('Yesterday','The same')};
/* ---------- Mest på lenge ---------- */
// Én regel for hele appen: minst ti minutter, og ikke så mye på minst fjorten dager. siden er dagen sist det var like mye, eller -1 når det aldri har vært det.
function paaLenge(f,k=0){
  const m=Math.round(k?mins(k,f):iDag(f)),slutt=age();if(m<10||slutt-k<14)return null;const D=[];for(let d=k+1;d<=slutt;d++)if(Math.round(mins(d,f))>=m)D.push(d);
  return D.length&&D[0]-k<14?null:{m,siden:D[0]??-1,D:D.slice(0,3),nr:D.length+1,av:slutt-k+1};
}
function paaLengeTitt(f,k){
  const p=paaLenge(f,k);if(!p)return'';
  return`<p class="up9">${p.siden<0?'Your most ever':`Most since ${otDag(p.siden)}`}</p>${ttL(k?fmt(dayAt(k),{day:'numeric',month:'long'}):'Today',dur(p.m))}${p.D.map(d=>ttL(otDag(d),dur(mins(d,f)))).join('')}<p class="m">Number ${nf(p.nr)} of ${nf(p.av)} days</p>`;
}
/* ---------- Det du pleier, men ikke har brukt i dag ---------- */
// Minst fire like ukedager, brukt på minst halvparten av dem, og ti minutter i snitt.
function pleierDel(vist=[]){
  const L=like(0).filter(d=>mins(d)>=1);if(L.length<4)return'';const M=new Map;for(const d of L)for(const[n,m]of group(d,d,filt?'c:'+filt:'','a'))if(m>=1){const x=M.get(n)||[0,0];M.set(n,[x[0]+m,x[1]+1])}
  const R=[...M].filter(([n,[m,g]])=>g*2>=L.length&&m/L.length>=10&&mins(0,'a:'+n)<1&&!mestBort(n)&&!vist.includes(n)).sort((a,b)=>b[1][0]-a[1][0]).slice(0,3);if(!R.length)return'';
  return`<div class="otm"><p>Usual on a ${ukedag(0)}, not today</p>${R.map(([n,[m]])=>`<div data-otm="${esc(n)}">${ico(n)}<span class="el">${catOf(n)==='Spill'?tilSpill(n):esc(vis(n))}</span><span>${dur(m/L.length)}</span></div>`).join('')}</div>`;
}
/* ---------- Hvor ofte et spill er spilt på denne ukedagen ---------- */
function ofteRad(x){
  const L=like(0).filter(d=>d<=age());if(L.length<4)return'';const n=navnene(x),g=L.filter(d=>{for(const[p,m]of group(d,d,'c:Spill','a'))if(m>=1&&n.includes(likt(p)))return true;return false}).length;
  return`<p class="oto"><span aria-hidden="true">${L.map((_,i)=>`<i class="${i<g?'ja':''}"></i>`).join('')}</span>${g?`${g} of ${L.length} ${ukedag(0)}s`:`Not on ${ukedag(0)}s`}</p>`;
}
/* ---------- Fire tall til ---------- */
// otSide er 0 eller 1. Pilene står på samme sted på begge sidene.
let otSide=0;try{otSide=sessionStorage.getItem('altmulig-tall')==='1'?1:0}catch{}
const OTNAVN=['Games this week','Games this month','Longest session today','Games in total'];
function otStd(i){
  if(i===4||i===5){const r=etRegn({hva:'c:Spill',naar:i===4?'uke':'mnd',mot:'f'});return{ik:i===4?'calendar-days':'calendar',h:i===4?'bl':'gr',v:dur(r.m),u:r.u}}
  if(i===6){const SK=skjulteNavn(),t0=+dayAt(0),S=gameSess().filter(x=>x.e>t0&&x.m>=1&&!SK.has(likt(x.n))).map(x=>({...x,m:pagar(x)?Math.max(x.m,nowMin()):x.m})),b=S.sort((a,b)=>b.m-a.m)[0];return{ik:'timer',h:'li',v:b?dur(b.m):'–',u:b?`${esc(vis(b.n))}, from ${klok(b.s)}`:'No games yet today'}}
  const a=Math.max(0,age());return{ik:'library',h:'or',v:yTimer(span(a,1,'c:Spill')*(a>0)+iDag('c:Spill')),u:`${dur(span(a,0,'c:Spill')/(a+1))} a day on average`};
}
const otFire=()=>[4,5,6,7].map(i=>{const s=otStd(i);return`<div><h3><i class="${s.h}">${ic(s.ik)}</i><span class="el">${OTNAVN[i-4]}</span></h3><div class="v"><b>${s.v}</b></div><p class="el">${s.u||'&nbsp;'}</p></div>`});
const otBla=()=>`<div class="otb" role="group" aria-label="Your numbers"><button class="kpl" data-do="otbla" data-id="0" aria-label="The first four numbers" ${otSide?'':'disabled'}>${ic('chevron-down')}</button><i class="${otSide?'':'paa'}"></i><i class="${otSide?'paa':''}"></i><button class="kpl" data-do="otbla" data-id="1" aria-label="Four more numbers" ${otSide?'disabled':''}>${ic('chevron-down')}</button></div>`;
/* ---------- Året ditt i romjula ---------- */
// Fra 25. desember til 7. januar, til du lukker det. Det du spiller, og det du nettopp spilte, går foran.
let otAar='';try{otAar=localStorage.getItem('altmulig-aarfelt')||''}catch{}
function aarFelt(){
  const d=new Date(),m=d.getMonth(),n=d.getDate();if(!(m===11&&n>=25||!m&&n<=7))return'';const y=String(d.getFullYear()-(m?0:1));if(otAar===y||!yKlare().includes(y))return'';
  const Y=yData(y);if(Y.sum<60)return'';const x=Y.G[0].x;VIST.set(x.id,x);
  return`<section class="hs"><div class="he lav otaa" data-spill="${esc(x.id)}" style="--t:${spillTone(x)}">${hodeSpill()?'':spillBilde(x)?`<span class="bi" data-pic="${esc(x.id)}"></span>`:storIko(x)}<div><p class="over">${yNavn(y)}</p><h2>${y}</h2><p>${yTimer(Y.sum)} in ${fl(Y.G.length,'game')}, over ${fl(Y.D.size,'day')}${Y.sen?`, since ${yDag(Y.start)}`:''}</p></div><button class="bt otse" data-do="aaret" data-id="${y}">${ic('play')}See your year</button><button class="bt ikon otx" data-do="otaar" data-id="${y}" aria-label="Close" title="Close. You find it on Cards">${ic('x')}</button></div></section>`;
}
const OTDO={otbla:i=>{otSide=+i;try{sessionStorage.setItem('altmulig-tall',i)}catch{}draw();document.querySelector(`[data-do=otbla]:not(:disabled)`)?.focus({preventScroll:true})},
  otaar:y=>{otAar=y;try{localStorage.setItem('altmulig-aarfelt',y)}catch{}draw()}};
