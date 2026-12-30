/* Sidemenyen i to kolonner (valget «List»): seks faste deler ytterst, og sidene i den valgte delen ved siden av. Under listen står noe fra delen. Settes inn foran start.js av build.py. */
// [nøkkel, navn, tegn, sidene i delen]. En side hører bare til én del, og rekkefølgen i delen følger store.menyrekke.
const TKDELER=[['hjem','Home','layout-grid',['oversikt','next','uka','snarveier']],['spille','Play','gamepad-2',['spill','okter','gacha','samlekort','spending','wishlist','events','challenges','torn']],['pc','PC','monitor',['pc-tid','clips','ytelse']],['ai','AI','sparkles',['ai']],['tall','Stats','chart-column',['stats','to','graf','prest']],['musikk','Music','music',['musikk']]];
// Sidene som ikke står i PAGES, med siden de kommer etter i den første rekkefølgen.
const TKEKSTRA=[['next','Next','circle-check','oversikt'],['uka','Your week','calendar','next'],['stats','All stats','chart-column','challenges'],['to','Compare','versus','stats'],['graf','Your graphs','chart-line','to'],['prest','Achievements','trophy','graf']];
let tkSist='hjem';
const tkHer=()=>TKDELER.some(d=>d[3].includes(page))?page:menySide(),tkDel=()=>TKDELER.find(d=>d[3].includes(tkHer()))?.[0]||'';
// Er vinduet smalere enn TKMINST, er det ikke plass til begge kolonnene. Da står sidene i den valgte delen rett under den, i den samme kolonnen.
const TKMINST=1000,tkSider=k=>{const S=TKDELER.find(d=>d[0]===k)[3];return mrAlle().filter(p=>S.includes(p[0]))};
// Øktene dine under AI, gruppert på prosjekt: de som venter eller jobber først, så de du brukte sist. Listen gjentar aldri tittelen, fanene eller tallene fra siden.
function tkOkter(){
  const P=new Map;for(const r of[...(AINAA?.L||[])].filter(r=>!ayFast(r)&&!aiSkjult(r)).sort((a,b)=>b.e-a.e)){const w=aiW2(r.id)||'';if(!P.has(w))P.set(w,[]);P.get(w).push([r,aiKol(r)])}
  const vekt=s=>({vent:3,jobb:2,tur:1})[s]||0,mest=L=>Math.max(...L.map(o=>vekt(o[1])));return[...P].sort((a,b)=>mest(b[1])-mest(a[1])).slice(0,6).map(([w,L])=>[w,[...L].sort((a,b)=>vekt(b[1])-vekt(a[1])).slice(0,4)]);
}
// Hvert prosjekt kan foldes inn med pilen, og det huskes til neste gang. Er det foldet inn, bærer navnet merket til den økta som haster mest, så ingenting blir borte. Pilen og listen under er de samme som i undermeny.js.
let tkInne=new Set,tkUr=0;try{tkInne=new Set(JSON.parse(localStorage.getItem('altmulig-aifoldet'))||[])}catch{}
const tkValgt=r=>sideNavn===r.id||location.hash==='#ai/'+r.id,tkRad=([r,s],inne)=>`<a class="tka" href="#ai/${r.id}" data-nk="ai-${r.id}"${aiTitHel(r,22)} ${!inne&&tkValgt(r)?'aria-current="page"':''} aria-label="${aiTit(r)}. ${AIMERKE[s][0]}"><i class="tkp ${AIMERKE[s][2]}"></i><span class="el">${aiTit(r)}</span></a>`;
const tkUnder=k=>k!=='ai'?'':tkOkter().map(([w,L])=>{const inne=tkInne.has(w),s=inne&&['vent','jobb','tur'].find(s=>L.some(o=>o[1]===s)),n=esc(aiVId(w)),her=inne&&L.some(o=>tkValgt(o[0]));
  return`<div class="undp tkg" data-nk="aig-${n}"><h6><button class="tkna${s==='tur'?' tkul':''}" data-do="tknavn" data-id="${n}" data-nk="ain-${n}" ${her?'aria-current="page"':''} ${s?`aria-label="${aiNavn(w)}. ${AIMERKE[s][0]}"`:''}><span class="el">${aiNavn(w)}</span>${s&&s!=='tur'?`<i class="tkp ${AIMERKE[s][2]}"></i>`:''}</button></h6><button class="undpil" data-do="tkfold" data-id="${n}" data-nk="aip-${n}" aria-expanded="${!inne}" aria-label="Sessions in ${aiNavn(w)}">${ic('chevron-right')}</button><div class="undl${inne?'':' undut'}"><div role="group" aria-label="${aiNavn(w)}">${L.map(x=>tkRad(x,inne)).join('')}</div></div></div>`}).join('');
