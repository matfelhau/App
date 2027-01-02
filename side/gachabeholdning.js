/* Gacha: hvor mye du har spart i hvert spill (ga-beholdning A, valgt av Mathias 2.1.2027). En egen del under kortene, som ikke vet noe om dem. Settes inn foran start.js av build.py. */
// Lesingene er e.type 'valuta' fra sidene i spillet (program/src/sider.js): {id, spill, k: navnet på valutaen, d: {v}, kl}. Programmet sender bare det som er sikkert. Her er bare valutaen man trekker for, én per spill: [navnet i lesingen, flertall].
// Stellar Jade har ingen leser ennå. Kommer den med det navnet, står Star Rail her av seg selv.
const GBHVAL={'Genshin Impact':['Primogem','Primogems'],'Honkai: Star Rail':['Stellar Jade','Stellar Jade'],'Zenless Zone Zero':['Polychrome','Polychromes'],'Wuthering Waves':['Astrite','Astrite'],'Neverness to Everness':['Annulith','Annulith'],'Arknights: Endfield':['Oroberyl','Oroberyl'],StarSavior:['Stellagem','Stellagems'],NIKKE:['Gems','Gems'],'Brown Dust 2':['Free Dia','Free Dia']},GBHDAGER=30,GBHHOPP=20;
let gbhL=[];
// Kalles når tallene fra opptakene leses. Siden tegnes på nytt bare når noe her er nytt.
function gbhTa(L){
  const l=(Array.isArray(L)?L:[]).filter(e=>erObj(e)&&e.type==='valuta'&&erObj(e.d)&&has(GBHVAL,e.spill)&&GBHVAL[e.spill][0]===e.k&&Number.isInteger(e.d.v)&&e.d.v>=0&&Number.isFinite(e.kl)).map(e=>({id:String(e.id),spill:e.spill,v:e.d.v,kl:e.kl})).sort((a,b)=>a.kl-b.kl);
  if(JSON.stringify(l)===JSON.stringify(gbhL))return;gbhL=l;if(page==='gacha')setTimeout(soft);
}
// Den siste lesingen i hver økt, eldste først: [{v, kl}]. Hopper tallet over 20 ganger, må den neste økta være på samme sted. Til da vises det ikke.
function gbhLest(n){
  const M=new Map;for(const e of gbhL)if(gsSamme(e.spill,n)&&!laVenter(e.spill)&&!laVenter(n)&&e.kl<=Date.now()+6e4)M.set(e.id,e);
  const S=[...M.values()].sort((a,b)=>a.kl-b.kl),hopp=(a,b)=>{const[x,y]=[a.v,b.v].map(v=>Math.max(1,v));return Math.max(x,y)>Math.min(x,y)*GBHHOPP},ut=[];
  S.forEach((e,i)=>{const f=ut.at(-1);if(!f||!hopp(f,e)||S[i+1]&&!hopp(e,S[i+1]))ut.push(e)});return ut;
}
const gbhFortegn=d=>d>0?'+'+nf(d):d<0?'−'+nf(-d):'0';
function gbhGraf(R,navn){
  const naa=Date.now(),idag=key(naa),dag=t=>key(t)===idag?'Today':fmt(t,SH),a=R[0].kl,siste=R.at(-1).kl,b=key(siste)===idag?siste:naa,topp=Math.max(1,...R.map(e=>e.v)),X=R.map(e=>b>a?(e.kl-a)/(b-a)*100:0),Y=R.map(e=>100-e.v/topp*92);
  // Bare prikker der det finnes en lesing. Streken mellom dem er rett.
  const d='M'+R.map((_,i)=>`${X[i].toFixed(2)} ${Y[i].toFixed(2)}`).join('L'),flere=new Set(R.map(e=>key(e.kl)).filter((k,i,A)=>A.indexOf(k)!==i));
  return`<div class="gbhg" role="group" aria-label="${navn} since ${dag(a)}"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${R.length>2?`<path class="f" d="${d}L${X.at(-1).toFixed(2)} 100L0 100Z"/>`:''}<path class="l" d="${d}"/></svg>${R.map((e,i)=>{const v=i?(X[i-1]+X[i])/2:0,h=i<R.length-1?(X[i]+X[i+1])/2:X[i],w=Math.max(.01,h-v),t=dag(e.kl)+(flere.has(key(e.kl))?' '+klok(e.kl):'');return`<i tabindex="${i===R.length-1?0:-1}" role="img" style="left:${v.toFixed(2)}%;width:${w.toFixed(2)}%;--x:${((X[i]-v)/w*100).toFixed(1)}%;--y:${Y[i].toFixed(2)}%" data-tip="${esc(`${t}\t${nf(e.v)}`)}" aria-label="${esc(`${t}, ${nf(e.v)}`)}"></i>`}).join('')}</div><p class="m gbha"><span>${key(a)===idag?klok(a):dag(a)}</span><span>Today</span></p>`;
}
// N er spillene i samme rekkefølge som kortene over, og k hvor mange kort det er i bredden der.
function gbhDel(N,k){
  if(!own||demo)return'';const fra=+dayAt(GBHDAGER),L=N.flatMap(n=>{const A=gbhLest(n);/* Mora eller Credits alene gir ikke et kort. */const S=gskTing(n),T=S.length;return A.length||S.some(x=>x.ting)?[{n,A,T}]:[]});if(!L.length)return'';
  return`<section class="gbh" aria-label="Saved up">${hdr('Saved up','')}<ul style="--k:${Math.max(k,Math.min(3,L.length))}">${L.map(({n,A,T})=>{
    const aapen=T>0&&gskAapen===n,knapp=T?` data-do="gskaapne" data-id="${esc(n)}"`:'',hode=inn=>T?`<button class="gbhh gskk" aria-expanded="${aapen}" aria-label="${esc(vis(n))}, what you have">${inn}</button>`:`<div class="gbhh">${inn}</div>`,panel=aapen?`<li class="gskp">${gskDel(n)}</li>`:'';
    // Er bare tingene lest, står navnet på spillet der tallet ellers står.
    if(!A.length)return`<li data-gbh="${esc(n)}"${knapp}${aapen?' class="gska"':''}>${hode(`${ico(n)}<span><b>${esc(vis(n))}</b><span class="m">${fl(T,'item')}</span></span>`)}</li>${panel}`;
    const e=A.at(-1),navn=GBHVAL[e.spill][1],R=A.filter(x=>x.kl>=fra),graf=R.length>1;
    return`<li data-gbh="${esc(n)}" aria-label="${esc(vis(n))}"${knapp}${aapen?' class="gska"':''}>${hode(`${ico(n)}<span><b>${nf(e.v)}</b><span class="m">${navn}</span></span>${graf?`<strong>${gbhFortegn(e.v-R[0].v)}</strong>`:''}`)}${graf?gbhGraf(R,navn):`<p class="m gbhe">Read ${fmt(e.kl,{day:'numeric',month:'long',...medAar(e.kl)})}</p>`}</li>${panel}`}).join('')}</ul></section>`;
}
// Piltastene går fra lesing til lesing i den samme grafen.
document.addEventListener('keydown',e=>{
  const i=e.target.closest?.('.gbhg>i'),d={ArrowLeft:-1,ArrowRight:1}[e.key];if(!i||!d||e.ctrlKey||e.altKey||e.metaKey)return;e.preventDefault();const A=[...i.parentElement.querySelectorAll('i')],m=A[A.indexOf(i)+d];if(m){i.tabIndex=-1;m.tabIndex=0;m.focus({preventScroll:true})}
});
