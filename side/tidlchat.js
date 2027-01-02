/* Earlier på et prosjekt, samlet dag for dag (ai-tidligere). Settes inn foran start.js av build.py. */
// Samtalen står den siste dagen den jobbet, med timene og filene fra den dagen, slik de ligger i days.akt og days.ax. Det som ikke er lagret, står tomt og aldri som 0.
const ATDDAGER=10,atdNavn=k=>k<2?near(k):fmt(dayAt(k),{weekday:'long',day:'numeric',month:'long',...medAar(dayAt(k))});
// Dagene fra den nyeste: {k, L}. Bare så mange som skal vises, så tre år med samtaler ikke leses hver gang siden tegnes.
function atdDager(L,maks){
  const B=new Map,dag=k=>{if(!B.has(k))B.set(k,aiDag(k));return B.get(k)},G=[];let g=null;
  // En økt som sluttet akkurat ved midnatt, hører til dagen den er lagret på.
  for(const x of L){let k=-until(key(x.e));if(!dag(k)?.ak?.[x.id]&&dag(k+1)?.ak?.[x.id])k++;if(g?.k!==k){if(G.length===maks)break;G.push(g={k,d:dag(k)||{},L:[]})}g.L.push(x)}
  return G;
}
// Hvorfor en gammel samtale stoppet, uten klokka: den står allerede til høyre.
const atdStopp=r=>r&&aiKol(r)==='stopp'?aiStatT(r,'stopp').replace(aiNaarT(r.e),'').replace(/(,| since)? *$/,''):'';
function atdRad({o,r,e,I},d){
  if(r&&ncO.get(r.id)?.st!=='apnet'&&ncKort(r))return aprRad(o,r,false);
  const p=o.be,t=I.flatMap(id=>d.akt?.[id]||[]),f=add(I.map(id=>d.ax?.[id]?.[5]||0)),lagt=r&&aiKol(r)==='lagt',st=atdStopp(r),R=p&&beR(p).find(Boolean),tit=p?R?aiTit(R):esc(beSpm(p).replace(/\s+/g,' ').slice(0,80))||'Two answers':pjsTit(o,r);
  return`<li class="atdr" data-atd="${p?'':o.id}"><button data-do="${p?'beapne':lagt?'aividere':'acapne'}" data-id="${p?p.t:o.id}"><span class="atdl${p||o.id[0]==='c'?' atdc':''}">${p?ic('logo-claude')+ic('logo-codex'):ic(o.id[0]==='x'?'logo-codex':'logo-claude')}</span><b class="el"${r&&!p?aiTitHel(r,60):''}>${tit}</b>${st?`<small class="el">${st}</small>`:''}${lagt?'<em>Continue</em>':''}<i></i><span class="atdf">${f?fl(f,'file'):''}</span><span class="atdt">${t.length?aiTid(aiMin(loggSlaaI(t,1))):''}</span><time>${klok(e)}</time></button>${p?'':aiKnapp(o)}</li>`;
}
function atdVis(v,L){
  if(!L.length)return'';const E=new Map(v.O.map(o=>[o.id,o.e]));
  L=L.map(([o,r])=>{const I=(o.be?[o.be.c,o.be.x]:[o.id]).filter(Boolean);return{o,r,I,id:I[0],e:o.be?Math.max(...I.map(id=>E.get(id)||0))||o.be.t:o.e}}).sort((a,b)=>b.e-a.e);
  const alle=aiFlere.has('aprfor'),G=atdDager(L,alle?1/0:ATDDAGER),n=add(G.map(g=>g.L.length));
  // Dagene flytter seg som én blokk når noe over dem endres (ayEtter). Resten måles ikke, for da må nettleseren legge ut alle radene.
  // Jobbet to samtidig, teller tiden én gang, som på Time.
  return`<section class="aprgr apr-for"><h2>Earlier<span>${nf(L.length)}</span></h2>${G.map(({k,d,L},i)=>{const m=aiMin(loggSlaaI(L.flatMap(x=>x.I.flatMap(id=>d.akt?.[id]||[])),1));return`<div class="atdg"${i<ATDDAGER?` data-ay="atd${key(dayAt(k))}"`:''} style="--n:${L.length}"><h3>${atdNavn(k)}<span>${m?aiTid(m):''}</span></h3><ul>${L.map(x=>atdRad(x,d)).join('')}</ul></div>`}).join('')}${alle&&G.length>ATDDAGER||n<L.length?`<button class="bt" data-do="aiflere" data-id="aprfor">${alle?'Show fewer':`Show all ${nf(L.length)}`}</button>`:''}</section>`;
}
// Navnene ligger i loggene, og hentes bare til radene du ser. Ellers ble Show all til hundrevis av filer.
function atdNavnene(I=[]){
  const H=innerHeight,R=new Set((AINAA?.L||[]).map(r=>r.id));
  for(const g of document.querySelectorAll('.atdg')){const q=g.getBoundingClientRect();if(q.bottom<-200)continue;if(q.top>H+400)break;for(const l of g.querySelectorAll('.atdr')){const y=l.getBoundingClientRect();if(y.bottom>-200&&y.top<H+400&&l.dataset.atd&&!R.has(l.dataset.atd))I.push(l.dataset.atd)}}
  auNavn(I);
}
let atdVent=0;document.addEventListener('scroll',()=>{if(page==='ai'&&!atdVent)atdVent=setTimeout(()=>{atdVent=0;if(page==='ai'&&document.querySelector('.atdg'))atdNavnene()},200)},{capture:true,passive:true});
