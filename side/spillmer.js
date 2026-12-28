/* Mer på siden for et spill: uka i toppbildet, plassen blant spillene, tallene mot et annet spill, året rundt spillet og andelene. Settes inn foran start.js av build.py. */
// store.sider[spill].mot er spillet de fire tallene måles mot, og .duellv er 'dag' eller 'mnd' når duellen ikke går uke for uke. Resten huskes bare så lenge siden er åpen.
let sgAarV=false,sgRingM='',sgAndV='',sgKartV='';
const sgMerNull=()=>{sgAarV=false;sgRingM=sgAndV=sgKartV=''};
const sgPst=(m,s)=>{const p=s>0?m/s*100:0;return p>0&&p<1?'<1%':Math.round(p)+'%'};

/* ---------- Toppbildet ---------- */
// De siste sju dagene nederst i bildet, og linjen som fylles mot neste ramme på kortet. Har du ikke spilt på en uke, er bare linjen med.
function sgUka(x){
  const n=sideFor(x),k=aaretsKort(n);if(catOf(n)!=='Spill'||!k)return'';const D=Array.from({length:7},(_,i)=>[6-i,mins(6-i,'a:'+n)]),mål=over(k.m),fra=mål?rang(k.m)[1]*60:0,p=mål?Math.max(0,Math.min(100,(k.m-fra)/(mål[1]*60-fra)*100)):100;
  const uke=D.some(d=>d[1]>=1)?`<div class="sgu7">${D.map(([i,m])=>{const dag=i?fmt(dayAt(i),{weekday:'short'}):'Today',t=`<span>${dag}</span><b>${m>=1?dur(m).replace(/ min$/,m>=60?'':' min'):'None'}</b>`;return m>=1?`<button data-do="sgdag" data-id="${key(dayAt(i))}" title="See the sessions">${t}</button>`:`<div>${t}</div>`}).join('')}</div>`:'';
  return uke+`<div class="sgrl" role="img" aria-label="${mål?`${Math.floor(p)}% of the way to ${mål[0].toLowerCase()}`:'The highest frame there is'}" style="--c:${mål?mål[2]:rang(k.m)[2]}"><i style="width:${p.toFixed(1)}%"></i></div>`;
}
// Dagen du spilte sist: øktene i dette spillet. Var det pause midt i, står det hvor mye av tiden du spilte.
function sgSistTip(x){
  if(!x.sist)return'';const k=key(x.sist),L=store.sess.filter(s=>s.m>=1&&key(s.s)===k&&s.n===sideFor(x)).sort((a,b)=>a.s-b.s);if(!L.length)return'';
  // Lengden står alt i linjen du peker på. Én økt gir bare når den var, flere gir én rad hver, uten summen.
  const naar=s=>`${klok(s.s)} to ${pagar(s)?'now':klok(s.e)}`,dag=fmt(from(k),{weekday:'short',day:'numeric',month:'short'});return` class="sgsi" tabindex="0" data-do="sgdag" data-id="${k}" data-tip="${esc(L.length===1?`${dag}, ${naar(L[0])}`:[dag,...L.slice(-8).map(s=>`${naar(s)}\t${dur(s.m)}`)].join('\n'))}"`;
}

/* ---------- Ved navnet ---------- */
const sgRekken=()=>{const S=nSkjult();return samling().filter(g=>g.m>=1&&catOf(g.n)==='Spill'&&!S(g.n)).sort((a,b)=>b.m-a.m)};
function sgPlass(n){const L=sgRekken(),i=L.findIndex(g=>g.n===n);return i<0||L.length<2?'':`<button class="bt liten sgpl" data-do="sgplass" id="sgplass" aria-haspopup="menu" aria-label="${plassNr(i+1)} of your ${fl(L.length,'game')}" title="Place among your games">${ic('trophy')}${plassNr(i+1)}${ic('chevron-down')}</button>`}
function sgPlassMeny(){
  const n=sgHvem(),L=sgRekken(),i=L.findIndex(g=>g.n===n);if(i<0)return;const a=Math.max(0,Math.min(L.length-5,i-2));
  sgMeny('sgplass',['Most played of all',...L.slice(a,a+5).map((g,j)=>[ico(g.n),`${plassNr(a+j+1)}  ${vis(g.n)}`,()=>{if(g.n!==n)location.hash=sideAdr(g.n)},{h:g.n===n?tt(g.m):`${tt(g.m)}, ${dur(Math.abs(g.m-L[i].m))} ${a+j<i?'ahead':'behind'}`,valgt:g.n===n}])]);
}
// Dagene du har spilt, måned for måned.
function sgDagTip(n){
  const f=sgForst(n)+1,M=new Map;let s=0;for(const k in store.days)if(has(store.days[k].a,n)&&store.days[k].a[n]>=1){s++;const m=k.slice(0,7);M.set(m,(M.get(m)||0)+1)}
  return s?[`Days you played\t${nf(s)} of ${nf(Math.max(s,f))}`,...[...M].sort((a,b)=>b[0].localeCompare(a[0])).slice(0,12).map(([m,d])=>`${fmt(from(m+'-01'),{month:'long',...(m.startsWith(iAar())?{}:{year:'numeric'})})}\t${fl(d,'day')}`)].join('\n'):'';
}

