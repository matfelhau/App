/* League: Rating. Tall som i sjakk, regnet fra første dag hver gang. Ingenting lagres. Settes inn foran start.js av build.py. */
// lgValgtRt er spillet som er åpent. Alle begynner på tusen den dagen de blir spilt første gang.
let lgValgtRt='',lgRtAlle=false;
const RTK=8,RTAKTIV=28,RTDAGER=7;
// Hver dag møter alle hverandre, og den med flest minutter vinner. Et spill som ikke er spilt på fire uker, står over til det er tilbake. Logg er kampene til ett spill.
function lgRating(app,logg=''){
  const ok=lgOk(app),n0=age();if(n0<0)return null;const R=new Map,K=[],L=[];
  for(let d=n0;d>=0;d--){
    const k=key(dayAt(d)),A=store.days[k]?.a||{};K.push(k);for(const n in A)if(A[n]>=1&&ok(n)){const r=R.get(n);if(r)r.sist=d;else R.set(n,{n,v:1000,sist:d,fra:K.length-1,D:[],topp:1000,toppK:k})}
    const G=[...R.values()].filter(r=>r.sist-d<RTAKTIV),m=G.map(r=>Math.floor((A[r.n]||0)+1e-6)),e=G.map(()=>0);
    for(let i=0;i<G.length;i++)for(let j=i+1;j<G.length;j++){if(!m[i]&&!m[j])continue;const s=m[i]===m[j]?.5:m[i]>m[j]?1:0,p=RTK*(s-1/(1+10**((G[j].v-G[i].v)/400)));e[i]+=p;e[j]-=p;if(logg&&(G[i].n===logg||G[j].n===logg)){const a=G[i].n===logg;L.push({k,mot:a?G[j].n:G[i].n,p:a?p:-p,m:a?m[i]:m[j],mm:a?m[j]:m[i]})}}
    G.forEach((r,i)=>{r.v+=e[i];if(r.v>r.topp){r.topp=r.v;r.toppK=k}});for(const r of R.values())r.D[K.length-1]=r.v;
  }
  return{K,L,T:[...R.values()].filter(r=>r.sist<RTAKTIV).sort((a,b)=>b.v-a.v||a.n.localeCompare(b.n,'en'))};
}
const rtFoer=(r,i)=>i>=r.fra&&r.D[i]!==undefined?r.D[i]:1000,rtPluss=v=>{const x=Math.round(v);return`<span class="${x>0?'opp':x<0?'ned':'m'}">${x>0?'+':x<0?'−':''}${Math.abs(x)}</span>`},rtDato=k=>k===key(Date.now())?'Today':fmt(from(k),{day:'numeric',month:'short',...(k.startsWith(iAar())?{}:{year:'numeric'})});
// Aksen begynner på nærmeste hundre under det laveste, så kurvene fyller feltet.
function rtGraf(S,K,o={}){
  const steg=K.length>70?7:1,I=[];for(let i=K.length-1;i>=0;i-=steg)I.unshift(i);const V=S.map(r=>I.map(i=>i<r.fra?null:r.D[i])),lo=Math.floor(Math.min(...V.flat().filter(v=>v!==null))/50)*50,F=ulikeFarger(S.map(r=>r.n));
  return linjer(S.map((r,j)=>({n:r.n,f:F[j],D:V[j].map(v=>v===null?null:v-lo)})),I.map(i=>({l:rtDato(K[i]),full:rtDato(K[i])})),{tid:false,vis:v=>nf(Math.round(v+lo)),aks:v=>nf(v+lo),tom:'Not in yet',ord:'Rating',rett:true,...o});
}
function lgRatingVis(app){
  const x=lgRating(app,lgValgtRt),klar=n=>`Ready on ${fmt(from(n),{weekday:'long',day:'numeric',month:'long'}).replace(',','')}`,d0=key(dayAt(Math.max(0,age())));
  if(!x||x.K.length<RTDAGER||x.T.length<2)return`<section>${tomSide('trophy','No ratings yet',x&&x.K.length>=RTDAGER?`It needs two ${app?'programs':'games'} from the last four weeks.`:klar(pluss(d0,RTDAGER-1)))}</section>`;
  const v=x.T.find(r=>r.n===lgValgtRt);if(v)return lgRtSpill(v,x,app);lgValgtRt='';
  const i=x.K.length-1,man=x.K.indexOf(mandag(Date.now()))-1,A=store.days[x.K[i]]?.a||{},V=lgRtAlle?x.T:x.T.slice(0,8),slo=r=>{const m=Math.floor(A[r.n]||0);return m?x.T.filter(q=>q!==r&&Math.floor(A[q.n]||0)<m):[]};
  return`<section class="uu">${hdr('Rating','')}${rtGraf(x.T.slice(0,6),x.K,{ende:true})}</section><section class="lt tb">${x.T.length>8?`<div class="t"><span></span><button class="lnk" data-do="lgrtalle">${lgRtAlle?'Show fewer':`Show all ${x.T.length}`}</button></div>`:''}<div class="scroll"><table class="lrt"><thead><tr><th>${app?'Program':'Game'}</th><th>Rating</th><th>This week</th><th>Highest</th><th>Beat today</th></tr></thead><tbody>${V.map((r,j)=>{const b=slo(r);return`<tr><td><button class="n" data-do="lgrt" data-id="${esc(r.n)}" title="See the rating of ${esc(vis(r.n))}"><em>${j+1}</em>${ico(r.n)}<b class="el">${esc(vis(r.n))}</b></button></td><td><b>${nf(Math.round(r.v))}</b></td><td>${rtPluss(r.v-rtFoer(r,man))}</td><td>${nf(Math.round(r.topp))} <span class="m">${rtDato(r.toppK)}</span></td><td>${b.length?`<span class="sg" title="${esc(b.map(q=>vis(q.n)).join(', '))}">${b.slice(0,5).map(q=>ico(q.n)).join('')}</span>${b.length>5?` <span class="m">+${b.length-5}</span>`:''}`:'<span class="m">–</span>'}</td></tr>`}).join('')}</tbody></table></div></section>`;
}
function lgRtSpill(r,x,app){
  const n=x.K.length,fra=Math.max(r.fra,n-60),K=x.K.slice(fra),S={...r,fra:0,D:r.D.slice(fra)},M=new Map;for(const q of x.L)M.set(q.mot,(M.get(q.mot)||0)+q.p);const sum=[...M].filter(q=>Math.abs(q[1])>=.5).sort((a,b)=>b[1]-a[1]),siste=x.L.slice(-7).reverse(),nr=x.T.indexOf(r)+1;
  return`<section class="lrh"><button class="bt" data-do="lgrt" data-id="">${ic('arrow-left')}All ratings</button><div class="lgq5" style="--k:${spillfarge(r.n)}">${lgBilde({app},r.n)}<div><span>Number ${nr} of ${x.T.length}</span><h2>${esc(vis(r.n))}</h2><p><b>${nf(Math.round(r.v))}</b></p></div><p><b>${nf(Math.round(r.topp))}</b>Highest, ${rtDato(r.toppK)}</p></div></section><div class="r"><section class="uu">${hdr(K.length>=60?'Last 60 days':'Since the first day','')}${K.length>1?rtGraf([S],K,{flate:true}):empty('The line starts tomorrow.')}${sum.length?`<h3 class="lku">Points won and lost</h3><div class="lrp">${sum.slice(0,8).map(([g,p])=>`<div>${ico(g)}<span class="el">${p>0?'Won from':'Lost to'} ${esc(vis(g))}</span><b>${rtPluss(p)}</b></div>`).join('')}</div>`:''}</section><section>${hdr('Latest matches','')}${siste.map(q=>`<div class="hl">${ico(q.mot)}<div><b class="el">${q.m===q.mm?'Even with':q.m>q.mm?'Beat':'Lost to'} ${esc(vis(q.mot))}</b><span class="m">${rtDato(q.k)}, ${dur(q.m)} to ${dur(q.mm)}</span></div><b>${rtPluss(q.p)}</b></div>`).join('')||empty('No matches yet.')}</section></div>`;
}
const LGRDO={lgrt:n=>{lgValgtRt=n;draw();$('main').scrollTop=0},lgrtalle:()=>{lgRtAlle=!lgRtAlle;draw()}};