// Bevegelsen spilles bare av når du trykker, aldri når menyen tegnes på nytt.
function tkFold(id){
  const w=id==='?'?'':id,e=$('delmer');tkInne.has(w)?tkInne.delete(w):tkInne.add(w);try{localStorage.setItem('altmulig-aifoldet',JSON.stringify([...tkInne].slice(-60)))}catch{}
  e.dataset.gli='';clearTimeout(tkUr);tkUr=setTimeout(()=>delete e.dataset.gli,300);menySett(e,tkUnder('ai'));
}
function tegnKolonner(){
  const app=$('app'),her=tkHer(),del=tkDel();if(del)tkSist=del;const k=tkSist,smal=innerWidth<TKMINST,S=tkSider(k),v=(AINAA?.L||[]).filter(r=>!ayFast(r)&&aiVenter(r)).length;
  const spilt=page==='spill'&&sideNavn&&undSpill();
  app.toggleAttribute('data-smal',smal);
  const foer=$('skinne').querySelector('[aria-current]'),fraId=foer?.dataset.id,fraY=foer?tkY(foer):0;
  menySett($('skinne'),TKDELER.map(([d,n,i])=>`<button data-do="tkdel" data-id="${d}" data-nk="d-${d}" ${d===del?'aria-current="true"':''}>${ic(i)}<span>${n}</span>${d==='ai'&&v?`<em data-tip="${v} ${v===1?'session waits':'sessions wait'} for you">${v}</em>`:''}</button>${smal&&d===k&&S.length>1?`<div class="tkn">${S.map(([p,n])=>`<a href="#${p}" data-nk="${p}" ${her===p?'aria-current="page"':''}>${({Achievements:'Achieve&shy;ments',Performance:'Perfor&shy;mance'})[n]||n}</a>`).join('')}</div>`:''}`).join(''));
  tkGli(fraId,fraY);
  menySett($('delnavn'),esc(TKDELER.find(d=>d[0]===k)[1]));
  menySett($('nav'),smal?'':S.length===1&&undAlene(S[0][0])||S.map(p=>undRad(p,{tall:p[0]==='clips'&&(loaded||demo)?menyTall.clips():'',merk:!(p[0]==='spill'&&spilt)})).join(''));
  menySett($('delmer'),loaded||demo?tkUnder(k):'');
  return k;
}
// Knappen bak den valgte delen glir dit du trykket. Teksten på de andre knappene ligger alltid over den.
// Der den hvite knappen er nå, også midt i en bevegelse, så et raskt bytte fortsetter derfra.
const tkY=n=>n.offsetTop+(n.getAnimations({subtree:true}).length?new DOMMatrix(getComputedStyle(n,'::before').transform).m42:0);
function tkGli(id,y){
  const n=$('skinne').querySelector('[aria-current]');if(!id||!n||n.dataset.id===id||glRolig()||!n.offsetParent)return;
  n.animate([{transform:`translateY(${y-n.offsetTop}px)`},{transform:'none'}],{duration:300,easing:'cubic-bezier(.32,.72,0,1)',pseudoElement:'::before'});
}
function tkRydd(){$('app').removeAttribute('data-smal');for(const e of['skinne','delnavn','delmer'])menySett($(e),'')}
// Navnet åpner prosjektet. Er det alt åpent, folder navnet øktene inn og ut.
const TKDO={tkfold:tkFold,tknavn:id=>page==='ai'&&!aiHer()&&aiFane==='aipro'&&aiValgt===id?tkFold(id):DO.veiprosjekt(id),tkdel:k=>{const s=tkSider(k)[0][0];undApne.clear();if(undMeny()&&has(UNDER,s))undGaa(s);else if(location.hash==='#'+s)draw();else location.hash=s}};
// Menyen kunne lukkes før 0.98.0. Valget er borte, og det som var lagret, ryddes vekk.
for(const k of['','-smal'])try{localStorage.removeItem('altmulig-skjulliste'+k)}catch{}