/* ---------- De fire tallene ---------- */
const sgFelt=t=>`<span class="kf sgk3" tabindex="0" role="note" data-tip="${esc(t)}"></span>`;
function sgMaaltip(n,m){
  const d=(sgForst(n)+1)*1440,v=x=>x>=100?nf(x):nf(x,1),L=['The same time in other words',`Days and nights\t${v(m/1440)}`,`Working days of 7 h 30 min\t${v(m/450)}`];if(!sgTid)L.push(`Of all your time since day one\t${m/d*100<.1?'<0.1':nf(m/d*100,1)}%`);return L.join('\n');
}
// Det beste i spillet: rekka, dagen, uka og måneden.
function sgBestTip(n,r){
  const U=new Map,M=new Map;let d=['',0];for(const k in store.days){if(!k.startsWith(sgTid))continue;const a=store.days[k].a,m=has(a,n)?a[n]:0;if(m<1)continue;if(m>d[1])d=[k,m];const u=mandag(from(k)),q=k.slice(0,7);U.set(u,(U.get(u)||0)+m);M.set(q,(M.get(q)||0)+m)}
  if(!d[1])return'';const topp=X=>[...X].reduce((a,b)=>b[1]>a[1]?b:a),u=topp(U),m=topp(M),år=k=>k.startsWith(iAar())?{}:{year:'numeric'};
  return[`Your best in ${vis(n)}`,`Best streak\t${fl(r.b,'day')}`,`Best day, ${fmt(from(d[0]),{...SH,...år(d[0])})}\t${dur(d[1])}`,`Best week, ${pspenn(u[0],pluss(u[0],6))}\t${dur(u[1])}`,...(sgTid.length===7?[]:[`Best month, ${fmt(from(m[0]+'-01'),{month:'long',...år(m[0])})}\t${dur(m[1])}`])].join('\n');
}
const sgMot=n=>{const d=sgInfo(n).mot;return d&&d!==n&&has(store.apps,d)&&sgKanMot()(d)?d:''};
function sgMotKnapp(n){
  if(!sgKanMot()(n))return'';const d=sgMot(n);if(!d&&!sgMotKan(n).length)return'';
  return`<button class="sgmk" data-do="sgmotmeny" id="sgmotk" aria-haspopup="menu" title="Compare the numbers with another game">${d?`Against ${ico(d)}<b class="el">${esc(vis(d))}</b>`:'Against'}${ic('chevron-down')}</button>`;
}
function sgMotMeny(){
  const n=sgHvem(),d=sgMot(n),A=sgMotKan(n).sort((a,b)=>b[2]-a[2]).slice(0,10);
  sgMeny('sgmotk',['Compare the numbers with',...A.map(([k])=>[ico(k),vis(k),()=>sgSett(n,{mot:k}),{valgt:k===d}]),...(d?[null,['x','Only this game',()=>sgSett(n,{mot:undefined})]]:[])]);
}
// Forskjellen i én rute. bedre er true, false eller null når det er likt.
const sgForskjell=(d,over,under)=>`<span class="${d>0?'sgov':d<0?'sgun':''}">${d>0?over:d<0?under:'The same'}</span>`;

