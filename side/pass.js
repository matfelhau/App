/* Challenges: Battle pass. Nivået skrives inn for hånd, og MAYA regner ut om du rekker det. Settes inn foran start.js av build.py. */
// store.pass=[{id, n: spill, s: sesong eller '', max, slutt: 'ÅÅÅÅ-MM-DD', L:[[tid, nivå]]}]
let pvalgt='';
const passer=()=>{if(demo&&!store.pass)store.pass=[['d1','Rocket League','Season 24',70,38,[[24,0],[0,32]]],['d2','Stardew Valley','',40,52,[[14,5],[0,9]]]].map(([id,n,s,max,d,L])=>({id,n,s,max,slutt:key(dayAt(-d)),L:L.map(([k,v])=>[+dayAt(k),v])}));return Array.isArray(store.pass)?store.pass.filter(p=>p&&p.id&&typeof p.n==='string'&&p.max>0&&Array.isArray(p.L)&&/^\d{4}-\d\d-\d\d$/.test(p.slutt)).filter(p=>(p.L=p.L.filter(x=>Array.isArray(x)&&Number.isFinite(x[0])&&Number.isFinite(x[1]))).length):[]};
const opp1=x=>Math.ceil(x*10-1e-9)/10,ned1=x=>Math.floor(x*10+1e-9)/10,nivå=x=>`${nf(x,1)} ${x===1?'level':'levels'}`,dMnd={day:'numeric',month:'long'};
// Farten regnes mellom første og siste gang nivået ble skrevet inn, og først når det er minst ett døgn mellom dem.
function passTall(p){
  const[t0,l0]=p.L[0],[t1,naa]=p.L.at(-1),igjen=Math.max(0,p.max-naa),dager=Math.max(1,until(p.slutt)),d=(t1-t0)/864e5,trengs=igjen/dager,fart=d>=.99?(naa-l0)/d:null;
  const sist=until(p.slutt)===0,klarer=!igjen||!sist&&fart!==null&&fart>=trengs-1e-9,klar=igjen&&fart>0?Math.ceil(igjen/fart-1e-9):0,mangler=Math.max(.1,ned1(opp1(trengs)-ned1(fart||0)));
  return{naa,igjen,dager,trengs,fart,klarer,klar,fra:t0,over:until(p.slutt)<0,tekst:!igjen?'You made it':sist?`You need ${nivå(igjen)} today`:fart===null?`You need ${nivå(opp1(trengs))} a day`:klarer?'You will make it':`You need ${nf(mangler,1)} more ${mangler===1?'level':'levels'} a day`};
}
function passRing(a,b){const r=44,o=2*Math.PI*r,d=Math.min(1,a/b);return`<div class="prg"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="${r}"/>${d?`<circle class="f" cx="50" cy="50" r="${r}" stroke-dasharray="${o*d} ${o}"/>`:''}</svg><div><b>${nf(a)}</b><span class="m">of ${nf(b)}</span></div></div>`}
// Med to pass eller flere ligger alle på samme tidslinje, og et trykk på en linje velger passet.
function passLinje(N,p,nye){
  const T=N.map(x=>[x,until(x.slutt)+1]),mx=T.at(-1)[1];
  return`<section>${hdr('All your passes','Longer lines have more time left. Press one to see it.',nye)}<div class="btl">${T.map(([x,n])=>{const t=passTall(x);return`<button data-do="pvis" data-id="${x.id}" aria-pressed="${x===p}"><em style="width:${Math.max(3,n/mx*100).toFixed(1)}%;--f:${spillfarge(x.n)}"></em>${ico(x.n)}<span><b class="el">${esc(x.n)}</b><span class="m">Level ${nf(t.naa)} of ${nf(x.max)}</span></span><span><b>${t.tekst}</b><span class="m">Ends ${fmt(from(x.slutt),dMnd)}</span></span></button>`}).join('')}</div></section>`;
}
function passide(){
  const under='You type in the level. MAYA does the maths.',P=passer(),nye='<button class="bt" data-do="pny">Add battle pass</button>';
  if(!P.length)return[under,`<section>${hdr('Battle pass','Add a battle pass to see if you will make it.',nye)}${empty('You need the level you are on, the top level and the day it ends.')}</section>`];
  const N=P.filter(p=>until(p.slutt)>=0).sort((a,b)=>a.slutt.localeCompare(b.slutt)),G=P.filter(p=>until(p.slutt)<0).sort((a,b)=>b.slutt.localeCompare(a.slutt)),p=N.find(x=>x.id===pvalgt)||N[0],A=N.filter(x=>x!==p),rad=(a,s,v,c='')=>`<div class="hl"><div><b>${a}</b><span class="m">${s}</span></div><b class="${c}">${v}</b></div>`;
  const d=t=>fmt(from(t),dMnd),slutt=n=>n===0?'today':n===1?'tomorrow':`in ${n} days`;let h='';
  if(p){const t=passTall(p),ferdig=t.klar&&key(dayAt(-t.klar)),u=until(p.slutt);
    h=`<section>${hdr(esc(p.n),`${p.s?esc(p.s)+', ends':'Ends'} ${d(p.slutt)}`,`<div class="ctl"><button class="bt" data-do="pendre" data-id="${p.id}">Edit</button><button class="bt" data-do="pniva" data-id="${p.id}">Update level</button></div>`)}<div class="pas">${passRing(t.naa,p.max)}<div><h2 class="pst">${t.tekst}</h2><p class="m">${!t.igjen?`Level ${nf(p.max)}, with ${u?fl(u,'day'):'no days'} to spare`:t.klarer?`Done around ${fmt(from(ferdig),dMnd)}${u-t.klar>0?`, ${fl(u-t.klar,'day')} before it ends`:', just in time'}`:`It ends ${slutt(u)}`}</p>${t.igjen?rad('You need',`To reach ${nf(p.max)} in time`,`${nivå(opp1(t.trengs))} a day`)+(t.fart===null?rad('You do now','Update the level tomorrow or later to see this','–'):rad('You do now',`Since ${fmt(t.fra,dMnd)}`,`${nivå(ned1(t.fart))} a day`,t.klarer?'opp':'ned')):''}</div></div></section>`}
  if(A.length)h=passLinje(N,p,nye)+h;
  else h+=`<section>${hdr(p?'Your other passes':'Battle pass',p?'':'Add a battle pass to see if you will make it.',nye)}${p?empty('Only one for now.'):''}</section>`;
  if(G.length)h+=`<section>${hdr('Finished','What is next?')}${G.map(x=>{const t=passTall(x);return`<div class="hl">${ico(x.n)}<div><b class="el">${esc(x.n)}</b><span class="m">Ended ${d(x.slutt)} at level ${nf(t.naa)} of ${nf(x.max)}</span></div><button class="bt" data-do="pneste" data-id="${x.id}">Add the next one</button><button class="bt" data-do="pslett" data-id="${x.id}" aria-label="Remove ${esc(x.n)}">Remove</button></div>`}).join('')}</section>`;
  return[under,h];
}
function passSkjema(x={},ny=true){
  const L=x.L?.at(-1),G=[...new Set(bibliotek().filter(g=>g.s==='ok'||g.min>=1).sort(BIBSORT.sist).map(fNavn))];
  skjema(ny?'Add battle pass':'Edit battle pass',`<label>Game<input class="in" id="pn" list="pg" maxlength="60" required value="${esc(x.n||'')}"><datalist id="pg">${G.map(n=>`<option value="${esc(n)}">`).join('')}</datalist></label><label>Season, optional<input class="in" id="ps" maxlength="30" placeholder="For example Season 24" value="${esc(ny?'':x.s||'')}"></label><div class="to2">${ny?`<label>Your level now<input class="in" id="pl" type="number" min="0" max="999" step="1" required value="${ny?'':L?.[1]??''}"></label>`:''}<label>Top level<input class="in" id="pm" type="number" min="1" max="999" step="1" required value="${x.max||''}"></label><label>Last day<input class="in" id="pd" type="date" min="${key(Date.now())}" required value="${ny?'':x.slutt||''}"></label></div><p class="fm" id="pf" role="alert" hidden></p>${ny?'':`<button type="button" class="bt red pfj" data-do="pslett" data-id="${x.id}">Remove this pass</button>`}`,ny?'Add':'Save',()=>{
    const v=i=>$(i).value.trim(),max=+v('pm'),nv=ny?+v('pl'):L[1],galt=t=>{$('pf').hidden=false;$('pf').textContent=t};if(!v('pn'))return galt('Type the name of the game.');if(nv>max)return galt(`The top level can’t be lower than your level, ${nf(nv)}.`);
    const n=G.find(g=>g.toLowerCase()===v('pn').toLowerCase())||v('pn'),D={n,s:v('ps'),max,slutt:v('pd')};
    if(ny){const p={id:uid(),...D,L:[[Date.now(),nv]]};store.pass=[...passer().filter(p=>p.id!==x.id),p];pvalgt=p.id}else Object.assign(store.pass.find(p=>p.id===x.id)||{},D);if(loaded)save();$('dlg').close();draw()});
}
// Samme dag erstatter det forrige tallet. Et lavere nivå enn før er en retting, så de høyere tas bort.
function passNiva(p,v){const nå=Date.now(),L=p.L.filter(x=>x[1]<=v),f=p.L[0];if(L.length>1&&key(L.at(-1)[0])===key(nå))L.pop();if(!L.length)L.push([p.L.length>1?f[0]:nå,v]);if(!(L.length===1&&key(L[0][0])===key(nå)))L.push([nå,v]);else L[0][1]=v;p.L=L.length>60?[L[0],...L.slice(-59)]:L}
const PASSDO={
  pny:()=>passSkjema(),pendre:id=>{const p=passer().find(p=>p.id===id);if(p)passSkjema(p,false)},pneste:id=>{const p=passer().find(p=>p.id===id);if(p)passSkjema(p)},
  pvis:id=>{pvalgt=id;draw();$('main').scrollTo({top:0,behavior:'smooth'})},
  pniva:id=>{const p=passer().find(p=>p.id===id);if(p)skjema(`Your level in ${esc(p.n)}`,`<label>Level now<input class="in" type="number" min="0" max="${p.max}" step="1" required value="${p.L.at(-1)[1]}"></label>`,'Save',()=>{passNiva(p,+$('dlg').querySelector('input').value);if(loaded)save();$('dlg').close();draw()})},
  pslett:id=>{const i=passer().findIndex(p=>p.id===id);if(i<0)return;if($('dlg').open)$('dlg').close();const L=store.pass;store.pass=passer().filter(p=>p.id!==id);undone=()=>store.pass=L;if(loaded)save();draw();say('Removed the battle pass.',true)}};
