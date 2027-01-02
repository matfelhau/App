/* Siden Compare: to til fire spill side om side, eller det samme i to måneder, og parene du har tatt vare på. Settes inn foran start.js av build.py. */
// store.par=[{id, n: to til fire spill, w: seierne blant Your graphs, l: hvem som ledet blant Your graphs}], høyst fem.
const PARMAKS=5;
let cmVis='spill',cmUke='',cmDager='snitt',cmLed='l',cmDiff=false,cmG='',cmM=['',''];
function renskPar(s){
  if(s.par===undefined)return;const T=new Set;
  s.par=(Array.isArray(s.par)?s.par:[]).filter(p=>p&&typeof p.id==='string'&&Array.isArray(p.n)).map(p=>({id:p.id,n:[...new Set(p.n.filter(x=>typeof x==='string'&&x))].slice(0,4),w:p.w!==false,l:p.l===true})).filter(p=>p.n.length>1&&!T.has(p.id)&&T.add(p.id)).slice(0,PARMAKS);
}
const parLikt=(a,b)=>a.length===b.length&&a.every(n=>b.includes(n)),parHer=V=>(store.par||[]).find(p=>parLikt(p.n,V)),parNavn=Q=>{const N=Q.map(hvNavn);return N.length===2?N.join(' vs '):N.length===3?N.join(', '):`${N[0]} and ${N.length-1} more`};
// Par med et spill som er skjult eller borte, vises ikke før spillet er tilbake.
const parSynlige=()=>{if(!store.par?.length)return[];const fins=hvFinnes();return store.par.filter(p=>p.n.every(fins))};
/* ---------- Regningen ---------- */
// Summen dag for dag for hvert spill, fra den første dagen ett av dem ble spilt. Timene fra før MAYA er med fra start, så summen til slutt er den samme som øverst på siden. Ledelsen teller som byttet når den nye lederen kommer minst en time foran.
const hvFoer=n=>{let m=0;for(let k=Math.max(0,age());k>=0;k--)m+=mins(k,toFilter(n));m=hvTall(n).m-m;return m<1?0:m};
function ledelse(N,fra=''){
  const F=N.map(forsteDag).filter(Boolean).sort();if(!F.length)return null;const k0=-until(F[0]<fra?fra:F[0]),S=N.map(n=>fra?0:hvFoer(n)),D=N.map(()=>[]),foran=N.map(()=>0),bytter=[];let leder=-1,start=-1,ny=-1;
  for(let k=k0;k>=0;k--){const i=k0-k;N.forEach((n,j)=>{S[j]+=mins(k,toFilter(n));D[j].push(S[j])});
    const top=Math.max(...S),L=S.map((v,j)=>top-v<1?j:-1).filter(j=>j>=0);if(L.length>1){ny=-1;continue}const j=L[0];foran[j]++;
    if(j===leder){ny=-1;continue}if(ny!==j){ny=j;start=i}const nest=Math.max(...S.filter((_,q)=>q!==j));if(top-nest>=60){if(leder>=0)bytter.push({i:start,j});leder=j;ny=-1}}
  return{k0,D,foran,bytter,leder};
}
// Linjen under tittelen: hvem som leder foran nummer to, i sekunder når et av de to er åpent.
// Forskjellen mellom to tider, regnet av minuttene som står på siden. Fra 100 timer vises bare hele timer, og da regnes den fra tallene på siden, så 1 555 h mot 1 380 h er 175 h.
const cmVist=m=>m>=6000&&!egenTid(visMin(m))?Math.floor(visMin(m)/60)*60:visMin(m),cmSkiller=(a,b)=>{const d=Math.abs(visDiff(a,b));return d>=6000?Math.max(6000,Math.abs(cmVist(a)-cmVist(b))):d};
const cmForsprang=(a,b)=>Math.sign(visDiff(a,b))*cmSkiller(a,b);
function cmForan(X){
  const[a,b]=[...X].sort((x,y)=>y.m-x.m),G=cur?[a.n,b.n].filter(n=>teller(toFilter(n))):[],her=G.length===1?G[0]:'',ekstra=her?livSek(toFilter(her))-mins(0,toFilter(her))*60:0,s=Math.floor(a.m*60+(her===a.n?ekstra:0)-b.m*60-(her===b.n?ekstra:0)+1e-4),t=dur(cmSkiller(a.m+(her===a.n?ekstra:0)/60,b.m+(her===b.n?ekstra:0)/60));
  if(!her)return CMV.peri==='alt'&&page==='to'&&cmVis==='spill'?'':/* Det store feltet under sier det samme. */`<span>${!visDiff(a.m,b.m)?`${hvE(a.n)} and ${hvE(b.n)} are level in total`:`<b>${hvE(a.n)}</b> ${n1(a.n)} ${t} ahead of ${hvE(b.n)} in total`}</span>`;
  const tall=s<60?'less than a minute':egenTid(Math.floor(s/60))||(s<90||s>=36e4?t:`<span class="lvt ${her===b.n?'lvned':''} ${s<3600?'u':''}" style="--fra:${s}"><span class="lvs">${t}</span><i class="lvk"></i></span>`);
  return`<i class="cmp"></i><span>${her===ALLE?'A game':esc(hvType(her)?visT(her.slice(2)):vis(cur.n))} is running</span><b class="cmt">${tall}</b><span>${her===a.n?`ahead of ${hvE(b.n)}`:`behind ${hvE(a.n)}`}</span>`;
}
const n1=n=>n===ALLE||hvLag(n)?'are':'is',cmDagSeire=(V,alder)=>{const S=[0,0];for(let k=alder;k>=0;k--){const d=mins(k,toFilter(V[0]))-mins(k,toFilter(V[1]));if(d>=1)S[0]++;else if(d<=-1)S[1]++}return S};
/* ---------- Delene for to spill ---------- */
function cmUker(V,F,alder){
  const U=buckets('u').filter(b=>b.b<=alder),M=U.map(b=>V.map(n=>visMin(span(b.a,b.b,toFilter(n))))),åpen=U.findIndex(b=>key(dayAt(b.a))===cmUke);
  let ut='';if(åpen>=0){const b=U[åpen],m=M[åpen],man=dayAt(b.a),dow=(man.getDay()+6)%7,D=Array.from({length:7},(_,i)=>{const k=b.a+dow-i;return k<0||k>age()?null:V.map(n=>mins(k,toFilter(n)))}),top=Math.max(1,...D.flatMap(d=>d||[0])),d=Math.abs(m[0]-m[1]);
    ut=`<div class="cmu"><div><b>${pspenn(key(dayAt(b.a+dow)),key(dayAt(b.a+dow-6)))}</b><span class="m">${m[0]===m[1]?'Level':`${hvE(V[m[0]>m[1]?0:1])} by ${dur(d)}`}</span></div>${cmSoyler(D,V,F,top,i=>fmt(dayAt(b.a+dow-i),{weekday:'long',day:'numeric',month:'long'}))}</div>`}
  return cmSeire(V,F,U,M,åpen,ut);
}
const cmSoyler=(D,[A,B],F,top,navn,ekstra='')=>`<div class="tdg ${ekstra?'medsk':''}">${ekstra}${WD.map((w,i)=>{const d=D[i]||[0,0];return`<div tabindex="0" role="img" data-tip="${esc(navn(i)+(D[i]?`\n${hvTip(A)}\t${dur(d[0])}\n${hvTip(B)}\t${dur(d[1])}`:'\nNothing tracked'))}"><div>${[0,1].map(q=>`<i style="height:${d[q]/top*100}%;background:${F[q]}"></i>`).join('')}</div><span class="m">${w}</span></div>`}).join('')}</div>`;
// Timene på døgnet. Den lengste pausen uten spilling klippes bort, så kvelden henger sammen også når den går over midnatt.
function cmTimer(V,F,alder){
  const uker=`Last ${fl(Math.max(1,Math.min(12,Math.ceil(alder/7))),'week')}`,sk=cmSkille(V,alder),T=V.map(hvTimer),brukt=T[0].map((x,i)=>x>=.5||T[1][i]>=.5),ant=brukt.filter(Boolean).length;if(!ant)return[uker,'',empty(V.every(hvOkt)?'No sessions in this time.':'Nothing in this time.')];
  const L=cmTimeRekka(T),n=L.length,top=Math.max(1,...T.flat()),v=[0,1].map(i=>T[i].filter((x,h)=>x-T[1-i][h]>=.5).length),q=v[0]>=v[1]?0:1;
  return[v[0]===v[1]?`Both lead ${fl(v[0],'hour')}, ${uker.toLowerCase()}`:`${hvE(V[q])} leads ${v[q]} of ${fl(ant,'hour')}, ${uker.toLowerCase()}`,'',`<div class="cmd ${sk?.hva==='time'?'medsk':''}">${cmRamme(sk,'time',n,F)}${L.map((h,i)=>{const a=T[0][h],b=T[1][h],bl=(x,y)=>y-x>=.5;return`<div tabindex="0" role="img" data-tip="${esc(`${p2(h)}:00 to ${p2((h+1)%24)}:00\n${hvTip(V[0])}\t${dur(a)}\n${hvTip(V[1])}\t${dur(b)}`)}"><u><i class="${bl(a,b)?'cmbl':''}" style="--c:${F[0]};height:${a/top*100}%"></i></u><u><i class="${bl(b,a)?'cmbl':''}" style="--c:${F[1]};height:${b/top*100}%"></i></u><span class="m">${n<=15||i%2===0?p2(h):''}</span></div>`}).join('')}</div>`];
}
function cmUkedager(V,F,alder){
  const sk=cmSkille(V,alder),knapp=`<div class="ss" role="group" aria-label="Show">${[['snitt','Average'],['dag','Day by day']].map(([k,t])=>`<button data-do="cmdager" data-id="${k}" aria-pressed="${cmDager===k}">${t}</button>`).join('')}</div>`;
  if(cmDager==='snitt'){const uk=cmUkesnitt(V,alder);return['Average per weekday',knapp,cmSoyler(WD.map((_,i)=>[uk[0][i],uk[1][i]]),V,F,Math.max(1,...uk.flat()),i=>fmt(new Date(2024,0,1+i),{weekday:'long'}),cmRamme(sk,'dag',7,F))]}
  const dow=(dayAt(0).getDay()+6)%7,k0=dow+28;let begge=0,n=0;
  const R=Array.from({length:35},(_,i)=>{const k=k0-i;if(k<0)return'<i class="cmx"></i>';const d=dayAt(k),full=fmt(d,{weekday:'long',day:'numeric',month:'long'});if(k>alder)return`<i class="cmx cmf" data-tip="${esc(full)}\nBefore MAYA started tracking"></i>`;
    const m=V.map(x=>mins(k,toFilter(x))),s=m.map(x=>x>=1);n++;if(s[0]&&s[1])begge++;return`<i tabindex="0" role="img" class="${s[0]&&s[1]?'cmb':s[0]||s[1]?'cme':''}" style="--a:${F[0]};--b:${F[1]};--c:${s[0]?F[0]:F[1]}" data-tip="${esc(`${full}\n${hvTip(V[0])}\t${dur(m[0])}\n${hvTip(V[1])}\t${dur(m[1])}`)}">${d.getDate()}</i>`}).join('');
  return[`${V.every(hvOkt)?'You played both':'Both'} on ${begge} of the last ${fl(n,'day')}`,knapp,`<div class="cmr">${WD.map(w=>`<span class="m">${w}</span>`).join('')}${R}</div>`];
}
// Forspranget gjennom hele tiden, med dagene de byttet plass. Samme regning som ledelse() gir for flere spill.
function cmLedet(V,F){
  const L=ledelse(V);if(!L||L.D[0].length<2)return'';const n=L.D[0].length,ut=Math.max(1,Math.ceil(n/140)),I=[];for(let i=n-1;i>=0;i-=ut)I.unshift(i);if(I[0])I.unshift(0);const d=L.D[0].map((x,i)=>cmForsprang(x,L.D[1][i])),dato=(i,o={})=>fmt(dayAt(L.k0-i),{day:'numeric',month:'long',...(dayAt(L.k0-i).getFullYear()===dayAt(0).getFullYear()?{}:{year:'numeric'}),...o}),x=i=>i/(n-1)*100,smal=($('main').clientWidth||900)<620;
  const lead=cmLed==='l',Y=lead?d:L.D.flat(),mx=Math.max(0,...Y),mn=Math.min(0,...Y),[st]=linjeAkse(Math.max(20,mx,-mn),true),opp=Math.max(st,Math.ceil(mx/st)*st),ned=mn<0?Math.ceil(-mn/st)*st:0,y=v=>(opp-v)/(opp+ned)*100,bane=D=>'M'+I.map(i=>`${x(i).toFixed(2)} ${y(D[i]).toFixed(2)}`).join('L'),akse=v=>v?akseTid(Math.abs(v))||(st<60?Math.abs(v)+' min':nf(Math.abs(v)/60,1)+' h'):lead?'Even':'0 h';
  // Bare så mange lapper som får plass, de nyeste først. Strekene står på alle.
  const B=lead?L.bytter:[],vis=[];for(let i=B.length-1;i>=0&&vis.length<(smal?1:3);i--)if(vis.every(q=>x(B[q].i)-x(B[i].i)>=25))vis.push(i);
  const streker=[];for(let v=opp;v>=-ned-.1;v-=st)streker.push(v);const steg=Math.max(1,Math.ceil(I.length/(smal?4:8)));
  return`<section>${hdr('Who was ahead',L.bytter.length?`Changed ${L.bytter.length===1?'once':L.bytter.length===2?'twice':L.bytter.length+' times'}`:'',`<div class="ss" role="group" aria-label="Show">${[['l','Lead'],['t','Totals']].map(([k,t])=>`<button data-do="cmled" data-id="${k}" aria-pressed="${cmLed===k}">${t}</button>`).join('')}</div>`)}${lead?'':toNokkel(V,F)}
  <div class="tog lin cml ${lead?'fors':''}">${streker.map(v=>`<div class="gl ${v?'':'null'}" style="bottom:auto;top:${y(v)}%"><em>${akse(v)}</em></div>`).join('')}<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${lead?`<clipPath id="cmo"><rect x="0" y="-5" width="100" height="${y(0)+5}"/></clipPath><clipPath id="cmn"><rect x="0" y="${y(0)}" width="100" height="110"/></clipPath>${['cmo','cmn'].map((k,q)=>`<g clip-path="url(#${k})"><path class="fl" style="fill:${F[q]}" d="${bane(d)}L100 ${y(0)}L0 ${y(0)}Z"/><path class="c" style="stroke:${F[q]}" d="${bane(d)}"/></g>`).join('')}`:V.map((_,q)=>`<path class="c" style="stroke:${F[q]}" d="${bane(L.D[q])}"/>`).join('')}</svg>
  ${B.map((b,q)=>`<i class="cmv" tabindex="0" role="img" aria-label="${hvE(V[b.j])} passed ${dato(b.i)}" data-cmsn="${L.k0-b.i}|${b.j}" style="left:${x(b.i)}%;--c:${F[b.j]}"></i>${vis.includes(q)?`<span class="cmw ${x(b.i)>78?'h':''}" style="left:${x(b.i)}%">${hvIko(V[b.j])}<span><b class="el">${hvE(V[b.j])}</b><small class="m">Passed ${dato(b.i,{month:'short'})}</small></span></span>`:''}`).join('')}
  ${I.map((i,q)=>`<div class="col" tabindex="0" role="img" style="left:${x(i)}%;width:${100/Math.max(1,I.length-1)}%" data-tip="${esc(`${i===n-1?'Today':dato(i)}\n${hvTip(V[0])}\t${dur(L.D[0][i])}\n${hvTip(V[1])}\t${dur(L.D[1][i])}\n${Math.abs(d[i])<1?'Level':`${hvNavn(V[d[i]>0?0:1])} ahead by\t${dur(Math.abs(d[i]))}`}`)}">${(I.length-1-q)%steg?'':`<s>${i===n-1?'Today':fmt(dayAt(L.k0-i),n>330?{month:'short',year:'numeric'}:SH)}</s>`}</div>`).join('')}</div></section>`;
}
/* ---------- Tabellen for tre og fire ---------- */
function cmTabell(V,F,X,T7,TA){
  const d=v=>v>=1?dur(v):'–',t=v=>nf(v),A=Math.max(0,age())+1,okt=V.every(hvOkt),R=[[cmOmT('all time'),X.map(x=>cmOm(x.m,A)),d],[cmOmT('last 7 days'),T7.map(x=>cmOm(x.m,Math.min(7,A))),d],...(okt?[['Longest session',TA.map(x=>x.l),d],['Average session',TA.map(x=>x.s),d],['Sessions',TA.map(x=>x.o),t]]:[['Biggest day',TA.map(x=>x.st),d]]),[okt?'Days played':'Days used',TA.map(x=>x.d),t],['Most days in a row',X.map(x=>x.best),t]].map(([n,L,f])=>[n,L.map(f===d?visMin:Math.round),f]); // tiden rundes som ellers, så snittet er det samme her som med to spill
  const forskj=(v,a,f)=>v===a?'Same':`${v>a?'+':'−'}${f(f===d?cmSkiller(v,a):Math.abs(v-a))}`;
  return`<section class="cmtb"><table><thead><tr><th scope="col"><label><input type="checkbox" class="sw" id="cmdiff" aria-label="Show differences" ${cmDiff?'checked':''}><span>${cmDiff?`Difference from ${hvE(V[0])}`:'Show differences'}</span></label></th>${V.map(n=>`<th scope="col"><span>${hvIko(n)}<span class="el">${hvE(n)}</span></span></th>`).join('')}</tr></thead><tbody>${R.map(([n,L,f])=>{const top=Math.max(...L),en=top>0&&L.filter(x=>x===top).length===1;return`<tr><th scope="row">${n}</th>${L.map((v,i)=>{const m=en&&v===top;return`<td>${cmDiff&&i?`<span class="${v>L[0]?'cmpl':'m'}">${forskj(v,L[0],f)}</span>`:`<span class="${m&&!cmDiff||cmDiff?'cmb1':''}">${f(v)}</span>${m&&!cmDiff?`<i style="background:${F[i]}" role="img" aria-label="Most"></i>`:''}`}</td>`}).join('')}</tr>`}).join('')}</tbody></table></section>`;
}
/* ---------- To måneder ---------- */
// Måneden slik den står i et valg. Boksene er like brede, bredt nok til det lengste navnet, så ingenting ved siden av flytter seg når du velger en annen.
const mndNavn=m=>fmt(from(m+'-01'),{month:'long',...(m.slice(0,4)===iAar()?{}:{year:'numeric'})});let mndB=['',0];
function mndBredde(L){
  const T=L.map(mndNavn),nok=T.join('|')+document.fonts.check('13.5px Geist');
  if(mndB[0]!==nok){const c=document.createElement('canvas').getContext('2d');c.font='13.5px Geist,"Segoe UI",system-ui,sans-serif';mndB=[nok,Math.ceil(Math.max(0,...T.map(t=>c.measureText(t).width)))]}return mndB[1];
}
const mndAlle=()=>{const nå=key(Date.now()).slice(0,7),alder=age(),først=alder<0?nå:key(dayAt(alder)).slice(0,7),L=[];for(let m=nå;m>=først;m=mndFlytt(m,-1))L.push(m);return L};
// Plassen raden med valg kan trenge i hodet: det bredeste spillet, «vs» og to måneder. Da avgjør vinduet hvor tett fanene står, ikke hva du har valgt.
const cmRad=()=>{const L=mndAlle();return L.length<2?0:368+2*mndBredde(L)};
// Hva Months og Years handler om: alle spill, ett spill eller en type.
const cmSpillValg=n=>`<span class="bt sel medspill">${hvIko(n)}<select id="cmg" aria-label="What to compare"><button><selectedcontent></selectedcontent></button><option value="" ${n===ALLE?'selected':''}>All games</option>${hvLag(n)?`<option value="${esc(n)}" selected>${hvE(n)}</option>`:''}${toNavn().map(q=>`<option value="${esc(q)}" ${q===n?'selected':''}>${hvE(q)}</option>`).join('')}${hvAndre([ALLE],n)}</select>${ic('chevron-down')}</span>`;
function cmMaaneder(){
  const nå=key(Date.now()),alder=age(),L=mndAlle();
  if(L.length<2)return['Added up day by day','',`<section>${tomSide('calendar','Two months are needed','Come back next month, and you can compare it with this one.')}</section>`];
  const n=cmG&&hvFinnes()(cmG)?cmG:ALLE,okt=hvOkt(n),f=toFilter(n);let[A,B]=cmM;if(!L.includes(B))B=L[0];if(!L.includes(A)||A===B)A=L[Math.min(L.length-1,L.indexOf(B)+1)];if(A===B)A=L[L.indexOf(B)-1];cmM=[A,B];
  // Måneden som ikke er ferdig, måles mot de samme dagene i den andre. Er begge ferdige, er hele måneden med.
  const dager=m=>new Date(+m.slice(0,4),+m.slice(5),0).getDate(),sum=m=>{const k0=-until(m+'-01'),q=Math.min(dager(m),k0+1);let s=0;return Array.from({length:q},(_,i)=>s+=mins(k0-i,f))},a=sum(A),b=sum(B),halv=[A,B].some(m=>m===nå.slice(0,7)&&-until(m+'-01')+1<dager(m)),lik=halv?Math.min(a.length,b.length):31,na=Math.min(a.length,lik),nb=Math.min(b.length,lik),X=Math.max(dager(A),dager(B)),D=visDiff(b[nb-1],a[na-1]),år=A.slice(0,4)!==B.slice(0,4),nv=m=>fmt(from(m+'-01'),{month:'long',...(år?{year:'numeric'}:{})});
  // Dagene som er målt av de som sammenlignes. Måneden MAYA begynte i, har færre, og er ingen av dem målt, sies det ikke hvem som har mest.
  const målt=(m,q)=>Math.max(0,q-Math.max(0,-until(m+'-01')-Math.max(0,alder))),ma=målt(A,na),mb=målt(B,nb),kan=ma>0&&mb>0,tall=(m,q)=>{const k=-until(m+'-01');return toTall(n,k,k-q+1,true)},TB=tall(B,nb),TA=tall(A,na),far=n===ALLE?'var(--acc)':hvFarge(n),grå='light-dark(#a0a0aa,#7d7d88)',d=v=>v>=1?dur(v):'–';
  const top=Math.max(60,a.at(-1),b.at(-1)),st=[30,60,120,300,600,1200,3000,6000].find(s=>top/s<=5)||12000,Y=Math.ceil(top/st)*st,x=i=>i/(X-1)*100,y=m=>100-m/Y*100,bane=L=>'M'+L.map((m,i)=>`${x(i).toFixed(2)} ${y(m).toFixed(2)}`).join('L');
  const valg=(i,v)=>`<span class="bt sel"><i class="cmq" style="background:${i?far:grå}"></i><select id="cmm${i}" style="width:${mndBredde(L)+41}px" aria-label="${i?'Month':'Compared with'}"><button><selectedcontent></selectedcontent></button>${L.map(m=>{const k=-until(m+'-01');return`<option value="${m}" ${m===v?'selected':''}>${mndNavn(m)}<small>${d(span(k,Math.max(0,k-dager(m)+1),f))}</small></option>`}).join('')}</select>${ic('chevron-down')}</span>`;
  const spill=cmSpillValg(n),T=[far,grå];
  return[`${hvNavn(n)}, ${halv?`the first ${fl(lik,'day')} of each month`:'the whole of each month'}`,spill+valg(1,B)+'<span class="m">vs</span>'+valg(0,A),
  `<div class="tkr">${cmKort(okt?'Played':'Time',TB.m,TA.m,d,T)}${cmKort(okt?'Days played':'Days used',TB.d,TA.d,nf,T)}${okt?cmKort('Longest session',TB.l,TA.l,d,T)+cmKort('Average session',TB.s,TA.s,d,T):cmKort('Biggest day',TB.st,TA.st,d,T)+cmKort('Per day',TB.m/Math.max(1,mb),TA.m/Math.max(1,ma),d,T)}</div>
  <section class="cmmd">${CMV.mnd==='alle'?hdr('Added up, day by day',`${hvE(n)}, every month. Point at one to compare it with ${fmt(from(L[0]+'-01'),{month:'long'})}`,cmSs('Months','mnd',[['to','These two'],['alle','All months']]))+cmAlleMnd(L,f,far)+'</section>'+cmKlokka(n,A,B,far,grå,nv):`${hdr('Added up, day by day',!kan?'':Math.abs(D)<1?`The same${halv?` after ${fl(lik,'day')}`:''}`:`${nv(D<0?A:B)} had ${dur(cmSkiller(b[nb-1],a[na-1]))} more${halv?` after ${fl(lik,'day')}`:''}`,cmSs('Months','mnd',[['to','These two'],['alle','All months']]))}<div class="lg2"><span><i style="border-color:${far}"></i>${nv(B)} <b>${(mb?dur:d)(b[nb-1])}</b></span><span><i style="border-color:${grå}"></i>${nv(A)}${a.length>na?', same day':''} <b>${(ma?dur:d)(a[na-1])}</b></span></div>
  <div class="tog lin">${Array.from({length:Math.round(Y/st)+1},(_,i)=>`<div class="gl" style="bottom:${i*st/Y*100}%"><em>${akseTid(i*st)||(st<60?i*st+' min':nf(i*st/60)+' h')}</em></div>`).join('')}<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path class="fl" style="fill:${far}" d="${bane(b)}L${x(b.length-1)} 100L0 100Z"/><path class="c" style="stroke:${grå}" d="${bane(a)}"/><path class="c" style="stroke:${far}" d="${bane(b)}"/></svg>
  <i class="pk" style="border-color:${far};left:${x(b.length-1)}%;top:${y(b.at(-1))}%"></i>${Array.from({length:X},(_,i)=>`<div class="col" tabindex="0" role="img" style="left:${x(i)}%;width:${100/(X-1)}%" data-tip="Day ${i+1}\n${nv(B)}\t${i<b.length?dur(b[i]):'–'}\n${nv(A)}\t${i<a.length?dur(a[i]):'–'}">${i%5?'':`<s>${i+1}</s>`}</div>`).join('')}</div></section>${cmKlokka(n,A,B,far,grå,nv)}`}`];
}
// Fra Time and stats følger både spillene og tiden du ser på, med hit.
function cmFoelg(){const n=len()+pB();toG=n<=7?'7':n<=84?'12':'alt';const V=toValgt();if((cmVis==='mnd'||cmVis==='aar')&&V)cmG=V[0]}
/* ---------- Siden ---------- */
const forsteDag=n=>{const D=store.days,ett=n!==ALLE&&!hvType(n)&&!hvLag(n);return maalteDager().filter(ett?k=>D[k].a?.[n]>=1:k=>Object.keys(D[k].a||{}).some(x=>D[k].a[x]>=1&&hvMed(n,x))).sort()[0]};
const cmKort=(t,a,b,vis,F)=>`<div class="tok"><span class="m">${t}</span><div><b>${vis(a)}</b><b>${vis(b)}</b></div><u>${a+b>0?`<i style="flex:${a||.0001};background:${F[0]}"></i><i style="flex:${b||.0001};background:${F[1]}"></i>`:''}</u></div>`;
// Spill eller måneder. Står sist øverst til høyre, som fanene på de andre sidene, så de ikke flytter seg.
const CMSIDER=[['spill','Games'],['mnd','Months'],['aar','Years'],['dato','Any dates']],cmFane=()=>sideFaner('Compare','cmvis',cmVis,CMSIDER);
function toSide(){
  cmAdresse();  if(cmVis==='dato')return dpSide();
  toRydd();const V=toValgt();if(cmVis==='mnd'||cmVis==='aar'){const[s,x,h]=cmVis==='aar'?amSide():cmMaaneder();return['Compare',s,x+cmFane(),h]}
  if(!V)return['Compare','Everything side by side',cmFane(),`<section>${tomSide('gamepad-2','Two games are needed',`Play ${toNavn().length?'one more game':'two games'}, and you can see them side by side.`,seSpill)}</section>`];
  const F=ulikeFarger(V),X=V.map(hvTall),okt=V.every(hvOkt),alder=Math.max(0,age()),T7=V.map(n=>toTall(n,Math.min(6,alder),0)),TA=V.map(n=>toTall(n,alder,0)),to=V.length===2,[A]=V,d=v=>v>=1?dur(v):'–',N=toNavn(),mer=V.length<4&&N.length+hvProg().length>V.length;
  const g=toG==='7'?'d':toG==='12'?'u':alder<84?'u':'m';let P=toG==='7'?punkter(Math.min(6,alder),0,7):toG==='12'?buckets('u').filter(b=>b.b<=alder):buckets(alder<84?'u':'m').filter(b=>b.b<=alder);
  // Alt som er målt, også det som er eldre enn tolv måneder.
  if(toG==='alt'&&alder>=84){P=[];const s=dayAt(alder),nå=new Date();for(let y=s.getFullYear(),m=s.getMonth();new Date(y,m,1)<=nå;m++){const f=new Date(y,m,1),e=new Date(y,m+1,0);P.push({a:Math.min(alder,-until(key(f))),b:Math.max(0,-until(key(e))),l:fmt(f,{month:'short'}),full:fmt(f,{month:'long',year:'numeric'})})}}
  const kurver=V.map((n,i)=>({n:hvNavn(n),ico:hvIko(n),pk:hvPrikk(n)||hvLag(n)&&'ekp5'||'',f:F[i],D:P.map(p=>span(p.a,p.b,toFilter(n)))}));
  const G=cmGraf(V,kurver,P,g,{7:'Last 7 days',12:`Last ${fl(P.length,'week')}`,alt:'Since MAYA started tracking'}[toG]),graf=hdr(`Hours per ${{d:'day',u:'week',m:'month'}[g]}`,G.tekst,`<div class="ctl cgk">${G.knapp}${cmSkalaKnapp(to)}<div class="ss" role="group" aria-label="Show">${[['7','7 days'],['12','12 weeks'],['alt','All time']].map(([k,t])=>`<button data-do="tog" data-id="${k}" aria-pressed="${toG===k}">${t}</button>`).join('')}</div></div>`)+toNokkel(V,F)+G.html;
  const velgere=V.map((n,i)=>to?toVelg(i,N,n,V[i?0:1],true):`<span class="cmub">${toVelg(i,N,n,V[i?0:1],true,V.filter((_,q)=>q!==i))}<button class="lx cmux" data-do="cmut" data-id="${i}" aria-label="Remove ${hvE(n)}" data-tip="Remove">${ic('x')}</button></span>`).join(to?'<span class="m">vs</span>':'')+(mer?toVelg(-1,N.filter(n=>n===A||!V.includes(n)),'',A,false,V):''),hode=h=>['Compare','',cmFane(),`<section class="cmvl"><div class="ctl">${velgere}</div><span class="cmh m">${cmForan(X)}</span></section>`+h];
  if(!to)return hode(cmNaa(V,X,F)+`<section>${graf}</section>${cmTabell(V,F,X,T7,TA)}`+cmMer(V,F,alder));
  const d7=Math.min(7,alder+1);
  return hode(cmNaa(V,X,F)+`<div class="tkr">${cmKort(cmOmT('all time'),cmOm(X[0].m,alder+1),cmOm(X[1].m,alder+1),d,F)}${cmKort(cmOmT('last 7 days'),cmOm(T7[0].m,d7),cmOm(T7[1].m,d7),d,F)}${okt?cmKort('Longest session',TA[0].l,TA[1].l,d,F)+cmKort('Average session',TA[0].s,TA[1].s,d,F):cmKort('Biggest day',TA[0].st,TA[1].st,d,F)+cmKort('Days it won',...cmDagSeire(V,alder),nf,F)}</div>`+
  (alder<6?`<section>${hdr('Hours per week',`Show up after a week of tracking, ${(d=>d===1?'tomorrow':`in ${d} days`)(6-alder)}`,cmSkalaKnapp(to))}</section>`:`<section>${graf}</section>`)+cmLedet(V,F)+cmMer(V,F,alder));
}
/* ---------- Blant Your graphs ---------- */
// Et par viser hvor mange uker hvert spill vant. Tre eller fire viser timene per uke. Hvem som ledet, er et eget kort.
function parKort(){
  const alder=Math.max(0,age()),U=buckets('u').filter(b=>b.b<=alder),K=(p,s,h)=>`<button class="cmg" data-do="parvis" data-par="${esc(p.id)}" data-id="${esc(p.id)}"><b class="el">${esc(parNavn(p.n))}</b><span class="m">${s}</span>${h}</button>`,strek=(D,F,mn,mx,bunn,L=D[0].length)=>`<svg viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true">${D.map((d,i)=>`<path style="stroke:${F[i]}" d="M${d.map((m,j)=>`${(j/(L-1)*100).toFixed(2)} ${(38-(m-mn)/(mx-mn)*36).toFixed(2)}`).join('L')}"/>`).join('')}${bunn||''}</svg>`;
  // Uken som går, er en prikkete strek i samme takt som de andre.
  const strekNaa=(D,F)=>{const n=D[0].length;if(n<3)return strek(D,F,0,Math.max(1,...D.flat()));const V=D.map(d=>naaVist(d.at(-1),periodeGaatt('u'))),mx=Math.max(1,...D.flatMap(d=>d.slice(0,-1)),...V.map(v=>v||0)),y=m=>(38-m/mx*36).toFixed(2);return strek(D.map(d=>d.slice(0,-1)),F,0,mx,V.map((v,i)=>v===null?'':`<path class="naad" style="stroke:${F[i]}" d="M${((n-2)/(n-1)*100).toFixed(2)} ${y(D[i].at(-2))}L100 ${y(v)}"/>`).join(''),n)};
  return parSynlige().flatMap(p=>{const F=ulikeFarger(p.n),R=[];
    if(p.w){const M=U.map(b=>p.n.map(n=>visMin(span(b.a,b.b,toFilter(n)))));if(p.n.length===2){const v=[0,1].map(i=>M.filter(m=>m[i]>m[1-i]).length);R.push(K(p,`Weeks won, last ${U.length}`,`<span class="cms">${hvIko(p.n[0])}<b>${v[0]} – ${v[1]}</b>${hvIko(p.n[1])}</span><span class="cmy">${v[0]+v[1]?v.map((x,i)=>`<i style="flex:${x||.0001};background:${F[i]}"></i>`).join(''):''}</span>`))}
      else R.push(K(p,'Hours per week',U.length<2?'':strekNaa(p.n.map((_,i)=>M.map(m=>m[i])),F)))}
    if(p.l&&p.n.length===2){const L=ledelse(p.n);if(L&&L.D[0].length>1){const n=L.D[0].length,u=Math.max(1,Math.ceil(n/100)),d=L.D[0].map((x,i)=>cmForsprang(x,L.D[1][i])).filter((_,i)=>(n-1-i)%u===0),mx=Math.max(1,...d),mn=Math.min(0,...d),nå=d.at(-1);R.push(K(p,Math.abs(nå)<1?'Who was ahead: level now':`Who was ahead: ${hvE(p.n[nå>0?0:1])} by ${dur(Math.abs(nå))}`,strek([d],[nå>=0?F[0]:F[1]],mn,mx,`<path class="cm0" d="M0 ${(38+mn/(mx-mn)*36).toFixed(2)}H100"/>`)))}}
    return R}).join('');
}
const parEndre=(p,o,t)=>{const før=store.par;store.par=før.map(x=>x===p?{...p,...o}:x);undone=tilFør({par:før});save();draw();say(t,true)};
const parValg=id=>{const p=(store.par||[]).find(x=>x.id===id);if(!p)return null;const n=parNavn(p.n);
  return[['chart-line',p.n.length===2?'Weeks won in Your graphs':'Hours in Your graphs',()=>parEndre(p,{w:!p.w},p.w?`${n} is no longer under Your graphs.`:`${n} is under Your graphs.`),{paa:p.w}],...(p.n.length===2?[['flag','Who was ahead in Your graphs',()=>parEndre(p,{l:!p.l},p.l?'Who was ahead is no longer under Your graphs.':'Who was ahead is under Your graphs.'),{paa:p.l}]]:[]),null,['x','Remove from saved',()=>{const L=store.par;store.par=L.filter(x=>x!==p);undone=tilFør({par:L});save();draw();say(`${n} is no longer saved.`,true)}]]};
