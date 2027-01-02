/* Up next: raden med måneder, spill på en dag, søket og vanlige timer i kalenderen. Settes inn foran start.js av build.py. */
// store.spilldag={'2027-01-09': [spill]}. Det er én plan: Your week leser og endrer den samme. store.kalvanlig=true når de vanlige timene vises på dagene som kommer.
const DAGMAKS=6;let kalPlan=false,kalTatt='',kalSok=null,kalFlytt='';
function renskSpilldag(s){
  if(s.kalvanlig!==undefined&&s.kalvanlig!==true)s.kalvanlig=undefined;if(s.spilldag===undefined)return;const o=s.spilldag,eldst=key(dayAt(400));
  s.spilldag=o&&typeof o==='object'&&!Array.isArray(o)?Object.fromEntries(Object.entries(o).filter(([k,L])=>/^\d{4}-\d\d-\d\d$/.test(k)&&k>=eldst&&Array.isArray(L)).map(([k,L])=>[k,[...new Set(L.filter(n=>typeof n==='string'&&n&&n.length<=200))].slice(0,DAGMAKS)]).filter(([,L])=>L.length)):{};
}
// Skjulte spill beholder dagen sin, men vises ikke.
const kalSkjult=()=>{const S=skjulteNavn(),B=S.size&&bibliotek();return n=>!!B&&navnene(medNavn(n,B)).some(k=>S.has(k))},planSynlig=(k,skjult=kalSkjult())=>planPaa(k).filter(n=>!skjult(n)),planPaa=k=>store.spilldag?.[k]||[],planEr=(k,x)=>planPaa(k).find(n=>navnene(x).includes(likt(n)));
// Om et planlagt spill ble spilt den dagen: minuttene, 0 når det ikke ble det.
const planSpilt=(k,x)=>k<=key(Date.now())&&x.m?mins(-until(k),'a:'+x.m):0;
// Setter et spill på en dag. Med fra flyttes det fra den dagen. Gir en funksjon som angrer.
function planPutt(k,n,fra=''){
  const gml=store.spilldag,x=medNavn(n),P={...gml},ny=!planEr(k,x);if(fra)P[fra]=(P[fra]||[]).filter(m=>!navnene(x).includes(likt(m)));if(!planEr(k,x)){if((P[k]||[]).length>=DAGMAKS)return null;P[k]=[...(P[k]||[]),navnEkte(x.m||x.n)]}for(const d in P)if(!P[d].length)delete P[d];
  const tid=planTidFlytt(k,n,fra,ny);store.spilldag=P;return tilFør({spilldag:gml},tid);
}
function planBort(k,n){const gml=store.spilldag,x=medNavn(n),P={...gml,[k]:planPaa(k).filter(m=>!navnene(x).includes(likt(m)))};if(!P[k].length)delete P[k];const tid=planSettTid(k,n,0),kl=planSettKl(k,n,null);store.spilldag=P;return tilFør({spilldag:gml},()=>{tid();kl()})}
const dagNavn=k=>k===key(Date.now())?'today':k===key(dayAt(-1))?'tomorrow':fmt(from(k),{weekday:'long',day:'numeric',month:'long',...(k.slice(0,4)===iAar()?{}:{year:'numeric'})});
function planGjor(k,n,fra=''){
  if(venterPåFil()||k===fra)return;const x=medNavn(n);if(k<key(Date.now()))return say('That day has passed. Choose today or later.');if(planEr(k,x))return say(`${visX(x)} is there already.`);
  const u=planPutt(k,n,fra);if(!u)return say(`That day has ${DAGMAKS} games already.`);kalTatt='';kalDag=k;undone=u;save();kalGli();say(`${visX(x)} is planned for ${dagNavn(k)}.`,true);
}
// Spillene du kan sette på en dag: køen først, så Later, så dem du spilte sist.
function planSpill(){
  const S=skjulteNavn(),V=new Set,ute=[];for(const n of[...(store.ko||[]).filter(n=>!koErL(n)),...synlige().filter(x=>x.min>=1).sort((a,b)=>b.sist-a.sist).slice(0,8).map(x=>x.m||x.n),...(store.ko||[]).filter(koErL)]){const x=medNavn(n);if(V.has(x.id)||navnene(x).some(k=>S.has(k)))continue;V.add(x.id);ute.push(x);if(ute.length===8)break}return ute;
}
function planRad(){
  if(!kalPlan)return'';const L=planSpill(),x=kalTatt&&medNavn(kalTatt);
  return`<div class="kalpr" role="group" aria-label="Plan games"><span class="m" role="status">${x?`Choose a day for ${esc(visX(x))}`:L.length?'Drag to a day, or press a game and then a day':'Add a game to your queue first'}</span><div>${L.map(x=>`<button class="bt" draggable="true" data-kpl="${esc(x.m||x.n)}" data-do="kaltatt" data-id="${esc(x.m||x.n)}" aria-pressed="${kalTatt===(x.m||x.n)}">${spillIko(x)}<span class="el">${esc(visX(x))}</span></button>`).join('')}</div><button class="bt" data-do="kalplan">Done</button></div>`;
}
// Det som er planlagt på dagen du har valgt, en rad for hvert spill.
function planListe(k,idag){
  const L=planSynlig(k);if(!L.length||!kalVises('plan'))return'';
  return`<div class="kliste kpr3">${L.map(n=>{const x=medNavn(n),m=planSpilt(k,x);VIST.set(x.id,x);return`<div class="krad" data-spill="${esc(x.id)}">${spillIko(x)}<span><b class="el">${tilSpill(sideFor(x),esc(visX(x)))}</b><span class="m el">${m>=1?`Played ${dur(m)}`:k<idag?'Not played':`${k===idag?'Planned for today':'Planned'}${planKl(k,n)===null?'':`, ${skvTid(planKl(k,n))}`}`}</span></span>${k===idag&&m<1&&x.v&&x.s==='ok'?spillKnapp(x):''}${k<idag?'':fuKnapp(k,x,n)}${pfFra(k,x)?`<button class="bt ikon" data-do="planfbak" data-id="${esc(k+'|'+n)}" aria-label="Move ${esc(visX(x))} back to ${dagNavn(pfFra(k,x))}" title="Move back to ${dagNavn(pfFra(k,x))}">${ic('rotate-ccw')}</button>`:''}<button class="bt ikon" data-do="planbort" data-id="${esc(k+'|'+n)}" aria-label="Take ${esc(visX(x))} off this day" title="Take off this day">${ic('x')}</button></div>`}).join('')}</div>`;
}

