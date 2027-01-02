/* Game Market: hele markedet som kart. Størrelsen er prisen, fargen er endringen i perioden, og et trykk åpner grafen til spillet. Settes inn etter gmside.js av build.py. */
// Deler flaten i ruter som er så nær et kvadrat som mulig. V er [navn, størrelse], størst først. Hver rad tar den korteste siden, og får flere ruter så lenge de blir bedre.
function gmkRuter(V,w,h){
  const ut=[];let x=0,y=0,i=0,sum=add(V.map(v=>v[1]));
  while(i<V.length&&w>0&&h>0){
    const S=Math.min(w,h),f=w*h/sum;let n=i,d=0,best=Infinity;
    while(n<V.length){const q=d+V[n][1],t=q*f/S,verst=Math.max(V[i][1]*f/t/t,t*t/(V[n][1]*f));if(verst>best)break;best=verst;d=q;n++}
    const t=n===V.length?Math.max(w,h):d*f/S;let o=0;for(;i<n;i++){const l=V[i][1]/d*S;ut.push(w>=h?[V[i][0],x,y+o,t,l]:[V[i][0],x+o,y,l,t]);o+=l}
    sum-=d;if(w>=h){x+=t;w-=t}else{y+=t;h-=t}
  }
  return ut;
}
// Jo større endring, jo mørkere. Det som endret seg mest, er mørkest. Hvit tekst har alltid minst 4,5 mot fargen.
const gmkFarge=(e,mest)=>{const r=Math.sqrt(Math.min(1,Math.abs(e)/(mest||1))),s=gmsNed(e)?.45+.45*r:.6+.3*r;return`rgb(${(gmsNed(e)?[226-96*s,120-92*s,118-88*s]:[95-85*s,170-62*s,125-68*s]).map(Math.round).join()})`};
// De samme som øverst i listen: det du har brukt eller eier. Har du ingen ennå, er det hele markedet.
function gmkKart(K,M){
  const E=M.filter(g=>ktEgen(K,g)),L=(E.length?E:M).map(g=>({g,p:Math.max(.01,naa(K,g)),e:gmsE(K,g)})).sort((a,b)=>b.p-a.p||(a.g<b.g?-1:1)),mest=Math.max(...L.map(o=>Math.abs(o.e)));
  return`<div class="gmk" id="gmk" role="group" aria-label="The whole market">${L.map(({g,p,e})=>`<button data-do="gmsen" data-id="${esc(g)}" data-p="${p}" data-eget aria-label="${esc(mkVis(g)+(mxHvem(g)?', '+mxHvem(g):''))}, ${gmsPstT(e)}" style="background:${gmkFarge(e,mest)}"><b>${esc(mkVis(g))}</b><em>${gmsPstT(e)}</em></button>`).join('')}</div>`;
}
// Plassen regnes ut når kartet står på siden, for først da er størrelsen kjent. Før noe vises, og på nytt når vinduet endres.
let gmkStr='';const gmkSer=new ResizeObserver(()=>gmkLegg());
function gmkLegg(){
  const E=$('gmk');if(!E)return;const w=E.clientWidth,h=E.clientHeight,str=w+'x'+h;if(E.firstChild?.style.width&&gmkStr===str||!w||!h)return;const nytt=!E.firstChild?.style.width;gmkStr=str;
  const B=[...E.children],luft=B.length>60?2:4,R=gmkRuter(B.map(e=>[e,+e.dataset.p]),w+luft,h+luft);
  for(const[e,x,y,b,c]of R){
    const q=Math.max(2,b-luft),r=Math.max(2,c-luft),navn=e.firstChild;e.style.cssText+=`;left:${nf2(x)}px;top:${nf2(y)}px;width:${nf2(q)}px;height:${nf2(r)}px`;
    e.className=q>=121&&r>=96?'':q>=60&&r>=56?'s':q>=54&&r>=24?'gmkl':'t';navn.style.webkitLineClamp=Math.max(1,Math.floor((r-36)/15));
  }
  // Et navn som ikke får plass i sin helhet, vises ikke kuttet i en liten rute. Det kommer når du peker eller tabber, som i rutene uten tekst.
  // Er navnet for langt for en stor rute, skrives det mindre og over flere linjer.
  const trang=n=>n.scrollWidth>n.clientWidth+1||n.scrollHeight>n.clientHeight+2;B.filter(e=>!e.className&&trang(e.firstChild)).forEach(e=>e.className='s');
  const kutt=B.map(e=>{return e.className==='s'&&trang(e.firstChild)});
  B.forEach((e,i)=>{if(kutt[i])e.className='gmkl';const k=e.className,a=e.getAttribute('aria-label'),j=a.lastIndexOf(', ');if(k==='t')e.dataset.tip=a.slice(0,j)+'\nChange\t'+a.slice(j+2);else if(k==='p')e.dataset.tip=a.slice(0,j);else delete e.dataset.tip});
  if(nytt){gmkSer.disconnect();gmkSer.observe(E)}
}
// Bytter du periode, står rutene stille, fargene glir over i de nye og sifrene ruller.
function gmkGli(tegn){
  const F=glRolig()?null:new Map([...document.querySelectorAll('#gmk>button')].map(e=>[e.dataset.id,[getComputedStyle(e).backgroundColor,e.lastChild.textContent]]));tegn();if(!F?.size)return;
  for(const e of document.querySelectorAll('#gmk>button')){const f=F.get(e.dataset.id),n=f&&getComputedStyle(e).backgroundColor;if(!f)continue;if(f[0]!==n)glSpill(e,[{backgroundColor:f[0]},{backgroundColor:n}],{duration:420,easing:'ease-in-out'});if(e.className!=='t')glRull(e.lastChild,f[1],e.lastChild.textContent)}
}
// Piltastene går til naboen i den retningen. Tabulator går fra den største til den minste.
document.addEventListener('keydown',e=>{
  const d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key],c=d&&!e.ctrlKey&&!e.altKey&&!e.metaKey&&!e.shiftKey&&e.target.closest?.('#gmk>button');if(!c)return;e.preventDefault();
  const a=c.getBoundingClientRect(),mx=a.left+a.width/2,my=a.top+a.height/2;let best=null,min=Infinity;
  for(const n of $('gmk').children){const b=n.getBoundingClientRect(),langs=d[0]?d[0]>0?b.left-a.right:a.left-b.right:d[1]>0?b.top-a.bottom:a.top-b.bottom;if(n===c||langs<-1)continue;const skjev=d[0]?Math.max(0,b.top-my,my-b.bottom):Math.max(0,b.left-mx,mx-b.right),v=langs+skjev*4;if(v<min){min=v;best=n}}
  best?.focus();
});
