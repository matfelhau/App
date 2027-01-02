/* History under Music: én dag om gangen, delt i lyttestunder som er lukket. Settes inn foran start.js av build.py. Plan: byggeark/history.md. */
let hiDag='',hiKal='',hiQ='',hiAlt=new Set,hiSok=1;const hiAapen=new Map;
const HIVIS=10,HIPAUSE=1800,HILANG=7200,HILITEN=300,HIMAKS=10800,HITREFF=20;
// Hele raden folder stunden, men navnet på artisten ligger over knappen og er en egen lenke (.hir i stil.css).
// Ny stund etter 30 minutter uten musikk. Er stunden over to timer, holder fem minutter, og etter tre timer begynner en ny uansett. Regnes forfra, så stundene bak deg aldri endrer seg.
// En stund hører til dagen den begynte. Går den over midnatt, holder den sammen til det er stille en halvtime, så en kveld aldri deles i to.
function hiStunder(L){const U=[];let s=null;for(const x of L){const p=s?x.s-s.e:0,l=s?x.s-s.a:0,natt=!!s&&x.k===pluss(s.k,1)&&(s.natt||=s.L.some(q=>q.m>=MSFULL));if(!s||p>=HIPAUSE||!natt&&(x.k!==s.k||l>=HILANG&&p>=HILITEN||l>=HIMAKS))U.push(s={k:x.k,a:x.s,e:0,L:[]});s.L.push(x);s.e=Math.max(s.e,x.s+x.m)}return U}
// Stundene som begynte på en dag, og kvelden før når den varte over midnatt (fra). Regnes fra den siste dagen som begynte med stillhet, så svaret er det samme uansett hvilken dag du ser på.
function hiDagen(k){
  const d=k=>msInni({a:k,b:k}),over=k=>{const A=d(k),B=d(pluss(k,1));return A.length>0&&B.length>0&&B[0].s-A.reduce((e,x)=>Math.max(e,x.s+x.m),0)<HIPAUSE};let a=k;while(over(pluss(a,-1)))a=pluss(a,-1);
  const U=hiStunder(msInni({a,b:over(k)?pluss(k,1):k}));return{U:U.filter(s=>s.k===k),fra:U.find(s=>s.k===pluss(k,-1)&&s.L.at(-1).k===k)};
}
// Samme sang på rad blir én linje.
function hiRader(L){const R=[];for(const x of L){const r=R.at(-1);if(r&&r.x.i===x.i&&r.x.k===x.k){r.n++;r.m+=x.m}else R.push({x,n:1,m:x.m})}return R}
const hiMest=L=>{const M=new Map;for(const x of L)if(x.ar){const r=M.get(x.ar)||{n:x.a,m:0,x};r.m+=x.m;M.set(x.ar,r)}return[...M.values()].sort((a,b)=>b.m-a.m)};
// Antallet artister er det samme som på Artists og All stats: alle du hørte, også der sangen ble hoppet over. alle er hele stunden eller dagen.
const hiTekst=(L,A,alle)=>{const s=add(L.map(x=>x.m)),f=A[0],n=fl(L.length,'song');return!f?n:A.length===1?`${n}, all ${artLenke(f.n)}`:f.m/s>=.3?`${n}, mostly ${artLenke(f.n)}`:`${n}, ${hiMest(alle).length} artists`};
const hiDato=k=>{const b=-until(k),t=fmt(from(k),{weekday:'long',day:'numeric',month:'long',...(k.slice(0,4)===key(Date.now()).slice(0,4)?{}:{year:'numeric'})}).replace(',','');return b===0?'Today':b===1?'Yesterday':t};
const hiLang=k=>fmt(from(k),{weekday:'long',day:'numeric',month:'long'}).replace(',','');
const hiFull=L=>L.filter(x=>x.m>=MSFULL),hiDager=()=>[...msRegn('hi',msAlle(),()=>new Set,(D,P)=>{for(const x of P)if(x.m>=MSFULL)D.add(x.k);return D},D=>new Set(D))];
// Uten et valg vises den siste dagen. Om natten, når alt i dag hører til kvelden i går, er det den.
const hiSiste=()=>{const k=hiDager().at(-1);if(!k)return k;const{U,fra}=hiDagen(k);return fra&&!U.some(s=>hiFull(s.L).length)?fra.k:k},hiNaa=()=>hiDag&&hiDager().includes(hiDag)?hiDag:hiSiste();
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
// De tre du hørte mest på, med sjangrene under, så raden sier hva det var uten å åpnes.
const hiHvem=(F,A)=>{const n=A.length-3,G=sjSum(F).L.slice(0,2).map((g,i)=>i?g.g:sjNavn(g.g)).join(' and ');const r=n>0?` and ${nf(n)} more`:'',u=(G?esc(G)+', ':'')+fl(F.length,'song');return`<span class="hinv"><b class="him"><span class="el" title="${esc(A.slice(0,3).map(a=>a.n).join(', '))}${r}">${A.slice(0,3).map(a=>artLenke(a.n)).join(', ')}</span>${r&&`<span>${r}</span>`}</b><small class="el" title="${u}">${u}</small></span>`};
// Hver sang én gang, i den rekkefølgen du hørte dem.
const hiSanger=id=>{const[k,a]=id.split('|'),s=hiDagen(k).U.find(s=>Math.round(s.a)===+a),sett=new Set;return s?hiFull(s.L).filter(x=>x.t&&x.a).map(lstRad).filter(x=>!sett.has(lstNk(x))&&sett.add(lstNk(x))):[]};
const hiKn=(id,A)=>{const n=A[0]?esc(A[0].n):'this';return A.length?`<button class="bt ikon" data-do="hiliste" data-id="${id}" aria-haspopup="menu" aria-label="Add these songs to a playlist, ${n}" title="Add to playlist">${ic('plus')}</button>${lstKan()?`<button class="abp" data-do="hispill" data-id="${id}" aria-label="Play these songs again, ${n}" title="Play again">${ic('play')}</button>`:''}`:''};
function hiStund(U,s,k,enkel){
  const F=hiFull(s.L),A=hiMest(F),id=k+'|'+Math.round(s.a),apen=hiAapen.has(id)?hiAapen.get(id):enkel,R=hiRader([...F].reverse()),alt=hiAlt.has(id)||R.length<=HIVIS+3,naa=-until(k)<2&&Date.now()/1e3-s.e<90,slutt=new Date(s.e*1e3);
  const V=alt?R:R.slice(0,HIVIS);
  return`<section class="his"><div class="hir"><button class="hih" data-do="hiapne" data-id="${id}" aria-expanded="${apen}">${ic('chevron-right')}<b>${naa?`Since ${klok(s.a*1e3)}`:`${klok(s.a*1e3)} to ${klok(slutt)}`}</b><span class="hio">${A.slice(0,3).map(a=>omsl(a.x.a,a.x.al||a.x.t)).join('')}</span></button>${hiHvem(F,A)}<span class="hin">${dur(Math.max(1,Math.round(add(s.L.map(x=>x.m))/60)))}</span>${hiKn(id,A)}</div>${apen?`<div class="hia">${msListe(V.map((r,i)=>((i?r.x.k!==V[i-1].x.k:s.L.some(x=>x.k!==r.x.k))?`<li class="hidt"><span>${hiLang(r.x.k)}</span></li>`:'')+hiRad(r)))}${alt?'':`<div class="hik"><button class="bt" data-do="hialt" data-id="${id}">Show all ${F.length} songs</button></div>`}</div>`:''}</section>`;
}
// Ordene i hver sang, uten aksenter, huskes mens du skriver. Albumet kan komme til senere.
const HIORD=new WeakMap,hiOrd=s=>{let r=HIORD.get(s);if(!r||r[0]!==s[3])HIORD.set(s,r=[s[3],sosTekst([s[0],s[1],s[3]].join(' '))]);return r[1]};
function hiTreff(){
  const q=hiQ.trim().toLowerCase(),m=sosOrd(q),S=store.lytt||[],I=new Set(S.map((s,i)=>[s,i]).filter(([s])=>m(hiOrd(s))||[s[0],s[1],s[3]].some(t=>String(t||'').toLowerCase().includes(q))).map(x=>lyKan(S,x[1]))),M=new Map;for(const x of hiFull(msAlle()))if(I.has(x.i)){const r=M.get(x.i)||{x,n:0};r.n++;r.x=x;M.set(x.i,r)}
  const L=[...M.values()].sort((a,b)=>b.x.s-a.x.s),V=L.slice(0,HITREFF*hiSok);
  return`<section>${hdr(L.length?`${fl(L.length,'song')} for “${esc(hiQ.trim())}”`:`Nothing for “${esc(hiQ.trim())}”`,'',hiFelt())}</section><section id="hiu"${L.length?'':' hidden'}>${msListe(V.map(({x,n})=>`<li>${lstBi(x)}<div>${sangL(x)}<small>${artLenke(x.a)}</small></div><span class="m">${fl(n,'time')}</span><button class="bt" data-do="hitil" data-id="${x.k}|${x.s}">${near(-until(x.k))}, ${klok(x.s*1e3)}</button></li>`))}${L.length>V.length?`<button class="bt mqm" data-do="hiflere">Show ${Math.min(HITREFF,L.length-V.length)} more</button>`:''}</section>`;
}
// Fem uker som stolper, og et trykk åpner dagen. Ser du lenger tilbake, vises de fem ukene dagen ligger i, så stolpene står stille når du trykker. En kveld over midnatt hører til dagen den begynte, som i overskriften.
function hiStolper(k){
  const nå=key(Date.now()),b=pluss(nå,-35*Math.floor(-until(k)/35)),L=Array.from({length:35},(_,i)=>pluss(b,i-34)),D=new Set(hiDager()),M=new Map,d=k=>msInni({a:k,b:k}),over=k=>{const A=d(k),B=d(pluss(k,1));return A.length>0&&B.length>0&&B[0].s-A.reduce((e,x)=>Math.max(e,x.s+x.m),0)<HIPAUSE};if(D.size<2)return'';
  let a=L[0];while(over(pluss(a,-1)))a=pluss(a,-1);for(const s of hiStunder(msInni({a,b:over(b)?pluss(b,1):b})))M.set(s.k,(M.get(s.k)||0)+add(s.L.map(x=>x.m)));
  const maks=Math.max(1,...L.map(k=>M.get(k)||0)),kort=k=>fmt(from(k),{day:'numeric',month:'short'});
  return`<section class="hist" role="group" aria-label="Choose a day">${L.map((q,i)=>{const m=M.get(q)||0,t=`${q===nå?'Today':fmt(from(q),{weekday:'short',day:'numeric',month:'short'}).replace(',','')}, ${m>=60?msTid(m):m?'under a minute':'no music'}`;return`<button data-do="histol" data-id="${q}" aria-pressed="${q===k}" tabindex="${q===k?0:-1}" aria-label="${t}" data-tip="${t}" ${D.has(q)?'':'aria-disabled="true"'}><i style="height:${m?Math.max(4,m/maks*100).toFixed(1):3}%"></i>${i%7===6?`<span>${q===nå?'Today':kort(q)}</span>`:''}</button>`}).join('')}</section>`;
}
// Året som ruter, der fargen er sjangeren du hørte mest den dagen, og mørkere er mer musikk. Alltid hele uker, de siste tolv månedene. Ser du lenger tilbake, vises de tolv før der igjen.
let hiVis='uker';try{if(localStorage.getItem('altmulig-histvis')==='aar')hiVis='aar'}catch{}
const HIUKER=53,hiUke=k=>pluss(k,-((from(k).getDay()+6)%7));let hiAarS=['',null];
// Kveldene regnes som i stolpene, så dagen har samme tid begge steder. Alt regnes bare på nytt når det er hørt noe mer.
function hiAarDager(a,b){
  const P=msAlle(),x=P.at(-1),nk=[a,b,P.length,x?.s,x?.m].join();if(hiAarS[0]===nk&&hiAarS[2]===P)return hiAarS[1];const M=new Map;
  for(const s of hiStunder(msInni({a:pluss(a,-2),b:pluss(b,1)}))){if(s.k<a||s.k>b)continue;const d=M.get(s.k)||M.set(s.k,{m:0,A:new Map}).get(s.k);for(const x of s.L){d.m+=x.m;d.A.set(x.ar,(d.A.get(x.ar)||0)+x.m)}}
  hiAarS=[nk,M,P];return M;
}
const hiDagSj=d=>{const G=new Map;for(const[ar,m]of d.A){const g=sjFor(ar)[0];if(g)G.set(g,(G.get(g)||0)+m)}return rank(G)[0]?.[0]||''};
function hiAar(k){
  const nå=key(Date.now()),D=new Set(hiDager());if(D.size<2)return'';const siste=pluss(hiUke(nå),-7*HIUKER*Math.floor((until(hiUke(nå))-until(hiUke(k)))/7/HIUKER)),a=pluss(siste,-7*(HIUKER-1)),M=hiAarDager(a,pluss(siste,6)),f=sjFarger(),maks=Math.max(1,...[...M.values()].map(d=>d.m)),N=new Map;let mnd='';
  const U=Array.from({length:HIUKER},(_,i)=>{const u=pluss(a,7*i),d=from(pluss(u,6)>nå?nå:pluss(u,6)),m=fmt(d,{month:'short'}),ny=m!==mnd&&d.getDate()<8;if(ny)mnd=m;return`<div><span>${ny?m:''}</span>${Array.from({length:7},(_,j)=>{const q=pluss(u,j);if(q>nå)return'<i></i>';const d=M.get(q),s=d?.m||0,g=s>=60?hiDagSj(d):'',c=s>=60?f(g):'';if(c)N.set(c===MSREST?'':g,(N.get(c===MSREST?'':g)||0)+1);const t=`${q===nå?'Today':fmt(from(q),{weekday:'short',day:'numeric',month:'short',...(q.slice(0,4)===nå.slice(0,4)?{}:{year:'numeric'})}).replaceAll(',','')}, ${s>=60?msTid(s)+(g?', mostly '+esc(g):''):s?'under a minute':'no music'}`;return`<button data-do="histol" data-id="${q}" aria-pressed="${q===k}" tabindex="${q===k?0:-1}" aria-label="${t}" data-tip="${t}" ${D.has(q)?'':'aria-disabled="true"'}${c?` style="--f:${c};--v:${Math.round(45+55*s/maks)}%"`:''}></button>`}).join('')}</div>`}).join('');
  const G=rank(N).filter(([g])=>g).slice(0,8);return`<section class="haar"><div class="haag" role="group" aria-label="Choose a day"><div aria-hidden="true"><span></span>${WD.map((d,i)=>`<em>${i%2?'':d}</em>`).join('')}</div>${U}</div><div class="haaf">${G.map(([g])=>`<span><i style="--f:${f(g)}"></i>${esc(sjNavn(g))}</span>`).join('')}${N.has('')?`<span><i style="--f:${MSREST}"></i>Other genres</span>`:''}</div></section>`;
}
const hiVelg=()=>hiDager().length<2?'':`<div class="ss hivv" role="group" aria-label="Show">${[['uker','5 weeks'],['aar','Year']].map(([k,t])=>`<button data-do="hivis" data-id="${k}" aria-pressed="${hiVis===k}">${t}</button>`).join('')}</div>`;
function msHistorie(){
  sangListe=sangMusNk();
  if(hiQ.trim().length>1)return hiTreff();const k=hiNaa();if(!k)return`<section>${tomSide('music','No songs yet',muKort)}</section>`;
  const H=hiDagen(k),L=H.U.flatMap(s=>s.L),F=hiFull(L),A=hiMest(F),U=H.U.filter(s=>hiFull(s.L).length),b=-until(k),natt=add(L.filter(x=>x.k!==k).map(x=>x.m)),N=H.fra?.L.filter(x=>x.k===k);
  return`<section>${hdr(b<2?`${hiDato(k)}, ${hiLang(k)}`:hiDato(k),F.length?`${msTid(add(L.map(x=>x.m)))}, ${hiTekst(F,A,L)}${natt>=60?`. ${msTid(natt)} of it after midnight`:''}`:'',`<span class="hitop">${hiVelg()}${hiFelt()}</span>`)}</section><div class="hil" id="hiu">${hiVis==='aar'?hiAar(k):hiStolper(k)}${[...U].reverse().map(s=>hiStund(U,s,k,U.length===1)).join('')}${N?`<section class="his"><button class="hifo" data-do="hitil" data-id="${k}|${N.at(-1).s}">${ic('history')}<span>${klok(N[0].s*1e3)} to ${klok(H.fra.e*1e3)} is part of ${fmt(from(H.fra.k),{weekday:'long'})} evening</span>${ic('chevron-right')}</button></section>`:''}</div>`;
}
const HIDO={hivis:k=>{hiVis=k;osHusk('histvis',k);draw()},hispill:id=>{const S=hiSanger(id);if(S.length)lstSpill(S)},hiliste:id=>lstMeny(hiSanger(id)),hikal:()=>{hiKal=hiKal?'':hiNaa().slice(0,7);draw()},himnd:d=>{hiKal=mndFlytt(hiKal,+d);draw()},histol:k=>{if(k!==hiNaa()&&hiDager().includes(k))HIDO.higaa(k)},higaa:k=>{hiDag=k===hiSiste()?'':k;hiKal='';hiQ='';draw()},hiapne:(k,e)=>{const b=document.querySelector(`[data-do=hiapne][data-id="${k}"]`);hiAapen.set(k,b.getAttribute('aria-expanded')!=='true');draw()},hialt:k=>{hiAlt.add(k);draw()},hiflere:()=>{hiSok++;draw()},
  hitil:v=>{const[d,s]=v.split('|'),H=hiDagen(d),u=[...H.U,...(H.fra?[H.fra]:[])].find(u=>u.a<=+s&&u.e>=+s),k=u?.k||d;hiQ='';hiDag=k===hiSiste()?'':k;if(u){const id=k+'|'+Math.round(u.a);hiAapen.set(id,true);hiAlt.add(id)}draw()}};
