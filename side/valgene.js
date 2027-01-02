/* Små valg fra Mathias på Games, PC time, Sessions, Cards og Shortcuts. Settes inn foran start.js av build.py. */
// Bytte graf med ett trykk.
const grainValg=(g,K)=>`<div class="ss gv" id="grain" role="group" aria-label="Show chart">${K.map(k=>`<button data-do="grain" data-id="${k}" aria-pressed="${k===g}">${{s:'Period',t:'Hour',d:'Day',u:'Week',m:'Month'}[k]}</button>`).join('')}</div>`;
// Så lenge pleier du å spille: snittet av de siste tjue øktene på minst fem minutter. Med færre enn tre sies ingenting.
const pleier=n=>{const L=gameSess().filter(x=>x.n===n&&x.m>=5&&Date.now()-x.e>=GAP).slice(-20);return L.length>=3?add(L.map(x=>x.m))/L.length:0};
const oktLinje=(n,m)=>{const p=pleier(n);return p?`<div class="usu">${bar(m/p*100)}<div class="m"><span>${dur(m)} so far</span><span>Usually ${dur(p)}</span></div></div>`:''};
// Veien til neste kort, som en stripe med det neste kortet i enden.
const nesteKort=m=>{const o=over(m),r=o||RANG[0];return`<div class="nk">${bar(o?m/o[1]/.6:100)}<span>${o?`${nf(Math.floor(Math.round(m)/60))} of ${nf(o[1])} h`:r[0]}</span><i style="background:linear-gradient(135deg,${r[3]})" title="${o?`Next: ${o[0].toLowerCase()} card`:r[0]+' card'}"></i></div>`};
// Øktene som var de lengste i spillet da de ble spilt, etter minst tre økter.
function rekorder(){const T=new Map,R=new Set;for(const x of gameSess()){const t=T.get(x.n)||[0,0];if(t[0]>=3&&visMin(x.m)>visMin(t[1]))R.add(x);T.set(x.n,[t[0]+1,Math.max(t[1],x.m)])}return R}
// Pausene på en dag: hull på minst fem minutter mellom to økter. L er øktene, P gjør et tidspunkt om til prosent av dagen.
function pauser(L,P){let slutt=0;const H=[];for(const x of[...L].sort((a,b)=>a.s-b.s)){if(slutt&&x.s-slutt>=3e5)H.push([slutt,x.s]);slutt=Math.max(slutt,x.e)}return H.map(([a,b])=>`<em data-tip="${dur((b-a)/6e4)} break" style="left:${P(a)}%;width:${P(b)-P(a)}%"></em>`).join('')}
// Øktene under fem minutter samles på én linje når det er minst to av dem på samme dag.
let korteVis='';
const erKort=x=>x.m<5;
function dagRader(k,S,rad,naa){
  const K=S.filter(x=>erKort(x)&&!naa(x));if(K.length<2)return S.map(rad).join('');
  const op=korteVis===k;return S.filter(x=>!K.includes(x)).map(rad).join('')+`<button class="ok kte" data-do="korte" data-id="${k}" aria-expanded="${op}"><div class="n"><i class="app">${ic('chevron-down')}</i><b>${K.length} short sessions</b></div><span></span><span>${dur(add(K.map(x=>x.m)))}</span></button>`+(op?K.map(rad).join(''):'');
}
// En side uten innhold: ikon, overskrift, hva som skal til, og en knapp til neste steg. farge 'tmok' gir grønt merke, når tomt er bra.
// Er en hel side tom, står beskjeden midt på den, både bortover og nedover, med baner rundt merket. En overskrift, faner og valg over den blir stående øverst. Banene står stille, for siden tegnes ofte på nytt.
function midtTom(){
  const T='.tms,.sbtom,.pasm,.empty:not([aria-busy])',U='.skjul,[hidden],.aprfn,.aikr',barn=e=>[...e.children].filter(e=>!e.matches('.t,.sktopp,.iqtopp,.iqhv,.skf[aria-expanded=false],.skjul,[hidden]')),S=[...$('view').children].filter(e=>e.childElementCount&&!e.matches(U));let s=S.length===1&&S[0].matches('section,.aprch')?S[0]:null,K=s?s.matches(T)?[s]:barn(s):[];
  if(K.length===1&&K[0].matches('.iqr,.aprch')){s=K[0];K=barn(s)}
  // Står det noe over beskjeden, som faner eller en topp, får den resten av siden.
  const e=S.at(-1),sist=S.length>1&&e.tagName==='SECTION'&&e.lastElementChild?.matches('.tms')&&barn(e).length===1;
  $('main').classList.toggle('midt',sist||K.length===1&&K[0].matches(T)&&(K[0]===s||[...s.childNodes].every(n=>n.nodeType!==3||!n.data.trim())));
  // Høyst én blå knapp om gangen: er det en annen blå på siden, er New chat øverst hvit. Her, og ikke i CSS, for en :has på hele siden gjør alt tregere.
  if(page==='ai'&&document.querySelector('#iqflere,#view .tms .bk,#view .tms [data-do=ainy]'))for(const e of document.querySelectorAll('#head :is([data-do=ainy],[data-do=aiveny])'))e.classList.remove('bk');
}
// Banene er bare pynt. Den ytterste vises når beskjeden har hele siden. Merket kommer inn én gang, i glInnSide.
const TOMBANE='<svg class="tmsb" viewBox="-190 -190 380 380" aria-hidden="true"><circle r="104"/><circle r="190"/><circle cx="-181" cy="-58" r="7" fill="#d97757"/><circle cx="188" cy="28" r="7" fill="#6a3ee0"/><circle cx="74" cy="-73" r="5" fill="#2f6df0"/></svg>';
const tomSide=(i,t,s,k='',farge='')=>`<div class="tms"><i${farge?` class="${farge}"`:''}>${TOMBANE}${ic(i)}</i><b>${t}</b>${s?`<p>${s}</p>`:''}${k}</div>`,seSpill='<a class="bt bk" href="#spill">See your games</a>';
// Har snarveien et vindu åpent nå? Windows gir navnet på programfilen, og Steam sitt vindu eies av steamwebhelper.
// vinduTil gir navnet på programfilen som har vinduet, eller ''.
// Snarveien kan ha fått et eget navn. snProg gir navnet på programmet bak den.
const snProg=l=>/^app:/.test(l.u)&&start.find(a=>a.id===l.u.slice(4))?.n||/^[a-z]:\\/i.test(l.u)&&Object.keys(store.apps).find(a=>store.apps[a].p&&store.apps[a].p.toLowerCase()===l.u.toLowerCase())||typeof l.p==='string'&&l.p||l.n;
const vinduTil=l=>{if(!child||!/^(app:|[a-z]:\\)/i.test(l.u))return'';const N=snProg(l),e=filnavn(N),n=N.toLowerCase().replace(/\s+/g,'');return[e,n,n==='steam'?'steamwebhelper':''].find(x=>x&&VINDU.has(x))||''},erApen=l=>demo?['Steam','Discord'].includes(snProg(l)):!!vinduTil(l);
// Et navn det ikke er plass til, vises helt når du peker på det eller går dit med Tab. Gjelder alle navn med klassen el, og valget i en nedtrekksliste.
const kuttNavn=e=>{const x=e?.closest?.('#main :is(.el,select)')||(e?.closest?.('#main :is(b,em,small,span)')===e&&kuttStil(e)?e:null);if(!x||x.closest('[title]'))return null;const k=x.matches('select')?x.querySelector('selectedcontent'):x;return k&&(k.scrollWidth>k.clientWidth+1||k.scrollHeight>k.clientHeight+2&&getComputedStyle(k).webkitLineClamp!=='none')?x:null};
// Navn uten klassen el som likevel kuttes: på snarveiene, i War og i Game Market.
const kuttStil=e=>{if(!e||e.scrollWidth<=e.clientWidth+1&&e.scrollHeight<=e.clientHeight+2||!e.textContent.trim())return false;const c=getComputedStyle(e);return c.overflowX==='hidden'&&(c.textOverflow==='ellipsis'||c.webkitLineClamp!=='none')};
const kuttTekst=x=>(x.matches('select')?x.querySelector('selectedcontent')?.innerText||'':x.textContent).replace(/\s+/g,' ').trim();
const kuttFokus=e=>e.matches?.('#main :is(a,button,select):focus-visible')?[e,...e.querySelectorAll('.el,em,small,b,span')].map(kuttNavn).find(Boolean):null;
const pekSpill=e=>{const r=e?.closest('#view,#minespill')&&!e.closest('.kort,select,.bt,[data-lhvem],.dgr .mu,.bsta,.bsv')&&(e.closest('[data-spill]')||e.closest('.pr.ik,.n,.mu>div,.hl,.vei')?.querySelector('[data-spill]'));return r||null};
const VALGDO={grain:k=>{grain=k;draw()},korte:k=>{korteVis=korteVis===k?'':k;draw()}};
