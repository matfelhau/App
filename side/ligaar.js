/* League: nederst i Year. Medaljer for hver uke, forspranget måned for måned, og hverdager mot helger. Settes inn foran start.js av build.py. */
// Plassene uke for uke, eldst først: {u, L: de som spilte, best først, h: uka i ligaen, hvis den er der}. Siden for et spill bruker den samme listen til ukene det vant.
function lgPlasser(l,aar=0){
  const ok=lgOk(!!l?.app),ut=[],nå=mandag(Date.now());
  for(let u=lgHelUke();u&&u<nå;u=pluss(u,7)){if(aar&&lgAar(u)!==aar)continue;const h=l?.hist.find(h=>h.u===u),L=h?h.m?h.L.filter(n=>minutter(n,u,7)>=1):[]:rank(lgUkeSum(u,ok)).filter(x=>x[1]>=1).map(x=>x[0]);if(L.length)ut.push({u,L,h})}
  return ut;
}
function lgMedaljer(l,aar){
  const P=lgPlasser(l,aar),ok=lgOk(!!l.app);if(!P.length)return'';const M=new Map;for(const p of P)p.L.slice(0,3).forEach((n,i)=>{if(ok(n))(M.get(n)||M.set(n,[0,0,0]).get(n))[i]++});
  const T=[...M].sort(([a,x],[b,y])=>y[0]-x[0]||y[1]-x[1]||y[2]-x[2]||a.localeCompare(b,'en')),V=lgMedAlle?T:T.slice(0,8);if(!T.length)return'';
  return`<section>${hdr(`Medals in ${aar}`,fl(P.length,'whole week'),T.length>8?`<button class="lnk" data-do="lgmedalle">${lgMedAlle?'Show fewer':`Show all ${T.length}`}</button>`:'')}<table class="lym"><thead><tr><th>${l.app?'Program':'Game'}</th>${['First','Second','Third'].map((t,i)=>`<th title="${t}"><i class="lymd${i+1}" role="img" aria-label="${t}"></i></th>`).join('')}</tr></thead><tbody>${V.map(([n,x],i)=>`<tr><td><span><em>${i+1}</em>${ico(n)}<span class="el">${lgNavn(l,n)}</span></span></td>${x.map(v=>`<td>${v||'<span class="m">–</span>'}</td>`).join('')}</tr>`).join('')}</tbody></table></section>`;
}
let lgMedAlle=false;
// De to med flest timer i året, måned for måned.
function lgMaaneder(l,aar,D){
  const M=new Map,S=new Map;for(const[k,n,m]of D){const i=+k.slice(5,7)-1;(M.get(i)||M.set(i,new Map).get(i)).set(n,(M.get(i).get(n)||0)+m);S.set(n,(S.get(n)||0)+m)}
  const T=rank(S).filter(x=>x[1]>=1).slice(0,2).map(x=>x[0]),I=[...M.keys()].sort((a,b)=>a-b);if(T.length<2||I.length<2)return'';
  const R=[];for(let i=I[0];i<=I.at(-1);i++){const a=Math.floor((M.get(i)?.get(T[0])||0)+1e-6),b=Math.floor((M.get(i)?.get(T[1])||0)+1e-6);R.push({i,a,b,d:a-b})}
  const F=ulikeFarger(T),mx=Math.max(1,...R.map(r=>Math.abs(r.d))),v=R.filter(r=>r.d>0).length,w=R.filter(r=>r.d<0).length,best=v>=w?0:1,navn=i=>fmt(new Date(aar,i,1),{month:'long'}),s=(r,j)=>{const på=j?r.d<0:r.d>0;return`<div class="${j?'h':''}">${på?`<i style="--w:${(Math.abs(r.d)/mx).toFixed(4)};background:${F[j]}"></i><b>${dur(Math.abs(r.d))}</b>`:''}</div>`};
  return`<section>${hdr(`${esc(vis(T[0]))} against ${esc(vis(T[1]))}`,v===w?`${fl(v,'month')} each`:`${esc(vis(T[best]))} was ahead in ${best?w:v} of ${fl(R.length,'month')}`)}<div class="lmn"><p>${ico(T[0])}<b class="el">${esc(vis(T[0]))} ahead</b></p><span></span><p>${ico(T[1])}<b class="el">${esc(vis(T[1]))} ahead</b></p>${R.map(r=>`<div class="lmnr" tabindex="0" data-tip="${esc(`${navn(r.i)}\n\u0001${T[0]}\t${dur(r.a)}\n\u0001${T[1]}\t${dur(r.b)}`)}">${s(r,0)}<span class="m">${fmt(new Date(aar,r.i,1),{month:'short'})}</span>${s(r,1)}</div>`).join('')}</div></section>`;
}
function lgHelger(l,aar,D){
  const X=[new Map,new Map];for(const[k,n,m]of D){const M=X[(from(k).getDay()+6)%7>4?1:0];M.set(n,(M.get(n)||0)+m)}const L=X.map(M=>rank(M).filter(x=>x[1]>=1).slice(0,LAG));if(!L[0].length||!L[1].length)return'';
  return`<section>${hdr(`Weekdays and weekends in ${aar}`,'')}<div class="lbg">${L.map((R,i)=>`<div><p class="lbt"><b>${i?'Saturday and Sunday':'Monday to Friday'}</b></p>${R.map(([n,m],j)=>`<div class="hl"><em>${j+1}</em>${ico(n)}<b class="el">${l.app?esc(vis(n)):tilSpill(n)}</b><b>${dur(m)}</b></div>`).join('')}</div>`).join('')}</div></section>`;
}
function lgAarMer(l,aar=lgAar(l.uke)){
  const ok=lgOk(!!l.app),D=[],idag=key(dayAt(0));for(const k in store.days)if(k<=idag&&k.startsWith(aar+'-'))for(const[n,m]of Object.entries(store.days[k]?.a||{}))if(m>0&&ok(n))D.push([k,n,m]);
  return lgMedaljer(l,aar)+lgMaaneder(l,aar,D)+lgHelger(l,aar,D);
}
// Radene som forsvinner, står i en egen tabell til avsnittet er lukket, for en rad kan ikke stå utenfor en tabell. Hodet er med uten høyde, for det gir bredden på kolonnene.
const LGADO={lgmedalle:()=>gqFold('#view>section:has(>.lym)',()=>1,()=>{lgMedAlle=!lgMedAlle;draw()},g=>{const t=g.querySelector('.lym').cloneNode(),b=document.createElement('tbody'),h=g.querySelector('.lym thead');t.style.marginTop=0;h.style.visibility='collapse';b.append(...glAlle('.lym tbody tr',g).slice(8));t.append(h,b);return[t]})};
