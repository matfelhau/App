/* Spillene dine som kort, med en kurve for hvert spill. Settes inn foran app.js av build.py. */
let spn=0,alleKort=false;
// p er tall med lik avstand, eller [plass 0–100, tall], eldst først. Ett punkt er ingen kurve, så da vises en strek.
const spark=(p,c,M=Math.max(1,...p))=>{const P=p.length>1?p.map((v,i)=>v.length?[v[0],28-v[1]/M*25]:[i/(p.length-1)*100,28-v/M*25]):[[0,28],[100,28]],d=curve(P),id='sp'+spn++;
  return`<svg class="sp" viewBox="0 0 100 30" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${c}" stop-opacity=".22"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></linearGradient></defs><path d="${d}L100 30L${P[0][0]} 30Z" fill="url(#${id})"/><path d="${d}" stroke="${c}"/></svg>`};
function spillene(){
  const A=samling().filter(x=>x.m>=1),g=age()<21?'d':'u',B=buckets(g).filter(b=>b.b<=Math.max(0,age())),T=B.map(b=>group(b.a,b.b,'c:Spill','a')),uke=group(6,0,'c:Spill','a'),G=playing(),vis=alleKort?A:A.slice(0,9);
  if(!A.length)return`<section>${hdr('Your games','')}${tomSide('gamepad-2','No games yet',NOSES)}</section>`;
  const likMaks=Math.max(1,...T.flatMap(t=>[...t.values()]));
  const sist=x=>G?.n===x.n?'Playing now':x.at===null?'Played briefly':'Last played '+near(-x.at).replace(/^(Today|Yesterday|I dag|I går)$/,m=>m.toLowerCase());
  return`<section>${hdr('Your games',B.length>1?`${gsVis==='tabell'?`${fl(A.length,'game')}. Press a column to sort` : `Time per ${g==='d'?'day':'week'}, last ${B.length} ${g==='d'?'days':'weeks'}${gsLik?', all on the same scale':''}`}`:'Trends start tomorrow',gsValg())}${gsVis==='tabell'?gsTabell(A):`<div class="gs">${vis.map(x=>`<article class="g"><div class="n">${ico(x.n)}<b class="el">${tilSpill(x.n)}</b></div><span class="m">${sist(x)}</span><b class="sum">${dur(x.m)}</b>${spark(T.map(t=>t.get(x.n)||0),(has(GLYPH,x.n)&&GLYPH[x.n][1])||farge(x.n),gsLik?likMaks:undefined)}<p><span>${uke.get(x.n)>=1?dur(uke.get(x.n))+' this past week':'Not played this past week'}</span><span>${x.long>=1?'Longest '+dur(x.long):''}</span></p>${nesteKort(x.m)}</article>`).join('')}</div>`}${A.length>(gsVis==='tabell'?10:9)?`<button class="bt flere" data-do="allekort">${alleKort?'Show less':`Show all ${A.length} games`}</button>`:''}</section>`;
}
