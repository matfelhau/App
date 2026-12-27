/* Siden for et spill: fanene, øktene og bildene på hver sin fane, uka time for time, og ukeduellen mot et annet spill. Settes inn foran start.js av build.py. */
// store.sider[spill].duell er spillet det møter. Fanen huskes bare så lenge siden er åpen.
let sgFane='',sgAlleOkter=0;
const SGFANER={'':['Overview','layout-grid'],okter:['Sessions','history'],bilder:['Screenshots','image'],prest:['Achievements','trophy'],verden:['Your worlds','pickaxe']};
// En fane uten innhold vises ikke. Er det bare Overview igjen, trengs ingen faner.
const sgPrest=()=>prStand(medNavn(sideNavn)),sgFanene=S=>['',...(S.length?['okter']:[]),...(SBV.length?['bilder']:[]),...(sgPrest()?['prest']:[]),...(mcHer()?['verden']:[])];
const sgFaneRad=(S,ikon=true)=>{const A=sgFanene(S),g=sgPrest(),tall={verden:MC?.t&&mcVerdenene().length?nf(mcVerdenene().filter(w=>w.tall).length):'',okter:nf(S.length),bilder:nf(SBV.length),prest:g?.m==='har'?`${nf(prAntall(g.g))} of ${nf(g.g.s.length)}`:g?.m==='tall'?nf(prTallene(g.g).length):''};return A.length<2?'':A.map(k=>`<button data-do="sgfane" data-id="${k}" aria-pressed="${sgFane===k}">${ikon?ic(k==='prest'&&g.m==='tall'?'trending-up':SGFANER[k][1]):''}${k==='prest'&&g.m==='tall'?'Stats':SGFANER[k][0]}${ikon&&tall[k]?`<span>${tall[k]}</span>`:''}</button>`).join('')};

/* Øktene, måned for måned */
const SGOKT=40;
function sgOktfane(x,S){
  const vis=[...S].reverse().slice(0,SGOKT*(sgAlleOkter+1)),M=new Map,maks=Math.max(1,...S.map(o=>o.m)),år=iAar();for(const o of S){const k=key(o.s).slice(0,7);const m=M.get(k)||M.set(k,{n:0,m:0,L:[]}).get(k);m.n++;m.m+=o.m}for(const o of vis)M.get(key(o.s).slice(0,7)).L.push(o);
  const del=[...M].filter(([,m])=>m.L.length).sort((a,b)=>b[0].localeCompare(a[0])).map(([k,m])=>`<section>${hdr(fmt(from(k+'-01'),{month:'long',...(k.startsWith(år)?{}:{year:'numeric'})}),`${dur(m.m)} in ${fl(m.n,'session')}`)}<div class="sgol">${m.L.map(o=>`<div><b>${fmt(o.s,{weekday:'short',...SH}).replace(',','')}</b><span class="m">${klok(o.s)} to ${klok(o.e)}</span><span class="m el">${esc(o.k||'')}</span><span class="bar"><i style="width:${o.m/maks*100}%"></i></span><b>${dur(o.m)}</b></div>`).join('')}</div></section>`).join('');
  return del+`<section class="sgmer">${vis.length<S.length?`<button class="bt" data-do="sgflere">Show more</button>`:''}<button class="bt" data-do="spillokt" data-id="${esc(x.id)}">Open in Sessions</button></section>`;
}
/* Bildene fra spillet, måned for måned */
const SGBILDER=60;
function sgBildefane(){
  const vis=SBV.slice(0,SGBILDER*(sgAlleOkter+1)),M=new Map;for(const b of vis){const k=key(b.t).slice(0,7);M.has(k)||M.set(k,[]);M.get(k).push(b)}
  return[...M].map(([k,L])=>`<section>${hdr(fmt(from(k+'-01'),{month:'long',...(k.startsWith(iAar())?{}:{year:'numeric'})}),fl(SBV.filter(b=>key(b.t).startsWith(k)).length,'picture'))}<div class="sbg sgbg">${L.map(b=>`<div class="sbt">${sbRute({id:'g'+b.id,L:[b]},{ring:false,klokke:true})}</div>`).join('')}</div></section>`).join('')+`<section class="sgmer">${vis.length<SBV.length?`<button class="bt" data-do="sgflere">Show more</button>`:''}<button class="bt" data-do="sgalle">Open in Screenshots</button></section>`;
}

