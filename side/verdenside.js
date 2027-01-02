/* World. Stemplets farge og form følger stedet, også når listen snus. */
function veStempel(a){
const BL=['#b3372f','#1f5fbf','#1c7a55','#7a3fa8','#b0641a','#0f6f86'],BM=['#ff8d84','#7eb0ff','#6fd6a8','#cba0ff','#f2b16a','#6fd0e6'];
const st=(c,i,by,d,k='')=>{const F=i%6,o=VERDENKART[c][1],n=c.toUpperCase(),delt=n.length>9&&n.includes(" "),snitt=n==="UNITED ARAB EMIRATES"?11:n.indexOf(" ");const ram=[`<circle cx="80" cy="80" r="74" stroke-width="3"/><circle cx="80" cy="80" r="67" stroke-width="1.200"/>`,`<rect x="6" y="18" width="148" height="124" rx="8" stroke-width="3"/><rect x="12" y="24" width="136" height="112" rx="4" stroke-width="1.200"/>`,`<path d="M80 4 150 42V118L80 156 10 118V42Z" stroke-width="3" stroke-linejoin="round"/>`,`<ellipse cx="80" cy="80" rx="76" ry="62" stroke-width="3"/><ellipse cx="80" cy="80" rx="70" ry="56" stroke-width="1.200"/>`,`<path d="M48 8H112L152 48V112L112 152H48L8 112V48Z" stroke-width="3" stroke-linejoin="round"/><path d="M51 15H109L145 51V109L109 145H51L15 109V51Z" stroke-width="1.200"/>`,`<rect x="16" y="6" width="128" height="148" rx="20" stroke-width="3" stroke-dasharray="7 3"/>`][F];
  const tett=F===1||F===3,skala=delt?.26:tett?.35:.48;
  const tekst=(y,str,t,vekt)=>`<text x="80" y="${y}" text-anchor="middle" font-size="${str}" font-weight="${vekt}" fill="currentColor" stroke="none">${t}</text>`;
  return `<svg class="${k}" viewBox="0 0 160 160" fill="none" stroke="currentColor"><g>${ram}</g>${delt?tekst(tett?43:34,12,n.slice(0,snitt),700)+tekst(tett?61:52,12,n.slice(snitt+1),700):tekst(tett?53:F===2?42:40,n.length>8?11.5:13,n,700)}<g transform="translate(${80-50*skala} ${delt?tett?67:59:tett?59:48}) scale(${skala})" fill="currentColor" stroke="none"><path d="${o}"/></g>${tekst(tett?110:115,by.length>12?11.5:12.5,by,600)}${tekst(tett?128:133,11.5,d,500)}</svg>`};
const rot=[-6,4,-2,7,-4,2,5,-7];
  const i=veSteder.indexOf(a.land),j=(i*5+2)%6,d=veDato(a.k),t=[a.land,a.by,veDatoAar(a.k),a.spill&&vis(a.spill)].filter(Boolean).join(', ');
  return `<figure style="--c:light-dark(${BL[j]},${BM[j]});--r:${rot[i*3%8]}deg" data-tip="${esc(t)}" role="img">${st(a.land,(i*7+1)%6,esc(a.by),d)}</figure>`;
}
const veSteder=[...new Set(VERDENBYER.map(x=>x.land))],veDato=k=>fmt(from(k),{day:'numeric',month:'short'}),
  // Reisen varer over et årsskifte. Et annet år enn i år står med i hintet og i Arrivals, men det er ikke plass på stempelet.
  veDatoAar=k=>k.slice(0,4)===key(Date.now()).slice(0,4)?veDato(k):veTil(k),veTil=k=>fmt(from(k),{day:'numeric',month:'short',year:'numeric'});
