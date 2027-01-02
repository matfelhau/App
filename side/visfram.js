/* Show me: fra en linje i nyhetene rett til stedet der det nye er, med en rolig ramme rundt i to sekunder. Settes inn foran versjoner.js av build.py. */
// Stedet er «side», «side/underside» eller «side/underside/overskrift», slik det står i adressen og i UNDER (undermeny.js). For Settings er undersiden navnet på delen. Finnes ikke siden eller undersiden lenger, blir det ingen knapp.
const vfDel=s=>{const[p,u='',...r]=String(s||'').split('/');return{p,u,t:r.join('/')}};
function vfFinnes({p,u}){
  if(!has(V,p)||p==='prest'&&!pqKan())return false;if(!u)return true;if(p==='innstillinger')return innstDeler().some(d=>d.n===u);
  return p==='challenges'?has(UTFNAVN,u):p==='ai'?has(AIFANER,u):has(UNDER,p)&&UNDER[p].L().some(x=>x[0]===u);
}
const vfSted=t=>{for(const x of VLOGG)if(x.s&&has(x.s,t))return x.s[t];return''};
const vfKnapp=t=>{const s=vfSted(t);return s&&vfFinnes(vfDel(s))?`<button class="bt liten vfk" data-do="visfram" data-id="${esc(s)}" aria-label="Show me: ${esc(t)}">Show me</button>`:''};
// Rammen går rundt delen med overskriften, eller raden i Settings. Er overskriften borte, går den rundt hele siden.
function vfMaal(t){
  const syn=e=>e.getClientRects().length>0,h=t&&[...document.querySelectorAll('#view :is(h2,h3,h4,label,b)')].find(e=>e.textContent.trim()===t&&syn(e));
  return h?h.closest('.bx>*')||h.closest('#view section')||h.parentElement:document.querySelector('#view .idd')||$('view');
}
let vfGang=0;
function vfRamme(t){
  $('vfr')?.remove();const gang=++vfGang,e=document.createElement('i');e.id='vfr';e.setAttribute('aria-hidden','true');document.body.append(e);vfMaal(t).scrollIntoView({block:'nearest'});
  // Siden kan bli tegnet på nytt eller rulle til toppen imens. Da rulles det fram igjen, og rammen følger stedet, og holder seg innenfor det du ser.
  const t0=performance.now(),plass=()=>{if(gang!==vfGang||!e.isConnected)return;const r=vfMaal(t).getBoundingClientRect(),m=$('main').getBoundingClientRect(),x=Math.max(r.left-8,m.left+2),y=Math.max(r.top,m.top+2),b=Math.min(r.right+8,m.right-2,innerWidth-2),n=Math.min(r.bottom,m.bottom-2,innerHeight-2);e.hidden=b<=x||n<=y;if(e.hidden&&performance.now()-t0<900)vfMaal(t).scrollIntoView({block:'nearest',behavior:'instant'});e.style.cssText=`left:${x}px;top:${y}px;width:${b-x}px;height:${n-y}px`;requestAnimationFrame(plass)};
  plass();setTimeout(()=>e.remove(),2e3);
}
addEventListener('hashchange',()=>{if(!vfVent)$('vfr')?.remove()});
let vfVent=0;
const VFDO={visfram:s=>{
  const d=vfDel(s);if(!vfFinnes(d))return;if($('dlg').open)$('dlg').close();clearTimeout(vfVent);
  if(d.p==='innstillinger'&&d.u)velgDel(d.u);if(d.u&&d.p!=='innstillinger')DO[UNDER[d.p].gjor](d.u);else gaaTil(d.p)();
  vfVent=setTimeout(()=>{vfVent=0;vfRamme(d.t)},120);
}};
