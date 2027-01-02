/* Overview: knappen News, når Claude var i arbeid mens du spilte, uka som bilder, typen rett ved navnet, og økta som går. Settes inn foran start.js av build.py. */
/* ---------- News: det som er på vei, bak én knapp ---------- */
let nyhAapen=false;
// En nyhet er {i: bildet, T, s, og h: siden den åpner eller gjor: [data-do, data-id]}. lukk: [data-do, data-id] gir et kryss. Hver kilde gir en liste av dem. En ny kilde legges til her, og bruker bare det MAYA alt vet.
// Aldri en klokke som teller ned, og ingen nyheter om et spill du har skjult.
const nyhDag=k=>{const d=until(k);return d<2?'tomorrow':`${jDag(k)}, in ${d} days`};
const nyhSlipp=f=>milSlipp().filter(x=>f(x.dager)&&!skjultSpill(x.n)).sort((a,b)=>a.dager-b.dager).map(x=>({i:milIko(x),T:x.n,s:x.dager<1?'Out today':`Comes out ${nyhDag(x.dato)}`,h:sideAdr(x.n)}));
const NYHKILDER=[()=>nyhSlipp(d=>d<1),nalLiga,nalKort,nalUtenom,nyhIgar,nyhUke,nyhRund,nyhAar,()=>nyhSlipp(d=>d>0&&d<=30),
  ()=>(milepaeler()||[]).filter(x=>!x.slipp&&x.dager!==null&&x.dager<=7&&!(x.n&&skjultSpill(x.n))).slice(0,3).map(x=>({i:milIko(x),T:x.T,s:milNår(x),h:'#snart'}))];
const nyheterNaa=()=>!loaded&&!demo?[]:NYHKILDER.flatMap(f=>f());
const nyhRad=x=>{
  const inn=`${x.i}<span><b>${esc(x.T)}</b><small>${esc(x.s)}</small></span>${x.lukk?'':ic('chevron-right')}`,r=x.h?`<a class="nyhi" href="${x.h}">${inn}</a>`:`<button class="nyhi" data-do="${x.gjor[0]}" data-id="${esc(x.gjor[1])}">${inn}</button>`;
  return`<div>${r}${x.lukk?`<button class="bt ikon nyhx" data-do="${x.lukk[0]}" data-id="${esc(x.lukk[1])}" aria-label="Close ${esc(x.T)}">${ic('x')}</button>`:''}</div>`;
};
// Knappen er borte når det ikke er noe. Boksen bruker .kalw og .kal, så den åpnes og lukkes som de andre.
function nyhKnapp(){
  const L=nyheterNaa();if(!L.length){nyhAapen=false;return''}
  return`<span class="kalw nyhw"><button class="bt nyhk" data-do="nyhvis" aria-expanded="${nyhAapen}">${ic('file-text')}News<em>${nf(L.length)}</em></button>${nyhAapen?`<div class="kal nyhl" role="group" aria-label="News">${L.map(nyhRad).join('')}</div>`:''}</span>`;
}
const nyhLukk=()=>{if(nyhAapen){nyhAapen=false;if(page==='oversikt')draw();return true}};
document.addEventListener('click',e=>{if(nyhAapen&&e.target.isConnected&&(!e.target.closest?.('.nyhw')||e.target.closest('.nyhi')))nyhLukk()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nyhLukk())document.querySelector('.nyhk')?.focus()});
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
document.addEventListener('click',e=>{if(!e.target.closest?.('#head.hbs')||e.target.closest('button,a,.nmr,.ctl,.htd')||getSelection()?.toString())return;const x=naaOkt();x?eoGaa(x):location.hash='okter'});
const DPDO={nyhvis:()=>{nyhAapen=!nyhAapen;draw()},
  typeher:n=>{const b=[...document.querySelectorAll('[data-do=typeher]')].find(x=>x.dataset.id===n)?.getBoundingClientRect();if(b){tittBort();typeMeny(n,b.left,b.bottom+4)}}};
