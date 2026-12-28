/* Hvor lenge du blir i hvert program, når det først ble brukt den dagen, og når sist. Til PC time. Bare lagring og lesing, ingenting vises her. Settes inn foran start.js av build.py.
   Svaret ligger i days[dato].f så lenge tidene der er nøyaktige. Etter 90 dager gjøres de grovere (loggRydd i logg.js), og rett før det skrives summen til
   days[dato].fs = {program: [ganger, sekunder til sammen, første, siste, siste i kvelden før]}. Tidene er sekunder etter midnatt som i f, og -1 er ingen.
   Bruk pbDag, pbForstType og pbSiste. De gir det samme før og etter, og skjulte programmer er aldri med. */
const PBMIN=10;
// Når kvelden før tok slutt, i sekunder etter midnatt. 0 når den var over før midnatt. Samme regel som pcSpenn: et opphold på tre timer skiller to kvelder.
function pbNatt(k){
  const m=+from(k),til=+from(pluss(k,1)),K=[];for(const[a,b]of(store.pc||[]).filter(x=>Array.isArray(x)&&x[1]>=x[0]&&x[1]>m-1728e5&&x[0]<til).sort((x,y)=>x[0]-y[0])){const s=K.at(-1);if(s&&a-s[1]<108e5)s[1]=Math.max(s[1],b);else K.push([a,b])}
  return Math.max(0,...K.filter(([a,b])=>b>m&&key(new Date(a).getHours()<4?a-144e5:a)<k).map(([,b])=>(Math.min(til,b)-m)/1e3+1));
}
// Regner ut dagen fra de nøyaktige tidene. Et stykke som går over midnatt, er én gang, og teller på dagen det begynte.
function pbRegn(k){
  const F=store.days[k]?.f,ut={};if(!F)return ut;const natt=pbNatt(k),i=pluss(k,-1),G=store.days[i]?.f,lengde=Math.round((+from(k)-+from(i))/1e3);
  for(const n in F){
    if(catOf(n)===HIDE)continue;const L=F[n],R=[0,0,-1,-1,-1],over=G&&has(G,n)&&G[n].some((v,j)=>j%2&&v>=lengde);
    for(let j=0;j+1<L.length;j+=2){const a=L[j],b=L[j+1];if(b-a<PBMIN)continue;if(!(a===0&&over))R[0]++;R[1]+=b-a;if(a<natt)R[4]=Math.max(R[4],b);else{R[2]=R[2]<0?a:Math.min(R[2],a);R[3]=Math.max(R[3],b)}}
    // Korte bytter kan være slått sammen i f. a måler bare den faktiske tiden.
    const min=store.days[k].a?.[n];
    if(Number.isFinite(min)&&min>=0)R[1]=Math.min(R[1],Math.round(min*60));
    if(R[1])ut[n]=R;
  }
  return ut;
}
// Kalles rett før tidene fram til fg gjøres grovere. Dagen fg tas også, for den trenger dagen før mens den er nøyaktig.
function pbTaVare(fg){for(const k in store.days){const d=store.days[k];if(k<=fg&&d.f&&!d.fk&&!d.fs){const S=pbRegn(k);if(Object.keys(S).length){d.fs=S;dirty=true}}}}
// {program: [ganger, sekunder, første, siste, siste i kvelden før]}, eller null for en dag uten nøyaktige tider.
function pbDag(k){
  const d=store.days[k];if(!d)return null;// Er dagen før gjort grovere, ser vi ikke lenger om et stykke begynte der. Da gjelder det som ble regnet ut mens den var nøyaktig.
  if(d.f&&!d.fk&&!(d.fs&&store.days[pluss(k,-1)]?.fk))return pbRegn(k);if(!d.fs)return null;return Object.fromEntries(Object.entries(d.fs).filter(([n])=>catOf(n)!==HIDE));
}
// {type: når den begynte den dagen}, som tidspunkt. Det du gjorde etter midnatt kvelden før, er ikke en ny dag.
function pbForstType(k){const S=pbDag(k);if(!S)return null;const ut={},m=+from(k);for(const n in S)if(S[n][2]>=0){const c=catOf(n),t=m+S[n][2]*1e3;if(!(ut[c]<=t))ut[c]=t}return ut}
// [program, tidspunkt] for det siste du gjorde den kvelden, også etter midnatt.
function pbSiste(k){
  let ut=null;for(const[q,i]of[[k,3],[pluss(k,1),4]]){const S=pbDag(q)||{},m=+from(q);for(const n in S)if(S[n][i]>=0&&!(ut?.[1]>=m+S[n][i]*1e3))ut=[n,m+S[n][i]*1e3]}return ut;
}
// Når to navn blir ett program.
function pbFlytt(d,g,n){
  if(!loggObj(d.fs)||!has(d.fs,g))return;const a=d.fs[g],b=d.fs[n];delete d.fs[g];d.fs[n]=!b?a:[a[0]+b[0],a[1]+b[1],a[2]<0?b[2]:b[2]<0?a[2]:Math.min(a[2],b[2]),Math.max(a[3],b[3]),Math.max(a[4],b[4])];
}
function pbRens(s){for(const d of Object.values(s.days)){if(!loggObj(d)||d.fs===undefined)continue;if(!loggObj(d.fs)){delete d.fs;continue}for(const n in d.fs){const L=d.fs[n];if(!(Array.isArray(L)&&L.length===5&&L.every(v=>Number.isFinite(v)&&v>=-1)&&L[0]>=0&&L[1]>0))delete d.fs[n]}}}
