/* Hovedgrafen for perioden som er valgt, med perioden før som grå flate bak. Settes inn foran app.js av build.py. */
const kanMot=()=>prev()&&per<=30;
function motGraf(f,title,velg){
  // 30 dager gir en urolig strek, så der er hvert punkt tre dager.
  const n=per,g=n>7?3:1,B=Array.from({length:n/g},(_,i)=>{const b=n-(i+1)*g,a=b+g-1,d=dayAt(b),D=(x,o)=>fmt(dayAt(x),o),r=(p,q)=>g>1?`${D(p,SH)}–${q?D(q,SH):'today'}`:q?D(q,{weekday:'long',day:'numeric',month:'long'}):'Today';return{m:span(a,b,f),w:span(a+n,b+n,f),l:g>1?b?fmt(d,SH):'Today':b?WD[(d.getDay()+6)%7]:'Today',full:r(a,b),ff:g>1?`${D(a+n,SH)}–${D(b+n,SH)}`:D(b+n,{weekday:'short',day:'numeric',month:'short'})}}),N=B.length;
  const now=add(B.map(b=>b.m)),was=add(B.map(b=>b.w)),D=now-was,top=Math.max(20,...B.map(b=>Math.max(b.m,b.w))),st=[10,20,30,60,120,180,300,600,1200].find(s=>top/s<=3.4)||3000,Y=Math.ceil(top*1.06/st)*st,x=i=>i/(N-1)*100,y=m=>100-m/Y*100,P=B.map((b,i)=>[x(i),y(b.m)]),Q=B.map((b,i)=>[x(i),y(b.w)]),ev=g>1?2:1,bi=B.reduce((a,b,i)=>b.m>=B[a].m?i:a,0),b0=B[bi];
  return hdr(title,Math.abs(D)<1?`The same as the ${n} days before`:`${dur(Math.abs(D))} ${D<0?'less':'more'} so far than the ${n} days before`,velg)+
  `<div class="lg2"><span><i></i>${plab()} <b>${dur(now)}</b></span><span class="f"><i></i>${n} days before <b>${dur(was)}</b></span></div>
  <div id="plot">${Array.from({length:Math.round(Y/st)+1},(_,i)=>`<div class="gl" style="bottom:${i*st/Y*100}%"><em>${Y<=60?i*st+' min':nf(i*st/60,1)+' h'}</em></div>`).join('')}
  <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="fade" x1="0" y1="0" x2="0" y2="1"><stop stop-color="var(--acc)" stop-opacity=".22"/><stop offset="1" stop-color="var(--acc)" stop-opacity="0"/></linearGradient></defs><path class="fr" d="${curve(Q)}L100 100L0 100Z"/><path d="${curve(P)}L100 100L0 100Z" fill="url(#fade)"/><path class="c" d="${curve(P)}"/></svg>
  ${b0.m>=1?`<i class="pk" style="left:${x(bi)}%;top:${y(b0.m)}%"></i><span class="tp ${bi===N-1?'h':bi?'':'v'}" style="left:${x(bi)}%;top:${y(b0.m)}%">${dur(b0.m)}</span>`:''}
  ${B.map((b,i)=>`<div class="col" tabindex="0" role="img" style="left:${x(i)}%;width:${100/(N-1)}%" data-tip="${esc(`${b.full}\n${f?'Played':'Used'}\t${dur(b.m)}\n${b.ff}\t${dur(b.w)}`)}"><u style="top:${y(b.m)}%"></u>${(N-1-i)%ev?'':`<s>${b.l}</s>`}</div>`).join('')}</div>`;
}
