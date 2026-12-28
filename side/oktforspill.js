/* Øktene til et program som først ble målt som noe annet, og så blir et spill. Settes inn foran start.js av build.py.
   Tiden i spillet står i days[dato].a uansett, men øktene lages bare mens programmet er et spill. Uten dem sto det timer og «0 sessions», og kveldene manglet på Sessions.
   days[dato].f har når programmet var foran. Regelen er den samme som når det måles: et opphold på ti minutter gir en ny økt. */
// Gir øktene som ble lagt til, så de kan tas bort igjen når byttet angres. En dag som alt har en økt i spillet, røres ikke, så det du har slettet eller kortet ned, kommer ikke tilbake.
function oktFraFoer(n){
  const har=store.sess.filter(x=>x.n===n),dager=new Set(har.flatMap(x=>[key(x.s),key(Math.max(x.s,Math.ceil(x.e)-1))])),P=[];for(const k of Object.keys(store.days).sort()){
    const d=store.days[k],L=d?.f&&has(d.f,n)?d.f[n]:null;if(!Array.isArray(L)||dager.has(k))continue;const m0=+from(k);let sum=0;const S=[];
    for(let i=0;i+1<L.length;i+=2)if(L[i+1]>L[i]){S.push([m0+L[i]*1e3,m0+L[i+1]*1e3]);sum+=(L[i+1]-L[i])/60}
    // Raske bytter er slått sammen i f. a har den tiden som faktisk ble målt.
    const del=sum?Math.min(1,(d.a?.[n]||0)/sum):0;for(const[s,e]of S.sort((a,b)=>a[0]-b[0]))P.push({s,e,m:(e-s)/6e4*del});
  }
  const ny=[];for(const{s,e,m}of P){const o=ny.at(-1);if(o&&s-o.e<GAP){if(s-o.e>1e3)o.b.length<200?o.b.push([o.e,s]):o.b[199][1]=s;o.e=Math.max(o.e,e);o.m+=m}else ny.push({n,s,e,m,b:[]})}
  const inn=ny.filter(x=>x.m>0&&!har.some(y=>x.s<y.e+GAP&&x.e>y.s-GAP));if(!inn.length)return inn;
  store.sess.push(...inn);store.sess.sort((a,b)=>a.s-b.s);dirty=true;return inn;
}
// Spill som ble til spill før dette fantes, har timer og ingen økter i det hele tatt. Gjøres én gang (store.oktfra), ellers kom den eneste økta i et spill tilbake etter at du slettet den.
function oktMangler(){if(store.oktfra)return;store.oktfra=1;dirty=true;const S=new Set(store.sess.map(x=>x.n));for(const n in store.apps)if(!S.has(n)&&catOf(n)==='Spill')oktFraFoer(n)}
const oktTilbake=L=>{if(L.length)store.sess=store.sess.filter(x=>!L.includes(x))};
