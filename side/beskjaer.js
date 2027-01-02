/* Klipp til et skjermbilde før du deler det (Mathias valgte bi-beskjaer A 2.1.2027): rammen over det store bildet, Copy og Save a copy. Det ekte bildet blir aldri endret. Settes inn etter skjermbilder.js av build.py. */
// bkjR er rammen i deler av bildet: x, y, b og h fra 0 til 1. bkjB er bildet den ligger over. Begge er null når du ikke klipper.
let bkjR=null,bkjB=null,bkjJobb=false;
const BKJMIN=16; // minste side i piksler
const bkjPx=()=>{const w=bkjB.naturalWidth,h=bkjB.naturalHeight,x=Math.round(bkjR.x*w),y=Math.round(bkjR.y*h);return{x,y,b:Math.max(1,Math.min(w-x,Math.round(bkjR.b*w))),h:Math.max(1,Math.min(h-y,Math.round(bkjR.h*h)))}};
const bkjMinst=()=>[Math.min(1,BKJMIN/bkjB.naturalWidth),Math.min(1,BKJMIN/bkjB.naturalHeight)];
function bkjVis(){const e=$('bkjr');if(!e||!bkjR)return;for(const[k,v]of[['left',bkjR.x],['top',bkjR.y],['width',bkjR.b],['height',bkjR.h]])e.style[k]=v*100+'%';const p=bkjPx();$('bkjt').textContent=`${p.b} × ${p.h}`;e.setAttribute('aria-label',`The part you keep, ${p.b} by ${p.h}. Arrow keys move it, Shift and arrow keys change the size`)}
function bkjApne(){
  const s=$('sbs'),i=s?.querySelector('img');if(!i?.naturalWidth||$('bkjk').disabled||bkjR)return;bkjB=i;bkjR={x:.1,y:.1,b:.8,h:.8};const f=document.querySelector('#sbv>.sbf:not(.bkjf)');
  s.classList.add('bkjs');s.insertAdjacentHTML('beforeend',`<div class="bkja" id="bkja" style="--w:${i.naturalWidth};--h:${i.naturalHeight}"><div class="bkjr" id="bkjr" tabindex="0" role="group">${['nv','no','sv','so'].map(h=>`<i data-bkj="${h}"></i>`).join('')}</div></div>`);
  f.hidden=true;f.insertAdjacentHTML('afterend',`<div class="sbf bkjf" id="bkjf"><div><b>Crop</b><span class="m" id="bkjt"></span></div><button class="bt" data-do="bkjav">Cancel</button><button class="bt" data-do="bkjlagre">Save a copy</button><button class="bt bk" data-do="bkjkopi">${ic('copy')}Copy</button></div>`);bkjVis();$('bkjr').focus({preventScroll:true});
}
function bkjUt(fokus){const var_=!!bkjR;bkjR=bkjB=null;bkjJobb=false;if(!var_)return;$('bkja')?.remove();$('bkjf')?.remove();$('sbs')?.classList.remove('bkjs');const f=document.querySelector('#sbv>.sbf:not(.bkjf)');if(f)f.hidden=false;if(fokus)$('bkjk')?.focus({preventScroll:true})}
const bkjLerret=()=>{const p=bkjPx(),c=document.createElement('canvas');c.width=p.b;c.height=p.h;c.getContext('2d').drawImage(shuKilde(bkjB,SBV[sbApen]),p.x,p.y,p.b,p.h,0,0,p.b,p.h);return c};
// Et trykk til mens det første går, gjør ingenting. Lukker du imens, står ikke rammen igjen.
async function bkjGjor(jobb){if(!bkjR||bkjJobb)return;bkjJobb=true;const x=SBV[sbApen];try{await jobb(x,bkjLerret());if(SBV[sbApen]===x||SBV[sbApen]?.id===x?.id)bkjUt(true);return true}catch(e){bkjJobb=false;console.warn(e);return false}}
const BKJDO={
  bkjap:bkjApne,bkjav:()=>bkjUt(true),
  bkjkopi:async()=>{const ok=await bkjGjor((x,c)=>navigator.clipboard.write([new ClipboardItem({'image/png':new Promise((ja,nei)=>c.toBlob(b=>b?ja(b):nei(Error('toBlob')),'image/png'))})]));if(ok)say('That part is copied. Paste it anywhere.');else if(ok===false)say('Couldn’t copy it. Try again.')},
  bkjlagre:async()=>{let id='';const ok=await bkjGjor(async(x,c)=>{id=x.id;await desk.fs.writeFile('bildeutsnitt:'+x.id,/^data:image\/png/.test(bkjB.src)?c.toDataURL('image/png'):c.toDataURL('image/jpeg',.95))});if(ok===undefined)return;if(!ok)return say('Couldn’t save the copy. The disk may be full, or the folder is locked.');say('Saved next to the picture.');sbSist=0;await hentSkjerm(0);sbIgjen(id)},
};
/* Dra inni rammen for å flytte den, i et hjørne for å endre den, og utenfor for å tegne en ny. */
document.addEventListener('pointerdown',e=>{
  const a=e.button===0&&bkjR&&e.target.closest?.('#bkja');if(!a)return;e.preventDefault();$('bkjr').focus({preventScroll:true});const r=a.getBoundingClientRect(),P=e=>[Math.min(1,Math.max(0,(e.clientX-r.left)/r.width)),Math.min(1,Math.max(0,(e.clientY-r.top)/r.height))],[x0,y0]=P(e),R0={...bkjR},h=e.target.dataset.bkj,inni=!h&&e.target.closest('#bkjr'),[mb,mh]=bkjMinst();
  const ax=h?h[1]==='v'?R0.x+R0.b:R0.x:x0,ay=h?h[0]==='n'?R0.y+R0.h:R0.y:y0,hx=h?(h[1]==='v'?R0.x:R0.x+R0.b)-x0:0,hy=h?(h[0]==='n'?R0.y:R0.y+R0.h)-y0:0;let rørt=false;
  const flytt=e=>{if(!bkjR)return;const[x,y]=P(e);if(!rørt&&Math.hypot((x-x0)*r.width,(y-y0)*r.height)<3)return;rørt=true;
    if(inni)bkjR={...R0,x:Math.min(1-R0.b,Math.max(0,R0.x+x-x0)),y:Math.min(1-R0.h,Math.max(0,R0.y+y-y0))};
    else{const til=(a,v,m)=>{v=Math.min(1,Math.max(0,v));let f=Math.min(a,v),l=Math.abs(a-v);if(l<m){l=m;f=Math.min(1-m,v<a?Math.max(0,a-m):a)}return[f,l]},[X,b]=til(ax,x+hx,mb),[Y,hh]=til(ay,y+hy,mh);bkjR={x:X,y:Y,b,h:hh}}bkjVis()};
  const slutt=()=>{document.removeEventListener('pointermove',flytt);document.removeEventListener('pointerup',slutt);document.removeEventListener('pointercancel',slutt)};document.addEventListener('pointermove',flytt);document.addEventListener('pointerup',slutt);document.addEventListener('pointercancel',slutt);
});
// Foran tastene til det store bildet, så pilene ikke blar og Escape bare går ett steg tilbake.
document.addEventListener('keydown',e=>{
  if(!bkjR||!$('dlg').open||e.target.matches?.('input,textarea')&&e.key!=='Escape')return;const stopp=()=>{e.preventDefault();e.stopImmediatePropagation()};if(e.key==='Escape'){stopp();return bkjUt(true)}if(e.key==='Delete')return stopp();
  const d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];if(e.target.id==='bkjr'&&e.key==='Enter'){stopp();return BKJDO.bkjkopi()}if(!d)return;stopp();if(e.target.id!=='bkjr')return;const s=e.ctrlKey?.1:.01,[mb,mh]=bkjMinst(),R=bkjR;
  bkjR=e.shiftKey?{...R,b:Math.min(1-R.x,Math.max(mb,R.b+d[0]*s)),h:Math.min(1-R.y,Math.max(mh,R.h+d[1]*s))}:{...R,x:Math.min(1-R.b,Math.max(0,R.x+d[0]*s)),y:Math.min(1-R.h,Math.max(0,R.y+d[1]*s))};bkjVis();
},true);
document.addEventListener('close',e=>{if(e.target===$('dlg'))bkjUt()},true);
