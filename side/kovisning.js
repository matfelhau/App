/* Up next: visningene Pictures og Board, bunken med fullførte spill, og at valget av visning huskes. Settes inn foran start.js av build.py. */
// List, Pictures, Board, Calendar og Year huskes. Live er bare innom.
// Pictures, Board og Year er tatt bort (gjennomgangen 28.12.2026). Var en av dem valgt sist, åpnes List.
const UVALG=['liste','kal'];let uvFast='liste';try{const v=localStorage.getItem('altmulig-kovis');if(UVALG.includes(v))koVis=uvFast=v}catch{}
const uvHusk=k=>{if(UVALG.includes(k)){uvFast=k;osHusk('kovis',k)}};
/* Bunken: de to siste du fullførte, og hvor mange det er. På smal skjerm er den en vanlig knapp ved overskriften. */
function uvBunke(){
  const F=synligFerdig().sort((a,b)=>b.d.localeCompare(a.d));if(!F.length)return'';const X=F.slice(0,2).map(f=>medNavn(f.n)),t=add(F.map(f=>f.m||0));for(const x of X)VIST.set(x.id,x);
  return`<button class="uvf" data-do="tilferdige" aria-label="${fl(F.length,'finished game')}"><span>${X.reverse().map(x=>osBilde(x)).join('')}<i>${ic('check')}</i></span><b>${nf(F.length)} finished</b>${t>=60?`<span class="m">${heleTimer(t)} in all</span>`:''}</button>`;
}
/* Pictures: de tre første fyller siden, og den du peker på, brer seg ut. */
function uvBilder(K,Q,L){
  const kort=(x,i,R)=>{
    const g=lengdeFor(x),igjen=g?igjenFor(x)>0?`${igjenT(igjenFor(x))} of ${nf(g)} h`:'Past the usual length':'',plass=manglerPlass(x)||(x.s==='ok'&&x.gb?`${gbTekst(x.gb)} on your PC`:''),timer=store.kosort==='timer';
    return`<article class="uvb" ${timer?'':'draggable="true"'} data-ko="${x.ki}" data-spill="${esc(x.id)}" style="--t:${spillTone(x)}">${osBilde(x)}${spillBilde(x)?`<span class="bi uvv" data-pic="${esc(x.id)}"></span>`:''}<button class="uvn" ${timer?'':`data-flytt="${x.ki}"`} data-do="ingenting" data-id="${x.ki}" title="${timer?'Sorted by hours since Monday':'Drag to change the order'}" aria-label="${esc(visX(x))}, number ${i+1}${timer?'':'. Move it with the arrow keys'}">${i+1}</button><div class="uvt"><b class="el">${tilSpill(sideFor(x),esc(visX(x)))}</b><span class="el">${x.min>=1?`${timerT(x.min)} so far`:'Not started'}</span><div class="uvm"><div>${strekHtml(x,'bred')}${igjen||plass?`<p><span>${igjen}</span><span>${plass}</span></p>`:''}<div class="uvk">${koStart(x,true)}${i&&!timer?`<button class="bt gl2" data-do="uvforst" data-id="${x.ki}">Move to first</button>`:''}<button class="bt gl2" data-do="ferdig" data-id="${esc(x.n)}">Finished</button></div></div></div></div></article>`};
  return Q.map(k=>{const E=K.filter(x=>x.q===k.id),R=koVisning(E);return`${uvKoNavn(k)}<div class="uvr">${R.map((x,i)=>kort(x,i,R)).join('')}${R.length<KOPLASS?`<div class="uvb tom" data-kotom="${esc(k.id)}">${uvNy(k,L)}</div>`:''}</div>`}).join('');
}
const uvKoNavn=k=>k.n?`<h3 class="kov"><button data-do="konavn" data-id="${esc(k.id)}" title="Rename or remove this queue">${esc(k.n)}</button></h3>`:'';
const uvNy=(k,L)=>`<button class="ktom" data-do="nyko" data-id="${esc(k.id)}" aria-label="Add a game${k.n?' to '+esc(k.n):''}">${ic('plus')}<b>Add a game</b><span class="m">${L.length?'By name or from Later':'By name or from your games'}</span></button>`;

