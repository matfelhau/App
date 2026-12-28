/* Sidemenyen i to kolonner (valget «List»): fem faste deler ytterst, og sidene i den valgte delen ved siden av. Under listen står noe fra delen. Settes inn foran start.js av build.py. */
// [nøkkel, navn, tegn, sidene i delen]. En side hører bare til én del, og rekkefølgen i delen følger store.menyrekke.
const TKDELER=[['hjem','Home','layout-grid',['oversikt','uka','snart']],['spille','Play','gamepad-2',['spill','okter','gacha','samlekort','challenges','torn']],['pc','PC','monitor',['pc-tid','musikk','snarveier']],['ai','AI','sparkles',['ai']],['tall','Stats','chart-column',['to','graf','spending']]];
// Sidene som ikke står i PAGES, med siden de kommer etter i den første rekkefølgen.
const TKEKSTRA=[['uka','Your week','calendar','oversikt'],['snart','Coming up','flag','uka'],['to','Compare','versus','challenges'],['graf','Your graphs','chart-line','to']];
let tkValg={},tkUt='',tkSist='hjem';for(const k of['','-smal'])try{const v=localStorage.getItem('altmulig-skjulliste'+k);if(v==='0'||v==='1')tkValg[k]=v==='1'}catch{}
const tkHer=()=>TKDELER.some(d=>d[3].includes(page))?page:menySide(),tkDel=()=>TKDELER.find(d=>d[3].includes(tkHer()))?.[0]||'';
// Under TKSMAL får siden bedre plass når bare delene vises, så listen er skjult til du viser den. Under TKMINST er det aldri plass til begge.
// Valget huskes for seg i brede og smale vinduer.
const TKSMAL=1320,TKMINST=1000,tkBredde=()=>innerWidth<TKSMAL?'-smal':'',tkSkjult=()=>tkValg[tkBredde()]??innerWidth<TKSMAL,tkLukket=()=>innerWidth<TKMINST||tkSkjult(),tkSider=k=>{const S=TKDELER.find(d=>d[0]===k)[3];return mrAlle().filter(p=>S.includes(p[0]))};
function tkUnder(k){
  if(k==='pc')return`<h6>Today</h6><dl><dt>On the PC</dt><dd>${kortTid(iDag(''))||'0 min'}</dd><dt>Music</dt><dd>${menyTall.musikk()||'0 min'}</dd></dl>`;
  if(k!=='ai')return'';
  const L=(AINAA?.L||[]).map(r=>[r,aiKol(r)]).filter(([,s])=>s==='vent'||s==='jobb').sort((a,b)=>(b[1]==='vent')-(a[1]==='vent')||b[0].e-a[0].e),t=kortTid(iDagAi(0));
  return`<h6>Now</h6>${L.slice(0,6).map(([r,s])=>`<a class="tka" href="#ai/${r.id}" data-nk="ai-${r.id}" data-tip="${aiTit(r)}">${ic(s==='vent'?'hand':'sparkles')}<span class="el">${aiTit(r)}</span><small${s==='vent'?' class="or"':''}>${s==='vent'?'Waits':'Working'}</small></a>`).join('')||'<p>Nothing is working right now</p>'}${t?`<dl><dt>Worked today</dt><dd>${t}</dd></dl>`:''}`;
}
function tegnKolonner(){
  const app=$('app'),lukket=tkLukket(),her=tkHer(),del=tkDel();if(del)tkSist=del;if(!lukket)tkUt='';
  const k=tkUt||tkSist,S=tkSider(k),v=(AINAA?.L||[]).filter(r=>aiKol(r)==='vent').length;
  app.toggleAttribute('data-lukket',lukket);app.toggleAttribute('data-ut',!!tkUt);
  menySett($('skinne'),TKDELER.map(([d,n,i])=>`<button data-do="tkdel" data-id="${d}" data-nk="d-${d}" ${d===del?'aria-current="true"':''} ${lukket&&tkSider(d).length>1?`aria-expanded="${tkUt===d}"`:''}>${ic(i)}<span>${n}</span>${d==='ai'&&v?`<em data-tip="${v} ${v===1?'session waits':'sessions wait'} for you">${v}</em>`:''}</button>`).join('')+(innerWidth<TKMINST?'':`<button class="tkb" data-do="tkbytt" data-nk="tkbytt" aria-label="${lukket?'Show':'Hide'} the list of pages" data-tip="${lukket?'Show':'Hide'} the list of pages">${ic(lukket?'chevron-right':'chevron-left')}</button>`));
  menySett($('delnavn'),esc(TKDELER.find(d=>d[0]===k)[1]));
  const spilt=page==='spill'&&sideNavn&&menySpill().some(q=>likt(q)===likt(medNavn(sideNavn).m||sideNavn));
  menySett($('nav'),S.length<2?'':S.map(([p,n,i])=>`<div class="ml"><a href="#${p}" data-nk="${p}" ${her===p&&!(p==='spill'&&spilt)?'aria-current="page"':''}>${ic(i)}<span>${n}</span></a></div>`).join(''));
  menySett($('delmer'),loaded||demo?tkUnder(k):'');
  return k;
}
function tkRydd(){for(const a of['data-lukket','data-ut'])$('app').removeAttribute(a);for(const e of['skinne','delnavn','delmer'])menySett($(e),'')}
const tkLukk=()=>{if(!tkUt)return;tkUt='';tegnMeny()};
addEventListener('hashchange',()=>{tkUt=''});
document.addEventListener('pointerdown',e=>{if(tkUt&&!e.target.closest?.('#side,#smeny,#dlg'))tkLukk()});
document.addEventListener('keydown',e=>{if(e.key!=='Escape'||!tkUt||$('smeny'))return;e.stopImmediatePropagation();const d=tkUt;tkLukk();$('skinne').querySelector(`[data-id="${d}"]`)?.focus()},true);
const TKDO={
  tkdel:k=>{
    // En del med bare én side har ingen liste å velge i, så den går rett til siden også når listen er skjult.
    if(tkLukket()&&tkSider(k).length>1){const tast=document.activeElement?.matches?.('#skinne :focus-visible');tkUt=tkUt===k?'':k;tegnMeny();if(tkUt&&tast)$('srull').querySelector('a,button')?.focus({preventScroll:true});return}
    tkUt='';const s=tkSider(k)[0][0];if(location.hash==='#'+s)draw();else location.hash=s},
  tkbytt:()=>{const k=tkBredde();tkValg[k]=!tkSkjult();tkUt='';tip.hidden=true;try{localStorage.setItem('altmulig-skjulliste'+k,tkValg[k]?'1':'0')}catch{}draw()}};
