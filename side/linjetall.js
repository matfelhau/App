/* Linjen nederst: dra et tall ned fra Overview, så følger det med på alle sider. Settes inn foran start.js av build.py. */
// store.linjetall er høyst tre av: 't|<hva>|<naar>' (samme som egne tall på Overview), 'rekke', 'lengst', 'kort' (neste kort) og 'stopp' (neste sted i Across Norway).
const LTMAKS=3,LTFAST=['t||d0','t|c:Spill|d0','t|c:AI|d0','rekke'],LTFIRE=['t|c:Spill|uke','t|c:Spill|mnd','lengst','t|c:Spill|alt'],LTNAAR={...ETNAAR,alt:'In total'};
const ltDel=id=>{const m=/^t\|(.*)\|(\w+)$/s.exec(id);return m?{hva:m[1],naar:m[2]}:null},ltGyldig=id=>{if(['rekke','lengst','kort','stopp'].includes(id))return true;const d=typeof id==='string'&&ltDel(id);return!!d&&has(LTNAAR,d.naar)&&(d.hva===''||/^[ac]:./s.test(d.hva))};
const ltAlle=()=>(Array.isArray(store.linjetall)?store.linjetall:[]).filter(ltGyldig).slice(0,LTMAKS),ltPaa=()=>store.linje!==false;
let ltMinne=new Map,ltTok=0;
// Navnet, tallet, ikonet og siden det åpner. null når det ikke finnes noe å vise.
function ltLes(id){
  const d=ltDel(id);
  if(d){if(!etFinnes(d.hva))return null;const alt=d.naar==='alt',m=alt?span(Math.max(0,age()),1,d.hva)*(age()>0)+iDag(d.hva):Math.floor(etSum(Math.min(etSpenn(d.naar).a,Math.max(0,age())),0,d.hva)+1e-6),n=d.hva==='c:Spill'?'Played':d.hva===''?'On the PC':etNavn(d.hva);
    return{n:`${n} ${alt?'in total':d.naar==='d7'?'in 7 days':etTid(d.naar)}`,v:alt?yTimer(m):dur(m),i:d.hva[0]==='a'?ico(d.hva.slice(2)):ic(d.hva===''?'monitor':TIKON[d.hva.slice(2)]||'layout-grid'),til:d.hva[0]==='a'&&svSpill(d.hva.slice(2))?sideAdr(d.hva.slice(2)):d.hva==='c:Spill'?'#oversikt':d.hva==='c:AI'?'#ai':'#pc-tid'}}
  if(id==='rekke')return{n:'Days in a row',v:nf(streak()[0]),i:ic('flame'),til:'#oversikt'};
  if(id==='lengst'){const s=otStd(6);return{n:'Longest today',v:s.v,i:ic('timer'),til:'#okter'}}
  if(id==='kort'){const S=skjulteNavn(),x=(milepaeler()||[]).filter(x=>x.id[0]==='r'&&x.n&&x.id==='r'+x.n&&!S.has(likt(x.n))).sort((a,b)=>b.p-a.p)[0];return x?{n:`${esc(vis(x.n))}, ${x.kort.replace(/^In /,'to ')}`,v:x.igjen,i:ic('layers'),til:'#samlekort'}:null}
  const r=reise(nVei().m);return r.neste?{n:`To ${esc(r.neste)}`,v:`${nf(Math.max(1,Math.ceil(r.igjen)))} km`,i:ic('map-pin'),til:'#challenges/norge'}:null;
}
// Linjen tegnes ofte, så tallene regnes ut høyst hvert tiende sekund, og sjeldnere mens et spill er foran.
function ltTall(id){const nå=Date.now(),g=ltMinne.get(id);if(g&&g.s===store&&nå>=g.t&&nå-g.t<(playing()?6e4:1e4))return g.x;const x=ltLes(id);ltMinne.set(id,{t:nå,s:store,x});return x}
const ltHtml=()=>ltAlle().map(id=>{const x=ltTall(id);return x?`<button class="lts" data-do="ltgaa" data-id="${esc(id)}" data-nk="lt${esc(id)}" data-tip="Right click to change the numbers" aria-label="${x.n}: ${x.v}">${x.i}<span>${x.n}</span><b>${x.v}</b></button>`:''}).join('')+(ltDrar?ltAlle().length<LTMAKS||ltAlle().includes(ltDrar)?`<span class="lth" id="lth">${ic('plus')}${ltAlle().includes(ltDrar)?'Already here':'Drop it here'}</span>`:'<span class="lth full" id="lth">Three numbers fit. Remove one first</span>':'');
function ltSett(L,t){const før=store.linjetall;undone=()=>{store.linjetall=før;ltMinne.clear()};store.linjetall=L.length?L:undefined;ltMinne.clear();save();tegnStatus();if(t)say(t,true)}
// Har linjen ikke plass til tallet nå, sier beskjeden det.
const ltSynlig=id=>{const e=[...document.querySelectorAll('#slin .lts')].find(b=>b.dataset.id===id),p=e?.parentElement;return!!e&&e.offsetTop-p.offsetTop<e.offsetHeight&&e.offsetLeft+e.offsetWidth<=p.offsetLeft+p.offsetWidth+1};
const ltLegg=id=>{const L=ltAlle();if(!ltGyldig(id)||L.includes(id)||L.length>=LTMAKS)return;const x=ltLes(id);ltSett([...L,id]);say(`${x?tekstAv(x.n):'It'} is at the bottom of every page.${ltSynlig(id)?'':MUS&&!playing()?' A wider window shows it next to the song.':' It shows in a wider window.'}`,true)},ltBort=id=>ltSett(ltAlle().filter(x=>x!==id),'Removed from the bottom.');
const tekstAv=h=>{const e=document.createElement('div');e.innerHTML=h;return e.textContent};
// Velgeren, for tastaturet og for dem som ikke drar. Det som er valgt, står først.
function ltMeny(x,y){
  if(!ltPaa())return;const L=ltAlle(),V=[...new Set([...L,...LTFAST,'t|c:Spill|uke','lengst','kort','stopp'])].map(id=>[id,ltLes(id)]).filter(([,v])=>v);
  meny([L.length>=LTMAKS?'Three at most. Switch one off first':'Numbers at the bottom, up to three',...V.map(([id,v])=>[v.i,tekstAv(v.n),()=>L.includes(id)?ltBort(id):ltLegg(id),{paa:L.includes(id),...(!L.includes(id)&&L.length>=LTMAKS?{av:true}:{})}])],x,y);
}
/* ---------- Dra et tall ned ---------- */
let ltDrar='';
// Hvert tall på Overview får vite hva det er. Et eget tall tar plassen til det som sto der.
const ltMerk=(h,i)=>{const t=etPaa(i),id=t?`t|${t.hva}|${t.naar}`:[...LTFAST,...LTFIRE][i];return ltPaa()&&!oppRed&&(!t||etFinnes(t.hva))?h.replace(/^<div/,()=>`<div draggable="true" data-lt="${esc(id)}"`).replace(/<a class="kf"/g,'<a draggable="false" class="kf"'):h};
const ltRydd=()=>{ltDrar='';drar='';$('ltg')?.remove();document.querySelectorAll('[data-lt].drar').forEach(x=>x.classList.remove('drar'));$('slin').classList.remove('ltover');tegnStatus()};
document.addEventListener('dragstart',e=>{
  const k=e.target.closest?.('[data-lt]');if(!k||e.target.closest('[data-del]'))return;if(venterPåFil())return e.preventDefault();const x=ltLes(k.dataset.lt);if(!x)return e.preventDefault();
  ltDrar=k.dataset.lt;drar='lt';tip.hidden=true;e.dataTransfer.effectAllowed='copy';e.dataTransfer.setData('text/plain','');k.classList.add('drar');
  $('ltg')?.remove();const g=document.createElement('div');g.id='ltg';g.innerHTML=`${x.i}<span>${x.n}</span><b>${x.v}</b>`;document.body.append(g);e.dataTransfer.setDragImage(g,20,20);setTimeout(tegnStatus);
});
const ltKan=e=>ltDrar&&e.target.closest?.('#slin')&&ltAlle().length<LTMAKS&&!ltAlle().includes(ltDrar);
document.addEventListener('dragover',e=>{if(!ltDrar)return;const p=!!ltKan(e);$('slin').classList.toggle('ltover',p);if(p){e.preventDefault();e.dataTransfer.dropEffect='copy'}});
document.addEventListener('drop',e=>{if(!ltKan(e))return;e.preventDefault();const id=ltDrar;ltRydd();ltLegg(id)});
document.addEventListener('dragend',()=>{if(ltDrar)ltRydd()});
document.addEventListener('contextmenu',e=>{const b=e.target.closest?.('#slin .slv, #slin .lts');if(!b||e.target.closest('.mzz'))return;e.preventDefault();e.stopImmediatePropagation();ltMeny(e.clientX||b.getBoundingClientRect().left,e.clientY||b.getBoundingClientRect().top)},true);
const renskLinjetall=s=>{if(s.linjetall===undefined)return;s.linjetall=Array.isArray(s.linjetall)?[...new Set(s.linjetall.filter(ltGyldig))].slice(0,LTMAKS):[];if(!s.linjetall.length)delete s.linjetall};
const LTDO={ltgaa:id=>{const x=ltLes(id);if(!x)return;if(x.til==='#challenges/norge')return RAMDO.stitil('challenges/norge');location.hash=x.til},ltvelg:()=>{const b=document.querySelector('[data-do=ltvelg]').getBoundingClientRect();ltMeny(b.left,b.bottom+4)}};
