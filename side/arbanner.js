/* Artistbildet som banner øverst på siden til artisten: strekkes aldri, og kan flyttes rett i toppen. Settes inn foran start.js av build.py. */
// store.musbild['t|<artist>'] er bare for toppen: {u} er utsnittet av artistbildet, og {f, u} et eget bilde som bare vises der. Uten det: midten, 30 % ned.
// arbF er bildet du flytter på nå: {ar, k, U: [x, y, zoom]}.
let arbF=null;const ARBSTREKK=1.2,arbU=ar=>arbF?.ar===ar?arbF.U:mbU('t|'+ar);
// {b: bildet, id, m: [bredde, høyde]}, eller null når artisten ikke har noe bilde.
function arbFoto(ar){
  const t=mbRad('t|'+ar)?.f&&mbBilde('t|'+ar);if(t)return{b:t.src,id:'topp',m:[t.naturalWidth,t.naturalHeight]};
  const f=artFoto(ar);return f&&{b:f.b,id:f.id,m:f.m};
}
function arbTopp(f,foto,ar,navn,under,plass){
  const F=arbF?.ar===ar,bilde=c=>`<img class="${c}" src="${foto.b}" data-foto="${foto.id}" alt="" aria-hidden="true" draggable="false">`;
  return`<section class="arbn ${F?'flytt':''}" data-m="${foto.m.join()}" data-ar="${esc(ar)}" style="--f:${f}">${bilde('arbu')}<div class="arbh">${bilde('arbi')}</div><div class="arbs"></div>${F?'<div class="arbd" tabindex="0" role="img" aria-label="Drag the picture, or use the arrow keys"></div>':''}<div class="arbr">${bilde('arbl')}<div class="snhn"><span>Artist</span><h1${navn.length>26?' class="lang"':''}>${esc(navn)}</h1><p>${under}</p></div>${plass}</div>${F?`<div class="arbk"><label class="arbz">Zoom<input type="range" id="arbz" class="skyv" min="100" step="1" aria-label="Zoom"></label><button class="bt" data-do="arbut">Cancel</button><button class="bt arbo" data-do="arblagre">Save</button></div>`:own&&!demo?`<div class="arbk"><button class="bt mbk" data-do="arbmeny" data-id="${esc(ar)}" aria-haspopup="menu">${ic('image')}Change picture</button></div>`:''}</section>`;
}
// Regnes i ekte skjermpunkter, rett etter tegningen og når vinduet endres. full: bildet tåler hele bredden. side: høyt nok, men for smalt, så det står til høyre. liten: vises i sin egen størrelse.
function arbMaal(e){
  const[w,h]=e.dataset.m.split(',').map(Number),z=devicePixelRatio||1,b=w/z,t=h/z,W=e.clientWidth,H=e.clientHeight,hel=Math.max(W/b,H/t)<=ARBSTREKK,form=hel?'full':H/t<=ARBSTREKK?'side':'liten',B=hel?W:Math.min(W,b*ARBSTREKK),s=Math.max(B/b,H/t);
  return{form,W:B,H,b:b*s,t:t*s,zoom:Math.max(1,Math.min(3,ARBSTREKK/s)),liten:Math.min(200,b,t)};
}
const arbZ=(U,m)=>[U[0],U[1],Math.min(U[2],m.zoom)];
function arbPass(){
  const e=document.querySelector('.arbn');if(!e?.clientWidth)return;const m=arbMaal(e),U=arbZ(arbU(e.dataset.ar),m);
  for(const f of['full','side','liten'])e.classList.toggle(f,m.form===f);e.style.setProperty('--w',Math.round(m.W)+'px');e.style.setProperty('--s',Math.round(m.liten)+'px');e.querySelector('.arbi').style.cssText=utsnitt(U);
  const Z=$('arbz');if(Z){Z.max=Math.floor(m.zoom*100);Z.value=U[2]*100;Z.closest('label').hidden=m.zoom<1.05;Z.style.setProperty('--p',(U[2]-1)/Math.max(.01,m.zoom-1)*100+'%')}
}
addEventListener('resize',arbPass);
/* ---------- Flytte ---------- */
function arbStart(ar){
  const e=document.querySelector('.arbn');if(!e||arbMaal(e).form==='liten')return;arbF={ar,U:arbZ([...mbU('t|'+ar)],arbMaal(e))};draw();document.querySelector('.arbd')?.focus({preventScroll:true});
}
function arbFlytt(dx,dy){
  const e=document.querySelector('.arbn');if(!arbF||!e)return;const m=arbMaal(e),U=arbF.U=arbZ(arbF.U,m),ny=(p,d,plass)=>plass>1?Math.max(0,Math.min(100,p-d/plass*100)):p;U[0]=ny(U[0],dx,m.b*U[2]-m.W);U[1]=ny(U[1],dy,m.t*U[2]-m.H);arbPass();
}
const arbUt=()=>{arbF=null;draw();document.querySelector('[data-do=arbmeny]')?.focus({preventScroll:true})};
function arbLagre(){
  if(!arbF||venterPåFil())return;const k='t|'+arbF.ar,u=arbF.U.map(v=>Math.round(v*100)/100);store.musbild={...store.musbild,[k]:{...mbRad(k),u}};save();arbUt();
}
let arbDra=null;
document.addEventListener('pointerdown',e=>{if(e.button===0&&e.target.matches?.('.arbd')){arbDra=[e.clientX,e.clientY];e.target.setPointerCapture(e.pointerId)}});
document.addEventListener('pointermove',e=>{if(!arbDra)return;arbFlytt(e.clientX-arbDra[0],e.clientY-arbDra[1]);arbDra=[e.clientX,e.clientY]});
for(const t of['pointerup','pointercancel'])document.addEventListener(t,()=>arbDra=null);
document.addEventListener('input',e=>{if(e.target.id==='arbz'&&arbF){arbF.U[2]=e.target.value/100;arbPass()}});
document.addEventListener('keydown',e=>{
  if(!arbF||$('dlg').open||$('smeny')||!e.target.closest?.('.arbn'))return;if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();return arbUt()}
  const p=e.target.matches('.arbd')&&{ArrowLeft:[-12,0],ArrowRight:[12,0],ArrowUp:[0,-12],ArrowDown:[0,12]}[e.key];if(p){e.preventDefault();arbFlytt(...p)}
},true);
addEventListener('hashchange',()=>{if(arbF){arbF=null;if(page==='musikk')soft()}});
/* ---------- Bytte ---------- */
const arbVelg=k=>{const f=document.createElement('input');f.type='file';f.accept='image/*';f.onchange=()=>arbTa(k,f.files[0]);f.click()};
// Et nytt bilde vises med en gang, og kan flyttes på før du går videre.
async function arbTa(k,fil){
  if(!fil||venterPåFil())return;let b;try{b=await mbLes(fil,2560)}catch{return say('MAYA couldn’t read that file. PNG, JPG, WebP, AVIF, GIF and BMP work.')}
  try{await mbSkriv(k,b,[50,mbY(k),1])}catch(e){return say('Couldn’t save the picture: '+grunn(e))}
  await mbHent(k);const ar=k.slice(2);if(page==='musikk'&&sjNokkel(msArtist())===ar){draw();arbStart(ar)}
}
async function arbLim(k){
  try{for(const x of await navigator.clipboard.read()){const t=x.types.find(t=>t.startsWith('image/'));if(t)return arbTa(k,await x.getType(t))}say('There is no picture to paste. Copy one first.')}catch{mbVindu(k)}
}
// Har toppen et eget bilde, gjelder valgene det. Ellers gjelder de bildet av artisten, som også står i listene.
function arbMeny(ar){
  const a='a|'+ar,t='t|'+ar,egen=!!mbRad(t)?.f,k=egen?t:a,knapp=document.querySelector('[data-do=arbmeny]'),r=knapp.getBoundingClientRect(),liten=arbMaal(document.querySelector('.arbn')).form==='liten';
  const V=[...(liten?[]:[['grip','Move the picture',()=>arbStart(ar)]]),['folder-open','Choose a file',()=>arbVelg(k)],['copy','Paste a picture',()=>arbLim(k),{h:'Ctrl V'}],null,...(egen?[]:[['image','Another picture up here',()=>arbVelg(t)]]),...(mbRad(a)?[['users','Move it in the lists',()=>mbVindu(a)]]:[]),...(egen||mbRad(a)?[['x','Remove my picture',()=>{if(venterPåFil())return;mbFjern(k);save();draw()}]]:[])];
  if(!V.at(-1))V.pop();meny(V,r.right-250,r.bottom+6);const m=$('smeny');m.arbK=k;m.style.left=Math.max(8,r.right-m.offsetWidth)+'px';
}
document.addEventListener('paste',e=>{const m=$('smeny');if(!m?.arbK)return;const f=[...(e.clipboardData?.files||[])].find(f=>/^image\//.test(f.type));e.preventDefault();m.remove();f?arbTa(m.arbK,f):say('There is no picture to paste. Copy one first.')});
const arbHer=e=>own&&!demo&&!arbF&&[...(e.dataTransfer?.types||[])].includes('Files')&&e.target.closest?.('.arbn');
document.addEventListener('dragover',e=>{const n=arbHer(e);document.querySelector('.arbn.over:not(:hover)')?.classList.remove('over');if(n){e.preventDefault();n.classList.add('over')}});
document.addEventListener('dragleave',e=>{const n=e.target.closest?.('.arbn');if(n&&!n.contains(e.relatedTarget))n.classList.remove('over')});
document.addEventListener('drop',e=>{const n=arbHer(e);if(!n)return;e.preventDefault();n.classList.remove('over');const t='t|'+n.dataset.ar;arbTa(mbRad(t)?.f?t:'a|'+n.dataset.ar,[...e.dataTransfer.files].find(f=>/^image\//.test(f.type))||e.dataTransfer.files[0])});
const ARBDO={arbmeny:arbMeny,arbut:arbUt,arblagre:arbLagre};
