/* Library: uka di øverst, spillet som er i gang dobbelt så bredt, og hyllene med ett stort bilde. Settes inn foran start.js av build.py. */
// Sju felt, ett per dag, med spillet du brukte mest tid på. Tom når du ikke har spilt på sju dager, og da vises det sist spilte.
function btUka(){
  if(osRegel!=='week')return'';const SK=skjulteNavn(),D=Array.from({length:7},(_,i)=>{const k=6-i,L=rank(group(k,k,'c:Spill')).filter(([n,m])=>m>=1&&!SK.has(likt(n)));return{k,n:L[0]?.[0],m:L[0]?.[1]||0,sum:add(L.map(x=>x[1])),fl:L.length}});if(!D.some(d=>d.n))return'';
  // Dager fra før MAYA begynte å måle, er ikke med. Feltene blir bredere i stedet.
  const start=Object.keys(store.days).sort()[0]||'';while(D.length>1&&!D[0].n&&dagNk(D[0].k)<start)D.shift();const staa=D.length>4&&innerWidth<1800;
  const dag=k=>k?fmt(dayAt(k),{weekday:'short'}):'Today',felt=d=>{
    if(!d.n)return`<div class="hudt"><span><b>${dag(d.k)}</b></span></div>`;const x=medNavn(d.n);VIST.set(x.id,x);
    return`<a href="${sideAdr(sideFor(x))}" data-spill="${esc(x.id)}" style="--t:${spillTone(x)}" data-tip="${esc(visX(x))}	${dur(d.m)}${d.fl>1?`\n${fl(d.fl,'game')}	${dur(d.sum)}`:''}">${osBilde(x,staa)}<span><b>${dag(d.k)}</b><small>${dur(d.m)}</small></span></a>`};
  return`<section class="hs"><div class="hvi hud"><div class="hudr" style="--d:${D.length}" role="group" aria-label="Your week">${D.map(felt).join('')}</div><div class="sgbi">${osRegelKnapp()}</div></div></section>`;
}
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
