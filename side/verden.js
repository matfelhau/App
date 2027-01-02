/* World: hvor langt timene dine rekker ut i rommet. Ingen tegning her. Settes inn foran start.js av build.py. */
// Regelen, og det eneste stedet den står: én time spilt er 10 000 km. Regn i minutter, og rund først når tallet vises.
const verdenKm=minutter=>minutter*1e4/60;
// Avstandene i rekkefølge, i km. Månen og sola er snittet, Venus og Mars er på det nærmeste.
const VESTEG=[['Around the Earth',40075],['The Moon',384400],['Around Jupiter',449197],['The Moon and back',768800],['James Webb telescope',1500000],['Around the Sun',4371000],['Venus',38000000],['Mars',54600000],['The Sun',149600000]];
const VERUNDT=40075,VEMAANE=384400,VETUR=768800,VEKLAR=.001; // VEKLAR er for brøkdelene i summen, så en avstand er nådd akkurat på kilometeren
const verdenDato=k=>typeof k==='string'&&/^\d{4}-\d\d-\d\d$/.test(k)&&key(from(k))===k;
// Bare spill, og aldri de skjulte. Svaret er navnet spillet har nå, eller '' når det ikke teller. Hvert navn slås opp én gang, for tre år har tusenvis av dem.
function veTeller(){const skjult=nSkjult(),M=new Map;return n=>{let s=M.get(n);if(s===undefined){s=sammeSom(n);if(catOf(s)!=='Spill'||skjult(s)||skjult(n))s='';M.set(n,s)}return s}}
// Hele reisen, regnet av det som er spilt. Ingenting lagres, så en økt som rettes eller slettes, retter reisen også.
// V er dagene du spilte: {k, d: minuttene den dagen, m: minuttene til og med den}. foer er minuttene fra før MAYA, som ikke har noen dag og kommer først. spill er minuttene for hvert spill.
function verdenReise(idag=key(Date.now())){
  if(bibBuf?.VE)return bibBuf.VE;const er=veTeller(),spill=new Map,V=[];let foer=0;
  const ta=(n,min)=>{const s=min>0&&Number.isFinite(min)&&er(n);if(!s)return 0;spill.set(s,(spill.get(s)||0)+min);return min};
  for(const[n,min]of Object.entries(store.foer||{}))foer+=ta(n,min);
  let m=foer;for(const k of Object.keys(store.days).sort()){if(k>idag||!verdenDato(k))continue;let d=0;const a=store.days[k].a;for(const n in a)d+=ta(n,a[n]);if(d>0)V.push({k,d,m:m+=d})}
  const R={V,foer,m,spill,idag};if(bibBuf)bibBuf.VE=R;return R;
}
// Minuttene til og med en dag.
const verdenTil=(R,k)=>k&&k<R.idag?R.V.findLast(v=>v.k<=k)?.m??R.foer:R.m;
const vePassert=km=>VESTEG.filter(s=>s[1]<=km+VEKLAR).length;
// Dagen du passerte en avstand, og spillet du var i akkurat da. null når den ikke er nådd, og {} når den ble nådd i timene fra før MAYA.
function verdenNaar(R,km){
  const m=(km-VEKLAR)*60/1e4;if(R.m<m)return null;if(R.foer>=m)return{};
  const v=R.V.find(v=>v.m>=m);return{k:v.k,n:verdenSpill(v.k,m-(v.m-v.d))};
}
// Spillet etter så mange minutter den dagen: øktene i rekkefølge. En økt over midnatt teller bare med den delen som var den dagen.
function verdenSpill(k,igjen){
  const er=veTeller(),a=+from(k),b=+from(pluss(k,1)),U=new Map;for(const[n,m]of Object.entries(store.days[k]?.a||{}))if(m>0&&er(n))U.set(er(n),(U.get(er(n))||0)+m);
  let sist='';for(const x of store.sess.filter(x=>x.s<b&&x.e>a&&er(x.n)).sort((p,q)=>p.s-q.s)){const m=delAv(x,a,b),n=er(x.n);if(!(m>0))continue;if(igjen<=m)return n;igjen-=m;sist=n;U.set(n,(U.get(n)||0)-m)}
  // Dagen kan ha litt mer tid enn øktene. Er det mye, er en økt borte, og da er det spillet med mest tid uten økt.
  return sist&&igjen<1?sist:[...U].sort((p,q)=>q[1]-p[1])[0]?.[0]||sist;
}
// Hvor langt det er, med den største kjente avstanden, alltid rundet ned.
function veTurer(km,to='Twice'){
  const t=Math.floor((km+VEKLAR)/VETUR),r=Math.floor((km+VEKLAR)/VERUNDT);
  return t>1?`${t===2?to:nf(t)+' times'} to the Moon and back`:t?'To the Moon and back':km+VEKLAR>=VEMAANE?'To the Moon':r>1?`${nf(r)} times around the Earth`:r?'Around the Earth':'';
}
// Det som trengs for raden på Arcade, Overview, boksen ved fanen og linjen nederst: [navnet på neste avstand, km igjen, hvor stor del av veien dit fra forrige]. null når alle er passert.
function veNeste(km){const i=vePassert(km),s=VESTEG[i];if(!s)return null;const fra=i?VESTEG[i-1][1]:0;return{n:s[0],igjen:s[1]-km,del:(km-fra)/(s[1]-fra)}}
const veIgjen=km=>nf(Math.max(1,Math.round(km)))+' km';
const veIdag=R=>R.V.at(-1)?.k===R.idag?verdenKm(R.V.at(-1).d):0;
