/* Hovedgrafen for perioden som er valgt, med perioden før eller de samme dagene i fjor som grå flate bak. Settes inn foran app.js av build.py. */
// Kan en periode som fortsatt går, sammenlignes med den før? n er dagene fra den første til og med i dag. Ja fra den åttende dagen, altså når den har vart i sju hele. Før det måles en halv dag eller to mot hele dager.
// Gjelder året, måneden og siden det siste kortet, og Music (msForrige). «This week» er unntatt, den måles mot de samme ukedagene. «Today» er som før.
const MOTDAGER=7,mNok=n=>n>MOTDAGER;
const iFjor=()=>skift()>0&&kanFjor()&&(motV==='a'||!ukeSkift()&&!prev());
const førT=(uke='')=>{const n=len();return iFjor()?`the same ${n===7?'week':n===1?'day':'days'} last year`:ukeSkift()?n===7?'the week before':'the same days the week before':n===1?'the day before':uke&&n===7?'the week before':`the ${n} days before`};
// Spillene i tiden du peker på, med ikon. Linjer som begynner med \u0001, får ikonet foran.
const tipSpill=(a,b,f)=>{if(!f&&page==='pc-tid')return pcTips(a,b);
  if(!/Spill/.test(f))return'';
  return tipListe(rank(group(a,b,f,'a')))};
