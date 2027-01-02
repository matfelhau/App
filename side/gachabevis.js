/* Gacha: utsnittet MAYA leste, når du peker på klokkeslettet ved energien (ga-bevis A, valgt av Mathias 2.1.2027). Settes inn foran start.js av build.py.
   Utsnittene og åpningen av videoen er de samme som i «Is everything read right?» (lestside.js). Ingenting hentes før du peker, og det som er hentet, vises med en gang. Mangler utsnittet, står klokkeslettet som det gjør ellers. */
let gqbN='',gqbVent=0,gqbUt=0;const gqbKn=(n=gqbN)=>n?document.querySelector(`[data-gqb="${CSS.escape(n)}"]`):null,gqbNr=o=>`f|energi|${o.t}`;
// Lesingen bak klokkeslettet. Den usikre går foran, for det er den som vises.
const gqbO=n=>{const e=gqEnergi(n),o=e&&(e.tvil||e.o);return own&&!demo&&o&&typeof o.id==='string'&&Number.isFinite(o.t)?o:null};
const gqbBilde=o=>{const u=lsBilder.get(o.id)?.b?.[gqbNr(o)];return u?.b?u:null},gqbVideo=o=>o.video!==0&&!!lsL?.some(x=>x.id===o.id)&&lsBilder.get(o.id)?.feil!=='borte';
async function gqbHent(n,o){
  const ro=ms=>new Promise(r=>setTimeout(r,ms)),her=()=>gqbN===n;for(let i=0;i<50&&lsHenter&&her();i++)await ro(100);
  if(!lsL?.find(x=>x.id===o.id)?.K.some(c=>c.nr===gqbNr(o)))await lsLes();if(!her()||!lsL?.find(x=>x.id===o.id)?.K.some(c=>c.nr===gqbNr(o)))return;
  const B=lsBilder.get(o.id);if(B?.feil==='spill')lsBilder.set(o.id,{b:B.b});let ferdig=false;const p=lsHent(o.id).finally(()=>ferdig=true);
  // Utsnittene kommer ett og ett når de lages nå, og da vises dette så snart det er her.
  while(her()&&!gqbBilde(o)&&(!ferdig||lsBilder.get(o.id)?.venter))await Promise.race([ferdig?ro(150):p,ro(150)]);
}
const gqbTid=t=>{const u=until(key(t));return`${u===0?'today':u===-1?'yesterday':fmt(t,SH)} at ${klok(t)}`};
function gqbVis(){
  const k=gqbKn(),o=k&&gqbO(gqbN),u=o&&gqbBilde(o);if(!u)return;const e=gqEnergi(gqbN),tak=o.tak||e.tak,v=gqbVideo(o);
  const h=`<div class="knsu"><img src="${esc(u.b)}" alt="">${Array.isArray(u.r)?`<i style="left:${u.r[0]*100-1.5}%;top:${u.r[1]*100-4}%;width:${u.r[2]*100+3}%;height:${u.r[3]*100+8}%"></i>`:''}</div><div class="gqbt"><span><b>${nf(o.v)} of ${nf(tak)}</b><small>${e.tvil?'Not sure, read':o.rettet?'You corrected it, read':'Read'} ${gqbTid(o.kl)}</small></span>${v?`<button class="bt">${ic('play')}Watch ${oqLen(Math.floor(o.t))}</button>`:''}</div>`;
  let b=$('gqbev');if(!b){b=document.createElement('div');b.id='gqbev';b.setAttribute('role','group');b.setAttribute('aria-label','What MAYA read');document.body.append(b)}if(b.h0!==h){const f=b.contains(document.activeElement);b.innerHTML=b.h0=h;if(f)b.querySelector('button')?.focus({preventScroll:true})}
  // Hintet sier det samme, så det viker mens boksen er åpen.
  if(k.dataset.tip!==undefined){k.gqbTip=k.dataset.tip;delete k.dataset.tip}k.classList.add('gqba');$('tip').hidden=true;gqbSted();
}
function gqbSted(){
  const b=$('gqbev'),k=gqbKn();if(!b)return;if(!k)return gqbLukk();const r=k.getBoundingClientRect(),B=b.offsetWidth,H=b.offsetHeight,bunn=boksBunn()-8;if(r.bottom<0||r.top>bunn)return gqbLukk();
  b.style.left=Math.max(8,Math.min(innerWidth-B-8,r.right-B))+'px';b.style.top=(r.bottom+7+H<=bunn?r.bottom+7:Math.max(8,r.top-H-7))+'px';
}
function gqbLukk(){clearTimeout(gqbVent);clearTimeout(gqbUt);gqbUt=0;const k=gqbKn();gqbN='';$('gqbev')?.remove();if(k){k.classList.remove('gqba');if(k.gqbTip!==undefined){k.dataset.tip=k.gqbTip;delete k.gqbTip}}}
function gqbApne(k){
  const n=k.dataset.gqb;clearTimeout(gqbUt);gqbUt=0;if(gqbN===n)return;gqbLukk();const o=gqbO(n);if(!o)return;gqbN=n;if(gqbBilde(o)&&lsL)return gqbVis();
  // Farer musa bare forbi, hentes ingenting.
  gqbVent=setTimeout(async()=>{await gqbHent(n,o).catch(()=>{});if(gqbN===n)gqbVis()},120);
}
const gqbFokus=()=>{const a=document.activeElement;return!!$('gqbev')?.contains(a)||!!a?.matches?.('[data-gqb]:focus-visible')&&a.dataset.gqb===gqbN};
document.addEventListener('pointerover',e=>{
  if(e.pointerType==='touch')return;const k=e.target.closest?.('[data-gqb]');if(k)return gqbApne(k);if(!gqbN)return;if(e.target.closest?.('#gqbev')){clearTimeout(gqbUt);gqbUt=0;return}
  // Veien ned til boksen går over kanten av kortet, så den venter litt før den går.
  if(!gqbUt&&!gqbFokus())gqbUt=setTimeout(gqbLukk,$('gqbev')?260:0);
});
document.documentElement.addEventListener('pointerleave',()=>{if(gqbN&&!gqbUt&&!gqbFokus())gqbUt=setTimeout(gqbLukk,260)});
document.addEventListener('focusin',e=>{const k=e.target.closest?.('[data-gqb]');if(k)gqbApne(k);else if(gqbN&&!e.target.closest?.('#gqbev'))gqbLukk();if($('gqbev'))$('tip').hidden=true});
addEventListener('pointerdown',e=>{if(gqbN&&!e.target.closest?.('#gqbev,[data-gqb]'))gqbLukk()},true);
document.addEventListener('click',e=>{const o=gqbN&&e.target.closest?.('#gqbev button')&&gqbO(gqbN);if(!o)return;gqbLukk();kvFra=Math.max(0,o.t-2);oqVis(o.id)});
document.addEventListener('keydown',e=>{
  const b=$('gqbev');if(!b)return;if(e.key==='Escape'){const inni=b.contains(e.target),k=gqbKn();e.preventDefault();e.stopPropagation();gqbLukk();if(inni){k?.focus({preventScroll:true});gqbLukk()}return}
  // Boksen kommer rett etter klokkeslettet med Tab, og siden fortsetter der den slapp.
  if(e.key!=='Tab')return;const kn=b.querySelector('button');if(e.target===gqbKn()&&!e.shiftKey&&kn){e.preventDefault();kn.focus({preventScroll:true})}else if(e.target===kn){if(e.shiftKey)e.preventDefault();gqbKn()?.focus({preventScroll:true})}
},true);
addEventListener('scroll',()=>gqbN&&gqbSted(),true);addEventListener('resize',()=>gqbN&&gqbSted());addEventListener('hashchange',()=>gqbLukk());
// Siden er tegnet på nytt: det som er åpent, følger med.
const gqEtter=()=>{if(gqUkN)gqUkTegn();if(gqsN)gqsTegn();if(gmdN)gmdTegn();if(gqbN){if(!gqbKn()||!gqbO(gqbN))gqbLukk();else if($('gqbev'))gqbVis()}};
