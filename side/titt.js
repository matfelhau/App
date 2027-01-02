/* Boksen som kommer når du peker på en rad eller en fane, eller trykker på et tall. Én boks for hele appen. Settes inn foran start.js av build.py. */
// Står boksen fast, er den åpnet med et trykk, og den lukkes med Escape eller et trykk utenfor.
let tittVed='',tittFast=false,tittOm=0,tittRad=null;
const tittBort=()=>{clearTimeout(tittOm);tittVed='';tittFast=false;const b=$('titt');if(b){b.hidden=true;if(b.popover)b.removeAttribute('popover')}};
// side: ved siden av i stedet for under, når det er plass. I et vindu som ligger øverst, må boksen løftes over det.
// Boksen dekker aldri linjen nederst.
const boksBunn=()=>{const r=document.querySelector('#slin:not([hidden])')?.getBoundingClientRect();return r?.height&&r.top>innerHeight/2?r.top:innerHeight};
function tittVis(e,id,html,fast=false,side=false){
  clearTimeout(tittOm);let b=$('titt');if(!html)return tittBort();if(!b){b=document.createElement('div');b.id='titt';b.className='meny';document.body.append(b)}
  b.innerHTML=html;b.hidden=false;b.classList.toggle('fast',fast);if(e.closest('dialog')){b.popover='manual';b.showPopover()}else if(b.popover)b.removeAttribute('popover');tittVed=id;tittFast=fast;// I en liste er det hele raden boksen skal ligge ved siden av, så den ikke dekker tallene i den.
  // Mål på nytt uten rullefeltet fra forrige rad.
  b.style.maxHeight=b.style.overflowY=b.style.pointerEvents=b.style.overscrollBehavior='';b.removeAttribute('tabindex');b.scrollTop=0;
  tittRad=side?e.closest('li,tr'):null;const r=(tittRad||e).getBoundingClientRect(),bunn=boksBunn()-8,w=b.offsetWidth;
  const høyre=r.right+10+w<=innerWidth-8,venstre=r.left-w-10>=8,ved=side&&(høyre||venstre),over=r.top-14,under=bunn-r.bottom-6;
  const plass=Math.floor(ved||Math.max(over,under)<=0?bunn-8:Math.max(over,under));
  b.classList.toggle('under',!høyre&&!venstre);
  if(b.offsetHeight>plass){
    b.style.maxHeight=plass+'px';b.style.overflowY='auto';b.style.overscrollBehavior='contain';b.style.pointerEvents='auto';b.tabIndex=0
  }
  // Uten mellomrom kan musa gå rett inn på rullefeltet uten å treffe neste rad.
  const gap=b.tabIndex===0?0:6,x=ved?(høyre?r.right+10:r.left-b.offsetWidth-10):r.left,h=b.offsetHeight,y=ved?r.top:over>under?r.top-gap-h:r.bottom+gap;
  b.style.left=Math.max(8,Math.min(innerWidth-b.offsetWidth-8,x))+'px';b.style.top=Math.max(8,Math.min(bunn-h,y))+'px'
}
// Den felles formen: ikonet til venstre, navnet og tallet på første linje, det lille under, så en tynn linje og merkene.
const boksTopp=(ikon,navn,tall,under='')=>`<div class="bxh">${ikon}<b class="el">${navn}</b><strong>${tall}</strong>${under?`<span class="m">${under}</span>`:''}</div>`,boksMerker=L=>L.length?`<div class="bxm">${L.map(t=>`<span>${esc(t)}</span>`).join('')}</div>`:'';
// Teksten i data-tip får den samme formen i hele appen: overskriften og tallet øverst, en strek, og så radene med tallene rett under hverandre.
// \t skiller navnet fra tallet, \n er ny linje, \u0001 foran et navn gir ikonet, \u0002klasse| gir en fargeprikk, og \u0003type|farge| gir ikonet til typen, eller bare fargen. En linje uten tall er en merknad. Et spill eller program på en rad får alltid ikonet sitt.
const TIPTALL=/^(under |over |about )?[−+]?[\d.,]+ ?(h|min|s|%|coins?|days?|sessions?|km|m|times?)?( \d+ (min|s))?$/i;
function tipFyll(tip,tekst){
  const L=tekst.replace(/(\d\d:\d\d)–(?=\d\d:\d\d)/g,'$1 to ').split('\n').map((r,nr)=>{const ik=r[0]==='\u0001',pr=r[0]==='\u0002',ty=r[0]==='\u0003'?r.slice(1).split('|',2):null,i=ty?ty.join('|').length+1:r.indexOf('|');const D=(ik?r.slice(1):pr||ty?r.slice(i+1):r).split('\t');return{ty,ik:ik||!pr&&!ty&&nr>0&&D.length>1&&has(store.apps,D[0]),pr:pr?r.slice(1,i):'',D}});
  // Står tallet alene på linjen under overskriften, hører det til den.
  if(L[1]&&L[0].D.length===1&&L[1].D.length===1&&!L[1].ik&&!L[1].pr&&TIPTALL.test(L[1].D[0]))L[0].D.push(...L.splice(1,1)[0].D);
  const rad=x=>x.ik||x.pr||x.ty||x.D.length>1&&x.D[1]!=='';let foer='hode';tip.classList.toggle('en',L.length===1&&!rad(L[0]));
  tip.replaceChildren(...L.map((x,i)=>{const d=document.createElement('div'),type=!i&&!x.ik&&!x.pr?'hode':rad(x)?'rad':'merk';d.className=(type==='hode'?'tph':type==='rad'?'ts':'tpn')+(x.pr||x.ty&&!x.ty[0]?' tt':'')+(i&&type==='rad'&&foer!=='rad'||type==='merk'&&foer==='rad'?' tpd':'');foer=type;
    if(x.ik)d.innerHTML=ico(x.D[0]);else if(x.ty)d.innerHTML=x.ty[0]?hvTypeIko(...x.ty):`<i style="--c:${esc(x.ty[1])}"></i>`;else if(x.pr)d.innerHTML=`<i class="${esc(x.pr)}"></i>`;d.append(...x.D.map(v=>{const e=document.createElement('span');e.textContent=v;return e}));return d}));
}
// Det det går an å peke på: [velgeren, ventetiden, innholdet]. Id er teksten som skiller dem fra hverandre.
// En boks som bare sier hva et tydelig ikon gjør, vises ikke, verken vår egen eller den Windows lager av title. Navnet blir stående for skjermlesere.
const TIPLAGT=/^(Play|Line|Candles|Starting|Install|Close|Search|Back|Forward|Earlier|Later|Settings|Notifications|Remove|Edit|Change|Hide|(Next|Previous|More|Opens?)( .*)?|Edit Overview)$/;
document.addEventListener('pointerover',e=>{const t=e.target.closest?.('[title]');if(!t||!TIPLAGT.test(t.title))return;if(!t.hasAttribute('aria-label')&&!t.textContent.trim())t.setAttribute('aria-label',t.title);t.removeAttribute('title')},true);
const TITT=[['.fnr [data-do=fane][aria-pressed=false]',500,e=>faneTitt(e.dataset.id),e=>'fane'+e.dataset.id],['.undut [data-do=fane]:not([aria-current])',500,e=>faneTitt(e.dataset.id),e=>'fane'+e.dataset.id,true],['tr[data-lhvem]',0,e=>ligaHvem(e.dataset.lhvem),e=>'rad'+e.dataset.lhvem],['[data-nvei]',0,e=>nVeiBoks(+e.dataset.nvei),e=>'vei'+e.dataset.nvei],
  ['.ks.alle [data-do=kort] .kort',400,e=>mBoks(e.closest('[data-do]').dataset.id),e=>'mester'+e.closest('[data-do]').dataset.id,true],['li[data-mmnd]',250,e=>mMndBoks(e.dataset.mmnd),e=>'mmnd'+e.dataset.mmnd]];