let veDag='',veValg='',veSist,veSide,veGrunn,veKilde;
let veHilsen;
function veLukk(){veHilsen=null;veDag=veValg='';veUtsnitt=null}
function veHent(){
  const k=key(Date.now());
  if(veSpiller())return null;
  verdenStart(k);
  if(veKilde!==store||veGrunn?.idag!==k){veGrunn=verdenGrunn(k);veKilde=store}
  return veGrunn;
}
function veMeter(k){return veHent()?.meter(k)??nMus(k)}
function veVei(){
  const g=veHent();if(!g)return veKilde===store&&veSist||{V:[],m:0};
  const i=g.meter(g.idag),m=g.m+i;
  return veSist={V:i?[...g.V,{k:g.idag,m}]:g.V,m};
}
function norgeside(){
  const g=veHent();
  if(!g)return ['',veSide?.s===store?veSide.h:`<section>${tomSide('map','Your trip is waiting','It goes on when you close the game.')}</section>`];
  if(veDag&&(!verdenDato(veDag)||veDag>=g.idag))veDag='';
  const t=verdenTall(g,veDag||g.idag),r=t.r,P=r.P,T=P.at(-1)[1],pass=verdenPass(g,t),ant=pass.length+' of '+veSteder.length+' places',j=P.length-VERDENBYER.length;
  const sted=i=>VERDENBYER[Math.max(0,i-j)],her=sted(r.i),fly=sted(r.i+1)?.fly;
  const spill=new Map,dag=k=>{
    if(!spill.has(k))spill.set(k,verdenSpill(k,nSkjult()));
    return spill.get(k);
  };
  const A=t.m?P.slice(0,r.i+1).slice(-4).reverse():[],kort=A.map(([n,km])=>{
    const k=t.naar(km),a=dag(k);
    return `<div class="vewr">${a?ico(a):`<span class="vewi">${ic('map-pin')}</span>`}<div class="el">${esc(n)}${a?`<small class="el">${esc(vis(a))}</small>`:''}</div><em>${veDatoAar(k)}</em></div>`;
  }).join('');
  const valgt=veValg==='pass',norsk=veValg==='norge',V=veVei().V;
  const h=`<div class="vefelt"><div class="vetopp"><div class="vew"><div class="veflate"><canvas id="vekart" tabindex="0" aria-label="World route, ${esc(P[r.i][0])}"></canvas><div class="vewp" hidden>You are here</div><h2 class="bto">${esc(P[r.i][0])}</h2><span class="vewl">${her.land}</span></div>
    <div class="bzo vewk">${[[1.3,'plus','Zoom in'],[1/1.3,'minus','Zoom out'],[0,'crosshair','You are here']].map(([f,i,n])=>`<button class="bt ikon" data-do="vezoom" data-id="${f}" aria-label="${n}">${ic(i)}</button>`).join('')}</div>
    <div class="vewb"><p><b>${ned0(r.km)}</b> of ${nf(T)} km<em>${ant}</em></p><i><u style="width:${100*r.km/T}%"></u></i></div></div>
    <div class="vewh"><h3>${r.igjen?'Next stop':'Journey complete'}</h3><div class="vewx"><span>${ic(r.igjen?fly?'plane':'footprints':'flag')}</span><div><b>${esc(r.neste)}</b>${r.igjen>0?`<small>${opp0(r.igjen)} km left</small>`:''}</div></div>
    ${kort?'<h3>Arrivals</h3>'+kort:''}</div></div>
    <div class="vewpas"><header><h2>Passport</h2><span>${ant}</span><button class="bt" data-do="vepass" aria-expanded="${valgt}">${valgt?'Show fewer':'See all'}</button></header>
    ${valgt||pass.length?`<div class="vews ${valgt?'alle':''}">${pass.slice().reverse().slice(0,valgt?59:11).map(veStempel).join('')}${veSteder.slice(pass.length,valgt?59:Math.max(pass.length+3,pass.length<5?7:14)).map(l=>veOmriss(l,P[j+VERDENBYER.findIndex(b=>b.land===l)][1]-r.km)).join('')}</div>`:empty('Move the mouse or play a game to get your first stamp.')}
    <div class="velinje">${V.length>1?`<label>Day <input type="range" class="skyv" id="velinje" style="${skyvP(veDag?Math.max(0,V.findLastIndex(x=>x.k<=veDag)):V.length-1,0,V.length-1)}" min="0" max="${V.length-1}" value="${veDag?Math.max(0,V.findLastIndex(x=>x.k<=veDag)):V.length-1}" aria-valuetext="${nLang(t.til)}"></label><span>${veTil(t.til)}</span><button class="bt" data-do="veidag" ${veDag?'':'inert style="visibility:hidden"'}>Today</button>`:''}<button class="bt" data-do="venorge" aria-expanded="${norsk}">Norway</button></div></div></div>${norsk?norgedel()[1]:''}`;
  veSide={s:store,h,t,pass,V};return['',h];
}
// Landene som kommer, med hvor langt det er igjen. Uten «See all» vises de siste stemplene og de neste landene, på én rad med sju eller to.
function veOmriss(land,km){
  return `<figure class="tom"><svg viewBox="0 0 160 160"><path transform="translate(40 40) scale(.8)" d="${VERDENKART[land][1]}" fill="none" stroke="currentColor" stroke-width="2"/></svg><b class="el">${esc(land)}</b><span>${opp0(km)} km left</span></figure>`;
}
// Bare dagens faktiske reise gir en melding. Rekkefølgen er fast, også etter spoling og omstart.
function veVelkomst(c,pass){
  const v=store.norge.verden;
  if(veDag||!pass.length||document.hidden||aapentSpill())return;
  if(pass.length>(v.vist||0)){veHilsen={v,n:pass.length};v.vist=pass.length;dirty=true}
  if(veHilsen?.v!==v||veHilsen.n!==pass.length)return;
  const a=pass.at(-1),topp=c.closest('.vetopp');
  topp.insertAdjacentHTML('beforeend',`<div class="vebrev" role="dialog" aria-labelledby="vehei"><div><button class="lx" data-do="vefarvel" aria-label="Close">✕</button>${veStempel(a)}<h3 id="vehei">Welcome to ${esc(a.land)}</h3><p>Place ${pass.length} of ${veSteder.length}</p><button class="bt bk stor" data-do="vehele">See the passport</button></div></div>`);
  const brev=topp.lastElementChild;
  for(const el of topp.children)if(el!==brev)el.inert=true;
  brev.onclick=e=>{if(e.target===brev)veFarvel()};
  // Etter at siden er ferdig tegnet, ellers tar fanen du trykket på, fokus tilbake. Er du alt et annet sted på siden, blir du der.
  const h=veHilsen;queueMicrotask(()=>{const a=document.activeElement;if(brev.isConnected&&!brev.contains(a)&&(!h.sett||a===document.body||topp.contains(a))){h.sett=true;brev.querySelector('.bt').focus({preventScroll:true})}});
}
// Brevet toner ut over kartet som alt er tegnet under.
function veBort(tegn){
  const brev=document.querySelector('.vebrev');veHilsen=null;tegn();
  const topp=document.querySelector('.vetopp');if(!brev||!topp||glRolig())return;
  brev.inert=true;brev.setAttribute('aria-hidden','true');topp.append(brev);
  const bort=()=>brev.remove();glSpill(brev,[{opacity:1},{opacity:0}]).finished.then(bort,bort);
}
const veFarvel=()=>{veBort(draw);$('vekart')?.focus({preventScroll:true})};
document.addEventListener('keydown',e=>{
  if(e.key!=='Escape'||$('dlg').open||!document.querySelector('.vebrev:not([inert])'))return;
  // Er du i noe annet lenger nede på siden, gjelder Esc det.
  const a=document.activeElement;if(a&&a!==document.body&&!a.closest('.vebrev,#head,#nav'))return;
  e.preventDefault();veFarvel();
});
function veEtter(){
  const c=$('vekart');if(!c||!veSide)return;
  const {t,pass,V}=veSide;
  const i=$('velinje');
  // Datoen følger med mens du drar. Kartet venter til du slipper.
  if(i)i.oninput=()=>{const k=V[+i.value].k;i.setAttribute('aria-valuetext',nLang(k));i.parentElement.nextElementSibling.textContent=veTil(k)};
  if(i)i.onchange=()=>{veDag=V[+i.value].k;veUtsnitt=null;draw();$('velinje')?.focus({preventScroll:true})};
  if(veSpiller()){if(veSide.kart)c.parentElement.replaceWith(veSide.kart);return}
  veSide.kart=c.parentElement;veGlobus(c,t,pass);veVelkomst(c,pass);
}
const VEDO={vefarvel:veFarvel,vezoom:f=>$('vekart')?.zoom?.(+f),vehele:()=>{veBort(()=>{veValg='pass';draw()});const h=document.querySelector('.vewpas');oktSyn(h,'start');h?.querySelector('button')?.focus({preventScroll:true})},vepass:()=>ufFold('.vews',12,()=>{veHilsen=null;veValg=veValg==='pass'?'':'pass';draw()}),veidag:()=>{veDag='';veUtsnitt=null;draw();$('velinje')?.focus({preventScroll:true})},venorge:()=>{
  if(veValg!=='norge'){veValg='norge';draw();return oktSyn(document.querySelector('.veien'),'center')}
  const V=[...$('view').children],B=V.slice(V.findIndex(e=>e.matches('.vefelt'))+1);ufFold('#view',0,()=>{veValg='';draw()},()=>B);
}};
