/* Siden der ett klipp spilles av: videoen, tidslinjen og kontrollene, og de neste klippene ved siden av. Settes inn foran start.js av build.py. Listen over klipp ligger i klipp.js. */
// Adressen er #klippvis/<id>. Videoen flyttes med når siden tegnes på nytt, så den aldri begynner forfra.
// kvFra er sekundet videoen skal begynne på, når du kommer fra et bestemt sted i den.
let kvFra=0,oqX=null,kvEl=null,kvKutt=null,kvMer=false,kvKam=true,kvRo=0,kvDrar=false,kvBilder='',kvFart=1,kvLyd=(()=>{try{const v=JSON.parse(localStorage.getItem('altmulig-klipplyd'));return{v:v.v>=0&&v.v<=1?v.v:1,m:v.m===true}}catch{return{v:1,m:false}}})();
const kvHer=()=>page==='klippvis'?location.hash.split('/')[1]||'':'',oqVis=id=>{location.hash='klippvis/'+id},oqV=()=>$('oqv'),kvNavn=x=>x.navn||vis(x.n),kvLen=x=>oqV()?.duration||x.l;
const kvRolig=()=>page==='klippvis'&&!!oqX&&oqX.id===kvHer()&&!!$('oqw')&&(y=>!y||!y.u===!oqX.u)(oqFinn(oqX.id));
// Ligger videoen bare i skyen, står bildet der den pleier å være, med knappen som henter den. Framdriften står i knappen.
const skyB=x=>OQS?.ub?.[x.id]||x.b,skyHent=id=>desk.fs.writeFile('skyhent:',id).then(()=>desk.fs.readFile('sky:','utf8')).then(skyStatus).catch(e=>say(SKYFEIL[skyKode(e)]||SKYFEIL.nett)),skyAvbryt=id=>desk.fs.writeFile('skyhent:',id+'|0').then(()=>desk.fs.readFile('sky:','utf8')).then(skyStatus).catch(e=>say(grunn(e))),
  kvHent=x=>{const p=OQS?.ned?.[x.id],f=OQS?.nedfeil?.[x.id];return p===undefined?`${f?`<p role="alert">${SKYFEIL[f]||SKYFEIL.nett}</p>`:`<p>${ic('cloud')}Only in the cloud</p>`}<button class="bt bk" data-do="skyhent">${ic('download')}${f?'Try again':'Get it back'}, ${oqGB(skyB(x))}</button>`:`<p>${ic('cloud')}Only in the cloud</p><button class="bt bk henter" data-do="skyavbryt" style="--p:${Math.max(0,p)}%" aria-label="Stop getting it back"><span>${p<0?BJ?.hvorfor==='spill'||playing()?'Waiting until the game is closed':BJ?.pause?'Waiting, the queue is paused':'Starting…':`Getting it back, ${p}%`}</span>${ic('x')}</button>`},
  kvHentNy=()=>{const e=$('klvhent'),x=oqX;if(!e||!x?.u)return;const h=kvHent(x);if(e.dataset.h===h)return;const fok=e.contains(document.activeElement);/* Bare tallet er nytt: knappen blir stående, så et trykk aldri faller mellom to. */const b=e.querySelector('.henter'),p=OQS?.ned?.[x.id];e.dataset.h=h;if(b&&p>=0){b.style.setProperty('--p',p+'%');b.firstElementChild.textContent=`Getting it back, ${p}%`;return}e.innerHTML=h;if(fok)e.querySelector('button')?.focus({preventScroll:true})};
const kvRamme=x=>x.u?`<div class="oqw sky" id="oqw"><div class="oqb" data-oq="${x.id}" aria-hidden="true"><i></i></div><div class="klvhent" id="klvhent">${kvHent(x)}</div></div>`:`<div class="oqw" id="oqw"><video id="oqv" preload="auto" autoplay disablepictureinpicture src="app://alt/opptak/${x.id}.mp4" aria-label="${esc(kvNavn(x))}"></video>${x.k?`<video id="oqk" class="${x.ks||'oh'} ${x.kb||'vanlig'}"${oqPosOk(x.kp)?` style="${oqStil(x.kp)}"`:''} muted src="app://alt/opptak/${x.id}-k.mp4" aria-label="Your camera"></video>`:''}</div>`;
const kvKnapp=(k,i,t,o='',c='')=>`<button class="bt ikon${c}" data-do="${k}" aria-label="${t}" title="${t}" ${o}>${ic(i)}</button>`;
const kvLinje=x=>kvKutt?`<div class="klvf" id="klvf">${Array.from({length:12},()=>'<canvas width="160" height="90"></canvas>').join('')}<p id="klvs1"></p><p id="klvs2"></p><div id="klvr"></div><button id="klva" class="klvg" role="slider" aria-label="Start of the clip"></button><button id="klvb" class="klvg" role="slider" aria-label="End of the clip"></button><i id="klvn"></i></div>`:`<div class="klvt" id="klvt" role="slider" tabindex="0" aria-label="Position in the video"><u></u><s></s><span id="klvpek" hidden><canvas width="320" height="180"></canvas><b></b></span>${x.m.slice(0,60).map(t=>`<button data-do="oqhopp" data-id="${t}" style="left:${Math.min(100,t/x.l*100).toFixed(2)}%" aria-label="You saved a clip at ${oqLen(t)}" title="You saved a clip at ${oqLen(t)}">${ic('scissors')}</button>`).join('')}<span id="klvoy">${kvOyMerker(x)}</span></div>`;
// Klipp og økter med stjerne kopieres til skyen. Her står det hvor langt den er kommet.
const kvSky=x=>!OQS?.har||x.type!=='klipp'&&!x.hold?'':OQS.ids?.includes(x.id)?'In the cloud':BJ?.na?.type==='sky'&&BJ.na.n===x.n&&BJ.na.s===x.s?`Copying to the cloud, ${BJ.na.pst}%`:OQS.full?'No room in the cloud':OQS.feil?'Not in the cloud yet':'Waiting for the cloud',
  kvSkyNy=()=>{kvHentNy();const e=$('klvsky'),x=e&&oqFinn(e.dataset.id);if(x&&e.textContent!==kvSky(x))e.textContent=kvSky(x);if(page==='clips')clSkyNy()};
