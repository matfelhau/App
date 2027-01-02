/* PC time, Most used: kolonnene du velger, sortering, forslag til type på nye programmer, og eget navn. Settes inn foran start.js av build.py. */
// Program, tid og Type står fast. Mellom dem er én kolonne som kan byttes, og plusset gir én til. Valget huskes på PC-en.
const PCKOL={dag:'Day by day',brukt:'Days used',andel:'Share',apnet:'Opened',endring:'Change',sist:'Last used',gang:'Each time',alt:'All time'};
// Endringen sier hva den måles mot. En uke som er i gang, måles mot forrige uke.
const pcKolNavn=k=>k==='endring'&&pcDagK()>=0?'vs week before':k!=='endring'||!skift()?PCKOL[k]:len()===7&&!iFjor()&&!pB()?'vs last week':`vs ${førT(1)}`;
let pcKol=['dag'],pcSort={k:'tid',ned:true};
try{const L=JSON.parse(localStorage.getItem('altmulig-pckol')||'[]');if(Array.isArray(L)){const R=[...new Set(L.filter(k=>Object.hasOwn(PCKOL,k)))].slice(0,2);if(R.length)pcKol=R}}catch{}
let pcGrp=false;try{pcGrp=localStorage.getItem('altmulig-pcgrp')==='1'}catch{} // listen delt etter type
const pcKolSett=L=>{pcKol=L;if(!['navn','tid','type',...L].includes(pcSort.k))pcSort={k:'tid',ned:true};try{localStorage.setItem('altmulig-pckol',JSON.stringify(L))}catch{}draw()};
// Kolonnen Change sier det samme som More og Less than before, så de to listene er borte så lenge den vises.
/* ---------- Tallene ---------- */
// Alt en rad kan vise, regnet én gang per tegning. Åpnet og «var åpent» finnes bare fra dagen MAYA begynte å telle dem.
// Har du trykket på en dag i grafen, gjelder listen bare den dagen, som ringen. Days used og Day by day viser fortsatt hele perioden.
function pcTall(){
  const dg=pcDagK(),e=dg<0?pB():dg,a=dg<0?e+len()-1:dg,pe=dg<0?e:pB(),pa=dg<0?a:pe+len()-1,sk=dg<0?skift():age()>=dg+7?7:0,pf=key(dayAt(pa)),pt=key(dayAt(pe)),K=new Set([...pcKol,pcSort.k]),A=group(a,e,'','a'),W=sk?group(a+sk,e+sk,'','a'):new Map,tot=add([...A.values()]),T=new Map([...A].map(([n,m])=>[n,{n,m,w:W.get(n)||0,d:0,o:0,t:{},v:0,alt:0,sist:''}])),f=dayAt(a),t=dayAt(e),fra=key(f),til=key(t),idag=key(Date.now());let harO=false;
  if(K.has('gang')){const G=pvGanger();for(const[n,x]of T)if(G[n])[x.g,x.gm]=G[n]}
  if(['brukt','andel','apnet','sist','alt'].some(k=>K.has(k)))for(const k in store.days){if(k>idag)continue;const d=store.days[k],inn=k>=fra&&k<=til;for(const n in d.a){const x=T.get(n);if(!x||!(d.a[n]>=1))continue;x.alt+=d.a[n];if(k>x.sist)x.sist=k;if(k>=pf&&k<=pt)x.d++}
    if(!inn)continue;if(d.o)harO=true;for(const n in d.o||{}){const x=T.get(n);if(x)for(const h in d.o[n]){x.o+=d.o[n][h];if(h!=='s')x.t[h]=(x.t[h]||0)+d.o[n][h]}}for(const n in d.v||{}){const x=T.get(n);if(x)x.v+=d.v[n]}}
  const plass=M=>new Map(rank(M).map(([n],i)=>[n,i]));return{T,tot,sk,dg,pe,pa,harO,NA:plass(A),FØ:plass(W),e,a,gtopp:Math.max(1,...[...T.values()].map(x=>x.g?x.gm/x.g:0)),topp:Math.max(1,...[...T.values()].map(x=>Math.max(x.m,x.v)))};
}
const pcVerdi={navn:x=>vis(x.n).toLowerCase(),tid:x=>x.m,type:x=>visT(catOf(x.n)).toLowerCase(),dag:x=>x.m,brukt:x=>x.d,andel:x=>x.m,apnet:x=>x.o,endring:x=>x.m-x.w,sist:x=>x.sist,gang:x=>x.g?x.gm/x.g:0,alt:x=>x.alt};
const pcSortert=L=>{const v=pcVerdi[pcSort.k],s=pcSort.ned?-1:1;return[...L].sort((a,b)=>{const x=v(a),y=v(b);return x<y?-s:x>y?s:b.m-a.m})};
function pcRute(k,x,S){
  if(k==='dag')return progStrek(x.n);
  if(k==='brukt'){const N=S.pa-S.pe+1;return N>7?`${x.d} of ${N} days`:`<span class="dbr" role="img" aria-label="${x.d} of ${fl(N,'day')}">${Array.from({length:N},(_,i)=>{const q=S.pa-i,m=mins(q,'a:'+x.n);return`<i class="${m>=1?hueC(catOf(x.n)):'av'}" title="${esc(near(q))}, ${m>=1?dur(m):'not used'}"></i>`}).join('')}</span>`}
  if(k==='andel'){const p=S.tot?x.m/S.tot*100:0;return`<span class="and ${hueC(catOf(x.n))}" title="${esc(`${dur(x.m)} used${x.v>x.m?`, open for ${dur(x.v)}`:''}`)}"><u><i style="width:${Math.max(x.m,x.v)/S.topp*100}%"></i><b style="width:${x.m/S.topp*100}%"></b></u><em>${p&&p<1?'<1':Math.round(p)}%</em></span>`}
  if(k==='apnet'){const h=Object.entries(x.t).sort((a,b)=>b[1]-a[1])[0];return x.o?`${fl(x.o,'time')}${h&&x.o>2?`<span class="m">, most at ${p2(+h[0])}</span>`:''}`:'<span class="m">–</span>'}
  if(k==='endring')return!S.sk?'<span class="m">–</span>':S.dg<0&&x.w<1&&x.m>=1?'<span class="d up">New</span>':tidDelta(x.m,x.w);
  if(k==='gang')return x.g?`<span class="and ${hueC(catOf(x.n))}"><em>${dur(x.gm/x.g)}</em><u><b style="width:${x.gm/x.g/S.gtopp*100}%"></b></u></span>`:'<span class="m">–</span>';
  if(k==='sist')return x.sist?near(-until(x.sist)):'–';return dur(x.alt);
}
// Pila foran navnet: gått opp eller ned minst to plasser siden perioden før.
const pcPil=(n,S)=>{if(!S.sk||S.dg>=0||!S.FØ.has(n))return'';const d=S.FØ.get(n)-S.NA.get(n);return Math.abs(d)<2?'':`<i class="pcp ${d>0?'opp':''}" title="${d>0?'Up':'Down'} ${fl(Math.abs(d),'place')}" aria-label="${d>0?'Up':'Down'} ${fl(Math.abs(d),'place')}">${ic('chevron-down')}</i>`};
/* ---------- Listen ---------- */
// Delt etter type: typen med mest tid øverst, og sorteringen gjelder inne i hver. Er listen lang, vises de fire første i hver til du trykker Show all.
function pcGrupper(F,n,rad,alle,tot){
  const G=new Map;for(const x of F){const c=catOf(x.n);(G.get(c)||G.set(c,[]).get(c)).push(x)}
  return[...G].map(([c,L])=>({c,L,m:add(L.map(x=>x.m))})).sort((a,b)=>b.m-a.m).map(({c,L,m})=>{const V=alle?L:L.slice(0,4),r=L.length-V.length;return`<tr class="pcgh"><th scope="rowgroup"><span class="${hueC(c)}"><i></i><b>${esc(visT(c))}</b><span class="m">${fl(L.length,'program')}${r?`, ${V.length} shown`:''}</span></span></th><td>${pcEnhet(m,tot)}</td>${'<td></td>'.repeat(n-2)}</tr>${V.map(rad).join('')}`}).join('');
}
const pcHode=(k,t,i=-1)=>`<th aria-sort="${pcSort.k===k?pcSort.ned?'descending':'ascending':'none'}"><span class="pch"><button data-do="pcsort" data-id="${k}">${t}${pcSort.k===k?ic(pcSort.ned?'arrow-down':'arrow-up'):''}</button>${i<0?'':`<button class="pckn" data-do="pckol" data-id="${i}" aria-haspopup="menu" aria-label="Change what this column shows" title="Change what this column shows">${ic('chevron-down')}</button>`}${i===pcKol.length-1&&i===0?`<button class="pckn" data-do="pckolny" aria-haspopup="menu" aria-label="Add a column" title="Add a column">${ic('plus')}</button>`:''}</span></th>`;
function progListe(){
  const S=pcTall(),L=pcSortert(S.T.values()),q=pq.trim().toLowerCase(),F=q?L.filter(({n})=>vis(n).toLowerCase().includes(q)||n.toLowerCase().includes(q)||visT(catOf(n)).toLowerCase()===q):L,V=q||all?F:F.slice(0,12),n=4+pcKol.length-1,NY=new Map(pcNye().map(x=>[x.n,x.c])),like=new Map;for(const n in store.apps){const v=vis(n).toLowerCase();like.set(v,(like.get(v)||0)+1)}
  const rad=x=>{const c=NY.get(x.n);return`<tr draggable="${pcSkriv?.n!==x.n}" data-prog="${esc(x.n)}"><td>${pcSkriv?.n===x.n?pcFelt(x.n):`<span class="pcn"><button class="n" data-do="progapne" data-id="${esc(x.n)}" title="${esc(vis(x.n))}">${ico(x.n)}<b class="el">${esc(vis(x.n))}${store.apps[x.n]?.navn&&!skjultSpill(x.n)&&like.get(vis(x.n).toLowerCase())>1?` <span class="m">${esc(visEkte(x.n))}</span>`:''}</b></button>${pcPil(x.n,S)}${catOf(x.n)==='Spill'?'':`<button class="pckn pen" data-do="pcrett" data-id="${esc(x.n)}" aria-label="Rename ${esc(vis(x.n))}" title="Rename">${ic('pencil')}</button>`}</span>`}</td><td>${pcEnhet(x.m,S.tot)}</td>${pcKol.map(k=>`<td>${pcRute(k,x,S)}</td>`).join('')}<td><span class="pct">${c?`<button class="pcfo ${hueC(c)}" data-do="typeja" data-id="${esc(x.n)}" title="Move it to ${esc(visT(c))}">${ic('check')}${esc(visT(c))}?</button>`:''}${typ(x.n)}</span></td></tr>`};
  return`<div class="scroll"><table data-grp="${pcGrp}"><thead><tr>${pcHode('navn','Program')}${pcHode('tid',esc(pcNaar()))}${pcKol.map((k,i)=>pcHode(k,pcKolNavn(k),i)).join('')}${pcHode('type','Type')}</tr></thead><tbody>${(pcGrp?pcGrupper(F,n,rad,q||all||F.length<=12,S.tot):V.map(rad).join(''))||`<tr><td colspan="${n}" class="m">${q?`No programs match “${esc(pq.trim())}” ${S.dg<0?'in this period':'that day'}.`:S.dg<0?pcTomTid()||'The list fills in while you use the PC.':'The PC was not used then.'}</td></tr>`}</tbody></table></div>${!q&&F.length>12?`<button class="bt pcalle" data-do="all">${all?'Show fewer':`Show all ${nf(F.length)}`}</button>`:''}${pcKol.includes('apnet')&&!S.harO&&L.length?`<p class="m pcf">MAYA hasn’t counted openings ${S.dg<0?'in this period':'that day'}. It counts them from now on.</p>`:''}`;
}
/* ---------- Nye programmer ---------- */
// Bare en fast liste her i MAYA. Navnet på et program sendes aldri ut for å finne typen.
const PCTYPER={Lage:/^(obsidian|notion|krita|inkscape|aseprite|clipstudiopaint|photo|designer|publisher|lightroom|adobe premiere pro|afterfx|illustrator|indesign|cinema 4d|houdini.*|3dsmax|zbrush|reaper|fl64|fl|ableton live.*|studio one|cubase.*|webstorm64|pycharm64|goland64|clion64|phpstorm64|rubymine64|studio64|sublime_text|acrobat|acrord32|onenote|soffice\.bin|swriter|scalc|postman|githubdesktop|gitkraken|sourcetree|ultimaker-cura|prusa-slicer|bambu-studio|orca-slicer|fusion360|freecad|capcut|paintdotnet|mspaint|streamlabs obs|wezterm-gui|alacritty|zed)$/,Video:/^(potplayer.*|kodi|wmplayer|stremio.*|jellyfin.*|mpc-be.*|microsoft\.media\.player|smplayer|disney.*|primevideo)$/,Musikk:/^(foobar2000|musicbee|winamp|aimp|deezer|qobuz|youtube music|amazon music|cider)$/,Prat:/^(element|guilded|messenger|viber|wechat|line|thunderbird|outlook|olk|vesktop|beeper)$/,Nett:/^(waterfox|librewolf|chromium|thorium|floorp|duckduckgo|tor)$/,AI:/^(perplexity|jan|msty|windsurf|gpt4all|comfyui|copilot|gemini)$/};
const pcForslag=n=>{const a=store.apps[n];if(!a||a.u||a.c!=='Annet')return'';const f=String(a.p||n).split('\\').pop().replace(/\.exe$/i,'').toLowerCase();return Object.keys(PCTYPER).find(c=>PCTYPER[c].test(f))||''};
// Bare programmer du brukte første gang de siste to ukene.
function pcNye(){
  const N=Object.keys(store.apps).map(n=>({n,c:pcForslag(n)})).filter(x=>x.c);if(!N.length)return[];const g=key(dayAt(13)),idag=key(Date.now()),G=new Set,I=new Set;for(const k in store.days)if(k<=idag)for(const x of N)if(store.days[k].a[x.n]>=1)(k<g?G:I).add(x.n);return N.filter(x=>I.has(x.n)&&!G.has(x.n));
}
let pcNyLukket=false;
function pcNyLinje(){
  const N=pcNye();if(pcNyLukket||N.length<3)return'';const V=N.slice(0,5);
  return`<div class="pcny"><b>${N.length} new programs. Do these fit?</b><div>${V.map(x=>`<span>${esc(vis(x.n))}, ${esc(visT(x.c))}</span>`).join('')}${N.length>5?`<span>${N.length-5} more</span>`:''}</div><button class="bt" data-do="nyhver">Look at each</button><button class="bt bk" data-do="nyalle">Yes to all</button></div>`;
}
function pcNyAlle(){
  const N=pcNye();if(!N.length)return;for(const x of N)Object.assign(store.apps[x.n],{c:x.c,u:1});save();draw();undone=()=>{for(const x of N)if(has(store.apps,x.n)){store.apps[x.n].c='Annet';delete store.apps[x.n].u}};say(`${fl(N.length,'program')} moved to the right type.`,true);
}
/* ---------- Eget navn ---------- */
// Navnet ligger i store.apps[program].navn. Alt annet peker fortsatt på det ekte navnet, som også kan søkes opp.
// ik er ikonet du har valgt selv, '' for det vanlige, og undefined når bare navnet er endret. Det ligger som et lite bilde i store.apps[program].ik.
function pcNavnSett(n,v,ik){
  if(venterPåFil()||!has(store.apps,n))return;v=v.trim().replace(/\s+/g,' ');const ekte=visEkte(n),før=store.apps[n].navn,ikf=store.apps[n].ik;if(ik)store.apps[n].ik=ik;else if(ik==='')delete store.apps[n].ik;if(v&&v!==ekte)store.apps[n].navn=v;else delete store.apps[n].navn;$('dlg').close();pcSkriv=null;save();draw();const nn=(store.apps[n].navn||'')!==(før||'');if(nn||(store.apps[n].ik||'')!==(ikf||'')){undone=()=>{if(has(store.apps,n)){if(før)store.apps[n].navn=før;else delete store.apps[n].navn;if(ikf)store.apps[n].ik=ikf;else delete store.apps[n].ik}};say(!nn?`${vis(n)} has ${store.apps[n].ik?'a new icon':'its own icon back'}.`:store.apps[n].navn?`${ekte} is now called ${v}.`:`Back to ${ekte}.`,true)}
}
// Blyanten gjør navnet i lista om til et felt. pcSkriv husker det som er skrevet hvis lista tegnes på nytt imens.
let pcSkriv=null;
const pcFelt=n=>`<form class="pcnf" data-pcnf="${esc(n)}">${ico(n)}<input class="in" id="pcri" maxlength="40" autocomplete="off" aria-label="Name for ${esc(visEkte(n))}" placeholder="${esc(visEkte(n))}" value="${esc(pcSkriv.v)}"><button class="bt bk" aria-label="Save">${ic('check')}<span>Save</span></button><button type="button" class="bt" data-do="pcrett" data-id="" aria-label="Cancel">${ic('x')}<span>Cancel</span></button></form>`;
function pcRett(n){
  const før=pcSkriv?.n;if(n&&!has(store.apps,n))return;pcSkriv=n?{n,v:navnEkte(n)}:null;draw();if(n){$('pcri')?.focus();$('pcri')?.select()}else if(før)document.querySelector(`[data-do=pcrett][data-id="${CSS.escape(før)}"]`)?.focus({preventScroll:true});
}
document.addEventListener('input',e=>{if(e.target.id==='pcri'&&pcSkriv)pcSkriv.v=e.target.value});
document.addEventListener('submit',e=>{const n=e.target.dataset.pcnf;if(n===undefined)return;e.preventDefault();pcNavnSett(n,$('pcri').value);if(!pcSkriv){draw();document.querySelector(`[data-do=pcrett][data-id="${CSS.escape(n)}"]`)?.focus({preventScroll:true})}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&e.target.id==='pcri'){e.preventDefault();e.stopPropagation();pcRett('')}},true);
addEventListener('hashchange',()=>{pcSkriv=null});
function pcNavn(n){
  if(!has(store.apps,n))return;const ekte=visEkte(n),nå=store.apps[n].navn||'',sett=v=>pcNavnSett(n,v,ik);let ik;
  skjema('Name and icon',`<label class="fld1">Name<input class="in" id="pcnv" maxlength="40" autocomplete="off" value="${esc(nå||ekte)}"></label><p class="m">The program is called ${esc(ekte)}. You can still search for that name.</p><div class="fld1">Icon<div class="pciv" id="pciv" role="group" aria-label="Icon"></div></div>${nå?`<button type="button" class="bt" id="pcekte">Use the real name</button>`:''}`,'Save',()=>sett($('pcnv').value));if(nå)$('pcekte').onclick=()=>sett('');$('pcnv').select();pcIkoner(n,v=>ik=v);
}
// Ikonene du kan velge mellom: det programmet har nå, de andre som ligger i programfilen, og et bilde du finner selv.
async function pcIkoner(n,valgt,spill){
  const eget=spill?spillIk(n):store.apps[n].ik||'',p=spill?spillSti(spill)||'':store.apps[n].p||'',e=$('pciv'),vanlig=ico(n,'',p,!!spill,true).replace(/ data-(prog|spill)="[^"]*"/,'');let L=[],nå=eget;
  const tegn=()=>{if(!e.isConnected)return;e.innerHTML=[['',vanlig,'The usual icon'],...L.map((u,i)=>[u,`<img class="app" src="${u}" alt="">`,`Icon ${i+2}`])].map(([u,h,t])=>`<button type="button" data-ik="${u}" aria-pressed="${u===nå}" aria-label="${t}">${h}</button>`).join('')+`<button type="button" class="bt" id="pcif">${ic('image')}Choose a picture</button>`;$('pcif').onclick=fil};
  const med=u=>{if(u&&!L.includes(u))L.push(u)},velg=u=>{nå=u;valgt(u);tegn()};e.onclick=x=>{const b=x.target.closest('[data-ik]');if(b){velg(b.dataset.ik);[...e.querySelectorAll('[data-ik]')].find(q=>q.dataset.ik===nå)?.focus()}};
  function fil(){const f=document.createElement('input');f.type='file';f.accept='image/png,image/jpeg,image/webp,image/x-icon,.ico';f.onchange=async()=>{const a=f.files[0];if(!a)return;try{const i=await pcLite(await filTekst(a));med(i);velg(i)}catch{say('That file isn’t a picture MAYA can read.')}};f.click()}
  med(eget);tegn();if(!own||!p)return;let R=[];try{R=JSON.parse(await desk.fs.readFile('ikoner:'+p,'utf8'))}catch{}
  // Det første i filen er det samme som det vanlige.
  for(const u of(Array.isArray(R)?R:[]).slice(1))if(/^data:image\/(png|x-icon);base64,[\w+/]+=*$/.test(u))try{med(await pcLite(u))}catch{}tegn();
}
// Gjør et bilde om til et ikon på 64 punkter, uten å strekke det.
async function pcLite(u){const i=new Image;i.src=u;await i.decode();const w=i.naturalWidth,h=i.naturalHeight,s=64/Math.max(w,h),c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(i,(64-w*s)/2,(64-h*s)/2,w*s,h*s);return c.toDataURL('image/png')}
function renskNavn(s){for(const n in s.apps){const a=s.apps[n];if(!a||a.navn===undefined)continue;const v=typeof a.navn==='string'?a.navn.trim().slice(0,40):'';if(v)a.navn=v;else delete a.navn}
  for(const n in s.apps){const a=s.apps[n];if(a?.ik!==undefined&&!(typeof a.ik==='string'&&a.ik.length<4e4&&/^data:image\/png;base64,[\w+/]+=*$/.test(a.ik)))delete a.ik}}
