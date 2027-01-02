/* Challenges: Across Norway. Musa går fra Lindesnes til North Cape. Settes inn foran app.js av build.py. */
// Måleskriptet melder lengden musepekeren har gått, i piksler ved 100 % skalering. Bare lengden lagres, aldri hvor: day.mus er meterne den dagen, og day.mp er de samme meterne fordelt på programmene.
const PIKSLER=3780,REISE=1901;
// 1 meter med musa er 100 meter på reisen, og den er ferdig på North Cape.
const reise=m=>nStilt({P:nStopper().map(t=>[t.n,t.km]),tur:0,nord:true},Math.min(m/10,REISE));
// Meterne dag for dag til og med i dag. store.norge.verden er fra da World og Norge var én reise: tid er minuttene med spill og arbeid som flyttet den, fra dagen fra. De blir med her, så ingen kommer lenger sør enn de var, men det kommer ingen nye.
function nVei(){
  const w=store.norge?.verden,T=w&&Array.isArray(w.tid)?w.tid:[],V=[],idag=key(Date.now());let m=0;
  for(const k of Object.keys(store.days).filter(k=>k<=idag).sort()){const x=nMus(k)+(T.length&&k>=w.fra?10*(T[Math.round((from(k)-from(w.fra))/864e5)]||0):0);if(x>0)V.push({k,m:m+=x})}
  return{V,m};
}
const ned0=x=>nf(Math.floor(x+1e-6)),opp0=x=>nf(Math.ceil(x-1e-6));
// Musa måles bare foran programmer vi vet ikke er spill. Måleskriptet får navnene i en fil og står helt stille ellers.
const FRI=new Set,MUSNAVN=new Map;let friSendt=null,friKlar=false;
function musFri(m){
  if(m.k==='p')friKlar=true;if(m.k!=='t')return;
  const px=pauset?0:+m.m;if(px>0){const d=day();d.mus=(d.mus||0)+px/PIKSLER;loggMus(d,px/PIKSLER);nMusNaa(px/PIKSLER);musDel(d,px/PIKSLER,m.q);dirty=true}
  const n=(m.n||'').toLowerCase(),w=who(m);if(n&&w)MUSNAVN.set(n,m.t?who({...m,t:''})?.[0]||w[0]:w[0]);if(!n||!friKlar)return;
  !w||m.t==='Minecraft'||/^(javaw?|applicationframehost)$/.test(n)||['Spill',HIDE].includes(catOf(w[0]))?FRI.delete(n):FRI.add(n);friSkriv();
}
// q er 'chrome:1200|notepad:33|', regnet ut mens musa gikk. Slik havner ingenting på programmet som var foran før eller etter. Delene skal bli nøyaktig like mye som summen.
function musDel(d,meter,q){
  const L=String(q||'').split('|').map(x=>{const i=x.lastIndexOf(':');return[MUSNAVN.get(x.slice(0,i)),+x.slice(i+1)]}).filter(([n,v])=>n&&v>0),s=add(L.map(x=>x[1]));if(!s)return;
  const P=d.mp||={};for(const[n0,v]of L){const n=sammeSom(n0);P[n]=(has(P,n)?P[n]:0)+meter*v/s}
}
function friSkriv(tøm){if(tøm){FRI.clear();friKlar=false}const t='|'+[...FRI].sort().join('|')+'|';if(t===friSendt&&!tøm)return;friSendt=t;return desk.fs.writeFile(DIR+'/mus.txt',t).catch(()=>{friSendt=null})}
/* ---------- Reisen dag for dag ---------- */
// nSpol er dagen du har spolt til, nStopp stoppet du har trykket på, nSide hvor mange ganger 14 dager kurven er bladd bakover, og nFra meterne sist du var på siden.
let nSpol='',nProg='',nSide=0,nStopp='',nMaal=false,nInne=false,nFra=0;
const NBORT=/^(Kristiansand|Arendal|Hamar|Lillehammer|Oppdal|Steinkjer|Grong|Mo i Rana|Arctic Circle)$/,TUR=REISE*10;
const nLang=k=>until(k)===0?'Today':fmt(from(k),{weekday:'long',day:'numeric',month:'long'}),nMus=k=>store.days[k]?.mus>0?store.days[k].mus:0;
// Dagen musa hadde gått x meter, og hvor langt den var kommet da dagen k var over.
const nNaar=(V,x)=>V.find(v=>v.m+1e-6>=x&&v.m>0)?.k,nPaa=(V,k)=>V.findLast(v=>v.k<=k)?.m||0;
// Målet ditt gjelder turen det ble valgt på, til du er framme.
function nMaalet(r){const o=store.norge?.maal,p=o&&o.tur===r.tur&&r.P.find(([n,k])=>n===o.n&&k>r.km);return p||null}
const nSkjult=()=>{const S=new Set((store.skjulte||[]).map(likt));return n=>catOf(n)===HIDE||S.has(likt(n))||S.has(likt(navnEkte(n)))};
// Alt siden trenger. r er der musa er nå, og s er der den var dagen du ser på.
function nTall(){
  const alle=nVei().V,slutt=alle.findIndex(v=>v.m>=TUR-1e-6),V=alle.slice(0,slutt<0?alle.length:slutt+1);
  if(slutt>=0)V[slutt]={k:V[slutt].k,m:TUR};
  const meter=new Map(V.map((v,i)=>[v.k,v.m-(V[i-1]?.m||0)]));
  const m=V.at(-1)?.m||0,r=reise(m),t0=0,idag=key(Date.now()),start=V[0]?.k||idag;if(nSpol&&(nSpol<start||nSpol>=idag))nSpol='';
  const m1=nSpol?Math.max(t0,Math.min(m,nPaa(V,nSpol))):m,s=nSpol?nStilt(r,(m1-t0)/10):r;return{V,m,r,s,t0,m1,start,idag,meter:k=>meter.get(k)||0,til:nSpol||idag,naar:km=>km?nNaar(V,t0+km*10):start};
}
const nStilt=(r,km)=>{const i=r.P.findLastIndex(([,k])=>k<=km+1e-9);return{km,nord:r.nord,tur:r.tur,P:r.P,i,neste:r.P[Math.min(i+1,r.P.length-1)][0],igjen:r.P[Math.min(i+1,r.P.length-1)][1]-km}};
// Stoppene du kan gå mot: alle etter det neste.
function nMaalValg(r){
  const L=r.P.slice(r.i+2),maal=nMaalet(r)?.[0]||'';if(!L.length)return'';
  return`<span class="kalw nmw"><button class="bt" id="nmk" data-do="nmaal" aria-expanded="${nMaal}">${ic('flag')}${maal||'Choose a goal'}${ic('chevron-down')}</button>${nMaal?`<div class="kal meny" role="group" aria-label="Your goal"><button data-do="nmvelg" data-id="" aria-pressed="${!maal}">${ic('flag')}Next stop</button>${L.map(([n,k])=>`<button data-do="nmvelg" data-id="${n}" aria-pressed="${n===maal}">${ic('map-pin')}${n}<span class="m">${opp0(k-r.km)} km</span></button>`).join('')}</div>`:''}</span>`;
}
// Hva som er målt per program siden det begynte, uten skjulte programmer.
function nProgrammer(V){const S=nSkjult(),G=new Map,D=V.filter(v=>store.days[v.k].mp).map(v=>v.k);for(const k of D)for(const[n,x]of Object.entries(store.days[k].mp))if(!S(n))G.set(n,(G.get(n)||0)+x);return{D,L:[...G].sort((a,b)=>b[1]-a[1]).filter(x=>x[1]>=1)}}
function nKurve(t){
  const{V,m,r}=t;if(V.length<2)return'';const pr=nProgrammer(V),kan=pr.D.length>1&&pr.L.length>0;if(nProg&&!(kan&&pr.L.some(x=>x[0]===nProg)))nProg='';
  const j=nStopp?r.P.findIndex(([n])=>n===nStopp):-1,A=j>0&&j<=r.i?t.naar(r.P[j-1][1]):'',B=A&&t.naar(r.P[j][1]);
  nSide=Math.max(0,Math.min(nSide,Math.floor(-until(V[0].k)/14)));const D=Array.from({length:14},(_,i)=>key(dayAt(nSide*14+13-i))),fra=nProg?pr.D[0]:V[0].k,S=D.map(k=>k<fra?null:(nProg?store.days[k]?.mp?.[nProg]||0:t.meter(k))/10),M=Math.max(...S),p=nProg&&pr.L.find(x=>x[0]===nProg)[1]/10;
  const under=B?`${r.P[j-1][0]} to ${nStopp}: ${nMellom(A,B)}`:nProg?pr.D[0]===V[0].k?`${ned0(p)} of your ${ned0(m/10)} km so far`:`${ned0(p)} km since ${pspenn(pr.D[0],pr.D[0])}`:M>=1?`Up to ${ned0(M)} km in a day`:'Less than 1 km a day';
  let g=linjer([{n:nProg||'Distance',f:nProg?ulikeFarger([nProg])[0]:'var(--acc)',D:S}],D.map(k=>({l:'',full:nLang(k)})),{tid:false,vis:v=>v>0&&v<1?'Under 1 km':ned0(v)+' km',flate:true,kl:'nkv',ord:'Mouse'});
  if(B&&B>=D[0]&&A<=D[13]){const x=k=>until(k)-until(D[0]),a=Math.max(0,x(A)),b=Math.min(13,x(B)),v=a===b?[a-.4,a+.4]:[a,b];g=g.replace('<svg',`<div class="nmk" style="left:${v[0]/13*100}%;width:${(v[1]-v[0])/13*100}%"></div><svg`)}
  const va=nProg?0:nVanlig(V,t.meter),Yv=linjeAkse(Math.max(1,M),false)[1];if(va>=1&&va<=Yv)g=g.replace('<svg',`<div class="nva ${va/Yv>.75?'un':''}" style="bottom:${va/Yv*100}%"><span>A usual day, ${ned0(va)} km</span></div><svg`);
  const nå=new Date(),u=(nå.getDay()+6)%7,sum=q=>add(Array.from({length:u+1},(_,i)=>t.meter(key(dayAt(q+u-i)))))/10,uker=[['This week',sum(0),1],['Last week',V[0].k>key(dayAt(7))?null:sum(7),0]],topp=Math.max(1,...uker.map(x=>x[1]||0));
  return`<div class="r nrad"><section>${hdr(nSide?pspenn(D[0],D[13]):'Last 14 days',under,`<div class="ctl">${kan?sel('nprog',nProg,[['','All programs'],...pr.L.map(([n])=>[n,vis(n)])],'Program'):''}${pilKnapp('nside',1,'Earlier',V[0].k>=D[0])}${pilKnapp('nside',-1,'Later',!nSide)}</div>`)}${g}<p class="km14t"><span>${pspenn(D[0],D[0])}</span><span>${until(D[13])===0?'Today':pspenn(D[13],D[13])}</span></p></section><section>${hdr(nUkeV==='d'?'A usual week':'This week',nUkeV==='d'?'Average for each day, in km':u?`Monday to ${fmt(nå,{weekday:'long'})} in both weeks`:'Monday in both weeks',V.length>6?`<div class="ss" role="group" aria-label="Show">${[['u','Week'],['d','Days']].map(([k,x])=>`<button data-do="nukev" data-id="${k}" aria-pressed="${k===nUkeV}">${x}</button>`).join('')}</div>`:'')}${nUkeV==='d'&&V.length>6?nUkedager(V,t.meter):`<div class="nuk">${uker.map(([n,v,c])=>`<div><span>${n}</span>${v===null?'<span class="m">Not tracked</span>':`${bar(v/topp*100).replace('class="bar','class="bar'+(c?'':' graa'))}<b>${ned0(v)} km</b>`}</div>`).join('')}</div>`}</section></div>`;
}
const nMellom=(a,b)=>{const A=from(a),B=from(b);return a===b?fmt(A,{day:'numeric',month:'long'}):`${A.getMonth()===B.getMonth()&&A.getFullYear()===B.getFullYear()?A.getDate():fmt(A,{day:'numeric',month:'long'})} to ${fmt(B,{day:'numeric',month:'long'})}`};
// Boksen på veien: dagene mellom to stopp, og spillene du spilte da.
function nVeiBoks(q){
  const t=nTall(),{s}=t,a=t.naar(s.P[q][1]),siste=q>=s.i,b=siste?t.til:t.naar(s.P[q+1][1]);if(!a||!b)return'';const S=nSkjult(),G=new Map;
  for(let k=a;k<=b;k=pluss(k,1))for(const[n,x]of Object.entries(store.days[k]?.a||{}))if(catOf(n)==='Spill'&&!S(n))G.set(n,(G.get(n)||0)+x);const L=[...G].filter(x=>x[1]>=1).sort((x,y)=>y[1]-x[1]);
  return`<h6>${s.P[q][0]} to ${s.P[Math.min(q+1,s.P.length-1)][0]}</h6><p class="m">${a===b?nLang(a):`${fmt(from(a),{day:'numeric',month:'long'})} to ${until(b)===0?'today':fmt(from(b),{day:'numeric',month:'long'})}`}</p>${L.slice(0,6).map(([n,x])=>`<div class="ttr">${ico(n)}<span class="el">${esc(vis(n))}</span><b>${dur(x)}</b></div>`).join('')||'<p class="m">No games those days</p>'}${L.length>6?`<p class="m">And ${fl(L.length-6,'more game')}</p>`:''}`;
}
const nSporet=t=>`<i style="width:${t.s.km/REISE*100}%"></i>`;
function norgedel(){
  const t=nTall(),{V,m,r}=t,D=V.map(v=>v.k),idag=D.at(-1)===t.idag?m-(V.at(-2)?.m||0):0;
  // «New» står til neste gang du åpner siden.
  if(!nInne){nInne=true;nFra=store.norge?.sett??m}if(store.norge?.sett!==m){store.norge={...store.norge,sett:m};if(m)dirty=true}
  const mål=nMaalet(r),igjenKm=(mål?mål[1]:REISE)-r.km,bredt=ned0(r.km)+' km',bredt2=`<span data-tip="${esc(nMeter(r.km*10)+(r.igjen>0?`\nNext stop\t${r.neste}, ${opp0(r.igjen)} km`:''))}">${bredt}</span>`;nFartKl||=setInterval(nFartTikk,1000);
  // Ankomst: etter sju dager med måling, med snittet av de siste 14 kalenderdagene.
  const S=Array.from({length:14},(_,i)=>t.meter(key(dayAt(13-i)))/10),n=D.length?Math.min(14,-until(D[0])+1):0,snitt=n?add(S.slice(-n))/n:0,dager=D.length>=7&&snitt>0?Math.ceil(igjenKm/snitt):0,når=dager?dayAt(-dager):null,dato=d=>fmt(d,{day:'numeric',month:'long',...(d.getFullYear()!==new Date().getFullYear()&&Math.abs(d-Date.now())>300*864e5?{year:'numeric'}:{})});
  const ferdig=r.km>=REISE,slutt=D.at(-1);
  const ankomst=['timer','li','Arrival',når?dato(når):'–','',når?'':D.length<7?'Shown after 7 days':'Move your mouse to see it'];
  return['Norway',kpi([['map-pin','bl','Travelled',bredt2,'',`of ${nf(REISE)} km to North Cape`],
    ...(ferdig?[['calendar','gr','Lindesnes',dato(from(D[0])),'',''],['flag','or','North Cape',dato(from(slutt)),'',''],['trophy','li','Journey complete',fl(D.length,'day'),'','With activity']]:
    [['calendar','gr','Today',`${ned0(idag/10)} km`,'',m?`<span data-nfart>${nFartTekst()}</span>`:'Move your mouse to start'],mål?['flag','or','Your goal',mål[0],'',opp0(igjenKm)+' km away']:['flame','or','Next stop',r.neste,'',opp0(r.igjen)+' km away'],ankomst])])+
  `<section class="veien">${nVelger()}${nVis!=='kart'?'':`<span>${r.P[0][0]}</span><div class="nsp ${nSpol?'spolt':''}"><div id="nspor">${nSporet(t)}</div>${t.start<t.idag&&r.km>=1?`<s style="left:${r.km/REISE*100}%"></s><input type="range" id="nspol" min="0" max="${REISE}" step="1" value="${Math.round(t.s.km)}" style="--v:${t.s.km/REISE*100}%" aria-label="Go back to a day on the trip" aria-valuetext="${nLang(t.til)}, ${ned0(t.s.km)} km">`:''}</div><span>${r.P.at(-1)[0]}</span>`}</section>`+(nVis==='album'?nAlbumside(t):nVis==='spill'?nSpillside(t):`<div class="r"><section class="nkart" id="nkart"><div class="nkf">${nKart(t)}</div></section><section>${hdr('Stops','',ferdig?'':nMaalValg(r))}<div id="nstps">${nStoppene(t)}</div></section></div>${nKurve(t)}`)];
}
// Mens du drar, byttes bare kartet, stoppene og streken, så håndtaket ikke slippes.
function nOppdater(){const t=nTall(),i=$('nspol');document.querySelector('#nkart .nkf').innerHTML=nKart(t);if(nGlobe)settKlode();$('nstps').innerHTML=nStoppene(t);$('nspor').innerHTML=nSporet(t);i.parentElement.classList.toggle('spolt',!!nSpol);i.style.setProperty('--v',t.s.km/REISE*100+'%');i.setAttribute('aria-valuetext',`${nLang(t.til)}, ${ned0(t.s.km)} km`);return t}
function nBla(d){const t=nTall(),k=pluss(t.til,d);nSpol=k>=t.idag?'':k<t.start?t.start:k}
const nLukk=()=>{veLukk();nSpol=nStopp='';nSide=0;nMaal=nInne=false;nProg='';nEtp=nNy=nSpor=nZ=nDrar=null;nAlb='';nGlobe=nKartPaa=false},nTa=(f)=>{if(venterPåFil())return draw();f();save();draw()};
const NORDO={nbla:d=>{nBla(+d);draw()},nidag:()=>{nSpol='';draw()},nnaer:()=>{if(nGlobe)return klode?.her();nTa(()=>{const på=!!store.norge?.naer&&!nZ;nZ=null;store.norge={...store.norge,naer:!på}})},
  nmaal:()=>{nMaal=!nMaal;draw();nMaal?document.querySelector('.nmw .meny [aria-pressed=true]')?.focus():$('nmk')?.focus()},
  nmvelg:n=>{nMaal=false;nTa(()=>{const r=nTall().r;store.norge={...store.norge,maal:n?{n,tur:r.tur}:undefined}});$('nmk')?.focus()},
  nside:d=>{nStopp='';nSide+=+d;draw()},
  nstopp:n=>{nStopp=nStopp===n?'':n;if(nStopp){const t=nTall(),k=t.naar(t.r.P.find(x=>x[0]===n)[1]);nSide=k?Math.floor(-until(k)/14):0}else nSide=0;draw()}};