function tittPek(m){
  const b=$('titt');if(b&&!b.hidden&&b.tabIndex===0&&(b.contains(m)||tittRad?.contains(m)))return;
  if(tittFast)return;const t=m?.closest?.('.lgt')?null:TITT.map(([v,ms,f,id,side])=>{const e=m?.closest?.(v);return e&&{e,ms,f,id:id(e),side}}).find(Boolean);
  if($('titt')&&pekHold($('titt'),m,t))return;if(!t)return tittVed&&tittBort();if(t.id===tittVed)return;tittBort();tittVed=t.id;const vis=()=>{if(tittVed===t.id&&t.e.isConnected)tittVis(t.e,t.id,medDato(()=>t.e.closest('.dgr,.kp')?medNatt(()=>t.f(t.e)):t.f(t.e)),false,t.side)};t.ms?tittOm=setTimeout(vis,t.ms):vis();
}
document.addEventListener('pointermove',e=>tittPek(e.target));document.addEventListener('focusin',e=>e.target.matches?.(':focus-visible')&&tittPek(e.target));
document.addEventListener('scroll',e=>e.target.id!=='titt'&&tittBort(),true);addEventListener('hashchange',tittBort);addEventListener('resize',tittBort);document.documentElement.addEventListener('pointerleave',()=>!tittFast&&tittBort());
document.addEventListener('click',e=>{if(tittVed&&!e.target.closest('#titt,.lgt,.ufq,[data-do=lgtrone],[data-do=kplass],[data-do=drnkoder],[data-do=dlrkoder]'))tittBort()});
// La tastaturet rulle boksen mens lenken i raden fortsatt har fokus.
document.addEventListener('keydown',e=>{
  if(!tittVed||e.defaultPrevented||e.ctrlKey||e.altKey||e.metaKey||e.shiftKey||!['PageDown','PageUp'].includes(e.key)||!tittRad?.contains(e.target)||!e.target.matches('a,button'))return;
  const b=$('titt');if(!b||b.hidden||b.tabIndex!==0)return;
  e.preventDefault();b.scrollTop+=(e.key==='PageDown'?1:-1)*b.clientHeight
});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&tittVed&&!$('titt')?.hidden){e.stopImmediatePropagation();e.preventDefault();tittBort()}});
// Stillingen i en utfordring, når du peker på fanen.
function faneTitt(k){
  const rad=(a,b,c='')=>`<div class="ttr"><span>${a}</span><b class="${c}">${b}</b></div>`,sp=(n,v,i)=>`<div class="ttr">${i?`<em>${i}</em>`:''}${ico(n)}<span class="el">${esc(vis(n))}</span><b>${v}</b></div>`,topp=t=>`<h6>${t}</h6>`,tom=t=>`<p class="m">${t}</p>`;
  if(k==='league'){const l=liga();if(!l||l.lag.length<3)return topp('League')+tom('Starts when you have three games.');const h=lHva(l),T=stilling(l,l.uke);return topp('This week')+T.slice(0,3).map((x,i)=>sp(x.n,LHVA[h][4](x.val),i+1)).join('')}
  if(k==='market'){const K=kurser(),G=[...K.keys()].filter(g=>catOf(g)==='Spill'&&!mkSkjult(g)&&ktEgen(K,g));if(!G.length)return topp('Game Market')+tom('Prices appear when you have played.');const V=verdi(K),i=g=>knIgår(K.get(g)),b=[...G].sort((a,c)=>naa(K,c)/i(c)-naa(K,a)/i(a))[0];return topp('Your coins')+(o=>rad('To spend',nf(o.u))+rad(o.f>0?'In shares and Company':'In shares',nf(o.a+o.f))+rad('In all',nf(V)))(cnHar(K))+rad('Your place',(D=>`${ldrNr(D.plass)} of ${D.R.length}`)(ldrTavle(K)))+`<div class="ttr">${ico(b)}<span class="el">${esc(vis(b))}</span><b>${pst(naa(K,b),i(b))}</b></div>`}
  if(k==='fantasy'){const A=bibliotek(),f=fantasy(A);if(!f.lag.length)return topp('Fantasy')+tom('Pick five games to start.');const P=fPer(A,f.lag,f.uke);return topp('This week')+rad('Points',nf(add(P)))+f.lag.map((n,i)=>({n,p:P[i]})).sort((a,b)=>b.p-a.p).slice(0,3).map(x=>sp(x.n,nf(x.p))).join('')}
  const m=veVei().m,r=reise(m);return topp('World')+rad(r.tur?'This trip':'Travelled',`${ned0(r.km)} of ${nf(r.P.at(-1)[1])} km`)+rad('Next stop',r.neste)+tom(`${opp0(r.igjen)} km away`);
}
