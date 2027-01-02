/* Compare, Years: to år i samme graf, og spillene som fikk mer og mindre tid (valgt av Mathias 2.1.2027, ti-aarmot). Settes inn foran start.js av build.py. */
// amM er [det grå, det blå]. Bare datoer som er målt i begge årene, sammenlignes, også når året ikke er ferdig.
const AMFLEST=10;let amM=['',''],amAlle=false;
const amAar=()=>{const a=age(),nå=+iAar(),f=a<0?nå:dayAt(a).getFullYear();return Array.from({length:nå-f+1},(_,i)=>String(nå-i))};
// Datoene «MM-DD» som er målt i et år, fra og med til og med.
const amMaalt=å=>{const f=key(dayAt(Math.max(0,age()))),t=key(dayAt(0));return[f.slice(0,4)===å?f.slice(5):'01-01',t.slice(0,4)===å?t.slice(5):'12-31']};
// Plassene i et skuddår, så 1. mars står på samme sted i begge årene. 29. februar teller bare i året som har den.
const amPlasser=(fra,til)=>{const L=[];for(const d=new Date(2024,0,1);d.getFullYear()===2024;d.setDate(d.getDate()+1)){const m=key(+d).slice(5);if(m>=fra&&m<=til)L.push(m)}return L};
const amFinnes=(å,m)=>m!=='02-29'||new Date(+å,1,29).getMonth()===1;
const amDato=(m,o={month:'long'})=>fmt(from('2024-'+m),{day:'numeric',...o});
function amSpill(n,K,å,F){
  const G=K.map(([a,b])=>dpApper(a,b)),R=[...new Set(G.flatMap(M=>[...M.keys()]))].filter(x=>hvMed(n,x)).map(x=>[x,...G.map(M=>M.get(x)||0)]).filter(r=>r[1]+r[2]>=1).sort((a,b)=>b[1]+b[2]-a[1]-a[2]);if(R.length<2)return'';
  const top=Math.max(...R.flatMap(r=>r.slice(1))),V=amAlle?R:R.slice(0,AMFLEST),t=v=>v>=1?dur(v):'–';
  return`<section>${hdr(hvOkt(n)?'Game by game':'One by one','',R.length>AMFLEST?`<button class="bt" data-do="amalle" aria-expanded="${amAlle}">${amAlle?'Show fewer':`Show all ${R.length}`}</button>`:'')}<div class="amsp">${V.map(([x,a,b])=>{const d=cmForsprang(a,b),e=d?`${d>0?'+':'−'}${dur(Math.abs(d))}`:'Same';return`<div tabindex="0" role="img" data-tip="${esc(`${hvNavn(x)}\n${å[0]}\t${t(a)}\n${å[1]}\t${t(b)}`)}">${hvIko(x)}<span><b class="el">${hvE(x)}</b>${[a,b].map((v,i)=>`<i style="width:${v/top*100}%;background:${F[i]}"></i>`).join('')}</span><b>${e}</b></div>`}).join('')}</div></section>`;
}
function amSide(){
  const L=amAar();if(L.length<2)return['Added up week by week','',`<section>${tomSide('calendar','Two years are needed','Come back next year, and you can compare it with this one.')}</section>`];
  let[A,B]=amM;if(!L.includes(B))B=L[0];if(!L.includes(A)||A===B)A=L[L.indexOf(B)+1]||L[L.indexOf(B)-1];amM=[A,B];
  const n=cmG&&hvFinnes()(cmG)?cmG:ALLE,okt=hvOkt(n),f=toFilter(n),Å=[B,A],T=[n===ALLE?'var(--acc)':hvFarge(n),'light-dark(#a0a0aa,#7d7d88)'],d=v=>v>=1?dur(v):'–',M=Å.map(amMaalt),fra=M[0][0]>M[1][0]?M[0][0]:M[1][0],til=M[0][1]<M[1][1]?M[0][1]:M[1][1],P=amPlasser(fra,til);
  const valg=(i,v)=>`<span class="bt sel"><i class="cmq" style="background:${T[1-i]}"></i><select id="amm${i}" aria-label="${i?'Year':'Compared with'}"><button><selectedcontent></selectedcontent></button>${L.map(å=>`<option value="${å}" ${å===v?'selected':''}>${å}</option>`).join('')}</select>${ic('chevron-down')}</span>`,topp=cmSpillValg(n)+valg(1,B)+'<span class="m">vs</span>'+valg(0,A);
  // Ingen felles datoer ennå: si hva som er målt i hvert år, og når de møtes.
  if(!P.length){const[e,y]=M[0][0]>til?[B,A]:[A,B],klar=y===iAar()?`${amDato(fra)} ${y}`:'';return[`${hvNavn(n)}, no dates in both years yet`,topp,`<section>${tomSide('calendar',`${B} and ${A} have no dates in common yet`,`MAYA started tracking on ${fmt(dayAt(age()),{day:'numeric',month:'long',year:'numeric'})}.${klar?` You can compare them from ${klar}.`:''}`)}</section>`]}
  const hele=fra==='01-01'&&til==='12-31',steg=P.length<57?1:7,kant=(å,m,sl)=>-until(å+'-'+(amFinnes(å,m)?m:sl?'02-28':'03-01')),K=Å.map(å=>[kant(å,fra,false),kant(å,til,true)]),[TB,TA]=K.map(([a,b])=>toTall(n,a,b));
  const I=[];for(let i=steg-1;i<P.length-1;i+=steg)I.push(i);I.push(P.length-1);const C=Å.map(å=>{let s=0;const D=P.map(m=>amFinnes(å,m)?s+=mins(-until(å+'-'+m),f):s);return I.map(i=>D[i])}),D=visDiff(TB.m,TA.m);
  const mx=Math.max(60,...C.flat()),st=[30,60,120,300,600,1200,3000,6000,12000,30000,60000].find(q=>mx/q<=5)||120000,Y=Math.ceil(mx/st)*st,x=i=>P.length>1?i/(P.length-1)*100:0,y=m=>100-m/Y*100,bane=Q=>'M'+Q.map((m,i)=>`${x(I[i]).toFixed(2)} ${y(m).toFixed(2)}`).join('L'),smal=($('main').clientWidth||900)<620;
  // Månedene står der de begynner. Er det få av dem, står datoene i stedet.
  const mnd=P.map((m,i)=>[i,m]).filter(([i,m])=>m.endsWith('-01')),hopp=mnd.length>6&&smal?2:1,N=mnd.length>2?mnd.filter((_,i)=>i%hopp===0).map(([i,m])=>[i,fmt(from('2024-'+m),{month:'short'})]):I.filter((_,i)=>i%Math.max(1,Math.ceil(I.length/(smal?4:8)))===0).map(i=>[i,amDato(P[i],{month:'short'})]);
  return[`${hvNavn(n)}, ${hele?'the whole of each year':`${amDato(fra)}${fra===til?'':` to ${amDato(til)}`} in each year`}`,topp,
  `<div class="tkr">${cmKort(okt?'Played':'Time',TB.m,TA.m,d,T)}${cmKort(okt?'Days played':'Days used',TB.d,TA.d,nf,T)}${okt?cmKort('Sessions',TB.o,TA.o,nf,T)+cmKort('Longest session',TB.l,TA.l,d,T):cmKort('Per day',TB.m/P.length,TA.m/P.length,d,T)+cmKort('Biggest day',TB.st,TA.st,d,T)}</div>
  <section class="amgr">${hdr(`Added up, ${steg>1?'week by week':'day by day'}`,!D?'The same in both':`${D>0?B:A} had ${dur(cmSkiller(TB.m,TA.m))} more`,`<div class="lg2">${Å.map((å,i)=>`<span><i style="border-color:${T[i]}"></i>${å} <b>${d([TB,TA][i].m)}</b></span>`).join('')}</div>`)}
  <div class="tog lin">${Array.from({length:Math.round(Y/st)+1},(_,i)=>`<div class="gl" style="bottom:${i*st/Y*100}%"><em>${akseTid(i*st)||(st<60?i*st+' min':nf(i*st/60,1)+' h')}</em></div>`).join('')}<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${[1,0].map(i=>`<path class="c" style="stroke:${T[i]}" d="${bane(C[i])}"/>`).join('')}</svg>${I.length<2?C.map((Q,i)=>`<i class="pk" style="border-color:${T[i]};left:0%;top:${y(Q[0])}%"></i>`).reverse().join(''):''}${N.map(([i,t])=>`<s class="ams" style="left:${x(i)}%">${t}</s>`).join('')}${I.map((i,q)=>`<div class="col" tabindex="0" role="img" style="left:${x(i)}%;width:${100/Math.max(1,I.length-1)}%" data-tip="${steg>1?'Up to ':''}${amDato(P[i])}\n${B}\t${d(C[0][q])}\n${A}\t${d(C[1][q])}"></div>`).join('')}</div></section>${amSpill(n,K,Å,T)}`];
}
document.addEventListener('change',e=>{const m=/^amm([01])$/.exec(e.target.id);if(!m)return;const i=+m[1],v=e.target.value;if(amM[1-i]===v)amM[1-i]=amM[i];amM[i]=v;draw();$('amm'+i)?.focus()});