/* Vanlige timer: snittet av de siste åtte like ukedagene, som på Overview. Med færre enn fire vises ingenting. */
const kanVanlig=()=>age()>=28;
let kalVM=new Map,kalVT='';
function kalVanlig(k){
  const t=key(Date.now())+store.sess.length,d=(new Date().getDay()-from(k).getDay()+7)%7;if(t!==kalVT){kalVT=t;kalVM=new Map}
  if(!kalVM.has(d)){const D=like(d?d-7:0).filter(i=>store.days[key(dayAt(i))]);kalVM.set(d,D.length>=4?add(D.map(i=>mins(i,'c:Spill')))/D.length:0)}return kalVM.get(d);
}

/* Raden med måneder. Antallet er spillene du følger som kommer den måneden, også når bare måneden er kjent. */
function kalMaaneder(){
  const S=kalSlipp();if(!S.length||!kalVises('slipp'))return'';const n=new Date,fra=Math.floor(kalSteg/12)*12,A={};for(const x of S)if(/^\d{4}-\d\d/.test(x.d)){const m=x.d.slice(0,7);A[m]=(A[m]||0)+1}
  return`<div class="kmrd" role="group" aria-label="Months">${Array.from({length:12},(_,i)=>{const s=fra+i,M=new Date(n.getFullYear(),n.getMonth()+s,1),a=A[key(M).slice(0,7)]||0;return`<button data-do="kalmnd" data-id="${s}" aria-pressed="${s===kalSteg}" class="${a?'':'ingen'}"><b>${fmt(M,{month:'short'})}${i&&M.getMonth()?'':`<i> ${M.getFullYear()}</i>`}</b><span>${a?fl(a,'game'):'None'}</span></button>`}).join('')}</div>`;
}

