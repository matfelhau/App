/* Cards: jakten på neste ramme. Ett kort og én dato om gangen. Settes inn foran start.js av build.py. */
// store.jakt={n: spill, r: rammen det jaktes på, til: 'ÅÅÅÅ-MM-DD'} eller null
const JUKER=[4,8,12],jHvor=n=>samling().find(x=>x.n===n),jDag=k=>fmt(from(k),Math.abs(until(k))<300?{day:'numeric',month:'long'}:{day:'numeric',month:'long',year:'numeric'});
const jakten=()=>{const j=store.jakt;return j&&typeof j==='object'&&typeof j.n==='string'&&RANG.some(r=>r[0]===j.r)&&/^\d{4}-\d\d-\d\d$/.test(j.til)&&jHvor(j.n)?j:null};
// Snittet per uke de siste fire ukene, eller null når MAYA har målt i mindre enn to uker.
const jFart=n=>{const d=Math.min(28,age()+1);if(d<14)return null;let s=0;for(let k=0;k<d;k++){const a=store.days[key(dayAt(k))]?.a;if(a&&has(a,n))s+=a[n]}return s/d*7};
const jTrengs=(igjen,til)=>igjen/Math.max(1,until(til)/7); // den siste uka gjelder alt som er igjen
function jTall(j){
  const x=jHvor(j.n),r=RANG.find(r=>r[0]===j.r),igjen=Math.max(0,r[1]*60-Math.round(x.m)),dager=until(j.til),trengs=Math.ceil(jTrengs(igjen,j.til)),fart=jFart(j.n);
  return{x,r,igjen,dager,trengs,fart,nådd:!igjen,over:igjen>0&&dager<0,kort:dager<7,rute:fart!==null&&(dager<7?fart/7*Math.max(1,dager)>=igjen:Math.round(fart)>=trengs),framme:fart>=1?key(dayAt(-Math.ceil(igjen/fart*7))):''};
}
const jMerke=t=>t.nådd?tag('Done','gr'):t.over?tag('Time’s up','or'):t.fart===null?'':t.rute?tag('On track','gr'):tag('Behind','or');
const jTittel=t=>t.nådd?`${esc(t.x.n)} is ${t.r[0].toLowerCase()}`:t.over?`You were ${dur(t.igjen)} short`:t.kort?`${dur(t.igjen)} to go`:t.fart===null||!t.rute&&t.fart<1?`You need ${dur(t.trengs)} a week`:t.rute?`${dur(t.trengs)} a week is enough`:`${dur(Math.max(1,t.trengs-Math.round(t.fart)))} more a week`;
const jTekst=t=>t.nådd?'You made it. Pick a new card when you feel like it.':t.over?'Keep going or pick another date.':t.fart===null?'MAYA needs two weeks of numbers to say if you are on track.':t.fart<1?'You haven’t played it in the last four weeks.':`You play it for ${dur(t.fart)} a week now. At that pace you get there around ${jDag(t.framme)}.`;
const jKnapper=t=>t.nådd?'<button class="bt" data-do="jstopp">Clear</button>':`<button class="bt" data-do="jdato" data-id="${esc(t.x.n)}">Change date</button><button class="bt" data-do="jstopp">Stop the hunt</button>`;
// Linjen på Cards, over samlingen.
const jaktlinje=()=>{const j=jakten();if(!j)return'';const t=jTall(j);return`<section class="jl"><a class="hl" href="#jakten">${ico(j.n)}<div><b class="el">Your hunt: ${esc(j.n)} in ${j.r.toLowerCase()}</b><span class="m">${jTittel(t)}${t.nådd||t.over?'':`, by ${jDag(j.til)}`}</span></div>${jMerke(t)}${ic('chevron-down')}</a></section>`};
const jaktknapp=()=>jakten()?'':'<a class="bt" href="#jakten">Hunt a frame</a>';
function jUker(n,trengs){ // timene per uke, de tolv siste, mandag til søndag
  const denne=mandag(Date.now()),først=mandag(+dayAt(Math.max(0,age()))),U=Array.from({length:12},(_,i)=>pluss(denne,7*(i-11))).filter(u=>u>=først).map(u=>({u,m:minutter(n,u,7)})),H=130,T=Math.max(60,trengs,...U.map(x=>x.m));
  return hdr('Hours per week',trengs?'The line is what you need':'The last 12 weeks')+`<div class="juw" style="--n:${U.length}"><div class="juk" style="height:${H}px">${trengs?`<s style="bottom:${trengs/T*100}%"></s>`:''}${U.map(x=>`<i class="${trengs&&x.m>=trengs?'nok':''}" style="height:${Math.max(3,x.m/T*100)}%" tabindex="0" role="img" data-tip="${esc(x.u===denne?'This week':`Week of ${jDag(x.u)}`)}\t${dur(x.m)}" aria-label="${esc(jDag(x.u))}, ${dur(x.m)}"></i>`).join('')}</div><div class="jua m"><span>${U.length>1?jDag(U[0].u):''}</span><span>This week</span></div></div>`;
}
function jaktside(){
  const A=samling().filter(x=>x.m>=1),j=jakten(),N=A.filter(x=>over(x.m)&&x.n!==(j&&!jTall(j).nådd?j.n:'')).sort((a,b)=>over(a.m)[1]*60-a.m-over(b.m)[1]*60+b.m);let h='';
  if(j){const t=jTall(j),før=[...RANG].reverse().filter(r=>r[1]<t.r[1]).at(-1);
    h=`<section class="jak"><div class="big">${kort(t.x,true,'jakt:')}</div><div>${hdr(`Your hunt: ${esc(j.n)} in ${j.r.toLowerCase()}`,t.over?`The date was ${jDag(j.til)}`:`By ${jDag(j.til)}${t.nådd?'':`, ${t.dager?`${fl(t.dager,'day')} left`:'that is today'}`}`,jMerke(t))}<h2 class="pst">${jTittel(t)}</h2><p class="m">${jTekst(t)}</p>${bar(før?(t.x.m-før[1]*60)/(t.r[1]-før[1])/.6:t.x.m/t.r[1]/.6)}<div class="jua m"><span>${før?`${før[0]} at ${før[1]} h`:'Start'}</span><b>${dur(t.x.m)}</b><span>${j.r} at ${t.r[1]} h</span></div><div class="ctl">${jKnapper(t)}</div></div></section><section>${jUker(j.n,t.nådd||t.over?0:t.trengs)}</section>`}
  h+=`<section>${hdr(j?'Other cards you could hunt':'Pick a card',j?'Hours to the next frame':'Choose a date, and see how much you need to play each week')}${N.length?`<div class="kg ks">${N.slice(0,10).map(x=>`<div>${kort(x)}<p>${kvIgjen(x)} to ${over(x.m)[0].toLowerCase()}</p><button class="bt" data-do="jdato" data-id="${esc(x.n)}" aria-label="Hunt ${esc(x.n)}">Hunt this</button></div>`).join('')}</div>`:empty(j&&A.length?'No other cards to hunt right now.':A.length?'All your cards are holo already.':'Play a game first, and its card shows up here.')}</section>`;
  return['Your hunt','One card, one date.','<a class="bt" href="#samlekort">All cards</a>',h];
}
function jVelg(n){
  const x=jHvor(n),r=x&&over(x.m),j=jakten();if(!r)return;const igjen=r[1]*60-Math.round(x.m),om=u=>key(dayAt(-7*u)),nå=j&&j.n===n&&JUKER.every(u=>om(u)!==j.til)&&until(j.til)>0?j.til:'',per=k=>until(k)<7?`${dur(igjen)} in all`:`${dur(Math.ceil(jTrengs(igjen,k)))} a week`;
  skjema(`${esc(n)} in ${r[0].toLowerCase()}`,`<p class="m">${dur(igjen)} to go. When do you want it?</p><div class="jv">${JUKER.map((u,i)=>`<label><input type="radio" name="jd" value="${om(u)}" ${!nå&&i===1?'checked':''}><b>${u} weeks</b><span class="m">${jDag(om(u))}</span><span>${per(om(u))}</span></label>`).join('')}<label><input type="radio" name="jd" value="" ${nå?'checked':''}><b>Own date</b><input class="in" id="jegen" type="date" aria-label="Own date" min="${key(dayAt(-1))}" max="${key(dayAt(-3650))}" value="${nå}"><span id="jper">${nå?per(nå):''}</span></label></div>`,j&&j.n===n?'Save':'Start the hunt',()=>{
    const v=$('dlg').querySelector('[name=jd]:checked').value||$('jegen').value;if(!v||until(v)<1){$('jper').textContent='Pick a date after today';return $('jegen').focus()}
    store.jakt={n,r:r[0],til:v};if(loaded)save();$('dlg').close();if(page==='jakten')draw();else location.hash='jakten'});
  $('jegen').oninput=e=>{const v=e.target.value;e.target.closest('label').querySelector('[type=radio]').checked=true;$('jper').textContent=v&&until(v)>0?per(v):''};
}
const JDO={jdato:n=>{const j=jakten();if(j&&j.n!==n&&!jTall(j).nådd&&!jTall(j).over)skjema('Change your hunt?',`<p>You are hunting ${esc(j.n)} in ${j.r.toLowerCase()}. You can only hunt one card at a time.</p>`,`Hunt ${esc(n)}`,()=>jVelg(n));else jVelg(n)},
  jstopp:()=>{const j=store.jakt;store.jakt=null;undone=()=>store.jakt=j;if(loaded)save();draw();say('The hunt is over.',true)}};
