/* Library: hele siden. Festede spill, søk, plass på diskene, kort eller liste, og egne deler for ferdige, skjulte og avinstallerte spill. Settes inn foran start.js av build.py. */
// store.festet=[navn uten tegn], i den rekkefølgen de står.
let bsok='',btopp='',bform='kort',festDrar='';try{if(localStorage.getItem('altmulig-bibform')==='liste')bform='liste'}catch{}
const hørerTil=(L,x)=>{const N=navnene(x);return L.findIndex(n=>N.includes(n))},festPlass=x=>hørerTil(store.festet||[],x);
function fest(x,foran=''){
  const N=navnene(x),L=(store.festet||[]).filter(n=>!N.includes(n)),i=foran?L.indexOf(foran):-1;L.splice(i<0?L.length:i,0,fastNavn(x));store.festet=L;save();draw();
}
function losne(x){const gml=store.festet||[],N=navnene(x);store.festet=gml.filter(n=>!N.includes(n));undone=()=>store.festet=gml;save();draw();say(`${x.n} is no longer pinned.`,true)}
// Når et spill ble sett på PC-en første gang: {'Steam:730':[tid, navn]}. Alt som ligger der første gang, er ikke nytt.
let SETT=null;try{const o=JSON.parse(localStorage.getItem('altmulig-sett'));if(o&&typeof o==='object'&&!Array.isArray(o))SETT=Object.fromEntries(Object.entries(o).filter(([,v])=>Array.isArray(v)&&Number.isFinite(v[0])&&typeof v[1]==='string'))}catch{}
function huskSett(){
  const L=BIB.filter(e=>e.s==='ok');if(demo||!L.length)return;const første=!SETT,før=JSON.stringify(SETT);SETT||={};
  for(const e of L){const k=e.b+':'+e.id;SETT[k]=[has(SETT,k)?SETT[k][0]:første?0:Date.now(),e.n]}
  const ny=JSON.stringify(SETT);if(ny!==før)try{localStorage.setItem('altmulig-sett',ny)}catch{}
}
const erNy=x=>x.s==='ok'&&x.min<1&&!!SETT&&x.k.some(e=>{const t=SETT[e.b+':'+e.id]?.[0];return t>0&&Date.now()-t<14*864e5});
// Id-en i Steam for et spill som ikke ligger på PC-en nå. Er det avinstallert, huskes id-en fra den gangen det lå der.
function steamId(x){
  const e=x.k.find(e=>e.b==='Steam');if(e)return e.s==='borte'?e.id:'';if(!SETT||x.s==='ok')return'';
  const N=navnene(x),k=Object.keys(SETT).find(k=>k.startsWith('Steam:')&&N.includes(likt(SETT[k][1]))),id=k?k.slice(6):'';return BUTIKK.Steam.test(id)&&!BIB.some(e=>e.b==='Steam'&&e.id===id&&e.s!=='borte')?id:'';
}
const gbTekst=g=>g<1?'Under 1 GB':`${nf(g)} GB`;
// Én stripe for alle spillene, og én for hver disk.
function plassFelt(I){
  const G=I.filter(x=>x.gb>0).sort((a,b)=>b.gb-a.gb),V=G.length>5?G.slice(0,4):G,r=add(G.slice(V.length).map(x=>x.gb)),D=[...V.map(x=>[x.n,x.gb,spillTone(x)]),...(r?[[`${G.length-V.length} others`,r,'var(--ga)']]:[])],K=(info?.disks||[]).filter(d=>d[2]>0);
  if(!K.length&&D.length<2)return'';
  return`<div class="bpl">${D.length>1?`<div class="bst" aria-hidden="true">${D.map(d=>`<i style="flex:${d[1]};background:${d[2]}"></i>`).join('')}</div><div class="bsf">${D.map(d=>`<span><i style="background:${d[2]}"></i><span class="el">${esc(d[0])}</span><span class="m">${gbTekst(d[1])}</span></span>`).join('')}</div>`:''}${K.length?`<div class="bdk">${K.map(d=>`<div><div><b>${esc(d[0])}</b><span class="m">${nf(d[1])} GB free of ${nf(d[2])}</span></div>${bar((1-d[1]/d[2])*100)}</div>`).join('')}</div>`:''}</div>`;
}
const butikkNavn=x=>x.v?.b?`<button class="btk" data-do="ibutikk" data-id="${esc(x.id)}" title="Open ${esc(x.v.b==='Steam'?x.n+' in Steam':x.v.b)}">${x.v.b}</button>`:'';
const sistTekst=x=>x.sist?spillDag(x):x.min>=1?'Before MAYA':'Never played';
const spillRad=(x,knapp=spillKnapp(x))=>`<div class="blr${x.min<1&&!kjorer(x)?' usp':''}" draggable="true" data-fest="${esc(fastNavn(x))}" data-spill="${esc(x.id)}">${spillIko(x)}<b class="el" title="${esc(x.n)}">${tilSpill(sideFor(x),esc(x.n))}${erNy(x)?'<em class="nym">New</em>':''}</b><span class="m el">${butikkNavn(x)}</span><span class="m">${x.min>=1?x.min<600?dur(x.min):nf(Math.floor(x.min/60))+' h':'No time yet'}</span><span class="m el">${sistTekst(x)}</span><span class="m">${x.s==='ok'&&x.gb?gbTekst(x.gb):''}</span>${knapp}</div>`;
const bibKort=(x,knapp)=>bform==='liste'?spillRad(x,knapp):spillKort(x,x.v?.b?spillTimer(x).replace(new RegExp(x.v.b+'$'),butikkNavn(x)):spillTimer(x),knapp).replace('<article',`<article draggable="true" data-fest="${esc(fastNavn(x))}"`).replace('</span><div>',erNy(x)?'<em class="nym">New</em></span><div>':'</span><div>');
const bibRute=(L,mer='',knapp)=>`<div class="${bform==='liste'?'bli':'lg3'}">${L.map(x=>bibKort(x,knapp?.(x))).join('')}${mer}</div>`;
const bibDel=(t,m='',i='')=>`<h3 class="bgr">${i&&ic(i)}${t}${m?`<span class="m">${m}</span>`:''}</h3>`;
const skjulteSpill=()=>{const B=bibliotek(),S=new Map;for(const n of store.skjulte||[]){const x=medNavn(n,B);if(!S.has(x.id))S.set(x.id,{x,n})}return[...S.values()]};
function bibside(){
  const A=synlige(),I=A.filter(x=>x.s==='ok'),SK=skjulteSpill();if(bvalg==='skjult'&&!SK.length)bvalg='inst';
  const skj=bvalg==='skjult',L=skj?SK.map(s=>s.x):bvalg==='alle'?A:I,q=likt(bsok),B=butikkListe(L),nye=x=>bsort==='sist'&&erNy(x),S=[...L].sort((a,b)=>nye(b)-nye(a)||BIBSORT[bsort](a,b)).filter(x=>!q||navnene(x).some(n=>n.includes(q)));
  const T=[...I].sort(BIBSORT.sist).slice(0,5),h=T.find(x=>x.id===btopp)||T[0],gb=add(I.map(x=>x.gb)),ukjent=I.some(x=>!x.gb);VIST=new Map([...A,...SK.map(s=>s.x)].map(x=>[x.id,x]));
  const under=L.length?`${bvalg==='alle'?fl(L.length,'game'):skj?fl(L.length,'hidden game'):fl(L.length,'installed game')}${B?' from '+B:''}`:own&&child&&!bibKlar?'Looking for your games':'Every game in one place';
  const bla=T.length>1?`<div class="hbl">${T.indexOf(h)+1} of ${T.length}${[[-1,'chevron-left','Previous game'],[1,'chevron-right','Next game']].map(([d,i,t])=>`<button class="bt gl2" data-do="bbla" data-id="${d}" aria-label="${t}">${ic(i)}</button>`).join('')}</div>`:'';
  const topp=h?spillTopp(h,h.min>=1?`<a class="bt gl2" href="${sideAdr(sideFor(h))}">See stats</a>`:' ',bla):'';
  // Delene: festet, resten, ferdige og avinstallerte. Ved søk er alt samlet.
  const F=synligFerdig().map(f=>likt(f.n)),delt=!q&&!skj,P=delt?S.filter(x=>festPlass(x)>=0).sort((a,b)=>festPlass(a)-festPlass(b)):[],borte=x=>x.s==='ikke'||x.s==='borte',U=delt?S.filter(x=>!P.includes(x)&&borte(x)):[],E=delt?S.filter(x=>!P.includes(x)&&!U.includes(x)&&hørerTil(F,x)>=0):[],
    R=S.filter(x=>!P.includes(x)&&!U.includes(x)&&!E.includes(x)&&!(delt&&bsort==='sist'&&x===h)),vis=alleBib||q?R:R.slice(0,30),t=add(U.map(x=>x.min)),hit=n=>`<div class="festhit ${n?'':'fhr'}" data-festhit>${ic('pin')}${n?'Drag a game here':'Drop here to pin it first'}</div>`,
    knapp=skj?x=>`<button class="bt spb" data-do="bvis" data-id="${esc(SK.find(s=>s.x.id===x.id).n)}">Show again</button>`:null;
  const ruter=!S.length?q?empty(`No games match “${esc(bsok.trim())}”.`):h?'':henterSpill()?graaKort():empty('<b>No games found yet</b><br>Games show up here when they are installed, or the first time you play them.'):
    (P.length?bibDel('Pinned','','pin')+bibRute(P,bform==='kort'&&P.length%3?hit(1):'')+(bform==='kort'&&P.length%3?'':hit(0)):delt?hit(0):'')+
    (R.length?(P.length||E.length?bibDel(E.length?'Still playing':'Everything else'):'')+bibRute(vis,'',knapp):'')+(R.length>30&&!q?`<button class="bt flere" data-do="allebib">${alleBib?'Show less':`Show all ${R.length} games`}</button>`:'')+
    (E.length?bibDel('Finished',fl(E.length,'game'))+bibRute(E):'')+(U.length?bibDel('Not installed',fl(U.length,'game')+(t>=60?`, ${nf(Math.floor(t/60))} h kept`:''))+bibRute(U):'');
  const ctl=A.length||SK.length?`<div class="ctl"><label class="bsk">${ic('search')}<input id="bsok" type="search" value="${esc(bsok)}" placeholder="Find a game" aria-label="Find a game" autocomplete="off" spellcheck="false"></label>${sel('bvalg',bvalg,[['inst','Installed, '+I.length],['alle','All, '+A.length],...(SK.length?[['skjult','Hidden, '+SK.length]]:[])],'Show')}${sel('bsort',bsort,[['sist','Last played'],['lenge','Longest ago'],['mest','Most played'],['navn','Name']],'Sort by')}<div class="ss ikk" role="group" aria-label="Layout">${[['kort','layout-grid','Cards'],['liste','list','List']].map(([k,i,n])=>`<button data-do="bform" data-id="${k}" aria-pressed="${bform===k}" aria-label="${n}" title="${n}">${ic(i)}</button>`).join('')}</div></div>`:'';
  return['Games',under,spillFaner(),topp+steamRad()+`<section class="bib">${hdr(skj?'Hidden games':bvalg==='alle'?'All games':'Installed',skj?'Time is still counted':gb>=1?`${ukjent?'At least ':''}${nf(gb)} GB on your PC`:'',ctl)}${q||skj?'':plassFelt(I)}${ruter}${q||skj?'':`<p class="bmg m">Is a game missing?<button class="bt" data-do="bmangler">Add a game</button>${kanFjernes().length?'<span class="bmh"><button class="bt" data-do="rydd">Free up space</button><button class="bt" data-do="fjernliste">Installed games</button></span>':''}</p>`}</section>`];
}
// Programmer du har brukt, som ikke er regnet som spill ennå.
function manglerSkjema(){
  const T=new Map;for(const k in store.days)for(const n in store.days[k].a)if(store.days[k].a[n]>=1&&(T.get(n)||'')<k)T.set(n,k);
  const L=[...T].filter(([n])=>has(store.apps,n)&&!['Spill',HIDE].includes(catOf(n))).sort((a,b)=>b[1].localeCompare(a[1])||a[0].localeCompare(b[0],'en'));
  $('dlg').innerHTML=`<form id="mgf"><h2>Add a game</h2><p class="m">Programs you have used that aren’t in Games yet</p>${L.length?`<div class="mgl" tabindex="0">${L.map(([n,k])=>`<label><input type="checkbox" value="${esc(n)}">${ico(n)}<span><b class="el">${esc(vis(n))}</b><span class="m">Used ${lav(near(-until(k)))}</span></span></label>`).join('')}</div>`:empty('Nothing to add yet. Start the game once, and it shows up here.')}<div class="end"><button type="button" class="bt" data-do="close">${L.length?'Cancel':'Close'}</button>${L.length?'<button class="bt bk" id="mgk" disabled>Add</button>':''}</div></form>`;
  const V=()=>[...$('mgf').querySelectorAll(':checked')].map(e=>e.value);$('mgf').onchange=()=>{const n=V().length;$('mgk').disabled=!n;$('mgk').textContent=n?`Add ${fl(n,'game')}`:'Add'};
  $('mgf').onsubmit=e=>{e.preventDefault();const N=V();if(!N.length)return;const før=N.map(n=>[n,store.apps[n]]);for(const n of N)store.apps[n]={...store.apps[n],c:'Spill',u:1};undone=()=>før.forEach(([n,a])=>store.apps[n]=a);if(bvalg==='inst'&&N.some(n=>medNavn(n).s!=='ok'))bibHusk('bvalg','alle');save();$('dlg').close();draw();say(N.length>1?`${fl(N.length,'game')} added.`:`${vis(N[0])} is in Games.`,true)};
  $('dlg').showModal();
}
const BVDO={
  bform:k=>{bform=k;try{localStorage.setItem('altmulig-bibform',k)}catch{}draw()},bmangler:manglerSkjema,
  bbla:d=>{const T=synlige().filter(x=>x.s==='ok').sort(BIBSORT.sist).slice(0,5),i=Math.max(0,T.findIndex(x=>x.id===btopp));if(T.length)btopp=T[(i+ +d+T.length)%T.length].id;draw()}};
