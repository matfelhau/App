/* PC time: siden for ett program (#pc-tid/navn). Timene, døgnet, hvor lenge du blir, og det du bruker ved siden av. Settes inn foran start.js av build.py. */
// Alt regnes av days[dato].a og .t, og av pbDag og pbSiste (pcbruk.js). Et spill har sin egen side, og et program som ikke telles, kan ikke åpnes.
const PPDAGER=28,PPKVELD=14;let ppVis='d';
const pcProg=()=>{const h=location.hash;if(page!=='pc-tid'||!h.startsWith('#pc-tid/'))return'';try{return decodeURIComponent(h.slice(8))}catch{return''}};
const progAdr=n=>catOf(n)==='Spill'?sideAdr(n):'#pc-tid/'+encodeURIComponent(n),tilProg=n=>`<a class="til" href="${progAdr(n)}">${esc(vis(n))}</a>`,navnProg=n=>`<div class="n">${ico(n)}<b class="el">${tilProg(n)}</b></div>`;
// Dager på rad. I dag bryter ikke rekka før dagen er over.
function ppRekke(n){let k=mins(0,'a:'+n)>=1?0:1,naa=0,r=0,best=0;while(mins(k,'a:'+n)>=1){naa++;k++}for(let i=age();i>=0;i--){r=mins(i,'a:'+n)>=1?r+1:0;best=Math.max(best,r)}return[naa,best]}
// Hver gang du var i programmet: [antall, minutter til sammen, dager med nøyaktige tider].
function ppGang(n){let g=0,s=0,d=0;for(let k=Math.min(age(),PPDAGER-1);k>=0;k--){const D=pbDag(key(dayAt(k)));if(!D)continue;d++;if(D[n]){g+=D[n][0];s+=D[n][1]/60}}return[g,s,d]}
// Det du brukte i de samme klokketimene. Ikke nødvendigvis samtidig, bare i samme time.
function ppVed(n){
  const M=new Map,H=Array(24).fill(0);let t=0;for(let k=Math.min(age(),PPDAGER-1);k>=0;k--){const T=store.days[key(dayAt(k))]?.t;if(!T?.[n])continue;for(const h in T[n]){const m=T[n][h];if(!(m>0)||!(h<24))continue;H[h]+=m;if(m<2)continue;t++;for(const q in T)if(q!==n&&catOf(q)!==HIDE&&T[q][h]>=2)M.set(q,(M.get(q)||0)+1)}}
  return{L:rank(M).slice(0,5),t,H};
}
function ppGraf(n){
  const uker=ppVis==='u',alder=Math.max(0,age()),dow=(dayAt(0).getDay()+6)%7,kan=alder-dow>=14,a=uker&&kan?null:Math.min(alder,29);let P;
  if(a===null){P=[];for(let b=0,w=0;b<=alder&&w<52;w++){const e=Math.min(alder,dow+w*7);P.unshift({a:e,b,l:w?fmt(dayAt(e),SH):'This week',full:w?pspenn(key(dayAt(e)),key(dayAt(b))):'This week'});b=e+1}}else P=punkter(a,0,30);
  const D=P.map(p=>span(p.a,p.b,'a:'+n)),velg=`<div class="ss" role="group" aria-label="Show">${[['d','Days'],['u','Weeks']].map(([k,t])=>`<button data-do="ppvis" data-id="${k}" aria-pressed="${(uker&&kan?'u':'d')===k}" ${k==='u'&&!kan?sperret(t,'It needs two whole weeks'):''}>${t}</button>`).join('')}</div>`;
  return`<section>${hdr(a===null?'Week by week':'Day by day','',velg)}${P.length>1?linjer([{n:vis(n),f:spillfarge(n),D}],P,{flate:true}):`<p class="m">${dur(D[0])} today. The graph starts tomorrow.</p>`}</section>`;
}
function ppDogn(n,H){
  const M=Math.max(...H);if(M<1)return`<section>${hdr('Through the day')}${empty('It fills in while you use it.')}</section>`;const topp=H.indexOf(M);
  return`<section>${hdr('Through the day')}<div class="ppd" style="--q:${spillfarge(n)}">${H.map((m,h)=>`<i class="${h===topp?'na':''}" style="height:${m<1?2:Math.max(4,m/M*130).toFixed(0)}px" ${m<1?'':`tabindex="0" role="img" data-tip="${p2(h)}:00 to ${p2((h+1)%24)}:00\t${dur(m)}"`}></i>`).join('')}</div><div class="ppk" aria-hidden="true">${[0,6,12,18,24].map(h=>`<span>${p2(h%24)}</span>`).join('')}</div></section>`;
}
// De siste kveldene, og hva som var det siste du gjorde hver av dem.
function ppSist(n){
  const R=[];for(let k=Math.min(age(),PPKVELD);k>0;k--){const s=pbSiste(key(dayAt(k)));if(s)R.push([k,...s])}const g=R.filter(r=>r[1]===n).length;
  return`<section>${hdr('Last thing of the day')}${R.length?`<p class="ppt"><b>${g} of ${fl(R.length,'day')}</b></p><div class="pps" style="--q:${spillfarge(n)}">${R.map(([k,m,t])=>`<i class="${m===n?'ja':''}" tabindex="0" role="img" data-tip="${esc(`${fmt(dayAt(k),{weekday:'long',day:'numeric',month:'long'})}\n${vis(m)}\t${klok(t)}`)}"></i>`).join('')}</div>`:empty('It shows up here tomorrow.')}</section>`;
}
function progside(n){
  const c=catOf(n),i7=span(6,0,'a:'+n),før=age()>=13?span(13,7,'a:'+n):null,alt=span(Math.max(0,age()),0,'a:'+n);
  if(c===HIDE||!has(store.apps,n)&&alt<1)return['PC time','','',pcFaner()+`<section>${tomSide('monitor',c===HIDE?`${esc(vis(n))} is not counted`:'Nothing here yet','','<a class="bt bk" href="#pc-tid">Back to PC time</a>')}</section>`];
  let st=0;for(let k=1;k<=age();k++)if(mins(k,'a:'+n)>mins(st,'a:'+n))st=k;const V=ppVed(n),[g,s,d]=ppGang(n),[naa,best]=ppRekke(n),ai=/^(Claude|ChatGPT|Codex)$/.test(n)?['ai','See AI']:c==='Musikk'?['musikk','See Music']:null;
  const ctl=`${ai?`<a class="bt" href="#${ai[0]}">${ai[1]}</a>`:''}${typ(n)}<button class="bt ikon" data-do="ppmeny" aria-haspopup="menu" aria-label="More">${ic('ellipsis')}</button>`,mot=før===null?'':Math.round(i7)-Math.round(før);
  return[vis(n),'',ctl,pcFaner()+kpi([['clock','bl','Last 7 days',dur(i7),'',mot===''?`${dur(alt)} in total`:mot?`${dur(Math.abs(mot))} ${mot>0?'more':'less'} than the 7 days before`:'The same as the 7 days before'],['timer','li','Each time you open it',g?pkLengde(s/g*60):'–','',g?`${fl(g,'time')} in ${fl(d,'day')}`:'No exact times yet'],['flame','or','Days in a row',nf(naa),naa>1&&naa===best?'<span class="d up">Record</span>':'',`Your record is ${fl(best,'day')}`],['calendar','gr','Biggest day',dur(mins(st,'a:'+n)),'',near(st)]])+
    ppGraf(n)+`<div class="r pp3"><section>${hdr('In the same hour')}${V.L.map(([q,t])=>`<div class="mvr">${ico(q)}<b class="el">${tilProg(q)}</b><span class="m">${t} of ${fl(V.t,'hour')}</span></div>`).join('')||empty('Nothing else yet.')}</section>${ppDogn(n,V.H)}${ppSist(n)}</div>${(x=>x&&`<section>${x}</section>`)(nsMer(n))}`];
}
// Ikonet står foran navnet øverst.
const ppHode=()=>{const n=pcProg();if(n&&catOf(n)!==HIDE&&(has(store.apps,n)||mins(0,'a:'+n)))document.querySelector('#head h1')?.insertAdjacentHTML('afterbegin',`<span class="ppi">${ico(n)}</span>`)};
const PPDO={ppvis:k=>{ppVis=k;draw()},ppmeny:()=>{const r=document.querySelector('[data-do=ppmeny]').getBoundingClientRect();meny(progValg(pcProg()),r.right-240,r.bottom+6)},progapne:n=>{location.hash=progAdr(n).slice(1)}};
