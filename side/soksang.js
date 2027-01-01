/* Sanger og album i søket. Raden spiller sangen, navnet åpner siden for den. Alt her regnes av det du har hørt i MAYA og det som ligger i spillelistene dine.
   Sanger du ikke har hørt, hentes fra ListenBrainz (sangsok i program/src/sangko.js), og bare når du velger raden «Find more songs». Settes inn etter sok.js av build.py. */
const sosNorm=s=>String(s||'').normalize('NFKD').toLowerCase().replace(/[\p{M}'’`´]+/gu,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
// Listen regnes én gang for hver endring i musikken, for det kan være mange tusen. De du har hørt mest, står først.
let sosH={};
function sosAlle(){
  const P=msAlle(),L=store.lister||[],n=L.map(l=>l.id+l.s.length+(l.at||'')).join();if(sosH.P===P&&sosH.n===n)return sosH;
  const S=new Map,A=new Map,ta=(t,a,al)=>{const k=sjNokkel(a)+'\n'+likN(t);let r=S.get(k);if(!r)S.set(k,r={t,a,al:al||'',c:0,m:0});else if(!r.al&&al)r.al=al;return r};
  for(const x of P){if(!x.t||!x.a)continue;const r=ta(x.t,x.a,x.al);r.m+=x.m;if(x.m>=MSFULL)r.c++;if(x.al){const k=x.ar+'\n'+likN(x.al),q=A.get(k)||{al:x.al,a:x.a,m:0};q.m+=x.m;A.set(k,q)}}
  for(const l of L)for(const x of l.s)if(x[0]&&x[1])ta(x[0],x[1],x[2]);
  for(const r of S.values()){r.nt=sosNorm(r.t);r.w=' '+r.nt+' '+sosNorm(r.a)}for(const r of A.values()){r.nt=sosNorm(r.al);r.w=' '+r.nt+' '+sosNorm(r.a)}
  return sosH={P,n,S:[...S.values()].sort((a,b)=>b.c-a.c||b.m-a.m),A:[...A.values()].sort((a,b)=>b.m-a.m)};
}
// Hvert ord må være begynnelsen av et ord i sangen eller artisten, så «clear glass» finner Clear Fruit av Glass Orchard. Skrift uten mellomrom kan treffe midt i.
const sosOrd=q=>{const O=sosNorm(q).split(' ').filter(Boolean);return w=>O.length>0&&O.every(o=>w.includes(/^[\u0000-\u024f]+$/.test(o)?' '+o:o))};
const sosBilde=(a,al)=>`<span class="sos">${omsl(a,al)}<i>${ic('play')}</i></span>`;
// Omslagene som alt er på PC-en. Søket henter ingen nye, ellers ble det ett oppslag for hver bokstav.
function sosOmslag(){for(const e of document.querySelectorAll('#hits .sos>[data-omsl],#sokt .sost>[data-omsl]')){const[a,al]=e.dataset.omsl.split('\n'),k=albKey(a,al),eg=mbBilde('b|'+k);if(eg)mbInn(e,eg),delete e.dataset.omsl;else if(eg===undefined&&own&&!demo){const b=KOPI.get(k)||ALBUM.get(k)?.i;if(b)omsSett(e,b);else if(KOPI.get(k)===undefined)kopiLes(a,al).then(sosBilder,()=>{})}}}
// Artistene i søket har bildet sitt, eller coveret til albumet du har hørt mest på. Også dette bare fra PC-en.
const SOSART=new Set,sosArtRad=x=>{const side=gaaTil(artAdr(x.n).slice(1));return[`<span class="sos">${artBolge(x.k)}</span>`,x.n,msTid(x.m),side,{titt:()=>{
  soktF=[['music','Open',side]];return`<div class="sosa">${artBolge(x.k).replace('data-art','data-topp data-art')}</div><div class="sktb"><b class="el">${esc(x.n)}</b><p class="m">Artist</p><div class="skti">${[[nf(x.c),x.c===1?'play':'plays'],[msTid(x.m),'listened']].map(([v,t])=>`<span><b>${v}</b><small class="m">${t}</small></span>`).join('')}</div><div class="soktk"><button type="button" class="bt ba" data-sokt="0" tabindex="-1">${ic('music')}Open</button></div></div>`}}]};
const sosBilder=()=>{sosOmslag();sosArtister()};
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
  return`<div class="sost">${omsl(r.a,r.al||r.t)}</div><div class="sktb"><b class="el">${esc(r.t)}</b><p class="m el">${esc(r.a)}${r.al?`<br>${esc(r.al)}`:''}</p>${T.length?`<div class="skti">${T.map(([v,t])=>`<span><b>${v}</b><small class="m">${t}</small></span>`).join('')}</div>`:''}<div class="soktk">${soktF.map(([i,t],j)=>`<button type="button" class="bt ${j?'':'ba'}" data-sokt="${j}" tabindex="-1">${ic(i)}${t}</button>`).join('')}</div></div>`;
}
// feil: også nesten rett skrevet. Da ses det bare på de 1500 du har hørt mest.
function sosTreff(q,feil){
  const n=sosNorm(q);if(!n)return[];const{S,A}=sosAlle(),m=sosOrd(q),f=feil?(r,t)=>nesten(n,t+' '+sosNorm(r.a)):r=>m(r.w),poeng=r=>r.nt===n?3:r.nt.startsWith(n)?2:m(' '+r.nt)?1:0,velg=(L,k)=>(feil?L.slice(0,1500):L).filter(r=>f(r,r.nt)).map((r,i)=>[r,poeng(r),i]).sort((a,b)=>b[1]-a[1]||a[2]-b[2]).slice(0,k).map(x=>x[0]);
  const O=n.split(' '),R=velg(S,4),B=velg(A.filter(r=>O.some(o=>(' '+r.nt).includes(' '+o))),2);
  return[['Songs',R.map(sosRad)],['Albums',B.map(r=>[`<span class="sos">${omsl(r.a,r.al)}</span>`,r.al,msTid(r.m),gaaTil(albAdr(r.a,r.al).slice(1)),{to:r.a}])]].filter(g=>g[1].length);
}
// Spill og programmer står først. Begynner navnet på en side på det du skrev, står sidene også foran, hvis ikke en sang heter akkurat det.
function sosInn(G,M,q){
  if(!M.length)return G;const n=sosNorm(q),i=G.findIndex(g=>g[0]==='Pages and settings'),j=G.findIndex(g=>!['Your word','Games','Open'].includes(g[0])),side=i>=0&&G[i][1].some(h=>begynner(q,h[1]))&&!M.some(g=>g[0]==='Songs'&&g[1].some(h=>sosNorm(h[1])===n));
  return side?[...G.slice(0,i+1),...M,...G.slice(i+1)]:j<0?[...G,...M]:[...G.slice(0,j),...M,...G.slice(j)];
}
/* ---------- Sanger du ikke har hørt ---------- */
// Teksten i feltet sendes til ListenBrainz når du velger raden, og aldri før. Aldri mens et spill er foran.
// Passer teksten på navnet til en artist du har hørt, følger id-en til artisten med etter en tabulator, så de mest kjente sangene kommer raskt.
const sosArtist=q=>{const m=sosOrd(q),M=new Map;for(const x of msAlle())if(x.a)M.set(x.ar,(M.get(x.ar)||0)+x.m);const ar=[...M].filter(([k])=>m(' '+sosNorm(k))).sort((a,b)=>b[1]-a[1])[0]?.[0],id=ar&&artId(ar);return id?'\t'+id:''};
let sosNr=0;
async function sosFinn(q){
  const nr=++sosNr,v={ikon:sokSy('search'),navn:q,sp:'Songs called…',H:[],tom:'Looking…',alt:true};if(lstForan())return say('Songs can’t be looked up while a game is in front.');sokInn(v);const mitt=sokVed;
  let R=null;try{R=JSON.parse(await desk.fs.readFile('sangsok:'+q+sosArtist(q),'utf8'))}catch{}if(nr!==sosNr||sokVed!==mitt)return;
  if(!Array.isArray(R))mitt.tom='Couldn’t look up songs. Try again in a moment.';else{const kjent=new Map(sosAlle().S.map(r=>[sjNokkel(r.a)+'\n'+likN(r.t),r]));mitt.H=R.filter(x=>Array.isArray(x)&&x[0]&&x[1]).slice(0,40).map(([t,a,al])=>sosRad(kjent.get(sjNokkel(a)+'\n'+likN(t))||{t:String(t),a:String(a),al:String(al||''),c:0,m:0,ny:1}));mitt.tom='No songs found'}
  sokGml='\0';find();
}
const sosFlere=q=>q.length<2||!lstKan()?[]:[[sokSy('music'),'Find more songs','ListenBrainz',()=>sosFinn(q),{bli:true,knapp:'Find songs'}]];
