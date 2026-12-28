/* Cards: programmene i sin egen fane, og uka time for time på baksiden av et kort. Settes inn foran start.js av build.py. */
// Kortene til programmene regnes av days[dato].a, og teller aldri i spillserien, i Frames eller på Overview. Et skjult program er ikke med.
function progSamling(y=''){
  const T={},SK=skjulteNavn();for(const k of Object.keys(store.days).sort())if(k.startsWith(y))for(const n in store.days[k].a){const m=store.days[k].a[n],c=catOf(n);if(!(m>0)||c==='Spill'||c===HIDE||SK.has(likt(n)))continue;const x=T[n]||={n,prog:1,m:0,run:0,best:0,at:null,long:0},d=until(k);x.m+=m;if(m>=1){x.run=x.at===d-1?x.run+1:1;x.at=d;x.best=Math.max(x.best,x.run)}}
  return Object.values(T).filter(x=>rang(x.m)!==TOM).sort((a,b)=>b.m-a.m);
}
function progSju(x,y){
  if(y!=='alle'&&y<iAar())return'';const L=Array.from({length:7},(_,i)=>key(dayAt(6-i))).map(k=>(store.days[k]?.a?.[x.n]||0)>=1&&(y==='alle'||k.startsWith(y))),n=L.filter(Boolean).length;
  return`<span class="ksi" style="--q:${spillfarge(x.n)}" role="img" data-tip="${n?`Used ${n} of the last 7 days`:'Not used in the last 7 days'}">${L.map(p=>`<i${p?' class="ja"':''}></i>`).join('')}</span>`;
}
// Fanen Programs: alle programmene med kort, i det året som er valgt øverst.
function kortprogside(){
  const y=valgtSerie(),K=progSamling(y==='alle'?'':y),låst=y!=='alle'&&y<iAar();
  return['Cards','',serieValg()+kortVelger('progkort'),`<section class="kpg">${hdr(y==='alle'?'Your programs':'Programs '+y,låst?'Locked':'')}${K.length?`<div class="kg">${K.map(x=>{const o=over(x.m);return`<a href="${progAdr(x.n)}">${kort(x,false,'prog:'+kv0(y))}${låst?'':`${bar(o?x.m/o[1]/.6:100).replace('<i style="',`<i style="background:linear-gradient(90deg,${(o||RANG[0])[3].slice(0,o?2:6)});`)}<p>${o?kvIgjen(x)+' to '+o[0].toLowerCase():RANG[0][0]}</p>`}${progSju(x,y)}</a>`}).join('')}</div>`:tomSide('layers','No program cards yet',låst?`No program was used for 10 hours in ${y}.`:'Use a program for 10 hours to get its card.')}</section>`];
}
/* ---------- Baksiden: uka mot timene ---------- */
// Timer uten klokkeslett er fra før MAYA, eller fra dager der bare summen finnes. De står som ett tall.
function kortUkeTimer(x,y){
  const S=gameSess().filter(s=>s.n===x.n&&s.m>=1),R=sgTimene(x.n,S,k=>(from(k).getDay()+6)%7,k=>k.startsWith(y)),L=Array.from({length:7},(_,i)=>R[i]||Array(24).fill(0)),sum=add(L.flat()),uten=Math.max(0,x.m-sum);
  if(sum<1)return'';const maks=Math.max(1,...L.flat());
  return`<span class="ksu"><span class="tkart">${L.map((T,i)=>`<span class="m">${SGDAG[i][0]}</span>${T.map((m,h)=>m>=1?`<i class="ja" style="--p:${Math.round(20+80*Math.sqrt(m/maks))}%" data-tip="${SGDAG[i]}s, ${p2(h)}:00 to ${p2((h+1)%24)}:00\n${dur(m)}"></i>`:'<i></i>').join('')}`).join('')}<span></span>${[0,6,12,18].map(h=>`<em>${p2(h)}</em>`).join('')}</span>${uten>=60?`<span class="kuu">${heleTimer(uten)} without a time</span>`:''}</span>`;
}
