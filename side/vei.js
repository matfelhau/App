/* Veien tilbake: siden over står foran navnet når du er inne i noe, som «Library / Honkai: Star Rail». Hovedsider og faner har ingenting. Samme ord på samme side, uansett hvor du kom fra. Settes inn foran start.js av build.py. */
// [navnet på siden over, handlingen, det handlingen gjelder]
function tvOver(){
  const til=(n,sted)=>[n,'stitil',sted];
  if(page==='spill')return sideNavn?komHer()?til(FANENAVN.ko,'spill/ko'):til(FANENAVN.bib,'spill/bib'):null;
  if(page==='klippvis')return til(FANENAVN.klipp,'spill/klipp');
  if(page==='hylle')return til(FANENAVN.bib,'spill/bib');
  if(page==='graf')return til(FANENAVN.tid,'spill/tid');
  if(page==='okt'||page==='kveld')return til('Sessions','okter/');
  if(page==='ferdig')return til('Cards','samlekort/');
  if(page==='versjoner')return til('Settings','innstillinger/');
  if(page==='utenom')return utNavn?['What stands out','utnavn','']:til('Overview','oversikt/');
  if(page==='pc-tid')return pcProg()?til('PC time','pc-tid/pcover'):null;
  if(page==='ai'){const id=aiHer(),w=id&&aiW2(id);return id?w?[w,'veiprosjekt',aiVId(w)]:til('AI','ai/ainaa'):aiFane==='aipro'&&aiValgt?til(AIFANER.aipro[0],'ai/aipro'):null}
  if(page==='musikk'){const{a,hva}=muAdr();return lstHer()?til(MUFANER.mulister,'musikk/mulister'):!a?null:hva?til(artNavnet(a),artAdr(a).slice(1)+'/'):til(MUFANER.muart,'musikk/muart')}
  return null;
}
// Settes inn etter at siden er tegnet, foran navnet: i sidehodet, eller der navnet står når det er lenger nede.
function tvTegn(){
  const v=tvOver(),paaBilde=document.querySelector('#view .snhn'),h=paaBilde?.querySelector('h1')||document.querySelector('#view .aiph h2')||document.querySelector('#head h1');if(!v||!h)return;
  if(paaBilde){const s=paaBilde.querySelector(':scope>span');if(s&&!s.querySelector('em'))s.remove()}
  h.insertAdjacentHTML('beforebegin',`<div class="tvei"><button class="el" data-do="${v[1]}" data-id="${esc(v[2])}" title="${esc(v[0])}">${esc(v[0])}</button><i aria-hidden="true">/</i></div>`);
  // Der valgene under navnet deler linjen sin (flex), får ordet og navnet en egen boks, så de fortsatt står som løpende tekst.
  let e=h.parentElement;if(e.querySelector(':scope>.sgpl')){e=document.createElement('div');e.className='tvnavn';h.before(e);e.append(e.previousElementSibling,h)}
  e.classList.add('medvei');tvPlass();
}
// Får ordet og navnet ikke plass på samme linje, går ordet på sin egen linje over, som i smale vinduer.
function tvPlass(){
  const e=document.querySelector('#head .medvei');if(!e)return;e.classList.remove('over');const h=e.querySelector('h1'),c=$('head').querySelector('.ctl'),q=document.createRange();q.selectNodeContents(h);
  const bred=()=>$('main').scrollWidth>$('main').clientWidth+1||c&&[c,...c.children].some(k=>k.scrollWidth>k.clientWidth+1&&k.clientWidth);
  const R=[...q.getClientRects()].filter(r=>r.width>1);if(R[0]?.top>=e.querySelector('.tvei button').getBoundingClientRect().bottom-3||R.some(r=>r.top>R[0].bottom-6)||bred())e.classList.add('over');
}
addEventListener('resize',tvPlass);
const TVDO={veiprosjekt:w=>{aiValgt=w;aiFane='aipro';if(location.hash==='#ai')draw();else location.hash='ai'}};
