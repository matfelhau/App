/* Overview: linjen under datoen som bytter, når Claude var i arbeid mens du spilte, uka som bilder, typen rett ved navnet, og økta som går. Settes inn foran start.js av build.py. */
/* ---------- Linjen under datoen ---------- */
// dliNr er teksten som vises. Den bytter hvert tjuende sekund så lenge siden er framme, og står stille mens du peker.
let dliNr=0,dliT=0;
// Klokka du pleier å slutte denne ukedagen: midten av de siste åtte, i hele timer. Trenger fire dager. En kveld som går over midnatt, teller som 24.
function vanligSlutt(k=0){
  const T=like(k).map(d=>{const o=hver(d);for(let i=23;i>=0;i--)if((o[i]||0)>=5)return i+1;return 0}).filter(Boolean).sort((a,b)=>a-b);return T.length>=4?T[Math.floor((T.length-1)/2)]:0;
}
function dagLinjer(){
  const L=[{t:dagLinje()}],s=vanligSlutt(),nå=new Date().getHours(),M=milepaeler()||[],m=M.find(x=>x.dager!==null&&x.dager<=7&&!x.slipp),ute=M.find(x=>x.slipp&&x.dager<=30);
  if(ute)L.push({t:`${ute.T} ${ute.dager>1?'on '+jDag(ute.dato):ute.dager?'tomorrow':'today'}`,h:sideAdr(ute.n)});
  if(m)L.push({t:`${m.T}, ${milNår(m).replace(/^[A-Z](?=[a-z])/,c=>c.toLowerCase())}`,h:'#snart'});
  if(s>nå&&s-nå<=6&&mins(0)>=1)L.push({t:`You usually stop around ${p2(s%24)}:00 on a ${ukedag(0)}`});
  return L.filter((x,i)=>L.findIndex(y=>y.t===x.t)===i);
}
const dliInni=L=>{const x=L[dliNr%L.length];return(x.h?`<a href="${x.h}">${esc(x.t)}</a>`:`<span>${esc(x.t)}</span>`)+(L.length>1?`<span class="dlp">${L.map((_,i)=>`<button data-do="dli" data-id="${i}" aria-label="Line ${i+1} of ${L.length}" aria-pressed="${i===dliNr%L.length}"></button>`).join('')}</span>`:'')};
function dliHtml(){const L=dagLinjer();clearTimeout(dliT);if(L.length>1)dliT=setTimeout(dliBytt,2e4);return`<span class="dli">${dliInni(L)}</span>`}
function dliBytt(){
  const e=document.querySelector('.dli');if(page!=='oversikt'||!e)return;if(!document.hidden&&!e.matches(':hover,:focus-within')){const L=dagLinjer();dliNr=(dliNr+1)%L.length;e.innerHTML=dliInni(L)}dliT=setTimeout(dliBytt,2e4);
}
/* ---------- Claude mens du spilte ---------- */
// Stykkene Claude Code (c) og Codex (x) var i arbeid mellom a og b, i tid. Opphold under fem minutter er samme stykke. Dager før tallet ble lagret, gir ingenting.
function aiMens(k,a,b){
  const d=store.days[k],t0=+from(k),P={};if(!d?.akt||typeof d.akt!=='object')return P;
  for(const[h,V]of[['Claude Code','c'],['Codex','x']].map(([n,q])=>[n,Object.entries(d.akt).filter(([id,L])=>id[0]===q&&Array.isArray(L)).flatMap(x=>x[1])])){const U=loggSlaaI(V,300),R=[];for(let i=0;i+1<U.length;i+=2){const s=Math.max(a,t0+U[i]*1e3),e=Math.min(b,t0+U[i+1]*1e3);if(e-s>=6e4)R.push([s,e])}if(R.length)P[h]=R}
  return P;
}
// Båndene nederst i spillfeltet. o er økta, og P gjør klokka om til plass i grafen.
function aiBaand(k,o,kl,P){
  const v=P(kl(o.s)),b=P(kl(o.e))-v;return b<=0?'':Object.values(aiMens(k,Math.max(o.s,+from(k)),o.e)).flat().map(([s,e])=>`<u class="aib" style="left:${((P(kl(s))-v)/b*100).toFixed(2)}%;width:${((P(kl(e))-P(kl(s)))/b*100).toFixed(2)}%"></u>`).join('');
}
const aiOrd=o=>{const T=new Map;for(let t=o.s;t<o.e;){const k=key(t),n=+from(pluss(k,1));for(const[h,R]of Object.entries(aiMens(k,t,Math.min(n,o.e))))T.set(h,(T.get(h)||0)+add(R.map(x=>x[1]-x[0]))/6e4);t=n}return[...T].map(([h,m])=>ttL(`${h} worked`,dur(m))).join('')};
/* ---------- Uka i bilder ---------- */
function ukeVeggDel(){
  const u=mandag(Date.now()),A=rank(group(dagerSiden(u),0,'c:Spill','a')).filter(x=>x[1]>=1),V=A.length>9?A.slice(0,8):A,R=A.slice(V.length),sum=add(A.map(x=>x[1]));if(!A.length)return`<section>${hdr('Your week in pictures','')}${empty('The first game you play this week shows up here.')}</section>`;
  const M=veggDel([...V.map(x=>x[1]),...(R.length?[add(R.map(x=>x[1]))]:[])].map(t=>Math.max(t,sum*.025)),3.4),st=([x,y,w,h])=>`left:${x.toFixed(3)}%;top:${y.toFixed(3)}%;width:${w.toFixed(3)}%;height:${h.toFixed(3)}%`;
  return`<section>${hdr('Your week in pictures',`${dur(sum)} in ${fl(A.length,'game')} since Monday`,'<a class="bt" href="#uka">Your week</a>')}<div class="vgg ukvg">${V.map(([n,m],i)=>{const x=medNavn(n);VIST.set(x.id,x);return`<a href="${sideAdr(sideFor(x))}" data-spill="${esc(x.id)}" style="${st(M[i])}">${osBilde(x,M[i][2]*3.4<M[i][3])}<span><span class="el">${esc(vis(n))}</span><b>${dur(m)}</b></span></a>`}).join('')}${R.length?`<a class="vgr" href="#uka" style="${st(M[V.length])}"><span><span class="el">${fl(R.length,'other')}</span><b>${dur(add(R.map(x=>x[1])))}</b></span></a>`:''}</div></section>`;
}
/* ---------- Økta som går ---------- */
// Feltet mens du spiller åpner siden for økta. Er den ikke lagret ennå, åpnes Sessions.
const naaOkt=()=>{const G=aapentSpill(),x=G&&store.sess.findLast(x=>x.s<=Date.now()&&x.n===G.n);return x&&x.m>=1&&pagar(x)?x:null};
document.addEventListener('click',e=>{if(!e.target.closest?.('#head.hbs')||e.target.closest('button,a,.nmr,.ctl')||getSelection()?.toString())return;const x=naaOkt();x?eoGaa(x):location.hash='okter'});
const DPDO={dli:i=>{dliNr=+i;const e=document.querySelector('.dli');if(e){e.innerHTML=dliInni(dagLinjer());e.querySelector('[aria-pressed=true]')?.focus()}},
  typeher:n=>{const b=[...document.querySelectorAll('[data-do=typeher]')].find(x=>x.dataset.id===n)?.getBoundingClientRect();if(b){tittBort();typeMeny(n,b.left,b.bottom+4)}}};
