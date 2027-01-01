/* Up next: tidslinjen, køen gjennom året, og lange spill i årsplanen. Settes inn foran start.js av build.py. */
// store.planlengde={'2027-5': 2}: spillet som er valgt i mai, varer i to måneder. Uten tall varer det i én.
const LINJEMAKS=183,LINJEDAGER=28;let koaarApen=false;
function renskPlanlengde(s){if(s.planlengde!==undefined)s.planlengde=s.planlengde&&typeof s.planlengde==='object'&&!Array.isArray(s.planlengde)?Object.fromEntries(Object.entries(s.planlengde).filter(([k,n])=>/^\d{4}-([1-9]|1[0-2])$/.test(k)&&(n===2||n===3))):{}}
const planLengde=(y,m)=>store.planlengde?.[y+'-'+m]||1,planNeste=(y,m,d)=>{const i=y*12+m-1+d;return[Math.floor(i/12),i%12+1]};
// Lengden kan bare dekke måneder som er ledige. Gir hvor mange det er plass til, også over nyttår.
function planRom(y,m){let n=1;while(n<3){const[a,b]=planNeste(y,m,n);if(store.plan?.[a]?.[b])break;n++}return n}
function planSettLengde(y,m,n){const g=store.planlengde,P={...g};if(n>1)P[y+'-'+m]=n;else delete P[y+'-'+m];store.planlengde=P;return tilFør({planlengde:g})}
// De valgte spillene i et år, med månedene de varer. Et spill som begynte i fjor, kan rekke inn i januar.
function planValgte(y){
  const ut=[];for(const a of[y-1,y])for(const[m,n]of Object.entries(store.plan?.[a]||{})){const l=Math.min(planLengde(a,+m),planRom(a,+m));for(let i=0;i<l;i++){const[b,q]=planNeste(a,+m,i);if(b===y)ut.push({m:q,n,i,l,fra:[a,+m]})}}return ut;
}