document.addEventListener('input',e=>{if(e.target.id!=='nspol')return;const t=nTall(),v=+e.target.value;if(v>=t.r.km)nSpol='';else{let b=t.start,d=1/0;for(let k=t.start;k<=t.idag;k=pluss(k,1)){const x=Math.abs((k===t.idag?t.r.km:Math.max(0,(nPaa(t.V,k)-t.t0)/10))-v);if(x<d){d=x;b=k}}nSpol=b>=t.idag?'':b}nOppdater()});
document.addEventListener('change',e=>{if(e.target.id==='nspol')draw();else if(e.target.id==='nprog'){nProg=e.target.value;nStopp='';draw()}});
document.addEventListener('keydown',e=>{
  if(e.target.id==='nspol'){const d={ArrowLeft:-1,ArrowDown:-1,ArrowRight:1,ArrowUp:1,PageDown:-7,PageUp:7}[e.key];if(!d&&e.key!=='Home'&&e.key!=='End')return;e.preventDefault();if(d)nBla(d);else nSpol=e.key==='End'?'':nTall().start;e.target.value=Math.round(nOppdater().s.km)}
  else if(e.key==='Escape'&&nMaal){e.stopImmediatePropagation();nMaal=false;draw();$('nmk')?.focus()}});
document.addEventListener('click',e=>{if(nMaal&&e.target.isConnected&&!e.target.closest('.nmw')){nMaal=false;draw()}});
addEventListener('hashchange',nLukk);
function renskVerden(s){
  const v=s.norge?.verden;if(v===undefined)return;
  if(!verdenDato(v?.fra)){delete s.norge.verden;return}
  const tid=Array.isArray(v.tid)&&v.tid.length&&v.tid.every(x=>Number.isFinite(x)&&x>=0&&x<=360)?v.tid:null;
  s.norge.verden={fra:v.fra,snudd:Number.isFinite(v.snudd)&&v.snudd>=0?v.snudd:0};
  if(Number.isInteger(v.vist)&&v.vist>0&&v.vist<=59)s.norge.verden.vist=v.vist;
  if(tid)s.norge.verden.tid=tid;
}
function renskNorge(s){
  renskVerden(s);
  const obj=o=>o&&typeof o==='object'&&!Array.isArray(o),o=s.norge;if(o!==undefined){if(!obj(o))delete s.norge;else{if(!(Number.isFinite(o.sett)&&o.sett>=0))delete o.sett;if(!obj(o.maal)||typeof o.maal.n!=='string'||!Number.isInteger(o.maal.tur))delete o.maal;if(o.naer!==true)delete o.naer;renskNorge2(o);renskAlbum(o)}}
  for(const d of Object.values(s.days))if(obj(d)&&d.mp!==undefined){if(!obj(d.mp))delete d.mp;else for(const n in d.mp)if(!(Number.isFinite(d.mp[n])&&d.mp[n]>0))delete d.mp[n]}
}
