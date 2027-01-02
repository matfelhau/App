/* Arcade (het Challenges til 0.96.0, og adressen er fortsatt #challenges): siden som viser alle utfordringene, fanene og rekkefølgen deres, og reglene bak spørsmålstegnet. Settes inn foran start.js av build.py. */
// store.utf={r: rekkefølgen, av: de som er skjult, v: 1 når den er lagret etter at Fantasy ble lagt bort}. Den samme rekkefølgen gjelder fanene, siden All og menyen. En skjult utfordring regnes videre.
const UFALLE=['boss','norge','krig','market','league','fantasy'],UFIKON={boss:'swords',krig:'flag',alt:'layout-grid',norge:'map-pin',market:'trending-up',league:'trophy',fantasy:'users'},UFFARGE={boss:'bl',krig:'bl',norge:'bl',market:'gr',league:'or',fantasy:'li'};
let ufFra='',ufX=null;
// Er vinduet smalt, rulles raden til fanen som er åpen. Ruller du den selv, blir den stående der.
const ufRull=()=>{const f=document.querySelector('.ufr .fnr'),b=f?.querySelector('[aria-pressed=true]');if(!f||f.scrollWidth<=f.clientWidth)return;f.scrollLeft=ufX??Math.max(0,b.parentElement.offsetLeft-f.offsetLeft-50);f.onscroll=()=>{ufX=f.scrollLeft}};
// Fantasy er lagt bort (Mathias, 28.12.2026), til den slås på i Settings. Den regnes videre av utflogg.
function utfOppsett(){const o=store.utf&&typeof store.utf==='object'?store.utf:{},L=x=>[...new Set(Array.isArray(x)?x:[])].filter(k=>UFALLE.includes(k)),r=L(o.r),av=L(o.v?o.av:['fantasy',...(Array.isArray(o.av)?o.av:[])]);return{r:[...r,...UFALLE.filter(k=>!r.includes(k))],av:av.length<UFALLE.length?av:av.slice(1)}}
const utfSkjult=k=>utfOppsett().av.includes(k),utfRekke=()=>{const o=utfOppsett();return o.r.filter(k=>!o.av.includes(k))};
function renskUtf(s){if(s.utf===undefined)return;const o=s.utf;if(!o||typeof o!=='object'||Array.isArray(o)||!Array.isArray(o.r)||!Array.isArray(o.av))delete s.utf}
const ufLagre=o=>{store.utf={...o,v:1};if(loaded)save();if(o.av.includes(fane))fane='alt';draw()};
function ufVis(k){const o=utfOppsett(),av=o.av.includes(k)?o.av.filter(x=>x!==k):[...o.av,k];if(av.length<UFALLE.length)ufLagre({r:o.r,av});else draw()}
function ufFlytt(k,til,etter){if(k===til)return;const o=utfOppsett(),r=o.r.filter(x=>x!==k);r.splice(r.indexOf(til)+(etter?1:0),0,k);if(r.join()!==o.r.join())ufLagre({r,av:o.av})}
// Utfordringene som teller spillet som går akkurat nå. Musa går bare når ingen spill er foran.
function utfTeller(){
  const n=playing()?.n||aapentSpill()?.n,S=new Set;if(!n||skjulteNavn().has(likt(n))||catOf(n)!=='Spill')return S;S.add('market');if(store.krig?.navn?.includes(n))S.add('krig');
  if(store.league?.lag?.includes?.(n))S.add('league');const f=store.fantasy;if(f&&Array.isArray(f.lag)&&f.lag.length&&fFinnes(f.lag,n))S.add('fantasy');return S;
}
const fFinnes=(L,n)=>L.includes(n)||(x=>L.includes(x.n)||L.includes(x.m))(medNavn(n));
// Tiden for spillene i N slettes: navnet går ut av League, Cup og Fantasy, kampene i League med det går ut, og et spill i Finished mister timene. Resultatene til de andre står.
// Spillet kan stå under navnet det har i biblioteket også, så navnene slås opp før tiden er borte, og de samme brukes i kopiene. Boss og War har sine egne (bossSlett og krig.slett).
const utfNavn=N=>new Set(N.flatMap(n=>[likt(n),...navnene(medNavn(n))]));
function utfSlett(s,alle){
  const bort=n=>typeof n==='string'&&!!n&&alle.has(likt(n)),L=x=>Array.isArray(x)?x:[],uten=x=>L(x).filter(n=>!bort(n)),l=s.league,c=s.cup,f=s.fantasy;
  if(Array.isArray(l?.lag)){l.lag=uten(l.lag);for(const n in l.ut||{})if(bort(n))delete l.ut[n];for(const h of L(l.hist)){if(!Array.isArray(h?.L))continue;if(Array.isArray(h.R))h.R=h.R.filter((_,i)=>!bort(h.L[i]));h.L=uten(h.L);if(bort(h.m))h.m=''}}
  if(c&&typeof c==='object'){if(Array.isArray(c.L))c.L=c.L.map(n=>bort(n)?'':n);for(const h of L(c.hist))if(bort(h?.m))h.m=''}
  // Poengene for ukene som er ferdige, står. Var spillet kaptein, er plassen tom, så ingen andre får doblet.
  if(f&&typeof f==='object'){f.lag=uten(f.lag);if(f.lag.length<FEM-1)f.lag=[];f.neste=uten(f.neste);for(const h of L(f.hist))if(Array.isArray(h?.L))h.L=h.L.flatMap((n,i)=>bort(n)?i?[]:['']:[n])}
  // Dagens kamper og Best of seven gjelder to spill. Er det ene borte, er kampen borte.
  for(const k in s.ligpar||{})if(Array.isArray(s.ligpar[k]))s.ligpar[k]=s.ligpar[k].filter(p=>!L(p).some(bort));syvSlett(s,{has:bort});drnSlett(s,{has:bort});
  for(const x of L(s.fullfort))if(bort(x?.n))x.m=null;
}
// Boss, World og War: en samling som vises hel eller kort, folder seg i stedet for å hoppe. n er hvor mange som står igjen når den er kort.
// Uten plassen fra før hopper siden når du står nederst, for den er kort i et øyeblikk mens høyden måles.
const ufFold=(sel,n,gjor,rest=g=>[...g.children].slice(n))=>{
  const m=faRuller(),y=m.scrollTop;gqFold(sel,()=>1,gjor,rest);
  // Det som er på vei bort, stikker ut under samlingen. Det skal ikke holde siden lang til slutten.
  const e=document.querySelector(sel),A=e?.getAnimations().filter(a=>a.id==='glid')||[];
  if(A.length){e.style.overflowY='clip';const ferdig=()=>{e.style.overflowY=''};A.at(-1).finished.then(ferdig,ferdig)}
  m.scrollTop=y;
};
/* ---------- Fanene ---------- */
const UFREGLER={
  krig:['How War works',[['map','Up to 40 games with an hour played before the month, most recent first'],['gamepad-2','Play for 10 minutes in a day to earn soldiers. Playing more than usual helps'],['moon','Countries sleep after four active days away. Their land costs less to take'],['flag','A sleeping capital can fall at six tiles or fewer. Play again to come back'],['trophy','Most land at the end of the month wins. The last to gain land wins a tie']]],
  boss:['How Boss works',[['timer','The battle starts after one hour on the PC this week'],['gamepad-2','Games deal 1 damage per minute, or 20% more on your team'],['file-code','Coding and active AI time deal 0.6 per minute'],['music','Music outside games deals 0.25 per minute'],['swords','Weaknesses double damage, or add 50% after 20:00 for Evening'],['undo-2','The weakness changes at half health. Damage carries over to next week'],['layers','Beat the boss to earn its card']]],
  norge:['How World works',[['footprints','1 m with the mouse is 100 m on the map'],['gamepad-2','Games, coding and AI at your PC add 60 km an hour, up to 6 hours a day'],['map-pin','From Lindesnes to North Cape, then 57,993 km around the world'],['plane','Each flight costs 400 km'],['lock','MAYA saves how far the mouse went, never where']]],
  market:['How Game Market works',[['trending-up','Buy shares in the games and programs you use'],['calendar','A week off costs nothing'],['pause','They stand still on days the PC is off'],['coins','You start with 1,000 coins, and get more when you play'],['layers','What you own pays you every Monday'],['map','A business earns most when you play its game'],['users','Eight others trade by themselves, with the same prices as you'],['timer','You buy and sell at the price right now']]],
  league:['How the league works',[['trophy','Your games compete every week. The one you play most wins'],['versus','Each game is compared with all the others. More time gives 3 points'],['plus','Less than ten minutes apart gives 1 point each'],['calendar','The week ends on Sunday at midnight'],['undo-2','Then the last one leaves, and the one you play most outside comes in']]],
  fantasy:['How Fantasy works',[['users','Pick five games for the week'],['timer','One hour gives 10 points'],['star','The captain counts double'],['calendar','A new team counts from Monday'],['lock','The team locks when you start one of its games']]]};
