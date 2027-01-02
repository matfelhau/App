/* Frames: kortene du følger mot neste ramme, hvert med sin dato. Høyst tre om gangen. Settes inn foran start.js av build.py. */
// store.jakt={n: spill, r: rammen, til: 'ÅÅÅÅ-MM-DD', fri: [uker]} eller null er det første du følger, og store.jaktmer=[det samme] er de neste. Før kunne du bare følge ett.
const jHvor=n=>aarets().find(x=>x.n===n),jDag=k=>fmt(from(k),Math.abs(until(k))<300?{day:'numeric',month:'long'}:{day:'numeric',month:'long',year:'numeric'});
const JMAKS=3,jGyldig=j=>j&&typeof j==='object'&&typeof j.n==='string'&&RANG.some(r=>r[0]===j.r)&&dekDato(j.til)&&!!jHvor(j.n);
// std: datoen satte MAYA selv. Nådde du ikke rammen før nyttår, følger den kortet for det nye året. Den nye rammen og datoen lagres én gang (jAarSjekk), ellers flytter de seg hver dag.
const jNyttAar=j=>{if(!j.std||j.til.slice(0,4)>=iAar())return j;const g=jSerie(j.n,j.til),r=RANG.find(r=>r[0]===j.r);if(g&&Math.round(g.m)>=r[1]*60)return j;const til=jStd(),ny=jRamme(j.n,til);return ny?{n:j.n,r:ny[0],til,std:true}:j};
const jValg=()=>[store.jakt,...(Array.isArray(store.jaktmer)?store.jaktmer:[])].filter(jGyldig).filter((j,i,L)=>L.findIndex(q=>q.n===j.n)===i),jSynlig=j=>!store.kskjul?.includes(j.n),jakter=()=>jValg().filter(jSynlig).slice(0,JMAKS),jakten=()=>jakter()[0]||null,jFolger=n=>jakter().find(j=>j.n===n)||null;
function jAarSjekk(){
  if(demo||!loaded)return;const ny=j=>jGyldig(j)?jNyttAar(j):j,a=ny(store.jakt),M=store.jaktmer,b=Array.isArray(M)?M.map(ny):M;
  if(a!==store.jakt){store.jakt=a;dirty=true}if(Array.isArray(M)&&b.some((j,i)=>j!==M[i])){store.jaktmer=b;dirty=true}
}
// Et kort som er skjult under Cards, vises ikke her heller. Valget blir liggende bakerst til kortet vises igjen.
function jLagre(L){L=[...L,...jValg().filter(j=>!jSynlig(j))];const a=store.jakt,b=store.jaktmer;store.jakt=L[0]||null;store.jaktmer=L.length>1?L.slice(1):undefined;undone=tilFør({jakt:a,jaktmer:b});if(loaded)save()}
// Kortet jakten gjelder, er det for året datoen er i. Er det neste år, begynner det på null, og dagene telles fra 1. januar.
const jSerie=(n,k)=>{const x=jHvor(n),y=k.slice(0,4);if(!x||y===iAar())return x;const s=y<iAar()&&samling(y).find(q=>q.n===n);return{...x,...(s||{m:0,run:0,best:0,long:0,dg:0,ok:0,os:0}),serie:y}},jStart=k=>k.slice(0,4)>iAar()?until(k.slice(0,4)+'-01-01')-1:0;
// Snittet per uke de siste fire ukene, eller null når MAYA har målt i mindre enn to uker.
const jFart=n=>{const d=Math.min(28,age()+1);if(d<14)return null;let s=0;for(let k=0;k<d;k++){const a=store.days[key(dayAt(k))]?.a;if(a&&has(a,n))s+=a[n]}return s/d*7};
// Ukene du er borte, som mandager. De teller ikke når resten fordeles.
const jFri=j=>Array.isArray(j?.fri)?j.fri.filter(u=>dekDato(u)&&mandag(+from(u))===u):[];
const jDager=(til,fri=[],s=jStart(til))=>until(til)-s-add(fri.map(u=>Math.max(0,Math.min(until(til),until(u)+6)-Math.max(1+s,until(u))+1)));
const jTrengs=(igjen,til,fri)=>igjen/Math.max(1,jDager(til,fri)/7); // den siste uka gjelder alt som er igjen
// Dagen du er framme med n dager til å spille, når de frie ukene hoppes over.
function jFramme(n,fri,d=0){
  // Uten uker du tar fri, er svaret n dager fram. Overview spør for hvert spill i hver tegning, ofte flere tusen dager fram.
  if(!fri.length)return key(dayAt(-(n>0&&d<36500?Math.min(36500,d+Math.ceil(n)):d)));
  while(n>0&&d<36500){d++;if(!fri.includes(mandag(+dayAt(-d))))n--}return key(dayAt(-d))}
