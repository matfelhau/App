/* Velger du en annen dag i Your day, viser bildet øverst og de fire tallene den dagen også (ho-heledag A, valgt av Mathias 2.1.2027). Dailies og resten av siden er i dag. Settes inn foran start.js av build.py. */
// Alt her gjelder en dag som er over: k er antall dager siden, fra 1.
const hdMin=(k,f)=>visMin(mins(k,f)),hdSkjult=()=>{const S=skjulteNavn();return n=>sgInfo(n).ikkeover||S.has(likt(n))||S.has(likt(medNavn(n).n))};
// Øktene som ble ferdige den dagen, som i dag (hodeSpill).
const hdOkter=k=>{const d=key(dayAt(k)),skj=hdSkjult();return gameSess().filter(o=>key(o.e)===d&&o.m>=1&&!skj(o.n))};
/* ---------- Toppen ---------- */
// Ble det ikke spilt, står det du brukte mest der. Toppen er like høy alle dagene, så dagene under ikke flytter seg når du blar.
function hdHode(k){
  const o=hdOkter(k).at(-1);if(o)return{x:medNavn(o.n),o};
  const S=nSkjult(),skj=hdSkjult(),b=rank(group(k,k,'','a')).find(([n,m])=>m>=1&&!S(n)&&!skj(n));return{x:null,n:b?.[0]||'',m:b?.[1]||0};
}
const hodeVis=()=>{const k=heVis?0:dagK();return k?hdHode(k):hodeSpill()};
const hdMest=H=>H.n?`<div class="hbl2">${ico(H.n)}<div><p>Most used, ${dur(H.m)}</p><b class="el">${catOf(H.n)==='Spill'?tilSpill(H.n):tilProg(H.n)}</b></div></div>`:'';
// Den lengste økta den dagen, når det er minst to uker siden sist du satt så lenge med spillet. Ellers ukedagen, og ellers bare timene.
function hdLinje(k){
  const t0=+dayAt(k),S=new Map;for(const o of hdOkter(k))if(!(S.get(o.n)?.m>=o.m))S.set(o.n,o);let b=null;
  for(const o of S.values()){if(o.m<30)continue;const F=gameSess().filter(x=>x.n===o.n&&x.e<t0&&x.m>=1);if(F.length<5)continue;const s=F.findLast(x=>visMin(x.m)>=visMin(o.m)),d=s?-until(key(s.e))-k:1e9;if(d>=14&&(!b||d>b.d))b={o,d,s}}
  if(b)return`Your longest session of ${vis(b.o.n)} ${b.s?`since ${otDag(-until(key(b.s.e)))}`:'so far'}`;
  const g=mins(k,'c:Spill'),L=like(k),i=L.findIndex(d=>mins(d,'c:Spill')>=g),W=ukedag(k);
  if(g>=30&&i<0&&L.length>=4&&L.some(d=>mins(d,'c:Spill')>=1))return`Your longest ${W} of games in ${L.length} weeks`;if(g>=30&&i>=1)return`Your longest ${W} of games since ${otDag(L[i])}`;
  return g>=1?`${dur(g)} played`:'No games that day';
}
/* ---------- De fire tallene ---------- */
// Dagen mot rekorden. Er rekorden satt i dag, er det den som gjelder.
function hdRekord(k,f,r){
  const m=hdMin(k,f),i=iDag(f);if(m<1)return f==='c:Spill'?'No games that day':'Not used that day';if(!r)return hdMot(k,f);if(i>visMin(r.m))r={k:0,m:i};const P=dagPlass(f,k),t=m>=visMin(r.m)?'<span class="up9">Your record</span>':`<b class="otp">${Math.min(99,Math.floor(m/r.m*100))}%</b> of your record, ${otKort(r.k)}`;
  return`<button class="dmp" ${P?`data-do="dmplass" data-id="${f}|${k}" aria-haspopup="dialog"`:`data-do="rekdag" data-id="${key(dayAt(r.k))}"`}>${t}</button>`;
}
function hdMot(k,f,t='the day before',v=mins(k+1,f)){if(k>=age())return'First day of tracking';const d=hdMin(k,f)-visMin(v);return d?`${d>0?`<span class="up9">${dur(d)} more</span>`:dur(-d)+' less'} than ${t}`:`The same as ${t}`}
const hdUsual=(k,f)=>{const L=like(k).map(d=>mins(d,f));return L.length>=4?hdMot(k,f,`a usual ${ukedag(k)}`,add(L)/L.length):'Nothing to compare with yet'};
// Dagene på rad slik de sto den dagen, og rekorden til og med den.
function hdRekke(k){
  const ja=b=>mins(b,'c:Spill')>=1;let n=0,r=0,best=0;for(let b=k;ja(b)||pausedag(b);b++)if(ja(b))n++;
  for(let i=age();i>=k;i--){if(!ja(i)&&pausedag(i))continue;r=ja(i)?r+1:0;best=Math.max(best,r)}return[n,best];
}
function hdSpes(h,k){
  if(h==='s:rekke'){const[n,best]=hdRekke(k),D=[6,5,4,3,2,1,0].map(b=>k+b);return{i:`<i class="or">${ic('flame')}</i>`,v:`<b>${n}</b>${n>1&&n===best?'<span class="d up">Record</span>':''}`,u:`<span class="prk" role="img" aria-label="The 7 days to ${otDag(k)}, games on ${D.filter(b=>mins(b,'c:Spill')>=1).length} of them">${D.map(b=>`<i data-prikk="${b}" class="${mins(b,'c:Spill')>=1?'ja':''}">${WD[(dayAt(b).getDay()+6)%7][0]}</i>`).join('')}</span>`}}
  const b=hdOkter(k).sort((a,b)=>b.m-a.m)[0];return{i:`<i class="li">${ic('timer')}</i>`,v:`<b>${b?dur(b.m):'–'}</b>`,u:b?`${esc(vis(b.n))}, from ${klok(b.s)}`:'No games that day'};
}
// Et eget tall som gjelder en dag, følger med. Et som gjelder uka, måneden eller alt, er det samme som før.
function hdEget(t,k,rek){
  if(!etFinnes(t.hva)||t.naar!=='d0'||t.hva==='s:alt')return null;if(etS(t.hva))return{...hdSpes(t.hva,k),n:t.hva==='s:lengst'?'Longest session':ETSPES[t.hva]};
  return{i:etIko(t.hva),n:etNavn(t.hva),v:`<b>${dur(hdMin(k,t.hva))}</b>`,u:mins(k,t.hva)<1?'Not used that day':t.mot==='k'?hdRekord(k,t.hva,rek[2]):t.mot==='f'?hdMot(k,t.hva):t.mot==='v'?hdUsual(k,t.hva):''};
}
// Boksene er de samme som i dag, med de samme knappene, så de står der de sto.
function hdTall(k,V){
  const rek=rekordDager(),f=['','c:Spill','c:AI'],E=document.createElement('template');E.innerHTML=V;
  [...E.content.querySelectorAll('.kp>div')].forEach((e,i)=>{
    const t=etPaa(i),d=t?hdEget(t,k,rek):i===3?{...hdSpes('s:rekke',k),n:'Days in a row'}:{n:['On the PC','Played','AI'][i],v:`<b>${dur(hdMin(k,f[i]))}</b>`,u:hdRekord(k,f[i],rek[i])};if(!d)return;
    const h=e.querySelector('h3'),s=h.querySelector('span.el');if(s){s.textContent=d.n;if(s.title)s.title=d.n}else h.lastChild.textContent=d.n;if(t&&etS(t.hva)||i===3&&!t)h.querySelector('i').outerHTML=d.i;
    e.querySelector('.v').innerHTML=d.v;const p=e.querySelector('p.el');p.innerHTML=d.u||'&nbsp;';
  });
  return E.innerHTML;
}
// Boksen når du peker på et av tallene.
function hdTitt(c,k){
  const f=c?'c:'+c:'',R=rank(group(k,k,f,'a')).filter(x=>x[1]>=1),rest=R.slice(3),L=like(k),P=dagPlass(f,k),d=k<age()?hdMin(k,f)-visMin(mins(k+1,f)):0;
  return`<h6>${fmt(dayAt(k),{weekday:'long',day:'numeric',month:'long'})}</h6>`+R.slice(0,3).map(x=>ttP(...x)).join('')+(rest.length?ttL(`${rest.length} more`,dur(add(rest.map(x=>x[1])))):'')+(R.length?TTHR:'')+(d?ttL(d>0?'More than the day before':'Less than the day before',dur(Math.abs(d))):'')+(L.length>=4?ttL(`A usual ${ukedag(k)}`,dur(add(L.map(d=>mins(d,f)))/L.length)):'')+(P?`<p class="m">${plassTekst(P.p)}</p>`:'');
}
// Er toppen lavere i dag enn de andre dagene, holdes knappen du trykket på i ro når du bytter, også når siden står øverst.
let hdForrige=0;const hdBytter=()=>{const k=heVis?0:dagK(),b=k!==hdForrige;hdForrige=k;return b};
