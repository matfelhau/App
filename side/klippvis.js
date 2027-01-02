/* Siden der ett klipp spilles av: videoen, tidslinjen og kontrollene, og de neste klippene ved siden av. Settes inn foran start.js av build.py. Listen over klipp ligger i klipp.js. */
// Adressen er #klippvis/<id>. Videoen flyttes med når siden tegnes på nytt, så den aldri begynner forfra.
// kvFra er sekundet videoen skal begynne på, når du kommer fra et bestemt sted i den. kvStopp er biten du valgte på Moments: {id,a,b}. Videoen stopper der den slutter, én gang.
let kvFra=0,kvStopp=null,oqX=null,kvEl=null,kvKutt=null,kvMer=false,kvKam=true,kvRo=0,kvDrar=false,kvBilder='',kvFart=1,kvLyd=(()=>{try{const v=JSON.parse(localStorage.getItem('altmulig-klipplyd'));return{v:v.v>=0&&v.v<=1?v.v:1,m:v.m===true}}catch{return{v:1,m:false}}})();
const kvHer=()=>page==='klippvis'?location.hash.split('/')[1]||'':'',oqVis=id=>{location.hash='klippvis/'+id+(kvFra&&oqFinn(id)?.ku?'/play':'')},oqV=()=>$('oqv'),kvNavn=x=>x.navn||oqAuto(x)||vis(x.n),kvLen=x=>oqV()?.duration||x.l;
const kvRolig=()=>page==='klippvis'&&kvtPaa()?$('kvtm')?.dataset.t===kvtTegn():page==='klippvis'&&!!oqX&&oqX.id===kvHer()&&!!$('oqw')&&(y=>!y||!y.u===!oqX.u)(oqFinn(oqX.id));
// Ligger videoen bare i skyen, står bildet der den pleier å være, med knappen som henter den. Framdriften står i knappen.
const skyB=x=>OQS?.ub?.[x.id]||x.b,skyHent=id=>desk.fs.writeFile('skyhent:',id).then(()=>desk.fs.readFile('sky:','utf8')).then(skyStatus).catch(e=>say(SKYFEIL[skyKode(e)]||SKYFEIL.nett)),skyAvbryt=id=>desk.fs.writeFile('skyhent:',id+'|0').then(()=>desk.fs.readFile('sky:','utf8')).then(skyStatus).catch(e=>say(grunn(e))),
  kvHent=x=>{const p=OQS?.ned?.[x.id],f=OQS?.nedfeil?.[x.id];return p===undefined?`${f?`<p role="alert">${SKYFEIL[f]||SKYFEIL.nett}</p>`:`<p>${ic('cloud')}Only in the cloud</p>`}<button class="bt bk" data-do="skyhent">${ic('download')}${f?'Try again':'Get it back'}, ${oqGB(skyB(x))}</button>`:`<p>${ic('cloud')}Only in the cloud</p><button class="bt bk henter" data-do="skyavbryt" style="--p:${Math.max(0,p)}%" aria-label="Stop getting it back"><span>${p<0?BJ?.hvorfor==='spill'||playing()?'Waiting until the game is closed':BJ?.pause?'Waiting, the queue is paused':'Starting…':`Getting it back, ${p}%`}</span>${ic('x')}</button>`},
  kvHentNy=()=>{const e=$('klvhent'),x=oqX;if(!e||!x?.u)return;const h=kvHent(x);if(e.dataset.h===h)return;const fok=e.contains(document.activeElement);/* Bare tallet er nytt: knappen blir stående, så et trykk aldri faller mellom to. */const b=e.querySelector('.henter'),p=OQS?.ned?.[x.id];e.dataset.h=h;if(b&&p>=0){b.style.setProperty('--p',p+'%');b.firstElementChild.textContent=`Getting it back, ${p}%`;return}e.innerHTML=h;if(fok)e.querySelector('button')?.focus({preventScroll:true})};
