/* PC time, Through the day: hvem som tar hver time, når du setter deg og gir deg, hverdag mot helg, og det du bruker rundt spillene. Settes inn foran start.js av build.py. */
let pdT=-1,pdAlleSpill=false,pdAlleProg=false;
const PDVENT=7,PDRUNDT=1800,PDOKTER=5;
// Tiden i hver time i perioden: P[time]=Map(program → minutter), og hvor mange av dagene hver time var brukt.
function pdTimer(a,e){
  const P=Array.from({length:24},()=>new Map),D=Array(24).fill(0);let uten=0;for(let k=a;k>=e;k--){const d=store.days[key(dayAt(k))];if(!d)continue;const S=Array(24).fill(0);if(!d.t||!Object.keys(d.t).length){if(mins(k)>=1)uten++;continue}
    for(const n in d.t)if(catOf(n)!==HIDE)for(const i in d.t[n]){const m=d.t[n][i];if(P[i]&&m>0){P[i].set(n,(P[i].get(n)||0)+m);S[i]+=m}}S.forEach((m,i)=>{if(m>=1)D[i]++})}
  return{P,D,S:P.map(M=>add([...M.values()])),uten};
}
// Radene i boksen: de seks største, samlet etter type med fargen til typen foran. Et nettsted har typen til nettstedet.
function pdRader(M){
  const L=rank(M).filter(x=>x[1]>=1).slice(0,6),T=new Map;for(const[n,m]of L)T.set(catOf(n),(T.get(catOf(n))||0)+m);
  return L.sort((x,y)=>T.get(catOf(y[0]))-T.get(catOf(x[0]))||y[1]-x[1]).map(([n,m])=>`\u0002${ringF(catOf(n))}|${vis(n)}\t${dur(m)}`).join('\n');
}
function pdHvem(a,e){
  const{P,D,S,uten}=pdTimer(a,e),F=S.findIndex(m=>m>=5),L=S.findLastIndex(m=>m>=5);if(F<0)return`<section>${hdr('Who takes each hour')}${empty(uten?'These days are from before MAYA saved the hours for each program.':'It fills in while you use the PC.')}</section>`;
  const M=Math.max(...S),T=Array.from({length:L-F+1},(_,i)=>F+i);if(pdT>=0&&!(S[pdT]>=1&&T.includes(pdT)))pdT=-1;
  const kol=i=>{const t=rank(P[i])[0];return S[i]<1?`<div class="pdk tom"><span></span><u></u><em>${p2(i)}</em></div>`:`<button class="pdk" data-do="pdtime" data-id="${i}" aria-pressed="${pdT===i}" style="--q:${pkFarge(t[0])}" aria-label="From ${p2(i)} to ${p2((i+1)%24)}, ${dur(S[i])}, mostly ${esc(vis(t[0]))}" data-tip="${esc(`${p2(i)}:00 to ${p2((i+1)%24)}:00\t${dur(S[i])}\n${pdRader(P[i])}`)}"><span>${M<60?dur(S[i]):S[i]<60?`${Math.round(S[i])} min`:heleTimer(S[i])}</span><u style="height:${Math.max(4,S[i]/M*170).toFixed(0)}px">${S[i]/M*170<34?'':ico(t[0])}</u><em>${p2(i)}</em></button>`};
  let del='';if(pdT>=0){const R=rank(P[pdT]).filter(x=>x[1]>=1),V=pdAlleProg?R:R.slice(0,5),tot=S[pdT],mest=n=>{let b=0;for(let i=1;i<24;i++)if((P[i].get(n)||0)>(P[b].get(n)||0))b=i;return p2(b)},N=a-e+1;
    del=`<section>${hdr(`From ${p2(pdT)} to ${p2((pdT+1)%24)}`,N>1?`${dur(tot)} in the period, on ${fl(D[pdT],'day')}`:dur(tot),`<button class="bt" data-do="pdtime" data-id="${pdT}">${ic('x')}Close</button>`)}<div class="scroll"><table class="pdt"><thead><tr><th>Program</th><th>Share of the hour</th><th>Time</th><th>Most at</th></tr></thead><tbody>${V.map(([n,m])=>`<tr><td>${name(n)}</td><td><span class="pdb" style="--q:${pkFarge(n)}">${bar(m/R[0][1]*100)}<em>${m/tot<.01?'<1':Math.round(m/tot*100)}%</em></span></td><td>${dur(m)}</td><td>${mest(n)}</td></tr>`).join('')}</tbody></table></div>${R.length>5?`<button class="bt" data-do="pdprog">${pdAlleProg?'Show less':`Show ${R.length-5} more`}</button>`:''}</section>`}
  return`<section>${hdr('Who takes each hour','The higher the bar, the more you used the PC. Press one to see the rest')}<div class="pdh ${T.length>13?'tett':''}" style="--n:${T.length}">${T.map(kol).join('')}</div>${uten?`<p class="m">${fl(uten,'day')} in this period ${uten===1?'is':'are'} from before MAYA saved the hours for each program, and ${uten===1?'is':'are'} not included.</p>`:''}</section>${del}`;
}
/* ---------- Når du setter deg, og når du gir deg ---------- */
// Det første programmet som var foran i minst ti sekunder etter at du satte deg.
function pdForst(s){const k=key(s),t=(s-+from(k))/1e3-30;let b=null;const F=store.days[k]?.f||{};for(const n in F)if(catOf(n)!==HIDE)for(let i=0;i+1<F[n].length;i+=2)if(F[n][i]>=t&&F[n][i+1]-F[n][i]>=10&&(!b||F[n][i]<b[1]))b=[n,F[n][i]];return b?.[0]||''}
const pdMed=L=>{const S=[...L].sort((a,b)=>a-b),m=S.length>>1;return S.length%2?S[m]:(S[m-1]+S[m])/2},pdKl=h=>{const m=Math.round(h*60);return`${p2(Math.floor(m/60)%24)}:${p2(m%60)}`};
function pdStart(){
  const h=(k,t)=>(t-+dayAt(k))/36e5,R=[];for(let k=7;k>=0;k--){const s=pcSpenn(k);R.push({k,s:s&&{a:h(k,s[0]),b:h(k,s[1]),n:pdForst(s[0]),naa:pcNaa(k,s[1])}})}const M=R.filter(r=>r.s);if(!M.length)return`${hdr('Start and end')}${empty(age()>0?'MAYA keeps the exact times from today. It shows up here tomorrow.':'It shows up here after your first day.')}`;
  const alle=[];for(let k=30;k>0;k--){const s=pcSpenn(k);if(s)alle.push([h(k,s[0]),h(k,s[1])])}const lo=Math.floor(Math.min(...M.map(r=>r.s.a))),hi=Math.max(lo+6,Math.ceil(Math.max(...M.map(r=>r.s.b)))),x=v=>(v-lo)/(hi-lo)*100,st=[1,2,3,4,6].find(q=>(hi-lo)/q<=6)||8,T=[];for(let i=lo;i<=hi;i+=st)T.push(i);
  return`${hdr('Start and end','The last 8 days, when you sat down and when you stopped')}<div class="pde"><div class="pda" aria-hidden="true">${T.map(i=>`<span style="left:${x(i)}%">${p2(i%24)}</span>`).join('')}</div>${R.map(({k,s})=>`<div class="pdr ${k?'':'na'}"><b>${k?fmt(dayAt(k),{weekday:'short'})+' '+dayAt(k).getDate():'Today'}</b><div>${s?`<i style="left:${x(s.a)}%;width:${Math.max(1,x(s.b)-x(s.a))}%"></i>${s.n?`<span style="left:${x(s.a)}%" data-tip="${esc(`${vis(s.n)}\nFirst thing you opened\t${pdKl(s.a)}`)}">${ico(s.n)}</span>`:''}`:''}</div><em>${s?`${pdKl(s.a)}–${s.naa?'now':pdKl(s.b)}`:'–'}</em></div>`).join('')}</div>
    <p class="m">${M.some(r=>r.s.n)?'The icon is the first program you opened. ':''}${alle.length>=PDVENT?`You usually sit down at ${pdKl(pdMed(alle.map(x=>x[0])))} and stop at ${pdKl(pdMed(alle.map(x=>x[1])))}.`:`What is usual for you comes after ${PDVENT} days. ${alle.length} of ${PDVENT}.`}</p>`;
}
/* ---------- Hverdag og helg ---------- */
// Har perioden for få hele dager, som i «Last 7 days», regnes de siste fire ukene.
function pdHelg(a,e){
  const s=Math.max(1,e),dager=f=>{const G=[[],[]];for(let k=f;k>=s;k--)if(mins(k)>=1){const d=dayAt(k).getDay();G[d===0||d===6?1:0].push(k)}return G},faa=G=>G[0].length+G[1].length<PDVENT||G[0].length<2||G[1].length<2;let G=dager(a),kort=false;
  if(faa(G)&&a<s+27){const g=dager(Math.min(Math.max(0,age()),s+27));if(g.flat().length>G.flat().length){G=g;kort=true}}const n=G[0].length+G[1].length,t='Weekday and weekend';
  if(n<PDVENT||G[0].length<2||G[1].length<2)return`${hdr(t)}<p class="pkm">${ic('clock')}${n<PDVENT?`It comes after ${PDVENT} whole days. ${n} of ${PDVENT}.`:`It needs two of each. You have ${fl(G[0].length,'weekday')} and ${fl(G[1].length,'weekend day')}.`}</p>`;
  const H=G.map(L=>{const S=Array(24).fill(0);for(const k of L)hver(k).forEach((m,i)=>S[i]+=m/L.length);return S}),g=H.flat().some(m=>m>=5)?5:1,F=Math.min(...H.map(S=>S.findIndex(m=>m>=g)).filter(i=>i>=0)),L=Math.max(...H.map(S=>S.findLastIndex(m=>m>=g))),f=Math.max(0,Math.min(F,L-5)),l=Math.max(L,Math.min(23,f+5)),P=Array.from({length:l-f+1},(_,i)=>({l:p2(f+i),full:`${p2(f+i)}:00 to ${p2((f+i+1)%24)}:00`})),FA=['var(--bl)','var(--or)'],NV=['Weekdays','Weekends'];
  const typer=[...new Set(G.flat().flatMap(k=>Object.keys(store.days[key(dayAt(k))].a).map(catOf)))].filter(c=>c!==HIDE).map(c=>[c,...G.map(L=>add(L.map(k=>mins(k,'c:'+c)))/L.length)]).filter(x=>x[1]>=1||x[2]>=1).sort((x,y)=>y[1]+y[2]-x[1]-x[2]).slice(0,4),M=Math.max(1,...typer.flatMap(x=>x.slice(1)));
  return`${hdr(t,`Minutes on the PC in each hour, on average${kort?` ${e>1?`in the 4 weeks to ${fmt(dayAt(e),{day:'numeric',month:'long'})}`:'in the last 4 weeks'}`:''}`,`<div class="aileg">${NV.map((n,i)=>`<span><i style="background:${FA[i]}"></i>${n}</span>`).join('')}</div>`)}${linjer(H.map((S,i)=>({n:NV[i],f:FA[i],D:S.slice(f,l+1)})),P,{kl:'pdl'})}<div class="pdu">${typer.map(([c,x,y])=>`<div><i class="pcr ${ringF(c)}"></i><b class="el">${esc(visT(c))}</b><span>${[x,y].map((m,i)=>`<u style="--q:${FA[i]};width:${m/M*100}%"></u>`).join('')}</span><em><span>${dur(x)}</span><span>${dur(y)}</span></em></div>`).join('')}</div>`;
}
/* ---------- Rundt spillene ---------- */
// Tiden i andre programmer den siste halvtimen før og den første etter hver økt, lagt sammen. Bare økter fra dagen stykkene begynte å bli lagret.
let pdMinne=['',null];
function pdRundt(){
  const F=Object.keys(store.days).filter(k=>store.days[k].f).sort()[0],id=[F,store.sess.length,key(Date.now()),new Date().getHours(),JSON.stringify(store.skjulte||[]),Object.keys(store.apps).length].join('|');if(pdMinne[0]===id)return pdMinne[1];const G=new Map;if(F)for(const x of store.sess){
    if(x.s<+from(F)||catOf(x.n)!=='Spill')continue;const g=G.get(x.n)||G.set(x.n,{n:x.n,a:0,F:new Map,E:new Map}).get(x.n);g.a++;
    for(const[M,a,b]of[[g.F,x.s-PDRUNDT*1e3,x.s],[g.E,x.e,Math.min(Date.now(),x.e+PDRUNDT*1e3)]])for(const k of new Set([key(a),key(b)])){const T=+from(k),D=store.days[k]?.f||{};for(const n in D){if(n===x.n||catOf(n)===HIDE)continue;let s=0;const L=D[n];for(let i=0;i+1<L.length;i+=2)s+=Math.max(0,Math.min(b,T+L[i+1]*1e3)-Math.max(a,T+L[i]*1e3));if(s>0)M.set(n,(M.get(n)||0)+s/6e4)}}}
  const SK=skjulteNavn(),R=[...G.values()].filter(g=>!SK.has(likt(g.n))).sort((x,y)=>y.a-x.a);pdMinne=[id,R];return R;
}
function pdSpill(){
  const R=pdRundt(),K=R.filter(g=>g.a>=PDOKTER);if(!R.length)return'';const pynt=n=>{const g=medNavn(n);VIST.set(g.id,g);return spillPynt(g)};
  if(!K.length)return`<section>${hdr('Around your games',`What you use in the half hour before and after. It comes when a game has ${PDOKTER} sessions`)}${R.slice(0,2).map(g=>`<div class="pdf">${pynt(g.n)}<div><b class="el">${esc(vis(g.n))}</b><span class="m">${g.a} of ${PDOKTER} sessions</span></div>${bar(g.a/PDOKTER*100)}</div>`).join('')}</section>`;
  const V=pdAlleSpill?K:K.slice(0,2),side=(t,M)=>{const L=rank(M).filter(x=>x[1]>=1).slice(0,3),m=L[0]?.[1]||1;return`<div class="pdm"><span class="m">${t}</span>${L.map(([n,v])=>`<div style="--q:${pkFarge(n)}">${ico(n)}<b class="el">${esc(vis(n))}</b>${bar(v/m*100)}<span>${dur(v)}</span></div>`).join('')||'<p class="m">Nothing else</p>'}</div>`};
  return`<section>${hdr('Around your games','What you use in the half hour before and after, added up',K.length>2?`<button class="bt" data-do="pdalle">${pdAlleSpill?'Show less':`All ${K.length} games`}</button>`:'')}${V.map(g=>`<div class="pds">${side('Before',g.F)}<a class="pdp" href="${sideAdr(g.n)}">${pynt(g.n)}<span><b class="el">${esc(vis(g.n))}</b>${fl(g.a,'session')}</span></a>${side('After',g.E)}</div>`).join('')}</section>`;
}
function pcdognside(){
  const N=len(),e=pB(),a=Math.min(e+N-1,Math.max(e,age())),S=`<section>${pdStart()}</section>`,H=`<section>${pdHelg(a,e)}</section>`,klar=Array.from({length:8},(_,k)=>k).some(k=>pcSpenn(k));
  return['PC time',`${plab()}, added up hour by hour`,pcPeriode(),pcFaner()+pdHvem(a,e)+(klar?`<div class="r lik">${S}${H}</div>`:H+S)+pdSpill()];
}
const PDDO={pdtime:i=>{pdT=pdT===+i?-1:+i;pdAlleProg=false;draw()},pdalle:()=>{pdAlleSpill=!pdAlleSpill;draw()},pdprog:()=>{pdAlleProg=!pdAlleProg;draw()}};
addEventListener('hashchange',()=>{if(location.hash.slice(1)!=='pc-tid'){pdT=-1;pdAlleSpill=pdAlleProg=false}});
