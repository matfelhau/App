/* Eget bilde til en artist eller et album: velg, dra inn eller lim inn, og flytt utsnittet. Settes inn foran start.js av build.py. */
// store.musbild={'a|<artist>' eller 'b|<artist og album>': {f: filen i datamappen, u: [x, y, zoom]}}. Bildet ligger bare på PC-en, og går foran det MAYA finner selv.
const MBI=new Map,mbRad=k=>has(store.musbild||{},k)?store.musbild[k]:null,mbU=k=>mbRad(k)?.u||[50,k[0]==='a'?22:50,1];
function renskMusbild(s){
  if(s.musbild===undefined)return;if(!loggObj(s.musbild)){delete s.musbild;return}
  for(const k in s.musbild){const x=s.musbild[k],n=(v,a,b,d)=>Number.isFinite(v)?Math.max(a,Math.min(b,v)):d;if(!/^[ab]\|./.test(k)||!loggObj(x)||!/^spillbilde-\w+\.txt$/.test(x.f)){delete s.musbild[k];continue}const u=Array.isArray(x.u)?x.u:[];s.musbild[k]={f:x.f,u:[n(u[0],0,100,50),n(u[1],0,100,k[0]==='a'?22:50),n(u[2],1,3,1)]}}
}
// undefined når det ikke finnes et eget bilde, null mens det leses, ellers et ferdig Image.
function mbBilde(k){
  const r=own&&!demo&&mbRad(k);if(!r)return;if(MBI.has(r.f)){const i=MBI.get(r.f);return i===false?undefined:i}MBI.set(r.f,null);
  desk.fs.readFile(`${DIR}/${r.f}`,'utf8').then(async b=>{if(!/^data:image\/jpeg;base64,/.test(b))throw 0;const i=new Image;i.src=b;await i.decode();i.mbk=k;MBI.set(r.f,i)}).catch(()=>MBI.set(r.f,false)).then(()=>{if(page==='musikk')soft();else settArtister()});return null;
}
function mbInn(e,i){const n=new Image;n.src=i.src;n.alt='';n.draggable=false;n.style.cssText=utsnitt(mbU(i.mbk));e.classList.add('mqf2');e.replaceChildren(n)}
const mbKnapp=k=>own&&!demo?`<button class="bt mbk" data-do="mbivelg" data-id="${esc(k)}">${ic('image')}Change picture</button>`:'';
/* ---------- Størrelsen i toppen ---------- */
// Et bilde strekkes aldri. Er det for lite til å fylle plassen skarpt, vises det i sin egen størrelse, med det samme bildet uskarpt bak.
function snftPass(){
  for(const f of document.querySelectorAll('.snft')){const i=f.querySelector('img');if(!i?.naturalWidth)continue;const z=devicePixelRatio||1,W=i.naturalWidth/z,H=i.naturalHeight/z,h=f.parentElement.clientHeight;
    // Opptil en femdel større enn det er, synes ikke. Er plassen bredere, blir bildet smalere i stedet for strukket.
    const liten=H*1.2<h||W*1.2<Math.min(420,f.parentElement.clientWidth*.45);f.classList.toggle('liten',liten);f.style.maxWidth=liten?'':Math.round(W*1.2)+'px';if(liten)f.style.setProperty('--s',Math.round(Math.max(96,Math.min(h-56,W,H)))+'px')}
}
addEventListener('resize',snftPass);document.addEventListener('load',e=>{if(e.target.closest?.('.snft'))snftPass()},true);
/* ---------- Vinduet ---------- */
// Appen slipper bare gjennom bilder som data:, aldri blob:, så filen leses som tekst først. Brukes av alt som tar imot en bildefil.
const filTekst=fil=>new Promise((r,j)=>{const l=new FileReader;l.onload=()=>r(l.result);l.onerror=()=>j(Error('rart'));l.readAsDataURL(fil)});
async function mbLes(fil){
  const i=new Image;i.src=await filTekst(fil);await i.decode();if(i.naturalWidth<40)throw 0;const s=Math.min(1,1920/Math.max(i.naturalWidth,i.naturalHeight)),c=document.createElement('canvas'),g=c.getContext('2d');c.width=Math.round(i.naturalWidth*s);c.height=Math.round(i.naturalHeight*s);g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.imageSmoothingQuality='high';g.drawImage(i,0,0,c.width,c.height);return c.toDataURL('image/jpeg',.92);
}
function mbVindu(k){
  if(venterPåFil())return;const har=mbRad(k),bilde=har&&mbBilde(k),a=k[0]==='a';let U=[...mbU(k)],ny='',d=null;
  $('dlg').innerHTML=`<div class="f mbv"><h2>Change picture</h2><div class="mbr ${a?'ligg':''}" id="mbr" tabindex="0" role="img" aria-label="Drag the picture, or use the arrow keys"></div><label class="bvzl" id="mbzl">Zoom<input type="range" id="mbz" class="skyv" min="100" max="300" step="5"></label><p class="er" id="mber" role="alert"></p><div class="end"><button type="button" class="bt" id="mbf">${ic('folder-open')}Choose a file</button>${har?'<button type="button" class="bt" id="mbx">Use MAYA’s picture</button>':''}<button type="button" class="bt" data-do="close">Cancel</button><button type="button" class="bt bk" id="mbo">Save</button></div></div>`;
  const R=$('mbr'),vis=()=>{const i=R.querySelector('img');if(i)i.style.cssText=utsnitt(U);$('mbz').value=U[2]*100;$('mbz').style.setProperty('--p',(U[2]-1)/2*100+'%')},sett=src=>{if(src){const i=new Image;i.src=src;i.alt='';i.draggable=false;R.replaceChildren(i)}else R.innerHTML=`<div>${ic('image')}<b>Drop a picture here</b><span>or paste it with Ctrl + V</span></div>`;$('mbzl').hidden=!src;$('mbo').disabled=!src;vis()};
  const ta=async f=>{if(!f)return;try{ny=await mbLes(f);U=[50,a?22:50,1];if($('mbr')!==R)return;$('mber').textContent='';sett(ny)}catch{if($('mbr')===R)$('mber').textContent='MAYA couldn’t read that file. PNG, JPG, WebP, AVIF, GIF and BMP work.'}};
  $('mbf').onclick=()=>{const f=document.createElement('input');f.type='file';f.accept='image/*';f.onchange=()=>ta(f.files[0]);f.click()};
  const dlg=$('dlg'),over=e=>{e.preventDefault();R.classList.add('over')},ut=()=>R.classList.remove('over'),slipp=e=>{e.preventDefault();ut();ta([...e.dataTransfer.files].find(f=>/^image\//.test(f.type))||e.dataTransfer.files[0])},lim=e=>{const f=[...(e.clipboardData?.files||[])].find(f=>/^image\//.test(f.type));if(f){e.preventDefault();ta(f)}};
  dlg.addEventListener('dragover',over);dlg.addEventListener('dragleave',ut);dlg.addEventListener('drop',slipp);document.addEventListener('paste',lim);dlg.addEventListener('close',()=>{dlg.removeEventListener('dragover',over);dlg.removeEventListener('dragleave',ut);dlg.removeEventListener('drop',slipp);document.removeEventListener('paste',lim)},{once:true});
  const mot=(dx,dy)=>{U[0]=Math.max(0,Math.min(100,U[0]-dx));U[1]=Math.max(0,Math.min(100,U[1]-dy));vis()};
  R.onpointerdown=e=>{if(!R.querySelector('img'))return;d=[e.clientX,e.clientY];R.setPointerCapture(e.pointerId)};R.onpointermove=e=>{if(!d)return;const w=R.getBoundingClientRect();mot((e.clientX-d[0])/w.width*160/U[2],(e.clientY-d[1])/w.height*160/U[2]);d=[e.clientX,e.clientY]};R.onpointerup=R.onpointercancel=()=>d=null;
  R.onkeydown=e=>{const p={ArrowLeft:[-4,0],ArrowRight:[4,0],ArrowUp:[0,-4],ArrowDown:[0,4]}[e.key];if(p){e.preventDefault();mot(...p)}};$('mbz').oninput=e=>{U[2]=e.target.value/100;vis()};
  const tom=f=>desk.fs.writeFile(`${DIR}/${f}`,'','utf8').catch(()=>{}),ferdig=()=>{if(!Object.keys(store.musbild||{}).length)delete store.musbild;dlg.close();save();draw()};
  if($('mbx'))$('mbx').onclick=()=>{if(venterPåFil())return;const f=mbRad(k)?.f;delete store.musbild[k];if(f){MBI.delete(f);tom(f)}ferdig()};
  $('mbo').onclick=async()=>{if(venterPåFil())return;const u=U.map(v=>Math.round(v*100)/100),gml=mbRad(k);if(!ny){if(gml)store.musbild[k]={...gml,u};return ferdig()}
    const n=`spillbilde-${uid()}.txt`;$('mbo').disabled=true;try{await desk.fs.writeFile(`${DIR}/${n}`,ny,'utf8')}catch(e){$('mbo').disabled=false;$('mber').textContent='Couldn’t save the picture: '+grunn(e);return}store.musbild={...store.musbild,[k]:{f:n,u}};if(gml){MBI.delete(gml.f);tom(gml.f)}ferdig()};
  sett(bilde?bilde.src:'');if(!dlg.open)dlg.showModal();(bilde?R:$('mbf')).focus();
}
const MBIDO={mbivelg:mbVindu};
