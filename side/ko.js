/* Up next: køen, spill som er fullført, og det du spiller nå. Settes inn foran start.js av build.py. */
// store.ko=[navn]. store.fullfort=[{id, n:navn, d:dato, k:karakter 1-10 eller 0, m:minutter eller null}]. store.foer={spill: minutter fra før MAYA}.
let drar='';
const foer=n=>has(store.foer||{},n)?store.foer[n]:0;
function renskKo(s){
  const obj=o=>o&&typeof o==='object'&&!Array.isArray(o),L=a=>Array.isArray(a)?a:[];
  if(s.ko!==undefined)s.ko=[...new Set(L(s.ko).filter(n=>typeof n==='string'&&n))];
  if(s.fullfort!==undefined)s.fullfort=L(s.fullfort).filter(x=>obj(x)&&typeof x.id==='string'&&typeof x.n==='string'&&x.n&&/^\d{4}-\d\d-\d\d$/.test(x.d)).map(({p,...x})=>({...x,...(/^[0-9a-f]{16}$/.test(p)?{p}:{}),k:x.k>=1&&x.k<=10?Math.round(x.k):0,m:Number.isFinite(x.m)?x.m:null}));
  if(s.haand!==undefined)s.haand=obj(s.haand)?Object.fromEntries(Object.entries(s.haand).filter(([,m])=>Number.isFinite(m)&&m>0)):{};if(s.foer!==undefined)s.foer=obj(s.foer)?Object.fromEntries(Object.entries(s.foer).filter(([,m])=>Number.isFinite(m)&&m>0)):{};
}
// Et navn i køen eller blant de fullførte er enten et spill i biblioteket eller bare et navn.
// Mens en side tegnes, lages biblioteket én gang, og hvert navn slås opp én gang. En lang liste med økter spør om de samme spillene hele tida.
let bibBuf=null;
const medNavn=(n,B)=>{const T=B?null:bibBuf;if(T?.M.has(n))return T.M.get(n);const l=likt(n),x=(B||(T?T.B||=bibliotek():bibliotek())).find(x=>navnene(x).includes(l))||{id:'k:'+n,n,m:'',k:[],v:null,s:'ikke',gb:0,min:0,sist:0};T&&T.M.set(n,x);return x};
const medBuf=f=>{bibBuf={B:null,M:new Map};try{return f()}finally{bibBuf=null}};
const iKo=x=>(store.ko||[]).findIndex(n=>navnene(x).includes(likt(n)));
// Et navn settes bakerst i køen, med dagen det kom dit.
function koInn(n,q=''){store.ko=[...(store.ko||[]),n];store.koi={...store.koi,[likt(n)]:{t:Date.now(),q:koer().some(k=>k.id===q)?q:''}};koTid()}
function leggIKo(n){const x=medNavn(n);if(iKo(x)>=0)return say(`${x.n} is already in your queue.`);const A=store.alltid,K=store.ko,i=iAlltid(x);koInn(vis(x.m||x.n),koMaal);if(i>=0)store.alltid=A.filter((_,j)=>j!==i);undone=()=>{store.ko=K;store.alltid=A;koTid()};save();draw();say(`${x.n} is in your queue.`,true)}
function utAvKo(x){const i=iKo(x);if(i<0)return;const n=store.ko[i];store.ko=store.ko.filter((_,j)=>j!==i);undone=()=>{store.ko.splice(Math.min(i,store.ko.length),0,n);koTid()};koLagre();say(`${x.n} is out of your queue.`,true)}
// i og j er plassene i store.ko. Slippes et spill på et kort i en annen kø, flytter det dit.
function flyttKo(i,j,q){const K=[...store.ko];if(i===j||j<0||j>=K.length)return;const n=K[i],o=koInfoFor(n),til=q??koQ(K[j]);if(koQ(n)!==til)delete o.f;K.splice(j,0,K.splice(i,1)[0]);store.ko=K;o.q=til;koLagre()}
// Slippes det på den tomme plassen, går det bakerst i den køen.
function koBakerst(i,q){const n=store.ko[i],o=koInfoFor(n);store.ko=[...store.ko.filter((_,j)=>j!==i),n];if(koQ(n)!==q)delete o.f;o.q=q;koLagre()}
// Ett steg fram eller bak blant kortene som vises i den samme køen.
function koSteg(i,d){const n=store.ko[i],R=[...document.querySelectorAll('[data-ko]')].map(e=>+e.dataset.ko).filter(k=>koQ(store.ko[k])===koQ(n)),j=R[R.indexOf(i)+d];if(j===undefined)return;flyttKo(i,j);return j}
const koTilstand=x=>x.min<1?'Not started':x.sist&&Date.now()-x.sist<14*864e5?`Playing, ${x.min<600?dur(x.min):heleTimer(x.min)}`:'Paused';
const koUnder=x=>{const L=lengdeFor(x);if(L){const g=igjenFor(x);return g>0?igjenT(g):'Past your guess'}return x.s!=='ok'&&x.gb>0?gbTekst(x.gb):koTilstand(x)};
function koside(){
  if(koVis!=='liste'){hentGratis();hentSlipp();VIST=new Map;return['Games',koVis==='aar'?`Your ${planAar()}: one main game for each month`:'What to play now, and what is coming',spillFaner(),koVis==='aar'?aarSide():kalSide()]}
  koTid();const B=bibliotek(),SK=skjulteNavn(),K=(store.ko||[]).map((n,i)=>({...medNavn(n,B),ki:i,kn:n,q:koQ(n)})).filter(x=>!navnene(x).some(n=>SK.has(n))),F=synligFerdig().length,Q=koer();VIST=new Map(K.map(x=>[x.id,x]));
  const pil=(k,i,t,x,av)=>`<button data-do="${k}" data-id="${x.ki}" aria-label="${t}" title="${t}" ${av?'disabled':''}>${ic(i)}</button>`,kort=(x,i,R)=>{const v=i?0:ventet(x,x.kn);return`<article class="spk" draggable="true" data-ko="${x.ki}" data-spill="${esc(x.id)}"><div class="kbi">${spillPynt(x)}${strekHtml(x)}<div class="kfl"><button class="bt ferdig" data-do="ferdig" data-id="${esc(x.n)}">Finished</button>${pil('kotilbake','chevron-left',`Move ${esc(x.n)} forward in the queue`,x,!i)}${pil('kofram','chevron-right',`Move ${esc(x.n)} back in the queue`,x,i===R.length-1)}${pil('kout','x',`Take ${esc(x.n)} out of the queue`,x)}</div></div><div><button class="nr" data-flytt="${x.ki}" data-do="ingenting" data-id="${x.ki}" title="Drag to change the order" aria-label="${esc(x.n)}, number ${i+1}. Move it with the arrow keys">${i+1}</button><div><b class="el" title="${esc(x.n)}">${tilSpill(sideFor(x),esc(x.n))}</b>${v>=1?`<button class="m kven" data-do="kovent" data-id="${esc(x.kn)}" aria-expanded="${stedAapen===x.kn}">Waited ${v===1?'1 day':nf(v)+' days'}${ic('chevron-down')}</button>`:`<span class="m el">${koUnder(x)}</span>`}</div>${spillKnapp(x,false).replace('bt spb ',`bt spb ${x===K[0]?'ba':''} `)}</div></article>`};
  const rad=k=>{const R=K.filter(x=>x.q===k.id),v=R[0]&&stedAapen===R[0].kn&&ventet(R[0],R[0].kn)>=1;return`${k.n?`<h3 class="kov"><button data-do="konavn" data-id="${esc(k.id)}" title="Rename or remove this queue">${esc(k.n)}</button></h3>`:''}<div class="lg3 fire ko">${R.map(kort).join('')}<article class="spk" data-kotom="${esc(k.id)}"><button class="ktom" data-do="nyko" data-id="${esc(k.id)}" aria-label="Add a game${k.n?' to '+esc(k.n):''}">${ic('plus')}</button><div><span class="nr">${R.length+1}</span><div><b>Add a game</b><span class="m el">By name or from your games</span></div></div></article></div>${v?istedet(R[0],R[0].kn):''}`};
  return['Games',koNytt()||'What to play now, and what is coming',spillFaner(),`<section>${hdr('Your queue',koSum(K)||'Put the games you want to play in order',`<div class="ctl">${F?`<button class="bt" data-do="tilferdige">Finished, ${F}</button>`:''}${koBytt()}</div>`)}${Q.map(rad).join('')}${stedAapen?'':venterLenge(K)}${alltidFelt(B,SK)}</section>${nesteFelt()}`];
}
const spillValg=()=>`<datalist id="sv">${[...new Set(bibliotek().map(x=>x.n))].sort().map(n=>`<option value="${esc(n)}">`).join('')}</datalist>`;
// Timene på et fullført-kort er dem som er målt til og med datoen, pluss det fra før MAYA. De fryses.
const timerTil=(x,d)=>{let s=foer(x.m)||foer(x.n);if(x.m)for(const k in store.days)if(k<=d)s+=store.days[k].a[x.m]||0;return s>=1?Math.round(s):null};
// Navnet, en del av det, eller de første bokstavene i hvert ord.
const spillPasser=(q,x)=>{const l=likt(q),k=q.replace(/\s+/g,'');return x.n.toLowerCase().includes(q)||!!l&&navnene(x).some(n=>n.includes(l))||k.length>1&&forbokst(x.n).startsWith(k)};
// Skriv de første bokstavene, og trykk Finished på spillet.
function ferdigVelg(){
  const B=bibliotek(),S=new Set([...(store.skjulte||[]),...Object.keys(store.apps).filter(k=>catOf(k)===HIDE)].map(likt)),A=[...B].filter(x=>!S.has(likt(x.n))).sort((a,b)=>b.sist-a.sist||b.min-a.min),sist=x=>x.sist?-until(key(x.sist))<2?`played ${lav(near(-until(key(x.sist))))}`:`last played ${near(-until(key(x.sist)))}`:'not played yet';
  $('dlg').innerHTML=`<div class="f"><h2>Which game did you finish?</h2><input class="in" id="fn" maxlength="80" autocomplete="off" placeholder="Type the first letters" aria-label="Game" autofocus><div id="ffl"></div>${kryss}</div>`;
  const vis=()=>{const t=$('fn').value.trim(),q=t.toLowerCase();let T=q?A.filter(x=>spillPasser(q,x)):A;if(q&&!T.length)T=A.filter(x=>nesten(q,x.n));T=T.slice(0,q?5:3);
    $('ffl').innerHTML=T.map(x=>`<div class="hl">${spillIko(x)}<div><b class="el">${esc(x.n)}</b><span class="m el">${x.min>=1?dur(x.min)+', ':''}${sist(x)}</span></div><button class="bt" data-n="${esc(x.n)}">${ic('check')}Finished</button></div>`).join('')+(t&&!T.some(x=>x.n.toLowerCase()===q)?`<div class="hl"><i class="app">${ic('gamepad-2')}</i><div><b class="el">${esc(t)}</b><span class="m">Not in MAYA</span></div><button class="bt" data-n="${esc(t)}">${ic('check')}Finished</button></div>`:'');
    $('ffl').querySelectorAll('button').forEach(b=>b.onclick=()=>{$('dlg').close();ferdigSkjema(b.dataset.n)})};
  $('fn').oninput=vis;$('fn').onkeydown=e=>{if(e.key==='Enter'&&$('fn').value.trim()){e.preventDefault();$('ffl').querySelector('button')?.click()}};vis();$('dlg').showModal();
}
function ferdigSkjema(n='',id=''){
  if(!n&&!id)return ferdigVelg();
  // Ett kort per spill per dag. Er spillet alt fullført i dag, åpnes det kortet.
  const alt=(navn,d)=>{const N=navnene(medNavn(navn));return(store.fullfort||[]).find(f=>f.id!==id&&f.d===d&&N.includes(likt(f.n)))},idag=key(Date.now()),ko=!id&&n;if(ko)id=alt(n,idag)?.id||'';const F=(store.fullfort||[]).find(f=>f.id===id);let k=F?.k||0,bilde=F?.p||'';const BL=fsBilder(F||{n,d:idag});
  $('dlg').innerHTML=`<form id="ff"><h2>${F?esc(F.n):`You finished ${esc(n)}`}</h2><label>Date<input class="in" id="fd" type="date" required max="${idag}" value="${F?.d||idag}"></label><fieldset class="kar vk"><legend>Your score, optional</legend>${Array.from({length:10},(_,i)=>`<button type="button" aria-pressed="${k===i+1}">${i+1}</button>`).join('')}</fieldset>${BL.length>1||F?.p?`<fieldset class="vk"><legend>Picture</legend><div class="fsb">${[['',null],...BL.map(b=>[b.id,b])].map(([v,b])=>`<button type="button" data-p="${v}" aria-pressed="${bilde===v}" ${b?`aria-label="Picture from ${sbDag(b.t,true)}"`:'>'}${b?`><span class="sbk" data-sb="${v}"><i>${ic('image')}</i></span>`:'From the game'}</button>`).join('')}</div></fieldset>`:''}${F?'':ffPlass(n)}<p class="fm" id="ffe" role="alert" hidden></p><div class="end">${F?'<button type="button" class="bt red" id="fx">Not finished after all</button>':''}<button type="button" class="bt" data-do="close">Cancel</button><button class="bt bk">Save</button></div></form>`;
  const K=[...document.querySelectorAll('.kar button')];K.forEach((b,i)=>b.onclick=()=>{k=k===i+1?0:i+1;K.forEach((c,j)=>c.setAttribute('aria-pressed',k===j+1))});
  const P=[...document.querySelectorAll('.fsb button')];P.forEach(b=>b.onclick=()=>{bilde=b.dataset.p;P.forEach(c=>c.setAttribute('aria-pressed',c===b))});for(const s of document.querySelectorAll('.fsb [data-sb]')){s.synes=true;sbHent(s)}sbKjor();
  if(F)$('fx').onclick=()=>{const i=store.fullfort.indexOf(F);store.fullfort=store.fullfort.filter(f=>f!==F);undone=()=>store.fullfort.splice(i,0,F);save();$('dlg').close();draw();say(`Removed the finished card for ${F.n}.`,true)};
  $('ff').onsubmit=e=>{e.preventDefault();const d=$('fd').value,navn=F?F.n:n;if(!navn||!/^\d{4}-\d\d-\d\d$/.test(d)||d>idag)return;const x=medNavn(navn),e2=alt(navn,d);if(e2&&!F){$('dlg').close();return ferdigSkjema('',e2.id)}if(e2){$('ffe').hidden=false;$('ffe').textContent=`${x.n} already has a finished card for that day.`;return}
    if(F){const f={...F,d,k,m:d===F.d?F.m:timerTil(x,d)};if(bilde)f.p=bilde;else delete f.p;store.fullfort=store.fullfort.map(y=>y===F?f:y);if(ko&&iKo(x)>=0){const i=iKo(x);store.ko=store.ko.filter((_,j)=>j!==i)}save();$('dlg').close();draw();return say('Saved.')}
    const f={id:uid(),n:x.n,d,k,m:timerTil(x,d),...(bilde?{p:bilde}:{})},i=iKo(x),gml=i>=0?store.ko[i]:'';store.fullfort=[...(store.fullfort||[]),f];if(gml)store.ko=store.ko.filter((_,j)=>j!==i);
    undone=()=>{store.fullfort=store.fullfort.filter(y=>y.id!==f.id);if(gml)store.ko.splice(Math.min(i,store.ko.length),0,gml);koTid()};const angre=undone,meld=()=>{undone=angre;say(`${x.n} is finished. The card is on the Cards page.`,true)};const ut=$('ffp')?.checked;koTid();save();$('dlg').close();draw();if(ut){iButikk(x,true);meld();return ffVent(x,meld)}d===idag?nesteSpill(x,meld):meld()};
  $('dlg').showModal();
}
// Skjules spillet, skjules kortet også, men det slettes ikke.
const synligFerdig=()=>{const S=skjulteNavn();return(store.fullfort||[]).filter(f=>!S.has(likt(f.n)))};
const foerMaaling=(x,d)=>!Object.keys(store.days).some(k=>k<=d&&store.days[k].a[x.m]>0);
function ferdige(y,smal){
  const A=synligFerdig().filter(f=>y==='alle'||f.d.startsWith(y)).sort((a,b)=>b.d.localeCompare(a.d)),B=A.length?bibliotek():[],X=(smal&&ktoAlt!=='ferdig'?A.slice(0,2):A).map(f=>({...medNavn(f.n,B),f}));for(const x of X)VIST.set(x.id,x);
  return`<section id="ferdige">${hdr('Finished games',A.length?`${A.length} ${y==='alle'?'in total':y===iAar()?'this year':'in '+y}`:'',`<div class="ctl">${smal&&A.length>2?seAlle('ferdig',A.length):''}<button class="bt" data-do="ferdig" data-id="">Mark a game as finished</button></div>`)}${A.length?`<div class="lg3">${X.map(x=>`<button class="fkort" data-do="ferdigside" data-id="${esc(x.f.id)}">${fsBilde(x.f,x)}<span><span><b class="el">${esc(x.f.n)}</b><span class="m el">Finished ${fmt(from(x.f.d),y==='alle'&&!x.f.d.startsWith(iAar())?{day:'numeric',month:'long',year:'numeric'}:{day:'numeric',month:'long'})}${x.f.m===null?'':`, ${x.f.m<600?dur(x.f.m):heleTimer(x.f.m)}${foerMaaling(x,x.f.d)?' before MAYA':''}`}</span></span>${x.f.k?`<span class="poeng"><b>${x.f.k}</b> of 10</span>`:''}</span></button>`).join('')}</div>`:empty('No finished games yet. Mark one when you see the credits.')}</section>`;
}
/* Nå spiller du: øverst på Overview når et spill er foran, eller var det for under fem minutter siden. */
function naaSpill(){
  const G=playing();if(G)return{n:G.n,m:nowMin(),nå:true};
  const o=gameSess().at(-1);return!demo&&o&&Date.now()-o.e<3e5&&Date.now()>=o.e?{n:o.n,m:o.m,nå:kjorer(medNavn(o.n)),o}:null;
}
function naaMaal(n,m){
  const S=gameSess(),u=+dayAt((new Date().getDay()+6)%7),sp=S.findLast(x=>x.n===n),denne=sp&&(demo||Date.now()-sp.e<GAP)?sp:null,mest=L=>Math.max(0,...L.filter(x=>x!==denne).map(x=>x.m)),x=aarets().find(x=>x.n===n),r=x&&over(x.m);
  for(const[d,t]of[[mest(S.filter(x=>x.s>=u))-m,'and this is your longest session this week'],[mest(S.filter(x=>x.n===n))-m,`and this is your longest session in ${n}`],[r?r[1]*60-x.m:-1,r?`and the card turns ${r[0].toLowerCase()}`:'']])if(d>0&&d<=60)return` ${fl(Math.max(1,Math.ceil(d)),'more minute')} ${t}.`;
  return'';
}
// Fra før: tidligere i dag, siste sju dager og totalt.
function naaTall(G){const f='a:'+G.n,x=medNavn(G.n),L=[['Earlier today',Math.max(0,mins(0,f)-G.m)],['Last 7 days',span(6,0,f)],['In total',x.min]];return`<dl class="nt3">${L.map(([t,m])=>`<div><dt>${t}</dt><dd>${m<1?'–':m>=6000?heleTimer(m):dur(m)}</dd></div>`).join('')}</dl>`}
const KDO={ingenting(){},nyko:q=>{koMaal=q||'';koVelg()},ferdig:n=>ferdigSkjema(n),endreferdig:id=>ferdigSkjema('',id),tilferdige:()=>{serie='alle';location.hash='samlekort';setTimeout(()=>$('ferdige')?.scrollIntoView({block:'start'}),60)}};
document.addEventListener('dragstart',e=>{const k=e.target.closest?.('[data-ko]');if(!k)return;drar=k.dataset.ko;e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain','');k.classList.add('drar')});
document.addEventListener('dragover',e=>{if(drar!==''&&e.target.closest?.('[data-ko],[data-kotom]'))e.preventDefault()});
document.addEventListener('drop',e=>{const k=drar!==''&&e.target.closest?.('[data-ko],[data-kotom]');if(!k)return;e.preventDefault();const i=+drar;drar='';if(venterPåFil())return;k.dataset.kotom===undefined?flyttKo(i,+k.dataset.ko):koBakerst(i,k.dataset.kotom)});
document.addEventListener('dragend',()=>{drar='';document.querySelector('.drar')?.classList.remove('drar')});
document.addEventListener('keydown',e=>{const b=e.target.closest?.('[data-flytt]'),d={ArrowLeft:-1,ArrowUp:-1,ArrowRight:1,ArrowDown:1}[e.key];if(!b||!d||venterPåFil())return;e.preventDefault();const j=koSteg(+b.dataset.flytt,d);if(j===undefined)return;document.querySelector(`[data-flytt="${j}"]`)?.focus()});
