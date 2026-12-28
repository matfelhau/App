/* Overview: rekorden bak hvert tall, uka når du peker, ferdige tall til boksene, det du pleier på denne ukedagen, mest på lenge, og året ditt i romjula. Settes inn foran start.js av build.py. */
const otDag=k=>fmt(dayAt(k),{day:'numeric',month:'long',...(dayAt(k).getFullYear()===new Date().getFullYear()?{}:{year:'numeric'})});
/* ---------- Mot rekorddagen ---------- */
// Trenger seks tidligere dager med tid. Uten dem finnes det ingen rekord å måle mot.
// Bare de tre tallene i denne tegningen, med samme rekkefølge på tilleggene som i mins.
function rekordDager(){
  const type=new Map,B=[null,null,null],N=[0,0,0];
  for(let k=age();k>=1;k--){
    const a=store.days[dagNk(k)]?.a;if(!a)continue;
    const T=[0,0,0];
    for(const n in a){
      let t=type.get(n);
      if(!t){const c=catOf(n);type.set(n,t=[med(n,c,''),c==='Spill',c==='AI'])}
      if(t[0])T[0]+=a[n];if(t[1])T[1]+=a[n];if(t[2])T[2]+=a[n]
    }
    for(let i=0;i<3;i++)if(T[i]>=1){N[i]++;if(T[i]>=(B[i]?.m||0))B[i]={k,m:T[i]}}
  }
  return B.map((b,i)=>N[i]>=6?b:null)
}
// Trykk på linjen viser månedens dager i rekkefølge. Er dagen i dag ikke med der, for eksempel rett etter midnatt, går trykket til rekorddagen.
function rekordLinje(f,r){const t=rekordTekst(f,r);if(t&&!dagPlass(f,0))return`<button class="dmp" data-do="rekdag" data-id="${key(dayAt(r.k))}">${t}</button>`;return t&&`<button class="dmp" data-do="dmplass" data-id="${f}|0" aria-haspopup="dialog">${t}</button>`}
function rekordTekst(f,r){
  const m=iDag(f);if(!r)return'';if(m<1)return`Your record is ${dur(r.m)}, ${otDag(r.k)}`;if(Math.round(m)>Math.round(r.m))return`<span class="up9">New record</span>, it was ${dur(r.m)}`;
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
/* ---------- Ferdige tall til boksene på Overview og linjen nederst ---------- */
// 6 er den lengste økta i dag, og 7 er alle spilltimene.
function otStd(i){
  if(i===6){const SK=skjulteNavn(),t0=+dayAt(0),S=gameSess().filter(x=>x.e>t0&&x.m>=1&&!SK.has(likt(x.n))).map(x=>({...x,m:pagar(x)?Math.max(x.m,nowMin()):x.m})),b=S.sort((a,b)=>b.m-a.m)[0];return{ik:'timer',h:'li',v:b?dur(b.m):'–',u:b?`${esc(vis(b.n))}, from ${klok(b.s)}`:'No games yet today'}}
  const a=Math.max(0,age());return{ik:'library',h:'or',v:yTimer(span(a,1,'c:Spill')*(a>0)+iDag('c:Spill')),u:`${dur(span(a,0,'c:Spill')/(a+1))} a day on average`};
}
/* ---------- Året ditt i romjula ---------- */
// Fra 25. desember til 7. januar, til du lukker det. Det du spiller, og det du nettopp spilte, går foran.
let otAar='';try{otAar=localStorage.getItem('altmulig-aarfelt')||''}catch{}
function aarFelt(){
  const d=new Date(),m=d.getMonth(),n=d.getDate();if(!(m===11&&n>=25||!m&&n<=7))return'';const y=String(d.getFullYear()-(m?0:1));if(otAar===y||!yKlare().includes(y))return'';
  const Y=yData(y);if(Y.sum<60)return'';const x=Y.G[0].x;VIST.set(x.id,x);
  return`<section class="hs"><div class="he lav otaa" data-spill="${esc(x.id)}" style="--t:${spillTone(x)}">${hodeSpill()?'':spillBilde(x)?`<span class="bi" data-pic="${esc(x.id)}"></span>`:storIko(x)}<div><p class="over">${yNavn(y)}</p><h2>${y}</h2><p>${yTimer(Y.sum)} in ${fl(Y.G.length,'game')}, over ${fl(Y.D.size,'day')}${Y.sen?`, since ${yDag(Y.start)}`:''}</p></div><button class="bt otse" data-do="aaret" data-id="${y}">${ic('play')}See your year</button><button class="bt ikon otx" data-do="otaar" data-id="${y}" aria-label="Close" title="Close. You find it on Cards">${ic('x')}</button></div></section>`;
}
const OTDO={otaar:y=>{otAar=y;try{localStorage.setItem('altmulig-aarfelt',y)}catch{}draw()}};
