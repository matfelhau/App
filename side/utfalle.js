/* Arcade (het Challenges til 0.96.0, og adressen er fortsatt #challenges): siden som viser alle utfordringene, fanene og rekkefølgen deres, og reglene bak spørsmålstegnet. Settes inn foran start.js av build.py. */
// store.utf={r: rekkefølgen, av: de som er skjult}. Den samme rekkefølgen gjelder fanene, siden All og menyen. En skjult utfordring regnes videre.
const UFALLE=['market','league','fantasy','norge','pass'],UFIKON={alt:'layout-grid',norge:'map-pin',market:'trending-up',league:'trophy',fantasy:'users',pass:'ticket'},UFFARGE={norge:'bl',market:'gr',league:'or',fantasy:'li',pass:'ro'};
let ufRed=false,ufFra='',ufX=null;
// Er vinduet smalt, rulles raden til fanen som er åpen. Ruller du den selv, blir den stående der.
const ufRull=()=>{const f=document.querySelector('.ufr .fnr'),b=f?.querySelector('[aria-pressed=true]');if(!f||f.scrollWidth<=f.clientWidth)return;f.scrollLeft=ufX??Math.max(0,b.parentElement.offsetLeft-f.offsetLeft-50);f.onscroll=()=>{ufX=f.scrollLeft}};
function utfOppsett(){const o=store.utf&&typeof store.utf==='object'?store.utf:{},L=x=>[...new Set(Array.isArray(x)?x:[])].filter(k=>UFALLE.includes(k)),r=L(o.r),av=L(o.av);return{r:[...r,...UFALLE.filter(k=>!r.includes(k))],av:av.length<UFALLE.length?av:av.slice(1)}}
const utfSkjult=k=>utfOppsett().av.includes(k),utfRekke=()=>{const o=utfOppsett();return o.r.filter(k=>!o.av.includes(k))};
function renskUtf(s){if(s.utf===undefined)return;const o=s.utf;if(!o||typeof o!=='object'||Array.isArray(o)||!Array.isArray(o.r)||!Array.isArray(o.av))delete s.utf}
const ufLagre=o=>{store.utf=o;if(loaded)save();if(o.av.includes(fane))fane='alt';draw()};
function ufVis(k){const o=utfOppsett(),av=o.av.includes(k)?o.av.filter(x=>x!==k):[...o.av,k];if(av.length<UFALLE.length)ufLagre({r:o.r,av});else draw()}
function ufFlytt(k,til,etter){if(k===til)return;const o=utfOppsett(),r=o.r.filter(x=>x!==k);r.splice(r.indexOf(til)+(etter?1:0),0,k);if(r.join()!==o.r.join())ufLagre({r,av:o.av})}
// Utfordringene som teller spillet som går akkurat nå. Musa går bare når ingen spill er foran, og nivået i en battle pass skriver du selv.
function utfTeller(){
  const n=playing()?.n||aapentSpill()?.n,S=new Set;if(!n||skjulteNavn().has(likt(n))||catOf(n)!=='Spill')return S;S.add('market');
  if(store.league?.lag?.includes?.(n))S.add('league');const f=store.fantasy;if(f&&Array.isArray(f.lag)&&f.lag.length&&fFinnes(f.lag,n))S.add('fantasy');return S;
}
const fFinnes=(L,n)=>L.includes(n)||(x=>L.includes(x.n)||L.includes(x.m))(medNavn(n));
/* ---------- Fanene ---------- */
const UFREGLER={
  norge:['How Across Norway works',[['footprints','1 m with the mouse is 100 m on the map'],['gamepad-2','It counts outside games only'],['map-pin','It is 1,901 km from Lindesnes to North Cape'],['undo-2','At the end, the mouse walks back again'],['lock','MAYA saves how far the mouse went, never where']]],
  market:['How Game Market works',[['trending-up','Prices follow what you play, and move by themselves too'],['calendar','A week off costs nothing'],['pause','They stand still on days the PC is off'],['coins','You start with 1,000 coins'],['users','Eight others trade by themselves, with the same prices as you'],['timer','You buy and sell at the price right now']]],
  league:['How the league works',[['versus','Every game meets all the others each week'],['trophy','Most time wins. Less than ten minutes apart is even'],['plus','A win is 3 points, and even is 1'],['calendar','The week ends on Sunday at midnight'],['undo-2','The last one leaves, and the one you play most outside comes in']]],
  fantasy:['How Fantasy works',[['users','Pick five games for the week'],['timer','One hour gives 10 points'],['star','The captain counts double'],['calendar','A new team counts from Monday'],['lock','The team locks when you start one of its games']]],
  pass:['How Battle pass works',[['pencil','You type in the level. The games don’t share it'],['chart-line','MAYA works out how fast you go up'],['flag','You see if you reach the top before it ends']]]};
