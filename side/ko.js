/* Up next: køen, spill som er fullført, og det du spiller nå. Settes inn foran start.js av build.py. */
// store.ko=[navn]. store.fullfort=[{id, n:navn, d:dato, k:karakter 1-10 eller 0, m:minutter eller null}]. store.foer={spill: minutter fra før MAYA}.
let drar='';
const foer=n=>has(store.foer||{},n)?store.foer[n]:0;
function renskKo(s){
  const obj=o=>o&&typeof o==='object'&&!Array.isArray(o),L=a=>Array.isArray(a)?a:[];
  if(s.ko!==undefined)s.ko=[...new Set(L(s.ko).filter(n=>typeof n==='string'&&n))];
  if(s.fullfort!==undefined)s.fullfort=L(s.fullfort).filter(x=>obj(x)&&typeof x.id==='string'&&typeof x.n==='string'&&x.n&&dekDato(x.d)).map(({p,...x})=>({...x,...(/^[0-9a-f]{16}$/.test(p)?{p}:{}),k:x.k>=1&&x.k<=10?Math.round(x.k):0,m:Number.isFinite(x.m)?x.m:null}));
  if(s.steamda!==undefined)s.steamda=steamRens(s.steamda);if(s.haand!==undefined)s.haand=obj(s.haand)?Object.fromEntries(Object.entries(s.haand).filter(([,m])=>Number.isFinite(m)&&m>0)):{};if(s.foer!==undefined)s.foer=obj(s.foer)?Object.fromEntries(Object.entries(s.foer).filter(([,m])=>Number.isFinite(m)&&m>0)):{};
}
// Et navn i køen eller blant de fullførte er enten et spill i biblioteket eller bare et navn.
// Mens en side tegnes, lages biblioteket én gang, og hvert navn slås opp én gang. En lang liste med økter spør om de samme spillene hele tida.
let bibBuf=null;
const medNavn=(n,B)=>{const T=B?null:bibBuf;if(T?.M.has(n))return T.M.get(n);const l=likt(n),x=(B?B.find(x=>navnene(x).includes(l)):bibNavn().get(l))||{id:'k:'+n,n,m:'',k:[],v:null,s:'ikke',gb:0,min:0,sist:0,...(s=>s?{sa:s}:{})(store.koi?.[l]?.s||(store.slipp||[]).find(x=>x.s&&likt(x.n)===l)?.s)};T&&T.M.set(n,x);return x};
// Alle navnene til alle spillene, til oppslag. Det første spillet med navnet gjelder.
const bibNavn=()=>{const lag=()=>{const M=new Map;for(const x of bibliotek())for(const l of navnene(x))if(!M.has(l))M.set(l,x);return M};return bibBuf?bibBuf.N||=lag():lag()};
const medBuf=f=>{if(bibBuf)return f();bibBuf={B:null,M:new Map};try{return f()}finally{bibBuf=null}};
const iKo=x=>(store.ko||[]).findIndex(n=>navnene(x).includes(likt(n)));
// Et navn settes bakerst i køen eller i Later, med dagen det kom dit.
function koInn(n,q='',o={}){store.ko=[...(store.ko||[]),n];store.koi={...store.koi,[likt(n)]:{t:Date.now(),q:koer().some(k=>k.id===q)?q:'',...o}};koTid()}
// Er køen full, går spillet i Later. topp er for det som kommer fra Coming soon og gratisspillene: det går øverst der. s er id-en i Steam når spillet ikke er på PC-en.
function leggIKo(n,{q='',l=false,topp=false,s=''}={}){
  const x=medNavn(n),i=iKo(x),u=koHusk();q=koer().some(k=>k.id===q)?q:'';
  if(i>=0){const m=store.ko[i];if(koErL(m)&&!l&&!topp&&koRom(q))return koOpp(m,q);return say(koErL(m)?`${visX(x)} is already in Later.`:`${visX(x)} is already in your queue.`)}
  const later=l||topp||!koRom(q),navn=navnEkte(x.m||x.n),a=iAlltid(x),først=store.ko?.find(koErL);koInn(navn,q,{...(later?{l:1}:{}),...(/^\d{1,10}$/.test(s)&&!x.k.length?{s}:{})});if(topp)koSett(navn,{q,l:true,foer:først});if(!later)koSett(navn,{q});if(a>=0)store.alltid=store.alltid.filter((_,j)=>j!==a);
  undone=u;koLagre();say(later?l||topp?`${visX(x)} is in Later.`:`Your queue is full, so ${visX(x)} is in Later.`:`${visX(x)} is in your queue.`,true);
}
function utAvKo(x){const i=iKo(x);if(i<0)return;const u=koHusk(),l=koErL(store.ko[i]);store.ko=store.ko.filter((_,j)=>j!==i);undone=u;koLagre();say(`${visX(x)} is out of ${l?'Later':'your queue'}.`,true)}
// Rekkefølgen du ser, blir din egen. Flyttes et spill forbi det som det går på omgang med, bytter de turen.
function koOrdne(N,n){
  const P=N.map(m=>store.ko.indexOf(m)).sort((a,b)=>a-b),K=[...store.ko],par=store.koi?.[likt(n)]?.par;N.forEach((m,i)=>K[P[i]]=m);store.ko=K;
  if(par){const m=N.find(m=>likt(m)===par),først=m&&(N.indexOf(m)<N.indexOf(n)?m:n);if(først){delete koInfoFor(først===m?n:m).tur;koInfoFor(først).tur=Date.now()}}
}
// i er spillet som dras, og j det som det slippes på, begge som plassen i store.ko.
function flyttKo(i,j){
  const n=store.ko[i],m=store.ko[j];if(i===j||!n||!m)return;const l=koErL(m);if(store.kosort==='timer'&&!l&&!koErL(n))return;
  if(koErL(n)===l&&(l||koQ(n)===koQ(m))){const N=koSynlige(i),a=N.indexOf(n),b=N.indexOf(m);if(a<0||b<0)return;N.splice(b,0,N.splice(a,1)[0]);return koGjor(()=>{koOrdne(N,n);return n})}
  koGjor(()=>{koSett(n,{q:l?koQ(n):koQ(m),l,foer:m});return n});
}
// Slippes det på den tomme plassen, går det bakerst i den køen, eller i Later.
const koBakerst=(i,q)=>{const n=store.ko[i];if(n)koGjor(()=>{koSett(n,q===KOLATER?{l:true}:{q});return n})};
// Spillene som vises sammen med i: i den samme køen, eller i Later.
const koSynlige=i=>{const n=store.ko[i],l=koErL(n);return[...document.querySelectorAll('#view [data-ko]')].map(e=>store.ko[+e.dataset.ko]).filter(m=>koErL(m)===l&&(l||koQ(m)===koQ(n)))};
// Ett steg fram eller bak. Gir den nye plassen.
function koSteg(i,d){const n=store.ko[i],N=koSynlige(i),a=N.indexOf(n),b=a+d;if(a<0||b<0||b>=N.length||store.kosort==='timer'&&!koErL(n))return;N.splice(b,0,N.splice(a,1)[0]);koGjor(()=>{koOrdne(N,n);return n});return store.ko.indexOf(n)}
const koTilstand=x=>x.min<1?'Not started':x.sist&&Date.now()-x.sist<14*864e5?`Playing, ${x.min<600?dur(x.min):heleTimer(x.min)}`:'Paused';
const koUnder=x=>{const L=lengdeFor(x);if(L){const g=igjenFor(x);return g>0?igjenT(g):'Past the usual length'}return koTilstand(x)};
function koside(){
  if(koVis==='live'){VIST=new Map;return['Games','Who is live, and when they usually stream',spillFaner(),koBytt()+stSide()]}
  if(koVis==='kal'||koVis==='aar'){hentGratis();hentSlipp();VIST=new Map;return['Games',koVis==='aar'?`Your ${planAar()}: one main game for each month`:'What to play now, and what is coming',spillFaner(),koBytt()+(koVis==='aar'?aarSide():kalSide())]}
  koTid();if(gaaPaa){VIST=new Map;const g=gaaFelt();if(g)return['Games','What to play now, and what is coming',spillFaner(),g]}
  hentEide();const B=bibliotek(),SK=skjulteNavn(),skjult=x=>navnene(x).some(n=>SK.has(n)),A=(store.ko||[]).map((n,i)=>({...medNavn(n,B),ki:i,kn:n,q:koQ(n),l:koErL(n)})).filter(x=>!skjult(x)),K=A.filter(x=>!x.l),L=A.filter(x=>x.l),F=synligFerdig().length,Q=koer(),timer=store.kosort==='timer',liste=koVis==='liste',linje=liste&&store.kosort==='linje';VIST=new Map(A.map(x=>[x.id,x]));hentVare(A);
  const pil=(k,i,t,x,av)=>`<button data-do="${k}" data-id="${x.ki}" aria-label="${t}" title="${t}" ${av?'disabled':''}>${ic(i)}</button>`,maks=Math.max(1,...K.map(ukeTid));
  const kort=(x,i,R,E)=>{
    const v=x===E[0]?ventet(x,x.kn):0,p=parAv(x,E),t=p&&!timer?omgang(...(E.indexOf(x)<E.indexOf(p)?[x,p]:[p,x])):null,u=ukeTid(x),f=koFerdigT(x),plass=manglerPlass(x);
    const under=timer?u>=1?dur(u):'0 min':koUnder(x),linjen=timer?[i?u>=1?`${dur(ukeTid(R[0])-u)} behind`:'Not started this week':u>=1?'First since Monday':'Not started this week']:[v>=1?`<button class="m kven" data-do="kovent" data-id="${esc(x.kn)}" aria-expanded="${stedAapen===x.kn}">Waited ${v===1?'1 day':nf(v)+' days'}${ic('chevron-down')}</button>`:'',plass||(t?t[0]===x?t[1]?`Its turn, you played ${esc(visX(p))} last`:`Its turn, before ${esc(visX(p))}`:`Takes turns with ${esc(visX(p))}`:f)];
    return`<article class="spk" ${timer?'':'draggable="true"'} data-ko="${x.ki}" data-spill="${esc(x.id)}"><div class="kbi">${spillPynt(x)}<div class="kfl"><button class="bt ferdig" data-do="ferdig" data-id="${esc(x.n)}">Finished</button>${timer?'':pil('kotilbake','chevron-left',`Move ${esc(visX(x))} forward in the queue`,x,!i)+pil('kofram','chevron-right',`Move ${esc(visX(x))} back in the queue`,x,i===R.length-1)}${pil('kout','x',`Take ${esc(visX(x))} out of the queue`,x)}</div><button class="nr" ${timer?'':`data-flytt="${x.ki}"`} data-do="ingenting" data-id="${x.ki}" title="${timer?'Sorted by hours since Monday':'Drag to change the order'}" aria-label="${esc(visX(x))}, number ${i+1}${timer?'':'. Move it with the arrow keys'}">${i+1}</button></div>${timer?`<span class="kst"><i style="width:${u/maks*100}%;background:${spillTone(x)}"></i></span>`:strekHtml(x)||(R.some(strek)?'<span class="kst tomt"></span>':'')}<div><div><b class="el" title="${esc(visX(x))}">${tilSpill(sideFor(x),esc(visX(x)))}</b><span class="m el">${under}</span></div>${koStart(x,x===K[0]&&i===0)}</div><p class="m kl3">${linjen.filter(Boolean).join('')}</p></article>`};
  const rad=k=>{const E=K.filter(x=>x.q===k.id),R=koVisning(E),v=E[0]&&stedAapen===E[0].kn&&ventet(E[0],E[0].kn)>=1;return`${k.n?`<h3 class="kov"><button data-do="konavn" data-id="${esc(k.id)}" title="Rename or remove this queue">${esc(k.n)}</button></h3>`:''}<div class="lg3 ko">${R.map((x,i)=>kort(x,i,R,E)).join('')}${R.length<KOPLASS?`<article class="spk" data-kotom="${esc(k.id)}"><button class="ktom" data-do="nyko" data-id="${esc(k.id)}" aria-label="Add a game${k.n?' to '+esc(k.n):''}">${ic('plus')}<b>Add a game</b></button></article>`:''}</div>${v&&!timer?istedet(E[0],E[0].kn):''}`};
  const nytt=koNytt(),sum=linje?linjeSum(K):[koSum(K),koPlass(K)].filter(Boolean).join('. ');
  if(!liste){hentGratis();hentSlipp()}const bunke=koVis==='tavle'||linje?'':uvBunke(),inn=koVis==='tavle'?uvTavle(K,L,Q,B,SK):koVis==='bilder'?uvBilder(K,Q,L):linje&&K.length?linjeFelt(Q.flatMap(k=>koVisning(K.filter(x=>x.q===k.id)))):Q.map(rad).join('');
  return['Games','',spillFaner(),`${koBytt()}<section>${hdr('Your queue',nytt?esc(nytt):sum,`<div class="ctl">${F&&koVis!=='tavle'?`<button class="bt${bunke?' uvfk':''}" data-do="tilferdige">Finished, ${F}</button>`:''}${K.length>1||timer||linje?sel('kosort',!liste&&store.kosort==='linje'?'':store.kosort||'',[['','Your order'],['timer','By hours'],...(liste?[['linje','Timeline']]:[])],'Order of the queue'):''}</div>`)}${bunke?`<div class="uvmed">${bunke}<div>${inn}</div></div>`:inn}${stedAapen&&!timer||!liste?'':venterLenge(A)}${liste?kspSpor():''}</section>${koVis==='tavle'?'':laterFelt(L)}${koVis==='tavle'?'':alltidFelt(B,SK)+nesteFelt()+koAarFelt()}${bmrFerdig()}`];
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
    $('ffl').innerHTML=T.map(x=>`<div class="hl">${spillIko(x)}<div><b class="el">${esc(visX(x))}</b><span class="m el">${x.min>=1?dur(x.min)+', ':''}${sist(x)}</span></div><button class="bt" data-n="${esc(x.n)}">${ic('check')}Finished</button></div>`).join('')+(t&&!T.some(x=>x.n.toLowerCase()===q)?`<div class="hl"><i class="app">${ic('gamepad-2')}</i><div><b class="el">${esc(t)}</b><span class="m">Not in MAYA</span></div><button class="bt" data-n="${esc(t)}">${ic('check')}Finished</button></div>`:'');
    $('ffl').querySelectorAll('button').forEach(b=>b.onclick=()=>{$('dlg').close();ferdigSkjema(b.dataset.n)})};
  $('fn').oninput=vis;$('fn').onkeydown=e=>{if(e.key==='Enter'&&$('fn').value.trim()){e.preventDefault();$('ffl').querySelector('button')?.click()}};vis();$('dlg').showModal();
}
function ferdigSkjema(n='',id=''){
  if(!n&&!id)return ferdigVelg();
  // Ett kort per spill per dag. Er spillet alt fullført i dag, åpnes det kortet.
  const alt=(navn,d)=>{const N=navnene(medNavn(navn));return(store.fullfort||[]).find(f=>f.id!==id&&f.d===d&&N.includes(likt(f.n)))},idag=key(Date.now()),ko=!id&&n;if(ko)id=alt(n,idag)?.id||'';const F=(store.fullfort||[]).find(f=>f.id===id);let k=F?.k||0,bilde=F?.p||'';const BL=fsBilder(F||{n,d:idag});
  $('dlg').innerHTML=`<form id="ff"><h2>${F?esc(visX(F)):`You finished ${esc(n)}`}</h2><label>Date<input class="in" id="fd" type="date" required max="${idag}" value="${F?.d||idag}"></label><fieldset class="kar vk"><legend>Your score, optional</legend>${Array.from({length:10},(_,i)=>`<button type="button" aria-pressed="${k===i+1}">${i+1}</button>`).join('')}</fieldset>${BL.length>1||F?.p?`<fieldset class="vk"><legend>Picture</legend><div class="fsb">${[['',null],...BL.map(b=>[b.id,b])].map(([v,b])=>`<button type="button" data-p="${v}" aria-pressed="${bilde===v}" ${b?`aria-label="Picture from ${sbDag(b.t,true)}"`:'>'}${b?`><span class="sbk" data-sb="${v}"><i>${ic('image')}</i></span>`:'From the game'}</button>`).join('')}</div></fieldset>`:''}${F?'':ffPlass(n)}<p class="fm" id="ffe" role="alert" hidden></p><div class="end">${F?'<button type="button" class="bt red" id="fx">Not finished after all</button>':''}<button type="button" class="bt" data-do="close">Cancel</button><button class="bt bk">Save</button></div></form>`;
  const K=[...document.querySelectorAll('.kar button')];K.forEach((b,i)=>b.onclick=()=>{k=k===i+1?0:i+1;K.forEach((c,j)=>c.setAttribute('aria-pressed',k===j+1))});
  const P=[...document.querySelectorAll('.fsb button')];P.forEach(b=>b.onclick=()=>{bilde=b.dataset.p;P.forEach(c=>c.setAttribute('aria-pressed',c===b))});for(const s of document.querySelectorAll('.fsb [data-sb]')){s.synes=true;sbHent(s)}sbKjor();
  if(F)$('fx').onclick=()=>{const i=store.fullfort.indexOf(F);store.fullfort=store.fullfort.filter(f=>f!==F);undone=()=>store.fullfort.splice(i,0,F);save();$('dlg').close();draw();say(`Removed the finished card for ${F.n}.`,true)};
  $('ff').onsubmit=e=>{e.preventDefault();const d=$('fd').value,navn=F?F.n:n;if(!navn||!/^\d{4}-\d\d-\d\d$/.test(d)||d>idag)return;const x=medNavn(navn),e2=alt(navn,d);if(e2&&!F){$('dlg').close();return ferdigSkjema('',e2.id)}if(e2){$('ffe').hidden=false;$('ffe').textContent=`${visX(x)} already has a finished card for that day.`;return}
    if(F){const f={...F,d,k,m:d===F.d?F.m:timerTil(x,d)};if(bilde)f.p=bilde;else delete f.p;store.fullfort=store.fullfort.map(y=>y===F?f:y);if(ko&&iKo(x)>=0){const i=iKo(x);store.ko=store.ko.filter((_,j)=>j!==i);koTid()}save();$('dlg').close();draw();return say('Saved.')}
    const f={id:uid(),n:x.n,d,k,m:timerTil(x,d),...(bilde?{p:bilde}:{})},i=iKo(x),gml=i>=0?store.ko[i]:'',tom=gml&&!koErL(gml)?koQ(gml):null,u=koHusk();store.fullfort=[...(store.fullfort||[]),f];if(gml)store.ko=store.ko.filter((_,j)=>j!==i);
    undone=()=>{store.fullfort=store.fullfort.filter(y=>y.id!==f.id);u()};const angre=undone,meld=()=>{undone=angre;say(`${visX(x)} is finished. The card is on the Cards page.`,true)};const ut=$('ffp')?.checked;koTid();save();$('dlg').close();draw();if(ut){iButikk(x,true);meld();return ffVent(x,f.id)}d===idag?nesteSpill(x,meld,tom):meld()};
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
const KDO={ingenting(){},nyko:q=>{koMaal=q||'';koVelg()},ferdig:n=>ferdigSkjema(n),endreferdig:id=>ferdigSkjema('',id),tilferdige:()=>{const h=$('bmrferdig');if(h)return h.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});serie='alle';location.hash='samlekort';setTimeout(()=>$('ferdige')?.scrollIntoView({block:'start'}),60)}};
document.addEventListener('dragstart',e=>{const k=e.target.closest?.('[data-ko]');if(!k)return;drar=k.dataset.ko;e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain','');k.classList.add('drar')});
document.addEventListener('dragover',e=>{if(drar!==''&&e.target.closest?.('[data-ko],[data-kotom]'))e.preventDefault()});
document.addEventListener('drop',e=>{const k=drar!==''&&e.target.closest?.('[data-ko],[data-kotom]');if(!k)return;e.preventDefault();const i=+drar;drar='';if(venterPåFil())return;k.dataset.kotom===undefined?flyttKo(i,+k.dataset.ko):koBakerst(i,k.dataset.kotom)});
document.addEventListener('dragend',()=>{drar='';document.querySelector('.drar')?.classList.remove('drar')});
document.addEventListener('keydown',e=>{const b=e.target.closest?.('[data-flytt]'),d={ArrowLeft:-1,ArrowUp:-1,ArrowRight:1,ArrowDown:1}[e.key];if(!b||!d||venterPåFil())return;e.preventDefault();const j=koSteg(+b.dataset.flytt,d);if(j===undefined)return;document.querySelector(`[data-flytt="${j}"]`)?.focus()});
