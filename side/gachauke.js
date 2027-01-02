/* Gacha: Weeklies med egen liste (ga-uke A, valgt av Mathias 2.1.2027), og boksen som åpnes når du trykker på Weeklies. Settes inn foran start.js av build.py.
   store.gacha[].ul = {w: uken (mandagen), d: {ting: dagen du haket den av, '' når den ikke er kjent}}: det som er gjort denne uken, mens noe gjenstår.
   store.gacha[].uo = {b?: [faste ting du har tatt bort], e?: [[id, navn]] dine egne}. Er hele uken gjort, står den i u som før, så gamle haker gjelder. */
// [id, navn, hvor mange]. Bare det som nullstilles med uken, og som minst to kilder er enige om (sjekket 2.1.2027). Et spill som ikke står her, har én hake.
// Ikke med: Parametric Transformer (går på egen tid, seks dager og 22 timer), Simulated Universe og Currency Wars (annenhver uke siden 2026).
const GQUKELISTE={
  // genshin-impact.fandom.com/wiki/Reset, bamboogaming.net, game8.co
  'Genshin Impact':[['boss','Weekly bosses',3],['rykte','Reputation bounties and requests'],['pass','Battle Pass weekly missions']],
  // icy-veins.com, gamemarket.gg, hostedgg.com
  'Honkai: Star Rail':[['ekko','Echo of War',3],['pass','Nameless Honor weekly missions']],
  // game8.co, gosugamers.net, icy-veins.com, hostedgg.com
  'Zenless Zone Zero':[['jakt','Notorious Hunt',3],['ridu','Ridu Weekly'],['hollow','Hollow Zero Bounty Commissions'],['pass','New Eridu City Fund weekly tasks']],
  // game8.co, prydwen.gg, buffbuff.com, gameland.gg
  'Wuthering Waves':[['boss3','Weekly Challenge bosses',3],['tusen','Fantasies of the Thousand Gateways'],['pass','Pioneer Podcast weekly tasks']],
  // mobalytics.gg, allthings.how, gamewith.net
  'Neverness to Everness':[['ferd','Anomaly Pilgrimage',3],['by','City Stamina'],['gjerrig','Realm of Greed'],['bud','Special city delivery']],
  // game8.co, selphie1999gaming.com, gamewith.net
  'Arknights: Endfield':[['rutine','Weekly Routine'],['pass','Protocol Pass weekly missions']],
  // arknights.wiki.gg, ludo.guide, gamewith.net
  'Arknights':[['annih','Annihilation'],['oppdrag','Weekly Missions']]};
