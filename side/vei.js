/* Veien tilbake: siden over står foran navnet når du er inne i noe, som «Library / Honkai: Star Rail». Hovedsider og faner har ingenting. Samme ord på samme side, uansett hvor du kom fra. Settes inn foran start.js av build.py. */
// [navnet på siden over, handlingen, det handlingen gjelder, siden over den igjen]. Den siste vises bare når veien har sin egen linje.
function tvOver(){
  const u=undTittel();if(u)return[u[1],UNDER[u[2]].over===undefined?'':'undopp',u[2]]; // har siden ingen oversikt, er navnet foran bare tekst
  const til=(n,sted)=>[n,'stitil',sted];
  if(page==='spill')return sideNavn?komHer()?til(FANENAVN.ko,'spill/ko'):til(FANENAVN.bib,'spill/bib'):null;
  if(page==='klippvis')return ['Clips','klvtilbake',''];
  if(page==='hylle')return til(FANENAVN.bib,'spill/bib');
  if(page==='graf')return gfHer()||(store.grafer||[]).some(g=>g.id===eg?.id)?['Your graphs','veigraf','']:null;
  if(page==='okt'||page==='kveld')return til('Sessions','okter/');
  if(page==='ferdig')return til('Cards','samlekort/');
  if(page==='versjoner'||page==='lest')return til('Settings','innstillinger/');
  if(page==='stats'&&alsSpillet())return['Stats','undopp','stats'];
  if(page==='utenom')return utNavn?['What stands out','utnavn','']:til('Overview','oversikt/');
  if(page==='pc-tid')return pcProg()?til('PC time','pc-tid/pcover'):null;
  if(page==='ai'){if(beT())return til('Now','ai/ainaa');const id=aiHer(),w=id&&aiW2(id);return id?w?[aprNavn(w),'veiprosjekt',aiVId(w),['AI','stitil','ai/ainaa']]:til('AI','ai/ainaa'):aiFane==='aipro'&&aiValgt?til('Projects','ai/aipro'):aiFane==='aiaar'?til('Time','ai/aitid'):aiFane==='aisak'?til('Projects','ai/aipro'):null}
  return null;
}
// Settes inn etter at siden er tegnet, foran navnet: i sidehodet, eller der navnet står når det er lenger nede.
function tvTegn(){
  const v=tvOver();if(page==='musikk'&&!v)return muVei();
  const paaBilde=document.querySelector('#view .snhn'),h=paaBilde?.querySelector('h1')||document.querySelector('#head h1');if(!v||!h)return;
  if(paaBilde){const s=paaBilde.querySelector(':scope>span');if(s&&!s.querySelector('em'))s.remove()}
  h.insertAdjacentHTML('beforebegin',`<div class="tvei">${[v[3]&&[...v[3],'tvforst'],v].filter(Boolean).map(([n,g,id,c])=>g?`<button class="el ${c==='tvforst'?c:''}" data-do="${g}" data-id="${esc(id)}" title="${esc(n)}">${esc(n)}</button><i aria-hidden="true">/</i>`:`<span>${esc(n)}</span><i aria-hidden="true">/</i>`).join('')}</div>`);
  // Der valgene under navnet deler linjen sin (flex), får ordet og navnet en egen boks, så de fortsatt står som løpende tekst.
  let e=h.parentElement;if(e.querySelector(':scope>.sgpl')){e=document.createElement('div');e.className='tvnavn';h.before(e);e.append(e.previousElementSibling,h)}
  e.classList.add('medvei');if(page==='spill'&&!sideNavn)tvSent=true;else tvPlass();
}
// I Library kan hundrevis av spill stå under. Der måles navnet til slutt i tegningen (tegning.js), så nettleseren regner ut siden én gang og ikke to.
let tvSent=false;
// Får ordet og navnet ikke plass på samme linje, går ordet på sin egen linje over, som i smale vinduer. Undersidene i menyen gjør det alltid under 1120 px, så tittelen står likt også når periodene ved siden av tar mer plass.
function tvPlass(){
  const e=document.querySelector('#head .medvei');if(!e)return;e.classList.remove('over');const h=e.querySelector('h1'),c=$('head').querySelector('.ctl'),q=document.createRange();q.selectNodeContents(h);
  const bred=()=>$('head').scrollWidth>$('head').clientWidth+1||c&&[c,...c.children].some(k=>k.scrollWidth>k.clientWidth+1&&k.clientWidth);
  const R=[...q.getClientRects()].filter(r=>r.width>1);if(R[0]?.top>=e.querySelector('.tvei :is(button,span):not(.tvforst)').getBoundingClientRect().bottom-3||R.some(r=>r.top>R[0].bottom-6)||innerWidth<1120&&undTittel()||bred())e.classList.add('over');
}
addEventListener('resize',tvPlass);
/* ---------- Music ---------- */
// I Music kan en sang åpnes fra mange steder, så hele veien står øverst, og den følger dit du kom fra: «Music / Playlists / Late night / Get Free».
// Kom du rett hit, fra søket eller linjen nederst, er det artisten og albumet. muSpor er {adressen: leddene foran}, og et ledd er [navn, adressen, fanen i Music].
const muSpor=new Map;let muFra=location.hash;
const muDel=h=>{try{const G=/^#musikk\/\/genre\/(.+)$/.exec(h);if(G)return{sj:decodeURIComponent(G[1]),niv:1};const M=/^#musikk\/\/folder\/(.+)$/.exec(h);if(M)return{mp:decodeURIComponent(M[1]),niv:1};const L=/^#musikk\/\/([a-z0-9]{1,20})$/.exec(h),[m,a,hva='',n='']=h.slice(1).split('/').map(decodeURIComponent);return m!=='musikk'?null:L?{liste:L[1],niv:1}:!a?{niv:0}:{a:a.trim(),hva,n,niv:!hva?2:hva==='album'||hva==='vs'?3:4}}catch{return null}};
const muHode=['Music','#musikk','muover'],muKey=h=>{const d=muDel(h);return!d?'':d.sj?'sj\n'+d.sj:d.mp?'mp\n'+d.mp:d.liste||[d.a||'',d.hva||'',d.n||''].map(likN).join('\n')},muSamme=(x,y)=>x[1]==='#musikk'||y[1]==='#musikk'?x[1]===y[1]&&x[2]===y[2]:muKey(x[1])===muKey(y[1]);
// Leddene for siden selv, uten det som står foran.
const muLedd=(h,d=muDel(h))=>d.sj?[sjNavn(d.sj),h]:d.mp?[d.mp,h]:d.hva==='vs'?['Compare',h]:d.liste?[lstMed(d.liste)?.n||'Playlist',h]:[d.n||artNavnet(d.a),h];
function muStandard(h,d=muDel(h)){
  if(d.sj)return[muHode,[MUFANER.musjang,'#musikk','musjang']];if(d.liste||d.mp)return[muHode,[MUFANER.mulister,'#musikk','mulister']];if(d.niv===2)return[muHode];const ar=[artNavnet(d.a),artAdr(artNavnet(d.a))],al=d.niv===4&&(msAlle().findLast(x=>x.ar===sjNokkel(d.a)&&likN(x.t)===likN(d.n)&&x.al)?.al||albMed(sjNokkel(d.a),likN(d.n)));
  return[muHode,ar,...(al?[[al,albAdr(ar[0],al)]]:[])];
}
const muSti=h=>muSpor.get(muKey(h))||muStandard(h);
addEventListener('hashchange',()=>{
  const til=location.hash,fra=muFra,T=muDel(til),F=muDel(fra);muFra=til;if(!T?.niv)return;const k=muKey(til);if(!F){muSpor.delete(k);return}
  const S=F.niv?[...muSti(fra),muLedd(fra)]:muFane==='muover'?[]:[muHode,[MUFANER[muFane],'#musikk',muFane]],i=S.findIndex(x=>muSamme(x,['',til]));
  // Opp igjen: resten faller bort. Lenger inn: siden du kom fra, legges til. Bortover til noe annet, som den andre sangen nederst, gjelder den vanlige veien.
  if(i>=0)muSpor.set(k,S.slice(0,i));else if(S.length&&F.niv<T.niv)muSpor.set(k,S);else muSpor.delete(k);
});
function muVei(){
  const h=location.hash,d=muDel(h),topp=document.querySelector('#view :is(.snh,.arbn)');if(!d?.niv||!topp)return;
  const ledd=([n,a,f])=>f?`<button class="el" data-do="stitil" data-id="musikk/${f}" title="${esc(n)}">${esc(n)}</button>`:`<a class="el" href="${esc(a)}" title="${esc(n)}">${esc(n)}</a>`,naa=topp.querySelector('h1')?.textContent||'';
  topp.classList.add('medvei');topp.insertAdjacentHTML('afterbegin',`<nav class="muvei" aria-label="Where you are">${muSti(h).map(x=>ledd(x)+'<i aria-hidden="true">/</i>').join('')}<b class="el" aria-current="page" title="${esc(naa)}">${esc(naa)}</b></nav>`);
}
const TVDO={veigraf:()=>{eg=null;if(location.hash==='#graf')draw();else location.hash='graf'},veiprosjekt:w=>{aiValgt=w;aiFane='aipro';if(location.hash==='#ai')draw();else location.hash='ai'}};
