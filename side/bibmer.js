/* Fire valg fra Mathias 2.1.2027 (natt-300): Finished på Up next (bi-ferdig), opptak og ledig plass på veggen (bi-disk), filteret på øktene (bi-oktfilter) og versjon for versjon på History (bi-versjon). Settes inn foran start.js av build.py. */
/* ---------- Finished nederst på Up next ---------- */
const BMRKORT=8;let bmrAlle=false;
function bmrFerdig(){
  const A=synligFerdig().sort((a,b)=>b.d.localeCompare(a.d));if(!A.length)return'';const B=bibliotek(),X=(bmrAlle?A:A.slice(0,BMRKORT)).map(f=>({...medNavn(f.n,B),f}));for(const x of X)VIST.set(x.id,x);
  return`<section id="bmrferdig">${hdr('Finished','',`<div class="ctl">${A.length>BMRKORT?`<button class="bt" data-do="bmralle">${bmrAlle?'Show fewer':`Show all ${nf(A.length)}`}</button>`:''}<button class="bt" data-do="ferdig" data-id="">${ic('check')}Mark a game</button></div>`)}<div class="bmrfk">${X.map(x=>`<button data-do="ferdigside" data-id="${esc(x.f.id)}">${fsBilde(x.f,x)}<span><span><b>${esc(x.f.n)}</b><span class="m">${fsNaar(x.f.d)}${x.f.m>=1?`, ${fsT(x.f.m)}`:''}</span></span>${x.f.k?`<span class="bmrk"><b>${x.f.k}</b> of 10</span>`:''}</span></button>`).join('')}</div></section>`;
}
/* ---------- Opptakene og den ledige plassen på veggen ---------- */
// Summen fra sist vises med en gang. Listen over opptakene leses i bakgrunnen.
function bmrOpptak(){
  if(!own||demo)return null;if(!OQL){oqLes();const s=sistTa('bmropp');return Array.isArray(s?.i)&&s.b>0&&typeof s.d==='string'?s:null}
  const S=oqSkjult(),V=OQL.filter(x=>x.b>0),o={b:add(V.map(x=>x.b)),d:/^[a-z]:/i.test(oqMappe||'')?oqMappe.slice(0,2).toUpperCase():'',i:V.filter(S).slice(0,6).map(x=>x.id)};sistGjem('bmropp',o);return o.b>0?o:null;
}
// Én del for hver disk med spill. Uten plass å vise er det bare én vegg, som før.
function bmrDisker(S,tall,o){
  const M=new Map,leg=(d,x)=>{M.has(d)||M.set(d,[]);if(x)M.get(d).push(x)};for(const x of S)leg(vareDisk(x),x);if(o?.d)leg(o.d);
  return[...M].map(([d,L])=>{const g=add(L.map(tall)),r=o&&(o.d||[...M.keys()][0])===d?o.b/1e9:0,l=ledigPaa(d);return{d,L,g,r,l:l>=1?l:0}}).sort((a,b)=>b.g+b.r-a.g-a.r);
}
// Ruten med ledig plass er aldri større enn alt det andre til sammen, ellers forsvinner spillene på en nesten tom disk. Tallet er alltid det riktige.
const bmrFri=D=>Math.min(D.l,Math.max(D.g+D.r,1)),bmrDel=D=>{const s=D.r+bmrFri(D);return s?D.g?Math.max(.12,s/(D.g+s)):1:0};
function bmrSide(D,o){
  const fri=bmrFri(D),s=D.r+fri,h=D.r?D.l?Math.min(88,Math.max(12,D.r/s*100)):100:0,rute=(t,b,topp,hoy)=>`<span><b>${t}</b><small>${b}</small></span>`;
  return`<div class="vgg bmrs">${D.r?`<button class="bmro" data-do="bmrrydd" style="left:0;top:0;width:100%;height:${h.toFixed(2)}%" aria-label="Your recordings, ${oqGB(D.r*1e9)}. Free up space"><span class="bmrm" aria-hidden="true">${o.i.map(i=>`<span data-oq="${i}"><i></i></span>`).join('')}</span>${rute(oqGB(D.r*1e9),'Your recordings')}</button>`:''}${D.l?`<div class="bmrl" style="left:0;top:${h.toFixed(2)}%;width:100%;height:${(100-h).toFixed(2)}%">${rute(oqGB(D.l*1e9),`Free${D.d?` on ${D.d}`:''}`)}</div>`:''}</div>`;
}
/* ---------- Filteret på øktene ---------- */
const BMRF=[['video','With video'],['trekk','Pulls'],['kamp','Fights'],['niva','New levels']];let bmrF='';
function bmrValg(S,HE){
  const T=HE.typer||new Map,n=k=>S.filter(o=>T.get(o)?.has(k)).length,R=BMRF.map(([k,t])=>[k,t,n(k)]).filter(r=>r[2]);if(!R.some(r=>r[0]===bmrF))bmrF='';if(!R.length)return'';
  return`<section class="bmrf"><div class="ss" role="group" aria-label="What happened">${[['','All',S.length],...R].map(([k,t,a])=>`<button data-do="bmrf" data-id="${k}" aria-pressed="${bmrF===k}">${t} <small>${nf(a)}</small></button>`).join('')}</div></section>`;
}
const bmrSiler=(S,HE)=>bmrF?S.filter(o=>HE.typer?.get(o)?.has(bmrF)):S;
/* ---------- Versjon for versjon ---------- */
// Datoene er fra nyhetene til spillet (events.js). En økt hører til versjonen den begynte i. Før den første kjente versjonen vises ingenting.
function bmrVer(n,S){
  const k=!demo&&evlKilde(n);if(!k)return[];const nå=Date.now(),V=evlL().filter(x=>x.k===k&&x.y==='v'&&x.n!==EVLNESTE).map(x=>({v:x.n.replace(/^Version /,''),a:evlMs(x.a,n),b:evlMs(x.b,n)})).filter(x=>x.a<=nå).sort((a,b)=>a.a-b.a);
  for(const[i,x]of V.entries()){x.til=V[i+1]?.a??(x.b&&x.b<=nå?x.b:null);x.L=S.filter(o=>o.s>=x.a&&(x.til===null||o.s<x.til))}
  const f=V.findIndex(x=>x.L.length);return f<0?[]:V.slice(f).reverse();
}
function bmrVersjoner(n,S){
  const V=bmrVer(n,S);if(!V.length)return'';const H=shrHendte(n,S),T=H.tall||new Map,år=new Date().getFullYear(),dag=(t,ut)=>fmt(t,{day:'numeric',month:'short',...(ut||new Date(t).getFullYear()!==år?{year:'numeric'}:{})});
  const R=V.map(x=>{const t=x.L.map(o=>T.get(o)).filter(Boolean);return{...x,m:add(x.L.map(o=>o.m)),lest:x.L.some(o=>H.typer?.get(o)?.has('video'))||t.length>0,p:add(t.map(q=>q.p)),f:[...new Set(t.flatMap(q=>[...q.fikk]))]}}),topp=Math.max(...R.map(r=>r.m),1),med=R.some(r=>r.p||r.f.length);
  return`<section>${hdr('Version by version','')}<div class="bmrv${med?'':' bmru'}" style="--q:${spillfarge(n)}"><div aria-hidden="true"><span>Version</span><span>Played</span><span></span>${med?'<span>Pulls</span><span>New characters</span>':''}</div>${R.map(r=>`<button data-do="bmrv" data-id="${esc(r.v)}" ${r.L.length?'':'disabled'}><span><b>${esc(r.v)}</b><span class="m">${r.til===null?`Since ${dag(r.a)}`:`${dag(r.a)} to ${dag(r.til)}`}</span></span><span class="bar"><i style="width:${(r.m/topp*100).toFixed(1)}%"></i></span><b>${r.m>=1?tt(r.m):'0 h'}</b>${med?`<b class="bmrp">${r.lest?`${nf(r.p)}<span class="bmrt"> ${r.p===1?'pull':'pulls'}</span>`:''}</b><span class="bmra">${r.f.length?r.f.slice(0,5).map(a=>{const id=evlKar(n,a);return`<i data-tip="${esc(a)}">${id?bmrAnsikt(id,a):esc(a.slice(0,2))}</i>`}).join('')+(r.f.length>5?`<span class="m">+${r.f.length-5}</span>`:''):r.lest?'<span class="m">None</span>':''}</span>`:''}</button>`).join('')}</div></section>`;
}
const bmrAnsikt=(id,navn)=>`<span class="svb" data-svk="${esc(id)}" role="img" aria-label="${esc(navn)}">${svB[id]?svImg(id,80):`<i>${esc(navn.split(/\s+/).slice(0,2).map(t=>t[0]).join(''))}</i>`}</span>`;
addEventListener('hashchange',()=>{bmrF='';if(!/^#?(spill)?$/.test(location.hash))bmrAlle=false});
const BMRDO={bmralle:()=>{bmrAlle=!bmrAlle;draw()},bmrrydd:()=>clRyddApne(),bmrf:k=>{bmrF=k;sgAlleOkter=0;sgMndN='';draw()},
  bmrv:v=>medDato(()=>{const n=sideFor(medNavn(sideNavn)),x=bmrVer(n,maalteOkter().filter(s=>s.n===n&&s.m>=1)).find(q=>q.v===v);if(!x?.L.length)return;const I=new Set(x.L.map(o=>o.s)),L=gameSess().filter(s=>s.n===n&&I.has(s.s));svVis({t:`${vis(n)}, version ${v}`,L:L.length?L:x.L})})};
