/* Shortcuts: gruppene, velgeren øverst, framgangen når en gruppe åpner, og det som lagres om hver gruppe. Settes inn foran app.js av build.py. */
// store.grp={gruppe: {ord: ordet i søket, orden: 'mest' | 'min' | 'az'}}. Uten orden er det «mest». Disse er innstillinger, og blir stående når målingene slettes.
const grp=g=>has(store.grp||{},g)&&store.grp[g]||{},grpNavn=()=>[...new Set(store.links.map(l=>l.g).filter(Boolean))],
  // Gruppen som alt heter det du skrev, også med andre store bokstaver. Et navn av bare tegn har ingen bokstaver å ligne på.
  grpLik=g=>grpNavn().find(x=>navnEkte(x)===g)??(likt(g)?grpNavn().find(x=>likt(navnEkte(x))===likt(g)):undefined),erSide=l=>/^side:/.test(l.u);
// Sidene i MAYA som kan ligge blant snarveiene, som u:'side:okter'.
const SNSIDER=()=>[...PAGES.filter(p=>!['snarveier','innstillinger'].includes(p[0])),['uka','Your week','calendar'],['snart','Coming up','flag'],['jakten','Your hunt','layers']],lenkeIko=l=>{const s=erSide(l)&&SNSIDER().find(p=>p[0]===l.u.slice(5));return s?`<span class="app sid">${ic(s[2])}</span>`:/^spill:/.test(l.u)?spillIko(medNavn(l.u.slice(6))):ico(snProg(l))};
/* ---------- Rekkefølgen ---------- */
// «Most used» regnes ut når siden åpnes, og står stille mens den er framme.
let snRang=new Map,avhakt=new Set,snMeny='',limInn=null;const nySnRang=()=>{snRang=new Map(store.links.map(l=>[l.id,has(store.apps,snProg(l))?span(29,0,'a:'+snProg(l)):0]))};
const iGruppe=g=>{const L=store.links.filter(l=>l.g===g),o=grp(g).orden||'mest';return o==='min'?L:o==='az'?[...L].sort((a,b)=>a.n.localeCompare(b.n,'en')):[...L].sort((a,b)=>(snRang.get(b.id)||0)-(snRang.get(a.id)||0))};
// Det Open all åpner. Sidene i MAYA og spillene er ikke med. Et spill startes bare med Play.
const aapnes=g=>store.links.filter(l=>l.g===g&&!erSide(l)&&!/^spill:/.test(l.u));
/* ---------- Å åpne en gruppe ---------- */
// aapner er {g, L, i, t: da siste ble startet, borte: navnene som ikke finnes}. Tallet i knappen er de som er framme.
let aapner=null,aapT=0;
const erBorte=l=>/^app:/.test(l.u)&&start.length>0&&!snStart(l),kanSes=l=>/^app:/.test(l.u)&&!!filnavn(snProg(l));
function openAll(g,L=aapnes(g)){
  if(aapner)return;const N=L.filter(l=>!erApen(l));if(!N.length)return say(L.length?`${L.length>1?`All ${L.length} are`:`${L[0].n} is`} already open.`:'There is nothing to open in this group.');
  kveldStart(N.filter(l=>!erSide(l)));aapner={g,L:N,i:0,t:0,borte:[],n:N.length};aapSteg();
}
const aapFerdig=()=>aapner.L.slice(0,aapner.i).filter(l=>aapner.borte.includes(l.n)||!kanSes(l)||demo||erApen(l)).length;
function aapSteg(){
  clearTimeout(aapT);const a=aapner;if(!a)return;
  if(a.i<a.L.length){const l=a.L[a.i++];a.t=Date.now();if(erBorte(l))a.borte.push(l.n);else launch(l,true);aapVis();aapT=setTimeout(aapSteg,500);return}
  if(aapFerdig()<a.L.length&&Date.now()-a.t<15e3){aapVis();aapT=setTimeout(aapSteg,500);return}
  const sene=a.L.filter(l=>!a.borte.includes(l.n)&&kanSes(l)&&!demo&&!erApen(l)).map(l=>l.n);aapner=null;aapVis(a.g);
  if(a.borte.length)say(`${ramse(a.borte)} ${a.borte.length>1?'aren’t':'isn’t'} on this PC any more.${a.borte.length<a.L.length?' The rest opened.':''}`);else if(sene.length)say(`${ramse(sene)} ${sene.length>1?'haven’t':'hasn’t'} shown a window yet.`);else if(demo)say(`In the app on your PC, ${fl(a.L.length,'shortcut')} would open now.`);
}
// Bare knappen tegnes om, så siden ikke hopper mens programmene åpner.
function aapVis(g=aapner?.g){for(const e of document.querySelectorAll('.gaa'))if(e.dataset.g===g){const ny=document.createElement('template');ny.innerHTML=aapKnapp(g);const f=e.contains(document.activeElement)&&document.activeElement.dataset.do;e.replaceWith(ny.content);if(f)[...document.querySelectorAll('.gaa')].find(x=>x.dataset.g===g)?.querySelector(`[data-do=${f}]`)?.focus()}}
function aapKnapp(g){
  const L=aapnes(g),V=L.filter(l=>!avhakt.has(l.id)),a=aapner?.g===g&&aapner,f=a?aapFerdig():0,k=snMeny===g;
  return`<span class="gaa kalw" data-g="${esc(g)}">${L.length<2&&!a?'':`<button class="bt ga1 ${a?'gaar':''}" data-do="group" data-id="${esc(g)}" ${V.length?'':'disabled'} ${a?`style="--p:${f/a.L.length*100}%" aria-busy="true"`:''}>${a?`<span role="status">Opening ${Math.min(a.L.length,f+1)} of ${a.L.length}</span>`:ic('play')+(V.length<L.length?`Open ${V.length} of ${L.length}`:`Open all ${L.length}`)}</button>`}<button class="bt ga2" data-do="grmeny" data-id="${esc(g)}" aria-expanded="${k}" aria-label="More for ${esc(navnEkte(g))}">${ic('chevron-down')}</button>${k?`<div class="kal meny" role="group" aria-label="${esc(navnEkte(g))}">${L.length>1?L.map(l=>`<button role="checkbox" aria-checked="${!avhakt.has(l.id)}" data-do="grhak" data-id="${l.id}"><i class="ghk">${avhakt.has(l.id)?'':ic('check')}</i>${esc(l.n)}</button>`).join('')+'<hr>':''}<button data-do="grendre" data-id="${esc(g)}">${ic('pencil')}Edit group</button></div>`:''}</span>`;
}
/* ---------- Velgeren øverst ---------- */
// Gruppen med flest programmer åpne er valgt. Er ingen åpne, er ingen valgt.
function valgtGruppe(){let b='',m=0;for(const g of grpNavn()){const n=aapnes(g).filter(erApen).length;if(n>m){m=n;b=g}}return b}
const grFarge=g=>g===night()?'gr':/^ai$/i.test(g)?'li':g?'bl':'ga',grSort=(a,b)=>(b===night())-(a===night())||!a-!b||a.localeCompare(b,'en');
function grVelger(){const G=grpNavn().sort(grSort);if(G.length<2)return'';const v=valgtGruppe();return G.length>4?sel('grbytt',v,[...(v?[]:[['','Switch to',1]]),...G.map(g=>[g,navnEkte(g)])],'Switch to a group'):`<div class="ss grv" role="group" aria-label="Switch to a group">${G.map(g=>`<button data-do="grbytt" data-id="${esc(g)}" aria-pressed="${g===v}"><i style="--g:var(--${grFarge(g)})"></i>${esc(navnEkte(g))}</button>`).join('')}</div>`}
// Et bytte ber programmene i de andre gruppene om å lukke seg, og åpner den nye. Bare programmer som ikke har noe ulagret eller noe på gang, bes om det. Alt annet blir stående.
const TRYGT=/^(discord\w*|slack|ms-teams|teams|telegram|whatsapp(\.root)?|signal|messenger|skype|element|spotify|deezer|tidal\w*|itunes|applemusic|amazon music|vlc|notion|notion calendar|obsidian|todoist|trello|calculatorapp|weather)$/i;
async function byttTil(g){
  if(aapner||!grpNavn().includes(g))return;const ny=aapnes(g),behold=new Set(ny.map(vinduTil).filter(Boolean)),L=store.links.filter(l=>l.g&&l.g!==g&&!erSide(l)&&erApen(l)&&!behold.has(vinduTil(l))),sett=new Set,lukket=[],står=[];
  if(demo)return say(`In the app on your PC, ${navnEkte(g)} would open, and the other groups would close.`);
  for(const l of L){const n=vinduTil(l);if(sett.has(n))continue;sett.add(n);if(!kanLukkes(n)||!TRYGT.test(n)){står.push(l.n);continue}try{await desk.fs.writeFile('lukk:',n);lukket.push(l.n)}catch{står.push(l.n)}}
  if(ny.some(l=>!erApen(l)))openAll(g);const t=[lukket.length&&`Asked ${lukket.length>3?lukket.length+' programs':ramse(lukket)} to close.`,står.length&&`${ramse(står)} ${står.length>1?'are':'is'} still open.`].filter(Boolean).join(' ');if(t)say(t);
}
/* ---------- Åpne programmer som kan bli en gruppe ---------- */
// Kortet vises når minst tre programmer er åpne og de ikke alt er en gruppe. Krysset tar det bort for de programmene.
const adresseTil=n=>{const a=finn(n);return a?'app:'+a.id:has(store.apps,n)&&okUrl(store.apps[n].p||'')?store.apps[n].p:''};
function naaGruppe(){const N=apneProg().filter(n=>catOf(n)!=='Spill'&&adresseTil(n)).sort(),k=N.map(likt).join();if(N.length<3||(store.naaNei||[]).includes(k)||grpNavn().some(g=>{const S=new Set(aapnes(g).map(l=>likt(snProg(l))));return N.every(n=>S.has(likt(n)))}))return null;return{N,k}}
const naaKort=()=>{const x=naaGruppe();if(!x)return'';return`<div class="gnaa"><div class="ik">${x.N.slice(0,5).map(n=>ico(n)).join('')}</div><div><b>${x.N.length} programs are open</b><p class="m el">${ramse(x.N.length>5?[...x.N.slice(0,4).map(n=>esc(vis(n))),`${x.N.length-4} more`]:x.N.map(n=>esc(vis(n))))}</p></div><button class="bt" data-do="naany">Save as a group</button><button class="lx" data-do="naanei" aria-label="Hide this">✕</button></div>`};
/* ---------- Spillene i en gruppe ---------- */
// Et spill får sin egen flis med det store bildet og Play. Open all rører det ikke.
const gspRad=L=>{const S=L.filter(l=>/^spill:/.test(l.u));return S.length?`<div class="gspl">${S.map(l=>{const x=medNavn(l.u.slice(6)),t=x.m?mins(0,'a:'+x.m):0;VIST.set(x.id,x);return`<div class="gsp" draggable="true" data-sn="${l.id}"><a href="${sideAdr(sideFor(x))}" draggable="false">${spillPynt(x)}<span><b class="el">${esc(vis(x.n))}</b><small class="m">${t>=1?dur(t)+' today':spillDag(x)}</small></span></a>${spillKnapp(x)}</div>`}).join('')}</div>`:''};
/* ---------- Siden ---------- */
function grupper(){
  const q=night(),G=[...new Set(store.links.map(l=>l.g))].sort(grSort),stor=g=>g===q||store.links.filter(l=>l.g===g).length>2,smaa=G.filter(g=>!stor(g)),alene=smaa.length%2?smaa.at(-1):null; // et lite kort uten nabo får hele bredden
  return naaKort()+`<div class="gg">${G.map(g=>{const L=iGruppe(g),w=stor(g)||g===alene,k=w?Math.max(4,Math.min(6,L.length+1)):Math.min(3,L.length+1),M=g?medFor(g).map(m=>medNavn(m)).filter(x=>x.m||x.k.length).map(x=>esc(visX(x))):[],tid=add([...new Set(L.map(snProg))].map(snIdag));
    return`<div class="gc ${w?'w':''}" data-g="${esc(g)}" style="--g:var(--${grFarge(g)})">${hdr(esc(navnEkte(g)||'No group'),M.length?`Opens with ${ramse(M.length>3?[...M.slice(0,2),`${M.length-2} more`]:M)}`:tid>=1?dur(tid)+' today':'',g?aapKnapp(g):'')}
    ${gspRad(L)}<div class="gi" style="--k:${k}">${L.filter(l=>!/^spill:/.test(l.u)).map(l=>{const t=snIdag(snProg(l)),å=erApen(l);const kn=`<button draggable="true" data-do="open" data-id="${l.id}" data-sn="${l.id}"><span class="ap">${lenkeIko(l)}${å?'<u role="img" aria-label="Open now"></u>':''}</span><b class="el">${esc(l.n)}</b>${t>=1&&!erSide(l)?`<small class="m">${dur(t)}</small>`:''}</button>`;return snAi(l)?`<div class="snac">${kn}${snAiKnapp(l)}</div>`:kn}).join('')}${limInn?.g===g?`<div class="pn lim"><kbd>Ctrl + V</kbd><b class="el">${esc(limInn.n)}</b><button class="bt bk" data-do="limja">Add</button></div>`:`<button class="pn" data-do="newlink" data-id="${esc(g)}" data-tip="Or press Ctrl + V to paste an address"><u>${ic('plus')}</u>Add</button>`}</div></div>`}).join('')}</div>`;
}
const snIdag=n=>has(store.apps,n)?mins(0,'a:'+n):0;
/* ---------- Edit group ---------- */
let gred=null; // {g, M: spillene, o: rekkefølgen}
function grEndre(g){snMeny='';gred={g,M:[...medFor(g)],o:grp(g).orden||'mest'};draw();
  $('dlg').innerHTML=`<form id="gef"><h2>Edit group</h2><label>Name<input class="in" id="gen" maxlength="30" required value="${esc(navnEkte(g))}"></label><label>Word in search<input class="in" id="geo" maxlength="30" value="${esc(grp(g).ord||'')}" placeholder="For example gg"></label><p class="m s" id="geh"></p><h3>Open together with these games</h3><div class="gem"></div><h3>Order</h3><div class="ss" role="group" aria-label="Order">${[['mest','Most used'],['min','My order'],['az','A to Z']].map(([k,t])=>`<button type="button" data-do="geord" data-id="${k}">${t}</button>`).join('')}</div><p id="gee" class="fm" role="alert" hidden></p>${kryss.replace('<button','<button type="button"')}<div class="end"><button type="button" class="bt" data-do="close">Cancel</button><button class="bt bk">Save</button></div></form>`;grSkjema();$('geo').oninput=grHint;if(!$('dlg').open)$('dlg').showModal();$('gef').onsubmit=grLagre;
}
const grHint=()=>{const o=$('geo').value.trim();$('geh').textContent=o?`Type ${o} in search and press Enter to open all ${aapnes(gred.g).length}.`:'A word of your own that opens this group from search.'};
function grSkjema(){
  const V=synlige().filter(x=>x.s==='ok'&&!gred.M.some(m=>navnene(x).includes(m))).sort(BIBSORT.sist);document.querySelector('#gef .gem').innerHTML=gred.M.map(m=>[m,medNavn(m)]).filter(([,x])=>x.m||x.k.length).map(([m,x])=>`<button type="button" class="bt" data-do="gemut" data-id="${esc(m)}" aria-label="Don’t open with ${esc(visX(x))}">${spillIko(x)}<span class="el">${esc(visX(x))}</span>✕</button>`).join('')+(V.length?sel('geny','',[['','Add a game',1],...V.map(x=>[x.id,x.n])],'Add a game','plus'):'');
  document.querySelectorAll('[data-do=geord]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.id===gred.o));grHint();
}
function grLagre(e){
  e.preventDefault();const g=gred.g,n=$('gen').value.trim(),o=$('geo').value.trim(),feil=t=>{$('gee').textContent=t;$('gee').hidden=false},A=grpNavn().filter(x=>x!==g),opptatt=o&&A.find(x=>likt(grp(x).ord||'')===likt(o)||likt(navnEkte(x))===likt(o));
  if(!n)return feil('The group needs a name.');if(A.some(x=>likt(navnEkte(x))===likt(n)))return feil('You already have a group with that name.');if(o&&!likt(o))return feil('Use letters or numbers in the word.');if(opptatt)return feil(`${navnEkte(opptatt)} already uses that word.`);
  const til=n===navnEkte(g)?g:n,gml={l:store.links,p:store.grp,m:store.medspill};store.links=store.links.map(l=>l.g===g?{...l,g:til}:l);const P={...store.grp},M={...store.medspill};delete P[g];delete M[g];P[til]={...(o?{ord:o}:{}),orden:gred.o};if(gred.M.length||til in(gml.m||{}))M[til]=gred.M;store.grp=P;store.medspill=M;
  $('dlg').close();undone=()=>{store.links=gml.l;store.grp=gml.p;store.medspill=gml.m};save();draw();say(`Saved ${navnEkte(til)}.`,true);
}
/* ---------- Høyreklikk på en snarvei ---------- */
function snValg(id){const l=store.links.find(l=>l.id===id);if(!l)return null;if(/^spill:/.test(l.u)){const x=medNavn(l.u.slice(6));return[...menyDelt(menyValg(x),x),null,['folder','Move to group',()=>snFlytt(l)],['trash',l.g?'Remove from group':'Remove from Shortcuts',()=>DO.dellink(id)]]}return[...(snAi(l)?[['terminal','Open Claude Code in…',()=>snAiMeny(smSist.left,smSist.top)],null]:[]),['pencil','Rename',()=>snFelt(l,'n')],...(erSide(l)?[]:[['link','Change address',()=>snFelt(l,'u')]]),['folder','Move to group',()=>snFlytt(l)],['trash','Remove',()=>DO.dellink(id)]]}
const snEndre=(l,ny,t)=>{const før=store.links;store.links=før.map(x=>x.id===l.id?{...x,...ny}:x);undone=()=>store.links=før;save();draw();say(t,true)};
function snFelt(l,k){
  const app=/^app:/.test(l.u);$('dlg').innerHTML=`<form id="lf"><h2>${k==='n'?'Rename':'Change address'}</h2><label>${k==='n'?'Name':'Program, web address or folder'}<input class="in" id="lu" ${k==='n'?'maxlength="40"':'list="sa"'} required value="${esc(k==='n'?l.n:app?start.find(a=>a.id===l.u.slice(4))?.n||'':l.u)}">${k==='u'?`<datalist id="sa">${start.map(a=>`<option value="${esc(a.n)}">`).join('')}</datalist>`:''}</label><p id="le" class="fm" role="alert" hidden></p><div class="end"><button type="button" class="bt" data-do="close">Cancel</button><button class="bt bk">Save</button></div></form>`;$('dlg').showModal();$('lu').select();
  $('lf').onsubmit=e=>{e.preventDefault();const v=$('lu').value.trim();if(!v)return;if(k==='n'){$('dlg').close();return snEndre(l,{n:v,p:snProg(l)},`Renamed to ${v}.`)}const a=adresse(v);if(!a){$('le').hidden=false;$('le').textContent=UGYLDIG;return}$('dlg').close();snEndre(l,{u:a.u,p:undefined},`${l.n} has a new address.`)};
}
function snFlytt(l){
  $('dlg').innerHTML=`<form id="lf"><h2>Move ${esc(l.n)}</h2><div class="gfl">${[...grpNavn().sort(grSort),''].filter(g=>g!==l.g).map(g=>`<button type="button" class="bt" data-do="snflytt" data-id="${esc(l.id+'\n'+g)}">${esc(navnEkte(g)||'No group')}</button>`).join('')}</div><label>New group<input class="in" id="lg" maxlength="30"></label><div class="end"><button type="button" class="bt" data-do="close">Cancel</button><button class="bt bk">Move</button></div></form>`;$('dlg').showModal();
  $('lf').onsubmit=e=>{e.preventDefault();const g=$('lg').value.trim();if(g)DO.snflytt(l.id+'\n'+(grpLik(g)??g))};
}
/* ---------- Dra, og lim inn ---------- */
let snDrar='';
document.addEventListener('dragstart',e=>{const k=e.target.closest?.('[data-sn]');if(!k)return;if(venterPåFil())return e.preventDefault();snDrar=k.dataset.sn;drar='sn';tip.hidden=true;e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain','');k.classList.add('drar')});
document.addEventListener('dragover',e=>{if(snDrar&&e.target.closest?.('.gc')){e.preventDefault();document.querySelectorAll('.gc .mål').forEach(x=>x.classList.remove('mål'));e.target.closest('[data-sn]')?.classList.add('mål')}});
document.addEventListener('drop',e=>{const c=snDrar&&e.target.closest?.('.gc');if(!c)return;e.preventDefault();const k=e.target.closest('[data-sn]'),id=snDrar;snDrar='';drar='';flyttSnarvei(id,c.dataset.g,k?.dataset.sn)});
document.addEventListener('dragend',()=>{if(!snDrar)return;snDrar='';drar='';draw()});
// Å dra en snarvei bytter gruppen til «My order», med rekkefølgen den hadde på skjermen.
function flyttSnarvei(id,g,mål){
  if(id===mål)return draw();const l=store.links.find(l=>l.id===id);if(!l)return;const før={l:store.links,p:store.grp},V=iGruppe(g).filter(x=>x.id!==id),gml=iGruppe(g).findIndex(x=>x.id===id),j=mål?V.findIndex(x=>x.id===mål)+(gml>=0&&gml<=V.findIndex(x=>x.id===mål)?1:0):V.length;
  if(l.g===g&&!mål)return draw();V.splice(j<0?V.length:j,0,{...l,g});const andre=store.links.filter(x=>x.id!==id&&x.g!==g),P=l.g!==g&&store.links.some(x=>x.g===g)&&grp(g).orden!=='min';store.links=[...andre,...V];if(!P||mål)store.grp={...store.grp,[g]:{...grp(g),orden:'min'}};
  undone=()=>{store.links=før.l;store.grp=før.p};save();draw();say(l.g===g?`${navnEkte(g)||'No group'} is in your own order now.`:`Moved ${l.n} to ${navnEkte(g)||'No group'}.`,true);
}
// Utklippstavlen leses bare når du trykker Ctrl + V her, og innholdet vises ikke før vi vet at det er en adresse.
let snPek='';document.addEventListener('pointermove',e=>{if(page==='snarveier')snPek=e.target.closest?.('.gc')?.dataset.g??''});
document.addEventListener('paste',e=>{if(page!=='snarveier'||$('dlg').open||e.target.matches?.('input,textarea'))return;const t=(e.clipboardData?.getData('text/plain')||'').trim(),a=t&&!/\s*\n/.test(t)&&t.length<2000?adresse(t,true):null;if(!a){limInn=null;draw();return say('That isn’t a web address or a folder.')}limInn={...a,g:store.links.some(l=>l.g===snPek)?snPek:store.links.some(l=>!l.g)?'':night()??store.links[0]?.g??''};if(!store.links.length)return DO.limja();draw();document.querySelector('.lim .bt')?.focus()});
document.addEventListener('keydown',e=>{if(e.key!=='Escape')return;if(limInn){limInn=null;draw()}else if(snMeny){const g=snMeny;snMeny='';draw();[...document.querySelectorAll('[data-do=grmeny]')].find(b=>b.dataset.id===g)?.focus()}});
document.addEventListener('click',e=>{if(snMeny&&e.target.isConnected&&!e.target.closest?.('.gaa')){snMeny='';draw()}});
document.addEventListener('change',e=>{if(e.target.id==='grbytt'&&e.target.value)byttTil(e.target.value);if(e.target.id==='geny'&&e.target.value){const x=finnSpill(e.target.value);if(x)gred.M.push(fastNavn(x));grSkjema()}});
addEventListener('hashchange',()=>{avhakt=new Set;snMeny='';limInn=null;nySnRang()});
const GRDO={group:g=>openAll(g,aapnes(g).filter(l=>!avhakt.has(l.id))),grmeny:g=>{snMeny=snMeny===g?'':g;draw();if(snMeny)document.querySelector('.gaa .meny button')?.focus()},grhak:id=>{avhakt.has(id)?avhakt.delete(id):avhakt.add(id);draw();[...document.querySelectorAll('[data-do=grhak]')].find(b=>b.dataset.id===id)?.focus()},grbytt:byttTil,grendre:grEndre,
  geord:k=>{gred.o=k;grSkjema()},gemut:m=>{const N=navnene(medNavn(m));gred.M=gred.M.filter(x=>x!==m&&!N.includes(x));grSkjema()},
  snflytt:v=>{const[id,g]=v.split('\n'),l=store.links.find(l=>l.id===id);$('dlg').close();if(l)snEndre(l,{g},`Moved ${l.n} to ${navnEkte(g)||'No group'}.`)},
  limja:()=>{const a=limInn;limInn=null;if(!a)return;const l={id:uid(),n:a.n,u:a.u,g:a.g||''};store.links.push(l);undone=()=>store.links=store.links.filter(x=>x.id!==l.id);save();draw();say(`Added ${a.n}.`,true)},
  nyside:v=>{const[s,g]=v.split('\n'),p=SNSIDER().find(p=>p[0]===s);if(!p)return;const l={id:uid(),n:p[1],u:'side:'+s,g};store.links.push(l);undone=()=>store.links=store.links.filter(x=>x.id!==l.id);$('dlg').close();save();draw();say(`Added ${p[1]}.`,true)},
  naanei:()=>{const x=naaGruppe();if(!x)return;store.naaNei=[...(store.naaNei||[]).slice(-19),x.k];save();draw()},
  naany:()=>{const x=naaGruppe();if(!x)return;$('dlg').innerHTML=`<form id="lf"><h2>Save as a group</h2><p class="m">${ramse(x.N.map(n=>esc(vis(n))))}</p><label>Name<input class="in" id="lg" maxlength="30" required placeholder="For example Work"></label><p id="le" class="fm" role="alert" hidden></p><div class="end"><button type="button" class="bt" data-do="close">Cancel</button><button class="bt bk">Save</button></div></form>`;$('dlg').showModal();
    $('lf').onsubmit=e=>{e.preventDefault();const g=$('lg').value.trim();if(!g)return;if(grpLik(g)!==undefined){$('le').hidden=false;$('le').textContent='You already have a group with that name.';return}const før=store.links;store.links=[...før,...x.N.map(n=>({id:uid(),n,u:adresseTil(n),g}))];undone=()=>store.links=før;$('dlg').close();save();draw();say(`Saved ${g}.`,true)}}};
