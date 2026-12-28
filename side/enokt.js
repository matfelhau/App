/* Siden for én økt: tallene, kvelden rundt, øktene i samme spill, det som sto åpent, prestasjoner og bilder, sammenligning, deling og titten med mellomrom. Settes inn foran start.js av build.py. */
// eoMot er økta du sammenligner med: '' (ingen), 'før', 'lengst' eller id-en til en annen. eoRad er 'siste' eller 'mnd', og eoDagen dagen der alt annet på PC-en er foldet ut.
let eoMot='',eoVelg=false,eoRad='siste',eoDagen='';
const eoAdr=x=>`okt/${x.s}/${encodeURIComponent(x.n)}`,eoGaa=x=>{if(x)location.hash=eoAdr(x)};
function eoHer(){const[,s,...R]=location.hash.slice(1).split('/');let n='';try{n=decodeURIComponent(R.join('/'))}catch{}return store.sess.findLast(x=>x.s===+s&&x.n===n&&catOf(n)==='Spill')}
const eoDagNavn=x=>fmt(x.s,{weekday:'long',day:'numeric',month:'long',...(key(x.s).startsWith(iAar())?{}:{year:'numeric'})}),eoKl=x=>`${klok(x.s)}–${pagar(x)?'now':klokE(x)}`;
/* ---------- Det som hører til økta ---------- */
// Prestasjonene følger klokkeslettet sitt. De sorteres én gang per henting.
const EOP=new WeakMap;
function eoPrest(x){
  if(!own||demo)return[];if(!PR){prLes();return[]}const g=PR[prId(medNavn(x.n))];if(!prHar(g))return[];if(!EOP.has(g))EOP.set(g,prFaatt(g).filter(o=>o.t));
  return EOP.get(g).filter(o=>o.t>=x.s-6e4&&o.t<=x.e+6e4);
}
const eoBilder=x=>{if(!SB?.length)return[];const n=likt(navnEkte(x.n));return sbListe().L.filter(b=>b.t>=x.s&&b.t<=x.e+6e4&&likt(b.n)===n)};
// Tallene for én økt: plassen, dagene siden sist, timene i spillet etterpå, og delen av dagens spilling.
function eoTall(x){
  const E=gameSess().filter(y=>y.n===x.n).sort((a,b)=>a.s-b.s),i=E.indexOf(x),k=key(x.s),plassen=1+E.filter(y=>Math.round(y.m)>Math.round(x.m)).length,forrige=E[i-1]||null,D=gameSess().filter(y=>key(y.s)===k);
  let før=foer(x.n)+add(E.filter(y=>y.s<x.s&&key(y.s)===k).map(y=>y.m));for(const d in store.days)if(d<k&&has(store.days[d].a,x.n))før+=store.days[d].a[x.n];
  return{E,i,plassen,forrige,dager:forrige?until(k)-until(key(forrige.s)):null,før,etter:før+x.m,dag:add(D.map(y=>y.m)),D};
}
const eoSiden=t=>t.dager===null?'First time':t.dager<1?'Same day':fl(t.dager,'day');
/* ---------- Siden ---------- */
function enOktSide(){
  const x=eoHer();if(!x||x.m<1)return['Session','','',`<section>${tomSide('history','This session is gone','It was deleted, or changed into another one.')}</section>`];
  const g=medNavn(x.n),na=pagar(x),t=eoTall(x),spill=startValg(g).find(v=>v[0]==='play'),en=t.E.length<2;if(en)eoMot='';if(eoMot==='lengst'&&eoLengst(t,x)===x)eoMot=t.forrige?'før':'';if(eoMot==='før'&&!t.forrige)eoMot='';prSe(g);
  const B=own?(hentSkjerm(3e5),eoBilder(x)):[];if(own){SBV=B;SBB=sbBunker(B)}VIST.set(g.id,g);
  return[`${vis(x.n)}, ${dur(x.m).replace(/ /g,'\u00a0')}`,'',
    `${en?'':`<button class="bt" data-do="eomot" data-id="${eoMot?'':t.forrige?'før':'lengst'}" aria-pressed="${!!eoMot}">${ic(eoMot?'x':'versus')}${eoMot?'Close':'Compare'}</button>`}${spill&&!na?`<button class="bt bk" data-do="kortspill" data-id="${esc(x.n)}">${ic('play')}${spill[1]==='Play'?'Play again':spill[1]}</button>`:''}<button class="bt ikon" data-do="eomer" aria-label="More" title="More">${ic('ellipsis')}</button>`,
    `<section class="fsh eoh" data-okt="${mid(x)}">${B.length?`<span class="bi sbk" data-sb="${esc(B[0].id)}"><i>${ic('image')}</i></span>`:spillPynt(g)}<p class="fshp">${esc(`${eoDagNavn(x)}, ${eoKl(x)}`)}</p></section>`+(eoMot?eoSammen(x,t):eoVanlig(x,t,B,na))];
}
function eoVanlig(x,t,B,na){
  const P=eoPrest(x),A=eoAapent(x),pst=t.dag?Math.round(x.m/t.dag*100):100,N=nyttIOkta(x),L=[...(N.ramme?[['layers',`${N.ramme[0]} frame`,`${esc(vis(x.n))} passed ${N.ramme[1]} hours`]]:[]),...(N.rekord?[['timer','Your longest so far',`The longest was ${dur(N.best)}`]]:[])];
  return kpi([['timer','or','Among your sessions',plass(t.plassen),'',t.E.length<2?`Your only one in ${esc(vis(x.n))}`:`longest of ${nf(t.E.length)} in ${esc(vis(x.n))}`],['history','bl','Since the last time',eoSiden(t),'',`Session number ${nf(t.i+1)}`],['clock','li',na?'In the game now':'In the game by then',fsT(t.etter),'',t.før>=1?`${fsT(t.før)} before you started`:'You had not played it before'],['calendar','gr','Of that day’s games',pst+'%','',`${dur(t.dag)} on ${fmt(x.s,{weekday:'long'})}`]])
    +(L.length?`<section class="eon">${L.map(([i,a,b])=>`<div><i>${ic(i)}</i><b>${a}</b><span class="m">${b}</span></div>`).join('')}</section>`:'')+eoKveld(x,t)+moOktFelt(x)+ptOktFelt(x)+mcOktFelt(x)
    +(A.length?`<div class="r"><section>${eoSiste(x,t)}</section><section>${hdr('Open at the same time','While you played')}${A.map(([n,m])=>`<div class="eoa" style="--q:${spillfarge(n)}">${ico(n)}<div><span><b class="el">${esc(vis(n))}</b><b>${dur(m)}</b></span>${bar(m/A[0][1]*100)}</div></div>`).join('')}</section></div>`:`<section>${eoSiste(x,t)}</section>`)
    +(P.length?`<section>${hdr('Achievements',`${fl(P.length,'new one')} in this session`)}<div class="eop">${P.map(o=>`<div>${prIkon(o)}<div><b class="el">${esc(o.n)}</b><span class="m el">${esc(o.d)}</span></div><span class="m">${klok(o.t)}</span></div>`).join('')}</div></section>`:'')
    +(B.length?`<section>${hdr('Pictures you took',fl(B.length,'picture'))}<div class="eob">${B.slice(0,8).map(b=>`<button class="sbk" data-do="sbapne" data-id="${b.id}" data-sb="${b.id}" aria-label="Open the picture from ${klok(b.t)}"><i>${ic('image')}</i></button>`).join('')}</div></section>`:'')
    +eoBlant(x,t)+`<section class="eom"><b>What did you do?</b>${merkKnapper(x)}</section>`;
}
const eoAapent=x=>x.ap&&typeof x.ap==='object'?rank(new Map(Object.entries(x.ap).filter(a=>a[1]>=1&&catOf(a[0])!==HIDE&&a[0]!==x.n))).slice(0,6):[];
// Øktene rundt på én linje. Hører økta til en kveld, er det kvelden som vises, også over midnatt.
function eoLinje(S,x,fra,til,P=[],kl=false){
  const p=t=>((t-fra)/(til-fra)*100).toFixed(2),T=Math.max(1,Math.round((til-fra)/36e5)),st=T>14?4:T>9?3:T>5?2:1,H=[];for(let i=0;i<=T;i+=st)H.push(fra+i*36e5);
  return`<div class="eol" style="--n:${T}"><div>${S.map(y=>{const b=(y.e-y.s)/(til-fra)*100,s=`style="left:${p(y.s)}%;width:${b.toFixed(2)}%;--q:${spillfarge(y.n)}"`,i=`<span class="${b<13?'eoi':''}">${kl?eoKl(y):`${esc(vis(y.n))}, ${dur(y.m)}`}</span>${b<4?'':ico(y.n)}`;return y===x?`<b class="blokk" ${s}>${i}</b>`:`<button class="blokk" data-do="eogaa" data-id="${mid(y)}" data-tip="${esc(vis(y.n))}\t${dur(y.m)}\n${eoKl(y)}" aria-label="${esc(vis(y.n))}, ${dur(y.m)}. Open session" ${s}>${i}</button>`}).join('')}${P.map(o=>`<u style="left:${p(Math.min(til,Math.max(fra,o.t)))}%" data-tip="${esc(o.n)}\n${klok(o.t)}">${prIkon(o)}</u>`).join('')}</div><div class="eot" aria-hidden="true">${H.map(h=>`<s style="left:${p(h)}%">${klok(h)}</s>`).join('')}</div></div>`;
}
const eoTime=(t,opp)=>{const d=new Date(t);if(opp&&(d.getMinutes()||d.getSeconds()||d.getMilliseconds()))d.setHours(d.getHours()+1);d.setMinutes(0,0,0);return+d};
function eoKveld(x,t){
  const k=afDag(x),K=kveldFor(k).includes(x);return kveldFelt(K?kveldFor(k):t.D.filter(y=>afDag(y)===k),x,K?'That evening':'That day');
}
// Øktene i samme spill: de siste tolv fram til denne, eller de lengste i måneden.
function eoSiste(x,t){
  const mndE=t.E.filter(y=>mkey(y.s)===mkey(x.s)).sort((a,b)=>Math.round(b.m)-Math.round(a.m)||b.s-a.s),harMnd=mndE.length>1,mnd=eoRad==='mnd'&&harMnd,til=Math.min(t.E.length,Math.max(t.i+1,12));let V=mnd?mndE.slice(0,12):t.E.slice(Math.max(0,til-12),til);if(!V.includes(x))V=[...V.slice(0,11),x];
  const M=Math.max(1,...V.map(y=>y.m)),kl=m=>{m=Math.round(m);return m<60?String(m):`${Math.floor(m/60)}:${p2(m%60)}`},n=esc(vis(x.n)),siste=t.i===t.E.length-1;
  return hdr(mnd?`Longest in ${mnavn(mkey(x.s),{month:'long'})}`:V.length<2?`Your first session in ${n}`:siste?`Your last ${V.length} sessions in ${n}`:`Your sessions in ${n}`,V.length<2?'The next ones show up here':'',`<div class="ctl">${harMnd?`<div class="ss" role="group" aria-label="Which sessions">${[['siste','Latest'],['mnd','Longest this month']].map(([k,l])=>`<button data-do="eorad" data-id="${k}" aria-pressed="${(mnd?'mnd':'siste')===k}">${k==='mnd'&&mkey(x.s)!==mkey(Date.now())?'Longest that month':l}</button>`).join('')}</div>`:''}${t.E.length>12?`<button class="bt" data-do="eoalle" data-id="${esc(x.n)}">See all</button>`:''}</div>`)
    +`<div class="eos" style="--q:${spillfarge(x.n)};--k:${V.length}">${V.map((y,i)=>`<${y===x?'div class="na"':`button data-do="eogaa" data-id="${mid(y)}"`} aria-label="${mnd?plass(i+1)+', ':''}${eoDagNavn(y)}, ${dur(y.m)}"><span>${kl(y.m)}</span><i style="height:${Math.max(3,y.m/M*112).toFixed(0)}px"></i><em>${fmt(y.s,SH)}</em></${y===x?'div':'button'}>`).join('')}</div>`;
}
/* ---------- Compare ---------- */
const eoLengst=(t,x)=>t.E.reduce((a,y)=>!a||Math.round(y.m)>Math.round(a.m)||Math.round(y.m)===Math.round(a.m)&&y===x?y:a,null);
function eoSammen(x,t){
  const y=eoMot==='før'?t.forrige:eoMot==='lengst'?eoLengst(t,x):merkOkt(eoMot);if(!y||y===x||y.n!==x.n){eoMot='';return eoVanlig(x,t,eoBilder(x),pagar(x))}
  const u=eoTall(y),d=Math.round(x.m)-Math.round(y.m),navn=eoMot==='før'?'The session before':eoMot==='lengst'?'Your longest':'Another session',rad=(a,o,b,v)=>`<div><b class="${v>0?'up':''}">${a}</b><span class="m">${o}</span><b class="${v<0?'up':''}">${b}</b></div>`;
  const hode=(z,n)=>`<div><h3>${eoDagNavn(z)}</h3><span class="m">${n}</span></div>`,h=z=>dagTime(from(key(z.s)),z.s),fra=Math.floor(Math.min(h(x),h(y))),til=Math.ceil(Math.max(dagTime(from(key(x.s)),x.e),dagTime(from(key(y.s)),y.e))),linje=z=>{const a=from(key(z.s));return eoLinje([z],z,dagPunkt(a,fra),Math.max(z.e,dagPunkt(a,Math.max(fra+1,til))),eoPrest(z),true)};
  return`<section>${hdr('Compare',d?`${dur(Math.abs(d))} ${d>0?'longer':'shorter'} than ${eoMot==='før'?'the session before':eoMot==='lengst'?'your longest session':'the other one'}`:'Just as long',`<div class="ctl"><div class="ss" role="group" aria-label="Compare with">${[['før','Session before',t.forrige],['lengst','Your longest',eoLengst(t,x)!==x]].map(([k,l,kan])=>`<button data-do="eomot" data-id="${k}" aria-pressed="${eoMot===k}" ${kan?'':sperret(l,k==='før'?'This was the first one':'This one is your longest')}>${l}</button>`).join('')}</div><span class="kalw eov"><button class="bt" id="eovelg" data-do="eovelg" aria-expanded="${eoVelg}">Pick another${ic('chevron-down')}</button>${eoVelg?`<div class="kal meny gvl" role="group" aria-label="Sessions">${[...t.E].reverse().filter(z=>z!==x).slice(0,60).map(z=>`<button data-do="eomot" data-id="${mid(z)}" aria-pressed="${z===y}"><i>${ic('check')}</i><b class="el">${eoDagNavn(z)}</b><span class="m">${dur(z.m)}</span></button>`).join('')}</div>`:''}</span></div>`)}
  <div class="eoc"><div>${hode(x,'This session')}<span></span>${hode(y,navn)}</div>${rad(dur(x.m),'Length',dur(y.m),d)}${rad(plass(t.plassen),`Of ${fl(t.E.length,'session')}`,plass(u.plassen),u.plassen-t.plassen)}${rad(fsT(t.etter),'In the game by then',fsT(u.etter),0)}${rad(eoSiden(t),'Since the time before',eoSiden(u),0)}</div></section><div class="r lik"><section><h2>${fmt(x.s,{day:'numeric',month:'long'})}</h2>${linje(x)}</section><section><h2>${fmt(y.s,{day:'numeric',month:'long',...(key(y.s).startsWith(iAar())?{}:{year:'numeric'})})}</h2>${linje(y)}</section></div>`;
}
/* ---------- Del en økt i to ---------- */
// Dagene er de samme etterpå, for ingen minutter flyttes. d:1 på den siste delen sier at den er delt for hånd.
const eoNabo=x=>{const L=store.sess.filter(y=>y.n===x.n);return x.d&&L.findLast(y=>y!==x&&Math.abs(y.e-x.s)<1e3)||L.find(y=>y.d&&y!==x&&Math.abs(x.e-y.s)<1e3)||null};
const eoDeler=(x,t)=>{const a=x.m*aktiv(x,x.s,t)/Math.max(1,aktiv(x,x.s,x.e));return[a,x.m-a]};
function eoDelOkt(x,t){
  if(!store.sess.includes(x)||pagar(x))return;const[a,b]=eoDeler(x,t);if(a<1||b<1)return say('Each part must be at least one minute.');const e=x.e,m=x.m,q=b/m,B=Array.isArray(x.b)?x.b:null,ny={n:x.n,s:t,e,m:b,d:1};
  if(B){ny.b=B.filter(p=>p[1]>t).map(([p,r])=>[Math.max(p,t),r]);x.b=B.filter(p=>p[0]<t).map(([p,r])=>[p,Math.min(r,t)])}if(x.k)ny.k=x.k;if(x.mu){const P=moRaa(x);ny.mu=P.filter(p=>p[1]*1e3>=t).flat();x.mu=P.filter(p=>p[1]*1e3<t).flat();for(const y of[x,ny])if(!y.mu.length)delete y.mu}if(x.ap){ny.ap={};for(const n in x.ap){ny.ap[n]=x.ap[n]*q;x.ap[n]-=ny.ap[n]}}
  x.e=t;x.m=a;store.sess.push(ny);store.sess.sort((p,r)=>p.s-r.s);undone=()=>{const l=page==='okt'&&eoHer()===ny;eoSlaaSammen(ny,true);if(l)eoGaa(x)};save();draw();say(`Split into ${dur(a)} and ${dur(b)}.`,true);
}
function eoSlaaSammen(x,stille){
  const y=eoNabo(x);if(!y)return;const[a,b]=x.s<y.s?[x,y]:[y,x];store.sess.splice(store.sess.indexOf(b),1);a.e=Math.max(a.e,b.e);a.m+=b.m;if(Array.isArray(a.b)||Array.isArray(b.b))a.b=[...(a.b||[]),...(b.b||[])].reduce((L,p)=>{const s=L.at(-1);if(s&&p[0]-s[1]<1)s[1]=p[1];else L.push([...p]);return L},[]);if(!a.k&&b.k)a.k=b.k;if(b.mu)a.mu=[...(a.mu||[]),...b.mu];
  if(b.ap)for(const n in b.ap)(a.ap||={})[n]=(a.ap[n]||0)+b.ap[n];if(stille)return;undone=()=>eoDelOkt(a,b.s);save();if(page==='okt'&&!eoHer())eoGaa(a);else draw();say('The two parts are one session again.',true);
}
function eoDelVindu(x){
  const T=Math.floor((x.e-x.s)/6e4),til=v=>x.s+v*6e4;if(x.m<2||T<2)return say('This session is too short to split.');
  $('dlg').innerHTML=`<form id="eod" class="eod" style="--q:${spillfarge(x.n)}"><h2>Split ${esc(vis(x.n))}</h2><p class="m">Drag the mark. Your hours stay the same.</p><input type="range" min="1" max="${T-1}" step="1" value="${Math.max(1,Math.round(T/2))}" aria-label="Where to split"><div class="eoe"><div><b></b><span class="m"></span></div><div><b></b><span class="m"></span></div></div><div class="end"><button type="button" class="bt" data-do="close">Cancel</button><button class="bt bk">Split</button></div></form>`;
  const f=$('eod'),r=f.querySelector('input'),[a,b]=f.querySelectorAll('.eoe>div'),vis2=()=>{const t=til(+r.value),D=eoDeler(x,t);a.firstChild.textContent=`${klok(x.s)}–${klok(t)}`;b.firstChild.textContent=`${klok(t)}–${klokE(x)}`;a.lastChild.textContent=dur(D[0]);b.lastChild.textContent=dur(D[1]);r.style.setProperty('--p',(r.value-1)/Math.max(1,T-2)*100+'%');r.setAttribute('aria-valuetext',`${dur(D[0])} and ${dur(D[1])}`);f.querySelector('.bk').disabled=D[0]<1||D[1]<1};
  r.oninput=vis2;f.onsubmit=e=>{e.preventDefault();const t=til(+r.value);$('dlg').close();eoDelOkt(x,t)};vis2();if(!$('dlg').open)$('dlg').showModal();r.focus();
}
/* ---------- Merket på en økt i listen ---------- */
// Høyst ett merke per økt: ny ramme først, så prestasjonene med antall. Øktene med ny ramme finnes én gang per tegning.
function eoRammer(S){
  const R=new Map,A=new Set(S.map(x=>x.n+'|'+key(x.s).slice(0,4)));for(const a of A){const i=a.lastIndexOf('|'),n=a.slice(0,i),{nar}=kvLop(n,a.slice(i+1));for(const r of RANG){const d=nar[r[0]];if(!d||d[2]||rang(d[1])!==r)continue;const o=S.findLast(x=>x.n===n&&(key(x.e)===d[0]||key(x.s)===d[0]));if(o)R.set(o,r)}}return R;
}
const eoMerke=(x,R)=>{const r=R.get(x);if(r)return`<u class="eoq ra" data-tip="New frame\n${r[0]}, ${esc(vis(x.n))}">${ic('layers')}</u>`;const P=eoPrest(x);return P.length?`<u class="eoq" data-tip="${esc(P.slice(0,6).map(o=>o.n).join('\n')+(P.length>6?`\nand ${P.length-6} more`:''))}">${P.length>1?P.length:ic('trophy')}</u>`:''};
/* ---------- Alt annet den dagen ---------- */
function eoAlt(k){
  const L=rank(new Map(Object.entries(store.days[k]?.a||{}).filter(([n,m])=>m>=1&&!['Spill',HIDE].includes(catOf(n)))));if(!L.length)return'';const op=eoDagen===k;
  return`<button class="eod2" data-do="eoalt" data-id="${k}" aria-expanded="${op}">Everything that day<span class="m">${dur(add(L.map(a=>a[1])))} outside games</span>${ic('chevron-down')}</button>${op?`<div class="eox">${L.slice(0,8).map(([n,m])=>`<div style="--q:${spillfarge(n)}">${ico(n)}<b class="el">${esc(vis(n))}</b>${bar(m/L[0][1]*100)}<span>${dur(m)}</span></div>`).join('')}<p>${L.length>8?`<span class="m">and ${fl(L.length-8,'more program','more programs')}. </span>`:''}<button class="lnk" data-do="eodag" data-id="${k}">Open on Overview</button></p></div>`:''}`;
}
/* ---------- Titten med mellomrom ---------- */
let eoTittId='';
function eoTitt(x){
  if(!x)return;eoTittId=JSON.stringify([x.s,x.n]);const g=medNavn(x.n),B=eoBilder(x),P=eoPrest(x),R=[...(P.length?[fl(P.length,'achievement')]:[]),...(B.length?[fl(B.length,'picture')]:[]),...(x.k?[esc(x.k)]:[])];VIST.set(g.id,g);
  const t=eoTall(x),V=t.E.slice(Math.max(0,t.i-7),t.i+1),M=Math.max(1,...V.map(y=>y.m)),d0=+from(key(x.s)),dl=q=>Math.max(0,Math.min(100,(q-d0)/864e5*100)),a=dl(x.s),c=Math.max(dl(x.e)-a,.8),k7=pluss(key(x.s),-6),uke=add(gameSess().filter(y=>y.n===x.n&&key(y.s)>=k7&&key(y.s)<=key(x.s)).map(y=>y.m)),idag=key(x.s)===key(Date.now());
  $('dlg').innerHTML=`<div class="eok" tabindex="0" autofocus style="--q:${spillfarge(x.n)}" aria-label="${esc(vis(x.n))}, ${dur(x.m)}, ${eoDagNavn(x)}"><div class="ekb ${B.length||spillBilde(g)?'':'uten'}">${B.length?`<span class="bi sbk" data-sb="${esc(B[0].id)}"><i>${ic('image')}</i></span>`:spillPynt(g)}<div><h2 class="el">${esc(vis(x.n))}</h2><p>${eoDagNavn(x)}, ${eoKl(x)}</p></div><b>${dur(x.m)}</b></div>
    <div class="okst2" aria-hidden="true"><i style="left:${Math.min(a,100-c).toFixed(2)}%;width:${c.toFixed(2)}%"></i>${[0,6,12,18,24].map(h=>`<span style="left:${h/24*100}%">${p2(h)}</span>`).join('')}</div>
    <div class="ekt"><p><span>${idag?'Last 7 days':'The 7 days up to it'}</span><b>${dur(uke)}</b></p><p><span>In total</span><b>${fsT(t.etter)}</b></p>${V.length>1?`<div><span>${t.i===t.E.length-1?'The last':'The'} ${fl(V.length,'session')}${t.i===t.E.length-1?'':' up to it'}</span><div class="okstb">${V.map(y=>`<i class="${y===x?'ja':''}" style="height:${Math.max(4,y.m/M*100).toFixed(0)}%"></i>`).join('')}</div><p><span>${fmt(V[0].s,SH)}</span><span>${fmt(x.s,SH)}</span></p></div>`:''}</div>
    ${B.length>1?`<div class="eob">${B.slice(1,4).map(b=>`<span class="sbk" data-sb="${b.id}"><i>${ic('image')}</i></span>`).join('')}</div>`:''}${R.length?`<p class="ekr">${R.join(', ')}</p>`:''}<div class="ekf"><span>Space to close</span><span>Up and down for the next one</span></div></div>`;for(const r of eoRader())r.classList.toggle('ekp',r.dataset.okt===eoTittId);if(!$('dlg').open)$('dlg').showModal();$('dlg').querySelector('.eok').focus();settBilder();for(const e of $('dlg').querySelectorAll('[data-sb]'))sbHent(e);sbKjor();
}
document.addEventListener('close',()=>{for(const r of document.querySelectorAll('.ekp'))r.classList.remove('ekp')},true);
const eoRader=()=>[...document.querySelectorAll('.okx')];
document.addEventListener('keydown',e=>{
  const t=e.target,k=t.closest?.('.eok');if(k){const d={ArrowDown:1,ArrowRight:1,ArrowUp:-1,ArrowLeft:-1}[e.key];if(e.key===' '){e.preventDefault();$('dlg').close();const r=eoRader().find(r=>r.dataset.okt===eoTittId);r?.focus()}else if(e.key==='Enter'){e.preventDefault();$('dlg').close();eoGaa(merkOkt(eoTittId))}else if(d){e.preventDefault();const R=eoRader(),n=R[R.findIndex(r=>r.dataset.okt===eoTittId)+d];if(n)eoTitt(merkOkt(n.dataset.okt))}return}
  if(e.ctrlKey||e.altKey||e.metaKey)return;
  // Med musa holder det å peke på økta, når ingenting annet er valgt.
  if(e.key===' '&&(t===document.body||t.id==='main')&&!$('dlg').open){const r=eoRader().find(r=>r.matches(':hover'));if(r){e.preventDefault();eoTitt(merkOkt(r.dataset.okt))}return}
  if(!t.matches?.('.okx'))return;if(e.key===' '){e.preventDefault();eoTitt(merkOkt(t.dataset.okt))}else if(e.key==='Enter'){e.preventDefault();eoGaa(merkOkt(t.dataset.okt))}else if(e.key==='ArrowDown'||e.key==='ArrowUp'){const R=eoRader(),n=R[R.indexOf(t)+(e.key==='ArrowDown'?1:-1)];if(n){e.preventDefault();n.focus()}}
});
document.addEventListener('click',e=>{if(eoVelg&&!e.target.closest?.('.eov')){eoVelg=false;draw()}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&eoVelg){eoVelg=false;draw();$('eovelg')?.focus()}});
addEventListener('hashchange',()=>{eoMot='';eoVelg=false;eoDagen=''});
const EODO={eogaa:id=>eoGaa(merkOkt(id)),eomot:k=>{eoMot=k;eoVelg=false;draw();document.querySelector('.eov button')?.closest('section').querySelector('[aria-pressed=true]')?.focus({preventScroll:true})},eovelg:()=>{eoVelg=!eoVelg;draw()},eorad:k=>{eoRad=k;draw()},
  eoalle:n=>OADO.asse(n),eoalt:k=>{eoDagen=eoDagen===k?'':k;draw()},eodag:k=>{heVis='';dagNull();dagV=k===key(Date.now())?'':k;location.hash='oversikt'},
  eomer:()=>{const x=eoHer(),r=trykket?.getBoundingClientRect?.()||{x:200,bottom:120};if(x)meny(oktValg(x),r.x,r.bottom+6)}};
