/* Sidemenyen i to kolonner (valget «List»): fem faste deler ytterst, og sidene i den valgte delen ved siden av. Under listen står noe fra delen. Settes inn foran start.js av build.py. */
// [nøkkel, navn, tegn, sidene i delen]. En side hører bare til én del, og rekkefølgen i delen følger store.menyrekke.
const TKDELER=[['hjem','Home','layout-grid',['oversikt','next','uka']],['spille','Play','gamepad-2',['spill','okter','gacha','samlekort','spending','challenges','torn']],['pc','PC','monitor',['pc-tid','musikk','snarveier']],['ai','AI','sparkles',['ai']],['tall','Stats','chart-column',['stats','to','graf']]];
// Sidene som ikke står i PAGES, med siden de kommer etter i den første rekkefølgen.
const TKEKSTRA=[['next','Next','circle-check','oversikt'],['uka','Your week','calendar','next'],['stats','All stats','chart-column','challenges'],['to','Compare','versus','stats'],['graf','Your graphs','chart-line','to']];
let tkSist='hjem';
const tkHer=()=>TKDELER.some(d=>d[3].includes(page))?page:menySide(),tkDel=()=>TKDELER.find(d=>d[3].includes(tkHer()))?.[0]||'';
// Er vinduet smalere enn TKMINST, er det ikke plass til begge kolonnene. Da står sidene i den valgte delen rett under den, i den samme kolonnen.
const TKMINST=1000,tkSider=k=>{const S=TKDELER.find(d=>d[0]===k)[3];return mrAlle().filter(p=>S.includes(p[0]))};
// Øktene dine under AI, gruppert på prosjekt: de som venter eller jobber først, så de du brukte sist. Listen gjentar aldri tittelen, fanene eller tallene fra siden.
const TKPRIKK={vent:['tkpv','Needs you'],jobb:['tkpj','Working'],tur:['tkpt','Your turn'],stopp:['tkps','Stopped']};
function tkOkter(){
  const P=new Map;for(const r of[...(AINAA?.L||[])].filter(r=>!ayFast(r)&&!aiSkjult(r)).sort((a,b)=>b.e-a.e)){const w=aiW2(r.id)||'';if(!P.has(w))P.set(w,[]);P.get(w).push([r,aiKol(r)])}
  const vekt=s=>s==='vent'?2:s==='jobb'?1:0,mest=L=>Math.max(...L.map(o=>vekt(o[1])));return[...P].sort((a,b)=>mest(b[1])-mest(a[1])).slice(0,6).map(([w,L])=>[w,[...L].sort((a,b)=>vekt(b[1])-vekt(a[1])).slice(0,4)]);
}
const tkUnder=k=>k!=='ai'?'':tkOkter().map(([w,L])=>`<h6 class="el">${aiNavn(w)}</h6>${L.map(([r,s])=>`<a class="tka" href="#ai/${r.id}" data-nk="ai-${r.id}" ${sideNavn===r.id||location.hash==='#ai/'+r.id?'aria-current="page"':''} aria-label="${aiTit(r)}. ${TKPRIKK[s][1]}"><i class="tkp ${TKPRIKK[s][0]}"></i><span class="el">${aiTit(r)}</span></a>`).join('')}`).join('');
// Har delen ingenting å vise, vises ikke kolonnen. Før øktene er lest, gjelder det som var sist, så siden ikke hopper.
let tkAi=false;try{tkAi=localStorage.getItem('altmulig-aikolonne')==='1'}catch{}
function tkTom(k){if(k!=='ai')return false;if(!AINAA)return!(own&&tkAi);const har=tkOkter().length>0;if(har!==tkAi){tkAi=har;try{localStorage.setItem('altmulig-aikolonne',har?'1':'0')}catch{}}return!har}
function tegnKolonner(){
  const app=$('app'),her=tkHer(),del=tkDel();if(del)tkSist=del;const k=tkSist,smal=innerWidth<TKMINST,S=tkSider(k),v=(AINAA?.L||[]).filter(r=>aiKol(r)==='vent').length;
  const spilt=page==='spill'&&sideNavn&&menySpill().some(q=>likt(q)===likt(medNavn(sideNavn).m||sideNavn)),denne=p=>her===p&&!(p==='spill'&&spilt)?'aria-current="page"':'';
  app.toggleAttribute('data-smal',smal||tkTom(k));
  menySett($('skinne'),TKDELER.map(([d,n,i])=>`<button data-do="tkdel" data-id="${d}" data-nk="d-${d}" ${d===del?'aria-current="true"':''}>${ic(i)}<span>${n}</span>${d==='ai'&&v?`<em data-tip="${v} ${v===1?'session waits':'sessions wait'} for you">${v}</em>`:''}</button>${smal&&d===k&&S.length>1?`<div class="tkn">${S.map(([p,n])=>`<a href="#${p}" data-nk="${p}" ${her===p?'aria-current="page"':''}>${n}</a>`).join('')}</div>`:''}`).join(''));
  menySett($('delnavn'),esc(TKDELER.find(d=>d[0]===k)[1]));
  menySett($('nav'),smal||S.length<2?'':S.map(([p,n,i])=>`<div class="ml"><a href="#${p}" data-nk="${p}" ${denne(p)}>${ic(i)}<span>${n}</span></a></div>`).join(''));
  menySett($('delmer'),loaded||demo?tkUnder(k):'');
  return k;
}
function tkRydd(){$('app').removeAttribute('data-smal');for(const e of['skinne','delnavn','delmer'])menySett($(e),'')}
const TKDO={tkdel:k=>{const s=tkSider(k)[0][0];if(location.hash==='#'+s)draw();else location.hash=s}};
// Menyen kunne lukkes før 0.98.0. Valget er borte, og det som var lagret, ryddes vekk.
for(const k of['','-smal'])try{localStorage.removeItem('altmulig-skjulliste'+k)}catch{}
