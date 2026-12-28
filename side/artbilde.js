/* Bildene av artistene, og noen setninger om dem. Settes inn foran start.js av build.py. */
// Artisten er alt kjent hos MusicBrainz fra sjanger.js, så det er alltid riktig person. Bildet er et fritt bilde fra Wikimedia Commons, og teksten er fra Wikipedia. Hovedprogrammet lagrer begge på PC-en.
// ARTB={id hos MusicBrainz: {b: bildet, n: fotograf, l: lisens, k: siden til bildet, t: teksten, w: siden på Wikipedia, i: ferdig Image}}, eller null når det ikke er hentet ennå.
const ARTB=new Map,ARTKO=[];let artGang=false,artVent=0,artPause=0;
const artId=k=>(has(store.sjanger||{},k)&&store.sjanger[k][3])||'',artInfo=k=>ARTB.get(artId(k))||null;
async function artLes(id,lager){
  const r=JSON.parse(await desk.fs.readFile(`artistbilde:${id}${lager?'|lager':''}`,'utf8')||'null');if(!r)return false;const x={};for(const f of['n','l','k','t','w'])x[f]=typeof r[f]==='string'?r[f]:'';
  if(/^data:image\/jpeg;base64,/.test(r.b)){const i=new Image;await new Promise(ja=>{i.onload=i.onerror=ja;i.src=r.b});if(i.naturalWidth)x.i=i}x.gml=r.v!==3;ARTB.set(id,x);settArtister();return x;
}
// Lydbølgen står til bildet er her, så ingenting hopper.
const artBolge=(k,c='')=>msBolge(k,c).replace('<span ',`<span data-art="${esc(k)}" `);
function settArtister(){
  for(const e of document.querySelectorAll('[data-art]')){const eg=mbBilde('a|'+e.dataset.art);if(eg!==undefined){if(eg){mbInn(e,eg);delete e.dataset.art}continue}const id=artId(e.dataset.art);if(!id||!own||demo)continue;
    if(!ARTB.has(id)){ARTB.set(id,null);artLes(id,true).then(x=>{if((!x||x.gml)&&!ARTKO.includes(id))ARTKO.push(id)}).catch(()=>{});continue}
    const x=ARTB.get(id);if(!x?.i)continue;const i=new Image;i.src=x.i.src;i.alt='';i.draggable=false;e.classList.add('mqf2');e.replaceChildren(i);delete e.dataset.art;if(e.classList.contains('kjempe')&&(x.n||x.l))e.dataset.tip=['Photo: '+(x.n||'unknown'),x.l].filter(Boolean).join('\n')+'\nWikimedia Commons'}
  snftPass();
}
// Først dem du ser på nå, så dem du har hørt mest på. Én om gangen, og aldri mens du spiller.
function artNeste(){
  if(ARTKO.length)return ARTKO.shift();const M=new Map;for(const x of msAlle())M.set(x.ar,(M.get(x.ar)||0)+x.m);
  for(const[k]of[...M].sort((a,b)=>b[1]-a[1]).slice(0,300)){const id=artId(k);if(id&&!ARTB.has(id))return id}
}
async function hentArtist(){
  if(artGang||!own||demo||!loaded||!lyPaa()||playing()||!store.lytt?.length||Date.now()<artVent)return;const id=artNeste();if(!id){artVent=Date.now()+6e4;return}artGang=true;if(!ARTB.has(id))ARTB.set(id,null);
  try{const f=await artLes(id,true);if(!f||f.gml){await artLes(id);FOTO.delete(id);artVent=Date.now()+3e3;if(page==='musikk')soft()}artPause=0}catch{if(!ARTB.get(id))ARTB.delete(id);else ARTKO.push(id);artVent=Date.now()+nettPause(artPause++)}finally{artGang=false}
}
const artGlem=()=>{ARTB.clear();ARTKO.length=0;ALBUM.clear();ALBKO.length=0;FOTO.clear();KOPI.clear();desk?.fs.writeFile('artistbilder:','','utf8').catch(()=>{})};
