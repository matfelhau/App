/* De fire menyene (List, Tiles, Icons og On top), boksen som kommer når du peker på et ikon, og menyen i et smalt vindu. Settes inn foran start.js av build.py. */
const MFORMER={liste:['Two columns','Five parts, and their pages next to them'],fliser:['Tiles','Bigger, with colours'],ikoner:['Icons','More room, point to look in'],topp:['On top','No menu on the left']};
const FFARGE={oversikt:'#3478f6',spill:'light-dark(#2fae66,#63d394)','pc-tid':'#e8912d',ytelse:'light-dark(#3478f6,#6b9dff)',musikk:'light-dark(#00a888,#33c7ab)',ai:'light-dark(#6a4ce2,#a996f5)',okter:'light-dark(#8059e0,#a98bf5)',spending:'light-dark(#3478f6,#6b9dff)',wishlist:'#d9549b',events:'#3478f6',gacha:'light-dark(#d6a017,#e6b93a)',samlekort:'#d9549b',snarveier:'light-dark(#d6a017,#e6b93a)',challenges:'#e8722d'};
// Blir vinduet smalt, byttes formen av seg selv. Valget ditt blir stående, og kommer tilbake når det er plass.
const mittValg=()=>typeof store.meny==='string'&&has(MFORMER,store.meny)?store.meny:'liste',menyForm=()=>innerWidth<600?'mob':innerWidth<1000&&mittValg()!=='liste'?'ikoner':mittValg();
let mobApen=false;
for(const q of['(max-width:599.9px)','(max-width:999.9px)','(max-width:1319.9px)'])matchMedia(q).addEventListener('change',()=>{mobApen=false;mpopBort();draw()});
const mobLukk=()=>{if(!mobApen)return;mobApen=false;$('side').classList.remove('aapen');$('mobk')?.setAttribute('aria-expanded',false)};
addEventListener('hashchange',()=>{if(undHold)undHold=false;else mobLukk()});
document.addEventListener('pointerdown',e=>{if(mobApen&&!e.target.closest?.('#side,#mobk,#smeny,#dlg'))mobLukk()});
/* ---------- Boksen ved ikonet ---------- */
let mpOm=0,mpFor='';
function mpopBort(){clearTimeout(mpOm);mpFor='';$('mpop')?.remove()}
function mpopInn(p,n){
  const tall=menyTall[p]?.()||'',topp=`<div class="t"><b>${n}</b><span class="m">${tall}</span></div>`,rad=(k,t,i,gj)=>`<button data-do="${gj}" data-id="${k}">${ic(i)}${t}</button>`;
  if(p==='spill'){const G=aapentSpill(),L=menySpill().filter(q=>q!==G?.n).slice(0,2).map(q=>medNavn(q));for(const x of L)VIST.set(x.id,x);
    return topp+(L.length?`<div class="mpg">${L.map(x=>`<a href="${sideAdr(sideFor(x))}">${spillPynt(x)}<span class="el">${esc(visX(x))}</span></a>`).join('')}</div>`:'')+`<div class="mpl">${[['bib','layout-grid'],['ko','list'],['tid','chart-line'],['bilder','image'],['klipp','video']].map(([k,i])=>rad(k,FANENAVN[k],i,'undertil')).join('')}</div>`}
  if(p==='challenges')return topp+`<div class="mpl">${utfRekke().map(k=>rad(k,UTFNAVN[k],UFIKON[k],'slgaa')).join('')}</div>`;
  if(p==='oversikt')return topp+`<div class="mpl">${rad('next','Next','circle-check','slgaa')}${rad('uka','Your week','calendar','slgaa')}${rad('utenom','What stands out','sparkles','slgaa')}</div>`;
  if(p==='samlekort')return topp+`<div class="mpl">${rad('progkort','Programs','monitor','slgaa')}${rad('jakten','Frames','layers','slgaa')}${rad('milepaeler','Milestones','flag','slgaa')}${rad('veien','Road','route','slgaa')}${rad('albumet','Album','book-open','slgaa')}${rad('snart','Coming up','calendar-days','slgaa')}</div>`;
  if(p==='snarveier'){const N=[...new Set(store.links.map(l=>l.g).filter(Boolean))];return topp+N.slice(0,5).map(g=>`<h6>${esc(vis(g))}</h6>${menyGruppe(g)}`).join('')}
  return topp;
}
const menyGruppe=g=>`<div class="qik">${store.links.filter(l=>l.g===g).slice(0,12).map(l=>`<button data-do="open" data-id="${l.id}" data-nk="l-${l.id}" title="${esc(l.n)}">${lenkeIko(l)}<span class="skjul">${esc(l.n)}</span></button>`).join('')}</div>`;
function mpopVis(a){
  const p=a.dataset.nk,P=PAGES.find(x=>x[0]===p);if(!P||!a.isConnected)return;mpopBort();const m=document.createElement('div'),h=mpopInn(p,P[1]);m.id='mpop';m.setAttribute('role','group');m.setAttribute('aria-label',P[1]);m.innerHTML=h;m.classList.toggle('enkel',!/<(button|a) /.test(h));document.body.append(m);mpFor=p;settBilder();
  const r=a.getBoundingClientRect(),t=menyForm()==='topp';m.style.left=Math.max(8,Math.min(t?r.left:r.right+8,innerWidth-m.offsetWidth-8))+'px';m.style.top=Math.max(8,Math.min(t?r.bottom+4:r.top,innerHeight-m.offsetHeight-8))+'px';
}
const mpKan=()=>['ikoner','topp'].includes(menyForm())&&!$('smeny')&&!$('dlg').open;
document.addEventListener('pointermove',e=>{
  if(e.pointerType==='touch'||!mpKan())return;const a=e.target.closest?.('#nav .ml')?.querySelector('a[data-nk]'),inne=e.target.closest?.('#mpop');
  if(a){if(mpFor===a.dataset.nk){clearTimeout(mpOm);mpOm=0;return}clearTimeout(mpOm);const k=a.dataset.nk;mpOm=setTimeout(()=>{mpOm=0;const n=$('nav').querySelector(`a[data-nk="${k}"]`);if(n?.matches(':hover'))mpopVis(n)},mpFor?90:220);return}
  if(inne){clearTimeout(mpOm);mpOm=0}else if(mpFor&&!mpOm)mpOm=setTimeout(()=>{mpOm=0;if(!$('mpop')?.matches(':hover,:focus-within'))mpopBort()},260);else if(!mpFor)clearTimeout(mpOm);
});
document.addEventListener('focusin',e=>{if(e.target.closest?.('#mpop'))return;const a=e.target.closest?.('#nav a[data-nk]');if(a&&mpKan()&&a.matches(':focus-visible'))mpopVis(a);else if(mpFor&&!a)mpopBort()});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&mobApen){mobLukk();$('mobk')?.focus();return}if(!mpFor)return;const m=$('mpop'),fra=$('nav').querySelector(`a[data-nk="${mpFor}"]`),B=[...m.querySelectorAll('a,button')],i=B.indexOf(document.activeElement);
  if(e.key==='Escape'){e.stopImmediatePropagation();const inne=m.contains(document.activeElement);mpopBort();if(inne){fra?.focus();mpopBort()}}
  else if(i<0&&document.activeElement===fra&&e.key===(menyForm()==='topp'?'ArrowDown':'ArrowRight')&&B.length){e.preventDefault();B[0].focus()}
  else if(i>=0&&/^Arrow(Up|Down)$/.test(e.key)){e.preventDefault();B[(i+(e.key==='ArrowDown'?1:B.length-1))%B.length].focus()}
  else if(i>=0&&e.key==='ArrowLeft'){e.preventDefault();fra?.focus()}
},true);
addEventListener('hashchange',mpopBort);document.addEventListener('click',e=>{if(mpFor&&e.target.closest?.('#mpop button,#mpop a,#nav a'))mpopBort()});
/* ---------- Valget i Settings ---------- */
const MTEGN={liste:'<g fill="var(--a)">'+[0,1,2,3,4].map(i=>`<rect x="8" y="${10+i*20}" width="14" height="14" rx="2"/>`).join('')+[0,1,2,3].map(i=>`<rect x="30" y="${12+i*12}" width="38" height="6" rx="2"/>`).join('')+'</g><rect x="76" y="8" width="116" height="100" rx="2" fill="var(--b)"/>',
  fliser:['#3478f6','#2fae66','#e8912d','#8059e0','#d9549b','#d6a017'].map((c,i)=>`<rect x="${8+i%2*30}" y="${10+(i>>1)*28}" width="26" height="23" rx="2" fill="${c}"/>`).join('')+'<rect x="72" y="8" width="120" height="100" rx="2" fill="var(--b)"/>',
  ikoner:'<g fill="var(--a)">'+[0,1,2,3,4,5].map(i=>`<rect x="9" y="${12+i*15}" width="13" height="8" rx="2"/>`).join('')+'</g><rect x="30" y="8" width="162" height="100" rx="2" fill="var(--b)"/>',
  topp:'<g fill="var(--a)">'+[0,1,2,3,4,5].map(i=>`<rect x="${9+i*31}" y="9" width="24" height="6" rx="2"/>`).join('')+'</g><rect x="8" y="23" width="184" height="85" rx="2" fill="var(--b)"/>'};
