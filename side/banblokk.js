/* Tidslinjen i feltet for det du bygger: korte bytter samles i færre og bredere blokker, og et trykk viser alt i blokken. Settes inn foran start.js av build.py. */
// L: {n, s, e, m} etter klokka, i tid. En blokk er {s, e, P: programmene med minutter, D: stykkene}. Er du borte lenge nok, begynner en ny.
const BNDEL=12;let banV=0;
const bnMest=x=>rank(x.P)[0][0];
function bnSamle(L,a,b){
  const min=(b-a)/BNDEL,hull=Math.max(6e5,min/3),B=L.map(x=>({s:x.s,e:x.e,P:new Map([[x.n,x.m]]),D:[x]})),
    slaa=i=>{const[x,y]=B.splice(i,2);for(const[n,m]of y.P)x.P.set(n,(x.P.get(n)||0)+m);B.splice(i,0,{s:x.s,e:Math.max(x.e,y.e),P:x.P,D:[...x.D,...y.D]})},nær=i=>B[i]&&B[i+1]&&B[i+1].s-B[i].e<=hull;
  // Den korteste først, inn i naboen med det samme programmet, ellers i den korteste av dem.
  for(;;){
    let k=-1;B.forEach((x,i)=>{if(x.e-x.s<min&&(nær(i-1)||nær(i))&&(k<0||x.e-x.s<B[k].e-B[k].s))k=i});if(k<0)break;
    const f=nær(k-1),n=nær(k),t=bnMest(B[k]),lik=i=>bnMest(B[i])===t,l=i=>B[i].e-B[i].s;slaa(!n||f&&(lik(k-1)||!lik(k+1)&&l(k-1)<=l(k+1))?k-1:k);
  }
  for(let i=0;i<B.length-1;)nær(i)&&bnMest(B[i])===bnMest(B[i+1])?slaa(i):i++;
  return B;
}
const bnKl=x=>`${klok(x.s)} to ${klok(x.e)}`;
// Blokkene til baner(). Tallet i hintet er tiden programmet var foran.
const bnBlokker=B=>B.map(x=>{const n=bnMest(x),R=rank(x.P);return[x.s,x.e,dgFarge(n),`${ico(n)}<b class="el">${esc(vis(n))}</b>`,`${bnKl(x)}${R.slice(0,4).map(([n,m])=>`\n${vis(n)}\t${dur(m)}`).join('')}${R.length>4?`\nand ${R.length-4} more`:''}`,x.s]});
function bnUnder(B){
  const x=B.find(x=>x.s===banV);if(!x)return'';const R=rank(x.P),l=x.e-x.s,S=R.slice(0,8);
  return`<div class="bnu"><div class="bnh"><b>${bnKl(x)}</b><span class="m">${fl(R.length,'program')}</span><button class="bt ikon liten" data-do="banvis" data-id="${x.s}" aria-label="Close" title="Close">${ic('x')}</button></div><p class="bns" aria-hidden="true">${x.D.map(d=>`<i style="left:${((d.s-x.s)/l*100).toFixed(2)}%;width:${((d.e-d.s)/l*100).toFixed(2)}%;--q:${dgFarge(d.n)}"></i>`).join('')}</p><div class="bnl">${S.map(([n,m])=>`<div style="--q:${dgFarge(n)}">${ico(n)}<b class="el">${esc(vis(n))}</b>${bar(m/R[0][1]*100)}<span>${dur(m)}</span></div>`).join('')}</div>${R.length>8?`<p class="m">and ${R.length-8} more, ${dur(add(R.slice(8).map(r=>r[1])))}</p>`:''}</div>`;
}
/* ---------- Korte kjøringer ---------- */
// Økter som bare har jobbet i korte stykker i dag, minst tre ganger, er som regel noe som starter av seg selv. De får en rolig rad, ikke det store feltet.
function aiKorte(w,k=key(Date.now())){
  const d=store.days[k],t0=+from(k),R=[];for(const id in d?.akt||{}){if(d.ak?.[id]?.[1]!==w||!Array.isArray(d.akt[id]))continue;const U=loggSlaaI(d.akt[id],300),P=[];for(let i=0;i+1<U.length;i+=2)P.push([t0+U[i]*1e3,t0+U[i+1]*1e3]);if(P.length>=3&&P.every(([s,e])=>e-s<AIMINST*6e4))R.push(...P)}
  return R.sort((x,y)=>x[0]-y[0]);
}
const BNDO={banvis:s=>{banV=banV===+s?0:+s;draw();document.querySelector(`.bnd [data-do=banvis][data-id="${s}"]`)?.focus({preventScroll:true})}};
