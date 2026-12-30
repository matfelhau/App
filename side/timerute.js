/* Time and stats: Hour by hour, og spillene nederst som kort eller tabell. Settes inn foran start.js av build.py. */
// trPaa er om rutene vises i stedet for Your days og Time of day, trRad er ukedager eller måneder, gsVis er kort eller tabell, og gsLik om alle kurvene har samme målestokk.
let trPaa=false,trRad='uke',gsVis='kort',gsLik=false,gsSort={k:'sum',ned:true},gsKol=['uke','okter','lengst','sist'],gsMeny=false;
try{const L=localStorage;trPaa=L.getItem('altmulig-timerute')==='1';if(L.getItem('altmulig-timerad')==='mnd')trRad='mnd';if(L.getItem('altmulig-spillvis')==='tabell')gsVis='tabell';gsLik=L.getItem('altmulig-likskala')==='1';const k=JSON.parse(L.getItem('altmulig-spillkol')||'null');if(Array.isArray(k))gsKol=k.filter(x=>['uke','mnd','okter','snitt','lengst','sist','kort'].includes(x))}catch{}
const tsHusk=(k,v)=>{try{localStorage.setItem('altmulig-'+k,v)}catch{}};
/* ---------- Timene for alle spillene ---------- */
// Minuttene for hvert spill, dag og time: [dag, spill, time, minutter]. Summen for en dag er alltid den som er målt, også for skjulte spill, som vis() kaller «Hidden game». h er -1 når timen ikke er kjent.
let tdMin=null;
// Typene er med i nøklene, så et spill som blir skjult eller får en annen type, er borte med en gang.
const tdTyper=()=>Object.values(store.apps).map(a=>a?.c).join();
function timeData(fra,til){
  const id=[fra,til,store.sess.length,key(Date.now()),Math.floor(Date.now()/6e4),uten.size,(store.skjulte||[]).length,tdTyper()].join('|');if(tdMin?.id===id&&tdMin.d===store.days)return tdMin.R;
  const ok=haSpill,N=new Map,R=[],T=new Map;for(const k in store.days)if(k>=fra&&k<=til)for(const n in store.days[k].a)if(store.days[k].a[n]>0&&ok(n))N.set(n,1);const O=new Map;for(const s of gameSess())if(N.has(s.n)&&s.e>=+from(fra))O.has(s.n)?O.get(s.n).push(s):O.set(s.n,[s]);
  for(const n of N.keys())T.set(n,sgTimene(n,O.get(n)||[],k=>k));
  for(const k in store.days)if(k>=fra&&k<=til)for(const n in store.days[k].a){const m=store.days[k].a[n];if(!(m>0)||!ok(n))continue;const L=T.get(n)?.[k],s=L?add(L):0;if(s<=0)R.push([k,n,-1,m]);else L.forEach((x,h)=>{if(x>0)R.push([k,n,h,x/s*m])})}
  tdMin={id,d:store.days,R};return R;
}
// Rutene: fargen er spillet som eier timen, og styrken er hvor mye tid det er. L er radene [kort navn, langt navn, id], og rad gir raden for en dag.
function eierkart(R,L,rad,gjor=''){
  EKBAK.clear();let fokus=0;
  const G=L.map(()=>Array.from({length:24},()=>new Map));for(const[k,n,h,m]of R){const i=rad(k);if(h<0||!G[i])continue;G[i][h].set(n,(G[i][h].get(n)||0)+m)}
  const S=G.map(r=>r.map(c=>add([...c.values()]))),mx=Math.max(1,...S.flat()),N=[...new Set(R.map(x=>x[1]))].map(n=>[n,add(R.filter(x=>x[1]===n).map(x=>x[3]))]).sort((a,b)=>b[1]-a[1]).map(x=>x[0]),F=Object.fromEntries(ulikeFarger(N.slice(0,8)).map((f,i)=>[N[i],f])),f=n=>F[n]||spillfarge(n),eier=c=>[...c].sort((a,b)=>b[1]-a[1])[0]?.[0],E=new Map;
  const rute=(c,i,h)=>{const m=S[i][h],n=eier(c);if(m>=1){E.set(n,(E.get(n)||0)+1);EKBAK.set(`${i}-${h}`,{t:`${L[i][1]}, ${p2(h)}:00 to ${p2((h+1)%24)}:00`,L:[...c].sort((a,b)=>b[1]-a[1]).filter(x=>x[1]>=1)})}const topp=[...c].sort((a,b)=>b[1]-a[1]).slice(0,3).map(([n,m])=>m>=1?`\n\u0001${n}\t${dur(m)}`:'').join('');return`<i${m>=1?` style="--k:${f(n)};--m:${Math.round(22+Math.sqrt(m/mx)*78)}%"`:''} ${m>=1?`data-ekt="${i}-${h}" role="button" tabindex="${fokus++?-1:0}" aria-label="${esc(L[i][1])}, ${p2(h)}:00, ${dur(m)}"`:''} data-tip="${esc(`${L[i][1]}, ${p2(h)}:00 to ${p2((h+1)%24)}:00\n${m>=1?'In all\t'+dur(m)+topp:'Nothing'}`)}"></i>`};
  const html=`<div class="tkart eier" role="group" aria-label="Hours of the day">${G.map((r,i)=>`${gjor?`<button class="m" data-do="${gjor}" data-id="${L[i][2]}">${L[i][0]}</button>`:`<span class="m">${L[i][0]}</span>`}${r.map((c,h)=>rute(c,i,h)).join('')}`).join('')}<span></span>${Array.from({length:8},(_,i)=>`<em>${p2(i*3)}</em>`).join('')}</div>`;
  return{html,S,eiere:[...E].sort((a,b)=>b[1]-a[1]).slice(0,6).map(([n,x])=>({n,x,f:f(n)}))};
}
const eierListe=E=>`<div class="fk eil">${E.map(e=>`<span><i style="background:${e.f}"></i>${esc(vis(e.n))}<span class="m">${fl(e.x,'hour')}</span></span>`).join('')}</div>`;
function timeruter(){
  const uke=trRad==='uke',nå=key(Date.now()),først=key(dayAt(Math.max(0,age()))),fra=uke?key(dayAt(Math.min(84,Math.max(0,age())))):[mndFlytt(nå.slice(0,7),-11)+'-01',først].sort()[1],R=timeData(fra,nå).filter(x=>!uten.has(x[1]));
  const M=[];for(let m=fra.slice(0,7);m<=nå.slice(0,7);m=mndFlytt(m,1))M.push(m);const L=uke?SGDAG.map((n,i)=>[n.slice(0,3),n+'s',i]):M.map(m=>[fmt(from(m+'-01'),{month:'short'}).slice(0,3),fmt(from(m+'-01'),{month:'long',year:'numeric'}),m]),rad=uke?k=>(from(k).getDay()+6)%7:k=>M.indexOf(k.slice(0,7)),e=eierkart(R,L,rad,uke?'':'trmnd');
  let b=[0,0,0];e.S.forEach((r,i)=>r.forEach((m,h)=>{if(m>b[2])b=[i,h,m]}));const ctl=`<div class="ctl"><div class="ss" role="group" aria-label="Rows">${[['uke','Weekdays'],['mnd','Months']].map(([k,t])=>`<button data-do="trrad" data-id="${k}" aria-pressed="${trRad===k}">${t}</button>`).join('')}</div><button class="bt" data-do="trpaa" id="trk">Back to days</button></div>`;
  return`<section class="trs">${hdr('Hour by hour',b[2]>=1?`Most ${uke?`on ${L[b[0]][1]}`:`in ${L[b[0]][1]}`} around ${p2(b[1])}:00`:'Shows up after an hour of games',ctl)}${b[2]>=1?e.html+eierListe(e.eiere):empty('Every hour you play gets a colour here.')}</section>`;
}
const trKnapp=()=>age()>=0&&gameSess().length?`<button class="bt" data-do="trpaa" id="trk">Hour by hour</button>`:'';
/* ---------- Spillene som tabell ---------- */
const GSKOL={uke:['This past week',x=>x.uke,v=>v>=1?dur(v):'–'],mnd:['Last 30 days',x=>x.mnd,v=>v>=1?dur(v):'–'],okter:['Sessions',x=>x.okter,v=>nf(v)],snitt:['Usual session',x=>x.snitt,v=>v>=1?dur(v):'–'],lengst:['Longest',x=>x.lengst,v=>v>=1?dur(v):'–'],sist:['Last played',x=>x.at===null?-1e9:x.at,(v,x)=>x.at===null?'Briefly':near(-x.at)],kort:['Next frame',x=>x.igjen,(v,x)=>x.igjen===1/0?'Has them all':`${dur(x.igjen)} left`]};
function gsTall(A){
  const O=new Map;for(const s of gameSess())if(s.m>=5||!O.has(s.n)){const L=O.get(s.n)||O.set(s.n,[]).get(s.n);L.push(s.m)}const u=group(6,0,'c:Spill','a'),m=group(29,0,'c:Spill','a'),ant=new Map;for(const s of gameSess())ant.set(s.n,(ant.get(s.n)||0)+1);
  return A.map(x=>{const L=(O.get(x.n)||[]).filter(q=>q>=5).sort((a,b)=>a-b),n=over(x.m);return{...x,uke:u.get(x.n)||0,mnd:m.get(x.n)||0,okter:ant.get(x.n)||0,snitt:L.length?L[L.length>>1]:0,lengst:x.long||0,igjen:n?n[1]*60-Math.round(x.m):1/0}});
}
function gsTabell(A){
  const T=gsTall(A),v=gsSort.k==='navn'?null:gsSort.k==='sum'?x=>x.m:GSKOL[gsSort.k]?.[1]||(x=>x.m),L=[...T].sort((a,b)=>v?(v(b)-v(a)||b.m-a.m)*(gsSort.ned?1:-1):vis(a.n).localeCompare(vis(b.n),'en')*(gsSort.ned?1:-1)),V=alleKort?L:L.slice(0,10);
  const h=(k,t)=>`<th aria-sort="${gsSort.k===k?gsSort.ned===(k!=='navn')?'descending':'ascending':'none'}"><span class="pch"><button data-do="gssort" data-id="${k}">${t}${gsSort.k===k?ic(gsSort.ned===(k!=='navn')?'arrow-down':'arrow-up'):''}</button></span></th>`;
  return`<div class="scroll"><table class="gst"><thead><tr>${h('navn','Game')}${h('sum','In all')}${gsKol.map(k=>h(k,GSKOL[k][0])).join('')}</tr></thead><tbody>${V.map(x=>`<tr><td>${name(x.n,true)}</td><td><b>${dur(x.m)}</b></td>${gsKol.map(k=>`<td>${GSKOL[k][2](GSKOL[k][1](x),x)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
}
const gsValg=()=>`<div class="ctl gsv">${page==='graf'||(store.grafer||[]).length||parKort()?'':'<button class="bt" data-do="gny">New graph</button>'}${gsVis==='tabell'?`<span class="kalw gsk"><button class="bt" data-do="gsmeny" aria-expanded="${gsMeny}" id="gsmk">${ic('sliders')}Columns</button>${gsMeny?`<div class="kal meny" role="group" aria-label="Columns">${Object.entries(GSKOL).map(([k,[t]])=>`<button role="checkbox" aria-checked="${gsKol.includes(k)}" data-do="gskol" data-id="${k}"><i class="hkb" aria-hidden="true">${ic('check')}</i>${t}</button>`).join('')}</div>`:''}</span>`:`<button class="bt" data-do="gslik" aria-pressed="${gsLik}" title="Draw all games on the same scale">Compare sizes</button>${kpValg()}`}<div class="ss" role="group" aria-label="Layout">${[['kort','Cards'],['tabell','Table']].map(([k,t])=>`<button data-do="gsvis" data-id="${k}" aria-pressed="${gsVis===k}">${t}</button>`).join('')}</div><a class="bt" href="#okter">View sessions</a></div>`;
document.addEventListener('click',e=>{if(gsMeny&&e.target.isConnected&&!e.target.closest('.gsk')){gsMeny=false;draw()}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&gsMeny){e.stopImmediatePropagation();gsMeny=false;draw();$('gsmk')?.focus()}});
const TRDO={trpaa:()=>{trPaa=!trPaa;tsHusk('timerute',trPaa?1:0);draw();$('trk')?.focus({preventScroll:true})},trrad:k=>{trRad=k;tsHusk('timerad',k);draw()},trmnd:m=>PERDO.permnd(m),
  gsvis:k=>{gsVis=k;gsMeny=false;tsHusk('spillvis',k);draw()},gslik:()=>{gsLik=!gsLik;tsHusk('likskala',gsLik?1:0);draw()},gssort:k=>{gsSort={k,ned:gsSort.k===k?!gsSort.ned:true};draw()},gsmeny:()=>{gsMeny=!gsMeny;draw();document.querySelector('.gsk>.kal')?.scrollIntoView({block:'nearest'})},
  gskol:k=>{gsKol=gsKol.includes(k)?gsKol.filter(x=>x!==k):Object.keys(GSKOL).filter(x=>x===k||gsKol.includes(x));tsHusk('spillkol',JSON.stringify(gsKol));draw()}};
addEventListener('hashchange',()=>{gsMeny=false});
