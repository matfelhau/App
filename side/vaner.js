/* Sessions, visningen Habits: vanene, det som endrer seg, dager på rad i hvert spill, og en vanlig dag. Settes inn foran start.js av build.py. */
// En vane er {id, t: navnet, u: hva den bygger på, fig: tegningen, K: dagene bak}. Den vises bare når den er tydelig. vaE er vanen eller rekka som er åpen.
let vaE='';
const VAUKER=8,vaNavn=i=>fmt(new Date(2024,0,1+i),{weekday:'long'}),vaU=k=>(from(k).getDay()+6)%7,vaMidt=A=>{const B=[...A].sort((a,b)=>a-b);return B.length?B[Math.floor((B.length-1)/2)]:0},vaKv=t=>{const d=new Date(t);return(d.getHours()*60+d.getMinutes()+1140)%1440},vaKl=m=>tidTekst((Math.round(m/5)*5+300)%1440);
// Dagen vanene kommer: fire uker etter den første dagen som er målt.
const vaForst=()=>maalteDager().filter(maaltDag).sort()[0]||'';
const vaSoyler=(V,på,navn,tekst,q='')=>{const top=Math.max(1,...V);return`<div class="vas" ${q?`style="--q:${q}"`:''}>${V.map((v,i)=>`<span class="${på(i)?'ja':''}"><em>${v>=.5?tekst(v,i):''}</em><i style="height:${Math.max(3,v/top*52).toFixed(0)}px"></i>${navn(i)||'&nbsp;'}</span>`).join('')}</div>`},vaKort=m=>dur(m).replace(/ min$/,m>=60?'':' min');
// Spillet du spilte mest på flest av hver ukedag, det samme som står på dagene i Weeks. Det er tydelig når det gjelder minst halvparten av dagene, og flere enn det neste.
function vaUkedag(uD,D){
  const R=uD.map(K=>{const T=rank(K.reduce((M,k)=>{const n=D.has(k)&&perSpill(D.get(k))[0]?.[0];return n?M.set(n,(M.get(n)||0)+1):M},new Map));return{K,T,ja:T.length>0&&T[0][1]*2>=K.length&&T[0][1]>(T[1]?.[1]||0)}}),V=R.filter(r=>r.ja);
  if(V.length<3||new Set([...D.values()].flat().map(x=>x.n)).size<2)return null;
  const [n,H]=[...V.reduce((M,r)=>M.set(r.T[0][0],[...M.get(r.T[0][0])||[],r]),new Map)].sort((a,b)=>b[1].length-a[1].length||add(b[1].map(r=>r.T[0][1]))-add(a[1].map(r=>r.T[0][1])))[0],m=R[0].ja&&R[6].ja&&R[0].T[0][0]===R[6].T[0][0]?R[0].T[0][0]:'',e=n=>esc(vis(n)),dager=H.map(r=>vaNavn(R.indexOf(r))+'s');
  const t=H.length===7?`${e(n)} leads every day of the week`:m?`${e(m)} starts and ends your week`:H.length>2?`${e(n)} leads on ${H.length} of 7 weekdays`:`${e(n)} leads on ${dager.join(' and ')}`,N=add(V.map(r=>r.T[0][1])),alle=add(V.map(r=>r.K.length));
  const rute=(r,i)=>{const dg=vaNavn(i)+'s',si=r.T.slice(0,2).map(([n,a])=>`${e(n)}\tmost played on ${a} of ${r.K.length} ${dg}`).join('\n')||`No games on ${dg}`,x=r.ja&&medNavn(r.T[0][0]);if(x)VIST.set(x.id,x);
    return`<span><i class="${r.ja?'':'uklar'}" role="img" aria-label="${si.replace(/\t/g,' ').replace(/\n/g,', ')}" data-tip="${si}" ${x?`style="--t:${spillTone(x)}"`:''}>${x?`${spillPynt(x)}<em>${r.T[0][1]} of ${r.K.length}</em>`:r.T.slice(0,2).map(([n])=>ico(n)).join('')||'–'}</i>${WD[i]}</span>`};
  return{id:'ukedag',t,u:`The game you played the most, on ${N} of ${alle} days`,utenU:true,fig:`<div class="vud">${R.map(rute).join('')}</div>`,K:V.flatMap(r=>r.K.filter(k=>D.has(k)&&perSpill(D.get(k))[0]?.[0]===r.T[0][0]))};
}
function vaner(L,første=vaForst()){
  const nå=key(Date.now()),a=pluss(nå,-7*VAUKER),A=L.filter(x=>tidDato(x.s)>=a&&tidDato(x.s)<nå),D=perDag(A),M=[];for(let k=a;k<nå;k=pluss(k,1))if(store.days[k]&&k>=første)M.push(k);const ut=[];if(!D.size)return ut;
  const uD=[0,1,2,3,4,5,6].map(i=>M.filter(k=>vaU(k)===i)),nok=uD.every(K=>K.length>=4),sn=uD.map(K=>K.length?add(K.map(k=>delSum(D.get(k)||[])))/K.length:0);
  if(nok){const b=sn.indexOf(Math.max(...sn)),andre=add(sn.filter((_,i)=>i!==b))/6;if(sn[b]>=30&&sn[b]>=andre*1.25)ut.push({id:'dag',t:`${vaNavn(b)} is your biggest day`,u:`${dur(sn[b])} on average, the last ${uD[b].length}. Other days ${dur(andre)}`,fig:vaSoyler(sn,i=>i===b,i=>WD[i],vaKort),K:uD[b]})}
  if(nok){const u=vaUkedag(uD,D);if(u)ut.push(u)}
  // Å spille hver lørdag sier bare noe når du ikke spiller hver dag.
  if(nok&&D.size/M.length<.8){const F=uD.map((K,i)=>[i,K.filter(k=>D.has(k)).length,K.length]).sort((x,y)=>y[1]/y[2]-x[1]/x[2]||y[2]-x[2])[0],[i,n,av]=F;if(n>=av-1&&n/av-D.size/M.length>=.2)ut.push({id:'fast',t:n===av?`You play every ${vaNavn(i)}`:`You almost never skip a ${vaNavn(i)}`,u:`${n} of the last ${av} ${vaNavn(i)}s`,fig:`<div class="vap">${uD[i].map(k=>`<i class="${D.has(k)?'ja':''}"></i>`).join('')}</div>`,K:uD[i].filter(k=>D.has(k))})}
  const S=[...D].map(([k,Q])=>[k,Math.min(...Q.map(x=>vaKv(x.s)))]);
  if(S.length>=10&&!delV){const m=vaMidt(S.map(s=>s[1])),N=S.filter(s=>Math.abs(s[1]-m)<=60);if(N.length/S.length>=.55){const H=Array(24).fill(0);for(const[,t]of S)H[Math.floor(t/60)]++;const f=Math.max(0,Math.min(...S.map(s=>Math.floor(s[1]/60)))),t=Math.max(f+5,...S.map(s=>Math.floor(s[1]/60))),V=H.slice(f,Math.min(24,t+1)),mi=Math.floor(m/60)-f;ut.push({id:'start',t:`You usually start around ${vaKl(m)}`,u:`Within an hour of it on ${N.length} of ${S.length} days`,fig:vaSoyler(V,i=>i===mi,i=>V.length>9&&(i-mi)%2?'':p2((i+f+5)%24),v=>nf(v)),K:N.map(s=>s[0])})}}
  // Hvilket spill som kommer først og sist på dager med flere.
  const F2=[...D].map(([k,Q])=>[k,[...Q].sort((x,y)=>x.s-y.s)]).filter(([,Q])=>new Set(Q.map(x=>x.n)).size>1);
  if(F2.length>=8){const tell=f=>rank(F2.reduce((R,[,Q])=>{const n=f(Q);return R.set(n,(R.get(n)||0)+1)},new Map))[0],[f,fn]=tell(Q=>Q[0].n),[s,sn2]=tell(Q=>Q.at(-1).n),fp=fn/F2.length>=.7,sp=sn2/F2.length>=.7&&s!==f;if(fp||sp){const bil=(n,t)=>{const x=medNavn(n);VIST.set(x.id,x);return`<span><i style="--t:${spillTone(x)}">${spillPynt(x)}</i>${t}</span>`};ut.push({id:'orden',t:fp&&sp?`${esc(vis(f))} opens, ${esc(vis(s))} closes`:fp?`${esc(vis(f))} comes first`:`${esc(vis(s))} comes last`,u:`${[fp?`First on ${fn}`:'',sp?`${fp?'last':'Last'} on ${sn2}`:''].filter(Boolean).join(', ')} of ${F2.length} days with more than one game`,fig:`<div class="vbi">${fp?bil(f,'First'):''}${sp?bil(s,'Last'):''}</div>`,K:F2.filter(([,Q])=>(!fp||Q[0].n===f)&&(!sp||Q.at(-1).n===s)).map(q=>q[0])})}}
  for(const[n]of perSpill(A).slice(0,4)){const Q=A.filter(x=>x.n===n&&delMin(x)>=5),h=x=>[4,5,6].includes(vaU(key(x.s))),H=Q.filter(h),U=Q.filter(x=>!h(x));if(H.length<6||U.length<6)continue;const mh=add(H.map(x=>delMin(x)))/H.length,mu=add(U.map(x=>delMin(x)))/U.length;if(mh<mu*1.35)continue;const V=[0,1,2,3,4,5,6].map(i=>{const R=Q.filter(x=>vaU(key(x.s))===i);return R.length?add(R.map(x=>delMin(x)))/R.length:0});
    ut.push({id:'helg'+n,t:`Long ${esc(vis(n))} sessions wait for the weekend`,u:`${dur(mh)} from Friday to Sunday, ${dur(mu)} on other days. From ${Q.length} sessions`,fig:vaSoyler(V,i=>i>3,i=>WD[i],vaKort,spillfarge(n)),K:[...new Set(H.map(x=>key(x.s)))]});break}
  return ut.map(v=>({...v,K:[...v.K].sort().reverse()}));
}
// Lengden på øktene de siste fire ukene mot de fire før.
function vaEndring(L,første=vaForst()){
  const nå=key(Date.now()),a=pluss(nå,-28),b=pluss(nå,-56),ut=[];if(første>b)return ut;const A=L.filter(x=>tidDato(x.s)>=b&&!pagar(x)&&delMin(x)>=5);
  for(const[n]of perSpill(A)){const Q=A.filter(x=>x.n===n),N=Q.filter(x=>key(x.s)>=a),F=Q.filter(x=>key(x.s)<a);if(N.length<5||F.length<5)continue;const s=R=>add(R.map(x=>delMin(x)))/R.length,mn=s(N),mf=s(F),r=mn/mf;if(r<1.3&&r>.77)continue;
    const V=Array.from({length:8},(_,i)=>{const f=pluss(b,i*7),t=pluss(f,7),R=Q.filter(x=>key(x.s)>=f&&key(x.s)<t);return R.length?s(R):0});ut.push({id:'endr'+n,t:`${esc(vis(n))} sessions are getting ${r>1?'longer':'shorter'}`,u:`${dur(mn)} on average the last four weeks, ${dur(mf)} the four before`,fig:vaSoyler(V,i=>i>3,i=>i%2?'':fmt(from(pluss(b,i*7)),SH),vaKort,spillfarge(n)),K:[...new Set(N.map(x=>key(x.s)))].sort().reverse()})}
  return ut.slice(0,2);
}
/* ---------- Dager på rad ---------- */
// Alle rekkene på tre dager eller mer i hvert spill, som [spill, dagene]. Pausedager hoppes over, som i streak().
function vaRekker(L){
  const M=new Map;for(const x of L){M.has(x.n)||M.set(x.n,new Set);M.get(x.n).add(tidDato(x.s))}const ut=[];
  for(const[n,s]of M){let R=[];const slutt=()=>{if(R.length>=3)ut.push([n,R]);R=[]};for(const k of [...s].sort()){if(R.length&&!oaSkift(k,R.at(-1)))slutt();R.push(k)}slutt()}return ut;
}
const vaRId=([n,K])=>`r|${K[0]}|${n}`,vaRSum=(L,[n,K])=>{const s=new Set(K);return delSum(L.filter(x=>x.n===n&&s.has(tidDato(x.s))))};
function rekkeSide(L){
  const R=vaRekker(L);if(!R.length)return'';const nå=key(Date.now()),a=[pluss(nå,-364),R.map(r=>r[1][0]).sort()[0]].sort()[1],fra=until(nå)-until(a)<27?pluss(nå,-27):a.slice(0,8)+'01',N=until(nå)-until(fra)+1,p=k=>(until(k)-until(fra))/N*100,V=R.filter(r=>r[1].at(-1)>=fra),rad=perSpill(L).map(g=>g[0]).filter(n=>V.some(r=>r[0]===n)).slice(0,6);
  const m=[];if(N>62){for(let k=fra.slice(0,7);k<=nå.slice(0,7);k=mndFlytt(k,1))m.push([k+'-01',mnavn(k,{month:'short'}).slice(0,3)])}else for(let k=pluss(mandag(+from(fra)),7);k<=nå;k=pluss(k,7))m.push([k,fmt(from(k),SH)]);
  const T=[...R].sort((x,y)=>y[1].length-x[1].length||(x[1][0]<y[1][0]?1:-1)).slice(0,6);
  return`<section>${hdr('Days in a row','')}<div class="vrk">${rad.map(n=>`<div style="--q:${spillfarge(n)}"><span>${ico(n)}<b class="el">${tilSpill(n)}</b></span><div>${V.filter(r=>r[0]===n).map(r=>{const x=Math.max(0,p(r[1][0])),w=p(pluss(r[1].at(-1),1))-x;return`<button data-do="vaapne" data-id="${esc(vaRId(r))}" style="left:${x.toFixed(2)}%;width:${w.toFixed(2)}%" data-tip="${esc(vis(n))}\t${fl(r[1].length,'day')}\n${dagSpenn(r[1])}\t${dur(vaRSum(L,r))}">${w>2.6?r[1].length:''}</button>`}).join('')}</div></div>`).join('')}<div class="vam" aria-hidden="true"><span></span><div>${m.filter(([k])=>p(k)<96).map(([k,t])=>`<s style="left:${p(k).toFixed(2)}%">${t}</s>`).join('')}</div></div></div>
  <div class="odv vtl">${T.map(r=>{const x=medNavn(r[0]);VIST.set(x.id,x);return`<button class="odb" data-do="vaapne" data-id="${esc(vaRId(r))}" style="--t:${spillTone(x)}">${spillPynt(x)}<span><strong>${fl(r[1].length,'day')}</strong><span class="el">${esc(vis(r[0]))}</span><span class="el">${dagSpenn(r[1])}</span></span></button>`}).join('')}</div></section>`;
}
const dagSpenn=K=>{const[a,b]=[K[0],K.at(-1)].map(from),y=K.at(-1).startsWith(iAar())?{}:{year:'numeric'};return`${fmt(a,SH)} to ${fmt(b,{...SH,...y})}`};
/* ---------- En vanlig dag ---------- */
// Minuttene i hver time, i snitt på dagene du spilte det siste året.
function vaDagen(L){
  const a=pluss(key(Date.now()),-364),A=L.filter(x=>tidDato(x.s)>=a&&!pagar(x)),D=perDag(A);if(D.size<14||delV)return'';const H=Array(24).fill(0);
  for(const x of A){const l=Math.max(1,x.e-x.s);for(let t=x.s;t<x.e;){const d=new Date(t),n=Math.min(x.e,+new Date(d.getFullYear(),d.getMonth(),d.getDate(),d.getHours()+1));if(n<=t)break;H[(d.getHours()+19)%24]+=(n-t)/l*x.m;t=n}}
  const V=H.map(m=>m/D.size),top=Math.max(...V),i=V.indexOf(top),X=j=>(j+.5)/24*100,Y=v=>96-v/top*84,pkt=V.map((v,j)=>[X(j),Y(v)]),d=curve(pkt),kl=j=>p2((j+5)%24)+':00',start=vaMidt([...D.values()].map(Q=>Math.min(...Q.map(x=>vaKv(x.s))))),slutt=vaMidt([...D.values()].map(Q=>Math.max(...Q.map(x=>vaKv(x.e)))));
  return`<section>${hdr('An ordinary day',`From the last ${fl(D.size,'day')} with games`)}<div class="vad"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="${d}L${X(23)} 100L${X(0)} 100Z" fill="var(--acc)" opacity=".12"/><path d="${d}" fill="none" stroke="var(--acc)" stroke-width="2.25" vector-effect="non-scaling-stroke"/></svg><i style="left:${X(i)}%;top:${Y(top)}%"></i>${V.map((v,j)=>`<u style="left:${j/24*100}%" data-tip="${kl(j)} to ${kl(j+1)}\t${v>=.5?dur(v):'Under a minute'}"></u>`).join('')}</div><div class="vax" aria-hidden="true">${[0,3,6,9,12,15,18,21].map(j=>`<s style="left:${X(j)}%">${p2((j+5)%24)}</s>`).join('')}</div><dl class="val"><div><dd>${kl(i)} to ${kl(i+1)}</dd><dt>the hour you play the most</dt></div><div><dd>${vaKl(start)}</dd><dt>you usually start</dt></div><div><dd>${vaKl(slutt)}</dd><dt>you are usually done</dt></div></dl></section>`;
}
/* ---------- Siden ---------- */
function vaneSide(S,L){
  const D=perDag(L),første=vaForst(),klar=første&&pluss(første,28),nå=key(Date.now()),ok=klar&&klar<=nå,A=ok?vaner(L,første):[],B=ok?vaEndring(L,første):[],tilb=`<button class="bt" data-do="vaapne" data-id="">${ic('arrow-left')}All habits</button>`;
  const v=[...A,...B].find(v=>v.id===vaE);if(v)return dagRekke(v.t,v.u,v.K,L,D,tilb);const r=vaE.startsWith('r|')&&vaRekker(L).find(r=>vaRId(r)===vaE);if(r)return dagRekke(`${fl(r[1].length,'day')} of ${esc(vis(r[0]))}`,`${dagSpenn(r[1])}, ${dur(vaRSum(L,r))}`,[...r[1]].reverse(),L.filter(x=>x.n===r[0]),perDag(L.filter(x=>x.n===r[0])),tilb);vaE='';
  const kort=V=>`<div class="vak">${V.map(v=>`<button data-do="vaapne" data-id="${esc(v.id)}"><b>${v.t}</b>${v.utenU?'':`<span class="m">${v.u}</span>`}${v.fig}</button>`).join('')}</div>`;
  const rest=rekkeSide(L)+vaDagen(L)+(delV?'':lengder()),dato=fmt(from(klar||pluss(nå,28)),{day:'numeric',month:'long'});
  return(ok?(A.length?`<section>${hdr('Your habits','')}${kort(A)}</section>`:`<section>${hdr('Your habits','')}<p class="m vai">No clear habits in the last eight weeks.</p></section>`)+(B.length?`<section>${hdr('Changing now','')}${kort(B)}</section>`:''):rest?`<section><p class="vnt">${ic('calendar')}<span>Your habits show up on <b>${dato}</b></span></p></section>`:`<section>${tomSide('calendar','No habits yet',`Your habits show up on ${dato}.`)}</section>`)+rest;
}
// Samme rekke kan åpnes både fra grafen og fra kortet.
let vaFraKort=false;
const VADO={vaapne:id=>{
  const fra=vaE;if(id)vaFraKort=!!document.activeElement?.closest('.vtl');
  vaE=id;dagN=12;apen='';draw();if(id)document.querySelector('.okud')?.scrollIntoView({block:'nearest'});
  const valg=`[data-do=vaapne][data-id="${CSS.escape(fra)}"]`;
  (vaFraKort&&document.querySelector('.vtl '+valg)||document.querySelector(valg))?.focus()
}};