const ufRegel=k=>{const[t,L]=UFREGLER[k];return`<h6>${t}</h6><ul class="ufg">${L.map(([i,s])=>`<li>${ic(i)}<span>${s}</span></li>`).join('')}</ul>`};
function utfFaner(){
  const T=utfTeller(),L=utfRekke();if(fane!=='alt'&&!L.includes(fane))L.push(fane);
  return`<div class="ufr"><div class="fnr" role="group" aria-label="Arcade">${['alt',...L].map(k=>`<span><button data-do="fane" data-id="${k}" aria-pressed="${fane===k}">${T.has(k)?'<i class="ufp" role="img" aria-label="Counting now"></i>':''}${UTFNAVN[k]}</button></span>`).join('')}</div>${fane!=='alt'?`<button class="ufq" data-do="ufregel" data-id="${fane}" aria-label="How it works" title="How it works">${ic('help')}</button>`:`<span class="ufq" aria-hidden="true"><svg class="i"></svg></span>`}</div>`;
}
/* ---------- Alle på én side ---------- */
const TALLORD=['None','One','Two','Three','Four','Five','Six'];
// Myntene dag for dag, eldst først. Den siste er nå.
function verdiRekke(K,n){const G=[...hrHandler().R.keys()].map(g=>[hrLoper(hrAv(g),eierTall),K.get(g)]),F=hrLoper(store.firma?hrRader(fiRader()):null),B=hrLoper(store.laan?hrRader(bnkRader()):null),H=hrLoper(hrAlt()),P=[];for(let k=n-1;k>=0;k--){const til=+dayAt(k-1);P.push(k?ubrukt(til,F(til),B(til),H(til))+fiVerdi(K,k)-bnkGjeld(til)+G.reduce((s,[e,V])=>s+e(til)*(V?.at(-1-k)??10),0):verdi(K))}return P}
// En endring på under en prosent fyller ikke hele høyden, så «Same as yesterday» ser ikke ut som et fall.
const ufStreng=(P,kl)=>{const lo0=Math.min(...P),hi=Math.max(...P),d=Math.max(hi-lo0,Math.abs(hi)*.01)||1,lo=(lo0+hi-d)/2,Q=P.map((v,i)=>[i/(P.length-1)*100,hi===lo0?60:92-(v-lo)/d*80]);return`<svg class="ufs ${kl}" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path class="fl" d="${curve(Q)}L100 100L0 100Z"/><path class="st" d="${curve(Q)}"/></svg>`};
const TRINN=[1000,1250,1500,2000,2500,3000,4000,5000,7500,10000,15000,20000,30000,50000,75000,100000,150000,200000,300000,500000,750000,1e6,2e6,3e6,5e6,1e7,2e7,5e7,1e8,2e8,5e8,1e9];
// Fem steder på veien: de to siste, der du er, og de to neste. Streken går dit du er kommet, og like langt mellom hvert sted.
function ufVeien(P,km,i){
  const fra=Math.max(0,Math.min(i-2,P.length-5)),Q=P.slice(fra,fra+5),n=Math.max(1,Q.length-1),j=Math.max(0,Q.findLastIndex(q=>q[1]<=km+1e-9)),neste=Q[j+1],del=neste?Math.min(1,(km-Q[j][1])/Math.max(1,neste[1]-Q[j][1])):0;
  return`<div class="ufve"><u style="width:${((j+del)/n*100).toFixed(1)}%"></u>${Q.map(([t,q],k)=>`<span class="${q<=km+1e-9?'vaert':''}" style="left:${k/n*100}%"><i></i><b>${esc(t)}</b></span>`).join('')}</div>`;
}
const UFRAD={
  boss:bossRad,
  krig:krigRad,
  norge(){
    const{V,m}=veVei();if(!V.length||m<=0)return{tt:'Not started yet',tom:'Move the mouse, and the trip starts.',merke:'First stop: '+reise(0).neste,pst:0};
    const r=reise(m),i=r.P.findLastIndex(([,q])=>q<=r.km+1e-9),n=r.P[Math.min(i+1,r.P.length-1)],fra=r.P[Math.max(0,i)],idag=Math.floor(veMeter(key(Date.now()))/10+1e-6);
    return{stort:`${ned0(r.km)} km`,under:idag?`${nf(idag)} km today`:'Not moved yet today',graf:ufVeien(r.P,r.km,i),...(n[1]-r.km<=1e-6?{neste:'Journey complete',pst:100}:{neste:`${esc(n[0])}, ${opp0(n[1]-r.km)} km left`,pst:(r.km-fra[1])/Math.max(1,n[1]-fra[1])*100})}},
  market(){
    const K=kurser(),G=[...K.keys()].filter(g=>catOf(g)==='Spill'&&ktEgen(K,g));if(!G.length)return{tt:'No prices yet',tom:'Prices start when you have played a game.'};
    // De som stiger mest, står først. Stiger færre enn tre, kommer de dyreste etter.
    const H=handler();if(!H.length){const i=g=>knIgår(K.get(g)),op=g=>{const o=naa(K,g)/i(g)-1;return o>=.0005?o:0},L=[...G].sort((a,c)=>op(c)-op(a)||naa(K,c)-naa(K,a)).slice(0,3);return{stort:`${nf(COINS)} coins`,under:'Not used yet',graf:L.map(g=>`<div class="ufb ufpr">${ico(g)}<span class="el">${esc(vis(g))}</span><b>${ett(naa(K,g))}</b><span>${pst(naa(K,g),i(g))}</span></div>`).join(''),neste:'Buy your first game'}}
    const n=Math.min(30,-until(key(H[0][0]))+1),P=verdiRekke(K,Math.max(2,n)),v=P.at(-1),d=Math.round(v)-Math.round(P.at(-2)),hel=Math.round(v),til=TRINN.find(t=>t>hel)||Math.ceil((v+1)/1e9)*1e9,fra=TRINN.findLast(t=>t<=hel)||(hel<COINS?0:til-1e9);
    return{stort:`${mtal(v)} coins`,under:d?`<span class="${d>0?'opp':'ned'}">${d>0?'+':'−'}${mtal(Math.abs(d))} today</span>`:'Same as yesterday',graf:ufStreng(P,hel>=Math.round(P[0])?'':'ne'),neste:`${mtal(til-v)} coins to ${mtal(til)}`,pst:(v-fra)/(til-fra)*100}},
  league(){
    const l=liga();if(!l||l.lag.length<3){const n=new Set([...(l?.lag||[]),...venter({lag:l?.lag||[],ut:{}},key(dayAt(-1))).map(x=>x.n)]).size;return{tt:'Not started yet',tom:'Starts when you have three games.',merke:`${Math.min(n,3)} of 3 games`,pst:n/3*100}}
    const h=lHva(l),V=LHVA[h][4],T=stilling(l,l.uke),S=T.filter(x=>x.min>=1),topp=Math.max(1,...T.map(x=>x.val)),nå=new Date(),uke=((nå.getDay()+6)%7+(nå.getHours()*60+nå.getMinutes())/1440)/7*100,F=ulikeFarger(T.slice(0,3).map(x=>x.n)),d=S.length>1?T[0].val-T[1].val:0;
    return{stort:S.length?esc(vis(T[0].n)):'Nobody leads yet',under:S.length>1?d>=1?`${V(d)} ahead of ${esc(vis(T[1].n))}`:`Even with ${esc(vis(T[1].n))}`:S.length?`${V(T[0].val)} this week`:'No games played this week',graf:T.slice(0,3).map((x,i)=>`<div class="ufb">${ico(x.n)}<i><u style="width:${x.val>=1?Math.max(2,x.val/topp*100):0}%;background:${F[i]}"></u></i><span>${V(x.val)}</span></div>`).join(''),neste:nå.getDay()?'Week ends Sunday':'Ends tonight',pst:uke}},
  fantasy(){
    const A=bibliotek(),f=fantasy(A);if(!f.lag.length)return f.neste.length===FEM?{tt:'Team picked',tom:'Your team is ready. It counts from Monday.'}:{tt:'No team yet',tom:`Pick five games for your team. It counts from ${fApent(A,f)?'today':'Monday'}.`,knapp:'Pick team'};
    const p=add(fPer(A,f.lag,f.uke)),H=[...f.hist.slice(-7).map(h=>h.p),p],topp=Math.max(1,...H),best=Math.max(0,...f.hist.map(h=>h.p)),h=f.hist.at(-1),mot=h?.u===pluss(f.uke,-7)?p-fSammeTid(A,h):null;
    return{stort:fl(p,'point'),under:mot===null?`${esc(vis(f.lag[0]))} is your captain`:`<span class="${mot>0?'opp':mot<0?'ned':''}">${mot?`${nf(Math.abs(mot))} ${mot>0?'ahead of':'behind'} last week`:'Even with last week'}</span>`,graf:H.length>1?`<div class="ufo">${H.map((v,i)=>`<i ${i===H.length-1?'class="na"':''} style="height:${Math.max(4,v/topp*100)}%"></i>`).join('')}</div>`:'',neste:best?p>best?'Your best week so far':`${nf(best+1-p)} to beat your best`:'Your first week with points',pst:best?p/(best+1)*100:undefined}}
};
function utfAlt(){
  const T=utfTeller(),n=utfRekke().filter(k=>T.has(k)).length,G=playing()?.n||aapentSpill()?.n;
  const rad=k=>{
    const x=UFRAD[k](),navn=UTFNAVN[k],i=`<i class="ufi ${UFFARGE[k]}">${ic(UFIKON[k])}</i>`,strek=x.pst===undefined?'':bar(Math.max(0,Math.min(100,x.pst))),åpne=`<button class="bt" data-do="${x.gjor||'fane'}" data-id="${k}" aria-label="${x.knapp?`${x.knapp}, ${navn}`:`Open ${navn}`}">${x.knapp||'Open'}</button>`;
    if(x.tom)return`<section class="uft ${UFFARGE[k]}">${i}<div class="uf1"><h2><button data-do="fane" data-id="${k}">${navn}</button></h2>${x.tt?`<b>${x.tt}</b>`:''}<p class="m">${x.tom}</p></div><div class="uf3">${x.merke?`<span class="m">${x.merke}</span>${strek}`:''}</div>${åpne}</section>`;
    return`<section class="uft ${UFFARGE[k]}">${i}<div class="uf1"><h2><button data-do="fane" data-id="${k}">${navn}</button>${T.has(k)?'<i class="ufp" role="img" aria-label="Counting now"></i>':''}</h2><b title="${x.stort}">${x.stort}</b><span class="m">${x.under}</span></div><div class="uf2" aria-hidden="true">${x.graf}</div><div class="uf3"><span class="m">Next</span><b>${x.neste}</b>${x.merke?`<span class="m">${x.merke}</span>`:''}${strek}</div>${åpne}</section>`};
  return[n?`${TALLORD[n]} of them ${n===1?'counts':'count'} ${vis(G)} right now`:'They run by themselves while you use the PC',utfRekke().map(rad).join('')];
}
const UFDO={ufregel:k=>{const e=document.querySelector('.ufq');if(e)tittFast&&tittVed==='regel'+k?tittBort():tittVis(e,'regel'+k,ufRegel(k),true)}};
document.addEventListener('change',e=>{const k=e.target.dataset?.ufv;if(k)venterPåFil()?draw():ufVis(k)});
const ufMaal=e=>{const m=ufFra&&e.target.closest?.('[data-ufl]');if(!m||m.dataset.ufl===ufFra)return null;const r=m.getBoundingClientRect();return{m,k:m.dataset.ufl,etter:e.clientY>r.y+r.height/2}},ufRydd=()=>document.querySelectorAll('.ufl :is(.opf,.ope)').forEach(x=>x.classList.remove('opf','ope'));
document.addEventListener('dragstart',e=>{const m=e.target.closest?.('[data-ufl]');if(!m)return;if(venterPåFil())return e.preventDefault();ufFra=m.dataset.ufl;drar='utf';tip.hidden=true;e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain','');m.classList.add('drar')});
document.addEventListener('dragover',e=>{if(!ufFra)return;const x=ufMaal(e);ufRydd();if(!x)return;e.preventDefault();x.m.classList.add(x.etter?'ope':'opf')});
document.addEventListener('drop',e=>{const x=ufFra&&ufMaal(e);if(!x)return;e.preventDefault();const k=ufFra;ufFra='';drar='';ufFlytt(k,x.k,x.etter)});
document.addEventListener('dragend',()=>{if(!ufFra)return;ufFra='';drar='';ufRydd();document.querySelectorAll('.ufl .drar').forEach(x=>x.classList.remove('drar'))});
document.addEventListener('keydown',e=>{
  const k=e.target.dataset?.ufg;if(k&&(e.key==='ArrowUp'||e.key==='ArrowDown')){e.preventDefault();const r=utfOppsett().r,i=r.indexOf(k),j=i+(e.key==='ArrowUp'?-1:1);if(r[j]&&!venterPåFil()){ufFlytt(k,r[j],j>i);$('ufg-'+k)?.focus()}}});
document.addEventListener('click',e=>{
  // Menyen fører alltid til siden som viser alle. Fra et bestemt sted, som Overview og søket, kommer du rett til utfordringen.
  if(e.target.closest?.('a[href="#challenges"]')&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&fane!=='alt'){velgFane('alt');if(page==='challenges')draw()}});
// Fanene velges i Settings, under Pages.
function ufDel(){const o=utfOppsett(),siste=o.av.length===UFALLE.length-1;return`<div class="ufl"><p><b>Tabs in Arcade</b><span class="m">Drag them in the order you want</span></p>${o.r.map(k=>`<div class="opr ${o.av.includes(k)?'av':''}" draggable="true" data-ufl="${k}"><button data-ufg="${k}" id="ufg-${k}" aria-label="Move ${UTFNAVN[k]}, use the arrow keys">${ic('grip')}</button><label for="ufs-${k}">${UTFNAVN[k]}</label><input type="checkbox" class="sw" role="switch" id="ufs-${k}" data-ufv="${k}" ${o.av.includes(k)?'':siste?'checked disabled title="One must be on"':'checked'}></div>`).join('')}</div>`}
