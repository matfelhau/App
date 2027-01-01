/* Søket: spillet som er valgt, vises ved siden av treffene med bilde, tall og knapper. Følger piltastene. Settes inn etter sokefelt.js av build.py. */
// Feltet trenger bredde. I et smalt vindu står Play, Sessions og Card som linjer under spillet i stedet.
const sokPlass=()=>innerWidth>=1000;let soktF=[],soktId='';
function soktKnapper(x){
  const K=[],k=sokKort(x),o=x.m?sokSist(x.m):'';if(x.v&&x.s==='ok'&&!kjorer(x))K.push(['play',x.v.b==='HoYoPlay'?'Open HoYoPlay':'Play',()=>startSpill(x)]);if(o)K.push(['history','Sessions',()=>BDO.spillokt(x.id)]);K.push(['chart-line','Its page',tilSide(sideFor(x))]);if(k)K.push(['layers','Card',()=>VDO.tilkort(x.m)]);if(!o&&iKo(x)<0)K.push(['list','Add to Up next',()=>leggIKo(x.n)]);return K;
}
function soktHtml(x){
  const u=x.m?span(6,0,'a:'+x.m):0,P=bpUker(x),topp=Math.max(0,...P),S=x.m?maalteOkter().filter(s=>s.n===x.m&&s.m>=1).length:0,o=x.m?sokSist(x.m):'',T=[[x.min>=1?timerTekst(x.min):'0 h','in all'],[dur(u),'last 7 days'],...(S?[[nf(S),S===1?'session':'sessions']]:[])];soktF=soktKnapper(x);
  return`${spillPynt(x)}<div class="sktb"><b class="el">${esc(visX(x))}</b><p class="m">${o||(x.min>=1?spillDag(x):'Not played yet')}</p><div class="skti">${T.map(([v,t])=>`<span><b>${v}</b><small class="m">${t}</small></span>`).join('')}</div>${topp>=1?`<div class="sktu" role="img" aria-label="The last 12 weeks">${P.map(m=>`<i style="height:${Math.max(2,m/topp*34).toFixed(0)}px"></i>`).join('')}</div><p class="m sktl"><span>12 weeks ago</span><span>Now</span></p>`:''}<div class="soktk">${soktF.map(([i,t],j)=>`<button type="button" class="bt ${j?'':'ba'}" data-sokt="${j}" tabindex="-1">${ic(i)}${t}</button>`).join('')}</div></div>`;
}
// Alt som ikke er et spill, får navnet, hva det er, og det Tab ellers viser.
function soktRad(h,i){
  if(h[4]?.titt)return h[4].titt();
  const n=h[4]?.pluss?.n,har=n&&has(store.apps,n),u=har?span(6,0,'a:'+n):0,d=har?mins(0,'a:'+n):0,V=(h[4]?.valg?.()||[]).slice(1,3);soktF=[['arrow-right',h[4]?.knapp||(h[4]?.bli?'Choose where':'Open'),()=>pick(i),1],...V.map(v=>['chevron-right',v[1],v[3]])];
  return`<div class="soki">${h[0]}</div><div class="sktb"><b class="el">${esc(h[1])}</b><p class="m">${esc(h[4]?.to||h[2]||'')}</p>${har?`<div class="skti">${[[dur(d),'today'],[dur(u),'last 7 days']].map(([v,t])=>`<span><b>${v}</b><small class="m">${t}</small></span>`).join('')}</div>`:''}<div class="soktk">${soktF.map(([k,t],j)=>`<button type="button" class="bt ${j?'':'ba'}" data-sokt="${j}" tabindex="-1">${ic(k)}${esc(t)}</button>`).join('')}</div></div>`;
}
// Feltet har samme bredde og høyde fra du åpner det til du lukker det. Før du skriver, står spillet du spilte sist der.
// Høyden måles på det som står der før du skriver, og beholdes til søket lukkes. Den blir aldri så lav at treffene blir trange.
let sokHoyde=0;
function sokMaal(){
  if(!$('sf').classList.contains('stor')||$('hits').hidden){sokHoyde=0;$('sf').style.removeProperty('--sokh');return}
  if(sokHoyde)return;if(q0()||sokVed){sokHoyde=560;return}const maal=e=>{if(e.hidden)return 0;e.style.height='auto';const h=e.getBoundingClientRect().height;e.style.height='';return h};
  sokHoyde=Math.max(380,Math.min(560,Math.ceil(Math.max(maal($('hits')),maal($('sokt'))))));$('sf').style.setProperty('--sokh',sokHoyde+'px');
}
function soktVis(){soktVis2();sokMaal();sosBilder()}
function soktVis2(){
  const e=$('sokt'),stort=$('sf').classList.contains('stor'),bred=stort&&sokPlass();$('sf').classList.toggle('medt',bred);if(!bred||$('sf').classList.contains('spm')||$('hits').hidden){e.hidden=true;soktId='';return}e.hidden=false;if(sokVed&&!sokVed.alt)return;
  const i=sokI<0?hits.findIndex(h=>h[4]?.sp):sokI,h=hits[i],s=sokI<0&&!h&&!q0()?gameSess().at(-1)?.n:'',x=h?.[4]?.sp||s&&medNavn(s),id=x?x.id+'|'+kjorer(x):h?'r|'+h[1]+'|'+(h[2]||'')+'|'+(h[4]?.to||''):'';if(id===soktId)return;soktId=id;
  if(x)VIST.set(x.id,x);e.setAttribute('aria-label',x?visX(x):h?h[1]:'');e.innerHTML=x?`<div class="sokn">${soktHtml(x)}</div>`:h?`<div class="sokn">${soktRad(h,i)}</div>`:'';settBilder(e);
}
$('sokt').onpointerdown=e=>e.preventDefault();$('sokt').onclick=e=>{const b=e.target.closest('[data-sokt]'),[,,f,selv]=b&&soktF[+b.dataset.sokt]||[];if(f){if(!selv)sokLukk();f()}};addEventListener('resize',()=>{if(!$('hits').hidden&&$('sf').classList.contains('stor'))find()});
