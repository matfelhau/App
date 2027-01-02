/* Days in a row på pause: trykk på tallet, og dra over dagene du er borte. Settes inn foran start.js av build.py. */
// store.rekkepause er dagene, 'ÅÅÅÅ-MM-DD'. De ligger for seg selv, for store.pausedag betyr at PC-en var på mens målingen sto på pause, og Game Market leser den slik.
const RPMAKS=14,rpPaa=k=>Array.isArray(store.rekkepause)&&store.rekkepause.includes(k),rpFram=()=>(store.rekkepause||[]).filter(k=>k>=key(Date.now())).sort();
// Den første sammenhengende pausen som ikke er over: [fra, til].
function rpNeste(){const F=rpFram();if(!F.length)return null;let i=0;while(F[i+1]&&until(F[i+1])===until(F[i])+1)i++;return[F[0],F[i]]}
const rpDag=k=>fmt(from(k),{day:'numeric',month:'long'}),rpSpenn=(a,b)=>a===b?rpDag(a):`${rpDag(a)} to ${rpDag(b)}`,rpDager=(a,b)=>Array.from({length:Math.abs(until(b)-until(a))+1},(_,i)=>key(dayAt(-Math.min(until(a),until(b))-i)));
// To pauser rett etter hverandre er én lang. Den kan beholdes eller kortes ned, men ikke bli lengre.
const rpGrense=()=>Math.max(RPMAKS,rpGml.length);
let rpA='',rpB='',rpGml=[],rpDrar=false,rpM=0;
function rpMaaned(o){
  const s=new Date(new Date().getFullYear(),new Date().getMonth()+o,1),n=new Date(s.getFullYear(),s.getMonth()+1,0).getDate(),nå=key(Date.now()),V=rpA?new Set(rpDager(rpA,rpB)):null;
  return`<div><b>${fmt(s,{month:'long',...(s.getFullYear()!==new Date().getFullYear()?{year:'numeric'}:{})})}</b><div class="rpg">${WD.map(d=>`<span>${d.slice(0,2)}</span>`).join('')}${'<i></i>'.repeat((s.getDay()+6)%7)}${Array.from({length:n},(_,i)=>{const k=key(new Date(s.getFullYear(),s.getMonth(),i+1,12)),b=-until(k),spilt=b>=0&&mins(b,'c:Spill')>=1,p=rpPaa(k);
    return`<button type="button" data-rp="${k}" ${b>0?'disabled':''} class="${spilt?'rpj':''} ${p?'rpp':''} ${k===nå?'rpn':''} ${V?.has(k)?'rpv':''}" aria-pressed="${!!V?.has(k)}" aria-label="${fmt(from(k),{weekday:'long',day:'numeric',month:'long'})}${spilt?', played':p?', on pause':''}">${i+1}</button>`}).join('')}</div></div>`;
}
function rpTegn(){
  const e=$('rpk');if(!e)return;const st=streak()[0],n=rpA?rpDager(rpA,rpB).length:0,N=rpNeste(),fok=document.activeElement?.dataset?.rp,[a,b]=rpA?[rpA,rpB].sort():[];let T;
  e.innerHTML=`<div class="rpb"><button type="button" class="bt ikon liten" data-do="rpbla" data-id="-1" aria-label="Month before" ${rpM<=0?'disabled':''}>${ic('chevron-left')}</button><button type="button" class="bt ikon liten" data-do="rpbla" data-id="1" aria-label="Month after" ${rpM>=11?'disabled':''}>${ic('chevron-right')}</button></div><div class="rpm">${rpMaaned(rpM)}${rpMaaned(rpM+1)}</div>`+
    (n>rpGrense()?`<div class="rpl rpfor" role="alert">${ic('triangle-alert')}<span>You can pause up to ${RPMAKS} days at a time. This is ${n}.</span>${rpGml.length?'<button type="button" class="bt" data-do="rpav">Cancel</button>':''}</div>`:
    n?`<div class="rpl"><div><b>${rpSpenn(a,b)}</b><span class="m">${st?`${st} stays at ${st} until you are back`:'Days on pause never break a streak'}</span></div><button type="button" class="bt" data-do="rpav">Cancel</button><button type="button" class="bt bk" data-do="rppaa">${ic('pause')}Pause for ${fl(n,'day')}</button></div>`:
    (T=rtTur(N))?`<div class="rpl rpg2">${ic('pause')}<div><b class="el" title="${esc(T.x.t)}">${esc(T.x.t)}, ${rtSpenn(...N)}</b><span class="m">On pause from your calendar.${st?` ${fl(st,'day')} ${st===1?'is':'are'} safe.`:''}</span></div><button type="button" class="bt" data-do="rpendre">Change</button><button type="button" class="bt" data-do="rpbort">Remove</button></div>`:
    N?`<div class="rpl rpg2">${ic('pause')}<span>${N[0]<=key(Date.now())?`Your streak is on pause until ${rpDag(N[1])}.`:`Your streak is on pause from ${rpSpenn(...N)}.`} ${st?`${fl(st,'day')} ${st===1?'is':'are'} safe.`:''}${rpPaa(key(Date.now()))&&mins(0,'c:Spill')>=1?' You played today, so it counts.':''}</span><button type="button" class="bt" data-do="rpendre">Change</button><button type="button" class="bt" data-do="rpbort">Remove</button></div>`:
    // Feltet står der alltid, så kalenderen ikke flytter seg mens du drar.
    `<div class="rpl m"><span>Nothing is on pause</span></div>`);
  if(fok)e.querySelector(`[data-rp="${fok}"]`)?.focus({preventScroll:true});
}
function rpVindu(){
  rpA=rpB='';rpGml=[];rpDrar=false;rpM=0;const st=streak()[0];$('dlg').innerHTML=`<div class="f rpk0"><h2>${st?`${fl(st,'day')} in a row`:'Days in a row'}</h2><p class="m">Drag over the days you are away, up to ${RPMAKS}</p>${kryss}<div id="rpk"></div></div>`;rpTegn();if(!$('dlg').open)$('dlg').showModal();
  const e=$('rpk'),paa=x=>document.elementFromPoint(x.clientX,x.clientY)?.closest?.('[data-rp]:enabled')?.dataset.rp;
  e.onpointerdown=x=>{const k=x.target.closest?.('[data-rp]:enabled')?.dataset.rp;if(!k||x.button)return;x.preventDefault();if(rpA&&rpA===rpB&&k!==rpA&&!rpDrar){rpB=k;return rpTegn()}rpA=rpB=k;rpDrar=true;try{e.setPointerCapture(x.pointerId)}catch{}rpTegn()};
  e.onpointermove=x=>{if(!rpDrar)return;const k=paa(x);if(k&&k!==rpB){rpB=k;rpTegn()}};e.onpointerup=e.onpointercancel=()=>rpDrar=false;
  // Tastaturet: Enter velger den første dagen, og så den siste.
  e.onkeydown=x=>{const k=x.target.dataset?.rp;if(!k)return;const d={ArrowLeft:-1,ArrowRight:1,ArrowUp:-7,ArrowDown:7}[x.key];if(d){x.preventDefault();e.querySelector(`[data-rp="${key(dayAt(-until(k)-d))}"]:enabled`)?.focus()}else if(x.key==='Enter'||x.key===' '){x.preventDefault();if(rpA&&rpA===rpB&&k!==rpA)rpB=k;else rpA=rpB=k;rpTegn()}};
}
const rpSett=(L,t,D=[])=>{const før=store.rekkepause,tur=store.rpreise;store.rpreise=rtNei(D);store.rekkepause=L.length?[...new Set(L)].sort().slice(-9999):undefined;undone=tilFør({rekkepause:før,rpreise:tur});$('dlg').close();save();draw();say(t,true)};
// Linjen under tallet mens rekka står på pause i dag.
const rpLinje=()=>{const N=rpNeste();return N&&N[0]<=key(Date.now())&&mins(0,'c:Spill')<1?`${ic('pause')}On pause until ${rpDag(N[1])}`:''};
function renskPause(s){if(s.rekkepause===undefined)return;s.rekkepause=Array.isArray(s.rekkepause)?[...new Set(s.rekkepause.filter(k=>typeof k==='string'&&/^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.test(k)))].sort().slice(-9999):undefined;if(!s.rekkepause?.length)delete s.rekkepause}
const RPDO={rekkepause:rpVindu,rpav:()=>{rpA=rpB='';rpGml=[];rpTegn()},rpbla:d=>{rpM=Math.max(0,Math.min(11,rpM+ +d));rpTegn()},
  rppaa:()=>{if(!rpA)return;const D=rpDager(rpA,rpB);if(D.length>rpGrense())return;rpSett([...(store.rekkepause||[]).filter(k=>!rpGml.includes(k)),...D],`Your streak is on pause ${D.length>1?'from':'on'} ${rpSpenn(...[rpA,rpB].sort())}.`,rpGml)},
  // Bare dagene som ikke har vært ennå, tas tilbake.
  rpbort:()=>{const N=rpNeste();if(N){const D=new Set(rpDager(...N));rpSett(store.rekkepause.filter(k=>!D.has(k)),'The pause is removed.',[...D])}},
  // Dagene som sto der fra før, byttes først når du lagrer.
  rpendre:()=>{const N=rpNeste();if(!N)return;rpGml=rpDager(...N);[rpA,rpB]=N;rpTegn()}};
