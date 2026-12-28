/* Hovedgrafen etter dine valg: kurve, søyler eller liste, det du vil ha på den, i hele vinduet, og zoomet inn. Settes inn foran start.js av build.py. */
// store.graf er valgene for grafen på Games. v er utseendet: k kurve, s søyler, l liste. bak er det ene som ligger bak kurven, og paa det ene på den (GBAK og GPAA).
// dager er hvor mange dager den rolige kurven tar snittet av, lin er streken du har dratt selv, i minutter per dag, to er søyler eller strek for øktene, og sort er rekkefølgen i Most played.
const GSTD={v:'k',bak:'f',paa:'h',dager:7,lin:0,to:'s',sort:'t'};
function grafLest(){
  const g=store.graf;if(!g||typeof g!=='object')return GSTD;const v={...GSTD};if(['k','s','l'].includes(g.v))v.v=g.v;
  // Før kunne flere brytere stå på samtidig. Det du har slått på selv, beholdes, og ellers vises perioden før og hoppet.
  if(g.bak===undefined&&['u','d','f','t','h','b'].some(k=>typeof g[k]==='boolean')){v.bak=g.f!==false?'f':g.h?'h':'';v.paa=g.u||g.d?'u':g.t?'t':g.b!==false?'h':''}
  if(GBAK.some(x=>x[0]===g.bak))v.bak=g.bak;if(GPAA.some(x=>x[0]===g.paa))v.paa=g.paa;if(TSORT.some(x=>x[0]===g.sort))v.sort=g.sort;if(g.to==='l')v.to='l';if(g.dager>=3&&g.dager<=30)v.dager=Math.round(g.dager);if(g.lin>=15&&g.lin<=1440)v.lin=g.lin;return v;
}
function grafValg(){
  const paaSpill=page==='spill',g=paaSpill?grafLest():{...GSTD,paa:'b'},inne=paaSpill&&iGraf.length,b=inne?'':g.bak,p=inne?'':g.paa;
  return{...g,f:b==='f',u:p==='u',d:p==='u',h:b==='h',r:b==='r',o:b==='o',t:p==='t',b:p==='b',hopp:p==='h'&&b!=='r'};
}
function grafLagre(x,vent){if(venterPåFil())return;store.graf={...grafLest(),...x};if(!vent)save()}
// grApent: vinduet med valgene er åpent. grafStor: grafen fyller hele vinduet. zoom: perioden du zoomet inn fra, {peri, per, fra, til}.
let grApent=false,grafStor=false,zoom=null;
// Snittet av hele dager de siste tolv ukene. Dager uten noe er med. null før det er tre dager å regne av.
const vanligSnitt=f=>{const n=Math.min(84,age());return n<3?null:span(n,1,f)/n};
/* ---------- Det som tegnes ---------- */
// B er punktene, val gir høyden, og dg er hvor mange dager hvert punkt er. Alt som er felles for grafene, regnes her.
function grafPlan(B,f,val,dg){
  const G=grafValg(),n=B.length,s=G.v==='s',van=G.u?G.lin||vanligSnitt(f):null;
  return{G,n,s,f,van:van===null?null:van*dg,dg,val,x:s?i=>(i+.5)/n*100:i=>i/(n-1)*100,br:s?100/n:100/(n-1)};
}
const vanligNavn=dg=>dg===1?'Usual day':dg===7?'Usual week':dg>28?'Usual month':`Usual ${dg} days`;
// Dagene telles hver for seg, også når punktene i grafen er uker eller måneder.
function overVanlig(B,D){
  if(D.van===null)return'';const g=D.van/D.dg,a=Math.min(B[0].a,Math.max(0,age())),b=B.at(-1).b;let n=0;for(let k=a;k>=b;k--)if((k?mins(k,D.f):iDag(D.f))>g)n++;return D.G.lin?`${fl(n,'day')} over ${dur(g)}`:`${n} of ${fl(a-b+1,'day')} above your usual`;
}
// Flatene under kurven. Med «Your usual day» er alt over streken grønt.
function grafFlate(D,P,y,id){
  if(!P.length)return'';const c=curve(P),a=P[0][0],b=P.at(-1)[0];if(!D.G.d||D.van===null)return`<path d="${c}L${b} 100L${a} 100Z" fill="url(#${id})"/>`;
  const v=y(D.van),d=`${c}L${b} ${v}L${a} ${v}Z`;return`<path d="${c}L${b} 100L${a} 100Z" fill="url(#${id})"/><clipPath id="${id}o"><rect x="0" y="-20" width="100" height="${v+20}"/></clipPath><path d="${d}" clip-path="url(#${id}o)" fill="var(--gr)" fill-opacity=".24"/>`;
}
// Søylene, helgene, linjen for det vanlige og tallene. foer gir høyden på perioden før.
function grafPynt(B,D,y,foer){
  const{G,n,s,x,br,val,van}=D,tynn=n>14?Math.ceil(n/8):1;
  return(G.h&&D.dg===1?B.map((b,i)=>[0,6].includes(dayAt(b.a).getDay())?`<i class="ghe" style="left:${Math.max(0,x(i)-br/2)}%;width:${Math.min(100,x(i)+br/2)-Math.max(0,x(i)-br/2)}%"></i>`:'').join(''):'')+
    (s?B.map((b,i)=>b.no?'':`${foer?`<i class="gsl f" style="left:${x(i)-br*.38}%;width:${br*.3}%;top:${y(foer(b))}%"></i>`:''}<i class="gsl ${G.d&&van!==null&&val(b)>van?'o':''} ${b.liv?'lys':''}" style="left:${foer?x(i)-br*.02:x(i)-br*.3}%;width:${br*(foer?.4:.6)}%;top:${y(val(b))}%"></i>`).join(''):'')+
    (van!==null&&G.u?`<div class="gvn" style="top:${y(van)}%"><b class="gvh" tabindex="0" role="slider" aria-label="The line for a usual day" aria-valuemin="15" aria-valuemax="1440" aria-valuenow="${Math.round(van/D.dg)}" aria-valuetext="${dur(van/D.dg)} a day" data-m="${Math.round(van/D.dg)}" data-maks="${100/(100-y(van))*van/D.dg}" data-tip="Drag to count the days over a limit${G.lin?'\nDouble-click puts it back':''}">${dur(van)}</b>${G.lin?'':`<span>${vanligNavn(D.dg)}</span>`}</div>`:'')+
    (G.t?B.map((b,i)=>b.no||(n-1-i)%tynn||b.liv?'':`<span class="gtl ${i?i===n-1?'h':'':'v'}" style="left:${x(i)}%;top:${y(val(b))}%">${dur(b.m)}</span>`).join(''):'');
}
// Det samme som en liste: én rad per punkt, eldst først.
const grafListe=(B,foer,hode)=>`<div class="gli"><table><thead><tr><th></th><th>${esc(hode[0])}</th>${foer?`<th>${esc(hode[1])}</th><th>Change</th>`:''}</tr></thead><tbody>${B.map(b=>`<tr><td>${esc(b.full)}</td><td><b>${b.no?'Not tracked':dur(b.m)}</b></td>${foer?`<td class="m">${dur(foer(b))}</td><td>${tidDelta(b.m,foer(b))}</td>`:''}</tr>`).join('')}</tbody></table></div>`;
/* ---------- Knappene over grafen ---------- */
function grafKnapper(velg){
  const G=grafValg();return`<div class="ctl gtop">${velg}${page==='spill'?`<span class="kalw gpw"><button class="bt" data-do="gapne" aria-expanded="${grApent}">${ic('sliders')}Customise</button>${grApent?`<div class="kal gpk" role="dialog" aria-label="Customise graph"><div class="gph"><b>Customise graph</b><span class="m">Saved</span></div><div class="ss" role="group" aria-label="Draw it as">${[['k','Curve'],['s','Bars'],['l','List']].map(([k,t])=>`<button data-do="gvis" data-id="${k}" aria-pressed="${G.v===k}">${t}</button>`).join('')}</div>${[['Behind the curve','gbak',GBAK,'bak'],['On the curve','gpaa',GPAA,'paa']].map(([t,gjør,L,v])=>`<div class="gva" role="radiogroup" aria-label="${t}"><b>${t}</b>${L.map(([k,n])=>`<button role="radio" data-do="${gjør}" data-id="${k}" aria-checked="${G[v]===k}" ${G.v==='l'&&(v==='paa'?/[hbt]/.test(k):/[roh]/.test(k))||v==='paa'&&G.bak==='r'&&k==='h'||k==='r'&&age()<3?'disabled':''}>${ic('check')}${n}</button>${G[v]===k&&k==='r'&&v==='bak'?`<label class="grd"><input type="range" id="grdager" min="3" max="30" value="${G.dager}" aria-label="Days in the average"><b>${G.dager} days</b></label>`:G[v]===k&&k==='o'?`<div class="ss" role="group" aria-label="Draw sessions as">${[['s','Bars'],['l','Line']].map(([q,w])=>`<button data-do="gto" data-id="${q}" aria-pressed="${G.to===q}">${w}</button>`).join('')}</div>`:''}`).join('')}</div>`).join('')}<div class="gph"><span class="m">Used on the graph in Games</span><button class="bt liten" data-do="gnull">Reset</button></div></div>`:''}</span>`:''}<button class="bt ${grafStor?'':'ikon'}" data-do="gstor" aria-label="${grafStor?'Close':'Fill the window'}" title="${grafStor?'Close':'Fill the window'}">${ic(grafStor?'minimize':'maximize')}${grafStor?'Close':''}</button></div>`;
}
/* ---------- Zoom ---------- */
// Stripen under grafen står i tidsgraf.js.
function zoomInn(){
  if(!merke||!GRAF)return;const[i,j]=[merke.i,merke.j].sort((a,b)=>a-b),f=key(dayAt(Math.min(GRAF[i].a,Math.max(0,age())))),t=key(dayAt(GRAF[j].b)),e=pB(),z=zoom||{peri,per,grain,fra:key(dayAt(Math.min(e+len()-1,Math.max(0,age())))),til:key(dayAt(e))};
  // Søylene per uke og måned kan gå lenger tilbake enn perioden som er valgt.
  if(f<z.fra)z.fra=f;merke=null;grain='';velgPeri({fra:f,til:t});zoom=z;draw();document.querySelector('[data-do=zoomut]')?.focus({preventScroll:true});
}
function zoomUt(){if(!zoom)return;const z=zoom;zoom=null;peri=z.peri;per=z.per;grain=z.grain;draw()}
/* ---------- Hendelser ---------- */
document.addEventListener('click',e=>{if(grApent&&!grafStor&&e.target.isConnected&&!e.target.closest?.('.gpw')){grApent=false;draw()}});
// Escape lukker det som ligger øverst først: merket, valgene, det store vinduet og så zoomen.
document.addEventListener('keydown',e=>{
  if(e.key!=='Escape'||merke||perApen||$('dlg').open||$('smeny')||$('sf').contains(e.target)||document.querySelector('select:open'))return;
  if(grApent){grApent=false;draw();document.querySelector('[data-do=gapne]')?.focus()}else if(grafStor){grafStor=false;draw();document.querySelector('[data-do=gstor]')?.focus()}else if(zoom&&(page==='spill'||page==='pc-tid'))zoomUt();
},true);
addEventListener('hashchange',()=>{grApent=grafStor=false;if(zoom){peri=zoom.peri;per=zoom.per;grain=zoom.grain;zoom=null}});
const GRAFDO={gapne:()=>{grApent=!grApent;draw()},gstor:()=>{grafStor=!grafStor;grApent=false;draw()},gvis:k=>{grafLagre({v:k});draw()},gnull:()=>{if(venterPåFil())return;delete store.graf;save();draw()},zoominn:zoomInn,zoomut:zoomUt};
