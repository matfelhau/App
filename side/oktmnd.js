/* Sessions: kurven med månedene, visningen Month, og de lengste øktene i hvert spill. Settes inn foran start.js av build.py. */
// langN er hvor mange spill Longest viser.
let langN=3,mndGraf=false;try{mndGraf=localStorage.getItem('altmulig-mndgraf')==='1'}catch{} // mndGraf: kurven i stedet for strekene
// Visningene ligger i sidehodet. Tiden på døgnet ligger i menyen med spillene. Linjen under har bare valgene som gjelder visningen du er i, og vises ikke uten.
const oktVelger=()=>sideFaner('Sessions','oktvis2',oktV,UNDER.okter.L());
const delVelger=()=>`<div class="vk gvd" role="group" aria-label="Time of day">${[...DELER,...(delV.includes('-')?[[delV,delNavn()]]:[])].map(([k,n])=>`<button data-do="del" data-id="${k}" aria-pressed="${delV===k}" ${k&&!k.includes('-')?`data-tip="${p2(k)}:00–${p2(+k+6)}:00"`:''}>${n}</button>`).join('')}</div>`;
const verktoy=(L=[])=>{const v=oktV==='aar'?oaVisVelger():oktV==='lengst'?langVelger():oktV==='alle'?osmLinje(L,oaVelger(L)+ofLinje(L)):'';return v&&`<section class="okv2${oktV==='alle'&&osmValgt.size?' osmp':''}">${v}</section>`};
// Timene i hver måned, for linjen som viser måneden du ser på når du har rullet ned.
const mndSummer=L=>{MSUM=new Map;for(const x of L){const k=tidDato(x.s).slice(0,7);MSUM.set(k,(MSUM.get(k)||0)+delMin(x))}};
// En økt over et månedsskifte blir ett stykke i hver måned, så timene havner i måneden de ble spilt. x.hele er hele økta.
const mndDelt=L=>{let a=1,b=0;return L.flatMap(x=>{
  // De fleste øktene ligger i samme måned som den før. Da holder det å se på grensene.
  if(x.s>=a&&x.e<=b)return[x];const g=tidDato(x.s).slice(0,7);a=+from(g+'-01');b=+from(mndFlytt(g,1)+'-01');if(g===mkey(x.e-1)||!(x.e>x.s))return[x];const B=[];
  for(let k=g;+from(k+'-01')<x.e;k=mndFlytt(k,1)){const s=Math.max(x.s,+from(k+'-01')),e=Math.min(x.e,+from(mndFlytt(k,1)+'-01')),b={...x,s,e,m:delAv(x,s,e),j:undefined,hele:x};if(delMin(b)>=.5)B.unshift(b)}
  return B.length?B:[x];
})};
const heleOkt=x=>x.hele||x,antOkter=V=>new Set(V.map(heleOkt)).size,erRest=x=>!!x.hele&&x.s>x.hele.s;
// Den lengste blant dem som vises. En økt teller hel der den begynte, og bare resten i måneden etter.
const lengstI=V=>{const m=x=>erRest(x)?x.m:heleOkt(x).m,l=V.reduce((a,x)=>!a||m(x)>m(a)?x:a,null);return l&&{...l,m:m(l),hele:heleOkt(l)}};
// Ingen økter passer til valgene. De blir stående, så du ser hvorfor.
function ingenOkter(S){
  const alle=S.filter(x=>!valgteS.length||valgteS.includes(x.n)),l=alle.reduce((a,x)=>!a||x.m>a.m?x:a,null);
  return`<section>${tomSide('history',delV?`No sessions ${delOrd()}`:'No sessions here',l?`Your longest is ${dur(l.m)}, ${nearT(l.s).replace(/^[TY]/,c=>c.toLowerCase())} at ${klok(l.s)}.`:'',delV?'<button class="bt" data-do="del" data-id="">Show all day</button>':'')}</section>`;
}
// S er alle øktene, eldst først. L er øktene for de valgte spillene, nyest først.
function maneder(S,L){
  if(!S.length)return'';L=ofTreff(L);const M=mndDelt(L);mndSummer(M);const topp=verktoy(L);if(oktV==='aar')return topp+oaSide(S,M);
  return topp+opnMed(oktV==='mnd'?mndSide(S,M):!L.length&&!slettet?oktV==='alle'&&ofPaa()?ofTom():ingenOkter(S):oktV==='alle'?oaAlle(L):oktV==='vaner'?vaneSide(S,L):oktV==='lengst'?langVis?dagerSide(S,L):lengsteSide(L):`<div class="ukw"><div class="tbk" hidden><div><b></b><span class="m"></span><button class="bt" data-do="tilidag">${ic('arrow-up')}Today</button></div></div><div class="okuw"><div class="okul">${ukedagV===null?uker(L):ukedagSide(L)}</div>${opnSynes()?'':mndKant(S,M)}</div></div>`,L);
}
const mndForst=S=>mkey(S[0].s);
/* ---------- Month ---------- */
// Dagene i de fem ukene, med år på begge når de går over nyttår.
const femSpenn=(a,b)=>{const å=a.slice(0,4)===b.slice(0,4)?{}:{year:'numeric'};return`${fmt(from(a),{...SH,...å})} to ${fmt(from(b),{...SH,...å})}`};
function mndSide(S,L){
  const nå=key(Date.now()),først=mndForst(S);if(mnd<først||mnd>nå.slice(0,7))mnd='';
  // Uten en valgt måned vises de siste fem ukene, så en ny måned ikke er tom. fra og til er dagene som telles, og a og siste det som tegnes.
  const fem=!mnd,fra=fem?pluss(mandag(Date.now()),-28):mnd+'-01',til=fem?nå:pluss(mndFlytt(mnd,1)+'-01',-1),inne=k=>k>=fra&&k<=til,V=L.filter(x=>inne(tidDato(x.s))),D=new Map;for(const x of V){const k=tidDato(x.s);D.has(k)||D.set(k,[]);D.get(k).push(x)}if(slettet&&inne(slettet.k)&&!D.has(slettet.k))D.set(slettet.k,[]);if(apen&&!D.has(apen))apen='';
  const a=mandag(+from(fra)),siste=fem?pluss(a,34):til,N=Math.ceil((until(siste)-until(a)+1)/7)*7,top=Math.max(1,...[...D.values()].map(delSum)),sum=delSum(V),G=perSpill(V),l=lengstI(V);
  // Ikonet til hvert spill, mest først. Det er plass til ett, to eller tre ikoner og «+2» med resten, etter bredden på ruta (okti i oktklokke.css).
  const FM=ofmMnd(V);
  const ikoner=P=>{const n=P.length;return`<i class="okti" data-n="${Math.min(n,5)}">${P.slice(0,4).map(p=>ico(p[0])).join('')}${[1,2,3].filter(k=>n>k).map(k=>`<em class="ok${k}">+${n-k}</em>`).join('')}</i>`};
  // Uka teller bare dagene i måneden, og sier det når den går over to.
  const uke=u=>{const K=[0,1,2,3,4,5,6].map(i=>pluss(u,i)),I=K.filter(k=>fem||k.startsWith(mnd)),s=add(I.map(k=>delSum(D.get(k)||[])));return`<div class="mdus"><b>${s>=.5?dur(s):I[0]>nå?'':'–'}</b><span class="m">Week ${week(from(u))}${I.length<7?`<br>${I.length} of 7 days`:''}</span></div>`};
  const pil=(d,t,av)=>`<button class="bt" data-do="mndbla" data-id="${d}" aria-label="${t}" ${av?'aria-disabled="true"':''}>${ic('chevron-down')}</button>`;
  const rute=k=>{const Q=D.get(k),t=`<b>${+k.slice(8)}${fem&&(k===a||k.endsWith('-01'))?`<small>${mnavn(k.slice(0,7),{month:'short'}).slice(0,3)}</small>`:''}</b>`;if(!fem&&!k.startsWith(mnd))return`<div class="ute">${t}</div>`;const med=odmMed(k)?' med':'';if(!Q)return`<div class="${k>nå?'kom':''}${med}" ${k>nå?'':`data-odm="${k}"`}>${t}</div>`;const s=delSum(Q),P=perSpill(Q),F=FM?.D.get(k);
    return`<button data-do="mndag" data-id="${k}" data-odm="${k}" aria-pressed="${odmV?!!med:k===apen}" class="${k===nå?'nå':''}${med}" style="--s:${(8+22*s/top).toFixed(0)}%" aria-label="${fmt(from(k),{weekday:'long',day:'numeric',month:'long'})}, ${Q.length?`${dur(s)} in ${P.slice(0,3).map(p=>esc(vis(p[0]))).join(', ')}${P.length>3?` and ${P.length-3} more`:''}`:'deleted'}" data-eget ${P.length?`data-tip="${fmt(from(k),{weekday:'long',day:'numeric',month:'long'})}\t${dur(s)}${P.slice(0,8).map(([n,m])=>`\n${esc(vis(n))}\t${dur(m)}`).join('')}${P.length>8?`\n+${P.length-8}`:''}${F?ofmTips(F):''}"`:''}>${t}<span class="m">${Q.length?dur(s).replace(/ min$/,s>=60?'':' min'):'–'}</span>${F?ofmRute(F):ikoner(P)}</button>`};
  const side=`<aside><span class="m">${fem?femSpenn(fra,til):mnd===nå.slice(0,7)?'This month':mnavn(mnd,{month:'long',year:'numeric'})}</span><strong>${dur(sum)}</strong>${fem?motFem(L,fra,sum):motMnd(L,mnd,sum)}<span class="m">${fl([...D.values()].filter(q=>q.length).length,'day')} with games, ${fl(antOkter(V),'session')}</span>${mndPlass(S,L)}${FM?ofmListe(FM.L):G.length?`<div class="odl">${G.slice(0,6).map(([n,m])=>`<div style="--q:${spillfarge(n)}">${ico(n)}<span><span><b class="el">${tilSpill(n)}</b><span>${dur(m)}</span></span>${bar(m/G[0][1]*100)}</span></div>`).join('')}</div>`:''}${l?`<button class="mdx" data-do="oktlang" data-id="${mid(l)}"><span class="m">Longest session</span><b class="el">${esc(vis(l.n))}, ${dur(l.m)}</b><span class="m">${fmt(l.s,{weekday:'long',day:'numeric',month:'long'})}</span></button>`:''}</aside>`;
  const felt=odmFelt(D,L,fra,til<nå?til:nå,side);
  return`<section class="mdv"><div><div class="t"><h2>${fem?'Last 5 weeks':mnavn(mnd,{month:'long',year:'numeric'})}</h2><div class="pil">${pil(-1,'Month before',!fem&&mnd<=først)}${pil(1,'Month after',fem)}</div></div><div class="mdk2"><div class="mdu" aria-hidden="true">${WD.map(d=>`<span>${d}</span>`).join('')}<span></span></div><div class="odr${odmV?' odmv':''}" data-mnd="${mnd}">${Array.from({length:N},(_,i)=>rute(pluss(a,i))+(i%7===6?uke(pluss(a,i-6)):'')).join('')}</div></div>${V.length||slettet?'':`<p class="m mdt">No sessions ${fem?'in the last 5 weeks':'this month'}.</p>`}</div>${felt}</section>`;
}
/* Bytter du måned, glir rutene sideveis: den før kommer fra venstre og den neste fra høyre (Mathias valgte A 2.1.2027, an-maaned). */
// Den første er rutene som gjelder. Resten er kopier av måneder på vei ut, som ligger i samme del.
const mndbFor=()=>{const L=glAlle('#view .odr');return L.length?{m:L[0].dataset.mnd,hG:glGaar(document.querySelector('.mdv h2')),L:L.map(e=>({e,x:new DOMMatrix(getComputedStyle(e).transform).m41,h:e.offsetHeight,G:glGaar(e)}))}:null};
function mndbGli(F){
  const o=document.querySelector('#view .odr');if(!F||!o)return;const h=document.querySelector('.mdv h2'),del=o.parentElement,[g,...K]=F.L,m=o.dataset.mnd;
  // Den samme måneden tegnet på nytt: alt går videre der det er. Kopiene er de samme elementene, så de flyttes bare med.
  if(m===F.m){if(g.e!==o){glVidere(o,g.G);glVidere(h,F.hG);del.append(...K.map(k=>k.e))}return}if(!glFersk())return;
  // De siste fem ukene ligger etter måneden som går.
  const d=(m||'9')>(F.m||'9')?1:-1,w=o.offsetWidth,W=w+22,fra=g.x+d*W,T={duration:400,easing:GLSTOR},plass=del.parentElement.getBoundingClientRect().bottom-o.getBoundingClientRect().top,sted=`position:absolute;margin:0;left:${o.offsetLeft}px;top:${o.offsetTop}px;width:${w}px;`;
  // Klippet flytter seg motsatt vei av rutene, så kanten står stille. 4 px ekstra er til rammen rundt i dag.
  const S=(x,b=-4)=>({transform:`translateX(${x}px)`,clipPath:`inset(-4px ${x-4}px ${b}px ${-x-4}px)`});
  glSpill(o,[S(fra),S(0)],T);glSpill(h,[{opacity:0},{opacity:1}],{duration:260});
  // Snur du midt i, ligger måneden du går tilbake til, alt der den nye begynner. Den kopien trengs ikke. En rad mer enn det er plass til, legger seg ikke oppå det som står under.
  for(const{e,x,h}of F.L)if(Math.abs(x-fra)>=1){const b=Math.max(-4,h-plass);e.style.cssText=sted+`height:${h}px`;glUt(e,del,{k:[S(x,b),S(x-fra,b)],tid:400,easing:GLSTOR})}
}
/* ---------- Longest ---------- */
// De tre lengste på tvers av spillene. Har økta et skjermbilde eller et klipp, ligger det over bildet av spillet, så det aldri er tomt mens det hentes.
function lengstBilde(x,g){
  if(!own||demo||skjultX(g))return'';hentSkjerm(3e5);if(!OQL)oqLes();const B=eoBilder(x),b=B.find(q=>q.f)||B[0];if(b)return`<span class="sbk" data-sb="${esc(b.id)}"><i></i></span>`;
  const n=likt(navnEkte(x.n)),k=(OQL||[]).filter(oqSkjult()).find(k=>k.type==='klipp'&&likt(k.n)===n&&k.s+k.l*1e3>=x.s&&k.s<=x.e);return k?`<span class="sbk" data-oq="${esc(k.id)}"><i></i></span>`:'';
}
function lengstTopp(L){
  const T=L.map(x=>[x,delMin(x)]).filter(r=>r[1]>=.5).sort((a,b)=>visMin(b[1])-visMin(a[1])||b[0].s-a[0].s).slice(0,3);
  return T.length?`<section class="ltp">${T.map(([x,m])=>{const g=medNavn(x.n);VIST.set(g.id,g);return`<button class="odb" data-do="oktlang" data-id="${mid(x)}" data-okt="${mid(x)}" style="--t:${spillTone(g)}">${spillPynt(g)}${lengstBilde(x,g)}<span><strong>${dur(m)}</strong><span class="el">${esc(vis(x.n))}</span><span>${fmt(x.s,{...SH,weekday:'short',year:'numeric'}).replace(',','')}, ${klok(x.s)} to ${pagar(x)?'now':klokE(x)}</span></span></button>`}).join('')}</section>`:'';
}
function lengsteSide(L){
  const G=new Map;for(const x of L){G.has(x.n)||G.set(x.n,[]);G.get(x.n).push(x)}const A=[...G].map(([n,Q])=>[n,Q,delSum(Q)]).sort((a,b)=>b[2]-a[2]),V=A.slice(0,langN);
  return lengstTopp(L)+`<section class="lge${V.length===1?' en':''}">${V.map(([n,Q])=>{const B=Q.map(x=>[x,delMin(x)]).sort((a,b)=>visMin(b[1])-visMin(a[1])||b[0].s-a[0].s).slice(0,8);return`<div style="--q:${spillfarge(n)}"><div class="n">${ico(n)}<div><b class="el">${tilSpill(n)}</b><span class="m">${fl(Q.length,'session')}</span></div></div>${B.map(([x,m],i)=>`<button data-do="oktlang" data-id="${mid(x)}" data-okt="${mid(x)}"><em>${i+1}</em><span><span><b>${dur(m)}</b><span class="m">${fmt(x.s,{weekday:'short',day:'numeric',month:'short',...(key(x.s).startsWith(iAar())?{}:{year:'numeric'})}).replace(',','')}</span></span>${bar(m/B[0][1]*100)}</span></button>`).join('')}</div>`}).join('')}${valgteS.length===1?foerNaa():''}</section>${A.length>V.length?'<section><button class="bt" data-do="langmer">Show more games</button></section>':''}`;
}
// Det du åpner, ruller fram, så du ser hvor på siden det ligger.
const oktSyn=(e,block='nearest')=>e?.scrollIntoView({block,behavior:glRolig()?'instant':'smooth'});
const OKMDO={mndgraf:()=>{mndGraf=!mndGraf;bsHusk('mndgraf',mndGraf?'1':'');draw()},oktvis2:k=>{const ny=k!==oktV&&page==='okter';odmNull();svUt=null;oktV=k;vaE='';apen='';rettV='';oktMrk='';shown=30;langN=3;asUt=null;oaV=0;oaAnt=50;if(k==='mnd')mnd='';ukeBare('');if(page==='okter'){draw();if(ny){tgSlipp();faRuller().scrollTo({top:0,behavior:'instant'})}}else location.hash='okter'},mnd:k=>{if(oktV==='mnd'&&mnd===k){oktV='';mnd=''}else{oktV='mnd';mnd=k}apen='';oktMrk='';draw()},
  // Nyest er de siste fem ukene, så måneden som går, og så månedene før den.
  mndbla:d=>{const S=gameSess(),nå=mkey(Date.now()),m=!mnd?+d<0?nå:null:mnd>=nå&&+d>0?'':mndFlytt(mnd,+d);if(!S.length||m===null||m&&m<mndForst(S))return;mnd=m;apen='';odmNull();draw()},mndag:k=>{odmNull();apen=apen===k?'':k;rettV='';oktMrk='';draw();oktSyn(document.querySelector('.mdd,.odmt'))},
  langmer:()=>{langN+=3;draw()},oktlang:id=>{const x=merkOkt(id);if(!x)return;const G=valgteS;UDO.ukokt(key(x.s));valgteS=G;oktMrk=id;draw()}};
