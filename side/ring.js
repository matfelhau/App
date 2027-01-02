/* Hvor PC-tiden går, som halv ring. Trykk på en type for å se programmene i den. Settes inn foran app.js av build.py. */
const ringF=c=>c==='Annet'&&!(store.tfarge&&has(store.tfarge,c))?'an':hueC(c); // «Create» og «Other» er like grå ellers
// Største rest: prosentene blir alltid 100 til sammen.
function hundre(L,tot){const pr=L.map(m=>Math.floor(m/tot*100));L.map((m,i)=>[m/tot*100-pr[i],i]).sort((a,b)=>b[0]-a[0]).slice(0,Math.max(0,100-add(pr))).forEach(([,i])=>pr[i]++);return pr}
// D er [{n, m, k: klassen med fargen, f: fargen selv}].
// F er perioden før, i samme rekkefølge som D, og tegnes som en tynn halv ring innenfor.
function halvRing(D,tot,pr,under,F=null){
  const Ft=F?add(F):0;let fs=0;const indre=Ft>=1?F.map((m,i)=>{const p=m/Ft*100,a=fs;fs+=p;return p<.3?'':`<path class="foer ${D[i].k||''}" d="M15.5 50A34.5 34.5 0 0 1 84.5 50" pathLength="100" stroke-dasharray="${Math.max(.4,p-1)} 200" stroke-dashoffset="${-a-.5}"/>`}).join(''):'';
  let s=0;const G=D.length>1?1.2:0,arc=D.map((d,i)=>{const p=d.m/tot*100,a=s;s+=p;return`<path class="${d.k||''}" ${d.f?`style="--c:${d.f}"`:''} d="M7 50A43 43 0 0 1 93 50" pathLength="100" stroke-dasharray="${Math.max(.6,p-G)} 200" stroke-dashoffset="${-a-(p>G?G/2:0)}" ${d.t?`data-rt="${esc(d.t)}"`:''} data-tip="${esc(d.n)}\n${dur(d.m)}\t${pr[i]}%"/>`}).join('');
  return`<div class="rgw hlv"><svg viewBox="0 0 100 54" aria-hidden="true">${arc}${indre}</svg><div><b>${dur(tot)}</b><span class="m">${under}</span></div></div>`;
}
// Alle radene holder av plass til den lengste forskjellen, så timene står rett under hverandre.
const rdT=(m,w)=>{const d=visDiff(m,w);return d?(d>0?'+':'−')+dur(Math.abs(d)):'Same'},ringDiff=(m,w,l)=>`<span class="rdf ${visDiff(m,w)>0?'up':''}" data-l="${l}">${rdT(m,w)}</span>`;
// Endringen i alt, under tiden i hjulet. Hvor mye det var før, står når du peker, og et trykk viser hva som endret den (hvfBoks i stats.js).
const ringMot=(m,w)=>{const p=Math.round((m/w-1)*100);const t=p?`${nf(Math.abs(p))}% ${p>0?'more':'less'} than before`:'The same as before',T=`data-tip="${esc(`${førT(1).replace(/^t/,'T')}\t${dur(w)}`)}"`;return p?`<button class="hvfk rmot" data-do="hvf" data-id="t" aria-haspopup="dialog" aria-expanded="${hvfApen==='t'}" aria-label="${t}" ${T}>${t}</button>`:`<span tabindex="0" ${T}>${t}</span>`};
// Har du trykket på en dag i grafen, viser ringen bare den dagen.
function ringen(){
  const mk=pvMerket(),dag=mk?mk[1]:pcDagK(),e=dag<0?pB():dag,a=mk?mk[0]:dag<0?e+len()-1:dag,sk=dag<0?skift():0,C=pcSlaa(rank(group(a,e,'','c')).filter(x=>x[1]>0)),tot=add(C.map(x=>x[1])),inne=typeInne&&C.find(x=>pcMedl(typeInne).includes(x[0])),når=mk?pvDager(a,e).replace(/^t/,'T'):dag<0?plab():fmt(dayAt(dag),{weekday:'long',day:'numeric',month:'long'}),lukk=dag<0?'':`<button class="bt ikon" data-do="${mk?'pvmerkbort':'pcdagbort'}" aria-label="Show the whole period" title="Show the whole period">${ic('x')}</button>`;
  if(!C.length)return hdr('Where the time goes',når,lukk)+empty(dag<0?pcTomTid()||'Types show up once the app has tracked for a while.':'The PC was not used then.');
  if(inne){const[c,sum]=inne,P=rank(group(a,e,pcTypeF(c),'a')).filter(x=>x[1]>0),V=P.length>8?P.slice(0,7):P,R=P.slice(V.length),D=[...V.map(([n,m])=>({n:vis(n),m,f:spillfarge(n),o:n})),...(R.length?[{n:fl(R.length,'other program'),m:add(R.map(x=>x[1])),k:'an'}]:[])],pr=hundre(D.map(d=>d.m),sum);
    return hdr(esc(pcTypeN(c)),når,`<div class="ctl"><button class="bt" data-do="ringtype" data-id="">${ic('chevron-down')}All types</button>${c==='AI'?`<button class="bt" data-do="aifane" data-id="aitid">More</button>`:''}${lukk}</div>`)+(c==='Annet'&&pcMedl(c).length<2&&!demo?sorVis(P)+pcUteLinje():halvRing(D,sum,pr,`on ${esc(c==='Spill'||c==='Nett'?{Spill:'games',Nett:'the web'}[c]:pcTypeN(c))}`)+D.map((d,i)=>`<div class="rl inn an">${d.o?ico(d.o):`<i></i>`}<b class="el">${esc(d.n)}</b><span>${pcPst?pr[i]+'%':dur(d.m)}</span><span class="m">${pcPst?dur(d.m):pr[i]+'%'}</span></div>`).join('')+pcUteLinje())}
  // Når det begynner og av ti timer gjelder lenger enn en dag, så drar du over dager, vises ringen for dem.
  const V=dag<0?pvRing:'del',knapper=lukk?`<div class="ctl">${lukk}</div>`:'',h=t=>dag<0?`<span class="pvrh">${t}${pvRingKnapp()}</span>`:t;
  if(V==='linje')return hdr(h('When each type starts'),'A usual day, last 8 weeks',knapper)+pvLinje(C);if(V==='ti')return hdr(h('Of ten hours'),'',knapper)+pvTi(C);
  const kl=V==='start'?pvStart().T:null,klT=c=>{const t=kl.get(pcSam?.includes(c)?pcSam[0]:c);return`<span class="m pvkl">${t===undefined?'–':ic('clock')+pdKl(t)}</span>`};
  const pr=hundre(C.map(x=>x[1]),tot),F=sk?C.map(([c])=>span(a+sk,e+sk,pcTypeF(c))):null,W=F&&add(F)>=1,F0=W?add(pcSlaa(rank(group(a+sk,e+sk,'','c'))).map(x=>x[1])):0;
  const rl=W?C.map(([,m],i)=>rdT(m,F[i])).reduce((a,t)=>t.length>a.length?t:a,''):'';
  return hdr(h(kl?'When each type starts':'Where the time goes'),kl?'Usual start, last 8 weeks':dag<0?'':når,knapper)+(W?hvfBoks('t','',tot,F0):'')+halvRing(C.map(([c,m])=>({n:pcTypeN(c),m,k:ringF(c),t:c})),tot,pr,W?ringMot(tot,F0):'on the PC',W?F:null)+C.map(([c,m],i)=>`<button class="rl ${ringF(c)}" data-do="ringtype" data-id="${esc(c)}" data-tip="${esc(`${pcTypeN(c)}\t${pcPst?dur(m):pr[i]+'%'}${W?`\n${førT(1).replace(/^t/,'T')}\t${dur(F[i])}`:''}`)}"><i></i><b class="el">${esc(pcTypeN(c))}</b><span>${pcPst?pr[i]+'%':dur(m)}</span>${kl?klT(c):W?ringDiff(m,F[i],rl):`<span class="m">${pcPst?dur(m):pr[i]+'%'}</span>`}</button>`).join('')+pcUteLinje();
}
