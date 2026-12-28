/* To spill mot hverandre: den lille utgaven i Time and stats og det korte svaret i søket. Hele siden, Compare, ligger i compare.js. Settes inn foran start.js av build.py. */
let toS=['',''],toG='12';
const toNavn=()=>{if(bibBuf?.TN)return[...bibBuf.TN];const S=nSkjult(),R=samling().filter(x=>x.m>=1&&!S(x.n)).map(x=>x.n);if(bibBuf)bibBuf.TN=[...R];return R};
// De to til fire som er valgt. Er et av de to første borte, tas det mest spilte som ikke er valgt fra før, og så det mest brukte programmet. Resten faller bort.
function toValgt(){const N=[...toNavn(),...hvProg().map(x=>x[0])];if(N.length<2||!toNavn().length)return null;const fins=hvFinnes(),ok=(n,i)=>n&&fins(n)&&toS.indexOf(n)===i,L=toS.map((n,i)=>ok(n,i)?n:'').filter((n,i)=>n||i<2);for(let i=0;i<2;i++)L[i]||=N.find(n=>!L.includes(n));return toS=L.filter(Boolean).slice(0,4)}
// Tallene for ett spill, eller alle, fra dag a til dag b, der b er nærmest i dag.
function toTall(n,a,b){
  const fra=+dayAt(a),til=+dayAt(b-1),f=toFilter(n),S=gameSess().filter(x=>x.s>=fra&&x.s<til&&hvMed(n,x.n));let d=0,st=0;for(let k=a;k>=b;k--){const v=mins(k,f);if(v>=1)d++;st=Math.max(st,v)}
  return{n,m:span(a,b,f),st,o:S.length,s:S.length?add(S.map(x=>x.m))/S.length:0,l:Math.max(0,...S.map(x=>x.m)),d};
}
// {n, m, o øktene, s snittet av dem, l den lengste, d dagene, st den største dagen}.
// Lista er sortert etter hvem som er nærmest det andre spillet de siste sju dagene, med avstanden bak navnet.
function toVelg(i,N,v,mot,lag=false,U=[]){
  const spill=!!mot&&N.includes(mot)&&catOf(mot)==='Spill',ut=[...U,mot,v].filter(Boolean),u=n=>span(6,0,toFilter(n)),um=mot?u(mot):0,nær=N.map(n=>({n,m:u(n)})).filter(x=>x.m>=1&&x.n!==mot).map(x=>({...x,a:Math.abs(Math.round(x.m)-Math.round(um))})).sort((a,b)=>a.a-b.a),R=N.filter(n=>n!==mot&&!nær.some(x=>x.n===n)),o=(n,s='')=>`<option value="${esc(n)}" ${n===v?'selected':''}>${hvE(n)}${s?`<small>${s}</small>`:''}</option>`;
  return`<span class="bt sel medspill" ${lag&&v?`data-hvi="${i}"`:''}>${!v?ic('plus'):lag&&hvPluss(i,v)?`<span class="hvg" draggable="true">${hvIko(v)}</span>`:hvIko(v)}<select id="${v?'tos'+i:'tosny'}" aria-label="${v?['First','Second','Third','Fourth'][i]+' to compare':'Add one more'}"><button><selectedcontent></selectedcontent></button>${v?'':'<option value="" hidden selected>Add one more</option>'}${v&&hvLag(v)?`<option value="${esc(v)}" selected>${hvE(v)}</option>`:''}${!spill?hvSpillene(ut.filter(n=>n!==v),v):nær.length?`<optgroup label="${esc(`Closest to ${hvNavn(mot)}, last 7 days`)}">${nær.map(x=>o(x.n,x.a?dur(x.a)+' apart':'Even')).join('')}</optgroup>`:''}${spill&&R.length?`<optgroup label="Not played last 7 days">${R.map(n=>o(n)).join('')}</optgroup>`:''}${hvAndre(ut.filter(n=>n!==v),v)}${v&&mot?`<optgroup label="Swap">${o(mot)}</optgroup>`:''}</select>${ic('chevron-down')}${lag&&v?hvPluss(i,v):''}</span>`;
}
const toVelgere=(A,B)=>{const N=toNavn();return toVelg(0,N,A,B)+'<span class="m">vs</span>'+toVelg(1,N,B,A)};
// Rader der den som har mest, får fargen sin.
const toRader=(R,F)=>`<div class="tor">${R.map(([t,a,b,vis])=>`<div><span class="m">${t}</span><b class="${a>b?'mest':''}" style="--c:${F[0]}">${vis(a)}</b><b class="${b>a?'mest':''}" style="--c:${F[1]}">${vis(b)}</b></div>`).join('')}</div>`;
/* ---------- Den lille, i Time and stats ---------- */
function toLiten(){
  let V=toValgt();if(!V)return'';V=V.slice(0,2);const[A,B]=V,F=ulikeFarger(V),e=pB(),a=Math.min(e+len()-1,Math.max(e,age())),TA=toTall(A,a,e),TB=toTall(B,a,e),P=punkter(a,e,N14),okt=V.every(hvOkt),D=P.map(p=>(span(p.a,p.b,toFilter(A))-span(p.a,p.b,toFilter(B)))/(p.a-p.b+1)),t=v=>v?nf(v):'–',d=v=>v>=1?dur(v):'–';
  return`<section class="tos">${hdr('Compare',esc(plab()),`<div class="ctl">${toVelgere(A,B)}<button class="bt" data-do="cmvis" data-id="mnd">Two months</button><button class="bt" data-do="cmvis" data-id="spill">See more</button></div>`)}<div class="tod">${D.length>1?forskjell(D,P,V,F):empty('Shows up after two days.')}${toRader(okt?[['Played',TA.m,TB.m,d],['Sessions',TA.o,TB.o,t],['Average',TA.s,TB.s,d],['Longest',TA.l,TB.l,d],['Days played',TA.d,TB.d,t]]:[['Time',TA.m,TB.m,d],['Biggest day',TA.st,TB.st,d],['Days used',TA.d,TB.d,t]],F)}</div>${hvDagensRad()}</section>`;
}
const N14=14;
// Linjen er hvor mye mer du spilte det første enn det andre, i snitt per dag.
function forskjell(D,P,[A,B],F){
  const[st,Y]=linjeAkse(Math.max(20,...D.map(Math.abs))/2,true),H=Math.max(Y,Math.ceil(Math.max(...D.map(Math.abs))/st)*st),n=D.length,x=i=>i/(n-1)*100,y=v=>50-v/H*50,c=curve(D.map((v,i)=>[x(i),y(v)])),ev=Math.max(1,Math.ceil(n/7));
  return`<div class="tog lin fors">${[H,0,-H].map(v=>`<div class="gl ${v?'':'null'}" style="top:${y(v)}%"><em>${v?akseTid(H)||(H<60?H+' min':nf(H/60,1)+' h'):'Even'}</em></div>`).join('')}<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><clipPath id="foro"><rect x="0" y="-10" width="100" height="60"/></clipPath><clipPath id="foru"><rect x="0" y="50" width="100" height="60"/></clipPath>${[['o',0],['u',1]].map(([k,i])=>`<g clip-path="url(#for${k})"><path class="fl" style="fill:${F[i]}" d="${c}L100 50L0 50Z"/><path class="c" style="stroke:${F[i]}" d="${c}"/></g>`).join('')}</svg>
  <span class="fon" style="--c:${F[0]};top:4px">More ${hvE(A)}</span><span class="fon" style="--c:${F[1]};bottom:4px">More ${hvE(B)}</span>${P.map((p,i)=>`<div class="col" tabindex="0" role="img" style="left:${x(i)}%;width:${i&&i<n-1?100/(n-1)+'%':`min(${100/(n-1)}%,24px)`}" data-tip="${esc(`${p.full}\n${hvTip(A)}\t${dur(span(p.a,p.b,toFilter(A)))}\n${hvTip(B)}\t${dur(span(p.a,p.b,toFilter(B)))}`)}">${(n-1-i)%ev?'':`<s>${p.l}</s>`}</div>`).join('')}</div>`;
}
const toNokkel=(N,F)=>`<div class="lg2">${N.map((n,i)=>`<span><i style="border-color:${F[i]}"></i><span class="el">${hvE(n)}</span></span>`).join('')}</div>`;
/* ---------- I søket: «minecraft vs valheim» ---------- */
function toSok(q){
  const D=q.split(/\s+(?:vs?\.?|versus|against|or)\s+/);if(D.length!==2||D.some(x=>!x.trim()))return null;
  const N=[...toNavn(),...hvProg().map(x=>x[0])].map(n=>[n,hvNavn(n)]),finn=(s,ikke)=>{s=s.trim();const k=s.replace(/\s+/g,''),L=N.filter(x=>x[0]!==ikke);return(L.find(([,t])=>t.toLowerCase()===s)||L.find(([,t])=>t.toLowerCase().startsWith(s))||L.find(([,t])=>t.toLowerCase().includes(s))||L.find(([,t])=>k.length>1&&forbokst(t).startsWith(k))||L.find(([,t])=>nesten(s,t)))?.[0]},a=finn(D[0]),b=a&&finn(D[1],a);
  return a&&b?[a,b]:null;
}
function toSokKort([a,b]){
  const X=[a,b].map(hvTall),okt=[a,b].every(hvOkt),T=[a,b].map(n=>toTall(n,Math.max(0,age()),0)),u=[a,b].map(n=>span(6,0,toFilter(n))),d=v=>v>=1?dur(v):'–',R=(t,p,q)=>`<div><b class="${p>=q?'':'s'}">${d(p)}</b><span class="m">${t}</span><b class="${q>=p?'':'s'}">${d(q)}</b></div>`;
  return`<div class="tsk"><div><span>${ico(a)}<b class="el">${hvE(a)}</b></span><i></i><span>${ico(b)}<b class="el">${hvE(b)}</b></span></div>${R('Last 7 days',u[0],u[1])}${R('In total',X[0].m,X[1].m)}${okt?R('Longest session',T[0].l,T[1].l):R('Biggest day',T[0].st,T[1].st)}</div>`;
}
const toÅpne=P=>()=>{toS=P;cmVis='spill';if(page==='to')draw();else location.hash='to'};
document.addEventListener('change',e=>{const m=/^tos([0-3])$/.exec(e.target.id);if(!m)return;const i=+m[1],v=e.target.value,j=toS.indexOf(v);if(j>=0)toS[j]=toS[i];toS[i]=v;draw()});
