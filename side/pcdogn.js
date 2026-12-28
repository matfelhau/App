/* PC time, Through the day: hvem som tar hver time, når du setter deg og gir deg, hverdag mot helg, og det du bruker rundt spillene. Settes inn foran start.js av build.py. */
// pdR er timene du har valgt i grafen, [fra, til og med], og pdU er ukedagen (0 er mandag), eller -1 for alle.
let pdR=null,pdU=-1,pdAlleSpill=false,pdAlleProg=false;
const PDVENT=7,PDRUNDT=1800,PDOKTER=5,PDUKER=8,UKED=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'],pdUkedag=k=>(dayAt(k).getDay()+6)%7;
// Døgnet begynner kl. 06, så en kveld som går over midnatt, henger sammen. pdJ gir plassen til en time, og pdT klokkeslettet på en plass.
const PDNATT=6,pdJ=h=>(h+24-PDNATT)%24,pdT=j=>p2((j+PDNATT)%24),PDDELER=['Morning','Afternoon','Evening','Night'];
// De siste åtte av ukedagen du har valgt, også fra før perioden.
const pdDager=u=>{const L=[];for(let k=0;k<PDUKER*7&&k<=Math.max(0,age());k++)if(pdUkedag(k)===u)L.push(k);return L};
const pdValg=()=>`<section class="pdv ${pdU<0?'':'uke'}"><div class="ss" role="group" aria-label="Days"><button data-do="pduke" data-id="-1" aria-pressed="${pdU<0}">All days</button>${UKED.map((n,i)=>`<button data-do="pduke" data-id="${i}" aria-label="${n}" aria-pressed="${pdU===i}" ${pdDager(i).some(k=>mins(k)>=1)?'':sperret(n,'Nothing tracked yet')}>${n.slice(0,3)}</button>`).join('')}</div></section>`;
// Tiden i hver time i perioden: P[time]=Map(program → minutter), og hvor mange av dagene hver time var brukt.
function pdTimer(a,e,u=-1){
  const K=u<0?Array.from({length:Math.max(0,a-e+1)},(_,i)=>a-i):pdDager(u);
  const P=Array.from({length:24},()=>new Map),D=Array.from({length:24},()=>new Set);let uten=0;for(const k of K)for(const natt of u<0?[0]:[0,1]){if(k<natt)continue;const d=store.days[key(dayAt(k-natt))];if(!d)continue;const S=Array(24).fill(0);if(!d.t||!Object.keys(d.t).length){if(!natt&&mins(k)>=1)uten++;continue}
    for(const n in d.t)if(catOf(n)!==HIDE)for(const t in d.t[n]){const m=d.t[n][t],i=pdJ(+t);if(u>=0&&(+t<PDNATT)!==!!natt)continue;if(P[i]&&m>0){P[i].set(n,(P[i].get(n)||0)+m);S[i]+=m}}S.forEach((m,i)=>{if(m>0)D[i].add(k-natt+(i>=24-PDNATT?1:0))})}
  return{P,D,S:P.map(M=>add([...M.values()])),uten};
}
// Radene i boksen: de seks største, samlet etter type med fargen til typen foran. Et nettsted har typen til nettstedet.
function pdRader(M){
  const L=rank(M).filter(x=>x[1]>=1).slice(0,6),T=new Map;for(const[n,m]of L)T.set(catOf(n),(T.get(catOf(n))||0)+m);
  return L.sort((x,y)=>T.get(catOf(y[0]))-T.get(catOf(x[0]))||y[1]-x[1]).map(([n,m])=>`\u0002${ringF(catOf(n))}|${vis(n)}\t${dur(m)}`).join('\n');
}
function pdHvem(a,e){
  const{P,D,S,uten}=pdTimer(a,e,pdU),F=S.findIndex(m=>m>=5),L=S.findLastIndex(m=>m>=5);if(F<0)return`<section>${hdr('Who takes each hour')}${empty(uten?'These days are from before MAYA saved the hours for each program.':'It fills in while you use the PC.')}</section>`;
  const M=Math.max(...S),T=Array.from({length:L-F+1},(_,i)=>F+i);if(pdR&&!T.some(i=>i>=pdR[0]&&i<=pdR[1]&&S[i]>=1))pdR=null;const med=i=>!!pdR&&i>=pdR[0]&&i<=pdR[1];
  const kol=i=>{const t=rank(P[i])[0];return S[i]<1?`<div class="pdk tom" data-id="${i}"><span></span><u></u><em>${pdT(i)}</em></div>`:`<button class="pdk" data-do="pdtime" data-id="${i}" aria-pressed="${med(i)}" style="--q:${pkFarge(t[0])}" aria-label="From ${pdT(i)} to ${pdT(i+1)}, ${dur(S[i])}, mostly ${esc(vis(t[0]))}" data-tip="${esc(`${pdT(i)}:00 to ${pdT(i+1)}:00\t${dur(S[i])}\n${pdRader(P[i])}`)}"><span>${M<60?dur(S[i]):S[i]<60?`${Math.round(S[i])} min`:heleTimer(S[i])}</span><u style="height:${Math.max(4,S[i]/M*170).toFixed(0)}px">${S[i]/M*170<34?'':ico(t[0])}</u><em>${pdT(i)}</em></button>`};
  let del='';if(pdR){const[f,l]=pdR,Q=new Map,V24=Array.from({length:l-f+1},(_,i)=>f+i);for(const i of V24)for(const[n,m]of P[i])Q.set(n,(Q.get(n)||0)+m);const R=rank(Q).filter(x=>x[1]>=1),V=pdAlleProg?R:R.slice(0,5),tot=add(V24.map(i=>S[i])),ant=new Set(V24.flatMap(i=>[...D[i]])).size,mest=n=>{let b=0;for(let i=1;i<24;i++)if((P[i].get(n)||0)>(P[b].get(n)||0))b=i;return pdT(b)};
    del=`<section>${hdr(`From ${pdT(f)} to ${pdT(l+1)}`,ant>1?`${dur(tot)} in all, ${dur(tot/ant)} a day`:dur(tot),`<button class="bt" data-do="pdlukk">${ic('x')}Close</button>`)}<div class="scroll"><table class="pdt"><thead><tr><th>Program</th><th>Share</th><th>Time</th><th>Most at</th></tr></thead><tbody>${V.map(([n,m])=>`<tr><td>${navnProg(n)}</td><td><span class="pdb" style="--q:${pkFarge(n)}">${bar(m/R[0][1]*100)}<em>${m/tot<.01?'<1':Math.round(m/tot*100)}%</em></span></td><td>${dur(m)}</td><td>${mest(n)}</td></tr>`).join('')}</tbody></table></div>${R.length>5?`<button class="bt" data-do="pdprog">${pdAlleProg?'Show less':`Show ${R.length-5} more`}</button>`:''}</section>`}
  // Fire svake felt bak timene, med programmet som tar mest i hver del.
  const felt=PDDELER.map((t,d)=>{const f=Math.max(F,d*6),l=Math.min(L,d*6+5);if(f>l)return'';const Q=new Map;for(let i=f;i<=l;i++)for(const[n,m]of P[i])Q.set(n,(Q.get(n)||0)+m);const[n,m]=rank(Q)[0]||[];return`<div class="pdd" style="grid-column:${f-F+1}/${l-F+2};--q:${m>=1?pkFarge(n):'var(--line)'}" ${m>=1?`data-tip="${esc(`${t}\t${dur(add([...Q.values()]))}\n${pdRader(Q)}`)}"`:''}>${m>=1?`<span>${ico(n)}<b>${esc(vis(n))}</b><em>${dur(m)}</em></span>`:''}</div>`}).join('');
  return`<section>${hdr(pdU<0?'Who takes each hour':`Your ${UKED[pdU]}s`,pdU<0?'':(n=>n>1?`The last ${n}`:'One so far')(pdDager(pdU).filter(k=>mins(k)>=1).length))}<div class="pdhw" style="--n:${T.length}">${felt}<div class="pdh ${T.length>13?'tett':''}">${T.map(kol).join('')}</div></div>${uten?`<p class="m">${fl(uten,'day')} in this period ${uten===1?'is':'are'} from before MAYA saved the hours for each program, and ${uten===1?'is':'are'} not included.</p>`:''}</section>${del}`;
}
/* ---------- Når du setter deg, og når du gir deg ---------- */
// Det første programmet som var foran i minst ti sekunder etter at du satte deg.
function pdForst(s){const k=key(s),t=(s-+from(k))/1e3-30;let b=null;const F=store.days[k]?.f||{};for(const n in F)if(catOf(n)!==HIDE)for(let i=0;i+1<F[n].length;i+=2)if(F[n][i]>=t&&F[n][i+1]-F[n][i]>=10&&(!b||F[n][i]<b[1]))b=[n,F[n][i]];return b?.[0]||''}
const pdMed=L=>{const S=[...L].sort((a,b)=>a-b),m=S.length>>1;return S.length%2?S[m]:(S[m-1]+S[m])/2},pdKl=h=>{const m=Math.round(h*60);return`${p2(Math.floor(m/60)%24)}:${p2(m%60)}`};
// Veggklokken bestemmer plass på aksen. Varighet kommer fra tidsstemplene.
function pdKlokke(k,t){
  const start=dayAt(k),d=new Date(t);
  return (t-start)/36e5+(start.getTimezoneOffset()-d.getTimezoneOffset())/60;
}
// Den første økta med et spill mens du satt der, som [navn, når].
function pdForstSpill(k,[a,b]){const SK=skjulteNavn();let f=null;for(const x of store.sess)if(x.s>=a-6e4&&x.s<=b&&catOf(x.n)==='Spill'&&!SK.has(likt(x.n))&&(!f||x.s<f.s))f=x;return f&&{n:f.n,t:pdKlokke(k,Math.max(a,f.s)),vent:Math.max(0,f.s-a)/36e5}}
function pdStart(bare){
  const uke=pdU>=0,KK=uke?pdDager(pdU).slice().reverse():[7,6,5,4,3,2,1,0];
  const h=pdKlokke,R=[];for(const k of KK){const s=pcSpenn(k);R.push({k,s:s&&{a:h(k,s[0]),b:h(k,s[1]),n:pdForst(s[0]),sp:pdForstSpill(k,s),naa:pcNaa(k,s[1])}})}const M=R.filter(r=>r.s);if(!M.length)return!uke&&age()>0?'':`${hdr('Start and end')}${empty(uke?`Nothing here yet. It comes after your next ${UKED[pdU]}.`:'It shows up here after your first day.')}`;
  const alle=[],spill=[];for(const k of uke?KK.filter(k=>k):Array.from({length:30},(_,i)=>30-i)){const s=pcSpenn(k);if(s){alle.push([h(k,s[0]),h(k,s[1])]);const g=pdForstSpill(k,s);if(g)spill.push(g.vent)}}const lo=Math.floor(Math.min(...M.map(r=>r.s.a))),hi=Math.max(lo+6,Math.ceil(Math.max(...M.map(r=>r.s.b)))),x=v=>(v-lo)/(hi-lo)*100,st=[1,2,3,4,6].find(q=>(hi-lo)/q<=6)||8,T=[];for(let i=lo;i<=hi;i+=st)T.push(i);
  return`${bare?'':hdr('Start and end')}<div class="pde"><div class="pda" aria-hidden="true">${T.map(i=>`<span style="left:${x(i)}%">${p2(i%24)}</span>`).join('')}</div>${R.map(({k,s})=>`<div class="pdr ${k?'':'na'}"><b>${!k?'Today':uke?fmt(dayAt(k),SH):fmt(dayAt(k),{weekday:'short'})+' '+dayAt(k).getDate()}</b><div>${s?`<i style="left:${x(s.a)}%;width:${Math.max(1,x(s.b)-x(s.a))}%"></i>${s.sp?`<i class="pdfs" style="left:${x(s.sp.t)}%;width:${Math.max(1,x(s.b)-x(s.sp.t))}%"></i>`:''}${s.n&&!(s.sp&&x(s.sp.t)-x(s.a)<6)?`<span style="left:${x(s.a)}%" data-tip="${esc(`${vis(s.n)}\nFirst thing you opened\t${pdKl(s.a)}`)}">${ico(s.n)}</span>`:''}${s.sp?`<span style="left:${x(s.sp.t)}%" data-tip="${esc(`${vis(s.sp.n)}\nFirst game\t${pdKl(s.sp.t)}`)}">${ico(s.sp.n)}</span>`:''}`:''}</div><em>${s?`${pdKl(s.a)}–${s.naa?'now':pdKl(s.b)}`:'–'}</em></div>`).join('')}</div>
    <p class="m">${alle.length>=PDVENT?`${uke?`On ${UKED[pdU]}s you`:'You'} usually sit down at ${pdKl(pdMed(alle.map(x=>x[0])))} and stop at ${pdKl(pdMed(alle.map(x=>x[1])))}.`:`What is usual for you comes after ${PDVENT} days. ${alle.length} of ${PDVENT}.`}${spill.length>=PDVENT?` The first game comes ${dur(pdMed(spill)*60)} after you sit down.`:''}</p>`;
}
/* ---------- Hverdag og helg ---------- */
// Har perioden for få hele dager, som i «Last 7 days», regnes de siste fire ukene.
function pdHelg(a,e){
  const s=Math.max(1,e),dager=f=>{const G=[[],[]];for(let k=f;k>=s;k--)if(mins(k)>=1){const d=dayAt(k).getDay();G[d===0||d===6?1:0].push(k)}return G},faa=G=>G[0].length+G[1].length<PDVENT||G[0].length<2||G[1].length<2;let G=dager(a),kort=false;
  if(faa(G)&&a<s+27){const g=dager(Math.min(Math.max(0,age()),s+27));if(g.flat().length>G.flat().length){G=g;kort=true}}const n=G[0].length+G[1].length,t=[0,1,2,3,4,5,6,7].some(k=>pcSpenn(k))?`<button class="pdsk" data-do="pdstart" data-tip="Start and end">Weekday and weekend${ic('chevron-right')}</button>`:'Weekday and weekend';
  if(n<PDVENT||G[0].length<2||G[1].length<2)return`${hdr(t)}<p class="pkm">${ic('clock')}${n<PDVENT?`It comes after ${PDVENT} whole days. ${n} of ${PDVENT}.`:`It needs two of each. You have ${fl(G[0].length,'weekday')} and ${fl(G[1].length,'weekend day')}.`}</p>`;
  const H=G.map(L=>{const S=Array(24).fill(0);for(const k of L)hver(k).forEach((m,i)=>S[pdJ(i)]+=m/L.length);return S}),g=H.flat().some(m=>m>=5)?5:1,F=Math.min(...H.map(S=>S.findIndex(m=>m>=g)).filter(i=>i>=0)),L=Math.max(...H.map(S=>S.findLastIndex(m=>m>=g))),f=Math.max(0,Math.min(F,L-5)),l=Math.max(L,Math.min(23,f+5)),P=Array.from({length:l-f+1},(_,i)=>({l:pdT(f+i),full:`${pdT(f+i)}:00 to ${pdT(f+i+1)}:00`})),FA=['var(--bl)','var(--or)'],NV=['Weekdays','Weekends'];
  const typer=[...new Set(G.flat().flatMap(k=>Object.keys(store.days[key(dayAt(k))].a).map(catOf)))].filter(c=>c!==HIDE).map(c=>[c,...G.map(L=>add(L.map(k=>mins(k,'c:'+c)))/L.length)]).filter(x=>x[1]>=1||x[2]>=1).sort((x,y)=>y[1]+y[2]-x[1]-x[2]).slice(0,4),M=Math.max(1,...typer.flatMap(x=>x.slice(1)));
  return`${hdr(t,kort?e>1?`The 4 weeks to ${fmt(dayAt(e),{day:'numeric',month:'long'})}`:'Last 4 weeks':'',`<div class="aileg">${NV.map((n,i)=>`<span><i style="background:${FA[i]}"></i>${n}</span>`).join('')}</div>`)}${linjer(H.map((S,i)=>({n:NV[i],f:FA[i],D:S.slice(f,l+1)})),P,{kl:'pdl'})}<div class="pdu">${typer.map(([c,x,y])=>`<div><i class="pcr ${ringF(c)}"></i><b class="el">${esc(visT(c))}</b><span>${[x,y].map((m,i)=>`<u style="--q:${FA[i]};width:${m/M*100}%"></u>`).join('')}</span><em><span>${dur(x)}</span><span>${dur(y)}</span></em></div>`).join('')}</div>`;
}
/* ---------- Rundt spillene ---------- */
// Tiden i andre programmer den siste halvtimen før og den første etter hver økt, lagt sammen. Bare økter fra dagen stykkene begynte å bli lagret.
let pdMinne=['',null];
function pdRundt(){
  const F=Object.keys(store.days).filter(k=>store.days[k].f).sort()[0],id=[F,store.sess.length,key(Date.now()),new Date().getHours(),JSON.stringify(store.skjulte||[]),Object.keys(store.apps).map(n=>catOf(n)).join()].join('|');if(pdMinne[0]===id)return pdMinne[1];const G=new Map;if(F)for(const x of store.sess){
    if(x.s<+from(F)||catOf(x.n)!=='Spill')continue;const g=G.get(x.n)||G.set(x.n,{n:x.n,a:0,F:new Map,E:new Map}).get(x.n);g.a++;
    for(const[M,a,b]of[[g.F,x.s-PDRUNDT*1e3,x.s],[g.E,x.e,Math.min(Date.now(),x.e+PDRUNDT*1e3)]])for(const k of new Set([key(a),key(b)])){const T=+from(k),D=store.days[k]?.f||{};for(const n in D){if(n===x.n||catOf(n)===HIDE)continue;let s=0;const L=D[n];for(let i=0;i+1<L.length;i+=2)s+=Math.max(0,Math.min(b,T+L[i+1]*1e3)-Math.max(a,T+L[i]*1e3));if(s>0)M.set(n,(M.get(n)||0)+s/6e4)}}}
  const SK=skjulteNavn(),R=[...G.values()].filter(g=>!SK.has(likt(g.n))).sort((x,y)=>y.a-x.a);pdMinne=[id,R];return R;
}
function pdSpill(){
  const R=pdRundt(),K=R.filter(g=>g.a>=PDOKTER);if(!R.length)return'';const pynt=n=>{const g=medNavn(n);VIST.set(g.id,g);return spillPynt(g)};
  if(!K.length)return`<section>${hdr('Around your games',`What you use in the half hour before and after. It comes when a game has ${PDOKTER} sessions`)}${R.slice(0,2).map(g=>`<div class="pdf">${pynt(g.n)}<div><b class="el">${esc(vis(g.n))}</b><span class="m">${g.a} of ${PDOKTER} sessions</span></div>${bar(g.a/PDOKTER*100)}</div>`).join('')}</section>`;
  const V=pdAlleSpill?K:K.slice(0,2),side=(t,M)=>{const L=rank(M).filter(x=>x[1]>=1).slice(0,3),m=L[0]?.[1]||1;return`<div class="pdm"><span class="m">${t}</span>${L.map(([n,v])=>`<div style="--q:${pkFarge(n)}">${ico(n)}<b class="el">${esc(vis(n))}</b>${bar(v/m*100)}<span>${dur(v)}</span></div>`).join('')||'<p class="m">Nothing else</p>'}</div>`};
  return`<section>${hdr('Around your games','Half an hour before and after',K.length>2?`<button class="bt" data-do="pdalle">${pdAlleSpill?'Show less':`All ${K.length} games`}</button>`:'')}${V.map(g=>`<div class="pds">${side('Before',g.F)}<a class="pdp" href="${sideAdr(g.n)}">${pynt(g.n)}<span><b class="el">${esc(vis(g.n))}</b>${fl(g.a,'session')}</span></a>${side('After',g.E)}</div>`).join('')}</section>`;
}
function pcdognside(){
  const N=len(),e=pB(),a=Math.min(e+N-1,Math.max(e,age())),S=pdU<0?'':(s=>s&&`<section>${s}</section>`)(pdStart()),H=pdU<0?`<section>${pdHelg(a,e)}</section>`:'';
  return['PC time','',pcPeriode(),pcFaner()+pdValg()+pdHvem(a,e)+(pdU>=0?S:H)+(pdU<0?puPlan():'')+puSlutt()+pdSpill()];
}
// Et trykk velger én time, og å dra velger flere. Shift og et trykk utvider valget, også med tastaturet.
let pdDra=null,pdSkift=false;const pdSett=(a,b)=>{pdR=[Math.min(a,b),Math.max(a,b)];pdAlleProg=false},pdUnder=e=>{const K=[...document.querySelectorAll('.pdk')];if(!K.length)return null;const k=K.find(k=>e.clientX<=k.getBoundingClientRect().right+2)||K.at(-1);return+k.dataset.id};
document.addEventListener('click',e=>{pdSkift=e.shiftKey},true);
document.addEventListener('pointerdown',e=>{const k=e.button===0&&e.pointerType!=='touch'&&!e.shiftKey&&e.target.closest?.('.pdh');pdDra=k?{fra:pdUnder(e),til:null}:null});
document.addEventListener('pointermove',e=>{if(!pdDra)return;const t=pdUnder(e);if(t===null||t===pdDra.til||t===pdDra.fra&&pdDra.til===null)return;pdDra.til=t;const[a,b]=[Math.min(pdDra.fra,t),Math.max(pdDra.fra,t)];document.querySelectorAll('.pdk').forEach(k=>k.classList.toggle('dr',+k.dataset.id>=a&&+k.dataset.id<=b))});
document.addEventListener('pointerup',()=>{const d=pdDra;pdDra=null;if(!d||d.til===null)return;pdSett(d.fra,d.til);const stopp=e=>{e.stopPropagation();e.preventDefault()};addEventListener('click',stopp,true);setTimeout(()=>{removeEventListener('click',stopp,true);draw()})});
const PDDO={pdstart:()=>box('Start and end',pdStart(1)),pdtime:i=>{i=+i;if(pdSkift&&pdR)pdSett(Math.min(pdR[0],i),Math.max(pdR[1],i));else if(pdR?.[0]===i&&pdR[1]===i)pdR=null;else pdSett(i,i);draw()},pdlukk:()=>{pdR=null;draw()},pduke:u=>{pdU=+u;pdR=null;pdAlleProg=false;draw()},pdalle:()=>{pdAlleSpill=!pdAlleSpill;draw()},pdprog:()=>{pdAlleProg=!pdAlleProg;draw()}};
// Periode og ukedag er to måter å velge dager på, så en ny periode viser alle dagene i den.
document.addEventListener('click',e=>{if(pdU>=0&&e.target.closest?.('.pcper [data-do=perfast]'))pdU=-1},true);
addEventListener('hashchange',()=>{if(location.hash.slice(1)!=='pc-tid'){pdR=null;pdU=-1;pdAlleSpill=pdAlleProg=false}});
