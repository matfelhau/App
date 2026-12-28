// dekning[dato]: t programmer, f PC-tall, m musikk. v måling av, p pause, l lytting av,
// u automatisk Steam av. Sekunder fra lokal midnatt, også på døgn med 23 eller 25 timer.
// a og s: siste gode og siste mislykkede lesing av AI og Steam (-1 betyr ingen).
// e: siste feil fra måleskriptet. Vi vet ikke om et opphold var dvale eller lukket app.
// Bare neste vanlige lagring tar med tallene. Ingen navn, ingen egen skriving.
const dekMaks=96,dekLag=new WeakMap(),dekDag=t=>((store.dekning||={})[key(t)]||={});
const dekSek=t=>Math.floor((t-new Date(t).setHours(0,0,0,0))/1000);
// Etter 96 biter beholdes sekundene for de eldste bitene per time i T, F osv.
// Et tomt intervall er ett enkelt svar, uten målbar varighet.
function dekTime(d,f,x,y){
  const H=d[f.toUpperCase()]||=Array(25).fill(0);
  while(x<y){const i=Math.floor(x/3600),b=Math.min(y,(i+1)*3600);H[i]=Math.min(3600,H[i]+b-x);x=b}
}
function dekBit(f,a,b){
  for(;;){
    const d=dekDag(a),mid=new Date(a);mid.setHours(0,0,0,0);
    const start=+mid,neste=mid.setDate(mid.getDate()+1),x=Math.floor((a-start)/1000),y=Math.floor((Math.min(b,neste)-start)/1000);
    const L=d[f]||=[];
    if(!L.length||x>L.at(-1))L.push(x,y);
    else if(x>=L.at(-2))L[L.length-1]=Math.max(y,L.at(-1));
    else d[f]=loggSlaaI([...L,x,y],1);
    // Behold de nyeste bitene uten å fylle lange hull med antatt måling.
    if(d[f].length>dekMaks*2)dekTime(d,f,...d[f].splice(0,2));
    if(b<neste)return;
    a=neste;
  }
}
function dekValg(t=Date.now()){
  if(!loaded||demo||!own)return;
  let r=dekLag.get(store);if(!r)dekLag.set(store,r={});
  const av=store.off?'v':pauset?'p':'',valg=av+(store.lyttav?'l':'')+(r.steam===false?'u':'');
  if(r.valg!==valg){
    for(const f of r.valg||'')if(!valg.includes(f))dekBit(f,r[f]<=t&&t-r[f]<15000?r[f]:t,t);
    for(const f of valg)if(!r.valg?.includes(f))r[f]=t;
    if(av!==r.av){delete r.t;delete r.f;delete r.m}
    if(store.lyttav)delete r.m;
    r.av=av;r.valg=valg;
  }
  for(const f of valg){dekBit(f,r[f]<=t&&t-r[f]<15000?r[f]:t,t);r[f]=t}
  return r;
}
function dekSteam(paa){const r=dekValg();if(r){r.steam=paa;dekValg()}}
function dekMaal(k,t=Date.now()){
  const f=k==='mu'||k==='mt'?'m':k;
  if(!['t','f','m','e'].includes(f))return;
  const r=dekValg(t);if(!r||r.av)return;
  if(f==='e'){dekDag(t).e=dekSek(t);delete r.t;return}
  if(f==='m'&&store.lyttav)return;
  const a=r[f],grense=f==='t'?10:f==='f'?25:playing()?40:25;
  dekBit(f,a<=t&&t-a<=grense*1000?a:t,t);r[f]=t;
}
function dekLes(s,f,ok,t=Date.now()){
  if(s!==store||!loaded||demo||!own)return;
  (dekDag(t)[f]||=[-1,-1])[ok?0:1]=dekSek(t);
}
const dekDato=k=>/^\d{4}-\d\d-\d\d$/.test(k)&&key(from(k))===k,dekTall=x=>Number.isInteger(x)&&x>=0&&x<=90000;
function dekHel(f,L){
  if(f==='e')return dekTall(L);
  if(!Array.isArray(L))return false;
  if(/^[TFMVPLU]$/.test(f))return L.length===25&&L.every(x=>dekTall(x)&&x<=3600);
  if(f==='a'||f==='s')return L.length===2&&L.every(x=>x===-1||dekTall(x));
  return /^[tfmvplu]$/.test(f)&&L.length>0&&L.length<=2*dekMaks&&!(L.length%2)&&L.every((x,i)=>dekTall(x)&&(!i||x>=L[i-1]));
}
const dekRad=d=>erObj(d)&&Object.entries(d).every(([f,L])=>dekHel(f,L));
const helDekning=s=>s.dekning===undefined||erObj(s.dekning)&&Object.entries(s.dekning).every(([k,d])=>dekDato(k)&&dekRad(d));
function reddDekning(s,K){
  if(s.dekning===undefined)return;
  const B=K?.dekning;
  if(!erObj(s.dekning)){if(erObj(B))s.dekning=structuredClone(B);else delete s.dekning;return}
  for(const [k,d]of Object.entries(s.dekning)){
    if(!dekDato(k)){delete s.dekning[k];continue}
    const b=B?.[k];
    if(!erObj(d)){if(dekRad(b))s.dekning[k]=structuredClone(b);else delete s.dekning[k];continue}
    for(const f of Object.keys(d))if(!dekHel(f,d[f])){
      if(dekHel(f,b?.[f]))d[f]=structuredClone(b[f]);else delete d[f];
    }
  }
}
