/* Challenges: Across Norway. Musa går fra Lindesnes til North Cape. Settes inn foran app.js av build.py. */
// Måleskriptet melder lengden musepekeren har gått, i piksler ved 100 % skalering. Bare summen per dag lagres: day.mus, i meter.
const PIKSLER=3780,REISE=1901;
function reise(m){ // 1 meter med musa er 100 meter på reisen, og hver tur går motsatt vei av den forrige
  const T=KART.T.map(t=>[t.n,t.km]),alt=m/10+1e-9,tur=Math.floor(alt/REISE),nord=tur%2===0,km=Math.max(0,alt-tur*REISE),P=nord?T:[...T].reverse().map(([n,k])=>[n,REISE-k]),i=P.findLastIndex(([,k])=>k<=km);
  return{km,nord,tur,P,i,neste:P[i+1][0],igjen:P[i+1][1]-km}}
const ned0=x=>nf(Math.floor(x+1e-6)),opp0=x=>nf(Math.ceil(x-1e-6));
// Musa måles bare foran programmer vi vet ikke er spill. Måleskriptet får navnene i en fil og står helt stille ellers.
const FRI=new Set;let friSendt=null,friKlar=false;
function musFri(m){
  if(m.k==='p')friKlar=true;if(m.k!=='t')return;
  const px=+m.m;if(px>0){const d=day();d.mus=(d.mus||0)+px/PIKSLER;dirty=true}
  const n=(m.n||'').toLowerCase(),w=who(m);if(!n||!friKlar)return;
  !w||m.t==='Minecraft'||/^(javaw?|applicationframehost)$/.test(n)||['Spill',HIDE].includes(catOf(w[0]))?FRI.delete(n):FRI.add(n);friSkriv();
}
function friSkriv(tøm){if(tøm){FRI.clear();friKlar=false}const t='|'+[...FRI].sort().join('|')+'|';if(t===friSendt&&!tøm)return;friSendt=t;return desk.fs.writeFile(DIR+'/mus.txt',t).catch(()=>{friSendt=null})}
function norgeside(){
  const D=Object.keys(store.days).filter(k=>store.days[k].mus>0).sort(),idag=store.days[key(dayAt(0))]?.mus||0;let m=0,frem=[];
  for(const k of D){const før=Math.floor((m/10+1e-9)/REISE);m+=store.days[k].mus;const n=Math.floor((m/10+1e-9)/REISE);for(let i=før;i<n;i++)frem.push(k)}
  const r=reise(m),T=KART.T,mål=r.nord?'North Cape':'Lindesnes',pos=r.nord?r.km:REISE-r.km,i=Math.max(0,T.findLastIndex(t=>t.km<=pos)),a=T[i],b=T[i+1]||a,f=b===a?0:(pos-a.km)/(b.km-a.km),X=a.x+(b.x-a.x)*f,Y=a.y+(b.y-a.y)*f,her={x:X,y:Y};
  const gått=r.nord?[...T.slice(0,i+1),her]:[her,...T.slice(i+1)],vei=L=>'M'+L.map(t=>t.x+' '+t.y).join('L'),bredt=ned0(r.km)+' km',W=bredt.length*6+14;
  const kart=`<div class="map"><svg viewBox="-20 8 350 372" role="img" aria-label="Map of Norway. ${bredt} of ${nf(REISE)} km"><path class="ld" d="${KART.d}"/><path class="ru" d="${vei(T)}"/>${r.km?`<path class="gt" d="${vei(gått)}"/>`:''}${T.filter(t=>!/^(Kristiansand|Arendal|Hamar|Lillehammer|Oppdal|Steinkjer|Grong|Mo i Rana|Arctic Circle)$/.test(t.n)).map(t=>`<circle class="${(r.nord?t.km<=pos:t.km>=pos)&&r.km?'ja':''}" cx="${t.x}" cy="${t.y}" r="3"/><text x="${t.x+(Math.hypot(t.x-X,t.y-Y)<16?Math.max(8,X-t.x+16):8)}" y="${t.y+(t.n==='Alta'||t.n==='Tromsø'?14:3)}">${t.n}</text>`).join('')}<circle class="ri" cx="${X}" cy="${Y}" r="12"/><circle class="du" cx="${X}" cy="${Y}" r="6"/><g transform="translate(${X-16} ${Y})"><rect x="${-W}" y="-11" width="${W}" height="22" rx="8"/><text class="k" x="${-W/2}" y="4" text-anchor="middle">${bredt}</text></g></svg></div>`;
  const fra=Math.max(0,Math.min(r.P.length-7,r.i-2)),stopp=r.P.slice(fra,fra+7).map(([n,k],q)=>{const j=q+fra;return`<div class="stp ${j<=r.i&&m?'ja':j===r.i+1?'ne':''}"><i></i><b>${n}</b><span class="m">${j>r.i?opp0(k-r.km)+' km left':m?'Passed':'Start'}</span></div>`}).join('');
  // Ankomst: etter sju dager med måling, med snittet av de siste 14 kalenderdagene.
  const S=Array.from({length:14},(_,i)=>(store.days[key(dayAt(13-i))]?.mus||0)/10),n=D.length?Math.min(14,-until(D[0])+1):0,snitt=n?S.slice(-n).reduce((a,b)=>a+b,0)/n:0,dager=D.length>=7&&snitt>0?Math.ceil((REISE-r.km)/snitt):0,når=dager?dayAt(-dager):null,dato=d=>fmt(d,{day:'numeric',month:'long',...(d.getFullYear()!==new Date().getFullYear()&&Math.abs(d-Date.now())>300*864e5?{year:'numeric'}:{})});
  const sist=frem.at(-1),nådd=r.nord?'Lindesnes':'North Cape',nylig=sist&&-until(sist)<7,start=frem.length>1?frem.at(-2):D[0],brukt=sist?Math.round((from(sist)-from(start))/864e5)+1:0,M=Math.max(...S)||1,L=curve(S.map((v,i)=>[i/13*100,29-v/M*27]));
  return[r.tur&&!r.nord?'On the way home to Lindesnes':'Your mouse is walking from Lindesnes to North Cape',(nylig?`<div class="bnr">${ic('trophy')}<div><h2>You made it to ${nådd}</h2><p>${nf(REISE)} km in ${fl(brukt,'day')}. Now the mouse walks ${r.nord?'north':'home'} again.</p></div></div>`:'')+
  kpi([r.tur?['map-pin','bl','This trip',bredt,'',ned0(m/10)+' km in total']:['map-pin','bl','Travelled',bredt,'',`of ${nf(REISE)} km to North Cape`],['calendar','gr','Today',ned0(idag/10)+' km','',m?`${fl(Math.floor(idag),'metre')} with your mouse`:'Move your mouse to start'],['flame','or','Next stop',r.neste,'',opp0(r.igjen)+' km away'],r.tur?['trophy','li','Trips done',nf(r.tur),'',`${nådd} on ${dato(from(sist))}`]:['timer','li','Arrival',når?dato(når):'–','',når?'If you keep this pace':D.length<7?'Shown after 7 days':'Move your mouse to see it']])+
  `<section class="veien"><span>${r.nord?'Lindesnes':'North Cape'}</span>${bar(r.km/REISE*100)}<span>${r.nord?'North Cape':'Lindesnes'}</span></section><div class="r"><section>${kart}</section><section>${hdr('Stops',r.nord?'Going north':'Going south')}<div class="stps">${stopp}</div>${D.length>1?hdr('Last 14 days',`Up to ${ned0(M)} km in a day`)+`<svg class="km14" viewBox="0 0 100 30" preserveAspectRatio="none" role="img" aria-label="Most in one day: ${ned0(M)} km"><path class="fy" d="${L}L100 30L0 30Z"/><path d="${L}"/></svg><p class="km14t"><span>${fmt(dayAt(13),SH)}</span><span>Today</span></p>`:''}<div class="now"><div><b>1 m of mouse is 100 m of Norway</b><span class="m">Counts outside games only.</span><span class="m">MAYA saves how far, never where.</span></div></div></section></div>`];
}