// Bare overskriften og listen byttes mens du skriver, så feltet beholder fokus og siden ikke tegnes for hver bokstav.
document.addEventListener('input',e=>{if(e.target.id!=='hiq')return;hiQ=e.target.value;hiSok=1;const t=document.createElement('template'),h=$('hiu')?.previousElementSibling?.querySelector('.t>div');t.innerHTML=msHistorie();const ny=t.content.getElementById('hiu'),nh=t.content.querySelector('.t>div');if(!h||!ny||!nh)return draw();h.replaceWith(nh);$('hiu').replaceWith(ny)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&hiKal&&!$('dlg').open){hiKal='';draw();$('hikal')?.focus()}});
document.addEventListener('click',e=>{if(hiKal&&!e.target.closest?.('.hiv')){hiKal='';if(page==='musikk')draw()}});
// Én stolpe er med når du går med Tab, og pilene går til neste dag med musikk.
document.addEventListener('keydown',e=>{const b=e.target.closest?.('.hist>button'),d={ArrowLeft:-1,ArrowRight:1}[e.key];if(!b||!d)return;e.preventDefault();const D=[...b.parentNode.children];for(let i=D.indexOf(b)+d;D[i];i+=d)if(!D[i].ariaDisabled){D[i].focus();break}});
document.addEventListener('keydown',e=>{const b=e.target.closest?.('.haag button'),d={ArrowLeft:-7,ArrowRight:7,ArrowUp:-1,ArrowDown:1}[e.key];if(!b||!d)return;e.preventDefault();const D=[...b.closest('.haag').querySelectorAll('button')];for(let i=D.indexOf(b)+d;D[i];i+=d)if(!D[i].ariaDisabled){D[i].focus();break}});