/* Søket: treffene står i en liste under feltet, og de andre dagene blir svake. */
const kalSokt=()=>(kalSok||'').trim().toLowerCase();
const kalPasser=(q,e)=>[e.t,e.l,e.n].some(t=>t&&t.toLowerCase().includes(q))||!!e.n&&nesten(q,e.n);
function kalTreff(){
  const q=kalSokt();if(!q)return[];const idag=key(Date.now()),D=kalSlipp().map(x=>x.d).filter(d=>d.length===10).sort(),H=kalHendelser([key(dayAt(366)),D[0]||idag].sort()[0],[key(dayAt(-366)),D.at(-1)||idag].sort()[1]),T=[];
  for(const[k,E]of H)for(const e of E)if(kalPasser(q,e))T.push({k,e});T.sort((a,b)=>(a.k<idag)-(b.k<idag)||(a.k<idag?rekke(b.k,a.k):rekke(a.k,b.k)));T.push(...kalSpilt(q).sort((a,b)=>rekke(b.k,a.k)));
  if(kalVises('slipp'))for(const x of kalSlipp())if(x.d.length!==10&&kalPasser(q,{n:x.n}))T.push({k:'',e:{k:'s',n:x.n,x}});return T;
}
// Spillene du har spilt, ett treff for hvert, på den siste dagen. Skjulte spill er ikke med, og skrivefeil prøves bare når ingenting passer.
function kalSpilt(q){
  if(!kalVises('tid'))return[];const M=new Map,S=nSkjult(),idag=key(Date.now());for(const k in store.days)if(k<=idag)for(const n in store.days[k].a)if(store.days[k].a[n]>=1&&!(M.get(n)>=k))M.set(n,k);
  const L=[...M].filter(([n])=>catOf(n)==='Spill'&&!S(n)).map(([n,k])=>({k,e:{k:'t',t:vis(n),n}})),T=L.filter(x=>[x.e.t,x.e.n].some(t=>t.toLowerCase().includes(q))||q.length>1&&forbokst(x.e.t)===q.replace(/ /g,''));return T.length?T:L.filter(x=>nesten(q,x.e.t));
}
const kalHva={t:'Last played',s:'Comes out',g:'Free until then',k:'',p:'Planned',j:'',f:'',a:''};
function kalTreffListe(){
  const T=kalTreff();if(!kalSokt())return'';if(!T.length)return'<p class="m">Nothing in the calendar with that name.</p>';
  return T.slice(0,8).map(({k,e})=>{const x=e.n&&medNavn(e.n);return`<button data-do="kaltreff" data-id="${esc(k||'side:'+e.x.id)}">${x?spillIko(x):`<i class="app">${ic('layers')}</i>`}<span><b class="el">${esc(e.k==='t'?e.t:e.n||e.t)}</b><span class="m el">${k?[e.k==='s'&&erUte(e.x)?'Came out':e.k==='k'&&e.n?'Battle pass ends':kalHva[e.k],fmt(from(k),{day:'numeric',month:'long',year:'numeric'})].filter(Boolean).join(', '):e.x.d?`No day yet, ${esc(slippTekst(e.x.d,true))}`:'No day yet'}</span></span></button>`}).join('')+(T.length>8?`<p class="m">And ${T.length-8} more. Write more of the name.</p>`:'');
}
const kalSokFelt=()=>kalSok===null?`<button class="bt ikon" data-do="kalsok" aria-label="Find a game in the calendar" title="Find a game">${ic('search')}</button>`:`<span class="kss"><label class="sfl sflb">${ic('search')}<input class="in" id="kalq" maxlength="60" autocomplete="off" placeholder="Find a game" aria-label="Find a game in the calendar" value="${esc(kalSok)}"></label><div class="kal ksl" id="kalt" ${kalSokt()?'':'hidden'}>${kalTreffListe()}</div></span>`;
// Oppdaterer listen og de svake dagene mens du skriver, uten å tegne siden på nytt. Listen var skjult da siden ble tegnet, så plassen regnes ut nå.
function kalSokVis(){
  const q=kalSokt(),l=$('kalt'),D=new Set(kalTreff().map(t=>t.k));if(!l)return;l.hidden=!q;l.innerHTML=kalTreffListe();plasserKal();document.querySelector('.kru')?.classList.toggle('soker',!!q);for(const b of document.querySelectorAll('.kru>button'))b.classList.toggle('treff',!!q&&D.has(b.dataset.id));
}
document.addEventListener('input',e=>{if(e.target.id!=='kalq')return;kalSok=e.target.value;kalSokVis()});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&kalTatt&&!$('dlg').open){kalTatt='';draw();return}if(e.target.id!=='kalq'&&!e.target.closest?.('#kalt'))return;
  if(e.key==='Escape'){e.preventDefault();e.stopPropagation();if(kalSok){kalSok='';$('kalq').value='';kalSokVis();$('kalq').focus()}else{kalSok=null;draw();document.querySelector('[data-do=kalsok]')?.focus()}return}
  const B=[...document.querySelectorAll('#kalt button')],i=B.indexOf(document.activeElement);if(e.key==='Enter'&&i<0){e.preventDefault();B[0]?.click()}else if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();const j=i+(e.key==='ArrowDown'?1:-1);j<0?$('kalq').focus():B[Math.min(j,B.length-1)]?.focus()}
});

