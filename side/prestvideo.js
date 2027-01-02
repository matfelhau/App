/* Achievements, de nyeste: et trykk på en prestasjon spiller opptaket fra 15 sekunder før du fikk den. Settes inn foran start.js av build.py. */
// pviValgt er prestasjonen som vises (spill|id). Videoen flyttes med når siden tegnes på nytt, så den aldri begynner forfra.
let pviValgt='',pviEl=null,pviNaa=null,pviStart=false,pviMer=0,pviBorte='';const PVIFOR=15,PVIETTER=15,PVIVIS=60;
// Opptaket som dekker øyeblikket. En hel økt går foran et klipp, for der er alltid de 15 sekundene før med.
const pviOpptak=(x,t)=>t&&own?(OQL||[]).filter(r=>r.type!=='bilde'&&(r.n===x.m||r.n===x.n)&&t>=r.s&&t<=r.s+oqHel(r)*1e3&&oqTil(r,(t-r.s)/1e3)!==null).sort((a,b)=>(b.type==='okt')-(a.type==='okt')||b.l-a.l)[0]||null:null;
const pviId=(x,o)=>prId(x)+'|'+o.id,pviTid=t=>Date.now()-t>300*864e5?prNaar(t):`${lav(nearT(t))}, ${klok(t)}`;
// Dagen på kortet. Klokkeslettet står når du peker på den.
const pviDag=t=>t?nearT(t):prNaar(t);
const pviKnapp=(x,o,id=pviId(x,o))=>o.t&&pviOpptak(x,o.t)?`<button class="bt" data-do="pvispill" data-id="${esc(id)}">${ic('play')}Watch it</button>`:'';
const pviRute=(q,r)=>{const T=oqTil(r,(q.o.t-r.s)/1e3),a=Math.max(0,T-PVIFOR),b=Math.min(r.l,T+PVIETTER);return{q,r,T,a,b,id:q.id+'|'+q.o.id}};
/* ---------- Søk og valg av spill ---------- */
// pviSok er det du har skrevet, og pviSp id-en til spillet. De gjelder bare listen: videoen over står. pviQ er det siden ble tegnet med.
let pviSok='',pviSp='',pviQ=null;
const pviTom=()=>{pviSok='';pviSp=''},pviOrd=()=>pviSok.toLowerCase().split(/\s+/).filter(Boolean),pviMed=(q,O=pviOrd())=>(!pviSp||q.id===pviSp)&&(!O.length||(t=>O.every(w=>t.includes(w)))([q.o.n,q.o.d,q.x.n].join(' ').toLowerCase()));
const pviVelger=G=>{const V=G.slice(0,12),k=V.map(g=>g.id).join()+G.length,n=pviRom?.k===$('view').clientWidth+'|'+k?pviRom.n:-1;return`<div class="pvf"><label class="sfl">${ic('search')}<input class="in" type="search" id="pvq" placeholder="Find an achievement" aria-label="Find an achievement" value="${esc(pviSok)}" autocomplete="off"></label>${G.length>1?`<div class="pvch" data-av="${G.length}" data-k="${k}" data-n="${n}" role="group" aria-label="Game">${V.map((g,i)=>`<button data-do="pvispillv" data-id="${esc(g.id)}"${n>=0&&i>=n?' inert':''} aria-pressed="${g.id===pviSp}">${ico(g.x.m||g.x.n)}<span class="el" data-t="${esc(vis(g.x.n))}">${esc(vis(g.x.n))}</span></button>`).join('')}</div><span class="pvfl"${n<0||n===G.length?' hidden':''}>${sel('pvflere',pviSp,[['','All games'],...[...G].sort((a,b)=>a.x.n.localeCompare(b.x.n)).map(g=>[g.id,vis(g.x.n)])],'Game')}</span>`:''}<p class="pvst" role="status" id="pvst"></p></div>`};
// Spillene det ikke er plass til på raden, ligger i listen ved siden av. Måles før noe er tegnet, så ingenting hopper, og bare når bredden eller spillene er nye. pviRom er svaret: {k: bredden og spillene, n: hvor mange som får plass}.
let pviRom=null;
function pviPlass(){
  const C=document.querySelector('.pvch'),F=document.querySelector('.pvfl');if(!C)return;const k=$('view').clientWidth+'|'+C.dataset.k;if(pviRom?.k===k&&C.dataset.n==pviRom.n)return;
  const ut=()=>{const y=C.firstElementChild.offsetTop;let n=0;for(const e of C.children){const u=e.offsetTop>y+4;if(!u)n++;e.inert=u}return n},av=C.childElementCount;
  F.hidden=av===+C.dataset.av;let n=ut();if(n<av&&F.hidden){F.hidden=false;n=ut()}pviRom={k,n};C.dataset.n=n;
}
addEventListener('resize',()=>{if(page==='prest')pviPlass()});
function pviListe(){
  const{L,S,v}=pviQ,O=pviOrd(),filter=O.length||pviSp,A=filter?L.filter(q=>pviMed(q,O)):L,m=t=>O.length?alsMerk(t,pviSok):esc(t);if(!A.length)return'<p class="m pvtom">No achievement matches that.</p>';
  // Er den valgte lenger nede enn listen viser, tas den med.
  const V=A.slice(0,PVIVIS*(pviMer+1));if(v&&!filter&&!V.includes(v))V.push(v);
  const rad=q=>{const id=q.id+'|'+q.o.id,r=S.has(q);VIST.set(q.x.id,q.x);return`<button class="pvarad" data-do="${r?'pvispill':'pqboks'}" data-id="${esc(id)}"${r?` aria-pressed="${q===v}"`:''}><span class="pvabi">${osBilde(q.x,false)}${r?`<em>${ic('play')}Watch it</em>`:''}</span>${pviIkon(q)}<b class="el">${m(q.o.n)}</b><span class="m">${m(q.o.d||'')}</span><span class="m pvaf"><span class="el">${m(vis(q.x.n))}</span><time title="${esc(pviTid(q.o.t).replace(/^./,c=>c.toUpperCase()))}">${pviDag(q.o.t)}</time></span></button>`};
  return V.map(rad).join('')+(A.length>V.length?'<button class="bt pvamer" data-do="pvimer">Show more</button>':'');
}
// Bare listen og knappene tegnes, så feltet du skriver i og videoen blir stående.
function pviFilter(){
  const E=document.querySelector('.pvali');if(!E||!pviQ)return;pviMer=0;E.innerHTML=pviListe();for(const b of document.querySelectorAll('.pvch button'))b.setAttribute('aria-pressed',b.dataset.id===pviSp);if($('pvflere'))$('pvflere').value=pviSp;prIkoner();
  $('pvst').textContent=pviSok.trim()||pviSp?fl(pviQ.L.filter(q=>pviMed(q)).length,'achievement'):'';
}
document.addEventListener('input',e=>{if(e.target.id!=='pvq')return;pviSok=e.target.value;pviFilter()});
document.addEventListener('change',e=>{if(e.target.id!=='pvflere')return;pviSp=e.target.value;pviFilter()});
function pviSide({G,L}){
  oqLes();if(!L.length)return pqTom('No achievements yet',pqVenter());const D=new Set(L.map(q=>q.id)),GD=G.filter(g=>D.has(g.id));if(pviSp&&!D.has(pviSp))pviSp='';
  const S=new Map;for(const q of L){const r=pviOpptak(q.x,q.o.t);if(r)S.set(q,r)}const har=[...S.keys()],v=har.find(q=>q.id+'|'+q.o.id===pviValgt)||null;pviNaa=v&&pviRute(v,S.get(v));
  pviQ={L,S,v};
  const N=pviNaa,hoyre=N?`<div class="pvavis${pviBorte===N.r.id?' borte':''}"><div id="pvap"></div><div class="pvakn"><button class="pvasp" data-do="pvipause" id="pvasp" aria-label="Play">${ic('play')}</button><span id="pvat">${oqLen(N.a)}</span><label class="pvalin" style="--m:${((N.T-N.a)/Math.max(1,N.b-N.a)*100).toFixed(2)}%"><i></i><em>${ic('trophy')}</em><input type="range" id="pvar" min="${N.a}" max="${N.b}" step="0.1" value="${N.a}" aria-label="Position in the video"></label><span>${oqLen(N.b)}</span></div><div class="pvatx"><div><b>${esc(v.o.n)}</b>${v.o.d?`<span class="m">${esc(v.o.d)}</span>`:''}</div><button class="bt" data-do="oqvis" data-id="${N.r.id}">${ic('video')}${N.r.type==='okt'?'Open the whole recording':'Open the clip'}</button><button class="bt ikon" data-do="pvilukk" aria-label="Close the video" title="Close">${ic('x')}</button></div></div>`:'';
  return`${pviVelger(GD)}<div class="pva">${hoyre}<div class="pvali">${pviListe()}</div></div>`;
}
// Etter tegning: videoen settes inn, eller flyttes over fra forrige tegning.
function pviSett(){
  pviPlass();const P=$('pvap');if(!P){if(pviEl&&!$('pvav'))pviSlutt();return}const N=pviNaa;if(!N)return;
  if(pviEl&&pviEl.dataset.id!==N.id+'|'+N.r.id)pviSlutt();const ny=!pviEl;
  if(ny){const t=document.createElement('template');t.innerHTML=`<div class="oqw pvaw"><i class="pvabg skp" aria-hidden="true">${spillPynt(medNavn(N.q.x.n))}</i><video id="pvav" preload="auto" playsinline disablepictureinpicture src="app://alt/opptak/${N.r.id}.mp4" aria-label="${esc(N.q.o.n)}"></video><div class="pvapop" id="pvapop">${pviIkon(N.q)}<span><b class="el">${esc(N.q.o.n)}</b><span class="m">Achievement unlocked</span></span></div></div>`;pviEl=t.content.firstElementChild;pviEl.dataset.id=N.id+'|'+N.r.id}
  const v=pviEl.querySelector('#pvav'),spilte=!ny&&v&&!v.paused;P.replaceWith(pviEl);if(spilte)v.play().catch(()=>{});
  if(ny){prIkoner();v.volume=kvLyd.v;v.muted=kvLyd.m;v.currentTime=N.a;const W=pviEl;
    v.addEventListener('error',()=>{if(pviEl!==W)return;pviBorte=N.r.id;W.closest('.pvavis')?.classList.add('borte');W.innerHTML='<p>Couldn’t play this one. It may have been moved or deleted.</p>'});v.addEventListener('loadeddata',()=>{if(pviBorte===N.r.id){pviBorte='';W.closest('.pvavis')?.classList.remove('borte')}});
    v.addEventListener('loadedmetadata',()=>{if(v.videoWidth)W.style.setProperty('--f',v.videoWidth/v.videoHeight);if(Math.abs(v.currentTime-N.a)>.5&&v.currentTime<N.a)v.currentTime=N.a});
    for(const h of['play','pause','timeupdate','seeked'])v.addEventListener(h,pviTegn);v.addEventListener('play',pviGang);
    // Bildet til spillet står til den første ruten i videoen er klar, så feltet aldri er svart.
    {const g=medNavn(N.q.x.n);VIST.set(g.id,g);settBilder()}for(const h of['loadeddata','seeked','playing'])v.addEventListener(h,()=>{if(v.readyState>1&&!v.seeking)W.querySelector('.pvabg')?.remove()});v.addEventListener('click',()=>PVIDO.pvipause());
    if(pviStart){adSpilt(N.r.id);v.play().catch(()=>{})}}
  pviStart=false;pviTegn();
}
function pviSlutt(){const v=pviEl?.querySelector('video');pviEl?.remove();pviEl=null;if(v){v.pause();v.removeAttribute('src');v.load()}}
const pviGang=()=>{const v=$('pvav');if(!v||v.paused)return;pviTegn();requestAnimationFrame(pviGang)};
function pviTegn(){
  const v=$('pvav'),N=pviNaa,R=$('pvar');if(!v||!N||!R)return;if(!v.paused&&v.currentTime>=N.b)v.pause();const t=Math.max(N.a,Math.min(N.b,v.currentTime)),s=oqLen(t);
  R.value=t;R.setAttribute('aria-valuetext',s);R.parentNode.style.setProperty('--p',((t-N.a)/Math.max(1,N.b-N.a)*100).toFixed(2)+'%');if($('pvat').textContent!==s)$('pvat').textContent=s;$('pvapop')?.classList.toggle('ut',t>=N.T&&t<N.T+6);
  const k=$('pvasp'),i=v.paused?'play':'pause';if(k.dataset.i!==i){k.dataset.i=i;k.innerHTML=ic(i);k.setAttribute('aria-label',v.paused?'Play':'Pause')}
}
document.addEventListener('input',e=>{if(e.target.id!=='pvar')return;const v=$('pvav');if(v){v.currentTime=+e.target.value;pviTegn()}});
// Piltastene flytter ett sekund, og fem med Page Up og Page Down.
document.addEventListener('keydown',e=>{const d={ArrowLeft:-1,ArrowDown:-1,ArrowRight:1,ArrowUp:1,PageDown:-5,PageUp:5}[e.key],v=$('pvav'),N=pviNaa;if(e.target.id!=='pvar'||!d||!v||!N)return;e.preventDefault();v.currentTime=Math.max(N.a,Math.min(N.b,v.currentTime+d));pviTegn()});
addEventListener('hashchange',()=>{if(location.hash!=='#prest'){pviMer=0;pviValgt='';pviTom()}});
const PVIDO={pvispill:id=>{const samme=pviValgt===id&&!!$('pvav');$('dlg').open&&$('dlg').close();pviValgt=id;pqVis='siste';{const q=pviQ?.L.find(q=>q.id+'|'+q.o.id===id);if(q&&!pviMed(q))pviTom()}if(samme){const v=$('pvav');v.currentTime=pviNaa.a;v.play().catch(()=>{});return}pviStart=true;if(pviEl)pviSlutt();if(page==='prest')draw();else location.hash='prest';faRuller().scrollTo(0,0)},pvilukk:()=>{const id=pviValgt;pviValgt='';pviSlutt();draw();document.querySelector(`.pvarad[data-id="${CSS.escape(id)}"]`)?.focus()},
  pvipause:()=>{const v=$('pvav'),N=pviNaa;if(!v||!N)return;if(!v.paused)return v.pause();if(v.currentTime>=N.b-.1||v.currentTime<N.a)v.currentTime=N.a;v.play().catch(()=>{})},pvispillv:id=>{pviSp=pviSp===id?'':id;pviFilter()},pvimer:()=>{pviMer++;draw()}};
