/* Cards: Album. Kortene dine i lommer, ett oppslag for hvert år eller én rad for hvert spill, og baksidene når du snur bladet. Settes inn foran start.js av build.py. */
// Et oppslag er to sider med seks lommer. Et år med flere kort enn det får flere oppslag. alNr er oppslaget du ser, -1 er det siste med kort.
const ALLOMMER=6;let alNr=-1,alSnudd=false,alBlar='',alVis='';
function albumOppslag(){
  const nå=iAar(),L=[];for(const y of[...new Set([nå,...serieAar()])].sort()){const K=kortSynlig(serieKort(y)).filter(x=>rang(x.m)!==TOM).sort((a,b)=>b.m-a.m),n=Math.ceil(K.length/(2*ALLOMMER));if(!n&&y!==nå)continue;for(let i=0;i<Math.max(1,n);i++)L.push({y,K:K.slice(i*2*ALLOMMER,(i+1)*2*ALLOMMER),i,n,alle:K})}
  return L;
}
// Games: spillene som har hatt en ramme, mest spilt først, med kortet fra hvert år. Årene står i de samme lommene for alle, så de kan leses nedover. Er det flere enn tre, får spillet en rad til for de eldste.
function albumSpill(){
  const Y=[...new Set([iAar(),...serieAar()])].sort(),G=new Map,DEL=[],L=[];
  for(const y of Y)for(const x of kortSynlig(serieKort(y))){let g=G.get(x.n);if(!g)G.set(x.n,g={n:x.n,m:0,K:{}});g.m+=x.m;g.K[y]=x;if(rang(x.m)!==TOM)g.ramme=1}
  for(let i=Y.length;i>0;i-=3)DEL.unshift(Y.slice(Math.max(0,i-3),i));
  const R=[...G.values()].filter(g=>g.ramme).sort((a,b)=>b.m-a.m).flatMap(g=>DEL.filter(D=>D.some(y=>g.K[y])).map(D=>({g,D})));
  for(let i=0;i<R.length;i+=4)L.push(R.slice(i,i+4));return L;
}
// Til det første kortet i det nye året finnes, åpner boka på det siste oppslaget med kort.
const alNaa=L=>alNr>=0&&alNr<L.length?alNr:Math.max(0,L.findLastIndex(o=>o.alle.length)<0?L.length-1:L.findLastIndex(o=>o.alle.length));
function albumBak(x,y,aar){
  const L=kortDager(x.n,y),maks=Math.max(1,...L.map(d=>d[1]||0)),N=L.filter(d=>d[1]>=1).length;
  return`<span class="albb" style="--r:linear-gradient(135deg,${rang(x.m)[3]});--q:${spillfarge(x.n)}"><span class="albh">${ico(x.n)}<b class="el">${esc(vis(x.n))}</b></span><span class="ksd" aria-hidden="true">${L.map(([,m])=>m>=1?`<i class="ja" style="--p:${Math.round(28+72*Math.sqrt(m/maks))}%"></i>`:`<i${m===null?' class="ute"':''}></i>`).join('')}</span></span><span class="m">${aar?`<b>${y}</b><i>, </i>`:''}${fl(N,'day')}</span>`;
}
const albumTid=m=>m<600?dur(m):heleTimer(m);
const albumLomme=(x,y,aar)=>x?`<button class="alo" data-do="albkort" data-id="${esc(y+'|'+x.n)}" aria-label="${esc(vis(x.n))}${aar?' '+y:''}, ${rang(x.m)[0]}, ${albumTid(x.m)}">${alSnudd?albumBak(x,y,aar):`${kort(x,false,kv0(y))}<span class="m">${aar?`<b>${y}</b><i>, </i>${albumTid(x.m)}`:`<span class="alorg">${rang(x.m)[0]}, </span>${heleTimer(x.m)}`}</span>`}</button>`:`<span class="alo tom">${aar?y:''}</span>`;
const albumRad=r=>`<div class="albrad">${r?`${ico(r.g.n)}<b class="el">${esc(vis(r.g.n))}</b>`:''}</div>${[0,1,2].map(i=>albumLomme(r?.g.K[r.D[i]],r?.D[i],r?.D[i])).join('')}`;
const albumOppslagene=()=>alVis?albumSpill():albumOppslag(),albumNr=L=>alVis?Math.max(0,Math.min(alNr,L.length-1)):alNaa(L);
function kortAlbum(){
  const L=albumOppslagene(),i=albumNr(L),o=L[i];if(!o||!alVis&&!o.alle.length&&L.length===1)return['Cards','',kortVelger('albumet'),`<section>${tomSide('layers','Your album is empty','The first card comes when you have played a game for 10 hours.')}</section>`];
  const topp=j=>j?o.n>1?`<span class="m">${o.i+1} of ${o.n}</span>`:'':`<h2>${o.y}</h2><span class="m">${heleTimer(add(o.alle.map(x=>x.m)))}</span>`,
    side=j=>`<div class="als" data-side="${j}">${alVis?`<div class="all">${albumRad(o[j])+albumRad(o[j+2])}</div>`:`<div class="alth">${topp(j)}</div><div class="all">${Array.from({length:ALLOMMER},(_,q)=>albumLomme(o.K[j*ALLOMMER+q],o.y)).join('')}</div>`}</div>`,pil=(d,t,n)=>`<button class="bt ikon" data-do="albbla" data-id="${d}" ${L[i+d]?'':'disabled'} aria-label="${t}" title="${t}">${ic(n)}</button>`,hva=alVis?'page':'year',b=alBlar;alBlar='';
  return['Cards','',`<div class="ss" role="group" aria-label="Show">${[['','Years'],['spill','Games']].map(([k,n])=>`<button data-do="albvis" data-id="${k}" aria-pressed="${alVis===k}">${n}</button>`).join('')}</div><span class="alkn"><button class="bt" data-do="albsnu" aria-pressed="${alSnudd}" aria-label="Turn the page over" title="Turn the page over">${ic('repeat')}<span class="albt">Turn the page over</span></button>${pil(-1,'Previous '+hva,'chevron-left')}${pil(1,'Next '+hva,'chevron-right')}</span>${kortVelger('albumet')}`,`<section class="albs"><div class="alb ${b}">${side(0)}<div class="alr" aria-hidden="true"><i></i><i></i><i></i><i></i></div>${side(1)}</div></section>`];
}
// Bevegelsen kommer bare av trykket, og aldri når Windows er satt til mindre bevegelse.
function albumBla(d){const L=albumOppslagene(),i=albumNr(L)+ +d;if(!L[i])return;alNr=i;alBlar=skRolig()?'':d>0?'fram':'bak';draw()}
document.addEventListener('keydown',e=>{if(page!=='albumet'||!/^Arrow(Left|Right)$/.test(e.key)||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||e.target.closest?.('input,textarea,select,[contenteditable],dialog,.fnr,[role=menu]')||document.querySelector('dialog[open]'))return;e.preventDefault();albumBla(e.key==='ArrowLeft'?-1:1)});
addEventListener('hashchange',()=>{if(page!=='albumet'){alNr=-1;alSnudd=false;alVis=''}});
const ALDO={albbla:albumBla,albvis:k=>{if(k===alVis)return;alVis=k;alNr=-1;draw()},albsnu:()=>{alSnudd=!alSnudd;alBlar=skRolig()?'':'snu';draw()},albkort:id=>{const i=id.indexOf('|');serie=id.slice(0,i);valgt=id.slice(i+1);kvFane='';motN='';location.hash='samlekort'}};