/* Når spillene i køen kan være ferdige. Én utregning for tidslinjen, kortet i køen og siden for spillet. */
// Tempoet er timene i spill de siste 28 dagene. Et spill uten lengde kan ikke få dato, og da får heller ikke de etter det.
function koTempo(){const n=Math.min(LINJEDAGER,age()+1);if(n<7)return 0;return span(n-1,0,'c:Spill')/n}
function koDatoer(R){
  const t=koTempo(),U=new Map,nå=dayAt(0),dager=m=>m/t,idag=until(key(nå));let c=0,stopp=t?'':'tempo';const par=new Set;
  for(const x of R){
    if(par.has(x.kn))continue;const p=parAv(x,R),G=p&&R.includes(p)?[x,p]:[x];G.forEach(g=>par.add(g.kn));
    if(G.every(g=>lengdeFor(g)&&igjenFor(g)<=0)){G.forEach(g=>U.set(g.kn,{over:true}));continue}
    if(G.some(g=>!lengdeFor(g))&&!stopp)stopp='lengde';if(stopp){G.forEach(g=>U.set(g.kn,{uten:!lengdeFor(g),hvorfor:stopp}));continue}
    let fra=c;for(const g of G){const V=[...planValgte(nå.getFullYear()),...planValgte(nå.getFullYear()+1)].filter(v=>!v.i&&navnene(g).includes(likt(v.n))).map(v=>until(`${v.fra[0]}-${String(v.fra[1]).padStart(2,'0')}-01`)-idag);if(V.length)fra=Math.max(fra,Math.min(...V))}
    const til=fra+dager(add(G.map(g=>Math.max(0,igjenFor(g)))));if(til>LINJEMAKS){stopp='langt';G.forEach(g=>U.set(g.kn,{hvorfor:stopp}));continue}G.forEach(g=>U.set(g.kn,{fra,til,d:dayAt(-Math.ceil(til))}));c=til;
  }
  return U;
}
// Køen i rekkefølgen den spilles, med skjulte spill holdt utenfor.
function koRekke(){const s=koSkjult();return koer().flatMap(k=>{const F=koForan(k.id,s).map(n=>({...medNavn(n),kn:n})),V=[...F],a=F.find(x=>parAv(x,F)),b=a&&parAv(a,F);if(b&&omgang(a,b)[0]===b){const i=V.indexOf(a),j=V.indexOf(b);V[i]=b;V[j]=a}return V})}
let koDM=null,koDT='';
function koDatoFor(x){
  const i=iKo(x);if(i<0||koErL(store.ko[i]))return null;const t=[store.ko.join('\n'),JSON.stringify([store.koi,store.lengde,store.plan,store.planlengde,store.alltid]),key(Date.now()),Math.round(x.min),store.sess.length].join('|');
  if(t!==koDT){koDT=t;koDM=koDatoer(koRekke())}return koDM.get(store.ko[i])||null;
}
const linjeDato=d=>fmt(d,d.getFullYear()===new Date().getFullYear()?{day:'numeric',month:'long'}:{day:'numeric',month:'long',year:'numeric'});
const LINJEHVORFOR={lengde:'No date until the games before it have a length',langt:'More than six months away',tempo:'A date comes when MAYA has measured a week of games'};
function linjeFelt(K){
  const U=koDatoer(K),S=K.filter(x=>U.get(x.kn)?.d),slutt=Math.max(31,...S.map(x=>U.get(x.kn).til))*1.04,nå=dayAt(0),M=[];
  for(let i=1;;i++){const d=new Date(nå.getFullYear(),nå.getMonth()+i,1),v=(d-nå)/864e5;if(v>slutt)break;M.push([v/slutt*100,fmt(d,{month:'long'})])}
  const rad=x=>{
    const u=U.get(x.kn),g=igjenFor(x),h=lengdeFor(x)&&g>0?tt(g>=60?Math.round(g/60)*60:g):'',under=u.d?`${h}, done around ${linjeDato(u.d)}`:u.over?'Past the usual length':u.uten?'':[h&&h+' left',LINJEHVORFOR[u.hvorfor]].filter(Boolean).join('. '),a=u.d?u.fra/slutt*100:0,b=u.d?Math.max(1.5,(u.til-u.fra)/slutt*100):0,hoyre=a+b>58,inne=b>46;
    const tekst=`<div class="ktx"><b class="el">${tilSpill(sideFor(x),esc(visX(x)))}</b><span class="m">${under}${u.uten?`<button class="kln" data-do="kolengde" data-id="${esc(x.n)}">Add the length</button>`:''}</span></div>`;
    return`<div class="ktl" draggable="true" data-ko="${x.ki}" data-spill="${esc(x.id)}"><button class="kqg" data-flytt="${x.ki}" data-do="ingenting" data-id="${x.ki}" title="Drag to change the order" aria-label="${esc(visX(x))}. Move it with the arrow keys">${ic('grip-vertical')}</button><div class="kls">${u.d?`<div class="klb" style="left:${a}%;width:${b}%;--t:${spillTone(x)}">${spillPynt(x)}${inne?tekst:''}</div>${inne?'':`<div class="klt ${hoyre?'hoy':''}" style="${hoyre?`right:${100-a}%`:`left:${a+b}%`}">${tekst}</div>`}`:`<div class="klu">${spillPynt(x)}${tekst}</div>`}</div></div>`};
  return`<div class="klg">${S.length?`<div class="klm" aria-hidden="true"><span style="left:0">Now</span>${M.map(([v,t])=>v>5&&v<94?`<span style="left:${v}%">${t}</span>`:`<i style="left:${v}%"></i>`).join('')}</div>`:''}${K.map(rad).join('')}</div>`;
}
const linjeSum=K=>{const t=koTempo(),m=add(K.map(x=>lengdeFor(x)?Math.max(0,igjenFor(x)):0)),u=K.filter(x=>!lengdeFor(x)).length;return[m>=1?`${tt(m<60?m:Math.round(m/60)*60)} left in all`:'',t?`at ${tt(Math.max(1,t*7>=60?Math.round(t*7/60)*60:t*7))} a week, like the last ${age()<27?fl(age()+1,'day'):'4 weeks'}`:'',u?`${fl(u,'game')} without a length`:''].filter(Boolean).join(', ').replace(/^a/,'A')};

