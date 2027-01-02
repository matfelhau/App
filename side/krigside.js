/* War. Spillene beholder fargen sin gjennom hele måneden. Aldri vis navn fra en skjult plass. */
try{if(localStorage.getItem('altmulig-fane')==='krig')fane='krig'}catch{}
const krigKrone='<svg class="two" aria-label="Leader" viewBox="0 0 24 24" fill="currentColor"><path d="M2 5l6 5 4-8 4 8 6-5-3 12H5zm3 14h14v2H5z"/></svg>';
const krigPalett=['#f3b703','#2974dc','#8953d7','#12af96','#f16636','#df5392','#49b9dc','#b1be27','#bb4a46','#8b6f5a','#459e63','#4d76a4'];
let krigUtsnitt={k:1,x:0,y:0},krigVis,krigFilm,krigBredde,krigDato='',krigAapen=false,krigAlle=false,krigGml='',krigFyller=0;
// Krigene fra i fjor regnes i ro, én måned om gangen.
function krigFyll(){if(krigFyller||!loaded||demo||!store.krig||store.krig.fylt||playing()||document.hidden)return;krigFyller=setTimeout(()=>{krigFyller=0;if(!loaded||demo||playing())return;if(krig.fyll())krigFyll();else if(page==='challenges'&&fane==='krig'&&!krigFilm)draw()},120)}
const krigStopp=()=>{clearInterval(krigFilm);krigFilm=null},krigFri=()=>!roBorte()&&(demo||!playing());
function krigVakt(m){
  if(!loaded||demo||m.k!=='t')return;
  if(playing()){krigAapen=true;krigStopp();return}
  if(krigAapen&&aapentSpill())return;
  const k=key(Date.now());
  if(krigAapen||krigDato!==k){krigSjekk();krigDato=k;krigAapen=false}
  krigFyll();
}
// Spillene som har minst en time til nå, er de som er med når neste måned begynner.
function krigKlare(){
  const sum=new Map,skj=skjulteNavn();
  for(const k of maalteDager()){const d=store.days[k];for(const n in d.a||{})sum.set(n,(sum.get(n)||0)+d.a[n])}
  return[...sum].filter(([n,m])=>m>=60&&catOf(n)==='Spill'&&!skj.has(likt(n))&&!skj.has(likt(navnEkte(n)))).length;
}
// Mens et spill er foran, står krigen slik den var sist.
const krigLaast=()=>!demo&&!!playing(),krigNaa=()=>krigSjekk()||(playing()?krig.forrige():null);
// Er klokka stilt tilbake, venter krigen på dagen den var kommet til.
const krigVenter=r=>!r&&!!store.krig?.navn,krigTittel=r=>krigVenter(r)?'The war is waiting':'No war yet';
function krigTom(r){
  if(krigVenter(r))return playing()?'It goes on when you close the game.':'It goes on when the date on your PC catches up.';
  if(!r)return'The island will be ready when you close the game.';
  const k=krigKlare(),naar=fmt(new Date(+r.m.slice(0,4),+r.m.slice(5),1),{day:'numeric',month:'long'});
  return k<8?`War needs eight games with at least an hour played. ${k?`You have ${k} so far.`:''}`.trim():`The next war starts ${naar}, with ${Math.min(k,40)} games.`;
}
function krigRad(){
  const r=krigNaa();
  if(!r?.navn)return{tt:krigTittel(r),tom:krigTom(r)};
  const K=r.land.filter((v,j)=>v&&r.navn[j]).length,n=r.navn[r.vinner];
  return{stort:krigNavn(n),under:fl(K,'game')+' left',graf:ufStreng(krig.visDager(r).map(d=>krig.tell(d.E,r.navn.length)[r.vinner]),''),neste:r.dager.length===lengdeAv(r.m)?'Last day of the war':'End of the month',merke:r.land[r.vinner]+' of '+r.kart.L.length+' tiles'};
}
const lengdeAv=m=>new Date(+m.slice(0,4),+m.slice(5),0).getDate();
const krigMnd=m=>fmt(from(m+'-01'),{month:'long'}),krigDag=(m,i)=>m+'-'+String(i).padStart(2,'0'),krigNavn=n=>n?esc(vis(n)):'Hidden game';
function krigDager(r){
  const K=r.navn.length,siste=Array(K).fill(''),vaaken=Array(K).fill(false),L=krig.visDager(r),tatt=r.navn.map(()=>[]);
  for(const k of Object.keys(store.days))if(k<r.m+'-01')r.navn.forEach((n,j)=>{if(n&&store.days[k].a?.[n]>0&&k>siste[j])siste[j]=k});
  return L.map((d,i)=>{
    const k=krigDag(r.m,i),spilt=store.days[k]?.a;
    r.navn.forEach((n,j)=>{if(n&&spilt?.[n]>0)siste[j]=k;if(n&&spilt?.[n]>=10)vaaken[j]=true}); // Ti minutter er grensen for soldater, ikke for å ha spilt.
    for(const [a,b]of d.tatt)if(r.navn[b])tatt[a].push(b);
    const sterk=vaaken.slice();
    return{...d,i,land:krig.tell(d.E,K),siste:[...siste],tatt:tatt.map(v=>v.slice()),sterk,F:r.navn.map((n,j)=>!n?'#989da7':sterk[j]?krigPalett[j%12]:`hsl(${j*137.5},20%,60%)`)};
  });
}
// i er ruta. Har den skiftet eier denne måneden, står det hvem den ble tatt fra, dagen, og hvor lenge du spilte da.
function krigTips(j,i){
  const {r,d,L}=krigVis;let k=d.i;while(k>0&&L[k-1].E[i]===j)k--;
  const fra=k>0&&r.navn[L[k-1].E[i]],dag=krigDag(r.m,k);
  return `<b>${krigNavn(r.navn[j])}</b><p>Land <b>${d.land[j]}</b></p><p>Last played <b>${krigSist(d,j)}</b></p>`+(k>0?`<p class="twfra">${fra?ico(fra):skjultIko()}<span>Taken from <b>${krigNavn(fra)}</b></span></p><p>On <b>${fmt(from(dag),{day:'numeric',month:'long'})}</b></p><p>Played that day <b>${dur(store.days[dag]?.a?.[r.navn[j]]||0)}</b></p>`:'');
}
// Kort under tallene, for der er det bare plass til dagen. Den får bruke luften til høyre også.
const krigSist=(d,j,kort)=>d.siste[j]?(kort?'Played ':'')+fmt(from(d.siste[j]),{day:'numeric',month:kort?'short':'long'}):kort?'Not played':'–';
function krigKurve({r,L,maks}){
  // Fyll nedenfra. Alt landet som ennå ikke er i spill ligger grått øverst.
  const y=L.map(()=>100),x=i=>(i-1)*100/(maks-1),N=r.kart.L.length;
  let h=`<rect width="${x(L.length-1)}" height="100" fill="#a5aabc" opacity=".55"/>`;
  r.navn.forEach((n,j)=>{
    if(!n||!L.at(-1).sterk[j])return;
    const bunn=L.slice(1).map((_,k)=>x(k+1)+','+y[k+1]);
    const topp=L.slice(1).map((d,k)=>{if(d.sterk[j])y[k+1]-=100*d.land[j]/N;return x(k+1)+','+y[k+1]});
    h+=`<polygon points="${bunn.concat(topp.reverse()).join(' ')}" fill="${krigPalett[j%12]}"/>`;
  });
  return `<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${h}</svg>`;
}
function krigSide(){
  let r=krigNaa();const hist=r?.hist||[],gml=krigGml&&hist.find(x=>x.m===krigGml);if(!gml)krigGml='';
  if(gml)r=krigVis?.r.over&&krigVis.r.m===gml.m&&krigVis.gml===gml.kart+gml.navn?krigVis.r:{...krig.spol(gml),id:gml.kart+gml.navn};
  // Ingenting tegnes mens et spill er foran. Er siden ikke tegnet før, venter den.
  if(krigLaast()&&!(krigVis?.r===r&&krigVis.el))r=null;
  if(!r?.navn){krigVis=null;return '<section>'+tomSide('flag',krigTittel(r),krigTom(r))+'</section>'}
  const før=krigVis;
  if(før?.r!==r){
    krigStopp();krigUtsnitt={k:1,x:0,y:0};
    krigVis={r,L:krigDager(r),maks:lengdeAv(r.m),i:r.dager.length,alle:false,gml:r.id};
  }
  krigVis.hist=hist;
  return '<div class="twside" id="twside">'+krigInnhold()+'</div>';
}
function krigInnhold(){
  const v=krigVis,{r,L,i,maks,alle}=v,d=v.d=L[i],{navn}=r,M=krigMnd(r.m),N=navn.length;
  const A=navn.map((_,j)=>j).filter(j=>navn[j]&&d.land[j]).sort((a,b)=>d.land[b]-d.land[a]||(b===r.vinner?1:a===r.vinner?-1:a-b));
  // Den siste dagen teller til midnatt. Vinneren står derfor på første dag i måneden etter.
  const forrige=r.hist.at(-1),vant=i===1&&forrige?.m===key(new Date(+r.m.slice(0,4),+r.m.slice(5)-1,0)).slice(0,7)&&forrige||r.over&&i===L.length-1&&r,seier=vant&&vant.navn[vant.vinner],leder=i===L.length-1?r.vinner:A[0];
  const B=A.map(j=>`<span class="twp ${d.sterk[j]?'':'sov'}" data-land="${j}" style="--f:${d.F[j]};--z:${Math.min(58,32+Math.max(0,d.land[j]-17)*.34)}px">${ico(navn[j])}</span>`).join('');
  const rad=j=>{
    const q=d.land[j]-L[i-1].land[j];
    return `<div style="--f:${d.F[j]}">${ico(navn[j])}<span><b>${d.land[j]}</b>${q?`<em class="${q>0?'tupp':'tned'}">${q>0?'+':'−'}${Math.abs(q)}</em>`:''}<small>${krigNavn(navn[j])}${j===leder&&d.sterk[j]?krigKrone:''}</small>${alle?`<small style="margin-right:-12px" data-tip="Last played ${krigSist(d,j)}">${krigSist(d,j,1)}</small>`:''}</span></div>`;
  };
  const tatt=navn.map((_,j)=>j).filter(j=>navn[j]&&d.tatt[j].length).sort((a,b)=>d.tatt[b].length-d.tatt[a].length).slice(0,5);
  const spist=tatt.map(j=>`<div>${ico(navn[j])}<span class="el">${krigNavn(navn[j])}</span><b>${d.tatt[j].length}</b><span class="twmat">${d.tatt[j].slice(-6).map(k=>`<span data-tip="${krigNavn(navn[k])}" aria-label="${krigNavn(navn[k])}">${ico(navn[k])}</span>`).join('')}</span></div>`).join('');
  // De tolv siste vises først, og alle krigene ligger bak knappen. Året står når det er så lenge siden at navnet på måneden kan bety to.
  const hist=v.hist.slice(krigAlle?0:-12).reverse().map((x,j)=>`<article class="${krigGml===x.m?'valgt':''}"><button class="twa" data-krig="${x.m}" aria-pressed="${krigGml===x.m}" aria-label="${krigMnd(x.m)} ${x.m.slice(0,4)}, won by ${krigNavn(x.navn[x.vinner])}"></button><canvas data-tidligere="${j}" aria-hidden="true"></canvas><div>${x.navn[x.vinner]?ico(x.navn[x.vinner]):''}<span class="el">${krigNavn(x.navn[x.vinner])}<small>${krigMnd(x.m)}${j>10?' '+x.m.slice(0,4):''}<span class="twland">${fl(x.land[x.vinner],'tile')}</span></small></span></div></article>`).join('');
  const dato=i+' '+M,vinner=seier&&medNavn(seier),bilde=vinner&&staaBilde(vinner);if(vinner)VIST.set(vinner.id,vinner);
  return `<div class="twkart"><canvas id="twoy" aria-label="${dato}, ${fl(A.length,'game')} left. ${A.map(j=>krigNavn(navn[j])+': '+d.land[j]).join(', ')}"></canvas>
    <h2 class="bto">${M} war</h2>${B}
    ${seier?`<div class="twv" style="background-color:${krigPalett[vant.vinner%12]}">${bilde?osBilde(vinner):ico(seier)}<div>${krigKrone}<b>${krigNavn(seier)} won ${krigMnd(vant.m)}</b><span>${vant.land[vant.vinner]} of ${fl(add(vant.land),'tile')}</span></div></div>`:`<div class="twn"><b>${A.length}</b><span>of ${N} left${i===maks?', last day':''}</span></div>`}
    <div class="bzo twz"><button class="bt ikon" aria-label="Zoom in" data-zoom="1.35">${ic('plus')}</button><button class="bt ikon" aria-label="Zoom out" data-zoom="0.74074">${ic('minus')}</button></div>
    <div class="twb" hidden></div></div>
    <div class="twt">${A.slice(0,alle?N:5).map(rad).join('')}<button class="bt uten twr" aria-expanded="${alle}">${alle?'Show less':A.length>5?`+${A.length-5} ${A.length===6?'game':'games'}`:'See all'}</button></div>
    <div class="tws"><header><h2>${dato}</h2>${r.over?`<button class="bt" id="twnaa">Back to ${krigMnd(key(Date.now()).slice(0,7))}</button>`:''}<button class="bt" id="twspill" ${r.bare?sperret('Play the month','Only the final map is kept for this month.'):L.length<3?sperret('Play the month','There is only one day so far.'):''}>${ic(krigFilm?'pause':'play')}${krigFilm?'Pause':'Play the month'}</button></header>
    <div class="twg">${krigKurve(v)}<i style="left:${(i-1)*100/(maks-1)}%"></i><input aria-label="Day of the month" aria-valuetext="${dato}" type="range" min="1" max="${maks}" value="${i}"></div>
    <div class="twd"><span>1</span><span>8</span><span>16</span><span>24</span><span>${maks}</span></div></div>
    <div class="twh"><section><h2>Past wars</h2>${hist?`<div class="twf">${hist}</div>${v.hist.length>12?`<button class="bt" id="twalle" aria-expanded="${krigAlle}">${krigAlle?'Show fewer':`Show all ${v.hist.length}`}</button>`:''}`:'<span class="m">Your first winner will appear here next month.</span>'}</section><section><h2>Eaten</h2><div class="twk">${spist||'<span class="m">No games eaten yet.</span>'}</div></section></div>`;
}
// Kartene fra tidligere kriger endrer seg ikke, og hvert tar rundt 15 ms. De ferdige settes inn igjen når siden tegnes på nytt.
const krigGamle=new Map;
// Øya tegnes bare når dagen, størrelsen eller skjermen er en annen enn den som står der.
const krigBilde=c=>[krigVis.d,c.clientWidth,c.clientHeight,devicePixelRatio];
// De små kartene endrer seg ikke, så de tegnes én gang i hver størrelse.
function krigTegn(){
  const c=$('twoy');if(!c||!krigVis||!krigFri())return;
  const {r,d}=krigVis;
  krigKart(c,r,d,d.F);c.vist=krigBilde(c);
  for(const e of document.querySelectorAll('.twf canvas')){
    if(e.dataset.bredde==e.parentElement.clientWidth)continue;
    const x=krigVis.hist.at(-1-e.dataset.tidligere),K=x.navn.length,nk=[x.fro,x.kart,x.navn.map(n=>n?1:0).join(''),e.parentElement.clientWidth].join('|'),g=krigGamle.get(x.m);
    if(g?.nk===nk){g.c.dataset.tidligere=e.dataset.tidligere;if(g.c!==e)e.replaceWith(g.c);continue}
    krigKart(e,{kart:krig.oy(x.fro,K)},krig.les(x.kart,K),x.navn.map((n,j)=>n?krigPalett[j%12]:'#989da7'),true);
    e.dataset.bredde=e.parentElement.clientWidth;krigGamle.set(x.m,{nk,c:e});
  }
}
// Radene under kartet er én eller to linjer høye etter hvor lange navnene er. Mens du blar i dagene, har de høyden til dagen som trenger mest, så linjen du drar i ikke flytter seg.
function krigHold(el,ny){
  const v=krigVis,t=el.querySelector('.twt'),h=el.querySelector('.twh'),id=el.clientWidth+'|'+v.alle+'|'+krigAlle;
  const y=ny&&el.querySelector('.tws').getBoundingClientRect().top;
  if(v.hold?.id!==id){
    v.hold=null;t.style.minHeight=h.style.minHeight='';if(!ny)return;
    // Alle dagene legges usynlig oppå siden og måles én gang.
    const m=document.createElement('div'),i=v.i;m.inert=true;m.style.cssText='position:absolute;visibility:hidden;inset:0 0 auto;height:0;overflow:hidden';
    let s='';for(v.i=1;v.i<v.L.length;v.i++){const q=krigInnhold(),a=q.indexOf('<div class="twt">');s+=q.slice(a,q.indexOf('<div class="tws">',a));if(v.i===v.L.length-1)s+=q.slice(q.indexOf('<div class="twh">'))}m.innerHTML=s;
    v.i=i;v.d=v.L[i];el.append(m);const maks=s=>Math.max(...glAlle(':scope>'+s,m).map(e=>e.offsetHeight));v.hold={id,t:maks('.twt'),h:h.offsetHeight+Math.max(0,m.querySelector('.twk').offsetHeight-h.querySelector('.twk').offsetHeight)};m.remove();
  }
  t.style.minHeight=v.hold.t+'px';h.style.minHeight=v.hold.h+'px';
  if(ny){const d=el.querySelector('.tws').getBoundingClientRect().top-y;if(Math.abs(d)>=1)faRuller().scrollBy({top:d,behavior:'instant'})}
}
// Bare delen som endrer seg byttes, så øya står i ro.
function krigDel(s){
  const ny=document.createElement('template'),el=$('twside');ny.innerHTML=krigInnhold();
  el.querySelector(s).replaceWith(ny.content.querySelector(s));settBilder(el);krigKnapper(el);krigHold(el);krigTegn();
}
function krigOppdater(fokus){
  const el=$('twside');if(!el||!krigFri()||!krigVis)return krigStopp();
  // Behold skyveknappen mens den dras, og behold de ferdige kartene.
  krigHold(el,true);const ny=document.createElement('template');ny.innerHTML=krigInnhold();
  for(const s of ['.twkart','.twt','.tws header','.twg i','.twk'])el.querySelector(s).replaceWith(ny.content.querySelector(s));
  const input=el.querySelector('input');input.value=krigVis.i;input.setAttribute('aria-valuetext',el.querySelector('header h2').textContent);
  krigHold(el,true);settBilder(el);krigKnapper(el);krigTegn();if(fokus)el.querySelector(fokus)?.focus({preventScroll:true});
}
function krigKnapper(el){
  const v=krigVis;
  el.querySelector('.twr').onclick=()=>{if(!krigFri())return;ufFold('.twt',0,()=>{v.alle=!v.alle;krigDel('.twt')},g=>[...g.children].slice(6,-1));el.querySelector('.twr').focus({preventScroll:true})};
  el.querySelector('input').oninput=e=>{krigStopp();v.i=Math.min(+e.target.value,v.L.length-1);krigOppdater()};
  const bytt=m=>{if(krigLaast())return;krigGml=m;draw();document.querySelector('.twkart')?.scrollIntoView({block:'center'});$(m?'twnaa':'twspill')?.focus({preventScroll:true})};
  for(const e of el.querySelectorAll('[data-krig]'))e.onclick=()=>bytt(krigGml===e.dataset.krig?'':e.dataset.krig);
  const hjem=$('twnaa');if(hjem)hjem.onclick=()=>bytt('');
  const alle=$('twalle');if(alle)alle.onclick=()=>{if(krigLaast())return;ufFold('.twf',12,()=>{krigAlle=!krigAlle;krigDel('.twh>section')});$('twalle')?.focus({preventScroll:true})};
  $('twspill').onclick=()=>{
    if(v.L.length<3||v.r.bare)return;
    if(krigFilm)krigStopp();
    else{
      if(v.i===v.L.length-1)v.i=1;
      if(v.i<v.L.length-1)krigFilm=setInterval(()=>{
        if(!$("twside")||!krigFri())return krigStopp();
        v.i++;if(v.i>=v.L.length-1)krigStopp();
        krigOppdater(document.activeElement===$('twspill')?'#twspill':'');
      },650);
    }
    krigOppdater('#twspill');
  };
}
function krigEtter(){
  const el=$('twside');
  krigBredde?.disconnect();
  if(!el||!krigVis){krigStopp();krigLag=krigStaar=null;if(krigVis)krigVis.hold=null;return}
  // Siden slik den sto, med kartene, til spillet er lukket.
  if(krigLaast()){krigStopp();if(krigVis.el&&krigVis.el!==el)el.replaceWith(krigVis.el);return}
  krigVis.el=el;krigKnapper(el);krigHold(el);
  let w;krigBredde=new ResizeObserver(()=>{
    if(w===el.clientWidth)return;w=el.clientWidth;krigHold(el);
    const c=$('twoy');if(!c?.vist||krigBilde(c).some((x,i)=>x!==c.vist[i]))krigTegn();
  });krigBredde.observe(el);
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)krigStopp();else if($('twoy'))krigOppdater()});
