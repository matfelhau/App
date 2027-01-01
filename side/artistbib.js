/* Music, Artists: artistene som et bibliotek, med store bilder, søk, sjanger og panelet ved siden av. Valgt av Mathias 28.12.2026. Settes inn foran start.js av build.py. */
// Skallet, pilene og tastene til panelet ligger i sidepanel.js, og bildene kommer fra artbilde.js.
const ABSORT={mest:'Most heard',sist:'Last heard',navn:'A to Z',nye:'Newest'},ABMER=48;
let abPan='',abRekke=[],abQ='',abSj='',abSort='mest',abForm='kort',abVis=ABMER,abSe=null,abAlle=[];
try{const s=localStorage.getItem('altmulig-artistsort'),f=localStorage.getItem('altmulig-artistform');if(Object.hasOwn(ABSORT,s||''))abSort=s;if(f==='liste')abForm=f}catch{}
// Fanen har sin egen periode, og den er All til du velger noe annet. Ellers ville biblioteket vært nesten tomt den første i hver måned.
let abFor=false,abPerL=['alt',0];const abPeriode=()=>{const a=muFane==='muart';if(a!==abFor){abFor=a;[msPer,msBak,abPerL]=[...abPerL,[msPer,msBak]]}};
// Første og siste gang for hver artist, av alt du har hørt.
const abDager=()=>msRegn('dager',msAlle(),()=>new Map,(M,P)=>{for(const x of P){const r=M.get(x.ar);M.set(x.ar,r?[Math.min(r[0],x.s),Math.max(r[1],x.s)]:[x.s,x.s])}return M},msKopi);
// Sjangrene til artistene, den vanligste først: [[sjangeren, antall artister]]. Alle sjangrene en artist har, teller.
const abSjangre=A=>{const M=new Map;for(const x of A)for(const g of new Set(sjFor(x.k)))M.set(g,(M.get(g)||0)+1);return[...M].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0],'en'))};
// Søket deler i ord og tåler aksenter, som søket øverst.
const ABORD=new Map,abOrd=n=>{let r=ABORD.get(n);if(!r)ABORD.set(n,r=sosTekst(n));return r};
const abUtvalg=A=>{
  const q=abQ.trim().toLowerCase(),ord=sosOrd(q),D=abDager(),L=A.filter(x=>(!abSj||sjFor(x.k).includes(abSj))&&(!q||x.n.toLowerCase().includes(q)||x.k.includes(q)||ord(abOrd(x.n)))),n=(a,b)=>a.n.localeCompare(b.n,'en'),t=(i)=>(a,b)=>{return(D.get(b.k)?.[i]||0)-(D.get(a.k)?.[i]||0)||n(a,b)};
  return abSort==='navn'?L.sort(n):abSort==='sist'?L.sort(t(1)):abSort==='nye'?L.sort(t(0)):L;
};
const sjKnapp=(g,c='')=>`<button class="absj ${c}" data-do="absj" data-id="${esc(g)}" title="See the artists">${esc(sjNavn(g))}</button>`;
/* ---------- Å spille ---------- */
// Sangene du har hørt av artisten, de mest spilte først, som under Songs på siden til artisten.
const abNaa=k=>!!MUS?.k[1]&&sjNokkel(lyRen(MUS.a))===k,abSanger=k=>msSum(msAlle().filter(x=>x.ar===k)).S.filter(s=>s.t&&s.a);
const abPaaVei=k=>['finner','aapnet'].includes(LSTS.s)&&sjNokkel(LSTS.a||'')===k;
const abSpill=(x,stor)=>{
  const naa=abNaa(x.k),gaar=naa&&MUS.s==='spiller',ik=abPaaVei(x.k)?aySpinn:ic(gaar?'pause':'play'),t=gaar?'Pause':'Play';if(!naa&&(!lstKan()||!x.c))return'';
  const g=naa?'data-do="muspause"':`data-do="abspill" data-id="${esc(x.k)}"`;return stor?`<button class="bt ${stor==='topp'?'bk mutpl':'spb'}" ${g} aria-label="${t} ${esc(x.n)}">${ik}${t}</button>`:`<button class="abp${gaar?' gaar':''}" ${g} aria-label="${t} ${esc(x.n)}" title="${t}">${ik}</button>`;
};
/* ---------- Kortene og listen ---------- */
const abKort=x=>{const g=sjFor(x.k)[0];return`<div class="abk${abPan===x.k?' valgt':''}" data-sipd="${esc(x.k)}"><button class="abb" data-abap="${esc(x.k)}" aria-label="Show details for ${esc(x.n)}" aria-expanded="${abPan===x.k}">${artBolge(x.k,'abi')}</button><div class="abn"><div><a href="${artAdr(x.n)}">${esc(x.n)}</a><span class="m">${msTid(x.m)}${g?', '+esc(sjNavn(g)):''}</span></div>${abSpill(x)}</div></div>`};
const abRad=(x,M,Q,f)=>`<li class="bred${abPan===x.k?' valgt':''}" data-sipd="${esc(x.k)}"><em>${x.nr+1}</em><button class="spcv" data-abap="${esc(x.k)}" aria-label="Show details for ${esc(x.n)}" title="Show details" aria-expanded="${abPan===x.k}">${artBolge(x.k)}<i>${ic('panel-right')}</i></button><div>${artLenke(x.n,`<b>${esc(x.n)}</b>`)}<small>${esc(sjNavn(sjFor(x.k)[0]||''))||fl(x.S.size,'song')}</small></div><span class="bar" style="--f:${artFarge(x.k)}"><i style="width:${(x.m/M*100).toFixed(1)}%"></i></span><span>${msTid(x.m)}</span><span class="m">${fl(x.c,'play')}</span>${Q?`<span class="mqf">${f(x.k,x.nr)}</span>`:''}</li>`;
let abTegnRad=abKort;
function msArtister(p,P,F){
  const T=msSum(P),Q=F&&{...msSum(msInni(F)),a:F.a},f=artFlytt(Q),M=T.A[0]?.m||1;T.A.forEach((x,i)=>x.nr=i);
  const L=abAlle=abUtvalg(T.A.slice()),liste=abForm==='liste',V=L.slice(0,abVis),noe=abSj||abQ.trim();abRekke=L.map(x=>x.k);abTegnRad=liste?x=>abRad(x,M,Q,f):abKort;sangListe=sangMusNk();
  const pan=!!abPan&&msForst(msAlle()).has(abPan);if(!pan)abPan='';
  const sj=abSj?`<span class="abgr"><button class="bt" data-do="abmeny" aria-haspopup="menu" title="${esc(sjNavn(abSj))}"><span class="el">${esc(sjNavn(abSj))}</span></button><button class="bt ikon" data-do="absjut" aria-label="Show all genres" title="Show all genres">${ic('x')}</button></span>`:T.A.some(x=>sjFor(x.k).length)?`<button class="bt absk" data-do="abmeny" aria-haspopup="menu"${pan?' aria-label="Genre" title="Genre"':''}>${pan?ic('sliders'):'All genres'+ic('chevron-down')}</button>`:'';
  const ctl=`<div class="ctl"><label class="sfl">${ic('search')}<input class="in" id="absok" type="search" value="${esc(abQ)}" placeholder="Find an artist" aria-label="Find an artist" autocomplete="off" spellcheck="false" maxlength="60"></label>${sj}<button class="bt absk" data-do="absorter" aria-haspopup="menu">${ABSORT[abSort]}${ic('chevron-down')}</button><div class="ss ikk" role="group" aria-label="Layout">${[['kort','layout-grid','Grid'],['liste','list','List']].map(([k,i,n])=>`<button data-do="abform" data-id="${k}" aria-pressed="${abForm===k}" aria-label="${n}" title="${n}">${ic(i)}</button>`).join('')}</div></div>`;
  const andre=!L.length&&msPer!=='alt'&&abQ.trim()&&abUtvalg(msSum(msAlle()).A.slice()).length,inn=andre?tomSide('search','Not in this period',`${fl(andre,'artist')} in all time`,'<button class="bt bk" data-do="abalt">Show all time</button>'):!L.length?tomSide('search','No artists fit','Take away a filter to see more.','<button class="bt bk" data-do="abnull">Show all</button>'):(liste?`<ol class="mql abl">${V.map(abTegnRad).join('')}</ol>`:`<div class="abg">${V.map(abKort).join('')}</div>`)+(L.length>V.length?'<i id="abmere"></i>':'');
  const s=`<section class="abv">${hdr(abSj?esc(sjNavn(abSj)):'Your artists',noe?`${nf(L.length)} of ${fl(T.A.length,'artist')}`:fl(T.A.length,'artist'),ctl)}${inn}</section>`;queueMicrotask(abEtter);return pan?abPanel(s):s;
}
// Resten av artistene settes inn når du ruller, uten at siden tegnes på nytt.
function abLegg(){
  const e=$('abmere');if(!e||!abHer())return;const m=document.createElement('template'),N=abAlle.slice(abVis,abVis+ABMER);abVis+=ABMER;m.innerHTML=N.map(abTegnRad).join('');document.querySelector('.abv :is(.abg,.abl)').append(m.content);settArtister();if(abVis>=abAlle.length)e.remove();else{abSe?.unobserve(e);abSe?.observe(e)}
}
function abEtter(){abSe?.disconnect();abSe=null;const e=$('abmere');if(!e)return;const r=faRuller();abSe=new IntersectionObserver(E=>{if(E.some(x=>x.isIntersecting))abLegg()},{root:r===document.scrollingElement?null:r,rootMargin:'900px 0px'});abSe.observe(e)}
/* ---------- Panelet ---------- */
// Tallene gjelder alt du har hørt, som på siden til artisten.
function abPanel(liste){
  const T=msSum(msAlle().filter(x=>x.ar===abPan)),x=T.A[0],g=sjFor(abPan);
  return ABPAN.skall(liste,{id:abPan,navn:x.n,tilbake:'Artists',hva:'artist',attr:'data-artistpan',bilde:artBolge(abPan,'abst'),under:'',innhold:`${g.length?`<div class="arg">${g.map(q=>sjKnapp(q)).join('')}</div>`:''}<div class="bpk">${abSpill({...x,k:abPan},true)}<a class="bt" href="${artAdr(x.n)}">Open</a></div><div class="bpt"><div><b data-siltall="alle|${x.m/60}|tid">${msTid(x.m)}</b><span class="m">in all</span></div><div><b data-siltall="plays|${x.c}">${nf(x.c)}</b><span class="m">${x.c===1?'play':'plays'}</span></div></div>${T.S.length?`<div class="abs"><h3>Your top songs</h3>${msListe(T.S.slice(0,5).map((s,i)=>`<li>${lstNr(s,i+1)}<div>${sangL(s,true)}</div><span class="m mqgn">${fl(s.c,'time')}</span></li>`))}</div>`:''}`});
}
const abHer=()=>page==='musikk'&&muFane==='muart'&&!muAdr().a&&!lstHer(),abVelger=id=>`.abv [data-abap="${CSS.escape(id)}"]`;
const ABPAN=sipLag({valgt:()=>abPan,sett:id=>{abPan=id},rekke:()=>abRekke,aapen:abHer,rad:id=>`.abv [data-sipd="${CSS.escape(id)}"]`,fokus:abVelger,deler:'.abv [data-sipd]',sperret:e=>e.key==='Escape'&&e.target.id==='absok'&&abQ,
  trykk:{rad:'.abv [data-abap]',id:s=>s.dataset.abap,unntatt:()=>false,dobbel:id=>{location.hash=artAdr(artNavnet(id)).slice(1)}}});
