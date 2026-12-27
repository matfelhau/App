/* Up next: køen, spill som er fullført, og det du spiller nå. Settes inn foran start.js av build.py. */
// store.ko=[navn]. store.fullfort=[{id, n:navn, d:dato, k:karakter 1-10 eller 0, m:minutter eller null}]. store.foer={spill: minutter fra før MAYA}.
let drar='';
const foer=n=>has(store.foer||{},n)?store.foer[n]:0;
function renskKo(s){
  const obj=o=>o&&typeof o==='object'&&!Array.isArray(o),L=a=>Array.isArray(a)?a:[];
  if(s.ko!==undefined)s.ko=[...new Set(L(s.ko).filter(n=>typeof n==='string'&&n))];
  if(s.fullfort!==undefined)s.fullfort=L(s.fullfort).filter(x=>obj(x)&&typeof x.id==='string'&&typeof x.n==='string'&&x.n&&/^\d{4}-\d\d-\d\d$/.test(x.d)).map(x=>({...x,k:x.k>=1&&x.k<=10?Math.round(x.k):0,m:Number.isFinite(x.m)?x.m:null}));
  if(s.haand!==undefined)s.haand=obj(s.haand)?Object.fromEntries(Object.entries(s.haand).filter(([,m])=>Number.isFinite(m)&&m>0)):{};if(s.foer!==undefined)s.foer=obj(s.foer)?Object.fromEntries(Object.entries(s.foer).filter(([,m])=>Number.isFinite(m)&&m>0)):{};
}
// Et navn i køen eller blant de fullførte er enten et spill i biblioteket eller bare et navn.
const medNavn=(n,B=bibliotek())=>{const l=likt(n);return B.find(x=>navnene(x).includes(l))||{id:'k:'+n,n,m:'',k:[],v:null,s:'ikke',gb:0,min:0,sist:0}};
const iKo=x=>(store.ko||[]).findIndex(n=>navnene(x).includes(likt(n)));
function leggIKo(n){const x=medNavn(n);if(iKo(x)>=0)return say(`${x.n} is already in your queue.`);store.ko=[...(store.ko||[]),vis(x.m||x.n)];save();draw();say(`${x.n} is in your queue.`)}
function utAvKo(x){const i=iKo(x);if(i<0)return;const n=store.ko[i];store.ko=store.ko.filter((_,j)=>j!==i);undone=()=>store.ko.splice(i,0,n);save();draw();say(`${x.n} is out of your queue.`,true)}
function flyttKo(i,j){const K=[...store.ko];if(i===j||j<0||j>=K.length)return;K.splice(j,0,K.splice(i,1)[0]);store.ko=K;save();draw()}
const koTilstand=x=>x.min<1?'Not started':x.sist&&Date.now()-x.sist<14*864e5?`Playing, ${x.min<600?dur(x.min):nf(Math.floor(x.min/60))+' h'}`:'Paused';
function koside(){
  const B=bibliotek(),SK=new Set([...(store.skjulte||[]),...Object.keys(store.apps).filter(k=>catOf(k)===HIDE)].flatMap(n=>[likt(n),likt(vis(n))])),K=(store.ko||[]).map((n,i)=>({...medNavn(n,B),ki:i})).filter(x=>!navnene(x).some(n=>SK.has(n))),F=synligFerdig().length;VIST=new Map(K.map(x=>[x.id,x]));
  return['Games','What to play now, and what is coming',spillFaner(),`<section>${hdr('Your queue',K.length>1?'Drag to change the order':'',`<div class="ctl">${F?`<button class="bt" data-do="tilferdige">Finished, ${F}</button>`:''}<button class="bt" data-do="nyko">Add a game</button></div>`)}${K.length?`<div class="lg3 fire ko">${K.map((x,i)=>`<article class="spk" draggable="true" data-ko="${x.ki}" data-spill="${esc(x.id)}">${spillPynt(x)}<button class="bt ferdig" data-do="ferdig" data-id="${esc(x.n)}">Finished</button><div><button class="nr" data-flytt="${x.ki}" data-do="ingenting" data-id="${x.ki}" aria-label="${esc(x.n)}, number ${i+1}. Move it with the arrow keys">${i+1}</button><div><b class="el" title="${esc(x.n)}">${tilSpill(sideFor(x),esc(x.n))}</b><span class="m el">${koTilstand(x)}</span></div>${spillKnapp(x,false).replace('bt spb ',`bt spb ${i?'':'ba'} `)}</div></article>`).join('')}</div>`:empty('Your queue is empty. Add a game you want to play.')}</section>${nesteFelt()}`];
}
const spillValg=()=>`<datalist id="sv">${[...new Set(bibliotek().map(x=>x.n))].sort().map(n=>`<option value="${esc(n)}">`).join('')}</datalist>`;
function koSkjema(){
  $('dlg').innerHTML=`<form id="kf"><h2>Add a game</h2><label>Game<input class="in" id="kn" list="sv" required maxlength="80" autocomplete="off" placeholder="Pick one, or type any name">${spillValg()}</label><div class="end"><button type="button" class="bt" data-do="close">Cancel</button><button class="bt bk">Add to queue</button></div></form>`;
  $('kf').onsubmit=e=>{e.preventDefault();const n=$('kn').value.trim();if(!n)return;$('dlg').close();leggIKo(n)};$('dlg').showModal();$('kn').focus();
}
// Timene på et fullført-kort er dem som er målt til og med datoen, pluss det fra før MAYA. De fryses.
const timerTil=(x,d)=>{let s=foer(x.m)||foer(x.n);if(x.m)for(const k in store.days)if(k<=d)s+=store.days[k].a[x.m]||0;return s>=1?Math.round(s):null};
// Skriv de første bokstavene, og trykk Finished på spillet.
function ferdigVelg(){
  const B=bibliotek(),S=new Set([...(store.skjulte||[]),...Object.keys(store.apps).filter(k=>catOf(k)===HIDE)].map(likt)),A=[...B].filter(x=>!S.has(likt(x.n))).sort((a,b)=>b.sist-a.sist||b.min-a.min),passer=(q,x)=>{const L=navnene(x),n=x.n.toLowerCase(),k=q.replace(/\s+/g,'');return n.includes(q)||L.some(l=>l.includes(likt(q)))||k.length>1&&forbokst(x.n).startsWith(k)},sist=x=>x.sist?-until(key(x.sist))<2?`played ${lav(near(-until(key(x.sist))))}`:`last played ${near(-until(key(x.sist)))}`:'not played yet';
  $('dlg').innerHTML=`<div class="f"><h2>Which game did you finish?</h2><input class="in" id="fn" maxlength="80" autocomplete="off" placeholder="Type the first letters" aria-label="Game" autofocus><div id="ffl"></div>${kryss}</div>`;
  const vis=()=>{const t=$('fn').value.trim(),q=t.toLowerCase();let T=q?A.filter(x=>passer(q,x)):A;if(q&&!T.length)T=A.filter(x=>nesten(q,x.n));T=T.slice(0,q?5:3);
    $('ffl').innerHTML=T.map(x=>`<div class="hl">${spillIko(x)}<div><b class="el">${esc(x.n)}</b><span class="m el">${x.min>=1?dur(x.min)+', ':''}${sist(x)}</span></div><button class="bt" data-n="${esc(x.n)}">${ic('check')}Finished</button></div>`).join('')+(t&&!T.some(x=>x.n.toLowerCase()===q)?`<div class="hl"><i class="app">${ic('gamepad-2')}</i><div><b class="el">${esc(t)}</b><span class="m">Not in MAYA</span></div><button class="bt" data-n="${esc(t)}">${ic('check')}Finished</button></div>`:'');
    $('ffl').querySelectorAll('button').forEach(b=>b.onclick=()=>{$('dlg').close();ferdigSkjema(b.dataset.n)})};
  $('fn').oninput=vis;$('fn').onkeydown=e=>{if(e.key==='Enter'&&$('fn').value.trim()){e.preventDefault();$('ffl').querySelector('button')?.click()}};vis();$('dlg').showModal();
}
function ferdigSkjema(n='',id=''){
  if(!n&&!id)return ferdigVelg();
  // Ett kort per spill per dag. Er spillet alt fullført i dag, åpnes det kortet.
  const alt=(navn,d)=>{const N=navnene(medNavn(navn));return(store.fullfort||[]).find(f=>f.id!==id&&f.d===d&&N.includes(likt(f.n)))},idag=key(Date.now()),ko=!id&&n;if(ko)id=alt(n,idag)?.id||'';const F=(store.fullfort||[]).find(f=>f.id===id);let k=F?.k||0;
  $('dlg').innerHTML=`<form id="ff"><h2>${F?esc(F.n):`You finished ${esc(n)}`}</h2><label>Date<input class="in" id="fd" type="date" required max="${idag}" value="${F?.d||idag}"></label><fieldset class="kar"><legend>Your score, optional</legend>${Array.from({length:10},(_,i)=>`<button type="button" aria-pressed="${k===i+1}">${i+1}</button>`).join('')}</fieldset><p class="m advar" id="ffe" role="alert" hidden></p><div class="end">${F?'<button type="button" class="bt red" id="fx">Remove</button>':''}<button type="button" class="bt" data-do="close">Cancel</button><button class="bt bk">Save</button></div></form>`;
  const K=[...document.querySelectorAll('.kar button')];K.forEach((b,i)=>b.onclick=()=>{k=k===i+1?0:i+1;K.forEach((c,j)=>c.setAttribute('aria-pressed',k===j+1))});
  if(F)$('fx').onclick=()=>{const i=store.fullfort.indexOf(F);store.fullfort=store.fullfort.filter(f=>f!==F);undone=()=>store.fullfort.splice(i,0,F);save();$('dlg').close();draw();say(`Removed the finished card for ${F.n}.`,true)};
  $('ff').onsubmit=e=>{e.preventDefault();const d=$('fd').value,navn=F?F.n:n;if(!navn||!/^\d{4}-\d\d-\d\d$/.test(d)||d>idag)return;const x=medNavn(navn),e2=alt(navn,d);if(e2&&!F){$('dlg').close();return ferdigSkjema('',e2.id)}if(e2){$('ffe').hidden=false;$('ffe').textContent=`${x.n} already has a finished card for that day.`;return}
    if(F){const f={...F,d,k,m:d===F.d?F.m:timerTil(x,d)};store.fullfort=store.fullfort.map(y=>y===F?f:y);if(ko&&iKo(x)>=0){const i=iKo(x);store.ko=store.ko.filter((_,j)=>j!==i)}save();$('dlg').close();draw();return say('Saved.')}
    const f={id:uid(),n:x.n,d,k,m:timerTil(x,d)},i=iKo(x),gml=i>=0?store.ko[i]:'';store.fullfort=[...(store.fullfort||[]),f];if(gml)store.ko=store.ko.filter((_,j)=>j!==i);
    undone=()=>{store.fullfort=store.fullfort.filter(y=>y.id!==f.id);if(gml)store.ko.splice(i,0,gml)};save();$('dlg').close();draw();say(`${x.n} is finished. The card is on the Cards page.`,true)};
  $('dlg').showModal();
}
// Skjules spillet, skjules kortet også, men det slettes ikke.
const synligFerdig=()=>{const S=new Set([...(store.skjulte||[]),...Object.keys(store.apps).filter(k=>catOf(k)===HIDE)].flatMap(n=>[likt(n),likt(vis(n))]));return(store.fullfort||[]).filter(f=>!S.has(likt(f.n)))};
const foerMaaling=(x,d)=>!Object.keys(store.days).some(k=>k<=d&&store.days[k].a[x.m]>0);
function ferdige(y){
  const A=synligFerdig().filter(f=>y==='alle'||f.d.startsWith(y)).sort((a,b)=>b.d.localeCompare(a.d)),B=A.length?bibliotek():[],X=A.map(f=>({...medNavn(f.n,B),f}));for(const x of X)VIST.set(x.id,x);
  return`<section id="ferdige">${hdr('Finished games',A.length?`${A.length} ${y==='alle'?'in total':y===iAar()?'this year':'in '+y}`:'','<button class="bt" data-do="ferdig" data-id="">Mark a game as finished</button>')}${A.length?`<div class="lg3">${X.map(x=>`<button class="fkort" data-do="endreferdig" data-id="${esc(x.f.id)}">${spillPynt(x)}<span><span><b class="el">${esc(x.f.n)}</b><span class="m el">Finished ${fmt(from(x.f.d),y==='alle'&&!x.f.d.startsWith(iAar())?{day:'numeric',month:'long',year:'numeric'}:{day:'numeric',month:'long'})}${x.f.m===null?'':`, ${x.f.m<600?dur(x.f.m):nf(Math.floor(x.f.m/60))+' h'}${foerMaaling(x,x.f.d)?' before MAYA':''}`}</span></span>${x.f.k?`<span class="poeng"><b>${x.f.k}</b> of 10</span>`:''}</span></button>`).join('')}</div>`:empty('No finished games yet. Mark one when you see the credits.')}</section>`;
}
/* Nå spiller du: øverst på Overview når et spill er foran, eller var det for under fem minutter siden. */
function naaSpill(){
  const G=playing();if(G)return{n:G.n,m:nowMin(),nå:true};
  const o=gameSess().at(-1);return!demo&&o&&Date.now()-o.e<3e5&&Date.now()>=o.e?{n:o.n,m:o.m,nå:kjorer(medNavn(o.n)),o}:null;
}
function naaMaal(n,m){
  const S=gameSess(),u=+dayAt((new Date().getDay()+6)%7),sp=S.findLast(x=>x.n===n),denne=sp&&(demo||Date.now()-sp.e<GAP)?sp:null,mest=L=>Math.max(0,...L.filter(x=>x!==denne).map(x=>x.m)),x=samling().find(x=>x.n===n),r=x&&over(x.m);
  for(const[d,t]of[[mest(S.filter(x=>x.s>=u))-m,'and this is your longest session this week'],[mest(S.filter(x=>x.n===n))-m,`and this is your longest session in ${n}`],[r?r[1]*60-x.m:-1,r?`and the card turns ${r[0].toLowerCase()}`:'']])if(d>0&&d<=60)return` ${Math.max(1,Math.ceil(d))} more ${t}.`;
  return'';
}
// Fra før: tidligere i dag, siste sju dager og totalt.
function naaTall(G){const f='a:'+G.n,x=medNavn(G.n),L=[['Earlier today',Math.max(0,mins(0,f)-G.m)],['Last 7 days',span(6,0,f)],['In total',x.min]];return`<dl class="nt3">${L.map(([t,m])=>`<div><dt>${t}</dt><dd>${m<1?'–':m>=6000?nf(Math.floor(m/60))+' h':dur(m)}</dd></div>`).join('')}</dl>`}
function naaFelt(){
  const G=naaSpill();if(!G)return'';const x=medNavn(G.n);VIST=new Map([[x.id,x]]);
  return`<section class="hs"><div class="he lav" data-spill="${esc(x.id)}" style="--t:${spillTone(x)}">${spillBilde(x)?`<span class="bi" data-pic="${esc(x.id)}"></span>`:storIko(x)}<div><p class="over">${G.nå?'Playing now':'Just played'}</p><h2>${tilSpill(sideFor(x),esc(x.n))}</h2><p>${G.nå?`${dur(G.m)} in.${esc(naaMaal(G.n,G.m))}`:`You played for ${dur(G.m)}.`}</p></div>${G.nå?naaTall(G):''}</div></section>`;
}
const KDO={ingenting(){},nyko:koSkjema,ferdig:n=>ferdigSkjema(n),endreferdig:id=>ferdigSkjema('',id),tilferdige:()=>{serie='alle';location.hash='samlekort';setTimeout(()=>$('ferdige')?.scrollIntoView({block:'start'}),60)}};
document.addEventListener('dragstart',e=>{const k=e.target.closest?.('[data-ko]');if(!k)return;drar=k.dataset.ko;e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain','');k.classList.add('drar')});
document.addEventListener('dragover',e=>{if(drar!==''&&e.target.closest?.('[data-ko]'))e.preventDefault()});
document.addEventListener('drop',e=>{const k=drar!==''&&e.target.closest?.('[data-ko]');if(!k)return;e.preventDefault();const i=+drar;drar='';flyttKo(i,+k.dataset.ko)});
document.addEventListener('dragend',()=>{drar='';document.querySelector('.drar')?.classList.remove('drar')});
document.addEventListener('keydown',e=>{const b=e.target.closest?.('[data-flytt]'),d={ArrowLeft:-1,ArrowUp:-1,ArrowRight:1,ArrowDown:1}[e.key];if(!b||!d||venterPåFil())return;e.preventDefault();const i=+b.dataset.flytt,j=i+d;if(j<0||j>=store.ko.length)return;flyttKo(i,j);document.querySelector(`[data-flytt="${j}"]`)?.focus()});
