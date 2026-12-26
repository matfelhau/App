/* Spillene dine som kort, med en kurve for hvert spill. Settes inn foran app.js av build.py. */
let spn=0,alleKort=false;
// p er minutter per dag eller uke, eldst først. Ett punkt er ingen kurve, så da vises en strek.
const spark=(p,c)=>{const M=Math.max(1,...p),P=p.length>1?p.map((v,i)=>[i/(p.length-1)*100,28-v/M*25]):[[0,28],[100,28]],d=curve(P),id='sp'+spn++;
  return`<svg class="sp" viewBox="0 0 100 30" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${c}" stop-opacity=".22"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></linearGradient></defs><path d="${d}L100 30L0 30Z" fill="url(#${id})"/><path d="${d}" stroke="${c}"/></svg>`};
function spillene(){
  const A=samling().filter(x=>x.m>=1),g=age()<21?'d':'u',B=buckets(g).filter(b=>b.b<=Math.max(0,age())),T=B.map(b=>group(b.a,b.b,'c:Spill','a')),uke=group(6,0,'c:Spill','a'),G=playing(),vis=alleKort?A:A.slice(0,9);spn=0;
  if(!A.length)return`<section>${hdr('Spillene dine','')}${empty(NOSES)}</section>`;
  const sist=x=>G?.n===x.n?'Spiller nå':x.at===null?'Spilt litt':'Sist '+near(-x.at).toLowerCase();
  return`<section>${hdr('Spillene dine',B.length>1?`Tid per ${g==='d'?'dag':'uke'}, siste ${B.length} ${g==='d'?'dager':'uker'}`:'Kurvene kommer i morgen','<a class="bt" href="#okter">Vis økter</a>')}<div class="gs">${vis.map(x=>`<article class="g"><div class="n">${ico(x.n)}<b class="el">${esc(x.n)}</b></div><span class="m">${sist(x)}</span><b class="sum">${dur(x.m)}</b>${spark(T.map(t=>t.get(x.n)||0),(has(GLYPH,x.n)&&GLYPH[x.n][1])||farge(x.n))}<p><span>${uke.get(x.n)>=1?dur(uke.get(x.n))+' siste uke':'Ikke spilt siste uke'}</span><span>${x.long>=1?'Lengst '+dur(x.long):''}</span></p></article>`).join('')}</div>${A.length>9?`<button class="bt flere" data-do="allekort">${alleKort?'Vis færre':`Vis alle ${A.length} spill`}</button>`:''}</section>`;
}