/* «Your queue in 2026», lukket nederst. store.koaar føres av logg.js. */
// Året vises til det neste har fire uker. Det som lå i køen da MAYA begynte å føre den, har ingen dag.
function koAaret(){
  const S=skjulteNavn(),L=(store.koaar||[]).filter(([n])=>!S.size||!navnene(medNavn(n)).some(k=>S.has(k))).map(([n,a,b])=>({n,a,b})),D=L.flatMap(r=>[r.a,r.b]).filter(Boolean).sort(),nå=new Date,forste=[D[0],key(nå)].filter(Boolean).sort()[0];if(!L.length)return null;
  const y=nå.getFullYear()-(until(nå.getFullYear()+'-01-29')>0&&forste<nå.getFullYear()+'-01-01'?1:0),fra=[forste,y+'-01-01'].sort()[1],til=y===nå.getFullYear()?key(nå):y+'-12-31',iK=k=>L.filter(r=>(!r.a||r.a<=k)&&(!r.b||r.b>k)).length;
  const dager=until(til)-until(fra),P=[];for(let i=0;i<=dager;i++){const k=pluss(fra,i);P.push([k,iK(k)])}
  const iÅr=k=>k&&k>=fra&&k<=til,UT=L.filter(r=>iÅr(r.b)),F=synligFerdig();
  for(const r of UT){const N=navnene(medNavn(r.n));r.ferdig=F.some(f=>N.includes(likt(f.n))&&Math.abs(until(f.d)-until(r.b))<=1)}
  const start=r=>{const x=medNavn(r.n);return x.m&&maalteOkter().filter(s=>s.n===x.m&&key(s.s)>=r.a).sort((a,b)=>a.s-b.s)[0]},V=L.filter(r=>r.a).map(r=>{const s=start(r);return s&&iÅr(key(s.s))?{n:r.n,d:until(key(s.s))-until(r.a)}:null}).filter(v=>v&&v.d>=1).sort((a,b)=>b.d-a.d).slice(0,3);
  const ferdig=UT.filter(r=>r.ferdig).length;
  return{y,fra,til,P,inn:L.filter(r=>iÅr(r.a)).length,ferdig,ut:UT.length-ferdig,V,L};
}
function koAarFelt(){
  const A=koAaret();if(!A)return'';const{P}=A,nå=P.at(-1)[1],topp=Math.max(...P.map(p=>p[1])),tk=P.find(p=>p[1]===topp)[0],mnd=k=>fmt(from(k),{day:'numeric',month:'long'});
  const hode=`<button class="kni ksaa" data-do="koaar" aria-expanded="${koaarApen}">Your queue in ${A.y} <span class="m">Since ${mnd(A.fra)}</span>${ic('chevron-down')}</button>`;if(!koaarApen)return`<section class="kasek">${hode}</section>`;
  const x=i=>P.length>1?i/(P.length-1)*100:0,Y=v=>94-v/Math.max(1,topp)*82,sti=P.map((p,i)=>`${i?`H${x(i)}V`:`M0 `}${Y(p[1])}`).join(''),hend=k=>[...A.L.filter(r=>r.a===k).map(r=>[r.n,'Added']),...A.L.filter(r=>r.b===k).map(r=>[r.n,r.ferdig?'Finished':'Taken out'])];
  const graf=P.length<8?`<p class="m">${fl(nå,'game')} now. The graph shows when there is a week of days.</p>`:`<div class="aak kaag"><p class="m">Games in your queue, day by day</p><div><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="${sti}V100H0Z" class="f"/><path d="${sti}" class="l"/></svg>${P.map((p,i)=>i%Math.ceil(P.length/60)&&!hend(p[0]).length?'':`<i tabindex="0" style="left:${x(i)}%;--h:${Y(p[1])}%" data-tip="${esc([`${mnd(p[0])}\t${fl(p[1],'game')}`,...hend(p[0]).slice(0,4).map(([n,t])=>`${medNavn(n).n}\t${t}`)].join('\n'))}"></i>`).join('')}</div><div class="kaad m" aria-hidden="true"><span>${mnd(A.fra)}</span><span>${A.til===key(Date.now())?'Today':mnd(A.til)}</span></div></div>`;
  return`<section class="kasek">${hode}<p class="m">${fl(nå,'game')} ${A.y===new Date().getFullYear()?'now':'at the end'}${topp>nå?`, ${topp} at the most on ${mnd(tk)}`:''}</p>${graf}<div class="kaat">${[['Added',A.inn],['Finished',A.ferdig],['Taken out',A.ut]].map(([t,v])=>`<div><span class="m">${t}</span><b>${fl(v,'game')}</b></div>`).join('')}</div>${A.V.length?`<h3 class="kov">Waited longest before you started</h3><div class="kaav">${A.V.map(v=>{const x=medNavn(v.n);VIST.set(x.id,x);return`<div data-spill="${esc(x.id)}">${spillPynt(x)}<span><b class="el">${tilSpill(sideFor(x),esc(visX(x)))}</b><span class="m">${v.d>=60?fl(Math.round(v.d/30.4),'month'):fl(v.d,'day')}</span></span></div>`}).join('')}</div>`:''}</section>`;
}
const LINJEDO={koaar:()=>{koaarApen=!koaarApen;draw()},planlengde:t=>{const[y,m,n]=t.split('-').map(Number),x=medNavn(store.plan?.[y]?.[m]||'');undone=planSettLengde(y,m,n);if($('dlg').open)$('dlg').close();save();draw();say(`${visX(x)} is planned for ${n===1?'1 month':n+' months'}.`,true)}};