/* Board. Et spill står i Playing når du har spilt det de siste to ukene, og etter at det kom i køen. Ingenting havner i Finished av seg selv. */
const uvKi=x=>x.m?span(13,0,'a:'+x.m):0,uvSist=x=>{const i=iKo(x);return i<0?0:store.koi?.[likt(store.ko[i])]?.t||0};
function uvSpiller(B,SK){
  const F=synligFerdig();return B.filter(x=>x.m&&!navnene(x).some(n=>SK.has(n))&&(kjorer(x)||x.sist>Date.now()-14*864e5&&x.sist>uvSist(x)&&uvKi(x)>=5)&&!F.some(f=>navnene(x).includes(likt(f.n))&&f.d>=key(x.sist)&&!kjorer(x))).sort((a,b)=>kjorer(b)-kjorer(a)||b.sist-a.sist);
}
let uvLater=false;const UVMAKS=8;
function uvTavle(K,L,Q,B,SK){
  const P=uvSpiller(B,SK),iP=x=>P.some(p=>p.id===x.id),V=slippVises().filter(s=>!SK.has(likt(s.n))&&iKo(medNavn(s.n))<0),F=synligFerdig().sort((a,b)=>b.d.localeCompare(a.d)),timer=store.kosort==='timer';for(const x of P)VIST.set(x.id,x);
  const grep=(kol,id,n,hvor)=>`<button class="uvg" data-uvg="${kol}" data-id="${esc(id)}" title="Drag to move" aria-label="${esc(n)}, in ${hvor}. Move it with the arrow keys">${ic('grip-vertical')}</button>`,
    kort=(kol,id,x,n,under,o={})=>`<article class="uvc" draggable="true" data-uv="${kol}" data-id="${esc(id)}" ${o.ki===undefined?'':`data-ko="${o.ki}"`} ${o.a||''} data-spill="${esc(x.id)}">${o.bilde||spillPynt(x)}<div><div><b class="el" title="${esc(n)}">${o.lenke||tilSpill(sideFor(x),esc(n))}</b><span class="m el">${under}</span></div>${grep(kol,id,n,o.hvor)}</div>${o.strek||''}</article>`,
    ko=x=>kort(x.l?'later':'ko',x.kn,x,x.n,manglerPlass(x)||(x.min>=1&&lengdeFor(x)?`${timerT(x.min)} of ${nf(lengdeFor(x))} h`:koUnder(x)),{ki:x.ki,strek:strekHtml(x),hvor:x.l?'Later':'Queue'}),
    kol=(id,t,n,inn)=>`<section class="uvs" data-uvkol="${id}" aria-label="${t}"><h3>${t}<span class="m">${nf(n)}</span></h3>${inn}</section>`;
  const KI=K.filter(x=>!iP(x)),LI=L.filter(x=>!iP(x));
  return`<div class="uvw" tabindex="-1">${kol('vent','Waiting for release',V.length,V.slice(0,UVMAKS).map(s=>{const x=slippSpill(s);VIST.set(x.id,x);return kort('vent',s.id,x,s.n,erUte(s)?slippUnder(s):s.d?slippTekst(s.d):'No date yet',{hvor:'Waiting for release',a:`data-slipp="${esc(s.id)}"`,lenke:`<a class="til" href="${sideAdr(s.n)}">${esc(visX(s))}</a>`})}).join('')+`<button class="bt uvmer" data-do="folg">Follow a game</button>`)}
${kol('ko','Queue',KI.length,Q.map(k=>{const R=koVisning(KI.filter(x=>x.q===k.id));return uvKoNavn(k)+R.map(ko).join('')+(koRom(k.id)?`<div class="uvtom" data-kotom="${esc(k.id)}">${uvNy(k,L)}</div>`:'')}).join('')+`<div class="uvla" data-kotom="${KOLATER}"><button data-do="uvlater" aria-expanded="${uvLater}">${ic('chevron-right')}Later<span class="m">${nf(LI.length)}</span></button>${uvLater?LI.map(ko).join('')||'<p class="m">Nothing here yet</p>':''}</div>`)}
${kol('spill','Playing',P.length,P.slice(0,UVMAKS).map(x=>kort('spill',x.m,x,x.n,kjorer(x)?'Playing now':`${spillDag(x)}${x.min>=60?`, ${heleTimer(x.min)} in all`:''}`,{hvor:'Playing',strek:strekHtml(x)})).join('')||'<p class="m">Games you play show up here.</p>')}
${kol('ferdig','Finished',F.length,F.slice(0,UVMAKS).map(f=>{const x=medNavn(f.n,B);VIST.set(x.id,x);return kort('ferdig',f.id,x,f.n,`${f.m>=1?(f.m<600?dur(f.m):heleTimer(f.m))+', ':''}${fmt(from(f.d),{day:'numeric',month:'short',...(f.d.startsWith(iAar())?{}:{year:'numeric'})})}`,{hvor:'Finished',bilde:fsBilde(f,x)})}).join('')+(F.length>UVMAKS?`<button class="bt uvmer" data-do="tilferdige">Show all ${nf(F.length)}</button>`:'')||'<p class="m">Drag a game here when you finish it.</p>')}</div>`;
}
// Flytt et kort til en annen kolonne. Det som ikke går, blir sagt, og ingenting endres.
function uvFlytt(fra,id,til){
  if(fra===til||venterPåFil())return;const s=fra==='vent'?slippMed(id):null,n=fra==='ferdig'?(store.fullfort||[]).find(f=>f.id===id)?.n:s?s.n:id;if(!n)return;const x=medNavn(n);
  if(til==='vent')return say('Only games you follow wait here.');if(til==='spill')return say(kjorer(x)?`${visX(x)} is running now.`:`${visX(x)} moves to Playing when you play it.`);if(til==='ferdig')return s&&!erUte(s)?say(`${visX(x)} is not out yet.`):ferdigSkjema(x.n);
  if(fra==='spill'&&kjorer(x))return say(`${visX(x)} is running now.`);const i=iKo(x),l=til==='later';if(i<0)return leggIKo(x.n,{l,...(s?.s?{s:s.s}:{})});
  const m=store.ko[i];koGjor(()=>{koInfoFor(m).t=Date.now();koSett(m,{l});return m},fra==='later'||l||koErL(m)?`${visX(x)} is in ${l?'Later':'your queue'} now.`:'');
}
let uvDrar=null;const uvBort=()=>document.querySelectorAll('.uvs.over').forEach(e=>e.classList.remove('over'));
document.addEventListener('dragstart',e=>{const k=e.target.closest?.('[data-uv]');uvDrar=k?[k.dataset.uv,k.dataset.id]:null;if(k){e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain','');k.classList.add('drar')}});
// Slippes kortet på et annet kort i køen eller på en ledig plass, tar køen seg av det (ko.js).
const uvMaal=e=>{const k=uvDrar&&e.target.closest?.('[data-uvkol]');if(!k)return null;const later=e.target.closest('.uvla'),til=later?'later':k.dataset.uvkol;return drar!==''&&e.target.closest('[data-ko],[data-kotom]')?{k}:til===uvDrar[0]?null:{k,til}};
document.addEventListener('dragover',e=>{if(!uvDrar)return;const m=uvMaal(e);uvBort();if(!m)return;e.preventDefault();m.k.classList.add('over')});
document.addEventListener('drop',e=>{const m=uvMaal(e),d=uvDrar;uvDrar=null;uvBort();if(!m?.til)return;e.preventDefault();drar='';uvFlytt(d[0],d[1],m.til)},true);
document.addEventListener('dragend',()=>{uvDrar=null;uvBort();document.querySelectorAll('.uvc.drar').forEach(k=>k.classList.remove('drar'))});
// Med tastaturet: opp og ned i køen, og til siden mellom kolonnene.
document.addEventListener('keydown',e=>{
  const b=e.target.closest?.('[data-uvg]'),d={ArrowLeft:-1,ArrowRight:1,ArrowUp:0,ArrowDown:0}[e.key];if(!b||d===undefined)return;e.preventDefault();if(venterPåFil())return;const fra=b.dataset.uvg,id=b.dataset.id,fokus=()=>document.querySelector(`[data-uvg][data-id="${CSS.escape(id)}"]`)?.focus();
  if(!d){const k=b.closest('[data-ko]');if(k){koSteg(+k.dataset.ko,e.key==='ArrowUp'?-1:1);fokus()}return}
  const O=['vent','ko','spill','ferdig'],i=O.indexOf(fra==='later'?'ko':fra)+d;if(fra==='later'&&d<0)uvFlytt(fra,id,'ko');else if(O[i])uvFlytt(fra,id,O[i]);if(!$('dlg').open)fokus();
});
const UVDO={uvforst:i=>{const n=store.ko[+i],m=store.ko.find(k=>!koErL(k)&&koQ(k)===koQ(n));if(n&&m&&n!==m)koGjor(()=>{const N=koSynlige(+i);N.splice(N.indexOf(n),1);N.unshift(n);koOrdne(N,n);return n},`${medNavn(n).n} is first now.`)},uvlater:()=>{uvLater=!uvLater;draw();document.querySelector('[data-do=uvlater]')?.focus({preventScroll:true})}};
