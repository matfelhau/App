/* Library: uka di øverst, spillet som er i gang dobbelt så bredt, og hyllene med ett stort bilde. Settes inn foran start.js av build.py. */
/* Spillet som er i gang. Omslaget blir bredt når spillet starter og smalt når det slutter, men aldri mens du ruller eller drar. */
let osLiN='',osLiT=0,osLiV=0;document.addEventListener('scroll',()=>osLiT=performance.now(),true);
function osLiFinn(){
  const vil=playing()?.n||'';if(vil!==osLiN){if(performance.now()-osLiT<700&&osLiT||festDrar){clearTimeout(osLiV);osLiV=setTimeout(soft,800)}else osLiN=vil}return osLiN;
}
const osLive=x=>!!osLiN&&x.m===osLiN;
function osLiTekst(x){
  if(!spillVises(x))return'';const m=nowMin(),i=mins(0,'a:'+x.m);
  return`<span class="osli" role="status"><b>${dur(m)}<i></i></b><small>since ${fmt(Date.now()-m*6e4,{hour:"2-digit",minute:"2-digit"})}${i-m>=1?`, ${dur(i)} today`:''}</small></span>`;
}
/* Hyllene som bilder. h.b er spillet du har valgt bildet fra, ellers brukes det du har spilt mest. */
const hfBilde=(h,L)=>L.find(x=>h.b&&navnene(x).includes(h.b))||[...L].sort((a,b)=>!!spillBilde(b)-!!spillBilde(a)||b.min-a.min)[0];
function hfRad(A){
  return`<div class="hfr">${hyller().map(h=>{const L=A.filter(x=>hyPaa(h,x)),x=hfBilde(h,L),t=add(L.map(x=>x.min));if(x)VIST.set(x.id,x);
    return`<div class="hff" data-hylle="${h.id}"><a href="${hsAdr(h)}"${x?` style="--t:${spillTone(x)}"`:''}>${x?osBilde(x,false):`<span class="bi">${ic('layers')}</span>`}<b class="el">${esc(h.n)}</b><span class="m el">${t>=60?heleTimer(t)+', ':''}${fl(L.length,'game')}</span></a>${L.length>1?`<button class="bt gl2 ikon" data-do="hfvelg" data-id="${h.id}" aria-haspopup="menu" aria-label="Change the picture of ${esc(h.n)}" title="Change picture">${ic('image')}</button>`:''}</div>`}).join('')}</div>`;
}
const HFDO={hfvelg:id=>{
  const h=hyller().find(h=>h.id===id),r=document.querySelector(`[data-do=hfvelg][data-id="${CSS.escape(id)}"]`)?.getBoundingClientRect();if(!h||!r)return;const L=hsSpill(h),nå=hfBilde(h,L);
  meny(['Picture from',...L.slice(0,14).map(x=>['',x.n,()=>{if(!venterPåFil())hyLagre(hyller().map(g=>g.id===id?{...g,b:fastNavn(x)}:g))},{valgt:x.id===nå?.id}])],r.right-230,r.bottom+6)}};
