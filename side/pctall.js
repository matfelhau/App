/* Små tall om PC-en til den store statistikksiden. Bare lagring, ingenting vises her. Settes inn foran start.js av build.py.
   days[dato].px = {b: bytter mellom programmer, w: flest vinduer åpne samtidig, c, g, m: høyeste prosessor, skjermkort og minne i prosent, o: omstarter, u: lengste tid siden omstart i timer, d, s: MB lastet ned og sendt}.
   days[dato].mic og .cam = {program: minutter mikrofonen eller kameraet var i bruk}. Windows fører det selv. Aldri lyd eller bilde.
   store.oppe = når Windows startet sist. Kortene i PC-en får en id som bare ligger i minnet. */
let pxSist='',pxNett=null,pxNettT=0,pxBrukt=new Map,pxBruktT={};
const pxDag=()=>day(Date.now()).px||={},pxMaks=(k,v)=>{if(!Number.isFinite(v)||v<=0)return;const x=pxDag();if(v>(x[k]||0)){x[k]=v;dirty=true}};
function pxMaal(m){
  if(m.k==='t'){const n=String(m.n||'').toLowerCase();if(!n||LOGGIKKE.test(n))return;if(pxSist&&pxSist!==n)loggPluss(pxDag(),'b',1);pxSist=n}
  else if(m.k==='f'){pxMaks('w',[...VINDU].filter(n=>!LOGGIKKE.test(n)).length);for(const k of['c','g'])if(m[k]!==null)pxMaks(k,Math.min(100,+m[k]));pxMaks('m',Math.min(100,+m.r))}
  else if(m.k==='i'){pxOppe(+m.bt);pxNettet(m.net);for(const f of['mic','cam'])pxBruk(f,m[f])}
}
// Klokka på PC-en kan stilles litt, så bare et tidspunkt som er flyttet mer enn to minutter fram, er en omstart.
function pxOppe(t,nå=Date.now()){
  if(!(t>1e12)||t>nå+6e4)return;if(store.oppe&&t-store.oppe>12e4)loggPluss(pxDag(),'o',1);if(!store.oppe||Math.abs(t-store.oppe)>12e4){store.oppe=t;dirty=true}pxMaks('u',Math.floor((nå-t)/36e5));
}
// Forskjellen siden sist. Med VPN går det samme gjennom to kort, så bare det travleste teller. Er tallet lavere enn sist, har kortet begynt på nytt.
function pxNettet(L,nå=Date.now()){
  const N=new Map;for(const x of Array.isArray(L)?L:L?[L]:[])if(x?.i&&x.d>=0&&x.u>=0)N.set(String(x.i),[+x.d,+x.u]);
  if(pxNett&&nå>pxNettT&&nå-pxNettT<3e5){const M=[0,0];for(const[i,v]of N){const g=pxNett.get(i);if(g)for(const j of[0,1])M[j]=Math.max(M[j],v[j]>=g[j]?v[j]-g[j]:0)}
    for(const[j,k]of[[0,'d'],[1,'s']])if(M[j]>0){const x=pxDag();x[k]=Math.round(((x[k]||0)+M[j]/1048576)*10)/10}}
  pxNett=N;pxNettT=nå;
}
// Windows husker bare den siste gangen hvert program brukte mikrofonen. Det som var før MAYA startet, telles ikke. Er slutten 0, er den i bruk nå.
function pxBruk(f,L,nå=Date.now()){
  const M=loggNavn(),sist=pxBruktT[f]||nå;pxBruktT[f]=nå;for(const x of Array.isArray(L)?L:L?[L]:[]){
    const fil=String(x?.n||'').toLowerCase(),s=+x?.s,e=+x?.e||nå,id=f+fil;if(!fil||!(s>1e12)||e>nå+6e4)continue;const g=pxBrukt.get(id),start=Math.max(s,g??sist,store.fra||0);pxBrukt.set(id,Math.max(e,g??sist));
    const n=M.get(fil)||String(x.n).slice(0,80);if(e<=start||e-start>864e5||catOf(n)===HIDE)continue;
    for(let a=start;a<e;){const neste=+new Date(new Date(a).setHours(24,0,0,0)),b=Math.min(e,neste),D=day(a)[f]||={};D[n]=Math.round(((has(D,n)?D[n]:0)+(b-a)/6e4)*100)/100;a=b}dirty=true}
}
function pxRens(s){
  const nr=v=>Number.isFinite(v)&&v>=0;if(s.oppe!==undefined&&!(s.oppe>1e12))delete s.oppe;
  for(const d of Object.values(s.days))if(loggObj(d))for(const f of['px','mic','cam'])if(d[f]!==undefined){if(!loggObj(d[f])){delete d[f];continue}for(const k in d[f])if(!nr(d[f][k])||f==='px'&&!/^[bwcgmouds]$/.test(k))delete d[f][k]}
}
