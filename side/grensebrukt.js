/* Hvor grensen ble av: uka til Claude og Codex delt på prosjektene, på AI, Time (Mathias valgte A 2.1.2027, natt-100: ai-grense). Settes inn foran start.js av build.py.
   Prosenten kommer fra programmene selv (aigrense.js). Delingen er hvor mye hvert prosjekt skrev og leste første gang i loggene, så den er omtrentlig. Derfor står det bare About, og bare når du peker. */
// Det som ble brukt uten at noe jobbet på PC-en, hører til et annet sted. Det måles mellom to lesinger: g er det som sto fra før, n det nye. Svaret er [når uka nullstilles, prosent].
function gbUte(k,g,n){
  const U=o=>o?.w.find(v=>v[0]>=1440&&!v[3]&&v[2]),a=U(g),b=U(n);if(!b)return undefined;const samme=a&&Math.abs(a[2]-b[2])<72e5,før=samme&&g.u&&Math.abs(g.u[0]-b[2])<72e5?g.u[1]:0,ok=samme&&b[1]>a[1]&&AINAA?.L&&n.t-g.t<72e6&&!AINAA.L.some(r=>r.id[0]===k&&r.e>g.t-3e5)&&!aiOkter(1,0).some(o=>o.a===k&&o.e>g.t-3e5),u=Math.min(b[1],før+(ok?b[1]-a[1]:0));return u>0?[b[2],u]:undefined;
}
// Tokens per prosjekt siden uka begynte. Den første dagen telles bare det som var etter klokkeslettet, regnet av tiden øktene jobbet.
function gbTokens(k,fra){
  const T=new Map,n0=key(fra),s0=(fra-+from(n0))/1e3;for(let d=Math.min(Math.max(0,-until(n0)),14);d>=0;d--){const D=aiDag(d),forste=key(dayAt(d))===n0;if(!D)continue;
    for(const id in D.ax||{}){const a=D.ak?.[id];if(id[0]!==k||!a)continue;let v=(D.ax[id][0]||0)+(D.ax[id][1]||0);if(forste){const L=D.akt?.[id]||[];let alt=0,etter=0;for(let i=0;i+1<L.length;i+=2){alt+=L[i+1]-L[i];etter+=Math.max(0,L[i+1]-Math.max(L[i],s0))}v*=alt?etter/alt:a[2]>=fra?1:0}
      if(v>0){const w=!a[1]||aiBorte(a[1])?'':a[1];T.set(w,(T.get(w)||0)+v)}}}
  return T;
}
const GBMAKS=4;
function gbRader(){
  const R=[];for(const k in AGN){const v=agUke(k);if(!v)continue;const p=Math.min(100,v[1]),T=gbTokens(k,v[2]?v[2]-v[0]*6e4:Date.now()-6048e5),tot=add([...T.values()]),u=store.aigrense?.[k]?.u,ute=!tot?p:u&&v[2]&&Math.abs(u[0]-v[2])<72e5?Math.min(p,u[1]):0;
    R.push({k,v,p,L:[...T].filter(x=>x[0]).map(([w,t])=>[w,(p-ute)*t/tot]).sort((a,b)=>b[1]-a[1]),ute:ute+(tot?(p-ute)*(T.get('')||0)/tot:0)})}
  return R;
}
function gbVis(){
  if(!own||demo)return'';const R=gbRader().filter(r=>r.p>=1);if(!R.length)return'';const S=new Map;for(const r of R)for(const[w,p]of r.L)S.set(w,(S.get(w)||0)+p);
  const P=[...S].sort((a,b)=>b[1]-a[1]).slice(0,GBMAKS).map(x=>x[0]),F=new Map,brukt=new Set;for(const w of P){let c=APRPAL[aprNr(w)];if(brukt.has(c))c=APRPAL.find(x=>!brukt.has(x)&&!P.some(q=>APRPAL[aprNr(q)]===x))||c;brukt.add(c);F.set(w,c)}
  const del=(n,p,f)=>p<.4?'':`<i style="width:${p.toFixed(2)}%;--f:${f}" tabindex="0" role="img" data-tip="${esc(n)}\tAbout ${Math.max(1,Math.round(p))}%"><b>${esc(n)}</b></i>`,ANDRE='light-dark(#6b7280,#6b7280)',noeA=R.some(r=>r.L.some(x=>!F.has(x[0])&&x[1]>=.4)),noeU=R.some(r=>r.ute>=.4);
  return`<section class="gbs">${hdr('Where your limits went','',`<div class="aileg">${P.map(w=>`<span><i style="background:${F.get(w)}"></i><b class="el">${aiNavn(w)}</b></span>`).join('')}${noeA?`<span><i style="background:${ANDRE}"></i><b>Other projects</b></span>`:''}${noeU?`<span><i class="gbu"></i><b>Elsewhere</b></span>`:''}</div>`)}<ul>${R.map(r=>`<li><span>${ico(r.k==='c'?'Claude':'ChatGPT')}${AGN[r.k]}</span><div class="gbb">${r.L.filter(x=>F.has(x[0])).map(([w,p])=>del(aprNavn(w),p,F.get(w))).join('')}${del('Other projects',add(r.L.filter(x=>!F.has(x[0])).map(x=>x[1])),ANDRE)}${del('Elsewhere',r.ute,'').replace('<i ','<i class="gbu" ').replace(';--f:','')}</div><span><b>${agIgjen(r.v)}% left</b>${r.v[2]?`<small>Full again ${agNaar(r.v[2])}</small>`:''}</span></li>`).join('')}</ul></section>`;
}
