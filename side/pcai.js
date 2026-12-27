/* Fanene på PC time, og tallene til AI-siden (aisiden.js): tiden i Claude og ChatGPT, ukene de vant, øktene og prosjektene. Settes inn foran start.js av build.py. */
// Prosjektet er navnet på mappen, som MAYA alt leser.
const PCFANER={pcover:'Overview',pckal:'Calendar',pcdogn:'Through the day',kapplop:'Long term'};
let pcFane='pcover',aiValgt='',aiAlle=false;
const aiPer=()=>{const t=plabI();return/^(This|Last) /.test(t)?t[0].toLowerCase()+t.slice(1):t};
const pcFaner=()=>`<div class="fnr pcfn" role="group" aria-label="PC time">${[['pcover','layout-grid'],['pckal','calendar'],['pcdogn','clock'],['kapplop','trending-up']].map(([k,i])=>`<button data-do="pcfane" data-id="${k}" aria-pressed="${pcFane===k}">${ic(i)}${PCFANER[k]}</button>`).join('')}</div>`;
addEventListener('hashchange',()=>{if(location.hash.slice(1)!=='pc-tid')pcFane='pcover';if(!/^#ai(\/|$)/.test(location.hash)){aiValgt='';aiAlle=false;aiFane='ainaa'}});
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
// Tiden i Claude og ChatGPT, også i nettleseren og appene. Står på fanen Time på AI-siden, når du velger dem.
function aiGrafDel(a,e,velg=''){
  const til=Math.min(a,Math.max(e,age())),par=aiPar(),P=punkter(til,e),S=par.map(n=>({n:vis(n),f:spillfarge(n),D:P.map(p=>span(p.a,p.b,'a:'+n)/(p.a-p.b+1))})),noe=S.some(s=>s.D.some(m=>m>=1)),sum=par.map(n=>[n,span(a,e,'a:'+n)]).filter(x=>x[1]>=1).map(([n,m])=>`${esc(vis(n))} ${dur(m)}`).join(', ');
  return`<section class="aig">${hdr(par.map(n=>esc(vis(n))).join(' and '),sum+(sum&&P.some(p=>p.a>p.b)?'. Minutes a day, on average':''),`<div class="ctl"><div class="aileg">${S.map(s=>`<span><i style="background:${s.f}"></i>${esc(s.n)}</span>`).join('')}</div>${velg}</div>`)}${noe&&P.length>1?linjer(S,P,{flate:true}):noe?`<div class="aien">${S.map(s=>`<div><i style="background:${s.f}"></i><b>${esc(s.n)}</b><span>${dur(s.D[0])}</span></div>`).join('')}</div>`:empty('AI shows up here once you have used Claude or ChatGPT in this period.')}</section>`;
}
const aiTidDel=(a,e)=>{const par=aiPar(),u=aiUker(par);return aiDogn(par,Math.min(a,Math.max(e,age())),e)+(u?`<section class="aig">${u}</section>`:'')+maFelt(a,e)};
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
const AIDO={pcfane:k=>{pcFane=k;pcDag='';if(page==='pc-tid'){draw();const b=document.querySelector('.pcfn [aria-pressed=true]'),f=b?.parentElement;if(f&&f.scrollWidth>f.clientWidth)f.scrollLeft=b.offsetLeft-f.offsetLeft-20}else location.hash='pc-tid'},ais:()=>AISDO.aifane('aipro'),aipros:w=>{aiValgt=aiValgt===w?'':w;aiAlle=false;draw()},aialle:()=>{aiAlle=!aiAlle;draw()}};
