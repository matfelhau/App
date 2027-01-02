/* Sessions, visningen All: hver økt i en tabell som kan sorteres og samles. Er ett spill valgt, ligger søylene for alle øktene over. Settes inn foran start.js av build.py. */
// oaSort er kolonnen og retningen, oaSam hva øktene samles på, og oaAnt hvor mange rader som vises. De står når du går inn på en økt og tilbake.
// Samlet per spill står alle spillene først. oaOp er spillene du har åpnet, og hvor mange rader hvert av dem viser.
let oaSort={k:'dag',ned:true},oaSam='',oaAnt=50,oaOp=new Map;
const OASAM=[['','None'],['ukedag','Weekday'],['mnd','Month'],['spill','Game'],['merke','Tag']];
// Kolonnene: navn, verdien det sorteres på, og om den største står først. Start og slutt følger kvelden, så 01:00 kommer etter 23:00.
const oaKveld=t=>{const d=new Date(t);return(d.getHours()*60+d.getMinutes()+1140)%1440};
const OAKOL={dag:['Day',x=>x.s,1],spill:['Game',x=>vis(x.n).toLowerCase(),0],start:['Start',x=>oaKveld(x.s),0],slutt:['End',x=>oaKveld(x.e),0],tid:['Length',x=>delMin(x),1],merke:['Tag',x=>(x.k||'').toLowerCase(),0]};
function oaSortert(L){const v=OAKOL[oaSort.k][1],r=oaSort.ned?-1:1;return L.map(x=>[v(x),x]).sort((p,q)=>{const[a,b]=[p[0],q[0]];if(oaSort.k==='merke'&&!a!==!b)return a?-1:1;return(a<b?-1:a>b?1:0)*r||q[1].s-p[1].s}).map(p=>p[1])}
function oaGrupper(L){
  if(!oaSam)return[['',L]];const M=new Map;for(const x of L){const g=oaSam==='spill'?x.n:oaSam==='merke'?smkNokkel(x):oaSam==='mnd'?mkey(x.s):(new Date(x.s).getDay()+6)%7;M.has(g)||M.set(g,[]);M.get(g).push(x)}
  const R=[...M];return oaSam==='merke'?R.sort(smkRekke):oaSam==='spill'?R.sort((a,b)=>delSum(b[1])-delSum(a[1])):R.sort((a,b)=>oaSam==='mnd'?(a[0]<b[0]?1:-1):a[0]-b[0]);
}
const oaGruppe=g=>oaSam==='spill'?`${ico(g)}<b class="el">${esc(vis(g))}</b>`:`<b>${oaSam==='mnd'?mnavn(g,{month:'long',...(g.startsWith(iAar())?{}:{year:'numeric'})}):fmt(new Date(2024,0,1+g),{weekday:'long'})}</b>`;
const oaVelger=(L=[])=>`<div class="oavg"><span class="m">Group by</span><div class="ss" role="group" aria-label="Group the sessions by">${OASAM.map(([k,t])=>`<button data-do="oasam" data-id="${k}" aria-pressed="${oaSam===k}">${t}</button>`).join('')}</div>${oforKnapp(oforListe=L)}</div>`;
// Med år blir dagen for lang for det smale bordet ved siden av panelet. Der står den uten ukedagen.
const oaDag=t=>{const å=medAar(t),d=fmt(t,{...SH,...å}),u=fmt(t,{weekday:'short'});return å.year?`<span class="oadu">${u} </span>${d}`:`<span class="oauk">${u} </span>${d}`};
function oaTabell(L){
  const top=Math.max(1,...L.map(x=>delMin(x))),pg=L.find(pagar);let igjen=oaAnt;// Ved siden av panelet er noen av kolonnene skjult. Da går gruppene bare over dem som vises.
  const kol=!opnSynes()?7:innerWidth>1180?5:4;
  opnRekke=[];const rad=x=>{opnRekke.push(oktId(x));const på=opnApen(oktId(x));return`<tr class="${på?'opnv':''}" data-okt="${mid(x)}"><td>${osmKryss(x)}<button aria-pressed="${på}">${oaDag(x.s)}</button></td><td><span>${ico(x.n)}<span class="el" title="${esc(vis(x.n))}">${esc(vis(x.n))}</span>${osmKnapp(x)}</span></td><td>${klok(x.s)}</td><td>${x===pg?'Now':klokE(x)}</td><td><b>${dur(delMin(x))}</b></td><td>${`<u class="bar"><i style="width:${(delMin(x)/top*100).toFixed(1)}%;background:${spillfarge(x.n)}"></i></u>`}</td>${oforRute(x)||smkRute(x)}</tr>${osmRader(x,top)}`};
  const G=oaGrupper(L),ut=[],merke=oaSam==='merke',spill=oaSam==='spill'||merke;if(spill)for(const[g,Q]of G){
    const n=oaOp.get(g)??(G.length<2?50:merke&&g===G[0][0]?3:0),V=n?oaSortert(Q).slice(0,n):[];ut.push(`<tbody><tr class="oag1${merke?' smkg':''}"><th colspan="${kol}" scope="colgroup"><button data-do="oagap" data-id="${esc(g)}" aria-expanded="${!!n}">${merke?smkGruppe(g,Q):oaGruppe(g)}<span class="m">${fl(Q.length,'session')}, ${dur(delSum(Q))}</span>${merke?smkIkoner(Q):''}${ic('chevron-down')}</button></th></tr>${V.map(rad).join('')}${n&&Q.length>n?`<tr class="oagm"><td colspan="${kol}"><div class="oam2"><button class="bt" data-do="oagmer" data-id="${esc(g)}">Show ${nf(Math.min(50,Q.length-n))} more</button><span class="m">${nf(n)} of ${nf(Q.length)}</span></div></td></tr>`:''}</tbody>`)}
  else for(const[g,Q]of G){if(igjen<=0)break;const V=oaSortert(Q).slice(0,igjen);igjen-=V.length;ut.push(`<tbody>${oaSam?`<tr class="oag1"><th colspan="${kol}" scope="colgroup"><span>${oaGruppe(g)}<span class="m">${fl(Q.length,'session')}, ${dur(delSum(Q))}</span></span></th></tr>`:''}${V.map(rad).join('')}</tbody>`)}
  const h=k=>{const[t]=OAKOL[k],på=oaSort.k===k;return`<th scope="col" ${k==='tid'&&!opnSynes()?'colspan="2"':''} aria-sort="${på?oaSort.ned?'descending':'ascending':'none'}">${k==='dag'?osmAlle():''}<button data-do="oasort" data-id="${k}">${t}${på?ic(oaSort.ned?'arrow-down':'arrow-up'):''}</button></th>`};
  smkTegnet();return`<section class="oat${L.some(oforTil)?' oafo':''}"><table><thead><tr>${Object.keys(OAKOL).map(h).join('')}</tr></thead>${ut.join('')}</table>${!spill&&L.length>oaAnt?`<div class="oam2"><button class="bt" data-do="oamer">Show ${nf(Math.min(50,L.length-oaAnt))} more</button><span class="m">${nf(oaAnt)} of ${nf(L.length)}</span></div>`:''}</section>`;
}
const oaAlle=L=>sifO?sifOkter(L)+oaTabell(L):(valgteS.length===1?alleGraf():'')+oaTabell(L);
const OATDO={oasort:k=>{oaSort={k,ned:oaSort.k===k?!oaSort.ned:!!OAKOL[k][2]};oaAnt=50;draw()},oasam:k=>{oaSam=k;oaAnt=50;oaOp.clear();draw()},oagap:n=>{const op=trykket?.getAttribute('aria-expanded')==='true';oaOp.set(n,op?0:50);draw()},oagmer:n=>{oaOp.set(n,(oaOp.get(n)||50)+50);draw()},oamer:()=>{oaAnt+=50;draw()}};