/* ---------- Andelene under grafen ---------- */
const sgDel2=(n,p)=>{const{a,b:s}=sgSpenn(),b=Math.max(0,s);return[span(a,b,'a:'+n),span(a,b,p)]};
function sgAndel(n){
  const[m,spill]=sgDel2(n,'c:Spill'),[,alt]=sgDel2(n,'');if(m<1||alt-m<1)return'';const kan=sgForst(n)>=60,sted=kan&&sgAndV==='plass';
  const rad=(t,s)=>`<div class="sgar"><span><b>${t}</b><span class="m">${dur(s)} in all</span></span><strong>${sgPst(m,s)}</strong><span class="bar"><i style="width:${Math.min(100,m/s*100).toFixed(1)}%"></i></span></div>`;
  return`<div class="sga"><div class="sgah"><h3>${sted?'Place among your games, month by month':`${esc(vis(n))} in ${sgMnd?sgMndNavn():`these ${sgEnhet()===7?'weeks':'days'}`}`}</h3>${kan?ssg('sgandv',sgAndV,[['','Share'],['plass','Months']],'What to show'):''}</div>${sted?sgPlasser(n):rad('Of your gaming',spill)+rad('Of everything on your PC',alt)}</div>`;
}
const ssg=(gjør,v,L,navn)=>`<div class="ss" role="group" aria-label="${navn}">${L.map(([k,t])=>`<button data-do="${gjør}" data-id="${k}" aria-pressed="${k===v}">${t}</button>`).join('')}</div>`;
// De tre mest spilte hver måned. Er spillet lenger nede, står plassen under.
function sgPlasser(n){
  const S=nSkjult(),M=[];for(let i=11,m=key(Date.now()).slice(0,7);i>=0;i--){const q=mndFlytt(m,-i),a=-until(q+'-01'),b=Math.max(0,-until(pluss(mndFlytt(q,1)+'-01',-1)));if(b>age())continue;const L=rank(group(Math.min(a,age()),b,'c:Spill','a')).filter(x=>x[1]>=1&&!S(x[0]));M.push({q,L,i:L.findIndex(x=>x[0]===n)})}
  const først=M.filter(m=>m.i===0).length,navn=q=>fmt(from(q+'-01'),{month:'short'}),lavt=M.some(m=>m.i>2);
  const rute=(m,r)=>{const x=m.L[r];return x?`<span class="${x[0]===n?'jeg':''}" tabindex="0" role="img" data-tip="${esc(`${fmt(from(m.q+'-01'),{month:'long',year:'numeric'})}, ${plassNr(r+1)}\n\u0001${x[0]}\t${dur(x[1])}`)}">${ico(x[0])}</span>`:'<span></span>'};
  return`<div class="sgpm" style="--n:${M.length}">${[0,1,2].filter(r=>M.some(m=>m.L[r])).map(r=>`<em>${plassNr(r+1)}</em>${M.map(m=>rute(m,r)).join('')}`).join('')}${lavt?`<em></em>${M.map(m=>`<b>${m.i>2?plassNr(m.i+1):''}</b>`).join('')}`:''}<em></em>${M.map(m=>`<em class="mi">${navn(m.q)}</em>`).join('')}</div><p class="m">First in ${først} of ${fl(M.length,'month')}</p>`;
}

/* ---------- Året rundt spillet ---------- */
// Én strek for hver av de siste 365 dagene, i dag øverst og bakover mot klokka.
function sgRing(x){
  const n=sideFor(x),N=365,D=Array.from({length:N},(_,i)=>mins(i,'a:'+n)),maks=Math.max(60,...D),alder=Math.max(0,age()),pkt=(r,i)=>{const v=-(i+.5)/N*2*Math.PI;return[(200+r*Math.sin(v)).toFixed(1),(200-r*Math.cos(v)).toFixed(1)]},iM=k=>!sgRingM||key(dayAt(k)).startsWith(sgRingM);
  const S=D.map((m,i)=>m<1?'':`<path class="${iM(i)?'':'av'}" d="M${pkt(84,i).join(' ')}L${pkt(84+8+Math.sqrt(m/maks)*70,i).join(' ')}"/>`).join('');
  const M=[];for(let i=0,m=key(Date.now()).slice(0,7);i<13;i++){const q=mndFlytt(m,-i),a=Math.min(N-1,-until(q+'-01')),b=Math.max(0,-until(pluss(mndFlytt(q,1)+'-01',-1)));if(b>=N||a-b<9&&(i===0||i===12)||b>alder)continue;const[X,Y]=pkt(180,(a+b)/2),s=add(D.slice(b,a+1));M.push(`<button style="left:${X/4}%;top:${Y/4}%" data-do="sgringm" data-id="${q}" aria-pressed="${sgRingM===q}" ${s<1?'disabled':''} title="${s<1?'Not played':dur(s)}">${fmt(from(q+'-01'),{month:'short'})}</button>`)}
  const V=D.map((m,i)=>[i,m]).filter(([i,m])=>m>=1&&iM(i)),L=[...V].sort((a,b)=>b[1]-a[1]).slice(0,5),dager=sgRingM?new Date(+sgRingM.slice(0,4),+sgRingM.slice(5),0).getDate():Math.min(N,alder+1);
  return`<div class="sgrg"><div class="sgrk"><svg viewBox="0 0 400 400" aria-hidden="true"><circle cx="200" cy="200" r="81"/>${S}</svg><span class="sgrb">${spillBilde(x)?`<span class="bi" data-pic="${esc(x.id)}"></span>`:storIko(x)}</span>${M.join('')}</div><div><p class="m">${sgRingM?fmt(from(sgRingM+'-01'),{month:'long',year:'numeric'}):alder<N?'Since you started tracking':'The last 365 days'}</p><strong>${dur(add(V.map(d=>d[1])))}</strong><p class="m">${nf(V.length)} of ${fl(dager,'day')}</p>${L.map(([i,m])=>`<button class="sgrd" data-do="sgdag" data-id="${key(dayAt(i))}" title="See the sessions"><b>${fmt(dayAt(i),{weekday:'short',day:'numeric',month:'long'}).replace(',','')}</b><span>${dur(m)}</span></button>`).join('')}</div></div>`;
}

