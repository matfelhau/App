/* Hvor PC-tiden går, som halv ring. Trykk på en type for å se programmene i den. Settes inn foran app.js av build.py. */
const ringF=c=>c==='Annet'?'an':hueC(c); // «Create» og «Other» er like grå ellers
// Største rest: prosentene blir alltid 100 til sammen.
function hundre(L,tot){const pr=L.map(m=>Math.floor(m/tot*100));L.map((m,i)=>[m/tot*100-pr[i],i]).sort((a,b)=>b[0]-a[0]).slice(0,Math.max(0,100-add(pr))).forEach(([,i])=>pr[i]++);return pr}
// D er [{n, m, k: klassen med fargen, f: fargen selv}].
function halvRing(D,tot,pr,under){
  let s=0;const G=D.length>1?1.2:0,arc=D.map((d,i)=>{const p=d.m/tot*100,a=s;s+=p;return`<path class="${d.k||''}" ${d.f?`style="--c:${d.f}"`:''} d="M7 50A43 43 0 0 1 93 50" pathLength="100" stroke-dasharray="${Math.max(.6,p-G)} 200" stroke-dashoffset="${-a-(p>G?G/2:0)}" data-tip="${esc(d.n)}\n${dur(d.m)}\t${pr[i]}%"/>`}).join('');
  return`<div class="rgw hlv"><svg viewBox="0 0 100 54" aria-hidden="true">${arc}</svg><div><b>${dur(tot)}</b><span class="m">${under}</span></div></div>`;
}
function ringen(C,tot){
  const e=pB(),N=len(),inne=typeInne&&C.find(x=>x[0]===typeInne);
  if(inne){const[c,sum]=inne,P=rank(group(e+N-1,e,'c:'+c,'a')).filter(x=>x[1]>0),V=P.length>8?P.slice(0,7):P,R=P.slice(V.length),D=[...V.map(([n,m])=>({n:vis(n),m,f:spillfarge(n),o:n})),...(R.length?[{n:fl(R.length,'other program'),m:add(R.map(x=>x[1])),k:'an'}]:[])],pr=hundre(D.map(d=>d.m),sum);
    return hdr(esc(visT(c)),plab(),`<button class="bt" data-do="ringtype" data-id="">${ic('chevron-down')}All types</button>`)+halvRing(D,sum,pr,`on ${esc(c==='Spill'||c==='Nett'?{Spill:'games',Nett:'the web'}[c]:visT(c))}`)+D.map((d,i)=>`<div class="rl inn an">${d.o?ico(d.o):`<i></i>`}<b class="el">${esc(d.n)}</b><span>${dur(d.m)}</span><span class="m">${pr[i]}%</span></div>`).join('')}
  const pr=hundre(C.map(x=>x[1]),tot);
  return hdr('Where the time goes',plab())+halvRing(C.map(([c,m])=>({n:visT(c),m,k:ringF(c)})),tot,pr,'on the PC')+C.map(([c,m],i)=>`<button class="rl ${ringF(c)}" data-do="ringtype" data-id="${esc(c)}"><i></i><b class="el">${esc(visT(c))}</b><span class="is">${rank(group(e+N-1,e,'c:'+c,'a')).filter(x=>x[1]>=1).slice(0,3).map(([n])=>ico(n)).join('')}</span><span>${dur(m)}</span><span class="m">${pr[i]}%</span></button>`).join('');
}
