/* Søk i lange nedtrekkslister. Alle lister i appen med flere valg enn VSMIN, bortsett fra typene (.st), åpnes med et søkefelt øverst, uten at siden som lager listen trenger å gjøre noe. Settes inn foran start.js av build.py. */
// Selve <select> er der fortsatt, og får verdien og «change» som før. vsA er listen som er åpen: {id, sel, e, L, i}.
const VSMIN=8;
let vsA=null;
const vsKan=s=>s?.matches?.('select')&&!s.disabled&&!s.multiple&&s.options.length>VSMIN&&!s.matches('.st');
// Siden kan være tegnet på nytt mens listen er åpen. Da finnes den samme listen igjen på navnet sitt.
const vsSel=()=>vsA.sel.isConnected?vsA.sel:vsA.sel.id?document.getElementById(vsA.sel.id):null;
function vsApne(sel,start=''){
  vsLukk();const spill=!!sel.closest('.medspill,.syvf,[data-spillrad]'),alt=!!sel.querySelector('optgroup[label=Programs]'),e=document.createElement('div'),L=[...sel.options].map((o,i)=>({i,skjult:o.hidden,v:o.value,h:o.innerHTML,t:[...o.childNodes].filter(n=>n.nodeType===3).map(n=>n.data).join('').trim(),g:o.parentElement.matches('optgroup')?o.parentElement.label:'',av:o.disabled})).filter(x=>!x.skjult);
  e.id='vsok';e.popover='manual';e.innerHTML=`<label class="vsq">${ic('search')}<input type="text" autocomplete="off" spellcheck="false" role="combobox" aria-expanded="true" aria-controls="vsl" aria-label="Search in ${esc((sel.getAttribute('aria-label')||'the list').toLowerCase())}" placeholder="${alt?'Find a game, program or type':spill?'Search games':'Search'}"></label><div id="vsl" role="listbox" aria-label="${esc(sel.getAttribute('aria-label')||'')}"></div>`;
  (sel.closest('dialog')||document.body).append(e);vsA={sel,e,L,spill,i:-1,valgt:sel.selectedIndex};sel.closest('.sel')?.classList.add('vsapen');const q=e.querySelector('input');q.value=start;vsTegn(true);e.showPopover();vsPlass();q.focus();q.setSelectionRange(start.length,start.length);vsSyn();
}
function vsLukk(tilbake){if(!vsA)return;const s=vsSel(),e=vsA.e;document.querySelector('.vsapen')?.classList.remove('vsapen');vsA=null;e.remove();if(tilbake)s?.focus({preventScroll:true})}
// Navn som begynner med det du skriver, står først, så ord inni navnet, så forbokstavene.
const vsRang=(navn,k)=>{const t=navn.toLowerCase();return t.startsWith(k)?0:t.split(/[\s:'’.-]+/).some(o=>o.startsWith(k))?1:t.includes(k)?2:k.length>1&&forbokst(navn).startsWith(k)?3:9};
function vsTreff(q){
  const k=q.trim().toLowerCase();if(!k)return vsA.L;
  return vsA.L.map(x=>[vsRang(x.t,k),x]).filter(x=>x[0]<9&&x[1].v!=='').sort((a,b)=>a[0]-b[0]||a[1].i-b[1].i).map(x=>x[1]);
}
// Listen kan ha mange hundre spill med bilder. Bare radene det er plass til, tegnes med en gang, så den åpner uten å vente. Resten kommer i småbiter rett etterpå.
const VSFORST=24,VSBIT=60;
function vsRad(x,j){
  const g=!vsA.søk&&x.g&&x.g!==vsA.T[j-1]?.g?`<b class="vsg" role="presentation">${esc(x.g)}</b>`:'',liten=/<small>.*?<\/small>/.exec(x.h)?.[0]||'';
  return`${g}<div role="option" id="vso${j}" data-vs="${j}" aria-selected="${j===vsA.i}" ${x.i===vsA.valgt?'aria-current="true"':''} ${x.av?'aria-disabled="true"':''}>${vsA.spill&&x.v&&x.v!=='*'?has(EFOLG,x.v)?ic('repeat'):hvIko(x.v.replace(/^-/,'')):''}<span class="el">${x.h.replace(liten,'')}</span>${liten}</div>`;
}
// Tegner videre til og med rad nr. til, og setter resten i kø.
function vsMer(til){
  const A=vsA,l=A.e.querySelector('#vsl'),fra=A.n;if(til>fra){A.n=Math.min(A.T.length,til);l.insertAdjacentHTML('beforeend',A.T.slice(fra,A.n).map((x,k)=>vsRad(x,fra+k)).join(''))}
  clearTimeout(A.ko);if(A.n<A.T.length)A.ko=setTimeout(()=>{if(vsA===A)vsMer(A.n+VSBIT)},16);
}
function vsTegn(ny){
  const q=vsA.e.querySelector('input').value,T=vsTreff(q);vsA.søk=!!q.trim();vsA.T=T;vsA.n=0;if(ny)vsA.i=vsA.søk?0:Math.max(0,T.findIndex(x=>x.i===vsA.valgt));
  vsA.e.querySelector('#vsl').innerHTML=T.length?'':`<p class="m">Nothing matches “${esc(q.trim())}”.</p>`;vsMer(Math.max(VSFORST,vsA.i+VSFORST/2));vsMerk();
}
function vsMerk(){if(vsA.i>=vsA.n)vsMer(vsA.i+1);for(const o of vsA.e.querySelectorAll('[aria-selected=true]'))o.setAttribute('aria-selected',false);const n=vsA.e.querySelector('input');vsA.e.querySelector(`#vso${vsA.i}`)?.setAttribute('aria-selected',true);vsA.T[vsA.i]?n.setAttribute('aria-activedescendant','vso'+vsA.i):n.removeAttribute('aria-activedescendant')}
const vsSyn=()=>vsA?.e.querySelector(`#vso${vsA.i}`)?.scrollIntoView({block:'nearest'});
// Høyden er den samme hele tiden, så listen ikke hopper mens du skriver.
function vsPlass(){
  const s=vsSel();if(!s)return vsLukk();const r=(s.closest('.sel')||s).getBoundingClientRect(),e=vsA.e,b=Math.min(innerWidth-16,Math.max(r.width,270)),ned=innerHeight-r.bottom-15,opp=r.top-15,o=ned<260&&opp>ned,h=Math.min(380,o?opp:ned);
  if(r.bottom<0||r.top>innerHeight)return vsLukk();e.style.cssText=`width:${b}px;height:${h}px;left:${Math.max(8,Math.min(r.left,innerWidth-b-8))}px;top:${o?r.top-7-h:r.bottom+7}px`;
}
function vsVelg(j){
  const x=vsA.T[j],s=vsSel();if(!x||x.av)return;vsLukk(true);if(!s||s.value===x.v&&s.selectedIndex===x.i)return;const id=s.id;s.value=x.v;s.dispatchEvent(new Event('input',{bubbles:true}));s.dispatchEvent(new Event('change',{bubbles:true}));if(id&&!s.isConnected)document.getElementById(id)?.focus({preventScroll:true});
}
document.addEventListener('mousedown',e=>{const s=e.target.closest?.('select');if(vsKan(s)&&e.button===0){e.preventDefault();e.stopPropagation();vsA&&vsSel()===s?vsLukk(true):vsApne(s)}},true);
document.addEventListener('pointerdown',e=>{if(vsA&&!vsA.e.contains(e.target)&&e.target.closest?.('select')!==vsSel())vsLukk()},true);
document.addEventListener('click',e=>{const s=e.target.closest?.('select');if(vsKan(s)){e.preventDefault();return}const o=vsA&&e.target.closest?.('[data-vs]');if(o){e.stopPropagation();vsVelg(+o.dataset.vs)}},true);
document.addEventListener('pointermove',e=>{const o=vsA&&e.target.closest?.('[data-vs]');if(o&&+o.dataset.vs!==vsA.i){vsA.i=+o.dataset.vs;vsMerk()}});
document.addEventListener('input',e=>{if(vsA?.e.contains(e.target)){e.stopPropagation();vsTegn(true);vsA.e.querySelector('#vsl').scrollTop=0}},true);
document.addEventListener('keydown',e=>{
  if(vsA?.e.contains(e.target)){
    e.stopPropagation();const n=vsA.T.length,k=e.key,g={ArrowDown:1,ArrowUp:-1,PageDown:8,PageUp:-8}[k];if(g){e.preventDefault();if(n){vsA.i=Math.abs(g)===1?(vsA.i+g+n)%n:Math.max(0,Math.min(n-1,vsA.i+g));vsMerk();vsSyn()}}
    else if(k==='Enter'){e.preventDefault();vsVelg(vsA.i)}else if(k==='Escape'||k==='Tab'){if(k==='Escape')e.preventDefault();vsLukk(true)}return;
  }
  const s=e.target;if(!vsKan(s)||e.ctrlKey||e.metaKey||e.altKey&&e.key!=='ArrowDown')return;const tegn=e.key.length===1&&e.key!==' ';if(tegn||[' ','Enter','ArrowDown','ArrowUp','F4'].includes(e.key)){e.preventDefault();e.stopPropagation();vsApne(s,tegn?e.key:'')}
},true);
document.addEventListener('scroll',e=>{if(vsA&&!vsA.e.contains(e.target))vsPlass()},true);addEventListener('resize',()=>vsA&&vsPlass());addEventListener('hashchange',()=>vsLukk());