// Den siste biten av kurven er i dag, og den er ikke ferdig. Den tegnes lysere, med et punkt som lever og tiden som teller.
const toBiter=(d,lys)=>{const i=d.lastIndexOf('C');if(!lys||i<0)return`<path class="c" d="${d}"/>`;const q=d.slice(0,i),s=q.match(/([\d.e-]+) ([\d.e-]+)$/);return`<path class="c" d="${q}"/><path class="c ${lys==='stip'?'dgst':'lys'}" d="M${s[1]} ${s[2]}${d.slice(i)}"/>`};
const livPunkt=(x,y,f)=>`<i class="lvp" style="left:${x}%;top:${y}%;animation-delay:-${Date.now()%2000}ms"></i><span class="tp h lvl" style="left:${x}%;top:${y}%">${livTekst(f)}</span>`;
function motGraf(f,title,velg){
  // Lange perioder gir en urolig strek, så der er hvert punkt flere dager. Går det ikke opp, får det første punktet resten, og tegnes i samme tempo som de andre.
  const n=len(),e=pB(),sk=skift(),g=n<=10?1:Math.max(2,Math.round(n/10)),N=Math.floor(n/g),fjor=iFjor(),iår=new Date().getFullYear(),D=(k,o)=>{const d=dayAt(k);return fmt(d,d.getFullYear()===iår?o:{...o,year:'numeric'})};
  const B=Array.from({length:N},(_,i)=>{const b=e+(N-1-i)*g,a=i?b+g-1:e+n-1,q=g/(a-b+1),r=(p,q)=>p===q?q?D(q,{weekday:'long',day:'numeric',month:'long'}):'Today':`${D(p,SH)}–${q?D(q,SH):'today'}`,m=!b&&a===b?iDagSum(f):span(a,b,f),w=span(a+sk,b+sk,f);
    return{a,b,m,w,v:m*q,u:w*q,l:!b?'Today':n>7?fmt(dayAt(a),SH):WD[(dayAt(b).getDay()+6)%7],full:r(a,b),ff:a===b?D(b+sk,{weekday:'short',day:'numeric',month:'short'}):`${D(a+sk,SH)}–${D(b+sk,SH)}`}});
  GRAF=B;const Dp=Object.assign(grafPlan(B,f,b=>b.v,g),{jevn:true}),G=Dp.G,to=G.o&&tsAntall(B,f);if(teller(f)&&!e&&g===1)B[N-1].liv=f;const now=add(B.map(b=>b.m)),was=add(B.map(b=>b.w)),d=visDiff(now,was),top=Math.max(20,Dp.van||0,Dp.topp4||0,...B.map(b=>Math.max(b.v,G.f?b.u:0))),st=[10,20,30,60,120,180,300,600,1200].find(s=>top/s<=3.4)||3000,Y=Math.ceil(top*1.06/st)*st,x=Dp.x,xs=i=>x(i)+(Dp.s&&G.f?Dp.br*.18:0),y=m=>100-m/Y*100,P=B.map((b,i)=>[x(i),y(b.v)]),hp=hoppPaa(B,Dp,P,f),Q=B.map((b,i)=>[x(i),y(b.u)]),ev=N>7?2:1,bi=B.reduce((a,b,i)=>b.v>=B[a].v?i:a,0),b0=B[bi],liv=!e&&g===1&&teller(f),z=B[N-1],topp=pcDagK()<0&&G.b&&!G.t&&b0.m>=1&&!(liv&&(bi===N-1||bi===N-2&&Math.abs(y(b0.v)-y(z.v))<14));
  if(G.v==='l')return hdr(title,overVanlig(B,Dp)||`Per ${g===1?'day':g+' days'}, ${plabI()}`,velg)+grafListe(B,G.f?b=>b.w:null,[plab(),fjor?'Last year':ukeSkift()?'Week before':`${n} days before`])+zoomStripe(f);
  return hdr(title,overVanlig(B,Dp)||(!G.f?`Per ${g===1?'day':g+' days'}, ${plabI()}`:Math.abs(d)<1?`The same as ${førT()}`:`${dur(Math.abs(d))} ${d<0?'less':'more'} than ${førT()}`),velg)+
  `<div class="lg2"><span><i></i>${plab()} <b>${dur(now)}</b></span>${!G.f?'':førKnapp(was)}${tsForkl(B,Dp,f)}</div>${gtLinje(B,Dp)}
  ${gtFire(B,Dp)||`<div id="plot" class="${gtKlasse(B,Dp)}">${Array.from({length:Math.round(Y/st)+1},(_,i)=>`<div class="gl" style="bottom:${i*st/Y*100}%"><em>${akseTid(i*st)||(Y<=60?i*st+' min':nf(i*st/60,1)+' h')}</em></div>`).join('')}
  ${tallTo(B,Dp,f)}<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="fade" x1="0" y1="0" x2="0" y2="1"><stop stop-color="var(--acc)" stop-opacity=".22"/><stop offset="1" stop-color="var(--acc)" stop-opacity="0"/></linearGradient></defs>${Dp.s?'':(G.f?`<path class="fr" d="${curve(Q)}L100 100L0 100Z"/>`:'')+(G.r?`<g class="gro">${toBiter(curve(P),liv)}</g>${rolig(B,Dp,f,y)}`:grafFlate(Dp,P,y,'fade')+toBiter(curve(P),liv)+hp[0])+iKurver(B,Dp,y)}</svg>${hp[1]}${grafPynt(B,Dp,y,G.f?b=>b.u:null)}
  ${topp?`<i class="pk" style="left:${xs(bi)}%;top:${y(b0.v)}%"></i><span class="tp ${bi===N-1?'h':bi?'':'v'}" style="left:${xs(bi)}%;top:${y(b0.v)}%">${dur(b0.m)}</span>`:''}${pcMerke(B.map(b=>({...b,m:b.v})),xs,y)}${liv&&pcDagK()<0?livPunkt(xs(N-1),y(z.v),f):''}
  ${B.map((b,i)=>`<div class="col" tabindex="0" ${pcTrykk(b)||tsTrykk(b,i)?`role="button" ${pcTrykk(b)||tsTrykk(b,i)}`:'role="img"'} style="left:${x(i)}%;width:${Dp.br}%" data-tip="${esc(`${b.full}\t${dur(b.m)}${G.f||page!=='spill'?tipMot(b.m,b.w,b.ff,!b.b):''}${tipSpill(b.a,b.b,f)}${to?`\nSessions\t${to[i]}`:''}`)}"><u style="top:${y(b.v)}%"></u>${(N-1-i)%ev?'':`<s>${b.l}${pcUnder(b,N,f)}</s>`}</div>`).join('')}</div>`}`+zoomStripe(f);
}
