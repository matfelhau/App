/* Planen i Your week: dra spill til dagene, velg hvor lenge, og se etterpå hva det ble. Settes inn foran start.js av build.py. */
// Hvilke spill som står på dagen, ligger i store.spilldag, den samme planen som i kalenderen på Up next. store.spilltid={dag: {spill: minutter}} er hvor lenge. Uten tall er det ingen grense.
const UPTID=[30,60,90,120,180],UPMAKS=720;let upTatt="",upFra="";
const upObj=o=>!!o&&typeof o==='object'&&!Array.isArray(o);
function renskSpilltid(s){
  if(s.spilltid===undefined)return;const P=s.spilldag||{},ut={};
  if(upObj(s.spilltid))for(const k in s.spilltid)if(has(P,k)&&upObj(s.spilltid[k])){const T=Object.fromEntries(Object.entries(s.spilltid[k]).filter(([,m])=>Number.isInteger(m)&&m>=30&&m<=UPMAKS).slice(0,20));if(Object.keys(T).length)ut[k]=T}
  if(Object.keys(ut).length)s.spilltid=ut;else delete s.spilltid;
}
function renskSpillkl(s){
  if(s.spillkl===undefined)return;const P=s.spilldag||{},ut={};
  if(upObj(s.spillkl))for(const k in s.spillkl)if(has(P,k)&&upObj(s.spillkl[k])){const T=Object.fromEntries(Object.entries(s.spillkl[k]).filter(([,m])=>Number.isInteger(m)&&m>=0&&m<1440).slice(0,20));if(Object.keys(T).length)ut[k]=T}
  if(Object.keys(ut).length)s.spillkl=ut;else delete s.spillkl;
}
const planTid=(k,n)=>{const T=store.spilltid?.[k];if(!T)return 0;const N=navnene(medNavn(n)),q=Object.keys(T).find(q=>N.includes(q));return q?T[q]:0};
function planSettTid(k,n,m){const gml=store.spilltid,x=medNavn(n),N=navnene(x),T=Object.fromEntries(Object.entries(gml?.[k]||{}).filter(([q])=>!N.includes(q)));if(m)T[likt(navnEkte(x.m||x.n))]=m;const A={...gml,[k]:T};if(!Object.keys(T).length)delete A[k];store.spilltid=Object.keys(A).length?A:undefined;return tilFør({spilltid:gml})}
// Flyttes et spill til en annen dag, følger tida med. Brukes av planPutt i kalplan.js.
// En tid som lå igjen på dagen fra før, blir ikke med på en ny plan.
function planTidFlytt(k,n,fra,ny){const gml=store.spilltid,m=fra?planTid(fra,n):0;if(m)planSettTid(fra,n,0);if(m||ny)planSettTid(k,n,m);const u=planKlFlytt(k,n,fra,ny);return tilFør({spilltid:gml},u)}
// store.spillkl={dag: {spill: minutter etter midnatt}}, når du har skrevet et klokkeslett i søket. Følger med når spillet flyttes.
const planKl=(k,n)=>{const T=store.spillkl?.[k];if(!T)return null;const N=navnene(medNavn(n)),q=Object.keys(T).find(q=>N.includes(q));return q?T[q]:null};
function planSettKl(k,n,m){const gml=store.spillkl,x=medNavn(n),N=navnene(x),T=Object.fromEntries(Object.entries(gml?.[k]||{}).filter(([q])=>!N.includes(q)));if(m!==null)T[likt(navnEkte(x.m||x.n))]=m;const A={...gml,[k]:T};if(!Object.keys(T).length)delete A[k];store.spillkl=Object.keys(A).length?A:undefined;return()=>{store.spillkl=gml}}
function planKlFlytt(k,n,fra,ny){const gml=store.spillkl,m=fra?planKl(fra,n):null;if(m!==null)planSettKl(fra,n,null);if(m!==null||ny&&planKl(k,n)!==null)planSettKl(k,n,m);return()=>{store.spillkl=gml}}
// En vanlig økt av spillet, rundet til en halvtime.
function upVanlig(x){const A=gameSess().filter(s=>s.n===x.m&&s.m>=10).slice(-20).map(s=>s.m).sort((a,b)=>a-b);return A.length>=3?Math.max(30,Math.min(UPMAKS,Math.round(A[A.length>>1]/30)*30)):0}
const upDager=u=>Array.from({length:7},(_,i)=>pluss(u,i)),upHar=u=>{const s=kalSkjult();return upDager(u).some(k=>planSynlig(k,s).length)};
/* ---------- Endringene ---------- */
function upGjor(f,tekst){if(venterPåFil())return;const u=f();if(!u)return;undone=u;save();draw();say(tekst,true)}
function upPutt(k,n,fra=''){
  if(k===fra||!fra&&upFputt(k,n))return;const x=medNavn(n);if(k<key(Date.now()))return say('That day has passed. Choose today or later.');if(planEr(k,x))return say(`${visX(x)} is there already.`);if(planPaa(k).length>=DAGMAKS)return say(`That day has ${DAGMAKS} games already.`);
  upGjor(()=>{const t=store.spilltid,u=planPutt(k,n,fra);if(!u)return null;if(!fra){const m=upVanlig(x);if(m)planSettTid(k,n,m)}return tilFør({spilltid:t},u)},`${visX(x)} is planned for ${dagNavn(k)}.`);
}
function upTa(k,n){const x=medNavn(n);upGjor(()=>planBort(k,n),`${visX(x)} is off ${dagNavn(k)}.`)}
const upTidVelg=(k,n,m)=>upGjor(()=>planSettTid(k,n,m),`${medNavn(n).n}, ${m?dur(m):'no limit'} ${/^to/.test(dagNavn(k))?dagNavn(k):'on '+dagNavn(k)}.`);
// Den samme ukedagen de neste åtte ukene, der det er plass.
function upHver(k,n){const x=medNavn(n),m=planTid(k,n);upGjor(()=>{const g=store.spilldag,t=store.spilltid;for(let i=1;i<8;i++){const q=pluss(k,7*i);if(!planEr(q,x)&&planPutt(q,n)&&m)planSettTid(q,n,m)}return tilFør({spilldag:g,spilltid:t})},`${visX(x)} is planned every ${fmt(from(k),{weekday:'long'})} for eight weeks.`)}
function upSom(u){upGjor(()=>{const g=store.spilldag,t=store.spilltid;for(const k of upDager(u))for(const n of planSynlig(pluss(k,-7)))if(k>=key(Date.now())&&planPutt(k,n)){const m=planTid(pluss(k,-7),n);if(m)planSettTid(k,n,m)}return tilFør({spilldag:g,spilltid:t})},'The plan from the week before is here too.')}
/* ---------- Menyene ---------- */
const upSted=(k,n)=>{const e=[...document.querySelectorAll('.upd [data-do=upmeny]')].find(b=>b.dataset.id===k+'|'+n)?.getBoundingClientRect();return e?[e.left,e.bottom+4]:[200,200]};
function upMeny(id){
  const i=id.indexOf('|'),k=id.slice(0,i),n=id.slice(i+1),x=medNavn(n),[a,b]=upSted(k,n),idag=key(Date.now()),m=planTid(k,n),slutt=pluss(mandag(Date.now()),13),fram=Array.from({length:14},(_,i)=>key(dayAt(-i))).filter(q=>q<=slutt&&q!==k&&!planEr(q,x)&&planPaa(q).length<DAGMAKS),inst=x.s!=='ok'&&steamId(x);
  meny([...(k<idag?[]:[['clock','Change how long',()=>meny(['How long?',...UPTID.map(t=>['',dur(t),()=>upTidVelg(k,n,t),{valgt:t===m}]),['','No limit',()=>upTidVelg(k,n,0),{valgt:!m}]],a,b),{h:m?dur(m):'No limit'}],['arrow-right','Move to another day',()=>meny(fram.map(q=>['',q===idag?'Today':fmt(from(q),{weekday:'long',day:'numeric',month:'long'}),()=>upPutt(q,n,k)]),a,b)],['copy',`Every ${fmt(from(k),{weekday:'long'})}`,()=>upHver(k,n)]]),['arrow-up-right','Open its page',()=>{location.hash=sideAdr(sideFor(x))}],...(inst?[['download','Install'+(x.gb?`, ${nf(Math.round(x.gb))} GB`:''),()=>DO.installer(x.id)]]:[]),null,['x','Take it out of the plan',()=>upTa(k,n)]],a,b);
}
function upPluss(k){
  const e=document.querySelector(`.upd [data-do=uppluss][data-id="${k}"]`)?.getBoundingClientRect(),L=planSpill().filter(x=>!planEr(k,x));
  meny([...L.map(x=>[spillIko(x),x.n,()=>upPutt(k,x.m||x.n)]),...(L.length?[null]:[]),['search','Another game',()=>upAnnet(k)]],e?e.left:200,e?e.bottom+4:200);
}
function upAnnet(k){$('dlg').innerHTML=`<form id="upf" class="f"><h2>Plan a game for ${dagNavn(k)}</h2><input class="in" id="upn" list="sv" maxlength="80" autocomplete="off" placeholder="Type a name" aria-label="Game">${spillValg()}<div class="end"><button type="button" class="bt" data-do="close">Cancel</button><button class="bt bk">Plan it</button></div></form>`;$('upf').onsubmit=e=>{e.preventDefault();const n=$('upn').value.trim();if(!n)return;$('dlg').close();upPutt(k,n)};if(!$('dlg').open)$('dlg').showModal();$('upn').focus()}
/* ---------- Feltet ---------- */
const upBilde=x=>spillBilde(x)?`<span class="bi" data-pic="${esc(x.id)}"></span>`:`<span class="bi uten" style="--t:${spillTone(x)}">${storIko(x)}</span>`;
// En dag er som planlagt når ett av spillene ble spilt minst halvparten av tida, eller i det hele tatt når det ikke er noen grense.
const upNådd=(k,n)=>{const m=planSpilt(k,medNavn(n)),t=planTid(k,n);return m>=1&&m>=t/2};
function upKort(k,n,idag){
  const x=medNavn(n),m=planSpilt(k,x),t=planTid(k,n),før=k<idag,ok=upNådd(k,n);VIST.set(x.id,x);
  return`<div class="upk ${før&&m<1?'upb':''}"><button data-do="upmeny" data-id="${esc(k+'|'+n)}" data-spill="${esc(x.id)}" ${før?'':`draggable="true" data-upl="${esc(n)}" data-fra="${k}"`} aria-haspopup="menu">${upBilde(x)}<b class="el">${esc(visX(x))}</b><span class="${ok?'up9':'m'}" data-uptt>${m>=1?`${dur(m)} played`:før?'Not played':t?dur(t)+(k===idag?' planned':''):k===idag?'Planned':'No limit'}</span></button>${før?'':`<i class="uph" data-uptid="${esc(k+'|'+n)}" data-tip="Drag for how long"></i>`}</div>`;
}
function upPlan(u){
  const idag=key(Date.now()),neste=u>idag,D=upDager(u),s=kalSkjult(),P=D.map(k=>[k,planSynlig(k,s)]),har=P.some(p=>p[1].length),S=skjulteNavn(),ferdig=P.filter(([k,L])=>L.length&&(k<idag||k===idag&&L.some(n=>upNådd(k,n)))),nådd=ferdig.filter(([k,L])=>L.some(n=>upNådd(k,n))).length;
  const sum=(L,f)=>add(L.map(f)),spilt=sum(P,([k,L])=>sum(L,n=>planSpilt(k,medNavn(n)))),igjen=sum(P,([k,L])=>k<idag?0:sum(L,n=>Math.max(0,planTid(k,n)-planSpilt(k,medNavn(n))))),tid=sum(P,([k,L])=>sum(L,n=>planTid(k,n))),dager=P.filter(p=>p[1].length).length,ORD=['','one day','two days','three days','four days','five days','six days','seven days'];
  // Ukene som er målt helt, opp til åtte, gir den vanlige uka.
  const V=[1,2,3,4,5,6,7,8].map(i=>pluss(mandag(Date.now()),-7*i)).filter(q=>q>=forsteUke()&&(store.days[q]||q>forsteUke())).map(q=>span(dagerSiden(q),dagerSiden(q)-6,'c:Spill')),vanlig=V.length>=2?` A usual week for you is ${dur(add(V)/V.length)}`:'';
  const lengst=Math.max(0,...Object.keys(store.days).map(k=>mins(dagerSiden(k),'c:Spill'))),mye=age()>=13&&P.filter(([k])=>k>=idag).map(([k,L])=>[k,sum(L,n=>planTid(k,n))]).sort((a,b)=>b[1]-a[1])[0],forMye=mye&&mye[1]>lengst&&lengst>=60;
  const under=!har?'':neste?(tid?`${dur(tid)} across ${ORD[dager]}.`:`${fl(add(P.map(p=>p[1].length)),'game')} across ${ORD[dager]}.`)+vanlig:`${dur(spilt)} played${igjen>=1?`, ${dur(igjen)} left of the plan`:''}`;
  const velg=`<div class="ss" role="group" aria-label="Week">${[[mandag(Date.now()),'This week'],[pluss(mandag(Date.now()),7),'Next week']].map(([q,t])=>`<button data-do="uke" data-id="${q}" aria-pressed="${q===u}">${t}</button>`).join('')}</div>`;
  const dag=([k,L])=>{const nå=k===idag,før=k<idag,B=k<=idag?rank(group(dagerSiden(k),dagerSiden(k),'c:Spill','a')).filter(([n,m])=>m>=15&&!S.has(likt(n))&&!L.some(p=>navnene(medNavn(p)).includes(likt(n)))).slice(0,2):[],bom=før&&L.length&&!L.some(n=>upNådd(k,n));
    return`<div class="upd ${nå?'na':''} ${før?'upg':''}" ${før?'':`data-updag="${k}"`}><h3>${nå?'Today':WD[(from(k).getDay()+6)%7]}<span class="m">${from(k).getDate()}</span></h3>${avLinjer(k,før)}${L.map(n=>upKort(k,n,idag)).join('')}${(F?.[k]||[]).map(([n,m])=>upFkort(k,n,m)).join('')}${B.map(([n,m])=>{const x=medNavn(n);VIST.set(x.id,x);return`<div class="upk"><a href="${sideAdr(n)}" data-spill="${esc(x.id)}">${upBilde(x)}<b class="el">${esc(visX(x))}</b><span class="m">${dur(m)} ${bom?'instead':'played'}</span></a></div>`}).join('')}${før?'':`<button class="upn" data-do="uppluss" data-id="${k}" aria-label="Plan a game for ${dagNavn(k)}" aria-haspopup="menu">${ic('plus')}</button>`}</div>`};
  const R=planSpill(),forrige=upHar(pluss(u,-7)),F=neste?upForslag(u):null;
  return`<section class="upl">${hdr('Plan',F?dur(upFsum(F)):under,`<div class="ctl">${ferdig.length?`<span class="upo ${nådd?'up9':'m'}">${nådd?ic('check'):''}${nådd} of ${fl(ferdig.length,'day')} as planned</span>`:''}${velg}</div>`)}${har?'':F?upFtopp(u,forrige):`<div class="zbn upt"><i>${ic('calendar')}</i><div><b>No plan for next week</b><p class="m">Drag a game to a day. Nothing happens if you don’t follow it.</p></div>${forrige?`<button class="bt" data-do="upsom" data-id="${u}">Same as this week</button>`:''}</div>`}<div class="upu">${P.map(dag).join('')}</div>${neste&&R.length?`<div class="upr" role="group" aria-label="Games to plan">${R.map(x=>{VIST.set(x.id,x);return`<div draggable="true" data-upl="${esc(x.m||x.n)}" data-spill="${esc(x.id)}" title="Drag to a day">${upBilde(x)}<b class="el">${esc(visX(x))}</b></div>`}).join('')}</div>`:''}${forMye?`<p class="upv">${ic('triangle-alert')}${fmt(from(mye[0]),{weekday:'long'})} has ${dur(mye[1])} in the plan. Your longest day is ${dur(lengst)}.</p>`:''}</section>`;
}
/* ---------- Å dra ---------- */
document.addEventListener('dragstart',e=>{const k=e.target.closest?.('[data-upl]');if(!k)return;if(venterPåFil()||upDrar)return e.preventDefault();upTatt=k.dataset.upl;upFra=k.dataset.fra||'';drar='uplan';tip.hidden=true;e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain','');k.classList.add('drar')});
const upOver=e=>drar==='uplan'&&e.target.closest?.('[data-updag]');
document.addEventListener('dragover',e=>{const d=upOver(e);for(const o of document.querySelectorAll('.upd.upover'))if(o!==d)o.classList.remove('upover');if(d){e.preventDefault();d.classList.add('upover')}});
document.addEventListener('drop',e=>{const d=upOver(e);if(!d)return;e.preventDefault();const n=upTatt,f=upFra;drar='';upTatt=upFra='';upPutt(d.dataset.updag,n,f)});
document.addEventListener('dragend',()=>{if(!upTatt)return;drar='';upTatt=upFra='';draw()});
// Den nederste kanten gir hvor lenge, en halvtime om gangen.
let upDrar=null;
document.addEventListener('pointerdown',e=>{const h=e.target.closest?.('[data-uptid]');if(!h||e.button||venterPåFil())return;e.preventDefault();const id=h.dataset.uptid,i=id.indexOf('|'),k=id.slice(0,i),n=id.slice(i+1);upDrar={k,n,y:e.clientY,fra:planTid(k,n),m:planTid(k,n),e:h.closest('.upk').querySelector('[data-uptt]')};drar='uptid';tip.hidden=true;document.body.classList.add('uptd')});
addEventListener('pointermove',e=>{const d=upDrar;if(!d)return;d.m=Math.max(30,Math.min(UPMAKS,(d.fra||0)+Math.round((e.clientY-d.y)/14)*30));if(d.e?.isConnected)d.e.textContent=dur(d.m)});
for(const t of['pointerup','pointercancel','blur'])addEventListener(t,()=>{const d=upDrar;if(!d)return;upDrar=null;drar='';document.body.classList.remove('uptd');if(t==='pointerup'&&d.m&&d.m!==d.fra)upTidVelg(d.k,d.n,d.m);else draw()});
const UPDO={upmeny:upMeny,uppluss:upPluss,upsom:upSom};
