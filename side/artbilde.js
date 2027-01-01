/* Bildene av artistene, og noen setninger om dem. Settes inn foran start.js av build.py. */
// Artisten er alt kjent hos MusicBrainz fra sjanger.js, så det er alltid riktig person. Bildet er et fritt bilde fra Wikimedia Commons, og teksten er fra Wikipedia. Hovedprogrammet lagrer begge på PC-en.
// ARTB={id hos MusicBrainz: {b: bildet, n: fotograf, l: lisens, k: siden til bildet, t: teksten, w: siden på Wikipedia, i: ferdig Image}}, eller null når det ikke er hentet ennå.
const ARTB=new Map,ARTKO=[];let artGang=false,artVent=0,artPause=0,artLedig=false;const ARTFEIL=new Map;
// Rett etter at en ny artist er kjent, hentes bildet uten å vente. Er det artisten du ser på, går det foran.
const artVekk=k=>{if(artLedig){artLedig=false;artVent=0}if(page==='musikk'&&(sjNokkel(msArtist())===k||document.querySelector(`[data-art="${CSS.escape(k)}"]`)))soft()};
const artId=k=>(has(store.sjanger||{},k)&&store.sjanger[k][3])||'',artInfo=k=>ARTB.get(artId(k))||null;
// Bilder som kommer mens du ser på, settes inn samlet. Ett og ett fikk nettleseren til å regne ut siden på nytt for hvert bilde, og første gang Songs ble åpnet, sto den stille i nesten et halvt sekund.
// De toner inn der stolpene sto, som bildene i Library. Tegnes siden på nytt, står bildene der med en gang.
let bildeT=0;const bildeSnart=()=>{bildeT||=setTimeout(()=>{bildeT=0;settArtister(true);settAlbum(true)},20)};
const bildeInn=N=>{if(N.length&&!glRolig())for(const i of N.filter(i=>i.isConnected&&glSynlig(i.getBoundingClientRect())))glSpill(i,[{opacity:0},{opacity:1}])};
// artRunde økes når alt glemmes. Et svar som var på vei da, legges ikke inn etterpå.
let artRunde=0;
async function artLes(id,lager){
  const runde=artRunde,glemt=()=>{if(runde!==artRunde)throw Error('GLEMT')},r=JSON.parse(await desk.fs.readFile(`artistbilde:${id}${lager?'|lager':''}`,'utf8')||'null');glemt();if(!r)return false;const x={};for(const f of['n','l','k','t','w'])x[f]=typeof r[f]==='string'?r[f]:'';
  if(/^data:image\/jpeg;base64,/.test(r.b)){const i=new Image;await new Promise(ja=>{i.onload=i.onerror=ja;i.src=r.b});glemt();if(i.naturalWidth)x.i=i}x.gml=!(r.v>=(x.i?3:4));ARTB.set(id,x);bildeSnart();return x;
}
// Til bildet er her, og når det ikke finnes, står coveret til albumet du har hørt mest på av dem. Uten album står lydbølgen.
let artAlH=[];const artAlbum=k=>{const P=msAlle();if(artAlH[0]!==P){const M=new Map;for(const x of P)if(x.al){const r=M.get(x.ar)||M.set(x.ar,new Map).get(x.ar),l=likN(x.al),q=r.get(l)||r.set(l,{t:x.a+'\n'+x.al,m:0}).get(l);q.m+=x.m}artAlH=[P,new Map([...M].map(([k,r])=>[k,[...r.values()].sort((a,b)=>b.m-a.m)[0].t]))]}return artAlH[1].get(k)||''};
const artBolge=(k,c='')=>msBolge(k,c).replace('<span ',`<span data-art="${esc(k)}" `);
const artSett=(e,x)=>{const i=new Image;i.src=x.i.src;i.alt='';i.draggable=false;e.classList.add('mqf2');e.classList.remove('omsl');e.replaceChildren(i);delete e.dataset.art;delete e.dataset.omsl;return i};
// data-topp: et stort felt, der ditt eget banner går foran ditt eget bilde av artisten.
const artEget=e=>{const k=e.dataset.art;return mbBilde((has(e.dataset,'topp')&&mbRad('t|'+k)?.f?'t|':'a|')+k)};
// Bildet fra PC-en. Ligger det ikke der, settes artisten i køen.
// artLeser er dem som leses nå. Så lenge står stolpene, ellers kom et albumcover først og ble byttet med artisten et øyeblikk etter.
// På siden til artisten tegnes toppen med en gang svaret er her. Før sto den lille toppen til neste måling, og så hoppet siden.
const artLeser=new Set;
// Artistene du har åpnet som ikke har noe bilde. De får den lave toppen med en gang, også etter en omstart.
const artUten=id=>!!sistTa('artuten')?.i?.includes?.(id),artHusk=(id,uten)=>{if(artUten(id)!==uten)sistGjem('artuten',{i:[...(sistTa('artuten')?.i||[]).filter(x=>x!==id),...(uten?[id]:[])].slice(-300)})};
const artFra=id=>{const runde=artRunde;ARTB.set(id,null);artLeser.add(id);return artLes(id,true).catch(()=>null).then(x=>{artLeser.delete(id);bildeSnart();if(x&&page==='musikk'&&artId(sjNokkel(msArtist()))===id)soft();if(runde===artRunde&&(!x||x.gml)&&!ARTKO.includes(id))ARTKO.push(id)}).catch(()=>{})};
function settArtister(sent=false){
  let nytt=false;const N=[];
  for(const e of document.querySelectorAll('[data-art]')){const eg=artEget(e);if(eg!==undefined){if(eg){mbInn(e,eg);delete e.dataset.art}continue}const id=artId(e.dataset.art);if(!own||demo)continue;
    if(id&&!ARTB.has(id))artFra(id);if(artLeser.has(id))continue;const x=ARTB.get(id);
    if(!x?.i){if(!has(e.dataset,'cov')){e.dataset.cov='';const t=artAlbum(e.dataset.art);if(t){e.dataset.omsl=t;nytt=true}}continue}
    N.push(artSett(e,x));if(e.classList.contains('kjempe')&&(x.n||x.l))e.dataset.tip=['Photo: '+(x.n||'unknown'),x.l].filter(Boolean).join('\n')+'\nWikimedia Commons'}
  if(nytt)settAlbum(sent);arbPass();if(sent)bildeInn(N);
}
// Først dem du ser på nå, så dem du har hørt mest på. Én om gangen, og aldri mens du spiller.
function artNeste(){
  const her=page==='musikk'&&artId(sjNokkel(msArtist()));if(her&&!ARTB.has(her)&&!koVenter(ARTFEIL,her))return her;const i=ARTKO.findIndex(id=>id===her&&!koVenter(ARTFEIL,id)),j=i<0?ARTKO.findIndex(id=>!koVenter(ARTFEIL,id)):i;if(j>=0)return ARTKO.splice(j,1)[0];const M=new Map;for(const x of msAlle())M.set(x.ar,(M.get(x.ar)||0)+x.m);
  for(const[k]of[...M].sort((a,b)=>b[1]-a[1]).slice(0,300)){const id=artId(k);if(id&&!ARTB.has(id)&&!koVenter(ARTFEIL,id))return id}
}
async function hentArtist(){
  if(artGang||!own||demo||!loaded||!lyPaa()||playing()||!store.lytt?.length||iVente(artVent,3e5))return;const id=artNeste();if(!id){artVent=Date.now()+6e4;artLedig=true;return}artLedig=false;artGang=true;const runde=artRunde;if(!ARTB.has(id))ARTB.set(id,null);
  try{const f=await artLes(id,true);if(!f||f.gml){await artLes(id);FOTO.delete(id);artVent=Date.now()+3e3;if(page==='musikk')soft()}ARTFEIL.delete(id);artPause=0}catch{if(runde!==artRunde)return;if(!ARTB.get(id))ARTB.delete(id);else ARTKO.push(id);if(!playing())koFeil(ARTFEIL,id);artVent=Date.now()+(playing()?0:Math.min(3e5,nettPause(artPause++)))}finally{artGang=false}
}
const artGlem=()=>{artRunde++;ARTB.clear();ARTKO.length=0;ARTFEIL.clear();ALBFEIL.clear();OMSFEIL.clear();ALBUM.clear();ALBKO.length=0;FOTO.clear();KOPI.clear();desk?.fs.writeFile('artistbilder:','','utf8').catch(()=>{})};
