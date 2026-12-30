/* Sessions: de største dagene under Longest, og fargene, halvårene og dagene med de tre største spillene under Year. Settes inn foran start.js av build.py. */
// langVis er '' (øktene) eller 'dager'. oaFarge er hva fargen i årskalenderen viser: 'timer', 'start' eller 'spill'. oaTre er true når dagene med alle tre lyser.
let langVis='',oaFarge='timer',oaTre=false;try{oaFarge=localStorage.getItem('altmulig-oafarge')||'timer'}catch{}
const langVelger=()=>`<div class="ss" role="group" aria-label="Show the longest">${[['','Sessions'],['dager','Days']].map(([k,t])=>`<button data-do="langvis" data-id="${k}" aria-pressed="${langVis===k}">${t}</button>`).join('')}</div>`;
const odDag=(k,o={weekday:'short',...SH})=>fmt(from(k),{...o,...(k.startsWith(iAar())?{}:{year:'numeric'})});
// En flate med bildet av spillet. st er den store linjen, og o og u er de små over og under.
const odFlate=(k,n,st,u,o='',c='')=>{const x=medNavn(n);VIST.set(x.id,x);return`<button class="odb ${c}" data-do="ugdag" data-id="${k}" style="--t:${spillTone(x)}">${spillPynt(x)}<span>${o?`<span>${o}</span>`:''}<strong>${st}</strong><span class="el">${u}</span></span></button>`};
/* ---------- Longest, Days ---------- */
function dagerSide(S,L){
  const D=perDag(L),R=[...D].map(([k,Q])=>[k,delSum(Q),Q]).filter(r=>r[1]>=.5).sort((a,b)=>Math.round(b[1])-Math.round(a[1])||(a[0]<b[0]?1:-1)),y=iAar(),iår=R.filter(r=>r[0].startsWith(y)).slice(0,10),flere=R.some(r=>!r[0].startsWith(y)),mest=Q=>perSpill(Q)[0]?.[0]||Q[0].n;
  if(!R.length)return ingenOkter(S);const n=iår.length;
  let h=n?`<section>${hdr(n===10?`Top ten days of ${y}`:`Biggest days of ${y}`,'')}<div class="odv" style="--s4:${1+(4-(n+1)%4)%4};--s2:${1+(n+1)%2}">${iår.map(([k,m,Q],i)=>odFlate(k,mest(Q),dur(m),odDag(k),'',i?i===n-1?'odsi':'':'odfo')).join('')}</div></section>`:'';
  if(D.size>=14){
    // Dagen skifter kl. 05, så en sen kveld ikke blir den tidligste starten.
    const kv=t=>{const d=new Date(t);return(d.getHours()*60+d.getMinutes()+1140)%1440},A=L.filter(x=>!pagar(x)),tid=A.reduce((a,x)=>kv(x.s)<kv(a.s)?x:a),sen=A.filter(x=>x.e-x.s<864e5).reduce((a,x)=>kv(x.e)>kv(a.e)?x:a,A[0]),f=L.at(-1),s=L[0],lang={weekday:'long',day:'numeric',month:'long'};
    h+=`<section>${hdr('Earliest and latest','')}<div class="odt">${odFlate(key(tid.s),tid.n,klok(tid.s),`${esc(vis(tid.n))}, ${odDag(key(tid.s),lang)}`,'Earliest start')}${odFlate(key(sen.s),sen.n,klok(sen.e),`${esc(vis(sen.n))}, ${odDag(key(sen.s),lang)}`,'Latest end')}</div></section>
    <section>${hdr('The first and the last',`${dur(add(L.slice(1,-1).map(x=>delMin(x))))} between them`)}<div class="odt">${[[f,'First in MAYA'],[s,'Latest session']].map(([x,o])=>odFlate(key(x.s),x.n,odDag(key(x.s),{day:'numeric',month:'long'}),`${esc(vis(x.n))}, ${klok(x.s)} to ${pagar(x)?'now':klokE(x)}`,o)).join('')}</div></section>`;
  }
  // Så lenge bare ett år er målt, er listen den samme som veggen.
  if(flere){const T=R.slice(0,10),B=T.map(([k,,Q])=>dklStykker(Q,k,2).map(s=>({...s,a:s.a+s.i*24,e:s.e+s.i*24}))),t0=Math.floor(Math.min(...B.flat().map(s=>s.a))/2)*2,t1=Math.max(t0+8,Math.ceil(Math.max(...B.flat().map(s=>s.e))/2)*2),p=t=>((t-t0)/(t1-t0)*100).toFixed(2),st=t1-t0>16?4:2;
    h+=`<section>${hdr('Your biggest days, all time','')}<div class="odl2"><div class="odk" aria-hidden="true"><i></i><i></i><i>${Array.from({length:Math.floor((t1-t0)/st)+1},(_,i)=>t0+i*st).map(t=>`<s style="left:${p(t)}%">${p2(t%24||(t?24:0))}</s>`).join('')}</i><i></i></div>${T.map(([k,m],i)=>`<button class="odk" data-do="ugdag" data-id="${k}"><em>${i+1}</em><b>${odDag(k)}</b><i class="ods">${B[i].map(s=>`<u style="left:${p(s.a)}%;width:${(p(s.e)-p(s.a)).toFixed(2)}%;background:${spillfarge(s.x.n)}" data-tip="${esc(vis(s.x.n))}\t${dur(s.x.m)}\n${klok(s.x.s)} to ${klokE(s.x)}"></u>`).join('')}</i><b>${dur(m)}</b></button>`).join('')}</div></section>`}
  return h;
}
/* ---------- Year ---------- */
const oaFargeVelger=()=>`<div class="ss" role="group" aria-label="What the colours show">${[['timer','Hours'],['start','Start time'],['spill','Game']].map(([k,t])=>`<button data-do="oafarge" data-id="${k}" aria-pressed="${oaFarge===k}">${t}</button>`).join('')}</div>`;
// Når du begynte den dagen, i minutter etter kl. 05.
const oaStart=Q=>Math.min(...(Q.some(x=>!erRest(x))?Q.filter(x=>!erRest(x)):Q).map(x=>{const d=new Date(x.s);return(d.getHours()*60+d.getMinutes()+1140)%1440}));
const OASTART=['#f7cf4d','#f0ab3c','#e67f35','#b4544a','#7a4a6d','#2f4b9e'];
// Fargen til hver dag, og forklaringen under. Noen få dager langt utenfor de andre får ytterste farge, så de ikke gjør resten lik. D er dagene som vises.
function oaFarger(D){
  const V=[...D].filter(d=>d[1].length);if(!V.length||oaFarge==='spill')return{stil:null,h:''};
  if(oaFarge==='start'){const M=new Map(V.map(([k,Q])=>[k,oaStart(Q)])),R=[...M.values()].sort((x,y)=>x-y),q=p=>R[Math.round((R.length-1)*p)],a=Math.floor(q(.04)/60)*60,b=Math.max(a+60,Math.ceil(q(.96)/60)*60),i=m=>Math.max(0,Math.min(5,Math.floor((m-a)/(b-a)*6))),kl=m=>tidTekst((m+300)%1440);return{stil:k=>`background:${OASTART[i(M.get(k))]}`,h:`<div class="oaf"><span>${kl(a)}</span>${OASTART.map(c=>`<i style="background:${c}"></i>`).join('')}<span>${kl(b)}</span></div>`}}
  const top=Math.max(...V.map(d=>delSum(d[1]))),s=m=>`background:color-mix(in srgb,var(--acc) ${(14+86*Math.sqrt(m/top)).toFixed(0)}%,var(--card))`;
  return{stil:k=>s(delSum(D.get(k))),h:`<div class="oaf"><span>Less</span>${[.03,.12,.28,.5,.75,1].map(x=>`<i style="${s(x*top)}"></i>`).join('')}<span>${dur(top)}</span></div>`};
}
// Timene spilt etter hver dag, og antall økter, for boksen ved musa. L er nyest først.
function oaSiden(L){const M=new Map;let m=0,n=0;for(const[k,Q]of perDag(L)){M.set(k,[m,n]);m+=delSum(Q);n+=Q.length}return M}
// Halvårene, når begge har dager som er målt.
function oaHalvaar(V,y,nå){
  const g=y+'-07-01',del=[V.filter(x=>key(x.s)<g),V.filter(x=>key(x.s)>=g)],målt=f=>maalteDager().some(k=>k.startsWith(y)&&(f?k<g:k>=g));if(!målt(1)||!målt(0)||!V.length)return'';
  const[A,B]=del.map(Q=>new Map(perSpill(Q))),T=perSpill(V).slice(0,6),top=Math.max(1,...T.flatMap(([n])=>[A.get(n)||0,B.get(n)||0])),d=Math.round(delSum(del[1])-delSum(del[0])),over=nå>=y+'-12-31',igjen=over?0:until(y+'-12-31')-until(nå);
  return`<section>${hdr('First and second half',`${d?`${dur(Math.abs(d))} ${d>0?'more':'less'}`:'The same'} since 1 July${igjen?`, with ${fl(igjen,'day')} left`:''}`)}<div class="odh">${T.map(([n])=>{const a=A.get(n)||0,b=B.get(n)||0,f=Math.round(b)-Math.round(a);return`<div style="--q:${spillfarge(n)}">${ico(n)}<b class="el">${tilSpill(n)}</b><span>${[[a,'January to June'],[b,'July to December']].map(([m,t],i)=>`<u data-tip="${t}\t${m>=.5?dur(m):'–'}"><i class="${i?'':'lys'}" style="width:${(m/top*100).toFixed(1)}%"></i></u>`).join('')}</span><span class="m">${[a,b].map(m=>`<s>${m>=.5?dur(m):'–'}</s>`).join('')}</span><b class="${f>0?'mdopp':''}">${f?(f>0?'+':'−')+dur(Math.abs(f)):'0'}</b></div>`}).join('')}</div></section>`;
}
// Dagene med de tre mest spilte. Et trykk får dem til å lyse i kalenderen.
const oaTreDager=(alle,topp)=>{const T=topp.slice(0,3).map(t=>t[0]);return topp.length<3?[]:[...alle].filter(([,Q])=>T.every(n=>Q.some(x=>x.n===n))).map(d=>d[0])};
const oaTreKnapp=(dager,topp)=>dager.length&&!valgteS.length?`<button class="oa3" data-do="oatre" aria-pressed="${oaTre}"><span class="sg">${topp.slice(0,3).map(t=>ico(t[0])).join('')}</span><b>${fl(dager.length,'day')} with all three</b><span class="m">${oaTre?'Show every day':'Show them'}</span></button>`:'';
const OKDDO={langvis:k=>{langVis=k;draw()},oafarge:k=>{oaFarge=k;bsHusk('oafarge',k);draw()},oatre:()=>{oaTre=!oaTre;draw()}};
