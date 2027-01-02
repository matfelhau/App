/* De fire menyene (List, Tiles, Icons og On top), boksen som kommer når du peker på et ikon, og menyen i et smalt vindu. Settes inn foran start.js av build.py. */
const MFORMER={liste:['Two columns','Five parts, and their pages next to them'],fliser:['Tiles','Bigger, with colours'],ikoner:['Icons','More room, point to look in'],topp:['On top','No menu on the left']};
const FFARGE={oversikt:'#3478f6',spill:'light-dark(#2fae66,#63d394)','pc-tid':'#e8912d',clips:'light-dark(#d23f4c,#f07a84)',ytelse:'light-dark(#3478f6,#6b9dff)',musikk:'light-dark(#00a888,#33c7ab)',ai:'light-dark(#6a4ce2,#a996f5)',okter:'light-dark(#8059e0,#a98bf5)',spending:'light-dark(#3478f6,#6b9dff)',wishlist:'#d9549b',events:'#3478f6',gacha:'light-dark(#d6a017,#e6b93a)',koder:'light-dark(#00a888,#33c7ab)',samlekort:'#d9549b',snarveier:'light-dark(#d6a017,#e6b93a)',challenges:'#e8722d'};
// Blir vinduet smalt, byttes formen av seg selv. Valget ditt blir stående, og kommer tilbake når det er plass.
const mittValg=()=>typeof store.meny==='string'&&has(MFORMER,store.meny)?store.meny:'liste',menyForm=()=>innerWidth<600?'mob':innerWidth<1000&&mittValg()!=='liste'?'ikoner':mittValg();
let mobApen=false;
for(const q of['(max-width:599.9px)','(max-width:999.9px)','(max-width:1319.9px)'])matchMedia(q).addEventListener('change',()=>{mobApen=false;mpopBort();draw()});
const mobLukk=()=>{if(!mobApen)return;mobApen=false;$('side').classList.remove('aapen');$('mobk')?.setAttribute('aria-expanded',false)};
addEventListener('hashchange',()=>{if(undHold)undHold=false;else mobLukk()});
document.addEventListener('pointerdown',e=>{if(mobApen&&!e.target.closest?.('#side,#mobk,#smeny,#dlg'))mobLukk()});
/* ---------- Boksen ved ikonet ---------- */
// Med to kolonner gjelder boksen delene ytterst (mpDel), og der har den sidene i delen. mpNei er delen du lukket den for med Escape, til musa har vært et annet sted.
let mpOm=0,mpFor='',mpTil='',mpNei='',mpX=0,mpY=0;
function mpopBort(rolig){
  clearTimeout(mpOm);mpOm=0;mpFor='';delete $('skinne').dataset.mp;const m=$('mpop');if(!m)return;if(rolig!==true||glRolig()||!m.matches('.mpdel'))return m.remove();
  m.inert=true;m.style.pointerEvents='none';const a=m.animate([{opacity:1},{opacity:0}],{duration:130,easing:'ease-out'});a.onfinish=a.oncancel=()=>m.remove();
}
const mpFra=k=>document.querySelector(`#skinne [data-nk="${k}"],#nav a[data-nk="${k}"]`);
// Det boksen kan komme ved. Delen du er i, har sidene sine i menyen fra før.
const mpVed=e=>menyForm()==='liste'?(b=>b&&b.dataset.id!==tkSist?b:null)(e.target.closest?.('#skinne [data-do=tkdel]')):null;
// Sidene i en del, med de samme tallene og prikkene som i menyen. AI og Music er én side hver, så der er det undersidene.
function mpDel(k){
  const S=tkSider(k),p=S[0]?.[0];
  return S.length===1&&has(UNDIKON,p)?UNDER[p].L().map(x=>`<button data-do="${UNDER[p].gjor}" data-id="${x[0]}">${ic(UNDIKON[p](x[0]))}<span>${x[1]}</span>${undMerke(x)}</button>`).join('')
    :S.map(([q,n,i])=>`<a href="#${q}" data-mpside="${q}">${ic(i)}<span>${n}</span><small>${loaded||demo?menyTall[q]?.()||'':''}</small>${gkfMerke(q)}</a>`).join('');
}
function mpopInn(p,n){
  const tall=menyTall[p]?.()||'',topp=`<div class="t"><b>${n}</b><span class="m">${tall}</span></div>`,rad=(k,t,i,gj)=>`<button data-do="${gj}" data-id="${k}">${ic(i)}${t}</button>`;
  if(p==='spill'){const G=aapentSpill(),L=menySpill().filter(q=>q!==G?.n).slice(0,2).map(q=>medNavn(q));for(const x of L)VIST.set(x.id,x);
    return topp+(L.length?`<div class="mpg">${L.map(x=>`<a href="${sideAdr(sideFor(x))}">${spillPynt(x)}<span class="el">${esc(visX(x))}</span></a>`).join('')}</div>`:'')+`<div class="mpl">${[['bib','layout-grid'],['ko','list'],['tid','chart-line']].map(([k,i])=>rad(k,FANENAVN[k],i,'undertil')).join('')}</div>`}
  if(p==='challenges')return topp+`<div class="mpl">${utfRekke().map(k=>rad(k,UTFNAVN[k],UFIKON[k],'slgaa')).join('')}</div>`;
  if(p==='oversikt')return topp+`<div class="mpl">${rad('next','Next','circle-check','slgaa')}${rad('uka','Your week','calendar','slgaa')}${rad('utenom','What stands out','sparkles','slgaa')}</div>`;
  if(p==='samlekort')return topp+`<div class="mpl">${rad('progkort','Programs','monitor','slgaa')}${rad('artkort','Artists','mic-vocal','slgaa')}${rad('jakten','Frames','layers','slgaa')}${rad('milepaeler','Milestones','flag','slgaa')}${rad('veien','Road','route','slgaa')}${rad('albumet','Album','book-open','slgaa')}${rad('snart','Coming up','calendar-days','slgaa')}</div>`;
  if(p==='snarveier'){const F=festede().slice(0,8);return topp+(F.length?`<div class="hjpn">${F.map(l=>`<button data-do="open" data-id="${l.id}" title="${esc(snNavn(l))}" aria-label="${esc(snNavn(l))}">${lenkeIko(l)}</button>`).join('')}</div>`:'')}
  return topp;
}
function mpopVis(a){
  if(a.dataset.do==='tkdel')return mpopDel(a);
  const p=a.dataset.nk,P=PAGES.find(x=>x[0]===p);if(!P||!a.isConnected)return;mpopBort();const m=document.createElement('div'),h=mpopInn(p,P[1]);m.id='mpop';m.setAttribute('role','group');m.setAttribute('aria-label',P[1]);m.innerHTML=h;m.classList.toggle('enkel',!/<(button|a) /.test(h));document.body.append(m);mpFor=p;settBilder();
  const r=a.getBoundingClientRect(),t=menyForm()==='topp';m.style.left=Math.max(8,Math.min(t?r.left:r.right+8,innerWidth-m.offsetWidth-8))+'px';m.style.top=Math.max(8,Math.min(t?r.bottom+4:r.top,innerHeight-m.offsetHeight-8))+'px';
}
function mpopDel(a){
  const k=a.dataset.id,D=TKDELER.find(d=>d[0]===k);if(!D||!a.isConnected)return;mpopBort();const m=document.createElement('div');m.id='mpop';m.className='mpdel';m.setAttribute('role','group');m.setAttribute('aria-label',`Pages in ${D[1]}`);m.innerHTML=medBuf(()=>mpDel(k));document.body.append(m);mpFor=a.dataset.nk;$('skinne').dataset.mp=k;
  const r=a.getBoundingClientRect();m.style.left=r.right+8+'px';m.style.top=Math.max(8,Math.min(r.top-6,innerHeight-m.offsetHeight-8))+'px';
}
// På vei mot boksen går musa ofte skrått over en annen del. Så lenge den nærmer seg boksen, blir boksen stående.
function mpMot(e){const r=$('mpop')?.getBoundingClientRect(),dx=e.clientX-mpX;if(!r||dx<=0)return false;const y=mpY+(e.clientY-mpY)*(r.left-mpX)/dx;return y>=r.top-12&&y<=r.bottom+12}
const mpKan=()=>(menyForm()==='liste'?!roSpillForan()&&!mobApen:['ikoner','topp'].includes(menyForm()))&&!$('smeny')&&!$('dlg').open;
document.addEventListener('pointermove',e=>{
  if(e.pointerType==='touch')return;const liste=menyForm()==='liste';if(!mpKan()){if(liste&&(mpFor||mpOm))mpopBort();return}
  const a=liste?mpVed(e):e.target.closest?.('#nav .ml')?.querySelector('a[data-nk]'),mot=liste&&mpFor&&mpMot(e),inne=e.target.closest?.('#mpop');
  mpX=e.clientX;mpY=e.clientY;if(mpNei&&a?.dataset.nk!==mpNei)mpNei='';if(liste&&a&&(e.buttons||mpNei)){if(!mpFor){clearTimeout(mpOm);mpOm=0}return}
  // Tiden går fra musa kom til delen, også når den flytter seg litt der.
  if(a){const k=a.dataset.nk;if(mpFor===k){clearTimeout(mpOm);mpOm=0;mpTil='';return}if(liste&&!mpFor&&mpOm&&mpTil===k)return;clearTimeout(mpOm);mpTil=k;mpOm=setTimeout(()=>{mpOm=0;mpTil='';const n=mpFra(k);if(n?.matches(':hover')&&mpKan())mpopVis(n)},mot?300:mpFor?90:liste?200:220);return}
  mpTil='';
  if(inne){clearTimeout(mpOm);mpOm=0}else if(mpFor&&!mpOm)mpOm=setTimeout(()=>{mpOm=0;if(!$('mpop')?.matches(':hover,:focus-within'))mpopBort(true)},260);else if(!mpFor){clearTimeout(mpOm);mpOm=0}
});
document.addEventListener('focusin',e=>{if(e.target.closest?.('#mpop'))return;const liste=menyForm()==='liste',a=liste?mpVed(e):e.target.closest?.('#nav a[data-nk]');if(a&&mpKan()&&a.matches(':focus-visible'))mpopVis(a);
  // Siden tegnes av og til på nytt, og da får feltet du sto i, fokus igjen. Da blir boksen stående så lenge musa er i den.
  else if(mpFor&&!a&&!(liste&&($('mpop')?.matches(':hover')||mpFra(mpFor)?.matches(':hover'))))mpopBort()});
