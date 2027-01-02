/* Game Market: det levende markedet. Rolige og urolige tider, nyheter fra det du spiller, og handlene til de andre spillerne. Settes inn etter spillere.js av build.py. */
// Alt regnes ut av dagene dine og det tilfeldige tallet i store.nykurs, så det samme skjer uansett om MAYA var åpen. Ingen handler på noe som ikke har skjedd ennå.
// Dine egne handler flytter aldri prisen, så ingen kan pumpe den opp og selge til seg selv.
const LM={
  HALV:2**(-1/40),    // svingningene varer lenge, så det lønner seg ikke bare å kjøpe det som nettopp falt
  STRAKS:.25,         // så mye av en økt merkes med en gang. Resten kommer jevnt de neste ukene, så det ikke holder å kjøpe rett før du spiller og selge etterpå
  FELLES:.6,EGET:.8,  // så mye av en vanlig dag er hele markedet, og resten er spillet selv. Kvadratene blir 1 til sammen
  BLOKK:5,            // en rolig eller urolig tid varer rundt fem dager
  NYTT:[.03,.08],     // en nyhet flytter prisen 3 til 8 %, like ofte ned som opp
  TRYKK:.012,         // en stor handel flytter prisen litt over 1 % på det meste
  STORT:1000,RAMPE:1/144, // flyttingen kommer over ti minutter, aldri som et hopp
  FRA:22,TIL:62};     // de handler mellom kl. 08.15 og 23.15, i ruter på 22 og et halvt minutt