const kvRamme=x=>x.u?`<div class="oqw sky" id="oqw"><div class="oqb" data-oq="${x.id}" aria-hidden="true"><i></i></div><div class="klvhent" id="klvhent">${kvHent(x)}</div></div>`:`<div class="oqw" id="oqw"><video id="oqv" preload="auto" autoplay disablepictureinpicture src="app://alt/opptak/${x.id}.mp4" aria-label="${esc(kvNavn(x))}"></video>${x.k?`<video id="oqk" class="${x.ks||'oh'} ${x.kb||'vanlig'}"${oqPosOk(x.kp)?` style="${oqStil(x.kp)}"`:''} muted src="app://alt/opptak/${x.id}-k.mp4" aria-label="Your camera"></video>`:''}</div>`;
const kvKnapp=(k,i,t,o='',c='')=>`<button class="bt ikon${c}" data-do="${k}" aria-label="${t}" title="${t}" ${o}>${ic(i)}</button>`;
const kvLinje=x=>kvKutt?`<div id="klvrh">${kvRad()}</div><div class="klvf" id="klvf">${kvRuter()}<p id="klvs1"></p><p id="klvs2"></p><div id="klvbr"></div><div id="klvr"></div><button id="klva" class="klvg" role="slider" aria-label="Start of the clip"></button><button id="klvb" class="klvg" role="slider" aria-label="End of the clip"></button><i id="klvn"></i></div>`:`<div class="klvt" id="klvt" role="slider" tabindex="0" aria-label="Position in the video"><u></u>${kvBorteMerker(x)}<s></s><span id="klvpek" hidden><canvas width="320" height="180"></canvas><b></b></span>${x.m.slice(0,60).map(t=>`<button data-do="oqhopp" data-id="${t}" style="left:${Math.min(100,t/x.l*100).toFixed(2)}%" aria-label="You saved a clip at ${oqLen(t)}" title="You saved a clip at ${oqLen(t)}">${ic('scissors')}</button>`).join('')}<span id="klvoy">${kvOyMerker(x)}</span>${kvLuPaa(x)?'<i id="klvlr" aria-hidden="true"></i>':''}</div>${kvLuPaa(x)?kvLuRamme():''}`;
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
const kvKontroll=x=>`<div class="klvc">${kvKnapp('klvspill','pause','Pause','id="klvsp"',' uten')}<span id="klvtid"></span>${kvKutt?`<button class="bt" id="klvny" data-do="klvny">${ic('plus')}Add a part</button>`:`<span class="m klvdag">${oqTid(x)}</span><span class="m klvdag" id="klvsky" data-id="${x.id}">${kvSky(x)}</span>`}${kvStartet===x.id?`<button class="bt uten klvfra" data-do="klvfra">${ic('rotate-ccw')}<span>Start over</span></button>`:''}<span class="klvh"><span class="klvlr">${kvKnapp('klvlyd','volume-2','Mute',`id="klvly"${kvHarSpor(x)?' aria-expanded="false" aria-controls="klvspor"':''}`,' uten')}${kvHarSpor(x)?`<span class="klvspor" id="klvspor" role="group" aria-label="Sound" hidden>${x.spor.map(s=>`<label>${ic(KVSPOR[s]||'volume-2')}<b>${esc(s)}</b><input type="checkbox" class="sw" role="switch" data-spor="${esc(s)}"${x.lydav?.includes(s)?'':' checked'}></label>`).join('')}<small>Also when you share it</small></span>`:''}</span><input type="range" id="klvvol" min="0" max="1" step="0.05" value="${kvLyd.v}" aria-label="Volume">${kvKnapp('klvbilde','image','Take a picture of this','id="klvbi"',' uten')}<button class="bt uten" data-do="klvfart" id="klvfa" title="Speed" aria-label="Speed">${kvFart}x</button>${x.k?kvKnapp('oqkam','video','Camera',`id="oqkb" aria-pressed="${kvKam}"`,' uten'):''}${kvKnapp('klvmer','ellipsis','More about this video',`aria-expanded="${kvMer}"`,' uten')}${kvKnapp('oqfull','maximize','Full screen','',' uten')}</span></div>`;
const kvOm=x=>`<div class="klvo" id="klvo"${kvMer?'':' hidden'}><div class="klvi"><span class="m">${esc(vis(x.n))}, ${oqVar(x.l)}, ${oqGB(x.b)}. ${x.spor?.length?`Sound: ${esc(x.spor.join(', ')).replace('Game','game').replace('Microphone','microphone')}`:'No sound'}</span><span class="klvok">${kvkKan(x)?`<button class="bt" data-do="klvkrymp">${ic('scissors')}Keep the best parts</button>`:''}<button class="bt" data-do="oqmappe">${ic('folder-open')}Show in folder</button></span></div>${obDel(x)}</div>`;
// Sangene som spilte: [fra, til, sang, artist, album], i sekunder fra starten av videoen. Nye opptak har dem i `sp`. Et eldre klipp har bare `sang`, den som gikk da det ble lagret.
// Ellers brukes loggen over avspillinger, men bare når neste sang begynte idet denne sluttet. Da kan den ikke ha stått på pause underveis. Alt annet er usikkert og vises ikke.
let kvSK='',kvSL=[],kvHoyre='';
const kvLogg=x=>{if(x.ku)return[];const a=x.s/1e3,b=a+x.l,T=[];for(let k=key(x.s-864e5),i=0;i<9&&+from(k)/1e3<b;i++,k=key(+from(k)+36*36e5))T.push(...lyDag(k));return T.flatMap((p,i)=>{const n=T[i+1],s=store.lytt[p.opprinnelig];return n&&p.e>a&&p.s<b&&p.m>=5&&n.s-p.e<=6&&n.s-p.e>=-15?[[Math.max(0,p.s-a),Math.min(x.l,n.s-a,p.e-a),s[0],s[1],s[4]]]:[]})};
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
  for(const b of document.querySelectorAll('.klvsl [data-nr]')){const her=b.dataset.nr===String(i);if(her===b.hasAttribute('aria-current'))continue;if(her)b.setAttribute('aria-current','true');else b.removeAttribute('aria-current');const l=b.parentElement;if(her&&!l.matches(':hover'))l.scrollTo({top:b.offsetTop-l.clientHeight/2+b.offsetHeight/2,behavior:ny&&!glRolig()?'smooth':'auto'})}
  settAlbum();
}
const kvSangRad=()=>kvSL.length?`<div class="klvs" id="klvs"><div id="klvsr"></div>${kvSL.length>1?`<span>${kvKnapp('klvsteg','skip-back','The song before','data-id="-1"',' uten')}${kvKnapp('klvsteg','skip-forward','The next song','data-id="1"',' uten')}</span>`:''}</div>`:'';
// Øyeblikkene i opptaket: kamper, trekk, dagens oppgaver og energien, med sekundet de er lest. To like tettere enn ti sekunder er det samme.
function kvOy(x,raa){
  const M=Array.isArray(clLest[x.id]?.o)?clLest[x.id].o.filter(o=>Array.isArray(o)&&Number.isFinite(o[1])):[],g=gachaInfo(x.n),sr=SVSPILL.test(x.n),R=[];
  for(const[k,t,v,tak]of M)if(k==='e'){if(Number.isFinite(v))R.push({k,t,i:'zap',n:`${g?.[1]?.[0]||'Energy'} ${nf(v)}${tak?` of ${nf(tak)}`:''}`})}else if(k==='d')R.push({k,t,i:'circle-check',n:sr?'Daily Training done':'Dailies done'});else if(k==='p')R.push({k,t,i:'sparkles',v});
  const K=sr?svData(x.n)?.K||[]:[];for(const k of K)if(k.id===x.id&&Number.isFinite(k.t))R.push({k:'k',t:k.t,i:'swords',n:k.hva+(k.sum===null?'':', '+nf(k.sum))});for(const e of gkL)if(e.type==='kamp'&&e.id===x.id&&Number.isFinite(e.t))R.push({k:'k',t:e.t,i:'swords',n:'Fight'});
  const U=[],ned=u=>{if(!x.ku)return[u];const d=oqDel2(x,u.t,u.til);return d?[{...u,t:d[0],til:d[1]}]:[]};for(const r of R.sort((a,b)=>a.t-b.t)){const f=U.findLast(u=>u.k===r.k&&u.n===r.n&&r.t-u.til<10);if(f){f.til=r.t;if(r.k==='p')f.v=f.v&&r.v?f.v+r.v:0}else U.push({...r,til:r.t})}
  for(const u of U)if(u.k==='p')u.n=u.v?fl(u.v,'pull'):'Pulls';return raa?U:U.flatMap(ned).filter(u=>u.t<=x.l+1);
}
// På linjen står de som får plass. Et klipp du lagret selv, går foran, og energien står bare i listen.
const kvOyMerker=x=>{const P=x.m.slice(0,60).map(t=>t/x.l*100);return kvOy(x).filter(o=>o.k!=='e').map(o=>{const p=Math.min(100,o.t/x.l*100);if(P.some(q=>Math.abs(q-p)<3.4))return'';P.push(p);return`<button data-do="klvoy" data-id="${o.t}" tabindex="-1" style="left:${p.toFixed(2)}%" aria-label="${esc(o.n)} at ${oqLen(o.t)}">${ic(o.i)}</button>`}).join('')};
function kvOyTegn(t){let her=null;const L=document.querySelectorAll('.klvsl [data-oy]');if(!L.length)return;for(const b of L)if(+b.dataset.id<=t+.1)her=b;for(const b of L)if((b===her)!==b.hasAttribute('aria-current')){if(b!==her){b.removeAttribute('aria-current');continue}b.setAttribute('aria-current','true');const l=b.parentElement;if(!l.matches(':hover'))l.scrollTop=b.offsetTop-l.clientHeight/2+b.offsetHeight/2}}
// Blir opptaket lest mens du ser på det, kommer øyeblikkene inn uten at videoen røres.
function kvOyNy(){if(page!=='klippvis'||!oqX||!$('klvoy'))return;const n=kvOyMerker(oqX),e=document.querySelector('.klvl'),L=JSON.stringify(kvOy(oqX));if(!e||e.dataset.oy===undefined||kvOySist===L)return;$('klvoy').innerHTML=n;kvSideNy()}
/* ---------- Fortsett der du slapp ---------- */
// Sekundet du sluttet å se en hel økt, på denne PC-en. Bare når du er mer enn ett minutt inn og det er mer enn ett minutt igjen.
let kvStartet='',kvSted=(()=>{try{const o=JSON.parse(localStorage.getItem('altmulig-klippsted'));return o&&typeof o==='object'&&!Array.isArray(o)?o:{}}catch{return{}}})(),kvStedSist=0;
const kvStedN=x=>x.ku?x.id+'|'+x.ku.length+'|'+Math.round(x.l):x.id,kvStedFor=x=>{const t=x.type==='okt'&&!x.u?kvSted[kvStedN(x)]:0;return Number.isFinite(t)&&t>60&&x.l-t>60?t:0};
function kvHuskSted(){
  const v=oqV()||kvEl?.querySelector('#oqv'),x=oqX;if(!v||!x||x.type!=='okt'||x.u||kvKutt||v.readyState<1)return;const t=Math.floor(v.currentTime),L=kvLen(x),{[kvStedN(x)]:_,...r}=kvSted,ny=t>60&&L-t>60;if(!ny&&_===undefined)return;
  kvSted=ny?{...r,[kvStedN(x)]:t}:r;const N=Object.keys(kvSted);for(const n of N.slice(0,Math.max(0,N.length-300)))delete kvSted[n];try{localStorage.setItem('altmulig-klippsted',JSON.stringify(kvSted))}catch{}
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
/* ---------- Del ---------- */
// Discord tar 20 MB gratis og 50 MB med Nitro Basic. Kopien er litt mindre, og jo lengre klippet er, jo mindre blir bildet. Samme regning som delplan i program/src/opptak.js.
const KVDELMB={d:19,b:49},kvDelPlan=(mb,l)=>{const v=Math.min(12,mb*8/l*.97-.1);return v<.74?null:{h:v>=4.1?1080:720,f:v>=1.9?60:30,b:Math.min(mb,(v+.1)*l/8/.97)}},kvMB=n=>n>=1e3?oqGB(n*1e6):`${n<10?nf(Math.round(n*10)/10,1):nf(Math.round(n))} MB`;
let kvDelV=(()=>{try{const v=localStorage.getItem('altmulig-klippdel');return/^[dbfm]$/.test(v)?v:'d'}catch{return'd'}})();
const kvDelRader=x=>{const l=kvLen(x),h=Math.min(1080,oqV()?.videoHeight||0),mk=(k,i,n)=>{const p=kvDelPlan(KVDELMB[k],l);return{k,i,n,u:p?`${Math.min(p.h,h||p.h)}p, ${p.f} fps`:`Too long. Cut it to ${k==='d'?'3':'7'} minutes or less`,b:p?kvMB(p.b):'',av:!p}};
  return[mk('d','message-circle','Fits in Discord'),mk('b','message-circle','Discord Nitro Basic'),{k:'f',i:'video',n:'Full quality',u:h?h+'p':'',b:kvMB(14.6*l/8)},...(x.spor?.length&&x.lydav?.length!==x.spor.length?[{k:'m',i:'volume-2',n:'Only the sound',u:'MP3',b:kvMB(.192*l/8)}]:[])]};
const kvDelValgt=R=>(R.find(r=>r.k===kvDelV&&!r.av)||R.find(r=>!r.av)).k;
function kvDelVis(){const R=kvDelRader(oqX),v=kvDelValgt(R),e=$('klvdel')||document.createElement('div');e.id='klvdel';e.setAttribute('role','dialog');e.setAttribute('aria-label','Share');e.innerHTML=`<h3>Share</h3><div role="radiogroup" aria-label="Size">${R.map(r=>`<button role="radio" data-do="klvdelv" data-id="${r.k}" aria-checked="${r.k===v}" tabindex="${r.k===v?0:-1}"${r.av?' disabled':''}>${ic(r.i)}<span><b>${r.n}</b><small>${r.u}</small></span><em>${r.b}</em></button>`).join('')}</div><button class="bt bk" data-do="klvdelja">${ic('copy')}${v==='m'?'Copy the sound':'Copy the clip'}</button>`;if(!e.isConnected)document.querySelector('.klvdl').append(e);$('klvdb').setAttribute('aria-expanded','true')}
const kvDelLukk=fok=>{const e=$('klvdel');if(!e)return false;e.remove();const b=$('klvdb');b?.setAttribute('aria-expanded','false');if(fok)b?.focus();return true};
document.addEventListener('pointerdown',e=>{if(!e.target.closest?.('.klvdl'))kvDelLukk()},true);
document.addEventListener('keydown',e=>{if(!$('klvdel')||$('dlg').open)return;const pil={ArrowDown:1,ArrowUp:-1}[e.key];if(e.key==='Escape')kvDelLukk(true);else if(pil&&e.target.closest('#klvdel [role=radio]')){const L=[...document.querySelectorAll('#klvdel [role=radio]:not(:disabled)')],b=L[(L.indexOf(e.target)+pil+L.length)%L.length];KVDO.klvdelv(b.dataset.id)}else return;e.preventDefault();e.stopImmediatePropagation()},true);
// Fra menyen på et kort gjelder det du valgte sist. Er det for langt for Discord, blir det hele kvaliteten.
const kvDelLag=(x,kam,hva)=>{const v=KVDELMB[hva]&&!kvDelPlan(KVDELMB[hva],x.l)||hva==='m'&&!x.spor?.length?'f':hva;say(v==='m'?'Copying the sound…':'Making the copy. A long one takes a while…');return oqGjor('opptakdel:',`${x.id}|${x.k&&kam?1:''}${v==='f'?'':'|'+v}`,'Couldn’t make the copy').then(r=>say(r==='utklipp'?'The copy is in Downloads, and ready to paste.':'The copy is in Downloads.')).catch(()=>{})};
/* ---------- Økta et klipp kom fra ---------- */
// Samme spill, og hele klippet ligger inni økta. Økta må ligge på PC-en.
const kvMor=x=>x.type!=='klipp'||x.u||x.bi?null:(OQL||[]).find(y=>y.type==='okt'&&clNavn(y.n)===clNavn(x.n)&&y.s<=x.s+1500&&y.s+oqHel(y)*1e3>=x.s+x.l*1e3-2500)||null;
// Rett over til økta klippet er fra (valgt av Mathias 2.1.2027, kl-rettfra): bildet av den, en linje med alle klippene derfra, og «Watch from here» på samme sekund. Er økta borte, står ingenting.
const kvOkt=x=>{const o=x.fra&&!x.u&&(OQL||[]).find(y=>y.id===x.fra[0]&&!y.u);const i=(o,t)=>{const a=oqTil(o,t),b=oqTil(o,Math.min(oqHel(o),t+(x.bi?x.bi[0][1]-x.bi[0][0]:x.l)));return a===null||b===null?null:[o,a]};return o?i(o,x.fra[1]):(o=>o&&i(o,Math.max(0,(x.s-o.s)/1e3)))(kvMor(x))};
function kvFraOkt(x){
  const o=!kvKutt&&x.type==='klipp'&&kvOkt(x);if(!o)return'';const[m,d]=o,K=(OQL||[]).filter(y=>y.type==='klipp'&&!y.u&&clNavn(y.n)===clNavn(m.n)).map(y=>[y,y.id===x.id?o:kvOkt(y)]).filter(([,q])=>q?.[0]===m).map(([y,q])=>({y,p:Math.min(100,(q[1]+y.l/2)/m.l*100)})).sort((a,b)=>a.p-b.p);
  // Klipp tett ved siden av hverandre får hver sin plass på linjen.
  if(K.length<17){K.forEach((k,i)=>{if(i)k.p=Math.max(k.p,K[i-1].p+6)});for(let i=K.length-1,t=100;i>=0;i--,t-=6)K[i].p=Math.min(K[i].p,t)}
  return`<section class="klvfo" aria-label="From this session">${oqBilde(m)}<div><p><b>From this session</b><span class="m">${oqTid(m)}, ${m.l>59?dur(m.l/60):oqLen(m.l)}</span></p><div class="klvfl">${K.map(({y,p})=>y.id===x.id?`<span style="left:${p.toFixed(2)}%" aria-current="true" role="img" aria-label="This clip">${ic('scissors')}</span>`:`<button data-do="oqvis" data-id="${y.id}" style="left:${p.toFixed(2)}%" aria-label="${esc(kvNavn(y))}" title="${esc(kvNavn(y))}">${ic('scissors')}</button>`).join('')}</div></div><button class="bt" data-do="klvfraher" data-id="${m.id}|${d}">${ic('play')}Watch from here</button></section>`}
const kvKilde=()=>kvKutt?.mor||oqX,kvDagtid=t=>new Date(t).toLocaleTimeString('en-GB');
// Kampene i det du ser i stripen, med to sekunder ekstra på hver side.
const kvKampene=x=>x.type!=='okt'?[]:[...(SVSPILL.test(x.n)?svData(x.n)?.K||[]:[]).filter(k=>k.id===x.id&&Number.isFinite(k.t)&&k.sekunder>=5).map(k=>({a:k.t,b:k.t+k.sekunder,n:k.hva})),...gkL.filter(e=>e.type==='kamp'&&e.id===x.id&&Number.isFinite(e.t)&&e.d?.sek>=5).map(e=>({a:e.t,b:e.t+e.d.sek,n:e.d.hva||'Fight'}))].flatMap(k=>{const d=oqDel2(x,k.a,k.b);return d&&(!x.ku||d[1]-d[0]>=3)?[{...k,a:d[0],b:d[1]}]:[]}).filter(k=>k.a<x.l).sort((a,b)=>a.a-b.a);
function kvRad(){const K=kvKutt,x=oqX,p=s=>(s-K.r0)/(K.r1-K.r0)*100;if(K.mor)return`<div class="klvra"><span class="m">From the session</span><i style="left:${p(K.d).toFixed(2)}%;width:${(x.l/(K.r1-K.r0)*100).toFixed(2)}%">Your clip</i></div>`;
  const L=kvKampene(x).filter(k=>k.a<K.r1-3&&k.b>K.r0+3);return L.length?`<div class="klvra">${L.map(k=>{const a=Math.max(0,p(k.a)),b=Math.min(100,p(k.b));return`<button data-do="klvkamp" data-id="${k.a}|${k.b}" aria-pressed="${kvErKamp(k)}" style="left:${a.toFixed(2)}%;width:${(b-a).toFixed(2)}%" title="${esc(k.n)}, ${oqLen(k.b-k.a)}">${ic('swords')}<b class="el">${esc(k.n)}</b><span>${oqLen(k.b-k.a)}</span></button>`}).join('')}</div>`:''}
const kvKampUt=k=>[Math.max(0,k.a-2),Math.min(kvLen(oqX),k.b+2)],kvKampBit=k=>{const[a,b]=kvKampUt(k);return kvBiter().find(q=>Math.abs(q[0]-a)<.6&&Math.abs(q[1]-b)<.6)},kvErKamp=k=>!!kvKampBit(k);
/* ---------- Flere biter i ett klipp (valgt av Mathias 2.1.2027, kl-biter) ---------- */
// a og b i kvKutt er biten du holder på med. De andre ligger i D. Bitene overlapper aldri, og det er høyst åtte.
const KVBITER=8,kvBiter=(K=kvKutt)=>[...(K.D||[]),[K.a,K.b]].sort((p,q)=>p[0]-q[0]),
  kvRom=K=>{let r0=K.r0,r1=K.r1;for(const[a,b]of K.D||[])b<=K.a+.01?r0=Math.max(r0,b):r1=Math.min(r1,a);return[r0,r1]},
  kvBitVelg=q=>{const K=kvKutt;if(!q||q[0]===K.a)return;K.D=[...(K.D||[]).filter(d=>d[0]!==q[0]),[K.a,K.b]];[K.a,K.b]=q},
  // God plass rett etter biten du er på, ellers den største plassen.
  kvLedig=K=>{const L=kvBiter(K),H=[];let p=K.r0;for(const[a,b]of[...L,[K.r1,K.r1]]){if(a-p>=2)H.push([p,a]);p=Math.max(p,b)}return H.find(h=>h[0]>=K.b-.01&&h[1]-h[0]>=Math.max(10,(K.r1-K.r0)*.12))||H.sort((a,b)=>b[1]-b[0]-a[1]+a[0])[0]},
  // Der avspillingen skal være: i en bit, ellers ved den neste.
  kvBitTid=t=>{const L=kvBiter();return(L.find(([a,b])=>t>=a-.05&&t<b-.05)?null:(L.find(q=>q[0]>t)||L[0])[0])};
function kvBitBort(){const K=kvKutt;if(!K?.D?.length)return false;const m=(K.a+K.b)/2,n=[...K.D].sort((p,q)=>Math.abs((p[0]+p[1])/2-m)-Math.abs((q[0]+q[1])/2-m))[0];K.D=K.D.filter(d=>d!==n);[K.a,K.b]=n;kvHopp(K.a);return true}
function kvBitTegn(K,p){
  const e=$('klvbr'),L=kvBiter(K),n=L.length,ny=JSON.stringify([L,K.a,K.r0,K.r1]);if(!e||e.dataset.n===ny)return;e.dataset.n=ny;$('klvs1').hidden=$('klvs2').hidden=n>1;const A=document.activeElement?.closest?.('.klvbit');
  e.innerHTML=n<2?'':[...L,[K.r1]].map(([a],i)=>{const f=p(i?L[i-1][1]:K.r0);return`<p style="left:${f.toFixed(2)}%;width:${Math.max(0,p(a)-f).toFixed(2)}%"></p>`}).join('')+L.map(([a,b],i)=>a===K.a?'':`<button class="klvbit" data-do="klvbit" data-id="${a}" style="left:${p(a).toFixed(2)}%;width:${(p(b)-p(a)).toFixed(2)}%" aria-label="Part ${i+1}, ${oqLen(a)} to ${oqLen(b)}"></button>`).join('');if(A)$('klva').focus({preventScroll:true});
  const k=$('klvny');if(k)k.disabled=n>=KVBITER||!kvLedig(K)}
/* ---------- Behold det beste fra en økt ---------- */
// Kampene er krysset av, og trekkene kan tas med. Delene lages først, og resten av økta går i papirkurven etterpå (opptakkrymp i program/src/opptak.js).
let kvkN=null;const kvkDeler=x=>[...kvKampene(x).map(k=>({a:Math.max(0,k.a-2),b:Math.min(x.l,k.b+2),t:k.a,l:k.b-k.a,n:k.n,i:'swords',paa:true})),...kvOy(x).filter(o=>o.k==='p').map(o=>{const a=Math.max(0,o.t-20),b=Math.min(x.l,o.til+20);return{a,b,t:a,l:b-a,n:o.n,i:'sparkles',paa:false,v:o.v||0,m:o.t}})].filter(d=>d.b-d.a>=1).sort((p,q)=>p.a-q.a).slice(0,200),kvkKan=x=>x.type==='okt'&&!x.u&&!x.hold&&kvkDeler(x).length>0;
const kvkVarighet=s=>{s=Math.round(s);const t=Math.floor(s/3600),m=Math.floor(s%3600/60);return t?`${t} h${m?` ${m} min`:''}`:m?`${m} min${s%60?` ${s%60} s`:''}`:`${s} s`};
function kvkTegn(){const{x,D}=kvkN,V=D.filter(d=>d.paa),k=$('kvkja'),n=Math.min(x.b,add(V.map(d=>d.b-d.a))/x.l*x.b);$('kvkb').innerHTML=V.map(d=>`<i style="left:${(d.a/x.l*100).toFixed(2)}%;width:${((d.b-d.a)/x.l*100).toFixed(2)}%"></i>`).join('');$('kvkg').innerHTML=`<b>${!n?'0 GB':n>=5e7&&n<1e9&&x.b>=1e9?nf(Math.round(n/1e8)/10,1)+' GB':oqGB(n)}</b> instead of ${oqGB(x.b)}`;k.disabled=!V.length;k.textContent=V.length?`Keep ${fl(V.length,'part')}`:'Keep parts'}
async function kvkApne(x){
  let U;try{U=JSON.parse(await desk.fs.readFile('lestkontroll:','utf8')).filter(y=>y.st==='venter'||y.st==='stopp').map(y=>y.id)}catch(e){return say('The recordings can’t be read right now. '+stor1(grunn(e)))}
  if(U.includes(x.id))return say('MAYA hasn’t finished reading this one yet.');if(!kvkKan(x))return;oqV()?.pause();kvkN={x,D:kvkDeler(x)};
  $('dlg').innerHTML=`<div class="f clry kvk"><h2>Keep the best parts</h2>${kryss}<div class="kvkb" id="kvkb" aria-hidden="true"></div><div class="clryl" tabindex="0">${kvkN.D.map((d,i)=>`<label><input type="checkbox" data-kvk="${i}"${d.paa?' checked':''}><span class="oqb"><i>${ic(d.i)}</i><canvas width="320" height="180" hidden></canvas></span><span class="clryn"><b class="el">${esc(d.n)}</b><span class="m">${oqLen(d.t)}</span></span><span class="m kvkl">${kvkVarighet(d.l)}</span></label>`).join('')}</div><div class="end"><span class="m kvkg" id="kvkg"></span><button type="button" class="bt" data-do="close">Cancel</button><button type="button" class="bt bk" id="kvkja" data-do="klvkrympja"></button></div></div>`;
  kvkTegn();$('dlg').querySelector('.clryl').onchange=e=>{kvkN.D[+e.target.dataset.kvk].paa=e.target.checked;kvkTegn()};if(!$('dlg').open)$('dlg').showModal();$('dlg').querySelector('[data-kvk]').focus({preventScroll:true});kvkBilder(kvkN)}
// Et bilde midt i hver del, ett om gangen. Videoen slippes når boksen lukkes, så filen er fri når økta skal bort.
async function kvkBilder(N){
  const v=document.createElement('video'),her=()=>kvkN===N&&$('dlg').open&&$('kvkb'),paa=h=>new Promise((r,j)=>{const t=setTimeout(()=>j(Error('TID')),8e3);v.addEventListener(h,()=>{clearTimeout(t);r()},{once:true})});v.muted=true;v.preload='auto';v.src=`app://alt/opptak/${N.x.id}.mp4`;N.v=v;
  try{await paa('loadeddata');for(let i=0;i<N.D.length&&her();i++){const p=paa('seeked'),d=N.D[i];v.currentTime=Math.min(v.duration-.1,(d.a+d.b)/2);await p;const c=her()&&document.querySelector(`[data-kvk="${i}"]`)?.parentElement.querySelector('canvas');if(c){c.getContext('2d').drawImage(v,0,0,320,180);c.hidden=false}}}catch{}finally{v.removeAttribute('src');v.load()}}
async function kvkJa(){
  const{x,D,v}=kvkN,V=D.filter(d=>d.paa);if(!V.length)return;kvkN=null;v?.removeAttribute('src');v?.load();$('dlg').close();say(V.length>1?`Saving ${nf(V.length)} parts…`:'Saving the part…');
  const r=s=>Math.round(s*100)/100,igjen=await desk.fs.writeFile('opptakkrymp:',JSON.stringify({id:x.id,deler:V.map(d=>[r(d.a),r(d.b),d.n])})).then(()=>false,e=>e);oqNr=-1;oqVent=0;
  if(!igjen){await oqLes();const ny=(OQL||[]).filter(y=>y.fra?.[0]===x.id).sort((p,q)=>q.s-p.s)[0];if(kvHer()===x.id&&ny)oqVis(ny.id);return oqBorte(x.id,`Kept ${fl(V.length,'part')}. The rest is in the Recycle Bin.`)}
  const m=igjen.message||'';say(/BLEIGJEN/.test(m)?'The parts are saved, but the session couldn’t be deleted. It is still here.':/STJERNE/.test(m)?'This session has a star, so MAYA keeps all of it.':/ULEST/.test(m)?'MAYA hasn’t finished reading this one yet.':'Couldn’t keep the parts, so the session is as it was: '+grunn(igjen))}
/* ---------- Lupen ---------- */
// Under linjen i et langt opptak: ti minutter rundt der du er, med bilder. Utsnittet står stille til du er nær kanten av det.
let kvLu=null,kvLuT=0;const KVLUMIN=1200,kvLuPaa=x=>!x.u&&!kvKutt&&x.type==='okt'&&x.l>KVLUMIN;
const kvLuRamme=()=>`<div class="klvf klvlu" id="klvlu">${kvRuter()}<i id="klvln"></i></div><div class="klvlt" id="klvlt" aria-hidden="true"></div>`,kvRuter=()=>Array.from({length:12},()=>'<canvas width="160" height="90"></canvas>').join('');
function kvLuTegn(t,L){
  const e=$('klvlu');if(!e)return;const gml=kvLu&&kvLu.id===oqX.id?kvLu:null;
  if(!gml||t<gml.r0||t>gml.r1||(t-gml.r0<20&&gml.r0>0||gml.r1-t<20&&gml.r1<L)&&!kvDrar){const r0=Math.max(0,Math.min(L-600,Math.round((t-300)/60)*60));if(!gml||gml.r0!==r0){kvLu={id:oqX.id,r0,r1:Math.min(L,r0+600)};clearTimeout(kvLuT);kvLuT=setTimeout(()=>{if(kvLu&&$('klvlu'))kvFilm(kvLu,'#klvlu')},gml?250:0)}}
  const K=kvLu;if(e.dataset.r!==String(K.r0)){e.dataset.r=K.r0;for(const c of e.querySelectorAll('canvas'))c.getContext('2d').clearRect(0,0,160,90);if(K.film)kvFilm(K,'#klvlu');$('klvlt').innerHTML=[0,2,4,6,8,10].map(m=>`<span>${oqLen(K.r0+m*60)}</span>`).join('');const r=$('klvlr');if(r){r.style.left=K.r0/L*100+'%';r.style.width=(K.r1-K.r0)/L*100+'%'}}
  $('klvln').style.left=(t-K.r0)/(K.r1-K.r0)*100+'%';
}
let kvOySist='';
const kvSideNy=()=>{const e=document.querySelector('.klvl');if(!e)return;e.outerHTML=kvSide(oqX);if($('klvs'))delete $('klvs').dataset.i;kvTegn();for(const b of document.querySelectorAll('.klvl [data-oq]'))OQB.has(b.dataset.oq)?oqSettBilde(b):OQK.push(b.dataset.oq);oqKjor()};
const kvSide=x=>{const O=x.u?[]:kvOy(x),F=[...(O.length?[['o','Moments']]:[]),...(kvSL.length>1&&!x.u?[['s','Songs']]:[])];kvOySist=JSON.stringify(O);F.push(['k',F.length>1?'Clips':'More clips']);const na=(F.find(f=>f[0]===kvHoyre)||F[0])[0],sanger=na==='s',liste=na!=='k';return`<aside class="klvl${liste?' sanger':''}" data-oy aria-label="${{o:'Moments',s:'Songs',k:'More clips'}[na]}">${F.length>1?`<div class="ss" role="group" aria-label="What to show">${F.map(([k,t])=>`<button data-do="klvhoyre" data-id="${k}" aria-pressed="${na===k}">${t}</button>`).join('')}</div>`:''}${na==='o'?`<div class="klvsl klvoyl">${O.map(o=>`<button data-do="klvoy" data-oy data-id="${o.t}"><i>${ic(o.i)}</i><span><b>${esc(o.n)}</b></span><em>${oqLen(o.t)}</em></button>`).join('')}</div>`:sanger?`<div class="klvsl">${kvSL.map((v,i)=>`<button data-do="klvsang" data-id="${v[0]}" data-nr="${i}">${kvBi(v)}<span><b>${esc(v[2])}</b><small>${esc(v[3])}</small></span><em>${kvSangTid(v[0])}</em></button>`).join('')}</div>`:kvNeste(x).map(y=>`<div class="${y.id===x.id?'na':''}"${y.id===x.id?' aria-current="true"':''}>${oqBilde(y)}<b>${esc(kvNavn(y))}</b><small class="m">${oqTid(y)}</small></div>`).join('')}</aside>`};
// De neste klippene, med samme søk og filter som på Clips. Er du nær slutten, begynner den forfra.
const kvNeste=x=>{const L=oqUtvalg(),i=L.findIndex(y=>y.id===x.id),A=i<0?[x,...L]:[...L.slice(i),...L.slice(0,i)];return A.slice(0,8)};
function klippvisside(){
  if(kvtPaa()){if(kvEl)kvSlutt();oqX=null;return kvtSide()}
  oqLes();const id=kvHer(),x=oqFinn(id);if(oqX?.id!==id||x&&!x.u!==!oqX.u){kvPekUt();if(kvEl)kvHuskSted();kvBiBort();kvStartet=x&&!kvFra&&kvStedFor(x)?id:'';kvEkstraUt();kvKutt=null;kvEl=null;kvFart=1;kvKam=true;kvMer=false;kvHoyre=''}oqX=x||null;
  if(x?.ku&&kvFra&&!kvtaSpill())history.replaceState(history.state,'','#klippvis/'+x.id+'/play');if(kvtaPaa(x))return kvtaSide(x);
  if(!x)return[OQL?'Clip not found':'Clips','','',`<section>${OQL?tomSide('video','It isn’t here','It may have been moved or deleted.',`<button class="bt" data-do="klvtilbake">Back to Clips</button>`):empty('Looking for your clips…')}</section>`];
  kvSanger(x);const kn=kvKutt?`<button class="bt" data-do="klvavbryt">Cancel</button><button class="bt bk" id="oqlag" data-do="oqlag">${ic('scissors')}Save clip</button>`:`${x.type==='okt'?kvKnapp('oqhold','star',x.hold?'Kept. MAYA never deletes it':'Keep it, so MAYA never deletes it',`id="oqho" data-id="${x.id}" aria-pressed="${oqAlleHold(klDelene(x))}"`):''}<span class="klvdl">${kvKnapp('klvdel','download','Share',`${x.u?'disabled ':''}id="klvdb" aria-haspopup="dialog" aria-expanded="false"`)}</span>${kvKnapp('oqslett','trash-2','Delete')}<button class="bt bk" data-do="klvkutt"${x.l<2||x.u?' disabled':''}>${ic('scissors')}Cut</button>`;
  return[kvNavn(x),'',kn,`<div class="klv${kvSL.length&&!x.u?' mus':''}${x.u?' sky':''}"><div class="klvm" id="klvm"><div class="klvp2" id="klvp2"><div id="klvp"></div></div><div class="klvu">${kvLinje(x)}${kvKontroll(x)}</div></div><div class="klvo2">${kvFraOkt(x)}<div class="klvsvar" id="klvsvar"></div>${x.u?'':kvSangRad()+kvOm(x)}</div>${kvSide(x)}</div>`];
}
// Etter tegning: videoen settes inn, og tittelen kan trykkes på for å gi klippet et navn.
const kvTittel=x=>{const h=document.querySelector('#head h1');if(h)h.innerHTML=`${spillIko(medNavn(x.n))}<button class="klvnavn${kvNavn(x).length>28?' langt':''}" data-do="klvnavn" title="Change the name"><span>${esc(kvNavn(x))}</span></button>`};
function settKlippvis(){
  if(kvtSett())return;if(oqX&&$('kvta')){kvTittel(oqX);return kvtaBilder()}
  if(!kvRolig()&&!$('klvp')){if(kvEl)kvSlutt();return}const x=oqX,ny=!kvEl,spilte=kvEl?.querySelector('#oqv')?.paused===false;
  if(ny){const t=document.createElement('template');t.innerHTML=kvRamme(kvKilde());kvEl=t.content.firstElementChild}$('klvp').replaceWith(kvEl);const v=oqV(),k=$('oqk');if(!ny&&spilte)v?.play().catch(()=>{});
  kvTittel(x);
  if(x.u){oqSettBilde(kvEl.querySelector('.oqb'));kvEl.querySelector('.klvhent').dataset.h=kvHent(x);$('klvtid').innerHTML=`0:00 <em>/ ${oqLen(x.l)}</em>`;for(const e of document.querySelectorAll('.klvc button,.klvc input'))e.disabled=true;const t=$('klvt');t.removeAttribute('tabindex');t.setAttribute('aria-disabled','true');t.querySelectorAll('button').forEach(b=>b.disabled=true);$('klvsp').innerHTML=ic('play');kvFra=0;return}
  if(ny){if(!kvKutt?.mor)adSpilt(x.id);v.addEventListener('timeupdate',()=>{const s=kvStopp;if(!s)return;if(s.id!==oqX?.id||kvKutt||v.currentTime<s.a-2)kvStopp=null;else if(v.currentTime>=s.b){kvStopp=null;if(v.currentTime<s.b+2)v.pause()}});if(kvKutt?.mor)v.currentTime=kvKutt.a;else if(kvFra)v.currentTime=kvFra;else if(kvStartet===x.id)v.currentTime=kvStedFor(x);kvFra=0;kvStedSist=Date.now();v.addEventListener('pause',kvHuskSted);v.addEventListener('timeupdate',()=>{if(Date.now()-kvStedSist>1e4){kvStedSist=Date.now();kvHuskSted()}});
    // Er økta delt på flere filer, går videoen videre til den neste.
    v.addEventListener('ended',()=>{const n=oqX===x&&!kvKutt&&klNeste(x);if(!n)return;kvHuskSted();kvFra=.001;location.replace('#klippvis/'+n.id)});
    v.volume=kvLyd.v;v.muted=kvLyd.m;v.addEventListener('error',()=>{if(oqX===x&&oqV()===v)$('oqw').innerHTML='<p>Couldn’t play this one. It may have been moved or deleted.</p>'});
    // Rammen får samme form som videoen. Ellers vises det svarte bak den som en kant.
    v.addEventListener('loadedmetadata',()=>{kvSpor();if(v.videoWidth)$('oqw')?.style.setProperty('--f',v.videoWidth/v.videoHeight);kvTegn()});
    for(const h of['play','pause','timeupdate','seeked','volumechange'])v.addEventListener(h,kvTegn);v.addEventListener('play',kvGang);
    // Kameraet følger spillet. Det er en egen fil, og begynte litt før eller etter.
    if(k){const kvM=kvKilde(),følg=()=>{const t=v.currentTime-(kvM.ka||0),ute=t<0||t>(k.duration||1e9);k.classList.toggle('ute',ute);if(ute)return k.pause();if(Math.abs(k.currentTime-t)>.25)k.currentTime=t;k.playbackRate=v.playbackRate;if(v.paused!==k.paused)v.paused?k.pause():k.play().catch(()=>{})};for(const h of['play','pause','seeked','timeupdate','ratechange'])v.addEventListener(h,følg)}
    v.addEventListener('click',()=>OQDO.klvspill())}
  if(!v)return;if(k)k.hidden=!kvKam;v.playbackRate=kvFart;kvDra();kvTegn();kvsTegn();if(kvKutt)kvFilm();
}
// Forlater du siden, skal ingenting spille videre.
function kvSlutt(){kvHuskSted();kvBiBort();kvPekUt();kvEkstraUt();for(const v of kvEl.querySelectorAll('video')){v.pause();v.removeAttribute('src');v.load()}kvEl=null;kvKutt=null;if(page!=='klippvis')oqX=null}
/* Videoen vokser fra ruta du trykket på, og går tilbake til den når du lukker (Mathias valgte A 2.1.2027, an-klipp). */
// Det er bildet i ruta som vokser, med glVoks som skjermbildene. Videoen er alt satt inn under og spiller, men synes først når bildet er framme. glVokser.klv er klippet som er på vei.
const kvRuta=id=>{for(const e of glAlle(`#view .oqb[data-oq="${CSS.escape(id)}"]`)){const r=glUtsnitt(e);if(r)return{e:e.closest('.oqtb')||e,i:e.querySelector('img').cloneNode(),r}}return null};
// Rett før tegningen: på vei inn leses ruta, på vei ut leses videoen, og ruta som venter på bildet sitt.
function kvReiseFor(){
  const w=$('oqw'),id=kvHer();if(w){if(page!=='klippvis')return{ut:oqX?.id,r:document.fullscreenElement?null:w.getBoundingClientRect()};if(glVokser?.klv&&glVokser.klv!==id)glVoksSlutt();return null}
  if(id){const R=kvRuta(id);return R&&{inn:id,...R}}
  const v=glVokser?.klv,e=v&&document.querySelector(`#view .oqb[data-oq="${CSS.escape(v)}"]`)?.closest('.oqtb');return e?{venter:v,e,G:glGaar(e)}:null;
}
// Toner siden fortsatt inn fra forrige trykk, er den litt forskjøvet. Målene er der den ender.
const kvSkjev=()=>new DOMMatrix(getComputedStyle($('view')).transform).m42;
// Kalles når du har byttet side, før den nye toner inn.
function kvReise(F){
  const w=$('oqw');if(glVokser?.klv&&glVokser.klv!==(F?.inn||F?.ut))glVoksSlutt();
  if(F?.inn&&w){
    // Bildet har samme form som videoen, så rammen får den formen med en gang, og bildet treffer.
    w.style.setProperty('--f',F.r.a);w.classList.add('klvreis');if(glVokser&&!glVokser.klv)glVoksSlutt();const S=w.getBoundingClientRect();glVoks(F.i,new DOMRect(S.x,S.y-kvSkjev(),S.width,S.height),F.r,false,()=>w.classList.remove('klvreis'));glVokser.klv=F.inn;return}
  if(!F?.ut)return;
  // Listen rulles dit den sto før ruta måles. Ellers går bildet til feil sted.
  if(clNed)faRuller().scrollTo({top:clNed,behavior:'instant'});const R=F.r&&(glSynlig(F.r)||glVokser)&&kvRuta(F.ut);if(!R)return glVokser?.klv&&glVoksSlutt();
  if(glVokser&&!glVokser.klv)glVoksSlutt();R.r.y-=kvSkjev();glVoks(R.i,F.r,R.r,true,()=>{});glVokser.klv=F.ut;
  // Ruta er tom til bildet er framme, og står der igjen før kopien toner bort. Den kan trykkes på hele tiden.
  glSpill(R.e,[{opacity:0},{opacity:0}],{duration:300});
}
// Tegnes listen på nytt imens, er den nye ruta også tom.
function kvVidere(F){if(!F?.venter||F.e.isConnected)return;const e=document.querySelector(`#view .oqb[data-oq="${CSS.escape(F.venter)}"]`)?.closest('.oqtb');if(e)glVidere(e,F.G)}
const kvGang=()=>{const v=oqV();if(!v||v.paused)return;kvTegn();requestAnimationFrame(kvGang)};
function kvTegn(){
  const v=oqV(),x=oqX;if(!v||!x||!$('klvtid'))return;const L=kvLen(x),t=v.currentTime,K=kvKutt;
  if(K&&!v.paused&&!kvDrar){if(K.D?.length){const n=kvBitTid(t);if(n!==null)v.currentTime=n}else if(t>=K.b-.05)v.currentTime=K.a}
  if(!K&&kvBorteHopp(v,x,t))return;
  const T=$('klvt');if(T){T.style.setProperty('--p',(t/L*100||0).toFixed(3)+'%');T.setAttribute('aria-valuemin',0);T.setAttribute('aria-valuemax',Math.round(L));T.setAttribute('aria-valuenow',Math.round(t));T.setAttribute('aria-valuetext',`${oqLen(t)} of ${oqLen(L)}`)}
  if(K&&$('klvr')){const p=s=>Math.max(0,Math.min(100,(s-K.r0)/(K.r1-K.r0)*100)),a=p(K.a),b=p(K.b);kvBitTegn(K,p);$('klvs1').style.width=a+'%';$('klvs2').style.width=100-b+'%';$('klvr').style.left=a+'%';$('klvr').style.right=100-b+'%';$('klva').style.left=a+'%';$('klvb').style.left=b+'%';$('klvn').style.left=p(t)+'%';for(const[e,s]of[[$('klva'),K.a],[$('klvb'),K.b]]){e.setAttribute('aria-valuemin',Math.round(K.r0));e.setAttribute('aria-valuemax',Math.round(K.r1));e.setAttribute('aria-valuenow',Math.round(s));e.setAttribute('aria-valuetext',oqLen(s))}}
  const n=K?K.D?.length?`${kvSek(add(kvBiter(K).map(([a,b])=>b-a)))} <em>in ${fl(K.D.length+1,'part')}</em>`:`${K.mor?`${kvDagtid(K.mor.s+K.a*1e3)} to ${kvDagtid(K.mor.s+K.b*1e3)}`:`${oqLen(K.a)} to ${oqLen(K.b)}`} <em>${kvSek(K.b-K.a)}</em>`:`${oqLen(t)} <em>/ ${oqLen(L)}</em>`;if($('klvtid').innerHTML!==n)$('klvtid').innerHTML=n;
  {const d=K?.mor?K.d:0;kvSangTegn(t-d);kvOyTegn(t-d)}if(!K)kvLuTegn(t,L);else for(const b of document.querySelectorAll('.klvra button')){const[a,c]=b.dataset.id.split('|').map(Number);b.setAttribute('aria-pressed',kvErKamp({a,b:c}))}
  const bytt=(e,i,t)=>{if(e&&e.dataset.i!==i){e.dataset.i=i;e.innerHTML=ic(i);e.title=t;e.setAttribute('aria-label',t)}};bytt($('klvsp'),v.paused?'play':'pause',v.paused?'Play':'Pause');bytt($('klvly'),v.muted||!v.volume?'volume-x':'volume-2',v.muted||!v.volume?'Turn the sound on':kvHarSpor(x)?'Sound':'Mute');
}
const kvSek=s=>s<59.5?fl(Math.round(s),'second'):oqVar(s),kvHopp=t=>{const v=oqV();if(v)v.currentTime=Math.max(0,Math.min(kvLen(oqX)-.05,t));kvTegn()};
// Tiden du var borte: grå på linjen, og videoen går rett videre til der du kom tilbake. Går du selv inn i den, eller trykker Watch, spilles den.
const kvBorte=x=>!x.u&&Array.isArray(x.pa)?x.pa.filter(p=>Array.isArray(p)&&p[1]>p[0]):[],kvBorteMerker=x=>kvBorte(x).map(([a,b])=>`<em class="klvbo" style="left:${(a/x.l*100).toFixed(2)}%;width:${((Math.min(b,x.l)-a)/x.l*100).toFixed(2)}%"></em>`).join('');
let kvBoT=-1,kvBoSe='',kvBoUt=0;
function kvBorteHopp(v,x,t){
  const sist=kvBoT;kvBoT=t;if(v.paused||v.seeking||kvDrar||t<=sist||t-sist>2)return false;const P=kvBorte(x).find(([a,b])=>t>=a&&sist<a+.5&&t<b-1&&b<kvLen(x)-2);if(!P||kvBoSe===x.id+P[0])return false;
  kvBoT=P[1];v.currentTime=P[1];$('klvbb')?.remove();$('klvp2').insertAdjacentHTML('beforeend',`<div id="klvbb" role="status">${ic('skip-forward')}<span>Skipped ${oqVar(P[1]-P[0])}, you were away</span><button class="bt" data-do="klvborte" data-id="${P[0]}">Watch</button></div>`);clearTimeout(kvBoUt);const e=$('klvbb');kvBoUt=setTimeout(()=>{if(!e.contains(document.activeElement)&&!e.matches(':hover'))e.remove();else e.addEventListener('pointerleave',()=>e.remove(),{once:true})},8e3);return true}
// Drar i tidslinjen, eller i håndtakene når du klipper. Et klipp er minst ett sekund.
const kvSett=(h,t)=>{const K=kvKutt;const[r0,r1]=kvRom(K);if(h==='a')K.a=Math.max(r0,Math.min(t,K.b-1));else K.b=Math.min(r1,Math.max(t,K.a+1));kvHopp(h==='a'?K.a:Math.max(K.a,K.b-.1))};
function kvLuDra(){
  const F=$('klvlu');if(!F||F.dataset.klar)return;F.dataset.klar=1;let paa=false,spilte=false;const til=e=>{const r=F.getBoundingClientRect(),p=Math.max(0,Math.min(1,(e.clientX-r.left)/r.width));kvHopp(kvLu.r0+p*(kvLu.r1-kvLu.r0))};
  F.addEventListener('pointerdown',e=>{const v=oqV();if(e.button||!v||!kvLu)return;paa=kvDrar=true;spilte=!v.paused;v.pause();F.setPointerCapture(e.pointerId);$('klvt').focus({preventScroll:true});til(e);e.preventDefault()});F.addEventListener('pointermove',e=>{if(paa)til(e)});
  for(const n of['pointerup','pointercancel'])F.addEventListener(n,()=>{if(!paa)return;paa=kvDrar=false;if(spilte)oqV()?.play().catch(()=>{});kvTegn()});
}
function kvDra(){
  kvLuDra();const F=$('klvt')||$('klvf');if(!F||F.dataset.klar)return;F.dataset.klar=1;let h='',spilte=false;const tid=e=>{const r=F.getBoundingClientRect(),p=Math.max(0,Math.min(1,(e.clientX-r.left)/r.width));return kvKutt?kvKutt.r0+p*(kvKutt.r1-kvKutt.r0):p*kvLen(oqX)},flytt=e=>h==='t'?kvHopp(kvKutt?Math.max(kvKutt.a,Math.min(kvKutt.b,tid(e))):tid(e)):kvSett(h,tid(e));
  F.addEventListener('pointerdown',e=>{const B=e.target.closest('.klvbit'),v=oqV();if(e.button||!v||!B&&e.target.closest('[data-do]'))return;h=e.target.id==='klva'?'a':e.target.id==='klvb'?'b':'t';if(B){const r=B.getBoundingClientRect();h=e.clientX<r.left?'a':e.clientX>r.right?'b':'t';kvBitVelg(kvBiter().find(q=>q[0]===+B.dataset.id));kvTegn()}spilte=!v.paused;v.pause();kvDrar=true;F.setPointerCapture(e.pointerId);(h==='t'?F:$('klv'+h)).focus?.({preventScroll:true});if(h==='t')flytt(e);e.preventDefault()});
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
async function kvFilm(K=kvKutt,sted='#klvf'){
  const x=kvKilde(),C=[...document.querySelectorAll(sted+' canvas')],gjelder=()=>K===(sted==='#klvf'?kvKutt:kvLu)&&oqX;if(K.film){K.film.forEach((b,i)=>C[i]?.getContext('2d').drawImage(b,0,0,160,90));if(K.film.length===12)return}if(K.henter)return;K.henter=true;
  const v=document.createElement('video');v.muted=true;v.preload='auto';v.src=`app://alt/opptak/${x.id}.mp4`;const paa=(h,ms=8e3)=>new Promise((r,j)=>{const t=setTimeout(()=>j(Error('TID')),ms);v.addEventListener(h,()=>{clearTimeout(t);r()},{once:true})});K.film=[];
  try{await paa('loadeddata');for(let i=0;i<12&&gjelder();i++){const p=paa('seeked');v.currentTime=Math.min(v.duration-.1,K.r0+(i+.5)/12*(K.r1-K.r0));await p;const c=document.createElement('canvas');c.width=160;c.height=90;c.getContext('2d').drawImage(v,0,0,160,90);K.film.push(c);if(gjelder())document.querySelectorAll(sted+' canvas')[i]?.getContext('2d').drawImage(c,0,0)}}catch{}finally{K.henter=false;v.removeAttribute('src');v.load()}
}
document.addEventListener('input',e=>{if(e.target.id!=='klvvol')return;const v=oqV();if(!v)return;v.volume=+e.target.value;v.muted=false;kvLagreLyd()});
const kvLagreLyd=()=>{const v=oqV();kvLyd={v:v.volume,m:v.muted};try{localStorage.setItem('altmulig-klipplyd',JSON.stringify(kvLyd))}catch{}};
// Mellomrom, piltastene, M og F, komma og punktum for ett bilde om gangen, og I og O for start og slutt når du klipper, så lenge du ikke skriver eller står på noe annet som bruker dem.
document.addEventListener('keydown',e=>{
  if(page!=='klippvis'||!oqV()||$('dlg').open||e.ctrlKey||e.altKey||e.metaKey||e.target.closest?.('input,select,textarea,#top'))return;const h=e.target.id,pil={ArrowLeft:-1,ArrowRight:1}[e.key];
  if(pil){if(h==='klva'||h==='klvb')kvSett(h[3],(h==='klva'?kvKutt.a:kvKutt.b)+pil*(e.shiftKey?5:1));else kvHopp(oqV().currentTime+pil*5)}else if(e.key===' '&&!e.target.closest('button,a')||e.key===' '&&/^klv[abt]$/.test(h))OQDO.klvspill();else if((e.key===','||e.key==='.')&&!e.target.closest('button,a')){oqV().pause();kvHopp(oqV().currentTime+(e.key==='.'?1:-1)/30)}else if(kvKutt&&/^[io]$/.test(e.key))kvSett(e.key==='i'?'a':'b',oqV().currentTime);else if(kvKutt&&e.key==='Delete'){if(!kvBitBort())return}else if(e.key==='m')kvStum();else if(e.key==='f')OQDO.oqfull();else if(e.key==='Escape'&&kvKutt&&!document.fullscreenElement)OQDO.klvavbryt();else return;e.preventDefault()});
// I fullskjerm forsvinner kontrollene når musa er i ro.
document.addEventListener('pointermove',()=>{const m=$('klvm');if(!m)return;m.classList.remove('ro');clearTimeout(kvRo);if(document.fullscreenElement===m)kvRo=setTimeout(()=>{if(!oqV()?.paused&&!kvDrar)m.classList.add('ro')},2500)});
document.addEventListener('fullscreenchange',()=>{const m=$('klvm'),b=m?.querySelector('[data-do=oqfull]');m?.classList.remove('ro');if(b){const i=document.fullscreenElement?'minimize':'maximize';b.innerHTML=ic(i);b.title=document.fullscreenElement?'Leave full screen':'Full screen';b.setAttribute('aria-label',b.title)}});
const kvStum=()=>{const v=oqV();if(!v)return;if(!v.volume){v.volume=1;$('klvvol').value=1;v.muted=false}else v.muted=!v.muted;kvLagreLyd()};
// Klipper du i et klipp fra en økt, er det økta som spilles, så videoen byttes.
function kvBytt(K){kvEkstraUt();if(kvEl)for(const v of kvEl.querySelectorAll('video')){v.pause();v.removeAttribute('src');v.load()}const e=kvEl;kvEl=null;e?.replaceWith(Object.assign(document.createElement('div'),{id:'klvp'}));kvKutt=K;draw()}
// Er det nye kortere enn klippet, blir begge liggende, som når du klipper ellers. Dekker det hele det gamle og mer, tar det nye plassen til det gamle, som går i papirkurven.
async function kvForleng(x,K){
  const r=v=>Math.round(v*100)/100,ute=K.a<K.d-.3||K.b>K.d+x.l+.3,lengre=ute&&K.a<=K.d+.3&&K.b>=K.d+x.l-.3;kvBytt(null);say('Saving the clip…');
  try{const id=await oqGjor('opptaksnitt:',JSON.stringify(ute?{id:K.mor.id,a:r(K.a),b:r(K.b),...(lengre?{av:x.id}:{})}:{id:x.id,a:Math.max(0,r(K.a-K.d)),b:Math.min(x.l,r(K.b-K.d))}),'Couldn’t save the clip');oqNr=-1;oqVent=0;if(!lengre)return say('The clip is saved.');
    await oqLes();const ny=oqFinn(id),her=kvHer()===x.id;if(ny&&her)oqVis(id);
    // Ligger det gamle i skyen også, spør MAYA om det skal bort der.
    if(OQS?.ids?.includes(x.id)){bekreft('Delete the old clip?','The longer one is saved. The old file goes to the Recycle Bin.','Delete','oqslettja',x.id);skyKryss([x.id]);return}
    await desk.fs.writeFile('opptakslett:',x.id).then(()=>{OQL=OQL.filter(y=>y.id!==x.id);oqNr=-1;oqVent=0;draw();say('The longer clip is saved. The old one is in the Recycle Bin.')},()=>say('The longer clip is saved. The old one is still here too.'))}catch{}
}
/* ---------- En ryddet økt: det MAYA tok vare på ---------- */
// Valgt av Mathias 2.1.2027 (kl-tattvare A): kampene, trekkene, klippene dine og karaktersidene, hver med sitt bilde. #klippvis/<id> viser alt samlet, og #klippvis/<id>/play spiller filen, som bare har disse delene, etter hverandre.
// Kommer du fra et bestemt sted i økta (kvFra), går det rett til videoen.
const kvtaSpill=()=>location.hash.split('/')[2]==='play',kvtaPaa=x=>!!x?.ku&&!x.u&&!kvtaSpill();
// Delene i filen: {a,b: sekunder i filen, n, i, kl: klokka, m: sekundet bildet er fra}. Trekk og dagens oppgaver varer fra forrige del til den neste, for resten der imellom er klippet bort.
function kvtaDeler(x){
  let p=0;const S=x.ku.map(([a,b])=>{const s=[p,p+b-a];p+=b-a;return s}),biten=t=>S.find(s=>t>=s[0]-.05&&t<=s[1]+.05)||[0,x.l],kl=t=>x.s+oqFra(x,t)*1e3,K=kvKampene(x).map(k=>({...k,i:'swords',kl:kl(k.a),m:(k.a+k.b)/2})),O=kvOy(x).filter(o=>o.k==='p'||o.k==='d'),ut={k:K,p:[],d:[]};
  for(const o of O){const[s0,s1]=biten(o.t),andre=[...K,...O.filter(q=>q.k!==o.k).map(q=>({a:q.t,b:q.til}))],a=Math.max(s0,...andre.filter(q=>q.b<=o.t).map(q=>q.b)),b=Math.min(s1,...andre.filter(q=>q.a>=o.til).map(q=>q.a)),f=ut[o.k].at(-1);
    if(f&&f.a===a&&f.b===b){f.v=f.v&&o.v?f.v+o.v:0;if(o.k==='p')f.n=f.v?fl(f.v,'pull'):'Pulls';continue}ut[o.k].push({a,b:Math.max(a+1,b),v:o.v||0,n:o.n,i:o.i,kl:kl(o.t),m:o.t})}
  return ut}
// Karaktersidene som ble åpnet i økta: den siste av hver. {n, t: sekundet i den opprinnelige videoen}
function kvtaFolk(x){const M=new Map;for(const e of gkL){if(e.id!==x.id||!/^(karakter|artifakter|vaapen|talenter|constellation)$/.test(e.type)||typeof e.k!=='string'||!Number.isFinite(e.t)||!Number.isFinite(e.kl))continue;const f=M.get(e.k),d=e.type==='karakter';if(!f||d&&!f.d||d===f.d&&e.kl>f.kl)M.set(e.k,{n:e.k,t:(e.t+(e.kl-x.s)/1e3)/2,kl:e.kl,d})}return[...M.values()].filter(f=>kvtaB.get(kvtaN(x,f))!=='').sort((a,b)=>a.kl-b.kl)}
const kvtaB=new Map,kvtaN=(x,f)=>x.id+'|'+f.t.toFixed(2);let kvtaGang=false,kvtaAlle='',kvtaF=null;
const KVTAMAKS=6;
function kvtaSide(x){
  if(kvEl)kvSlutt();oqX=x;const D=kvtaDeler(x),F=kvtaFolk(x),C=(OQL||[]).filter(y=>y.type==='klipp'&&!y.u&&(y.fra?y.fra[0]===x.id:kvMor(y)===x)).sort((a,b)=>a.s-b.s),r=s=>Math.round(s*10)/10;
  const under=(i,n,t,c='')=>`<div class="kvtan">${c||ic(i)}<b class="el">${esc(n)}</b><span class="m">${sbKlokke(t)}</span></div>`,del=d=>`<div><button class="oqb" data-do="momspill" data-id="${x.id}|${r(d.a)}|${r(d.b)}" data-oq="${x.id}|${r(d.m)}" aria-label="Watch ${esc(d.n)}, ${sbKlokke(d.kl)}, ${oqLen(d.b-d.a)}"><i>${ic('video')}</i><span>${oqLen(d.b-d.a)}</span></button>${under(d.i,d.n,d.kl)}</div>`;
  const gr=(id,navn,L)=>{if(!L.length)return'';const alle=kvtaAlle===x.id+id,n=Math.min(3,L.length);return`<section style="--n:${n};--m:${Math.min(2,n)}"><h2>${navn}</h2><div>${(alle?L:L.slice(0,KVTAMAKS)).join('')}</div>${L.length>KVTAMAKS&&!alle?`<button class="lnk" data-do="kvtaalle" data-id="${id}">Show all ${nf(L.length)}</button>`:''}</section>`};
  const folk=F.length?[`<div><div class="kvtaf">${F.slice(0,3).map((f,i)=>`<button data-do="kvtafolk" data-id="${i}" data-kvta="${esc(kvtaN(x,f))}" aria-label="Open the page of ${esc(f.n)}">${kvtaB.get(kvtaN(x,f))?`<img src="${esc(kvtaB.get(kvtaN(x,f)))}" alt="">`:''}</button>`).join('')}</div>${under('image',fl(F.length,'character page'),F.at(-1).kl)}</div>`]:[];
  return[kvNavn(x),'',`${kvKnapp('oqhold','star',x.hold?'Kept. MAYA never deletes it':'Keep it, so MAYA never deletes it',`id="oqho" data-id="${x.id}" aria-pressed="${!!x.hold}"`)}<span class="klvdl">${kvKnapp('klvdel','download','Share','id="klvdb" aria-haspopup="dialog" aria-expanded="false"')}</span>${kvKnapp('oqslett','trash-2','Delete')}`,
    `<div class="kvta" id="kvta"><div class="kvtat"><button class="bt bk" data-do="kvtaspill">${ic('play')}Play all, ${x.l>59?dur(x.l/60):oqLen(x.l)}</button><div><b>${oqTid(x)}</b><span class="m">${dur(oqHel(x)/60)} played</span></div>${x.b0>x.b?`<div class="kvtab"><span><b>${oqGB(x.b)}</b> now</span><span>${oqGB(x.b0)} before</span><u><i style="width:${Math.max(1,x.b/x.b0*100).toFixed(1)}%"></i></u></div>`:`<div class="kvtab"><span><b>${oqGB(x.b)}</b></span></div>`}</div>
  <div class="kvtag">${gr('k','Fights',D.k.map(del))}${gr('p','Pulls',D.p.map(del))}${gr('d','Dailies',D.d.map(del))}${gr('c',C.length>1?'Your clips':'Your clip',C.map(y=>`<div>${oqBilde(y)}${under('star',kvNavn(y),y.s,ic('star').replace('<svg','<svg data-gul'))}</div>`))}${gr('f','Characters',folk)}</div></div>`]}
// Bildene av karaktersidene hentes ett om gangen. Finnes ikke et av dem lenger, er det ikke med.
async function kvtaBilder(){
  if(kvtaGang||!own||demo)return;kvtaGang=true;let borte=false;try{for(;;){const e=!playing()&&$('kvta')&&[...document.querySelectorAll('[data-kvta]')].find(e=>!kvtaB.has(e.dataset.kvta));if(!e)break;const k=e.dataset.kvta,b=await kvtaHent(k);if(b===null)break;if(!b){borte=true;continue}for(const q of document.querySelectorAll(`[data-kvta="${CSS.escape(k)}"]`))q.innerHTML=`<img src="${esc(b)}" alt="">`}}finally{kvtaGang=false}if(borte&&$('kvta'))draw()}
// Bildet, '' når det ikke finnes mer, og null når det ikke lar seg hente akkurat nå.
async function kvtaHent(k){if(kvtaB.has(k))return kvtaB.get(k);try{const b=await desk.fs.readFile('lestside:'+k,'utf8');if(!/^data:image\/jpeg;base64,/.test(b))return null;if(kvtaB.size>60)kvtaB.clear();kvtaB.set(k,b);return b}catch(e){if(/KLIPPET|ENOENT|no picture/.test(e.message)){kvtaB.set(k,'');return''}return null}}
// Siden stor. Pilene går til den neste.
async function kvtaVis(i){
  const x=oqX,F=kvtaFolk(x),f=F[i];if(!f)return;const N=kvtaF={i,n:F.length};$('dlg').innerHTML=`<div class="f kvtad"><h2>${esc(f.n)}</h2>${kryss}<div class="kvtads"></div><div class="end"><span class="m">${oqTid({s:f.kl})}</span>${F.length>1?`<button type="button" class="bt ikon" data-do="kvtasteg" data-id="-1" aria-label="The page before"${i?'':' disabled'}>${ic('chevron-left')}</button><button type="button" class="bt ikon" data-do="kvtasteg" data-id="1" aria-label="The next page"${i<F.length-1?'':' disabled'}>${ic('chevron-right')}</button>`:''}</div></div>`;
  if(!$('dlg').open)$('dlg').showModal();const b=await kvtaHent(kvtaN(x,f));if(kvtaF!==N||!$('dlg').open)return;const e=$('dlg').querySelector('.kvtads');if(e)e.innerHTML=b?`<img src="${esc(b)}" alt="The page of ${esc(f.n)}">`:`<p class="m">${playing()?'The picture can be opened when the game is closed.':'The picture isn’t here any more.'}</p>`}
document.addEventListener('keydown',e=>{const d={ArrowLeft:-1,ArrowRight:1}[e.key];if(d&&$('dlg').open&&$('dlg').querySelector('.kvtad')&&kvtaF?.i+d>=0&&kvtaF.i+d<kvtaF.n){e.preventDefault();kvtaVis(kvtaF.i+d)}});
const KVTADO={kvtaspill:()=>{kvFra=.001;location.hash='klippvis/'+oqX.id+'/play'},kvtaalle:id=>{kvtaAlle=oqX.id+id;draw()},kvtafolk:i=>kvtaVis(+i),kvtasteg:d=>{const i=kvtaF.i+ +d;kvtaVis(i).catch(()=>{});$('dlg').querySelector(`[data-do=kvtasteg][data-id="${d}"]:not(:disabled)`)?.focus()}};
/* ---------- To forsøk side om side ---------- */
// #klippvis/to/<id>,<sekund>~<id>,<sekund>: begge begynner på sitt sekund og styres av de samme knappene. Det eldste står til venstre, og lyden er fra den du peker på.
let kvT=null;const kvtPaa=()=>kvHer()==='to',kvtAdr=P=>'klippvis/to/'+P.map(([id,t])=>id+','+Math.round(t*10)/10).join('~'),kvtVis=P=>{location.hash=kvtAdr(P)};
// Kampen som begynner der, eller den første som ligger inni et klipp. {t: sekundet i videoen, l: varigheten, n: navnet, p: poengene, k: kampen i Star Rail}.
function kvtKamp(x,t){
  const fra=x.fra?.[1]??0,ids=[x.id,...(x.fra?[x.fra[0]]:[])],F=[...(SVSPILL.test(x.n)?svData(x.n)?.K||[]:[]).filter(k=>Number.isFinite(k.t)&&k.sekunder>=5).map(k=>({id:k.id,t:k.t,s:k.s,l:k.sekunder,n:k.hva,p:k.poeng??k.sum,k})),...gkL.filter(e=>e.type==='kamp'&&e.d?.sek>=5&&clNavn(e.spill)===clNavn(x.n)&&Number.isFinite(e.t)).map(e=>({id:e.id,t:e.t,s:e.kl-e.d.sek*1e3,l:e.d.sek,n:e.d.hva||'Fight',p:null}))]
    .map(f=>({...f,t:f.id===x.id?oqTil(x,f.t)??-99:f.id===ids[1]?f.t-fra:(f.s-x.s)/1e3})).filter(f=>f.t>-3&&f.t<x.l-1).sort((a,b)=>a.t-b.t);
  const f=t===undefined?F[0]:F.find(f=>Math.abs(f.t-t)<1.5);return f&&{...f,t:Math.max(0,f.t)}}
const kvtStart=x=>x.type==='okt'?null:[x.id,kvtKamp(x)?.t||0],kvtValgt=V=>V.length===2&&V.every(x=>x.type==='klipp'&&!x.u);
function kvtDeler(){return(location.hash.split('/')[2]||'').split('~').slice(0,2).map(s=>{const[id,t]=s.split(','),x=oqFinn(id),s0=Math.max(0,+t||0);if(!x||x.u||s0>=x.l)return null;const k=kvtKamp(x,s0);return{x,s:s0,k,l:Math.max(1,Math.min(x.l-s0,k?k.l+2:1/0)),kl:x.s+s0*1e3}})}
const kvtTegn=()=>JSON.stringify([location.hash,...kvtDeler().map(d=>d&&[d.l,d.k?.n,d.k?.p,kvNavn(d.x)])]),kvtNavn=A=>{const N=A.map(a=>a.k?.n||kvNavn(a.x));return N[0]===N[1]?N[0]:A[0].x.n===A[1].x.n?vis(A[0].x.n):'Two clips'};
const kvtPoeng=a=>a.k&&a.k.p!==null&&a.k.p!==undefined?`<b>${nf(a.k.p)}</b><span>points</span>`:a.k?`<b>${kvkVarighet(a.k.l)}</b>`:`<b class="el">${esc(kvNavn(a.x))}</b>`;
// De andre forsøkene på den samme noden, så du kan bytte ut det ene. [navn, adressen]
function kvtAndre(i){
  const A=kvT?.A,k=A?.[i].k?.k;if(!k?.runde||k.sum===null)return[];const D=svData(A[i].x.n),n=(k.node||1)-1;
  return svForsok(D,k).map(a=>a.K[n]).filter(Boolean).flatMap(q=>{const S=oqStedI(q.id,q.t);if(!S||S[0]===A[1-i].x.id&&Math.abs(S[1]-A[1-i].s)<1.5)return[];const P=A.map(a=>[a.x.id,a.s]);P[i]=S;return[[`${oqTid({s:q.s})}, ${q.poeng===null?svVar(q.sekunder):nf(q.poeng)+' points'}`,P,q.id===k.id&&q.t===k.t]]})}
function kvtSide(){
  oqLes();const D=kvtDeler();if(D.length<2||D.some(d=>!d))return[OQL?'Clip not found':'Clips','','',`<section>${OQL?tomSide('video','One of them isn’t here','It may have been moved or deleted.','<button class="bt" data-do="klvtilbake">Back to Clips</button>'):empty('Looking for your clips…')}</section>`];
  const A=[...D].sort((a,b)=>a.kl-b.kl),nk=A.map(a=>a.x.id+a.s).join();if(kvT?.nk!==nk){kvtSlutt();kvT={nk,A,t:0,lyd:1,gaar:true,el:null}}else kvT.A=A;kvT.L=Math.max(...A.map(a=>a.l));
  return[kvtNavn(A),'','',`<div class="klv kvto"><div class="klvm" id="kvtm" data-t="${esc(kvtTegn())}"><div id="kvtp"></div><div class="kvtu">${A.map((a,i)=>`<div><span class="kvtn">${kvtPoeng(a)}</span>${kvtAndre(i).length>1?`<button class="lnk" data-do="kvtbytt" data-id="${i}" aria-haspopup="menu">${oqTid({s:a.kl})}</button>`:`<span class="m">${oqTid({s:a.kl})}</span>`}</div>`).join('')}</div><div class="klvu"><div class="klvt" id="kvtt" role="slider" tabindex="0" aria-label="Position in both videos"><u></u><s></s></div><div class="klvc">${kvKnapp('kvtspill','pause','Pause','id="kvtsp"',' uten')}<span id="kvttid"></span><span class="klvh">${kvKnapp('kvtlyd','volume-2','Mute','id="kvtly"',' uten')}<input type="range" id="kvtvol" min="0" max="1" step="0.05" value="${kvLyd.v}" aria-label="Volume"><button class="bt uten" data-do="kvtfart" id="kvtfa" title="Speed" aria-label="Speed">${kvFart}x</button>${kvKnapp('kvtmer','ellipsis','More','aria-haspopup="menu"',' uten')}${kvKnapp('kvtfull','maximize','Full screen','',' uten')}</span></div></div></div></div>`];
}
const kvtV=()=>[...kvT?.el?.querySelectorAll('video')||[]];
function kvtSett(){
  if(page!=='klippvis'||!kvtPaa()){if(kvT)kvtSlutt();return false}if(kvEl)kvSlutt();if(!$('kvtp'))return true;const ny=!kvT.el;
  if(ny){const e=kvT.el=document.createElement('div');e.className='kvtv';e.innerHTML=kvT.A.map((a,i)=>`<div data-i="${i}"><video preload="auto" disablepictureinpicture playsinline src="app://alt/opptak/${a.x.id}.mp4" aria-label="${i?'The newest':'The oldest'}, ${esc(oqTid({s:a.kl}))}"></video></div>`).join('');
    e.querySelectorAll('video').forEach((v,i)=>{const a=kvT.A[i],T=kvT;v.muted=true;v.addEventListener('loadedmetadata',()=>{if(v.videoWidth)v.parentElement.style.setProperty('--f',v.videoWidth/v.videoHeight);if(Number.isFinite(v.duration))a.l=Math.max(1,Math.min(a.l,v.duration-a.s));v.currentTime=a.s+T.t;if(v.audioTracks&&a.x.lydav?.length&&v.audioTracks.length===a.x.spor?.length+1){const p=a.x.spor.findIndex(s=>!a.x.lydav.includes(s))+1;for(let j=0;j<v.audioTracks.length;j++)v.audioTracks[j].enabled=j===p;a.stum=!p}if(T===kvT)kvtFart()});v.addEventListener('error',()=>{if(T===kvT&&v.getAttribute('src'))v.parentElement.innerHTML='<p>Couldn’t play this one. It may have been moved or deleted.</p>'});v.addEventListener('click',()=>KVDO.kvtspill())});
    for(const d of e.children)d.addEventListener('pointerenter',()=>{if(kvT?.el===e){kvT.lyd=+d.dataset.i;kvtLyd()}})}
  $('kvtp').replaceWith(kvT.el);const h=document.querySelector('#head h1');if(h&&kvT.A[0].x.n===kvT.A[1].x.n)h.innerHTML=spillIko(medNavn(kvT.A[0].x.n))+`<span class="klvnavn kvth"><span>${esc(kvtNavn(kvT.A))}</span></span>`;
  kvtDra();kvtLyd();kvtFart();kvtGaa(kvT.gaar);kvtMal();return true}
function kvtSlutt(){const T=kvT;kvT=null;if(!T?.el)return;cancelAnimationFrame(T.raf);for(const v of T.el.querySelectorAll('video')){v.pause();v.removeAttribute('src');v.load()}T.el.remove()}
// Klokka følger den videoen som har lyden. Den andre holdes ved siden av. Er den ene ferdig, står den på det siste bildet mens den andre går videre.
function kvtGang(){
  const T=kvT,V=kvtV();if(!T?.gaar||V.length<1)return;if(!T.dra){const inne=V.filter(v=>{const i=+v.parentElement.dataset.i;return T.t<T.A[i].l-.05}),sjef=inne.find(v=>+v.parentElement.dataset.i===T.lyd)||inne[0];
    if(!sjef)return kvtGaa(false);const s=T.A[sjef.parentElement.dataset.i];if(!sjef.seeking&&sjef.readyState>1)T.t=Math.max(0,sjef.currentTime-s.s);
    // Er den ene ikke klar, venter den andre. Små avvik hentes inn med farten, for et hopp i videoen synes.
    const venter=inne.some(v=>v.readyState<2||v.seeking);
    for(const v of V){const a=T.A[v.parentElement.dataset.i],maal=a.s+Math.min(T.t,a.l-.05),ferdig=T.t>=a.l-.05,d=maal-v.currentTime;if(ferdig||venter){if(!v.paused)v.pause()}else if(v.paused)v.play().catch(()=>{});
      if(v.seeking||v.readyState<1)continue;if(v!==sjef&&Math.abs(d)>.5)v.currentTime=maal;const f=v===sjef||ferdig||Math.abs(d)<.04?kvFart:kvFart*(1+Math.max(-.1,Math.min(.1,d*.5)));if(Math.abs(v.playbackRate-f)>.004)v.playbackRate=f}
    if(T.t>=T.L-.06)return kvtGaa(false);kvtMal()}
  T.raf=requestAnimationFrame(kvtGang)}
function kvtGaa(paa){const T=kvT;if(!T)return;cancelAnimationFrame(T.raf);if(paa&&T.t>=T.L-.06)kvtHopp(0);T.gaar=paa;for(const v of kvtV()){const a=T.A[v.parentElement.dataset.i];if(paa&&T.t<a.l-.05)v.play().catch(()=>{});else v.pause()}if(paa)T.raf=requestAnimationFrame(kvtGang);kvtMal()}
function kvtHopp(t){const T=kvT;if(!T)return;T.t=Math.max(0,Math.min(T.L-.05,t));for(const v of kvtV()){const a=T.A[v.parentElement.dataset.i];v.currentTime=a.s+Math.min(T.t,a.l-.05)}kvtMal()}
function kvtLyd(){const T=kvT;if(!T)return;for(const v of kvtV()){const i=+v.parentElement.dataset.i;v.volume=kvLyd.v;v.muted=kvLyd.m||i!==T.lyd||!!T.A[i].stum}kvtMal()}
const kvtFart=()=>{for(const v of kvtV())v.playbackRate=kvFart},kvtHusk=()=>{try{localStorage.setItem('altmulig-klipplyd',JSON.stringify(kvLyd))}catch{}kvtLyd()};
function kvtMal(){const T=kvT,F=$('kvtt');if(!T||!F)return;F.style.setProperty('--p',(T.t/T.L*100).toFixed(3)+'%');F.setAttribute('aria-valuemin',0);F.setAttribute('aria-valuemax',Math.round(T.L));F.setAttribute('aria-valuenow',Math.round(T.t));F.setAttribute('aria-valuetext',`${oqLen(T.t)} of ${oqLen(T.L)}`);const n=`${oqLen(T.t)} <em>/ ${oqLen(T.L)}</em>`;if($('kvttid').innerHTML!==n)$('kvttid').innerHTML=n;
  const stum=kvLyd.m||!kvLyd.v;for(const[e,i,t]of[[$('kvtsp'),T.gaar?'pause':'play',T.gaar?'Pause':'Play'],[$('kvtly'),stum?'volume-x':'volume-2',stum?'Turn the sound on':'Mute']])if(e&&e.dataset.i!==i){e.dataset.i=i;e.innerHTML=ic(i);e.title=t;e.setAttribute('aria-label',t)}}
function kvtDra(){const F=$('kvtt');if(!F||F.dataset.klar)return;F.dataset.klar=1;const til=e=>{const r=F.getBoundingClientRect();kvtHopp(Math.max(0,Math.min(1,(e.clientX-r.left)/r.width))*kvT.L)};
  F.addEventListener('pointerdown',e=>{if(e.button||!kvT)return;kvT.dra=true;for(const v of kvtV())v.pause();F.setPointerCapture(e.pointerId);F.focus({preventScroll:true});til(e);e.preventDefault()});F.addEventListener('pointermove',e=>{if(kvT?.dra)til(e)});for(const n of['pointerup','pointercancel'])F.addEventListener(n,()=>{if(kvT?.dra){kvT.dra=false;kvtGaa(kvT.gaar)}})}
document.addEventListener('input',e=>{if(e.target.id!=='kvtvol')return;kvLyd={v:+e.target.value,m:false};kvtHusk()});
document.addEventListener('keydown',e=>{if(!kvT||!kvtPaa()||$('dlg').open||$('smeny')||e.ctrlKey||e.altKey||e.metaKey||e.target.closest?.('input,select,textarea,#top'))return;const pil={ArrowLeft:-5,ArrowRight:5}[e.key];
  if(pil)kvtHopp(kvT.t+pil);else if(e.key===' '&&!e.target.closest('button,a'))KVDO.kvtspill();else if((e.key===','||e.key==='.')&&!e.target.closest('button,a')){kvtGaa(false);kvtHopp(kvT.t+(e.key==='.'?1:-1)/30)}else if(e.key==='m')KVDO.kvtlyd();else if(e.key==='f')KVDO.kvtfull();else return;e.preventDefault()});
document.addEventListener('pointermove',()=>{const m=$('kvtm');if(!m)return;m.classList.remove('ro');clearTimeout(kvRo);if(document.fullscreenElement===m)kvRo=setTimeout(()=>{if(kvT?.gaar&&!kvT.dra)m.classList.add('ro')},2500)});
const KVTDO={kvtspill:()=>kvtGaa(!kvT.gaar),kvtlyd:()=>{kvLyd=kvLyd.m||!kvLyd.v?{v:kvLyd.v||1,m:false}:{...kvLyd,m:true};if($('kvtvol'))$('kvtvol').value=kvLyd.v;kvtHusk()},kvtfart:()=>{const L=[1,1.5,2,.25,.5];kvFart=L[(L.indexOf(kvFart)+1)%L.length];kvtFart();$('kvtfa').textContent=kvFart+'x'},
  kvtfull:()=>document.fullscreenElement?document.exitFullscreen():$('kvtm').requestFullscreen().catch(()=>{}),
  kvtbytt:i=>{const r=trykket.getBoundingClientRect();meny(kvtAndre(+i).map(([n,P,na])=>[na?'check':'',n,()=>{if(!na)kvtVis(P)}]),r.left,r.bottom+6)},
  kvtmer:()=>{const r=trykket.getBoundingClientRect(),A=kvT.A;meny(A.map((a,i)=>['play',`Open the ${i?'right':'left'} one alone`,()=>OQDO.oqfra(a.x.id+'|'+oqFra(a.x,a.s+(kvT?.t||0)+3))]),r.left,r.top-90)},
  kvtto:id=>{const P=id.split('~').map(p=>p.split(','));kvtVis(P.map(([i,t])=>[i,+t]))},kvtvalgte:()=>{const V=oqValgte();if(!kvtValgt(V))return;const P=V.map(kvtStart);oqValgt.clear();kvtVis(P)}};
// Knappen fra forsøkene i Endgame og fra to kamper mot hverandre. Tom når en av dem ikke kan ses.
const kvtKnapp=(a,b)=>{const P=[a,b].map(k=>k&&oqStedI(k.id,k.t));return OQL&&P.every(Boolean)&&P.every(([id])=>!oqFinn(id)?.u)?`<button class="bt" data-do="kvtto" data-id="${esc(P.map(p=>p[0]+','+Math.round(p[1]*10)/10).join('~'))}">${ic('play')}Watch side by side</button>`:''};
const KVDO={...KVTDO,...KVTADO,skyhent:()=>{const b=document.querySelector('#klvhent button');if(b)b.disabled=true;skyHent(oqX.id).finally(()=>{if(b?.isConnected)b.disabled=false})},skyavbryt:()=>skyAvbryt(oqX.id),klvtilbake:()=>clGaa(oqType,oqSpill,oqSok,oqMer),
  klvspill:()=>{const v=oqV();if(!v)return;if(v.paused){if(kvKutt?.D?.length){const n=kvBitTid(v.currentTime);if(n!==null)v.currentTime=n}else if(kvKutt&&(v.currentTime<kvKutt.a||v.currentTime>=kvKutt.b-.1))v.currentTime=kvKutt.a;v.play().catch(()=>{})}else v.pause()},
  // Har klippet flere kilder, åpner knappen valget av lyd. Er lyden av, slår den på, som før. M demper alltid.
  klvlyd:()=>{const v=oqV();if(v&&(v.muted||!v.volume)||!kvHarSpor(oqX))return kvStum();if(!kvSporLukk()){$('klvspor').hidden=false;$('klvly').setAttribute('aria-expanded','true')}},
  klvfart:()=>{const L=[1,1.5,2,.25,.5];kvFart=L[(L.indexOf(kvFart)+1)%L.length];oqV().playbackRate=kvFart;$('klvfa').textContent=kvFart+'x'},
  klvmer:()=>{kvMer=!kvMer;$('klvo').hidden=!kvMer;document.querySelector('[data-do=klvmer]').setAttribute('aria-expanded',kvMer)},
  // Er videoen lang, vises ti minutter rundt der du er, så håndtakene kan settes nøyaktig.
  klvdel:()=>{if(kvDelLukk(true))return;kvDelVis();document.querySelector('#klvdel [aria-checked=true]')?.focus({preventScroll:true})},
  klvdelv:k=>{kvDelV=k;try{localStorage.setItem('altmulig-klippdel',k)}catch{}kvDelVis();document.querySelector(`#klvdel [data-id="${k}"]`).focus({preventScroll:true})},
  klvdelja:()=>{const v=kvDelValgt(kvDelRader(oqX));kvDelLukk(true);kvDelLag(oqX,kvKam,v)},
  klvkrymp:()=>kvkApne(oqX),klvkrympja:()=>kvkJa(),
  klvkamp:k=>{const[a,b]=k.split('|').map(Number),K=kvKutt;let[fra,til]=kvKampUt({a,b});const har=kvKampBit({a,b});if(har)kvBitVelg(har);else{
    // Ligger en annen bit oppå noe av kampen, blir det det som er igjen av den.
    for(const d of K.D||[])if(d[0]<til&&d[1]>fra)d[0]<=fra?fra=Math.max(fra,d[1]):til=Math.min(til,d[0]);if(til-fra<1)return;K.a=Math.max(0,fra);K.b=til}if(K.a<K.r0||K.b>K.r1){K.r0=Math.min(K.r0,K.a);K.r1=Math.max(K.r1,K.b);K.film=null;K.henter=false;draw()}kvHopp(K.a);oqV()?.play().catch(()=>{})},
  klvborte:a=>{const v=oqV();if(!v)return;kvBoSe=oqX.id+a;$('klvbb')?.remove();kvHopp(+a+.05);v.play().catch(()=>{})},
  klvfraher:id=>{const[i,d]=id.split('|'),t=Number(d)+(oqV()?.currentTime||0);kvFra=Math.max(.01,t);oqVis(i)},
  klvny:()=>{const K=kvKutt,h=K&&kvLedig(K);if(!h||kvBiter(K).length>=KVBITER)return;const w=h[1]-h[0],l=Math.min(30,w/2),a=h[0]+Math.min(30,(w-l)/2);K.D=[...(K.D||[]),[K.a,K.b]];K.a=a;K.b=a+l;oqV()?.pause();kvHopp(a);$('klva').focus({preventScroll:true})},
  klvbit:t=>{const q=kvBiter().find(q=>q[0]===+t);if(!q)return;kvBitVelg(q);kvHopp(q[0]);$('klva').focus({preventScroll:true})},
  klvkutt:()=>{const x=oqX,mor=(m=>m?.ku?null:m)(kvMor(x));if(mor){const d=Math.max(0,(x.s-mor.s)/1e3),e=Math.min(mor.l,d+x.l),g=Math.max(30,Math.min(300,x.l));kvBytt({mor,d,r0:Math.max(0,d-g),r1:Math.min(mor.l,e+g),a:d,b:e});return}const L=kvLen(x),t=oqV()?.currentTime||0,r0=L<=600?0:Math.max(0,Math.min(L-600,t-300)),r1=Math.min(L,r0+600),b=Math.min(r1,Math.max(t+Math.min(15,L/4),r0+Math.min(30,L/2)));kvKutt={r0,r1,a:Math.max(r0,b-Math.min(30,L/2)),b};draw();kvHopp(kvKutt.a)},
  klvavbryt:()=>{if(kvKutt?.mor)return kvBytt(null);kvKutt=null;draw()},
  oqlag:()=>{const x=oqX,K=kvKutt;
    // Går det ikke, står bitene der de sto.
    if(K.D?.length){const r=v=>Math.round(v*100)/100;if(K.mor)kvBytt(null);else{kvKutt=null;draw()}say('Putting the clip together…');return oqGjor('opptaksnitt:',JSON.stringify({id:(K.mor||x).id,biter:kvBiter(K).map(q=>q.map(r))}),'Couldn’t save the clip').then(()=>{oqNr=-1;oqVent=0;say('The clip is saved.')}).catch(()=>{if(oqX?.id!==x.id||kvKutt||page!=='klippvis')return;K.film=null;K.henter=false;if(K.mor)kvBytt(K);else{kvKutt=K;draw()}})}
    if(K.mor)return kvForleng(x,K);kvKutt=null;draw();say('Saving the clip…');oqGjor('opptaksnitt:',JSON.stringify({id:x.id,a:Math.round(K.a*100)/100,b:Math.round(K.b*100)/100}),'Couldn’t save the clip').then(()=>{oqNr=-1;oqVent=0;say('The clip is saved.')}).catch(()=>{})},
  klvnavn:()=>{const x=oqX,h=document.querySelector('#head h1'),k=h.querySelector('.klvnavn');const i=document.createElement('input');i.className='in klvinn';i.id='oqnavn';i.maxLength=80;i.placeholder=oqAuto(x)||vis(x.n);i.setAttribute('aria-label','Name');i.autocomplete='off';i.value=x.navn||'';k.replaceWith(i);i.focus();i.select();let av=false;i.addEventListener('keydown',e=>{if(e.key==='Enter')i.blur();else if(e.key==='Escape'){av=true;i.blur()}});i.addEventListener('blur',()=>{const n=i.value.trim().replace(/\s+/g,' ');if(!av&&n!==(x.navn||'')){const før=x.navn;x.navn=n;oqGjor('opptaknavn:',x.id+'|'+n,'Couldn’t save the name').catch(()=>{x.navn=før;if(page==='klippvis')draw()})}if(page==='klippvis')draw()},{once:true})},
  klvfra:()=>{kvStartet='';kvHopp(0);document.querySelector('.klvfra')?.remove();oqV()?.play().catch(()=>{})},klvbilde:kvBildeTa,klvbvis:id=>{kvBiBort();sbAapne(id)},
  klvhoyre:k=>{kvHoyre=k;kvSideNy();document.querySelector(`.klvl [data-id="${k}"]`)?.focus()},
  klvoy:t=>{kvHopp(+t);oqV()?.play().catch(()=>{})},
  klvsang:t=>{kvHopp(+t+.05);oqV()?.play().catch(()=>{})},
  // Forrige går til starten av sangen du er i, og rett etter starten til den før, som i Spotify.
  klvsteg:d=>{const t=oqV()?.currentTime||0,v=+d>0?kvSL.find(v=>v[0]>t):kvSL.findLast(v=>v[0]<t-3)||kvSL[0];if(v)kvHopp(v[0]+.05)},
  oqhopp:t=>{kvHopp(+t-20);oqV()?.play().catch(()=>{})},oqfull:()=>document.fullscreenElement?document.exitFullscreen():$('klvm').requestFullscreen().catch(()=>{}),
  oqkam:()=>{kvKam=!kvKam;const k=$('oqk');if(k)k.hidden=!kvKam;$('oqkb').setAttribute('aria-pressed',kvKam)}};
