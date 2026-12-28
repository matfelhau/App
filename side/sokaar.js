/* Mer i svarene i søket: året med vinneren av hver måned, bildene fra ett spill, en vanlig ukedag, og «close». Settes inn etter soksvar.js av build.py. */
const TOPPSOK=/^(?:my )?(?:top(?: \d+)? games?|most played(?: games?)?)$/;
// Tolv ruter. En måned før målingen startet, eller som ikke er kommet, er tom.
function sqvAar(å){
  const idag=key(Date.now()),først=key(dayAt(Math.max(0,age())));
  return`<div class="sqva">${SVM.map((_,i)=>{const a=`${å}-${p2(i+1)}-01`,b=key(new Date(+å,i+1,0)),navn=fmt(from(a),{month:'long'}),ute=a>idag||b<først;
    const v=ute?null:rank(group(dagerSiden(a<først?først:a),dagerSiden(b>idag?idag:b),'c:Spill','a')).find(g=>g[1]>=1&&svSpill(g[0]));
    return`<div class="${v?'':'tom'}" data-tip="${esc(`${navn}\t${v?`${vis(v[0])}, ${dur(v[1])}`:a>idag?'Not yet':ute?'Not tracked':'No games'}`)}"><span class="m">${navn.slice(0,3)}</span>${v?ico(v[0]):'<i></i>'}</div>`}).join('')}</div>`;
}
// «valheim pictures» viser de nyeste først. sqvFra er det første bildet som vises, og begynner på nytt når ordet endres.
let sqvFra=0,sqvOrd='';const SQVN=4;
function sqvBilder(q){
  const o=/^(.+?)\s+(?:pictures?|screenshots?|photos?)$/.exec(q);if(!own||!o)return null;if(sqvOrd!==q){sqvOrd=q;sqvFra=0}const s=o[1];
  if(!SB){const n=svNavn(s);if(!n)return null;if(!playing())hentSkjerm().then(()=>SB&&q0()===q&&find());return{h:`Pictures from ${esc(vis(n))}`,stor:playing()?'Not while you play':'Looking',ved:playing()?'MAYA looks for new pictures when the game is closed':'Finding your pictures',fig:'',H:[]}}
  const L=sbListe().L.filter(x=>!['Other','Steam'].includes(x.n)),N=[...new Set(L.map(x=>x.n))],k=s.replace(/\s+/g,''),kjent=svNavn(s),n=N.find(n=>n.toLowerCase()===s)||kjent&&N.find(n=>likt(n)===likt(navnEkte(kjent)))||N.find(n=>n.toLowerCase().startsWith(s))||N.find(n=>s.length>2&&n.toLowerCase().includes(s))||N.find(n=>k.length>1&&forbokst(n).startsWith(k));
  if(!n)return kjent?{h:`Pictures from ${esc(vis(kjent))}`,stor:'None yet',ved:'They show up here when you take one in the game',fig:'',H:[]}:null;
  const P=L.filter(x=>x.n===n);sqvFra=Math.max(0,Math.min(sqvFra,Math.floor((P.length-1)/SQVN)*SQVN));const V=P.slice(sqvFra,sqvFra+SQVN),bla=d=>()=>{sqvFra+=d*SQVN;sokI=0;find();$('q').focus()};
  const B=V.map(x=>[`<span class="sbk" data-sb="${x.id}"><i>${ic(x.sky?'globe':'image')}</i></span>`,x.navn||fmt(x.t,{day:'numeric',month:'short',year:'numeric'}),'',()=>sbAapne(x.id)]);
  const R=[...(sqvFra+SQVN<P.length?[[`<span class="sy">${ic('chevron-right')}</span>`,'Older pictures','',bla(1),{bli:true}]]:[]),...(sqvFra?[[`<span class="sy">${ic('chevron-left')}</span>`,'Newer pictures','',bla(-1),{bli:true}]]:[]),svRad('image','See all in Screenshots',()=>{sfane='bilder';sbBare='';sbSpill=n;location.hash==='#spill'?draw():location.hash='spill'})];
  return{h:`Pictures from ${esc(n)}`,stor:fl(P.length,'picture'),ved:P.length>SQVN?`${sqvFra+1} to ${sqvFra+V.length}`:'',fig:'',H:[...B,...R],G:[['',B,'sqvb'],['',R]]};
}
// Småbildene hentes slik som på Screenshots, og aldri mens et spill er foran.
function sqvHent(){if(sqvL&&sqvL.q!==q0())sqvL=null;const E=$('hits').querySelectorAll('[data-sb]');if(!E.length)return;for(const e of E){e.synes=true;sbHent(e)}sbKjor()}
// «fridays» og «valheim fridays»: snittet av de siste tolv, også dagene uten spill. Dager MAYA ikke var i gang, teller ikke med.
function sqvUkedag(q){
  const o=/^(?:my )?(?:(.+?)\s+(?:on )?)?(mon|tues|wednes|thurs|fri|satur|sun)days$/.exec(q);if(!o)return null;const n=o[1]&&!/^(all )?games$/.test(o[1])?svNavn(o[1]):'';if(o[1]&&!n&&!/^(all )?games$/.test(o[1]))return null;
  const u=SVU.indexOf(o[2]+'day'),navn=SVU[u][0].toUpperCase()+SVU[u].slice(1)+'s',f=n?'a:'+n:'c:Spill',K=[],h=n?`${esc(vis(n))}, ${navn}`:navn;
  for(let k=(new Date().getDay()-u+7)%7||7;k<=age()&&K.length<12;k+=7)if(store.days[key(dayAt(k))])K.push(k);
  if(K.length<4)return{h,stor:'Not enough yet',ved:`MAYA needs four ${navn} first, and has ${K.length}`,fig:'',H:[]};
  const snitt=add(K.map(k=>mins(k,f)))/K.length,G=new Map;if(!n)for(const k of K)for(const[a,m]of group(k,k,'c:Spill','a'))if(svSpill(a))G.set(a,(G.get(a)||0)+m/K.length);const R=rank(G).filter(g=>g[1]>=1),D=[...K].reverse(),top=Math.max(1,...D.map(k=>mins(k,f)));
  const fig=snitt>=1?(R.length?svSoyler(R):'')+`<div class="svd" style="--c:${n?spillfarge(n):'var(--acc)'}">${D.map(k=>{const m=mins(k,f);return`<div data-tip="${esc(`${svLang(key(dayAt(k)))}\t${m>=1?dur(m):'No games'}`)}"><i style="height:${m>=1?Math.max(3,m/top*72):2}px"></i></div>`}).join('')}</div><p class="svf m"><span>${fmt(dayAt(D[0]),SH)}</span><span>${fmt(dayAt(D.at(-1)),SH)}</span></p>`:'';
  return{h,stor:dur(snitt),ved:`on average, the last ${K.length}`,fig,H:[svRad('history',`See the last ${navn.slice(0,-1)}`,()=>svDagen(key(dayAt(K[0]))))]};
}
// «close» viser det som kan lukkes, det tyngste først. Ingen rad er valgt før du velger selv. Det lukkes slik krysset i vinduet gjør, og søket blir stående.
// Radene bytter aldri plass mens lista står åpen, og et program som er lukket, blir stående som «Closed». Da treffer musa og Enter alltid det programmet du ser.
let sqvL=null;
function sqvLukk(q){
  const o=/^close(?:\s+(.+))?$/.exec(q);if(!o)return null;const S=nSkjult(),M=new Map;for(const[n,m]of perf?.top||[])if(kanLukkes(n))M.set(n.toLowerCase(),[n,m]);for(const a of apneProg()){const n=demo?a:filnavn(a);if(!M.has(n.toLowerCase())&&kanLukkes(n))M.set(n.toLowerCase(),[n,0])}
  const F=[...M.values()].map(([n,m])=>({n,m,v:visProsess(n)})).filter(x=>!S(x.v)&&(!o[1]||vis(x.v).toLowerCase().includes(o[1])||x.n.toLowerCase().startsWith(o[1]))).sort((a,b)=>b.m-a.m),id=x=>x.n.toLowerCase(),før=sqvL?.q===q?sqvL.R:[],R=før.map(x=>{const y=F.find(y=>id(y)===id(x));return y?{...y,m:y.m||x.m}:{...x,borte:true}});for(const y of F)if(R.length<8&&!før.some(x=>id(x)===id(y)))R.push(y);sqvL={q,R};const L=R;
  if(!L.length)return o[1]?null:{h:'',under:'Close a program',tom:'Nothing here can be closed',H:[]};
  return{h:'',under:'Close a program',enter:'Close',ingen:!o[1],H:L.map(({n,m,v,borte})=>{const t=LUKKER.get(n.toLowerCase()),gaar=!borte&&t&&Date.now()-t<12e3;return[ico(v),vis(v),borte?'Closed':gaar?'Closing …':t?'Still open. It may be asking if you want to save':m>=1024?nf(m/1024,1)+' GB':m?m+' MB':'',()=>{if(!gaar&&!borte)LUKKDO.lukkprog(n);find();$('q').focus()},{bli:true}]})};
}
// Lista følger med mens den står åpen.
const sqvNy=()=>{if($('sf').classList.contains('stor')&&!sokVed&&/^close\b/.test(q0()))find()};
