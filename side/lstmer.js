/* Spillelistene: haken på det som er lagret, søk og rekkefølge på Playlists, og eget bilde. Valgt av Mathias 2.1.2027. Settes inn foran start.js av build.py. */
/* ---------- Haken ---------- */
// Sangene i hver liste, som nøkler. En liste får en ny l.s når noe legges til eller tas ut. Navn som kommer i etterkant, endrer radene selv, og da tømmes alt (lstHakeNy).
let lstHakeM=new WeakMap;const lstHakeNy=()=>{lstHakeM=new WeakMap};
const lstNokler=l=>{let N=lstHakeM.get(l.s);if(!N||N.size>l.s.length||N.n!==l.s.length)lstHakeM.set(l.s,N=Object.assign(new Set(l.s.map(lstNk)),{n:l.s.length}));return N};
const lstI=x=>{const k=lstNk(x);return lstRekke().filter(l=>lstNokler(l).has(k))},lstHakeI=()=>`<i class="lsth1">${ic('check')}</i>`;
// Menyen til én sang: listene den er i, står først med hake. Et trykk legger til eller tar ut, og menyen blir stående.
const lstHakeV=x=>{
  const k=lstNk(x),har=l=>lstNokler(l).has(k),L=lstRekke(),I=new Set(L.filter(har)),finn=l=>store.lister?.find(q=>q.id===l.id);
  return[...I,...L.filter(l=>!I.has(l))].map(l=>['music',l.n,()=>{},{rund:true,get paa(){const q=finn(l);return!!q&&har(q)},bli:()=>{const q=finn(l);if(!q||venterPåFil())return false;har(q)?lstTaUt(q,x):lstTil(q,[x]);return har(q)}}]);
};
function lstTaUt(l,x){
  const k=lstNk(x),ut=l.s.map((q,i)=>[i,q]).filter(([,q])=>lstNk(q)===k);if(!ut.length)return;l.s=l.s.filter(q=>lstNk(q)!==k);
  undone=()=>{const q=store.lister?.find(q=>q.id===l.id);if(!q)return;const S=[...q.s];for(const[i,x]of ut)if(!S.some(y=>lstNk(y)===k))S.splice(i,0,x);q.s=S};save();if(page==='musikk')draw();say(`${x[0]} is out of ${l.n}.`,true);
}
/* ---------- Playlists ---------- */
const LFSORT={sist:'Last changed',hoert:'Last played',navn:'A to Z',mange:'Most songs'};let lfQ='',lfSort='sist',lfForm='kort',lfAlle=[];
try{const s=localStorage.getItem('altmulig-listesort'),f=localStorage.getItem('altmulig-listeform');if(Object.hasOwn(LFSORT,s||''))lfSort=s;if(f==='liste')lfForm=f}catch{}
function lfUtvalg(){
  const q=lfQ.trim().toLowerCase(),ord=sosOrd(q),L=lstRekke().filter(l=>!q||l.n.toLowerCase().includes(q)||ord(abOrd(l.n))),n=(a,b)=>a.n.localeCompare(b.n,'en',{numeric:true});
  return lfAlle=lfSort==='navn'?L.sort(n):lfSort==='hoert'?L.sort((a,b)=>(b.hoert||0)-(a.hoert||0)||n(a,b)):lfSort==='mange'?L.sort((a,b)=>b.s.length-a.s.length||n(a,b)):L;
}
const lfVerktoy=()=>`<label class="sfl">${ic('search')}<input class="in" id="lfsok" type="search" value="${esc(lfQ)}" placeholder="Find a playlist" aria-label="Find a playlist" autocomplete="off" spellcheck="false" maxlength="60"></label><button class="bt absk" data-do="lfsorter" aria-haspopup="menu">${LFSORT[lfSort]}${ic('chevron-down')}</button><div class="ss ikk" role="group" aria-label="Layout">${[['kort','layout-grid','Grid'],['liste','list','List']].map(([k,i,n])=>`<button data-do="lfform" data-id="${k}" aria-pressed="${lfForm===k}" aria-label="${n}" title="${n}">${ic(i)}</button>`).join('')}</div>`;
// I listen ligger Play på nummeret, som på en sang.
function lfRad(l){
  const k=lstCov(l).replace('class="lstp"','class="lspk"'),i=lfAlle.indexOf(l)+1,t=lstTid(l.s);
  return`<li class="bred" data-l="${l.id}">${k?`<em class="lsnr"><span>${i}</span>${k}</em>`:`<em>${i}</em>`}${lstBilde(l)}<div><a class="el" href="${lstAdr(l)}"><b>${esc(l.n)}</b></a></div><span class="m lfn">${l.hoert?'Played '+lav(near(-until(key(l.hoert)))):'Not played yet'}</span><span class="m lfn">${fl(l.s.length,'song')}</span><span class="lft">${t}</span></li>`;
}
const lfVis=l=>lfForm==='liste'?lfRad(l):lstKort(l),lfNytt=()=>{lstFVis=LSTFMER;bfHold()};
document.addEventListener('input',e=>{if(e.target.id!=='lfsok'||e.isComposing)return;lfQ=e.target.value;lfNytt()});
document.addEventListener('compositionend',e=>{if(e.target.id==='lfsok'){lfQ=e.target.value;lfNytt()}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&e.target.id==='lfsok'&&lfQ){e.preventDefault();lfQ='';lfNytt()}});
/* ---------- Eget bilde ---------- */
// Ligger i store.musbild som 'l|<listen>', som bildene til artister og album (musbilde.js).
const lbNk=l=>'l|'+l.id,lbHar=l=>!l.auto&&!!l.id&&!!mbRad(lbNk(l))?.f&&mbBilde(lbNk(l))!==undefined,lbSett=()=>{for(const e of document.querySelectorAll('[data-lstb]')){const i=mbBilde(e.dataset.lstb);if(i){mbInn(e,i);delete e.dataset.lstb}}};
function lbFil(l){const f=document.createElement('input');f.type='file';f.accept='image/*';f.onchange=()=>{if(f.files[0])filTekst(f.files[0]).then(u=>mbVindu(lbNk(l),u)).catch(()=>mbVindu(lbNk(l)))};f.click()}
// De siste skjermbildene, de nyeste først. Trykk på et, og velg utsnittet.
async function lbSkjerm(l){
  if(venterPåFil())return;if(!SB)await hentSkjerm(0);const L=sbListe().L.filter(x=>!x.sky).slice(0,60);
  $('dlg').innerHTML=`<div class="f lbv"><h2>Choose a screenshot</h2>${L.length?`<div class="lbgr">${L.map(x=>`<button type="button" class="sbk" data-sb="${x.id}" data-do="lbvelg" data-id="${esc(l.id+'|'+x.id)}" aria-label="${esc(sbNavn(x))}"><i>${ic('image')}</i></button>`).join('')}</div>`:tomSide('image','No screenshots yet','')}<p class="er" id="lber" role="alert"></p>${kryss}</div>`;if(!$('dlg').open)$('dlg').showModal();
  for(const e of $('dlg').querySelectorAll('[data-sb]')){e.synes=true;sbHent(e)}sbKjor();
}
const lbPunkter=l=>own&&!demo?[['image','Choose a screenshot',()=>lbSkjerm(l)],['folder-open','Choose a file',()=>lbFil(l)],...(lbHar(l)?[['layout-grid','Use the album covers',()=>{if(venterPåFil())return;mbFjern(lbNk(l));save();draw()}]]:[])]:[];
// Høyreklikk på en av dine egne lister.
function lbMeny(e){
  const b=e.closest('.lstg [data-l],.mql [data-l]'),l=b&&(store.lister||[]).find(l=>l.id===b.dataset.l);if(!l)return null;
  const r=b.getBoundingClientRect();return[...lbPunkter(l),...mpPunkter(l,r.left+12,r.top+40),null,['pencil','Rename',()=>lstNy([],l)]].filter((v,i)=>v||i);
}
// Bildet til en liste som er slettet, tas bort når Undo ikke lenger finnes: neste gang MAYA starter.
setTimeout(()=>{if(!own||demo||!loaded)return;const I=new Set((store.lister||[]).map(lbNk)),B=Object.keys(store.musbild||{}).filter(k=>k[0]==='l'&&!I.has(k));if(!B.length||undone)return;B.forEach(mbFjern);save()},45e3);
const LFDO={lfform:k=>{lfForm=k;osHusk('listeform',k);lfNytt()},lfnull:()=>{lfQ='';lfNytt();$('lfsok')?.focus({preventScroll:true})},
  lfsorter:()=>meny(Object.entries(LFSORT).map(([k,t])=>['',t,()=>{lfSort=k;osHusk('listesort',k);lfNytt()},{valgt:lfSort===k}]),...abUnder()),
  lbvelg:async id=>{const[i,s]=id.split('|'),l=(store.lister||[]).find(l=>l.id===i);if(!l)return;try{const u=await desk.fs.readFile('stortbilde:'+s);if(!/^data:image\/(png|jpeg|webp);base64,/.test(u))throw 0;if($('lber'))mbVindu(lbNk(l),u)}catch{if($('lber'))$('lber').textContent='Couldn’t open that picture. It may have been moved or deleted.'}}};
