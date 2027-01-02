/* Etter en oppdatering: det du har sagt ja til, med bilde og et trykk rett til stedet. Resten av nyhetene står under. Settes inn foran versjoner.js av build.py. */
// Navnene og bildene ligger i det private lageret (dine-ja/, leses av minide.js i programmet), for bildene har spillbilder i seg. I utgaven står bare id-en til forslaget på linjen i nyhetene («id» i nyheter/logg.json).
// Finnes ingen av dem, er listen ikke å få tak i, eller har utgaven ingen av dine ja, er vinduet som det alltid har vært.
const DJKEY='dineja',DJBI=new Map();
// Alt i MAYA er på engelsk, så et sted som er skrevet på norsk i listen, vises ikke.
const djRens=L=>(Array.isArray(L)?L:[]).filter(x=>loggObj(x)&&['id','n','side','til','v'].every(k=>typeof x[k]==='string')&&x.id&&x.n).map(x=>/[æøå]|\b(og|et|en|vinduet|siden|bjella|menyen|talekommandoer)\b/i.test(x.side)?{...x,side:''}:x);
// Bare det denne utgaven har med: linjen i nyhetene har id-en, eller listen sier at det kom ut akkurat her.
const djLinjer=()=>VLOGG.find(x=>x.v===own?.version)?.i||{};
const djIder=s=>String(s).split(',').map(x=>x.trim());
function djMed(L){const I=Object.values(djLinjer()).flatMap(djIder),P=new Map(L.map(x=>[x.id,x]));return[...new Set([...I,...L.filter(x=>x.ute&&x.v===own.version).map(x=>x.id)])].map(i=>P.get(i)).filter(x=>x)}
// Stedet på linjen er det sikreste. Ellers stedet i listen. Et opptak eller et spill i skissen er oppdiktet, så da åpnes siden det ligger på.
function djSted(x){
  const I=djLinjer(),t=Object.keys(I).find(t=>djIder(I[t]).includes(x.id)),s=t&&vfSted(t);const linje=s&&vfFinnes(vfDel(s))?s:'';
  // Står flere forslag på samme linje, er stedet til hvert forslag mer nøyaktig enn linjen.
  if(linje&&(djIder(I[t]).length<2||!x.til||x.til==='hjem'||!vfFinnes(vfDel(x.til))))return linje;
  if(!x.til||x.til==='hjem')return/^(search|ask maya|voice)/i.test(x.side)?'søk':/^settings\b/i.test(x.side)?'innstillinger':'';const d=vfDel(x.til);if(d.p==='klippvis')return'clips';if(d.p==='okt')return'okter';
  if(d.p==='spill'&&d.u){let n='';try{n=decodeURIComponent(x.til.slice(6))}catch{}return bibliotek().some(s=>s.n===n)?'spill/'+encodeURIComponent(n):'spill'}
  return vfFinnes(d)?x.til:vfFinnes({p:d.p})?d.p:'';
}
const djKort=x=>{const s=djSted(x),b=DJBI.get(x.id);return`<li><div class="djbi" data-djb="${esc(x.id)}">${b?`<img alt="" src="${b}">`:x.b&&b!==''?'':ic('star')}</div><div class="djt"><p><b>${esc(x.n)}</b><span>${esc(x.side)}</span></p>${s?`<button class="bt" data-do="djgaa" data-id="${esc(s)}" aria-label="Show me: ${esc(x.n)}">Show me</button>`:''}</div></li>`};
const djAlle='<button class="bt" data-do="vlapne">All versions</button>',djTittel=()=>`New in ${esc(own.version)}`;
function djTegn(L){
  const M=djMed(L);if(!M.length)return box(djTittel(),nyheter(own.news)+`<p class="vlk">${djAlle}</p>`);
  const I=djLinjer(),K=new Set(M.map(x=>x.id)),R=own.news.filter(t=>!(has(I,t)&&djIder(I[t]).some(i=>K.has(i))));
  box(djTittel(),`<div class="djv"><h3>You said yes to ${M.length===1?'this':'these'}${M.length>1?` <span>${M.length}</span>`:''}</h3><ul class="djg">${M.map(djKort).join('')}</ul>${R.length?'<h3>Also new</h3>':''}<div class="djr">${R.length?`<ul>${R.map(t=>`<li><p>${esc(t)}</p>${vfKnapp(t)}</li>`).join('')}</ul>`:'<i></i>'}${djAlle}</div></div>`);
  djBilder(M.filter(x=>x.b&&!DJBI.has(x.id)).map(x=>x.id));
}
// Bildene leses ett og ett fra PC-en. Plassen er like stor før bildet er her, og når det ikke finnes.
async function djBilder(I){for(const i of I){
  if(!$('dlg').open||!document.querySelector('.djv'))return;let u='';try{const s=await desk.fs.readFile('dinejabilde:'+i);if(/^data:image\/webp;base64,[\w+/=]+$/.test(s))u=s;DJBI.set(i,u)}catch{}
  const e=document.querySelector(`[data-djb="${CSS.escape(i)}"]`);if(e)e.innerHTML=u?`<img alt="" src="${u}">`:ic('star')}}
// Listen ligger på PC-en og er her på noen tusendels sekunder. Svarer den ikke, brukes den som ble lest sist.
async function djVis(){
  let L=null;try{const o=JSON.parse(await Promise.race([desk.fs.readFile('dineja:'),new Promise(f=>setTimeout(f,600,'{}'))]));if(o.st==='ok'){L=djRens(o.L);sistGjem(DJKEY,djMed(L))}else if(o.st==='uten')L=[]}catch{}
  djTegn(L||djRens(sistTa(DJKEY)));
}
const DJDO={news:djVis,djgaa:s=>{
  if(s==='søk'){$('dlg').close();return $('q').focus()}
  if(!/^spill\/./.test(s))return VFDO.visfram(s);$('dlg').close();gaaTil(s)();
}};
