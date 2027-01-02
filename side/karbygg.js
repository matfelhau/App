/* Hvordan en karakter er bygget: tallene, våpenet eller Light Cone, nivåene og relics, slik spillet selv viste dem i opptakene. Brukes av statvideo.js og gachafolk.js. Settes inn foran start.js av build.py. */
// Det som ikke er lest, vises ikke. eget regnes ut når siden tegnes, så et ikon som kom etter at tallene ble regnet ut, er med. Ikonene er spillets egne og hentes av typeikon.js. Ruten til et ikon er tom til det er hentet, og borte når kilden ikke har det.
const KABGPLASS=['Head','Hands','Body','Feet','Planar Sphere','Link Rope'],KABGTREKK=[['Basic ATK','basic_atk'],['Skill','skill'],['Ultimate','ultimate'],['Talent','talent']],KABGTALL=[['hp','HP'],['atk','ATK'],['def','DEF'],['spd','SPD'],['krit','CRIT Rate','pst2'],['kritskade','CRIT DMG','pst2']];
const kabgIkon=k=>{if(!k)return'';tkTrengs.add(k);setTimeout(tkHent);return tkProvd.get(k)===0&&!tkI[k]?'':tkIkon(k)},kabgBokst=t=>t.toLowerCase().replace(/[^a-z]/g,'');
// En ting med bilde og navn, og en liste med nivåer. Er det flere ikoner, vises det første kilden har. De to står side om side når begge er lest.
const kabgTing=(navn,hva,linje,ikon)=>({id:'vaapen',navn,rader:[],side:true,eget:()=>`<div class="kabgt">${[ikon].flat().reduce((u,k)=>u||kabgIkon(k),'')}<div><b>${esc(hva)}</b><span class="m">${linje.filter(Boolean).map(t=>t.html||esc(t)).join(', ')}</span></div></div>`});
const kabgTrekk=(navn,L)=>({id:'talenter',navn,rader:[],side:true,eget:()=>`<dl class="kabgn${L.length%2?' en':''}">${L.map(([t,n,ikon,rett])=>`<div>${kabgIkon(ikon)}<dt>${esc(t)}</dt><dd>${kabgRettKn(rett,t,nf(n))}</dd></div>`).join('')}</dl>`});
/* ---------- Hvor mye den har vokst, og tall MAYA er usikker på ---------- */
// Alle de sikre lesingene av tallene til en karakter. Den forrige er den siste fra en tidligere dag der noe var annerledes, ellers tidligere samme dag.
const KABGVOKST=['niva','hp','atk','def','spd','krit','kritskade','dmg','em','vennskap'],kabgHusk=(x,e)=>{if(e.type==='karakter'||e.type==='constellation')(x.foer||={karakter:[],constellation:[]})[e.type].push(e)};
function kabgForrige(L=[]){const S=[...L].sort((a,b)=>b.kl-a.kl),n=S.shift(),ulik=q=>KABGVOKST.some(f=>Number.isFinite(q.d[f])&&Number.isFinite(n.d[f])&&q.d[f]!==n.d[f]);return n&&(S.find(q=>key(q.kl)!==key(n.kl)&&ulik(q))||S.find(ulik))||null}
// Legger endringen og spørsmålene på de store tallene: vokst er forskjellen, og rett blir et spørsmål når et nyere tall bare ble sett én gang.
function kabgVekst(x,spill,g){
  const f=kabgForrige(x.foer?.karakter),n=x.karakter?.kl;if(f)g.kilde+=key(f.kl)===key(n)?', compared with earlier that day':', compared with '+fmt(new Date(f.kl),{day:'numeric',month:'long',...(new Date(f.kl).getFullYear()===new Date(n).getFullYear()?{}:{year:'numeric'})});
  const C=f&&(x.foer.constellation||[]).filter(c=>c.kl<=f.kl).sort((a,b)=>b.kl-a.kl)[0],US=own&&!demo?gkUs.filter(u=>u.spill===spill&&gkLik(u.k)===gkLik(x.navn)):[];
  for(const r of g.rader){const q=r.felt==='v'?C?.d.v:f?.d[r.felt];if(Number.isFinite(q)&&Number.isFinite(r.v)&&q!==r.v)r.vokst=r.v-q;
    const type=r.felt==='v'?'constellation':'karakter',u=US.find(u=>u.type===type&&u.kl>(x[type]?.kl||0)),ny=u?.d[r.felt];if(r.rett&&Number.isFinite(ny)&&ny!==r.v&&!u.svart?.includes(r.felt))r.rett={...r.rett,id:u.id,k:u.k,t:u.t,v:ny,sp:{kl:u.kl,n:u.n,tekst:alsT(ny,r.f)}}}
  return g}
