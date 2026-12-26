/* Hvor PC-tiden går, som ring med ikonene til programmene. Settes inn foran app.js av build.py. */
const ringF=c=>c==='Annet'?'an':hueC(c); // «Create» og «Other» er like grå ellers
function ringen(C,tot,N){
  // Største rest: prosentene blir alltid 100 til sammen.
  const pr=C.map(([,m])=>Math.floor(m/tot*100));C.map(([,m],i)=>[m/tot*100-pr[i],i]).sort((a,b)=>b[0]-a[0]).slice(0,Math.max(0,100-add(pr))).forEach(([,i])=>pr[i]++);
  let s=0;const G=C.length>1?.9:0,arc=C.map(([n,m],i)=>{const p=m/tot*100,a=s;s+=p;return`<circle class="${ringF(n)}" cx="50" cy="50" r="43" pathLength="100" stroke-dasharray="${Math.max(.4,p-G)} 100" stroke-dashoffset="${-a-G/2}" data-tip="${esc(visT(n))}\n${dur(m)}\t${pr[i]}%"/>`}).join('');
  const rows=C.map(([n,m],i)=>`<div class="rl ${ringF(n)}"><i></i><b class="el">${esc(visT(n))}</b><div class="is">${rank(group(N-1,0,'c:'+n,'a')).slice(0,3).map(([a])=>ico(a)).join('')}</div><span>${dur(m)}</span><span class="m">${pr[i]}%</span></div>`).join('');
  return hdr('Where the time goes',plab())+`<div class="rgw"><svg viewBox="0 0 100 100" aria-hidden="true">${arc}</svg><div><b>${dur(tot)}</b><span class="m">on the PC</span></div></div>${rows}`;
}