const lmDagnr=k=>Math.round(Date.UTC(+k.slice(0,4),+k.slice(5,7)-1,+k.slice(8))/864e5);
const lmMyk=(navn,d)=>{const i=Math.floor(d/LM.BLOKK),f=d/LM.BLOKK-i,u=f*f*(3-2*f);return bkNorm(navn+i)*(1-u)+bkNorm(navn+(i+1))*u};
const lmMinne=new Map;
// Hele markedet én dag: kastet alle deler, og hvor urolig det er.
// Bare de siste hundre dagene som er brukt, huskes. Alt kan regnes ut igjen fra frøet og datoen.
function lmMarked(k){const id=store.nykurs.f+k;let v=lmMinne.get(id);if(!v){if(lmMinne.size>=100)lmMinne.delete(lmMinne.keys().next().value);lmMinne.set(id,v={n:bkNorm(`${store.nykurs.f}|marked|${k}`),f:`${store.nykurs.f}|marked|${k}:`,b:new Map,u:lmMyk(store.nykurs.f+'|uro|',lmDagnr(k))})}return v}
// Dagen til ett spill: u er uroen, n kastet, j nyheten som kommer når du har spilt mer enn jm minutter, og h handlene som har flyttet prisen.
function lmDag(g,k,s,kast){
  const F=bkFro(g,''),M=lmMarked(k),u=Math.max(.5,Math.min(2.2,Math.exp(.5*M.u+.3*lmMyk(F+'uro|',lmDagnr(k))))),t=bkKast(F+'nytt|'+k),[a,b]=LM.NYTT,borte=s.alder>=14&&!s.w14;
  return{u,M,n:kast(k)*LM.EGET+M.n*LM.FELLES,j:(t<.5?-1:1)*(a+(b-a)*(t*2%1)),jm:borte?20:Math.max(90,.6*Math.max(BK.MINUKE,s.E)),h:[]};
}
// Svingningen gjennom dagen er delt likt som dagen selv. Ellers ville det lønne seg å kjøpe det som falt mest akkurat nå.
const lmBit=(o,fro,i)=>{let v=o.M.b.get(i);if(v===undefined){v=bkNorm(o.M.f+i);if(i<4096)o.M.b.set(i,v)}if(o.F!==fro){o.F=fro;o.H=bkHak(fro+':')}return bkNorm(''+i,o.H)*LM.EGET+v*LM.FELLES};
const lmNytt=(o,m)=>m>o.jm?o.j*Math.min(1,(m-o.jm)/10):0,lmHopp=(o,f)=>{let v=0;for(const[t,x]of o.h)if(f>t)v+=x*Math.min(1,(f-t)/LM.RAMPE);return v};
// Minuttene som teller i dag: litt av det du spiller nå, og en syvendedel av den vanlige uken din de siste to ukene.
const lmVane=(s,m,f,U,T=s.ny?myTell:bkTeller)=>LM.STRAKS*(T(s.w+m,U)-T(s.w,U))+(1-LM.STRAKS)*T(s.w14/Math.max(1,Math.min(13,s.alder))*7,U)/7*f;
/* ---------- De åtte spillerne ---------- */
// n er hvor ofte de ser på markedet i døgnet. x.p(g) er prisen nå, x.tr(g,d) endringen siden d dager siden, x.rom hvor stor del av alt de har i penger, og x.del(g) hvor stor del som er i spillet.
const lmBest=(G,f)=>ldrBest(G,g=>{const v=f(g);return v===null||!Number.isFinite(v)?null:v});
const LMS={
  maya:{n:7,gjor(x){for(const g of x.E.keys())if(x.tr(g,3)<-.015)return x.selg(g);const g=lmBest(x.G,g=>(v=>v>.01&&x.del(g)<.34?v:null)(x.tr(g,3)));if(g)x.kjop(g,x.sum()*.18)}},
  viktor:{n:6,gjor(x){for(const g of x.E.keys())if(x.gev(g)<-.05)return x.selg(g);if(x.rom()>.3){const g=lmBest(x.G,g=>(v=>v>.01?v:null)(x.tr(g,1)));if(g)x.kjop(g,x.c())}}},
  luna:{n:5,gjor(x){const T=x.G.map(g=>[g,x.spilt(g,28)]).filter(o=>o[1]>=30).sort((a,b)=>b[1]-a[1]).slice(0,6);for(const g of x.E.keys())if(!T.some(o=>o[0]===g))return x.selg(g,.5);const g=lmBest(T.map(o=>o[0]),g=>-x.del(g));if(g&&x.rom()>.12&&x.del(g)<.2)return x.kjop(g,x.sum()*.06);const h=lmBest([...x.E.keys()],g=>x.del(g)>.26?x.del(g):null);if(h)x.selg(h,.2)}},
  otto:{n:5,gjor(x){for(const g of x.E.keys())if(x.gev(g)>.07)return x.selg(g);const g=lmBest(x.G,g=>(v=>v<-.03&&x.spilt(g,14)>=30&&x.del(g)<.3?-v:null)(x.topp(g,14)));if(g)x.kjop(g,x.sum()*.15)}},
  iris:{n:6,gjor(x){const h=lmBest([...x.E.keys()],g=>(v=>v>.04?v:null)(x.gev(g)));if(h)return x.selg(h,.5);const g=lmBest(x.G,g=>(v=>v<-.008&&x.spilt(g,14)>=30&&x.del(g)<.25?-v:null)(x.tr(g,1)));if(g)x.kjop(g,x.sum()*.08)}},
  nova:{n:6,gjor(x){for(const g of x.E.keys())if(x.spilt(g,4)<1)return x.selg(g);const g=lmBest(x.G,g=>(m=>m>=1&&x.del(g)<.4?m:null)(x.spilt(g,3)));if(g)x.kjop(g,x.sum()*.2)}},
  felix:{n:10,gjor(x){for(const g of x.E.keys()){const v=x.gev(g);if(v>.03||v<-.02)return x.selg(g)}const g=lmBest(x.G,g=>(v=>v>.004&&x.spilt(g,14)>=30&&!x.E.has(g)?v:null)(x.tr(g,1)));if(g)x.kjop(g,x.sum()*.3)}},
  saga:{n:3,gjor(x){const T=x.G.map(g=>[g,x.spilt(g,30)]).filter(o=>o[1]>=1).sort((a,b)=>b[1]-a[1]).slice(0,3).map(o=>o[0]);const h=lmBest([...x.E.keys()],g=>x.del(g)>.5?x.del(g):null);if(h)return x.selg(h,.15);const g=lmBest(T,g=>-x.del(g));if(g&&x.del(g)<.42)x.kjop(g,Math.max(x.sum()*.1,Math.min(x.c(),x.p(g))))}}};
