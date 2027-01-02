/* Små tall om PC-en til den store statistikksiden. Bare lagring, ingenting vises her. Settes inn foran start.js av build.py.
   days[dato].px = {b: bytter mellom programmer, w: flest vinduer åpne samtidig, c, g, m: høyeste prosessor, skjermkort og minne i prosent, o: omstarter, u: lengste tid siden omstart i timer, d, s: MB lastet ned og sendt, t og r: se aardata.js}.
   days[dato].mic og .cam = {program: minutter mikrofonen eller kameraet var i bruk}. Windows fører det selv. Aldri lyd eller bilde.
   store.oppe = når Windows startet sist. Kortene i PC-en får en id som bare ligger i minnet. */
let pxSist='',pxNett=null,pxNettT=0,pxBrukt=new Map,pxBruktT={};
// store.pauser=[[fra,til]]: når målingen sto på pause eller var av. Slutten er 0 mens den varer. AI-loggene og Windows forteller også om den tiden, og den skal ikke telles.
function pauseMerk(nå=Date.now()){
  if(!loaded)return;dekValg(nå);const av=pauset||!!store.off,L=store.pauser||[],s=L.at(-1),aapen=s&&!s[1];if(av===!!aapen)return;
  if(av)store.pauser=[...L.slice(-19999),[!pauset&&store.avT>(s?.[1]||0)&&store.avT<nå?store.avT:nå,0]];else s[1]=Math.max(s[0],nå);dirty=true;
}
setInterval(pauseMerk,5e3);
// Det som er igjen av et tidsrom når pausene er tatt bort.
function utenPause(a,b){let R=[[a,b]];for(const[x,y]of store.pauser||[]){const z=y||Infinity;if(x>=b||z<=a)continue;R=R.flatMap(([p,q])=>[[p,Math.min(q,x)],[Math.max(p,z),q]].filter(r=>r[1]>r[0]))}return R}
const pxDag=()=>day(Date.now()).px||={},pxMaks=(k,v)=>{if(!Number.isFinite(v)||v<=0)return;const x=pxDag();if(v>(x[k]||0)){x[k]=v;dirty=true}};
function pxMaal(m){
  if(m.k==='t'){const n=String(m.n||'').toLowerCase();if(!n||LOGGIKKE.test(n))return;if(pxSist&&pxSist!==n){loggPluss(pxDag(),'b',1);laBytte()}pxSist=n}
  else if(m.k==='f'){pxMaks('w',[...VINDU].filter(n=>!LOGGIKKE.test(n)).length);for(const k of['c','g'])if(m[k]!==null)pxMaks(k,Math.min(100,+m[k]));pxMaks('m',Math.min(100,+m.r));adTungt(m)}
  else if(m.k==='i')hverFor(()=>pxOppe(+m.bt),()=>pxNettet(m.net),()=>pxBruk('mic',m.mic),()=>pxBruk('cam',m.cam))
}
// Klokka på PC-en kan stilles litt, så bare et tidspunkt som er flyttet mer enn to minutter fram, er en omstart.
function pxOppe(t,nå=Date.now()){
  if(!(t>1e12)||t>nå+6e4)return;if(store.oppe&&t-store.oppe>12e4)loggPluss(pxDag(),'o',1);if(!store.oppe||Math.abs(t-store.oppe)>12e4){store.oppe=t;dirty=true}pxMaks('u',Math.floor((nå-t)/36e5));
}
// Forskjellen siden sist. Med VPN går det samme gjennom to kort, så bare det travleste teller. Er tallet lavere enn sist, har kortet begynt på nytt.
function pxNettet(L,nå=Date.now()){
  const N=new Map;for(const x of Array.isArray(L)?L:L?[L]:[])if(x?.i&&x.d>=0&&x.u>=0)N.set(String(x.i),[+x.d,+x.u]);
  if(pxNett&&nå>pxNettT&&nå-pxNettT<3e5){const M=[0,0];for(const[i,v]of N){const g=pxNett.get(i);if(g)for(const j of[0,1])M[j]=Math.max(M[j],v[j]>=g[j]?v[j]-g[j]:0)}
    ytNett=[M[0]*8/1e3/(nå-pxNettT),nå];for(const[j,k]of[[0,'d'],[1,'s']])if(M[j]>0){const x=pxDag();x[k]=Math.round(((x[k]||0)+M[j]/1048576)*1e6)/1e6}}
  pxNett=N;pxNettT=nå;
}
// Windows husker bare den siste gangen hvert program brukte mikrofonen. Det som var før MAYA startet, telles ikke. Er slutten 0, er den i bruk nå.
function pxBruk(f,L,nå=Date.now()){
  pauseMerk(nå);  const M=loggNavn(),sist=pxBruktT[f]||nå;pxBruktT[f]=nå;for(const x of Array.isArray(L)?L:L?[L]:[]){
    const fil=String(x?.n||'').toLowerCase(),s=+x?.s,e=+x?.e||nå,id=f+fil;if(!fil||!(s>1e12)||e>nå+6e4)continue;const g=pxBrukt.get(id),start=Math.max(s,g??sist,store.fra||0);pxBrukt.set(id,Math.max(e,g??sist));
    const n=M.get(fil)||String(x.n).slice(0,80);if(e<=start||e-start>864e5||catOf(n)===HIDE)continue;
    for(const[p,q]of utenPause(start,e)){if(f==='mic')adPrat(fil,p,q);for(let a=p;a<q;){const neste=+new Date(new Date(a).setHours(24,0,0,0)),b=Math.min(q,neste),D=day(a)[f]||={};D[n]=Math.round(((has(D,n)?D[n]:0)+(b-a)/6e4)*1e4)/1e4;a=b}}dirty=true}
}
function pxRens(s){
  const nr=v=>Number.isFinite(v)&&v>=0;if(s.oppe!==undefined&&!(s.oppe>1e12))delete s.oppe;if(s.pauser!==undefined)s.pauser=Array.isArray(s.pauser)?s.pauser.filter((r,i,A)=>Array.isArray(r)&&r.length===2&&nr(r[0])&&(r[1]>=r[0]||r[1]===0&&i===A.length-1)):undefined;
  for(const d of Object.values(s.days))if(loggObj(d))for(const f of['px','mic','cam'])if(d[f]!==undefined){if(!loggObj(d[f])){delete d[f];continue}for(const k in d[f])if(f==='px'&&k==='r'?!(Array.isArray(d.px.r)&&typeof d.px.r[0]==='string'&&nr(d.px.r[1])):!nr(d[f][k])||f==='px'&&!/^[bwcgmoudst]$/.test(k))delete d[f][k]}
}
