/* Eget bilde til en artist eller et album: velg, dra inn eller lim inn, og flytt utsnittet. Settes inn foran start.js av build.py. */
// store.musbild={'a|<artist>' eller 'b|<artist og album>': {f: filen i datamappen, u: [x, y, zoom]}}, og 't|<artist>' for toppen på siden til artisten (arbanner.js). Bildet ligger bare på PC-en, og går foran det MAYA finner selv.
const MBI=new Map,mbRad=k=>has(store.musbild||{},k)?store.musbild[k]:null,mbY=k=>({a:22,t:30})[k[0]]??50,mbU=k=>mbRad(k)?.u||[50,mbY(k),1];
function renskMusbild(s){
  if(s.musbild===undefined)return;if(!loggObj(s.musbild)){delete s.musbild;return}
  for(const k in s.musbild){const x=s.musbild[k],n=(v,a,b,d)=>Number.isFinite(v)?Math.max(a,Math.min(b,v)):d;if(!/^[abtl]\|./.test(k)||!loggObj(x)||!(k[0]==='t'&&x.f===undefined)&&!/^spillbilde-\w+\.txt$/.test(x.f)){delete s.musbild[k];continue}const u=Array.isArray(x.u)?x.u:[];s.musbild[k]={...(x.f?{f:x.f}:{}),u:[n(u[0],0,100,50),n(u[1],0,100,mbY(k)),n(u[2],1,3,1)]}}
}
// undefined når det ikke finnes et eget bilde, null mens det leses, ellers et ferdig Image.
function mbBilde(k){
  const r=own&&!demo&&mbRad(k);if(!r?.f)return;if(MBI.has(r.f)){const i=MBI.get(r.f);return i===false?undefined:i}MBI.set(r.f,null);
  desk.fs.readFile(`${DIR}/${r.f}`,'utf8').then(async b=>{if(!/^data:image\/jpeg;base64,/.test(b))throw 0;const i=new Image;i.src=b;await i.decode();i.mbk=k;MBI.set(r.f,i)}).catch(()=>MBI.set(r.f,false)).then(()=>{if(page==='musikk')soft();else settArtister()});return null;
}
function mbInn(e,i){const n=new Image;n.src=i.src;n.alt='';n.draggable=false;n.style.cssText=utsnitt(mbU(i.mbk));e.classList.add('mqf2');e.replaceChildren(n)}
const mbKnapp=k=>own&&!demo?`<button class="bt mbk" data-do="mbivelg" data-id="${esc(k)}">${ic('image')}Change picture</button>`:'';
/* ---------- Vinduet ---------- */
// Appen slipper bare gjennom bilder som data:, aldri blob:, så filen leses som tekst først. Brukes av alt som tar imot en bildefil.
const filTekst=fil=>new Promise((r,j)=>{const l=new FileReader;l.onload=()=>r(l.result);l.onerror=()=>j(Error('rart'));l.readAsDataURL(fil)});
const mbLes=async(fil,maks)=>mbFra(await filTekst(fil),maks);
async function mbFra(url,maks=1920){
  const i=new Image;i.src=url;await i.decode();if(i.naturalWidth<40)throw 0;const s=Math.min(1,maks/Math.max(i.naturalWidth,i.naturalHeight)),c=document.createElement('canvas'),g=c.getContext('2d');c.width=Math.round(i.naturalWidth*s);c.height=Math.round(i.naturalHeight*s);g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.imageSmoothingQuality='high';g.drawImage(i,0,0,c.width,c.height);return c.toDataURL('image/jpeg',.92);
}
const mbTom=f=>{MBI.delete(f);desk.fs.writeFile(`${DIR}/${f}`,'','utf8').catch(()=>{})};
// Bare pågående skrivinger. Et nytt valg på samme nøkkel erstatter den forrige.
const mbVenter=new Map;
// Utsnittet i toppen hører til bildet det ble valgt på, så det går ut sammen med det.
function mbFjern(k){mbVenter.delete(k);const M={...store.musbild},f=M[k]?.f;delete M[k];if(k[0]==='a'&&!M['t'+k.slice(1)]?.f)delete M['t'+k.slice(1)];if(Object.keys(M).length)store.musbild=M;else delete store.musbild;if(f)mbTom(f)}
async function mbSkriv(k,bilde,u){
  const s=store,f=`spillbilde-${uid()}.txt`,gml=mbRad(k),gjelder=()=>store===s&&mbVenter.get(k)===f&&mbRad(k)===gml;
  mbVenter.set(k,f);
  try{
    try{await desk.fs.writeFile(`${DIR}/${f}`,bilde,'utf8')}catch(e){if(gjelder())throw e;return false}
    if(!gjelder()){mbTom(f);return false}
    const M={...store.musbild,[k]:{f,u}},t='t'+k.slice(1),topp=M[t];
    if(k[0]==='a'&&!topp?.f)delete M[t];
    store.musbild=M;
    if(!await save()){
      if(store===s&&mbRad(k)?.f===f){
        const B={...store.musbild};if(gml)B[k]=gml;else delete B[k];
        if(k[0]==='a'&&topp&&!B[t])B[t]=topp;
        if(Object.keys(B).length)store.musbild=B;else delete store.musbild;
        mbTom(f);throw Error('EIO')
      }
      return false
    }
    if(gml?.f)mbTom(gml.f);
    return store===s&&mbVenter.get(k)===f
  }finally{if(mbVenter.get(k)===f)mbVenter.delete(k)}
}
async function mbHent(k){for(let i=0;i<40&&mbBilde(k)===null;i++)await new Promise(r=>setTimeout(r,50))}
function mbVindu(k,start=''){
  if(venterPåFil())return;const har=mbRad(k),bilde=har&&mbBilde(k),a=!'bl'.includes(k[0]);let U=[...mbU(k)],ny='',d=null;
  $('dlg').innerHTML=`<div class="f mbv"><h2>Change picture</h2><div class="mbr ${a?'ligg':''}" id="mbr" tabindex="0" role="img" aria-label="Drag the picture, or use the arrow keys"></div><label class="bvzl" id="mbzl">Zoom<input type="range" id="mbz" class="skyv" min="100" max="300" step="5"></label><p class="er" id="mber" role="alert"></p><div class="end"><button type="button" class="bt" id="mbf">${ic('folder-open')}Choose a file</button>${har?`<button type="button" class="bt" id="mbx">${k[0]==='l'?'Use the album covers':'Use MAYA’s picture'}</button>`:''}<button type="button" class="bt" data-do="close">Cancel</button><button type="button" class="bt bk" id="mbo">Save</button></div></div>`;
  const R=$('mbr'),vis=()=>{const i=R.querySelector('img');if(i)i.style.cssText=utsnitt(U);$('mbz').value=U[2]*100;$('mbz').style.setProperty('--p',(U[2]-1)/2*100+'%')},sett=src=>{if(src){const i=new Image;i.src=src;i.alt='';i.draggable=false;R.replaceChildren(i)}else R.innerHTML=`<div>${ic('image')}<b>Drop a picture here</b><span>or paste it with Ctrl + V</span></div>`;$('mbzl').hidden=!src;$('mbo').disabled=!src;vis()};
  const ta=async f=>{if(!f)return;try{ny=await(typeof f==='string'?mbFra:mbLes)(f,a?2560:1920);U=[50,mbY(k),1];if($('mbr')!==R)return;$('mber').textContent='';sett(ny)}catch{if($('mbr')===R)$('mber').textContent='MAYA couldn’t read that file. PNG, JPG, WebP, AVIF, GIF and BMP work.'}};
  $('mbf').onclick=()=>{const f=document.createElement('input');f.type='file';f.accept='image/*';f.onchange=()=>ta(f.files[0]);f.click()};
  const dlg=$('dlg'),over=e=>{e.preventDefault();R.classList.add('over')},ut=()=>R.classList.remove('over'),slipp=e=>{e.preventDefault();ut();ta([...e.dataTransfer.files].find(f=>/^image\//.test(f.type))||e.dataTransfer.files[0])},lim=e=>{const f=[...(e.clipboardData?.files||[])].find(f=>/^image\//.test(f.type));if(f){e.preventDefault();ta(f)}};
  dlg.addEventListener('dragover',over);dlg.addEventListener('dragleave',ut);dlg.addEventListener('drop',slipp);document.addEventListener('paste',lim);dlg.addEventListener('close',()=>{dlg.removeEventListener('dragover',over);dlg.removeEventListener('dragleave',ut);dlg.removeEventListener('drop',slipp);document.removeEventListener('paste',lim)},{once:true});
  const mot=(dx,dy)=>{U[0]=Math.max(0,Math.min(100,U[0]-dx));U[1]=Math.max(0,Math.min(100,U[1]-dy));vis()};
  R.onpointerdown=e=>{if(!R.querySelector('img'))return;d=[e.clientX,e.clientY];R.setPointerCapture(e.pointerId)};R.onpointermove=e=>{if(!d)return;const w=R.getBoundingClientRect();mot((e.clientX-d[0])/w.width*160/U[2],(e.clientY-d[1])/w.height*160/U[2]);d=[e.clientX,e.clientY]};R.onpointerup=R.onpointercancel=()=>d=null;
  R.onkeydown=e=>{const p={ArrowLeft:[-4,0],ArrowRight:[4,0],ArrowUp:[0,-4],ArrowDown:[0,4]}[e.key];if(p){e.preventDefault();mot(...p)}};$('mbz').oninput=e=>{U[2]=e.target.value/100;vis()};
  const ferdig=()=>{dlg.close();save();draw()};
  if($('mbx'))$('mbx').onclick=()=>{if(venterPåFil())return;mbFjern(k);ferdig()};
  $('mbo').onclick=async()=>{if(venterPåFil())return;const u=U.map(v=>Math.round(v*100)/100),gml=mbRad(k);if(!ny){mbVenter.delete(k);if(gml)store.musbild[k]={...gml,u};return ferdig()}
    const samme=()=>dlg.open&&$('mbr')===R;
    $('mbo').disabled=true;
    try{if(!await mbSkriv(k,ny,u))return}catch(e){if(samme()){$('mbo').disabled=false;$('mber').textContent='Couldn’t save the picture: '+grunn(e)}return}
    if(samme())dlg.close();draw()
  };
  sett(bilde?bilde.src:'');if(start)ta(start);if(!dlg.open)dlg.showModal();(bilde?R:$('mbf')).focus();
}
const MBIDO={mbivelg:mbVindu};