// Lyden fra hver kilde for seg. Filen har først alt blandet, og så hver kilde i samme rekkefølge som x.spor. Er noe slått av, spilles de andre sporene i stedet.
// Nettleseren spiller ett spor om gangen. Skal to av tre høres, går det andre i et eget lydelement som følger videoen, slik kameraet gjør.
const KVSPOR={Game:'gamepad-2',Microphone:'mic',Discord:'message-circle'},kvHarSpor=x=>!x.u&&x.spor?.length>1;let kvEkstra=null;
function kvSpor(){
  const v=oqV(),x=oqX,T=v?.audioTracks;if(!v||!x||!kvHarSpor(x)||T?.length!==x.spor.length+1)return;const A=x.spor.map((s,i)=>x.lydav?.includes(s)?0:i+1).filter(Boolean),[a,...R]=A.length===x.spor.length?[0]:A;for(let i=0;i<T.length;i++)if(T[i].enabled!==(i===a))T[i].enabled=i===a;
  if(kvEkstra&&(kvEkstra.v!==v||kvEkstra.r!==R[0]||!R.length))kvEkstraUt();if(!R.length||kvEkstra)return;
  const e=document.createElement('video'),foelg=()=>{if(kvEkstra?.e!==e)return;if(!v.isConnected&&!kvEl?.contains(v))return kvEkstraUt();e.volume=v.volume;e.muted=v.muted;e.playbackRate=v.playbackRate;if(Math.abs(e.currentTime-v.currentTime)>.12)e.currentTime=v.currentTime;if(v.paused!==e.paused)v.paused?e.pause():e.play().catch(()=>{})},H=['play','pause','seeked','timeupdate','ratechange','volumechange'];
  kvEkstra={e,v,r:R[0],slutt:()=>{for(const h of H)v.removeEventListener(h,foelg)}};e.preload='auto';e.addEventListener('loadedmetadata',()=>{const E=e.audioTracks;for(let i=0;i<(E?.length||0);i++)E[i].enabled=i===R[0];foelg()},{once:true});for(const h of H)v.addEventListener(h,foelg);e.src=v.src;
}
function kvEkstraUt(){const k=kvEkstra;if(!k)return;kvEkstra=null;k.slutt();k.e.pause();k.e.removeAttribute('src');k.e.load()}
const kvSporLukk=()=>{const e=$('klvspor');if(!e||e.hidden)return false;e.hidden=true;$('klvly').setAttribute('aria-expanded','false');return true};
document.addEventListener('change',e=>{const s=e.target.dataset?.spor;if(!s||!oqX)return;const x=oqX,foer=x.lydav,A=(foer||[]).filter(t=>t!==s);if(!e.target.checked)A.push(s);if(A.length)x.lydav=A;else delete x.lydav;kvSpor();
  oqGjor('opptakspor:',x.id+'|'+A.join(),'Couldn’t save the choice').catch(()=>{if(foer)x.lydav=foer;else delete x.lydav;if(oqX===x){e.target.checked=!e.target.checked;kvSpor()}})});
