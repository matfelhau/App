/* Måneden på Gacha-kortet: seks måneder med tid og penger bak ruten nederst til høyre (ga-maaneder, natt-200). Settes inn foran start.js av build.py. */
// Ruten ser ut som før. Knappen og boksen klarer seg uten kortet rundt: knappen finnes med data-id, og boksen legges ved den nærmeste ruten.
let gmdN='',gmdH0='';
const gmdKnapp=n=>`<button class="gql gmdk" data-do="gmdvis" data-id="${esc(n)}" aria-haspopup="dialog" aria-expanded="${gmdN===n}">${fmt(Date.now(),{month:'long'})}</button>`;
const gmdKn=(n=gmdN)=>n?document.querySelector(`.gmdk[data-id="${CSS.escape(n)}"]`):null,gmdTid=m=>m>=59.5?`${nf(Math.round(m/60))} h`:`${nf(Math.round(m))} min`;
// De seks siste månedene, den som går til slutt. t er null før MAYA begynte å måle, så en måned uten tall aldri ser ut som en måned uten spill.
function gmdL(n){
  const d=from(key(Date.now()).slice(0,7)+'-01'),K=Array.from({length:6},(_,i)=>{const x=new Date(d);x.setMonth(x.getMonth()-5+i);return key(x).slice(0,7)}),fra=Object.keys(store.days).reduce((a,b)=>b<a?b:a,'9').slice(0,7);
  return K.map(k=>{const s=gqSum(k)(n);return{k,t:k<fra?null:s.t,b:s.b,kj:pzAlt().filter(x=>x.t!=='abo'&&likt(x.n)===likt(n)&&x.d.startsWith(k)).length}});
}
function gmdTegn(){
  const b=$('gmdb'),n=gmdN;if(!b)return;if(!gmdKn())return gmdLukk();
  const L=gmdL(n),M=L.filter(x=>x.t!==null),topp=Math.max(1,...M.map(x=>x.t)),kj=add(L.map(x=>x.kj)),naa=key(Date.now()).slice(0,7);
  const h=`<p class="gmdt"><span><b>${gmdTid(add(M.map(x=>x.t)))}</b><small>${fl(M.length||1,'month')}</small></span><span><b>${pzKr(add(L.map(x=>x.b)))}</b><small>${fl(kj,'purchase')}</small></span></p><div class="gmds">${L.map(x=>`<button data-gmd="${x.k}" class="${x.k===naa?'na':''}" aria-label="${esc(`${pzMnd(x.k)}, ${x.t===null?'not measured':gmdTid(x.t)}, ${pzKr(x.b)}. Opens Spending`)}"><span class="gmdh"><em>${x.t===null?'':gmdTid(x.t)}</em><i style="height:${x.t?Math.max(4,x.t/topp*74).toFixed(1):0}px"></i></span><b>${fmt(from(x.k+'-01'),{month:'short'})}</b><small>${pzKr(x.b)}</small></button>`).join('')}</div>`;
  if(h!==gmdH0){const k=b.contains(document.activeElement)&&document.activeElement.dataset.gmd;b.innerHTML=gmdH0=h;if(k)(b.querySelector(`[data-gmd="${k}"]`)||b).focus({preventScroll:true})}gmdKn().setAttribute('aria-expanded','true');gmdSted();
}
function gmdSted(){
  const b=$('gmdb'),a=gmdKn()?.closest('.gqt');if(!b)return;if(!a)return gmdLukk();const r=a.getBoundingClientRect(),bunn=boksBunn()-8;if(r.bottom<0||r.top>bunn)return gmdLukk();
  const B=b.offsetWidth,H=(b.style.maxHeight='',b.offsetHeight),ned=bunn-r.bottom-8,opp=r.top-16,under=H<=ned||ned>=opp;Object.assign(b.style,{maxHeight:(under?ned:opp)+'px',left:Math.max(8,Math.min(innerWidth-B-8,Math.max($('view').getBoundingClientRect().left+8,r.right-B)))+'px',top:(under?r.bottom+8:Math.max(8,r.top-8-Math.min(H,opp)))+'px'});
}
function gmdLukk(fokus){const k=gmdKn();if(!gmdN)return;gmdN=gmdH0='';$('gmdb')?.remove();k?.setAttribute('aria-expanded','false');if(fokus)k?.focus({preventScroll:true})}
function gmdVis(n){
  const samme=gmdN===n;gmdLukk();if(samme)return;gmdN=n;const b=document.createElement('div');b.id='gmdb';b.tabIndex=-1;b.setAttribute('role','dialog');b.setAttribute('aria-label','Six months in '+vis(n));document.body.append(b);tip.hidden=true;gmdTegn();b.focus({preventScroll:true});
}
// Et trykk på en måned åpner Spending med den måneden valgt.
document.addEventListener('click',e=>{const m=e.target.closest?.('[data-gmd]')?.dataset.gmd;if(!m)return;gmdLukk();pzTil(m+'-01');pzSpV='';pzMV=m;location.hash='spending'});
document.addEventListener('keydown',e=>{
  const b=$('gmdb');if(!b||e.isComposing)return;if(e.key==='Escape'){e.preventDefault();e.stopPropagation();return gmdLukk(true)}
  if(e.key!=='Tab'||!b.contains(e.target))return;const K=[...b.querySelectorAll('button')],i=K.indexOf(e.target);if(e.shiftKey?i<=0:i===K.length-1){if(e.shiftKey)e.preventDefault();gmdLukk(true)}
},true);
for(const t of['pointerdown','focusin'])addEventListener(t,e=>{if(gmdN&&!e.target.closest?.('#gmdb')&&e.target.closest?.('.gmdk')?.dataset.id!==gmdN)gmdLukk()},true);
addEventListener('scroll',e=>{if(gmdN&&e.target!==$('gmdb'))gmdSted()},true);addEventListener('resize',()=>gmdN&&gmdSted());addEventListener('hashchange',()=>gmdLukk());
Object.assign(GQDO,{gmdvis:gmdVis});
