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
function lmMarked(k){const id=store.nykurs.f+k;let v=lmMinne.get(id);if(!v)lmMinne.set(id,v={n:bkNorm(`${store.nykurs.f}|marked|${k}`),f:`${store.nykurs.f}|marked|${k}:`,b:new Map,u:lmMyk(store.nykurs.f+'|uro|',lmDagnr(k))});return v}
// Dagen til ett spill: u er uroen, n kastet, j nyheten som kommer når du har spilt mer enn jm minutter, og h handlene som har flyttet prisen.
function lmDag(g,k,s,kast){
  const F=bkFro(g,''),M=lmMarked(k),u=Math.max(.5,Math.min(2.2,Math.exp(.5*M.u+.3*lmMyk(F+'uro|',lmDagnr(k))))),t=bkKast(F+'nytt|'+k),[a,b]=LM.NYTT,borte=s.alder>=14&&!s.w14;
  return{u,M,n:kast(k)*LM.EGET+M.n*LM.FELLES,j:(t<.5?-1:1)*(a+(b-a)*(t*2%1)),jm:borte?20:Math.max(90,.6*Math.max(BK.MINUKE,s.E)),h:[]};
}
// Svingningen gjennom dagen er delt likt som dagen selv. Ellers ville det lønne seg å kjøpe det som falt mest akkurat nå.
const lmBit=(o,fro,i)=>{let v=o.M.b.get(i);if(v===undefined){v=bkNorm(o.M.f+i);if(i<4096)o.M.b.set(i,v)}return bkNorm(fro+':'+i)*LM.EGET+v*LM.FELLES};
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
// Rutene de ser på markedet i, forskjellige hver dag, i rekkefølge for alle åtte.
const lmRuter=k=>LDRS.flatMap((B,i)=>[...new Set(Array.from({length:LMS[B.id].n},(_,j)=>LM.FRA+Math.floor(bkKast(`${store.nykurs.f}|${B.id}|${k}|${j}`)*(LM.TIL-LM.FRA))))].map(r=>[r/64,i])).sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
const lmKopi=L=>L.map(o=>({c:o.c,E:new Map(o.E),kost:{...o.kost},N:[...o.N],V:[...o.V],ink:o.ink||0,ut:o.ut||''}));
// Handlene én dag. d er dager siden, og bare det som har skjedd ennå, regnes.
// fi er sant når det er en som jobber for deg. Da handler hun bare med det hun fikk, og flytter aldri prisen.
function lmHandle(K,G,L,d,R,økt,spilt,minne,fi){
  const k=key(dayAt(d)),a=+from(k),l=+from(pluss(k,1))-a,nå=Date.now(),q=(g,n)=>K.get(g)?.at(-1-n)??BK.NY;let nr=minne?.nr||0;
  if(d||nr<R.length&&a+R[nr][0]*l<=nå){
    // Utbyttet kommer før de handler, og coins fra spilling samtidig som dine.
    const mon=mandag(a);if(myPaa(pluss(mon,-1)))for(const S of L)if(S.ut!==mon){S.ut=mon;utbAndre(K,S,mon,g=>q(g,d+1))}
    const tid=!fi&&myPaa(k)?myTid(k,økt):null,faa=(S,c)=>{if(c>S.ink){S.c+=c-S.ink;S.ink=c}};if(!nr)for(const S of L)S.ink=0;
    const M=G.filter(g=>paaBors(K,g,d+1)),bane=new Map,tr=(g,n)=>paaBors(K,g,d+n)?n:0;
    for(;nr<R.length;nr++){
      const[f,i]=R[nr],T=a+f*l;if(T>nå)break;const S=L[i];if(tid)faa(S,tid(T));const P=new Map,p=g=>{let v=P.get(g);if(v===undefined){if(!bane.has(g))bane.set(g,prisBane(K,g,k,økt(g)));P.set(g,v=kr3(bane.get(g)(T)))}return v},sum=()=>S.c+add([...S.E].map(([g,n])=>n*p(g)));
      const flytt=(g,m)=>fi||K.st.get(g)?.[K.get(g).length-1-d]?.o?.h.push([f,LM.TRYKK*Math.tanh(m/LM.STORT)]);
      const x={G:M,E:S.E,p,c:()=>S.c,sum,rom:()=>S.c/sum(),del:g=>(S.E.get(g)||0)*p(g)/sum(),gev:g=>p(g)/S.kost[g]-1,tr:(g,n)=>tr(g,n)?p(g)/q(g,d+n)-1:null,topp:(g,n)=>{let h=0;for(let j=1;j<=n&&paaBors(K,g,d+j);j++)h=Math.max(h,q(g,d+j));return h?p(g)/h-1:null},spilt:(g,n)=>spilt(g,d,n),
        kjop:(g,m)=>{const v=p(g),n=Math.floor(Math.min(m,S.c)/v+1e-9)||(v<=S.c&&v<sum()*.4?1:0);if(n<1)return;const før=S.E.get(g)||0;S.kost[g]=(før*(S.kost[g]||0)+n*v)/(før+n);S.c-=n*v;S.E.set(g,før+n);S.N.push([T,g,n,v]);flytt(g,n*v)},
        selg:(g,del=1)=>{const har=S.E.get(g),n=del<1?Math.max(1,Math.floor(har*del)):har,v=p(g);S.c+=n*v;S.N.push([T,g,-n,v]);if(n<har)S.E.set(g,har-n);else{S.E.delete(g);delete S.kost[g]}flytt(g,-n*v)}};
      LMS[S.fi||LDRS[i].id].gjor(x);
    }
    if(d&&tid)for(const S of L)faa(S,myDagen(k));
  }
  return nr;
}
/* ---------- Alle spillene, dag for dag ---------- */
let lmHusk=null;
// Dagene til og med i går er ferdige og huskes, og regnes bare på nytt når noe i dem er endret. I dag legges bare nye handler til.
function lmKjor(K,GG,ny,n){
  const iM=ny.D.findIndex((x,i)=>i>=ny.i0&&x.liv),slutt=iM<0?n:iM,alle=[...GG.values()];
  for(let i=ny.i0;i<slutt;i++)for(const G of alle){G.apne(i);G.lukk(i)}
  if(iM<0)return;
  const g0=+dayAt(0),øk=new Map;let ant=0,sum=0;for(const x of store.sess){let L=øk.get(x.n);if(!L)øk.set(x.n,L=[]);L.push(x);if(x.e<=g0){ant++;sum+=x.s%1e7+x.e%1e5}}
  const økt=g=>øk.get(g)||[],Sp=[...K.keys()].filter(g=>catOf(g)==='Spill'&&ntSpilt(K)(g)),a=ldrFra(),hale=(k,M)=>{let s=0;for(let i=0;i<n-1;i++)s+=M[i]*(i%997+1);return k+':'+s.toFixed(2)};
  const merke=[n,iM,a,store.nykurs.f,JSON.stringify(store.nykurs.n||0),store.hvile,store.mynt?.d,Object.entries(store.mynt?.u||{}).map(([w,u])=>[u.s,u.v,add(u.d.filter((_,j)=>pluss(w,j)!==key(Date.now())))].join(':')).join(),(store.pausedag||[]).length,ny.D.slice(ny.i0,-1).map(x=>(x.av?1:0)+(x.pause?2:0)).join(''),ant,sum,Sp.join('|'),...[...GG].map(([g,G])=>hale(g+K.fra.get(g),G.M))].join('~');
  const spilt=(g,d,m)=>{const M=GG.get(g)?.M;if(!M)return 0;let s=0;for(let j=1;j<=m;j++)s+=M[n-1-d-j]||0;return s};
  if(lmHusk?.merke!==merke){
    // Dagene før det levende markedet følger de gamle reglene, og handlene derfra blir stående.
    let L=LDRS.map(()=>({c:COINS,E:new Map,kost:{},N:[],V:[]}));const dM=n-1-iM,G=Sp;
    for(let k=a;k>dM;k--)LDRS.forEach((B,i)=>ldrDag(K,G,B,L[i],k,økt));
    myFriske.clear();for(let i=iM;i<n-1;i++){const d=n-1-i;myDag(K,GG,ny.D,i);for(const G of alle)G.apne(i);if(d<=a&&!ny.D[i].av)lmHandle(K,Sp,L,d,lmRuter(ny.D[i].k),økt,spilt);for(const G of alle)G.lukk(i);if(d<=a)for(const o of L)o.V.push(o.c+add([...o.E].map(([g,m])=>m*(K.get(g)?.[i]??BK.NY))))}
    lmHusk={merke,L,dag:null,G:new Map([...GG].map(([g,G])=>[g,{P:K.get(g).slice(iM,n-1),T:G.T.slice(iM,n-1),s:G.s,Z:[...G.Z]}]))};
  }else for(const[g,G]of GG){const h=lmHusk.G.get(g),P=K.get(g);h.P.forEach((v,j)=>P[iM+j]=v);h.T.forEach((v,j)=>{if(v)G.T[iM+j]=v});G.s=h.s;G.Z.splice(0,G.Z.length,...h.Z)}
  myDag(K,GG,ny.D,n-1);
  const D=lmHusk.dag||={L:lmKopi(lmHusk.L),nr:0,h:new Map,R:lmRuter(ny.D[n-1].k)};
  for(const[g,G]of GG){G.apne(n-1);if(G.T[n-1]){if(D.h.has(g))G.T[n-1].o.h=D.h.get(g);else D.h.set(g,G.T[n-1].o.h)}}
  D.nr=lmHandle(K,Sp,D.L,0,D.R,økt,spilt,D);
  for(const G of alle)G.lukk(n-1);
  K.ldr=lmKopi(D.L);const iDag=myPaa(ny.D[n-1].k)?myDagen(ny.D[n-1].k):0;for(const o of K.ldr){if(iDag)o.c+=Math.max(0,iDag-(D.nr?o.ink:0));o.V.push(o.c+add([...o.E].map(([g,m])=>m*naa(K,g))))}
}