// Det nyeste som er lest om hver karakter i Honkai: Star Rail, med karakterens id. Relics ligger på hver sin plass.
function kabgSr(){
  const M=new Map,id=new Map(Object.entries(svF).filter(x=>Array.isArray(x[1])&&typeof x[1][0]==='string').map(([i,x])=>[gkLik(x[0]),i]));
  for(const e of gkL){if(e.spill!=='Honkai: Star Rail'||e.type==='kamp')continue;const r=e.type==='relikk',i=id.get(gkLik(String(r?e.d.hvem:e.k)));if(!i||r&&!(KABGPLASS.includes(e.d.plass)&&Array.isArray(e.d.hoved)&&Array.isArray(e.d.del)))continue;
    const x=M.get(i)||M.set(i,{sist:0,relics:{}}).get(i),o=r?x.relics:x,k=r?e.d.plass:e.type;if(!(o[k]?.kl>e.kl))o[k]={...e.d,kl:e.kl,fra:kabgFra(e)};if(!r)kabgHusk(x,e);x.sist=Math.max(x.sist,e.kl)}
  return M;
}
let kabgApen=false;const kabgDel=()=>{kabgApen=!kabgApen;if(typeof alsM==='object')alsM.t=0;draw();document.querySelector('[data-do=kabgdel]')?.focus({preventScroll:true})};
// En egenskap på en relic: [navn, tall], der % bak navnet eller som et eget felt sier at tallet er i prosent.
const kabgEgen=([navn,v,x])=>{const p=x==='%'||/ %$/.test(navn);return[String(navn).replace(/ %$/,''),nf(v,p?1:0)+(p?'%':'')]};
const kabgSett=(S,s)=>S.length?`<p class="kabgs">${S.map(([n,a])=>`<span>${kabgIkon(`${s}|sett|${kabgBokst(n)}`)}${esc(n)} <b>${a} pieces</b></span>`).join('')}</p>`:'';
// Hovedegenskapen følger nivået helt fast, og en relic med fire stjerner gir 80 % av en med fem. Bare en med fem går til 15, så de andre er ikke med i det som gjenstår. [navn, i prosent, fra start, for hvert nivå].
const KABGHOVED=[['HP',0,112.896,39.5136],['ATK',0,56.448,19.7568],['HP',1,6.912,2.4192],['ATK',1,6.912,2.4192],['DEF',1,8.64,3.024],['SPD',0,4.032,1.4],['CRIT Rate',1,5.184,1.8144],['CRIT DMG',1,10.368,3.6288],['Outgoing Healing Boost',1,5.5296,1.9354],['Effect Hit Rate',1,6.912,2.4192],['Break Effect',1,10.368,3.6288],['Energy Regeneration Rate',1,3.1104,1.0886],['DMG Boost',1,6.2208,2.1773]];
const kabgPst=([n,,x])=>x==='%'||/ %$/.test(n),kabgFem=r=>{const n=String(r.hoved[0]).replace(/ %$/,''),p=kabgPst(r.hoved),S=KABGHOVED.find(x=>!!x[1]===p&&(x[0]===n||x[0]==='DMG Boost'&&/ DMG Boost$/.test(n)));return!!S&&Math.abs(r.hoved[1]-S[2]-S[3]*r.niva)<(p?.15:1.1)};
// Det som ikke er på det høyeste ennå. Det som ikke er lest, er ikke med, og er alt på det høyeste, er det ingen liste.
function kabgIgjen(x){
  const b=x.bygg,t=b.talenter,R=[],rad=(navn,v,maks,bilde)=>{if(Number.isInteger(v)&&v<maks)R.push([navn,v,maks,bilde])};
  rad('Level',b.karakter?.niva,80,()=>svBilde(x.id,SVRAD));if(b.vaapen?.navn)rad('Light cone',b.vaapen.niva,80,()=>kabgIkon('sr|lys|'+kabgBokst(b.vaapen.navn)));
  if(Array.isArray(t?.nivaer))t.nivaer.slice(0,4).forEach((n,i)=>rad(KABGTREKK[i][0],n,Math.max(i?10:6,t.tak?.[i]||0),()=>kabgIkon(`sr|trekk|${x.id} ${KABGTREKK[i][1]}`)));
  for(const p of KABGPLASS){const r=b.relics?.[p];if(r&&kabgFem(r))rad(p+' relic',r.niva,15,()=>kabgIkon('sr|relikk|'+kabgBokst(r.navn)))}
  return R.length?[{id:'igjen',navn:'Not maxed yet',rader:[],eget:()=>`<div class="kabgi">${R.map(([n,v,m,b])=>`<div><span>${b()}</span><span>${esc(n)}</span><u class="svm"><i style="width:${v/m*100}%"></i></u><span><b>${v}</b> of ${m}</span><span class="m">${m-v} left</span></div>`).join('')}</div>`}]:[];
}
// Alt de seks relics gir til sammen. Mangler en av dem, ville summen vært feil, og da står bare hvor mange som er lest.
const KABGSUM=['CRIT Rate %','CRIT DMG %','SPD','ATK %','HP %','DEF %','Break Effect %','Effect Hit Rate %','Energy Regeneration Rate %','Outgoing Healing Boost %'];
function kabgSum(L){
  const H=L.filter(([,r])=>r.del.length);if(H.length<KABGPLASS.length)return`<p class="kabgu tom">${H.length} of ${KABGPLASS.length} read</p>`;const M=new Map;for(const[,r]of H)for(const d of[r.hoved,...r.del]){const k=String(d[0]).replace(/ %$/,'')+(kabgPst(d)?' %':'');M.set(k,(M.get(k)||0)+d[1])}
  const plass=k=>{const i=KABGSUM.indexOf(k);return i<0?/DMG Boost/.test(k)?5.5:99:i};
  return`<dl class="kabgu">${[...M].sort(([a,x],[b,y])=>plass(a)-plass(b)||y-x).map(([k,v])=>{const[n,t]=kabgEgen([k,v]);return`<div><dt>${esc(/^(HP|ATK|DEF) %$/.test(k)?k:n)}</dt><dd>+${t}</dd></div>`}).join('')}</dl><p class="m">Set bonuses not included</p>`}
