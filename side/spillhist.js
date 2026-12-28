/* Siden for et spill, fanen History: hver økt på klokka, når du pleier å begynne, de lange øktene, hvor fort du kommer tilbake, og alt spillet har vunnet. Settes inn foran start.js av build.py. */
// sgUtvalg er 'lang' eller 'kort' når Sessions bare viser de øktene. Det nullstilles når du går ut av siden.
let sgUtvalg='';
// Det vanlige er en ekte start, så det aldri blir et klokkeslett midt mellom to vaner.
const sgHarHist=S=>S.length>=3,shMidt=L=>[...L].sort((a,b)=>a-b)[(L.length-1)>>1],shKl=m=>tidTekst(Math.round(m)%1440);
// De færreste øktene som til sammen er halve tiden, og resten.
function sgHalve(S){const L=[...S].sort((a,b)=>b.m-a.m||a.s-b.s),alt=add(L.map(o=>o.m));let s=0,i=0;while(i<L.length&&s<alt/2-1e-6)s+=L[i++].m;return{lang:L.slice(0,i),kort:L.slice(i),ml:s,mk:alt-s,grense:L[i-1]?.m||0}}
const sgUtvalgt=S=>sgUtvalg?[...sgHalve(S)[sgUtvalg]].sort((a,b)=>a.e-b.e):S;
const sgUtvalgRad=S=>{if(!sgUtvalg)return'';const h=sgHalve(S),L=h[sgUtvalg];return`<section class="srad"><div><b>${sgUtvalg==='lang'?fl(L.length,'long session'):fl(L.length,'shorter session')}</b> <span class="m">${dur(sgUtvalg==='lang'?h.ml:h.mk)}</span></div><button class="bt" data-do="sgutvalg" data-id="">${ic('x')}Show all ${nf(S.length)}</button></section>`};
/* ---------- Når du begynner ---------- */
// Måneder med færre enn tre økter er med i det vanlige, men kan ikke være den tidligste eller seneste.
function sgStart(S){
  const M=new Map;for(const o of S){const k=key(o.s).slice(0,7);M.has(k)||M.set(k,[]);M.get(k).push(sgTimen(o))}const A=[...M].filter(([,L])=>L.length>=3).map(([k,L])=>[k,shMidt(L)]).sort((a,b)=>a[1]-b[1]);if(A.length<2)return'';
  const [a,b]=[A[0],A.at(-1)],rute=(t,v,u)=>`<div><span class="m">${t}</span><strong>${v}</strong><span class="m">${u}</span></div>`;
  return`<section class="shst">${rute('Usual start',shKl(shMidt(S.map(sgTimen))),`Across all ${fl(S.length,'session')}`)}${Math.round(a[1])===Math.round(b[1])?'':rute('Starts earliest in',sgMndTittel(a[0]),`Usually at ${shKl(a[1])}`)+rute('Starts latest in',sgMndTittel(b[0]),`Usually at ${shKl(b[1])}`)}</section>`;
}
/* ---------- Hvor fort du kommer tilbake ---------- */
// Hvor ofte en dag med spillet ble fulgt av en til. Den siste dagen teller bare når dagen etter er over.
function sgTilbake(n){let f=0,j=0;const i=key(Date.now());for(const k in store.days){if(!(has(store.days[k].a,n)&&store.days[k].a[n]>=1)||k===i)continue;const e=pluss(k,1),ja=has(store.days[e]?.a||{},n)&&store.days[e].a[n]>=1;if(!ja&&e===i)continue;f++;if(ja)j++}return{f,p:f?j/f:0}}
function sgTilbakeFelt(n){
  const ok=lgOk(false);if(!ok(n))return'';const eget=sgTilbake(n);if(eget.f<5)return'';const A=samling().filter(g=>g.n!==n&&g.m>=1&&ok(g.n)).sort((a,b)=>b.m-a.m).map(g=>({n:g.n,...sgTilbake(g.n)})).filter(q=>q.f>=5).slice(0,4);if(!A.length)return'';
  return`<section>${hdr('How soon you come back','How often you play the same game again the next day')}<div class="shti">${[{n,...eget},...A].sort((a,b)=>b.p-a.p||(b.n===n)-(a.n===n)).map(q=>`<div class="${q.n===n?'na':''}" tabindex="0" data-tip="${esc(`${vis(q.n)}\nCame back the next day\t${nf(Math.round(q.p*q.f))} of ${fl(q.f,'day')}`)}">${ico(q.n)}<b class="el">${q.n===n?esc(vis(q.n)):tilSpill(q.n)}</b><span class="bar"><i style="width:${(q.p*100).toFixed(1)}%"></i></span><strong>${Math.round(q.p*100)}%</strong></div>`).join('')}</div></section>`;
}
/* ---------- Alt det har vunnet ---------- */
// Ukene er de samme som i League, og kortet er det samme som på Cards. En måned teller når den er over.
function sgMndTopp(n){const M=new Map,ok=lgOk(false),nå=key(Date.now()).slice(0,7);for(const k in store.days){const m=k.slice(0,7);if(m>=nå)continue;const R=M.get(m)||M.set(m,new Map).get(m);for(const[g,v]of Object.entries(store.days[k]?.a||{}))if(ok(g))R.set(g,(R.get(g)||0)+v)}return[...M].filter(([,R])=>{const T=rank(R);return T[0]?.[0]===n&&T[0][1]>=60}).map(([m])=>m).sort()}
// Den samme listen over plasser som medaljene i League.
function sgSeire(n){return lgPlasser(store.league?.hist?store.league:{hist:[]}).filter(p=>p.L[0]===n)}
const sgLengsteRad=H=>{let b=0,r=0,f='';for(const h of H){r=f&&pluss(f,7)===h.u?r+1:1;f=h.u;b=Math.max(b,r)}return b};
let sgSeireAlle=false;
function sgVunnet(n,S){
  if(!lgOk(false)(n))return'';const U=sgSeire(n),M=sgMndTopp(n),C=(store.cup?.hist||[]).filter(h=>h.m===n),K=serieAar().flatMap(y=>serieKort(y).filter(k=>k.n===n&&k.m>=1).map(k=>[k,y])).sort((a,b)=>b[0].m-a[0].m)[0],r=K&&rang(K[0].m),kort=r&&r[1]>0;if(!U.length&&!M.length&&!C.length&&!kort)return'';
  const l=S.reduce((a,o)=>!a||Math.round(o.m)>Math.round(a.m)?o:a,null),hele=lgPlasser(store.league?.hist?store.league:{hist:[]}).length,rad=sgLengsteRad(U),rute=(d,id,i,c,v,t,u)=>`<button data-do="${d}" data-id="${id}"><i class="${c}">${ic(i)}</i><span><strong>${v}</strong><b>${t}</b><span class="m">${u}</span></span></button>`,MN=M.map(k=>sgMndTittel(k));
  const R=[...(U.length?[rute('sgvant','uker','trophy','or',nf(U.length),U.length===1?'Week won':'Weeks won',`Of ${fl(hele,'whole week')}${rad>1?`, ${rad} in a row at best`:''}`)]:[]),...(M.length?[rute('sgvant','mnd','calendar','bl',nf(M.length),M.length===1?'Month on top':'Months on top',MN.length>3?`${MN.slice(-3).reverse().join(', ')} and ${MN.length-3} more`:MN.reverse().join(', '))]:[]),...(C.length?[rute('sgvant','cup','star','li',nf(C.length),C.length===1?'Cup won':'Cups won',`The last one in week ${week(from(C.at(-1).u))}`)]:[]),...(kort?[rute('tilkort',esc(n),'layers','gr',r[0],'Best card',`${tt(K[0].m)}${K[1]==='alle'?'':` in ${K[1]}`}`)]:[]),...(l?[rute('eogaa',mid(l),'timer','ro',dur(l.m),'Longest session',fmt(l.s,{day:'numeric',month:'long',year:'numeric'}))]:[])];
  const L=[...U].reverse(),V=sgSeireAlle?L:L.slice(0,3);
  return`<section>${hdr('Everything it has won','')}<div class="shvu">${R.join('')}</div>${V.length?`<div class="shuk">${V.map(h=>{const to=h.L[1];return`<button data-do="sgvant" data-id="${h.u}"><b>Week of ${fmt(from(h.u),{day:'numeric',month:'long',...(h.u.startsWith(iAar())?{}:{year:'numeric'})})}</b><span class="m el">${to?`Ahead of ${esc(vis(to))}`:''}</span><span>${dur(minutter(n,h.u,7))}</span></button>`}).join('')}</div>${L.length>3?`<button class="bt" data-do="sgseire">${sgSeireAlle?'Show fewer':`Show all ${L.length}`}</button>`:''}`:''}</section>`;
}
/* ---------- Fanen ---------- */
function sgHistorie(x,S){
  const n=sideFor(x),E=[...S].sort((a,b)=>a.s-b.s),h=S.length>=10&&sgHalve(S),halv=(id,L,m,t)=>`<button data-do="sgutvalg" data-id="${id}"><strong>${nf(L.length)}</strong><span><b>About ${tt(m)}</b><span class="m">${t}</span></span>${ic('chevron-right')}</button>`;
  return sgDatoDel(x,S)+(E.length?`<section>${dklDel({id:'spill:'+n+(sgDato&&':'+sgDato),S:E,fra:key(E[0].s),til:key(Date.now())})}</section>`:'')+sgStart(S)+(h&&h.kort.length?`<section>${hdr('Half your hours came from few sessions','')}<div class="shha">${halv('lang',h.lang,h.ml,`${h.lang.length===1?'long session':'long sessions'}${Math.round(h.kort[0].m)<Math.round(h.grense)?`, ${dur(h.grense)} or more`:''}`)}${halv('kort',h.kort,h.mk,h.kort.length===1?'shorter session':'shorter sessions')}</div></section>`:'')+(S.length>=10?sgTilbakeFelt(n):'')+sgVunnet(n,S);
}
addEventListener('hashchange',()=>{sgUtvalg='';sgSeireAlle=false});
const SHIDO={sgseire:()=>{sgSeireAlle=!sgSeireAlle;draw()},
  sgutvalg:v=>{sgUtvalg=v;sgAlleOkter=0;sgMndN='';if(v)sgFane='okter';draw();if(v)$('main').scrollTop=0},
  sgvant:id=>medDato(()=>{const n=sideFor(medNavn(sideNavn)),W=id==='uker'?sgSeire(n).map(h=>h.u):id==='cup'?store.cup.hist.filter(h=>h.m===n).map(h=>h.u):[id],M=id==='mnd'&&sgMndTopp(n),L=gameSess().filter(s=>s.n===n&&(M?M.includes(key(s.s).slice(0,7)):W.includes(mandag(s.s))));if(!L.length)return say('MAYA has the hours, but not the single sessions.');svVis({t:M?`${vis(n)}, months on top`:id==='uker'?`${vis(n)}, weeks won`:id==='cup'?`${vis(n)}, cups won`:`${vis(n)}, ${pspenn(id,pluss(id,6))}`,L})})};
