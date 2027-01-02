/* Coming up: det du når snart hvis du spiller som nå. Settes inn foran start.js av build.py. */
let milV='5';
const MILDAGER=[7,14,30,50,100,150,200,250,300,365,500,730,1000],MILTIMER=[25,350,500,750,1000,1500,2000,3000,5000];
// Datoen du er framme med m minutter igjen av et spill, med farten de siste fire ukene.
const milDato=(n,m)=>{const f=jFart(n);return f>=1&&milNylig(n)?jFramme(Math.ceil(m/f*7),[]):''};
// Er det ikke spilt på to uker, finnes det ingen dato.
const milNylig=n=>{for(let k=0;k<14;k++)if(mins(k,n?'a:'+n:'c:Spill')>=1)return true;return false};
// Neste ramme på årets kort, eller på den du følger. Rekkes den ikke i år med farten nå, begynner kortet for neste år på null, og det er bronse der som kommer først.
function nesteRamme(x){
  const j=jFolger(x.n);if(j){const t=jTall(j);if(!t.nådd&&!t.over)return{r:t.r,m:t.x.m,dato:milNylig(x.n)?t.framme:'',ny:t.start?t.x.serie:'',jakt:true}}
  const r=over(x.m),f=jFart(x.n),går=f>=1&&milNylig(x.n),d=r&&går?jFramme(Math.ceil((r[1]*60-Math.round(x.m))/f*7),[]):'';if(r&&(!går||d.startsWith(iAar())))return{r,m:x.m,dato:d,ny:''};
  if(!går)return null;const b=RANG.at(-1),y=String(+iAar()+1);return{r:b,m:0,dato:jFramme(Math.ceil(b[1]*60/f*7),[],until(y+'-01-01')-1),ny:y};
}
// Spill du følger som har en dag og ikke er ute ennå. Datoen er den som er meldt, og følger ikke farten din.
const milSlipp=()=>kalSlipp().filter(x=>x.d.length===10&&until(x.d)>=0&&until(x.d)<=1100).map(x=>({id:'s'+x.id,slipp:true,n:x.n,T:`${x.n} comes out`,kort:'Comes out',hva:x.n,s:until(x.d)?slippUnder(x)+'.':'It is out today.',igjen:'',p:0,dato:x.d,dager:until(x.d)}));
function milepaeler(){
  const L=milSlipp(),S=samling(),ÅR=new Map(aarets().map(x=>[x.n,x])),d=Math.min(28,age()+1);if(d<14)return L.length?L.sort((a,b)=>a.dager-b.dager):null;const legg=(o)=>L.push({...o,dager:o.dato?until(o.dato):null});
  // Alle spillene til sammen, til neste hele hundre timer.
  const sum=add(S.map(x=>x.m)),spd=span(d-1,0,'c:Spill')/d,mål=rundeTimer(Math.round(sum)/60)*60;
  if(sum>=60)legg({id:'alt',i:'clock',h:'bl',T:`${nf(mål/60)} hours of games`,kort:`${nf(mål/60)} hours`,hva:'All games',igjen:dur(mål-Math.round(sum)),p:sum/mål*100,dato:spd>=1&&milNylig('')?jFramme(Math.ceil((mål-sum)/spd),[]):''});
  // Dager på rad. Datoen er sikker så lenge du spiller hver dag.
  const[st,best]=streak();if(st>=3){const base=mins(0,'c:Spill')>=1?0:-1,til=n=>key(dayAt(-(n-st)-base-0)),n=MILDAGER.find(x=>x>st);if(n&&n!==best+1)legg({id:'rad',i:'flame',h:'or',T:`${n} days in a row`,kort:`${n} days in a row`,hva:'Day streak',s:`You are on ${st}, and it counts as long as you play every day.`,igjen:fl(n-st,'day'),p:st/n*100,dato:til(n)});if(best>st)legg({id:'rekord',i:'flame',h:'or',T:'Longest day streak ever',kort:'Longest streak ever',hva:`${best+1} days in a row`,s:`Your record is ${best} days, you are on ${st}.`,igjen:fl(best+1-st,'day'),p:st/(best+1)*100,dato:til(best+1)})}
  for(const x of S){
    const q=x.m>=60?nesteRamme(ÅR.get(x.n)):null,r=over(x.m),dg=Math.max(0,x.dg),nd=[50,100,200,300,400,500,750,1000].find(v=>v>dg);let k=0;for(let i=0;i<d;i++)if(mins(i,'a:'+x.n)>=1)k++;
    if(q){const v=dur(q.r[1]*60-Math.round(q.m)),navn=q.r[0].toLowerCase()+(q.ny?` in ${q.ny}`:'');legg({id:'r'+x.n,n:x.n,ramme:q.ny?null:q.r,T:`${vis(x.n)} ${q.ny?'reaches':'in'} ${navn}`,kort:q.ny?`${q.r[0]} in ${q.ny}`:`In ${navn}`,hva:vis(x.n),s:q.ny?jNytt(q.ny):`${v} left on the card.`,igjen:v,p:q.m/(q.r[1]*60)*100,dato:q.dato})}
    if(!r){const t=MILTIMER.find(t=>t*60>x.m);if(t)legg({id:'t'+x.n,n:x.n,T:`${vis(x.n)}, ${nf(t)} hours`,kort:`${nf(t)} hours`,hva:vis(x.n),s:`You are at ${nf(Math.floor(x.m/60))} hours.`,igjen:dur(t*60-Math.round(x.m)),p:x.m/(t*60)*100,dato:milDato(x.n,t*60-Math.round(x.m))})}
    if(nd&&dg>=20)legg({id:'d'+x.n,n:x.n,T:`${nd} days with ${vis(x.n)}`,kort:`${nd} days played`,hva:vis(x.n),s:`You have played it on ${dg} days.`,igjen:fl(nd-dg,'day'),p:dg/nd*100,dato:k&&milNylig(x.n)?jFramme(Math.ceil((nd-dg)/(k/d)),[]):''});
  }
  return L.filter(x=>x.dager===null||x.dager>=0&&x.dager<=1100).sort((a,b)=>(a.dager??1e6)-(b.dager??1e6)||b.p-a.p);
}
// Et spill du følger, vises med bildet sitt. Er det på vei for første gang, er ruta tom så lenge. Finnes det ikke, vises ikonet.
function milBilde(n){const f=(store.slipp||[]).find(x=>likt(x.n)===likt(n)),y=f&&slippSpill(f);if(y&&!spillBilde(y)&&BVENT.has('vare:'+y.sa))return'<span class="vik milb"></span>';if(!y||!spillBilde(y))return spillIko(medNavn(n));VIST.set(y.id,y);return`<span class="vik milb" data-pic="${esc(y.id)}"></span>`}
const milIko=x=>x.slipp?milBilde(x.n):x.n?ico(x.n):`<i class="vik ${x.h}">${ic(x.i)}</i>`,milNår=x=>x.dager===0?'Today':x.dager===1?'Tomorrow':(x.slipp||x.id==='rad'||x.id==='rekord'?'':'Around ')+jDag(x.dato);
// Tidslinjen. Kortene ligger annenhver gang over og under, og det som ikke får plass, står i listen.
function milLinje(L,dager){
  const w=Math.max(300,($('main').clientWidth||900)-60),B=208,slutt=[-99,-99],vis=[],x0=d=>d/dager*w;let side=0;
  for(const m of L){const x=x0(m.dager),v=Math.max(0,Math.min(w-B,x-26));let s=side;if(v<slutt[s]+8)s=1-s;if(v<slutt[s]+8||vis.length>7)continue;slutt[s]=v+B;vis.push({m,x,v,s});side=1-s}
  const S=dager>60?Array.from({length:12},(_,i)=>{const n=new Date,d=new Date(n.getFullYear(),n.getMonth()+i+1,1);return[-Math.round((dayAt(0)-d)/864e5),fmt(d,{month:'short'})]}):[1,2,3,4,5].map(u=>[u*7,fmt(dayAt(-u*7),SH)]);
  return[vis.map(v=>v.m),`<div class="mil"><u></u><s style="left:0">Today</s>${S.filter(([d])=>d>dager*.06&&d<=dager*.97).map(([d,t])=>`<s style="left:${d/dager*100}%">${t}</s>`).join('')}${vis.map(({m,x,v,s})=>`<i class="mlp" style="left:${x/w*100}%"></i><i class="mls ${s?'u':''}" style="left:${x/w*100}%"></i><div class="mlk ${s?'u':''}" style="left:${v/w*100}%">${milIko(m)}<div><b class="el">${esc(m.kort)}</b><span class="m"><i class="el">${esc(m.hva)}</i><s>, ${m.dager?fmt(from(m.dato),SH):'today'}</s></span></div></div>`).join('')}</div>`];
}
// Er det neste en ramme, vises kortet slik det blir, foran det du har nå. Teksten ved siden av sier det samme, så kortene leses ikke opp. Kortene tegnes som alle andre kort (samlekort.js).
function milKortvei(f){
  const x=f.ramme&&aarets().find(x=>x.n===f.n);if(!x||f.ramme[1]*60<=x.m)return'';const{ramme,...nå}=x;
  return`<div class="mlkk" aria-hidden="true">${kort(nå,false,'M0')}${kort({...nå,m:f.ramme[1]*60},false,'M1')}</div>`;
}
function snartSide(){
  const L=milepaeler(),i=new Date,år=i.getFullYear()+(i.getMonth()===11?1:0),knapper=`<div class="ss" role="group" aria-label="Show">${[['5','Next 5 weeks'],['a',år]].map(([k,t])=>`<button data-do="milv" data-id="${k}" aria-pressed="${milV===k}">${t}</button>`).join('')}</div>`,topp=['Cards',''];
  if(!L||!L.length)return[...topp,kortVelger('snart'),`<section>${tomSide('calendar','Nothing to show yet',L?'Play a few games, and this page shows what you reach next.':'MAYA needs two weeks of numbers to see how much you play.')}</section>`];
  const dager=milV==='5'?35:until(`${år}-12-31`),D=L.filter(x=>x.dager!==null),inn=D.filter(x=>x.dager<=dager),f=D[0],[vist,linje]=milLinje(inn,dager),bred=($('main').clientWidth||900)>=720,rest=L.filter(x=>!(bred&&vist.includes(x))&&x!==f);
  return[...topp,kortVelger('snart')+knapper,(f?`<section class="mlf"><div><span>${milNår(f)}</span><h2>${f.slipp?tilSpill(f.n,esc(f.T)):esc(f.T)}</h2>${f.slipp&&!f.dager?'':`<p class="m">${esc(f.s)}</p>`}</div>${milKortvei(f)||milIko(f)}</section>`:'')+
    (bred&&inn.length?`<section>${hdr(milV==='5'?'The next 5 weeks':`Until the end of ${år}`,'')}${linje}</section>`:'')+
    (rest.length?`<section>${hdr(rest.some(x=>x.dager!==null&&x.dager<=dager)?'More coming up':'Further ahead')}${rest.slice(0,milV==='5'?8:20).map(x=>`<div class="mlr">${milIko(x)}<div><b class="el">${x.slipp?tilSpill(x.n,esc(x.T)):esc(x.T)}</b><span class="m">${x.slipp?'You follow this game':esc(x.igjen)+' left'}</span></div>${x.slipp?'<i></i>':bar(x.p)}<b>${x.dato?milNår(x):'<span class="m">Not played lately</span>'}</b></div>`).join('')}</section>`:'')];
}
/* Bytter du mellom fem uker og hele året, zoomer tidslinjen (Mathias valgte A 2.1.2027, an-snart). */
// Merkene måles der de er på skjermen, så et nytt trykk midt i går videre derfra. Et kort som finnes i begge, viser hvor mye linjen har krympet. Ellers sier dagene det.
const milKort=e=>e.querySelector('b').textContent+'|'+e.querySelector('.m').textContent,milPkt=(e,o)=>{const r=e.getBoundingClientRect();return(r.left+(e.matches('s')?0:r.width/2)-o.left)/o.width*100},milDel=m=>glAlle(':scope>:not(u):not(.milut)',m);
function snartFor(){
  if(page!=='snart')return null;const m=document.querySelector('.mil'),R=glAlle('.mlr'),d=document.querySelector('[data-do=milv][aria-pressed=true]')?.dataset.id;if(!d)return null;const o=m?.getBoundingClientRect();
  const E=m?[m,...milDel(m),...R]:R;return{m,d,E,G:E.map(glGaar),ut:m?glAlle('.milut',m):[],rader:glKart(R.map(e=>[e.querySelector('b').textContent,e.getBoundingClientRect()])),
    D:m?milDel(m).map(e=>{const kort=e.matches('.mlk'),p=kort?e.previousElementSibling.previousElementSibling:e;return{e,kort,tekst:kort?milKort(e):'',l:parseFloat(p.style.left),x:milPkt(p,o),r:e.getBoundingClientRect(),o:getComputedStyle(e).opacity}}):[]};
}
function snartGli(F){
  const valgt=F&&document.querySelector('[data-do=milv][aria-pressed=true]')?.dataset.id;if(!valgt)return;const m=document.querySelector('.mil'),R=glAlle('.mlr');
  if(valgt===F.d){ // Den samme visningen tegnet på nytt: alt går videre, også det som er på vei ut.
    const E=m?[m,...milDel(m),...R]:R;if(E[0]===F.E[0])return;if(E.length===F.E.length)E.forEach((e,i)=>glVidere(e,F.G[i]));if(m&&F.ut.length)m.append(...F.ut);return}
  const T={duration:440,easing:GLSTOR},h=innerHeight/2,L=[];
  for(const e of R){const f=F.rader.get(e.querySelector('b').textContent),r=e.getBoundingClientRect();if(f===null||!glSynlig(r)&&!(f&&glSynlig(f)))continue;
    if(!f)L.push([e,[{opacity:0},{opacity:0,offset:.3},{opacity:1}],{duration:440}]);else if(Math.abs(f.top-r.top)>1){const z={background:'var(--card)',position:'relative',zIndex:1};L.push([e,[{translate:`0 ${Math.max(-h,Math.min(h,f.top-r.top))}px`,...z},{translate:'0 0',...z}],T])}}
  if(m&&F.m){
    const o=m.getBoundingClientRect(),w=o.width/100,K=new Map(F.D.filter(x=>x.kort).map(x=>[x.tekst,x])),N=milDel(m).map(e=>{const kort=e.matches('.mlk'),p=kort?e.previousElementSibling.previousElementSibling:e;return{e,kort,l:parseFloat(p.style.left),f:kort&&K.get(milKort(e))}});
    const dager=v=>v==='5'?35:until(`${new Date().getFullYear()+(new Date().getMonth()===11?1:0)}-12-31`),felles=N.filter(x=>x.f?.x>1).at(-1),k=felles?felles.l/felles.f.x:dager(F.d)/dager(valgt),har=new Set(N.filter(x=>x.f).map(x=>x.f));
    // Kortene som er i begge, glir. Streker og prikker begynner der de sto i den gamle målestokken, og resten kommer inn utenfra.
    for(const{e,kort,l,f}of N){if(e.matches('s')&&!l)continue;if(f){const r=e.getBoundingClientRect();L.push([e,[{translate:f.r.left+f.r.width/2-r.left-r.width/2+'px 0',opacity:f.o},{translate:'0 0',opacity:1}],T]);continue}
      const x=(l/k-l)*w,der=!kort&&!e.matches('s')&&l/k<=100?1:0;L.push([e,[{translate:x+'px 0',opacity:der},{opacity:der,offset:.35},{translate:'0 0',opacity:1}],T])}
    for(const x of F.D){if(har.has(x)||!x.kort&&!x.e.matches('s')||x.e.matches('s')&&!x.l)continue;const e=x.e.cloneNode(true),fra=(x.x-x.l)*w;e.classList.add('milut');e.inert=true;e.setAttribute('aria-hidden','true');for(const q of[e,...e.querySelectorAll('[data-do]')])q.removeAttribute('data-do');
      m.append(e);glSpill(e,[{translate:fra+'px 0',opacity:x.o},{opacity:0,offset:.5},{translate:(x.x*k-x.l)*w+'px 0',opacity:0}],{...T,fill:'forwards'}).finished.finally(()=>e.remove())}
    // Det som er på vei inn eller ut, skal ikke gi siden et rullefelt.
    const klipp={overflow:'clip',overflowClipMargin:'60px'};L.push([m,[klipp,klipp],T]);
  }
  for(const[e,K,t]of L)glSpill(e,K,t);
}
const MILDO={milv:k=>{milV=k;draw()}};