const gqUkeFast=n=>{const g=gachaInfo(n)?.[0];return has(GQUKELISTE,g)?GQUKELISTE[g]:[]},gqUkeTing=(n,x=gqX(n))=>[...gqUkeFast(n).filter(r=>!x.uo?.b?.includes(r[0])),...(x.uo?.e||[])];
// Det som er skadet, tas bort. Resten av spillet står.
function gqUkeRens(x){
  if(x.ul!==undefined&&!(erObj(x.ul)&&pzErDag(x.ul.w)&&erObj(x.ul.d)))delete x.ul;if(x.ul)for(const k in x.ul.d)if(x.ul.d[k]!==''&&!pzErDag(x.ul.d[k]))delete x.ul.d[k];
  if(x.uo===undefined)return;const o=erObj(x.uo)?x.uo:{},b=Array.isArray(o.b)?o.b.filter(t=>typeof t==='string'):[],e=Array.isArray(o.e)?o.e.filter(r=>Array.isArray(r)&&typeof r[0]==='string'&&pzTekst(r[1],60)):[];gqUkeValg(x,b,e);
}
const gqUkeValg=(x,b,e)=>{if(b.length||e.length)x.uo={...(b.length?{b}:{}),...(e.length?{e}:{})};else delete x.uo};
// To navn blir ett spill: y blir stående. Dine egne ting med samme navn er den samme, og hakene for den nyeste uken slås sammen.
function gqUkeFlytt(x,y){
  const M=new Map,E=[...(y.uo?.e||[])];for(const r of x.uo?.e||[]){const lik=E.find(q=>likt(q[1])===likt(r[1]));if(lik)M.set(r[0],lik[0]);else E.push(r)}
  gqUkeValg(y,[...new Set([...(y.uo?.b||[]),...(x.uo?.b||[])])],E);if(!x.ul||y.ul?.w>x.ul.w)return;
  const d=Object.fromEntries(Object.entries(x.ul.d).map(([k,v])=>[M.get(k)||k,v]));y.ul={w:x.ul.w,d:y.ul?.w===x.ul.w?{...d,...y.ul.d}:d};
}
// Tingene i uken: {id, navn, tak, ferdig, dag, auto: lesingen som haket av, igjen: hvor mange lesingen så igjen}. Tom når spillet ikke har noen liste.
function gqUkeL(n,x=gqX(n),I=gqValg(n,x)){
  if(I.uk===null)return[];const w=gqUke(I.nt,I.uk),d=x.ul?.w===w?x.ul.d:{};
  return gqUkeTing(n,x).map(([id,navn,tak])=>{const auto=id==='boss'?gqAuto(n,x,I):null;return{id,navn,tak,auto,dag:d[id]||'',ferdig:x.u===w||has(d,id)||!!auto,igjen:id==='boss'?gqUkeIgjen(n,x,I):null}});
}
const gqUkeIgjen=(n,x,I)=>{const L=gqHend.filter(h=>h.type==='ukesboss'&&h.bevis&&gsSamme(h.spill,n)&&!x.nei?.includes(h.nokkel)&&Number.isInteger(h.igjen)&&gqUke(I.nt,I.uk,h.kl)===gqUke(I.nt,I.uk)).map(h=>h.igjen);return L.length?Math.min(...L):null};
// Skriver det du har haket av selv. Er alt gjort, er uken gjort, og da står den i u og hu som før.
function gqUkeSkriv(n,x,I,d,tatt){
  const w=gqUke(I.nt,I.uk),T=gqUkeTing(n,x),varHel=x.u===w;if(!T.length)return;for(const k in d)if(!T.some(r=>r[0]===k))delete d[k];
  delete x.u;if(Object.keys(d).length)x.ul={w,d};else delete x.ul;
  if(gqUkeL(n,x,I).every(r=>r.ferdig)){x.u=w;laHak(x,'u',w,true)}else if(tatt)laHak(x,'u',w,false);else if(varHel&&x.hu){delete x.hu[w];if(!Object.keys(x.hu).length)delete x.hu}
}
const gqUkeEgne=L=>Object.fromEntries(L.filter(r=>r.ferdig&&!(r.auto&&!r.dag)).map(r=>[r.id,r.dag]));
function gqUkeHak(n,id){
  const x=gqX(n),I=gqValg(n,x),L=gqUkeL(n,x,I),r=L.find(r=>r.id===id);if(!r)return;const på=!r.ferdig,alle=L.every(r=>r.ferdig);
  gqEndre(n,x=>{const d=gqUkeEgne(L);if(på)d[id]=key(Date.now());else{delete d[id];if(r.auto)x.nei=[...(x.nei||[]),r.auto.nokkel].slice(-60)}gqUkeSkriv(n,x,I,d,alle)},på&&L.every(q=>q===r||q.ferdig)?`Weeklies in ${vis(n)} are done.`:`Marked ${r.navn} as ${på?'done':'not done'}.`);
}
function gqUkeEndreL(n,f,t){const x=gqX(n),I=gqValg(n,x),L=gqUkeL(n,x,I);return gqEndre(n,x=>{const b=[...(x.uo?.b||[])],e=[...(x.uo?.e||[])],[B,E]=f(b,e);gqUkeValg(x,B,E);if(L.length)gqUkeSkriv(n,x,I,gqUkeEgne(L),false)},t)}
const gqUkeBort=(n,id)=>{const r=gqUkeTing(n).find(r=>r[0]===id);if(r)gqUkeEndreL(n,(b,e)=>e.some(q=>q[0]===id)?[b,e.filter(q=>q[0]!==id)]:[[...b,id],e],`${r[1]} is off the list.`)};
// Skriver du navnet på en fast ting du tok bort, kommer den tilbake. Den første egne tingen i et spill uten liste arver haken for uken.
function gqUkeNy(n,t){
  if(gqUkeTing(n).some(r=>likt(r[1])===likt(t))){say('That’s already on the list.');return false}
  const fast=gqUkeFast(n).find(r=>likt(r[1])===likt(t));return gqUkeEndreL(n,(b,e)=>fast?[b.filter(k=>k!==fast[0]),e]:[b,[...e,[uid(),t]]],`${fast?fast[1]:t} is on the list.`);
}
/* ---------- Haken på kortet: ringen haker av hele uken med ett trykk, og resten av ruten åpner listen ---------- */
const gqUkeDel=L=>`${L.filter(r=>r.ferdig).length} of ${L.length}`,gqUkeP=(L,f)=>{const k=L.filter(r=>r.ferdig).length;return!f&&k?`style="--u:${Math.round(k/L.length*100)}%"`:''};
function gqUkeH(n,F,L){
  const id=esc(n),å=gqUkN===n;return`<div class="gqH gquH"><button class="gqua" data-do="gqhak" data-id="u|${id}" aria-pressed="${F?true:L.some(r=>r.ferdig)?'mixed':false}" aria-label="All weeklies in ${esc(vis(n))}"><i ${gqUkeP(L,F)}>${ic('check')}</i></button><button class="gqub" data-do="gquke" data-id="${id}" aria-haspopup="dialog" aria-expanded="${å}"><b>Weeklies</b><small>${F?'Done':gqUkeDel(L)}</small></button></div>`;
}
/* ---------- Listen. Den ligger utenfor siden, så kortet er likt, og alt tegnes fra gqUkN (spillet) og gqUkV (det du skriver, null når feltet er lukket) ---------- */
let gqUkN='',gqUkV=null,gqUkH0='';
const gqUkAnker=()=>gqUkN&&document.querySelector(`[data-gqd="${CSS.escape(gqUkN)}"]`),gqUkKn=n=>document.querySelector(`[data-gqd="${CSS.escape(n)}"]>:last-child`),gqUkNaar=d=>{const u=until(d);return u===0?'Done today':u===-1?'Done yesterday':u>-8?`Done ${fmt(from(d),{weekday:'long'})}`:`Done ${fmt(from(d),SH)}`};
function gqUkHtml(n){
  const x=gqX(n),I=gqValg(n,x),L=gqUkeL(n,x,I);
  const under=r=>r.ferdig?r.auto?`${r.tak} of ${r.tak}, read from your recording`:r.dag?gqUkNaar(r.dag):'Done':r.igjen!==null&&r.igjen<r.tak?`${r.tak-r.igjen} of ${r.tak}, read from your recording`:gqUkeT(I);
  return L.map(r=>`<div class="gqur"><button class="gqut" data-gqu="${esc(r.id)}" aria-pressed="${r.ferdig}"><i>${ic('check')}</i><span><b>${esc(r.navn)}</b><small>${under(r)}</small></span></button><button class="gqux" data-gqub="${esc(r.id)}" aria-label="Take ${esc(r.navn)} off the list">${ic('x')}</button></div>`).join('')+
    (gqUkV===null?`<button class="gqut gqun" data-gqun><i>${ic('plus')}</i><span>Add your own</span></button>`:`<form class="gqut gqun"><i>${ic('plus')}</i><input class="in" maxlength="60" required autocomplete="off" aria-label="Your own weekly task" value="${esc(gqUkV)}"><button class="bt bk">Add</button></form>`);
}
function gqUkTegn(){
  const b=$('gquk');if(!gqUkN||!b)return;const a=gqUkAnker(),h=a&&gqUkHtml(gqUkN);if(!a||gqValg(gqUkN).uk===null)return gqUkLukk();
  if(h!==gqUkH0){
    const f=b.contains(document.activeElement)?document.activeElement:null,d=f?.dataset||{},rad=f?.closest('.gqur'),nr=rad?[...b.querySelectorAll('.gqur')].indexOf(rad):-1,car=f?.matches('input')?[f.selectionStart,f.selectionEnd]:null;b.innerHTML=gqUkH0=h;
    // Fokus står på det samme etterpå. Er raden borte, står det på den som tok plassen.
    if(f){const g=car?b.querySelector('input'):d.gqu!==undefined?b.querySelector(`[data-gqu="${CSS.escape(d.gqu)}"]`):d.gqub!==undefined&&b.querySelectorAll('.gqur')[Math.min(nr,b.querySelectorAll('.gqur').length-1)]?.querySelector('.gqux');(g||b.querySelector('[data-gqun],input'))?.focus({preventScroll:true});if(car&&g)g.setSelectionRange(...car)}
  }
  gqUkSted();
}
// Under ruten, like bred som kortet. Er det ikke plass under, ligger den over.
function gqUkSted(){
  const b=$('gquk'),a=gqUkAnker();if(!b)return;if(!a)return gqUkLukk();const r=a.getBoundingClientRect(),bunn=boksBunn()-8,B=Math.min(innerWidth-16,Math.max(286,Math.min(r.width-4,400)));if(r.bottom<0||r.top>bunn)return gqUkLukk();
  b.style.width=B+'px';b.style.maxHeight='';const H=b.offsetHeight,ned=bunn-r.bottom-5,opp=r.top-13,under=H<=ned||ned>=opp;b.style.maxHeight=(under?ned:opp)+'px';b.style.left=Math.max(8,Math.min(innerWidth-B-8,r.right-B))+'px';b.style.top=(under?r.bottom+5:Math.max(8,r.top-5-Math.min(H,opp)))+'px';
}
function gqUkLukk(fokus){const n=gqUkN;if(!n)return;gqUkN='';gqUkV=null;gqUkH0='';$('gquk')?.remove();const k=gqUkKn(n)?.querySelector('.gqub')||gqUkKn(n);k?.matches('.gqub')&&k.setAttribute('aria-expanded','false');if(fokus)k?.focus({preventScroll:true})}
function gqUkApne(n,ny){
  const samme=gqUkN===n;gqUkLukk();if(samme&&!ny)return;gqUkN=n;gqUkV=ny?'':null;if(!gqUkAnker())return gqUkN='';
  const b=document.createElement('div');b.id='gquk';b.setAttribute('role','dialog');b.setAttribute('aria-label','Weeklies in '+vis(n));document.body.append(b);gqUkTegn();gqUkKn(n).querySelector?.('.gqub')?.setAttribute('aria-expanded','true');(b.querySelector('input')||b.querySelector('button'))?.focus({preventScroll:true});
}
const gqUkFelt=på=>{gqUkV=på?'':null;gqUkTegn();$('gquk')?.querySelector(på?'input':'[data-gqun]')?.focus({preventScroll:true})};
document.addEventListener('click',e=>{
  const b=e.target.closest?.('#gquk')&&e.target.closest('button');if(!b)return;const n=gqUkN,d=b.dataset;
  if(d.gqu!==undefined)gqUkeHak(n,d.gqu);else if(d.gqub!==undefined)gqUkeBort(n,d.gqub);else if(d.gqun!==undefined)gqUkFelt(true);
});
document.addEventListener('input',e=>{if(gqUkN&&e.target.closest?.('#gquk')){gqUkV=e.target.value;gqUkH0=gqUkHtml(gqUkN)}});
document.addEventListener('submit',e=>{if(!e.target.closest?.('#gquk'))return;e.preventDefault();const t=gqUkV.trim();if(t&&gqUkeNy(gqUkN,t))gqUkFelt(false)});
document.addEventListener('keydown',e=>{
  if(!gqUkN||e.isComposing||$('smeny'))return;const b=$('gquk'),inni=b.contains(e.target);
  if(e.key==='Escape'){e.preventDefault();e.stopPropagation();return inni&&gqUkV!==null&&gqUkeTing(gqUkN).length?gqUkFelt(false):gqUkLukk(true)}
  if(e.key!=='Tab'||!inni)return;const K=[...b.querySelectorAll('button,input')],i=K.indexOf(e.target);if(e.shiftKey?i===0:i===K.length-1){if(e.shiftKey)e.preventDefault();gqUkLukk(true)}
},true);
// Et trykk utenfor lukker. Beskjeden med Undo hører til listen.
for(const t of['pointerdown','focusin'])addEventListener(t,e=>{if(gqUkN&&!e.target.closest?.('#gquk,#msg')&&e.target.closest?.('.gqub')?.dataset.id!==gqUkN)gqUkLukk()},true);
addEventListener('scroll',e=>{if(gqUkN&&e.target!==$('gquk'))gqUkSted()},true);addEventListener('resize',()=>gqUkN&&gqUkSted());addEventListener('hashchange',()=>gqUkLukk());
