/* Boksen når du peker på et spill: bildet, tre tall og en stolpe for hver dag. Samme form i hele MAYA. Settes inn foran start.js av build.py. */
// D er minuttene for sju dager, null for dager som ikke har vært. idag er dagen som er mørkest.
const pekStolper=(D,L,idag)=>{const M=Math.max(1,...D.map(v=>v||0));return`<div class="pekb-s">${D.map((v,i)=>`<span class="${i===idag?'na':''}">${v===null?'':v>=1?`<i style="--h:${Math.max(.05,v/M).toFixed(3)}"></i>`:'<i class="tom"></i>'}<em>${L[i]}</em></span>`).join('')}</div>`};
// d er {under, tall:[[navn, verdi]], D, L, idag, linje: noe som bare gjelder her, mer: en liste under stolpene}. Et program som ikke er et spill, har ikke noe bilde.
// På siden til spillet er det ingen steder å gå.
const pekHer=n=>page==='spill'&&sideNavn===sideFor(medNavn(n));
function pekBoks(n,d){
  let b='';if(catOf(n)==='Spill'||!has(store.apps,n)){const x=medNavn(n);VIST.set(x.id,x);b=`<span class="pekb-b" style="--t:${spillTone(x)}" data-pic="${esc(x.id)}">${storIko(x)}</span>`}
  return`<div class="pekb"${b?` data-pek="${esc(n)}"`:''}>${b}<div class="pekb-n">${ico(n)}<b><span class="el">${esc(vis(n))}</span>${b&&!pekHer(n)?ic('chevron-right'):''}</b><span>${d.under}</span></div><dl>${d.tall.map(([k,v])=>`<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>${pekStolper(d.D,d.L,d.idag)}${d.linje?`<p>${d.linje}</p>`:''}${d.mer?`<div class="pekb-m">${d.mer}</div>`:''}</div>`;
}
const pekTid=m=>m>=1?dur(m):'–',PEKB=[6,5,4,3,2,1,0],pekDager=k=>PEKB.map(b=>WD[(dayAt(k+b).getDay()+6)%7][0]);
// Mangler øktene for det meste av tiden, er den lengste ikke kjent. Da står tiden i dag der i stedet for et tall som er altfor lavt.
const pekLengst=x=>x.os>=.8*(x.m-(store.foer?.[x.n]||0))?['Longest',pekTid(x.long)]:['Today',pekTid(mins(0,'a:'+x.n))];
function spillInfo(n){
  const x=samling().find(x=>x.n===n);if(!x)return'';
  return pekBoks(n,{under:playing()?.n===n?'Playing now':x.at===null?'':near(-x.at),tall:[['Last 7 days',pekTid(span(6,0,'a:'+n))],pekLengst(x),['All time',dur(x.m)]],D:PEKB.map(b=>mins(b,'a:'+n)),L:pekDager(0),idag:6});
}
// I League: plassen, poengene og hvor mange spillet slo, mandag til søndag. N er hvor mange av dagene i uka som er med.
function ligaInfo(n,T,uke,N=7){
  const i=T.findIndex(x=>x.n===n),x=T[i];if(!x)return'';const naa=uke===mandag(Date.now()),idag=naa?-until(uke):-1,siste=Math.min(N-1,naa?idag:6);
  return pekBoks(n,{under:`${['1st','2nd','3rd'][i]||i+1+'th'} of ${T.length}`,tall:[[naa?'This week':ukeNavn(uke),pekTid(x.min)],['Points',nf(x.p)],['Beat',x.v?fl(x.v,'game'):'None']],D:PEKB.map((_,k)=>k>siste?null:store.days[pluss(uke,k)]?.a?.[n]||0),L:WD.map(d=>d[0]),idag});
}
const ligaPek=n=>{const l=liga();return l?ligaInfo(n,stilling(l,l.uke),l.uke):''};
// Bildet og de store ikonene settes inn etter at boksen er åpnet. Er bildet ikke lest ennå, kommer det i den samme plassen, så boksen aldri endrer høyde.
let pekOm=0;
function pekBilde(e,igjen=8){clearTimeout(pekOm);if(e.hidden)return;settBilder(e);const b=e.querySelector('.pekb-b');if(b&&!b.querySelector(':scope>img')&&igjen)pekOm=setTimeout(()=>pekBilde(e,igjen-1),250)}
/* ---------- Musa inn på boksen, og trykk ---------- */
// Ligger boksen under raden fordi det er trangt, kan musa ikke gå inn på den, for da ville den stengt for radene.
// Boksen slipper musa gjennom til den når fram, så den aldri stenger for raden under. Er du på vei mot den og ikke over noe annet som har en boks, blir den stående et øyeblikk.
// m er det under musa, t er det nye å vise, om det er noe.
let pekSist=null,pekVent=0,pekX=0,pekY=0;
document.addEventListener('pointermove',e=>{pekX=e.clientX;pekY=e.clientY},true);
const pekAvstand=(r,x,y)=>Math.hypot(Math.max(r.left-x,0,x-r.right),Math.max(r.top-y,0,y-r.bottom));
const pekSlipp=b=>{b.classList.remove('inne');pekSist=null;clearTimeout(pekVent);pekVent=0};
// Ligger boksen over flere av det samme rett under eller over, som radene i en liste, går musa gjennom den. Ellers kommer du ikke til neste rad.
let pekFra=null;
const pekDekker=r=>{if(!pekFra?.isConnected)return false;const f=pekFra.getBoundingClientRect();return[...document.querySelectorAll('#view [data-spill]')].some(e=>{if(e===pekFra||e.className!==pekFra.className)return false;const q=e.getBoundingClientRect(),y=q.top+q.height/2;return q.width&&Math.abs(q.left-f.left)<4&&q.left<r.right&&q.right>r.left&&y>r.top&&y<r.bottom})};
function pekHold(b,m,t){
  if(b.id==='tip'&&t)pekFra=t;
  const k=!b.hidden&&!b.matches('#titt.under')&&b.querySelector(':scope>:is([data-pek],[data-artpek],[data-karpek])');if(!k||k.dataset.pek&&pekHer(k.dataset.pek))return pekSlipp(b),false;
  // Er musa fortsatt i raden boksen hører til, blir den stående.
  if(m&&(b.contains(m)||b.id==='titt'&&!t&&tittRad?.contains(m)))return true;
  const r=b.getBoundingClientRect(),d=pekAvstand(r,pekX,pekY),før=pekSist?.b===b?pekSist.d:1e9;if(t||b.classList.contains('inne'))return pekSlipp(b),t&&(pekSist={b,d}),false;
  if(b.id==='tip'&&pekDekker(r))return pekSlipp(b),false;
  if(!d){clearTimeout(pekVent);pekVent=0;b.classList.add('inne');return true}
  if(d>40||d>før+1)return pekSlipp(b),false;
  if(d<før-.5){clearTimeout(pekVent);pekVent=0}pekSist={b,d};if(!pekVent)pekVent=setTimeout(()=>{pekSlipp(b);b.id==='titt'?tittBort():b.hidden=true},500);return true;
}
// Der boksen kommer fra et ikon som ikke gjør noe annet, åpner ikonet spillet også.
const pekIkon=e=>{const a=e?.closest?.('#view .app[data-spill]');return a&&!a.closest('a,button,label,input,summary,[data-do],[draggable=true],.spk,.pr,.blr,.bpn,[data-ekt]')&&pekSpill(a)===a&&!pekHer(a.dataset.spill)?a:null};
document.addEventListener('click',e=>{
  if(e.button||e.defaultPrevented)return;const k=e.target.closest?.('[data-pek]'),a=k?null:pekIkon(e.target);if(!k&&!a)return;const n=sideFor(medNavn(k?k.dataset.pek:a.dataset.spill));
  tittBort();$('tip').hidden=true;location.hash=sideAdr(n);
});
document.addEventListener('pointerover',e=>{const a=pekIkon(e.target);if(a)a.classList.add('apner')});
