/* Achievements på Time and stats: hentingen fra Steam, året måned for måned, og dagene i en måned. Veggen og de andre fanene er i prestvegg.js. Settes inn foran start.js av build.py. */
// pqAar er året som vises, eller PQ12: de siste tolv månedene, med den som går til slutt ('' er den vanlige siden). pqAuto er det MAYA valgte selv, og det følger med når flere år kommer fra Steam. pqM er måneden som er åpen, pqSp spillet, og pqDu de to spillene nederst. pqGang er hentingen som pågår.
const PQ12='12';let pqAar='',pqAuto='',pqM='',pqSp='',pqDu=['',''],pqGang=null,pqUte=[],pqStopp='';
// Er hentingen slått av, står det som alt er lagret.
const pqKan=()=>!!PR&&(prPaa||pgHar()||Object.values(PR).some(prHar)),pqKnapp=()=>{if(own&&!demo&&!PR)prLes();return pqKan()&&bibliotek().some(x=>x.min>=1&&prId(x))?`<button class="bt" data-do="pqaar" data-id="">${ic('trophy')}Achievements</button>`:''};
// Alle spillene med prestasjoner, og alle prestasjonene som har en dato, de nyeste først. Skjulte spill er ikke med.
function pqData(){
  const S=nSkjult(),B=prSpill(bibliotek()),G=[],L=[];for(const id in PR){const g=PR[id];if(!prHar(g))continue;const x=B.get(id);if(!x||S(x.n)||S(x.m||x.n))continue;const F=prFaatt(g);G.push({x,g,id,n:F.length,av:g.s.length});for(const o of F)if(o.t)L.push({x,o,id,k:key(o.t)})}
  return{G:G.sort((a,b)=>b.n-a.n),L:L.sort((a,b)=>b.o.t-a.o.t)};
}
/* ---------- Hentingen ---------- */
// Hvert spill én gang i døgnet, ett i sekundet, og aldri mens du spiller. Den går videre når du forlater siden.
const pqGammel=id=>{const g=PR[id];return!g||alderNaa(g.t||0)>(g.ingen?30:g.nekt?7:1)*864e5};
// Er alle spillene hentet før, står tallene fra sist, og de nye kommer uten at siden venter. Bare spill som aldri er hentet, vises som noe som pågår (ny).
// Med forut hentes bare dem, stille etter start, så siden er klar når du åpner den.
const pqNy=()=>!!pqGang?.ny;
async function pqHent(alt=false,forut=false){
  if(pqGang||!own||demo||!prPaa||!PR)return;const L=bibliotek().filter(x=>x.min>=1).flatMap(x=>prIder(x).map(id=>({n:x.n,min:x.min,id}))).filter(({id})=>/^\d{1,10}$/.test(id)&&(alt?pqUte.includes(id):forut?!PR[id]:pqGammel(id)&&!pqUte.includes(id))).sort((a,b)=>b.min-a.min);if(!L.length)return;
  const runde=prRunde,g=pqGang={i:0,av:L.length,n:'',ny:L.some(x=>!PR[x.id])};let sviktet=0;pqStopp='';if(alt)pqUte=[];
  for(const x of L){
    if(playing())prSkrivRest();while(playing())await new Promise(r=>setTimeout(r,3e4));if(runde!==prRunde||!prPaa)break;prSpar=true;
    g.n=x.n;if(pqAar&&g.ny)soft();const{id}=x;await prHent(id);g.i++;const f=prFeil.id===id&&prFeil.hva;if(f){if(prNokkel(f)||f==='konto'){pqStopp='nokkel';break}if(!forut)pqUte.push(id);else if(++sviktet>2)break}
    // Er profilen privat, sier Steam nei til alt. Da er det nok med tre.
    if(PR[id]?.nekt&&g.i>=3&&L.slice(0,3).every(q=>PR[q.id]?.nekt)){pqStopp='nekt';break}
    await new Promise(r=>setTimeout(r,1e3));
  }
  prSkrivRest();pqGang=null;if(pqAar)soft();if(forut&&page==='prest'&&runde===prRunde)pqHent();
}
/* ---------- Siden ---------- */
const pqRad=(i,t,k,kl='')=>`<div class="pqs ${kl}">${ic(i)}<span>${t}</span>${k}</div>`;
function pqStatus(){
  const g=pqGang,nekt=pqStopp==='nekt'||!g&&Object.values(PR).length>0&&Object.values(PR).every(q=>q.nekt);
  return(g?.ny?`<div class="pqh" role="status"><div><span>Getting the dates from Steam, ${g.i} of ${fl(g.av,'game')}</span><span class="m el">${esc(visX(g))}</span></div>${bar(g.i/g.av*100)}</div>`:'')+
    (nekt?pqRad('lock','Steam doesn’t share your achievements. Your game details are set to private.','<button class="bt" data-do="prsynlig">How to change it</button>'):pqStopp==='nokkel'?pqRad('lock','Your Steam key doesn’t work any more.',PRSETT):!g&&pqUte.length?pqRad('triangle-alert',`${fl(pqUte.length,'game')} did not answer. ${pqUte.length===1?'Its':'Their'} achievements are missing.`,'<button class="bt" data-do="pqigjen">Try again</button>'):'');
}
// Timene i spillet da du fikk den. Bare når alt er målt av MAYA, og ingen timer kom fra Steam eller er skrevet inn.
function pqEtter(x,o){const m=pqTimer(x)?.da(o.t);return m>=60?`, after ${nf(Math.floor(m/60))} h`:m>=1?`, after ${dur(m)}`:''}
function pqDager(L,m){const D=L.filter(q=>q.k.startsWith(m)).reverse();let sist='';return`<div class="pqd">${D.map(q=>{const ny=q.k!==sist;sist=q.k;return`<button data-do="pqboks" data-id="${esc(q.id+'|'+q.o.id)}"><span class="m">${ny?fmt(from(q.k),{weekday:'short',day:'numeric'}):''}</span>${prIkon(q.o)}<span><b class="el">${esc(q.o.n)}</b><span class="m el">${esc(q.x.n)}${pqEtter(q.x,q.o)}</span></span><span class="m">${klok(q.o.t)}</span></button>`}).join('')}</div>`}
const pqTolv=y=>y===PQ12?Array.from({length:12},(_,i)=>mndFlytt(key(Date.now()).slice(0,7),i-11)):YMND(y);
function pqSide(){
  const Q=pqData(),topp=pqStatus();if(pqVis==='siste')return topp+pviSide(pgMed(Q));if(pqVis==='vegg')return topp+pqVegg(Q,pgData());if(pqVis==='dag')return topp+pqBeste(Q);if(pqVis==='to')return topp+pqDuell(Q);
  const{G,L:alle}=Q,L0=pqSp&&G.some(g=>g.id===pqSp)?alle.filter(q=>q.id===pqSp):(pqSp='',alle),Å=[...new Set([iAar(),...alle.map(q=>q.k.slice(0,4))])].sort().reverse(),nå=key(Date.now()),gyldig=pqAar===PQ12?Å.length>1:Å.includes(pqAar),y=gyldig&&pqAar!==pqAuto?pqAar:pqAar=pqAuto=Å.length>1?PQ12:iAar(),tolv=y===PQ12,MND=pqTolv(y),L=L0.filter(q=>MND.includes(q.k.slice(0,7))),per=tolv?'the last 12 months':y,x=pqSp&&G.find(g=>g.id===pqSp).x;
  const tell=f=>{const M=new Map;for(const q of L)M.set(f(q),(M.get(f(q))||0)+1);return[...M].sort((a,b)=>b[1]-a[1])},S=tell(q=>q.x.n),M=tell(q=>q.k.slice(0,7)),D=tell(q=>q.k),mn=m=>fmt(from(m+'-01'),{month:'long'});
  const velg=`<div class="ctl">${G.length>1?sel('pqspill',pqSp,[['','All games'],...G.map(g=>[g.id,g.x.n])],'Game'):''}${Å.length>4?sel('pqaarv',y,[[PQ12,'12 months'],...Å.map(q=>[q,q])],'Period'):Å.length>1?`<div class="ss" role="group" aria-label="Period">${[[PQ12,'12 months'],...Å.map(q=>[q,q])].map(([q,t])=>`<button data-do="pqaar" data-id="${q}" aria-pressed="${q===y}">${t}</button>`).join('')}</div>`:''}</div>`;
  const tall=kpi([['trophy','or',`Unlocked in ${tolv?'12 months':y}`,nf(L.length),'',S.length?`In ${ramse(S.length>3?[...S.slice(0,2).map(s=>esc(s[0])),`${S.length-2} more`]:S.map(s=>esc(s[0])))}`:pqNy()?'Asking Steam now':'None yet'],['calendar','li','Best month',pqNy()||!M.length?'–':mn(M[0][0]),'',pqNy()?'Waiting for all the games':M.length?fl(M[0][1],'achievement'):'&nbsp;'],['zap','bl','Most in one day',D.length?nf(D[0][1]):'–','',D.length?fmt(from(D[0][0]),{day:'numeric',month:'long'}):'&nbsp;'],['clock','gr','Newest',L.length?near(-until(L[0].k)):'–','',L.length?esc(L[0].o.n):'&nbsp;']]);
  // En måned uten måling har ingen timer, og en som ikke er kommet, er en stiplet ramme.
  const først=key(dayAt(Math.max(0,age()))).slice(0,7),felt=MND.map(m=>{const A=L.filter(q=>q.k.startsWith(m)).reverse(),kom=m>nå.slice(0,7),d=new Date(+m.slice(0,4),+m.slice(5),0).getDate(),t=!kom&&m>=først?span(-until(m+'-01'),Math.max(0,-until(m+'-'+p2(d))),x?'a:'+(x.m||x.n):'c:Spill'):0,H=`<span class="pqt"><b>${mn(m)}</b>${t>=30?`<span class="m">${t>=60?nf(Math.floor(visMin(t)/60))+' h':dur(t)}</span>`:''}</span>`;
    return kom?`<div class="pqm kom">${H}<span class="m">Not here yet</span></div>`:A.length?`<button class="pqm" data-do="pqmnd" data-id="${m}" aria-expanded="${pqM===m}">${H}<span class="pqi">${A.slice(0,A.length>7?6:7).map(q=>prIkon(q.o)).join('')}${A.length>7?`<i class="pri gra">+${A.length-6}</i>`:''}</span><span class="m">${fl(A.length,'achievement')}</span></button>${pqM===m?pqDager(L,m):''}`:`<div class="pqm">${H}<span class="m">None this month</span></div>`}).join('');
  const nær=[...new Set(L0.map(q=>q.k.slice(0,4)))].sort((a,b)=>Math.abs(a-(tolv?iAar():y))-Math.abs(b-(tolv?iAar():y)))[0],eldst=L0.at(-1);
  const tom=`<div class="zbn"><i>${ic('trophy')}</i><div><b>No achievements in ${per}</b><p class="m">${eldst?`Your first one is from ${fmt(from(eldst.k),{day:'numeric',month:'long',year:'numeric'})}.`:pqNy()?'MAYA is asking Steam, one game at a time.':'Steam has none with a date for your games.'}</p></div>${nær?`<button class="bt" data-do="pqaar" data-id="${nær}">Go to ${nær}</button>`:''}</div>`;
  return topp+(L.length?tall:'')+`<section>${hdr('Month by month','',velg)}${L.length?`<div class="pqg">${felt}</div>`:tom}</section>`;
}
document.addEventListener('change',e=>{const t=e.target;if(t.id==='pqspill'){pqSp=t.value;pqM='';draw();$('pqspill')?.focus({preventScroll:true})}else if(t.id==='pqaarv')PQDO.pqaar(t.value);else if(t.id==='pqa'||t.id==='pqb'){const v=[$('pqa').value,$('pqb').value];pqDu=v;draw();$(t.id)?.focus({preventScroll:true})}});
// Egen side under Stats. Hentingen begynner når du kommer hit, ikke ved hver tegning.
let pqInne=false;
function pqHele(){
  const n=pqFaner();if(!pqKan())return['Achievements','',n,own&&!demo&&!PR?prLesefeil?`<section>${tomSide('triangle-alert','Your achievements can’t be read right now','The file is in use. MAYA tries again every minute.')}</section>`:'':`<section>${tomSide('trophy','No achievements yet','Connect Steam in Settings, and they show up here.',PRSETT)}</section>`];
  if(!pqAar)pqAar=pqAuto=PQ12;if(!pqInne){pqInne=true;setTimeout(()=>{if(page==='prest')pqHent()})}return['Achievements','',n,pqSide()];
}
addEventListener('hashchange',()=>{if(location.hash==='#prest')return;pqAar='';pqM='';pqInne=false;pqNullV()});
const PQDO={pqaar:y=>{pqAar=y;pqAuto='';pqM='';pqVis='mnd';if(page!=='prest')return void(location.hash='prest');draw();pqHent()},pqmnd:m=>{pqM=pqM===m?'':m;draw();document.querySelector(`[data-do=pqmnd][data-id="${m}"]`)?.focus({preventScroll:true})},pqigjen:()=>{pqHent(true);draw()},
  pqvis:id=>{const q=pgMed(pqData()).L.find(q=>q.id+'|'+q.o.id===id);if(!q)return;$('dlg').close();if(!q.gacha)prGaa=q.o;location.hash=sideAdr(sideFor(q.x))}};
