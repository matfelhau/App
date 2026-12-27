/* Stor tavle: League eller Fantasy på hele skjermen MAYA står på. Åpnes bare når du trykker, og Escape lukker. Settes inn foran start.js av build.py. */
let tvVis='',tvTid=0;const tvNavn={league:'League',fantasy:'Fantasy'};
function tvRader(){
  const nå=playing()?.n||aapentSpill()?.n;
  if(tvVis==='league'){
    const l=liga();if(!l||l.lag.length<3)return{T:[],under:'Starts when you have three games',nå};const h=lHva(l),V=LHVA[h][4],D=dagerVunnet(l.lag,l.uke),T=stilling(l,l.uke,h).map(x=>({n:x.n,v:x.min>=1?x.val:0,t:x.min>=1?V(x.val):'No time yet',r:D.get(x.n)||0,live:h==='tid'&&nå===x.n&&x.min>=1})),S=T.filter(x=>x.v),d=S.length>1&&S[0].v>S[1].v?`${esc(vis(T[0].n))} leads by ${V(T[0].v-T[1].v)}`:S.length?S.length>1?'Level at the top':`${esc(vis(T[0].n))} leads`:'Nobody has played yet',s=l.hist.at(-1);
    return{T,under:`Week ${week(from(l.uke))}. ${d}`,ord:'day',bunn:s?.m?`Week ${week(from(s.u))} was won by ${esc(vis(s.m))}`:'',nå};
  }
  const A=bibliotek(),f=fantasy(A);if(!f.lag.length)return{T:[],under:'Pick five games to start',nå};const P=fPer(A,f.lag,f.uke),h=fMotUke(f),d=h?add(P)-fSammeTid(A,h):0;
  return{T:f.lag.map((n,i)=>({n,v:P[i],t:(m=>m?dur(m):'Not played yet')(fMin(A,n,f.uke)),r:P[i],k:!i})).sort((a,b)=>b.v-a.v),under:`Week ${week(from(f.uke))}. ${fl(add(P),'point')}`,ord:'point',bunn:h?d?`${fl(Math.abs(d),'point')} ${d>0?'ahead of':'behind'} week ${week(from(h.u))} at this time`:`Level with week ${week(from(h.u))} at this time`:'',nå};
}
function tvTegn(){
  const b=$('tavle');if(!b)return;const{T,under,ord,bunn='',nå}=tvRader(),topp=Math.max(1,...T.map(x=>x.v)),A=document.activeElement?.closest?.('#tavle')&&document.activeElement.dataset;
  const html=`<header><div><h1 id="tvh">${tvNavn[tvVis]}</h1><p>${under}</p></div><div class="ss" role="group" aria-label="Show">${Object.entries(tvNavn).map(([k,t])=>`<button data-do="tavle" data-id="${k}" aria-pressed="${k===tvVis}">${t}</button>`).join('')}</div><button class="bt" data-do="tvlukk">${ic('minimize')}Close</button></header><ol>${T.map((x,i)=>`<li style="--k:${spillfarge(x.n)};--w:${x.v>0?Math.max(30,x.v/topp*84):30}%" class="${x.v>0?'':'null'}"><div class="tvb">${x.v>0?lgBilde({app:false},x.n):''}</div><em>${i+1}</em>${lgIko(x.n)}<div><span class="el">${esc(vis(x.n))}${x.k?' <i class="f2x">2x</i>':''}</span><b>${x.t}${x.live?` <small id="tvs">${tvSek(x.n)}</small>`:''}</b></div><p><b>${nf(x.r)}</b><span>${ord==='day'?x.r===1?'day won':'days won':x.r===1?'point':'points'}</span></p></li>`).join('')}</ol><footer><span>${nå?`<i></i>Playing ${esc(vis(nå))} now`:''}</span><span>${bunn}</span></footer>`;tvLive=T.find(x=>x.live)?.n||'';if(html===tvHtml&&b.firstChild)return;tvHtml=html;b.innerHTML=html;
  if(A)b.querySelector(`[data-do="${A.do}"]${A.id?`[data-id="${A.id}"]`:''}`)?.focus();
}
// Sekundene i minuttet spillet er inne i nå.
const tvSek=n=>{const m=add(Array.from({length:1-until(mandag(Date.now()))},(_,i)=>mins(i,'a:'+n)))*60,e=teller('a:'+n)?livSek('a:'+n)-mins(0,'a:'+n)*60:0;return`${Math.floor(m+Math.max(0,e)+1e-4)%60} s`};
let tvLive='',tvHtml='',tvSlag=0;const tvTikk=()=>{if(++tvSlag%10===0)tvTegn();else if(tvLive&&$('tvs'))$('tvs').textContent=tvSek(tvLive)};
function tvLukk(){const b=$('tavle');if(!b)return;clearInterval(tvTid);tvTid=0;const f=tvVis;tvVis='';if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});b.close?.();b.remove();document.querySelector(`#main [data-do=tavle][data-id=${f}]`)?.focus()}
const TVDO={tavle:k=>{if(!tvNavn[k])return;tvVis=k;let b=$('tavle');if(!b){b=document.createElement('dialog');b.id='tavle';b.setAttribute('aria-labelledby','tvh');document.body.append(b);b.addEventListener('cancel',e=>{e.preventDefault();tvLukk()});b.showModal();
  // Vinduet må legges øverst på nytt når hele siden er blitt stor.
  document.documentElement.requestFullscreen?.().then(()=>{const b=$('tavle');if(!b)document.exitFullscreen().catch(()=>{});else{b.close();b.showModal()}}).catch(()=>{});
  // Går bare mens tavla er åpen.
  tvTid=setInterval(tvTikk,1e3)}tvTegn()},tvlukk:tvLukk};
document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement)tvLukk()});
