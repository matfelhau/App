/* Games and programs i tre kolonner: spill, programmer og skjult, mest brukt øverst. Settes inn foran app.js av build.py. */
function typene(){
  const T={};for(const k of maalteDager())for(const n in store.days[k].a)T[n]=(T[n]||0)+store.days[k].a[n];
  const L=Object.keys(store.apps).sort((a,b)=>(T[b]||0)-(T[a]||0)||vis(a).localeCompare(vis(b),'en'));
  // Spill som er skjult fra Library, telles fortsatt, og kan hentes fram igjen her.
  const S=own?store.skjulte||[]:[],skj=S.length?`<ul>${S.map(n=>`<li>${ico(n)}<div><b class="el">${esc(n)}</b><span class="m el">Hidden from Library</span></div><button class="bt liten" data-do="bvis" data-id="${esc(n)}">Show again</button></li>`).join('')}</ul>`:'';
  const kol=(t,i,h,f,tom)=>{const A=L.filter(n=>f(catOf(n))),g=h==='ga';return`<div class="${h} ${g?'gjemt':''}"><header><i>${ic(i)}</i><b>${t}</b><span class="m">${A.length+(g?S.length:0)}</span></header>${g?skj:''}${A.length?`<ul>${A.map(n=>`<li>${ico(n)}<div><b class="el">${esc(vis(n))}</b><span class="m el">${g?'Not counted':dur(T[n]||0)}</span></div>${typ(n)}</li>`).join('')}</ul>`:g&&skj?'':empty(tom)}</div>`};
  box('Games and programs',`<p class="m">Change the type to move a program. “${visT(HIDE)}” stops counting it.</p><div class="tre">${kol('Games','gamepad-2','gr',c=>c==='Spill','No games yet.')}${kol('Programs','monitor','bl',c=>c!=='Spill'&&c!==HIDE,'No programs yet.')}${kol('Hidden','lock','ga',c=>c===HIDE,'Nothing is hidden.')}</div>`);
}
// Etter et bytte av type flyttes programmet til riktig kolonne, og plassen i listene og fokuset blir stående.
function typeByttet(n){
  const P=[...document.querySelectorAll('.tre ul')].map(u=>[u.closest('.tre>div').className,u.scrollTop]);typene();
  document.querySelectorAll('.tre ul').forEach(u=>{u.scrollTop=P.find(p=>p[0]===u.closest('.tre>div').className)?.[1]||0});document.querySelector(`.tre [data-app="${CSS.escape(n)}"]`)?.focus();
}
