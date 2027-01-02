/* Siden for et spill: månedene over øktene, de tre øktene som skilte seg ut, dagen som en stripe ved peking, og prestasjonene måned for måned. Settes inn foran start.js av build.py. */
// sgMndV er '' (søyler øverst) eller 'liste' (til høyre). Valget huskes. sgMndN er måneden det ble hoppet til.
let sgMndV='',sgMndN='';try{if(localStorage.getItem('altmulig-sgmnd')==='liste')sgMndV='liste'}catch{}
const SGOKT=40,SGRADB=4,sgMndTittel=(k,m='long')=>fmt(from(k+'-01'),{month:m,...(k.startsWith(iAar())?{}:{year:'numeric'})}),sgSynlige=S=>[...S].reverse().slice(0,SGOKT*(sgAlleOkter+1));
// Månedene fra den første økta til den siste, også dem uten spilling.
function sgMnder(S,A=S){const M=new Map;if(!S.length)return M;const F=A.map(o=>key(o.s).slice(0,7)).sort();for(let k=F[0];k<=F.at(-1);k=mndFlytt(k,1))M.set(k,{n:0,m:0,L:[]});for(const o of S){const m=M.get(key(o.s).slice(0,7));m.n++;m.m+=o.m;m.L.push(o)}return M}
/* ---------- Øktene som skilte seg ut ---------- */
// Lengst, tidligst på dagen, og den første etter en pause. Tre forskjellige: passer en økt til to, får den det første, og den neste tar det andre. Ved likhet er den eldste lengst, som på siden for økta.
const sgTimen=o=>{const d=new Date(o.s),m=d.getHours()*60+d.getMinutes();return m<300?m+1440:m};
function sgMerkede(L,S){
  if(L.length<5)return[];const E=[...L].sort((a,b)=>a.s-b.s),ut=new Set,ta=(f,t)=>{const o=E.filter(x=>!ut.has(x)&&f(x)!==null).reduce((a,x)=>!a||f(x)>f(a)?x:a,null);if(o){ut.add(o);R.push([o,...t(o)])}},R=[],P=new Map(S.map((o,i)=>[o,i?until(key(o.s))-until(key(S[i-1].s))-1:0]));
  const mnd=sgMndTittel(key(E[0].s).slice(0,7)).replace(/ \d+$/,'');
  ta(o=>visMin(o.m),o=>['timer','Longest in '+mnd,dur(o.m)]);ta(o=>-sgTimen(o),o=>['sun','Earliest start',klok(o.s)]);ta(o=>P.get(o)>=2?P.get(o):null,o=>['rotate-ccw',`First after ${fl(P.get(o),'day')} off`,dur(o.m)]);return R;
}
/* ---------- Fanen ---------- */
const sgMndKnapp=S=>sgMnder(S).size>1?`<span class="sgmv">${ssg('sgmndv',sgMndV,[['','Bars'],['liste','List']],'Where the months are')}</span>`:'';
// Skjermbildene og klippene fra hver økt, det eldste først. Et klipp hører til der det sluttet, som på siden for kvelden.
function sgOktBilder(x,S){
  if(!own||demo)return new Map;if(!SB)hentSkjerm();if(!OQL)oqLes();const N=new Set(navnene(x)),E=[...S].sort((a,b)=>a.s-b.s),M=new Map,inn=(t,q)=>{const o=sbOkt(E,t);if(o)M.has(o)?M.get(o).push([t,q]):M.set(o,[[t,q]])},A=SB?.length?bibBuf?bibBuf.SS||=sbListe():sbListe():{L:[]};
  for(const b of A.L)if(N.has(likt(b.n)))inn(b.t,`<button class="sbk" data-do="sbapne" data-id="${b.id}" data-sb="${b.id}" aria-label="${esc(sbNavn(b))}"><i>${ic(b.sky?'globe':'image')}</i></button>`);
  for(const k of(OQL||[]).filter(oqSkjult()))if(k.type==='klipp'&&N.has(likt(k.n)))inn(k.s+k.l*1e3,`<button class="oqb" data-do="oqvis" data-id="${k.id}" data-oq="${k.id}" aria-label="Watch ${esc(k.navn||k.n)}, ${oqTid(k)}"><i></i><em>${ic('play')}</em></button>`);
  for(const L of M.values())L.sort((a,b)=>a[0]-b[0]);return M;
}
// S er øktene som vises, og H er alle, så pausene og merkene er de samme i et utvalg.
function sgOktfane(x,A,H=A){
  const HE=shrHendte(sideFor(x),H),filter=bmrValg(A,HE),S=bmrSiler(A,HE);
  const vis=new Set(sgSynlige(S)),M=sgMnder(S,A),AK=shrAkse(A),hva=o=>esc(o.k||HE.get(o)||''),K=[...M],topp=Math.max(1,...K.map(([,m])=>m.m)),E=[...H].sort((a,b)=>a.s-b.s),valgt=M.get(sgMndN)?.n?sgMndN:K.findLast(([,m])=>m.n)?.[0],BK=sgOktBilder(x,H);
  // Med mer enn et år blir månedene smale, så to år får plass uten å rulle. Da står året under, og timene når du peker.
  const tett=K.length>12,knapp=(k,m,inn,tip='')=>`<button data-do="sgmndhopp" ${tip?`data-tip="${tip}" `:''}data-id="${k}" ${k===valgt?'aria-current="true"':''} ${m.n?'':'disabled'} aria-label="${sgMndTittel(k)}, ${m.n?dur(m.m):'not played'}">${inn}</button>`;
  const soyler=K.length<2?'':`<section class="sgms${tett?' sgmtett':''}"><nav aria-label="Months">${K.map(([k,m])=>knapp(k,m,`<i><s style="height:${m.n?Math.max(4,m.m/topp*100).toFixed(1):0}%"></s></i><b>${fmt(from(k+'-01'),{month:'short',...(!tett&&K[0][0].slice(0,4)!==K.at(-1)[0].slice(0,4)&&(k===K[0][0]||k.endsWith('-01'))?{year:'numeric'}:{})})}</b><span>${tett?k===K[0][0]&&+k.slice(5)<12||k.endsWith('-01')?k.slice(0,4):'':m.n?tt(m.m):''}</span>`,tett&&m.n?`${sgMndTittel(k)}, ${dur(m.m)}`:'')).join('')}</nav></section>`;
  const liste=K.length<2?'':`<nav class="sgml" aria-label="Months in a list">${[...K].reverse().filter(([,m])=>m.n).map(([k,m])=>knapp(k,m,`<b>${sgMndTittel(k)}</b><span>${tt(m.m)}</span>`)).join('')}</nav>`;
  // I et smalt vindu viser raden to bilder (spillokt.css), og da teller den andre knappen (sgflr) resten.
  // En rad med bilder er en boks med raden og bildene, for en knapp kan ikke ligge i en knapp.
  const rad=o=>{const B=BK.get(o);return B?`<div class="sgor">${rad1(o,true)}<span class="sgob">${B.slice(0,SGRADB).map(b=>b[1]).join('')}${[[SGRADB,''],[2,' sgflr']].filter(([k])=>B.length>k).map(([k,c])=>`<button class="sgop${c}" data-do="eogaa" data-id="${mid(o)}" aria-label="${nf(B.length-k)} more from this session">+${nf(B.length-k)}</button>`).join('')}${hva(o)?`<span class="${o.k?'m ':''}el">${hva(o)}</span>`:''}</span></div>`:rad1(o)},med=[...vis].some(o=>BK.has(o));
  const rad1=(o,b)=>`<button data-do="eogaa" data-id="${mid(o)}" data-sgo="${mid(o)}"><b>${fmt(o.s,{weekday:'short',...SH}).replace(',','')}</b><span class="m">${klok(o.s)} to ${pagar(o)?'now':klokE(o)}</span><span class="${o.k?'m ':''}el">${b?'':hva(o)}</span>${AK.rad(o)}<b>${dur(o.m)}</b></button>`;
  const del=[...K].reverse().map(([k,m])=>[k,m,m.L.filter(o=>vis.has(o)).reverse()]).filter(q=>q[2].length).map(([k,m,L])=>{const R=H===S?sgMerkede(m.L,E):[];return`<section data-sgmnd="${k}">${hdr(sgMndTittel(k),`${dur(m.m)} in ${fl(m.n,'session')}`)}${R.length?`<div class="sgmk3">${R.map(([o,i,t,v])=>`<button data-do="eogaa" data-id="${mid(o)}" data-sgo="${mid(o)}"><span>${ic(i)}${t}</span><strong>${v}</strong><span>${fmt(o.s,{weekday:'long',...SH}).replace(',','')}</span></button>`).join('')}</div>`:''}${AK.hode}<div class="sgol">${L.map(rad).join('')}</div></section>`}).join('');
  return`<div class="sgomr${sgMndV&&liste?' liste':''}${med?' sgmb':''}">${soyler}${filter}<div>${del}<section class="sgmer">${vis.size<S.length?`<button class="bt" data-do="sgflere">Show more</button>`:''}<button class="bt" data-do="spillokt" data-id="${esc(x.id)}">Open in Sessions</button></section></div>${liste}</div>`;
}
// Etter hver tegning: den valgte fanen er synlig når det er smalt, og den valgte måneden er synlig i søylene.
// Raden ruller bare når fanen du valgte, ikke er helt synlig. Ellers står knappene der de var.
let sgFaneRull=['',0];document.addEventListener('scroll',e=>{if(e.target.matches?.('.sgfa'))sgFaneRull=[sideNavn,e.target.scrollLeft]},true);
// Er det flere måneder til en side enn det er plass til, tones den kanten ut.
function sgMndKant(n){if(!n)return;const mer=n.scrollWidth-n.clientWidth;n.classList.toggle('sgmfv',n.scrollLeft>2);n.classList.toggle('sgmfh',mer-n.scrollLeft>2)}
document.addEventListener('scroll',e=>{if(e.target.matches?.('.sgms nav'))sgMndKant(e.target)},true);addEventListener('resize',()=>{if(document.querySelector('.sgms')){sgMndSynlig();sgMndKant(document.querySelector('.sgms nav'))}});
function sgMndSynlig(){const f=document.querySelector('.sgfa'),v=f?.querySelector('[data-do=sgfane][aria-pressed=true]');if(v&&f.scrollWidth>f.clientWidth){const k=f.querySelector('.sgmk,.sgmv'),a=v.offsetLeft-f.offsetLeft,b=a+v.offsetWidth+(k?k.offsetWidth:0)+14;let x=sgFaneRull[0]===sideNavn?sgFaneRull[1]:0;if(b-x>f.clientWidth)x=b-f.clientWidth;if(a<x)x=Math.max(0,a-14);f.scrollLeft=x;sgFaneRull=[sideNavn,x]}const n=document.querySelector('.sgms nav'),b=n?.querySelector('[aria-current]');if(b&&n.scrollWidth>n.clientWidth)n.scrollLeft=b.offsetLeft-n.clientWidth+b.offsetWidth+40;sgMndKant(n)}
/* ---------- Peking på en økt: hele dagen, med spillene før og etter ---------- */
function sgDagTitt(id){
  const x=merkOkt(id);if(!x)return'';const k=key(x.s),K=[k,pluss(k,-1)].map(kveldFor).find(q=>q.includes(x)),S=[...new Set([...(K||[]),...gameSess().filter(y=>key(y.s)===k),x])].sort((a,b)=>a.s-b.s),i=S.indexOf(x),a=S[0].s,b=Math.max(...S.map(y=>y.e)),p=t=>((t-a)/Math.max(1,b-a)*100).toFixed(2),før=S.slice(0,i).findLast(y=>y.n!==x.n),etter=S.slice(i+1).find(y=>y.n!==x.n);
  return boksTopp(ico(x.n),fmt(x.s,{weekday:'long',day:'numeric',month:'long'}).replace(',',''),dur(x.m),`${klok(x.s)} to ${pagar(x)?'now':klokE(x)}`)+(S.length<2?'':`<div class="spstr">${S.map(y=>`<i class="${y===x?'na':''}" style="left:${p(y.s)}%;width:${((y.e-y.s)/Math.max(1,b-a)*100).toFixed(2)}%;--q:${spillfarge(y.n)}">${y===x||(y.e-y.s)/(b-a)<.09?'':ico(y.n)}</i>`).join('')}</div><div class="sgdk"><span>${klok(a)}</span><span>${S.some(pagar)?'now':klok(b)}</span></div>`)
    +(før||etter?[før&&['Before',før],etter&&['After',etter]].filter(Boolean).map(([t,y])=>`<div class="ttr">${ico(y.n)}<span class="el">${esc(vis(y.n))}</span><span class="m">${t}</span><b>${dur(y.m)}</b></div>`).join(''):'');
}
/* ---------- Prestasjonene måned for måned ---------- */
// De to nyeste månedene er åpne. prMnd er det du selv har åpnet eller lukket. Uten dato havner de sist.
const prMnd=new Map;
function prMaaneder(x,A,rad){
  const M=new Map,n=sideFor(x);for(const o of A){const k=o.t?key(o.t).slice(0,7):'';M.has(k)||M.set(k,[]);M.get(k).push(o)}
  return[...M].map(([k,L],i)=>{const op=prMnd.get(k)??i<2;let m=0;if(k)for(const d of maalteDager())if(d.startsWith(k)&&has(store.days[d].a,n))m+=store.days[d].a[n];
    return`<div class="prmd"><button data-do="prmnd" data-id="${k}" aria-expanded="${op}"><b>${k?sgMndTittel(k):'Date unknown'}</b><span>${fl(L.length,'achievement')}${m>=1?`, ${tt(m)} played`:''}</span>${ic('chevron-down')}</button>${op?`<div class="prl">${L.map(rad).join('')}</div>`:''}</div>`}).join('');
}
// Kvelden den kom, med øyeblikket merket. Fra før MAYA er det ingen økt, og da kommer det ingen boks.
function prTitt(id){
  const x=medNavn(sideNavn),g=PR?.[prId(x)],o=prHar(g)&&prFaatt(g).find(q=>q.id===id);if(!o?.t)return'';const s=store.sess.findLast(s=>s.s<=Date.now()&&s.n===sideFor(x)&&o.t>=s.s-6e4&&o.t<=s.e+6e4);if(!s)return'';
  const t=Math.max(s.s,Math.min(s.e,o.t)),p=(t-s.s)/Math.max(1,s.e-s.s)*100;
  return boksTopp(prIkon(o),esc(o.n),klok(o.t),`${dur((t-s.s)/6e4)} into a session of ${dur((s.e-s.s)/6e4)}`)+`<div class="spstr prds" style="--q:${spillfarge(s.n)}"><i class="na" style="left:0;width:100%"></i><u style="left:${p.toFixed(1)}%">${prIkon(o)}</u></div><div class="sgdk"><span>${klok(s.s)}</span><span>${pagar(s)?'now':klokE(s)}</span></div>`;
}
TITT.unshift(['[data-sgo]',0,e=>sgDagTitt(e.dataset.sgo),e=>'sgo'+e.dataset.sgo+e.parentElement.className],['.prl [data-prid]',0,e=>{setTimeout(prIkoner);return prTitt(e.dataset.prid)},e=>'pr'+e.dataset.prid]);
addEventListener('hashchange',()=>{sgMndN='';prMnd.clear()});
// Måneden du har rullet til, er merket. Det gjøres uten å tegne siden på nytt.
// Etter et hopp gjelder måneden du trykket på, til du ruller selv, for de eldste kan ikke komme helt opp.
let sgRull=0,sgHopp=false;for(const t of['wheel','touchmove','pointerdown','keydown'])document.addEventListener(t,()=>{sgHopp=false},{capture:true,passive:true});
document.addEventListener('scroll',e=>{if(sgRull||sgHopp||!document.querySelector('.sgomr'))return;sgRull=requestAnimationFrame(()=>{sgRull=0;const D=[...document.querySelectorAll('[data-sgmnd]')],topp=document.body.classList.contains('own')?$('main').getBoundingClientRect().top:0,d=D.findLast(d=>d.getBoundingClientRect().top<=topp+90)||D[0];if(!d||d.dataset.sgmnd===sgMndN)return;sgMndN=d.dataset.sgmnd;for(const b of document.querySelectorAll('[data-do=sgmndhopp]'))b.dataset.id===sgMndN?b.setAttribute('aria-current','true'):b.removeAttribute('aria-current')})},true);
const SGODO={sgmndv:v=>{sgMndV=v;osHusk('sgmnd',v||'soyler');draw()},prmnd:k=>{const b=document.querySelector(`[data-do=prmnd][data-id="${k}"]`);prMnd.set(k,b?.getAttribute('aria-expanded')!=='true');draw();document.querySelector(`[data-do=prmnd][data-id="${k}"]`)?.focus({preventScroll:true})},
  // Er måneden ikke tegnet ennå, tegnes nok økter til at den er med.
  sgmndhopp:k=>{sgMndN=k;sgHopp=true;const n=sideFor(medNavn(sideNavn)),A=maalteOkter().filter(s=>s.n===n&&s.m>=1).sort((a,b)=>a.e-b.e),S=bmrSiler(sgUtvalgt(A),shrHendte(n,A));while(!sgSynlige(S).some(o=>key(o.s).startsWith(k))&&SGOKT*(sgAlleOkter+1)<S.length)sgAlleOkter++;draw();document.querySelector(`[data-sgmnd="${k}"]`)?.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})}};
// Går du med Tab til en fane som ligger bak knappen til høyre, rulles raden så hele fanen vises.
document.addEventListener('focusin',e=>{const r=e.target.closest?.('.sgfa'),k=r?.querySelector('.sgmk,.sgmv');if(!k||k.contains(e.target))return;const d=e.target.getBoundingClientRect().right+12-k.getBoundingClientRect().left;if(d>0)r.scrollLeft+=d});
