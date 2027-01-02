/* Shortcuts: spillene med store bilder, og snarveier som gjør noe (Mathias valgte ho-storfest og ho-gjor A 2.1.2027). Settes inn foran grupper.js av build.py. */
/* ---------- Snarveier som gjør noe ---------- */
// De ligger i store.links som u:'gjor:<hva>|<hvilken>'. Ingenting av dette skjer før du trykker.
const erGjor=l=>/^gjor:/.test(l.u),GJRHVA={dagrunde:['play','#1f8f55'],chat:['message-circle','#7c4fd0'],liste:['music','#c9447c'],klipp:['video','#b86a00'],koder:['star','#3b6fd8']},GJRU=/^gjor:(dagrunde|chat|liste|klipp|koder)(?:\|[^\n]{1,200})?$/;
const gjrDel=l=>{const[,h,v='']=/^gjor:([a-z]+)(?:\|([^]*))?$/.exec(l.u)||[];return[has(GJRHVA,h)?h:'',v]},gjrIko=l=>{const[i,f]=GJRHVA[gjrDel(l)[0]]||['zap','var(--mid)'];return`<span class="app gjri" style="--f:${f}">${ic(i)}</span>`};
// Alt du kan velge mellom nå: [navn, adresse].
function gjrValg(){
  const P=own&&!demo?aprListe().filter(p=>p.w&&p.w!==APRMAYA&&p.O.length&&!ideUten(p.w)&&!aiBorte(p.w)):[];
  return[...(gqSpill().length?[['Daily run','gjor:dagrunde']]:[]),...(own?[[`Save the last ${oqSekN()}`,'gjor:klipp']]:[]),...lstRekke().filter(l=>l.s.length).slice(0,40).map(l=>['Play '+l.n,'gjor:liste|'+l.id]),...P.slice(0,40).map(p=>['New chat in '+aprNavn(p.w),'gjor:chat|'+p.w]),...kdrAlle().filter(([n])=>!skjultSpill(n)).map(([n])=>[vis(n)+' codes','gjor:koder|'+n])].map(([n,u])=>[()=>gjrIko({u}),n,'Action',u]);
}
// MAYA kommer fram når det som skjer, står på en side. Å lagre et klipp eller spille en liste skjer uten.
const gjrFram=l=>erGjor(l)&&!/^gjor:(klipp|liste)/.test(l.u);
function gjrKjor(l){
  const[h,v]=gjrDel(l),borte=()=>(say(`${snNavn(l)} isn’t there any more.`),false);
  if(h==='dagrunde'){const g=drnGaar();gaaTil('dagrunde')();if(!g)drnStart();return true}
  if(h==='klipp'){if(!OQ?.tar)return say('MAYA isn’t recording a game right now.'),false;OQDO.oqklipp();return true}
  if(h==='liste'){const x=(store.lister||[]).find(x=>x.id===v);if(!x?.s.length)return borte();if(!lstKan())return say('Songs start from the app on your PC.'),false;if(lstForan())return say(LSTORD.spill()),false;lstSpill(x.s,0,x.id);return true}
  if(h==='chat'){const p=aprAlle().find(p=>p.w===v&&p.O.length);if(!p)return borte();nyApne(aiProOkt(p));return true}
  if(h==='koder'){if(!kdrAlle().some(([n])=>n===v))return borte();kdrFilt=v;gaaTil('koder')();return true}return borte();
}
/* ---------- Flisene ---------- */
const snhFlis=l=>`<button class="snfi" draggable="true" data-do="open" data-id="${l.id}" data-sn="${l.id}"${snTip(snNavn(l),30)}><span>${lenkeIko(l)}</span><em>${esc(snNavn(l))}</em></button>`;
// Spillene har bildet sitt og når du spilte sist. Det andre har ikonet sitt, stort på en rolig farge.
function gjrStor(l){
  const x=erSpill(l)&&snNavn(l)!==SKJULTNAVN&&medNavn(l.u.slice(6));if(x)VIST.set(x.id,x);
  return`<button class="snfi gjrf" draggable="true" data-do="open" data-id="${l.id}" data-sn="${l.id}"${snTip(snNavn(l),30)}><span class="gjrb">${x?spillPynt(x):`<i>${lenkeIko(l)}</i>`}</span><em>${esc(snNavn(l))}</em>${x?`<small>${kjorer(x)?'Playing now':x.sist?near(dagerSiden(key(x.sist))):x.min>=1?'Played before MAYA':'Not played yet'}</small>`:''}</button>`;
}
const gjrNy=(k,stor)=>`<button class="snfi${stor?' gjrf':''}" data-do="${k}"><span${stor?' class="gjrb"':''}><i class="snny">${ic('plus')}</i></span><em>Add</em></button>`;
const gjrAlle=()=>{const F=festede(),A=F.filter(erGjor),V=F.filter(l=>!erGjor(l));return`<h2>Pinned</h2><div class="snfl gjrg">${V.map(gjrStor).join('')}${gjrNy('newlink',true)}</div>${A.length?`<h2 class="gjrh">Actions</h2><div class="snfl">${A.map(snhFlis).join('')}${gjrNy('gjrny')}</div>`:''}`};
// Menyen har plass til seks, og tre av dem som gjør noe.
const gjrMeny=()=>{const F=festede();return[...F.filter(l=>!erGjor(l)).slice(0,6),...F.filter(erGjor).slice(0,3)]};