document.addEventListener('pointerdown',e=>{if(!e.target.closest?.('.klvlr'))kvSporLukk()},true);
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('dlg').open&&page==='klippvis'&&kvSporLukk()){e.preventDefault();e.stopImmediatePropagation();$('klvly').focus()}},true);
const kvKontroll=x=>`<div class="klvc">${kvKnapp('klvspill','pause','Pause','id="klvsp"',' uten')}<span id="klvtid"></span><span class="m klvdag">${oqTid(x)}</span><span class="m klvdag" id="klvsky" data-id="${x.id}">${kvSky(x)}</span>${kvStartet===x.id?`<button class="bt uten klvfra" data-do="klvfra">${ic('rotate-ccw')}<span>Start over</span></button>`:''}<span class="klvh"><span class="klvlr">${kvKnapp('klvlyd','volume-2','Mute',`id="klvly"${kvHarSpor(x)?' aria-expanded="false" aria-controls="klvspor"':''}`,' uten')}${kvHarSpor(x)?`<span class="klvspor" id="klvspor" role="group" aria-label="Sound" hidden>${x.spor.map(s=>`<label>${ic(KVSPOR[s]||'volume-2')}<b>${esc(s)}</b><input type="checkbox" class="sw" role="switch" data-spor="${esc(s)}"${x.lydav?.includes(s)?'':' checked'}></label>`).join('')}<small>Also when you share it</small></span>`:''}</span><input type="range" id="klvvol" min="0" max="1" step="0.05" value="${kvLyd.v}" aria-label="Volume">${kvKnapp('klvbilde','image','Take a picture of this','id="klvbi"',' uten')}<button class="bt uten" data-do="klvfart" id="klvfa" title="Speed" aria-label="Speed">${kvFart}x</button>${x.k?kvKnapp('oqkam','video','Camera',`id="oqkb" aria-pressed="${kvKam}"`,' uten'):''}${kvKnapp('klvmer','ellipsis','More about this video',`aria-expanded="${kvMer}"`,' uten')}${kvKnapp('oqfull','maximize','Full screen','',' uten')}</span></div>`;
const kvOm=x=>`<div class="klvo" id="klvo"${kvMer?'':' hidden'}><div class="klvi"><span class="m">${esc(vis(x.n))}, ${oqVar(x.l)}, ${oqGB(x.b)}. ${x.spor?.length?`Sound: ${esc(x.spor.join(', ')).replace('Game','game').replace('Microphone','microphone')}`:'No sound'}</span><button class="bt" data-do="oqmappe">${ic('folder-open')}Show in folder</button></div>${obDel(x)}</div>`;
// Sangene som spilte: [fra, til, sang, artist, album], i sekunder fra starten av videoen. Nye opptak har dem i `sp`. Et eldre klipp har bare `sang`, den som gikk da det ble lagret.
// Ellers brukes loggen over avspillinger, men bare når neste sang begynte idet denne sluttet. Da kan den ikke ha stått på pause underveis. Alt annet er usikkert og vises ikke.
let kvSK='',kvSL=[],kvHoyre='';
const kvLogg=x=>{const a=x.s/1e3,b=a+x.l,T=[];for(let k=key(x.s-864e5),i=0;i<9&&+from(k)/1e3<b;i++,k=key(+from(k)+36*36e5))T.push(...lyDag(k));return T.flatMap((p,i)=>{const n=T[i+1],s=store.lytt[p.opprinnelig];return n&&p.e>a&&p.s<b&&p.m>=5&&n.s-p.e<=6&&n.s-p.e>=-15?[[Math.max(0,p.s-a),Math.min(x.l,n.s-a,p.e-a),s[0],s[1],s[4]]]:[]})};
function kvSanger(x){
  const nk=x.id+'|'+lyNr+'|'+(x.sp?.length??'')+'|'+(x.sang||'');if(kvSK===nk)return kvSL;kvSK=nk;const R=[],logg=()=>{try{return kvLogg(x)}catch{return[]}},L=x.sp||(x.sang?[[0,x.l,...x.sang]]:logg());
  for(const[a,b,t,ar,ap]of L){if(!t||catOf(ap||'Spotify')===HIDE||b-a<1)continue;const q=R.at(-1);if(q&&q[2]===t&&q[3]===ar&&a-q[1]<2)q[1]=b;else R.push([a,b,t,ar||'',''])}
  if(R.length){const M=new Map;for(const v of store.lytt||[])if(v?.[3]){const k=v[0].slice(0,120)+'\n'+v[1].slice(0,120);if(!M.has(k))M.set(k,v)}for(const v of R){const h=M.get(v[2]+'\n'+v[3]);if(h){v[2]=h[0];v[3]=h[1];v[4]=h[3]}}}
  return kvSL=R;
}
const kvBi=v=>omsl(v[3],v[4]||v[2]),kvSangTid=s=>oqLen(Math.floor(s)),kvSangNr=t=>kvSL.findIndex(v=>t>=v[0]&&t<v[1]);
// Raden under videoen. Den følger med mens videoen går, og åpner sangen i Music.
function kvSangTegn(t){
  const e=$('klvs');if(!e||!kvSL.length)return;const i=kvSL.length===1&&oqX.sang&&!oqX.sp?0:kvSangNr(t),v=kvSL[i];if(e.dataset.i===String(i))return;const ny='i'in e.dataset;e.dataset.i=i;
  const inn=v?`${kvBi(v)}<span><b>${esc(v[2])}</b><small>${esc(v[3])}</small></span>`:`<span class="klvtom">${ic('music')}</span><span>No music here</span>`;$('klvsr').innerHTML=v?.[3]?`<a href="${sangAdr(v[3],v[2])}">${inn}${ic('chevron-right')}</a>`:`<div>${inn}</div>`;
  if(ny&&!matchMedia('(prefers-reduced-motion:reduce)').matches)$('klvsr').firstElementChild.animate([{opacity:0},{opacity:1}],{duration:220,easing:'ease-out'});
  for(const b of document.querySelectorAll('.klvsl [data-nr]')){const her=b.dataset.nr===String(i);if(her===b.hasAttribute('aria-current'))continue;if(her)b.setAttribute('aria-current','true');else b.removeAttribute('aria-current');const l=b.parentElement;if(her&&!l.matches(':hover'))l.scrollTo({top:b.offsetTop-l.clientHeight/2+b.offsetHeight/2,behavior:ny?'smooth':'auto'})}
  settAlbum();
}
const kvSangRad=()=>kvSL.length?`<div class="klvs" id="klvs"><div id="klvsr"></div>${kvSL.length>1?`<span>${kvKnapp('klvsteg','skip-back','The song before','data-id="-1"',' uten')}${kvKnapp('klvsteg','skip-forward','The next song','data-id="1"',' uten')}</span>`:''}</div>`:'';
// Øyeblikkene i opptaket: kamper, trekk, dagens oppgaver og energien, med sekundet de er lest. To like tettere enn ti sekunder er det samme.
function kvOy(x){
  const M=Array.isArray(clLest[x.id]?.o)?clLest[x.id].o.filter(o=>Array.isArray(o)&&Number.isFinite(o[1])):[],g=gachaInfo(x.n),sr=SVSPILL.test(x.n),R=[];
  for(const[k,t,v,tak]of M)if(k==='e'){if(Number.isFinite(v))R.push({k,t,i:'zap',n:`${g?.[1]?.[0]||'Energy'} ${nf(v)}${tak?` of ${nf(tak)}`:''}`})}else if(k==='d')R.push({k,t,i:'circle-check',n:sr?'Daily Training done':'Dailies done'});else if(k==='p')R.push({k,t,i:'sparkles',v});
  const K=sr?svData(x.n)?.K||[]:[];for(const k of K)if(k.id===x.id&&Number.isFinite(k.t))R.push({k:'k',t:k.t,i:'swords',n:k.hva+(k.sum===null?'':', '+nf(k.sum))});for(const e of gkL)if(e.type==='kamp'&&e.id===x.id&&Number.isFinite(e.t))R.push({k:'k',t:Math.max(0,e.t-(e.d?.sek||0)),i:'swords',n:'Fight'});
  const U=[];for(const r of R.sort((a,b)=>a.t-b.t)){const f=U.findLast(u=>u.k===r.k&&u.n===r.n&&r.t-u.til<10);if(f){f.til=r.t;if(r.k==='p')f.v=f.v&&r.v?f.v+r.v:0}else U.push({...r,til:r.t})}
  for(const u of U)if(u.k==='p')u.n=u.v?fl(u.v,'pull'):'Pulls';return U.filter(u=>u.t<=x.l+1);
}
// På linjen står de som får plass. Et klipp du lagret selv, går foran, og energien står bare i listen.
const kvOyMerker=x=>{const P=x.m.slice(0,60).map(t=>t/x.l*100);return kvOy(x).filter(o=>o.k!=='e').map(o=>{const p=Math.min(100,o.t/x.l*100);if(P.some(q=>Math.abs(q-p)<3.4))return'';P.push(p);return`<button data-do="klvoy" data-id="${o.t}" tabindex="-1" style="left:${p.toFixed(2)}%" aria-label="${esc(o.n)} at ${oqLen(o.t)}">${ic(o.i)}</button>`}).join('')};
function kvOyTegn(t){let her=null;const L=document.querySelectorAll('.klvsl [data-oy]');if(!L.length)return;for(const b of L)if(+b.dataset.id<=t+.1)her=b;for(const b of L)if((b===her)!==b.hasAttribute('aria-current')){if(b!==her){b.removeAttribute('aria-current');continue}b.setAttribute('aria-current','true');const l=b.parentElement;if(!l.matches(':hover'))l.scrollTop=b.offsetTop-l.clientHeight/2+b.offsetHeight/2}}
// Blir opptaket lest mens du ser på det, kommer øyeblikkene inn uten at videoen røres.
function kvOyNy(){if(page!=='klippvis'||!oqX||!$('klvoy'))return;const n=kvOyMerker(oqX),e=document.querySelector('.klvl'),L=JSON.stringify(kvOy(oqX));if(!e||e.dataset.oy===undefined||kvOySist===L)return;$('klvoy').innerHTML=n;kvSideNy()}
/* ---------- Fortsett der du slapp ---------- */
// Sekundet du sluttet å se en hel økt, på denne PC-en. Bare når du er mer enn ett minutt inn og det er mer enn ett minutt igjen.
let kvStartet='',kvSted=(()=>{try{const o=JSON.parse(localStorage.getItem('altmulig-klippsted'));return o&&typeof o==='object'&&!Array.isArray(o)?o:{}}catch{return{}}})(),kvStedSist=0;
const kvStedFor=x=>{const t=x.type==='okt'&&!x.u?kvSted[x.id]:0;return Number.isFinite(t)&&t>60&&x.l-t>60?t:0};
function kvHuskSted(){
  const v=oqV()||kvEl?.querySelector('#oqv'),x=oqX;if(!v||!x||x.type!=='okt'||x.u||kvKutt||v.readyState<1)return;const t=Math.floor(v.currentTime),L=kvLen(x),{[x.id]:_,...r}=kvSted,ny=t>60&&L-t>60;if(!ny&&_===undefined)return;
  kvSted=ny?{...r,[x.id]:t}:r;const N=Object.keys(kvSted);for(const n of N.slice(0,Math.max(0,N.length-300)))delete kvSted[n];try{localStorage.setItem('altmulig-klippsted',JSON.stringify(kvSted))}catch{}
}
// Før Clips tegnes, så linjen er der med en gang.
for(const h of['pagehide','hashchange'])addEventListener(h,()=>{if(kvEl)kvHuskSted()});
/* ---------- Et bilde fra videoen ---------- */
let kvBiTid=0;const kvBiBort=()=>{clearTimeout(kvBiTid);$('klvbk')?.remove()};
async function kvBildeTa(){
  const v=oqV(),x=oqX,b=$('klvbi');if(!v||!x||v.readyState<2)return;v.pause();const t=v.currentTime,c=document.createElement('canvas');c.width=320;c.height=Math.round(320*(v.videoHeight/v.videoWidth||.5625));try{c.getContext('2d').drawImage(v,0,0,c.width,c.height)}catch{}b.disabled=true;
  try{const r=JSON.parse(await oqGjor('opptakbildefra:',x.id+'|'+t.toFixed(3),'Couldn’t take the picture'));sbSist=0;hentSkjerm();if(oqX!==x||!$('klvm'))return;kvBiBort();const e=document.createElement('div');e.id='klvbk';e.setAttribute('role','status');e.append(c);e.insertAdjacentHTML('beforeend',`<div><b>${r.k?'Picture saved and copied':'Picture saved'}</b><button class="bt" data-do="klvbvis" data-id="${esc(r.id)}">Show it</button></div>`);$('klvp2')?.append(e);
    const vent=()=>{kvBiTid=setTimeout(()=>e.matches(':hover,:focus-within')?vent():kvBiBort(),7e3)};vent()}
  catch{}finally{if(b.isConnected)b.disabled=false}
}
let kvOySist='';
const kvSideNy=()=>{const e=document.querySelector('.klvl');if(!e)return;e.outerHTML=kvSide(oqX);if($('klvs'))delete $('klvs').dataset.i;kvTegn();for(const b of document.querySelectorAll('.klvl [data-oq]'))OQB.has(b.dataset.oq)?oqSettBilde(b):OQK.push(b.dataset.oq);oqKjor()};
const kvSide=x=>{const O=x.u?[]:kvOy(x),F=[...(O.length?[['o','Moments']]:[]),...(kvSL.length>1&&!x.u?[['s','Songs']]:[])];kvOySist=JSON.stringify(O);F.push(['k',F.length>1?'Clips':'More clips']);const na=(F.find(f=>f[0]===kvHoyre)||F[0])[0],sanger=na==='s',liste=na!=='k';return`<aside class="klvl${liste?' sanger':''}" data-oy aria-label="${{o:'Moments',s:'Songs',k:'More clips'}[na]}">${F.length>1?`<div class="ss" role="group" aria-label="What to show">${F.map(([k,t])=>`<button data-do="klvhoyre" data-id="${k}" aria-pressed="${na===k}">${t}</button>`).join('')}</div>`:''}${na==='o'?`<div class="klvsl oyl">${O.map(o=>`<button data-do="klvoy" data-oy data-id="${o.t}"><i>${ic(o.i)}</i><span><b>${esc(o.n)}</b></span><em>${oqLen(o.t)}</em></button>`).join('')}</div>`:sanger?`<div class="klvsl">${kvSL.map((v,i)=>`<button data-do="klvsang" data-id="${v[0]}" data-nr="${i}">${kvBi(v)}<span><b>${esc(v[2])}</b><small>${esc(v[3])}</small></span><em>${kvSangTid(v[0])}</em></button>`).join('')}</div>`:kvNeste(x).map(y=>`<div class="${y.id===x.id?'na':''}"${y.id===x.id?' aria-current="true"':''}>${oqBilde(y)}<b>${esc(kvNavn(y))}</b><small class="m">${oqTid(y)}</small></div>`).join('')}</aside>`};
// De neste klippene, med samme søk og filter som på Clips. Er du nær slutten, begynner den forfra.
const kvNeste=x=>{const L=oqUtvalg(),i=L.findIndex(y=>y.id===x.id),A=i<0?[x,...L]:[...L.slice(i),...L.slice(0,i)];return A.slice(0,8)};
function klippvisside(){
  oqLes();const id=kvHer(),x=oqFinn(id);if(oqX?.id!==id||x&&!x.u!==!oqX.u){kvPekUt();if(kvEl)kvHuskSted();kvBiBort();kvStartet=x&&!kvFra&&kvStedFor(x)?id:'';kvEkstraUt();kvKutt=null;kvEl=null;kvFart=1;kvKam=true;kvMer=false;kvHoyre=''}oqX=x||null;
  if(!x)return[OQL?'Clip not found':'Clips','','',`<section>${OQL?tomSide('video','It isn’t here','It may have been moved or deleted.',`<button class="bt" data-do="klvtilbake">Back to Clips</button>`):empty('Looking for your clips…')}</section>`];
  kvSanger(x);const kn=kvKutt?`<button class="bt" data-do="klvavbryt">Cancel</button><button class="bt bk" id="oqlag" data-do="oqlag">${ic('scissors')}Save clip</button>`:`${x.type==='okt'?kvKnapp('oqhold','star',x.hold?'Kept. MAYA never deletes it':'Keep it, so MAYA never deletes it',`id="oqho" data-id="${x.id}" aria-pressed="${!!x.hold}"`):''}${kvKnapp('oqdel','download','Copy to share, saved in Downloads',x.u?'disabled':'')}${kvKnapp('oqslett','trash-2','Delete')}<button class="bt bk" data-do="klvkutt"${x.l<2||x.u?' disabled':''}>${ic('scissors')}Cut</button>`;
  return[kvNavn(x),'',kn,`<div class="klv${kvSL.length&&!x.u?' mus':''}${x.u?' sky':''}"><div class="klvm" id="klvm"><div class="klvp2" id="klvp2"><div id="klvp"></div></div><div class="klvu">${kvLinje(x)}${kvKontroll(x)}</div></div><div class="klvo2"><div class="klvsvar" id="klvsvar"></div>${x.u?'':kvSangRad()+kvOm(x)}</div>${kvSide(x)}</div>`];
}
// Etter tegning: videoen settes inn, og tittelen kan trykkes på for å gi klippet et navn.
function settKlippvis(){
  if(!kvRolig()&&!$('klvp')){if(kvEl)kvSlutt();return}const x=oqX,ny=!kvEl,spilte=kvEl?.querySelector('#oqv')?.paused===false;
  if(ny){const t=document.createElement('template');t.innerHTML=kvRamme(x);kvEl=t.content.firstElementChild}$('klvp').replaceWith(kvEl);const v=oqV(),k=$('oqk');if(!ny&&spilte)v?.play().catch(()=>{});
  const h=document.querySelector('#head h1');if(h)h.innerHTML=`${spillIko(medNavn(x.n))}<button class="klvnavn${kvNavn(x).length>28?' langt':''}" data-do="klvnavn" title="Change the name"><span>${esc(kvNavn(x))}</span></button>`;
  if(x.u){oqSettBilde(kvEl.querySelector('.oqb'));kvEl.querySelector('.klvhent').dataset.h=kvHent(x);$('klvtid').innerHTML=`0:00 <em>/ ${oqLen(x.l)}</em>`;for(const e of document.querySelectorAll('.klvc button,.klvc input'))e.disabled=true;const t=$('klvt');t.removeAttribute('tabindex');t.setAttribute('aria-disabled','true');t.querySelectorAll('button').forEach(b=>b.disabled=true);$('klvsp').innerHTML=ic('play');kvFra=0;return}
  if(ny){adSpilt(x.id);if(kvFra)v.currentTime=kvFra;else if(kvStartet===x.id)v.currentTime=kvStedFor(x);kvFra=0;kvStedSist=Date.now();v.addEventListener('pause',kvHuskSted);v.addEventListener('timeupdate',()=>{if(Date.now()-kvStedSist>1e4){kvStedSist=Date.now();kvHuskSted()}});
    v.volume=kvLyd.v;v.muted=kvLyd.m;v.addEventListener('error',()=>{if(oqX===x)$('oqw').innerHTML='<p>Couldn’t play this one. It may have been moved or deleted.</p>'});
    // Rammen får samme form som videoen. Ellers vises det svarte bak den som en kant.
    v.addEventListener('loadedmetadata',()=>{kvSpor();if(v.videoWidth)$('oqw')?.style.setProperty('--f',v.videoWidth/v.videoHeight);kvTegn()});
    for(const h of['play','pause','timeupdate','seeked','volumechange'])v.addEventListener(h,kvTegn);v.addEventListener('play',kvGang);
    // Kameraet følger spillet. Det er en egen fil, og begynte litt før eller etter.
    if(k){const følg=()=>{const t=v.currentTime-(x.ka||0),ute=t<0||t>(k.duration||1e9);k.classList.toggle('ute',ute);if(ute)return k.pause();if(Math.abs(k.currentTime-t)>.25)k.currentTime=t;k.playbackRate=v.playbackRate;if(v.paused!==k.paused)v.paused?k.pause():k.play().catch(()=>{})};for(const h of['play','pause','seeked','timeupdate','ratechange'])v.addEventListener(h,følg)}
    v.addEventListener('click',()=>OQDO.klvspill())}
  if(!v)return;if(k)k.hidden=!kvKam;v.playbackRate=kvFart;kvDra();kvTegn();kvsTegn();if(kvKutt)kvFilm();
}
// Forlater du siden, skal ingenting spille videre.
function kvSlutt(){kvHuskSted();kvBiBort();kvPekUt();kvEkstraUt();for(const v of kvEl.querySelectorAll('video')){v.pause();v.removeAttribute('src');v.load()}kvEl=null;kvKutt=null;if(page!=='klippvis')oqX=null}
const kvGang=()=>{const v=oqV();if(!v||v.paused)return;kvTegn();requestAnimationFrame(kvGang)};
function kvTegn(){
  const v=oqV(),x=oqX;if(!v||!x||!$('klvtid'))return;const L=kvLen(x),t=v.currentTime,K=kvKutt;
  if(K&&!v.paused&&t>=K.b-.05&&!kvDrar)v.currentTime=K.a;
  const T=$('klvt');if(T){T.style.setProperty('--p',(t/L*100||0).toFixed(3)+'%');T.setAttribute('aria-valuemin',0);T.setAttribute('aria-valuemax',Math.round(L));T.setAttribute('aria-valuenow',Math.round(t));T.setAttribute('aria-valuetext',`${oqLen(t)} of ${oqLen(L)}`)}
  if(K&&$('klvr')){const p=s=>Math.max(0,Math.min(100,(s-K.r0)/(K.r1-K.r0)*100)),a=p(K.a),b=p(K.b);$('klvs1').style.width=a+'%';$('klvs2').style.width=100-b+'%';$('klvr').style.left=a+'%';$('klvr').style.right=100-b+'%';$('klva').style.left=a+'%';$('klvb').style.left=b+'%';$('klvn').style.left=p(t)+'%';for(const[e,s]of[[$('klva'),K.a],[$('klvb'),K.b]]){e.setAttribute('aria-valuemin',Math.round(K.r0));e.setAttribute('aria-valuemax',Math.round(K.r1));e.setAttribute('aria-valuenow',Math.round(s));e.setAttribute('aria-valuetext',oqLen(s))}}
  const n=K?`${oqLen(K.a)} to ${oqLen(K.b)} <em>${kvSek(K.b-K.a)}</em>`:`${oqLen(t)} <em>/ ${oqLen(L)}</em>`;if($('klvtid').innerHTML!==n)$('klvtid').innerHTML=n;
  kvSangTegn(t);kvOyTegn(t);
  const bytt=(e,i,t)=>{if(e&&e.dataset.i!==i){e.dataset.i=i;e.innerHTML=ic(i);e.title=t;e.setAttribute('aria-label',t)}};bytt($('klvsp'),v.paused?'play':'pause',v.paused?'Play':'Pause');bytt($('klvly'),v.muted||!v.volume?'volume-x':'volume-2',v.muted||!v.volume?'Turn the sound on':kvHarSpor(x)?'Sound':'Mute');
}
const kvSek=s=>s<59.5?fl(Math.round(s),'second'):oqVar(s),kvHopp=t=>{const v=oqV();if(v)v.currentTime=Math.max(0,Math.min(kvLen(oqX)-.05,t));kvTegn()};
// Drar i tidslinjen, eller i håndtakene når du klipper. Et klipp er minst ett sekund.
const kvSett=(h,t)=>{const K=kvKutt;if(h==='a')K.a=Math.max(K.r0,Math.min(t,K.b-1));else K.b=Math.min(K.r1,Math.max(t,K.a+1));kvHopp(h==='a'?K.a:Math.max(K.a,K.b-.1))};
function kvDra(){
  const F=$('klvt')||$('klvf');if(!F||F.dataset.klar)return;F.dataset.klar=1;let h='',spilte=false;const tid=e=>{const r=F.getBoundingClientRect(),p=Math.max(0,Math.min(1,(e.clientX-r.left)/r.width));return kvKutt?kvKutt.r0+p*(kvKutt.r1-kvKutt.r0):p*kvLen(oqX)},flytt=e=>h==='t'?kvHopp(kvKutt?Math.max(kvKutt.a,Math.min(kvKutt.b,tid(e))):tid(e)):kvSett(h,tid(e));
  F.addEventListener('pointerdown',e=>{if(e.button||e.target.closest('[data-do]'))return;h=e.target.id==='klva'?'a':e.target.id==='klvb'?'b':'t';const v=oqV();if(!v)return;spilte=!v.paused;v.pause();kvDrar=true;F.setPointerCapture(e.pointerId);(h==='t'?F:e.target).focus?.({preventScroll:true});if(h==='t')flytt(e);e.preventDefault()});
  F.addEventListener('pointermove',e=>{if(F.id==='klvt'&&e.pointerType!=='touch')e.target.closest('[data-do]')?kvPekUt():kvPek(e);if(h)flytt(e)});if(F.id==='klvt')F.addEventListener('pointerleave',kvPekUt);for(const n of['pointerup','pointercancel'])F.addEventListener(n,()=>{if(!h)return;if(h==='b')kvHopp(kvKutt.a);h='';kvDrar=false;if(spilte)oqV()?.play().catch(()=>{})});
}
// Bildet og tiden der musa står på tidslinjen. Bildene hentes ett om gangen i en egen video, og det nyeste stedet vinner. Videoen kastes når musa går ut.
let kvPV=null,kvPT=null;
function kvPek(e){
  const T=$('klvt'),P=$('klvpek');if(!T||!P||oqX?.u)return;const r=T.getBoundingClientRect(),p=Math.max(0,Math.min(1,(e.clientX-r.left)/r.width)),t=p*kvLen(oqX),b=P.offsetWidth||200;
  P.hidden=false;P.style.left=Math.max(0,Math.min(r.width-b,p*r.width-b/2))+'px';P.lastElementChild.textContent=oqLen(t);kvPT=t;if(!kvPV){const v=kvPV=document.createElement('video');v.muted=true;v.preload='auto';v.src=`app://alt/opptak/${oqX.id}.mp4`;v.addEventListener('loadeddata',()=>kvPekNeste(v),{once:true});v.addEventListener('seeked',()=>{const c=$('klvpek')?.firstElementChild;if(v!==kvPV||!c)return;c.getContext('2d').drawImage(v,0,0,320,180);c.dataset.klar=1;v.opptatt=false;kvPekNeste(v)})}else kvPekNeste(kvPV);
}
function kvPekNeste(v){if(v!==kvPV||v.opptatt||v.readyState<1||kvPT===null)return;const t=Math.min(v.duration-.1,Math.max(0,kvPT));kvPT=null;v.opptatt=true;v.currentTime=t}
function kvPekUt(){const P=$('klvpek');if(P){P.hidden=true;delete P.firstElementChild.dataset.klar}if(kvPV){const v=kvPV;kvPV=null;v.removeAttribute('src');v.load()}}
// Tolv bilder fra det som vises i tidslinjen når du klipper. De hentes ett om gangen, i en egen video som kastes etterpå.
async function kvFilm(){
  const K=kvKutt,x=oqX,C=[...document.querySelectorAll('#klvf canvas')],n=x.id+K.r0;if(K.film){K.film.forEach((b,i)=>C[i]?.getContext('2d').drawImage(b,0,0,160,90));if(K.film.length===12)return}if(K.henter)return;K.henter=true;
  const v=document.createElement('video');v.muted=true;v.preload='auto';v.src=`app://alt/opptak/${x.id}.mp4`;const paa=(h,ms=8e3)=>new Promise((r,j)=>{const t=setTimeout(()=>j(Error('TID')),ms);v.addEventListener(h,()=>{clearTimeout(t);r()},{once:true})});K.film=[];
  try{await paa('loadeddata');for(let i=0;i<12&&kvKutt===K;i++){const p=paa('seeked');v.currentTime=Math.min(v.duration-.1,K.r0+(i+.5)/12*(K.r1-K.r0));await p;const c=document.createElement('canvas');c.width=160;c.height=90;c.getContext('2d').drawImage(v,0,0,160,90);K.film.push(c);document.querySelectorAll('#klvf canvas')[i]?.getContext('2d').drawImage(c,0,0)}}catch{}finally{v.removeAttribute('src');v.load()}
}
document.addEventListener('input',e=>{if(e.target.id!=='klvvol')return;const v=oqV();if(!v)return;v.volume=+e.target.value;v.muted=false;kvLagreLyd()});
const kvLagreLyd=()=>{const v=oqV();kvLyd={v:v.volume,m:v.muted};try{localStorage.setItem('altmulig-klipplyd',JSON.stringify(kvLyd))}catch{}};
// Mellomrom, piltastene, M og F, komma og punktum for ett bilde om gangen, og I og O for start og slutt når du klipper, så lenge du ikke skriver eller står på noe annet som bruker dem.
document.addEventListener('keydown',e=>{
  if(page!=='klippvis'||!oqV()||$('dlg').open||e.ctrlKey||e.altKey||e.metaKey||e.target.closest?.('input,select,textarea,#top'))return;const h=e.target.id,pil={ArrowLeft:-1,ArrowRight:1}[e.key];
  if(pil){if(h==='klva'||h==='klvb')kvSett(h[3],(h==='klva'?kvKutt.a:kvKutt.b)+pil*(e.shiftKey?5:1));else kvHopp(oqV().currentTime+pil*5)}else if(e.key===' '&&!e.target.closest('button,a')||e.key===' '&&/^klv[abt]$/.test(h))OQDO.klvspill();else if((e.key===','||e.key==='.')&&!e.target.closest('button,a')){oqV().pause();kvHopp(oqV().currentTime+(e.key==='.'?1:-1)/30)}else if(kvKutt&&/^[io]$/.test(e.key))kvSett(e.key==='i'?'a':'b',oqV().currentTime);else if(e.key==='m')kvStum();else if(e.key==='f')OQDO.oqfull();else if(e.key==='Escape'&&kvKutt&&!document.fullscreenElement)OQDO.klvavbryt();else return;e.preventDefault()});
