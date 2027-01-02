/* Version history: alle utgavene av MAYA, med dag, klokke, hva som er nytt og hva som er rettet. Listen er nyheter/logg.json, og kommer inn som VLOGG fra build.py. Settes inn foran start.js. */
// vlVis er '', 'n' (nytt) eller 'r' (rettet).
let vlVis='',vlSok='',vlAlle=false;
const VLFORST=15,vlTekst=t=>{const[a,...b]=t.split(/:\s+/);return b.length&&a.length<28?`<b>${esc(a)}:</b> ${esc(b.join(': '))}`:esc(t)};
function vlTreff(){
  const q=vlSok.trim().toLowerCase(),med=t=>!q||t.toLowerCase().includes(q);
  return VLOGG.map(x=>{const hel=q&&(x.v.startsWith(q.replace(/^maya\s*/,''))||x.med?.includes(q)),L=k=>vlVis&&vlVis!==k?[]:(x[k]||[]).filter(t=>hel||med(t));return{...x,n:L('n'),r:L('r')}}).filter(x=>x.n.length||x.r.length);
}
const vlDel=(L,t,c,i)=>L.length?`<h4 class="${c}">${ic(i)}${t}</h4><ul>${L.map(x=>{const k=vfKnapp(x);return`<li>${k?`<span><span>${vlTekst(x)}</span></span>${k}`:vlTekst(x)}</li>`}).join('')}</ul>`:'';
function vlListe(){
  const T=vlTreff(),V=vlAlle||vlSok.trim()?T:T.slice(0,VLFORST);let dag='';
  if(!T.length)return`<section>${empty(`No version has “${esc(vlSok.trim())}” in it.`)}</section>`;
  return V.map(x=>{const d=key(x.d),ny=d!==dag;dag=d;
    return`${ny?`<h2 class="vld">${fmt(x.d,{weekday:'long',day:'numeric',month:'long',year:'numeric'})}</h2>`:''}<section class="vlr" data-v="${x.v}"><div><b>${x.v}</b><span class="m">${klok(x.d)}</span>${own?.version===x.v?tag('You have this','gr'):''}${x.med?`<span class="m">With ${x.med.join(' and ')}</span>`:''}</div><div>${vlDel(x.n,'New','vln','sparkles')}${vlDel(x.r,'Fixed','vlf','check')}</div></section>`}).join('')+(T.length>V.length?`<section class="vlm"><button class="bt" data-do="vlalle">Show all ${T.length} versions</button></section>`:'');
}
function versjonside(){
  const F=VLOGG.at(-1),her=own&&VLOGG.some(x=>x.v===own.version);
  return['Version history',`${fl(VLOGG.length,'version')} since ${fmt(F.d,{day:'numeric',month:'long',year:'numeric'})}${her?`. You have ${own.version}`:''}`,`<label class="sfl">${ic('search')}<input class="in" id="vlsok" type="search" placeholder="Find a change" aria-label="Find a change" value="${esc(vlSok)}"></label><div class="ss" role="group" aria-label="Show">${[['','All'],['n','New'],['r','Fixed']].map(([k,n])=>`<button data-do="vlvis" data-id="${k}" aria-pressed="${vlVis===k}">${n}</button>`).join('')}</div>`,`<div class="vlg">${vlListe()}</div>`];
}
document.addEventListener('input',e=>{if(e.target.id!=='vlsok')return;vlSok=e.target.value;const g=document.querySelector('.vlg');if(g)g.innerHTML=vlListe()});
addEventListener('hashchange',()=>{if(location.hash.slice(1)!=='versjoner'){vlVis='';vlSok='';vlAlle=false}});
const VLDO={vlvis:k=>{vlVis=k;draw()},vlalle:()=>{vlAlle=true;draw()},vlapne:()=>{$('dlg').close();location.hash='versjoner'}};