function jTall(j){
  const x=jSerie(j.n,j.til),start=jStart(j.til),r=RANG.find(r=>r[0]===j.r),igjen=Math.max(0,r[1]*60-Math.round(x.m)),dager=until(j.til),trengs=Math.ceil(jTrengs(igjen,j.til,jFri(j))),fart=jFart(j.n);
  return{x,r,start,igjen,dager,trengs,fart,nådd:!igjen,over:igjen>0&&dager<0,kort:dager-start<7,rute:fart!==null&&(dager-start<7?fart/7*Math.max(1,dager-start)>=igjen:Math.round(fart)>=trengs),framme:fart>=1?jFramme(Math.ceil(igjen/fart*7),jFri(j),start):''};
}
const jMerke=t=>t.nådd?tag('Done','gr'):t.over?tag('Time’s up','or'):t.fart===null?'':t.rute?tag('On track','gr'):tag('Behind','or');
const jTittel=t=>t.nådd?`${esc(vis(t.x.n))} is ${t.r[0].toLowerCase()}`:t.over?`You were ${dur(t.igjen)} short`:t.kort?`${dur(t.igjen)} to go`:t.fart===null||!t.rute&&t.fart<1?`You need ${jOm(t.trengs)} a week`:t.rute?`${jStor(jOm(t.trengs))} a week is enough`:`${dur(Math.max(1,t.trengs-Math.round(t.fart)))} more a week`;
const jNytt=k=>`The ${k.slice(0,4)} card starts at zero on 1 January.`;
const jTekst=t=>(t.start&&!t.nådd?jNytt(t.x.serie)+' ':'')+jTekst0(t),jTekst0=t=>t.nådd?'You made it.':t.over?'Keep going or pick another date.':t.fart===null?'MAYA needs two weeks of numbers to say if you are on track.':t.fart<1?'You haven’t played it in the last four weeks.':`You play it for ${dur(t.fart)} a week now. At that pace you get there around ${jDag(t.framme)}.`;
function jUker(n,trengs){ // timene per uke, de tolv siste, mandag til søndag
  const denne=mandag(Date.now()),først=mandag(+dayAt(Math.max(0,age()))),U=Array.from({length:12},(_,i)=>pluss(denne,7*(i-11))).filter(u=>u>=først).map(u=>({u,m:minutter(n,u,7)})),H=130,T=Math.max(60,trengs,...U.map(x=>x.m));
  return hdr('Hours per week',trengs?'The line is what you need':'The last 12 weeks')+`<div class="juw" style="--n:${U.length}"><div class="juk" style="height:${H}px">${trengs?`<s style="bottom:${trengs/T*100}%"></s>`:''}${U.map(x=>`<i class="${trengs&&x.m>=trengs?'nok':''}" style="height:${Math.max(3,x.m/T*100)}%" tabindex="0" role="img" data-tip="${esc(x.u===denne?'This week':`Week of ${jDag(x.u)}`)}\t${dur(x.m)}" aria-label="${esc(jDag(x.u))}, ${dur(x.m)}"></i>`).join('')}</div><div class="jua m"><span>${U.length>1?jDag(U[0].u):''}</span><span>This week</span></div></div>`;
}
let jApen='';
// Datoen et nytt kort får: åtte uker fram, men aldri forbi nyttår, for da begynner kortet på null.
const jStd=()=>[key(dayAt(-56)),iAar()+'-12-31'].sort()[0];
const jOm=m=>m<60?dur(m):`about ${nf(Math.ceil(m/60))} h`,jStor=t=>t[0].toUpperCase()+t.slice(1);
const jRamme=(n,til)=>{const x=jSerie(n,til);return x&&over(x.m)};
const jSerieTekst=t=>t.x.serie&&t.x.serie!==iAar()?` on the ${t.x.serie} card`:'';
function jRad(j){
  const t=jTall(j),n=esc(j.n),x={...t.x,m:t.r[1]*60},navn=esc(visX(j)),dato=`<button class="lnk" data-do="jdato" data-id="${n}" title="Change the date">${jDag(j.til)}</button>`,før=[...RANG].reverse().filter(r=>r[1]<t.r[1]).at(-1)?.[1]||0;
  return`<div class="kzf${t.nådd?' klar':''}" data-folger="${n}"><button class="kzfa" data-do="japne" data-id="${n}" aria-expanded="${jApen===j.n}" aria-label="${navn}, more about ${t.r[0].toLowerCase()}"></button>${kort(x,false,'folg:'+t.r[0]+':')}<div><b class="el" title="${navn}">${navn}</b>
    <span class="kzb" style="--w:${Math.max(0,Math.min(100,(t.x.m/60-før)/(t.r[1]-før)*100)).toFixed(1)}%;--q:linear-gradient(90deg,${t.r[3].slice(0,2)});--p:${krFarge(t.r)}"><u></u><i></i></span>
    <span class="kzg">${t.nådd?`${t.r[0]} reached${jSerieTekst(t)}`:`<b>${dur(t.igjen)}</b> to ${t.r[0]}${jSerieTekst(t)}`}</span><span class="kzg">${t.nådd?'Well played':t.over?`The date was ${dato}`:t.kort?`${t.dager?fl(t.dager,'day')+' left':'That is today'}, ${dato}`:`${jStor(jOm(t.trengs))} a week, by ${dato}`}</span></div>
    <button class="lx" data-do="jfolg" data-id="${n}" aria-label="Stop following ${navn}" title="Stop following">${ic('x')}</button></div>`;
}
// Mer om det du følger: farten, uka, ukene du er borte, og timene de siste ukene.
const jMer=j=>{const t=jTall(j);return`<section class="jak"><div><div class="t"><h2>${jTittel(t)}</h2>${jMerke(t)}</div><p class="m">${jTekst(t)}</p>${jUka(j,t)}${jUkene(j,t)}</div><div>${jUker(j.n,t.nådd||t.over?0:t.trengs)}</div></section>`};
function jaktside(){
  jAarSjekk();
  const L=jakter(),H=kortSynlig(aarets()).filter(x=>x.alt>=1||jFolger(x.n)),N=H.filter(x=>x.m>=1||jFolger(x.n)),A=N.length>5?N:[...N,...H.filter(x=>!N.includes(x)).sort((a,b)=>b.alt-a.alt).slice(0,12-N.length)],aapen=L.find(j=>j.n===jApen);
  if(!A.length)return`<section>${tomSide('layers','No cards yet','Play a game, and its card shows up here.')}</section>`;
  return`${L.length?`<section class="kzo">${L.map(jRad).join('')}</section>`:''}${aapen?jMer(aapen):''}<section class="kzl"><span class="m">Press a card to follow it</span>${krValg('alle')}</section>
  <section><div class="kg ks kzk">${krSorter(A,'alle').map(x=>{const f=!!jFolger(x.n),o=over(x.m);return`<button data-do="jfolg" data-id="${esc(x.n)}" aria-pressed="${f}"${o||f?'':' disabled'} aria-label="${esc(visX(x))}, ${o?`${kvIgjen(x)} to ${o[0].toLowerCase()}`:'every frame'}">${kort({...x,serie:iAar()},false,'jakt:',`<span class="kzn1">${ic('pin')}</span>`)}${krStrek(x)}${krIgjen(x)}</button>`}).join('')}</div></section>`;
}
// Trykk på et kort følger det, og et trykk til slutter. Det nye kortet flyr opp til plassen sin.
function jFolg(n){
  const L=jakter(),j=L.find(q=>q.n===n);if(j){if(jApen===n)jApen='';jLagre(L.filter(q=>q!==j));draw();return say(`You no longer follow ${vis(n)}.`,true)}
  if(L.length>=JMAKS)return say(`You can follow ${JMAKS} cards at a time. Press one of them to stop following it.`);
  const til=jStd(),r=jRamme(n,til);if(!r)return say(`${vis(n)} already has every frame.`);
  const c=trykket?.closest?.('.kzk [data-do=jfolg]')?.querySelector('canvas'),fra=c?.getBoundingClientRect(),y=$('main').scrollTop,h=document.querySelector('.kzo')?.offsetHeight||0;jLagre([...L,{n,r:r[0],til,std:true}]);
  if(page!=='jakten')return draw(),say(`You follow ${vis(n)} to ${r[0].toLowerCase()}. It is under Frames.`,true);kfVis='hunt';draw();
  const e=document.querySelector(`[data-folger="${CSS.escape(n)}"] .kort`),ny=(document.querySelector('.kzo')?.offsetHeight||0)-h;if(y&&ny)$('main').scrollTop=y+ny;
  if(e&&fra&&!glRolig()){const q=e.getBoundingClientRect();if(q.bottom>0)e.animate([{transform:`translate(${fra.left-q.left}px,${fra.top-q.top}px) scale(${fra.width/q.width})`,transformOrigin:'0 0',zIndex:9},{transform:'none',transformOrigin:'0 0',zIndex:9}],{duration:420,easing:GLSTOR})}
}
// Dra til datoen, og se hva den krever før du bestemmer deg.
function jVelg(n){
  const x=jHvor(n),navn=x&&visX(x),L=jakter(),j=L.find(q=>q.n===n);if(!x)return;const R=k=>over(jSerie(n,k).m),mangler=k=>R(k)[1]*60-Math.round(jSerie(n,k).m),min=!!j,nå=min&&until(j.til)>0?until(j.til):0,fri=min?jFri(j):[],maks=Math.max(182,nå+28),dag=v=>key(dayAt(-v)),
    vis=()=>{const v=+$('jegen').value,k=dag(v),r=R(k),igjen=r&&mangler(k);$('dlg').querySelector('h2').textContent=r?`${navn} in ${r[0].toLowerCase()}`:`${navn} is already ${RANG[0][0].toLowerCase()}`;$('jtil').textContent=r?`${dur(igjen)} to go. ${jStart(k)?jNytt(k):'Drag to the date you want.'}`:'Pick a date next year for its new card.';$('dlg').querySelector('.bk').disabled=!r;if(!r){$('jnaa').innerHTML=`<b>${jDag(k)}</b><b></b>`;return}$('jnaa').innerHTML=`<b>${jDag(k)}</b><b>${v-jStart(k)<7?`${dur(igjen)} in all`:`${dur(Math.ceil(jTrengs(igjen,k,fri)))} a week`}</b>`;$('jegen').setAttribute('aria-valuetext',$('jnaa').textContent);$('jegen').style.setProperty('--p',(v-1)/(maks-1)*100+'%')};
  skjema(esc(navn),`<p class="m" id="jtil"></p><div class="jdr"><div id="jnaa" class="n2"></div><input id="jegen" class="skyv" type="range" min="1" max="${maks}" value="${nå||Math.max(1,until(jStd()))}" aria-label="Date"><div class="n2 m"><span>${jDag(dag(1))}</span><span>${jDag(dag(maks))}</span></div></div>`,'Save',()=>{
    const til=dag(+$('jegen').value),r=R(til);if(!r)return;const N={n,r:r[0],til,...(fri.length?{fri:fri.filter(u=>u<=til)}:{})};jLagre(j?L.map(q=>q===j?N:q):[...L,N].slice(0,JMAKS));$('dlg').close();if(page==='jakten')draw();else location.hash='jakten'});
  $('jegen').oninput=vis;vis();
}
// Ukene fram til datoen. Trykk på en uke du er borte.
function jUkene(j,t){
  if(t.nådd||t.over||t.dager<7)return'';const F=jFri(j),U=[];for(let u=pluss(mandag(Date.now()),7);u<=j.til&&U.length<28;u=pluss(u,7))U.push(u);while(U.length&&until(U[0])+6<=t.start)U.shift();if(!U.length)return'';
  return`<div class="jfr" role="group" aria-label="Weeks off"><p class="m">Away for a week? Press it, and the rest is worked out again.</p><div>${U.map(u=>{const f=F.includes(u);return`<button data-do="jfri" data-id="${esc(j.n)}|${u}" aria-pressed="${f}" aria-label="Week of ${jDag(u)}, ${f?'off':dur(t.trengs)}"><b>${fmt(from(u),SH)}</b>${f?'Off':t.trengs<60?t.trengs+' min':nf(t.trengs/60,1)+' h'}</button>`}).join('')}</div></div>`;
}
// Det du mangler denne uka, regnet fra det som var igjen på mandag.
function jUka(j,t){
  if(t.nådd||t.over)return'';if(t.start)return'';const å=j.til.slice(0,4)+'-01-01',man=mandag(Date.now()),u=man<å?å:man,m=minutter(j.n,u,7),maal=Math.min(t.igjen+m,Math.ceil((t.igjen+m)/Math.max(1,(jDager(j.til,jFri(j))+-until(u))/7)));if(maal<1)return'';
  return`<div class="juka"><b>This week</b>${bar(m/maal*100)}<span class="m">${m>=maal?`${dur(m)}, done`:`${dur(m)} of ${dur(maal)}`}</span></div>`;
}
function jTaFri(id){
  const i=id.lastIndexOf('|'),u=id.slice(i+1),L=jakter(),j=L.find(q=>q.n===id.slice(0,i));if(!j)return;const F=jFri(j),fri=F.includes(u)?F.filter(x=>x!==u):[...F,u].sort();if(jDager(j.til,fri)<1)return say('Keep at least one day to play.');jLagre(L.map(q=>q===j?{...j,fri}:q));draw();say(`The week of ${jDag(u)} is ${fri.includes(u)?'off':'back in'}.`,true);
}
const JDO={jfri:jTaFri,jdato:jVelg,jfolg:jFolg,japne:n=>{jApen=jApen===n?'':n;draw()}};