// De samme åtte, fra klokkeslettet i store.ldr.r: de ser på markedet hele døgnet, venter ikke på et stort utslag når de har mye penger, og bytter også når alt er brukt. Alt før det følger LMS, så gamle handler står.
// x.nt(g,d) er som x.tr, men et spill som er nytt på børsen, regnes fra første dag.
const lmMye=x=>x.rom()>.45,lmSvak=(x,f)=>lmBest([...x.E.keys()],g=>-f(g));
const LMN={
  maya:{n:7,gjor(x){const t=g=>x.nt(g,3);for(const g of x.E.keys())if(t(g)<-.02)return x.selg(g);const g=lmBest(x.G,g=>x.del(g)<.34&&(lmMye(x)||t(g)>.003)?t(g):null);if(g&&x.rom()>.06)return x.kjop(g,x.sum()*.18);const s=lmSvak(x,t);if(g&&s&&g!==s&&t(g)-t(s)>.03)x.selg(s,.5)}},
  viktor:{n:6,gjor(x){const t=g=>x.nt(g,1);for(const g of x.E.keys())if(x.gev(g)<-.05)return x.selg(g);const g=lmBest(x.G,t);if(!g)return;if(x.rom()>.3)return x.kjop(g,x.c());const s=lmSvak(x,t);if(s&&s!==g&&t(g)-t(s)>.055)x.selg(s)}},
  luna:{n:5,gjor(x){const T=x.G.map(g=>[g,x.spilt(g,28)]).filter(o=>o[1]>=1).sort((a,b)=>b[1]-a[1]).slice(0,6).map(o=>o[0]);if(!T.length)return;for(const g of x.E.keys())if(!T.includes(g))return x.selg(g,.5);const m=.94/T.length,g=lmBest(T,g=>m-x.del(g));if(x.rom()>.08&&x.del(g)<m)return x.kjop(g,Math.min(x.sum()*.08,(m-x.del(g))*x.sum()+x.p(g)));const h=lmBest(T,g=>x.del(g)-m);if(x.del(h)>m*1.08)x.selg(h,1-m/x.del(h))}},
  otto:{n:5,gjor(x){for(const g of x.E.keys())if(x.gev(g)>.07)return x.selg(g);const f=g=>-(x.topp(g,14)??0),g=lmBest(x.G,g=>x.spilt(g,14)>=1&&x.del(g)<.3&&(lmMye(x)||f(g)>.03)?f(g):null);if(g&&x.rom()>.1)return x.kjop(g,x.sum()*.12);const s=lmSvak(x,f);if(g&&s&&g!==s&&f(g)-f(s)>.12)x.selg(s,.25)}},
  iris:{n:6,gjor(x){const h=lmBest([...x.E.keys()],g=>x.gev(g)>.04?x.gev(g):null);if(h)return x.selg(h,.5);const g=lmBest(x.G,g=>x.spilt(g,14)>=1&&x.del(g)<.25&&(lmMye(x)||x.nt(g,1)<-.006)?-x.nt(g,1):null);if(g)x.kjop(g,x.sum()*.07)}},
  nova:{n:6,gjor(x){for(const g of x.E.keys())if(x.spilt(g,4)<1)return x.selg(g);const g=lmBest(x.G,g=>x.spilt(g,3)>=1&&x.del(g)<.4?x.spilt(g,3):null);if(!g)return;if(x.rom()>.06)return x.kjop(g,x.sum()*.15);const s=lmSvak(x,g=>x.spilt(g,3));if(s&&s!==g&&x.spilt(g,3)>2*x.spilt(s,3))x.selg(s,.5)}},
  felix:{n:7,gjor(x){for(const g of x.E.keys()){const v=x.gev(g);if(v>.03||v<-.02)return x.selg(g)}const g=lmBest(x.G,g=>x.spilt(g,14)>=1&&!x.E.has(g)&&(lmMye(x)||x.nt(g,1)>.004)?x.nt(g,1):null);if(g)x.kjop(g,x.sum()*.2)}},
  saga:{n:3,gjor(x){const T=x.G.map(g=>[g,x.spilt(g,30)]).filter(o=>o[1]>=1).sort((a,b)=>b[1]-a[1]).slice(0,3).map(o=>o[0]);const u=lmBest([...x.E.keys()],g=>T.includes(g)?null:x.del(g));if(u)return x.selg(u,.34);const h=lmBest([...x.E.keys()],g=>x.del(g)>(T.length>2?.4:.55)?x.del(g):null);if(h&&T.length>1)return x.selg(h,.12);const g=lmBest(T,g=>-x.del(g));if(g&&x.del(g)<.42)x.kjop(g,Math.max(x.sum()*.1,Math.min(x.c(),x.p(g))))}}};
