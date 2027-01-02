/* Sidemenyen i to kolonner (valget «List»): seks faste deler ytterst, og sidene i den valgte delen ved siden av. Under listen står noe fra delen. Settes inn foran start.js av build.py. */
// [nøkkel, navn, tegn, sidene i delen]. En side hører bare til én del, og rekkefølgen i delen følger store.menyrekke.
const TKDELER=[['hjem','Home','layout-grid',['oversikt','next','uka','snarveier']],['spille','Play','gamepad-2',['spill','okter','gacha','koder','samlekort','spending','wishlist','events','challenges','torn']],['pc','PC','monitor',['pc-tid','clips','ytelse']],['ai','AI','sparkles',['ai']],['tall','Stats','chart-column',['stats','to','graf','prest']],['musikk','Music','music',['musikk']]];
// Sidene som ikke står i PAGES, med siden de kommer etter i den første rekkefølgen.
const TKEKSTRA=[['next','Next','circle-check','oversikt'],['uka','Your week','calendar','next'],['stats','All stats','chart-column','challenges'],['to','Compare','versus','stats'],['graf','Your graphs','chart-line','to'],['prest','Achievements','trophy','graf']];
let tkSist='hjem';
const tkHer=()=>TKDELER.some(d=>d[3].includes(page))?page:menySide(),tkDel=()=>TKDELER.find(d=>d[3].includes(tkHer()))?.[0]||'';
// Er vinduet smalere enn TKMINST, er det ikke plass til begge kolonnene. Da står sidene i den valgte delen rett under den, i den samme kolonnen.
const TKMINST=1000,tkSider=k=>{const S=TKDELER.find(d=>d[0]===k)[3];return mrAlle().filter(p=>S.includes(p[0]))};
// Under AI står prosjektene dine (aprMeny i aiprosjekt.js).
const tkUnder=k=>k==='ai'?aprMeny():'';
function tegnKolonner(){
  const app=$('app'),her=tkHer(),del=tkDel();if(del)tkSist=del;const k=tkSist,smal=innerWidth<TKMINST,S=tkSider(k),v=(AINAA?.L||[]).filter(r=>!ayFast(r)&&aiVenter(r)).length;
  const spilt=page==='spill'&&sideNavn&&undSpill();
  app.toggleAttribute('data-smal',smal);
  const foer=$('skinne').querySelector('[aria-current]'),fraId=foer?.dataset.id,fraY=foer&&fraId!==del?tkFoer?.[0]===foer?tkFoer[1]:tkY(foer):0;tkFoer=null;
  menySett($('skinne'),TKDELER.map(([d,n,i])=>`<button data-do="tkdel" data-id="${d}" data-nk="d-${d}" ${d===del?'aria-current="true"':''}>${ic(i)}<span>${n}</span>${d==='ai'&&v?`<em data-tip="${v} ${v===1?'session waits':'sessions wait'} for you">${v}</em>`:d==='ai'?gnPrikk(gnSaker(),'New issues'):d==='spille'?gkfMerke('events','wishlist'):''}</button>${smal&&d===k&&S.length>1?`<div class="tkn">${S.map(([p,n])=>`<a href="#${p}" data-nk="${p}" ${her===p?'aria-current="page"':''}>${({Achievements:'Achieve&shy;ments',Performance:'Perfor&shy;mance'})[n]||n}${gkfMerke(p)}</a>`).join('')}</div>`:''}`).join(''));
  tkGli(fraId,fraY);
  menySett($('delnavn'),esc(TKDELER.find(d=>d[0]===k)[1]));
  if(k!=='musikk')lmyNull();menySett($('nav'),smal?'':S.length===1&&undAlene(S[0][0])||S.map(p=>undRad(p,{tall:p[0]==='clips'&&(loaded||demo)?menyTall.clips():'',merk:!(p[0]==='spill'&&spilt)})).join(''));
  menySett($('delmer'),loaded||demo?tkUnder(k):'');
  return k;
}
// Knappen bak den valgte delen glir dit du trykket. Teksten på de andre knappene ligger alltid over den.
// Der den hvite knappen er nå, også midt i en bevegelse, så et raskt bytte fortsetter derfra.
const tkY=n=>n.offsetTop+(n.getAnimations({subtree:true}).length?new DOMMatrix(getComputedStyle(n,'::before').transform).m42:0);
// Plassen leses før den nye siden settes inn (tegnAlt), ellers må nettleseren regne ut hele siden én gang ekstra. Bare når delen byttes.
let tkFoer=null;const tkLes=()=>{const e=$('skinne').querySelector('[aria-current]');tkFoer=e&&e.dataset.id!==tkDel()?[e,tkY(e)]:null};
function tkGli(id,y){
  const n=$('skinne').querySelector('[aria-current]');if(!id||!n||n.dataset.id===id||glRolig()||!n.offsetParent)return;
  n.animate([{transform:`translateY(${y-n.offsetTop}px)`},{transform:'none'}],{duration:300,easing:'cubic-bezier(.32,.72,0,1)',pseudoElement:'::before'});
}
function tkRydd(){$('app').removeAttribute('data-smal');for(const e of['skinne','delnavn','delmer'])menySett($(e),'')}
const TKDO={tkdel:k=>{const s=tkSider(k)[0][0];undApne.clear();if(undMeny()&&has(UNDER,s))undGaa(s);else if(location.hash==='#'+s)draw();else location.hash=s}};
// Menyen kunne lukkes før 0.98.0. Valget er borte, og det som var lagret, ryddes vekk.
for(const k of['','-smal'])try{localStorage.removeItem('altmulig-skjulliste'+k)}catch{}