function kabgRelics(R){
  const L=KABGPLASS.filter(p=>R[p]).map(p=>[p,R[p]]);if(!L.length)return[];const sett=kabgSettene(R),del=L.some(([,r])=>r.del.length);
  return[{id:'relics',navn:'Relics',rader:[],mer:del?`<button class="lnk" data-do="kabgdel" aria-expanded="${kabgApen}">${kabgApen?'Hide':'Show'} substats</button>`:'',eget:()=>`${kabgSett(sett,'sr')}${kabgSum(L)}<div class="kabgr">${L.map(([p,r])=>{const[n,v]=kabgEgen(r.hoved);
    return`<div>${kabgIkon('sr|relikk|'+kabgBokst(r.navn))}<div><span class="m">${p} +${nf(r.niva)}</span><b>${v}</b><span>${esc(n)}</span></div>${kabgApen&&r.del.length?`<dl>${r.del.map(d=>{const[n,v]=kabgEgen(d);return`<div><dt>${esc(n)}</dt><dd>${v}</dd></div>`}).join('')}</dl>`:''}</div>`}).join('')}</div>`}];
}
// Artifacts i Genshin: settene, og det alle fem gir til sammen.
function kabgArt(a){
  if(!a)return[];const S=Array.isArray(a.sett)?a.sett.filter(Array.isArray):[],T=[['hp','Max HP'],['atk','ATK'],['def','DEF'],['em','Elemental Mastery']].filter(([f])=>a[f]>0);
  return S.length||T.length?[{id:'relics',navn:'Artifacts',rader:[],eget:()=>`${kabgSett(S,'gi')}${T.length?`<dl class="kabgn">${T.map(([f,n])=>`<div><dt>${n}</dt><dd>+${nf(a[f])}</dd></div>`).join('')}</dl>`:''}`}]:[];
}
// Settene på de seks relics, de med minst to deler, flest først: [[navn, antall]].
const kabgSettene=R=>{const S=new Map;for(const p of KABGPLASS){const r=R?.[p];if(r&&Array.isArray(r.sett))S.set(r.sett[0],(S.get(r.sett[0])||0)+1)}return[...S].filter(x=>x[1]>1).sort((a,b)=>b[1]-a[1])};
/* ---------- Hva Light Cone, våpenet og settene gjør ---------- */
// Valgt av Mathias 2.1.2027 (st-hvagjor). Teksten er spillets egen, hentes når siden vises (byggtekst: i typeikon.js) og ligger på PC-en. Uten teksten står ingenting.
const kabgTx={},kabgVentTx=new Set;
function kabgTekst(k){
  if(kabgTx[k]!==undefined)return kabgTx[k];if(!own||demo||kabgVentTx.has(k)||playing())return null;kabgVentTx.add(k);
  desk.fs.readFile('byggtekst:'+k,'utf8').then(t=>{let x=null;try{x=t?JSON.parse(t):null}catch{}kabgTx[k]=Array.isArray(x?.t)?x:null;if(!x)return;for(const e of document.querySelectorAll(`[data-kabgl="${CSS.escape(k)}"]`))e.classList.add(...kabgStj(k).split(' ').filter(Boolean));if(document.querySelector('.kabgt'))soft()},e=>{console.warn(e);setTimeout(()=>kabgVentTx.delete(k),6e4)});return null}
