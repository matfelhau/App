/* Hovedgrafen for perioden som er valgt, med perioden før eller de samme dagene i fjor som grå flate bak. Settes inn foran app.js av build.py. */
const iFjor=()=>skift()>0&&kanFjor()&&(motV==='a'||!prev());
const førT=(uke='')=>{const n=len();return iFjor()?`the same ${n===7?'week':n===1?'day':'days'} last year`:n===1?'the day before':uke&&n===7?'the week before':`the ${n} days before`};
// Spillene i tiden du peker på, med ikon. Linjer som begynner med \u0001, får ikonet foran.
const tipSpill=(a,b,f)=>{if(!/Spill/.test(f))return'';const L=rank(group(a,b,f,'a')).filter(x=>x[1]>=1),R=L.slice(5);return L.slice(0,5).map(([n,m])=>`\n\u0001${n}\t${dur(m)}`).join('')+(R.length?`\n${R.length} more\t${dur(add(R.map(x=>x[1])))}`:'')};
// Den siste biten av kurven er i dag, og den er ikke ferdig. Den tegnes lysere, med et punkt som lever og tiden som teller.
const toBiter=(d,lys)=>{const i=d.lastIndexOf('C');if(!lys||i<0)return`<path class="c" d="${d}"/>`;const q=d.slice(0,i),s=q.match(/([\d.e-]+) ([\d.e-]+)$/);return`<path class="c" d="${q}"/><path class="c lys" d="M${s[1]} ${s[2]}${d.slice(i)}"/>`};
const livPunkt=(x,y,f)=>`<i class="lvp" style="left:${x}%;top:${y}%;animation-delay:-${Date.now()%2000}ms"></i><span class="tp h lvl" style="left:${x}%;top:${y}%">${livTekst(f)}</span>`;
function motGraf(f,title,velg){
  // Lange perioder gir en urolig strek, så der er hvert punkt flere dager. Går det ikke opp, får det første punktet resten, og tegnes i samme tempo som de andre.
  const n=len(),e=pB(),sk=skift(),g=n<=10?1:Math.max(2,Math.round(n/10)),N=Math.floor(n/g),fjor=iFjor(),iår=new Date().getFullYear(),D=(k,o)=>{const d=dayAt(k);return fmt(d,d.getFullYear()===iår?o:{...o,year:'numeric'})};
  const B=Array.from({length:N},(_,i)=>{const b=e+(N-1-i)*g,a=i?b+g-1:e+n-1,q=g/(a-b+1),r=(p,q)=>p===q?q?D(q,{weekday:'long',day:'numeric',month:'long'}):'Today':`${D(p,SH)}–${q?D(q,SH):'today'}`,m=!b&&a===b?iDag(f):span(a,b,f),w=span(a+sk,b+sk,f);
    return{a,b,m,w,v:m*q,u:w*q,l:!b?'Today':n>7?fmt(dayAt(a),SH):WD[(dayAt(b).getDay()+6)%7],full:r(a,b),ff:a===b?D(b+sk,{weekday:'short',day:'numeric',month:'short'}):`${D(a+sk,SH)}–${D(b+sk,SH)}`}});
  GRAF=B;const now=add(B.map(b=>b.m)),was=add(B.map(b=>b.w)),d=now-was,top=Math.max(20,...B.map(b=>Math.max(b.v,b.u))),st=[10,20,30,60,120,180,300,600,1200].find(s=>top/s<=3.4)||3000,Y=Math.ceil(top*1.06/st)*st,x=i=>i/(N-1)*100,y=m=>100-m/Y*100,P=B.map((b,i)=>[x(i),y(b.v)]),Q=B.map((b,i)=>[x(i),y(b.u)]),ev=N>7?2:1,bi=B.reduce((a,b,i)=>b.v>=B[a].v?i:a,0),b0=B[bi],liv=!e&&g===1&&teller(f),z=B[N-1],topp=b0.m>=1&&!(liv&&(bi===N-1||bi===N-2&&Math.abs(y(b0.v)-y(z.v))<14));
  return hdr(title,Math.abs(d)<1?`The same as ${førT()}`:`${dur(Math.abs(d))} ${d<0?'less':'more'}${e?'':' so far'} than ${førT()}`,velg)+
  `<div class="lg2"><span><i></i>${plab()} <b>${dur(now)}</b></span><span class="f"><i></i>${fjor?`Same ${n===7?'week':n===1?'day':'days'} ${dayAt(e+sk).getFullYear()}`:`${n} days before`} <b>${dur(was)}</b></span>${prev()&&kanFjor()?sel('motv',motV,[['f','With period before'],['a','With last year']],'Compare with'):''}</div>
  <div id="plot">${Array.from({length:Math.round(Y/st)+1},(_,i)=>`<div class="gl" style="bottom:${i*st/Y*100}%"><em>${Y<=60?i*st+' min':nf(i*st/60,1)+' h'}</em></div>`).join('')}
  <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="fade" x1="0" y1="0" x2="0" y2="1"><stop stop-color="var(--acc)" stop-opacity=".22"/><stop offset="1" stop-color="var(--acc)" stop-opacity="0"/></linearGradient></defs><path class="fr" d="${curve(Q)}L100 100L0 100Z"/><path d="${curve(P)}L100 100L0 100Z" fill="url(#fade)"/>${toBiter(curve(P),liv)}</svg>
  ${topp?`<i class="pk" style="left:${x(bi)}%;top:${y(b0.v)}%"></i><span class="tp ${bi===N-1?'h':bi?'':'v'}" style="left:${x(bi)}%;top:${y(b0.v)}%">${dur(b0.m)}</span>`:''}${liv?livPunkt(100,y(z.v),f):''}
  ${B.map((b,i)=>`<div class="col" tabindex="0" role="img" style="left:${x(i)}%;width:${100/(N-1)}%" data-tip="${esc(`${b.full}\t${dur(b.m)}${tipSpill(b.a,b.b,f)}\n${b.ff}\t${dur(b.w)}`)}"><u style="top:${y(b.v)}%"></u>${(N-1-i)%ev?'':`<s>${b.l}</s>`}</div>`).join('')}</div>`;
}
