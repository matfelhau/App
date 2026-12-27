/* To spill mot hverandre: den lille utgaven i Time and stats, det korte svaret i søket og siden «Two games». Settes inn foran start.js av build.py. */
let toS=['',''],toG='12';
const toNavn=()=>samling().filter(x=>x.m>=1).map(x=>x.n);
// De to som er valgt. Er et av dem borte, tas det mest spilte som ikke er det andre.
function toValgt(){const N=toNavn();if(N.length<2)return null;let[a,b]=toS;if(!N.includes(a))a=N.find(n=>n!==b);if(!N.includes(b)||a===b)b=N.find(n=>n!==a);return toS=[a,b]}
// Tallene for ett spill fra dag a til dag b, der b er nærmest i dag.
function toTall(n,a,b){
  const fra=+dayAt(a),til=+dayAt(b-1),S=gameSess().filter(x=>x.n===n&&x.s>=fra&&x.s<til);let d=0;for(let k=a;k>=b;k--)if(mins(k,'a:'+n)>=1)d++;
  return{n,m:span(a,b,'a:'+n),o:S.length,s:S.length?add(S.map(x=>x.m))/S.length:0,l:Math.max(0,...S.map(x=>x.m)),d};
}
const toVelg=(i,N,v)=>`<span class="bt sel medspill">${ico(v)}<select id="tos${i}" aria-label="${i?'Second':'First'} game"><button><selectedcontent></selectedcontent></button>${N.map(n=>`<option value="${esc(n)}" ${n===v?'selected':''}>${esc(n)}</option>`).join('')}</select>${ic('chevron-down')}</span>`;
const toVelgere=(A,B)=>{const N=toNavn();return toVelg(0,N,A)+'<span class="m">vs</span>'+toVelg(1,N,B)};
// Rader der den som har mest, får fargen sin.
const toRader=(R,F)=>`<div class="tor">${R.map(([t,a,b,vis])=>`<div><span class="m">${t}</span><b class="${a>b?'mest':''}" style="--c:${F[0]}">${vis(a)}</b><b class="${b>a?'mest':''}" style="--c:${F[1]}">${vis(b)}</b></div>`).join('')}</div>`;
/* ---------- Den lille, i Time and stats ---------- */
function toLiten(){
  const V=toValgt();if(!V)return'';const[A,B]=V,F=ulikeFarger(V),e=pB(),a=Math.min(e+len()-1,Math.max(e,age())),TA=toTall(A,a,e),TB=toTall(B,a,e),P=punkter(a,e,N14),D=P.map(p=>(span(p.a,p.b,'a:'+A)-span(p.a,p.b,'a:'+B))/(p.a-p.b+1)),t=v=>v?nf(v):'–',d=v=>v>=1?dur(v):'–';
  return`<section class="tos">${hdr('Two games',esc(plab()),`<div class="ctl">${toVelgere(A,B)}<a class="bt" href="#to">See more</a></div>`)}<div class="tod">${D.length>1?forskjell(D,P,V,F):empty('Shows up after two days.')}${toRader([['Played',TA.m,TB.m,d],['Sessions',TA.o,TB.o,t],['Average',TA.s,TB.s,d],['Longest',TA.l,TB.l,d],['Days played',TA.d,TB.d,t]],F)}</div></section>`;
}
const N14=14;
// Linjen er hvor mye mer du spilte det første enn det andre, i snitt per dag.
function forskjell(D,P,[A,B],F){
  const[st,Y]=linjeAkse(Math.max(20,...D.map(Math.abs))/2,true),H=Math.max(Y,Math.ceil(Math.max(...D.map(Math.abs))/st)*st),n=D.length,x=i=>i/(n-1)*100,y=v=>50-v/H*50,c=curve(D.map((v,i)=>[x(i),y(v)])),ev=Math.max(1,Math.ceil(n/7));
  return`<div class="tog lin fors">${[H,0,-H].map(v=>`<div class="gl ${v?'':'null'}" style="top:${y(v)}%"><em>${v?akseTid(H)||(H<60?H+' min':nf(H/60,1)+' h'):'Even'}</em></div>`).join('')}<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><clipPath id="foro"><rect x="0" y="-10" width="100" height="60"/></clipPath><clipPath id="foru"><rect x="0" y="50" width="100" height="60"/></clipPath>${[['o',0],['u',1]].map(([k,i])=>`<g clip-path="url(#for${k})"><path class="fl" style="fill:${F[i]}" d="${c}L100 50L0 50Z"/><path class="c" style="stroke:${F[i]}" d="${c}"/></g>`).join('')}</svg>
  <span class="fon" style="--c:${F[0]};top:4px">More ${esc(A)}</span><span class="fon" style="--c:${F[1]};bottom:4px">More ${esc(B)}</span>${P.map((p,i)=>`<div class="col" tabindex="0" role="img" style="left:${x(i)}%;width:${i&&i<n-1?100/(n-1)+'%':`min(${100/(n-1)}%,24px)`}" data-tip="${esc(`${p.full}\n\u0001${A}\t${dur(span(p.a,p.b,'a:'+A))}\n\u0001${B}\t${dur(span(p.a,p.b,'a:'+B))}`)}">${(n-1-i)%ev?'':`<s>${p.l}</s>`}</div>`).join('')}</div>`;
}
/* ---------- Siden ---------- */
const forsteDag=n=>Object.keys(store.days).filter(k=>store.days[k].a?.[n]>=1).sort()[0];
function toSide(){
  const V=toValgt();if(!V)return['Two games','Everything side by side','',`<section>${tomSide('gamepad-2','Two games are needed','Play one more game, and you can see them side by side.',seSpill)}</section>`];
  const[A,B]=V,F=ulikeFarger(V),S=samling(),X=V.map(n=>S.find(x=>x.n===n)),alder=Math.max(0,age()),T7=V.map(n=>toTall(n,Math.min(6,alder),0)),TA=V.map(n=>toTall(n,alder,0));
  const kort=(t,a,b,vis)=>`<div class="tok"><span class="m">${t}</span><div><b>${vis(a)}</b><b>${vis(b)}</b></div><u>${a+b>0?`<i style="flex:${a||.0001};background:${F[0]}"></i><i style="flex:${b||.0001};background:${F[1]}"></i>`:''}</u></div>`,d=v=>v>=1?dur(v):'–';
  const g=toG==='7'?'d':toG==='12'?'u':alder<84?'u':'m';let P=toG==='7'?punkter(Math.min(6,alder),0,7):toG==='12'?buckets('u').filter(b=>b.b<=alder):buckets(alder<84?'u':'m').filter(b=>b.b<=alder);
  // Alt som er målt, også det som er eldre enn tolv måneder.
  if(toG==='alt'&&alder>=84){P=[];const s=dayAt(alder),nå=new Date();for(let y=s.getFullYear(),m=s.getMonth();new Date(y,m,1)<=nå;m++){const f=new Date(y,m,1),e=new Date(y,m+1,0);P.push({a:Math.min(alder,-until(key(f))),b:Math.max(0,-until(key(e))),l:fmt(f,{month:'short'}),full:fmt(f,{month:'long',year:'numeric'})})}}
  const kurver=V.map((n,i)=>({n,f:F[i],D:P.map(p=>span(p.a,p.b,'a:'+n))})),U=buckets('u').filter(b=>b.b<=alder),M=U.map(b=>V.map(n=>Math.round(span(b.a,b.b,'a:'+n)))),spilt=M.filter(m=>m[0]||m[1]),v0=spilt.filter(m=>m[0]>m[1]).length,v1=spilt.filter(m=>m[1]>m[0]).length;
  const dg=V.map(n=>doegnTimer(n)),uk=V.map(n=>{const s=Array(7).fill(0),c=Array(7).fill(0);for(let k=Math.min(84,alder);k>=1;k--){const i=(dayAt(k).getDay()+6)%7;s[i]+=mins(k,'a:'+n);c[i]++}return s.map((x,i)=>c[i]?x/c[i]:0)}),ut=Math.max(1,...uk.flat());
  const dato=n=>{const k=forsteDag(n);return k?fmt(from(k),{day:'numeric',month:'short',...(k.slice(0,4)===key(Date.now()).slice(0,4)?{}:{year:'numeric'})}):'–'},H=Array.isArray(store.league?.hist)?store.league.hist:[],lv=n=>H.filter(h=>h.m===n).length,rad=(t,a,b)=>`<div><span class="m">${t}</span><b>${a}</b><b>${b}</b></div>`;
  return['Two games','Everything side by side',toVelgere(A,B),
  `<div class="tkr">${kort('In total',X[0].m,X[1].m,d)}${kort('Last 7 days',T7[0].m,T7[1].m,d)}${kort('Longest session',TA[0].l,TA[1].l,d)}${kort('Average session',TA[0].s,TA[1].s,d)}</div>`+
  two(hdr(`Hours per ${{d:'day',u:'week',m:'month'}[g]}`,{7:'Last 7 days',12:`Last ${fl(P.length,'week')}`,alt:'Since MAYA started tracking'}[toG],`<div class="ss" role="group" aria-label="Show">${[['7','7 days'],['12','12 weeks'],['alt','All time']].map(([k,t])=>`<button data-do="tog" data-id="${k}" aria-pressed="${toG===k}">${t}</button>`).join('')}</div>`)+toNokkel(V,F)+(P.length>1?linjer(kurver,P):empty('Shows up after two days.')),
    hdr('Weeks won','Most hours that week')+`<div class="tuv"><div>${ico(A)}<b>${v0}</b></div><span class="m">of ${fl(spilt.length,'week')}</span><div>${ico(B)}<b>${v1}</b></div></div><div class="tur">${U.map((b,i)=>{const m=M[i],w=m[0]===m[1]?-1:m[0]>m[1]?0:1;return`<i tabindex="0" role="img" style="${w<0?'':`background:${F[w]}`}" data-tip="${esc(`${b.full}\n\u0001${A}\t${dur(m[0])}\n\u0001${B}\t${dur(m[1])}`)}"></i>`}).join('')}</div>`)+
  `<div class="r lik"><section>${hdr('When you play them',`Time of day, last ${fl(Math.max(1,Math.min(12,Math.ceil(alder/7))),'week')}`)}${add(dg.flat())>=1?linjer(V.map((n,i)=>({n,f:F[i],D:dg[i]})),Array.from({length:24},(_,i)=>({l:p2(i),full:`${p2(i)}:00 to ${p2((i+1)%24)}:00`})),{kl:'lav'}):empty('No sessions in this time.')}</section><section>${hdr('Which days','Average per weekday')}<div class="tdg">${WD.map((w,i)=>`<div tabindex="0" role="img" data-tip="${esc(`${fmt(new Date(2024,0,1+i),{weekday:'long'})}\n\u0001${A}\t${dur(uk[0][i])}\n\u0001${B}\t${dur(uk[1][i])}`)}"><div><i style="height:${uk[0][i]/ut*100}%;background:${F[0]}"></i><i style="height:${uk[1][i]/ut*100}%;background:${F[1]}"></i></div><span class="m">${w}</span></div>`).join('')}</div></section></div>`+
  `<section>${hdr('Everything else','')}<div class="toe">${rad('',ico(A),ico(B))}${rad('',ico(A),ico(B))}${rad('Sessions',nf(TA[0].o),nf(TA[1].o))}${rad('Days in a row, best',nf(X[0].best),nf(X[1].best))}${rad('Days played',nf(TA[0].d),nf(TA[1].d))}${rad('First played',dato(A),dato(B))}${rad(`Card in ${iAar()}`,rang(jHvor(A)?.m||0)[0],rang(jHvor(B)?.m||0)[0])}${rad('Weeks as league winner',nf(lv(A)),nf(lv(B)))}</div></section>`];
}
const toNokkel=(N,F)=>`<div class="lg2">${N.map((n,i)=>`<span><i style="border-color:${F[i]}"></i><span class="el">${esc(n)}</span></span>`).join('')}</div>`;
/* ---------- I søket: «minecraft vs valheim» ---------- */
function toSok(q){
  const D=q.split(/\s+(?:vs?\.?|versus|against|or)\s+/);if(D.length!==2||D.some(x=>!x.trim()))return null;
  const N=toNavn(),finn=(s,ikke)=>{s=s.trim();const k=s.replace(/\s+/g,''),L=N.filter(n=>n!==ikke);return L.find(n=>n.toLowerCase()===s)||L.find(n=>n.toLowerCase().startsWith(s))||L.find(n=>n.toLowerCase().includes(s))||L.find(n=>k.length>1&&forbokst(n).startsWith(k))||L.find(n=>nesten(s,n))},a=finn(D[0]),b=a&&finn(D[1],a);
  return a&&b?[a,b]:null;
}
function toSokKort([a,b]){
  const S=samling(),X=[a,b].map(n=>S.find(x=>x.n===n)),T=[a,b].map(n=>toTall(n,Math.max(0,age()),0)),u=[a,b].map(n=>span(6,0,'a:'+n)),d=v=>v>=1?dur(v):'–',R=(t,p,q)=>`<div><b class="${p>=q?'':'s'}">${d(p)}</b><span class="m">${t}</span><b class="${q>=p?'':'s'}">${d(q)}</b></div>`;
  return`<div class="tsk"><div><span>${ico(a)}<b class="el">${esc(a)}</b></span><i></i><span>${ico(b)}<b class="el">${esc(b)}</b></span></div>${R('Last 7 days',u[0],u[1])}${R('In total',X[0].m,X[1].m)}${R('Longest session',T[0].l,T[1].l)}</div>`;
}
const toÅpne=P=>()=>{toS=P;if(page==='to')draw();else location.hash='to'};
document.addEventListener('change',e=>{const i=['tos0','tos1'].indexOf(e.target.id);if(i<0)return;if(toS[1-i]===e.target.value)toS[1-i]=toS[i];toS[i]=e.target.value;draw()});
const TOSDO={tog:k=>{toG=k;draw()}};