// Fargen bak et Light Cone følger hvor sjeldent det er, som i spillet. Rutene fylles når det er kjent, uten at noe flytter seg.
const kabgStj=k=>({5:' gull',4:' lilla'})[kabgTx[k]?.stj]||'',kabgLys=k=>{const i=kabgIkon(k);if(!i)return'';if(k.startsWith('sr|lys|'))kabgTekst(k);return i.replace('class="tkik"',`class="tkik${kabgStj(k)}" data-kabgl="${esc(k)}"`)};
// Det en karakter har på seg: Light Cone eller våpen, og hver relic eller hvert sett. Det som ikke er lest, er ikke med. null når ingenting er lest.
const kabgUt=(v,niv,ikon,D)=>v?.navn||D.length?{v:v?.navn||'',niv:v?.navn&&v.rang?`${niv} ${v.rang}`:'',lys:()=>v?.navn&&ikon?kabgLys(ikon):'',del:()=>D.map(([k,n])=>{const i=kabgIkon(k);return i&&i.replace('<span ',`<span role="img" aria-label="${esc(n)}" `)}).join('')}:null;
const kabgUtSr=b=>b?kabgUt(b.vaapen,'Superimposition',b.vaapen?.navn&&'sr|lys|'+kabgBokst(b.vaapen.navn),KABGPLASS.filter(p=>b.relics?.[p]?.navn).map(p=>['sr|relikk|'+kabgBokst(b.relics[p].navn),b.relics[p].navn])):null;
const kabgUtGk=(spill,x)=>{const g=spill==='Genshin Impact';return kabgUt(x.vaapen,'Refinement',g&&x.vaapen?.navn&&'gi|vaapenet|'+kabgBokst(x.vaapen.navn),g?(x.artifakter?.sett||[]).filter(s=>Array.isArray(s)&&s[1]>1).map(([n])=>['gi|sett|'+kabgBokst(n),n]):[])};
const kabgFet=t=>esc(t).replace(/\{([^{}]*)\}/g,'<b>$1</b>');
function kabgGjor(s,v,S){
  const sr=s==='sr',L=()=>[...(v?.navn?[[v.navn,sr?'Light Cone':'Weapon',(sr?'sr|lys|':'gi|vaapenet|')+kabgBokst(v.navn),x=>kabgFet(x.t[v.rang-1]||'')]]:[]),...S.map(([n,a])=>[n,a+' pieces',`${s}|sett|${kabgBokst(n)}`,x=>[2,4].map((d,i)=>a>=d&&x.t[i]?`<span class="kabgd"><i>${d}</i><span>${kabgFet(x.t[i])}</span></span>`:'').join('')])].map(([n,hva,k,f])=>{const x=kabgTekst(k),t=x&&f(x);return t?`<div>${kabgLys(k)}<div><h3>${esc(n)} <span class="m">${hva}</span></h3><div>${t}</div></div></div>`:''}).join('');
  return v?.navn||S.length?[{id:'gjor',navn:'What the build does',rader:[],vis:()=>!!L(),eget:()=>`<div class="kabgg">${L()}</div>`}]:[]}
