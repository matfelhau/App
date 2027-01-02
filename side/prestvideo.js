/* Achievements, de nyeste: et trykk på en prestasjon spiller opptaket fra 15 sekunder før du fikk den. Settes inn foran start.js av build.py. */
// pviValgt er prestasjonen som vises (spill|id). Videoen flyttes med når siden tegnes på nytt, så den aldri begynner forfra.
let pviValgt='',pviEl=null,pviNaa=null,pviStart=false,pviMer=0,pviBorte='';const PVIFOR=15,PVIETTER=15,PVIVIS=60;
// Opptaket som dekker øyeblikket. En hel økt går foran et klipp, for der er alltid de 15 sekundene før med.
const pviOpptak=(x,t)=>t&&own?(OQL||[]).filter(r=>r.type!=='bilde'&&(r.n===x.m||r.n===x.n)&&t>=r.s&&t<=r.s+oqHel(r)*1e3&&oqTil(r,(t-r.s)/1e3)!==null).sort((a,b)=>(b.type==='okt')-(a.type==='okt')||b.l-a.l)[0]||null:null;
const pviId=(x,o)=>prId(x)+'|'+o.id,pviTid=t=>Date.now()-t>300*864e5?prNaar(t):`${lav(nearT(t))}, ${klok(t)}`;
// Dagen på kortet. Klokkeslettet står når du peker på den.
const pviDag=t=>t?nearT(t):prNaar(t);
const pviKnapp=(x,o)=>o.t&&pviOpptak(x,o.t)?`<button class="bt" data-do="pvispill" data-id="${esc(pviId(x,o))}">${ic('play')}Watch it</button>`:'';
const pviRute=(q,r)=>{const T=oqTil(r,(q.o.t-r.s)/1e3),a=Math.max(0,T-PVIFOR),b=Math.min(r.l,T+PVIETTER);return{q,r,T,a,b,id:q.id+'|'+q.o.id}};
function pviSide({L}){
  oqLes();if(!L.length)return pqTom('No achievements yet',pqVenter());
  const S=new Map;for(const q of L){const r=pviOpptak(q.x,q.o.t);if(r)S.set(q,r)}const har=[...S.keys()],v=har.find(q=>q.id+'|'+q.o.id===pviValgt)||null;pviNaa=v&&pviRute(v,S.get(v));
  // Er den valgte lenger nede enn listen viser, tas den med.
  const V=L.slice(0,PVIVIS*(pviMer+1));if(v&&!V.includes(v))V.push(v);
  const rad=q=>{const id=q.id+'|'+q.o.id,r=S.has(q);VIST.set(q.x.id,q.x);return`<button class="pvarad" data-do="${r?'pvispill':'pqboks'}" data-id="${esc(id)}"${r?` aria-pressed="${q===v}"`:''}><span class="pvabi">${osBilde(q.x,false)}${r?`<em>${ic('play')}Watch it</em>`:''}</span>${prIkon(q.o)}<b class="el">${esc(q.o.n)}</b><span class="m">${esc(q.o.d||'')}</span><span class="m pvaf"><span class="el">${esc(vis(q.x.n))}</span><time title="${esc(pviTid(q.o.t).replace(/^./,c=>c.toUpperCase()))}">${pviDag(q.o.t)}</time></span></button>`};
  const N=pviNaa,hoyre=N?`<div class="pvavis${pviBorte===N.r.id?' borte':''}"><div id="pvap"></div><div class="pvakn"><button class="pvasp" data-do="pvipause" id="pvasp" aria-label="Play">${ic('play')}</button><span id="pvat">${oqLen(N.a)}</span><label class="pvalin" style="--m:${((N.T-N.a)/Math.max(1,N.b-N.a)*100).toFixed(2)}%"><i></i><em>${ic('trophy')}</em><input type="range" id="pvar" min="${N.a}" max="${N.b}" step="0.1" value="${N.a}" aria-label="Position in the video"></label><span>${oqLen(N.b)}</span></div><div class="pvatx"><div><b>${esc(v.o.n)}</b>${v.o.d?`<span class="m">${esc(v.o.d)}</span>`:''}</div><button class="bt" data-do="oqvis" data-id="${N.r.id}">${ic('video')}${N.r.type==='okt'?'Open the whole recording':'Open the clip'}</button><button class="bt ikon" data-do="pvilukk" aria-label="Close the video" title="Close">${ic('x')}</button></div></div>`:'';
  return`<div class="pva">${hoyre}<div class="pvali">${V.map(rad).join('')}</div>${L.length>V.length?'<button class="bt pvamer" data-do="pvimer">Show more</button>':''}</div>`;
}
// Etter tegning: videoen settes inn, eller flyttes over fra forrige tegning.
function pviSett(){
  const P=$('pvap');if(!P){if(pviEl&&!$('pvav'))pviSlutt();return}const N=pviNaa;if(!N)return;
  if(pviEl&&pviEl.dataset.id!==N.id+'|'+N.r.id)pviSlutt();const ny=!pviEl;
  if(ny){const t=document.createElement('template');t.innerHTML=`<div class="oqw pvaw"><i class="pvabg skp" aria-hidden="true">${spillPynt(medNavn(N.q.x.n))}</i><video id="pvav" preload="auto" playsinline disablepictureinpicture src="app://alt/opptak/${N.r.id}.mp4" aria-label="${esc(N.q.o.n)}"></video><div class="pvapop" id="pvapop">${prIkon(N.q.o)}<span><b class="el">${esc(N.q.o.n)}</b><span class="m">Achievement unlocked</span></span></div></div>`;pviEl=t.content.firstElementChild;pviEl.dataset.id=N.id+'|'+N.r.id}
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
addEventListener('hashchange',()=>{if(location.hash!=='#prest'){pviMer=0;pviValgt=''}});
const PVIDO={pvispill:id=>{const samme=pviValgt===id&&!!$('pvav');$('dlg').open&&$('dlg').close();pviValgt=id;pqVis='siste';if(samme){const v=$('pvav');v.currentTime=pviNaa.a;v.play().catch(()=>{});return}pviStart=true;if(pviEl)pviSlutt();if(page==='prest')draw();else location.hash='prest';faRuller().scrollTo(0,0)},pvilukk:()=>{const id=pviValgt;pviValgt='';pviSlutt();draw();document.querySelector(`.pvarad[data-id="${CSS.escape(id)}"]`)?.focus()},
  pvipause:()=>{const v=$('pvav'),N=pviNaa;if(!v||!N)return;if(!v.paused)return v.pause();if(v.currentTime>=N.b-.1||v.currentTime<N.a)v.currentTime=N.a;v.play().catch(()=>{})},pvimer:()=>{pviMer++;draw()}};
