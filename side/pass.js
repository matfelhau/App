/* Battle pass, på kortene på Gacha. Nivået skrives inn for hånd, og MAYA regner ut om du rekker det. Settes inn foran start.js av build.py. */
// store.pass=[{id, n: spill, s: sesong eller '', max, slutt: 'ÅÅÅÅ-MM-DD', L:[[tid, nivå]]}]
let pvalgt='';
const passer=()=>{if(demo&&!store.pass)store.pass=[['d1','Rocket League','Season 24',70,38,[[24,0],[0,32]]],['d2','Stardew Valley','',40,52,[[14,5],[0,9]]]].map(([id,n,s,max,d,L])=>({id,n,s,max,slutt:key(dayAt(-d)),L:L.map(([k,v])=>[+dayAt(k),v])}));return Array.isArray(store.pass)?store.pass.filter(p=>p&&p.id&&typeof p.n==='string'&&p.max>0&&Array.isArray(p.L)&&dekDato(p.slutt)).filter(p=>(p.L=p.L.filter(x=>Array.isArray(x)&&Number.isFinite(x[0])&&Number.isFinite(x[1]))).length):[]};
const opp1=x=>Math.ceil(x*10-1e-9)/10,ned1=x=>Math.floor(x*10+1e-9)/10,nivå=x=>`${nf(x,1)} ${x===1?'level':'levels'}`,dMnd={day:'numeric',month:'long'};
// Farten regnes mellom første og siste gang nivået ble skrevet inn, og først når det er minst ett døgn mellom dem.
function passTall(p){
  const[t0,l0]=p.L[0],[t1,naa]=p.L.at(-1),igjen=Math.max(0,p.max-naa),dager=Math.max(1,until(p.slutt)),d=(t1-t0)/864e5,trengs=igjen/dager,fart=d>=.99?(naa-l0)/d:null;
  const sist=until(p.slutt)===0,klarer=!igjen||!sist&&fart!==null&&fart>=trengs-1e-9,klar=igjen&&fart>0?Math.ceil(igjen/fart-1e-9):0,mangler=Math.max(.1,ned1(opp1(trengs)-ned1(fart||0)));
  return{naa,igjen,dager,trengs,fart,klarer,klar,fra:t0,over:until(p.slutt)<0,tekst:!igjen?'You made it':sist?`You need ${nivå(igjen)} today`:fart===null?`You need ${nivå(opp1(trengs))} a day`:klarer?'You will make it':`You need ${nf(mangler,1)} more ${mangler===1?'level':'levels'} a day`};
}
function passRing(a,b){const r=44,o=2*Math.PI*r,d=Math.min(1,a/b);return`<div class="prg"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="${r}"/>${d?`<circle class="f" cx="50" cy="50" r="${r}" stroke-dasharray="${o*d} ${o}"/>`:''}</svg><div><b>${nf(a)}</b><span class="m">of ${nf(b)}</span></div></div>`}
const pDato=t=>fmt(from(t),dMnd);
// Regnestykket bak et pass. På kortet til spillet står nivået alt på raden, så der er ringen borte og Update level kommer inn.
function passDetalj(p,t,paaKort=false){
  const rad=(a,s,v,c='')=>`<div class="hl"><div><b>${a}</b><span class="m">${s}</span></div><b class="${c}">${v}</b></div>`,u=until(p.slutt),ferdig=t.klar&&key(dayAt(-t.klar));
  return`<div class="pas">${paaKort?'':passRing(t.naa,p.max)}<div>${paaKort&&t.igjen&&!t.klarer?'':`<p class="m">${!t.igjen?`Level ${nf(p.max)}, with ${u?fl(u,'day'):'no days'} to spare`:t.klarer?`Done around ${pDato(ferdig)}${u-t.klar>0?`, ${fl(u-t.klar,'day')} before it ends`:', just in time'}`:`It ends ${u===0?'today':u===1?'tomorrow':`in ${u} days`}`}</p>`}${t.igjen?rad('You need',`To reach ${nf(p.max)} in time`,`${nivå(opp1(t.trengs))} a day`)+(t.fart===null?rad('You do now','Update the level tomorrow or later to see this','–'):rad('You do now',`Since ${fmt(t.fra,dMnd)}`,`${nivå(ned1(t.fart))} a day`,t.klarer?'opp':'ned')):''}<div class="ctl">${paaKort?`<button class="bt" data-do="pniva" data-id="${p.id}">Update level</button>`:''}<button class="bt" data-do="pendre" data-id="${p.id}">Edit</button></div></div></div>`;
}
// Pass i spill som ikke har et kort på Gacha, står som rader under kortene, det som går ut først øverst. Et trykk viser regnestykket under raden.
function passDel1(paaKort=[]){
  const K=new Set(paaKort.map(likt)),P=passer().filter(p=>!K.has(likt(p.n)));if(!P.length)return'';
  const N=P.filter(p=>until(p.slutt)>=0).sort((a,b)=>a.slutt.localeCompare(b.slutt)),G=P.filter(p=>until(p.slutt)<0).sort((a,b)=>b.slutt.localeCompare(a.slutt));
  const rad=p=>{const t=passTall(p),u=until(p.slutt),aapen=pvalgt===p.id;return`<div class="psr" style="--f:${spillfarge(p.n)}"><button class="psk" data-do="pvis" data-id="${p.id}" aria-expanded="${aapen}">${ico(p.n)}<span class="psn"><b class="el">${esc(vis(p.n))}</b><span class="m el">${p.s?`${esc(p.s)}, ends`:'Ends'} ${pDato(p.slutt)}</span></span><span class="psb"><span><b>Level ${nf(t.naa)} of ${nf(p.max)}</b><span class="m">${u?`${fl(u,'day')} left`:'Ends today'}</span></span>${bar(t.naa/p.max*100)}</span><b class="pst ${t.klarer?'':'ned'}">${t.tekst}</b>${ic('chevron-down')}</button><button class="bt" data-do="pniva" data-id="${p.id}">Update level</button>${aapen?passDetalj(p,t):''}</div>`};
  const slutt=x=>`<div class="hl">${ico(x.n)}<div><b class="el">${esc(vis(x.n))}</b><span class="m">Ended ${pDato(x.slutt)} at level ${nf(passTall(x).naa)} of ${nf(x.max)}</span></div><button class="bt" data-do="pneste" data-id="${x.id}">Add the next one</button><button class="bt" data-do="pslett" data-id="${x.id}" aria-label="Remove ${esc(vis(x.n))}">Remove</button></div>`;
  return`<section class="psl">${hdr(paaKort.length?'Battle passes in other games':'Battle passes','')}${N.map(rad).join('')}${G.map(slutt).join('')}</section>`;
}
function passSkjema(x={},ny=true){
  const L=x.L?.at(-1),G=[...new Set(bibliotek().filter(g=>g.s==='ok'||g.min>=1).sort(BIBSORT.sist).map(fNavn))];
  skjema(ny?'Add battle pass':'Edit battle pass',`<label>Game<input class="in" id="pn" list="pg" maxlength="60" required value="${esc(x.n||'')}"><datalist id="pg">${G.map(n=>`<option value="${esc(n)}">`).join('')}</datalist></label><label>Season, optional<input class="in" id="ps" maxlength="30" placeholder="For example Season 24" value="${esc(ny?'':x.s||'')}"></label><div class="to2">${ny?`<label>Your level now<input class="in" id="pl" type="number" min="0" max="999" step="1" required value="${x.nivaa??''}"></label>`:''}<label>Top level<input class="in" id="pm" type="number" min="1" max="999" step="1" required value="${x.max||''}"></label><label>Last day<input class="in" id="pd" type="date" min="${key(Date.now())}" required value="${x.slutt||''}"></label></div><p class="fm" id="pf" role="alert" hidden></p>${ny?'':`<button type="button" class="bt red pfj" data-do="pslett" data-id="${x.id}">Remove this pass</button>`}`,ny?'Add':'Save',()=>{
    const v=i=>$(i).value.trim(),max=+v('pm'),nv=ny?+v('pl'):L[1],galt=t=>{$('pf').hidden=false;$('pf').textContent=t};if(!v('pn'))return galt('Type the name of the game.');if(nv>max)return galt(`The top level can’t be lower than your level, ${nf(nv)}.`);
    const n=G.find(g=>g.toLowerCase()===v('pn').toLowerCase())||v('pn'),D={n,s:v('ps'),max,slutt:v('pd')};
    if(ny){const p={id:uid(),...D,...(!x.id&&x.slutt&&x.slutt!==D.slutt?{rettet:true}:{}),L:[[Date.now(),nv]]};store.pass=[...passer().filter(p=>p.id!==x.id),p];pvalgt=p.id}else Object.assign(store.pass.find(p=>p.id===x.id)||{},D,x.slutt!==D.slutt?{rettet:true}:{});if(loaded)save();$('dlg').close();draw()});
  // Er spillet valgt alt, begynner du i det første feltet som er tomt.
  if(ny&&x.n)['pl','pm','pd'].map($).find(e=>!e.value)?.focus();
}
// Samme dag erstatter det forrige tallet. Et lavere nivå enn før er en retting, så de høyere tas bort.
function passNiva(p,v){const nå=Date.now(),L=p.L.filter(x=>x[1]<=v),f=p.L[0];if(L.length>1&&key(L.at(-1)[0])===key(nå))L.pop();if(!L.length)L.push([p.L.length>1?f[0]:nå,v]);if(!(L.length===1&&key(L[0][0])===key(nå)))L.push([nå,v]);else L[0][1]=v;p.L=L.length>60?[L[0],...L.slice(-59)]:L}
// Nivået du skriver eller godtar, lagres og kan angres på samme måte.
function passSettNiva(p,v){undone=tilFør({pass:store.pass});passNiva(p,v);if($('dlg').open)$('dlg').close();if(loaded)save();draw();say(`Level ${nf(v)} in ${vis(p.n)}.`,true)}
const PASSDO={
  ptrinn:d=>{const f=$('dlg').querySelector('.ptr input');f.value=Math.max(0,Math.min(+f.max,(+f.value||0)+ +d));f.focus()},
  pny:()=>passSkjema(),pendre:id=>{const p=passer().find(p=>p.id===id);if(p)passSkjema(p,false)},pneste:id=>{const p=passer().find(p=>p.id===id);if(p)passSkjema(p)},
  pvis:id=>{pvalgt=pvalgt===id?'':id;draw()},
  pniva:id=>{const p=passer().find(p=>p.id===id);if(p)skjema(`Your level in ${esc(visX(p))}`,`<label>Level now<span class="ptr"><button type="button" class="bt ikon" data-do="ptrinn" data-id="-1" aria-label="One less">${ic('minus')}</button><input class="in" type="number" min="0" max="${p.max}" step="1" required value="${p.L.at(-1)[1]}"><button type="button" class="bt ikon" data-do="ptrinn" data-id="1" aria-label="One more">${ic('plus')}</button></span></label>`,'Save',()=>{if(!venterPåFil())passSettNiva(p,+$('dlg').querySelector('input').value)});if(p)$('dlg').querySelector('input').select()},
  pslett:id=>{const i=passer().findIndex(p=>p.id===id);if(i<0)return;if($('dlg').open)$('dlg').close();const L=store.pass;store.pass=passer().filter(p=>p.id!==id);undone=tilFør({pass:L});if(loaded)save();draw();say('Removed the battle pass.',true)}};
