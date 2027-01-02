/* PC time: hva hver type består av, mer og mindre enn før, programlisten med søk, og egne typer. Settes inn foran start.js av build.py. */
// pq er det du søker etter, og typeInne er typen ringen viser programmene i.
let pq='',typeInne='';
// Egne typer ligger i store.typer=[{n: navn, f: farge}]. Programmene peker på navnet, slik de gjør på de andre typene.
const FARGER=[['gr','Green'],['or','Orange'],['bl','Blue'],['li','Purple'],['tu','Teal'],['ro','Pink'],['ga','Grey'],['rd','Red'],['sn','Mustard'],['ol','Olive'],['nv','Navy'],['br','Brown']];
const egneTyper=()=>store.typer||[],alleTyper=()=>[...CATS.slice(0,-1),...egneTyper().map(t=>t.n),CATS.at(-1)];
function renskTyper(s){
  if(s.typer===undefined)return;const S=new Set([...CATS,HIDE].flatMap(c=>[c,visT(c)]).map(x=>x.toLowerCase()));
  s.typer=(Array.isArray(s.typer)?s.typer:[]).filter(t=>t&&typeof t.n==='string'&&t.n.trim()&&t.n!=='+'&&!S.has(t.n.toLowerCase())&&S.add(t.n.toLowerCase())).map(t=>({n:t.n.slice(0,24),f:FARGER.some(x=>x[0]===t.f)?t.f:'ga'}));
}
const typeFeil=v=>!v?'Give the type a name.':v==='+'?'Pick another name.':[...alleTyper(),HIDE].some(c=>[c,visT(c)].some(x=>x.toLowerCase()===v.toLowerCase()))?'There is already a type with that name.':'';
// Skjules et spill, eller får det en annen type, mister det plassen i League, og andelene i Game Market selges. Undo gir plassen tilbake, og andelene selges ikke før det er for sent å angre.
function angreType(n,f){
  const l=store.league,L=l&&{uke:l.uke,lag:[...l.lag||[]],ut:{...l.ut}};
  undone=()=>{f();const x=store.league;if(x&&x.uke===L?.uke&&L.lag.includes(n)&&!x.lag.includes(n)){x.lag=L.lag;x.ut=L.ut}};undone.spill=true;
}
// Bytter type på et program. Det kan angres, også når programmet ble skjult.
function settType(n,c){
  if(!has(store.apps,n)||catOf(n)===c)return draw();const a=store.apps[n],før={c:a.c,u:a.u};Object.assign(a,{c,u:1});const ny=c==='Spill'?oktFraFoer(n):[];
  angreType(n,()=>{oktTilbake(ny);if(has(store.apps,n)){store.apps[n].c=før.c;if(før.u===undefined)delete store.apps[n].u;else store.apps[n].u=før.u}});save();draw();say(c===HIDE?`${vis(n)} is hidden and not counted.`:`${vis(n)} is in ${visT(c)} now.`,true);
}
function nyType(n){
  const fraDlg=$('dlg').open,E=egneTyper();
  skjema('New type',`<label class="fld1">Name<input class="in" id="tyn" maxlength="24" autocomplete="off" placeholder="School"></label><p class="fm" id="tyf" role="alert"></p><fieldset class="tyfa"><legend>Colour</legend>${FARGER.map(([k,t],i)=>`<label class="${k}" title="${t}"><input type="radio" name="tyfa" value="${k}" aria-label="${t}" ${k==='tu'?'checked':''}><i></i></label>`).join('')}</fieldset>${n?`<p class="m">${esc(vis(n))} moves to the new type.</p>`:''}${E.length?`<div class="tye"><b>Your types</b>${E.map(t=>`<div><i class="${t.f}"></i><span class="el">${esc(t.n)}</span><button type="button" class="bt" data-do="slettype" data-id="${esc(t.n)}">Delete</button></div>`).join('')}</div>`:''}`,'Add type',()=>{
    const v=$('tyn').value.trim().replace(/\s+/g,' '),feil=typeFeil(v);if(feil){$('tyf').textContent=feil;$('tyn').focus();return}if(venterPåFil())return;
    const f=document.querySelector('[name=tyfa]:checked')?.value||'tu';store.typer=[...egneTyper(),{n:v,f}];$('dlg').close();
    if(n&&has(store.apps,n))settType(n,v);else{save();draw();say(`${v} is ready.`)}if(fraDlg)typene();
  });
}
function slettType(t){
  const E=egneTyper(),i=E.findIndex(x=>x.n===t);if(i<0)return;const P=Object.keys(store.apps).filter(n=>store.apps[n].c===t);
  store.typer=E.filter(x=>x.n!==t);for(const n of P)store.apps[n].c='Annet';if(typeInne===t)typeInne='';pcUt.delete(t);if(pcBare===t)pcBare='';if(pcSam?.includes(t))pcSam=null;if(pcMot?.includes(t))pcMot=null;$('dlg').close();save();draw();
  undone=()=>{store.typer=[...egneTyper().slice(0,i),E[i],...egneTyper().slice(i)];for(const n of P)if(has(store.apps,n)&&store.apps[n].c==='Annet')store.apps[n].c=t};say(`${t} is deleted.${P.length?` ${fl(P.length,'program')} moved to Other.`:''}`,true);
}
/* ---------- Mer og mindre enn før ---------- */
// Tatt bort fra siden (gjennomgangen 28.12.2026). Endringen står i kolonnen som velges i tabellen.
function merAv(){return'';
  const sk=skift();if(!sk)return'';const e=pB(),N=len(),A=group(e+N-1,e,'','a'),W=group(e+N-1+sk,e+sk,'','a'),D=[...new Set([...A.keys(),...W.keys()])].map(n=>[n,A.get(n)||0,W.get(n)||0]).filter(x=>Math.abs(Math.round(x[1])-Math.round(x[2]))>=1).sort((a,b)=>b[1]-b[2]-a[1]+a[2]);if(!D.length)return'';
  const mer=D.filter(x=>x[1]>x[2]).slice(0,3),mindre=D.filter(x=>x[1]<x[2]).slice(-3).reverse(),kol=(t,L)=>`<section>${hdr(t,`Compared with ${førT()}`)}${L.map(([n,m,w])=>`<button class="mvr" data-do="pvforsk" data-id="${esc(n)}" aria-pressed="${pvForsk===n}" aria-label="${esc(vis(n))}, day by day">${ico(n)}<b class="el">${esc(vis(n))}</b>${tidDelta(m,w)}</button>`).join('')||empty('Nothing this time.')}</section>`;
  if(pvForsk&&![...mer,...mindre].some(x=>x[0]===pvForsk))pvForsk='';const fra=pvForsk&&mindre.some(x=>x[0]===pvForsk),del=()=>`<section>${pvForskjell(pvForsk)}</section>`;
  return`<div class="r mvl">${fra?del():kol('More than before',mer)}${pvForsk&&!fra?del():kol('Less than before',mindre)}</div>`;
}
/* ---------- Programlisten ---------- */
const progDel=()=>{const e=pB(),N=len(),n=group(e+N-1,e,'','a').size;return`<section class="tb tett">${hdr(all?'All programs':'Most used','',`<div class="ctl"><label class="sfl">${ic('search')}<input class="in" id="pfinn" type="search" value="${esc(pq)}" placeholder="Find a program" aria-label="Find a program" autocomplete="off" maxlength="60"></label>${pvVis==='l'?`<button class="bt" data-do="pcgrp" aria-pressed="${pcGrp}">Group by type</button>`:''}${pvVis==='l'&&n>12?`<button class="bt" data-do="all">${all?'Show fewer':'Show all'}</button>`:''}${pvVelg()}</div>`)}<div class="tyd" aria-hidden="true">${[...alleTyper(),HIDE].map(c=>`<span class="${hueC(c)}" data-tildel="${esc(c)}"><i></i>${esc(visT(c))}</span>`).join('')}</div>${pvStorst()}${pcNyLinje()}<div id="pgl">${pvInnhold()}</div></section>`};
document.addEventListener('input',e=>{if(e.target.id==='pfinn'){pq=e.target.value;$('pgl').innerHTML=pcUtvalg(pvInnhold)}});
addEventListener('hashchange',()=>{pq='';typeInne=''});
// Dra et program opp på en type. Typene kommer fram først når du drar.
let progFra='';const mål=e=>progFra&&e.target.closest?.('[data-tildel]');
document.addEventListener('dragstart',e=>{const k=e.target.closest?.('[data-prog]');if(!k)return;if(venterPåFil())return e.preventDefault();progFra=k.dataset.prog;drar='prog';tip.hidden=true;e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain','');const b=k.querySelector('.n');if(b)e.dataTransfer.setDragImage(b,12,16);setTimeout(()=>{const s=document.querySelector('.tett');if(progFra&&s){s.classList.add('drar');s.querySelectorAll('[data-tildel]').forEach(x=>x.hidden=x.dataset.tildel===catOf(progFra))}})});
document.addEventListener('dragover',e=>{const m=mål(e);document.querySelectorAll('.tyd .paa').forEach(x=>x!==m&&x.classList.remove('paa'));if(m){e.preventDefault();e.dataTransfer.dropEffect='move';m.classList.add('paa')}});
const progSlutt=()=>{if(!progFra)return;progFra='';drar='';const s=document.querySelector('.tett');s?.classList.remove('drar');s?.querySelectorAll('.paa').forEach(x=>x.classList.remove('paa'))};
document.addEventListener('drop',e=>{const m=mål(e);if(!m)return;e.preventDefault();const n=progFra;progSlutt();settType(n,m.dataset.tildel)});
document.addEventListener('dragend',progSlutt);
const PROGDO={ringtype:c=>{typeInne=c;draw();document.querySelector(c?'[data-do=ringtype][data-id=""]':'.rl[data-do=ringtype]')?.focus({preventScroll:true})},slettype:slettType,nytype:()=>nyType('')};
