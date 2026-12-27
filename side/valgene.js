/* Små valg fra Mathias på Games, PC time, Sessions, Cards og Shortcuts. Settes inn foran start.js av build.py. */
// Bytte graf med ett trykk.
const grainValg=(g,K)=>`<div class="ss gv" id="grain" role="group" aria-label="Show chart">${K.map(k=>`<button data-do="grain" data-id="${k}" aria-pressed="${k===g}">${{s:'Compare',t:'Hour',d:'Day',u:'Week',m:'Month'}[k]}</button>`).join('')}</div>`;
// Så lenge pleier du å spille: snittet av de siste tjue øktene på minst fem minutter. Med færre enn tre sies ingenting.
const pleier=n=>{const L=gameSess().filter(x=>x.n===n&&x.m>=5&&Date.now()-x.e>=GAP).slice(-20);return L.length>=3?add(L.map(x=>x.m))/L.length:0};
const oktLinje=(n,m)=>{const p=pleier(n);return p?`<div class="usu">${bar(m/p*100)}<div class="m"><span>${dur(m)} so far</span><span>Usually ${dur(p)}</span></div></div>`:''};
// Veien til neste kort, som en stripe med det neste kortet i enden.
const nesteKort=m=>{const o=over(m),r=o||RANG[0];return`<div class="nk">${bar(o?m/o[1]/.6:100)}<span>${o?`${nf(Math.floor(Math.round(m)/60))} of ${o[1]} h`:'Holo'}</span><i style="background:linear-gradient(135deg,${r[3]})" title="${o?`Next: ${o[0].toLowerCase()} card`:'Holo card'}"></i></div>`};
// Øktene som var de lengste i spillet da de ble spilt, etter minst tre økter.
function rekorder(){const T=new Map,R=new Set;for(const x of gameSess()){const t=T.get(x.n)||[0,0];if(t[0]>=3&&Math.round(x.m)>Math.round(t[1]))R.add(x);T.set(x.n,[t[0]+1,Math.max(t[1],x.m)])}return R}
// Pausene på en dag: hull på minst fem minutter mellom to økter. L er øktene, P gjør et tidspunkt om til prosent av dagen.
function pauser(L,P){let slutt=0;const H=[];for(const x of[...L].sort((a,b)=>a.s-b.s)){if(slutt&&x.s-slutt>=3e5)H.push([slutt,x.s]);slutt=Math.max(slutt,x.e)}return H.map(([a,b])=>`<em data-tip="${dur((b-a)/6e4)} break" style="left:${P(a)}%;width:${P(b)-P(a)}%"></em>`).join('')}
// Øktene under fem minutter samles på én linje når det er minst to av dem på samme dag.
let korteVis='';
const erKort=x=>x.m<5;
function dagRader(k,S,rad,naa){
  const K=S.filter(x=>erKort(x)&&!naa(x));if(K.length<2)return S.map(rad).join('');
  const op=korteVis===k;return S.filter(x=>!K.includes(x)).map(rad).join('')+`<button class="ok kte" data-do="korte" data-id="${k}" aria-expanded="${op}"><div class="n"><i class="app">${ic('chevron-down')}</i><b>${K.length} short sessions</b></div><span></span><span>${dur(add(K.map(x=>x.m)))}</span></button>`+(op?K.map(rad).join(''):'');
}
// En side uten innhold: ikon, overskrift, hva som skal til, og en knapp til neste steg.
const tomSide=(i,t,s,k='')=>`<div class="tms"><i>${ic(i)}</i><b>${t}</b><p>${s}</p>${k}</div>`,seSpill='<a class="bt bk" href="#spill">See your games</a>';
// Har snarveien et vindu åpent nå? Windows gir navnet på programfilen, og Steam sitt vindu eies av steamwebhelper.
// vinduTil gir navnet på programfilen som har vinduet, eller ''.
// Snarveien kan ha fått et eget navn. snProg gir navnet på programmet bak den.
const snProg=l=>/^app:/.test(l.u)&&start.find(a=>a.id===l.u.slice(4))?.n||/^[a-z]:\\/i.test(l.u)&&Object.keys(store.apps).find(a=>store.apps[a].p&&store.apps[a].p.toLowerCase()===l.u.toLowerCase())||typeof l.p==='string'&&l.p||l.n;
const vinduTil=l=>{if(!child||!/^(app:|[a-z]:\\)/i.test(l.u))return'';const N=snProg(l),e=filnavn(N),n=N.toLowerCase().replace(/\s+/g,'');return[e,n,n==='steam'?'steamwebhelper':''].find(x=>x&&VINDU.has(x))||''},erApen=l=>demo?['Steam','Discord'].includes(snProg(l)):!!vinduTil(l);
// Et kort som nettopp fikk ny ramme, lyser i tre dager.
const nyRamme=x=>{const r=rang(x.m);if(r===TOM)return false;const d=kvLop(x.n,x.serie).nar[r[0]];return!!d&&-until(d[0])<3};
// Pek på et spill: hva du har spilt, sist, siste uke og lengste økt.
function spillInfo(n){
  const x=samling().find(x=>x.n===n);if(!x)return'';const u=span(6,0,'a:'+n);
  return`<div class="xh">${ico(n)}<div><b>${esc(n)}</b><span>${dur(x.m)}${playing()?.n===n?', playing now':x.at===null?'':`, last played ${lav(near(-x.at))}`}</span></div></div><div><span>Last 7 days</span><b>${u>=1?dur(u):'–'}</b></div><div><span>Longest session</span><b>${x.long>=1?dur(x.long):'–'}</b></div>${u>=1?ukeKurve(n,0,'var(--gr)'):''}`;
}
const pekSpill=e=>{const r=e?.closest('#view')&&!e.closest('.kort,select,.bt,[data-lhvem],.dgr .mu')&&(e.closest('[data-spill]')||e.closest('.pr.ik,.n,.mu>div,.hl,.vei')?.querySelector('[data-spill]'));return r||null};
const VALGDO={grain:k=>{grain=k;draw()},korte:k=>{korteVis=korteVis===k?'':k;draw()}};
