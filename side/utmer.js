/* Mer enn timer i What stands out: dagens hardeste slag, sangen du hørte mest, og det AI-ene ble ferdige med (ho-utmer A, valgt av Mathias 2.1.2027). Settes inn foran start.js av build.py. */
// En rad er som i utStor: m er tallet, S er tallet dag for dag eller uke for uke fra dagen som vises, og i tillegg q (fargen), ikon, T (teksten), u (under) og h (siden den åpner).
// Rekken går tilbake til den første dagen med et slikt tall. Det som ikke er lest, er 0 og tegnes aldri.
function utmStor(V,k,uke,minst){
  const fra=uke?0:k,D=V.slice(fra,V.findLastIndex(x=>x>=1)+1),m=D[0]||0;if(m<minst||D.slice(1).filter(x=>x>=1).length<(uke?2:5))return null;
  const nr=D.filter(x=>x>=m).length,i=D.findIndex((x,i)=>i&&x>=m);return{m,S:D,nr,av:D.length,en:Math.max(1,Math.round(D.length/nr)),siden:i<0?-1:i+fra,fra};
}
// «so far», eller dagen det var like mye sist.
const utmSiden=x=>x.siden<0?x.fra?'up to that day':'so far':utPer==='uke'?`since the week from ${otDag(Math.min(age(),(dayAt(0).getDay()+6)%7+x.siden*7))}`:`since ${utDag(x.siden)}`;
const utmPlass=(k,uke)=>uke?utUke(k):k;
// Det høyeste slaget. Bare kampene MAYA har lest i Honkai: Star Rail har slag, og navnet må være kjent, ellers vises ingen rad.
function utmSlag(k,uke){
  const n=Object.keys(store.apps).find(n=>SVSPILL.test(n)&&!skjultSpill(n)),D=n&&svData(n);if(!D?.A.length)return null;
  const V=[],B=[],slutt=age();for(const a of D.A){const d=dagerSiden(key(a.k.s));if(d<0||d>slutt)continue;const i=utmPlass(d,uke);if(!(V[i]>=a.v)){V[i]=a.v;B[i]=a}}
  const x=utmStor(Array.from(V,v=>v||0),k,uke,1),a=B[uke?0:k];if(!x||!a.hvem||!svFolk(a.hvem))return null;
  return{...x,q:spillfarge(n),ikon:`<span class="app utmb">${svBilde(a.hvem,44)}</span>`,T:`${nf(a.v)} in one hit with ${esc(svFolk(a.hvem))}`,u:`Your hardest hit in ${esc(dlrNavn(n))} ${utmSiden(x)}`,h:svAdr(D.n,'characters',a.hvem)};
}
// Hver dag huskes til det kommer flere sanger den dagen. En sang teller når den er hørt i et halvt minutt, som på Music.
let utmMinne=[null,new Map];
function utmDagSanger(k){
  const L=store.lytt,n=dagNk(k),ly=store.days[n]?.ly;if(!L||!ly)return null;if(utmMinne[0]!==L)utmMinne=[L,new Map];const g=utmMinne[1].get(n),merke=ly.length+'|'+ly.at(-1);if(g?.merke===merke)return g.M;
  const M=new Map;for(let i=0;i+2<ly.length;i+=3)if(ly[i+2]>=MSFULL&&L[ly[i]]){const s=lyKan(L,ly[i]);M.set(s,(M.get(s)||0)+1)}utmMinne[1].set(n,{merke,M});return M;
}
function utmSang(k,uke){
  const U=[];for(let d=0;d<=age();d++){const M=utmDagSanger(d);if(!M)continue;const i=utmPlass(d,uke);if(!uke)U[i]=M;else{const S=U[i]||=new Map;for(const[s,n]of M)S.set(s,(S.get(s)||0)+n)}}
  const x=utmStor(Array.from(U,M=>M?.size?Math.max(...M.values()):0),k,uke,3);if(!x)return null;const s=store.lytt[[...U[uke?0:k]].find(r=>r[1]===x.m)[0]];
  return{...x,q:'var(--ro)',ikon:`<span class="app utmi">${ic('music')}</span>`,T:`${esc(s[0])}, played ${fl(x.m,'time')}`,u:`The most of one song ${utmSiden(x)}`,h:sangAdr(s[1],s[0]).slice(1)};
}
// Oppgavene AI-ene svarte på, som Tasks finished i Stats.
function utmAi(k,uke){
  const V=[];for(let d=0;d<=age();d++){const J=aiDag(d)?.aj,i=utmPlass(d,uke);let n=0;for(const id in J||{})n+=J[id]?.[3]?.[0]||0;V[i]=(V[i]||0)+n}
  const x=utmStor(V,k,uke,3);return x&&{...x,q:'var(--li)',ikon:`<span class="app utmi">${ic('sparkles')}</span>`,T:`${fl(x.m,'task')} finished by your AIs`,u:`The most ${utmSiden(x)}`,h:'ai'};
}
const utmRader=(k,uke)=>[utmSlag(k,uke),catOf('Spotify')===HIDE?null:utmSang(k,uke),utmAi(k,uke)].filter(Boolean);
// Den øverste er det hardeste slaget når det er det høyeste som er lest. Ellers står det sjeldneste først, som før.
const utmSamlet=(A,M)=>{const r=x=>x.T&&x.h.startsWith('stats/')&&x.siden<0?1/0:x.av/x.nr;return[...A,...M].sort((a,b)=>r(b)-r(a)||(a.T?1:0)-(b.T?1:0)||b.m-a.m)};