document.addEventListener('input',e=>{if(e.target.id!=='bsok'||e.isComposing)return;bsok=e.target.value;draw()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&e.target.id==='bsok'&&bsok){e.preventDefault();bsok='';draw()}});
// Dra et spill: øverst fester det, over et annet spill slår dem sammen, og på menyen legger det en snarvei der.
const festet=x=>!!x&&festPlass(x)>=0;
// Hva som skjer der pekeren er. På et festet spill er venstre kant «legg foran» og resten «slå sammen».
function festHva(e){
  if(!festDrar)return null;const t=e.target.closest?.('#leggher,[data-festhit],[data-fest]'),x=finnSpill(festDrar.slice(2));if(!t||!x)return null;if(t.id==='leggher')return{t,x,h:'meny'};if(t.dataset.festhit!==undefined)return{t,x,h:'fest'};
  const y=finnSpill(t.dataset.spill);if(!y||y.id===x.id)return null;const r=t.getBoundingClientRect();if(festet(y)&&(festet(x)||e.clientX<r.x+r.width*.3))return{t,x,y,h:'foran'};return{t,x,y,h:'slaa'};
}
const festRydd=k=>document.querySelectorAll('.over,.foran').forEach(o=>o!==k&&(o.classList.remove('over','foran'),o.removeAttribute('data-hint')));
document.addEventListener('dragstart',e=>{const k=e.target.closest?.('[data-fest]');if(!k)return;festDrar=drar='f:'+k.dataset.spill;tip.hidden=true;e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain','');
  setTimeout(()=>{if(!festDrar)return;$('view').classList.add('drarfest');const q=$('quick'),d=document.createElement('div');if(!q.querySelector('h6'))d.append(Object.assign(document.createElement('h6'),{textContent:'Game night'}));const h=document.createElement('div');h.id='leggher';h.innerHTML=ic('plus')+'Add here';d.id='leggboks';d.append(h);q.append(d)},0)});
document.addEventListener('dragover',e=>{const v=festHva(e);festRydd(v?.t);if(!v)return;e.preventDefault();v.t.classList.toggle('foran',v.h==='foran');v.t.classList.toggle('over',v.h!=='foran');if(v.h==='slaa')v.t.dataset.hint=`Drop to merge, ${timerTekst(v.x.min+v.y.min)} in total`;else v.t.removeAttribute('data-hint')});
const festSlutt=()=>{if(!festDrar)return;festDrar=drar='';$('view').classList.remove('drarfest');$('leggboks')?.remove();festRydd()};
document.addEventListener('drop',e=>{const v=festHva(e);if(!v)return;e.preventDefault();festSlutt();if(venterPåFil())return;if(v.h==='meny')spillLenke(v.x);else if(v.h==='slaa')slaaSkjema(v.x,v.y);else fest(v.x,v.y?(store.festet||[])[festPlass(v.y)]:'')});
document.addEventListener('dragend',festSlutt);