/* Dra et spill fra raden til en dag, eller fra en dag til en annen. */
document.addEventListener('dragstart',e=>{const k=e.target.closest?.('[data-kpl]');if(!k)return;kalTatt=k.dataset.kpl;kalFlytt=k.dataset.fra||'';drar='plan';e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain','');k.classList.add('drar')});
const kalDagen=b=>b.dataset.id||b.dataset.kuxd;
const kalOver=e=>drar==='plan'&&e.target.closest?.('.kru>button[data-id],.kuxd');
document.addEventListener('dragover',e=>{const b=kalOver(e),ok=b&&kalDagen(b)>=key(Date.now());for(const o of document.querySelectorAll('.kover'))if(o!==b)o.classList.remove('kover');if(ok){e.preventDefault();b.classList.add('kover')}});
document.addEventListener('drop',e=>{const b=kalOver(e);if(!b)return;e.preventDefault();const n=kalTatt,f=kalFlytt;drar='';kalTatt=kalFlytt='';planGjor(kalDagen(b),n,f)});
document.addEventListener('dragend',()=>{if(drar==='plan'||kalFlytt){drar='';kalTatt=kalFlytt='';draw()}});
const kalNullstill=()=>{avVist={};kalPlan=false;kalTatt='';kalSok=null;kalSteg=0;kalDag='';if(kalHusk){const[s,d]=kalHusk.split('|');kalSteg=+s||0;kalDag=d;kalHusk=null}};
const KPLDO={kalmnd:s=>{kalSteg=+s;kalDag='';draw()},kalplan:()=>{kalPlan=!kalPlan;kalTatt='';kalGli();if(kalPlan)document.querySelector('.kalpr [data-kpl]')?.focus()},kaltatt:n=>{kalTatt=kalTatt===n?'':n;draw()},
  planbort:t=>{const[k,...N]=t.split('|'),n=N.join('|');undone=planBort(k,n);save();kalGli();say(`${medNavn(n).n} is off ${dagNavn(k)}.`,true)},
  kalsok:()=>{kalSok='';draw();$('kalq')?.focus()},
  kaltreff:k=>{if(k.startsWith('side:'))return DO.slippside(k.slice(5));const d=from(k),n=new Date;kalSok=null;kalDag=k;kalSteg=(d.getFullYear()-n.getFullYear())*12+d.getMonth()-n.getMonth();draw();document.querySelector(`[data-do=kaldag][data-id="${k}"]`)?.focus();kalFram()}};
