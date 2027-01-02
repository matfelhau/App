/* Tall som bare kommer fram når musa er over, nås også med tastaturet: ett Tab-stopp for hele raden, og piltastene går fra den ene til den neste. Settes inn foran start.js av build.py.
   Hver linje er [boksen, det med tallet, hvor mange det er bortover når det er et rutenett]. Ruter som alt er knapper, tas ikke med. Ingenting ser annerledes ut før du står der. */
const HPRAD=[['.vad','u'],['.cne','i'],['.alsgw','span'],['.alsq','i'],['.alsdg','i'],['section:has(.tsd)','.tsd>i'],['.gqre','.gqr'],['.pdhw','.pdd'],['.tmr','.tmb'],['.hxu','.hxn'],['.sfm','i'],['.mdv>aside','.mdmot'],['.tkhr','u'],['.odh>div','span>u'],['.uspi','span[data-tip]'],['.aihm','i',24],['.alsR','.alsd'],['.ytsp','.ytm',2],['.svrs>div','div[data-tip]'],['.stmd','div[data-tip]'],['.gsoy','.gsok'],['.ldk','.col']],
  HPFOK='a[href],button,input,select,textarea,summary';
// data-hp er nummeret på raden, så pilene finner de andre i den.
function hpEtter(){let nr=0;for(const[boks,del,n]of HPRAD)for(const b of document.querySelectorAll(boks.split(',').map(q=>'#view '+q).join())){const L=[...b.querySelectorAll(del)].filter(e=>e.dataset.tip&&!e.closest(HPFOK)&&(!e.hasAttribute('tabindex')||e.dataset.hp));if(!L.length)continue;nr++;L.forEach((e,i)=>{e.dataset.hp=nr;if(n)e.dataset.hpn=n;e.tabIndex=i?-1:0;if(!e.hasAttribute('role'))e.setAttribute('role',e.textContent.trim()?'group':'img')})}}
// Prestasjonene på siden for et spill, og «You usually start at» i Sessions.
HPRAD.push(['.prr','div'],['section:has(.opb)','.opb']);
const hpRad=e=>[...document.querySelectorAll(`[data-hp="${e.dataset.hp}"]`)];
document.addEventListener('focusin',e=>{const r=e.target;if(!r.dataset?.hp||r.tabIndex===0)return;for(const x of hpRad(r))x.tabIndex=x===r?0:-1});
document.addEventListener('keydown',e=>{const r=e.target;if(!r.dataset?.hp||e.ctrlKey||e.altKey||e.metaKey||e.shiftKey)return;const L=hpRad(r),i=L.indexOf(r),o=+r.dataset.hpn||1,n={ArrowLeft:i-1,ArrowUp:i-o,ArrowRight:i+1,ArrowDown:i+o,Home:0,End:L.length-1}[e.key];if(n===undefined)return;e.preventDefault();e.stopImmediatePropagation();L[n]?.focus()},true);