const parMeny=e=>{const b=e?.closest?.('[data-par]');return b?parValg(b.dataset.par):null};
const CMPDO={
  amalle:()=>{amAlle=!amAlle;draw()},
  tog:k=>{toG=k;draw()},cmvis:k=>{cmVis=k;if(page==='to')return draw();if(page==='spill')cmFoelg();location.hash='to'},cmuke:k=>gqFold('#view .cmdl:has(.cse)',()=>1,()=>{cmUke=cmUke===k?'':k;draw()},g=>[g.querySelector('.cmu')].filter(Boolean)),cmdager:k=>{cmDager=k;draw()},cmled:k=>{cmLed=k;draw()},cmut:i=>{toS=toS.filter((_,q)=>q!==+i);toHusk();draw()},
  parvis:id=>{const p=(store.par||[]).find(x=>x.id===id);if(p)toÅpne([...p.n])()},parmeny:id=>{const V=parValg(id),r=trykket?.getBoundingClientRect();if(V&&r)meny(V,r.x,r.bottom+6)},
  parlagre:()=>{const V=toValgt();if(!V||venterPåFil()||parHer(V))return;const før=store.par||[];if(før.length>=PARMAKS)return say(`You can save ${PARMAKS}. Remove one first.`);store.par=[...før,{id:'p'+Date.now().toString(36),n:[...V],w:true,l:false}];undone=tilFør({par:før});save();draw();say(`${parNavn(V)} is saved in the menu, and under Your graphs.`,true)}
};
document.addEventListener('change',e=>{const t=e.target,m=/^cmm([01])$/.exec(t.id);if(m){const i=+m[1];if(cmM[1-i]===t.value)cmM[1-i]=cmM[i];cmM[i]=t.value;draw()}else if(t.id==='cmg'){cmG=t.value;draw()}else if(t.id==='tosny'&&t.value){toS=[...toS,t.value];toHusk();draw()}else if(t.id==='cmdiff'){cmDiff=t.checked;draw();$('cmdiff')?.focus()}});
/* Timene over tid: kurvene former seg om til den nye perioden, og tallene på aksen kommer til slutt (Mathias valgte A 2.1.2027, an-sammenlign). */
// k er perioden og skalaen, f er fargene. Er fargene andre, er det andre spill, og da glir ingenting. Det gjør det heller ikke mens du drar i en kurve.
function cmkuDel(){
  const s=document.querySelector('#view [data-do=tog]')?.closest('section'),t=s?.querySelector('.tog.lin');if(!t||t.closest('.csy'))return null;const C=glAlle('svg>path.c',t);
  return{t,C,k:glAlle('[data-do=tog][aria-pressed=true],#cmskb',s).map(e=>e.textContent).join('|'),f:C.map(e=>e.style.stroke).join('|'),L:glAlle('.gl em,.col s,.naap,.naad',t)};
}
// Midt i en bevegelse er det formen den har nå, som teller.
const cmkuNaa=e=>e.getAnimations().length?getComputedStyle(e).d.replace(/^path\("|"\)$/g,''):e.getAttribute('d')||'';
const cmkuFor=()=>{const x=cmkuDel(),cdu=cduFor();return!x?cdu&&{cdu}:{...x,cdu,P:x.C.map(e=>{const G=glGaar(e);return{G,d:cmkuNaa(e)}}),G:x.L.map(glGaar)}};
// 360 punkter, så kurven er myk hele veien. De 96 i glPunkter gir synlige knekk i så store buer. Med bunn lukkes den ned til aksen, så flaten under kan følge den.
const cmkuFin=(d,bunn=false)=>{const P=glRegnPunkter(d);if(!P||P.length<2||!(P.at(-1)[0]>P[0][0]))return null;const a=P[0][0],b=P.at(-1)[0],Y=[];let j=0;for(let i=0;i<=360;i++){const x=a+(b-a)*i/360;while(j<P.length-2&&P[j+1][0]<x)j++;const[p,q]=[P[j],P[j+1]],t=q[0]>p[0]?Math.max(0,Math.min(1,(x-p[0])/(q[0]-p[0]))):0;Y.push([x,p[1]+(q[1]-p[1])*t])}return`path("${glSti({Y,bunn})}")`};
function cmkuGli(F){
  if(F?.cdu)cduGli(F.cdu);const N=F?.C&&cmkuDel();if(!N||N.f!==F.f)return;
  if(N.k===F.k){if(N.t!==F.t){N.C.forEach((e,i)=>glVidere(e,F.P[i].G));N.L.forEach((e,i)=>glVidere(e,F.G[i]||[]))}return}if(!glFersk())return;
  const K=N.C.map((e,i)=>[e,cmkuFin(F.P[i].d),cmkuFin(e.getAttribute('d'))]),L=N.L.map(e=>[e,getComputedStyle(e).opacity]);
  for(const[e,a,b]of K)if(a&&b)glSpill(e,[{d:a},{d:b}],{duration:420,easing:GLSTOR});for(const[e,opacity]of L)glSpill(e,[{opacity:0},{opacity:0,offset:.45},{opacity}],{duration:420,easing:'linear'});
}