// Affinitive Eidolon står for seg, aldri som E7, og bare når den er lest som tatt i bruk.
function kabgGrupper(x){
  const b=x.bygg,G=[];if(!b)return G;const k=b.karakter,v=b.vaapen,t=b.talenter,c=b.constellation?.v,T=[...(Number.isFinite(k?.niva)?[['niva','Level',k.niva,'tall']]:[]),...(Number.isInteger(c)?[['stjerner','Eidolon',c,'tall']]:[]),...(b.affinitiv?.v===1?[['affinitiv','Affinitive Eidolon','Active','tall']]:[]),...KABGTALL.filter(([f])=>Number.isFinite(k?.[f])).map(([f,n,s='tall'])=>[f,n,k[f],s])];
  if(T.length)G.push(kabgVekst({...b,navn:svFolk(x.id)},'Honkai: Star Rail',{id:'naa',navn:'Stats',stor:true,kilde:svFra(k),rader:T.map(([id,navn,v,f])=>({id,navn,v,f,felt:id==='stjerner'?'v':id,rett:id==='stjerner'?kabgRett(b.constellation,'v',v):id==='affinitiv'?null:kabgRett(k,id,v)}))}));
  G.push(...kabgIgjen(x));if(v?.navn)G.push(kabgTing('Light cone',v.navn,[kabgNiva(v,'Light cone level'),`Superimposition ${v.rang}`],'sr|lys|'+kabgBokst(v.navn)));
  if(Array.isArray(t?.nivaer))G.push(kabgTrekk('Traces',t.nivaer.slice(0,4).map((n,i)=>[KABGTREKK[i][0],n,`sr|trekk|${x.id} ${KABGTREKK[i][1]}`,kabgRett(t,'nivaer',t.nivaer,i)])));
  return[...G,...kabgGjor('sr',v,kabgSettene(b.relics)),...kabgRelics(b.relics)];
}
/* ---------- Rett et tall der det står ---------- */
// Mathias valgte A 1.1.2027: blyanten vises når du peker på et tall eller kommer til det med tastaturet. Et trykk åpner et lite felt med utsnittet fra opptaket. Det er den samme rettelsen som på kontrollsiden i Settings (lestkontrollrett:), aldri to lagre.
// fra er lesingen tallet kommer fra. Utsnittet lages av opptaket når feltet åpnes, og lagres aldri. Er opptaket borte eller et spill åpent, vises bare feltet.
const kabgFra=e=>typeof e.id==='string'&&Number.isFinite(e.t)?{id:e.id,type:e.type,k:e.k0??e.k,t:e.t}:null;
const kabgRett=(o,felt,v,i)=>own&&!demo&&o?.fra&&(Number.isFinite(v)||Array.isArray(v)&&Number.isFinite(v[i]))?{...o.fra,felt,v,...(i===undefined?{}:{i})}:null;
const kabgRettKn=(r,navn,tekst)=>r?.sp?`${tekst}<button type="button" class="svsp" data-trt="${esc(JSON.stringify(r))}" data-navn="${esc(navn)}" aria-haspopup="dialog" aria-label="${esc(navn)} may be ${esc(r.sp.tekst)} now">?</button>`:r?`<button type="button" class="trt" data-trt="${esc(JSON.stringify(r))}" data-navn="${esc(navn)}" aria-haspopup="dialog" aria-label="${esc(navn)}, ${tekst}. Correct it"><span>${tekst}</span>${ic('pencil')}</button>`:tekst;
const kabgNiva=(v,navn)=>({html:`Level ${kabgRettKn(kabgRett(v,'niva',v.niva),navn,nf(v.niva))}`});
// Knappen finnes igjen på det den gjelder, ikke på tallet, for det er nytt etterpå.
let trtR=null,trtNr=0,trtBryter=null;const trtNokkel=r=>[r.type,r.k,r.felt,r.i??'',r.sp?'?':''].join('|'),trtKnapp=()=>trtR&&[...document.querySelectorAll('[data-trt]')].find(b=>{try{return trtNokkel(JSON.parse(b.dataset.trt))===trtNokkel(trtR)}catch{return false}});
const trtTall=r=>r.i===undefined?r.v:r.v[r.i],trtLukk=fokus=>{const k=trtKnapp();trtNr++;trtR=null;trtBryter?.abort();$('trett')?.remove();k?.setAttribute('aria-expanded','false');if(fokus)k?.focus({preventScroll:true})};
function trtSted(){
  const b=$('trett'),k=trtKnapp();if(!b)return;if(!k||location.hash!==b.dataset.her)return trtLukk();const r=k.getBoundingClientRect(),B=b.offsetWidth,H=b.offsetHeight,bunn=boksBunn()-8,under=Math.max(r.bottom,k.parentNode.matches('b')&&k.parentNode.nextElementSibling?.getBoundingClientRect().bottom||0)+8;if(r.bottom<0||r.top>bunn)return trtLukk();k.setAttribute('aria-expanded','true');
  b.style.left=Math.max(8,Math.min(innerWidth-B-8,r.left+B>innerWidth-16?r.right-B:r.left))+'px';b.style.top=(under+H<=bunn?under:Math.max(8,r.top-H-8))+'px'}
