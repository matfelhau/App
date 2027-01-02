/* Sessions, visningen Habits: ukedagene og døgnet side om side, og én rad for hvert spill (ti-vanero, valgt av Mathias 2.1.2027). Settes inn foran start.js av build.py. */
// En vane er {id, n: spillet, t: navnet, u: hva den bygger på, fig: tegningen, K: dagene bak}. Den vises i raden til spillet, bare når den er tydelig.
// vaE er det som er åpent: en vane, 'u|2' (onsdagene) eller en rekke. lnSpill i lengder.js er raden som er foldet ut.
let vaE='',vaAlle=false;
const VAUKER=8,vaNavn=i=>fmt(new Date(2024,0,1+i),{weekday:'long'}),vaU=k=>(from(k).getDay()+6)%7,vaMidt=A=>{const B=[...A].sort((a,b)=>a-b);return B.length?B[Math.floor((B.length-1)/2)]:0},vaKv=t=>{const d=new Date(t);return(d.getHours()*60+d.getMinutes()+1140)%1440},vaKl=m=>tidTekst((Math.round(m/5)*5+300)%1440);
// Dagen vanene kommer: fire uker etter den første dagen som er målt.
const vaForst=()=>maalteDager().filter(maaltDag).sort()[0]||'';
const vaSoyler=(V,på,navn,tekst,q='')=>{const top=Math.max(1,...V);return`<div class="vas" ${q?`style="--q:${q}"`:''}>${V.map((v,i)=>`<span class="${på(i)?'ja':''}"><em>${v>=.5?tekst(v,i):''}</em><i style="height:${Math.max(3,v/top*52).toFixed(0)}px"></i>${navn(i)||'&nbsp;'}</span>`).join('')}</div>`},vaKort=m=>dur(m).replace(/ min$/,m>=60?'':' min');
// Spillet du spilte mest på flest av hver ukedag, det samme som står på dagene i Weeks. Det er tydelig når det gjelder minst halvparten av dagene, og flere enn det neste.
function vaUkedag(uD,D){
  const R=uD.map(K=>{const T=rank(K.reduce((M,k)=>{const n=D.has(k)&&perSpill(D.get(k))[0]?.[0];return n?M.set(n,(M.get(n)||0)+1):M},new Map));return{K,T,ja:T.length>0&&T[0][1]*2>=K.length&&T[0][1]>(T[1]?.[1]||0)}});
  return new Set([...D.values()].flat().map(x=>x.n)).size<2?null:R;
}
// De siste åtte ukene, delt på ukedagene. Uten minst fire av hver er snittet tilfeldig.
function vaUka(L,første=vaForst()){
  const nå=key(Date.now()),a=pluss(nå,-7*VAUKER),A=L.filter(x=>tidDato(x.s)>=a&&tidDato(x.s)<nå),D=perDag(A),M=[];if(D.size)for(let k=a;k<nå;k=pluss(k,1))if(store.days[k]&&k>=første)M.push(k);
  const uD=[0,1,2,3,4,5,6].map(i=>M.filter(k=>vaU(k)===i));return{A,D,M,uD,nok:D.size>0&&uD.every(K=>K.length>=4),sn:uD.map(K=>K.length?add(K.map(k=>delSum(D.get(k)||[])))/K.length:0)};
}
function vaUkeSide(U){
  const top=Math.max(1,...U.sn),best=U.sn.indexOf(Math.max(...U.sn)),S=vaUkedag(U.uD,U.D);
  return`<section>${hdr('Days of the week','')}<div class="vau">${U.sn.map((v,i)=>{const dg=vaNavn(i)+'s',s=S?.[i],n=s?.ja?s.T[0][0]:'',tip=[`${dg}, the last ${U.uD[i].length}\t${dur(v)}`,...(s?.T.slice(0,2)||[]).map(([n,c])=>`${esc(vis(n))}\tmost played on ${c} of ${s.K.length}`)].join('\n');
    return`<button class="${i===best?'ja':''}" data-do="vaapne" data-id="u|${i}" data-tip="${tip}" aria-label="${dg}, ${dur(v)} on average" ${v>=.5?'':'disabled'}><em>${v>=.5?vaKort(v):''}</em><i style="height:${Math.max(3,v/top*156).toFixed(0)}px"></i><span>${WD[i]}</span>${S?`<span class="vaui">${n?ico(n):''}</span>`:''}</button>`}).join('')}</div></section>`;
}
function vaner(L,første=vaForst(),{A,D}=vaUka(L,første)){
  const ut=[];if(!D.size)return ut;
  // Hvilket spill som kommer først og sist på dager med flere.
  const F2=[...D].map(([k,Q])=>[k,[...Q].sort((x,y)=>x.s-y.s)]).filter(([,Q])=>new Set(Q.map(x=>x.n)).size>1);
  if(F2.length>=8){const tell=f=>rank(F2.reduce((R,[,Q])=>{const n=f(Q);return R.set(n,(R.get(n)||0)+1)},new Map))[0],[f,fn]=tell(Q=>Q[0].n),[s,sn2]=tell(Q=>Q.at(-1).n),fp=fn/F2.length>=.7,sp=sn2/F2.length>=.7&&s!==f;if(fp||sp){const bil=(n,t)=>{const x=medNavn(n);VIST.set(x.id,x);return`<span><i style="--t:${spillTone(x)}">${spillPynt(x)}</i>${t}</span>`};ut.push({id:'orden',N:[fp?f:'',sp?s:''],t:fp&&sp?`${esc(vis(f))} opens, ${esc(vis(s))} closes`:fp?`${esc(vis(f))} comes first`:`${esc(vis(s))} comes last`,u:`${[fp?`First on ${fn}`:'',sp?`${fp?'last':'Last'} on ${sn2}`:''].filter(Boolean).join(', ')} of ${F2.length} days with more than one game`,fig:`<div class="vbi">${fp?bil(f,'First'):''}${sp?bil(s,'Last'):''}</div>`,K:F2.filter(([,Q])=>(!fp||Q[0].n===f)&&(!sp||Q.at(-1).n===s)).map(q=>q[0])})}}
  for(const[n]of perSpill(A).slice(0,4)){const Q=A.filter(x=>x.n===n&&delMin(x)>=5),h=x=>[4,5,6].includes(vaU(key(x.s))),H=Q.filter(h),U=Q.filter(x=>!h(x));if(H.length<6||U.length<6)continue;const mh=add(H.map(x=>delMin(x)))/H.length,mu=add(U.map(x=>delMin(x)))/U.length;if(mh<mu*1.35)continue;const V=[0,1,2,3,4,5,6].map(i=>{const R=Q.filter(x=>vaU(key(x.s))===i);return R.length?add(R.map(x=>delMin(x)))/R.length:0});
    ut.push({id:'helg'+n,N:[n],t:`Long ${esc(vis(n))} sessions wait for the weekend`,u:`${dur(mh)} from Friday to Sunday, ${dur(mu)} on other days. From ${Q.length} sessions`,fig:vaSoyler(V,i=>i>3,i=>WD[i],vaKort,spillfarge(n)),K:[...new Set(H.map(x=>key(x.s)))]});break}
  return ut.map(v=>({...v,K:[...v.K].sort().reverse()}));
}
// Lengden på øktene de siste fire ukene mot de fire før.
function vaEndring(L,første=vaForst()){
  const nå=key(Date.now()),a=pluss(nå,-28),b=pluss(nå,-56),ut=[];if(første>b)return ut;const A=L.filter(x=>tidDato(x.s)>=b&&!pagar(x)&&delMin(x)>=5);
  for(const[n]of perSpill(A)){const Q=A.filter(x=>x.n===n),N=Q.filter(x=>key(x.s)>=a),F=Q.filter(x=>key(x.s)<a);if(N.length<5||F.length<5)continue;const s=R=>add(R.map(x=>delMin(x)))/R.length,mn=s(N),mf=s(F),r=mn/mf;if(r<1.3&&r>.77)continue;
    const V=Array.from({length:8},(_,i)=>{const f=pluss(b,i*7),t=pluss(f,7),R=Q.filter(x=>key(x.s)>=f&&key(x.s)<t);return R.length?s(R):0});ut.push({id:'endr'+n,N:[n],t:`${esc(vis(n))} sessions are getting ${r>1?'longer':'shorter'}`,u:`${dur(mn)} on average the last four weeks, ${dur(mf)} the four before`,fig:vaSoyler(V,i=>i>3,i=>i%2?'':fmt(from(pluss(b,i*7)),SH),vaKort,spillfarge(n)),K:[...new Set(N.map(x=>key(x.s)))].sort().reverse()})}
  return ut.slice(0,2);
}
/* ---------- Dager på rad ---------- */
// Alle rekkene på tre dager eller mer i hvert spill, som [spill, dagene]. Pausedager hoppes over, som i streak().
function vaRekker(L){
  const M=new Map;for(const x of L){M.has(x.n)||M.set(x.n,new Set);M.get(x.n).add(tidDato(x.s))}const ut=[];
  for(const[n,s]of M){let R=[];const slutt=()=>{if(R.length>=3)ut.push([n,R]);R=[]};for(const k of [...s].sort()){if(R.length&&!oaSkift(k,R.at(-1)))slutt();R.push(k)}slutt()}return ut;
}
const vaRId=([n,K])=>`r|${K[0]}|${n}`,vaRSum=(L,[n,K])=>{const s=new Set(K);return delSum(L.filter(x=>x.n===n&&s.has(tidDato(x.s))))};
// Rekkene til ett spill gjennom året.
function rekkeSide(L,n){
  const R=vaRekker(L);if(!R.length)return'';const nå=key(Date.now()),a=[pluss(nå,-364),R.map(r=>r[1][0]).sort()[0]].sort()[1],fra=until(nå)-until(a)<27?pluss(nå,-27):a.slice(0,8)+'01',N=until(nå)-until(fra)+1,p=k=>(until(k)-until(fra))/N*100,V=R.filter(r=>r[1].at(-1)>=fra&&r[0]===n);if(!V.length)return'';
  const m=[];if(N>62){for(let k=fra.slice(0,7);k<=nå.slice(0,7);k=mndFlytt(k,1))m.push([k+'-01',mnavn(k,{month:'short'}).slice(0,3)])}else for(let k=pluss(mandag(+from(fra)),7);k<=nå;k=pluss(k,7))m.push([k,fmt(from(k),SH)]);
  return`<h3>Days in a row</h3><div class="vrk" style="--q:${spillfarge(n)}"><div>${V.map(r=>{const x=Math.max(0,p(r[1][0])),w=p(pluss(r[1].at(-1),1))-x;return`<button data-do="vaapne" data-id="${esc(vaRId(r))}" style="left:${x.toFixed(2)}%;width:${w.toFixed(2)}%" data-tip="${fl(r[1].length,'day')}\t${dur(vaRSum(L,r))}\n${dagSpenn(r[1])}">${w>2.6?r[1].length:''}</button>`}).join('')}</div><div class="vam" aria-hidden="true">${m.filter(([k])=>p(k)<96).map(([k,t])=>`<s style="left:${p(k).toFixed(2)}%">${t}</s>`).join('')}</div></div>`;
}
const dagSpenn=K=>{const[a,b]=[K[0],K.at(-1)].map(from),y=K.at(-1).startsWith(iAar())?{}:{year:'numeric'};return`${fmt(a,SH)} to ${fmt(b,{...SH,...y})}`};
// «5 to 8 Dec», og med år bare når det er over et år siden.
const vaKortSpenn=K=>{const[a,b]=[K[0],K.at(-1)].map(from),y=until(K.at(-1))<-364?{year:'numeric'}:{},s=K[0].slice(0,7)===K.at(-1).slice(0,7);return`${s?a.getDate():fmt(a,SH)} to ${fmt(b,{...SH,...y})}`};
/* ---------- Hvert spill ---------- */
// Den vanlige økta er den midterste de siste tolv ukene, og halvparten ligger innenfor streken. Alle strekene har samme målestokk.
const VARAD=8;
function vaSpill(L,B){
  const A=delV?[]:lnOkter(),RE=new Map;for(const r of vaRekker(L)){const f=RE.get(r[0]);if(!f||r[1].length>f[1].length||r[1].length===f[1].length&&r[1][0]>f[1][0])RE.set(r[0],r)}
  const R=perSpill(L).map(([n])=>{const S=A.filter(x=>x.n===n).map(x=>x.m).sort((a,b)=>a-b);return{n,r:RE.get(n)?.[1],...(S.length>=3?{a:lnDel(S,.25),m:lnDel(S,.5),b:lnDel(S,.75)}:{})}}).filter(x=>x.r||x.m!==undefined);if(!R.length)return'';
  if(!R.some(x=>x.n===lnSpill))lnSpill='';const M=Math.max(60,...R.map(x=>x.b||0))*1.15;
  return`<section>${hdr('Each game','')}<div class="vhs"><div class="vhh"><span>Game</span><span>${delV?'':'Usual session'}</span><span>Most days in a row</span></div>${R.slice(0,vaAlle||R.findIndex(x=>x.n===lnSpill)>=VARAD?R.length:VARAD).map(x=>{const på=x.n===lnSpill,har=x.m!==undefined,a=har&&dur(x.a),b=har&&dur(x.b);
    return`<div style="--q:${spillfarge(x.n)}"><button class="vhb" data-do="vaspill" data-id="${esc(x.n)}" aria-expanded="${på}"${har?` data-tip="Half of the sessions are ${a===b?a:`between ${a} and ${b}`}"`:''}>${ico(x.n)}<b>${esc(vis(x.n))}</b><span class="vatall">${har?dur(x.m):''}</span>${har?`<u><i style="left:${(x.a/M*100).toFixed(1)}%;width:${Math.max(1.5,(x.b-x.a)/M*100).toFixed(1)}%"></i></u>`:'<u class="tom"></u>'}<span class="vatall">${x.r?fl(x.r.length,'day'):''}</span><span class="vadato">${x.r?vaKortSpenn(x.r):''}</span></button>${på?vaAapen(x.n,L,B):''}</div>`}).join('')}</div>${R.length>VARAD?`<button class="bt" data-do="vaalle">${vaAlle?'Show fewer':`Show all ${R.length}`}</button>`:''}</section>`;
}
const vaAapen=(n,L,B)=>{const K=B.filter(v=>v.N.includes(n));return`<div class="vaa">${rekkeSide(L,n)}${delV?'':lengder(n)}${K.length?`<div class="vak">${K.map(v=>`<button data-do="vaapne" data-id="${esc(v.id)}"><b>${v.t}</b><span class="m">${v.u}</span>${v.fig}</button>`).join('')}</div>`:''}</div>`};
/* ---------- En vanlig dag ---------- */
// Minuttene i hver time, i snitt på dagene du spilte det siste året.
function vaDagen(L){
  const a=pluss(key(Date.now()),-364),A=L.filter(x=>tidDato(x.s)>=a&&!pagar(x)),D=perDag(A);if(D.size<14||delV)return'';const H=Array(24).fill(0);
  for(const x of A){const l=Math.max(1,x.e-x.s);for(let t=x.s;t<x.e;){const d=new Date(t),n=Math.min(x.e,+new Date(d.getFullYear(),d.getMonth(),d.getDate(),d.getHours()+1));if(n<=t)break;H[(d.getHours()+19)%24]+=(n-t)/l*x.m;t=n}}
  const V=H.map(m=>m/D.size),top=Math.max(...V),i=V.indexOf(top),X=j=>(j+.5)/24*100,Y=v=>96-v/top*84,pkt=V.map((v,j)=>[X(j),Y(v)]),d=curve(pkt),kl=j=>p2((j+5)%24)+':00',start=vaMidt([...D.values()].map(Q=>Math.min(...Q.map(x=>vaKv(x.s))))),slutt=vaMidt([...D.values()].map(Q=>Math.max(...Q.map(x=>vaKv(x.e)))));
  return`<section>${hdr('Time of day','',`<span class="m" tabindex="0" data-tip="From the last ${fl(D.size,'day')} with games">Usually ${vaKl(start)} to ${vaKl(slutt)}</span>`)}<div class="vad"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="${d}L${X(23)} 100L${X(0)} 100Z" fill="var(--acc)" opacity=".12"/><path d="${d}" fill="none" stroke="var(--acc)" stroke-width="2.25" vector-effect="non-scaling-stroke"/></svg><i style="left:${X(i)}%;top:${Y(top)}%"></i>${V.map((v,j)=>`<u style="left:${j/24*100}%" data-tip="${kl(j)} to ${kl(j+1)}\t${v>=.5?dur(v):'Under a minute'}"></u>`).join('')}</div><div class="vax" aria-hidden="true">${[0,3,6,9,12,15,18,21].map(j=>`<s style="left:${X(j)}%">${p2((j+5)%24)}</s>`).join('')}</div></section>`;
}
/* ---------- Siden ---------- */
function vaneSide(S,L){
  const D=perDag(L),første=vaForst(),klar=første&&pluss(første,28),nå=key(Date.now()),ok=klar&&klar<=nå,U=vaUka(L,første),B=ok?[...vaner(L,første,U),...vaEndring(L,første)]:[],tilb=`<button class="bt" data-do="vaapne" data-id="">${ic('arrow-left')}All habits</button>`;
  const v=B.find(v=>v.id===vaE);if(v)return dagRekke(v.t,v.u,v.K,L,D,tilb);const r=vaE.startsWith('r|')&&vaRekker(L).find(r=>vaRId(r)===vaE);if(r)return dagRekke(`${fl(r[1].length,'day')} of ${esc(vis(r[0]))}`,`${dagSpenn(r[1])}, ${dur(vaRSum(L,r))}`,[...r[1]].reverse(),L.filter(x=>x.n===r[0]),perDag(L.filter(x=>x.n===r[0])),tilb);
  if(ok&&U.nok&&/^u\|[0-6]$/.test(vaE)){const i=+vaE[2],K=U.uD[i].filter(k=>U.D.has(k));if(K.length)return dagRekke(vaNavn(i)+'s',`${dur(U.sn[i])} on average. You played on ${K.length} of the last ${U.uD[i].length}`,K.reverse(),L,D,tilb)}vaE='';
  const dag=vaDagen(L),spill=vaSpill(L,B),dato=fmt(from(klar||pluss(nå,28)),{day:'numeric',month:'long'});if(!ok&&!dag&&!spill)return`<section>${tomSide('calendar','No habits yet',`Your habits show up on ${dato}.`)}</section>`;
  const uke=ok?U.nok?vaUkeSide(U):`<section>${hdr('Days of the week','')}<p class="m vai">Too few days in the last eight weeks.</p></section>`:`<section><p class="vnt">${ic('calendar')}<span>Your habits show up on <b>${dato}</b></span></p></section>`;
  return(dag?`<div class="r lik">${uke}${dag}</div>`:uke)+spill;
}
const VADO={vaapne:id=>{
  const fra=vaE;vaE=id;dagN=12;apen='';draw();if(id)document.querySelector('.okud')?.scrollIntoView({block:'nearest'});
  document.querySelector(`[data-do=vaapne][data-id="${CSS.escape(fra)}"]`)?.focus()
},vaspill:n=>{lnSpill=lnSpill===n?'':n;lnValgt=-1;lnAlle=false;draw()},vaalle:()=>{vaAlle=!vaAlle;if(!vaAlle)lnSpill='';draw()}};
