/* Library: hele siden. Festede spill, søk, plass på diskene, kort eller liste, og egne deler for ferdige, skjulte og avinstallerte spill. Settes inn foran start.js av build.py. */
// store.festet=[navn uten tegn], i den rekkefølgen de står.
let bsok='',btopp='',bform='kort',festDrar='';try{const f=localStorage.getItem('altmulig-bibform');if(['liste','vegg','aar'].includes(f))bform=f}catch{}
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
  if(x.sa)return x.sa;const e=x.k.find(e=>e.b==='Steam');if(e)return e.s==='borte'?e.id:'';if(!SETT||x.s==='ok')return'';
  const N=navnene(x),k=Object.keys(SETT).find(k=>k.startsWith('Steam:')&&N.includes(likt(SETT[k][1]))),id=k?k.slice(6):'';return BUTIKK.Steam.test(id)&&!BIB.some(e=>e.b==='Steam'&&e.id===id&&e.s!=='borte')?id:'';
}
const gbTekst=g=>g<1?'Under 1 GB':`${nf(g)} GB`;
// Én stripe for alle spillene, og én for hver disk.
function plassFelt(I){
  const G=I.filter(x=>x.gb>0).sort((a,b)=>b.gb-a.gb),V=G.length>5?G.slice(0,4):G,r=add(G.slice(V.length).map(x=>x.gb)),ulik=ulikeFarger(V.map(sideFor)),D=[...V.map((x,i)=>[x.n,x.gb,ulik[i]]),...(r?[[`${G.length-V.length} others`,r,'var(--ga)']]:[])],K=(info?.disks||[]).filter(d=>d[2]>0);
  if(!K.length&&D.length<2)return'';
  const paa=new Set(I.map(x=>/^[a-z]:/i.exec(x.v?.d||'')?.[0].toUpperCase())),V2=K.filter(d=>paa.has(String(d[0]).toUpperCase())),F=(V2.length?V2:K).slice(0,3);
  return`<div class="bpl">${D.length>1?`<div class="bst" aria-hidden="true">${D.map(d=>`<i style="flex:${d[1]};background:${d[2]}"></i>`).join('')}</div>`:''}<div class="bsf">${D.length>1?D.map(d=>`<span><i style="background:${d[2]}"></i><span class="el">${esc(d[0])}</span><span class="m">${gbTekst(d[1])}</span></span>`).join(''):''}<span class="bsd">${F.map(d=>`<span>${nf(d[1])} GB free on ${esc(d[0])}</span>`).join('')}<button class="lnk" data-do="rydd">Storage</button></span></div></div>`;
}
const butikkNavn=x=>x.v?.b?`<button class="btk" data-do="ibutikk" data-id="${esc(x.id)}" title="Open ${esc(x.v.b==='Steam'?x.n+' in Steam':x.v.b)}">${x.v.b}</button>`:'';
const sistTekst=x=>x.sist?spillDag(x):x.min>=1?'Before MAYA':'Never played';
const bibRute=(L,o={})=>bform==='liste'?`<div class="bli">${bkHode()}${L.map(x=>spillRad(x,o.knapp?.(x),o.spilt!==false)).join('')}</div>`:osRute(L,o);
const bibDel=(t,m='',i='')=>`<h3 class="bgr">${i&&ic(i)}${t}${m?`<span class="m">${m}</span>`:''}</h3>`;
const skjulteSpill=()=>{const B=bibliotek(),S=new Map;for(const n of store.skjulte||[]){const x=medNavn(n,B);if(!S.has(x.id))S.set(x.id,{x,n})}return[...S.values()]};
function bibside(){
  const A=synlige(),I=A.filter(x=>x.s==='ok'),SK=skjulteSpill();if(bvalg!=='skjult'||!SK.length)bvalg='inst';bfRammer();osRammer();osLiFinn();prSum(A);hentEide();
  const skj=bvalg==='skjult',L=skj?SK.map(s=>s.x):A,q=likt(bsok),filt=!skj&&!!bfAntall(),nye=x=>bsort==='sist'&&erNy(x),forsl=!skj&&bfForslag(bsok).length,S=[...L].sort((a,b)=>nye(b)-nye(a)||BIBSORT[bsort](a,b)).filter(x=>(!q||navnene(x).some(n=>n.includes(q)))&&(!filt||bfTreff(x)));
  // Passer det du skriver bare til et forslag, blir spillene stående til du har valgt.
  if(q&&!S.length&&forsl)S.push(...[...L].sort(BIBSORT[bsort]).filter(x=>!filt||bfTreff(x)));
  bkVist=false;const vegg=['vegg','aar'].includes(bform)&&!skj,grp=skj||q?'':bgNaa(),T=osToppen(I),px=!vegg&&bpan?finnSpill(bpan):null,lukket=!T.length;if(bpan&&!px&&!vegg)bpan='';const gb=add(I.map(x=>x.gb)),ukjent=I.some(x=>!x.gb),spilt=A.some(x=>x.min>=1);VIST=new Map([...A,...SK.map(s=>s.x)].map(x=>[x.id,x]));
  const under=L.length?`${skj?fl(L.length,'hidden game'):I.length?fl(I.length,'installed game'):fl(L.length,'game')}`:own&&child&&!bibKlar?'Looking for your games':'Every game in one place',topp=lukket||osRegel==='week'?'':osTopp(T);
  // Delene: festet, gruppene eller resten, ferdige og avinstallerte. Ved søk og filter er alt samlet.
  const F=synligFerdig().map(f=>likt(f.n)),hele=q||skj||filt,delt=!hele&&(!grp||grp==='hyller'),P=!hele?S.filter(x=>festPlass(x)>=0).sort((a,b)=>festPlass(a)-festPlass(b)):[],borte=x=>x.s==='ikke'||x.s==='borte',HY=grp==='hyller'?hyller().map(h=>[h,S.filter(x=>hyPaa(h,x))]).filter(g=>g[1].length||!filt):[],paaH=x=>HY.some(g=>g[1].includes(x)),
    U=!hele?S.filter(x=>!P.includes(x)&&!paaH(x)&&borte(x)):[],E=delt?S.filter(x=>!P.includes(x)&&!paaH(x)&&!U.includes(x)&&hørerTil(F,x)>=0):[],R=S.filter(x=>!P.includes(x)&&!U.includes(x)&&!E.includes(x)&&!paaH(x)),TI=btid&&!skj&&!q&&!vegg?btDel(S):null,TU=TI&&!filt?TI.R.filter(borte):[],TR=TI?TI.R.filter(x=>!TU.includes(x)):[],GR=grp&&grp!=='hyller'?bgGrupper(R):[],vis=alleBib||hele?R:R.slice(0,30),t=add(U.map(x=>x.min)),hit=`<div class="festhit fhr" data-festhit>${ic('pin')}Drop here to pin it first</div>`,
    knapp=skj?x=>`<button class="bt spb" data-do="bvis" data-id="${esc(SK.find(s=>s.x.id===x.id).n)}">Show again</button>`:null,HF=!hele&&grp!=='hyller'&&hyller().length>0,hdel=(t,L,sum=add(L.map(x=>x.min)),o={knapp,spilt},R=L,etter='')=>{const f=!hele&&bdLukket(t),m=`${fl(L.length,'game')}${sum>=60?`, ${heleTimer(sum)}`:''}`;return(hele?bibDel(t,m):`<h3 class="bgr">${bdKnapp(t,t,m,f)}</h3>`)+(f?'':bibRute(R,o)+etter)};
  bpRekke=[...new Set(TI?[...TI.B,...(alleBib?TR:TR.slice(0,30)),...TU].map(x=>x.id):[...P,...HY.flatMap(g=>g[1]),...(GR.length?GR.flatMap(g=>g[1]):vis),...E,...U].map(x=>x.id))];
  const ruter=!S.length?filt||q?filt?bfTomt(A):empty(`No games match “${esc(bsok.trim())}”.`):henterSpill()?graaKort():empty('<b>No games found yet</b><br>Games show up here when they are installed, or the first time you play them.'):
    TI?`${TI.B.length?hdel(`Played ${btOrd()}`,TI.B,TI.sum):empty(`Nothing played ${btOrd()} yet.`)}${TR.length?hdel(`Not played ${btOrd()}`,TR,0,{lite:true,spilt:bform==='liste'&&spilt},alleBib?TR:TR.slice(0,30),TR.length>30?`<button class="bt flere" data-do="allebib">${alleBib?'Show less':`Show all ${TR.length} games`}</button>`:''):''}${TU.length?`<h3 class="bgr">${bdKnapp('borte',BDEL.borte,fl(TU.length,'game'),bdSett().f.includes('borte'))}</h3>${bdSett().f.includes('borte')?'':bibRute(TU,{lite:true,spilt:bform==='liste'&&spilt})}`:''}`:bdTegn({
      pin:P.length?[bdHode('pin',fl(P.length,'game')),bibRute(P,{spilt}),hit]:hele?null:['','',hit],
      hyller:HY.length?['',`<div class="bhr${bform==='liste'?'':' osl lg3'}" style="--n:${osAnt}">${HY.map(([h,L])=>hyRad(h,L,L=>bibRute(L,{spilt}))).join('')}</div>`]:HF?[bdHode('hyller',fl(hyller().length,'shelf','shelves')),hfRad(A)]:null,
      rest:GR.length?['',GR.map(([n,L])=>hdel(n,L)).join('')]:R.length?[P.length||E.length||HY.length?bdHode('rest',fl(R.length,'game')):HF?bdHode('rest',fl(R.length,'game')).replaceAll('Everything else','All games'):'',bibRute(vis,{knapp,spilt})+(R.length>30&&!hele?`<button class="bt flere" data-do="allebib">${alleBib?'Show less':`Show all ${R.length} games`}</button>`:'')]:null,
      ferdig:E.length?[bdHode('ferdig',fl(E.length,'game')),bibRute(E,{lite:true,spilt:bform==='liste'&&spilt})]:null,
      borte:U.length?[bdHode('borte',fl(U.length,'game')+(t>=60?`, ${heleTimer(t)} kept`:'')),bibRute(U,{lite:true,spilt:bform==='liste'&&spilt})]:null},!!hele);
  const velger=`<div class="ss ikk" role="group" aria-label="Layout">${[['kort','layout-grid','Grid'],['liste','list','List'],['vegg','layout-dashboard','Wall'],['aar','calendar','Year']].map(([k,i,n])=>`<button data-do="bform" data-id="${k}" aria-pressed="${(vegg?bform:['vegg','aar'].includes(bform)?'kort':bform)===k}" aria-label="${n}" title="${n}">${ic(i)}</button>`).join('')}</div>`,
    filter=`<button class="bt bfkn${bfAntall()?' paa':''}" data-do="bfapne" aria-haspopup="dialog" aria-expanded="${bfAapen()}">${ic('sliders')}Filter${bfAntall()?`<b>${bfAntall()}</b>`:''}</button>`,noe=filt||q,brikker=filt?`<span class="bfks">${bfMerker().map(([k,t])=>`<span class="bfk">${esc(t)}<button data-do="bfbort" data-id="${k}" aria-label="Remove ${esc(t)}">${ic('x')}</button></span>`).join('')}</span>`:'',antall=noe&&!(q&&forsl)?`${nf(S.length)} of ${fl(L.length,'game')}${brikker}<button class="lnk" data-do="bfnull">Show all</button>`:'';
  // Toppen vises bare når du har valgt et spill for den, for uka er tatt bort (Mathias 28.12.2026). Den er den samme i alle visningene og med alle filtre: det store feltet, tallene, søket, knappene og lagringen. Bare spillene under bytter.
  const ctl=A.length||SK.length?`<div class="ctl">${bfSok(A)}${skj?'<button class="bt bfkn" data-do="bfnull">Back to your games</button>':filter+btKnapp(vegg)}<button class="bt bfso" data-do="bgmeny" aria-haspopup="menu" ${vegg?'disabled data-tip="The biggest comes first here"':''}>${BGSORT.find(s=>s[0]===bsort)[1]}${ic('chevron-down')}</button>${velger}</div>`:'';
  let inn=ruter;if(vegg){const V=noe?S:A,[a,b,c,d]=bform==='aar'?baAaret(V):osVeggen(V);inn=V.length||!noe?`<div class="bvh">${hdr(a,b,`<div class="ctl">${c}</div>`)}</div>${d}`:ruter}
  const midt=`<section class="bib${px?' medp':''}">${hdr(skj?'Hidden games':'Your games',skj?'Time is still counted':antall||(A.length?`${fl(I.length,'game')} installed${gb>=1?`, ${ukjent?'at least ':''}${nf(gb)} GB on your PC`:''}`:''),ctl)}${plassFelt(I)}${inn}${hele||vegg?'':`<p class="bmg m">Is a game missing?<button class="bt" data-do="bmangler">Add a game</button><span class="bmh">${A.length?`<button class="bt" data-do="hyny">${ic('plus')}New shelf</button>`:''}</span></p>`}</section>`;
  return['Games',under,spillFaner(),topp+steamRad()+(px?`<div class="bpv"><div class="bpi">${midt}</div>${bpanel(px)}</div>`:midt)];
}
// Programmer du har brukt, som ikke er regnet som spill ennå.
function manglerSkjema(){
  const T=new Map;for(const k in store.days)for(const n in store.days[k].a)if(store.days[k].a[n]>=1&&(T.get(n)||'')<k)T.set(n,k);
  const L=[...T].filter(([n])=>has(store.apps,n)&&!['Spill',HIDE].includes(catOf(n))).sort((a,b)=>b[1].localeCompare(a[1])||a[0].localeCompare(b[0],'en'));
  $('dlg').innerHTML=`<form id="mgf"><h2>Add a game</h2><p class="m">Programs you have used that aren’t in Games yet</p>${L.length?`<div class="mgl" tabindex="0">${L.map(([n,k])=>`<label><input type="checkbox" value="${esc(n)}">${ico(n)}<span><b class="el">${esc(vis(n))}</b><span class="m">Used ${lav(near(-until(k)))}</span></span></label>`).join('')}</div>`:empty('Nothing to add yet. Start the game once, and it shows up here.')}<div class="end"><button type="button" class="bt" data-do="close">${L.length?'Cancel':'Close'}</button>${L.length?'<button class="bt bk" id="mgk" disabled>Add</button>':''}</div></form>`;
  const V=()=>[...$('mgf').querySelectorAll(':checked')].map(e=>e.value);$('mgf').onchange=()=>{const n=V().length;$('mgk').disabled=!n;$('mgk').textContent=n?`Add ${fl(n,'game')}`:'Add'};
  $('mgf').onsubmit=e=>{e.preventDefault();const N=V();if(!N.length)return;const før=N.map(n=>[n,store.apps[n]]);for(const n of N)store.apps[n]={...store.apps[n],c:'Spill',u:1};undone=()=>før.forEach(([n,a])=>store.apps[n]=a);save();$('dlg').close();draw();say(N.length>1?`${fl(N.length,'game')} added.`:`${vis(N[0])} is in Games.`,true)};
  $('dlg').showModal();
}
const BVDO={
  bform:k=>{bform=k;if(['vegg','aar'].includes(k))bpan='';try{localStorage.setItem('altmulig-bibform',k)}catch{}draw()},bmangler:manglerSkjema};
