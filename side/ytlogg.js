/* Hvor hardt PC-en jobber gjennom dagen, til siden Performance. Bare lagring, ingenting vises her. Settes inn foran start.js av build.py.
   Tallene er de MAYA leser fra før hvert femtende sekund, så ingenting nytt måles. Aldri temperatur, og aldri hvilket program det gjelder: det står i .aap og .f fra før.
   days[dato].yt = {bolk: [antall målinger, prosessor, skjermkort, minne]}, snittet i hele prosent. Bolk 0 er de fem første minuttene etter midnatt. Skjermkortet er -1 når Windows ikke oppgir det. */
const YTBOLK=3e5,YTMAKS=300; // 25 timer den natten klokka stilles tilbake
let ytNaa=null;
const ytOk=(v,k)=>/^(0|[1-9]\d{0,2})$/.test(k)&&+k<YTMAKS&&Array.isArray(v)&&v.length===4&&v.every(Number.isInteger)&&v[0]>0&&[v[1],v[3]].every(x=>x>=0&&x<=100)&&v[2]>=-1&&v[2]<=100;
function ytLogg(f,nå=Date.now()){
  if(!f||![f.c,f.r].every(Number.isFinite))return;
  const D=new Date(nå),i=Math.floor((nå-new Date(D.getFullYear(),D.getMonth(),D.getDate()))/YTBOLK),d=day(nå),Y=d.yt||={},pr=v=>Math.max(0,Math.min(100,v)),g=Number.isFinite(f.g)&&f.g!==null;
  // Summene er bare i minnet, så avrundingen ikke hoper seg opp. Etter en omstart fortsetter bolken fra det som er lagret.
  if(!ytNaa||ytNaa.Y!==Y||ytNaa.i!==i){const s=ytOk(Y[i],String(i))?Y[i]:[0,0,-1,0],m=s[2]<0?0:s[0];ytNaa={Y,i,n:s[0],c:s[1]*s[0],m,g:m?s[2]*m:0,r:s[3]*s[0]}}
  const S=ytNaa;S.n++;S.c+=pr(f.c);S.r+=pr(f.r);if(g){S.m++;S.g+=pr(f.g)}
  Y[i]=[S.n,Math.round(S.c/S.n),S.m?Math.round(S.g/S.m):-1,Math.round(S.r/S.n)];
  // Er ingen ved PC-en, er dette alene ikke verdt en skriving i minuttet. Det blir med neste gang noe annet lagres, ellers hvert kvarter.
  if(nå-lastSave>9e5||nå<lastSave)dirty=true;
}
function ytRens(s){ytNaa=null;for(const d of Object.values(s.days||{}))if(loggObj(d)&&d.yt!==undefined){if(!loggObj(d.yt)){delete d.yt;continue}for(const k in d.yt)if(!ytOk(d.yt[k],k))delete d.yt[k];if(!Object.keys(d.yt).length)delete d.yt}}