// I fullskjerm forsvinner kontrollene når musa er i ro.
document.addEventListener('pointermove',()=>{const m=$('klvm');if(!m)return;m.classList.remove('ro');clearTimeout(kvRo);if(document.fullscreenElement===m)kvRo=setTimeout(()=>{if(!oqV()?.paused&&!kvDrar)m.classList.add('ro')},2500)});
document.addEventListener('fullscreenchange',()=>{const m=$('klvm'),b=m?.querySelector('[data-do=oqfull]');m?.classList.remove('ro');if(b){const i=document.fullscreenElement?'minimize':'maximize';b.innerHTML=ic(i);b.title=document.fullscreenElement?'Leave full screen':'Full screen';b.setAttribute('aria-label',b.title)}});
const kvStum=()=>{const v=oqV();if(!v)return;if(!v.volume){v.volume=1;$('klvvol').value=1;v.muted=false}else v.muted=!v.muted;kvLagreLyd()};
const KVDO={skyhent:()=>{const b=document.querySelector('#klvhent button');if(b)b.disabled=true;skyHent(oqX.id).finally(()=>{if(b?.isConnected)b.disabled=false})},skyavbryt:()=>skyAvbryt(oqX.id),klvtilbake:()=>clGaa(oqType,oqSpill,oqSok,oqMer),
  klvspill:()=>{const v=oqV();if(!v)return;if(v.paused){if(kvKutt&&(v.currentTime<kvKutt.a||v.currentTime>=kvKutt.b-.1))v.currentTime=kvKutt.a;v.play().catch(()=>{})}else v.pause()},
  // Har klippet flere kilder, åpner knappen valget av lyd. Er lyden av, slår den på, som før. M demper alltid.
  klvlyd:()=>{const v=oqV();if(v&&(v.muted||!v.volume)||!kvHarSpor(oqX))return kvStum();if(!kvSporLukk()){$('klvspor').hidden=false;$('klvly').setAttribute('aria-expanded','true')}},
  klvfart:()=>{const L=[1,1.5,2,.25,.5];kvFart=L[(L.indexOf(kvFart)+1)%L.length];oqV().playbackRate=kvFart;$('klvfa').textContent=kvFart+'x'},
  klvmer:()=>{kvMer=!kvMer;$('klvo').hidden=!kvMer;document.querySelector('[data-do=klvmer]').setAttribute('aria-expanded',kvMer)},
  // Er videoen lang, vises ti minutter rundt der du er, så håndtakene kan settes nøyaktig.
  klvkutt:()=>{const x=oqX,L=kvLen(x),t=oqV()?.currentTime||0,r0=L<=600?0:Math.max(0,Math.min(L-600,t-300)),r1=Math.min(L,r0+600),b=Math.min(r1,Math.max(t+Math.min(15,L/4),r0+Math.min(30,L/2)));kvKutt={r0,r1,a:Math.max(r0,b-Math.min(30,L/2)),b};draw();kvHopp(kvKutt.a)},
  klvavbryt:()=>{kvKutt=null;draw()},
  oqlag:()=>{const x=oqX,K=kvKutt;kvKutt=null;draw();say('Saving the clip…');oqGjor('opptaksnitt:',JSON.stringify({id:x.id,a:Math.round(K.a*100)/100,b:Math.round(K.b*100)/100}),'Couldn’t save the clip').then(()=>{oqNr=-1;oqVent=0;say('The clip is saved.')}).catch(()=>{})},
  klvnavn:()=>{const x=oqX,h=document.querySelector('#head h1'),k=h.querySelector('.klvnavn');const i=document.createElement('input');i.className='in klvinn';i.id='oqnavn';i.maxLength=80;i.placeholder=vis(x.n);i.setAttribute('aria-label','Name');i.autocomplete='off';i.value=x.navn||'';k.replaceWith(i);i.focus();i.select();let av=false;i.addEventListener('keydown',e=>{if(e.key==='Enter')i.blur();else if(e.key==='Escape'){av=true;i.blur()}});i.addEventListener('blur',()=>{const n=i.value.trim().replace(/\s+/g,' ');if(!av&&n!==(x.navn||'')){const før=x.navn;x.navn=n;oqGjor('opptaknavn:',x.id+'|'+n,'Couldn’t save the name').catch(()=>{x.navn=før;if(page==='klippvis')draw()})}if(page==='klippvis')draw()},{once:true})},
  klvfra:()=>{kvStartet='';kvHopp(0);document.querySelector('.klvfra')?.remove();oqV()?.play().catch(()=>{})},klvbilde:kvBildeTa,klvbvis:id=>{kvBiBort();sbAapne(id)},
  klvhoyre:k=>{kvHoyre=k;kvSideNy();document.querySelector(`.klvl [data-id="${k}"]`)?.focus()},
  klvoy:t=>{kvHopp(+t);oqV()?.play().catch(()=>{})},
  klvsang:t=>{kvHopp(+t+.05);oqV()?.play().catch(()=>{})},
  // Forrige går til starten av sangen du er i, og rett etter starten til den før, som i Spotify.
  klvsteg:d=>{const t=oqV()?.currentTime||0,v=+d>0?kvSL.find(v=>v[0]>t):kvSL.findLast(v=>v[0]<t-3)||kvSL[0];if(v)kvHopp(v[0]+.05)},
  oqhopp:t=>{kvHopp(+t-20);oqV()?.play().catch(()=>{})},oqfull:()=>document.fullscreenElement?document.exitFullscreen():$('klvm').requestFullscreen().catch(()=>{}),
  oqkam:()=>{kvKam=!kvKam;const k=$('oqk');if(k)k.hidden=!kvKam;$('oqkb').setAttribute('aria-pressed',kvKam)}};