document.addEventListener('input',e=>{if(e.target.id!=='bsok'||e.isComposing)return;bsok=e.target.value;bfNr=0;bfHold();bfTegn()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&e.target.id==='bsok'&&bsok){e.preventDefault();bsok='';bfHold()}});
// Dra et spill: øverst fester det, over et annet spill slår dem sammen, og på menyen legger det en snarvei der.
const festet=x=>!!x&&festPlass(x)>=0;
// Hva som skjer der pekeren er. På et festet spill er venstre kant «legg foran» og resten «slå sammen».
function festHva(e){
  if(!festDrar)return null;const t=e.target.closest?.('#leggher,[data-festhit],[data-fest],[data-hylle],[data-felt]'),x=finnSpill(festDrar.slice(2));if(!t||!x)return null;const fe=e.target.closest('[data-felt]');if(fe)return bmNaer(e)?null:{t:fe,x,h:'felt',k:fe.dataset.felt,X:e.clientX,Y:e.clientY};const hy=t.closest('[data-hylle]')?.dataset.hylle;if(hy)return hyFor(x).some(h=>h.id===hy)?null:{t:t.closest('[data-hylle]'),x,h:'hylle',id:hy};if(t.id==='leggher')return{t,x,h:'meny'};if(t.dataset.festhit!==undefined)return{t,x,h:'fest'};
  const y=finnSpill(t.dataset.spill);if(!y||y.id===x.id)return null;const r=t.getBoundingClientRect();if(festet(y)&&(festet(x)||e.clientX<r.x+r.width*.3))return{t,x,y,h:'foran'};return{t,x,y,h:'slaa'};
}
const festRydd=k=>document.querySelectorAll('.over,.foran').forEach(o=>o!==k&&(o.classList.remove('over','foran'),o.removeAttribute('data-hint')));
document.addEventListener('dragstart',e=>{const k=e.target.closest?.('[data-fest]');if(!k)return;festDrar=drar='f:'+k.dataset.spill;tip.hidden=true;e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain','');
  setTimeout(()=>{if(!festDrar)return;$('view').classList.add('drarfest');bmFelt(k);const q=$('quick'),d=document.createElement('div');if(!q.querySelector('h6'))d.append(Object.assign(document.createElement('h6'),{textContent:'Games'}));const h=document.createElement('div');h.id='leggher';h.innerHTML=ic('plus')+'Add here';d.id='leggboks';d.append(h);q.append(d)},0)});
