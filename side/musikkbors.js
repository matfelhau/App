/* Game Market: artister og sanger på børsen (Mathias ba om dem 29.12.2026 og valgte A 1.1.2027). Settes inn etter levende.js av build.py. */
// store.musbors={d: dagen regelen kom, n: {nøkkel: [første dag med pris, navn, artist, album]}}. Nøkkelen er «art:artist» eller «sang:artist¦sang», med de samme navnene som Music bruker, så to skrivemåter av en sang er én.
// Prisen regnes som for et spill. Minuttene du hører, ganges opp, og prisen ganges ned, så det ikke trengs egne satser. De andre spillerne handler aldri musikk, ellers ville gamle handler og priser flyttet seg.
const MX={MIN:{art:4,sang:12},PRIS:{art:.5,sang:.25}, // en artist starter på 10 og en sang på 5, når et spill starter på 20
  ANT:10,DAGER:3,VINDU:28,  // ti avspillinger på fire uker, på minst tre ulike dager, gir pris fra midnatt etter
  LANG:1200,KORT:45};               // noe som varer over 20 minutter, er trolig en podkast eller en miks, og er ikke med
// Tellingen av musikk ble riktig 1. januar. Eldre lytting gir verken plass eller pris.
const MXFRA='2027-01-02';
const mxSlag=g=>typeof g!=='string'?'':g.startsWith('art:')?'art':g.startsWith('sang:')?'sang':'',mxEr=g=>!!mxSlag(g),mxF=g=>MX.PRIS[mxSlag(g)]||1,mxArtNk=g=>mxSlag(g)==='sang'?'art:'+g.slice(5).split('¦')[0]:g;
const mxAlle=()=>store?.musbors?.n||{},mxRad=g=>mxAlle()[g]||['','','',''],mxVis=g=>mxRad(g)[1]||'Unknown',mxHvem=g=>mxSlag(g)==='sang'?mxRad(g)[2]:'';
// Det som vises under ett navn på børsen: spill, programmer eller musikk.
const mkSlag=g=>mxEr(g)?'m':catOf(g)==='Spill'?'t':'p';
/* ---------- Det du har hørt ---------- */
// En avspilling hører til dagen den begynte, også på Music. Her deles den ved midnatt, så prisen for i går aldri endres: store.musbors.l er sekundene den hadde da dagen var over, for hver avspilling ({dag:{start:sekunder}}). Det som kom etterpå, hører til den neste dagen.
// Natten klokka stilles, har dagen 23 eller 25 timer.
const mxLengde=k=>(from(pluss(k,1))-from(k))/1e3,mxFoer0=(s,k,b,m,d)=>Math.min(m,d-b,s.musbors?.l?.[k]?.[b]??1/0);
// Ikke reklamer og ikke lange episoder. Er lengden ukjent, brukes tiden du hørte.
const mxMed=(x,m)=>!!x&&m>=MSFULL&&(x[2]||m)<=MX.LANG&&!(x[2]>0&&x[2]<MX.KORT)&&!!String(x[1]||'').trim();
// Én dag: {nøkkel: [sekunder, avspillinger, sangen]} og avspillingene. Huskes til dagen får noe nytt.
let mxDagH=new Map,mxDagS=null;
function mxDag(s,k){
  const d=s.days||{},l=s.musbors?.l,S=s.lytt;if(mxDagS!==s){mxDagS=s;mxDagH=new Map}const h=mxDagH.get(k);
  if(h&&d[k]?.ly===h.L0&&d[h.f]?.ly===h.F0&&h.S===S&&h.l===l&&(!h.L0||h.n===h.L0.length&&h.sist===h.L0.at(-1))&&(!h.F0||h.fn===h.F0.length&&h.fs===h.F0.at(-1))&&(!h.ny||h.nr===lyNr))return h.ut;
  const f=h?.f||pluss(k,-1),L0=d[k]?.ly,F0=d[f]?.ly,L=Array.isArray(L0)?L0:[],F=Array.isArray(F0)?F0:[];
  const df=F.length?mxLengde(f):0,dk=mxLengde(k),T=new Map,A=[],legg=(x,b,m,ant)=>{const ar=sjNokkel(x[1]),N=['art:'+ar];if(String(x[0]||'').trim())N.push('sang:'+ar+'¦'+likN(x[0]));for(const g of N){const t=T.get(g);if(t){t[0]+=m;t[1]+=ant}else T.set(g,[m,ant,x])}A.push([N,b,m])};
  for(let i=0;i+2<F.length;i+=3){const x=S?.[F[i]],m=F[i+2],m0=mxFoer0(s,f,F[i+1],m,df);if(m>m0&&mxMed(x,m))legg(x,0,m-(m0>=MSFULL?m0:0),m0>=MSFULL?0:1)}
  for(let i=0;i+2<L.length;i+=3){const x=S?.[L[i]],m=mxFoer0(s,k,L[i+1],L[i+2],dk);if(m>=MSFULL&&mxMed(x,L[i+2]))legg(x,L[i+1],m,1)}
  const ut=L.length||A.length?{n:A.length,sum:A.reduce((a,x)=>a+x[2],0),T,A}:null;mxDagH.set(k,{f,L0,F0,n:L0?.length,sist:L0?.at(-1),fn:F0?.length,fs:F0?.at(-1),S,l,nr:lyNr,ny:dgSiden(k)<2,ut});return ut;
}
// Dagen er over: husk hvor langt hver avspilling var kommet. Av de eldre dagene beholdes bare de som ble lengre etterpå.
function mxLaas(i){
  const y=pluss(i,-1),l=store.musbors.l||{};if(y<MXFRA||has(l,y))return;const d=mxLengde(y),ny={},hver=(k,f)=>{const L=store.days[k]?.ly||[],o={};for(let j=0;j+2<L.length;j+=3)f(o,L[j+1],L[j+2]);return o};
  for(const k in l){const o=hver(k,(o,b,m)=>{if(l[k][b]<m)o[b]=l[k][b]});if(Object.keys(o).length)ny[k]=o}
  ny[y]=hver(y,(o,b,m)=>{o[b]=Math.min(m,d-b)});store.musbors={...store.musbors,l:ny};dirty=true;
}
// Musikk på mobilen ses ikke, og loggen kan være slått av. En dag helt uten musikk regnes derfor som en dag PC-en var av.
const mxStille=k=>k<key(Date.now())&&!mxDag(store,k)?.A.length;
// Når på dagen den første sangen begynte, som en del av dagen, eller 1 når ingenting er hørt.
const mxForste=k=>{const A=mxDag(store,k)?.A;return A?.length?Math.min(...A.map(x=>x[1]))/mxLengde(k):1};
const mxTid=(k,g)=>{const r=mxRad(g)[0];return r&&k>=r&&(mxDag(store,k)?.T.get(g)?.[0]||0)/60||0}; // minuttene du hørte, fra den dagen det kom på børsen
// Minuttene for spill, programmer og musikk på samme måte: mkMin er det prisen regner med, og mkTid det du ser.
const mkTid=(k,g)=>mxEr(g)?mxTid(k,g):store.days[k]?.a?.[g]||0,mkMin=(k,g)=>mxEr(g)?mxTid(k,g)*MX.MIN[mxSlag(g)]:store.days[k]?.a?.[g]||0;
// Er kravet nådd med dagene fra og med a til og med b?
let mxVindu={b:'',K:[]}; // dagene fram til og med b, for mange navn spør om de samme
function mxNok(g,a,b){if(mxVindu.b!==b)mxVindu={b,K:Array.from({length:MX.VINDU},(_,i)=>pluss(b,i+1-MX.VINDU))};let n=0,d=0;for(const k of mxVindu.K){if(k<a||k<MXFRA)continue;const t=mxDag(store,k)?.T.get(g);if(t?.[1]){n+=t[1];d++}}return n>=MX.ANT&&d>=MX.DAGER}
// Alt på børsen: {M: minuttene hver dag, i: plassen til den første dagen}, og avspillingene som økter. Regnes på nytt når det er hørt noe nytt.
let mxHusk=null;
function mxGrunnlag(n){
  // Mens siden tegnes, er det sjekket én gang at ingenting er nytt, og da gjelder det like lenge som prisene (kurser).
  const N=mxAlle(),i0=key(Date.now()),P=bibBuf?.P;if(P&&bibBuf.mxP===P&&mxHusk&&mxHusk.N===N&&mxHusk.n===n&&mxHusk.l===store.musbors.l&&mxHusk.i0===i0&&mxHusk.dager===store.days)return mxHusk;if(P)bibBuf.mxP=P;let sig=0,fra=i0;for(const g in N)if(N[g][0]<fra)fra=N[g][0];const D=[];for(let d=Math.min(n-1,Math.max(0,dgSiden(fra)));d>=0;d--){const k=dagNk(d),x=mxDag(store,k);D.push([k,n-1-d,x]);if(x)sig=(sig*31+x.n*7+x.sum*(d+3))%1e12}
  if(mxHusk&&mxHusk.N===N&&mxHusk.n===n&&mxHusk.l===store.musbors.l&&mxHusk.i0===i0&&mxHusk.sig===sig&&mxHusk.dager===store.days)return mxHusk;
  const R=new Map,O=new Map;for(const g in N)if(N[g][0]<=i0)R.set(g,{M:Array(n).fill(0),i:Math.max(0,n-1-dgSiden(N[g][0]))});
  for(const[k,i,x]of D){if(!x)continue;for(const[g,t]of x.T){const r=R.get(g);if(r&&i>=r.i)r.M[i]=t[0]/60*MX.MIN[mxSlag(g)]}}
  return mxHusk={N,n,l:store.musbors.l,i0,sig,dager:store.days,R,D,O};
}
const mxBors=n=>demo||!loaded||!Object.keys(mxAlle()).length?new Map:mxGrunnlag(n).R;
// Øktene til et spill, eller avspillingene til en artist eller sang.
function mkOkter(g){
  if(!mxEr(g))return store.sess.filter(x=>x.n===g);const n=Math.max(0,age())+1;if(!mxBors(n).has(g))return[];const H=mxHusk,har=H.O.get(g);if(har)return har;
  const L=[],fra=mxRad(g)[0];for(const[k,,x]of H.D)if(x&&k>=fra&&x.T.has(g)){const a=+from(k);for(const[N,s,m]of x.A)if(N.includes(g))L.push({n:g,s:a+s*1e3,e:a+(s+m)*1e3,m:m/60,b:[]})}H.O.set(g,L);return L;
}
/* ---------- Hvem som kommer inn ---------- */
let mxSist=0;
function mxSjekk(nå=Date.now()){
  if(demo||!loaded||!store.nykurs?.t||nå-mxSist<6e4&&nå>=mxSist)return;mxSist=nå;const i=key(nå);if(!store.musbors){store.musbors={d:i,n:{}};dirty=true}mxLaas(i);
  const T=new Map;for(let k=[MXFRA,pluss(i,1-MX.VINDU)].sort().at(-1);k<=i;k=pluss(k,1)){const D=mxDag(store,k);if(D)for(const[g,[,c,x]]of D.T){if(!c)continue;const t=T.get(g);if(t){t.c+=c;t.d++;t.x=x}else T.set(g,{c,d:1,x})}}
  const ny={};for(const[g,t]of T)if(t.c>=MX.ANT&&t.d>=MX.DAGER&&!has(mxAlle(),g))ny[g]=mxSlag(g)==='art'?[pluss(i,1),t.x[1]]:[pluss(i,1),t.x[0],t.x[1],t.x[3]||''];
  if(Object.keys(ny).length){store.musbors={...store.musbors,n:{...mxAlle(),...ny}};dirty=true;save()}
}
// Artister og sanger der alt du har hørt, er slettet. De skal ikke stå igjen med navn.
function mxBorte(s){const N=s.musbors?.n;if(!N)return[];const igjen=new Set;for(const k in s.days||{}){const D=mxDag(s,k);if(D)for(const g of D.T.keys())igjen.add(g)}const ut=Object.keys(N).filter(g=>!igjen.has(g));if(ut.length)s.musbors={...s.musbors,n:Object.fromEntries(Object.entries(N).filter(([g])=>igjen.has(g)))};return ut}
function mxRensk(s){
  const o=s.musbors;if(o===undefined)return;const dag=d=>typeof d==='string'&&/^\d{4}-\d\d-\d\d$/.test(d);if(!o||typeof o!=='object'||Array.isArray(o)||!dag(o.d)){delete s.musbors;return}
  const N=o.n&&typeof o.n==='object'&&!Array.isArray(o.n)?o.n:{};const l=o.l&&typeof o.l==='object'&&!Array.isArray(o.l)?Object.fromEntries(Object.entries(o.l).filter(([k,x])=>dag(k)&&x&&typeof x==='object'&&!Array.isArray(x)).map(([k,x])=>[k,Object.fromEntries(Object.entries(x).filter(([b,m])=>/^\d+$/.test(b)&&Number.isFinite(m)&&m>=0))])):null;s.musbors={d:o.d,n:Object.fromEntries(Object.entries(N).filter(([g,x])=>mxEr(g)&&Array.isArray(x)&&dag(x[0])&&typeof x[1]==='string').map(([g,x])=>[g,mxSlag(g)==='art'?[x[0],x[1]]:[x[0],x[1],typeof x[2]==='string'?x[2]:'',typeof x[3]==='string'?x[3]:'']])),...(l?{l}:{})};
}
/* ---------- Det du ser ---------- */
// Artister har rundt bilde, og sanger coveret. De hentes som på Music.
const mxBilde=(g,c='')=>mxSlag(g)==='art'?artBolge(g.slice(4),c):omsl(mxRad(g)[2],mxRad(g)[3],c),mxIko=g=>`<span class="app mxi${mxSlag(g)==='art'?' rund':''}">${mxBilde(g)}</span>`;
const mxApen=new Set,mxSanger=(K,a,G)=>G.filter(g=>mxSlag(g)==='sang'&&mxArtNk(g)===a);
let mxFoer='';
// Artistene med sangene under. Med Biggest rise, Biggest fall og Your shares er listen én, så den øverste er størst av alle.
function mxListe(K,G,sort){
  if(mxEr(aksje)&&aksje!==mxFoer){mxFoer=aksje;mxApen.add(mxArtNk(aksje))}const V=new Set(G),flere=(L,rad,ant)=>{const vis=ktAlle?L:L.filter((g,i)=>i<ant||g===aksje||g===mxArtNk(aksje));return vis.map(rad).join('')+(L.length>ant?`<button class="bt ktb" data-do="ktalle" aria-expanded="${ktAlle}">${ktAlle?'Show fewer':`Show all ${L.length}`}</button>`:'')};
  if(sort!=='pris')return flere(sort==='eier'?G.filter(g=>eier(g)>0):G,g=>gmsRad(K,g,true),12);
  const S=new Map;for(const g of G)if(mxSlag(g)==='sang'&&V.has(mxArtNk(g)))(S.get(mxArtNk(g))||S.set(mxArtNk(g),[]).get(mxArtNk(g))).push(g);
  return flere(G.filter(g=>mxSlag(g)==='art'||!V.has(mxArtNk(g))),g=>mxSlag(g)==='sang'?gmsRad(K,g,true):gmsRad(K,g,false,S.get(g)?.length||0)+(mxApen.has(g)&&S.has(g)?`<div class="mxs" data-mxs="${esc(g)}"><div>${S.get(g).map(s=>gmsRad(K,s)).join('')}</div></div>`:''),20);
}
const mxTom=()=>tomSide('music','No prices yet',`An artist or a song gets a price after ten plays on at least three days.`,'<a class="bt bk" href="#musikk">Open Music</a>');
// Linjen under prisen når noe står i fare, eller er borte.
const mxRedd=g=>mxSlag(g)==='art'?'One song saves it.':'Play it once to save it.';
const mxFold=(a,ut)=>{const e=document.querySelector(`[data-mxs="${CSS.escape(a)}"]`);if(!e||matchMedia('(prefers-reduced-motion:reduce)').matches)return Promise.resolve();const h=e.offsetHeight,K=[{height:0,opacity:0},{height:h+'px',opacity:1}];return e.animate(ut?K:K.reverse(),{duration:280,easing:'cubic-bezier(.32,.72,0,1)',fill:ut?'none':'forwards'}).finished.catch(()=>{})};
// Et trykk velger artisten og viser sangene. Et nytt trykk på den samme lukker dem.
function mxArt(g){
  if(g!==aksje){const apen=mxApen.has(g);mxFoer=g;mxApen.add(g);MDO.maksje(g);if(!apen)mxFold(g,true);return}
  if(mxApen.has(g)){mxFold(g,false).then(()=>{mxApen.delete(g);draw()})}else{mxApen.add(g);draw();mxFold(g,true)}
}
