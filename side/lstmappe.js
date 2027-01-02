/* Music, Playlists: mapper for spillelistene (mu-mapper). Valgt av Mathias 2.1.2027. Settes inn etter lstmer.js av build.py. */
// Navnet på mappen ligger på lista selv, som l.m, så en mappe finnes så lenge det er en liste i den. Adressen er #musikk//folder/<navnet>.
const MPMAKS=40,MPSISTE=5;let mpAlleV=false;const mpRen=n=>String(n||'').replace(/\s+/g,' ').trim().slice(0,MPMAKS);
const mpAdr=n=>'#musikk//folder/'+encodeURIComponent(n),mpI=n=>(store.lister||[]).filter(l=>l.m===n),mpBrukt=l=>Math.max(l.at||0,l.hoert||0);
const mpHer=()=>{const m=page==='musikk'&&/^#musikk\/\/folder\/(.+)$/.exec(location.hash);if(!m)return'';try{const n=decodeURIComponent(m[1]);return(store.lister||[]).some(l=>l.m===n)?n:''}catch{return''}};
// Mappene, den du sist brukte en liste i først: [navnet, listene, den sist brukte først].
const mpAlle=()=>{const M=new Map;for(const l of[...(store.lister||[])].sort((a,b)=>mpBrukt(b)-mpBrukt(a)))if(l.m)M.has(l.m)?M.get(l.m).push(l):M.set(l.m,[l]);return[...M]};
// Mappen som en liste, til coveret og Play: sangene i alle listene, hver sang én gang.
const mpId=n=>'mp'+msTall(n),mpSom=(n,L)=>{const N=new Set,s=[];for(const l of L)for(const x of l.s){const k=lstNk(x);if(!N.has(k)&&N.add(k))s.push(x)}return{id:mpId(n),n,s,auto:true}};
const mpEn=id=>{if(!/^mp\d/.test(id||''))return null;const m=mpAlle().find(([n])=>mpId(n)===id);return m?mpSom(...m):null};
// Coveret har én sang fra hver liste, så du ser hva som er i den.
const mpBilde=(L,c='')=>{const F=L.slice(0,4).map(l=>l.s.find(x=>x[0])).filter(Boolean);return`<span class="mpst">${lstBilde({id:'',auto:true,s:F.length<4?L.flatMap(l=>l.s.filter(x=>x[0]).slice(0,4)):F},c)}</span>`};
const mpKort=([n,L])=>{const S=mpSom(n,L);return`<div data-l="${S.id}" data-mp="${esc(n)}"><a href="${mpAdr(n)}">${mpBilde(L)}<b class="el">${esc(n)}</b><span class="m">${fl(L.length,'playlist')}</span></a>${lstCov(S)}</div>`};
/* ---------- Forslaget ---------- */
// Like ord i navnene først, og så lik sjanger for resten. Vises én gang, til du har svart. Trenger seks lister uten mappe, og noe som blir minst to mapper.
const MPORD=/^(?:playlists?|lists?|songs?|music|my|the|and|for|with|from|new|best|all|liste[rn]?|sang(?:er)?|musikk|min|mine|nye|til|med|fra|beste)$/,MPMINST=6;
function mpForslag(){
  const A=(store.lister||[]).filter(l=>!l.m&&l.s.length);if(A.length<MPMINST||(store.lister||[]).some(l=>l.m))return[];const O=new Map(A.map(l=>[l,new Set(l.n.toLowerCase().split(/[^\p{L}]+/u).filter(o=>o.length>2&&!MPORD.test(o)))])),G=new Map;
  const ta=(igjen,finn,minst)=>{for(;G.size<8;){const M=new Map;for(const l of igjen)for(const o of finn(l))M.has(o)?M.get(o).push(l):M.set(o,[l]);const b=[...M].filter(([n,L])=>L.length>=minst&&!G.has(n)).sort((a,b)=>b[1].length-a[1].length||a[0].localeCompare(b[0]))[0];if(!b)return;G.set(...b);for(const l of b[1])igjen.delete(l)}},igjen=new Set(A);
  ta(igjen,l=>O.get(l),2);ta(igjen,l=>{const S=l.s.filter(x=>x[1]),M=new Map;for(const x of S)for(const g of sjFor(sjNokkel(x[1])).slice(0,1))M.set(g,(M.get(g)||0)+1);const t=rank(M)[0];return t&&t[1]>=S.length*.6?[t[0]]:[]},3);
  return G.size<2?[]:[...G].map(([n,L])=>[sjNavn(n),L]);
}
const mpSvart=()=>{try{return!!localStorage.getItem('altmulig-mappeforslag')}catch{return false}};
const mpOgNavn=N=>N.length<2?N.join(''):N.slice(0,-1).join(', ')+' and '+N.at(-1);
function mpLinje(){if(mpSvart()||!own||demo)return'';const F=mpForslag(),n=F.reduce((n,x)=>n+x[1].length,0);return F.length?`<section><div class="lvf mplf">${ic('folder')}<b>${fl(n,'playlist')} can go in folders: ${esc(mpOgNavn(F.length>4?[...F.slice(0,3).map(x=>x[0]),`${F.length-3} more`]:F.map(x=>x[0])))}</b><span><button class="bt" data-do="mpnei">No thanks</button><button class="bt bk" data-do="mpja">Make folders</button></span></div></section>`:''}
/* ---------- Siden ---------- */
function mpMapper(){const M=mpAlle();return M.length?`<section>${hdr('Folders','',`<button class="bt" data-do="mpny">${ic('plus')}New folder</button>`)}<div class="ara lstg mpg">${M.map(mpKort).join('')}</div></section>`:mpLinje()}
function mpSide(n){
  const L=[...mpI(n)].sort((a,b)=>mpBrukt(b)-mpBrukt(a)),S=mpSom(n,L),g=LSTS.id===S.id&&lstGaar(),x=S.s.find(x=>x[1]),f=x?artFarge(sjNokkel(x[1])):'var(--acc)';lfAlle=L;lstForhand([...L.filter(l=>l.s.length).map(l=>({t:l.s[0][0],a:l.s[0][1],al:l.s[0][2]}))]);
  const kn=`<div class="albk lstkn" data-l="${S.id}">${S.s.length&&lstKan()?`<button class="bt bk mutpl lstsp" data-do="${g?'lstpause':'lstspill'}">${g&&(LSTS.s!=='spiller'||MUS?.s!=='pause')?ic('pause')+'Pause':ic('play')+'Play all'}</button>`:''}<button class="bt" data-do="mpvelg">${ic('plus')}Add playlists</button><button class="bt ikon" data-do="mpmer" aria-label="More" title="More" aria-haspopup="menu">${ic('ellipsis')}</button></div>`;
  return[esc(n),'','',muTopp(f,mpBilde(L,'stor'),'Folder',n,`${fl(L.length,'playlist')}, ${esc(lstUnder(S))}`,'','lsth',kn)+`<section>${lfForm==='liste'?`<ol class="mql lfl">${L.map(lfRad).join('')}</ol>`:`<div class="ara lstg lfl">${L.map(lstKort).join('')}</div>`}</section>`];
}
/* ---------- Flytte ---------- */
// Legger listene i en mappe, eller ut av den når n er tom. Undo setter hver av dem tilbake der den var.
function mpSett(L,n,tekst){
  L=L.filter(l=>(l.m||'')!==n);if(!L.length||venterPåFil())return;const før=L.map(l=>[l.id,l.m||'']),sett=(l,m)=>{if(m)l.m=m;else delete l.m};for(const l of L)sett(l,n);
  const her=location.hash;undone=()=>{for(const[id,m]of før){const q=store.lister?.find(q=>q.id===id);if(q)sett(q,m)}};save();if(/^#musikk\/\/folder\//.test(her)&&!mpHer()){muFane='mulister';location.hash='musikk'}draw();say(tekst,true);
}
const mpInn=(L,n)=>mpSett(L,n,L.length===1?`${L[0].n} is in ${n}.`:`${fl(L.length,'playlist')} are in ${n}.`);
// Ny mappe, flere lister inn i den som er åpen, eller nytt navn. En ny mappe må ha minst én liste.
function mpVindu(n='',valgt=[]){
  if(venterPåFil())return;const V=new Set(valgt.map(l=>l.id)),L=lstRekke().filter(l=>l.m!==n||!n);
  skjema(n?`Add to ${esc(n)}`:'New folder',`${n?'':`<label><input class="in" id="mpn" maxlength="${MPMAKS}" autocomplete="off" placeholder="Name" aria-label="Name" required></label>`}<div class="mpv">${L.map(l=>`<button type="button" class="mpvr" data-mpv="${l.id}" aria-pressed="${V.has(l.id)}">${lstBilde(l)}<span><b class="el">${esc(l.n)}</b><small class="el">${esc(l.m?'In '+l.m:lstUnder(l))}</small></span><i>${ic('check')}</i></button>`).join('')||'<p class="m">All your playlists are in this folder.</p>'}</div>`,n?'Add':'Create',()=>{const m=n||mpRen($('mpn').value),S=(store.lister||[]).filter(l=>V.has(l.id));if(!m||!S.length)return;$('dlg').close();mpInn(S,m)});
  const k=$('dlg').querySelector('.end .bk'),se=()=>{k.disabled=!V.size};se();settAlbum();$('dlg').querySelector('.mpv').onclick=e=>{const b=e.target.closest('[data-mpv]');if(!b)return;const i=b.dataset.mpv;V.has(i)?V.delete(i):V.add(i);b.setAttribute('aria-pressed',V.has(i));se()};
}
function mpNavn(n){
  if(venterPåFil())return;skjema('Rename folder',`<label><input class="in" id="mpn" maxlength="${MPMAKS}" autocomplete="off" aria-label="Name" required value="${esc(n)}"></label>`,'Save',()=>{const m=mpRen($('mpn').value);if(!m)return;$('dlg').close();if(m===n)return;const I=mpI(n).map(l=>l.id),sett=v=>{for(const l of store.lister||[])if(I.includes(l.id))l.m=v},her=mpHer()===n;sett(m);undone=()=>{sett(n);if(mpHer()===''&&location.hash===mpAdr(m))history.replaceState(history.state,'',mpAdr(n))};if(her)history.replaceState(history.state,'',mpAdr(m));save();draw();say(`The folder is now ${m}.`,true)});$('mpn').select();
}
// Valgene for én liste, i menyen til lista og ved høyreklikk.
function mpPunkter(l,x,y){
  if(!l)return[];const M=mpAlle().map(x=>x[0]).filter(n=>n!==l.m);return[['folder',l.m?'Move to another folder':'Move to a folder',()=>{if(!M.length)return mpVindu('',[l]);setTimeout(()=>meny([...M.map(n=>['folder',n,()=>mpInn([l],n)]),null,['plus','New folder',()=>mpVindu('',[l])]],x,y))}],...(l.m?[['x',`Take out of ${l.m}`,()=>mpSett([l],'',`${l.n} is out of ${l.m}.`)]]:[])];
}
/* ---------- Dra en liste til en mappe ---------- */
// MPD er det du drar: {l: lista, x, y: der du tok tak, e: kortet som følger musa, til: mappen du er over}.
let MPD=null,mpKlikk=false;
function mpOver(d){const til=document.elementFromPoint(d.px,d.py)?.closest?.('.mpg [data-mp]')||null;if(til!==d.til){d.til?.classList.remove('mpo');til?.classList.add('mpo');d.til=til}}
// Ligger mappene utenfor skjermen, ruller siden mens du holder lista øverst eller nederst.
function mpRull(){const d=MPD;if(!d?.e)return;const r=faRuller(),b=r===document.scrollingElement?{top:0,bottom:innerHeight}:r.getBoundingClientRect(),v=d.py<b.top+70?-10:d.py>b.bottom-70?10:0;if(v){r.scrollTop+=v;mpOver(d)}requestAnimationFrame(mpRull)}
function mpSlutt(){const d=MPD;MPD=null;d?.e?.remove();d?.til?.classList.remove('mpo');document.body.classList.remove('lmydra');return d}
document.addEventListener('pointerdown',e=>{
  mpKlikk=false;if(e.button||e.pointerType==='touch'||page!=='musikk'||e.target.closest?.('button,input'))return;const k=e.target.closest?.('.lfl [data-l]'),l=k&&(store.lister||[]).find(l=>l.id===k.dataset.l);if(l&&document.querySelector('.mpg [data-mp]'))MPD={l,x:e.clientX,y:e.clientY,e:null,til:null};
});
document.addEventListener('dragstart',e=>{if(MPD)e.preventDefault()});
document.addEventListener('pointermove',e=>{
  const d=MPD;if(!d)return;if(!d.e){if(Math.hypot(e.clientX-d.x,e.clientY-d.y)<8)return;const s=document.createElement('div');s.className='lmyk';s.innerHTML=`${lstBilde(d.l)}<b class="el">${esc(d.l.n)}</b>`;document.body.append(s);d.e=s;document.body.classList.add('lmydra');getSelection()?.removeAllRanges();settAlbum()}
  d.px=e.clientX;d.py=e.clientY;d.e.style.transform=`translate(${d.px+12}px,${d.py+10}px)`;mpOver(d);if(!d.r){d.r=true;requestAnimationFrame(mpRull)}
});
document.addEventListener('pointerup',()=>{const d=mpSlutt();if(!d?.e)return;mpKlikk=true;setTimeout(()=>{mpKlikk=false});const n=d.til?.dataset.mp,l=(store.lister||[]).find(l=>l.id===d.l.id);if(n&&l)mpInn([l],n)});
document.addEventListener('pointercancel',mpSlutt);addEventListener('blur',mpSlutt);
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&MPD?.e){e.preventDefault();e.stopImmediatePropagation();mpSlutt();mpKlikk=true}},true);
document.addEventListener('click',e=>{if(mpKlikk){mpKlikk=false;e.preventDefault();e.stopImmediatePropagation()}},true);
const MPDO={mpny:()=>mpVindu(),mpvelg:()=>{const n=mpHer();if(n)mpVindu(n)},mpnei:()=>{osHusk('mappeforslag','1');draw()},mpalle:()=>{mpAlleV=true;lfNytt()},
  mpja:()=>{const F=mpForslag();if(!F.length||venterPåFil())return;const I=F.flatMap(([n,L])=>L.map(l=>[l.id,n])),n=I.length,sett=v=>{const M=new Map(I);for(const l of store.lister||[])if(M.has(l.id)){if(v)l.m=M.get(l.id);else if(l.m===M.get(l.id))delete l.m}};osHusk('mappeforslag','1');sett(true);undone=()=>sett(false);save();draw();say(`${fl(n,'playlist')} are in ${fl(F.length,'folder')}.`,true)},
  mpmer:()=>{const n=mpHer(),r=trykket.getBoundingClientRect();if(n)meny([['pencil','Rename',()=>mpNavn(n)],['x','Remove the folder',()=>mpSett(mpI(n),'',`${n} is gone. The playlists are still here.`)]],r.left,r.bottom+6)}};