document.addEventListener('dragover',e=>{const v=festHva(e);festRydd(v?.t);if(!v)return;e.preventDefault();v.t.classList.toggle('foran',v.h==='foran');v.t.classList.toggle('over',v.h!=='foran');if(v.h==='slaa')v.t.dataset.hint=`Drop to merge, ${timerTekst(v.x.min+v.y.min)} in total`;else if(v.h==='hylle')v.t.dataset.hint=`Put it on ${hyller().find(h=>h.id===v.id)?.n||'the shelf'}`;else v.t.removeAttribute('data-hint')});
const festSlutt=()=>{if(!festDrar)return;festDrar=drar='';$('view').classList.remove('drarfest');$('leggboks')?.remove();document.querySelectorAll('.bmf').forEach(b=>b.remove());bmStart=null;festRydd()};
document.addEventListener('drop',e=>{const v=festHva(e);if(!v)return;e.preventDefault();festSlutt();if(venterPåFil())return;if(v.h==='meny')spillLenke(v.x);else if(v.h==='felt')bmSlipp(v);else if(v.h==='hylle')hyBytt(v.id,v.x,true);else if(v.h==='slaa')slaaSkjema(v.x,v.y);else fest(v.x,v.y?(store.festet||[])[festPlass(v.y)]:'')});
document.addEventListener('dragend',festSlutt);
