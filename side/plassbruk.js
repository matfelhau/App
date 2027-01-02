/* Settings, Data: stripen som viser hva MAYA bruker på disken (he-plass, A). Settes inn foran start.js av build.py. Størrelsene måles av program/src/plassbruk.js. */
// Måles når Settings, Data åpnes, høyst hvert femte minutt, og aldri mens et spill er foran. Det sist målte står til det nye er klart.
const PLBDEL=[['okt','Whole sessions','bl','plbokt'],['klipp','Clips','li','plbklipp'],['bilder','Pictures','gr','dir'],['skjerm','Screenshots','or','plbskjerm'],['kopier','Copies','gra','idel'],['resten','The rest','hplsv','dir']];
const plbOk=o=>!!o&&typeof o==='object'&&!!o.D&&typeof o.D==='object'&&Number.isFinite(o.t)&&PLBDEL.every(([k])=>Number.isFinite(o.D[k]?.b)&&o.D[k].b>=0);
let PLB=null,plbGaar=false,plbFeil=false,plbSist=0;try{const o=JSON.parse(localStorage.getItem('altmulig-plass')||'null');if(plbOk(o))PLB=o}catch{}
const plbSynes=()=>page==='innstillinger'&&valgtDel()==='Data'&&!idSokt();
async function plbLes(){
  if(!own||demo||!loaded||plbGaar||playing()||roBorte()||Math.abs(Date.now()-plbSist)<3e5)return;plbGaar=true;plbSist=Date.now();
  try{const o={t:Date.now(),D:JSON.parse(await desk.fs.readFile('plassbruk:','utf8')).deler};if(!plbOk(o))throw Error('EINVAL');PLB=o;plbFeil=false;try{localStorage.setItem('altmulig-plass',JSON.stringify(o))}catch{}}
  // Et spill som åpnes underveis, stopper målingen. Da prøves det igjen når siden vises og spillet ikke er foran.
  catch(e){if(/SPILL/.test(e.message))plbSist=0;else plbFeil=true}finally{plbGaar=false}if(plbSynes())soft();
}
// Ledig plass på disken opptakene ligger på.
const plbLedig=()=>{const d=(oqPaa()&&oq().disk||her()||'').toUpperCase(),x=(info?.disks||[]).find(x=>String(x[0]).toUpperCase()===d);return x?`${nf(x[1])} GB free on ${d}`:''};
function plbDel(){
  if(!own||demo||idSokt())return'';if(plbSynes())setTimeout(plbLes);
  if(!PLB)return plbFeil?`<section class="hplb" data-alltid><p class="m">MAYA couldn’t read how much space it uses</p></section>`:`<section class="hplb hplt" data-alltid aria-hidden="true"></section>`;
  const D=PLB.D,S=PLBDEL.filter(([k])=>D[k].b>=5e5||D[k].feil),sum=add(PLBDEL.map(([k])=>D[k].b)),uten=S.filter(([k])=>D[k].feil),l=plbLedig();
  return`<section class="hplb" data-alltid aria-label="Space MAYA uses"><header><b>${oqGB(sum)}</b><span class="m">used by MAYA${uten.length?`, not counting all of ${ogListe(uten.map(x=>x[1]))}`:''}</span>${l?`<span class="m hpll">${esc(l)}</span>`:''}</header><div class="hpls" aria-hidden="true">${S.filter(([k])=>D[k].b>0).map(([k,,f])=>`<i class="${f}" style="flex-grow:${Math.max(1,Math.round(D[k].b/sum*1e4))}"></i>`).join('')}</div><div class="hplk">${S.map(([k,n,f,d])=>`<button data-do="${d}"${d==='idel'?' data-id="Bring back a copy"':''} data-nk="plb${k}"><i class="${f}"></i><b>${n}</b><span class="m">${D[k].feil?D[k].b>=5e5?`Over ${oqGB(D[k].b)}. Some of it can’t be read`:'Can’t be read right now':oqGB(D[k].b)}</span></button>`).join('')}</div></section>`;
}
const PLBDO={plbokt:()=>clGaa('okt',''),plbklipp:()=>clGaa('klipp',''),plbskjerm:()=>clGaa('bilde','')};
