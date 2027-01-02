/* Sanger og album i søket. Raden spiller sangen, navnet åpner siden for den. Alt her regnes av det du har hørt i MAYA og det som ligger i spillelistene dine.
   Sanger du ikke har hørt, hentes fra ListenBrainz (sangsok i program/src/sangko.js), og bare når du velger raden «Find more songs». Settes inn etter sok.js av build.py. */
const sosNorm=s=>String(s||'').normalize('NFKD').toLowerCase().replace(/&/g,' and ').replace(/[\p{M}'’`´]+/gu,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
// Teksten det letes i. Har den en bokstav som ofte skrives om, står den der begge veier, så «soroya» finner Sørøya, og «ø» fortsatt bare finner ø.
const SOSB={ø:'o',æ:'ae',œ:'oe',ß:'ss',ł:'l',đ:'d',ð:'d',þ:'th',ı:'i'},sosBrett=n=>n.replace(/[øæœßłđðþı]/g,b=>SOSB[b]),sosTekst=s=>{const n=sosNorm(s),b=sosBrett(n);return' '+(b===n?n:n+' '+b)};
// Navnene gjort klare til søk huskes, for listen regnes på nytt hver gang en sang er ferdig.
const SOSN=new Map,sosKlar=(t,a)=>{const k=t+'\n'+a;let r=SOSN.get(k);if(!r){if(SOSN.size>4e4)SOSN.clear();const nt=sosNorm(t);SOSN.set(k,r={nt,nb:sosBrett(nt),w:sosTekst(t+' '+a),no:sosNorm(t.replace(SOSTIL,'')).split(' ')})}return r},sosNk=(t,a)=>{const r=sosKlar(t,a);return r.nk??=sjNokkel(a)+'\n'+likN(t)};
// Listen regnes én gang for hver endring i musikken, for det kan være mange tusen. De du har hørt mest, står først.
// Avspillingene og listene regnes hver for seg, så en ny avspilling ikke går gjennom alle listene igjen. Albumet er det første som er kjent.
let sosH={},sosG=null;
const sosHort=P=>msRegn('søk',P,()=>new Map,(M,P)=>{const egen=new Set;for(const x of P){if(!x.t||!x.a)continue;let r=M.get(x.i);if(!egen.has(r)){M.set(x.i,r=r?{...r}:{t:x.t,a:x.a,al:x.al||'',c:0,m:0});egen.add(r)}if(!r.al&&x.al)r.al=x.al;r.m+=x.m;if(x.m>=MSFULL)r.c++}return M},msKopi);
// Listene regnes på nytt når en av dem er en annen, eller når et navn eller album er kommet.
const sosTa=(G,x)=>{if(!x[0]||!x[1])return;const k=sosNk(x[0],x[1]),r=G.get(k);if(!r)G.set(k,{t:x[0],a:x[1],al:x[2]||'',c:0,m:0});else if(!r.al&&x[2])r.al=x[2]};
const sosMerke=()=>{const L=(store.lister||[]).map(l=>l.s);let n=0;for(const s of L)for(const x of s)n+=(x[0]?1:0)+(x[1]?1:0)+(x[2]?1:0);return{L,N:L.map(s=>s.length),n}},sosLikt=(a,b)=>!!a&&a.n===b.n&&a.L.length===b.L.length&&b.L.every((s,i)=>s===a.L[i]&&s.length===a.N[i]);
function sosLister(){const I=sosMerke();if(sosLikt(sosG,I))return sosG;const G=new Map;for(const s of I.L)for(const x of s)sosTa(G,x);return sosG={...I,G}}
function sosAlle(){
  const P=msAlle(),I=sosLister();if(sosH.P===P&&sosH.I===I)return sosH;const H=sosHort(P),G=I.G;
  const S=new Map;for(const r of H.values()){const k=sosNk(r.t,r.a),q=S.get(k);if(q){q.m+=r.m;q.c+=r.c;q.al||=r.al}else S.set(k,{...r,...sosKlar(r.t,r.a)})}for(const[k,g]of G){const r=S.get(k);if(!r)S.set(k,{...g,...sosKlar(g.t,g.a)});else if(!r.al&&g.al)r.al=g.al}
  const A=[];for(const r of msAlbum(P).values())if(r.a)A.push({al:r.al,a:r.a,m:r.m,...sosKlar(r.al,r.a)});
  return sosH={P,I,S:[...S.values()].sort((a,b)=>b.c-a.c||b.m-a.m),A:A.sort((a,b)=>b.m-a.m)};
}
// Navnene gjøres klare litt om gangen etter start, så den første bokstaven i søket og «Add to» ikke må vente på dem. Aldri mens et spill er foran.
async function sosVarm(){
  let t=0;const ro=async ms=>{do await new Promise(r=>setTimeout(r,ms));while(!loaded||playing()||document.hidden?ms=3e4:0);t=performance.now()};await ro(14e3);
  const st=store,S=(st.lytt||[]).filter(Boolean),I=sosMerke(),G=new Map;for(const L of[S,...I.L,S.map(s=>[s[3],s[1]])]){const liste=L!==S&&I.L.includes(L);for(const x of[...L]){if(liste)sosTa(G,x);else if(x[0]&&x[1])sosNk(x[0],x[1]);if(performance.now()-t>12)await ro(20);if(st!==store)return}}
  if(sosLikt(I,sosMerke())&&!sosLikt(sosG,I))sosG={...I,G};await ro(20);if(st===store)sosHort(msAlle());
}
sosVarm();
// Hvert ord må være begynnelsen av et ord i sangen eller artisten, så «clear glass» finner Clear Fruit av Glass Orchard. Skrift uten mellomrom kan treffe midt i.
// «ft.», «by» og «and» står ofte bare det ene stedet, og trengs ikke når det er andre ord.
const SOSFYLL=new Set(['and','og','by','av','ft','feat','featuring','with']),SOSTIL=/\s*[([].*$|\s[-–]\s.*$|\s(?:feat|ft)\.?\s.*$/i,sosDel=q=>{const O=sosNorm(q).split(' ').filter(Boolean),V=O.filter(o=>!SOSFYLL.has(o));return V.length?V:O};
const sosOrd=q=>{const O=sosDel(q);return w=>O.length>0&&O.every(o=>w.includes(/^[\u0000-\u024f]+$/.test(o)?' '+o:o))};
// Hvor mange skrivefeil det er i ordene, hvert for seg, så rekkefølgen er den samme som uten feil. Infinity når ett av dem ikke passer. Første bokstav må stemme, og bare ord på minst fire kan ha en feil.
function sosFeil(q){
  const O=sosDel(q),H=O.map(()=>new Map),ett=(o,w,M)=>{let f=M.get(w);if(f===undefined)M.set(w,f=w.startsWith(o)?0:o.length<4||w[0]!==o[0]?1/0:o.length<5&&w.length>o.length+1?1/0:(n=>n<=(o.length<8?1:2)?n:1/0)(skrivefeil(o,w)));return f};
  return{feil:w=>{let s=0;const W=w.trim().split(' ');for(let i=0;i<O.length&&s<1/0;i++){let b=1/0;for(const x of W)b=Math.min(b,ett(O[i],x,H[i]));s+=b}return s},hel:N=>N.every(x=>O.some((o,i)=>x.length<=o.length+1&&ett(o,x,H[i])<1/0))};
}
const sosBilde=(a,al)=>`<span class="sos">${omsl(a,al)}<i>${ic('play')}</i></span>`;
// Omslagene som alt er på PC-en. Søket henter ingen nye, ellers ble det ett oppslag for hver bokstav.
function sosOmslag(){for(const e of document.querySelectorAll('#hits .sos>[data-omsl],#sokt .sost>[data-omsl]')){const[a,al]=e.dataset.omsl.split('\n'),k=albKey(a,al),eg=mbBilde('b|'+k);if(eg)mbInn(e,eg),delete e.dataset.omsl;else if(eg===undefined&&own&&!demo){const b=KOPI.get(k)||ALBUM.get(k)?.i;if(b)omsSett(e,b);else if(KOPI.get(k)===undefined)kopiLes(a,al).then(sosBilder,()=>{})}}}
// Artistene i søket har bildet sitt, eller coveret til albumet du har hørt mest på. Også dette bare fra PC-en.
const SOSART=new Set,sosArtRad=x=>{const side=gaaTil(artAdr(x.n).slice(1));return[`<span class="sos">${artBolge(x.k)}</span>`,x.n,msTid(x.m),side,{titt:()=>{
  soktF=[['music','Open',side],...(lstKan()?[['play','Play',sosArtSpill(x)]]:[])];return`<div class="sosa">${artBolge(x.k).replace('data-art','data-topp data-art')}</div><div class="sktb"><b class="el">${esc(x.n)}</b><p class="m">Artist</p><div class="skti">${[[nf(x.c),x.c===1?'play':'plays'],[msTid(x.m),'listened']].map(([v,t])=>`<span><b>${v}</b><small class="m">${t}</small></span>`).join('')}</div><div class="soktk"><button type="button" class="bt ba" data-sokt="0">${ic('music')}Open</button>${soktF[1]?`<button type="button" class="bt" data-sokt="1">${ic('play')}Play</button>`:''}</div></div>`}}]};
const sosBilder=()=>{sosOmslag();sosArtister();sklBilder()};
function sosArtister(){
  if(!own||demo)return;for(const e of document.querySelectorAll('#hits .sos>[data-art],#sokt .sosa>[data-art]')){
    const k=e.dataset.art,eg=artEget(e),id=artId(k);if(eg){mbInn(e,eg);delete e.dataset.art;continue}if(eg===null)continue;if(ARTB.get(id)?.i){artSett(e,ARTB.get(id));continue}
    if(id&&!ARTB.get(id)&&!SOSART.has(id)){SOSART.add(id);artLes(id,true).catch(()=>{}).then(sosArtister);continue}
    const[a,al]=artAlbum(k).split('\n');if(!al)continue;const n=albKey(a,al),b=KOPI.get(n)||ALBUM.get(n)?.i;if(b)omsSett(e,b);else if(KOPI.get(n)===undefined)kopiLes(a,al).then(sosBilder,()=>{})}
}
const sosSpill=r=>()=>lstKan()?lstSpill([[r.t,r.a,r.al,0]]):say('Songs start from the app on your PC.'),sosListe=r=>()=>{
  const S=[lstRad(r)],L=[...(store.lister||[])].sort((a,b)=>(b.at||0)-(a.at||0));sokInn({ikon:sosBilde(r.a,r.al||r.t),navn:r.t,sp:'Which playlist?',H:[...L.map(l=>{const inne=l.s.some(x=>lstNk(x)===lstNk(S[0]));return[sokSy(inne?'check':'list'),l.n,inne?'Already there':fl(l.s.length,'song'),()=>{if(!venterPåFil())lstTil(l,S)}]}),[sokSy('plus'),'New playlist','',()=>lstNy(S)]]})};
function sosRad(r){
  const spill=sosSpill(r),side=gaaTil(sangAdr(r.a,r.t).slice(1));
  return[sosBilde(r.a,r.al||r.t),r.t,r.c?fl(r.c,'time'):r.ny?'':'Not heard yet',spill,{to:r.a,enter:'Play',apne:side,titt:()=>sosTitt(r,spill,side),valg:()=>[[sokSy('play'),'Play','',spill],[sokSy('music'),'Open the song','',side],[sokSy('plus'),'Add to a playlist','',sosListe(r),{bli:true}],[sokSy('mic-vocal'),'Open '+r.a,'',gaaTil(artAdr(r.a).slice(1))]]}];
}
// Ved siden av treffene: omslaget, tallene og knappene.
function sosTitt(r,spill,side){
  const T=r.c?[[nf(r.c),r.c===1?'play':'plays'],[msTid(r.m),'listened']]:[];soktF=[['play','Play',spill],['music','Open',side],['plus','Add to a playlist',sosListe(r),1]];
  return`<div class="sost">${omsl(r.a,r.al||r.t)}</div><div class="sktb"><b class="el">${esc(r.t)}</b><p class="m el">${esc(r.a)}${r.al?`<br>${esc(r.al)}`:''}</p>${T.length?`<div class="skti">${T.map(([v,t])=>`<span><b>${v}</b><small class="m">${t}</small></span>`).join('')}</div>`:''}<div class="soktk">${soktF.map(([i,t],j)=>`<button type="button" class="bt ${j?'':'ba'}" data-sokt="${j}">${ic(i)}${t}</button>`).join('')}</div></div>`;
}
// feil: også nesten rett skrevet. Da ses det bare på de 1500 du har hørt mest.
function sosTreff(q,feil){
  const n=sosNorm(q);if(!n)return[];const{S,A}=sosAlle(),m=sosOrd(q),O=n.split(' '),OS=new Set(O),K=feil&&sosFeil(q),F=new Map;
  // Står hele navnet på sangen i det du skrev, er resten artisten, og den går foran sanger som bare har ordene med: «lost nora vale».
  const hel=r=>r.no.every(o=>OS.has(o)||OS.has(sosBrett(o))),f=feil?r=>{const s=K.feil(r.w),v=s<1/0?s:nesten(n,r.w.trim())?3:1/0;F.set(r,v);return v<1/0}:r=>m(r.w),poeng=r=>feil?K.hel(r.no)-2*F.get(r):r.nt===n||r.nb===n?3:r.nt.startsWith(n)||r.nb.startsWith(n)||hel(r)?2:m(' '+r.nt+' '+r.nb)?1:0,velg=(L,k)=>(feil?L.slice(0,1500):L).filter(f).map((r,i)=>[r,poeng(r),i]).sort((a,b)=>b[1]-a[1]||a[2]-b[2]).slice(0,k).map(x=>x[0]);
  const R=velg(S,sokN(4)),B=velg(A.filter(r=>O.some(o=>(' '+r.nt+' '+r.nb).includes(' '+o))),sokN(2));
  // Spillelistene dine på navn, den du rørte sist først. Enter åpner lista.
  const P=[...(store.lister||[]),...alLister()].map(l=>[l,sosKlar(l.n,'')]).filter(([,r])=>feil?K.feil(r.w)<1/0:m(r.w)).sort(([a,x],[b,y])=>(y.nt===n)-(x.nt===n)||(b.at||0)-(a.at||0)).slice(0,sokN(3)).map(([l])=>[sokSy('list'),l.n,fl(l.s.length,'song'),gaaTil(lstAdr(l).slice(1))]);
  const forst=P.some(h=>sosNorm(h[1])===n)&&!R.some(r=>r.nt===n||r.nb===n);
  return[...(forst?[['Playlists',P]]:[]),['Songs',R.map(sosRad)],...(forst?[]:[['Playlists',P]]),['Albums',B.map(r=>[`<span class="sos">${omsl(r.a,r.al)}</span>`,r.al,msTid(r.m),gaaTil(albAdr(r.a,r.al).slice(1)),{to:r.a}])]].filter(g=>g[1].length);
}
// Passer alle ordene på en sang i treffene? Da er det ikke et spørsmål, selv om det begynner med «what» eller «how».
const sosPasser=(q,T)=>{const m=sosOrd(q);return T.some(([t,H])=>t==='Songs'&&H.some(h=>m(sosTekst(h[1]+' '+h[4]?.to))))};
// En sang som heter akkurat det du skrev, når søket svarer på noe annet: «October» og «Yesterday».
const sosHeter=(q,T,H)=>T.filter(g=>g[0]==='Songs').map(([t,R])=>[t,R.filter(h=>sosNorm(h[1])===sosNorm(q)&&!H.some(a=>a[1]===h[1]&&a[4]?.to===h[4].to))]).filter(g=>g[1].length);
// Spill og programmer står først. Begynner navnet på en side på det du skrev, står sidene også foran, hvis ikke en sang heter akkurat det.
function sosInn(G,M,q){
  const n=sosNorm(q),ar=sosArtHel(n,M);if(ar){
    // Hele navnet på en artist: artisten først, og sangene rett under. Et spill, et program eller en karakter med det samme navnet står foran.
    const her=G.find(g=>g[0]==='Artists')?.[1].find(h=>h[1]===ar.n)||sosArtRad(ar),R=G.filter(g=>g[0]!=='Artists'),andre=(G.find(g=>g[0]==='Artists')?.[1]||[]).filter(h=>h!==her),foran=g=>g[0]==='Your word'||['Games','Open','Characters'].includes(g[0])&&g[1].some(h=>sosNorm(h[1])===n);
    return[...R.filter(foran),['Artists',[her,...andre]],...M,...R.filter(g=>!foran(g))];
  }
  if(!M.length)return G;const F=sktForan(q,M),i=G.findIndex(g=>g[0]==='Pages and settings'),j=G.findIndex(g=>!F.includes(g[0])),side=i>=0&&G[i][1].some(h=>begynner(q,h[1]))&&!M.some(g=>g[0]==='Songs'&&g[1].some(h=>sosNorm(h[1])===n));
  return side?[...G.slice(0,i+1),...M,...G.slice(i+1)]:j<0?[...G,...M]:[...G.slice(0,j),...M,...G.slice(j)];
}
/* ---------- Sanger du ikke har hørt ---------- */
// Teksten i feltet sendes til ListenBrainz når du velger raden, og aldri før. Aldri mens et spill er foran.
// Passer teksten på navnet til en artist du har hørt, følger id-en til artisten med etter en tabulator, så de mest kjente sangene kommer raskt.
const sosArtist=q=>{const m=sosOrd(q),ar=msSum(msAlle()).A.find(x=>m(' '+sosNorm(x.k)))?.k,id=ar&&artId(ar);return id?'\t'+id:''};
let sosNr=0;
async function sosFinn(q){
  const nr=++sosNr,v={ikon:sokSy('search'),navn:q,sp:'Songs called…',H:[],tom:'Looking…',alt:true};if(lstForan())return say('Songs can’t be looked up while a game is in front.');sokInn(v);const mitt=sokVed;
  let R=null;try{R=JSON.parse(await desk.fs.readFile('sangsok:'+q+sosArtist(q),'utf8'))}catch{}if(nr!==sosNr||sokVed!==mitt)return;
  if(!Array.isArray(R))mitt.tom='Couldn’t look up songs. Try again in a moment.';else{const kjent=new Map(sosAlle().S.map(r=>[sjNokkel(r.a)+'\n'+likN(r.t),r]));mitt.H=R.filter(x=>Array.isArray(x)&&x[0]&&x[1]).slice(0,40).map(([t,a,al])=>sosRad(kjent.get(sjNokkel(a)+'\n'+likN(t))||{t:String(t),a:String(a),al:String(al||''),c:0,m:0,ny:1}));mitt.tom='No songs found'}
  sokGml='\0';find();
}
const sosFlere=q=>q.length<2||!lstKan()?[]:[[sokSy('music'),'Find more songs','ListenBrainz',()=>sosFinn(q),{bli:true,knapp:'Find songs'}]];
