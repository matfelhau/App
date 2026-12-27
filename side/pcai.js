/* Fanen AI på PC time: tiden i Claude og ChatGPT, ukene de vant, og prosjektene i Claude Code. Settes inn foran start.js av build.py. */
// Navn på økter vises aldri. En økt heter når den begynte, og prosjektet er navnet på mappen, som MAYA alt leser.
const PCFANER={pcover:'Overview',pckal:'Calendar',pcdogn:'Through the day',kapplop:'Long term',pcai:'AI'};
let pcFane='pcover',aiValgt='',aiAlle=false;
const aiPer=()=>{const t=plabI();return/^(This|Last) /.test(t)?t[0].toLowerCase()+t.slice(1):t};
const pcFaner=()=>`<div class="fnr pcfn" role="group" aria-label="PC time">${[['pcover','layout-grid'],['pckal','calendar'],['pcdogn','clock'],['kapplop','trending-up'],['pcai','sparkles']].map(([k,i])=>`<button data-do="pcfane" data-id="${k}" aria-pressed="${pcFane===k}">${ic(i)}${PCFANER[k]}</button>`).join('')}</div>`;
addEventListener('hashchange',()=>{if(location.hash.slice(1)!=='pc-tid'){pcFane='pcover';aiValgt='';aiAlle=false}});
// De to du bruker mest. Claude og ChatGPT er med til andre har mer tid.
function aiPar(){const T=group(Math.max(0,age()),0,'c:AI','a');for(const n of['Claude','ChatGPT'])if(!T.has(n)&&catOf(n)!==HIDE&&(!has(store.apps,n)||catOf(n)==='AI'))T.set(n,0);const R=n=>n==='Claude'?0:n==='ChatGPT'?1:2;return rank(T).slice(0,2).map(x=>x[0]).sort((a,b)=>R(a)-R(b))}
// Alle øktene i perioden: {id, a: 'c' eller 'x', w: prosjektet, s: start, e: slutt, m: minutter i arbeid eller null når de ikke er lagret}. En økt over midnatt er én økt.
function aiOkter(a,b){
  const O=new Map;for(let k=a;k>=b;k--){const d=store.days[key(dayAt(k))];if(!d)continue;
    for(const id of d.ai||[])if(!O.has(id))O.set(id,{id,a:id[0],w:null,s:0,e:0,m:null});
    for(const id in d.ak||{}){const[t,w,s,e]=d.ak[id],o=O.get(id)||{id,a:t,s:0,e:0,m:null};o.a=t;o.w=w;o.s=o.s?Math.min(o.s,s):s;o.e=Math.max(o.e,e);const L=d.akt?.[id];if(L)o.m=(o.m||0)+aiMin(L);O.set(id,o)}}
  return[...O.values()];
}
const aiMin=L=>{let s=0;for(let i=0;i+1<L.length;i+=2)s+=L[i+1]-L[i];return s/60};
// Tiden på et prosjekt: jobber to økter samtidig, teller tiden én gang.
function aiProsjekter(a,b,O){
  const P=new Map;for(const o of O)if(o.w!==null){const p=P.get(o.w)||{w:o.w,O:[],e:0,m:null};p.O.push(o);p.e=Math.max(p.e,o.e);P.set(o.w,p)}
  for(let k=a;k>=b;k--){const d=store.days[key(dayAt(k))],S=new Map;for(const id in d?.akt||{})if(d.ak?.[id])S.set(d.ak[id][1],[...(S.get(d.ak[id][1])||[]),...d.akt[id]]);for(const[w,L]of S){const p=P.get(w);if(p)p.m=(p.m||0)+aiMin(loggSlaaI(L,1))}}
  return[...P.values()].sort((x,y)=>(y.m||0)-(x.m||0)||y.e-x.e);
}
const aiNavn=w=>esc(w||'No folder'),aiTid=m=>m===null?'':m<1?'< 1 min':dur(m),aiNaa=o=>ais.some(x=>x.a+x.id===o.id&&Date.now()-x.t<12e4);
function aiside(){
  const N=len(),e=pB(),a=e+N-1,sk=skift(),par=aiPar(),tot=span(a,e,'c:AI'),til=Math.min(a,Math.max(e,age())),O=aiOkter(a,e),F=sk?aiOkter(a+sk,e+sk):null;
  const mot=(m,w,vis=dur)=>{const d=Math.round(m)-Math.round(w);return!sk||w<1&&m<1?'':d?`${vis(Math.abs(d))} ${d>0?'more':'less'}`:'The same'},tall=(h,v,u,ord='')=>`<div><h3>${h}</h3><div class="v"><b>${v}</b></div><p class="el"><span class="el">${u||'&nbsp;'}</span>${ord}</p></div>`;
  const kode=x=>O.filter(o=>o.a===x).length,c=kode('c'),x=kode('x');
  const kort=`<div class="kp aikp">${tall('AI, '+aiPer(),dur(tot),mot(tot,sk?span(a+sk,e+sk,'c:AI'):0),pcOrd('c:AI'))}${par.map(n=>[n,span(a,e,'a:'+n)]).map(([n,m])=>tall(esc(vis(n)),dur(m),mot(m,sk?span(a+sk,e+sk,'a:'+n):0))).join('')}${tall(x&&!c?'Codex sessions':x?'AI sessions':'Claude Code sessions',nf(O.length),x&&c?`${nf(c)} in Claude Code, ${nf(x)} in Codex`:F?mot(O.length,F.length,nf):'')}</div>`;
  const P=punkter(til,e),S=par.map(n=>({n:vis(n),f:spillfarge(n),D:P.map(p=>span(p.a,p.b,'a:'+n)/(p.a-p.b+1))})),noe=S.some(s=>s.D.some(m=>m>=1));
  const graf=`<section class="aig">${hdr(par.map(n=>esc(vis(n))).join(' and '),P.some(p=>p.a>p.b)?'Minutes a day, on average':'',`<div class="aileg">${S.map(s=>`<span><i style="background:${s.f}"></i>${esc(s.n)}</span>`).join('')}</div>`)}${noe&&P.length>1?linjer(S,P,{flate:true}):noe?`<div class="aien">${S.map(s=>`<div><i style="background:${s.f}"></i><b>${esc(s.n)}</b><span>${dur(s.D[0])}</span></div>`).join('')}</div>`:empty('AI shows up here once you have used Claude or ChatGPT in this period.')}${aiUker(par)}</section>`;
  return['PC time',`You have used AI for ${dur(iDag('c:AI'))} today.`,pcPeriode(),pcFaner()+kort+graf+aiDogn(par,til,e)+aiKode(a,e,O)+maFelt(a,e)];
}
/* ---------- Når på dagen ---------- */
// Minuttene i hver time, snitt per dag i perioden. Dager uten timer per program er ikke med.
function aiDogn(par,a,b){
  const{P,uten}=pdTimer(a,b),D=par.map(n=>P.map(M=>M.get(n)||0)),T=P.map((_,i)=>add(D.map(x=>x[i]))),F=T.findIndex(m=>m>=1),L=T.findLastIndex(m=>m>=1),dager=Math.max(1,a-b+1-uten);if(F<0)return'';
  const f=Math.max(0,Math.min(F,L-5)),l=Math.max(L,Math.min(23,f+5)),S=par.map((n,i)=>({n:vis(n),f:spillfarge(n),D:D[i].slice(f,l+1).map(m=>m/dager)})),topp=par.map((n,i)=>[n,D[i].indexOf(Math.max(...D[i])),add(D[i])]).filter(x=>x[2]>=1).map(([n,h])=>`${esc(vis(n))} around ${p2(h)}`);
  return`<section class="aig">${hdr('When you use them',`Most ${topp.join(', ')}${dager>1?'. Minutes a day in each hour, on average':''}`)}${linjer(S,Array.from({length:l-f+1},(_,i)=>({l:p2(f+i),full:`${p2(f+i)}:00 to ${p2((f+i+1)%24)}:00`})),{flate:true,kl:'pdl',vis:v=>v>0&&v<1?'< 1 min':dur(v)})}</section>`;
}
/* ---------- Weeks won ---------- */
// Tolv uker fra mandag. Søylen er hvor mye uka ble vunnet med. Uka som går, er blek og teller ikke ennå.
function aiUker(par){
  const dow=(dayAt(0).getDay()+6)%7,U=Array.from({length:12},(_,i)=>{const w=11-i,b=w?dow+1+(w-1)*7:0,a=dow+w*7,[x,y]=par.map(n=>span(a,b,'a:'+n)),d=Math.round(x)-Math.round(y);return{w,a,b,x,y,v:d>0?0:d<0?1:-1,d:Math.abs(d)}});
  if(par.length<2||!U.some(u=>u.w&&u.v>=0))return'';const M=Math.max(...U.map(u=>u.d)),V=[0,1].map(i=>U.filter(u=>u.w&&u.v===i).length);
  return`<div class="aiu"><div><b>Weeks won</b><span class="m">${par.map((n,i)=>`${esc(vis(n))} ${V[i]}`).join(', ')}</span></div><div>${U.map(u=>{const t=(u.w?'Week '+week(dayAt(u.b)):'This week so far')+par.map((n,i)=>`\n\u0001${vis(n)}\t${dur(u[i?'y':'x'])}`).join('');return`<div tabindex="0" role="img" class="${u.w?'':'aiua'}" data-tip="${esc(t)}">${u.v<0?'<u></u><i></i>':`<u style="height:${Math.max(6,u.d/M*100)}%;background:${spillfarge(par[u.v])}"></u>${ico(par[u.v])}`}</div>`}).join('')}</div></div>`;
}
/* ---------- Prosjektene ---------- */
function aiKode(a,b,O){
  const P=aiProsjekter(a,b,O),bare=x=>O.length&&O.every(o=>o.a===x),navn=bare('x')?'Codex projects':O.some(o=>o.a==='x')?'Projects':'Claude Code projects',fl2=n=>fl(n,'session');
  if(!P.length)return`<section>${hdr('Claude Code projects',O.length?`${fl2(O.length)} in this period`:'')}${empty(O.length?'MAYA did not save which project they were in back then.':'Projects show up here when you use Claude Code or Codex on this PC.')}</section>`;
  const M=Math.max(...P.map(p=>p.m||0)),v=P.find(p=>p.w===aiValgt)||P[0],L=v.O.sort((x,y)=>y.e-x.e),vis2=aiAlle?L:L.slice(0,6),farge=p=>spillfarge(p.O.every(o=>o.a==='x')?'ChatGPT':'Claude');
  const rad=o=>{const nå=aiNaa(o),k=-until(key(o.s)),dag=k>1&&k<7?fmt(dayAt(k),{weekday:'long'}):near(k);return`<li>${ico(o.a==='c'?'Claude':'ChatGPT')}<b>${dag}, ${klok(o.s)}</b>${nå?'<span class="ainaa">Working now</span>':''}<span class="m">${nå||o.e-o.s<6e4?'':`to ${klok(o.e)}`}</span><span>${aiTid(o.m)}</span>${aiKnapp(o)}</li>`};
  return`<div class="r aip"><section>${hdr(navn,M>0?`Time worked, ${aiPer()}`:plab())}<div role="group" aria-label="Projects">${P.slice(0,8).map(p=>`<button data-do="aipros" data-id="${esc(p.w)}" aria-pressed="${p===v}"><span><b class="el">${aiNavn(p.w)}</b><span>${aiTid(p.m)}</span></span>${p.m&&M?`<u><i style="width:${Math.max(1,p.m/M*100)}%;background:${farge(p)}"></i></u>`:''}<span class="m">${fl2(p.O.length)}${p.m===null?`, last used ${lav(nearT(p.e))}`:''}</span></button>`).join('')}</div></section><section>${hdr(aiNavn(v.w),`Last used ${lav(nearT(v.e))}, ${klok(v.e)}`)}${aiMangler(L)}<ul class="aio">${vis2.map(rad).join('')}</ul>${L.length>6?`<button class="bt" data-do="aialle">${aiAlle?'Show fewer':`Show all ${L.length}`}</button>`:''}</section></div>`;
}
const AIDO={pcfane:k=>{pcFane=k;pcDag='';if(page==='pc-tid'){draw();const b=document.querySelector('.pcfn [aria-pressed=true]'),f=b?.parentElement;if(f&&f.scrollWidth>f.clientWidth)f.scrollLeft=b.offsetLeft-f.offsetLeft-20}else location.hash='pc-tid'},ais:()=>AIDO.pcfane('pcai'),aipros:w=>{aiValgt=w;aiAlle=false;draw()},aialle:()=>{aiAlle=!aiAlle;draw()}};
