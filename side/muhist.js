/* History under Music: én dag om gangen, delt i lyttestunder som er lukket. Settes inn foran start.js av build.py. Plan: byggeark/history.md. */
let hiDag='',hiKal='',hiQ='',hiAlt=new Set,hiSok=1;const hiAapen=new Map;
const HIVIS=10,HIPAUSE=1800,HILANG=7200,HILITEN=300,HIMAKS=10800,HITREFF=20;
// Hele raden folder stunden, men navnet på artisten ligger over knappen og er en egen lenke (.hir i stil.css).
// Ny stund etter 30 minutter uten musikk. Er stunden over to timer, holder fem minutter, og etter tre timer begynner en ny uansett. Regnes forfra, så stundene bak deg aldri endrer seg.
function hiStunder(L){const U=[];let s=null;for(const x of L){const p=s?x.s-s.e:0,l=s?x.s-s.a:0;if(!s||p>=HIPAUSE||l>=HILANG&&p>=HILITEN||l>=HIMAKS)U.push(s={a:x.s,e:0,L:[]});s.L.push(x);s.e=Math.max(s.e,x.s+x.m)}return U}
// Samme sang på rad blir én linje.
function hiRader(L){const R=[];for(const x of L){const r=R.at(-1);if(r&&r.x.i===x.i){r.n++;r.m+=x.m}else R.push({x,n:1,m:x.m})}return R}
const hiMest=L=>{const M=new Map;for(const x of L)if(x.ar){const r=M.get(x.ar)||{n:x.a,m:0,x};r.m+=x.m;M.set(x.ar,r)}return[...M.values()].sort((a,b)=>b.m-a.m)};
// Antallet artister er det samme som på Artists og All stats: alle du hørte, også der sangen ble hoppet over. alle er hele stunden eller dagen.
const hiTekst=(L,A,alle)=>{const s=add(L.map(x=>x.m)),f=A[0],n=fl(L.length,'song');return!f?n:A.length===1?`${n}, all ${artLenke(f.n)}`:f.m/s>=.3?`${n}, mostly ${artLenke(f.n)}`:`${n}, ${hiMest(alle).length} artists`};
const hiDato=k=>{const b=-until(k),t=fmt(from(k),{weekday:'long',day:'numeric',month:'long',...(k.slice(0,4)===key(Date.now()).slice(0,4)?{}:{year:'numeric'})}).replace(',','');return b===0?'Today':b===1?'Yesterday':t};
const hiFull=L=>L.filter(x=>x.m>=MSFULL),hiDager=()=>[...msRegn('hi',msAlle(),()=>new Set,(D,P)=>{for(const x of P)if(x.m>=MSFULL)D.add(x.k);return D},D=>new Set(D))];
const hiNaa=()=>{const D=hiDager();return hiDag&&D.includes(hiDag)?hiDag:D.at(-1)};
function hiValg(){
  const D=hiDager(),k=hiNaa(),i=D.indexOf(k);if(!k)return'';
  return`<span class="mqper hiv"><span class="kalw"><button class="bt" data-do="hikal" id="hikal" aria-haspopup="dialog" aria-expanded="${!!hiKal}">${ic('calendar')}${esc(-until(k)<2?hiDato(k):fmt(from(k),{weekday:'short',day:'numeric',month:'short'}).replace(',',''))}${ic('chevron-down')}</button>${hiKal?hiKalender(D,k):''}</span><button class="bt ikon" data-do="higaa" data-id="${D[i-1]||''}" aria-label="The day before with music" ${i>0?'':'disabled'}>${ic('chevron-left')}</button><button class="bt ikon" data-do="higaa" data-id="${D[i+1]||''}" aria-label="The day after with music" ${i<D.length-1?'':'disabled'}>${ic('chevron-right')}</button></span>`;
}
function hiKalender(D,valgt){
  const[y,m]=hiKal.split('-'),s=new Date(+y,m-1,1),n=new Date(+y,+m,0).getDate(),S=new Set(D),pil=(d,t,av)=>`<button class="kpl" data-do="himnd" data-id="${d}" aria-label="${t}" ${av?'disabled':''}>${ic('chevron-down')}</button>`;
  return`<div class="kal" role="dialog" aria-label="Choose a day"><div class="kat"><b>${fmt(s,{month:'long',year:'numeric'})}</b>${pil(-1,'Month before',hiKal<=D[0].slice(0,7))}${pil(1,'Month after',hiKal>=D.at(-1).slice(0,7))}</div><div class="kag">${WD.map(d=>`<span>${d.slice(0,2)}</span>`).join('')}${'<i></i>'.repeat((s.getDay()+6)%7)}${Array.from({length:n},(_,i)=>{const k=`${hiKal}-${p2(i+1)}`;return`<button data-do="higaa" data-id="${k}" ${S.has(k)?'':'disabled'} aria-pressed="${k===valgt}">${i+1}</button>`}).join('')}</div></div>`;
}
const hiFelt=()=>`<label class="sfl">${ic('search')}<input class="in" id="hiq" type="search" value="${esc(hiQ)}" placeholder="Search your music" aria-label="Search all your music" autocomplete="off" maxlength="60"></label>`;
function hiRad(r){const x=r.x;return`<li><span class="hit">${klok(x.s*1e3)}</span>${lstBi(x)}<div>${sangL(x)}<small>${artLenke(x.a)}</small></div>${r.n>1?`<span class="hix" data-tip="${r.n} times in a row">×${r.n}</span>`:''}</li>`}
function hiStund(U,s,k,enkel){
  const F=hiFull(s.L),A=hiMest(F),id=k+'|'+Math.round(s.a),apen=hiAapen.has(id)?hiAapen.get(id):enkel,R=hiRader([...F].reverse()),alt=hiAlt.has(id)||R.length<=HIVIS+3,naa=!until(k)&&Date.now()/1e3-s.e<90,slutt=new Date(s.e*1e3);
  const V=alt?R:R.slice(0,HIVIS);
  return`<section class="his"><div class="hir"><button class="hih" data-do="hiapne" data-id="${id}" aria-expanded="${apen}">${ic('chevron-right')}<b>${naa?`Since ${klok(s.a*1e3)}`:`${klok(s.a*1e3)} to ${klok(slutt)}`}</b><span class="hio">${A.slice(0,3).map(a=>omsl(a.x.a,a.x.al||a.x.t)).join('')}</span></button><span class="el him">${hiTekst(F,A,s.L)}</span><span class="hin">${dur(Math.max(1,Math.round(add(s.L.map(x=>x.m))/60)))}</span></div>${apen?`<div class="hia">${msListe(V.map(r=>hiRad(r)))}${alt?'':`<div class="hik"><button class="bt" data-do="hialt" data-id="${id}">Show all ${F.length} songs</button></div>`}</div>`:''}</section>`;
}
// Ordene i hver sang, uten aksenter, huskes mens du skriver. Albumet kan komme til senere.
const HIORD=new WeakMap,hiOrd=s=>{let r=HIORD.get(s);if(!r||r[0]!==s[3])HIORD.set(s,r=[s[3],sosTekst([s[0],s[1],s[3]].join(' '))]);return r[1]};
function hiTreff(){
  const q=hiQ.trim().toLowerCase(),m=sosOrd(q),S=store.lytt||[],I=new Set(S.map((s,i)=>[s,i]).filter(([s])=>m(hiOrd(s))||[s[0],s[1],s[3]].some(t=>String(t||'').toLowerCase().includes(q))).map(x=>lyKan(S,x[1]))),M=new Map;for(const x of hiFull(msAlle()))if(I.has(x.i)){const r=M.get(x.i)||{x,n:0};r.n++;r.x=x;M.set(x.i,r)}
  const L=[...M.values()].sort((a,b)=>b.x.s-a.x.s),V=L.slice(0,HITREFF*hiSok);
  return`<section>${hdr(L.length?`${fl(L.length,'song')} for “${esc(hiQ.trim())}”`:`Nothing for “${esc(hiQ.trim())}”`,'',hiFelt())}</section><section id="hiu"${L.length?'':' hidden'}>${msListe(V.map(({x,n})=>`<li>${lstBi(x)}<div>${sangL(x)}<small>${artLenke(x.a)}</small></div><span class="m">${fl(n,'time')}</span><button class="bt" data-do="hitil" data-id="${x.k}|${x.s}">${near(-until(x.k))}, ${klok(x.s*1e3)}</button></li>`))}${L.length>V.length?`<button class="bt mqm" data-do="hiflere">Show ${Math.min(HITREFF,L.length-V.length)} more</button>`:''}</section>`;
}
function msHistorie(){
  sangListe=sangMusNk();
  if(hiQ.trim().length>1)return hiTreff();const k=hiNaa();if(!k)return`<section>${tomSide('music','No songs yet',muKort)}</section>`;
  const L=msInni({a:k,b:k}),F=hiFull(L),A=hiMest(F),U=hiStunder(L).filter(s=>hiFull(s.L).length),b=-until(k);
  return`<section>${hdr(b<2?`${hiDato(k)}, ${fmt(from(k),{weekday:'long',day:'numeric',month:'long'}).replace(',','')}`:hiDato(k),`${msTid(add(L.map(x=>x.m)))}, ${hiTekst(F,A,L)}`,hiFelt())}</section><div class="hil" id="hiu">${[...U].reverse().map(s=>hiStund(U,s,k,U.length===1)).join('')}</div>`;
}
const HIDO={hikal:()=>{hiKal=hiKal?'':hiNaa().slice(0,7);draw()},himnd:d=>{hiKal=mndFlytt(hiKal,+d);draw()},higaa:k=>{hiDag=k===hiDager().at(-1)?'':k;hiKal='';hiQ='';draw()},hiapne:(k,e)=>{const b=document.querySelector(`[data-do=hiapne][data-id="${k}"]`);hiAapen.set(k,b.getAttribute('aria-expanded')!=='true');draw()},hialt:k=>{hiAlt.add(k);draw()},hiflere:()=>{hiSok++;draw()},
  hitil:v=>{const[k,s]=v.split('|'),u=hiStunder(msInni({a:k,b:k})).find(u=>u.a<=+s&&u.e>=+s);hiQ='';hiDag=k===hiDager().at(-1)?'':k;if(u){const id=k+'|'+Math.round(u.a);hiAapen.set(id,true);hiAlt.add(id)}draw()}};
// Bare overskriften og listen byttes mens du skriver, så feltet beholder fokus og siden ikke tegnes for hver bokstav.
document.addEventListener('input',e=>{if(e.target.id!=='hiq')return;hiQ=e.target.value;hiSok=1;const t=document.createElement('template'),h=$('hiu')?.previousElementSibling?.querySelector('.t>div');t.innerHTML=msHistorie();const ny=t.content.getElementById('hiu'),nh=t.content.querySelector('.t>div');if(!h||!ny||!nh)return draw();h.replaceWith(nh);$('hiu').replaceWith(ny)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&hiKal&&!$('dlg').open){hiKal='';draw();$('hikal')?.focus()}});
document.addEventListener('click',e=>{if(hiKal&&!e.target.closest?.('.hiv')){hiKal='';if(page==='musikk')draw()}});
