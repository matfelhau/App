/* Siden for et spill, slik den var en dag før i dag: streken i History, linjen med datoen, og regningen som gjør at hver fane tegnes som om det var den kvelden. Settes inn foran start.js av build.py. */
// sgDato er dagen siden vises for, eller '' når den viser i dag. Den huskes aldri, og nullstilles når du går ut av siden.
let sgDato='',sgDatoK=null,sgDatoTegn=0,sgDatoInne=false;
const SGDATOMIN=14,sgDatoSlutt=()=>+from(pluss(sgDato,1))-1,sgDatoNavn=(k=sgDato)=>fmt(from(k),{weekday:'long',day:'numeric',month:'long',year:'numeric'});
// En økt som gikk over midnatt, slik den var da dagen var slutt. Bare i kopien: økta i store røres aldri.
function sgDatoKutt(o,t){
  if(!(o.e>t))return o;const m=eoDeler(o,t)[0],ut={...o,e:t,m,j:undefined};if(Array.isArray(o.b))ut.b=o.b.filter(p=>p[0]<t).map(([a,b])=>[a,Math.min(b,t)]);
  if(o.mu)ut.mu=moRaa(o).filter(p=>p[1]*1e3<t).flat();if(o.ap)ut.ap=Object.fromEntries(Object.entries(o.ap).map(([n,x])=>[n,o.m>0?x*m/o.m:0]));return ut;
}
// Alt som er lagret med dato, uten det som kom etterpå. Timene fra før MAYA har ingen dato, så de er ikke med her.
function sgDatoLager(s,k,til){
  const kutt=(o,ok)=>Object.fromEntries(Object.entries(o||{}).filter(ok)),u=mandag(from(k)),ut={...s,days:kutt(s.days,([d])=>d<=k),sess:s.sess.filter(o=>o.s<=til).map(o=>sgDatoKutt(o,til+1)),foer:{},pass:[],serier:kutt(s.serier,([y])=>y<k.slice(0,4)),
    mester:Object.fromEntries(Object.entries(s.mester||{}).map(([n,L])=>[n,L.map(d=>d&&d<=k?d:'')])),fullfort:(s.fullfort||[]).filter(f=>!f.d||f.d<=k)};
  if(Array.isArray(s.market))ut.market=s.market.filter(h=>h[0]<=til);
  // Ligaen har lagret hvem som spilte hver uke. En uke fra før ligaen har ingen tabell.
  const l=s.league;if(l&&Array.isArray(l.hist)&&Array.isArray(l.lag)){const lag=l.uke===u?l.lag:l.hist.find(h=>h.u===u)?.L;ut.league=lag?{...l,uke:u,lag:[...lag],ut:{},hist:l.hist.filter(h=>h.u<u)}:null}
  if(s.cup)ut.cup={...s.cup,uke:u,L:[],hist:(s.cup.hist||[]).filter(h=>h.u<u)};return ut;
}
// Prestasjonene du hadde da, og tallene fra Steam slik de sto. Uten en endring før den dagen vet MAYA ikke hva tallene var.
function sgDatoPrest(P,til){
  if(!P)return P;const ut={};for(const[id,g]of Object.entries(P)){const h=g.h||[],S=h.some(q=>q[0]<=til)?new Map(g.tall):new Map;if(S.size)for(const[t,f]of[...h].reverse())if(t>til)for(const k in f)S.set(k,f[k]);
    ut[id]={...g,p:(g.p||[]).filter(q=>q[1]*1e3<=til),tall:[...S],h:h.filter(q=>q[0]<=til)}}return ut;
}
// Mens f går, er både tallene og klokka slik de var. Det skjer i ett strekk, så ingenting annet i MAYA ser det, og ingenting kan lagres.
function medDato(f){
  if(!sgDato||sgDatoInne||page!=='spill'||!sideNavn)return f();const til=sgDatoSlutt(),foer=[store,PR,cur,loaded,bibBuf],Ekte=Date;
  sgDatoInne=true;store=sgDatoLager(store,sgDato,til);PR=sgDatoPrest(PR,til);cur=null;loaded=false;bibBuf={B:null,M:new Map};
  globalThis.Date=class extends Ekte{constructor(...a){a.length?super(...a):super(til)}static now(){return til}static foer=true};
  try{return f()}finally{globalThis.Date=Ekte;[store,PR,cur,loaded,bibBuf]=foer;sgDatoInne=false}
}
/* ---------- Streken ---------- */
// Regnes av i dag, for kurven og fanene er de samme uansett hvor streken står.
function sgDatoFast(){
  const x=medNavn(sideNavn),n=sideFor(x),S=maalteOkter().filter(s=>s.n===n&&s.m>=1);sgBildene(x);const F=sgFanene(S),A=sgForst(n);if(A<SGDATOMIN){sgDato='';return}
  const fra=key(dayAt(A)),N=A-1,g=N>=63?7:1,B=[];for(let a=A;a>=1;a-=g){const b=Math.max(1,a-g+1);B.push([(A-(a+b)/2)/N*100,span(a,b,'a:'+n)/(a-b+1)])}
  const M=Math.max(1,...B.map(q=>q[1])),P=B.map(([p,m])=>[p,96-m/M*88]);P[0][0]=0;P.at(-1)[0]=100;const L=[];let sist=-9;for(let k=fra.slice(0,7);k<=key(dayAt(1)).slice(0,7);k=mndFlytt(k,1)){const p=Math.max(0,until(k+'-01')+A)/N*100;if(p-sist<8||p>95)continue;sist=p;L.push(`<span style="left:${p.toFixed(2)}%">${fmt(from(k+'-01'),{month:'short'})}${k.endsWith('-01')?' '+k.slice(0,4):''}</span>`)}
  sgDatoK={n,F,fra,N,foer:foer(n),kurve:`<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path class="f" d="${curve(P)}L100 100L0 100Z"/><path class="c" d="${curve(P)}"/></svg>`,mnd:L.join('')};if(sgDato<fra)sgDato=fra;
}
const sgDatoNr=()=>until(sgDato)-until(sgDatoK.fra),sgDatoKnapp=n=>!sgDato&&sgForst(n)>=SGDATOMIN?`<span class="sgmv sgdtk"><button class="bt" data-do="sgdato" id="sgdatok" aria-label="See the page as it was" title="See the page as it was">${ic('history')}See the page as it was</button></span>`:'';
const sgDatoLinje=()=>sgDato?`<section class="sgdl"><div role="status">${ic('history')}<b id="sgdtn">${sgDatoNavn()}</b></div><button class="bt" data-do="sgdatoslutt" id="sgdatos">${ic('rotate-ccw')}Back to today</button></section>`:'';
/* ---------- Tallene, kortet og øktene den dagen ---------- */
function sgDatoTall(x,S){
  const n=sideFor(x),g=samling().find(y=>y.n===n),m=g?.m||0,uke=span(6,0,'a:'+n),r=besteRekke(n),L=sgRekken(),i=L.findIndex(y=>y.n===n),mot=i?L[i-1]:L[1],foer=sgDatoK.foer,K=[['clock','bl','Played',tt(m),'',foer>=1?`And ${tt(foer)} from before MAYA`:uke>=1?`${dur(uke)} that week`:'Not played that week']];
  if(i>=0&&L.length>1)K.push(['trophy','or','Among your games',plassNr(i+1),'',`${tt(Math.abs(m-mot.m))} ${i?'behind':'ahead of'} ${esc(vis(mot.n))}`]);
  K.push(['history','gr','Sessions',nf(S.length),'',S.length?`${dur(add(S.map(o=>o.m))/S.length)} on average`:'None saved one by one'],['calendar','li','Best streak',fl(r.b,'day'),'','Up to that day']);
  const ak=aaretsKort(n)||g,A=[...S].reverse().slice(0,5),maks=Math.max(1,...A.map(o=>o.m)),k=ak&&sgErSpill(x)&&!sgInfo(n).ikkekort?`<section><div class="kk">${kort(ak,false,'dag:'+(ak.serie||'')+':')}</div></section>`:'';
  return kpi(K)+`<div class="r ssd">${k}<section>${hdr('The last sessions you had then','')}${A.length?`<div class="sgol">${A.map(o=>`<button data-do="eogaa" data-id="${mid(o)}"><b>${fmt(o.s,{weekday:'short',...SH}).replace(',','')}</b><span class="m">${klok(o.s)} to ${klokE(o)}</span><span></span><span class="bar"><i style="width:${o.m/maks*100}%"></i></span><b>${dur(o.m)}</b></button>`).join('')}</div>`:empty('No sessions saved one by one by then.')}</section></div>`;
}
const sgDatoDel=(x,S)=>!sgDato?'':`<section class="sgdg0"><div class="sgdk0" style="--p:${(sgDatoNr()/sgDatoK.N*100).toFixed(3)}%">${sgDatoK.kurve}<div class="paa" aria-hidden="true">${sgDatoK.kurve}</div><i class="str" aria-hidden="true"></i><input type="range" id="sgdatod" min="0" max="${sgDatoK.N}" value="${sgDatoNr()}" aria-label="Day" aria-valuetext="${sgDatoNavn()}"></div><div class="sgdm" aria-hidden="true">${sgDatoK.mnd}</div></section><div id="sgdt">${sgDatoTall(x,S)}</div>`;
// Mens du drar, byttes bare datoen, tallene, kortet og øktene. Resten av siden følger med når du slipper.
function sgDatoFlytt(i){
  sgDato=pluss(sgDatoK.fra,i);const d=$('sgdatod');d.parentElement.style.setProperty('--p',(i/sgDatoK.N*100).toFixed(3)+'%');d.setAttribute('aria-valuetext',sgDatoNavn());$('sgdtn').textContent=sgDatoNavn();
  sgDatoTegn||=requestAnimationFrame(()=>{sgDatoTegn=0;const e=$('sgdt');if(!sgDato||!e)return;e.innerHTML=medDato(()=>{const x=medNavn(sideNavn),n=sideFor(x);return sgDatoTall(x,maalteOkter().filter(s=>s.n===n&&s.m>=1).sort((a,b)=>a.e-b.e))});kortInn(e)});
}
const sgDatoRen=()=>{sgListe=sgVindu=sgTrykt=null;sgHist=sgRekke=false;sgMnd=sgMndN='';sgRingM='';sgAlleOkter=0};
document.addEventListener('input',e=>{if(e.target.id==='sgdatod'&&sgDatoK)sgDatoFlytt(+e.target.value)});
document.addEventListener('change',e=>{if(e.target.id==='sgdatod'&&sgDato){sgDatoRen();draw()}});
/* ---------- Ingenting kan endres ---------- */
// Det som bare viser noe, eller går til en annen side, virker. Alt annet er sperret til du er tilbake i dag.
const SGDATOJA=new Set('sgtall sgliga sgfane sgdatoslutt sgkart sgkartv sgrute sgrutel sgrutes sgflere sgmndv sgmndhopp sgutvalg sgseire sgvant eogaa prmnd prdel pralle dklzoom dklalt dklmnd sguke sglukk sgrekke sgtid sgaarv sgringm sgmaaned sgaar sgdag spillokt tilkort ombilde'.split(' '));
function sgDatoHode(){
  medDato(sgHode);if(!sgDato||page!=='spill'||!sideNavn)return;
  document.querySelectorAll('#head [data-do],#view [data-do]').forEach(b=>{if(!SGDATOJA.has(b.dataset.do))b.setAttribute('aria-disabled','true')});
}
document.addEventListener('contextmenu',e=>{if(sgDato&&page==='spill'&&e.target.closest?.('#view,#head')){e.preventDefault();e.stopImmediatePropagation()}},true);
const SGDATODO={sgdato:()=>{const n=sgHvem(),A=sgForst(n);if(A<SGDATOMIN)return;sgDatoRen();sgUtvalg='';sgDato=key(dayAt(Math.round(A/2)));draw();$('main').scrollTop=0;$('sgdatod')?.focus({preventScroll:true})},
  sgdatoslutt:()=>{sgDato='';sgDatoK=null;sgDatoRen();draw();$('sgdatok')?.focus({preventScroll:true})}};
