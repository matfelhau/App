/* Music, Songs: sangen åpnet ved siden av. Coveret åpner panelet, navnet går til siden, og raden spiller som før. Skallet, pilene og tastene ligger i sidepanel.js. Settes inn foran start.js av build.py. */
let spSang='',spListe=[];const spId=s=>JSON.stringify([s.t,s.a,s.al||'']);
// Coveret er en egen knapp på raden. Ikonet av et panel kommer når du peker på det.
const spBilde=s=>s.a?`<button class="spcv" data-do="spapne" data-id="${esc(spId(s))}" aria-label="Show details for ${esc(s.t)}" title="Show details" aria-expanded="${spSang===spId(s)}">${omsl(s.a,s.al||s.t)}<i>${ic('panel-right')}</i></button>`:omsl(s.a,s.al||s.t);
// Er sangen den som er i gang i Spotify, setter knappen den på pause eller fortsetter der den var. Ellers starter den sangen.
const spSpill=(x,topp)=>{const c=topp?'bk mutpl':'spb';return MUS?.k[1]&&sangNaa(x.a,x.t)?`<button class="bt ${c}" data-do="muspause">${MUS.s==='spiller'?ic('pause')+'Pause':ic('play')+'Play'}</button>`:lstKan()?`<button class="bt ${c}" data-do="lstsang" data-id="${lstData(x)}">${lstIk(x)}Play</button>`:''},sangMusNk=()=>MUS?[MUS.s,MUS.a,MUS.t].join('\n'):'';
// Lyrics viser teksten til sangen i panelet, i stedet for tallene. Den hentes først når du trykker, og følger med når panelet bytter sang. spUten er sangene der det er kjent at ingen tekst finnes, og der er knappen borte.
let spLyr=false;const spUten=new Set;
// Tallene gjelder alt du har hørt, som på siden for sangen, også når listen viser én måned.
function sangpanel(liste){
  const[t,a,al]=JSON.parse(spSang),ar=sjNokkel(a),lik=likN(t),I=msAlle().filter(x=>x.ar===ar&&likN(x.t)===lik);if(!I.length)return'';
  const x={t,a,al:al||I.findLast(q=>q.al)?.al||''},H=I.filter(q=>q.m>=MSFULL),D=new Map,U=Array(12).fill(0);for(const q of H){D.set(q.k,(D.get(q.k)||0)+1);const u=Math.floor(-until(q.k)/7);if(u>=0&&u<12)U[11-u]++}
  const sek=add(I.map(q=>q.m)),mest=rank(D)[0]?.[1]||0,topp=Math.max(...U),spill=rank(msImens(I).G).filter(([,s])=>s>=60).slice(0,3);
  const T=[[H.length?nf(H.length):'None',H.length===1?'play':'plays','plays|'+H.length],[msTid(sek),'listened',`listened|${sek/60}|tid`],[fmt(from(I[0].k),{day:'numeric',month:'short',year:'numeric'}),'first heard'],...(mest>1?[[nf(mest),'most in a day','most|'+mest]]:[])];
  const nx=sangNaa(a,t)?lstNeste():'',lk=t+'\n'+a;let lyr='';if(spLyr){if(SANGX?.k!==lk){sangFri=false;sangI=-2;sangY=0}lyr=sangTekst(a,t,[...muSanger(I).values()][0]?.d||0,sangNaa(a,t));if(SANGX?.k===lk&&SANGX.h==='ingen')spUten.add(lk);else spUten.delete(lk)}
  return SANGPAN.skall(liste,{id:spSang,navn:t,tilbake:'Songs',hva:'song',attr:'data-sang',adr:sangAdr(a,t),bilde:omsl(a,x.al,'spst'),under:artLenke(a),innhold:`<div class="bpk">${spSpill(x)}<a class="bt" href="${sangAdr(a,t)}">Open</a>${lyr||!spUten.has(lk)?`<button class="bt" data-do="splyr" aria-pressed="${spLyr}">Lyrics</button>`:''}</div>${lyr?`<div class="sply">${lyr}</div>`:`${nx}${nx?'<h3 class="spdu">You and this song</h3>':''}<div class="bpt">${T.map(([v,n,k])=>`<div><b${k?` data-siltall="${k}"`:''}>${v}</b><span class="m">${n}</span></div>`).join('')}</div>${topp?`<div class="bpg" data-silkurve="${U}"><h3>Last 12 weeks<span class="m">Top week: ${fl(topp,'play')}</span></h3>${spark(U,'var(--acc)')}</div>`:''}${spill.length?`<div class="spim"><h3>Heard most in</h3>${spill.map(([n,s])=>`<div>${ico(n)}<span class="el">${tilSpill(n)}</span><span class="m">${msTid(s)}</span></div>`).join('')}</div>`:''}`}`});
}
// R er sangene i den rekkefølgen de står, og pilene følger den.
// Et åpent panel følger sangen som spilles: det bytter når sangen byttes, ikke ellers. Åpner du en annen sang selv, står den til neste bytte (ønsket av Mathias 29.12.2026).
// En sang som ikke er talt ennå, har ingen tall å vise. Da står panelet til den er talt.
let spFulgt='';const spNk=()=>MUS?.a?MUS.t+'\n'+MUS.a:spFulgt;
function spNy(){if(!spSang||spNk()===spFulgt)return'';const id=spListe.find(k=>{const[t,a]=JSON.parse(k);return sangNaa(a,t)}),x=!id&&msAlle().findLast(q=>q.a&&sangNaa(q.a,q.t)),ny=id||x&&spId(x);if(!ny)return'';spFulgt=spNk();const[t,a]=JSON.parse(spSang);return sangNaa(a,t)?'':ny}
function spFolg(){if(!SANGPAN.o.aapen())return;const id=spNy();if(id)sipFlytt('bytt',SANGPAN,id,()=>{spSang=id;soft()})}
function spMed(liste,R){spListe=R.filter(s=>s.a).map(spId);spSang=spNy()||spSang;const p=spSang&&sangpanel(liste);if(p)return p;spSang='';return liste}
// Neste sang fra køen: coveret i den øverste raden vokser opp på plassen øverst i panelet, og køen rykker opp under (GLRAD i bevegelse.js). tegn tegner siden med den nye køen, og før er LSTS slik den var.
// Køen er ny før Windows sier hvilken sang som spiller, så coveret blir liggende til panelet har byttet. Går du videre imens, ligger det gamle under til det nye er framme. Følger panelet ikke etter, står alt som før.
const spDen=(t,a,n)=>!!a&&sjNokkel(a)===sjNokkel(n[1])&&likN(t)===likN(n[0]),spValgt=n=>{if(!spSang)return false;const[t,a]=JSON.parse(spSang);return spDen(t,a,n)};let spOppe=[];
function spOpp(før,tegn){
  const li=glRolig()?null:document.querySelector('#view .spnx li'),i=li?.querySelector('.omsl img'),fra=i?.getBoundingClientRect(),k=li?.dataset.kq,n=før.ko?.[0]?.slice(1)||før.nx?.[0];tegn();
  if(!fra?.width||!n?.[0]||LSTS.t!==n[0]||LSTS.a!==n[1]||!SANGPAN.o.aapen()||spValgt(n)||document.querySelector(`#view .spnx [data-kq="${CSS.escape(k)}"]`)||!msAlle().findLast(q=>spDen(q.t,q.a,n)))return;
  // Bare når både raden og plassen er helt framme, så coveret aldri flyr over toppen eller musikklinjen.
  const m=document.querySelector('#view .spst')?.getBoundingClientRect(),R=document.querySelector('.bpn').getBoundingClientRect(),H=$('main').getBoundingClientRect(),o=Math.max(R.top,H.top)-1,u=Math.min(R.bottom,H.bottom,$('slin').getBoundingClientRect().top||1/0)+1;if(!m?.width||m.top<o||m.bottom>u||fra.top<o||fra.bottom>u)return;
  const b=document.createElement('div'),W=m.width,N=12;b.className='glreise spopp';b.setAttribute('aria-hidden','true');b.style.cssText=`width:${W}px;height:${W}px`;b.append(i.cloneNode());document.body.append(b);
  // Bredden og høyden går jevnt hver for seg, men bildet strekkes aldri: det er en firkant som vokser, og klippes oppe og nede.
  const K=Array.from({length:N+1},(_,j)=>{const g=(x,y)=>x+(y-x)*j/N,w=g(fra.width,m.width),h=g(fra.height,m.height),s=w/W,c=Math.max(0,(w-h)/2);return{transform:`translate(${g(fra.left,m.left)}px,${g(fra.top,m.top)-c}px) scale(${s})`,clipPath:`inset(${c/s}px 0px round ${g(4,0)/s}px)`}});
  const x={b,n,m,inne:false,byttet:0},gaar=spOppe.length;spOppe.push(x);glSpill(b,K,{duration:420,easing:GLSTOR,fill:'forwards'}).finished.then(()=>x.inne=true,()=>{});if(!gaar)spPass();
}
// Går så lenge et cover ligger der. Det følger med når panelet ruller, og er borte med en gang når plassen er det.
function spPass(){
  const x=spOppe.at(-1),e=SANGPAN.o.aapen()&&document.querySelector('#view .spst'),r=e&&e.getBoundingClientRect(),nå=performance.now(),bort=L=>{for(const y of L)y.b.remove()};if(!x)return;x.t||=nå;
  if(!r||Math.abs(r.width-x.m.width)>1||r.top<Math.max(document.querySelector('.bpn').getBoundingClientRect().top,$('main').getBoundingClientRect().top)-1){bort(spOppe);spOppe=[];return}
  for(const y of spOppe)y.b.style.translate=`${r.left-y.m.left}px ${r.top-y.m.top}px`;if(x.inne&&spOppe.length>1)bort(spOppe.splice(0,spOppe.length-1));if(!x.byttet&&spValgt(x.n))x.byttet=nå;
  // Det nye coveret under er tonet inn 300 ms etter byttet. Kom sangen aldri, toner coveret bort igjen.
  if(x.inne&&x.byttet&&nå-x.byttet>=300){bort(spOppe);spOppe=[];return}
  if(!x.byttet&&nå-x.t>(['finner','aapnet'].includes(LSTS.s)?8e3:3e3)){for(const y of spOppe){const d=()=>y.b.remove();glSpill(y.b,[{opacity:1},{opacity:0}],{duration:160,fill:'forwards'}).finished.then(d,d)}spOppe=[];return}
  requestAnimationFrame(spPass);
}
const spCover=id=>`.spcv[data-id="${CSS.escape(id)}"]`,SANGPAN=sipLag({valgt:()=>spSang,sett:id=>{spSang=id;if(!id)spLyr=false;spFulgt=spNk()},rekke:()=>spListe,aapen:()=>page==='musikk'&&muFane==='musang'&&!muAdr().a,rad:id=>`.mql>li:has(${spCover(id)})`,fokus:spCover,deler:'#view .mql>li[data-sipd]'});
Object.assign(ARDO,{spapne:SANGPAN.veksle,splyr:()=>{spLyr=!spLyr;draw()}});