/* ---------- Uka, time for time ---------- */
// Hvor mange av hver ukedag du har spilt, av alle siden den første.
function sgUkedager(n,f=sgForst(n)){
  const A=Array(7).fill(0),B=Array(7).fill(0);for(let k=0;k<=f;k++){const d=(dayAt(k).getDay()+6)%7;A[d]++;if(mins(k,'a:'+n)>=1)B[d]++}
  const t=B.map((b,i)=>b/Math.max(1,A[i])),m=Math.max(...t);return f<13?null:B.map((b,i)=>`<span class="tkh${t[i]===m&&t.filter(x=>x===m).length===1?' mest':''}"><b>${b}</b> of ${fl(A[i],'day')}</span>`);
}
// De siste 30 dagene mot tiden før, i minutter per ukedag. En forskjell under fem minutter eller en fjerdedel regnes som lik.
function sgEndring(n,S){
  const g=key(dayAt(29)),f=sgForst(n),rad=k=>(from(k).getDay()+6)%7,ny=sgTimene(n,S,rad,k=>k>=g),før=sgTimene(n,S,rad,k=>k<g),A=[0,1].map(()=>Array(7).fill(0));for(let k=0;k<=f;k++)A[k<30?0:1][(dayAt(k).getDay()+6)%7]++;
  const R=SGDAG.map((_,d)=>Array.from({length:24},(_,h)=>[(ny[d]?.[h]||0)/Math.max(1,A[0][d]),(før[d]?.[h]||0)/Math.max(1,A[1][d])])),lik=([a,b])=>Math.abs(a-b)<5||Math.abs(a-b)<Math.max(a,b)*.25,maks=Math.max(5,...R.flat().map(([a,b])=>Math.abs(a-b)));
  return`<div class="tkart sgen" role="img" aria-label="What has changed the last 30 days">${R.map((r,d)=>`<span class="m">${SGDAG[d].slice(0,3)}</span>${r.map((x,h)=>`<i class="${lik(x)?'':x[0]>x[1]?'mer':'min'}" style="--m:${Math.round(30+Math.sqrt(Math.abs(x[0]-x[1])/maks)*70)}%" data-tip="${esc(`${SGDAG[d]}s, ${p2(h)} to ${p2(h+1)}\nLast 30 days\t${dur(x[0])}\nBefore\t${dur(x[1])}`)}"></i>`).join('')}`).join('')}<span></span>${Array.from({length:8},(_,i)=>`<em>${p2(i*3)}</em>`).join('')}</div><p class="sgel m"><span><i class="mer"></i>More than before</span><span><i class="min"></i>Less than before</span><span><i></i>About the same</span></p>`;
}

const SGMERDO={sgplass:sgPlassMeny,sgmotmeny:sgMotMeny,sgandv:k=>{sgAndV=k;draw()},sgaarv:k=>{sgAarV=k==='aar';sgRingM='';sgMnd='';sgListe=null;sgHist=sgRekke=false;draw()},sgringm:q=>{sgRingM=sgRingM===q?'':q;draw()},sgkartv:k=>{sgKartV=k;sgTrykt=null;draw()},sgduellv:k=>sgSett(sgHvem(),{duellv:k==='uke'?undefined:k})};
