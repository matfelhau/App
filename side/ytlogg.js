/* Hvor hardt PC-en jobber gjennom dagen, til siden Performance. Bare lagring, ingenting vises her. Settes inn foran start.js av build.py.
   Tallene er de MAYA leser fra før hvert femtende sekund, så ingenting nytt måles. Aldri temperatur, og aldri hvilket program det gjelder: det står i .aap og .f fra før.
   days[dato].yt = {bolk: [antall målinger, prosessor, skjermkort, minne]}, snittet i hele prosent. Bolk 0 er de fem første minuttene etter midnatt. Skjermkortet er -1 når Windows ikke oppgir det.
   Når bare noen målinger har skjermkorttall, er antallet slike målinger femte tall. Eldre bolker har bare fire tall. */
const YTBOLK=3e5,YTMAKS=300; // 25 timer den natten klokka stilles tilbake
let ytNaa=null;
const ytOk=(v,k)=>/^(0|[1-9]\d{0,2})$/.test(k)&&+k<YTMAKS&&Array.isArray(v)&&(v.length===4||v.length===5&&(v[2]===-1?v[4]===0:v[4]>0&&v[4]<=v[0]))&&v.every(Number.isInteger)&&v[0]>0&&[v[1],v[3]].every(x=>x>=0&&x<=100)&&v[2]>=-1&&v[2]<=100;
function ytBolk(n,c,g,r,m){
  const v=[n,Math.round(c/n),m?Math.round(g/m):-1,Math.round(r/n)];
  if(m&&m<n)v.push(m);return v
}
function ytLogg(f,nå=Date.now()){
  if(!f||![f.c,f.r].every(Number.isFinite))return;
  const D=new Date(nå),i=Math.floor((nå-new Date(D.getFullYear(),D.getMonth(),D.getDate()))/YTBOLK),d=day(nå),ny=!d.yt,Y=d.yt||={},pr=v=>Math.max(0,Math.min(100,v)),g=Number.isFinite(f.g)&&f.g!==null;
  // Summene er bare i minnet, så avrundingen ikke hoper seg opp. Etter en omstart fortsetter bolken fra det som er lagret.
  if(!ytNaa||ytNaa.Y!==Y||ytNaa.i!==i){const s=ytOk(Y[i],String(i))?Y[i]:[0,0,-1,0],m=s[2]<0?0:s[4]??s[0];ytNaa={Y,i,n:s[0],c:s[1]*s[0],m,g:m?s[2]*m:0,r:s[3]*s[0]}}
  if(ny)ytTynn(store,nå);
  const S=ytNaa;S.n++;S.c+=pr(f.c);S.r+=pr(f.r);if(g){S.m++;S.g+=pr(f.g)}
  Y[i]=ytBolk(S.n,S.c,S.g,S.r,S.m);
  // Er ingen ved PC-en, er dette alene ikke verdt en skriving i minuttet. Det blir med neste gang noe annet lagres, ellers hvert kvarter.
  if(nå-lastSave>9e5||nå<lastSave)dirty=true;
}
// Siden viser bare i dag og i går. Fem minutter per bolk for hele året ville nesten doblet data.json, så etter to uker blir hver dag til én bolk i timen, med snittet og antall målinger.
const YTFULL=14;
function ytTynn(s,nå=Date.now()){
  const D=new Date(nå),til=key(new Date(D.getFullYear(),D.getMonth(),D.getDate()-YTFULL)),grense=Object.keys(s.days||{}).filter(k=>s.days[k]?.yt).sort().at(-YTFULL);
  // Klokka kan stå feil en stund. Derfor må det også være målt på to uker med dager etterpå.
  for(const k in s.days||{}){
    const Y=k<til&&k<grense&&s.days[k]?.yt;if(!Y||Object.keys(Y).every(i=>i%12===0))continue;const T={};
    for(const i in Y){const[n,c,g,r,m=n]=Y[i],q=T[i-i%12]||=[0,0,0,0,0];q[0]+=n;q[1]+=c*n;q[3]+=r*n;if(g>=0){q[2]+=g*m;q[4]+=m}}
    s.days[k].yt=Object.fromEntries(Object.entries(T).map(([i,q])=>[i,ytBolk(...q)]))}
}
function ytRens(s,nå){ytNaa=null;for(const d of Object.values(s.days||{}))if(loggObj(d)&&d.yt!==undefined){if(!loggObj(d.yt)){delete d.yt;continue}for(const k in d.yt)if(!ytOk(d.yt[k],k))delete d.yt[k];if(!Object.keys(d.yt).length)delete d.yt}ytTynn(s,nå)}
