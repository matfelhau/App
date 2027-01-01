/* Game Market: hvem av de andre spillerne som eier et spill, og handlene deres på grafen. Settes inn etter gmside.js av build.py. */
// Mathias 31.12.2026: spillerne handler for seg selv, og det blir som en toppliste. Ingen bud på det Mathias har, og ingen duell. Alt her er visning: reglene deres står i spillere.js og markedet.js.
const lvAlle=K=>K.ldr?ldrAlleSp(K):[],lvAnt=n=>inTall(Math.abs(n)).replace(/\.0+$/,'');
function lvEiere(K,g){
  if(knBorte(K,g)||mkSkjult(g))return'';const A=lvAlle(K),E=A.map(o=>[o,o.E.get(g)||0]).filter(x=>x[1]>0),du=eier(g),sist=A.flatMap(o=>{const h=o.N.findLast(h=>h[1]===g);return h?[[o,h]]:[]}).sort((a,b)=>b[1][0]-a[1][0])[0];if(!E.length&&!sist)return'';
  const L=[...E,...(du>0?[[null,du]]:[])].sort((a,b)=>b[1]-a[1]),duNr=L.findIndex(x=>!x[0]),n=L.length>4?3:4,vist=duNr>=n?[...L.slice(0,n-1),L[duNr]]:L.slice(0,n),t=sist?.[1][0],naar=sist&&(key(t)===key(Date.now())?`at ${klok(t)}`:lav(near(-until(key(t)))));
  return`<div class="lveier">${L.length?`<b>Who owns it</b>${vist.map(([o,n])=>o?`<button data-do="ldrvelg" data-id="${o.id}">${ldrIko(o)}${o.n} <span>${gmsAnt(n)}</span></button>`:`<span class="lvdeg">${ldrIko({id:'du',f:'var(--acc)'})}<span>${gmsAnt(n)}</span></span>`).join('')}${L.length>n?`<span class="m">and ${L.length-n} more</span>`:''}`:''}${sist?`<button class="lvsist" data-do="ldrvelg" data-id="${sist[0].id}">${ldrIko(sist[0])}${sist[0].n} ${sist[1][2]>0?'bought':'sold'} ${lvAnt(sist[1][2])} ${naar}</button>`:''}</div>`;
}
// Ansiktene på grafen: de største handlene som vises, høyst seks, og aldri oppå hverandre.
function lvAnsikt(K,g,V,w,y){
  if(mkSkjult(g))return'';const L=[];for(const o of lvAlle(K))for(const[t,s,a,p]of o.N)if(s===g){const i=V.findIndex(x=>x&&t>=x.t0&&t<x.t1);if(i>=0)L.push({o,t,a,p,x:(i+(t-V[i].t0)/(V[i].t1-V[i].t0))*w})}
  const ut=[];for(const h of L.sort((a,b)=>Math.abs(b.a*b.p)-Math.abs(a.a*a.p)||b.t-a.t))if(ut.length<6&&h.x>2&&h.x<98&&ut.every(q=>Math.abs(q.x-h.x)>=9))ut.push(h);
  return ut.map(h=>`<i class="lvans ${h.a<0?'s':'k'}" style="left:${nf2(h.x)}%;top:${nf2(Math.max(0,Math.min(100,y(h.p))))}%" data-tip="${esc(`${ldrKl(h.t)}\n${h.o.n} ${h.a>0?'bought':'sold'}\t${lvAnt(h.a)} at ${ett(h.p)}`)}">${ldrIko(h.o)}</i>`).join('');
}