/* Ruter for uke ganger timer. R er radene, [navn, langt navn, 24 tall i minutter]. Brukes også av andre sider. */
function timekart(R){
  const maks=Math.max(1,...R.flatMap(r=>r[2])),H=Array.from({length:24},(_,h)=>add(R.map(r=>r[2][h]))),T=Math.max(1,...H),sum=add(H)||1;
  return`<div class="tkart" role="img" aria-label="Hours of the day">${R.map(([kort,langt,L])=>`<span class="m">${kort}</span>${L.map((m,h)=>`<i${m>=1?` style="--m:${Math.round(15+Math.sqrt(m/maks)*85)}%"`:''} data-tip="${esc(langt)}, ${p2(h)} to ${p2(h+1)}\n${m>=1?dur(m):'Nothing'}"></i>`).join('')}`).join('')}<span></span>${H.map((m,h)=>`<u data-tip="${p2(h)} to ${p2(h+1)}\n${Math.round(m/sum*100)}% of the time"><s style="height:${m/T*100}%"></s></u>`).join('')}<span></span>${Array.from({length:8},(_,i)=>`<em>${p2(i*3)}</em>`).join('')}</div>`;
}
// Minuttene i hver time for et spill, dag for dag. Dager fra før timene ble lagret, og dagen lagringen begynte midt i, regnes ut av øktene.
function sgTimene(n,S,rad){
  const R={},inn=(k,h,m)=>{const r=R[rad(k)]||=Array(24).fill(0);r[h]+=m},har=new Set,oktdag=new Set(S.flatMap(o=>[key(o.s),key(o.e-1)]));
  for(const k in store.days){const t=store.days[k].t;if(!t||!has(t,n)||oktdag.has(k)&&add(Object.values(t[n]))+1<(store.days[k].a?.[n]||0))continue;har.add(k);for(const h in t[n])if(+h>=0&&+h<24)inn(k,+h,t[n][h])}
  for(const o of S)for(let t=o.s;t<o.e;){const neste=Math.min(o.e,new Date(t).setMinutes(60,0,0)),k=key(t);if(!har.has(k))inn(k,new Date(t).getHours(),(neste-t)/6e4*Math.min(1,o.m*6e4/Math.max(1,o.e-o.s)));t=neste}
  return R;
}
const SGDAG=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];let sgKart='uke';
function sgTime(n,S){
  const uke=sgKart==='uke',R=sgTimene(n,S,uke?k=>(from(k).getDay()+6)%7:k=>+k.slice(5,7)-1),MN=i=>fmt(new Date(2026,i,1),{month:'long'}),navn=i=>uke?SGDAG[i]:MN(i),I=Array.from({length:uke?7:12},(_,i)=>i).filter(i=>uke||R[i]),rader=I.map(i=>[navn(i).slice(0,3),navn(i),R[i]||Array(24).fill(0)]),sum=add(rader.flatMap(r=>r[2]));if(sum<60)return'';
  let b=[0,0,-1];for(const i of I)(R[i]||[]).forEach((m,h)=>{if(m>b[2])b=[i,h,m]});
  return`<section>${hdr('The week, hour by hour',`You play the most ${uke?`on ${navn(b[0])}s`:`in ${navn(b[0])}`} around ${p2(b[1])}`,`<div class="ss" role="group" aria-label="Rows">${[['uke','Weekdays'],['mnd','Months']].map(([k,t])=>`<button data-do="sgkart" data-id="${k}" aria-pressed="${sgKart===k}">${t}</button>`).join('')}</div>`)}${timekart(rader)}</section>`;
}

/* Ukeduellen. Tiden er den samme som i ligaen, fra mandag til nå. Et skjult spill er aldri med. */
const sgKanMot=()=>{const S=nSkjult();return k=>catOf(k)==='Spill'&&!S(k)&&!S(medNavn(k).n)};
function sgDuell(n){
  const d=sgInfo(n).duell;if(!d||d===n||!has(store.apps,d)||!sgKanMot()(d))return'';
  const u=mandag(Date.now()),a=minutter(n,u,7),b=minutter(d,u,7),x=medNavn(n),y=medNavn(d),l=store.league,lik=l&&lHva(l)==='tid'&&Array.isArray(l.lag)&&l.lag.includes(n)&&l.lag.includes(d),sum=a+b,seier=Math.abs(a-b)<UAVGJORT?'':a>b?n:d;
  const side=(g,s,m)=>`<div>${spillIko(g)}<div><b>${dur(m)}</b><span class="m el">${s===n?esc(vis(s)):tilSpill(s)}</span></div></div>`;
  return`<section>${hdr(`This week against ${esc(vis(d))}`,sum<1?'Neither has been played since Monday':`${seier?`${esc(vis(seier))} leads by ${dur(Math.abs(a-b))}`:'It is a draw so far'}${lik?'. The same hours as in the league':''}`,`<button class="bt" data-do="sgduell" id="sgduell" aria-haspopup="menu">Change game${ic('chevron-down')}</button>`)}<div class="sgdu">${side(x,n,a)}<div class="sgdb" aria-hidden="true"><i style="flex:${sum<1?1:Math.max(a,sum*.01)};--c:${spillTone(x)}"></i><i style="flex:${sum<1?1:Math.max(b,sum*.01)};--c:${spillTone(y)}"></i></div>${side(y,d,b)}</div></section>`;
}
function sgDuellMeny(fra){
  const n=sgHvem(),d=sgInfo(n).duell,u=mandag(Date.now()),l=store.league?.lag||[],kan=sgKanMot(),A=Object.keys(store.apps).filter(k=>k!==n&&kan(k)).map(k=>[k,minutter(k,u,7),span(89,0,'a:'+k)]).filter(q=>q[2]>=1||l.includes(q[0])).sort((a,b)=>b[1]-a[1]||b[2]-a[2]).slice(0,10);
  sgMeny(fra,[...A.map(([k,m])=>[ico(k),vis(k),()=>sgSett(n,{duell:k}),{h:m>=1?dur(m):'',valgt:k===d}]),...(d?[null,['x','Remove from the page',()=>sgSett(n,{duell:undefined})]]:[])]);
}
const FANEDO={sgfane:k=>{sgFane=k;sgAlleOkter=0;sgListe=null;const m=$('main'),r=document.querySelector('.sgfa')?.getBoundingClientRect().top,sm=$('sgfl')?.classList.contains('paa');draw();if(sm&&r!==undefined){const e=document.querySelector('.sgfa');if(e)m.scrollTop+=e.getBoundingClientRect().top-m.getBoundingClientRect().top-56}},
  sgflere:()=>{sgAlleOkter++;draw()},sgkart:k=>{sgKart=k;draw()},sgduell:()=>sgDuellMeny('sgduell')};
