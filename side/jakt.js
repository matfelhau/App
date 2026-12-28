/* Cards: jakten på neste ramme. Ett kort og én dato om gangen. Settes inn foran start.js av build.py. */
// store.jakt={n: spill, r: rammen det jaktes på, til: 'ÅÅÅÅ-MM-DD'} eller null
const jHvor=n=>aarets().find(x=>x.n===n),jDag=k=>fmt(from(k),Math.abs(until(k))<300?{day:'numeric',month:'long'}:{day:'numeric',month:'long',year:'numeric'});
const jakten=()=>{const j=store.jakt;return j&&typeof j==='object'&&typeof j.n==='string'&&RANG.some(r=>r[0]===j.r)&&/^\d{4}-\d\d-\d\d$/.test(j.til)&&jHvor(j.n)?j:null};
// Kortet jakten gjelder, er det for året datoen er i. Er det neste år, begynner det på null, og dagene telles fra 1. januar.
const jSerie=(n,k)=>{const x=jHvor(n),y=k.slice(0,4);if(!x||y===iAar())return x;const s=y<iAar()&&samling(y).find(q=>q.n===n);return{...x,...(s||{m:0,run:0,best:0,long:0,dg:0,ok:0,os:0}),serie:y}},jStart=k=>k.slice(0,4)>iAar()?until(k.slice(0,4)+'-01-01')-1:0;
// Snittet per uke de siste fire ukene, eller null når MAYA har målt i mindre enn to uker.
const jFart=n=>{const d=Math.min(28,age()+1);if(d<14)return null;let s=0;for(let k=0;k<d;k++){const a=store.days[key(dayAt(k))]?.a;if(a&&has(a,n))s+=a[n]}return s/d*7};
// Ukene du er borte, som mandager. De teller ikke når resten fordeles.
const jFri=j=>Array.isArray(j?.fri)?j.fri.filter(u=>/^\d{4}-\d\d-\d\d$/.test(u)&&mandag(+from(u))===u):[];
const jDager=(til,fri=[],s=jStart(til))=>until(til)-s-add(fri.map(u=>Math.max(0,Math.min(until(til),until(u)+6)-Math.max(1+s,until(u))+1)));
const jTrengs=(igjen,til,fri)=>igjen/Math.max(1,jDager(til,fri)/7); // den siste uka gjelder alt som er igjen
// Dagen du er framme med n dager til å spille, når de frie ukene hoppes over.
function jFramme(n,fri,d=0){while(n>0&&d<36500){d++;if(!fri.includes(mandag(+dayAt(-d))))n--}return key(dayAt(-d))}
function jTall(j){
  const x=jSerie(j.n,j.til),start=jStart(j.til),r=RANG.find(r=>r[0]===j.r),igjen=Math.max(0,r[1]*60-Math.round(x.m)),dager=until(j.til),trengs=Math.ceil(jTrengs(igjen,j.til,jFri(j))),fart=jFart(j.n);
  return{x,r,start,igjen,dager,trengs,fart,nådd:!igjen,over:igjen>0&&dager<0,kort:dager-start<7,rute:fart!==null&&(dager-start<7?fart/7*Math.max(1,dager-start)>=igjen:Math.round(fart)>=trengs),framme:fart>=1?jFramme(Math.ceil(igjen/fart*7),jFri(j),start):''};
}
const jMerke=t=>t.nådd?tag('Done','gr'):t.over?tag('Time’s up','or'):t.fart===null?'':t.rute?tag('On track','gr'):tag('Behind','or');
const jTittel=t=>t.nådd?`${esc(t.x.n)} is ${t.r[0].toLowerCase()}`:t.over?`You were ${dur(t.igjen)} short`:t.kort?`${dur(t.igjen)} to go`:t.fart===null||!t.rute&&t.fart<1?`You need ${dur(t.trengs)} a week`:t.rute?`${dur(t.trengs)} a week is enough`:`${dur(Math.max(1,t.trengs-Math.round(t.fart)))} more a week`;
const jNytt=k=>`The ${k.slice(0,4)} card starts at zero on 1 January.`;
const jTekst=t=>(t.start&&!t.nådd?jNytt(t.x.serie)+' ':'')+jTekst0(t),jTekst0=t=>t.nådd?'You made it. Pick a new card when you feel like it.':t.over?'Keep going or pick another date.':t.fart===null?'MAYA needs two weeks of numbers to say if you are on track.':t.fart<1?'You haven’t played it in the last four weeks.':`You play it for ${dur(t.fart)} a week now. At that pace you get there around ${jDag(t.framme)}.`;
const jKnapper=t=>t.nådd?'<button class="bt" data-do="jstopp">Clear</button>':`<button class="bt" data-do="jdato" data-id="${esc(t.x.n)}">Change date</button><button class="bt" data-do="jstopp">Stop the hunt</button>`;
// Linjen på Cards, over samlingen.
const jaktlinje=()=>{const j=jakten();if(!j)return'';const t=jTall(j);return`<section class="jl"><a class="hl" href="#jakten">${ico(j.n)}<div><b class="el">Your hunt: ${esc(visX(j))} in ${j.r.toLowerCase()}</b><span class="m">${jTittel(t)}${t.nådd||t.over?'':`, by ${jDag(j.til)}`}</span></div>${jMerke(t)}${ic('chevron-down')}</a></section>`};
const jaktknapp=()=>jakten()?'':'<a class="bt" href="#jakten">Hunt a frame</a>';
function jUker(n,trengs){ // timene per uke, de tolv siste, mandag til søndag
  const denne=mandag(Date.now()),først=mandag(+dayAt(Math.max(0,age()))),U=Array.from({length:12},(_,i)=>pluss(denne,7*(i-11))).filter(u=>u>=først).map(u=>({u,m:minutter(n,u,7)})),H=130,T=Math.max(60,trengs,...U.map(x=>x.m));
  return hdr('Hours per week',trengs?'The line is what you need':'The last 12 weeks')+`<div class="juw" style="--n:${U.length}"><div class="juk" style="height:${H}px">${trengs?`<s style="bottom:${trengs/T*100}%"></s>`:''}${U.map(x=>`<i class="${trengs&&x.m>=trengs?'nok':''}" style="height:${Math.max(3,x.m/T*100)}%" tabindex="0" role="img" data-tip="${esc(x.u===denne?'This week':`Week of ${jDag(x.u)}`)}\t${dur(x.m)}" aria-label="${esc(jDag(x.u))}, ${dur(x.m)}"></i>`).join('')}</div><div class="jua m"><span>${U.length>1?jDag(U[0].u):''}</span><span>This week</span></div></div>`;
}
function jaktside(){
  const A=aarets().filter(x=>x.alt>=1),j=jakten(),N=A.filter(x=>over(x.m)&&x.n!==(j&&!jTall(j).nådd?j.n:'')).sort((a,b)=>over(a.m)[1]*60-a.m-over(b.m)[1]*60+b.m);let h='';
  if(j){const t=jTall(j),før=[...RANG].reverse().filter(r=>r[1]<t.r[1]).at(-1);
    h=`<section class="jak"><div class="big">${kort(t.x,true,'jakt:')}</div><div>${hdr(`Your hunt: ${esc(visX(j))} in ${j.r.toLowerCase()}`,t.over?`The date was ${jDag(j.til)}`:`By ${jDag(j.til)}${t.nådd?'':`, ${t.dager?`${fl(t.dager,'day')} left`:'that is today'}`}`,jMerke(t))}<h2 class="pst">${jTittel(t)}</h2><p class="m">${jTekst(t)}</p>${jUka(j,t)}${bar(før?(t.x.m-før[1]*60)/(t.r[1]-før[1])/.6:t.x.m/t.r[1]/.6)}<div class="jua m"><span>${før?`${før[0]} at ${før[1]} h`:'Start'}</span><b>${dur(t.x.m)}</b><span>${j.r} at ${t.r[1]} h</span></div><div class="ctl">${jKnapper(t)}</div>${jUkene(j,t)}</div></section><section>${jUker(j.n,t.nådd||t.over?0:t.trengs)}</section>`}
  h+=`<section>${hdr(j?'Other cards you could hunt':'Pick a card',j?'Hours to the next frame':'Choose a date, and see how much you need to play each week')}${N.length?`<div class="kg ks">${N.slice(0,10).map(x=>`<div>${kort(x)}<p>${kvIgjen(x)} to ${over(x.m)[0].toLowerCase()}</p><button class="bt" data-do="jdato" data-id="${esc(x.n)}" aria-label="Hunt ${esc(vis(x.n))}">Hunt this</button></div>`).join('')}</div>`:empty(j&&A.length?'No other cards to hunt right now.':A.length?`All your cards are ${RANG[0][0].toLowerCase()} already.`:'Play a game first, and its card shows up here.')}</section>`;
  return['Your hunt','One card, one date.','<a class="bt" href="#samlekort">All cards</a>',h];
}
// Dra til datoen, og se hva den krever før du bestemmer deg.
function jVelg(n){
  const x=jHvor(n),j=jakten();if(!x)return;const R=k=>over(jSerie(n,k).m),mangler=k=>R(k)[1]*60-Math.round(jSerie(n,k).m),min=j&&j.n===n,nå=min&&until(j.til)>0?until(j.til):0,fri=min?jFri(j):[],maks=Math.max(182,nå+28),dag=v=>key(dayAt(-v)),
    vis=()=>{const v=+$('jegen').value,k=dag(v),r=R(k),igjen=r&&mangler(k);$('dlg').querySelector('h2').textContent=r?`${n} in ${r[0].toLowerCase()}`:`${n} is already ${RANG[0][0].toLowerCase()}`;$('jtil').textContent=r?`${dur(igjen)} to go. ${jStart(k)?jNytt(k):'Drag to the date you want.'}`:'Pick a date next year to hunt its new card.';$('dlg').querySelector('.bk').disabled=!r;if(!r){$('jnaa').innerHTML=`<b>${jDag(k)}</b><b></b>`;return}$('jnaa').innerHTML=`<b>${jDag(k)}</b><b>${v-jStart(k)<7?`${dur(igjen)} in all`:`${dur(Math.ceil(jTrengs(igjen,k,fri)))} a week`}</b>`;$('jegen').setAttribute('aria-valuetext',$('jnaa').textContent);$('jegen').style.setProperty('--p',(v-1)/(maks-1)*100+'%')};
  skjema(esc(n),`<p class="m" id="jtil"></p><div class="jdr"><div id="jnaa" class="n2"></div><input id="jegen" class="skyv" type="range" min="1" max="${maks}" value="${nå||56}" aria-label="Date"><div class="n2 m"><span>${jDag(dag(1))}</span><span>${jDag(dag(maks))}</span></div></div>`,min?'Save':'Start the hunt',()=>{
    const til=dag(+$('jegen').value),r=R(til);if(!r)return;store.jakt={n,r:r[0],til,...(fri.length?{fri:fri.filter(u=>u<=til)}:{})};if(loaded)save();$('dlg').close();if(page==='jakten')draw();else location.hash='jakten'});
  $('jegen').oninput=vis;vis();
}
// Ukene fram til datoen. Trykk på en uke du er borte.
function jUkene(j,t){
  if(t.nådd||t.over||t.dager<7)return'';const F=jFri(j),U=[];for(let u=pluss(mandag(Date.now()),7);u<=j.til&&U.length<28;u=pluss(u,7))U.push(u);while(U.length&&until(U[0])+6<=t.start)U.shift();if(!U.length)return'';
  return`<div class="jfr" role="group" aria-label="Weeks off"><p class="m">Away for a week? Click it, and the rest is worked out again.</p><div>${U.map(u=>{const f=F.includes(u);return`<button data-do="jfri" data-id="${u}" aria-pressed="${f}" aria-label="Week of ${jDag(u)}, ${f?'off':dur(t.trengs)}"><b>${fmt(from(u),SH)}</b>${f?'Off':t.trengs<60?t.trengs+' min':nf(t.trengs/60,1)+' h'}</button>`}).join('')}</div></div>`;
}
// Det du mangler denne uka, regnet fra det som var igjen på mandag.
function jUka(j,t){
  if(t.nådd||t.over)return'';if(t.start)return'';const å=j.til.slice(0,4)+'-01-01',man=mandag(Date.now()),u=man<å?å:man,m=minutter(j.n,u,7),maal=Math.min(t.igjen+m,Math.ceil((t.igjen+m)/Math.max(1,(jDager(j.til,jFri(j))+-until(u))/7)));if(maal<1)return'';
  return`<div class="juka"><b>This week</b>${bar(m/maal*100)}<span class="m">${m>=maal?`${dur(m)}, done`:`${dur(m)} of ${dur(maal)}`}</span></div>`;
}
function jTaFri(u){
  const j=jakten();if(!j)return;const før=store.jakt,F=jFri(j),fri=F.includes(u)?F.filter(x=>x!==u):[...F,u].sort();if(jDager(j.til,fri)<1)return say('Keep at least one day to play.');store.jakt={...j,fri};undone=()=>store.jakt=før;save();draw();say(`The week of ${jDag(u)} is ${fri.includes(u)?'off':'back in'}.`,true);
}
const JDO={jfri:jTaFri,jdato:n=>{const j=jakten();if(j&&j.n!==n&&!jTall(j).nådd&&!jTall(j).over)skjema('Change your hunt?',`<p>You are hunting ${esc(vis(j.n))} in ${j.r.toLowerCase()}. You can only hunt one card at a time.</p>`,`Hunt ${esc(vis(n))}`,()=>jVelg(n));else jVelg(n)},
  jstopp:()=>{const j=store.jakt;store.jakt=null;undone=()=>store.jakt=j;if(loaded)save();draw();say('The hunt is over.',true)}};
