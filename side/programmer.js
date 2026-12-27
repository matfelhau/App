/* PC time: hva hver type består av, mer og mindre enn før, programlisten med søk, og egne typer. Settes inn foran start.js av build.py. */
// pq er det du søker etter, og typeInne er typen ringen viser programmene i.
let pq='',typeInne='';
// Egne typer ligger i store.typer=[{n: navn, f: farge}]. Programmene peker på navnet, slik de gjør på de andre typene.
const FARGER=[['gr','Green'],['or','Orange'],['bl','Blue'],['li','Purple'],['tu','Teal'],['ro','Pink'],['ga','Grey']];
const egneTyper=()=>store.typer||[],alleTyper=()=>[...CATS.slice(0,-1),...egneTyper().map(t=>t.n),CATS.at(-1)];
function renskTyper(s){
  if(s.typer===undefined)return;const S=new Set([...CATS,HIDE].flatMap(c=>[c,visT(c)]).map(x=>x.toLowerCase()));
  s.typer=(Array.isArray(s.typer)?s.typer:[]).filter(t=>t&&typeof t.n==='string'&&t.n.trim()&&t.n!=='+'&&!S.has(t.n.toLowerCase())&&S.add(t.n.toLowerCase())).map(t=>({n:t.n.slice(0,24),f:FARGER.some(x=>x[0]===t.f)?t.f:'ga'}));
}
const typeFeil=v=>!v?'Give the type a name.':v==='+'?'Pick another name.':[...alleTyper(),HIDE].some(c=>[c,visT(c)].some(x=>x.toLowerCase()===v.toLowerCase()))?'There is already a type with that name.':'';
// Bytter type på et program. Det kan angres, også når programmet ble skjult.
function settType(n,c){
  if(!has(store.apps,n)||catOf(n)===c)return draw();const a=store.apps[n],før={c:a.c,u:a.u};Object.assign(a,{c,u:1});save();draw();
  undone=()=>{if(has(store.apps,n)){store.apps[n].c=før.c;if(før.u===undefined)delete store.apps[n].u;else store.apps[n].u=før.u}};say(c===HIDE?`${vis(n)} is hidden and not counted.`:`${vis(n)} is in ${visT(c)} now.`,true);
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
  store.typer=E.filter(x=>x.n!==t);for(const n of P)store.apps[n].c='Annet';if(typeInne===t)typeInne='';$('dlg').close();save();draw();
  undone=()=>{store.typer=[...egneTyper().slice(0,i),E[i],...egneTyper().slice(i)];for(const n of P)if(has(store.apps,n)&&store.apps[n].c==='Annet')store.apps[n].c=t};say(`${t} is deleted.${P.length?` ${fl(P.length,'program')} moved to Other.`:''}`,true);
}
/* ---------- Mer og mindre enn før ---------- */
function merAv(){
  const sk=skift();if(!sk)return'';const e=pB(),N=len(),A=group(e+N-1,e,'','a'),W=group(e+N-1+sk,e+sk,'','a'),D=[...new Set([...A.keys(),...W.keys()])].map(n=>[n,A.get(n)||0,W.get(n)||0]).filter(x=>Math.abs(Math.round(x[1])-Math.round(x[2]))>=1).sort((a,b)=>b[1]-b[2]-a[1]+a[2]);if(!D.length)return'';
  const mer=D.filter(x=>x[1]>x[2]).slice(0,3),mindre=D.filter(x=>x[1]<x[2]).slice(-3).reverse(),kol=(t,L)=>`<section>${hdr(t,`Compared with ${førT()}`)}${L.map(([n,m,w])=>`<div class="mvr">${ico(n)}<b class="el">${esc(vis(n))}</b>${tidDelta(m,w)}</div>`).join('')||empty('Nothing this time.')}</section>`;
  return`<div class="r mvl">${kol('More than before',mer)}${kol('Less than before',mindre)}</div>`;
}
/* ---------- Programlisten ---------- */
function progListe(){
  const e=pB(),N=len(),L=rank(group(e+N-1,e,'','a')),q=pq.trim().toLowerCase(),F=q?L.filter(([n])=>vis(n).toLowerCase().includes(q)||n.toLowerCase().includes(q)||visT(catOf(n)).toLowerCase()===q):L,V=q||all?F:F.slice(0,12);let i=0;
  return table(['Program',esc(plab()),'Day by day','Type'],V.map(([n,m])=>[`<button class="n" data-do="progapne" data-id="${esc(n)}" aria-expanded="${progApen===n}">${ico(n)}<b class="el">${esc(vis(n))}</b></button>`,dur(m),progStrek(n),typ(n)]),q?`No programs match “${esc(pq.trim())}” in this period.`:'The list fills in while you use the PC.').replace(/<tr>(<td><button class="n".*?<\/tr>)/gs,(_,r)=>{const n=V[i++][0],a=progApen===n;return`<tr draggable="true" data-prog="${esc(n)}" class="${a?'apen':''}">${r}${a?`<tr class="pgr"><td colspan="4">${progMer(n)}</td></tr>`:''}`});
}
const progDel=()=>{const e=pB(),N=len(),n=group(e+N-1,e,'','a').size;return`<section class="tb tett">${hdr(all?'All programs':'Most used','',`<div class="ctl"><label class="sfl">${ic('search')}<input class="in" id="pfinn" type="search" value="${esc(pq)}" placeholder="Find a program" aria-label="Find a program" autocomplete="off" maxlength="60"></label>${n>12?`<button class="bt" data-do="all">${all?'Show fewer':'Show all'}</button>`:''}</div>`)}<div class="tyd" aria-hidden="true">${[...alleTyper(),HIDE].map(c=>`<span class="${hueC(c)}" data-tildel="${esc(c)}"><i></i>${esc(visT(c))}</span>`).join('')}</div><div id="pgl">${progListe()}</div></section>`};
document.addEventListener('input',e=>{if(e.target.id==='pfinn'){pq=e.target.value;$('pgl').innerHTML=progListe()}});
addEventListener('hashchange',()=>{pq='';typeInne=''});
// Dra et program opp på en type. Typene kommer fram først når du drar.
let progFra='';const mål=e=>progFra&&e.target.closest?.('[data-tildel]');
document.addEventListener('dragstart',e=>{const k=e.target.closest?.('[data-prog]');if(!k)return;if(venterPåFil())return e.preventDefault();progFra=k.dataset.prog;drar='prog';tip.hidden=true;e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain','');const b=k.querySelector('.n');if(b)e.dataTransfer.setDragImage(b,12,16);setTimeout(()=>{const s=document.querySelector('.tett');if(progFra&&s){s.classList.add('drar');s.querySelectorAll('[data-tildel]').forEach(x=>x.hidden=x.dataset.tildel===catOf(progFra))}})});
document.addEventListener('dragover',e=>{const m=mål(e);document.querySelectorAll('.tyd .paa').forEach(x=>x!==m&&x.classList.remove('paa'));if(m){e.preventDefault();e.dataTransfer.dropEffect='move';m.classList.add('paa')}});
const progSlutt=()=>{if(!progFra)return;progFra='';drar='';const s=document.querySelector('.tett');s?.classList.remove('drar');s?.querySelectorAll('.paa').forEach(x=>x.classList.remove('paa'))};
document.addEventListener('drop',e=>{const m=mål(e);if(!m)return;e.preventDefault();const n=progFra;progSlutt();settType(n,m.dataset.tildel)});
document.addEventListener('dragend',progSlutt);
const PROGDO={ringtype:c=>{typeInne=c;draw();document.querySelector(c?'[data-do=ringtype][data-id=""]':'.rl[data-do=ringtype]')?.focus({preventScroll:true})},slettype:slettType,nytype:()=>nyType('')};
