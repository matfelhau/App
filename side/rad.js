/* Your games på Overview: fire plasser. Spill du har dratt et sted, står der. Så kommer neste i køen, de siste, og ett du har glemt. Settes inn foran start.js av build.py. */
// store.rad=[navn eller null], én for hver plass.
const PLASSER=4;
const radFest=()=>Array.from({length:PLASSER},(_,i)=>{const n=Array.isArray(store.rad)?store.rad[i]:null;return typeof n==='string'&&n?n:null});
// Et glemt spill: minst fem timer til sammen, og ikke rørt på tre uker til et halvt år. Er det flere, byttes de på dag for dag.
function glemtSpill(L){const G=L.filter(x=>{const d=x.sist?-until(key(x.sist)):0;return x.min>=300&&d>=21&&d<=183}).sort(BIBSORT.mest);return G.length?G[Math.floor(+dayAt(0)/864e5+.5)%G.length]:null}
function radSpill(){
  const nå=naaSpill()?.n,iKøen=new Set(oppsett().av.includes('ko')?[]:koRad().map(x=>x.id)),B=synlige().filter(x=>x.s==='ok'&&!sgInfo(sideFor(x)).ikkeover&&!iKøen.has(x.id)&&!kjorer(x)&&(!nå||x.m!==nå)),R=Array(PLASSER).fill(null),brukt=new Set,har=n=>B.find(x=>navnene(x).includes(likt(n)));
  const ta=(x,i,hva)=>{if(!x||brukt.has(x.id)||i<0)return;brukt.add(x.id);R[i]={x,hva}},ledig=()=>R.indexOf(null);
  radFest().forEach((n,i)=>n&&ta(har(n),i,'fest'));
  const kø=(store.ko||[]).map(har).find(x=>x&&!brukt.has(x.id)),S=[...B].sort(BIBSORT.sist),glemt=glemtSpill(B.filter(x=>x!==kø&&!brukt.has(x.id)));
  ta(kø,ledig(),'ko');let n=0;for(const x of S){if(ledig()<0)break;if(brukt.has(x.id)||x===glemt)continue;if(glemt&&n++===1){ta(glemt,ledig(),'glemt');if(ledig()<0)break}ta(x,ledig(),'')}
  ta(glemt,ledig(),'glemt');return R.map((r,i)=>r&&{...r,i}).filter(Boolean);
}
// Dra et spill til en ny plass. Sto det et festet spill der, bytter de to plass.
function radFlytt(fra,til){
  const V=radSpill(),a=V.find(r=>r.i===fra),b=V.find(r=>r.i===til);if(!a||fra===til||til<0||til>=PLASSER)return;const før=store.rad,F=radFest(),l=navnene(a.x);
  F.forEach((n,i)=>{if(n&&l.includes(likt(n)))F[i]=null});if(b?.hva==='fest')F[fra]=F[til];else if(F[fra]&&!b)F[fra]=null;F[til]=vis(a.x.m||a.x.n);store.rad=F;undone=()=>store.rad=før;save();draw();say(`${a.x.n} stays in that spot.`,true);
}
function radLoss(i){const før=store.rad,F=radFest(),n=F[i];if(!n)return;F[i]=null;store.rad=F.some(Boolean)?F:undefined;undone=()=>store.rad=før;save();draw();say(`${vis(n)} is no longer pinned.`,true)}
function dineSpill(stor=false){
  const R=BIB.length?radSpill():[];if(!R.length)return'';for(const r of R)VIST.set(r.x.id,r.x);
  const kort=r=>spillKort(r.x,r.hva==='ko'?'Next in your queue':r.hva==='glemt'?'Been a while, '+spillDag(r.x).replace(/^Played before MAYA$/,'').replace(/^(\d+ [A-Z])/,'$1'):spillDag(r.x)).replace('<article',`<article draggable="true" data-rad="${r.i}" title="${esc(r.x.v.b)}"`).replace('</article>',ofteRad(r.x)+'</article>').replace('</article>',r.hva==='fest'?`<button class="nal" data-do="radloss" data-id="${r.i}" data-tip="Pinned here. Click to let MAYA choose" aria-label="Unpin ${esc(r.x.n)}">${ic('pin')}</button></article>`:'</article>');
  if(stor)return`<div class="lg3 fire rad storr">${R.map(kort).join('')}</div>`;
  return`<section>${hdr('Your games','Drag a game to keep it in a spot','<button class="bt" data-do="alespill">All games</button>')}<div class="lg3 fire rad">${R.map(kort).join('')}</div></section>`;
}
// Det samme fra menyen, for den som ikke drar med musen.
const radMeny=e=>{const k=e?.closest?.('[data-rad]');if(!k)return[];const i=+k.dataset.rad,P=radFest(),V=radSpill();return[...(V.some(r=>r.i===i-1)?[['Move left',()=>radFlytt(i,i-1)]]:[]),...(V.some(r=>r.i===i+1)?[['Move right',()=>radFlytt(i,i+1)]]:[]),V.find(r=>r.i===i)?.hva==='fest'?['Unpin',()=>radLoss(i)]:['Keep in this spot',()=>{const x=V.find(r=>r.i===i).x;P[i]=vis(x.m||x.n);store.rad=P;save();draw()}]]};
let radFra=-1;
document.addEventListener('dragstart',e=>{const k=e.target.closest?.('[data-rad]');if(!k)return;if(venterPåFil())return e.preventDefault();radFra=+k.dataset.rad;drar='rad';tip.hidden=true;e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain','');k.classList.add('drar')});
document.addEventListener('dragover',e=>{const k=radFra>=0&&e.target.closest?.('[data-rad]');document.querySelectorAll('.hit').forEach(x=>x!==k&&x.classList.remove('hit'));if(!k)return;e.preventDefault();if(+k.dataset.rad!==radFra)k.classList.add('hit')});
document.addEventListener('drop',e=>{const k=radFra>=0&&e.target.closest?.('[data-rad]');if(!k)return;e.preventDefault();const i=radFra;radFra=-1;drar='';radFlytt(i,+k.dataset.rad)});
document.addEventListener('dragend',()=>{radFra=-1;document.querySelector('.hit')?.classList.remove('hit')});
const RADDO={radloss:i=>radLoss(+i)};
