/* World. Stemplets farge og form følger stedet, også når listen snus. */
function veStempel(a){
const BL=['#b3372f','#1f5fbf','#1c7a55','#7a3fa8','#b0641a','#0f6f86'],BM=['#ff8d84','#7eb0ff','#6fd6a8','#cba0ff','#f2b16a','#6fd0e6'];
const st=(c,i,by,d,k='')=>{const F=i%6,o=VERDENKART[c][1],n=c.toUpperCase(),lang=n.length>11,s=lang?Math.min(11,134/n.length):13;const ram=[`<circle cx="80" cy="80" r="74" stroke-width="3"/><circle cx="80" cy="80" r="67" stroke-width="1.200"/>`,`<rect x="6" y="18" width="148" height="124" rx="8" stroke-width="3"/><rect x="12" y="24" width="136" height="112" rx="4" stroke-width="1.200"/>`,`<path d="M80 4 150 42V118L80 156 10 118V42Z" stroke-width="3" stroke-linejoin="round"/>`,`<ellipse cx="80" cy="80" rx="76" ry="62" stroke-width="3"/><ellipse cx="80" cy="80" rx="70" ry="56" stroke-width="1.200"/>`,`<path d="M48 8H112L152 48V112L112 152H48L8 112V48Z" stroke-width="3" stroke-linejoin="round"/><path d="M51 15H109L145 51V109L109 145H51L15 109V51Z" stroke-width="1.200"/>`,`<rect x="16" y="6" width="128" height="148" rx="20" stroke-width="3" stroke-dasharray="7 3"/>`][F];
  return`<svg class="${k}" viewBox="0 0 160 160" fill="none" stroke="currentColor"><g>${ram}</g><text x="80" y="${F===3?44:42}" text-anchor="middle" font-size="${s}" font-weight="700" letter-spacing=".6" fill="currentColor" stroke="none">${n}</text><g transform="translate(48 48) scale(.64)" fill="currentColor" stroke="none"><path d="${o}"/></g><text x="80" y="${F===1||F===3?117:125}" text-anchor="middle" font-size="${Math.min(10.5,128/by.length)}" font-weight="600" fill="currentColor" stroke="none">${by}</text>${F===0||F===2?`<text x="80" y="138" text-anchor="middle" font-size="9.500" fill="currentColor" stroke="none">${d}</text>`:`<text x="80" y="${F===1?131:F===3?130:138}" text-anchor="middle" font-size="9.500" fill="currentColor" stroke="none">${d}</text>`}</svg>`};
const rot=[-6,4,-2,7,-4,2,5,-7];
  const i=veSteder.indexOf(a.land),j=(i*5+2)%6,d=veDato(a.k),t=[a.land,a.by,d,a.spill&&vis(a.spill)].filter(Boolean).join(', ');
  return `<figure style="--c:light-dark(${BL[j]},${BM[j]});--r:${rot[i*3%8]}deg" data-tip="${esc(t)}" role="img">${st(a.land,(i*7+1)%6,esc(a.by),d)}</figure>`;
}
const veSteder=[...new Set(VERDENBYER.map(x=>x.land))],veDato=k=>fmt(from(k),{day:'numeric',month:'short'});
let veDag='',veValg='',veSist,veSide,veGrunn,veKilde;
function veLukk(){veDag=veValg='';veUtsnitt=null}
function veHent(){
  const k=key(Date.now());
  if(playing())return null;
  verdenStart(k);
  if(veKilde!==store||veGrunn?.idag!==k){veGrunn=verdenGrunn(k);veKilde=store}
  return veGrunn;
}
function veMeter(k){return veHent()?.meter(k)??nMus(k)}
function veVei(){
  const g=veHent();if(!g)return veKilde===store&&veSist||nVei();
  const i=g.meter(g.idag),m=g.m+i;
  return veSist={V:i?[...g.V,{k:g.idag,m}]:g.V,m};
}
function norgeside(){
  const g=veHent();
  if(!g)return ['',veSide?.s===store?veSide.h:empty('Your trip continues when you close the game.')];
  if(veDag&&(!verdenDato(veDag)||veDag>=g.idag))veDag='';
  const t=verdenTall(g,veDag||g.idag),r=t.r,P=r.P,T=P.at(-1)[1],pass=verdenPass(g,t),ant=pass.length+' of '+veSteder.length+' places',j=P.length-VERDENBYER.length;
  const sted=i=>VERDENBYER[Math.max(0,i-j)],her=sted(r.i),fly=sted(r.i+1)?.fly;
  const spill=new Map,dag=k=>{
    if(!spill.has(k)){const S=nSkjult(),L=Object.entries(store.days[k]?.a||{}).filter(([n,m])=>m>0&&catOf(sammeSom(n))==='Spill'&&!S(n)&&!S(sammeSom(n))).sort((a,b)=>b[1]-a[1]);spill.set(k,L.length?sammeSom(L[0][0]):null)}
    return spill.get(k);
  };
  const A=t.m?P.slice(0,r.i+1).slice(-4).reverse():[],kort=A.map(([n,km])=>{
    const k=t.naar(km),a=dag(k);
    return `<div class="vewr">${a?ico(a):`<span class="vewi">${ic('map-pin')}</span>`}<div class="el">${esc(n)}${a?`<small class="el">${esc(vis(a))}</small>`:''}</div><em>${veDato(k)}</em></div>`;
  }).join('');
  const valgt=veValg==='pass',norsk=veValg==='norge',V=veVei().V;
  const h=`<div class="vefelt"><div class="vetopp"><div class="vew"><div class="veflate"><canvas id="vekart" tabindex="0" aria-label="World route, ${esc(P[r.i][0])}"></canvas><div class="vewp" hidden>You are here</div><h2>${esc(P[r.i][0])}</h2><span class="vewl">${her.land}</span></div>
    <div class="vewk">${[[1.3,'plus','Zoom in'],[1/1.3,'minus','Zoom out'],[0,'crosshair','You are here']].map(([f,i,n])=>`<button data-do="vezoom" data-id="${f}" aria-label="${n}">${ic(i)}</button>`).join('')}</div>
    <div class="vewb"><p><b>${ned0(r.km)}</b> of ${nf(T)} km<em>${ant}</em></p><i><u style="width:${100*r.km/T}%"></u></i></div></div>
    <div class="vewh"><h3>${r.igjen?'Next stop':'Journey complete'}</h3><div class="vewx"><span>${ic(r.igjen?fly?'plane':'footprints':'flag')}</span><div><b>${esc(r.neste)}</b><small>${opp0(r.igjen)} km left</small></div></div>
    ${kort?'<h3>Arrivals</h3>'+kort:''}</div></div>
    <div class="vewpas"><header><h2>Passport</h2><span>${ant}</span>${pass.length>9?`<button class="bt" data-do="vepass" aria-expanded="${valgt}">${valgt?'Show less':'See all'}</button>`:''}</header>
    ${pass.length?`<div class="vews ${valgt?'alle':''}">${pass.slice().reverse().slice(0,valgt?59:12).map(veStempel).join('')}</div>`:empty('Move the mouse or play a game to get your first stamp.')}
    <div class="velinje">${V.length>1?`<label>Line <input type="range" id="velinje" min="0" max="${V.length-1}" value="${veDag?Math.max(0,V.findLastIndex(x=>x.k<=veDag)):V.length-1}" aria-valuetext="${nLang(t.til)}"></label><button class="bt" data-do="veidag">${veDag?esc(nLang(veDag))+' · ':''}Today</button>`:''}<button class="bt" data-do="venorge" aria-expanded="${norsk}">Norway</button></div></div></div>${norsk?norgedel()[1]:''}`;
  veSide={s:store,h,t,pass,V};return['',h];
}
function veEtter(){
  const c=$('vekart');if(!c||!veSide)return;
  const {t,pass,V}=veSide;
  const i=$('velinje');if(i)i.onchange=()=>{veDag=V[+i.value].k;veUtsnitt=null;draw();$('velinje')?.focus({preventScroll:true})};
  if(playing()){if(veSide.kart)c.parentElement.replaceWith(veSide.kart);return}
  veSide.kart=c.parentElement;veGlobus(c,t,pass);
}
const VEDO={vezoom:f=>$('vekart')?.zoom?.(+f),vepass:()=>{veValg=veValg==='pass'?'':'pass';draw()},veidag:()=>{veDag='';veUtsnitt=null;draw()},venorge:()=>{veValg=veValg==='norge'?'':'norge';draw();document.querySelector('.veien')?.scrollIntoView({block:'center'})}};
