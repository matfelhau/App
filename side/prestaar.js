/* Achievements på Time and stats: året måned for måned, dagene i en måned, og to spill ved siden av hverandre. Settes inn foran start.js av build.py. */
// pqAar er året som vises ('' er den vanlige siden), pqM måneden som er åpen, pqSp spillet, og pqDu de to spillene nederst. pqGang er hentingen som pågår.
let pqAar='',pqM='',pqSp='',pqDu=['',''],pqGang=null,pqUte=[],pqStopp='';
const pqKan=()=>prPaa&&!!PR,pqKnapp=()=>{if(own&&!demo&&!PR)prLes();return pqKan()&&bibliotek().some(x=>x.min>=1&&prId(x))?`<button class="bt" data-do="pqaar" data-id="${iAar()}">${ic('trophy')}Achievements</button>`:''};
// Alle spillene med prestasjoner, og alle prestasjonene som har en dato, de nyeste først. Skjulte spill er ikke med.
function pqData(){
  const S=nSkjult(),B=bibliotek(),G=[],L=[];for(const id in PR){const g=PR[id];if(!prHar(g))continue;const x=B.find(x=>x.k.some(e=>e.b==='Steam'&&e.id===id));if(!x||S(x.n)||S(x.m||x.n))continue;const F=prFaatt(g);G.push({x,g,n:F.length,av:g.s.length});for(const o of F)if(o.t)L.push({x,o,k:key(o.t)})}
  return{G:G.sort((a,b)=>b.n-a.n),L:L.sort((a,b)=>b.o.t-a.o.t)};
}
/* ---------- Hentingen ---------- */
// Hvert spill én gang i døgnet, ett i sekundet, og aldri mens du spiller. Den går videre når du forlater siden.
const pqGammel=id=>{const g=PR[id];return!g||Date.now()-(g.t||0)>(g.ingen?30:g.nekt?7:1)*864e5};
async function pqHent(alt=false){
  if(pqGang||!own||demo||!pqKan())return;const L=bibliotek().filter(x=>x.min>=1&&/^\d{1,10}$/.test(prId(x))&&(alt?pqUte.includes(prId(x)):pqGammel(prId(x))&&!pqUte.includes(prId(x)))).sort((a,b)=>b.min-a.min);if(!L.length)return;
  const runde=prRunde,g=pqGang={i:0,av:L.length,n:''};pqStopp='';if(alt)pqUte=[];
  for(const x of L){
    while(playing())await new Promise(r=>setTimeout(r,3e4));if(runde!==prRunde||!prPaa)break;
    g.n=x.n;if(pqAar)soft();const id=prId(x);await prHent(id);g.i++;const f=prFeil.id===id&&prFeil.hva;if(f){if(prNokkel(f)||f==='konto'){pqStopp='nokkel';break}pqUte.push(id)}
    // Er profilen privat, sier Steam nei til alt. Da er det nok med tre.
    if(PR[id]?.nekt&&g.i>=3&&L.slice(0,3).every(q=>PR[prId(q)]?.nekt)){pqStopp='nekt';break}
    await new Promise(r=>setTimeout(r,1e3));
  }
  pqGang=null;if(pqAar)soft();
}
/* ---------- Siden ---------- */
const pqRad=(i,t,k,kl='')=>`<div class="pqs ${kl}">${ic(i)}<span>${t}</span>${k}</div>`;
function pqStatus(){
  const g=pqGang,nekt=pqStopp==='nekt'||!g&&Object.values(PR).length>0&&Object.values(PR).every(q=>q.nekt);
  return(g?`<div class="pqh" role="status"><div><span>Getting the dates from Steam, ${g.i} of ${fl(g.av,'game')}</span><span class="m el">${esc(g.n)}</span></div>${bar(g.i/g.av*100)}</div>`:'')+
    (nekt?pqRad('lock','Steam does not share your achievements. Your game details are set to private.','<button class="bt" data-do="prsynlig">How to change it</button>'):pqStopp==='nokkel'?pqRad('lock','The Steam key does not work any more.',PRSETT):!g&&pqUte.length?pqRad('triangle-alert',`${fl(pqUte.length,'game')} did not answer. ${pqUte.length===1?'Its':'Their'} achievements are missing.`,'<button class="bt" data-do="pqigjen">Try again</button>'):'');
}
// Timene i spillet da du fikk den. Bare når alt er målt av MAYA, og ingen timer kom fra Steam eller er skrevet inn.
function pqEtter(x,o){const f=Math.max(0,age());if(!x.m||foer(x.m)||foer(x.n)||key(o.t)<key(dayAt(f)))return'';const m=span(f,-until(key(o.t))+1,'a:'+x.m)+Math.min(mins(-until(key(o.t)),'a:'+x.m),add(gameSess().filter(s=>s.n===x.m&&key(s.s)===key(o.t)).map(s=>Math.max(0,Math.min(s.e,o.t)-s.s)/6e4)));return m>=60?`, after ${nf(Math.floor(m/60))} h`:m>=1?`, after ${dur(m)}`:''}
function pqDager(L,m){const D=L.filter(q=>q.k.startsWith(m)).reverse();let sist='';return`<div class="pqd">${D.map(q=>{const ny=q.k!==sist;sist=q.k;return`<button data-do="pqvis" data-id="${esc(prId(q.x)+'|'+q.o.id)}"><span class="m">${ny?fmt(from(q.k),{weekday:'short',day:'numeric'}):''}</span>${prIkon(q.o)}<span><b class="el">${esc(q.o.n)}</b><span class="m el">${esc(q.x.n)}${pqEtter(q.x,q.o)}</span></span><span class="m">${klok(q.o.t)}</span></button>`}).join('')}</div>`}
function pqDuell(G){
  const K=G.filter(g=>g.av>0);if(K.length<2)return'';const finn=(id,i)=>K.find(g=>prId(g.x)===id)||null;let a=finn(pqDu[0])||K[0],b=finn(pqDu[1]);if(!b||b===a)b=K.find(g=>g!==a);
  const O=g=>K.filter(q=>q!==g).map(q=>[prId(q.x),q.x.n]),rad=g=>{const m=g.x.min;return`<div class="pqr"><div>${spillIko(g.x)}<b class="el">${esc(g.x.n)}</b><b>${nf(g.n)} of ${nf(g.av)}</b></div>${bar(g.n/g.av*100,spillfarge(g.x.m||g.x.n))}<p class="m">${m>=1?`${m>=60?nf(Math.round(m/60))+' h':dur(m)}${g.n?`, ${m/g.n>=60?nf(Math.round(m/g.n/60))+' h':dur(m/g.n)} for each`:''}`:'No time yet'}</p></div>`};
  return`<section>${hdr('Side by side','Unlocked, and how many hours for each',`<div class="ctl">${sel('pqa',prId(a.x),O(b),'First game')}${sel('pqb',prId(b.x),O(a),'Second game')}</div>`)}${rad(a)}${rad(b)}</section>`;
}
function pqSide(){
  const{G,L:alle}=pqData(),L0=pqSp&&G.some(g=>prId(g.x)===pqSp)?alle.filter(q=>prId(q.x)===pqSp):(pqSp='',alle),Å=[...new Set([iAar(),...alle.map(q=>q.k.slice(0,4))])].sort().reverse(),y=Å.includes(pqAar)?pqAar:pqAar=iAar(),L=L0.filter(q=>q.k.startsWith(y)),nå=key(Date.now()),x=pqSp&&G.find(g=>prId(g.x)===pqSp).x;
  const tell=f=>{const M=new Map;for(const q of L)M.set(f(q),(M.get(f(q))||0)+1);return[...M].sort((a,b)=>b[1]-a[1])},S=tell(q=>q.x.n),M=tell(q=>q.k.slice(0,7)),D=tell(q=>q.k),mn=m=>fmt(from(m+'-01'),{month:'long'});
  const velg=`<div class="ctl">${G.length>1?sel('pqspill',pqSp,[['','All games'],...G.map(g=>[prId(g.x),g.x.n])],'Game'):''}${Å.length>4?sel('pqaarv',y,Å.map(q=>[q,q]),'Year'):Å.length>1?`<div class="ss" role="group" aria-label="Year">${Å.map(q=>`<button data-do="pqaar" data-id="${q}" aria-pressed="${q===y}">${q}</button>`).join('')}</div>`:''}<button class="bt" data-do="pqut">${ic('x')}Back to time</button></div>`;
  const tall=kpi([['trophy','or',`Unlocked in ${y}`,nf(L.length),'',S.length?`In ${ramse(S.length>3?[...S.slice(0,2).map(s=>esc(s[0])),`${S.length-2} more`]:S.map(s=>esc(s[0])))}`:pqGang?'Asking Steam now':'None yet'],['calendar','li','Best month',pqGang||!M.length?'–':mn(M[0][0]),'',pqGang?'Waiting for all the games':M.length?fl(M[0][1],'achievement'):'&nbsp;'],['zap','bl','Most in one day',D.length?nf(D[0][1]):'–','',D.length?fmt(from(D[0][0]),{day:'numeric',month:'long'}):'&nbsp;'],['clock','gr','Newest',L.length?near(-until(L[0].k)):'–','',L.length?esc(L[0].o.n):'&nbsp;']]);
  // En måned uten måling har ingen timer, og en som ikke er kommet, er en stiplet ramme.
  const først=key(dayAt(Math.max(0,age()))).slice(0,7),felt=YMND(y).map(m=>{const A=L.filter(q=>q.k.startsWith(m)).reverse(),kom=m>nå.slice(0,7),d=new Date(+y,+m.slice(5),0).getDate(),t=!kom&&m>=først?span(-until(m+'-01'),Math.max(0,-until(m+'-'+p2(d))),x?'a:'+(x.m||x.n):'c:Spill'):0,H=`<span class="pqt"><b>${mn(m)}</b>${t>=30?`<span class="m">${nf(Math.round(t/60))} h</span>`:''}</span>`;
    return kom?`<div class="pqm kom">${H}<span class="m">Not here yet</span></div>`:A.length?`<button class="pqm" data-do="pqmnd" data-id="${m}" aria-expanded="${pqM===m}">${H}<span class="pqi">${A.slice(0,A.length>7?6:7).map(q=>prIkon(q.o)).join('')}${A.length>7?`<i class="pri gra">+${A.length-6}</i>`:''}</span><span class="m">${fl(A.length,'achievement')}</span></button>${pqM===m?pqDager(L,m):''}`:`<div class="pqm">${H}<span class="m">None this month</span></div>`}).join('');
  const nær=[...new Set(L0.map(q=>q.k.slice(0,4)))].sort((a,b)=>Math.abs(a-y)-Math.abs(b-y))[0],eldst=L0.at(-1);
  const tom=`<div class="zbn"><i>${ic('trophy')}</i><div><b>No achievements in ${y}</b><p class="m">${eldst?`Your first one is from ${fmt(from(eldst.k),{day:'numeric',month:'long',year:'numeric'})}.`:pqGang?'MAYA is asking Steam, one game at a time.':'Steam has none with a date for your games.'}</p></div>${nær?`<button class="bt" data-do="pqaar" data-id="${nær}">Go to ${nær}</button>`:''}</div>`;
  return pqStatus()+(L.length?tall:'')+`<section>${hdr('Month by month',L.length?'Press a month to see the days':'',velg)}${L.length?`<div class="pqg">${felt}</div>`:tom}</section>`+pqDuell(G);
}
document.addEventListener('change',e=>{const t=e.target;if(t.id==='pqspill'){pqSp=t.value;pqM='';draw();$('pqspill')?.focus({preventScroll:true})}else if(t.id==='pqaarv')PQDO.pqaar(t.value);else if(t.id==='pqa'||t.id==='pqb'){const v=[$('pqa').value,$('pqb').value];pqDu=v;draw();$(t.id)?.focus({preventScroll:true})}});
addEventListener('hashchange',()=>{pqAar='';pqM=''});
const PQDO={pqaar:y=>{const ny=!pqAar;pqAar=y;pqM='';draw();if(ny)$('main').scrollTo(0,0);pqHent()},pqut:()=>{pqAar='';pqM='';draw()},pqmnd:m=>{pqM=pqM===m?'':m;draw();document.querySelector(`[data-do=pqmnd][data-id="${m}"]`)?.focus({preventScroll:true})},pqigjen:()=>{pqHent(true);draw()},
  pqvis:id=>{const q=pqData().L.find(q=>prId(q.x)+'|'+q.o.id===id);if(!q)return;prGaa=q.o;location.hash=sideAdr(sideFor(q.x))}};
