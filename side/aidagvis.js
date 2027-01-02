/* Trykk på en dag i grafen Hours a day på AI, Time, og se chattene fra den, samlet etter prosjekt. Settes inn foran start.js av build.py. */
// advDag er «fra|til» som datoer, så valget står når dagen blir en annen. Bare i minnet.
let advDag='';addEventListener('hashchange',()=>{if(!/^#ai(\/|$)/.test(location.hash))advDag=''});
const advK=p=>key(dayAt(p.a))+'|'+key(dayAt(p.b)),advPaa=Q=>Q.findIndex(p=>advK(p)===advDag),advDo=p=>`data-do="aidagvis" data-id="${advK(p)}" aria-pressed="${advK(p)===advDag}"`;
// Båndet bak kurvene, over dagen som er valgt.
const advBaand=Q=>{const i=advPaa(Q),n=Q.length,b=100/(n-1);return i<0?'':`<i class="advb" style="left:${Math.max(0,i*b-b*.4)}%;right:${Math.max(0,100-i*b-b*.4)}%"></i>`};
const advNavn=o=>{const r=AINAA?.L.find(r=>r.id===o.id);return r?aiTitR(r):LT.tittel(o.id)||AUN.get(o.id)||`Chat from ${klok(o.s)}`};
function advVis(Q){
  const p=Q[advPaa(Q)];if(!p)return'';const O=aiOkter(p.a,p.b),P=aiProsjekter(p.a,p.b,O).filter(x=>x.O.length),tit=p.a===p.b?fmt(dayAt(p.a),{weekday:'long',day:'numeric',month:'long'}):p.full,F=[];
  const h=P.slice(0,12).map(x=>{const L=x.O.slice().sort((a,b)=>(b.m||0)-(a.m||0)||b.e-a.e),k=`adv-${advDag}-${x.w}`,V=aiFlere.has(k)?L:L.slice(0,5);F.push(...V.map(o=>o.id));return`<div><h3>${aiMerke(x.w)}<b class="el">${aiNavn(x.w)}</b><span>${x.m>=1?dur(x.m):''}</span></h3><ul>${V.map(o=>{const t=advNavn(o);return`<li><button data-do="acapne" data-id="${o.id}" data-tip="${esc(t)}${o.m>=1?'\nWorked\t'+esc(dur(o.m)):''}"><span class="el">${esc(t)}</span></button></li>`}).join('')}</ul>${L.length>5?`<button class="bt liten" data-do="aiflere" data-id="${esc(k)}">${aiFlere.has(k)?'Show fewer':`Show ${L.length-5} more`}</button>`:''}</div>`}).join('');
  setTimeout(auNavn,0,F.filter(id=>!AINAA?.L.some(r=>r.id===id)));
  return`<section class="advs">${hdr(tit,'',`<button class="bt ikon" data-do="aidagvis" data-id="${advDag}" aria-label="Close the day" title="Close">${ic('x')}</button>`)}${h?`<div>${h}</div>`:empty('No chats that day.')}</section>`;
}
const ADVDO={aidagvis:k=>{advDag=advDag===k?'':k;draw()}};
