/* Tallene på bildet øverst på siden for et spill, og boksen som åpner seg når du trykker på et av dem (Mathias valgte A 2.1.2027, bi-rolig). Settes inn foran start.js av build.py. */
// sgtI er tallet som er åpent, og sgtX er hvor langt fra venstre boksen står.
let sgtI=-1,sgtX=0;
const sgtSum=L=>add(L.filter(y=>catOf(y.n)==='Spill').map(y=>y.m)),sgtMnd=(k,o={})=>fmt(from(k),{month:'long',...(k.startsWith(iAar())?{}:{year:'numeric'}),...o});
// Hvert tall er {b: tallet, m: ordet under, mot: mot et annet spill, h: overskriften i boksen, v: mer ved siden av tallet, f: linjen under, R: radene som \n og \t, k: knappene}.
function sgtTall(x,n,g,S){
  const A=sgTid?samling(sgTid):samling(),i=A.find(y=>y.n===n)||{m:0,long:0},spill=catOf(n)==='Spill',d=sgMot(n),g2=d&&(A.find(y=>y.n===d)||{m:0,long:0}),uke=span(6,0,'a:'+n),mot=(v,a,b,t)=>d?sgForskjell(v,t(Math.abs(v))+a,t(Math.abs(v))+b):'',tid=v=>dur(v)+' ',dager=v=>fl(v,'day')+' ',V=i.m<600?dur(i.m):tt(i.m);
  const naar=sgTid?sgTid.length===4?`In ${sgTid}`:`In ${sgtMnd(sgTid+'-01',{year:'numeric'})}`:'',dagtall=k=>add(maalteDager().filter(t=>t.startsWith(sgTid)&&has(store.days[t].a,k)&&store.days[t].a[k]>=1).map(()=>1));
  const L=[{b:V,m:'played',mot:d?mot(visDiff(i.m,g2.m),'ahead','behind',tid):'',h:'Played'+sgPlass(n),v:sgSoyler(n),f:naar||(uke>=1?sgUke(n,uke):x.sist?'Not played the last 7 days':sgLinje(x)),R:sgMaaltip(n,i.m)+(i.long?`\nLongest session\t${dur(i.long)}`:'')}];
  // I dag, eller sist. I en måned eller et år står dagene du spilte.
  if(sgTid){const s=dagtall(n);L.push({b:nf(s),m:s===1?'day played':'days played',mot:d?mot(s-dagtall(d),'more','fewer',dager):'',h:'Days played',f:naar,R:sgDagTip(n).split('\n').slice(1).filter(r=>sgTid.length===4?/\d{4}\t/.test(r)?r.includes(sgTid):sgTid===iAar():r.startsWith(sgtMnd(sgTid+'-01'))).join('\n')})}
  else{const t=sgLinje(x),k=x.sist?key(x.sist):'',m=/^(.+) today$/.exec(t),s=/^Last played (.+)$/.exec(t);if(k)L.push({b:m?m[1]:t==='Playing now'?'Now':s?s[1]:t,m:m?'today':t==='Playing now'?'playing':'last played',h:m||t==='Playing now'?'Today':'Last played',f:fmt(from(k),{weekday:'long',day:'numeric',month:'long',...(k.startsWith(iAar())?{}:{year:'numeric'})}),R:sgLinjeTip(x).split('\n').slice(1).join('\n'),k:`<button class="bt" data-do="sgdag" data-id="${k}">${ic('calendar-days')}See the day</button>`})}
  if(spill){const a=sgPst(i.m,sgtSum(A));L.push({b:a,m:'of your gaming',mot:d?mot(Math.round(i.m/Math.max(1,sgtSum(A))*100)-Math.round(g2.m/Math.max(1,sgtSum(A))*100),'more','less',v=>nf(v)+(v===1?' point ':' points ')):'',h:'Of your gaming',f:naar||`Since ${nearT(+from(maalteDager().slice().sort()[0]||key(Date.now())))}`,R:`All your games\t${tt(sgtSum(A))}\n${visX(x)}\t${V}\nOf everything on your PC\t${sgPst(i.m,add(A.map(y=>y.m)))}`})}
  const r=besteRekke(n,sgTid);if(r.b)L.push({b:fl(r.b,'day'),m:'best streak',mot:d?mot(r.b-besteRekke(d,sgTid).b,'longer','shorter',dager):'',h:'Best streak',f:r.naa?'Right now':`In ${sgtMnd(r.slutt)}`,R:sgBestTip(n,r).split('\n').slice(2).join('\n'),k:`<button class="bt" data-do="sgrekke" aria-pressed="${sgRekke}">${ic('calendar')}Show the days in the graph</button>`});
  // Et tall fra spillet kan stå i stedet for et av dem (presttall.js).
  const P=ptMitt(x),T=P?prTallene(P):[],W=T.length?valgtFor(store.sgtall,x)||{}:{};if(!T.length)return L;
  return L.map((t,j)=>{const o=T.find(o=>o.k===W[j]),velg=`<button class="bt" data-do="ptvelg" data-id="${j}" aria-haspopup="menu">${ic('gamepad-2')}Show another number</button>`;if(!o)return{...t,k:(t.k||'')+velg};
    const u=ptUka(x,P,o.k);return{b:ptGrei(o.v),m:esc(o.n),mot:'',h:esc(o.n),f:u>0?`${ptGrei(u)} more the last 7 days`:`Updated ${prSist(P.t)}`,R:'',k:velg}});
}
const sgtRad=L=>L.length?`<div class="sgtn" role="group" aria-label="Your numbers">${L.map((t,i)=>`<button data-do="sgtall" data-id="${i}" aria-expanded="${sgtI===i}"><b>${t.b}</b><span>${t.m}</span>${t.mot?`<small>${t.mot}</small>`:''}</button>`).join('')}</div>`:'';
function sgtBoks(L){
  const t=L[sgtI];if(!t)return'';const R=t.R?t.R.split('\n').map(r=>r.split('\t')):[];
  return`<div class="sgtb" role="group" aria-label="${t.h.replace(/<.*/,'')}" style="left:${sgtX}px"><h3>${t.h}</h3><div class="sgtv"><b>${t.b}</b>${t.v||''}</div><p class="m">${t.f}</p>${R.length?`<dl>${R.map(([a,b])=>b===undefined?`<div class="m">${esc(a)}</div>`:`<div><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl>`:''}${t.k?`<div class="sgtk">${t.k}</div>`:''}</div>`;
}
const sgtLukk=()=>{if(sgtI<0)return null;const k=document.querySelector(`[data-do=sgtall][data-id="${sgtI}"]`);sgtI=-1;document.querySelector('.sgtb')?.remove();k?.setAttribute('aria-expanded','false');return k};
/* ---------- Plassen i League og kursen i Game Market, på About ---------- */
// sgBors regner ut alle kursene. Rett etter start og for en gammel dag ventes det til knappen trykkes, ellers stopper siden opp.
function sgtLiga(n){const l=loaded||demo?liga():null;return l&&Array.isArray(l.lag)&&l.lag.length>=3&&l.lag.includes(n)&&Array.isArray(l.hist)&&l.uke===mandag(Date.now())?l:null}
const sgtPris=()=>sgDato?sgDatoK.pris||(()=>null):sgPriser(),sgtOmHar=x=>{const n=sideFor(x);return sgErSpill(x)&&(!!sgtLiga(n)||!!sgtPris()(n))};
function sgtOm(x){
  const n=sideFor(x),K=[],d=sgMot(n),l=sgErSpill(x)&&sgtLiga(n),pris=sgErSpill(x)?sgtPris():()=>null;
  if(l){const T=stilling(l,l.uke),p=T.findIndex(y=>y.n===n),f=l.hist.at(-1)?.L.indexOf(n)??-1,q=d?T.findIndex(y=>y.n===d):-1;K.push(['trophy','or','League',plassNr(p+1),`<button class="kf sgk2" data-do="sgliga" aria-label="Open League"></button>`,q>=0?sgForskjell(q-p,`${fl(q-p,'place')} ahead`,`${fl(p-q,'place')} behind`):f<0?l.hist.length?'New this week':'The first week':f===p?'Same as last week':`${f>p?'Up':'Down'} ${Math.abs(f-p)===1?'one place':fl(Math.abs(f-p),'place')}`])}
  if(pris(n)){const e=eier(n),[nå,igår]=pris(n),q=d&&pris(d);K.push(['trending-up','gr','Game Market',nå===null?'–':ett(nå),(igår===null?'':`<span class="d">${pst(nå,igår)}</span>`)+(nå!==null&&(sgDato||sgKursVent()?!mkSkjult(n):sgBors(n))?`<button class="kf sgk2" data-do="sgbors" aria-label="Open ${esc(vis(n))} on Game Market"></button>`:''),nå!==null&&q&&q[0]!==null?(q=>sgForskjell(q,`${ett(q)} points higher`,`${ett(-q)} points lower`))(Math.round((nå-q[0])*10)/10):e?fl(e,'share'):'No shares'])}
  return K.length?kpi(K):'';
}
document.addEventListener('pointerdown',e=>{if(sgtI>=0&&!e.target.closest?.('.sgtb,.sgtn,#smeny,#sunder,#dlg'))sgtLukk()});
document.addEventListener('keydown',e=>{if(e.key!=='Escape'||sgtI<0||$('smeny')||$('dlg').open||!$('view').contains(e.target)&&e.target!==document.body)return;e.preventDefault();e.stopPropagation();sgtLukk()?.focus({preventScroll:true})});
addEventListener('hashchange',()=>{sgtI=-1});addEventListener('resize',()=>sgtLukk());
const SGTDO={sgtall:i=>{const k=document.querySelector(`[data-do=sgtall][data-id="${i}"]`),b=k?.getBoundingClientRect(),h=k?.closest('.he').getBoundingClientRect(),v=k?.closest('.hs').getBoundingClientRect().left;if(+i===sgtI||!b)return void sgtLukk();sgtI=+i;const w=Math.min(340,h.width);sgtX=Math.round(h.left-v+Math.max(0,Math.min(h.width-w,b.left-h.left+b.width/2-w/2)));draw();document.querySelector('.sgtb')?.scrollIntoView({block:'nearest'})},
  sgliga:()=>{velgFane('league');location.hash='challenges'}};