async function trtApne(knapp){
  const r=JSON.parse(knapp.dataset.trt),samme=trtR&&trtNokkel(trtR)===trtNokkel(r);trtLukk();if(samme)return;trtR=r;const nr=++trtNr,b=document.createElement('form'),navn=knapp.dataset.navn,C=trtBryter=new AbortController;
  b.id='trett';b.dataset.her=location.hash;b.noValidate=true;b.setAttribute('role','dialog');b.setAttribute('aria-label',`Correct ${navn}`);b.innerHTML=`${r.type==='constellation'?'':'<div class="knsu"></div>'}<div><input class="in" autocomplete="off" inputmode="decimal" aria-label="${esc(navn)}" value="${esc(Number.isInteger(trtTall(r))?nf(trtTall(r)):trtTall(r))}"><button class="bt bk">Save</button></div>`;document.body.append(b);trtSted();
  if(r.sp){b.className='svspb';b.setAttribute('aria-label',`Is ${navn} now ${r.sp.tekst}?`);b.innerHTML=`<p>Is ${esc(navn)} now <b>${esc(r.sp.tekst)}</b>?<span class="m">${r.sp.n>1?'Not read clearly':'Read once'}, on ${fmt(new Date(r.sp.kl),{day:'numeric',month:'long'})}</span></p><div><button type="button" class="bt bk" data-trtsp="1">Yes</button><button type="button" class="bt" data-trtsp="">No</button>${OQL&&oqStedI(r.id,r.t+1)?`<button type="button" class="bt" data-do="oqfra" data-id="${esc(r.id)}|${r.t+1}">${ic('play')}Watch</button>`:''}</div>`;trtSted()}
  const i=b.querySelector('input,button');i.focus({preventScroll:true});i.select?.();addEventListener('scroll',trtSted,{capture:true,signal:C.signal});addEventListener('resize',trtSted,{signal:C.signal});addEventListener('hashchange',()=>trtLukk(),{signal:C.signal});
  const u=b.querySelector('.knsu');if(!u)return;let B=null;try{const{v,...q}=r;B=JSON.parse(await desk.fs.readFile('lesttall:'+JSON.stringify(q),'utf8'))}catch{}if(nr!==trtNr)return;
  if(!B?.b)u.remove();else u.innerHTML=`<img src="${esc(B.b)}" alt="">${Array.isArray(B.r)?`<i style="left:${B.r[0]*100-1.5}%;top:${B.r[1]*100-4}%;width:${B.r[2]*100+3}%;height:${B.r[3]*100+8}%"></i>`:''}`;trtSted()}
