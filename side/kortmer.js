/* Mer om kortene: måned for måned, tallet mot de andre kortene, de beste ukene, oppgavene i Mastery og kort som er gjemt. Settes inn foran start.js av build.py. */
// store.kmnd='ruter' når månedene vises som ruter, store.kskjul=[navn] kort som er gjemt, store.mbytt={spill:[hvilken oppgave, hva den ble byttet i]}, store.mndvalg={måned: spill} hvem som står på månedens kort.
let ksApen=false,ktoAlt='';
/* ---------- Months ---------- */
// Tolv måneder: hele året, eller de tolv siste under All time. null er en måned som ikke er kommet.
function kortMnd(n,y=''){
  const nå=mNaa(),L=[];let d=y?new Date(+y,0,1):from(nå+'-01');if(!y)d=new Date(d.getFullYear(),d.getMonth()-11,1);
  for(let i=0;i<12;i++)L.push(key(new Date(d.getFullYear(),d.getMonth()+i,1)).slice(0,7));
  const T=new Map(L.map(k=>[k,{m:0,d:0}]));for(const k of maalteDager()){const t=T.get(k.slice(0,7)),m=t&&has(store.days[k].a,n)?store.days[k].a[n]:0;if(m>=1){t.m+=m;t.d++}}
  return L.map(k=>({k,...T.get(k),...(k>nå?{m:null}:{})}));
}
const mKort3=k=>fmt(mDato(k),{month:'short'}),kmNavn=(k,y)=>mKort3(k)+(!y&&k.endsWith('-01')?' ’'+k.slice(2,4):''),kmT=m=>m===null?'':m>=600?nf(Math.round(m/60))+' h':m>=1?kdur(m).replace(/ 00$/,''):'–';
function kortMaaneder(x,y){
  const L=kortMnd(x.n,y),mest=Math.max(1,...L.map(q=>q.m||0)),tips=q=>q.m===null?'':` data-tip="${mNavn(q.k,true)}\n${q.m>=1?`${dur(q.m)}\n${fl(q.d,'day')} played`:'Not played'}"`,topp=q=>q.m>=1&&q.m===mest;
  if(store.kmnd==='ruter')return`<div class="kmq">${L.map(q=>`<div class="${q.m===null?'ute':q.m>=1?'ja':''}" style="--p:${q.m>=1?Math.round(8+q.m/mest*42):0}%"${tips(q)}><span>${kmNavn(q.k,y)}</span><b>${kmT(q.m)}</b></div>`).join('')}</div>`;
  return`<div class="kms" role="list" aria-label="Hours in ${esc(visX(x))}, month by month">${L.map(q=>`<div role="listitem" class="${topp(q)?'mest':q.m===null?'ute':''}"${tips(q)}><span>${kmT(q.m)}</span><i style="--h:${q.m>=1?Math.max(2,q.m/mest*100).toFixed(1):0}%"></i><span class="m">${kmNavn(q.k,y)}</span></div>`).join('')}</div>`;
}
const kmVelger=()=>`<div class="ss kmv" role="group" aria-label="Show months as">${[['','Bars','chart-column'],['ruter','Squares','grid-2x2']].map(([k,t,i])=>`<button data-do="kmndvis" data-id="${k}" aria-pressed="${(store.kmnd||'')===k}" aria-label="${t}" title="${t}">${ic(i)}</button>`).join('')}</div>`;
/* ---------- Tallet mot de andre kortene ---------- */
// Navnet på raden i listen, og tallet bak den. Bare rader som kan sammenlignes, er med.
const KPLASS={'Hours played':x=>x.m,'Days played':x=>kpTall(x).d,'Sessions':x=>kpTall(x).s,'Usual session':x=>kpTall(x).v,'Longest session':x=>x.long,'Days in a row':x=>x.best,'Best week':x=>kpTall(x).u,'Best day':x=>kpTall(x).b},KPDUR=['Hours played','Usual session','Longest session','Best week','Best day'];
function kpTall(x){
  const y=x.serie||'',W=new Map;let d=0,b=0;for(const k of maalteDager())if(k.startsWith(y)&&store.days[k].a[x.n]>=1){const m=store.days[k].a[x.n],u=mandag(+from(k));d++;b=Math.max(b,m);W.set(u,(W.get(u)||0)+m)}
  const S=gameSess().filter(s=>s.n===x.n&&key(s.s).startsWith(y));return{d,b,u:Math.max(0,...W.values()),s:S.length,v:S.length?add(S.map(s=>s.m))/S.length:0};
}
function kortPlass(t,valgt){
  const f=KPLASS[t];if(!f)return'';const L=kortSynlig(serieKort(valgtSerie())).filter(x=>x.m>=1).map(x=>({n:x.n,v:f(x)||0})).filter(x=>x.v>=1).sort((a,b)=>b.v-a.v),i=L.findIndex(x=>x.n===valgt),V=L.slice(0,8),tall=v=>KPDUR.includes(t)?v<600?dur(v):heleTimer(Math.round(v)):nf(Math.round(v));if(!L.length)return'';if(i>7)V[7]=L[i];
  return`<h6>${t}</h6>${V.map(x=>`<div class="kplr${x.n===valgt?' jeg':''}">${ico(x.n)}<span class="el">${esc(vis(x.n))}</span><b>${tall(x.v)}</b><i style="--p:${(x.v/L[0].v*100).toFixed(1)}%;--q:${spillfarge(x.n)}"></i></div>`).join('')}${L.length>V.length?`<p class="m">${fl(L.length-V.length,'more card')}</p>`:''}`;
}
/* ---------- De beste ukene og merkedagene på kurven ---------- */
// De tre ukene med flest timer, når det er minst fem uker å velge mellom. Uka er mandagen den starter.
function besteUker(n,y=''){
  const W=new Map;for(const k of maalteDager())if(k.startsWith(y)&&store.days[k].a[n]>=1){const u=mandag(+from(k));W.set(u,(W.get(u)||0)+store.days[k].a[n])}
  return W.size<5?[]:[...W].filter(w=>w[1]>=60).sort((a,b)=>b[1]-a[1]).slice(0,3).map(w=>w[0]);
}
const UKEPLASS=['Your best week','Your second best week','Your third best week'];
// Økt nummer 100, 250 og 500, og den lengste økta: [dagen, teksten].
function merkedager(n,y=''){
  const S=gameSess().filter(s=>s.n===n&&s.m>=1&&key(s.s).startsWith(y)),M=[100,250,500].filter(i=>S.length>=i).map(i=>[key(S[i-1].s),`Session number ${i}`]);
  if(S.length>=5){const l=S.reduce((a,b)=>b.m>a.m?b:a);M.push([key(l.s),`Longest session, ${dur(l.m)}`])}return M;
}
/* ---------- Oppgavene i Mastery ---------- */
// Tre oppgaver du kan bytte til, én gang på hvert kort.
const MBYTTE={okter:['100 sessions','history'],sondag:['Play on 4 Sundays in a row','calendar'],uke:['15 hours in one week','timer']};
function mBytteRegn(n){
  const S=gameSess().filter(s=>s.n===n&&s.m>=1).sort((a,b)=>a.s-b.s),W=new Map;let rad=0,sist='',best=0,sd='',ud='';
  for(const k of Object.keys(store.days).sort()){const m=k<=key(Date.now())&&has(store.days[k].a,n)?store.days[k].a[n]:0;if(m<1)continue;const u=mandag(+from(k)),w=(W.get(u)||0)+m;W.set(u,w);best=Math.max(best,w);if(w>=900-.005)ud||=k;
    if(from(k).getDay()===0&&m>=MIN15){rad=sist&&pluss(sist,7)===k?rad+1:1;sist=k;if(rad>=4)sd||=k}}
  const nå=sist&&pluss(sist,7)>=key(Date.now())?Math.min(3,rad):0;
  return{okter:[S.length>=100?key(S[99].s):'',`${Math.min(99,S.length)} of 100`,S.length/100],sondag:[sd,`${nå} of 4`,nå/4],uke:[ud,best>=1?`Best is ${dur(best)}`:'Not yet',best/900]};
}
const mByttet=n=>has(store.mbytt||{},n)?store.mbytt[n]:null,mOpp=(n,i)=>{const b=mByttet(n);return b?.[0]===i?MBYTTE[b[1]][0]:MOPP[i]};
const mStrek=a=>`<span class="mfr"><i style="width:${Math.max(0,Math.min(100,a*100)).toFixed(1)}%"></i></span>`;
// De tolv siste månedene som ruter, med hake på dem som teller.
const mRuter=n=>{const T=new Set;for(const k of maalteDager())if(store.days[k].a[n]>=MIN15)T.add(k.slice(0,7));return`<div class="mrt">${kortMnd(n).map(q=>`<i class="${T.has(q.k)?'ja':''}" style="--q:${spillfarge(n)}">${mKort3(q.k)}</i>`).join('')}</div>`};
function mBoks(n){const L=mesterDatoer(n),{fram:F,andel:A}=mesterRegn(n);return`<h6>${esc(vis(n))} <span class="m">${L.filter(Boolean).length} of 5</span></h6>${L.map((x,i)=>`<div class="mopb"><span>${mOpp(n,i)}</span><b class="${x?'opp':''}">${x?'Done':F[i]}</b>${x?'':mStrek(A[i])}</div>`).join('')}`}
const mMndBoks=n=>{const d=mesterDatoer(n)[3];return`<div class="mopb"><span>Played in ${d?6:mesterRegn(n).mnd} months</span><b class="${d?'opp':'m'}">${d?'Done':'6 to finish'}</b></div>${mRuter(n)}`};
function mByttMeny(id){const b=trykket;
  const[n,i]=JSON.parse(id),R=mBytteRegn(n),r=b.getBoundingClientRect();
  meny([...Object.entries(MBYTTE).map(([k,[t,ikon]])=>[ikon,t,()=>{
    const før=store.mbytt,førM=store.mester;store.mbytt={...før,[n]:[i,k]};const L=[...mesterDatoer(n)];L[i]=R[k][0];store.mester={...store.mester,[n]:L};undone=()=>{store.mbytt=før;store.mester=førM};save();draw();say(`${t} is one of the five tasks for ${vis(n)} now.`,true);
  },{h:R[k][0]?'Done':R[k][1]}]),null,['undo-2','Keep this one',()=>document.querySelector(`[data-do=mbytt][data-id="${CSS.escape(id)}"]`)?.focus()]],r.left,r.bottom+4);
}
/* ---------- Gjemte kort ---------- */
const kortSynlig=L=>{const S=store.kskjul;return S?.length?L.filter(x=>!S.includes(x.n)):L};
function kortSkjulte(y){
  const S=new Set(store.kskjul||[]),L=S.size?serieKort(y).filter(x=>S.has(x.n)&&x.m>=1):[];if(!L.length)return'';
  return`<div class="kgj"><button data-do="kgjemte" aria-expanded="${ksApen}"><span class="m">${L.length} hidden</span>${ic('chevron-down')}</button>${ksApen?L.map(x=>`<div>${ico(x.n)}<span><b class="el">${esc(vis(x.n))}</b><span class="m">${x.m<600?dur(x.m):heleTimer(x.m)}${y==='alle'?'':y===iAar()?' this year':' in '+y}</span></span><button class="bt" data-do="kvisigjen" data-id="${esc(x.n)}">Show again</button></div>`).join(''):''}</div>`;
}
function gjemKort(n){const før=store.kskjul;store.kskjul=[...new Set([...(før||[]),n])];if(valgt===n)valgt='';if(motN===n)motN='';undone=()=>store.kskjul=før;save();draw();say(`The ${vis(n)} card is hidden. The hours are still counted.`,true)}
/* ---------- Månedens kort ved siden av Finished games ---------- */
// Ikonene under månedens kort: hvem som skal stå på det. Høyst fem, resten bak «More».
function mVelg(ym){
  const L=samling(ym).filter(x=>x.m>=1),x=mKort(ym);if(L.length<2||!x)return'';let V=L.slice(0,5);if(!V.some(q=>q.n===x.n))V=[...V.slice(0,4),L.find(q=>q.n===x.n)];
  return`<div class="kby mvg" role="group" aria-label="Game on the card">${V.map(q=>`<button data-do="mndspill" data-id="${esc(q.n)}" aria-pressed="${q.n===x.n}" aria-label="${esc(vis(q.n))}" title="${esc(vis(q.n))}, ${dur(q.m)}">${ico(q.n)}</button>`).join('')}${L.length>V.length?`<button class="mvm" data-do="mndmer" aria-haspopup="menu">${L.length-V.length} more</button>`:''}</div>`;
}
const mndSett=n=>{const ym=mNaa(),før=store.mndvalg,L=samling(ym).filter(x=>x.m>=1);store.mndvalg={...før,[ym]:n};if(L[0]?.n===n)delete store.mndvalg[ym];undone=()=>store.mndvalg=før;save();draw();say(`${vis(n)} is on the ${mNavn(ym)} card.`,true)};
// Finished games står bare her når det er noen i det du ser på. «Mark as finished» ligger i menyen til et spill og på Up next.
const kortBunn=y=>{const[kort,L]=maaneder(y),f=synligFerdig().some(x=>y==='alle'||x.d.startsWith(y))?ferdige(y,!!L):'';return kort+(L&&f?`<div class="kto">${L}${f}</div>`:(L||'')+f)};
const seAlle=(k,n)=>`<button class="lnk ksa" data-do="ktoalt" data-id="${k}" aria-expanded="${ktoAlt===k}">${ktoAlt===k?'Show fewer':`Show all ${n}`}</button>`;
function renskKortMer(s){
  if(s.kmnd!==undefined&&s.kmnd!=='ruter')delete s.kmnd;if(s.kskjul!==undefined)s.kskjul=(Array.isArray(s.kskjul)?s.kskjul:[]).filter(x=>typeof x==='string');
  const obj=o=>o&&typeof o==='object'&&!Array.isArray(o)?Object.entries(o):[];
  if(s.mbytt!==undefined)s.mbytt=Object.fromEntries(obj(s.mbytt).filter(([,b])=>Array.isArray(b)&&Number.isInteger(b[0])&&b[0]>=0&&b[0]<5&&has(MBYTTE,b[1])).map(([n,b])=>[n,[b[0],b[1]]]));
  if(s.mndvalg!==undefined)s.mndvalg=Object.fromEntries(obj(s.mndvalg).filter(([k,n])=>/^\d{4}-(0[1-9]|1[0-2])$/.test(k)&&typeof n==='string'&&n));
}
// Et spill som får nytt navn, tar med seg det du har valgt.
function kortMerNavn(s,g,n){
  if(Array.isArray(s.kskjul))s.kskjul=[...new Set(s.kskjul.map(x=>x===g?n:x))];if(has(s.mbytt||{},g)){if(!has(s.mbytt,n))s.mbytt[n]=s.mbytt[g];delete s.mbytt[g]}for(const k in s.mndvalg||{})if(s.mndvalg[k]===g)s.mndvalg[k]=n;
  // Rammene du alt har sett, skal ikke lyse som nye.
  for(const k of Object.keys(s.ksett||{})){const i=k.indexOf(':')+1;if(k.slice(i)===g){s.ksett[k.slice(0,i)+n]??=s.ksett[k];delete s.ksett[k]}}
}
addEventListener('hashchange',()=>{ksApen=false;ktoAlt=''});
const KMRDO={kmndvis:k=>{if(k)store.kmnd=k;else delete store.kmnd;if(loaded)save();draw()},kplass:id=>{const[t,n]=JSON.parse(id),v='plass'+id;if(tittVed===v&&tittFast)return tittBort();tittVis(trykket,v,kortPlass(t,n),true)},
  mbytt:mByttMeny,kvmnd:()=>{kvFane='mnd';motN='';draw();document.querySelector('.kv')?.scrollIntoView({block:'nearest'})},kgjemte:()=>{ksApen=!ksApen;draw()},
  kvisigjen:n=>{const før=store.kskjul;store.kskjul=før.filter(x=>x!==n);undone=()=>store.kskjul=før;save();draw();say(`The ${vis(n)} card is back.`,true)},ktoalt:k=>{ktoAlt=ktoAlt===k?'':k;draw()},
  mndspill:mndSett,mndmer:()=>{const b=trykket,ym=mNaa(),x=mKort(ym),r=b.getBoundingClientRect();meny(samling(ym).filter(q=>q.m>=1).slice(0,20).map(q=>[ico(q.n),vis(q.n),()=>mndSett(q.n),{h:dur(q.m),valgt:q.n===x.n}]),r.left,r.bottom+4)}};
