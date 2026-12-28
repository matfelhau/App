/* Spillene dine som kort, med en kurve for hvert spill. Settes inn foran app.js av build.py. */
let spn=0,alleKort=false;
// p er tall med lik avstand, eller [plass 0–100, tall], eldst først. Ett punkt er ingen kurve, så da vises en strek.
const spark=(p,c,M=Math.max(1,...p))=>{const P=p.length>1?p.map((v,i)=>v.length?[v[0],28-v[1]/M*25]:[i/(p.length-1)*100,28-v/M*25]):[[0,28],[100,28]],d=curve(P),id='sp'+spn++;
  return`<svg class="sp" viewBox="0 0 100 30" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${c}" stop-opacity=".22"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></linearGradient></defs><path d="${d}L100 30L${P[0][0]} 30Z" fill="url(#${id})"/><path d="${d}" stroke="${c}"/></svg>`};
// Perioden kortene viser: [id, navn, dager det må være målt, punktene]. Den endrer bare kortene. Uten eget valg er den så lang som det finnes dager til.
const KPERI=[['7','7 days',0,()=>Array.from({length:7},(_,i)=>[6-i,6-i])],['28','4 weeks',7,()=>Array.from({length:4},(_,i)=>[27-i*7,21-i*7])],['84','12 weeks',21,()=>Array.from({length:12},(_,i)=>[83-i*7,77-i*7])],['365','1 year',84,()=>{const nå=key(Date.now()).slice(0,7);return Array.from({length:12},(_,i)=>{const m=mndFlytt(nå,i-11);return[-until(m+'-01'),Math.max(0,1-until(mndFlytt(m,1)+'-01'))]})}]];
let kPeri='';try{kPeri=localStorage.getItem('altmulig-kortperiode')||''}catch{}
const kpNaa=()=>KPERI.find(x=>x[0]===kPeri&&age()>=x[2])||(age()>=21?KPERI[2]:KPERI[0]);
const kpValg=()=>{const n=kpNaa();return`<div class="ss" role="group" aria-label="Time on the cards">${KPERI.map(([k,t,d])=>`<button data-do="kperi" data-id="${k}" aria-pressed="${n[0]===k}" ${age()<d?sperret(t,`Ready on ${fmt(dayAt(age()-d),{weekday:'long',day:'numeric',month:'long'})}`):''}>${t}</button>`).join('')}</div>`};
const KPERDO={kperi:k=>{kPeri=k;tsHusk('kortperiode',k);draw()}};
function spillene(){
  const A=samling().filter(x=>x.m>=1),kp=kpNaa(),B=kp[3]().map(([a,b])=>({a,b})).filter(b=>b.b<=Math.max(0,age())),T=B.map(b=>group(b.a,b.b,'c:Spill','a')),uke=group(6,0,'c:Spill','a'),G=playing(),vis=alleKort?A:A.slice(0,9);
  if(!A.length)return`<section>${hdr('Your games','')}${tomSide('gamepad-2','No games yet',NOSES)}</section>`;
  const likMaks=Math.max(1,...T.flatMap(t=>[...t.values()]));
  const sist=x=>G?.n===x.n?'Playing now':x.at===null?'Played briefly':'Last played '+near(-x.at).replace(/^(Today|Yesterday|I dag|I går)$/,m=>m.toLowerCase());
  return`<section>${hdr('Your games',B.length>1?`${gsVis==='tabell'?`${fl(A.length,'game')}. Press a column to sort` : `Time per ${kp[0]==='7'?'day':kp[0]==='365'?'month':'week'}, last ${fl(B.length,kp[0]==='7'?'day':kp[0]==='365'?'month':'week')}${gsLik?', all on the same scale':''}`}`:'Trends start tomorrow',gsValg())}${gsVis==='tabell'?gsTabell(A):`<div class="gs">${vis.map(x=>`<article class="g"><div class="n">${ico(x.n)}<b class="el">${tilSpill(x.n)}</b></div><span class="m">${sist(x)}</span><b class="sum">${dur(x.m)}<small>in all</small></b>${spark(T.map(t=>t.get(x.n)||0),(has(GLYPH,x.n)&&GLYPH[x.n][1])||farge(x.n),gsLik?likMaks:undefined)}<p><span>${uke.get(x.n)>=1?dur(uke.get(x.n))+' this past week':'Not played this past week'}</span><span>${x.long>=1?'Longest '+dur(x.long):''}</span></p>${nesteKort(x.m)}</article>`).join('')}</div>`}${A.length>(gsVis==='tabell'?10:9)?`<button class="bt flere" data-do="allekort">${alleKort?'Show less':`Show all ${A.length} games`}</button>`:''}</section>`;
}
