/* Søket: spillet som er valgt, vises ved siden av treffene med bilde, tall og knapper. Følger piltastene. Settes inn etter sokefelt.js av build.py. */
// Søket beholder bredden så lenge et av treffene er et spill, så det ikke hopper når du går nedover. Feltet trenger bredde. I et smalt vindu står Play, Sessions og Card som linjer under spillet i stedet.
const sokPlass=()=>innerWidth>=1000;let soktF=[],soktId='';
function soktKnapper(x){
  const K=[],k=sokKort(x),o=x.m?sokSist(x.m):'';if(x.v&&x.s==='ok'&&!kjorer(x))K.push(['play',x.v.b==='HoYoPlay'?'Open HoYoPlay':'Play',()=>startSpill(x)]);if(o)K.push(['history','Sessions',()=>BDO.spillokt(x.id)]);K.push(['chart-line','Its page',tilSide(sideFor(x))]);if(k)K.push(['layers','Card',()=>VDO.tilkort(x.m)]);if(!o&&iKo(x)<0)K.push(['list','Add to Up next',()=>leggIKo(x.n)]);return K;
}
function soktHtml(x){
  const u=x.m?span(6,0,'a:'+x.m):0,P=bpUker(x),topp=Math.max(0,...P),S=x.m?store.sess.filter(s=>s.n===x.m&&s.m>=1).length:0,o=x.m?sokSist(x.m):'',T=[[x.min>=1?timerTekst(x.min):'0 h','in all'],[dur(u),'last 7 days'],...(S?[[nf(S),S===1?'session':'sessions']]:[])];soktF=soktKnapper(x);
  return`${spillPynt(x)}<div class="sktb"><b class="el">${esc(vis(x.n))}</b><p class="m">${o||(x.min>=1?spillDag(x):'Not played yet')}</p><div class="skti">${T.map(([v,t])=>`<span><b>${v}</b><small class="m">${t}</small></span>`).join('')}</div>${topp>=1?`<div class="sktu" role="img" aria-label="The last 12 weeks">${P.map(m=>`<i style="height:${Math.max(2,m/topp*34).toFixed(0)}px"></i>`).join('')}</div><p class="m sktl"><span>12 weeks ago</span><span>Now</span></p>`:''}<div class="soktk">${soktF.map(([i,t],j)=>`<button type="button" class="bt ${j?'':'ba'}" data-sokt="${j}" tabindex="-1">${ic(i)}${t}</button>`).join('')}</div></div>`;
}
function soktVis(){
  const e=$('sokt'),h=hits[sokI],pa=$('sf').classList.contains('stor')&&!$('hits').hidden&&!sokVed&&sokPlass(),x=pa&&h?.[4]?.sp;$('sf').classList.toggle('medt',!!pa&&sokI>=0&&hits.some(h=>h[4]?.sp));e.hidden=!x;if(!x){soktId='';return}
  const id=x.id+'|'+kjorer(x);if(id===soktId)return;soktId=id;VIST.set(x.id,x);e.setAttribute('aria-label',vis(x.n));e.innerHTML=soktHtml(x);settBilder();
}
$('sokt').onpointerdown=e=>e.preventDefault();$('sokt').onclick=e=>{const b=e.target.closest('[data-sokt]'),f=b&&soktF[+b.dataset.sokt]?.[2];if(f){sokLukk();f()}};addEventListener('resize',()=>{if(!$('hits').hidden&&$('sf').classList.contains('stor'))find()});