const menyVelger=()=>`<div class="mfv" role="group" aria-label="Menu">${Object.entries(MFORMER).map(([k,[n,d]])=>`<button data-do="menyform" data-id="${k}" aria-pressed="${mittValg()===k}"><svg class="mft" viewBox="0 0 200 108" style="--a:color-mix(in srgb,var(--acc) 34%,var(--frame));--b:var(--card)" aria-hidden="true">${MTEGN[k]}</svg><b>${n}</b><span class="m">${d}</span></button>`).join('')}</div>${innerWidth<1000?`<p class="m">The window is narrow now, so the menu ${innerWidth<600?'is behind the page name at the top':mittValg()==='liste'?'opens on top of the page':'shows icons'}. Your choice comes back when it is wider.</p>`:''}`;
const MFDO={menyform:k=>{if(k==='liste')delete store.meny;else store.meny=k;if(loaded)save();draw()},mobmeny:()=>{mobApen=!mobApen;$('side').classList.toggle('aapen',mobApen);$('mobk').setAttribute('aria-expanded',mobApen);if(mobApen)$('nav').querySelector('a')?.focus({preventScroll:true})},mobsok:()=>{$('sf').classList.add('stor');$('q').focus()}};
// En meny som er lengre enn plassen under knappen, ruller inni seg selv i stedet for å gå ut av vinduet.
function menyPlass(){for(const m of document.querySelectorAll('.kalw>.kal.meny')){m.style.maxHeight='';const r=m.getBoundingClientRect(),over=r.bottom-(($('slin')?.getBoundingClientRect().top||innerHeight)-8);if(over>0&&r.top<innerHeight-200){m.style.maxHeight=Math.max(160,r.height-over)+'px';m.style.overflowY='auto'}}}
addEventListener('resize',menyPlass);
