/* Tilleggene på hovedgrafen i Time and stats. Høyst to om gangen (Mathias, pl-graf). Settes inn foran start.js av build.py. */
// store.graf.til er tilleggene som er på. Noen skriver tall på de samme punktene, så der tar det nye plassen til det gamle.
const GTIL=[['j','Biggest jump'],['b','Best day'],['n','Biggest days'],['t','Numbers'],['p','Share of your PC time'],['u','Your usual day'],['s','Added up'],['g','Best days in a row'],['e','Evenings'],['4','Four weeks'],['k','New card frames'],['x','Holidays'],['w','Weekends'],['o','Sessions'],['r','Smooth']];
const GTMAKS=2,GTSAMME=['btpn','jr'],gtSamme=(a,b)=>GTSAMME.some(s=>s.includes(a)&&s.includes(b));
// Hvorfor et tillegg ikke kan slås på nå, eller ''.
function gtHvorfor(k,G){
  const a=age(),klar=d=>`Ready on ${fmt(dayAt(a+1-d),{weekday:'long',day:'numeric',month:'long'})}`;
  if(G.v==='l'&&!'us'.includes(k))return'Not in the list. Choose Curve or Bars';if(k==='r'&&a<3)return klar(4);if('ng'.includes(k)&&a<13)return klar(14);if(k==='4')return a<13?klar(14):len()!==7?'Choose 7 days to see it':'';
  return'';
}
function gtMeny(G){
  const n=G.til.length,rad=(k,navn)=>{const paa=G.til.includes(k),bytt=!paa&&G.til.some(x=>gtSamme(x,k)),hv=paa?'':gtHvorfor(k,G)||(n>=GTMAKS&&!bytt?'Two at a time keeps the graph easy to read.\nTake one off first':'');
    return`<button role="checkbox" aria-checked="${paa}" data-do="gtil" data-id="${k}" ${hv?sperret(navn,hv):''}><i class="hkb" aria-hidden="true">${ic('check')}</i>${navn}</button>${paa?gtValg(k,G):''}`};
  return`<div class="gva" role="group" aria-label="Show in the graph"><div class="gph"><b>Show in the graph</b><span class="m">${n} of ${GTMAKS}</span></div>${GTIL.map(([k,t])=>rad(k,t)).join('')}</div>`;
}
const gtSs=(navn,gjor,L,v)=>`<div class="ss" role="group" aria-label="${navn}">${L.map(([k,t])=>`<button data-do="${gjor}" data-id="${k}" aria-pressed="${v===k}">${t}</button>`).join('')}</div>`;
const gtValg=(k,G)=>k==='r'?`<label class="grd"><input type="range" id="grdager" min="3" max="30" value="${G.dager}" aria-label="Days in the average"><b>${G.dager} days</b></label>`:k==='o'?gtSs('Draw sessions as','gto',[['s','Bars'],['l','Line']],G.to):k==='4'?gtSs('Draw the weeks','guker',[['s','Together'],['d','Side by side']],G.uker):'';
/* ---------- Helligdager ---------- */
// De norske helligdagene, med navn på engelsk. Påsken regnes ut for hvert år.
const HDAG=new Map;
function hdAar(y){
  if(HDAG.has(y))return HDAG.get(y);const a=y%19,b=Math.floor(y/100),c=y%100,d=Math.floor(b/4),e=b%4,g=Math.floor((8*b+13)/25),h=(19*a+b-d-g+15)%30,i=Math.floor(c/4),k=c%4,l=(32+2*e+2*i-h-k)%7,m=Math.floor((a+11*h+19*l)/433),mn=Math.floor((h+l-7*m+90)/25),dg=(h+l-7*m+33*mn+19)%32,M={};
  const sett=(o,n,s=n)=>{const t=new Date(y,mn-1,dg+o);M[key(+t)]=[n,s]},fast=(k,n,s=n)=>{M[`${y}-${k}`]=[n,s]};
  sett(-3,'Maundy Thursday','Easter');sett(-2,'Good Friday','Easter');sett(-1,'Easter Saturday','Easter');sett(0,'Easter Sunday','Easter');sett(1,'Easter Monday','Easter');sett(39,'Ascension Day');sett(49,'Whit Sunday','Whitsun');sett(50,'Whit Monday','Whitsun');
  fast('01-01','New Year’s Day','New Year');fast('05-01','Labour Day');fast('05-17','Constitution Day');fast('12-24','Christmas Eve','Christmas');fast('12-25','Christmas Day','Christmas');fast('12-26','Boxing Day','Christmas');fast('12-31','New Year’s Eve','New Year');HDAG.set(y,M);return M;
}
const helligdag=k=>hdAar(+k.slice(0,4))[k]||null;
// Dagene i grafen som er helligdager, samlet når de ligger ved siden av hverandre: {i, j, n}.
function gtHellig(B,D){
  if(D.dg!==1)return[];const L=[];B.forEach((b,i)=>{const h=b.a===b.b&&helligdag(dagNk(b.a));if(!h)return;const s=L.at(-1);if(s&&s.j===i-1&&s.s===h[1]){s.j=i;s.N.push(h[0])}else L.push({i,j:i,s:h[1],N:[h[0]]})});return L;
}
/* ---------- Hjelp ---------- */
// Hvor en dag ligger i grafen, også når hvert punkt er flere dager. 0 til 100.
const gtX=(B,D,k)=>{let i=B.findIndex(p=>k<=p.a&&k>=p.b);if(i<0)i=k>B[0].a?0:B.length-1;const p=B[i];return D.x(Math.max(0,Math.min(B.length-1,i+(p.a-k+.5)/(p.a-p.b+1)-.5)))};
const gtSpenn=B=>[Math.min(B[0].a,Math.max(0,age())),B.at(-1).b],gtMin=(k,f)=>k?mins(k,f):iDag(f);
// Spillet du brukte mest tid på den dagen. Er to like, vinner det du spilte først.
function gtVinner(b,f){
  const L=rank(group(b.a,b.b,f,'a')).filter(x=>x[1]>=1);if(!L.length)return'';const T=L.filter(x=>Math.abs(x[1]-L[0][1])<.5).map(x=>x[0]);if(T.length<2)return L[0][0];
  const a=+dayAt(b.a),e=+dayAt(b.b-1);return gameSess().filter(s=>s.s>=a&&s.s<e&&T.includes(s.n)).sort((p,q)=>p.s-q.s)[0]?.n||T[0];
}
// Strekket av n dager på rad med mest tid: {a, b, m}, i dager siden.
function gtStrekk(B,f,n){
  const[a,b]=gtSpenn(B);n=Math.max(2,Math.min(n,a-b));if(a-b<2)return null;let s=0,best=null;for(let k=a;k>=b;k--){s+=gtMin(k,f);if(k<=a-n)s-=gtMin(k+n,f);if(k<=a-n+1&&(!best||s>best.m+.01))best={a:k+n-1,b:k,m:s}}return best&&best.m>=1?best:null;
}
const gtDato=k=>k?fmt(dayAt(k),SH):'today',gtEt=(a,b)=>a===b?gtDato(a):`${gtDato(a)} to ${gtDato(b)}`;
// De største dagene i grafen, størst først.
function gtTopper(B,f){const[a,b]=gtSpenn(B),L=[];for(let k=a;k>=b;k--){const m=gtMin(k,f);if(m>=1)L.push([k,m])}return L.sort((p,q)=>q[1]-p[1]||p[0]-q[0]).slice(0,5)}
// Minuttene før og etter klokka 17 i hvert punkt. Timer uten kjent klokkeslett er ikke med.
function gtKveld(B,D){
  const for17=B.map(()=>0),etter=B.map(()=>0);if(!B.length)return{for17,etter};const[a,b]=gtSpenn(B);
  for(const[k,n,h,m]of timeData(dagNk(a),dagNk(b))){if(h<0||!med(n,'Spill',D.f))continue;const d=-until(k),i=B.findIndex(p=>d<=p.a&&d>=p.b);if(i>=0)(h>=17?etter:for17)[i]+=m}return{for17,etter};
}
const gtPros=(b,f)=>{const t=b.a===b.b?gtMin(b.a,''):span(b.a,b.b,'');return t>=1?Math.min(100,Math.round(b.m/t*100)):null};
const gtUker=B=>[3,2,1].filter(u=>age()>=u*7+6).map(u=>({u,V:B.map(b=>b.a+u*7)}));
function gtRammer(B){
  const[a,b]=gtSpenn(B),fra=dagNk(a),til=dagNk(b),L=[];for(let y=+fra.slice(0,4);y<=+til.slice(0,4);y++)L.push(...aaretsRammer(String(y)).filter(r=>r.k>=fra&&r.k<=til&&!uten.has(r.n)));return L.sort((p,q)=>p.k<q.k?-1:p.k>q.k?1:p.r[1]-q.r[1]);
}
/* ---------- Tegningen ---------- */
const gtPaa=(D,k)=>D.G.til.includes(k);
// Høyden tilleggene trenger, så ingen av ukene går over kanten, og flaggene får plass over kurven.
const gtTopp=(B,D)=>gtPaa(D,'k')&&gtRammer(B).length?Math.max(...B.map(D.val))*1.35:gtPaa(D,'4')&&B.length===7&&D.dg===1?Math.max(0,...gtUker(B).flatMap(x=>x.V.map(k=>mins(k,D.f)))):0;
// Kurvene inne i tegningen.
function gtSvg(B,D,y){
  let h='';if(gtPaa(D,'4')&&B.length===7&&D.dg===1)h+=gtUker(B).map(({u,V})=>`<path class="gu4" style="--u:${u}" d="${curve(V.map((k,i)=>[D.x(i),y(mins(k,D.f))]))}"/>`).join('');
  if(gtPaa(D,'e')){const K=gtKveld(B,D),V=D.G.kv==='for'?K.for17:K.etter,P=V.map((m,i)=>[D.x(i),y(D.jevn?m*D.dg/(B[i].a-B[i].b+1):m)]);if(D.G.kv!=='alle'&&!D.s)h+=`<path class="gkf" d="${curve(P)}L${P.at(-1)[0]} 100L${P[0][0]} 100Z"/><path class="c" d="${curve(P)}"/>`}
  if(gtPaa(D,'s')){const S=gtSum(B),M=Math.max(1,S.at(-1));h+=`<path class="gsu" d="M${S.map((m,i)=>`${D.x(i)} ${100-m/M*88}`).join('L')}"/>`}
  return h;
}
const gtSum=B=>{let s=0;return B.map(b=>s+=b.no?0:b.m)};
// Alt som ligger oppå: ikonene, tallene, feltene og flaggene.
function gtPynt(B,D,y){
  if(page!=='spill'||iGraf.length||B.some(b=>b.l===''))return'';const T=k=>gtPaa(D,k),n=B.length,smal=innerWidth<=600,[a,b0]=gtSpenn(B);let h='';const hd=gtHellig(B,D);
  if(T('x'))h+=hd.map(s=>{const v=Math.max(0,D.x(s.i)-D.br/2),e=Math.min(100,D.x(s.j)+D.br/2);return`<i class="ghf" style="left:${v}%;width:${e-v}%"><b>${esc(s.s)}</b></i>`}).join('');
  if(n<=31)h+=hd.map(s=>{const m=(D.x(s.i)+D.x(s.j))/2;return`<span class="ghn ${m>88?'h':m<12?'v':''}" style="left:${m}%">${esc(s.N.length===1&&(s.j-s.i||n<=14)?s.N[0]:s.s)}</span>`}).join('');
  if(T('g')){const s=gtDrar?.s||gtStrekk(B,D.f,D.G.strekk);if(s){const v=Math.max(0,gtX(B,D,s.a)),e=Math.min(100,gtX(B,D,s.b));h+=`<i class="gsf" style="left:${v}%;width:${Math.max(.5,e-v)}%"></i>${[['v',v],['h',e]].map(([k,x])=>`<b class="gsh" style="left:${x}%" data-gst="${k}" tabindex="0" role="slider" aria-label="Days in a row" aria-valuemin="2" aria-valuemax="${Math.max(2,a-b0)}" aria-valuenow="${s.a-s.b+1}" aria-valuetext="${fl(s.a-s.b+1,'day')}, ${dur(s.m)}" data-tip="Drag to choose how many days"></b>`).join('')}`}}
  const plass=T('t')||T('s')||T('p')||T('n')||T('4')||T('e')||D.dg!==1||n>(smal?7:14);
  if(!plass)h+=B.map((b,i)=>{const w=b.no?'':gtVinner(b,D.f);return w?`<span class="gvi" style="left:${D.x(i)}%;top:${y(D.val(b))}%">${ico(w)}</span>`:''}).join('');
  if(T('p')){const tynn=Math.ceil(n/(smal?6:14));h+=B.map((b,i)=>{const p=b.no||(n-1-i)%tynn?null:gtPros(b,D.f);return p===null?'':`<i class="pk" style="left:${D.x(i)}%;top:${y(D.val(b))}%"></i><span class="gpp ${i?i===n-1?'h':'':'v'}" style="left:${D.x(i)}%;top:${y(D.val(b))}%">${p}%</span>`}).join('')}
  if(T('n'))h+=gtTopper(B,D.f).map(([k,m],j)=>{const i=B.findIndex(p=>k<=p.a&&k>=p.b),L=rank(group(k,k,D.f,'a')).filter(x=>x[1]>=1).slice(0,5);return i<0?'':`<button class="gtn" data-do="ukokt" data-id="${dagNk(k)}" style="left:${gtX(B,D,k)}%;top:${y(D.val(B[i]))}%" data-tip="${esc(`${k?fmt(dayAt(k),{weekday:'short',day:'numeric',month:'long'}):'Today'}\t${dur(m)}${L.map(([g,q])=>`\n\u0001${g}\t${dur(q)}`).join('')}`)}">${j+1}</button>`}).join('');
  if(T('s')){const S=gtSum(B),M=Math.max(1,S.at(-1)),I=[...new Set([0,Math.round((n-1)/3),Math.round((n-1)*2/3),n-1])];h+=I.map(i=>`<span class="gsn ${i?i===n-1?'h':'':'v'}" style="left:${D.x(i)}%;top:${100-S[i]/M*88}%">${i<n-1&&S[i]>=600?heleTimer(S[i]):dur(S[i])}</span>`).join('')}
  if(T('e')&&D.s&&D.G.kv!=='alle'){const K=gtKveld(B,D),V=D.G.kv==='for'?K.for17:K.etter;h+=V.map((m,i)=>m>=1?`<i class="gsl gks" style="left:${D.x(i)-D.br*(D.G.f?.02:.3)}%;width:${D.br*(D.G.f?.4:.6)}%;top:${y(D.jevn?m*D.dg/(B[i].a-B[i].b+1):m)}%"></i>`:'').join('')}
  if(T('k')){const bred=Math.max(300,($('main').clientWidth||900)*(innerWidth>1000?.6:.86)),R=gtRammer(B),rader=[-1e9,-1e9,-1e9];let borte=0;h+=R.map(r=>{const x=gtX(B,D,-until(r.k)),px=x/100*bred,w=132,v=Math.min(px,bred-w),j=rader.findIndex(e=>v>=e+6);if(j<0){borte++;return''}rader[j]=v+w;const i=B.findIndex(p=>-until(r.k)<=p.a&&-until(r.k)>=p.b);return`<i class="gfs" style="left:${x}%;top:${j*30}px;height:calc(${Math.max(0,y(D.val(B[Math.max(0,i)])))}% - ${j*30}px)"></i><span class="gff ${px>bred-w?'h':''}" style="left:${x}%;top:${j*30}px" data-tip="${esc(`${vis(r.n)} in ${r.r[0].toLowerCase()}\n${jDag(r.k)}`)}">${ico(r.n)}${kfIkon(r.r)}${r.r[0]}, ${r.r[1]} h</span>`}).join('')+(borte?`<span class="gfb">and ${borte} more</span>`:'')}
  return h;
}
// Klassene som sier at vanlige kurver skal være grå, og at det trengs plass under.
const gtKlasse=(B,D)=>[gtPaa(D,'e')&&D.G.kv!=='alle'?'gdemp':'',page==='spill'&&!iGraf.length&&B.length<=31&&gtHellig(B,D).length?'ghp':''].filter(Boolean).join(' ');
// Linjen over grafen: hvem som ledet, og det tilleggene kom fram til.
function gtLinje(B,D){
  if(page!=='spill'||iGraf.length||D.G.v==='l')return'';const T=k=>gtPaa(D,k),V=[],H=[],tot=add(B.map(b=>b.m)),smal=innerWidth<=600;
  if(D.dg===1&&B.length<=(smal?7:14)&&!['t','p','n','4','e','s'].some(T)){const N=new Map;for(const b of B){const w=b.no?'':gtVinner(b,D.f);if(w)N.set(w,(N.get(w)||0)+1)}if(N.size)V.push(...rank(N).slice(0,3).map(([n,d])=>`<span class="glv">${ico(n)}<b>${esc(vis(n))}</b>${fl(d,'day')}</span>`))}
  if(T('p')){const pc=add(B.map(b=>b.a===b.b?gtMin(b.a,''):span(b.a,b.b,'')));if(pc>=1)V.push(`<span><b>${Math.min(100,Math.round(tot/pc*100))}%</b>of your PC time was games</span>`)}
  if(T('n'))V.push('<span>Your biggest days, press a number</span>');
  if(T('g')){const s=gtDrar?.s||gtStrekk(B,D.f,D.G.strekk);if(s)V.push(`<span>${gtDrar?.s?'':'Best '}${fl(s.a-s.b+1,'day')} in a row <b>${gtEt(s.a,s.b)}</b><b class="gtb">${dur(s.m)}</b></span>`)}
  if(T('e')){const K=gtKveld(B,D),q=add(D.G.kv==='for'?K.for17:K.etter);V.push(gtSs('Time of the day','gkveld',[['alle','All day'],['for','Before 17:00'],['etter','After 17:00']],D.G.kv));if(D.G.kv!=='alle')H.push(`<span><b>${dur(q)}</b>of ${dur(tot)}</span>`)}
  if(T('s'))H.push(`<span class="gls"><i></i>Added up <b>${dur(tot)}</b></span>`);
  if(T('4')&&B.length===7&&D.dg===1&&D.G.uker!=='d')V.push(...gtUker(B).map(({u,V})=>`<span class="gl4" style="--u:${u}"><i></i>${pspenn(dagNk(V[0]),dagNk(V.at(-1)))}</span>`));
  if(T('k')){const n=gtRammer(B).length;V.push(`<span>${n?fl(n,'new frame'):'No new frames in these days'}</span>`)}
  if(T('x')&&!gtHellig(B,D).length)V.push(`<span>${D.dg===1?'No holidays in these days':'Holidays show when the graph has one point per day'}</span>`);
  return V.length||H.length?`<div class="gtx"><div>${V.join('')}</div>${H.length?`<div>${H.join('')}</div>`:''}</div>`:'';
}
// De fire ukene ved siden av hverandre, med samme høyde.
function gtFire(B,D){
  if(!gtPaa(D,'4')||D.G.uker!=='d'||D.G.v==='l'||B.length!==7||D.dg!==1||page!=='spill')return'';const U=[...gtUker(B).map(x=>x.V),B.map(b=>b.a)],M=Math.max(1,...U.flat().map(k=>gtMin(k,D.f)));
  return`<div class="gt4">${U.map((V,j)=>`<div class="${j===U.length-1?'na':''}"><p><span>${pspenn(dagNk(V[0]),dagNk(V.at(-1)))}</span><b>${dur(add(V.map(k=>gtMin(k,D.f))))}</b></p>${spark(V.map(k=>gtMin(k,D.f)),'var(--acc)',M)}<p class="gtd" aria-hidden="true">${V.map(k=>`<span>${fmt(dayAt(k),{weekday:'narrow'})}</span>`).join('')}</p></div>`).join('')}</div>`;
}
/* ---------- Dra i kanten av de beste dagene ---------- */
let gtDrar=null;
document.addEventListener('pointerdown',e=>{const h=e.button===0&&e.target.closest?.('.gsh');if(!h||!GRAF)return;e.preventDefault();e.stopPropagation();const s=gtStrekk(GRAF,uten.size?'v:Spill':'c:Spill',grafLest().strekk);if(s)gtDrar={k:h.dataset.gst,s,r:$('plot').getBoundingClientRect()}},true);
document.addEventListener('pointermove',e=>{
  if(!gtDrar)return;const[a,b]=gtSpenn(GRAF),f=uten.size?'v:Spill':'c:Spill',k=Math.max(b,Math.min(a,Math.round(a-(e.clientX-gtDrar.r.left)/gtDrar.r.width*(a-b)))),s={...gtDrar.s};if(gtDrar.k==='v')s.a=Math.max(s.b+1,k);else s.b=Math.min(s.a-1,k);
  if(s.a===gtDrar.s.a&&s.b===gtDrar.s.b)return;s.m=0;for(let q=s.a;q>=s.b;q--)s.m+=gtMin(q,f);gtDrar.s=s;tip.hidden=true;draw();
});
for(const t of['pointerup','pointercancel','blur'])addEventListener(t,()=>{if(!gtDrar)return;const s=gtDrar.s;gtDrar=null;tsDro=true;grafLagre({strekk:s.a-s.b+1});draw()});
document.addEventListener('keydown',e=>{const h=e.target.closest?.('.gsh');if(!h||!/^Arrow/.test(e.key))return;e.preventDefault();const s=gtStrekk(GRAF,uten.size?'v:Spill':'c:Spill',grafLest().strekk),[a,b]=gtSpenn(GRAF);if(!s)return;const ut=h.dataset.gst==='v'?/Left|Up/:/Right|Up/,n=Math.max(2,Math.min(a-b,s.a-s.b+1+(ut.test(e.key)?1:-1)));grafLagre({strekk:n});draw();document.querySelector(`.gsh[data-gst=${h.dataset.gst}]`)?.focus({preventScroll:true})});
const GTDO={gtil:k=>{const T=grafLest().til;grafLagre({til:T.includes(k)?T.filter(x=>x!==k):[...T.filter(x=>!gtSamme(x,k)),k].slice(-GTMAKS)});iGraf=[];tallV='';draw()},gfoer:()=>{grafLagre({foer:!grafLest().foer});iGraf=[];draw()},gkveld:k=>{grafLagre({kv:k});draw()},guker:k=>{grafLagre({uker:k});draw()}};
