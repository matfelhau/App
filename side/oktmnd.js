/* Sessions: kurven med månedene, visningen Month, og de lengste øktene i hvert spill. Settes inn foran start.js av build.py. */
// mndSort er '' (måned for måned) eller 'timer' (mest først), og langN hvor mange spill Longest viser.
let mndSort='',langN=3;
const oktVelger=()=>`<div class="ss" role="group" aria-label="Show">${[['','Weeks'],['mnd','Month'],['aar','Year'],['lengst',valgteS.length===1?'Every session':'Longest']].map(([k,n])=>`<button data-do="oktvis2" data-id="${k}" aria-pressed="${oktV===k}">${n}</button>`).join('')}</div>`;
const delVelger=()=>`<div class="ss" role="group" aria-label="Time of day">${[...DELER,...(delV.includes('-')?[[delV,delNavn()]]:[])].map(([k,n])=>`<button data-do="del" data-id="${k}" aria-pressed="${delV===k}" ${k&&!k.includes('-')?`data-tip="${p2(k)}:00–${p2(+k+6)}:00"`:''}>${n}</button>`).join('')}</div>`;
const verktoy=()=>`<section class="okv2">${oktVelger()}${oktV!=='mnd'||delV?delVelger():''}</section>`;
// Ingen økter passer til valgene. De blir stående, så du ser hvorfor.
function ingenOkter(S){
  const alle=S.filter(x=>!valgteS.length||valgteS.includes(x.n)),l=alle.reduce((a,x)=>!a||x.m>a.m?x:a,null);
  return`<section>${tomSide('history',delV?`No sessions ${delOrd()}`:'No sessions here',l?`Your longest is ${dur(l.m)}, ${nearT(l.s).replace(/^[TY]/,c=>c.toLowerCase())} at ${klok(l.s)}.`:'',delV?'<button class="bt" data-do="del" data-id="">Show all day</button>':'')}</section>`;
}
// S er alle øktene, eldst først. L er øktene for de valgte spillene, nyest først.
function maneder(S,L){
  if(!S.length)return'';const ett=oktV==='lengst'&&valgteS.length===1&&L.length,topp=(oktV==='aar'||ett?'':mndKurve(S,L))+verktoy();if(oktV==='aar')return topp+oaSide(S,L);if(ett)return topp+alleSide();
  return topp+(oktV==='mnd'?mndSide(S,L):!L.length&&!slettet?ingenOkter(S):oktV==='lengst'?lengsteSide(L):`<div class="ukw"><div class="tbk" hidden><div><b></b><span class="m"></span><button class="bt" data-do="tilidag">${ic('arrow-up')}Today</button></div></div>${uker(L)}</div>`);
}
const mndForst=S=>mkey(S[0].s);
function mndKurve(S,L){
  const sum=new Map,ant=new Map,G=new Map;for(const x of L){const k=mkey(x.s),m=delMin(x);sum.set(k,(sum.get(k)||0)+m);ant.set(k,(ant.get(k)||0)+1);G.has(k)||G.set(k,new Map);G.get(k).set(x.n,(G.get(k).get(x.n)||0)+m)}MSUM=sum;
  const nå=new Date(),f=from(mndForst(S)+'-01'),tot=(nå.getFullYear()-f.getFullYear())*12+nå.getMonth()-f.getMonth()+1;if(tot<2)return'';
  const bred=$('main').clientWidth>620?12:6,n=Math.max(2,Math.min(bred,tot)),mest=Math.max(0,tot-n),sk=Math.min((oktV==='mnd'&&mnd?Math.max(0,Math.floor(((nå.getFullYear()-mnd.slice(0,4))*12+nå.getMonth()+1-mnd.slice(5))/bred)):mside)*bred,mest);mside=Math.ceil(sk/bred);
  let M=Array.from({length:n},(_,i)=>mkey(new Date(nå.getFullYear(),nå.getMonth()-(n-1-i)-sk,1)));const t=k=>sum.get(k)||0,hel=M.filter(k=>t(k)>=1&&k<mkey(nå)),best=hel.length>2&&hel.reduce((a,k)=>t(k)>t(a)?k:a),rolig=hel.length>2&&hel.reduce((a,k)=>t(k)<t(a)?k:a);if(mndSort)M=[...M].sort((a,b)=>t(b)-t(a)||(a<b?-1:1));
  const top=Math.max(60,...M.map(t)),y=k=>100-t(k)/top*100,x=i=>(i+.5)/n*100,d=curve(M.map((k,i)=>[x(i),y(k)])),snitt=k=>ant.has(k)?t(k)/ant.get(k):0,st=Math.max(1,...M.map(snitt)),d2=curve(M.map((k,i)=>[x(i),100-snitt(k)/st*62])),valgt=oktV==='mnd'?mnd||mkey(nå):'';
  const pil=tot>bred&&oktV!=='mnd'?`<div class="pil"><button class="bt" data-do="mside" data-id="1" aria-label="Earlier months" ${sk>=tot-n?'aria-disabled="true"':''}>${ic('chevron-down')}</button><button class="bt" data-do="mside" data-id="-1" aria-label="Later months" ${sk?'':'aria-disabled="true"'}>${ic('chevron-down')}</button></div>`:'';
  return`<section class="mk">${hdr('Game time per month','Pick a month to see its sessions',`<div class="ctl"><div class="ss" role="group" aria-label="Sort the months">${[['','By month'],['timer','By hours']].map(([k,t])=>`<button data-do="mndsort" data-id="${k}" aria-pressed="${mndSort===k}">${t}</button>`).join('')}</div>${pil}</div>`)}
  <div class="mb mb2" style="grid-template-columns:repeat(${n},minmax(0,1fr))"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="mf" x1="0" y1="0" x2="0" y2="1"><stop stop-color="var(--acc)" stop-opacity=".2"/><stop offset="1" stop-color="var(--acc)" stop-opacity="0"/></linearGradient></defs><path d="${d}L${x(n-1)} 100L${x(0)} 100Z" fill="url(#mf)"/><path d="${d2}" fill="none" stroke="var(--mut)" stroke-opacity=".55" stroke-width="1.25" stroke-linecap="round"/><path d="${d}" fill="none" stroke="var(--acc)" stroke-width="2.25" stroke-linecap="round"/></svg>
  ${M.map(k=>{const g=G.has(k)&&rank(G.get(k))[0];return`<button data-do="mnd" data-id="${k}" aria-pressed="${k===valgt}" data-tip="${mnavn(k,{month:'long',year:'numeric'})}\n${ant.has(k)?`${fl(ant.get(k),'session')}\t${dur(t(k))}\nAverage session\t${dur(snitt(k))}${g?`\nMost\t${esc(vis(g[0]))}`:''}`:'No sessions'}"><u style="top:${18+y(k)*.84}px">${g?ico(g[0]):''}</u><b>${Math.round(t(k)/60)} h</b>${mnavn(k,{month:'short'})}${k.endsWith('-01')?' '+k.slice(0,4):''}<em class="${k===best?'up':''}">${k===best?'Best':k===rolig?'Quietest':''}</em></button>`}).join('')}</div>${rundtTall()}</section>`;
}
// Veien til neste runde tall for all spillingen. Samme sum som kortene under All time.
function rundtTall(){
  const t=add(samling().map(x=>x.m))/60;if(t<1)return'';const n=rundeTimer(t),f=t<10?0:t<25?10:t<50?25:t<1000?Math.floor(t/50)*50:Math.floor(t/100)*100;
  return`<a class="mrt2" href="#snart" aria-label="${dur((n-t)*60)} to ${nf(n)} hours of games. Open Coming up"><span class="m">${nf(f)} h</span>${bar((t-f)/(n-f)*100)}<span class="m">${dur((n-t)*60)} to <b>${nf(n)} h</b></span></a>`;
}
/* ---------- Month ---------- */
function mndSide(S,L){
  const nå=key(Date.now()),først=mndForst(S);if(!mnd||mnd<først||mnd>nå.slice(0,7))mnd=nå.slice(0,7);
  const V=L.filter(x=>mkey(x.s)===mnd),D=new Map;for(const x of V){const k=key(x.s);D.has(k)||D.set(k,[]);D.get(k).push(x)}if(slettet?.k.startsWith(mnd)&&!D.has(slettet.k))D.set(slettet.k,[]);if(apen&&!D.has(apen))apen='';
  const a=mandag(+from(mnd+'-01')),siste=pluss(mndFlytt(mnd,1)+'-01',-1),N=Math.ceil((until(siste)-until(a)+1)/7)*7,top=Math.max(1,...[...D.values()].map(delSum)),sum=delSum(V),G=perSpill(V),l=V.reduce((m,x)=>!m||x.m>m.m?x:m,null);
  const pil=(d,t,av)=>`<button class="bt" data-do="mndbla" data-id="${d}" aria-label="${t}" ${av?'aria-disabled="true"':''}>${ic('chevron-down')}</button>`;
  const rute=k=>{const Q=D.get(k),t=`<b>${+k.slice(8)}</b>`;if(!k.startsWith(mnd))return`<div class="ute">${t}</div>`;if(!Q)return`<div class="${k>nå?'kom':''}">${t}</div>`;const s=delSum(Q),P=perSpill(Q);
    return`<button data-do="mndag" data-id="${k}" aria-pressed="${k===apen}" class="${k===nå?'nå':''}" style="--s:${(8+22*s/top).toFixed(0)}%" aria-label="${fmt(from(k),{weekday:'long',day:'numeric',month:'long'})}, ${Q.length?`${dur(s)} in ${P.slice(0,3).map(p=>esc(vis(p[0]))).join(', ')}`:'deleted'}">${t}<span class="m">${Q.length?dur(s).replace(/ min$/,s>=60?'':' min'):'–'}</span><i>${P.slice(0,3).map(p=>ico(p[0])).join('')}</i></button>`};
  const side=`<aside><span class="m">${mnd===nå.slice(0,7)?'This month':mnavn(mnd,{month:'long',year:'numeric'})}</span><strong>${dur(sum)}</strong>${motMnd(L,mnd,sum)}<span class="m">${fl([...D.values()].filter(q=>q.length).length,'day')} with games, ${fl(V.length,'session')}</span>${G.length?`<div class="odl">${G.slice(0,6).map(([n,m])=>`<div style="--q:${spillfarge(n)}">${ico(n)}<span><span><b class="el">${tilSpill(n)}</b><span>${dur(m)}</span></span>${bar(m/G[0][1]*100)}</span></div>`).join('')}</div>`:''}${l?`<button class="mdx" data-do="oktlang" data-id="${mid(l)}"><span class="m">Longest session</span><b class="el">${esc(vis(l.n))}, ${dur(l.m)}</b><span class="m">${fmt(l.s,{weekday:'long',day:'numeric',month:'long'})}</span></button>`:''}</aside>`;
  return`<section class="mdv"><div><div class="t"><h2>${mnavn(mnd,{month:'long',year:'numeric'})}</h2><div class="pil">${pil(-1,'Month before',mnd<=først)}${pil(1,'Month after',mnd>=nå.slice(0,7))}</div></div><div class="mdk2"><div class="mdu" aria-hidden="true">${WD.map(d=>`<span>${d}</span>`).join('')}</div><div class="odr">${Array.from({length:N},(_,i)=>rute(pluss(a,i))).join('')}</div></div>${V.length||slettet?'':`<p class="m mdt">No sessions this month.</p>`}</div>${side}</section>${aapenDag(D,L)}`;
}
/* ---------- Longest ---------- */
function lengsteSide(L){
  const G=new Map;for(const x of L){G.has(x.n)||G.set(x.n,[]);G.get(x.n).push(x)}const A=[...G].map(([n,Q])=>[n,Q,delSum(Q)]).sort((a,b)=>b[2]-a[2]),V=A.slice(0,langN);
  return`<section class="lge${V.length===1?' en':''}">${V.map(([n,Q])=>{const B=Q.map(x=>[x,delMin(x)]).sort((a,b)=>Math.round(b[1])-Math.round(a[1])||b[0].s-a[0].s).slice(0,8);return`<div style="--q:${spillfarge(n)}"><div class="n">${ico(n)}<div><b class="el">${tilSpill(n)}</b><span class="m">${fl(Q.length,'session')}</span></div></div>${B.map(([x,m],i)=>`<button data-do="oktlang" data-id="${mid(x)}" data-okt="${mid(x)}"><em>${i+1}</em><span><span><b>${dur(m)}</b><span class="m">${fmt(x.s,{weekday:'short',day:'numeric',month:'short',...(key(x.s).startsWith(iAar())?{}:{year:'numeric'})})}</span></span>${bar(m/B[0][1]*100)}</span></button>`).join('')}</div>`}).join('')}</section>${A.length>V.length?'<section><button class="bt" data-do="langmer">Show more games</button></section>':''}`;
}
const OKMDO={oktvis2:k=>{oktV=k;apen='';oktMrk='';shown=30;langN=3;asUt=null;oaV=0;if(k==='mnd')mnd='';ukeBare('');draw()},mndsort:k=>{mndSort=k;draw()},mnd:k=>{if(oktV==='mnd'&&mnd===k){oktV='';mnd=''}else{oktV='mnd';mnd=k}apen='';oktMrk='';draw()},
  mndbla:d=>{const S=gameSess(),m=mndFlytt(mnd,+d);if(!S.length||m<mndForst(S)||m>mkey(Date.now()))return;mnd=m;apen='';draw()},mndag:k=>{apen=apen===k?'':k;rettV='';oktMrk='';draw();document.querySelector('.mdd')?.scrollIntoView({block:'nearest'})},
  langmer:()=>{langN+=3;draw()},oktlang:id=>{const x=merkOkt(id);if(!x)return;const G=valgteS;UDO.ukokt(key(x.s));valgteS=G;oktMrk=id;draw()}};