/* ---------- Trykk ---------- */
function pcKolMeny(i,e){
  const r=e.getBoundingClientRect(),ny=i<0,andre=pcKol.filter((_,j)=>j!==i),velg=k=>()=>{pcKolSett(ny?[...pcKol,k]:pcKol.map((x,j)=>j===i?k:x));document.querySelector(`.pckn[data-do=pckol][data-id="${ny?pcKol.length-1:i}"]`)?.focus({preventScroll:true})};
  meny([...Object.entries(PCKOL).filter(([k])=>!andre.includes(k)).map(([k])=>['',pcKolNavn(k),velg(k),{valgt:!ny&&pcKol[i]===k}]),...(!ny&&pcKol.length>1?[null,['x','Take this column away',()=>pcKolSett(pcKol.filter((_,j)=>j!==i))]]:[])],r.left,r.bottom+4);
}
const PCLDO={pcgrp:()=>{pcGrp=!pcGrp;try{localStorage.setItem('altmulig-pcgrp',pcGrp?'1':'0')}catch{}draw()},pcsort:k=>{pcSort={k,ned:pcSort.k===k?!pcSort.ned:!/navn|type/.test(k)};draw()},pckol:i=>pcKolMeny(+i,document.querySelector(`.pckn[data-do=pckol][data-id="${i}"]`)),pckolny:()=>pcKolMeny(-1,document.querySelector('.pckn[data-do=pckolny]')),pcrett:pcRett,typeja:n=>{const c=pcForslag(n);if(c)settType(n,c)},nyhver:()=>{if(sideB()<=600)DO.types();pcNyLukket=true;draw();document.querySelector('.pcfo')?.focus()},nyalle:pcNyAlle};
addEventListener('hashchange',e=>{if(pcNy(e))pcSort={k:'tid',ned:true}});
