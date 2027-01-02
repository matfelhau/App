/* Cards: programmene i sin egen fane, og uka time for time på baksiden av et kort. Settes inn foran start.js av build.py. */
// vei: ta med dem som er på vei til bronse, fra første minutt.
// Kortene til programmene regnes av days[dato].a, og teller aldri i spillserien, i Frames eller på Overview. Et skjult program er ikke med.
function progSamling(y='',år,vei){
  const T=Object.create(null),SK=skjulteNavn();for(const k of maalteDager().slice().sort())if(k.startsWith(y))for(const n in store.days[k].a){const m=store.days[k].a[n],c=catOf(n);if(!(m>0)||c==='Spill'||c===HIDE||SK.has(likt(n)))continue;
    if(år){const Y=k.slice(0,4),A=år[Y]||=new Map;A.set(n,(A.get(n)||0)+m)}
    const x=T[n]||={n,prog:1,m:0,run:0,best:0,at:null,long:0},d=until(k);x.m+=m;if(m>=1){x.run=x.at===d-1?x.run+1:1;x.at=d;x.best=Math.max(x.best,x.run)}}
  return Object.values(T).filter(x=>rang(x.m)!==TOM||vei&&x.m>=1).sort((a,b)=>b.m-a.m);
}
// De seks beste fra året før, de første dagene i januar som på Cards, og så lenge året ikke har noe kort ennå. Et trykk går til programmet.
function kortprogFjor(y,Y,K,sam=progSamling,hva='programs',adr=x=>progAdr(x.n),v='prog:'){
  const f=y===iAar()&&(!K.some(x=>rang(x.m)!==TOM)||key(Date.now()).slice(5)<'01-08')&&Y.find(a=>a<y);if(!f)return'';const L=sam(f);
  return`<section class="kfj">${hdr(`Your ${f} ${hva}`,'',`<button class="bt" data-do="serie" data-id="${f}">Show all ${nf(L.length)}</button>`)}<div class="kg ks">${L.slice(0,6).map(x=>`<a href="${adr(x)}">${kort(x,false,v+kv0(f))}</a>`).join('')}</div></section>`;
}
// Ett kort i rekken, med det som er igjen til neste ramme. I et år som er over, står bare kortet.
const kortprogRute=(x,href,v,låst)=>{const o=over(x.m);return`<a href="${href}">${kort(x,false,v)}${låst?'':`${bar(o?x.m/o[1]/.6:100).replace('<i style="',`<i style="background:linear-gradient(90deg,${(o||RANG[0])[3].slice(0,o?2:6)});`)}<p>${o?kvIgjen(x)+' to '+o[0]:RANG[0][0]}</p>`}</a>`};
// Fanen Programs: alle programmene med kort, i det året som er valgt øverst. Året som går, har også dem som er på vei, og det har All time når det er det eneste året.
function kortprogside(){
  const år={},alle=progSamling('',år),Y=Object.keys(år).filter(y=>y<=iAar()&&[...år[y].values()].some(m=>rang(m)!==TOM)).sort().reverse();
  const y=valgtSerie(Y),nå=iAar(),K=y===nå||y==='alle'&&Object.keys(år).every(k=>k===nå)?progSamling(y===nå?y:'','',1):y==='alle'?alle:progSamling(y),låst=y!=='alle'&&y<nå;
  return['Cards','',serieValg(Y)+kortVelger('progkort'),`<section class="kpg">${hdr(y==='alle'?'Your programs':'Programs '+y,låst?'Locked':'')}${K.length?`<div class="kg">${K.map(x=>kortprogRute(x,progAdr(x.n),'prog:'+kv0(y),låst)).join('')}</div>`:tomSide('layers','No program cards yet',låst?`No program was used for 10 hours in ${y}.`:y==='alle'?'Use a program for 10 hours to get its card.':'Use a program, and its card shows up here.')}</section>`+kortprogFjor(y,Y,K)];
}
/* ---------- Baksiden: uka mot timene ---------- */
// Timer uten klokkeslett er fra før MAYA, eller fra dager der bare summen finnes. De står som ett tall.
function kortUkeTimer(x,y){
  const S=gameSess().filter(s=>s.n===x.n&&s.m>=1),R=sgTimene(x.n,S,k=>(from(k).getDay()+6)%7,k=>k.startsWith(y)),L=Array.from({length:7},(_,i)=>R[i]||Array(24).fill(0)),sum=add(L.flat()),uten=Math.max(0,x.m-sum);
  if(sum<1)return'';const maks=Math.max(1,...L.flat());
  return`<span class="ksu"><span class="tkart">${L.map((T,i)=>`<span class="m">${SGDAG[i][0]}</span>${T.map((m,h)=>m>=1?`<i class="ja" style="--p:${Math.round(20+80*Math.sqrt(m/maks))}%" data-tip="${SGDAG[i]}s, ${p2(h)}:00 to ${p2((h+1)%24)}:00\n${dur(m)}"></i>`:'<i></i>').join('')}`).join('')}<span></span>${[0,6,12,18].map(h=>`<em>${p2(h)}</em>`).join('')}</span>${uten>=60?`<span class="kuu">${heleTimer(uten)} without a time</span>`:''}</span>`;
}
