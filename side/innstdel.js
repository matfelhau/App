/* Settings: én del om gangen, med liste til venstre (én knapp på smal skjerm). Delene kommer fra innstDeler i innst.js. */
// Valget huskes til MAYA lukkes, i sessionStorage. «alle» viser alt på én gang, og brukes bare av prøvene som ser på mange deler.
let idApen=false,idSok='';
const velgDel=n=>{idApen=false;idSok='';try{if(sessionStorage.getItem('altmulig-idel')!=='alle')sessionStorage.setItem('altmulig-idel',n)}catch{velgDel.n=n}},valgtDel=()=>{try{return sessionStorage.getItem('altmulig-idel')||velgDel.n||''}catch{return velgDel.n||''}};
// En feil i en del som ikke er framme, gir en rød prikk i listen.
const delFeil=n=>n==='Data'?!!(lagreFeil||kopiFeil||diskFeil&&store.diskkopi):n==='Connections'?kobFeil():n==='General'&&!!(tastFeil&&tasten());
// Søket viser radene som passer fra alle delene, og de virker med en gang. En overskrift over en rad (data-alltid) blir med når noe under den passer.
function idTreff(D){
  const O=likt(idSok).split(/\s+/).filter(Boolean);let ut='';
  for(const d of D){const t=document.createElement('template');t.innerHTML=d.html;for(const S of t.content.querySelectorAll('.set')){const B=S.querySelector('.bx');if(!B)continue;const navn=likt(d.n),R=[...B.children];let n=0;
    for(const r of R)if(!r.hasAttribute('data-alltid')){const x=likt(r.textContent)+' '+navn;if(O.every(o=>x.includes(o)))n++;else r.remove()}
    if(n)ut+=S.outerHTML}}
  return ut||`<p class="idtom">No setting has “${esc(idSok.trim())}” in it.</p>`;
}
const idSokt=()=>!!idSok.trim();
// Bare listen og treffene tegnes mens du skriver, så feltet beholder plassen sin.
function idVis(){const D=innstDeler(),d=document.querySelector('.idd');if(!d)return;if(!idSokt())return draw();d.innerHTML=idTreff(D);d.scrollTop=0;document.querySelector('.idl [aria-current]')?.removeAttribute('aria-current')}
function innstSide(){
  if(ylV)return ylSide();
  const D=innstDeler(),v=valgtDel(),x=D.find(d=>d.n===v)||D[0],prikk=n=>delFeil(n)?'<i class="idf" role="img" aria-label="Something is wrong here"></i>':'',knapp=(d,tab)=>`<button data-do="idel" data-id="${d.n}" ${d===x&&!idSokt()?'aria-current="true"':tab}><span>${d.n}</span>${prikk(d.n)}</button>`;
  return['Settings','Everything is stored only on this PC.','',dmLagret()+(v==='alle'?D.map(d=>d.html).join(''):`<div class="ids"><div class="idv"><label class="kso">${ic('search')}<input class="in" id="idq" maxlength="60" autocomplete="off" placeholder="Find a setting" aria-label="Find a setting" value="${esc(idSok)}"></label><nav class="idl" aria-label="Parts of Settings">${D.map(d=>knapp(d,idSokt()?'':'tabindex="-1"')).join('')}</nav></div><span class="kalw idw"><button class="bt" data-do="idapne" id="idb" aria-expanded="${idApen}" aria-label="Part of Settings: ${x.n}">${x.n}${D.some(d=>d!==x&&delFeil(d.n))?prikk(D.find(d=>d!==x&&delFeil(d.n)).n):''}${ic('chevron-down')}</button>${idApen?`<span class="kal meny idm" role="group" aria-label="Parts of Settings">${D.map(d=>knapp(d,'')).join('')}</span>`:''}</span><div class="idd">${idSokt()?idTreff(D):x.html}</div></div>`)];
}
// Den nye delen begynner øverst, også når du har rullet langt ned i den forrige.
function byttDel(n){const smal=idApen;velgDel(n);draw();const d=document.querySelector('.idd');if(d&&getComputedStyle(d).overflowY==='auto')d.scrollTop=0;else{const R=faRuller(),e=document.querySelector('.ids');if(e&&R){const o=e.getBoundingClientRect().top-(R===document.scrollingElement?0:R.getBoundingClientRect().top);if(o<0)R.scrollBy(0,o)}}(smal?$('idb'):document.querySelector('.idl [aria-current]'))?.focus({preventScroll:true})}
const lukkIdel=()=>{idApen=false;draw()};
const IDELDO={idel:byttDel,idapne:()=>{idApen=!idApen;draw();(idApen?document.querySelector('.idm [aria-current]'):$('idb'))?.focus()}};
document.addEventListener('click',e=>{const a=e.target.closest?.('a[data-del]');if(a)velgDel(a.dataset.del);if(idApen&&e.target.isConnected&&!e.target.closest('.idw'))lukkIdel()});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&idApen){e.stopImmediatePropagation();lukkIdel();return $('idb')?.focus()}
  const b=e.target.closest?.('.idl button,.idm button');if(!b||!['ArrowDown','ArrowUp','Home','End'].includes(e.key))return;
  e.preventDefault();const L=[...b.parentElement.children],i=L.indexOf(b),n=L[e.key==='Home'?0:e.key==='End'?L.length-1:(i+(e.key==='ArrowDown'?1:L.length-1))%L.length];if(b.closest('.idm'))n.focus();else byttDel(n.dataset.id);
});
document.addEventListener('input',e=>{if(e.target.id==='idq'){const før=idSokt();idSok=e.target.value;if(før||idSokt())idVis()}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&e.target.id==='idq'&&idSok){e.stopImmediatePropagation();idSok='';draw();$('idq')?.focus()}},true);
addEventListener('hashchange',()=>{idApen=false;idSok=''});
