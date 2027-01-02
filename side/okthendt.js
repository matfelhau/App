/* Det MAYA har lest i opptakene av øktene: dagens oppgaver som ble ferdige, og kampene. Brukes av «What happened» på #kveld/<dag> og av forslagene til merkelapper. Settes inn foran start.js av build.py. */
// Bare det som er lest sikkert, er med. Kamper uten navn på stedet er vanlige kamper underveis og nevnes ikke.
const khlSpill=n=>SVSPILL.test(n)?'sr':gkSpill(n)||likt(navnEkte(n));
// Et klipp og opptaket av økta viser det samme. Da gjelder opptaket av hele økta, for det har bilde fra før og etter.
function khlAlle(N){
  const V=new Map((OQL||[]).filter(oqSkjult()).map(x=>[x.id,x])),U=[],sett=new Set;
  for(const x of V.values())for(const e of Array.isArray(x.e)?x.e:[])if(e.felt==='daglig'&&e.sikker&&e.tak>0&&e.v>=e.tak&&Number.isFinite(e.t))U.push({k:khlSpill(x.n),n:x.n,t:x.s+e.t*1e3,id:x.id,sek:e.t,hva:'dag',navn:LSNAVN.daglig(x.n)+' done',under:`${nf(e.v)} of ${nf(e.tak)}`,merke:'Dailies',lag:''});
  for(const n of N){const k=khlSpill(n);if(sett.has(k)||skjultSpill(n))continue;sett.add(k);
    if(k==='sr')for(const x of svData(n)?.K||[]){if(!V.has(x.id)||!x.modus&&!x.sted)continue;const m=x.modus||x.sted.split(':')[0].trim();U.push({k,n:x.n,t:x.s,id:x.id,sek:x.t,hva:x.modus?'modus':'sted',navn:x.hva,under:[x.sum!==null&&`${nf(x.sum)} points`,x.sekunder>0&&svVar(x.sekunder)].filter(Boolean).join(', '),merke:m,lag:svLag(x)||''})}
    else if(gkSpill(n))for(const x of gkData(n)?.K||[])if(V.has(x.id)&&x.k&&x.k!=='Fight')U.push({k,n,t:x.s,id:x.id,sek:x.t,hva:'sted',navn:x.k,under:x.d?.sek>0?svVar(x.d.sek):'',merke:/genshin/i.test(n)?'Domains':x.k,lag:x.lag.length?`<span class="svlag">${x.lag.map(y=>`<span role="img" aria-label="${esc(y.navn)}">${gkBilde(y,SVLITEN)}</span>`).join('')}</span>`:''})}
  const rang=h=>V.get(h.id)?.type==='okt'?0:1,ut=[],S=new Map;
  for(const h of U.sort((a,b)=>rang(a)-rang(b)||a.t-b.t)){const q=h.k+'|'+h.navn,L=S.get(q)||S.set(q,[]).get(q);
    // Dagens oppgaver blir ferdige én gang. Senere avlesninger samme dag sier bare det samme om igjen.
    if(L.some(o=>h.hva==='dag'?khlDag(o,h):o.id!==h.id&&Math.abs(o.t-h.t)<6e4)){if(h.hva==='dag'){const i=L.findIndex(o=>khlDag(o,h));if(h.t<L[i].t){ut[ut.indexOf(L[i])]=h;L[i]=h}}continue}L.push(h);ut.push(h)}
  return ut.sort((a,b)=>a.t-b.t);
}
// Spilldagen skifter klokka 04, ikke ved midnatt.
const khlDag=(a,b)=>key(a.t-144e5)===key(b.t-144e5);
const khlInne=(h,x)=>h.k===khlSpill(x.n)&&h.t>=x.s-6e4&&h.t<=x.e+6e4;
const khlHer=S=>{const a=Math.min(...S.map(x=>x.s)),b=Math.max(...S.map(x=>x.e));return khlAlle([...new Set(S.map(x=>x.n))]).filter(h=>h.t>=a-6e4&&h.t<=b+6e4&&S.some(x=>khlInne(h,x)))};
/* ---------- «What happened» ---------- */
// Over navnet på spillet og lengden er streken kort, så teksten kan leses.
const khlStreker=(S,p,w)=>khlHer(S).map(h=>{const x=S.find(x=>khlInne(h,x)),a=(p(h.t)-p(x.s))/100*w,b=(p(x.e)-p(h.t))/100*w,br=a+b;return`<em class="khls${br>70&&a<50+vis(x.n).length*8||br>165&&b<85?' kort':''}" style="left:${Math.max(0,Math.min(100,p(h.t))).toFixed(2)}%"></em>`}).join('');
function khlDel(S){
  const H=khlHer(S),flere=new Set(S.map(x=>x.n)).size>1;if(!H.length)return'';
  return`<section>${hdr('What happened')}<ol class="khl">${H.map(h=>{const b=OQB.get(h.id),d=`data-do="oqfra" data-id="${esc(h.id)}|${Math.round(h.sek*10)/10||0}"`;
    return`<li><time>${klok(h.t)}</time><button class="oqb" ${d} data-oq="${esc(h.id)}" tabindex="-1" aria-hidden="true">${b?`<img src="${b}" alt="">`:`<i>${ic('video')}</i>`}${ic('play')}</button><div><b>${esc(h.navn)}</b><span class="m">${[flere?esc(vis(h.n)):'',h.under].filter(Boolean).join(', ')}</span></div>${h.lag}<button class="bt" ${d} aria-label="Watch ${esc(h.navn)} from ${klok(h.t)}">Watch</button></li>`}).join('')}</ol></section>`;
}