// Et trykk går alltid dit det var ment: boksen som er på vei, kommer ikke, og den som står, går bort.
document.addEventListener('pointerdown',e=>{if(menyForm()==='liste'&&(mpOm||mpFor)&&!e.target.closest?.('#mpop'))mpopBort()},true);
document.addEventListener('mouseleave',()=>{if(menyForm()==='liste'&&!$('mpop')?.contains(document.activeElement))mpopBort(true)});
// En side i boksen åpnes som fra menyen: på undersiden du sist var på.
document.addEventListener('click',e=>{const q=e.target.closest?.('[data-mpside]')?.dataset.mpside;if(!q||!undMeny()||!has(UNDER,q)||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;e.preventDefault();undApne.clear();undGaa(q)},true);
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&mobApen){mobLukk();$('mobk')?.focus();return}if(!mpFor)return;const m=$('mpop'),fra=mpFra(mpFor),B=[...m.querySelectorAll('a,button')],i=B.indexOf(document.activeElement);
  if(e.key==='Escape'){e.stopImmediatePropagation();const inne=m.contains(document.activeElement);mpNei=mpFor;mpopBort(!inne);if(inne){fra?.focus();mpopBort()}}
  else if(i<0&&document.activeElement===fra&&e.key===(menyForm()==='topp'?'ArrowDown':'ArrowRight')&&B.length){e.preventDefault();B[0].focus()}
  else if(i>=0&&/^Arrow(Up|Down)$/.test(e.key)){e.preventDefault();B[(i+(e.key==='ArrowDown'?1:B.length-1))%B.length].focus()}
  else if(i>=0&&e.key==='ArrowLeft'){e.preventDefault();fra?.focus()}
},true);
addEventListener('hashchange',mpopBort);document.addEventListener('click',e=>{if(mpFor&&e.target.closest?.('#mpop button,#mpop a,#nav a,#skinne button'))mpopBort()});
/* ---------- Valget i Settings ---------- */
const MTEGN={liste:'<g fill="var(--a)">'+[0,1,2,3,4].map(i=>`<rect x="8" y="${10+i*20}" width="14" height="14" rx="2"/>`).join('')+[0,1,2,3].map(i=>`<rect x="30" y="${12+i*12}" width="38" height="6" rx="2"/>`).join('')+'</g><rect x="76" y="8" width="116" height="100" rx="2" fill="var(--b)"/>',
  fliser:['#3478f6','#2fae66','#e8912d','#8059e0','#d9549b','#d6a017'].map((c,i)=>`<rect x="${8+i%2*30}" y="${10+(i>>1)*28}" width="26" height="23" rx="2" fill="${c}"/>`).join('')+'<rect x="72" y="8" width="120" height="100" rx="2" fill="var(--b)"/>',
  ikoner:'<g fill="var(--a)">'+[0,1,2,3,4,5].map(i=>`<rect x="9" y="${12+i*15}" width="13" height="8" rx="2"/>`).join('')+'</g><rect x="30" y="8" width="162" height="100" rx="2" fill="var(--b)"/>',
  topp:'<g fill="var(--a)">'+[0,1,2,3,4,5].map(i=>`<rect x="${9+i*31}" y="9" width="24" height="6" rx="2"/>`).join('')+'</g><rect x="8" y="23" width="184" height="85" rx="2" fill="var(--b)"/>'};
