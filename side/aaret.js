/* Your 2026: året ditt i spill, over hele vinduet. Settes inn foran start.js av build.py. */
// Tallene er de samme som på Cards og i Time and stats, og regnes av store.days og store.sess hver gang siden åpnes.
// yAar er året som vises, og yVis er id-en til siden du er på. Mangler det en side trenger, er den ikke med.
let yAar='',yVis='',yHtml='',yHjul=0,yBeroert=null,yHentet=false;
const YMND=y=>Array.from({length:12},(_,i)=>`${y}-${p2(i+1)}`),yMndNavn=(ym,k='long')=>fmt(from(ym+'-01'),{month:k}),yDag=k=>fmt(from(k),{day:'numeric',month:'long'}),yLang=k=>fmt(from(k),{weekday:'long',day:'numeric',month:'long'}).replace(',','');
const YTALL=['no','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve'];
// Skjulte spill er aldri med her.
const ySynlig=()=>{const SK=skjulteNavn();return n=>catOf(n)==='Spill'&&!SK.has(likt(n))&&!SK.has(likt(navnEkte(n)))};
const yAarene=()=>{const ok=ySynlig(),Y=new Set;for(const k in store.days)if(!Y.has(k.slice(0,4)))for(const n in store.days[k].a)if(store.days[k].a[n]>=1&&ok(n)){Y.add(k.slice(0,4));break}return[...Y].filter(y=>y<=iAar()).sort().reverse()};
// Året i år er med fra 1. desember. Ellers er det siste hele året det som vises.
// Mathias vil ikke ha årsoppsummeringen før 2027 er målt, så ingen innganger vises for år før YFRA. Koden og tallene er der. Testene setter altmulig-aarfra for å prøve sidene.
const YFRA=(()=>{try{return localStorage.getItem('altmulig-aarfra')||'2027'}catch{return'2027'}})(),yVises=y=>y>=YFRA;if(!(iAar()>YFRA||iAar()===YFRA&&new Date().getMonth()===11))delete AIFANER.aiaar;
const yKlare=()=>yAarene().filter(yVises).filter(y=>y<iAar()||new Date().getMonth()===11);
const yNavn=y=>`Your ${y}${y===iAar()?' so far':''}`;
const aarKnapp=y=>{const Y=yKlare(),v=y?Y.includes(y)&&y:Y[0];return v?`<button class="bt aarkn" data-do="aaret" data-id="${v}" title="${yNavn(v)}">${ic('sparkles')}<span>${yNavn(v)}</span></button>`:''};
function yData(y){
  const ok=ySynlig(),maalt=Object.keys(store.days).filter(k=>Object.values(store.days[k].a).some(m=>m>=1)).sort(),forst=maalt[0]||y+'-01-01',start=forst>y?forst:y+'-01-01',slutt=y===iAar()?key(Date.now()):y+'-12-31',D=new Map,M=new Map(YMND(y).map(m=>[m,{m:0,G:new Map}])),G=new Map;
  for(const k of maalt)if(k.startsWith(y)){let s=0,a=0;for(const n in store.days[k].a){const m=store.days[k].a[n];if(!(m>0)||!ok(n))continue;s+=m;const b=M.get(k.slice(0,7)),q=b.G.get(n)||{n,m:0,d:0,sist:''};b.m+=m;q.m+=m;if(m>=1){a++;q.d++;q.sist=k}b.G.set(n,q);G.set(n,(G.get(n)||0)+m)}if(a)D.set(k,{m:s,a})}
  // En økt over nyttår deles ved midnatt, som på kortene.
  const fra=+from(y+'-01-01'),til=+new Date(+y+1,0,1),S=[];for(const s of gameSess())if(ok(s.n)&&s.e>fra&&s.s<til){const a=Math.max(s.s,fra),e=Math.min(s.e,til),m=s.s>=fra&&s.e<=til?s.m:(e-a)/Math.max(1,s.e-s.s)*s.m;if(m>=1)S.push({n:s.n,s:a,e,m})}
  const M1=new Set(maalt.filter(k=>k.startsWith(y)).map(k=>k.slice(0,7))),dager=until(slutt)-until(start)+1;
  return{y,D,M,S,start,slutt,dager,maalt:M1,sen:forst>y+'-01-07',kort:M1.size<3,iAar:y===iAar(),sum:add([...G.values()]),G:[...G].filter(q=>q[1]>=1).sort((a,b)=>b[1]-a[1]).map(([n,m])=>({n,m,x:medNavn(n)}))};
}
const yTall=(a,t)=>`<div class="ytl"><b>${a}</b><span>${t}</span></div>`,yRad=L=>`<div class="yrd">${L.map(q=>yTall(...q)).join('')}</div>`,yMerke=t=>`<span class="ymk">${t}</span>`,yFyll='<span class="yfy"></span>';
// Søyler: [tall eller null, navnet under]. null er før målingen begynte, eller ikke ennå.
const ySoyler=(V,skriv,farge='#e2b04e')=>{const mx=Math.max(...V.map(v=>v[0]||0)),i0=V.findIndex(v=>v[0]===mx&&mx>0);return`<div class="yst${V.length>8?' mange':''}">${V.map(([v,t],i)=>`<div class="${i===i0?'mx':''}"><span>${v===null?'':v>0?skriv(v):''}</span><i style="height:${v?Math.max(2,v/mx*72).toFixed(1):0}%${i===i0?`;background:${farge}`:''}"></i><u>${t}</u></div>`).join('')}</div>`};
const yBak=x=>`<i class="yb" style="--t:${x?spillTone(x):'#3a4250'}"${x?` data-yp="${esc(x.id)}"`:''}></i>`,yIkon=x=>`<i class="yik" data-yi="${esc(x.id)}">${spillIko(x)}</i>`,yTimer=m=>m>=6e3?heleTimer(m):dur(m),yKort=m=>m>=600?heleTimer(m):dur(m),yHel=m=>m>=60?heleTimer(m):dur(m);
// Mange dager på rad i året. Dager du har satt på pause, teller verken med eller mot.
function yRekke(d){let r=0,b=0,fra='',bf='';for(let i=-until(d.start);i>=-until(d.slutt);i--){const k=key(dayAt(i));if(d.D.has(k)){if(!r)fra=k;r++;if(r>b){b=r;bf=fra}}else if(!pausedag(i)&&!(d.iAar&&i===0))r=0}return{b,fra:bf,naa:d.iAar&&r===b}}
function yUker(d){const U=new Map;for(let u=mandag(+from(d.start));u<=d.slutt;u=pluss(u,7))U.set(u,0);for(const[k,q]of d.D){const u=mandag(+from(k));U.set(u,(U.get(u)||0)+q.m)}return[...U]}
// Prestasjonene har dato i Steam, så de gjelder hele året, også før MAYA. Bare spillene som er hentet, er med.
function yPrest(d){
  if(!prPaa||!PR)return null;const ok=nSkjult(),B=bibliotek(),L=[];for(const id in PR){if(!prHar(PR[id]))continue;const x=B.find(x=>x.k.some(e=>e.b==='Steam'&&e.id===id));if(!x||ok(x.n)||ok(x.m||x.n))continue;for(const o of prFaatt(PR[id]))if(o.t&&key(o.t).startsWith(d.y))L.push({x,k:key(o.t)})}
  if(!L.length)return null;const T=f=>{const M=new Map;for(const q of L)M.set(f(q),(M.get(f(q))||0)+1);return[...M].sort((a,b)=>b[1]-a[1])};return{n:L.length,S:T(q=>q.x),D:T(q=>q.k),M:T(q=>q.k.slice(0,7))};
}
const yFoer=(d,ok)=>d.sen&&d.start.startsWith(d.y)?Object.entries(store.foer||{}).filter(([n,m])=>m>=1&&ok(n)).map(([n,m])=>({x:medNavn(n),m,steam:(store.steam||[]).includes(n)&&haand(n)<1})).sort((a,b)=>b.m-a.m):[];
// Hver side er {id, navn, x: spillet bak, s: hvor mørkt det er, h: innholdet}.
function ySider(d){
  const P=[],[a,b=a,c=b]=d.G.map(g=>g.x),siste=x=>x||a,L=(id,navn,x,s,h)=>P.push({id,navn,x,s,h}),T=n=>n===1?'':'s',lengst=d.S.reduce((m,s)=>!m||s.m>m.m?s:m,null),rk=yRekke(d),mnd=YMND(d.y),harMnd=m=>d.maalt.has(m),ok=ySynlig(),neste=+d.y+1;
  if(!a)return P;
  L('aar','The year',a,1,`${spillBilde(a)?'':yIkon(a)}${yFyll}<p class="yov">${d.sen?`Measured since ${yDag(d.start)}`:d.iAar?`So far, to ${yDag(d.slutt)}`:''}</p><h1 class="ystor">${d.y}</h1>${yRad([[yTimer(d.sum),'played'],[fl(d.D.size,'day'),'with a game'],[nf(d.S.length),`session${T(d.S.length)}`],[fl(d.G.length,'game'),'played']])}${d.sen?`<p class="yln">${neste} will be your first full year in MAYA.</p>`:''}`);
  if(!d.kort){
    const M=[...d.M].filter(q=>q[1].m>=1).sort((p,q)=>q[1].m-p[1].m)[0];
    if(M){const g=[...M[1].G.values()].sort((p,q)=>q.m-p.m).slice(0,3),dg=M[0]===d.slutt.slice(0,7)?+d.slutt.slice(8):new Date(+d.y,+M[0].slice(5),0).getDate();
      L('mnd','Biggest month',siste(medNavn(g[0].n)),2,`<p class="yov">Your biggest month</p><h1 class="ymid">${yMndNavn(M[0])}</h1><p class="yun">${yKort(M[1].m)}, about ${dur(M[1].m/dg)} a day</p>${yRad(g.map(q=>[yKort(q.m),esc(vis(q.n))]))}${yFyll}${ySoyler(mnd.map(m=>[harMnd(m)?d.M.get(m).m:null,yMndNavn(m,'short')]),yHel)}`)}
    for(const{n,m,x}of d.G.filter(g=>g.m>=600).slice(0,3)){const S=d.S.filter(s=>s.n===n),l=S.reduce((m,s)=>!m||s.m>m.m?s:m,null),V=mnd.map(k=>[harMnd(k)?d.M.get(k).G.get(n)?.m||0:null,k]),st=V.reduce((p,q)=>(q[0]||0)>(p[0]||0)?q:p);
      L('g'+x.id,esc(visX(x)),x,2,`<div class="yhd">${spillIko(x)}<b>${esc(visX(x))}</b></div><h1 class="ymid">${yTimer(m)}</h1><p class="yun">${Math.round(m/d.sum*100)}% of your year${S.length?`, over ${fl(S.length,'session')}`:''}</p>${yRad([[yMndNavn(st[1]),`biggest month, ${yKort(st[0])}`],...(l?[[dur(l.m),`longest session, ${yDag(key(l.s))}`]]:[])])}${yFyll}${ySoyler(V.map(([v,k])=>[v,yMndNavn(k,'short')]),yHel,spillTone(x))}`)}
  }else{
    const N=d.dager,naar=N===1?`on ${yDag(d.start)}`:N<=12?`in these ${YTALL[N]} days`:`since ${yDag(d.start)}`;
    L('spill','Your games',b,3,`<p class="yov">Your games ${naar}</p><div class="ygm">${d.G.slice(0,3).map(({n,m,x})=>{const s=prSteamSum(x,n);return`<div><i class="ybx" style="--t:${spillTone(x)}" data-yp="${esc(x.id)}">${spillBilde(x)?'':yIkon(x)}</i><b>${dur(m)}</b><span>${esc(visX(x))}</span>${s?`<em>${yMerke('Steam')}${heleTimer(s)} in all, all years</em>`:''}</div>`}).join('')}</div>`);
    if(d.D.size>1){const[k,q]=[...d.D].reduce((p,r)=>r[1].m>p[1].m?r:p),V=N<=14?Array.from({length:N},(_,i)=>{const k=pluss(d.start,i);return[d.D.get(k)?.m||0,fmt(from(k),{weekday:'short'}).replace(/^/,'<s>')+' </s>'+fmt(from(k),{day:'numeric'})]}):yUker(d).map(([u,m])=>[m,fmt(from(u<d.start?d.start:u),SH)]);
      L('dager','Your days',c,2,`<p class="yov">Your biggest day${d.iAar?' so far':''}</p><h1 class="ymid">${yLang(k)}</h1><p class="yun">${dur(q.m)} in ${fl(q.a,'game')}</p>${yFyll}${ySoyler(V,dur)}`)}
  }
  if(lengst?.m>=10){
    const x=medNavn(lengst.n),R=[];if(d.kort)R.push([fl(rk.b,'day'),rk.naa&&rk.b>1?'in a row, and counting':'in a row'],[nf(d.S.length),`session${T(d.S.length)} in all`]);
    else{const[k,q]=[...d.D].reduce((p,r)=>r[1].m>p[1].m?r:p),[u,m]=yUker(d).reduce((p,r)=>r[1]>p[1]?r:p),ua=u<d.start?d.start:u,ub=pluss(u,6)>d.slutt?d.slutt:pluss(u,6);R.push([dur(q.m),`longest day, ${yDag(k)}`],[dur(m),`best week, ${ua.slice(0,7)===ub.slice(0,7)?+ua.slice(8):yDag(ua)} to ${yDag(ub)}`],[fl(rk.b,'day'),`in a row, ${rk.naa&&rk.b>1?'and counting':'from '+yDag(rk.fra)}`])}
    L('rekord',d.kort?'Longest session':'Records',x,2,`<p class="yov">Your longest session${d.iAar?' so far':''}</p><h1 class="ymid">${dur(lengst.m)}</h1><p class="yun">${esc(visX(x))}, ${yLang(key(lengst.s))}, ${klok(lengst.s)} to ${klokE(lengst)}</p>${yFyll}${yRad(R)}`);
  }
  const K=serieKort(d.y).filter(k=>rang(k.m)!==TOM&&ok(k.n)).sort((p,q)=>q.m-p.m),ny=add(K.map(k=>RANG.filter(r=>Math.round(k.m)>=r[1]*60).length)),hr=RANG.find(r=>r[1]>=250&&K.some(k=>rang(k.m)===r)),holo=hr?K.filter(k=>rang(k.m)===hr).length:0;
  if(K.length)L('kort','Your cards',siste(b),3,()=>`<div class="yto"><div class="ykr" style="--n:${Math.min(3,K.length)}">${K.slice(0,3).map(k=>kort(sideB()<=600?{...k,kun:true}:k,false,(sideB()<=600?'smal':'')+'aar'+d.y+':')).join('')}</div><div class="ysi">${yTall(nf(ny),`new frame${T(ny)}`)}${holo?yTall(nf(holo),`${hr[0].toLowerCase()} card${T(holo)}`):''}<p>${d.iAar?`The ${d.y} series is locked on 1 January. The ${neste} series starts from zero.`:`The ${d.y} series is locked. The ${neste} series has started from zero.`}</p><button class="bt" data-do="aarkort">${ic('layers')}See your cards</button></div></div>`);
  // Månedens vinner: flest timer, så flest dager, så det som ble spilt sist.
  const V=mnd.map(m=>({m,g:[...d.M.get(m).G.values()].filter(g=>g.m>=1).sort((p,q)=>Math.round(q.m)-Math.round(p.m)||q.d-p.d||(q.sist>p.sist?1:-1))[0]})),W=V.filter(v=>v.g);
  if(W.length>1){const T1=new Map;for(const v of W)T1.set(v.g.n,(T1.get(v.g.n)||0)+1);const[[n,k]]=[...T1].sort((p,q)=>q[1]-p[1]);
    L('alle','Every month',siste(a),3,`<p class="yov">${k===1?'A new winner every month':`${esc(vis(n))} won ${k} of ${W.length} months`}</p><div class="ymn">${V.map(({m,g})=>{const x=g&&medNavn(g.n);return`<div>${g?`<div class="ymk1" style="--t:${spillTone(x)}"><b class="el">${esc(visX(x))}</b><i class="ybx" data-yp="${esc(x.id)}">${spillBilde(x)?'':yIkon(x)}</i></div>`:`<div class="ymk1 tom">${harMnd(m)?'No games':'–'}</div>`}<span>${yMndNavn(m,'short')}${g?`<em>${yKort(g.m)}</em>`:''}</span></div>`}).join('')}</div>`)}
  const A=yPrest(d);if(A)L('prest','Achievements',siste(A.S[0][0]),2,`<p class="yov">Achievements in ${d.y} ${yMerke('From Steam')}</p><h1 class="ymid">${nf(A.n)}</h1><p class="yun">${d.sen?'Steam saves the date, so this is your whole year':ramse(A.S.slice(0,3).map(([x,n])=>`${nf(n)} in ${esc(visX(x))}`))}</p>${yRad([...(A.D[0][1]>1?[[`${nf(A.D[0][1])} in one day`,yDag(A.D[0][0])]]:[]),[fl(A.S.length,'game'),'with something new']])}${yFyll}${ySoyler(mnd.map(m=>[m>d.slutt.slice(0,7)?null:A.M.find(q=>q[0]===m)?.[1]||0,yMndNavn(m,'short')]),nf)}`);
  const B=SB&&own&&!demo?sbListe().L.filter(q=>!q.sky&&!SKFEIL.has(q.id)&&key(q.t).startsWith(d.y)):[];
  if(B.length>2){const F=B.filter(q=>q.f),R=B.filter(q=>!q.f),n=B.length>4?5:3,U=[...F.slice(0,n)];for(let i=0,k=n-U.length;i<k&&i<R.length;i++)U.push(R[Math.floor(i*R.length/Math.min(k,R.length))]);const C=new Map;for(const q of B)C.set(q.n,(C.get(q.n)||0)+1);const[[n1]]=[...C].sort((p,q)=>q[1]-p[1]);
    L('bilder','Screenshots',medNavn(n1),4,`<p class="yov">${fl(B.length,'screenshot')}${C.size>1?`, most from ${esc(n1)}`:` from ${esc(n1)}`}</p><div class="yskj n${n}">${U.map(q=>`<span data-sb="${q.id}"><i>${ic('image')}</i></span>`).join('')}</div><button class="bt" data-do="aarbilder">${ic('image')}Open Screenshots</button>`)}
  const E=yFoer(d,ok);if(E.length){const s=E.filter(e=>e.steam).length,mx=E[0].m;
    L('foer','Before MAYA',siste(E[0].x),3,`<p class="yov">Before MAYA ${s===E.length?yMerke('From Steam'):s?'':yMerke('Added by you')}</p><h1 class="ymid">${yTimer(add(E.map(e=>e.m)))}</h1><p class="yun">${s?`All your years together. Steam doesn’t say how much was in ${d.y}, so it is not counted in your year.`:'These hours have no dates, so they are not counted in your year.'}</p><div class="yls">${E.slice(0,4).map(e=>`<div>${spillIko(e.x)}<b class="el">${esc(e.x.n)}</b>${s&&s<E.length?yMerke(e.steam?'Steam':'Added by you'):''}<span class="ysp"><u style="width:${Math.max(1,e.m/mx*100).toFixed(1)}%;background:${spillTone(e.x)}"></u></span><b>${yTimer(e.m)}</b></div>`).join('')}</div>${E.length>4?`<p class="yln">And ${fl(E.length-4,'more game','more games')}</p>`:''}`)}
  return P;
}
// Alt Steam har på spillet, i alle år: det fra før MAYA og det som er målt.
const prSteamSum=(x,n)=>{const k=[n,x.m,x.n].find(k=>(store.steam||[]).includes(k)&&foer(k)>=1);return k&&haand(k)<1?foer(k)+add(Object.values(store.days).map(q=>q.a[k]||0)):0};
const YSLOER=['','linear-gradient(0deg,#07090df5,#07090d4d 62%,#07090d40)','linear-gradient(90deg,#07090df2,#07090db3 46%,#07090d73 100%),linear-gradient(0deg,#07090de6,#07090d00 50%)','linear-gradient(#07090de0,#07090de0)','linear-gradient(#0b0d12f5,#0b0d12f5)'];
let ySer=[];
// Året regnes ut én gang når det åpnes, og så høyst hvert minutt, eller når noe nytt er hentet. Ellers ble alt regnet på nytt hver gang siden under ble tegnet.
let yMinne=null;
function yTegn(vei=0){
  const e=$('yr');if(!e?.open)return;const nå=Date.now();if(!yMinne||yMinne.y!==yAar||nå-yMinne.t>6e4)yMinne={y:yAar,t:nå,L:ySider(yData(yAar))};ySer=yMinne.L;if(!ySer.length)return e.close();let i=ySer.findIndex(p=>p.id===yVis);if(i<0)i=0;const p=ySer[i];yVis=p.id;const Y=yKlare(),nabo=(q,s)=>`<div class="ynb ${s}">${yBak(q.x)}</div><button class="bt ikon ypl ${s}" data-do="aarbla" data-id="${s==='h'?1:-1}" aria-label="${s==='h'?'Next':'Previous'}: ${q.navn}">${ic(s==='h'?'chevron-right':'chevron-left')}</button>`;
  const h=`<header class="ytp"><b>${yNavn(yAar)}</b><span aria-live="polite">${i+1} of ${ySer.length}</span>${Y.filter(y=>y!==yAar).slice(0,4).map(y=>`<button class="bt" data-do="aaret" data-id="${y}">${y}</button>`).join('')}<button class="bt ikon" data-do="aarlukk" aria-label="Close" title="Close">${ic('x')}</button></header>
  <div class="ysc">${i?nabo(ySer[i-1],'v'):''}<section class="ysd" aria-label="${p.navn}">${yBak(p.x)}<i class="ysl0" style="background:${YSLOER[p.s]}"></i><div class="ysl" tabindex="-1">${typeof p.h==='function'?p.h():p.h}</div></section>${i<ySer.length-1?nabo(ySer[i+1],'h'):''}</div>
  <nav class="ymi" aria-label="Pages">${ySer.map((q,j)=>`<button data-do="aarside" data-id="${esc(q.id)}" ${j===i?'aria-current="page"':''}><span>${yBak(q.x)}</span><b class="el">${q.navn}</b></button>`).join('')}</nav>`;
  if(h!==yHtml||vei){const f=document.activeElement?.closest?.('#yr [data-do]'),[a,b]=f?[f.dataset.do,f.dataset.id]:[];yHtml=h;e.innerHTML=h;if(a)(a==='aarside'?e.querySelector('.ymi [aria-current]'):e.querySelector(`[data-do="${a}"][data-id="${CSS.escape(b||'')}"]`)||e.querySelector(`[data-do="${a}"]`)||e.querySelector('.ymi [aria-current]'))?.focus({preventScroll:true});e.querySelector('.ymi [aria-current]')?.scrollIntoView({block:'nearest',inline:'nearest'})}
  yFyllInn(e);if(vei&&!skRolig())e.querySelector('.ysd').animate([{translate:vei*60+'px',opacity:.35},{translate:'0px',opacity:1}],{duration:250,easing:'cubic-bezier(.2,.8,.3,1)'});
}
// Bildene settes inn som ferdige bilder, som ellers i appen.
function yFyllInn(e){
  const X=new Map;for(const p of ySer)if(p.x)X.set(p.x.id,p.x);const finn=id=>{if(!X.has(id))X.set(id,bibliotek().find(x=>x.id===id));return X.get(id)};
  for(const q of e.querySelectorAll('[data-yp]')){const x=finn(q.dataset.yp),i=x&&(q.clientWidth>BREDT?stortBilde:spillBilde)(x);if(!i||q.dataset.ok)continue;const k=new Image;k.decoding='async';k.src=i.src;k.alt='';k.draggable=false;q.replaceChildren(k);q.dataset.ok=1}
  for(const q of e.querySelectorAll('[data-yi]')){const x=finn(q.dataset.yi),[i,ekte]=x&&!skjultX(x)?motiv(x.m||x.n,spillSti(x)):[];if(!i||!ekte||q.dataset.ok)continue;const k=new Image;k.src=i.src;k.alt='';q.replaceChildren(k);q.dataset.ok=1}
  kortInn(e,true);for(const q of e.querySelectorAll('[data-sb]')){q.synes=true;sbHent(q)}sbKjor();
}
// Prestasjonene hentes for alle Steam-spillene du har spilt, ett om gangen, så året ikke bare gjelder spillene du har åpnet siden til.
// Første svar vises med en gang, resten samles, så året ikke regnes ut for hvert spill som hentes.
let yFerskT=0,yFerskSist=0;
const yFersk=()=>{clearTimeout(yFerskT);const n=Date.now(),v=Math.max(0,yFerskSist+1500-n);yFerskT=setTimeout(()=>{if(!$('yr')?.open)return;yFerskSist=Date.now();yMinne=null;yTegn()},v)};
async function yHentPrest(){
  if(yHentet||!own||demo)return;await prLes();if(!prPaa||!PR)return;yHentet=true;yFersk();for(const x of bibliotek()){if(!$('yr')?.open||playing()){yHentet=false;return}if(x.min>=1&&prId(x)){prSe(x);await prKo;yFersk()}}
}
function aarApne(y){
  let e=$('yr');if(!e){e=document.createElement('dialog');e.id='yr';document.body.append(e);e.addEventListener('close',()=>{yHtml='';e.innerHTML='';yHentet=false;yMinne=null;draw();document.querySelector(`#main [data-do=aaret]`)?.focus({preventScroll:true})});
    e.addEventListener('keydown',v=>{const k={ArrowRight:1,ArrowLeft:-1,PageDown:1,PageUp:-1}[v.key];if(k){v.preventDefault();yBla(k)}else if(v.key==='Home'||v.key==='End'){v.preventDefault();yBla(v.key==='Home'?-99:99)}});
    e.addEventListener('wheel',v=>{const s=e.querySelector('.ysl'),dy=v.deltaY||v.deltaX,nå=Date.now();if(!dy||v.ctrlKey||s&&s.contains(v.target)&&s.scrollHeight>s.clientHeight+1&&(dy>0?s.scrollTop+s.clientHeight<s.scrollHeight-1:s.scrollTop>0))return;if(nå-yHjul<400)return;yHjul=nå;yBla(dy>0?1:-1)},{passive:true});
    e.addEventListener('pointerdown',v=>yBeroert=v.pointerType==='touch'?[v.clientX,v.clientY]:null);e.addEventListener('pointerup',v=>{if(!yBeroert)return;const x=v.clientX-yBeroert[0],q=v.clientY-yBeroert[1];yBeroert=null;if(Math.abs(x)>45&&Math.abs(x)>Math.abs(q)*1.5)yBla(x<0?1:-1)})}
  const v=yKlare(),ny=v.includes(y)?y:v[0];if(!ny)return;if(ny!==yAar)yVis='';yAar=ny;if(!e.open){yVis='';e.showModal()}tip.hidden=true;yTegn();e.querySelector('.ymi [aria-current]')?.focus({preventScroll:true});setTimeout(()=>{if(!e.open)return;hentSkjerm(3e5)?.then(yFersk);yHentPrest()},400);
}
function yBla(k){const i=ySer.findIndex(p=>p.id===yVis),j=Math.max(0,Math.min(ySer.length-1,i+k));if(i===j)return;yVis=ySer[j].id;yTegn(Math.sign(k))}
const AARDO={aaret:aarApne,aarlukk:()=>$('yr').close(),aarbla:k=>yBla(+k),aarside:id=>yBla(ySer.findIndex(p=>p.id===id)-ySer.findIndex(p=>p.id===yVis)),
  aarkort:()=>{serie=yAar;valgt='';$('yr').close();if(page==='samlekort')draw();else location.hash='samlekort'},aarbilder:()=>{sfane='bilder';$('yr').close();if(page==='spill'&&!sideNavn)draw();else location.hash='spill'}};
// Første gang i januar: én linje under bjella, og aldri noe vindu som åpner seg selv.
function aarVarsel(M){const f=String(+iAar()-1);if(new Date().getMonth()||M.aar===f||!yKlare().includes(f))return;M.aar=f;varsle('kort',{id:'aar'+f,T:`Your ${f} is ready`,s:'Your year in games',k:['Show','aaret'],stille:true})}
