/* Øktene til et program som først ble målt som noe annet, og så blir et spill. Settes inn foran start.js av build.py.
   Tiden i spillet står i days[dato].a uansett, men øktene lages bare mens programmet er et spill. Uten dem sto det timer og «0 sessions», og kveldene manglet på Sessions.
   days[dato].f har når programmet var foran. Regelen er den samme som når det måles: et opphold på ti minutter gir en ny økt. */
const oktGml=new WeakMap; // økten slik den var før tid fra før ble lagt til
// Gir øktene som ble lagt til, så de kan tas bort igjen når byttet angres.
// Det du har slettet eller kortet ned, skal aldri komme tilbake. Da er minuttene trukket fra dagen, men f har fortsatt klokkeslettene.
// Derfor må timene stemme: tiden noe var foran, er like lang som tiden alle programmene har til sammen. Mangler det et minutt, er noe slettet, og da lages ingenting i de timene.
// Er timene ikke kjent for alle programmene, må hele dagen stemme.
function oktTimer(d,m0){
  const A=add(Object.values(d.a||{})),T=Array(24).fill(0);for(const n in d.t||{})for(const h in d.t[n])T[h]+=d.t[n][h];const hele=Math.abs(add(T)-A)>=1;
  const del=(L,f=(a,b)=>(b-a)/6e4)=>{const R=Array(24).fill(0);for(const[s,e]of L)for(let a=s;a<e;){const D=new Date(a),b=Math.min(e,D.setMinutes(60,0,0));R[hele?0:new Date(a).getHours()]+=f(a,b);a=b}return R};
  const F=loggSlaaI(Object.values(d.f).filter(Array.isArray).flat(),1),P=[];for(let i=0;i+1<F.length;i+=2)P.push([m0+F[i]*1e3,m0+F[i+1]*1e3]);const U=del(P);
  return{del,tapt:U.map((u,h)=>u-(hele?h?0:A:T[h])),min:n=>hele?[d.a?.[n]||0,...Array(23).fill(0)]:Array.from({length:24},(_,h)=>d.t?.[n]?.[h]||0)};
}
function oktFraFoer(n){
  const har=store.sess.filter(x=>x.n===n),P=[];for(const k of Object.keys(store.days).sort()){
    const d=store.days[k],L=d?.f&&has(d.f,n)?d.f[n]:null;if(!Array.isArray(L)||!(d.a?.[n]>=1))continue;const m0=+from(k),m1=+from(pluss(k,1)),her=har.filter(x=>x.e>m0&&x.s<m1);let S=[];
    for(let i=0;i+1<L.length;i+=2)if(L[i+1]>L[i])S.push([m0+L[i]*1e3,m0+L[i+1]*1e3]);
    for(const x of her)S=S.flatMap(([s,e])=>x.e<=s||x.s>=e?[[s,e]]:[[s,x.s],[x.e,e]].filter(([a,b])=>b-a>=1e3));
    if(!S.length)continue;const{del,tapt,min}=oktTimer(d,m0),mangler=min(n),fri=del(S);
    for(const x of her){const hel=Math.max(1,aktiv(x,x.s,x.e));del([[Math.max(x.s,m0),Math.min(x.e,m1)]],(a,b)=>x.m*aktiv(x,a,b)/hel).forEach((m,h)=>mangler[h]-=m)}
    // Raske bytter er slått sammen i f. Minuttene er de som faktisk ble målt.
    const m=B=>add(del(B).map((v,h)=>v&&v*Math.min(1,Math.max(0,mangler[h])/fri[h])));
    const B=[];for(const x of S.sort((a,b)=>a[0]-b[0])){const b=B.at(-1);b&&x[0]-b.at(-1)[1]<GAP?b.push(x):B.push([x])}
    for(const b of B)if(m(b)>=1&&Math.abs(add(del(b).map((v,h)=>v&&tapt[h])))<1)for(const x of b)P.push({s:x[0],e:x[1],m:m([x])});
  }
  const ny=[],hopp=(b,a,e)=>{if(e-a>1e3)pauseInn(b,a,e);return b};
  for(const{s,e,m}of P){const o=ny.at(-1);if(!(m>0))continue;if(o&&s-o.e<GAP&&!har.some(x=>x.s>=o.e-1e3&&x.e<=s+1e3)){hopp(o.b,o.e,s);o.e=Math.max(o.e,e);o.m+=m}else ny.push({n,s,e,m,b:[]})}
  if(!ny.length)return ny;
  // Ligger det tett inntil en økt som finnes, er det den samme økten.
  const inn=[],ut=new Set;for(const y of ny){
    const i=inn.findIndex(x=>y.s-x.e<GAP&&x.s-y.e<GAP),x=i<0?har.find(x=>!ut.has(x)&&y.s-x.e<GAP&&x.s-y.e<GAP):inn[i];if(!x){inn.push(y);continue}
    const[a,b]=x.s<=y.s?[x,y]:[y,x],z={...x,s:a.s,e:Math.max(a.e,b.e),m:x.m+y.m,b:pauseKort([...hopp([...(a.b||[])],a.e,b.s),...(b.b||[])],Math.max(PAUSEMAKS,a.b?.length||0,b.b?.length||0))};
    if(x.j&&a===y)z.j=x.j.map((p,i)=>i?p:[y.s,p[1],p[2]+y.m,p[3],p[4]]);
    if(i<0){ut.add(x);oktGml.set(z,x);inn.push(z)}else{if(oktGml.has(x))oktGml.set(z,oktGml.get(x));inn[i]=z}
  }
  store.sess=[...store.sess.filter(x=>!ut.has(x)),...inn].sort((a,b)=>a.s-b.s);dirty=true;return inn;
}
// Spill som ble til spill før dette fantes, har timer uten økter. Gjøres én gang. 1 tok bare spillene uten en eneste økt, så et spill med én kort økt etter byttet fikk aldri de gamle («Longest 4 min»). 2 tar resten.
function oktMangler(){if(store.oktfra>=2)return;store.oktfra=2;dirty=true;const inn=new Set;for(const n in store.apps)if(catOf(n)==='Spill')for(const x of oktFraFoer(n))inn.add(x);
  // En gammel økt er ikke en nyhet, så den skal ikke meldes som ny rekord.
  const x=store.sess.findLast(x=>catOf(x.n)==='Spill'&&x.m>=1);if(inn.has(x)&&store.varselMinne)store.varselMinne.o=x.s}
const oktTilbake=L=>{if(L.length)store.sess=[...store.sess.filter(x=>!L.includes(x)),...L.map(x=>oktGml.get(x)).filter(Boolean)].sort((a,b)=>a.s-b.s)};
