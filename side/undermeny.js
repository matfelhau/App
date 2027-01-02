/* Undersidene i sidemenyen (Mathias valgte B, «med piler», 28.12.2026). Et trykk på navnet åpner siden og folder ut undersidene. Pilen folder ut og inn uten å bytte side. Settes inn foran start.js av build.py. */
// Vinduer på 600 til 1000 piksler, og de andre menyene (Tiles, Icons og On top), har fortsatt faner øverst på siden.
const undMeny=()=>{const F=menyForm();return F==='mob'||F==='liste'&&innerWidth>=TKMINST};
// L er [[id, navn, antall nye, teller nå]], og et trykk kaller DO[gjor] med id-en, akkurat som en fane. forst er det navnet på siden åpner. Er forst en ren oversikt (over), er siden selv oversikten, og den har ingen egen linje.
// naa er undersiden du er på, eller null når det er siden selv.
const UNDER={
  spill:{gjor:'sfane',L:()=>[['bib','Library'],['ko','Up next'],['tid','Time and stats']],forst:()=>BIB.length?'bib':'tid',naa:()=>page==='hylle'?'bib':page!=='spill'?null:!sideNavn?spillFane():undSpill()?null:komHer()?'ko':'bib'},
  okter:{gjor:'oktvis2',L:()=>[['','Weeks'],['mnd','Month'],['aar','Year'],['lengst','Longest'],['vaner','Habits'],['alle','All']],forst:()=>'',naa:()=>page==='okter'?oktV:null},
  samlekort:{gjor:'kortside',over:'samlekort',L:()=>[['samlekort','Cards'],['progkort','Programs'],['artkort','Artists'],['jakten','Frames'],['milepaeler','Milestones'],['veien','Road'],['albumet','Album'],['snart','Coming up']],naa:()=>page==='ferdig'?null:page},
  challenges:{gjor:'fane',over:'alt',L:()=>{const T=utfTeller(),R=utfRekke();return['alt',...R,...(page==='challenges'&&fane!=='alt'&&!R.includes(fane)?[fane]:[])].map(k=>[k,UTFNAVN[k],0,T.has(k)])},naa:()=>fane},
  'pc-tid':{gjor:'pcfane',over:'pcover',L:()=>Object.entries(PCFANER),naa:()=>pcProg()?null:pcFane},
  musikk:{gjor:'msfane',over:'muover',L:()=>msSider().map(k=>[k,MUFANER[k]]),naa:()=>lstSide()?'mulister':muDyp()?muSti(location.hash).findLast(x=>x[2])?.[2]||null:muFane},
  ai:{gjor:'aifane',L:()=>AIMENY.map(k=>[k,AIFANER[k][0]]),forst:()=>'ainaa',naa:()=>{const w=aprPaaW();return w!==null&&menyForm()==='liste'&&aprIMeny(w)?null:aiHer()||beT()?'ainaa':aiFane==='aiaar'?'aitid':AIMENY.includes(aiFane)?aiFane:'aipro'}},
  to:{gjor:'cmvis',L:()=>CMSIDER,forst:()=>'spill',naa:()=>cmVis},
  prest:{gjor:'pqfane',L:()=>PQV,forst:()=>'siste',naa:()=>pqVis},
  stats:{gjor:'alsfane',navn:'Stats',over:'',L:()=>[['','All'],...alsSider().map(k=>[k,ALSNAVN[k]])],naa:()=>alsHer().o}
};
// Spillet ditt står under listen, og da er det den linjen som er merket.
const undSpill=()=>{const n=likt(medNavn(sideNavn).m||sideNavn);return menySpill().some(q=>likt(q)===n)};
const undListe=p=>{const U=UNDER[p];return U?U.L().filter(x=>U.over===undefined||x[0]!==U.over):[]};
// Undersiden du er på, blant dem som har en linje i menyen. null betyr siden selv.
function undNaa(p){const U=UNDER[p];if(!U||tkHer()!==p)return null;const k=U.naa();return k===null||!undListe(p).some(x=>x[0]===k)?null:k}
// Undersidene i søket. De på Games, Cards og Arcade står i SOKSIDER fra før, med egne ikoner.
const undSok=()=>['okter','pc-tid','musikk','ai','stats','to',...(pqKan()?['prest']:[])].flatMap(p=>{const s=PAGES.find(x=>x[0]===p),n=UNDER[p].navn||s?.[1]||TKEKSTRA.find(x=>x[0]===p)?.[1]||'';return(p==='ai'?Object.entries(AIFANER).map(([k,[t]])=>[k,t]):undListe(p)).filter(x=>p!=='to'||x[0]!=='spill').map(([k,t])=>[t,s?.[2]||'chart-column',n,()=>DO[UNDER[p].gjor](k)])});
/* ---------- Hva som er foldet ut ---------- */
// Kommer du til en del, som Play, er bare siden du er på foldet ut. Det du folder ut selv, står åpent så lenge du er i delen.
let undApne=new Set,undSist='',undDel='',undVent=0,undHold=false;try{localStorage.removeItem('altmulig-undermeny')}catch{} // før 0.175.0 ble det husket, og da sto Sessions åpen når du åpnet Play
function undSett(p,paa){paa?undApne.add(p):undApne.delete(p)}
// Husk siste underside også når fanene står øverst. Bare sidemenyen skal foldes ut.
function undKom(her){
  const k=undPaa(her);if(k!==null)undHusk.set(her,k);
  if(!undMeny())return;
  const del=tkDel()||undDel,ny=her!==undSist||del!==undDel;const samme=del===undDel&&undSist;if(del!==undDel)undApne.clear();undDel=del;undSist=her;if(ny&&has(UNDER,her)){if(samme&&!undApne.has(her))undGli();undSett(her,true)}
}
// Bevegelsen spilles bare av når du trykker, aldri når menyen tegnes på nytt.
function undGli(){const n=$('nav');n.dataset.gli='';clearTimeout(undVent);undVent=setTimeout(()=>{delete n.dataset.gli;undSyn()},300)}
let undSted='';
// Ruller bare når du har kommet til en ny linje, så menyen aldri flytter seg mens du leser i den.
function undSyn(){
  if(glTegner||'gli'in $('nav').dataset)return;const s=$('srull'),a=s.querySelector('[aria-current=page]'),n=a?a.dataset.nk||'':'';if(n===undSted)return;undSted=n;if(!a||!s.clientHeight||s.scrollHeight<=s.clientHeight)return;
  const r=a.getBoundingClientRect(),o=s.getBoundingClientRect();if(r.top<o.top+8)s.scrollTop+=r.top-o.top-8;else if(r.bottom>o.bottom-8)s.scrollTop+=r.bottom-o.bottom+8;
}
/* ---------- Linjene ---------- */
const undMerke=([,,a,t])=>t?'<i class="ufp" role="img" aria-label="Counting now"></i>':a?`<em class="sbant" aria-label="${nf(a)} new">${nf(a)}</em>`:'';
const undKnapp=(p,x,ikon='',naa=undNaa(p))=>`<button data-do="${UNDER[p].gjor}" data-id="${x[0]}" data-nk="${p}/${x[0]}" ${naa===x[0]?'aria-current="page"':''}>${ikon}<span>${x[1]}</span>${undMerke(x)}</button>`;
// En side: navnet, pilen når den har undersider, og undersidene under. Er den foldet inn, er det navnet som er merket.
function undRad([p,n,i],{tall='',merk=true}={}){
  const L=undListe(p),ut=L.length&&undApne.has(p),her=merk&&tkHer()===p,barn=her&&ut&&undNaa(p)!==null;
  return`<div class="ml${L.length?' undp':''}"><a href="#${p}" data-nk="${p}" ${her&&!barn?'aria-current="page"':''} ${barn?'class="undher"':''}>${ic(i)}<span>${n}</span>${tall?`<small>${tall}</small>`:''}${gkfMerke(p)}</a>${L.length?`<button class="undpil" data-do="undpil" data-id="${p}" data-nk="pil-${p}" aria-expanded="${!!ut}" aria-label="Pages in ${n}">${ic('chevron-right')}</button><div class="undl${ut?' undut':''}"><div role="group" aria-label="${n}">${L.map(x=>undKnapp(p,x)).join('')}</div></div>`:''}</div>`;
}
// AI og Music er alene i sin del, så der står undersidene rett i kolonnen, med ikoner. Oversikten er den første av dem.
const UNDIKON={ai:k=>AIFANER[k][1],musikk:k=>({muover:'layout-dashboard',muart:'mic-vocal',mualb:'layers',musang:'music',musjang:'tag',muhist:'history',mulister:'list'})[k]};
const undAlene=p=>has(UNDIKON,p)?UNDER[p].L().map(x=>`<div class="ml unda">${undKnapp(p,x,ic(UNDIKON[p](x[0])),tkHer()===p?UNDER[p].naa():null)}</div>`).join('')+(p==='musikk'?lmyRader():''):'';
/* ---------- Sidehodet ---------- */
// Fanene øverst faller bort når undersidene står i menyen. Hjelpeknappen i Arcade blir stående sammen med de andre knappene.
const UNDGJOR=new Set(Object.values(UNDER).map(u=>u.gjor));
function undHode(h,c){
  for(const f of[...c.querySelectorAll(':scope>.fnr'),...$('view').querySelectorAll(':scope>:is(.fnr,.ufr)')]){if(!UNDGJOR.has(f.querySelector('button')?.dataset.do))continue;const q=f.querySelector('button.ufq');if(q)c.append(q);f.remove()}
}
// Undersiden som er åpen, eller null når du er lenger inne, som i et spill eller et prosjekt.
// «Sessions / Habits»: siden foran, og undersiden som navn. Er du på siden selv, eller lenger inne, er navnet som før.
function undPaa(p){return!has(UNDER,p)||tkHer()!==p||page!==p&&p!=='samlekort'||page==='spill'&&sideNavn||page==='ai'&&(aiHer()||beT()||aiFane==='aipro'&&aiValgt||!AIMENY.includes(aiFane))||page==='musikk'&&muDyp()||page==='stats'&&alsHer().v||page==='milepaeler'&&location.hash.includes('/')?null:undNaa(p)??(UNDER[p].over!==undefined&&UNDER[p].naa()===UNDER[p].over?UNDER[p].over:null)}
function undTittel(){const p=tkHer(),k=undMeny()?undPaa(p):null;return k===null||k===UNDER[p].over?null:[undListe(p).find(x=>x[0]===k)[1],UNDER[p].navn||mrAlle().find(x=>x[0]===p)[1],p]}
/* ---------- Trykk ---------- */
// Har siden en egen oversikt, åpner navnet den. Ellers åpner det undersiden du sist var på.
const undHusk=new Map,undGaa=p=>{const U=UNDER[p],k=undHusk.get(p);undSett(p,true);DO[U.gjor](U.over??(undListe(p).some(x=>x[0]===k)?k:U.forst()))};
const undFold=p=>{undGli();undSett(p,!undApne.has(p));tegnMeny()};
const UNDDO={
  undpil:undFold,
  undopp:p=>DO[UNDER[p].gjor](UNDER[p].over)
};
document.addEventListener('click',e=>{
  if(!undMeny()||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;const a=e.target.closest?.('#nav a[data-nk]'),p=a?.dataset.nk;
  if(!a){if(mobApen&&e.target.closest?.('#nav [data-nk*="/"]'))mobLukk();return}
  if(!has(UNDER,p))return;const L=undListe(p);if(!L.length&&UNDER[p].over===undefined)return;
  e.preventDefault();e.stopPropagation();
  // Er du alt på siden navnet åpner, folder det gruppen inn og ut. Uten egen side gjelder det på alle undersidene, og siden blir stående.
  const paa=undPaa(p);if(L.length&&paa!==null&&(UNDER[p].over===undefined||paa===UNDER[p].over))return undFold(p);
  if(L.length&&!undApne.has(p)){undGli();undSett(p,true);tegnMeny()}
  // I et smalt vindu blir menyen stående, så du kan velge en av undersidene.
  const fra=location.hash;undGaa(p);if(mobApen){if(!L.length)mobLukk();else if(location.hash!==fra)undHold=true}
},true);
