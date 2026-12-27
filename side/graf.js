/* Hovedgrafen etter dine valg: kurve, søyler eller liste, det du vil ha på den, i hele vinduet, og zoomet inn. Settes inn foran start.js av build.py. */
// store.graf er valgene. De gjelder grafen på Games. v er utseendet: k kurve, s søyler, l liste.
const GSTD={v:'k',u:false,d:false,f:true,t:false,h:false,b:true},GVALG=[['u','Your usual day'],['d','More or less than usual'],['f','The period before'],['t','Numbers on the curve'],['h','Weekends marked'],['b','Best day']];
const grafValg=()=>{const v=page==='spill'&&store.graf;return v&&typeof v==='object'?{...GSTD,...v,v:['k','s','l'].includes(v.v)?v.v:'k'}:GSTD};
// grApent: vinduet med valgene er åpent. grafStor: grafen fyller hele vinduet. zoom: perioden du zoomet inn fra, {peri, per, fra, til}.
let grApent=false,grafStor=false,zoom=null;
// Snittet av hele dager de siste tolv ukene. Dager uten noe er med. null før det er tre dager å regne av.
const vanligSnitt=f=>{const n=Math.min(84,age());return n<3?null:span(n,1,f)/n};
/* ---------- Det som tegnes ---------- */
// B er punktene, val gir høyden, og dg er hvor mange dager hvert punkt er. Alt som er felles for grafene, regnes her.
function grafPlan(B,f,val,dg){
  const G=grafValg(),n=B.length,s=G.v==='s',van=G.u||G.d?vanligSnitt(f):null;
  return{G,n,s,van:van===null?null:van*dg,dg,val,x:s?i=>(i+.5)/n*100:i=>i/(n-1)*100,br:s?100/n:100/(n-1)};
}
const vanligNavn=dg=>dg===1?'Usual day':dg===7?'Usual week':dg>28?'Usual month':`Usual ${dg} days`;
const overVanlig=(B,D)=>D.van===null?'':`${B.filter(b=>!b.no&&D.val(b)>D.van).length} of ${fl(B.length,D.dg===1?'day':D.dg===7?'week':D.dg>28?'month':'part')} above your usual`;
// Flatene under kurven. Med «mer eller mindre» er de grønne over det vanlige og oransje under.
function grafFlate(D,P,y,id){
  if(!P.length)return'';const c=curve(P),a=P[0][0],b=P.at(-1)[0];if(!D.G.d||D.van===null)return`<path d="${c}L${b} 100L${a} 100Z" fill="url(#${id})"/>`;
  const v=y(D.van),d=`${c}L${b} ${v}L${a} ${v}Z`;return`<clipPath id="${id}o"><rect x="0" y="-20" width="100" height="${v+20}"/></clipPath><clipPath id="${id}u"><rect x="0" y="${v}" width="100" height="${Math.max(0,120-v)}"/></clipPath><path d="${d}" clip-path="url(#${id}o)" fill="var(--gr)" fill-opacity=".24"/><path d="${d}" clip-path="url(#${id}u)" fill="var(--or)" fill-opacity=".24"/>`;
}
// Søylene, helgene, linjen for det vanlige og tallene. foer gir høyden på perioden før.
function grafPynt(B,D,y,foer){
  const{G,n,s,x,br,val,van}=D,tynn=n>14?Math.ceil(n/8):1;
  return(G.h&&D.dg===1?B.map((b,i)=>[0,6].includes(dayAt(b.a).getDay())?`<i class="ghe" style="left:${Math.max(0,x(i)-br/2)}%;width:${Math.min(100,x(i)+br/2)-Math.max(0,x(i)-br/2)}%"></i>`:'').join(''):'')+
    (s?B.map((b,i)=>b.no?'':`${foer?`<i class="gsl f" style="left:${x(i)-br*.38}%;width:${br*.3}%;top:${y(foer(b))}%"></i>`:''}<i class="gsl ${G.d&&van!==null?val(b)>van?'o':'u':''} ${b.liv?'lys':''}" style="left:${foer?x(i)-br*.02:x(i)-br*.3}%;width:${br*(foer?.4:.6)}%;top:${y(val(b))}%"></i>`).join(''):'')+
    (van!==null&&(G.u||G.d)?`<i class="gvn" style="top:${y(van)}%"><span>${vanligNavn(D.dg)}, ${dur(van)}</span></i>`:'')+
    (G.t?B.map((b,i)=>b.no||(n-1-i)%tynn||b.liv?'':`<span class="gtl ${i?i===n-1?'h':'':'v'}" style="left:${x(i)}%;top:${y(val(b))}%">${dur(b.m)}</span>`).join(''):'');
}
// Det samme som en liste: én rad per punkt, eldst først.
const grafListe=(B,foer,hode)=>`<div class="gli"><table><thead><tr><th></th><th>${esc(hode[0])}</th>${foer?`<th>${esc(hode[1])}</th><th>Change</th>`:''}</tr></thead><tbody>${B.map(b=>`<tr><td>${esc(b.full)}</td><td><b>${b.no?'Not tracked':dur(b.m)}</b></td>${foer?`<td class="m">${dur(foer(b))}</td><td>${tidDelta(b.m,foer(b))}</td>`:''}</tr>`).join('')}</tbody></table></div>`;
/* ---------- Knappene over grafen ---------- */
function grafKnapper(velg){
  const G=grafValg();return`<div class="ctl gtop">${velg}${page==='spill'?`<span class="kalw gpw"><button class="bt" data-do="gapne" aria-expanded="${grApent}">${ic('sliders')}Customise</button>${grApent?`<div class="kal gpk" role="dialog" aria-label="Customise graph"><div class="gph"><b>Customise graph</b><span class="m">Saved</span></div><div class="ss" role="group" aria-label="Draw it as">${[['k','Curve'],['s','Bars'],['l','List']].map(([k,t])=>`<button data-do="gvis" data-id="${k}" aria-pressed="${G.v===k}">${t}</button>`).join('')}</div>${GVALG.map(([k,t])=>`<label><span>${t}</span><input type="checkbox" class="sw" id="gv-${k}" data-graf="${k}" ${G[k]?'checked':''} ${G.v==='l'&&k!=='f'?'disabled':''}></label>`).join('')}<div class="gph"><span class="m">Used on the graph in Games</span><button class="bt liten" data-do="gnull">Reset</button></div></div>`:''}</span>`:''}<button class="bt ${grafStor?'':'ikon'}" data-do="gstor" aria-label="${grafStor?'Close':'Fill the window'}" title="${grafStor?'Close':'Fill the window'}">${ic(grafStor?'minimize':'maximize')}${grafStor?'Close':''}</button></div>`;
}
/* ---------- Zoom ---------- */
// Under grafen ligger hele perioden, med en ramme rundt det du ser. Trykk et sted på den for å flytte rammen dit.
function zoomStripe(f){
  if(!zoom)return'';const a=-until(zoom.fra),b=-until(zoom.til),n=a-b+1,p=valgtPeri();if(!p||n<2)return'';
  const g=Math.max(1,Math.ceil(n/90)),L=[];for(let k=a;k>=b;k-=g)L.push(span(k,Math.max(b,k-g+1),f));const M=Math.max(1,...L),P=L.map((m,i)=>[i/Math.max(1,L.length-1)*100,92-m/M*80]),v=(a+until(p.fra))/n*100,w=len()/n*100;
  return`<div class="zst"><div class="zsl" data-zoom role="img" aria-label="You see ${esc(plab())} of ${esc(pspenn(zoom.fra,zoom.til))}"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="${curve(P)}"/></svg><i style="left:${v}%;width:${w}%"></i></div><button class="bt" data-do="zoomut">Zoom out</button></div>`;
}
function zoomInn(){
  if(!merke||!GRAF)return;const[i,j]=[merke.i,merke.j].sort((a,b)=>a-b),f=key(dayAt(Math.min(GRAF[i].a,Math.max(0,age())))),t=key(dayAt(GRAF[j].b)),e=pB(),z=zoom||{peri,per,grain,fra:key(dayAt(Math.min(e+len()-1,Math.max(0,age())))),til:key(dayAt(e))};
  // Søylene per uke og måned kan gå lenger tilbake enn perioden som er valgt.
  if(f<z.fra)z.fra=f;merke=null;grain='';velgPeri({fra:f,til:t});zoom=z;draw();document.querySelector('[data-do=zoomut]')?.focus({preventScroll:true});
}
function zoomUt(){if(!zoom)return;const z=zoom;zoom=null;peri=z.peri;per=z.per;grain=z.grain;draw()}
document.addEventListener('pointerdown',e=>{
  const s=e.button===0&&e.target.closest?.('[data-zoom]'),p=valgtPeri();if(!s||!zoom||!p)return;const r=s.getBoundingClientRect(),a=-until(zoom.fra),b=-until(zoom.til),n=a-b+1,L=len(),k=Math.max(0,Math.min(n-L,Math.round((e.clientX-r.left)/r.width*n-L/2))),z=zoom;
  velgPeri({fra:pluss(zoom.fra,k),til:pluss(zoom.fra,k+L-1)});zoom=z;draw();
});
/* ---------- Hendelser ---------- */
document.addEventListener('change',e=>{const k=e.target.dataset?.graf;if(!k)return;if(venterPåFil())return draw();store.graf={...grafValg(),[k]:e.target.checked};save();draw()});
document.addEventListener('click',e=>{if(grApent&&!grafStor&&e.target.isConnected&&!e.target.closest?.('.gpw')){grApent=false;draw()}});
// Escape lukker det som ligger øverst først: merket, valgene, det store vinduet og så zoomen.
document.addEventListener('keydown',e=>{
  if(e.key!=='Escape'||merke||perApen||$('dlg').open||$('smeny')||$('sf').contains(e.target)||document.querySelector('select:open'))return;
  if(grApent){grApent=false;draw();document.querySelector('[data-do=gapne]')?.focus()}else if(grafStor){grafStor=false;draw();document.querySelector('[data-do=gstor]')?.focus()}else if(zoom&&(page==='spill'||page==='pc-tid'))zoomUt();
},true);
addEventListener('hashchange',()=>{grApent=grafStor=false;if(zoom){peri=zoom.peri;per=zoom.per;grain=zoom.grain;zoom=null}});
const GRAFDO={gapne:()=>{grApent=!grApent;draw()},gstor:()=>{grafStor=!grafStor;grApent=false;draw()},gvis:k=>{store.graf={...grafValg(),v:k};save();draw()},gnull:()=>{delete store.graf;save();draw()},zoominn:zoomInn,zoomut:zoomUt};