const ufRegel=k=>{const[t,L]=UFREGLER[k];return`<h6>${t}</h6><ul class="ufg">${L.map(([i,s])=>`<li>${ic(i)}<span>${s}</span></li>`).join('')}</ul>`};
function utfFaner(){
  const T=utfTeller(),L=utfRekke();if(fane!=='alt'&&!L.includes(fane))L.push(fane);const o=utfOppsett(),siste=o.av.length===UFALLE.length-1;
  return`<div class="ufr"><div class="fnr" role="group" aria-label="Arcade">${['alt',...L].map(k=>`<span><button data-do="fane" data-id="${k}" aria-pressed="${fane===k}">${T.has(k)?'<i class="ufp" role="img" aria-label="Counting now"></i>':''}${UTFNAVN[k]}</button>${fane===k&&k!=='alt'?`<button class="ufq" data-do="ufregel" data-id="${k}" aria-label="How it works" title="How it works">${ic('help')}</button>`:''}</span>`).join('')}</div><span class="kalw ufk"><button class="bt" data-do="ufred" id="ufb" aria-expanded="${ufRed}" aria-label="Edit tabs">${ic('sliders')}<span>Edit tabs</span></button>${ufRed?`<div class="kal ufl" role="dialog" aria-label="Edit tabs"><div class="opr ufa"><span>All</span><span class="m">Always first</span></div>${o.r.map(k=>`<div class="opr ${o.av.includes(k)?'av':''}" draggable="true" data-ufl="${k}"><button data-ufg="${k}" id="ufg-${k}" aria-label="Move ${UTFNAVN[k]}, use the arrow keys">${ic('grip')}</button><label for="ufs-${k}">${UTFNAVN[k]}</label><input type="checkbox" class="sw" id="ufs-${k}" data-ufv="${k}" ${o.av.includes(k)?'':siste?'checked disabled title="One must be on"':'checked'}></div>`).join('')}</div>`:''}</span></div>`;
}
/* ---------- Alle på én side ---------- */
const TALLORD=['None','One','Two','Three','Four','Five'];
// Myntene dag for dag, eldst først. Den siste er nå.
function verdiRekke(K,n){const H=handler(),G=[...new Set(H.map(h=>h[1]))],P=[];for(let k=n-1;k>=0;k--){const til=+dayAt(k-1);P.push(k?ubrukt(til)+G.reduce((s,g)=>s+eier(g,til)*(K.get(g)?.at(-1-k)??10),0):verdi(K))}return P}
const ufStreng=(P,kl)=>{const lo=Math.min(...P),hi=Math.max(...P),d=hi-lo||1,Q=P.map((v,i)=>[i/(P.length-1)*100,hi===lo?60:92-(v-lo)/d*80]);return`<svg class="ufs ${kl}" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path class="fl" d="${curve(Q)}L100 100L0 100Z"/><path class="st" d="${curve(Q)}"/></svg>`};
const TRINN=[1000,1250,1500,2000,2500,3000,4000,5000,7500,10000,15000,20000,30000,50000,75000,100000];
const UFRAD={
  norge(){
    const{V,m}=nVei();if(!V.length||m<=0)return{tom:'Move the mouse, and the trip starts.',merke:'First stop: '+reise(0).neste,pst:0};
    const r=reise(m),i=r.P.findLastIndex(([,q])=>q<=r.km+1e-9),n=r.P[Math.min(i+1,r.P.length-1)],fra=r.P[Math.max(0,i)],idag=Math.floor(nMus(key(Date.now()))/10+1e-6),x=n[1]/REISE*100;
    return{stort:`${ned0(r.km)} km`,under:idag?`${nf(idag)} km today`:'Not moved yet today',graf:`<div class="ufv"><i><u style="width:${r.km/REISE*100}%"></u></i><span>${r.P[0][0]}</span>${x>18&&x<78?`<span style="left:${x}%">${esc(n[0])}</span>`:''}<span>${r.P.at(-1)[0]}</span></div>`,neste:`${esc(n[0])}, ${opp0(n[1]-r.km)} km left`,pst:(r.km-fra[1])/Math.max(1,n[1]-fra[1])*100}},
  market(){
    const K=kurser(),G=[...K.keys()].filter(g=>catOf(g)==='Spill');if(!G.length)return{tom:'Prices start when you have played a game.'};
    const H=handler();if(!H.length){const i=g=>K.get(g).at(-2)??10,L=[...G].sort((a,c)=>naa(K,c)/i(c)-naa(K,a)/i(a)).slice(0,3);return{stort:`${nf(COINS)} coins`,under:'Not used yet',graf:L.map(g=>`<div class="ufb ufpr">${ico(g)}<span class="el">${esc(vis(g))}</span><b>${ett(naa(K,g))}</b><span>${pst(naa(K,g),i(g))}</span></div>`).join(''),neste:'Buy your first game'}}
    const n=Math.min(30,-until(key(H[0][0]))+1),P=verdiRekke(K,Math.max(2,n)),v=P.at(-1),d=Math.round(v)-Math.round(P.at(-2)),til=TRINN.find(t=>t>v)||Math.ceil((v+1)/1e5)*1e5,fra=TRINN.findLast(t=>t<=v)||(v<COINS?0:til-1e5);
    return{stort:`${nf(v)} coins`,under:d?`<span class="${d>0?'opp':'ned'}">${d>0?'+':'−'}${nf(Math.abs(d))} today</span>`:'Same as yesterday',graf:ufStreng(P,v>=P[0]?'':'ne'),neste:`${nf(til-v)} coins to ${nf(til)}`,pst:(v-fra)/(til-fra)*100}},
  league(){
    const l=liga();if(!l||l.lag.length<3){const n=new Set([...(l?.lag||[]),...venter({lag:l?.lag||[],ut:{}},key(dayAt(-1))).map(x=>x.n)]).size;return{tom:'Starts when you have three games.',merke:`${Math.min(n,3)} of 3 games`,pst:n/3*100}}
    const h=lHva(l),V=LHVA[h][4],T=stilling(l,l.uke),S=T.filter(x=>x.min>=1),topp=Math.max(1,...T.map(x=>x.val)),nå=new Date(),uke=((nå.getDay()+6)%7+(nå.getHours()*60+nå.getMinutes())/1440)/7*100,F=ulikeFarger(T.slice(0,3).map(x=>x.n)),d=S.length>1?T[0].val-T[1].val:0;
    return{stort:S.length?`${esc(vis(T[0].n))} first`:'Nobody leads yet',under:S.length>1?d>=1?`${V(d)} ahead of ${esc(vis(T[1].n))}`:`Level with ${esc(vis(T[1].n))}`:S.length?`${V(T[0].val)} this week`:'No games played this week',graf:T.slice(0,3).map((x,i)=>`<div class="ufb">${ico(x.n)}<i><u style="width:${x.val>=1?Math.max(2,x.val/topp*100):0}%;background:${F[i]}"></u></i><span>${V(x.val)}</span></div>`).join(''),neste:nå.getDay()?'Week ends Sunday':'Ends tonight',pst:uke}},
  fantasy(){
    const A=bibliotek(),f=fantasy(A);if(!f.lag.length)return f.neste.length===FEM?{tom:'Your team is ready. It counts from Monday.'}:{tom:`Pick five games for your team. It counts from ${fApent(A,f)?'today':'Monday'}.`,knapp:'Pick team'};
    const p=add(fPer(A,f.lag,f.uke)),H=[...f.hist.slice(-7).map(h=>h.p),p],topp=Math.max(1,...H),best=Math.max(0,...f.hist.map(h=>h.p)),h=f.hist.at(-1),mot=h?.u===pluss(f.uke,-7)?p-fSammeTid(A,h):null;
    return{stort:fl(p,'point'),under:mot===null?`${esc(vis(f.lag[0]))} is your captain`:`<span class="${mot>0?'opp':mot<0?'ned':''}">${mot?`${nf(Math.abs(mot))} ${mot>0?'ahead of':'behind'} last week`:'Level with last week'}</span>`,graf:H.length>1?`<div class="ufo">${H.map((v,i)=>`<i ${i===H.length-1?'class="na"':''} style="height:${Math.max(4,v/topp*100)}%"></i>`).join('')}</div>`:'',neste:best?p>best?'Your best week so far':`${nf(best+1-p)} to beat your best`:'Your first week with points',pst:best?p/(best+1)*100:undefined}},
  pass(){
    const p=passer().filter(p=>until(p.slutt)>=0).sort((a,b)=>a.slutt.localeCompare(b.slutt))[0];if(!p)return{tom:'Add the pass you are playing.',knapp:'Add a pass',gjor:'pny'};
    const t=passTall(p),n=Math.min(50,p.max),på=Math.floor(t.naa/p.max*n+1e-9),u=until(p.slutt);return{stort:`Level ${nf(t.naa)} of ${nf(p.max)}`,under:`${esc(vis(p.n))}, ${u?fl(u,'day')+' left':'ends today'}`,graf:`<div class="ufn" style="--n:${Math.ceil(n/2)}">${Array.from({length:n},(_,i)=>`<i ${i<på?'class="na"':''}></i>`).join('')}</div>`,neste:t.tekst,pst:t.igjen?t.naa/p.max*100:100}}
};
function utfAlt(){
  const T=utfTeller(),n=utfRekke().filter(k=>T.has(k)).length,G=playing()?.n||aapentSpill()?.n;
  const rad=k=>{
    const x=UFRAD[k](),navn=UTFNAVN[k],i=`<i class="ufi ${UFFARGE[k]}">${ic(UFIKON[k])}</i>`,strek=x.pst===undefined?'':bar(Math.max(0,Math.min(100,x.pst))),åpne=`<button class="bt" data-do="${x.gjor||'fane'}" data-id="${k}" aria-label="${x.knapp?`${x.knapp}, ${navn}`:`Open ${navn}`}">${x.knapp||'Open'}</button>`;
    if(x.tom)return`<section class="uft ${UFFARGE[k]}">${i}<div class="uf1"><h2><button data-do="fane" data-id="${k}">${navn}</button></h2><p class="m">${x.tom}</p></div><div class="uf3">${x.merke?`<span class="m">${x.merke}</span>${strek}`:''}</div>${åpne}</section>`;
    return`<section class="uft ${UFFARGE[k]}">${i}<div class="uf1"><h2><button data-do="fane" data-id="${k}">${navn}</button>${T.has(k)?'<i class="ufp" role="img" aria-label="Counting now"></i>':''}</h2><b title="${x.stort}">${x.stort}</b><span class="m">${x.under}</span></div><div class="uf2" aria-hidden="true">${x.graf}</div><div class="uf3"><span class="m">Next</span><b>${x.neste}</b>${x.merke?`<span class="m">${x.merke}</span>`:''}${strek}</div>${åpne}</section>`};
  return[n?`${TALLORD[n]} of them ${n===1?'counts':'count'} ${vis(G)} right now`:'They run by themselves while you use the PC',utfRekke().map(rad).join('')];
}
const UFDO={ufregel:k=>{const e=document.querySelector('.ufq');if(e)tittFast&&tittVed==='regel'+k?tittBort():tittVis(e,'regel'+k,ufRegel(k),true)},ufred:()=>{ufRed=!ufRed;draw();$('ufb')?.focus({preventScroll:true})}};
document.addEventListener('change',e=>{const k=e.target.dataset?.ufv;if(k)venterPåFil()?draw():ufVis(k)});
const ufMaal=e=>{const m=ufFra&&e.target.closest?.('[data-ufl]');if(!m||m.dataset.ufl===ufFra)return null;const r=m.getBoundingClientRect();return{m,k:m.dataset.ufl,etter:e.clientY>r.y+r.height/2}},ufRydd=()=>document.querySelectorAll('.ufl :is(.opf,.ope)').forEach(x=>x.classList.remove('opf','ope'));
document.addEventListener('dragstart',e=>{const m=e.target.closest?.('[data-ufl]');if(!m)return;if(venterPåFil())return e.preventDefault();ufFra=m.dataset.ufl;drar='utf';tip.hidden=true;e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain','');m.classList.add('drar')});
document.addEventListener('dragover',e=>{if(!ufFra)return;const x=ufMaal(e);ufRydd();if(!x)return;e.preventDefault();x.m.classList.add(x.etter?'ope':'opf')});
document.addEventListener('drop',e=>{const x=ufFra&&ufMaal(e);if(!x)return;e.preventDefault();const k=ufFra;ufFra='';drar='';ufFlytt(k,x.k,x.etter)});
document.addEventListener('dragend',()=>{if(!ufFra)return;ufFra='';drar='';ufRydd();document.querySelectorAll('.ufl .drar').forEach(x=>x.classList.remove('drar'))});
document.addEventListener('keydown',e=>{
  const k=e.target.dataset?.ufg;if(k&&(e.key==='ArrowUp'||e.key==='ArrowDown')){e.preventDefault();const r=utfOppsett().r,i=r.indexOf(k),j=i+(e.key==='ArrowUp'?-1:1);if(r[j]&&!venterPåFil()){ufFlytt(k,r[j],j>i);$('ufg-'+k)?.focus()}return}
  if(e.key==='Escape'&&ufRed&&!drar&&!$('dlg').open){e.stopImmediatePropagation();ufRed=false;draw();$('ufb')?.focus()}});
document.addEventListener('click',e=>{
  // Menyen fører alltid til siden som viser alle. Fra et bestemt sted, som Overview og søket, kommer du rett til utfordringen.
  if(e.target.closest?.('a[href="#challenges"]')&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&fane!=='alt'){velgFane('alt');if(page==='challenges')draw()}
  if(ufRed&&e.target.isConnected&&!e.target.closest('.ufk')){ufRed=false;draw()}});
addEventListener('hashchange',()=>{ufRed=false});