/* ---------- Søk, sjanger og sortering ---------- */
const abNytt=()=>{abVis=ABMER;bfHold()};
// Et trykk på en sjanger, uansett hvor: biblioteket med den valgt, fra alt du har hørt. Tilbake går dit du var (huskFane i ramme.js).
function abSjanger(g){muFane='muart';abPeriode();msPer='alt';msBak=0;abSj=g;abQ='';abPan='';abVis=ABMER;abRull=0;if(location.hash==='#musikk'){draw();faRuller().scrollTo({top:0,behavior:'instant'})}else location.hash='musikk'}
// Kommer du tilbake fra en artist, står du der du var i biblioteket, og fra en spilleliste der du var blant listene.
let abRull=0;addEventListener('hashchange',e=>{const fra=new URL(e.oldURL||location.href).hash,listene=()=>!!document.querySelector('.lstg');if(fra==='#musikk'&&(document.querySelector('.abv')||listene())){abRull=faRuller().scrollTop;return}const r=abRull;abRull=0;if(r&&location.hash==='#musikk'&&fra.startsWith('#musikk/'))setTimeout(()=>{if(abHer()||listene())faRuller().scrollTo({top:r,behavior:'instant'})});else if(fra.startsWith('#musikk/')&&location.hash.startsWith('#musikk/'))abRull=r});
const abFaneNk=()=>muFane==='muart'&&abSj?'muart~'+abSj:muFane;
document.addEventListener('input',e=>{if(e.target.id!=='absok'||e.isComposing)return;abQ=e.target.value;abNytt()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&e.target.id==='absok'&&abQ){e.preventDefault();abQ='';abNytt()}});
const abUnder=()=>{const r=trykket.getBoundingClientRect();return[r.left,r.bottom+6]};
const ABDO={absj:abSjanger,absjut:()=>{abSj='';abNytt();document.querySelector('[data-do=abmeny]')?.focus({preventScroll:true})},abnull:()=>{abSj=abQ='';abNytt();$('absok')?.focus({preventScroll:true})},abalt:()=>{msPer='alt';msBak=0;abNytt();$('absok')?.focus({preventScroll:true})},abform:k=>{abForm=k;osHusk('artistform',k);abNytt()},
  absorter:()=>meny(Object.entries(ABSORT).map(([k,t])=>['',t,()=>{abSort=k;osHusk('artistsort',k);abNytt()},{valgt:abSort===k}]),...abUnder()),
  abmeny:()=>{const velg=g=>()=>{abSj=g;abNytt()};menySok(abSjangre(msSum(msInni(msPeriode())).A).map(([g,n])=>['',sjNavn(g),velg(g),{h:nf(n),valgt:abSj===g}]),abSj?[['','All genres',velg('')]]:[],...abUnder(),'genres')},
  abspill:k=>{const L=abSanger(k);if(L.length)lstSpill(L.map(lstRad),0,'',true)}};