async function trtLagre(f){
  const r=trtR,t=f.querySelector('input').value.replace(/[\s%]/g,'').replace(/^(\d+),(\d{1,2})$/,'$1.$2').replace(/,(?=\d{3}(\D|$))/g,''),n=Number(t);if(!r)return;if(!/^\d{1,9}(\.\d{1,2})?$/.test(t))return say('Write a number.');const v=r.i===undefined?n:r.v.map((x,i)=>i===r.i?n:x);if(n===trtTall(r))return trtLukk(true);
  const kn=f.querySelector('button');kn.disabled=true;try{await desk.fs.writeFile('lestkontrollrett:',JSON.stringify({id:r.id,nr:`s|${r.type}|${r.k}|${r.t}`,felt:r.felt,v}));await svLes();const k=trtKnapp();if(trtR===r)trtLukk(true);lsNytt();
    if(k&&!blStille())k.firstElementChild.animate([{opacity:0,transform:'translateY(9px)'},{opacity:1,transform:'none'}],{duration:280,easing:'cubic-bezier(.22,.8,.24,1)'})}
  catch(e){kn.disabled=false;say(/EINVAL/.test(e.message)?'That number doesn’t fit here.':'Couldn’t save it: '+grunn(e))}}
async function trtSvar(ja){
  const r=trtR;if(!r)return;for(const b of document.querySelectorAll('#trett button'))b.disabled=true;
  try{await desk.fs.writeFile('lestsvar:',JSON.stringify({id:r.id,type:r.type,k:r.k,t:r.t,felt:r.felt,...(ja?{ja:1}:{})}));gkUs=gkUs.map(u=>u.id===r.id&&u.type===r.type&&u.t===r.t?{...u,svart:[...(u.svart||[]),r.felt]}:u);if(typeof alsM==='object')alsM.t=0;gkM=new Map;const naa=svTekst;await svLes();if(svTekst===naa)draw();if(trtR===r)trtLukk();[...document.querySelectorAll('[data-trt]')].find(b=>{const q=JSON.parse(b.dataset.trt);return q.type===r.type&&q.felt===r.felt})?.focus({preventScroll:true});lsNytt()}
  catch(e){for(const b of document.querySelectorAll('#trett button'))b.disabled=false;say('Couldn’t save it: '+grunn(e))}}
document.addEventListener('click',e=>{const s=e.target.closest?.('[data-trtsp]');if(s)return trtSvar(s.dataset.trtsp);const k=e.target.closest?.('[data-trt]');if(k){e.preventDefault();return trtApne(k)}if(trtR&&!e.target.closest?.('#trett'))trtLukk()});
document.addEventListener('submit',e=>{if(e.target.id==='trett'){e.preventDefault();trtLagre(e.target)}});
document.addEventListener('keydown',e=>{if(trtR&&e.key==='Escape'){e.preventDefault();e.stopPropagation();trtLukk(true)}},true);
