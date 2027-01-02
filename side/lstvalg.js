/* Velge flere sanger i listene under Music og legge dem i en spilleliste samlet. Settes inn foran start.js av build.py. */
// Ctrl og trykk tar med én sang, Shift og trykk alle imellom, og Ctrl og A hele listen under pekeren. Når noe er valgt, velger et vanlig trykk på raden også, i stedet for å spille. Valget blir stående mens du blar i Music, og Esc fjerner det.
const LVG=new Map;let lvgAnker=null,lvgPaaVei=null;
const lvgRad=li=>{const k=li?.querySelector('.lspk');if(!k)return null;if(k.dataset.do==='lstfra')return lstHer()?.s[+k.dataset.id]||null;return lstLes(k.dataset.id)},lvgTom=()=>{LVG.clear();lvgAnker=null;lvgTegn()};
// Den samme sangen kan stå flere ganger i History, så raden som ble trykket går foran den første med samme navn.
const lvgStund=li=>li?.closest('.his')?.querySelector('[data-do=hiapne]')?.dataset.id;
const lvgFra=R=>{if(!lvgAnker||lvgStund(R[0])!==lvgAnker.stund)return-1;const er=r=>{const q=lvgRad(r);return!!q&&lstNk(q)===lvgAnker.k};return er(R[lvgAnker.i])?lvgAnker.i:R.findIndex(er)};
// Hele listen: den under pekeren, ellers den du sist valgte i. En lyttestund i History folder seg helt ut først, så du ser alt som blir valgt.
function lvgHele(){
  const har=o=>o?.querySelector('.lspk')&&o,L=[...document.querySelectorAll('#view .mql')].filter(har);let o=har(document.querySelector('#view .mql:hover')||document.querySelector('#view .hia:hover .mql'))||LVG.size&&L.find(o=>lvgFra([...o.children])>=0)||L.length===1&&L[0];if(!o)return false;
  const id=o.parentNode.querySelector('.hik [data-do=hialt]')?.dataset.id;if(id){HIDO.hialt(id);o=document.querySelector(`[data-do=hiapne][data-id="${id}"]`).closest('.his').querySelector('.mql')}
  for(const r of o.children){const q=lvgRad(r);if(q)LVG.set(lstNk(q),q)}lvgTegn();return true;
}
function lvgVelg(li,omraade){
  const x=lvgRad(li);if(!x)return;const R=[...li.parentNode.children],k=lstNk(x),i=R.indexOf(li),a=omraade?lvgFra(R):-1;
  if(a>=0)for(const r of R.slice(Math.min(a,i),Math.max(a,i)+1)){const q=lvgRad(r);if(q)LVG.set(lstNk(q),q)}else{if(LVG.has(k)&&!omraade)LVG.delete(k);else LVG.set(k,x);lvgAnker={k,i,stund:lvgStund(li)}}
  if(!LVG.size)lvgAnker=null;lvgTegn();
}
// Etter hver tegning: radene som er valgt, og linjen nederst.
function lvgTegn(){
  if(LVG.size&&page!=='musikk'){LVG.clear();lvgAnker=null}const n=LVG.size,m=$('main');let b=$('lvgb');m.classList.toggle('lvgaa',n>0);
  for(const li of document.querySelectorAll('.mql>li')){const x=n&&lvgRad(li),v=!!x&&LVG.has(lstNk(x));if(!v&&!li.classList.contains('lvgv'))continue;li.classList.toggle('lvgv',v);const k=li.querySelector('.lspk');let h=li.querySelector('.lvgh');if(v&&!h)k.insertAdjacentHTML('beforebegin',`<i class="lvgh">${ic('check')}</i>`);else if(!v)h?.remove();if(v)k.setAttribute('aria-pressed','true');else k.removeAttribute('aria-pressed')}
  if(!n){b?.remove();return}
  if(!b){document.body.insertAdjacentHTML('beforeend',`<div id="lvgb" role="region" aria-label="Selected songs"><b aria-live="polite"></b><button class="bt bk" data-do="lvgtil" aria-haspopup="menu">${ic('plus')}Add to playlist</button><button class="bt" data-do="lvgtom" title="Esc">Clear</button></div>`);b=$('lvgb')}
  const t=`${fl(n,'song')} selected`,e=b.firstChild;if(e.textContent!==t)e.textContent=t;lvgPlass();
}
function lvgPlass(){const b=$('lvgb');if(!b)return;const r=$('main').getBoundingClientRect();b.style.left=Math.round(r.left+r.width/2)+'px';b.style.bottom=Math.max(14,Math.round(innerHeight-Math.min(r.bottom,$('slin')?.getBoundingClientRect().top||innerHeight)+16))+'px'}
addEventListener('resize',lvgPlass);
document.addEventListener('mousedown',e=>{if((e.shiftKey||e.ctrlKey||e.metaKey)&&e.target.closest?.('.mql>li')?.querySelector('.lspk'))e.preventDefault()});
document.addEventListener('click',e=>{
  const li=page==='musikk'&&e.target.closest?.('.mql>li'),paa=e.ctrlKey||e.metaKey||e.shiftKey;if(!li||!paa&&!LVG.size||!li.querySelector('.lspk')||e.target.closest('.lstk,.lstd,.lstx,input')||!paa&&!e.target.closest('.lspk')&&(e.target.closest(LSTEGET)||getSelection()?.toString()))return;
  e.preventDefault();e.stopImmediatePropagation();lvgVelg(li,e.shiftKey);
},true);
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&LVG.size&&!$('smeny')&&!$('dlg').open&&!e.target.matches?.('input,textarea')){e.preventDefault();e.stopImmediatePropagation();lvgTom()}},true);
document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&!e.shiftKey&&!e.altKey&&e.key.toLowerCase()==='a'&&page==='musikk'&&!$('smeny')&&!$('dlg').open&&!e.target.closest?.('input,textarea,select,[contenteditable]')&&lvgHele())e.preventDefault()});
const LVGDO={lvgtom:()=>lvgTom(),lvgtil:()=>{lvgPaaVei=[...LVG.values()];lstMeny(lvgPaaVei)}};