const lmNyFra=()=>demo?0:store.ldr?.r>0?store.ldr.r:Infinity;
// Rutene de ser på markedet i, forskjellige hver dag, i rekkefølge for alle åtte. Tredje tall sier om de nye reglene gjelder.
const lmRuter=k=>{const a=+from(k),l=+from(pluss(k,1))-a,r=lmNyFra(),G=a<r?lmRuterFor(k,LMS,LM.FRA,LM.TIL).filter(x=>a+x[0]*l<=r):[],N=a+l>r?lmRuterFor(k,LMN,0,64).filter(x=>a+x[0]*l>r).map(x=>[...x,true]):[];return[...G,...N]};
const lmRuterFor=(k,S,fra,til)=>LDRS.flatMap((B,i)=>[...new Set(Array.from({length:S[B.id].n},(_,j)=>fra+Math.floor(bkKast(`${store.nykurs.f}|${B.id}|${k}|${j}`)*(til-fra))))].map(r=>[r/64,i])).sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
const lmKopi=L=>L.map(o=>({c:o.c,E:new Map(o.E),kost:{...o.kost},N:[...o.N],V:[...o.V],ink:o.ink||0,ut:o.ut||''}));
// Handlene én dag. d er dager siden, og bare det som har skjedd ennå, regnes.
// fi er sant når det er en som jobber for deg. Da handler hun bare med det hun fikk, og flytter aldri prisen.
function lmHandle(K,G,L,d,R,økt,spilt,minne,fi){
  const k=key(dayAt(d)),a=+from(k),l=+from(pluss(k,1))-a,nå=Date.now(),q=(g,n)=>K.get(g)?.at(-1-n)??BK.NY;let nr=minne?.nr||0;
  const mon=mandag(a),venter=nå>=utbKl(mon)&&myPaa(pluss(mon,-1))&&L.some(S=>S.ut!==mon);
  if(d||venter||nr<R.length&&a+R[nr][0]*l<=nå){
    // Utbyttet kommer mandag klokka GM.UTBKL, og coins fra spilling samtidig som dine.
    const utb=()=>{if(myPaa(pluss(mon,-1)))for(const S of L)if(S.ut!==mon){S.ut=mon;utbAndre(K,S,mon,g=>q(g,d+1))}};
    const lo=!fi&&loPaa(k),tid=!fi&&!lo&&myPaa(k)?myTid(k,økt):null,faa=(S,c)=>{if(c>S.ink){S.c+=c-S.ink;S.ink=c}};if(!nr)for(const S of L)S.ink=0;
    const M=G.filter(g=>paaBors(K,g,d+1)&&!knVed(K,g,K.get(g).length-1-d)),bane=new Map,tr=(g,n)=>paaBors(K,g,d+n)&&knSamme(K,g,K.get(g).length-1-d-n,K.get(g).length-1-d)?n:0;
    for(;nr<R.length;nr++){
      const[f,i,nye]=R[nr],T=a+f*l;if(T>nå)break;if(T>=utbKl(mon))utb();const S=L[i];if(tid)faa(S,tid(T));if(lo)faa(S,loAndre(i,k,T));const P=new Map,p=g=>{let v=P.get(g);if(v===undefined){if(!bane.has(g))bane.set(g,prisBane(K,g,k,økt(g)));P.set(g,v=kr3(bane.get(g)(T)))}return v},sum=()=>S.c+add([...S.E].map(([g,n])=>n*p(g)));
      const flytt=(g,m)=>fi||K.st.get(g)?.[K.get(g).length-1-d]?.o?.h.push([f,LM.TRYKK*Math.tanh(m/LM.STORT)]);
      const x={G:M,E:S.E,p,c:()=>S.c,sum,rom:()=>S.c/sum(),del:g=>(S.E.get(g)||0)*p(g)/sum(),gev:g=>p(g)/S.kost[g]-1,tr:(g,n)=>tr(g,n)?p(g)/q(g,d+n)-1:null,nt:(g,n)=>{while(n>1&&!tr(g,n))n--;return tr(g,n)?p(g)/q(g,d+n)-1:0},topp:(g,n)=>{let h=0;for(let j=1;j<=n&&tr(g,j);j++)h=Math.max(h,q(g,d+j));return h?p(g)/h-1:null},spilt:(g,n)=>spilt(g,d,n),
        kjop:(g,m)=>{const v=p(g),n=Math.floor(Math.min(m,S.c)/v+1e-9)||(v<=S.c&&v<sum()*.4?1:0);if(n<1)return;const før=S.E.get(g)||0;S.kost[g]=(før*(S.kost[g]||0)+n*v)/(før+n);S.c-=n*v;S.E.set(g,før+n);S.N.push([T,g,n,v]);flytt(g,n*v)},
        selg:(g,del=1)=>{const har=S.E.get(g),n=del<1?Math.max(1,Math.floor(har*del)):har,v=p(g);S.c+=n*v;S.N.push([T,g,-n,v]);if(n<har)S.E.set(g,har-n);else{S.E.delete(g);delete S.kost[g]}flytt(g,-n*v)}};
      (nye?LMN:LMS)[S.fi||LDRS[i].id].gjor(x);
    }
    if(d||nå>=utbKl(mon))utb();
    if(d&&tid)for(const S of L)faa(S,myDagen(k));if(d&&lo)L.forEach((S,i)=>faa(S,loAndre(i,k)));
  }
  return nr;
}
/* ---------- Alle spillene, dag for dag ---------- */
// Dagene til og med i går er ferdige og huskes. Kommer det en ny dag, regnes bare den, og resten bare på nytt når noe i dem er endret. I dag legges bare nye handler til.
// lmHusk er spillene de andre handler, med handlene. lmEgen er programmer, musikk og spill som ikke er spilt: ingen handler dem, så hver av dem regnes for seg.
let lmHusk=null;const lmEgen=new Map;
const lmGjem=(K,G,g,fra,m)=>({lås:knLaast(g),P:K.get(g).slice(fra,m),T:G.T.slice(fra,m),s:G.s,Z:[...G.Z],kon:G.kon.map(x=>[...x])});
function lmHent(K,G,g,fra,h){const P=K.get(g),{P:hP,T:hT}=h;for(let j=0;j<hP.length;j++)P[fra+j]=hP[j];let n=hT.length;while(n&&!hT[n-1])n--;if(n)G.T.length=fra+n;for(let j=0;j<n;j++)if(hT[j])G.T[fra+j]=hT[j];G.s=h.s;G.Z.splice(0,G.Z.length,...h.Z);G.kon.splice(0,G.kon.length,...h.kon.map(x=>[...x]))}
// rot er den samme så lenge dagene før står, og en ny når de er regnet om. De som jobber for deg (firma.js), bruker den.
// Kan stoppe ved hver yield, så det kan gjøres i små biter (lmVarm under). Med varm er den ferdig når dagene til og med i går er husket.
function* lmGang(K,GG,ny,n,varm){
  const iM=ny.D.findIndex((x,i)=>i>=ny.i0&&x.liv),slutt=iM<0?n:iM,alle=[...GG.values()];
  for(let i=ny.i0;i<slutt;i++)for(const G of alle){G.apne(i);G.lukk(i)}
  if(iM<0)return;
  const g0=+dayAt(0),øk=new Map;let ant=0,sum=0;for(const x of store.sess){let L=øk.get(x.n);if(!L)øk.set(x.n,L=[]);L.push(x);if(x.e<=g0){ant++;sum+=x.s%1e7+x.e%1e5}}
  const økt=g=>øk.get(g)||[],Sp=[...K.keys()].filter(g=>catOf(g)==='Spill'&&ntSpilt(K)(g)),a=ldrFra(),hale=(k,M,m=n-1)=>{let s=0;for(let i=0;i<m;i++)s+=M[i]*(i%997+1);return k+':'+s.toFixed(2)};
  const nyk=JSON.stringify([store.nykurs.n||0,store.nykurs.kd,store.nykurs.t,store.nykurs.p,store.nykurs.v]),flagg=ny.D.slice(ny.i0,-1).map(x=>String.fromCharCode(48+(x.av?1:0)+(x.pause?2:0)+4*Math.round(x.fra*24))).join('');
  const dag0=key(dayAt(n-1)),versj=(g,m)=>vrNk(g,GG.get(g).M,m,dag0);
  const merke=[n,iM,a,store.nykurs.f,lmNyFra(),nyk,JSON.stringify(store.nykurs.kn),store.hvile,store.mynt?.d,Object.entries(store.mynt?.u||{}).map(([w,u])=>[u.s,u.v,u.b,u.h,add(u.d.filter((_,j)=>pluss(w,j)!==key(Date.now())))].join(':')).join(),(store.pausedag||[]).length,K.hv.slice(0,-1),flagg,K.mxAv,K.mxFra.join(),ant,sum,Sp.join('|'),...[...GG].map(([g,G])=>hale(g+K.fra.get(g),G.MA)+versj(g,n-1))].join('~');
  const spilt=(g,d,m)=>{const M=GG.get(g)?.M;if(!M)return 0;let s=0;for(let j=1;j<=m;j++)s+=M[n-1-d-j]||0;return s};
  if(lmHusk?.merke!==merke){
    const S=new Set(Sp);
    // Det som var kjent da dagene før plass m var ferdige. Er det likt, står de som de er.
    const felles=m=>[dag0,ny.i0,iM,store.nykurs.f,nyk,store.nykurs.m,store.nykurs.d,store.hvile,store.mynt?.d,(store.pausedag||[]).length,flagg.slice(0,m-ny.i0),K.hv.slice(0,m)].join('~'),FE=new Map,fellesH=m=>{let v=FE.get(m);if(v===undefined)FE.set(m,v=felles(m));return v},FM=new Map,fellesM=m=>{let v=FM.get(m);if(v===undefined)FM.set(m,v='~'+(K.mxAv||'').slice(0,m-ny.i0)+'~'+K.mxFra.slice(0,m-ny.i0).join());return v};
    const egenNk=(g,G,m)=>fellesH(m)+(mxEr(g)?fellesM(m):'')+hale('~'+K.fra.get(g),G.MA,m)+versj(g,m);
    // Lønnen for denne og forrige uke følger alt du har gjort på PC-en, også det de andre ikke handler.
    const resten=m=>{const km=key(dayAt(n-1-m)),fra=Math.max(0,m-7-(dgSiden(mandag(+from(km)))-dgSiden(km)));let s='';for(const[g,G]of GG)if(!S.has(g)){let v=0;for(let i=fra;i<m;i++)v+=G.MA[i]*(i%997+1);if(v)s+=g+':'+v.toFixed(2)+'|'}return s};
    const spNk=m=>{const km=key(dayAt(n-1-m)),t=+from(km);let c=0,q=0;for(const x of store.sess)if(x.e<=t){c++;q+=x.s%1e7+x.e%1e5}
      return[fellesH(m),a-n,lmNyFra(),resten(m),Object.entries(store.mynt?.u||{}).filter(([w])=>w<km).map(([w,u])=>[w,u.s,u.v,u.b,u.h,...u.d.filter((_,j)=>pluss(w,j)<km)].join(':')).join(),c,q,...Sp.map(g=>hale(g+K.fra.get(g),GG.get(g).MA,m)+versj(g,m))].join('~')};
    // En konkurs låses etter at den er regnet ut. Den låsen endrer ingenting, men alle andre endringer i låsene gjør det.
    const knLik=(g,h)=>{const L=knLaast(g);return h.lås.every(k=>L.includes(k))&&L.every(k=>h.lås.includes(k)||h.kon.some(([a])=>pluss(dag0,a)===k))};
    for(const g of lmEgen.keys())if(!GG.has(g)||S.has(g))lmEgen.delete(g);
    const A=[];for(const[g,G]of GG){if(S.has(g))continue;const h=lmEgen.get(g),står=h&&h.m<n&&h.nk===egenNk(g,G,h.m)&&knLik(g,h);if(står)lmHent(K,G,g,iM,h);if(!står||h.m<n-1)A.push([g,G,står?h.m:iM])}
    yield;
    for(let b=0;b<A.length;b+=20){
      // Ble siden åpnet imens, er disse alt regnet ut.
      const B=A.slice(b,b+20).filter(([g,G])=>{const h=varm&&lmEgen.get(g);return!(h&&h.m===n-1&&h.nk===egenNk(g,G,n-1)&&knLik(g,h))});if(!B.length)continue;for(let i=Math.min(...B.map(x=>x[2]));i<n-1;i++){for(const[,G,fra]of B)if(i>=fra){G.apne(i);G.lukk(i)}if(i%8===7)yield}for(const[g,G]of B)lmEgen.set(g,{...lmGjem(K,G,g,iM,n-1),m:n-1,nk:egenNk(g,G,n-1)})}
    if(varm&&lmHusk?.merke===merke)return;
    // Dagene før det levende markedet følger de gamle reglene, og handlene derfra blir stående.
    const h=lmHusk,står=h&&h.m<n&&h.nk===spNk(h.m)&&Sp.every(g=>knLik(g,h.G.get(g))),dM=n-1-iM,SG=Sp.map(g=>GG.get(g));let L;
    if(står){for(const g of Sp)lmHent(K,GG.get(g),g,iM,h.G.get(g));L=lmKopi(h.L)}
    else{L=LDRS.map(()=>({c:COINS,E:new Map,kost:{},N:[],V:[]}));for(let k=a;k>dM;k--){LDRS.forEach((B,i)=>ldrDag(K,Sp,B,L[i],k,økt));yield}myFriske.clear()}
    for(let i=står?h.m:iM;i<n-1;i++){const d=n-1-i;myDag(K,GG,ny.D,i);for(const G of SG)G.apne(i);if(d<=a)knTom(K,L,d);if(d<=a&&(!ny.D[i].av||ny.D[i].tr))lmHandle(K,Sp,L,d,lmRuter(ny.D[i].k),økt,spilt);for(const G of SG)G.lukk(i);if(d<=a)for(const o of L)o.V.push(o.c+add([...o.E].map(([g,m])=>m*(K.get(g)?.[i]??BK.NY))));yield}
    lmHusk={merke,rot:står?h.rot:{},nk:spNk(n-1),m:n-1,L,dag:null,E:new Map(lmEgen),G:new Map(Sp.map(g=>[g,lmGjem(K,GG.get(g),g,iM,n-1)]))};
  }else for(const[g,G]of GG)lmHent(K,G,g,iM,lmHusk.G.get(g)||lmHusk.E.get(g));
  if(varm)return;
  myDag(K,GG,ny.D,n-1);
  const D=lmHusk.dag||={L:lmKopi(lmHusk.L),nr:0,h:new Map,R:lmRuter(ny.D[n-1].k)};
  for(const[g,G]of GG){G.apne(n-1);if(G.T[n-1]){if(D.h.has(g))G.T[n-1].o.h=D.h.get(g);else D.h.set(g,G.T[n-1].o.h)}}
  knTom(K,D.L,0);D.nr=lmHandle(K,Sp,D.L,0,D.R,økt,spilt,D);
  for(const G of alle)G.lukk(n-1);
  K.ldr=lmKopi(D.L);const kI=ny.D[n-1].k,lo=loPaa(kI),alleI=!lo&&myPaa(kI)?myDagen(kI):0;for(const[i,o]of K.ldr.entries()){const iDag=lo?loAndre(i,kI,Date.now()):alleI;if(iDag)o.c+=Math.max(0,iDag-(D.nr?o.ink:0));o.V.push(o.c+add([...o.E].map(([g,m])=>m*naa(K,g))))}
}
// Prisene gjøres klare like etter start, noen millisekunder om gangen, så Game Market står der når siden åpnes. Aldri mens et spill er foran. Åpnes siden før det er ferdig, regnes bare resten.
let lmVarmT=0,lmVarmFra=0;
// Mens de gjøres klare, venter det som sjekkes i bakgrunnen (roKlar i rotegn.js), ellers ville det regnet ut alt på én gang. Aldri mer enn et halvt minutt.
const lmVarmer=()=>!!lmVarmFra&&performance.now()-lmVarmFra<3e4,lmVarmet=()=>{const f=lmVarmFra;lmVarmFra=0;if(f){medBuf(roligSjekk);if(page==='spill'&&sideNavn&&!sgFane)soft()}};
function* lmAlt(){yield*kursGang(true);if(!fiL('a').length)return;yield;const K=kurser();for(const a of fiL('a'))yield*fiGang(K,a)}
function lmVarm(vent=300){
  clearTimeout(lmVarmT);if(!own||demo)return;if(vent<1e3&&!playing())lmVarmFra=performance.now();
  lmVarmT=setTimeout(()=>{
    const senere=()=>{lmVarmet();lmVarm(6e4)};if(!loaded||demo)return lmVarmet();if(playing())return senere();const st=store,i=key(Date.now()),G=lmAlt();lmVarmFra||=performance.now();
    const bit=()=>{if(store!==st||!loaded||demo)return lmVarmet();if(playing()||key(Date.now())!==i)return senere();const t=performance.now(),nok=document.hidden?40:6;try{do{if(G.next().done)return lmVarmet()}while(performance.now()-t<nok)}catch(e){console.warn(e);return lmVarmet()}lmVarmT=setTimeout(bit,10)};bit();
  },vent);
}
