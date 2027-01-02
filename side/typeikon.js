/* Ikonene spillene selv bruker for elementer, Paths og våpen, foran teksten i filtrene på Characters. Settes inn foran start.js av build.py. */
// Nøkkelen er spill|slag|navn, som «sr|path|Elation». Hvert ikon hentes én gang, aldri mens et spill er foran, og blir liggende på PC-en.
// Mangler ikonet, står bare teksten. En ny Path får ikonet sitt av seg selv når kilden har det. Derfor spørres det igjen neste gang MAYA åpnes.
const tkI={},tkProvd=new Map,tkSlag={sr:['element','path'],gi:['element','vaapen'],nte:['element','arc'],bd:['element']},tkHvit=/^(sr\|(?:path|egenskap|trekk)|gi\|(?:vaapen|trekk)|nte\|arc)\|/;let tkGang=false,tkNye=0;
const tkSpill=n=>SVSPILL.test(n)?'sr':{'Genshin Impact':'gi','Neverness to Everness':'nte','Brown Dust 2':'bd'}[gkSpill(n)]||'';
// Verdiene i et filter, med nøkkelen til ikonet når spillet har ikoner for det.
const tkVerdier=(n,slag,V)=>{const s=tkSpill(n);if(!tkSlag[s]?.includes(slag))return V;for(const v of V)tkTrengs.add([s,slag,v].join('|'));setTimeout(tkHent);return V.map(v=>[v,v,[s,slag,v].join('|')])},tkTrengs=new Set;
// Får et ikon en ny tegning, får filen et nytt navn, ellers blir det gamle stående.
const tkFil=k=>`${DIR}/ikon-type-${k.toLowerCase().replace(/[^a-z0-9]+/g,'-')}${k.startsWith('nte|element')?'-2':''}.txt`,tkOk=u=>typeof u==='string'&&/^data:image\/(png|webp|svg\+xml);base64,[A-Za-z0-9+/=]+$/.test(u);
// De hvite ikonene får fargen til teksten, så de synes både lyst og mørkt.
const tkInni=k=>!tkI[k]?'':tkHvit.test(k)?`<i style="--tk:url(${tkI[k]})"></i>`:`<img${k.startsWith('nte|element')?' class="tkmork"':''} src="${tkI[k]}" alt="" decoding="sync">`;
const tkIkon=k=>k?`<span class="tkik" data-tk="${esc(k)}">${tkInni(k)}</span>`:'';
const tkFyll=()=>{for(const e of document.querySelectorAll('[data-tk]'))if(!e.firstChild)e.innerHTML=tkInni(e.dataset.tk)};
// Det store bildet av et Light Cone er nesten 2 MB. Det krympes til 560 punkter i høyden før det lagres.
const tkKrymp=u=>new Promise((r,j)=>{const b=new Image;b.onload=()=>{const h=Math.min(560,b.naturalHeight),c=document.createElement('canvas');c.height=h;c.width=Math.round(b.naturalWidth*h/b.naturalHeight);const g=c.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(b,0,0,c.width,c.height);r(c.toDataURL('image/webp',.88))};b.onerror=()=>j(Error('bilde'));b.src=u});
async function tkHent(){
  if(tkGang||!own||demo||!loaded)return;tkGang=true;
  try{for(let L;(L=[...tkTrengs].filter(k=>{const t=tkProvd.get(k);return!tkI[k]&&t!==0&&!(t&&alderNaa(t)<18e5)})).length;){
    await Promise.all(L.map(async k=>{try{const u=await desk.fs.readFile(tkFil(k),'utf8');if(tkOk(u))tkI[k]=u}catch{}}));tkFyll();
    const M=L.filter(k=>!tkI[k]);if(!M.length)continue;if(playing())break;let tom=false;
    const en=async()=>{for(let k;k=M.shift();){if(playing())return;try{let u=await desk.fs.readFile('typeikon:'+k,'utf8');if(k.startsWith('sr|kort|')&&tkOk(u))u=await tkKrymp(u);tkProvd.set(k,0);if(!tkOk(u))tom=tom||[...document.querySelectorAll(':is(.kabgt,.kabgK,.kabgC,.svsl,.sttko) [data-tk]')].some(e=>e.dataset.tk===k);else{tkI[k]=u;tkFyll();await desk.fs.writeFile(tkFil(k),u,'utf8').catch(()=>{})}}catch(e){console.warn(e);tkProvd.set(k,Date.now())}}};
    await Promise.all([en(),en(),en()]);
    // Hadde kilden ikke våpenet, tegnes siden på nytt med det nest beste ikonet.
    if(tom){if(typeof alsM==='object')alsM.t=0;soft()}if(playing())break}
    // Karakterer som er kommet etter denne utgaven av MAYA, med elementet og Path. Høyst én gang per oppstart, og programmet spør nettet én gang i uka.
    if(!tkNye&&!playing()&&[...tkTrengs].some(k=>k.startsWith('sr|'))){tkNye=1;await desk.fs.readFile('srnye:','utf8').catch(e=>console.warn(e))}
  }finally{tkGang=false}
}
