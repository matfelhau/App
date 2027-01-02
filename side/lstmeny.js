/* De siste spillelistene under Playlists i menyen til venstre (Mathias valgte mu-sidemeny A 2.1.2027). En sang kan dras rett bort på en av dem. Settes inn foran start.js av build.py. */
// Rekkefølgen settes når du kommer til Music, og står stille til neste gang, så radene aldri flytter seg mens du bruker dem. En ny liste legger seg nederst så lenge.
const LMYMAKS=7;let lmyI=null;
const lmyNull=()=>{lmyI=null};
function lmyListe(){
  const A=store.lister||[];if(!A.length)return[];lmyI??=[...A].sort((a,b)=>Math.max(b.at||0,b.hoert||0)-Math.max(a.at||0,a.hoert||0)).slice(0,LMYMAKS).map(l=>l.id);
  lmyI=lmyI.filter(i=>A.some(l=>l.id===i));for(const l of lstRekke()){if(lmyI.length>=LMYMAKS)break;if(!lmyI.includes(l.id))lmyI.push(l.id)}return lmyI.map(i=>A.find(l=>l.id===i));
}
function lmyRader(){
  const L=lmyListe();if(!L.length)return'';const her=lstHer();queueMicrotask(lmyPlass);
  return`<div class="lmyl" role="group" aria-label="Your playlists" data-nk="lmyl">${L.map(l=>{const x=l.s.find(x=>x[0]);return`<div data-l="${l.id}" data-nk="lmy-${l.id}"><button class="lmyn" data-do="lmyapne" data-id="${l.id}" data-nk="lmyn-${l.id}" ${l===her?'aria-current="true"':''} title="${esc(l.n)}">${lstBilde({...l,s:x?[x]:[]})}<span class="el">${esc(l.n)}</span></button>${lstCov(l).replace('class="lstp"','class="lmys"')}</div>`}).join('')}</div>`;
}
// Bare så mange som får plass uten at menyen må rulles.
function lmyPlass(){
  const e=document.querySelector('#nav .lmyl'),s=$('srull');if(!e||!s.clientHeight)return;const R=[...e.children];e.hidden=false;for(const r of R)r.hidden=false;
  const slutt=Math.max(...[...s.children].filter(x=>x.offsetHeight).map(x=>x.offsetTop+x.offsetHeight))-s.firstElementChild.offsetTop,ett=R[0].offsetHeight+1,over=slutt+8-s.clientHeight,n=over<=0?R.length:Math.max(0,R.length-Math.ceil(over/ett));R.forEach((r,i)=>{r.hidden=i>=n});e.hidden=!n;settAlbum();
}
setTimeout(()=>new ResizeObserver(()=>lmyPlass()).observe($('srull')));
/* ---------- Dra en sang bort på en liste ---------- */
// LMYD er det du drar: {S: sangene, x, y: der du tok tak, e: kortet som følger musa, til: raden du er over}.
let LMYD=null,lmyKlikk=false;
const lmySynlig=()=>!!document.querySelector('#nav .lmyl>:not([hidden])');
document.addEventListener('pointerdown',e=>{
  lmyKlikk=false;if(e.button||e.pointerType==='touch'||page!=='musikk'||e.ctrlKey||e.shiftKey||e.metaKey||!lmySynlig())return;const li=e.target.closest?.('.mql>li'),x=li&&lvgRad(li);if(!x||e.target.closest('.lstd,.lstk,.lstx,.bt,.abp,input,label'))return;
  const S=LVG.size&&LVG.has(lstNk(x))?[...LVG.values()]:[x];LMYD={S,x:e.clientX,y:e.clientY,e:null,til:null};
});
// Lenker og bilder har sin egen måte å dras på i nettleseren, og den ville tatt over.
document.addEventListener('dragstart',e=>{if(LMYD)e.preventDefault()});
function lmySlutt(){const d=LMYD;LMYD=null;d?.e?.remove();d?.til?.classList.remove('lmyo');document.body.classList.remove('lmydra');return d}
document.addEventListener('pointermove',e=>{
  const d=LMYD;if(!d)return;if(!d.e){if(Math.hypot(e.clientX-d.x,e.clientY-d.y)<8||e.clientX>=d.x-4)return;const x=d.S[0],s=document.createElement('div');s.className='lmyk';s.innerHTML=`${omsl(x[1],x[2]||x[0])}<b class="el">${d.S.length>1?fl(d.S.length,'song'):esc(x[0]||'Song from Spotify')}</b>`;document.body.append(s);d.e=s;document.body.classList.add('lmydra');getSelection()?.removeAllRanges();settAlbum()}
  d.e.style.transform=`translate(${e.clientX+12}px,${e.clientY+10}px)`;const til=document.elementFromPoint(e.clientX,e.clientY)?.closest?.('#nav .lmyl>[data-l]')||null;if(til!==d.til){d.til?.classList.remove('lmyo');til?.classList.add('lmyo');d.til=til}
});
document.addEventListener('pointerup',()=>{const d=lmySlutt();if(!d?.e)return;lmyKlikk=true;setTimeout(()=>{lmyKlikk=false});const l=d.til&&(store.lister||[]).find(l=>l.id===d.til.dataset.l);if(!l||venterPåFil())return;if(d.S.length>1)lvgPaaVei=d.S;lstTil(l,d.S.map(x=>x.slice()))});
document.addEventListener('pointercancel',lmySlutt);addEventListener('blur',lmySlutt);
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&LMYD?.e){e.preventDefault();e.stopImmediatePropagation();lmySlutt();lmyKlikk=true}},true);
// Slipper du sangen, er det ikke et trykk på raden under.
document.addEventListener('click',e=>{if(lmyKlikk){lmyKlikk=false;e.preventDefault();e.stopImmediatePropagation()}},true);
const LMYDO={lmyapne:id=>{const l=(store.lister||[]).find(l=>l.id===id);if(l)location.hash=lstAdr(l).slice(1)}};