const menyVelger=()=>`<div class="mfv" role="group" aria-label="Menu">${Object.entries(MFORMER).map(([k,[n,d]])=>`<button data-do="menyform" data-id="${k}" aria-pressed="${mittValg()===k}"><svg class="mft" viewBox="0 0 200 108" style="--a:color-mix(in srgb,var(--acc) 34%,var(--frame));--b:var(--card)" aria-hidden="true">${MTEGN[k]}</svg><b>${n}</b><span class="m">${d}</span></button>`).join('')}</div>${innerWidth<1000?`<p class="m">The window is narrow now, so the menu ${innerWidth<600?'is behind the page name at the top':mittValg()==='liste'?'opens on top of the page':'shows icons'}. Your choice comes back when it is wider.</p>`:''}`;
const MFDO={menyform:k=>{if(k==='liste')delete store.meny;else store.meny=k;if(loaded)save();draw()},mobmeny:()=>{mobApen=!mobApen;$('side').classList.toggle('aapen',mobApen);$('mobk').setAttribute('aria-expanded',mobApen);if(mobApen)$('nav').querySelector('a')?.focus()},mobsok:()=>{$('q').focus();if(!$('sf').classList.contains('stor'))sokStort(true)}};
// En meny som er lengre enn plassen under knappen, ruller inni seg selv i stedet for å gå ut av vinduet.
function menyPlass(){for(const m of document.querySelectorAll('.kalw>.kal.meny')){m.style.maxHeight='';const r=m.getBoundingClientRect(),over=r.bottom-(($('slin')?.getBoundingClientRect().top||innerHeight)-8);if(over>0&&r.top<innerHeight-200){m.style.maxHeight=Math.max(160,r.height-over)+'px';m.style.overflowY='auto'}}}
addEventListener('resize',menyPlass);
