/* Library: filteret og ordene i søket, gruppene og hyllene. Settes inn foran start.js av build.py. */
// Ett filter med to innganger: det du velger i vinduet og det du skriver i søket, er de samme merkene. Gjelder til du lukker MAYA.
const BFTOM=()=>({over:0,under:0,ikke:'',ram:'',gbo:0,gbu:0,type:'',utv:'',vok:''});
let bfV=BFTOM(),bfNr=0,bfFra='';const BFTRINN=[0,1,5,10,25,50,100,200,500,1000];
const BFIKKE={maaned:'Not played this month',aar:'Not played this year',aldri:'Never played'};
const bfTreff=(x,V=bfV)=>(!V.over||x.min>=V.over*60)&&(!V.under||x.min<V.under*60)&&(!V.ikke||(V.ikke==='aldri'?x.min<1&&!kjorer(x):!kjorer(x)&&!(x.sist&&key(x.sist).startsWith(key(Date.now()).slice(0,V.ikke==='aar'?4:7)))))&&(!V.ram||(bfRamme.get(x.m)||TOM)[0]===V.ram)&&(!V.gbo||x.gb>V.gbo)&&(!V.gbu||x.gb>0&&x.gb<V.gbu)&&(!V.vok||vokEr(x)===(V.vok==='ja'))&&(!V.type||omTyper(x).includes(V.type))&&(!V.utv||omLaget(x).some(u=>likt(u)===likt(V.utv)));
// Kategoriene spillene dine har, den største først: [[navn, antall]].
const bfTyper=()=>{const M=new Map;for(const x of synlige())for(const t of omTyper(x))M.set(t,(M.get(t)||0)+1);return[...M].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0],'en'))};
let bfRamme=new Map;const bfRammer=()=>bfRamme=new Map(samling().map(g=>[g.n,rang(g.m)]));
const bfMerker=(V=bfV)=>[...(V.over?[['over',`Over ${fl(V.over,'hour')}`]]:[]),...(V.under?[['under',`Under ${fl(V.under,'hour')}`]]:[]),...(V.ikke?[['ikke',BFIKKE[V.ikke]]]:[]),...(V.ram?[['ram',`${V.ram} card`]]:[]),...(V.gbo?[['gbo',`Over ${nf(V.gbo)} GB`]]:[]),...(V.gbu?[['gbu',`Under ${nf(V.gbu)} GB`]]:[]),...(V.vok?[['vok',V.vok==='ja'?'Mature':'Not mature']]:[]),...(V.type?[['type',V.type]]:[]),...(V.utv?[['utv',V.utv]]:[])];
const bfAntall=()=>bfMerker().length;
// Å velge over fjerner under, og omvendt, for begge deler sammen gir ofte ingenting.
const bfSett=o=>{const V={...bfV,...o};if(o.over)V.under=0;if(o.under)V.over=0;if(o.gbo)V.gbu=0;if(o.gbu)V.gbo=0;return V};
// Det du skriver, blir forslag: «over 100 h», «under 20 gb», «not pl», «gold».
function bfForslag(q){
  q=q.trim().toLowerCase().replace(/\s+/g,' ');if(q.length<2)return[];const L=[],t=/^(over|more than|at least|under|less than)(?: (\d{1,5}))?(?: ?(h|hours?|hrs?|gb?|gigs?))?$/.exec(q);
  if(t){const o=/^(under|less)/.test(t[1]),n=+t[2]||0,e=t[3]||'';if(!t[2]||n>0){if(!/^g/.test(e))L.push({[o?'under':'over']:n||(o?10:100)});if(!/^h/.test(e))L.push({[o?'gbu':'gbo']:n||(o?20:50)})}}
  else{const A=[...Object.keys(BFIKKE).map(k=>[BFIKKE[k],{ikke:k}]),['Over 100 hours',{over:100}],['Under 10 hours',{under:10}],['Over 50 GB',{gbo:50}],['Under 20 GB',{gbu:20}],...RANG.map(r=>[r[0]+' card',{ram:r[0]}]),...(synlige().some(vokEr)?[['Mature',{vok:'ja'}],['Not mature',{vok:'nei'}]]:[]),...bfTyper().map(([t])=>[t,{type:t}])];L.push(...A.filter(([t])=>t.toLowerCase().startsWith(q)||t.toLowerCase().startsWith('not '+q)).map(a=>a[1]))}
  return L.slice(0,6);
}
const bfTekst=o=>bfMerker({...BFTOM(),...o})[0]?.[1]||'';
let bfListe=[];
// Blir det færre spill, skal siden likevel ikke rulle av seg selv: den får luft nederst til du ruller opp.
function bfHold(){const m=faRuller(),r=m.scrollTop;draw();for(let i=0,n;i<4&&(n=r-(m.scrollHeight-m.clientHeight))>0;i++)ssSett(ssLuft+n);if(m.scrollTop!==r)m.scrollTo({top:r,behavior:'instant'})}
const bfTa=i=>{const o=bfListe[i];if(!o)return;if(o.ikke&&btid){btid='';osHusk('bibtid','')}bfV=bfSett(o);bsok='';bfNr=0;bfHold();$('bsok')?.focus({preventScroll:true});bfTegn()};
const bfNull=()=>{if(bpan&&btid){btid='';osHusk('bibtid','')}bfV=BFTOM();bfFra='';bsok='';bfNr=0;if(bvalg==='skjult')bibHusk('bvalg','inst');bfHold();bfTegn()};
// Søkefeltet står på samme sted og er like stort uansett. Merkene står ved antallet.
function bfSok(A){
  bfListe=bvalg==='skjult'?[]:bfForslag(bsok);bfNr=Math.min(bfNr,Math.max(0,bfListe.length-1));
  return`<div class="bfs"><label class="sfl">${ic('search')}<input class="in" id="bsok" type="search" value="${esc(bsok)}" placeholder="Find a game" aria-label="Find a game" autocomplete="off" spellcheck="false"${bfListe.length?` aria-controls="bfut" aria-activedescendant="bfu${bfNr}"`:''}></label>${bfListe.length?`<div class="bfut" id="bfut" role="listbox" aria-label="Filters">${bfListe.map((o,i)=>`<button role="option" id="bfu${i}" tabindex="-1" aria-selected="${i===bfNr}" data-do="bfta" data-id="${i}"><span class="el">${esc(bfTekst(o))}</span><span class="m">${nf(A.filter(x=>bfTreff(x,bfSett(o))).length)}</span></button>`).join('')}</div>`:''}</div>`;
}
document.addEventListener('keydown',e=>{if(e.target.id!=='bsok'||e.isComposing)return;
  if(bfListe.length&&(e.key==='ArrowDown'||e.key==='ArrowUp')){e.preventDefault();bfNr=(bfNr+(e.key==='ArrowDown'?1:bfListe.length-1))%bfListe.length;draw()}
  else if(e.key==='Enter'&&bfListe.length){e.preventDefault();bfTa(bfNr)}
  // Uten forslag åpner Enter det første treffet, som et trykk på det.
  else if(e.key==='Enter'&&likt(bsok)&&!e.repeat&&BPAN.o.aapen()){const x=document.querySelector('.bib .bpi [data-spill],.bib [data-fest][data-spill]');if(x){e.preventDefault();if(bpan!==x.dataset.spill)bpApne(x.dataset.spill)}}
  else if(e.key==='Backspace'&&!e.target.value&&bfAntall()){e.preventDefault();bfV={...bfV,[bfMerker().at(-1)[0]]:BFTOM()[bfMerker().at(-1)[0]]};draw();bfTegn()}});
// Når ingenting passer, sier siden hva som er nærmest.
function bfTomt(A){
  const M=bfMerker(),q=bsok.trim(),n=bfV.over&&M.length===1&&!q?[...A].sort((a,b)=>b.min-a.min)[0]:null;
  return tomSide('search',n?`No games over ${fl(bfV.over,'hour')}`:'No games fit',n&&n.min>=1?`${esc(visX(n))} is closest, with ${n.min<600?dur(n.min):heleTimer(n.min)}.`:'Take away a filter to see more.','<button class="bt bk" data-do="bfnull">Show all</button>');
}
// Kommer du fra About, står kategorien eller utvikleren for seg selv over spillene, med veien tilbake.
const bfLinje=()=>bfV.type||bfV.utv?`<div class="bfvei">${bfFra?`<button class="bt" data-do="omtilbake">${ic('arrow-left')}<span class="el">${esc(vis(bfFra))}</span></button>`:''}${bfMerker().filter(([k])=>['type','utv'].includes(k)).map(bfMerke).join('')}</div>`:'',bfMerke=([k,t])=>`<span class="bfk">${esc(t)}<button data-do="bfbort" data-id="${k}" aria-label="Remove ${esc(t)}">${ic('x')}</button></span>`;
/* Vinduet ligger utenfor siden, så skyveren ikke tegnes på nytt mens du drar i den. */
const bfAapen=()=>!!$('bfil');
function bfLukk(tilbake=false){const b=$('bfil');if(!b)return;b.remove();bfMerk();if(tilbake)document.querySelector('[data-do=bfapne]')?.focus({preventScroll:true})}
// Vinduet ligger utenfor siden, så bare knappen må vite om det. Spillene tegnes ikke på nytt.
const bfMerk=()=>document.querySelector('[data-do=bfapne]')?.setAttribute('aria-expanded',bfAapen());
// Er det ikke plass under knappen, står vinduet over den, så det aldri ligger oppå knappen som lukker det.
function bfPlass(){const b=$('bfil'),k=document.querySelector('[data-do=bfapne]')?.getBoundingClientRect();if(!b||!k)return;b.style.left=Math.max(8,Math.min(k.left,innerWidth-b.offsetWidth-8))+'px';const h=b.offsetHeight,u=k.bottom+6,o=k.top-6-h;b.style.top=(u+h>innerHeight-8&&o>=8?o:Math.max(8,Math.min(u,innerHeight-h-8)))+'px'}
const bfOver=()=>bfV.under?`Under ${nf(bfV.under)}`:bfV.over?`Over ${nf(bfV.over)}`:'Any';
const bfTegn=(skyver=true)=>{if(bfAapen())medBuf(()=>bfInnhold(skyver))};
function bfInnhold(skyver){
  const b=$('bfil'),A=synlige(),n=A.filter(x=>bfTreff(x)).length,SK=skjulteSpill().length,R=RANG.map(r=>r[0]).reverse().filter(r=>[...bfRamme.values()].some(x=>x[0]===r)),gb=bfV.gbo?`Over ${nf(bfV.gbo)} GB`:bfV.gbu?`Under ${nf(bfV.gbu)} GB`:'',
    rad=(t,k,L,v)=>`<div><h3>${t}</h3><div class="ss" role="group" aria-label="${t}">${L.map(([i,n])=>`<button data-do="${k}" data-id="${i}" aria-pressed="${v===i}">${n}</button>`).join('')}</div></div>`;
  const G=[['','Any'],['u20','Under 20 GB'],['o50','Over 50 GB']],g=bfV.gbo?'o'+bfV.gbo:bfV.gbu?'u'+bfV.gbu:'';if(gb&&!G.some(x=>x[0]===g))G.push([g,gb]);const fok=document.activeElement?.closest?.('#bfil')&&[document.activeElement.dataset.do,document.activeElement.dataset.id];
  // Med panelet åpent er det ikke plass til knappen for perioden, så da velges den her.
  const TY=bfTyper(),under=`${bpan?rad('Played','btvelg',['','uke','maaned','aar'].map(k=>[k,k?btNavn(k):'Any time']),btid):''}${R.length?rad('Card frame','bframme',[['','Any'],...R.slice(-4).map(r=>[r,r])],bfV.ram):''}${rad('Size','bfgb',G,g)}${rad('Last played','bfikke',[['','Any'],['maaned','Not this month'],['aar','Not this year'],['aldri','Never']],bfV.ikke)}<div><div class="vokv"><h3>Mature</h3><button class="lnk" data-do="vokvelg">Choose games</button></div>${A.some(vokEr)?`<div class="ss" role="group" aria-label="Mature">${[['','Any'],['ja','Only these'],['nei','Without']].map(([i,n])=>`<button data-do="vokfil" data-id="${i}" aria-pressed="${bfV.vok===i}">${n}</button>`).join('')}</div>`:''}</div>${TY.length?`<div><h3>Category</h3><div class="bfty" role="group" aria-label="Category">${TY.map(([t])=>`<button data-do="bftype" data-id="${esc(t)}" aria-pressed="${bfV.type===t}">${esc(t)}</button>`).join('')}</div></div>`:''}${SK?`<button class="lnk bfsk" data-do="bfskjulte">${fl(SK,'hidden game')}</button>`:''}<div class="bfb"><button class="bt" data-do="bfnull">Show all</button><span class="m" role="status">${nf(n)} of ${fl(A.length,'game')}</span></div>`;
  if(!b.firstChild)b.innerHTML=`<div><h3>Hours played<b id="bft"></b></h3><input type="range" id="bfr" min="0" max="${BFTRINN.length-1}" step="1" aria-label="Hours played"></div><div id="bfu"></div>`;
  $('bft').textContent=bfOver();const r=$('bfr');if(skyver)r.value=BFTRINN.reduce((a,t,i)=>Math.abs(t-bfV.over)<Math.abs(BFTRINN[a]-bfV.over)?i:a,0);r.setAttribute('aria-valuetext',bfOver());r.style.setProperty('--p',r.value/(BFTRINN.length-1)*100+'%');$('bfu').innerHTML=under;if(fok?.[0])$('bfu').querySelector(`[data-do="${fok[0]}"][data-id="${fok[1]||''}"]`)?.focus({preventScroll:true});
}
function bfApne(){
  if(bfAapen())return bfLukk(true);const b=document.createElement('div');b.id='bfil';b.setAttribute('role','dialog');b.setAttribute('aria-label','Filter');document.body.append(b);omAlle();bfMerk();bfTegn();bfPlass();$('bfr').focus({preventScroll:true});
}
document.addEventListener('input',e=>{if(e.target.id!=='bfr')return;bfV=bfSett({over:BFTRINN[+e.target.value],under:0});bfHold();bfTegn(false)});
document.addEventListener('pointerdown',e=>{if(bfAapen()&&!e.target.closest?.('#bfil,.bib,#msg,#tip'))bfLukk()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&bfAapen()&&!$('smeny')&&!$('dlg').open&&e.target.id!=='bsok'){e.preventDefault();e.stopImmediatePropagation();bfLukk(true)}},true);
addEventListener('hashchange',()=>{if(page!=='spill'||sideNavn||spillFane()!=='bib')bfLukk()});addEventListener('resize',bfPlass);document.addEventListener('scroll',bfPlass,true);
/* Gruppene. Hyllene er én av dem, og slås på av seg selv med den første hylla. */
let bgrp='';try{const g=localStorage.getItem('altmulig-bibgruppe');if(['hyller','sist','ramme'].includes(g))bgrp=g}catch{}
const bgSett=g=>{bgrp=g;osHusk('bibgruppe',g);draw()},bgNaa=()=>bgrp==='hyller'&&!hyller().length?'':bgrp,BGSORT=[['sist','Last played'],['lenge','Longest ago'],['mest','Most played'],['navn','Name']];
function bgGrupper(S){
  const G=new Map,legg=(k,x)=>G.has(k)?G.get(k).push(x):G.set(k,[x]);
  if(bgrp==='ramme'){for(const[n]of RANG)G.set(n+' cards',[]);for(const x of S){const r=bfRamme.get(x.m)||TOM;legg(r===TOM?'No frame yet':r[0]+' cards',x)}}
  else{const u=mandag(Date.now()),m=key(Date.now()).slice(0,7);for(const k of['Playing now','This week','This month',`Earlier in ${m.slice(0,4)}`,'Before this year','Before MAYA','Never played'])G.set(k,[]);for(const x of S){const k=x.sist?key(x.sist):'';legg(kjorer(x)?'Playing now':!k?x.min>=1?'Before MAYA':'Never played':k>=u?'This week':k.startsWith(m)?'This month':k.startsWith(m.slice(0,4))?`Earlier in ${m.slice(0,4)}`:'Before this year',x)}}
  return[...G].filter(g=>g[1].length);
}
function bgMeny(){
  const r=document.querySelector('[data-do=bgmeny]')?.getBoundingClientRect();if(!r)return;const H=hyller().length;
  meny(['Sort by',...BGSORT.map(([k,t])=>['',t,()=>{bibHusk('bsort',k);draw()},{valgt:bsort===k}]),'Group by',...[['','Nothing'],...(H?[['hyller','Shelves']]:[]),['sist','Last played'],['ramme','Card frame']].map(([k,t])=>['',t,()=>bgSett(k),{valgt:bgNaa()===k}]),null,['hard-drive','Storage',()=>lager()]],r.right-210,r.bottom+6);
}
/* Hyllene. store.hyller=[{id, n: navnet, s: [spillene, uten tegn i navnet]}]. Et spill kan stå på flere. */
const hyller=()=>store.hyller||[],hyPaa=(h,x)=>navnene(x).some(n=>h.s.includes(n)),hyFor=x=>hyller().filter(h=>hyPaa(h,x));
const renskHyller=L=>{const S=new Set;return Array.isArray(L)?L.filter(h=>h&&typeof h==='object'&&typeof h.id==='string'&&/^\w+$/.test(h.id)&&!S.has(h.id)&&S.add(h.id)&&typeof h.n==='string'&&h.n.trim()&&Array.isArray(h.s)).slice(0,60).map(h=>({id:h.id,n:h.n.trim().slice(0,40),s:[...new Set(h.s.filter(n=>typeof n==='string'&&n))],...(typeof h.b==='string'&&h.b?{b:h.b}:{})})):[]};
const hyLagre=(L,t)=>{const gml=store.hyller;store.hyller=L;undone=tilFør({hyller:gml});save();draw();if(t)say(t,true)};
function hyBytt(id,x,paa){
  const h=hyller().find(h=>h.id===id);if(!h||venterPåFil())return;const N=navnene(x),har=hyPaa(h,x);if(har===paa)return paa&&say(`${visX(x)} is already on ${h.n}.`);
  hyLagre(hyller().map(g=>g===h?{...h,s:paa?[...h.s,fastNavn(x)]:h.s.filter(n=>!N.includes(n))}:g),paa?`${visX(x)} is on ${h.n}.`:`${visX(x)} is off ${h.n}.`);
}
// Menyen med hyllene, fra høyreklikk og fra panelet.
const hyMeny=(x,X,Y)=>meny([...hyller().map(h=>['layers',h.n,()=>hyBytt(h.id,finnSpill(x.id)||x,!hyPaa(h,x)),{paa:hyPaa(h,x)}]),...(hyller().length?[null]:[]),['plus','New shelf',()=>hySkjema('',x)]],X,Y);
function hySkjema(id='',med=null){
  const h=hyller().find(h=>h.id===id),A=[...synlige()].sort((a,b)=>h?hyPaa(h,b)-hyPaa(h,a)||BIBSORT.sist(a,b):BIBSORT.sist(a,b));for(const x of A)VIST.set(x.id,x);const paa=x=>h?hyPaa(h,x):!!med&&med.id===x.id;
  $('dlg').innerHTML=`<form id="hyf"><h2>${h?'Edit shelf':'New shelf'}</h2><p class="m">A game can be on more than one</p><input class="in" id="hyn" maxlength="40" placeholder="Name" aria-label="Name" autocomplete="off" value="${esc(h?.n||'')}">${A.length?`<div class="hyg" tabindex="0">${A.map(x=>`<label title="${esc(visX(x))}"><input type="checkbox" value="${esc(x.id)}" ${paa(x)?'checked':''} aria-label="${esc(visX(x))}">${osBilde(x)}<span class="el">${esc(visX(x))}</span></label>`).join('')}</div>`:''}<p class="er" id="hye" role="alert"></p><div class="end">${h?`<button type="button" class="bt hysl" data-do="hyslett" data-id="${h.id}">Delete shelf</button>`:''}<button type="button" class="bt" data-do="close">Cancel</button><button class="bt bk" id="hyk">${h?'Save':'Make the shelf'}</button></div></form>`;
  settBilder();const klar=()=>$('hyk').disabled=!$('hyn').value.trim();klar();$('hyn').oninput=()=>{$('hye').textContent='';klar()};
  $('hyf').onsubmit=e=>{e.preventDefault();const n=$('hyn').value.trim().replace(/\s+/g,' ');if(!n||venterPåFil())return;if(hyller().some(g=>g.id!==id&&g.n.toLowerCase()===n.toLowerCase())){$('hye').textContent='You already have a shelf with that name.';return}
    const V=[...$('hyf').querySelectorAll('.hyg :checked')].map(i=>A.find(x=>x.id===i.value)),alle=new Set(A.flatMap(navnene)),g={...h,id:h?.id||uid(),n,s:[...(h?h.s.filter(k=>!alle.has(k)):[]),...V.map(fastNavn)]};$('dlg').close();
    hyLagre(h?hyller().map(y=>y.id===h.id?g:y):[...hyller(),g],h?`${n} is saved.`:`${n} is on your Library page.`)};
  $('dlg').showModal();$('hyn').focus();
}
const hyRad=(h,L,rute)=>{const t=add(L.map(x=>x.min));return`<section class="bhy${L.length<3&&bform!=='liste'?' smal':''}" data-hylle="${h.id}" aria-label="${esc(h.n)}"${L.length<3&&bform!=='liste'?` style="--k:${Math.max(1,L.length)}"`:''}><h3 class="bgr"><button class="bdf" data-do="bdfold" data-id="hylle:${h.id}" aria-expanded="${!bdLukket('hylle:'+h.id)}" aria-label="${esc(h.n)}">${ic('chevron-right')}</button><a class="til el" href="${hsAdr(h)}">${esc(h.n)}</a><span class="m">${fl(L.length,'game')}${t>=60?`, ${heleTimer(t)}`:''}</span><button class="bt ikon" data-do="hyendre" data-id="${h.id}" aria-label="Edit ${esc(h.n)}" title="Edit shelf">${ic('pencil')}</button></h3>${bdLukket('hylle:'+h.id)?'':L.length?rute(L):`<p class="m hyt">Drag a game here</p>`}</section>`};
const BFDO={bfapne:bfApne,bfnull:bfNull,bfta:i=>bfTa(+i),bftype:t=>{bfV=bfSett({type:bfV.type===t?'':t});bfHold();bfTegn()},bfbort:k=>{bfV={...bfV,[k]:BFTOM()[k]};if(!bfV.type&&!bfV.utv)bfFra='';bfHold();$('bsok')?.focus({preventScroll:true});bfTegn()},bframme:k=>{bfV=bfSett({ram:k});bfHold();bfTegn()},bfikke:k=>{if(k&&btid){btid='';osHusk('bibtid','')}bfV=bfSett({ikke:k});bfHold();bfTegn()},
  bfgb:k=>{bfV=bfSett({gbo:k[0]==='o'?+k.slice(1):0,gbu:k[0]==='u'?+k.slice(1):0});bfHold();bfTegn()},bfskjulte:()=>{bfV=BFTOM();bsok='';bibHusk('bvalg','skjult');bfLukk();draw()},bgmeny:bgMeny,hyny:()=>hySkjema(),hyendre:id=>hySkjema(id),
  hyslett:id=>{const h=hyller().find(h=>h.id===id);$('dlg').close();if(h&&!venterPåFil())hyLagre(hyller().filter(g=>g!==h),`${h.n} is gone. The games are still here.`)}};
