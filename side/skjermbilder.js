/* Screenshots: alle skjermbildene på ett sted. Settes inn foran start.js av build.py. */
// Hovedprogrammet gir [id, kilde, hint, tid, i skyen]. Siden får aldri vite hvor filene ligger, og kan bare vise dem.
let SB=null,sbRaa='',sbSist=0,sbSpill='',sbNr=0,sbTegnet=-1,sbApen=-1,sbHenter=false;
const SBI=new Map,SBK=[];let sbJobb=0,sbSer=null;
// Et bilde fra Windows kan vise hva som helst. Det regnes bare som et spill når spillet beviselig var foran akkurat da: ikke i en pause, og ikke i en gammel økt der vi ikke vet når pausene var.
const sbForan=(s,t)=>t>=s.s+12e3&&t<=s.e&&(Array.isArray(s.b)?!s.b.some(p=>t>=p[0]-1e3&&t<=p[1]+1e3):s.e-s.s-s.m*6e4<1e3);
// Game Bar skriver navnet på vinduet i filnavnet. Det må være navnet på spillet og ingenting mer.
const sbVindu=h=>likt(h.replace(/(\s*\(\d+\))?$/,'').replace(/[\s_]+\d{1,4}[-_. \/]\d{1,2}[-_. \/]\d{1,4}[-_, ]+\d{1,2}[-_. ]\d\d[-_. ]\d\d(\s*[ap]\.?m\.?)?$/i,'').replace(/^(minecraft)\*? \d[\d.]*( - .*)?$/i,'$1'));
// Først mappen, så navnet på filen, så spillet som gikk da bildet ble tatt. Bilder fra Windows uten et spill er ikke med før det er slått på i Settings.
function sbListe(){
  if(!SB)return{L:[],ute:0};const B=bibliotek(),S=gameSess(),skjult=new Set([...(store.skjulte||[]),...Object.keys(store.apps).filter(k=>catOf(k)===HIDE)].flatMap(n=>[likt(n),likt(vis(n))])),steam=new Map,navn=new Map;
  for(const e of BIB)if(e.b==='Steam')steam.set(e.id,e.n);for(const n in store.apps)if(catOf(n)==='Spill')navn.set(likt(n),vis(n));for(const x of B){for(const n of navnene(x))navn.set(n,x.n);for(const e of x.k)if(e.b==='Steam')steam.set(e.id,x.n)}
  const vedTid=(t,sikkert)=>{let a=0,b=S.length;while(a<b){const m=a+b>>1;S[m].e<t-6e4?a=m+1:b=m}for(let i=a;i<Math.min(a+4,S.length);i++)if(sikkert?sbForan(S[i],t):S[i].s-6e4<=t)return vis(S[i].n);return''};
  let ute=0;const L=[];for(const[id,k,h,t,sky]of SB){const win=k==='Windows'||k==='Game Bar';let n='',gjett=false;if(k==='Steam')n=steam.get(h)||'';else if(k==='Game Bar')n=navn.get(sbVindu(h))||'';else if(!win)n=navn.get(likt(k))||k;
    if(!n&&k!=='Game Bar'){n=vedTid(t,win);gjett=!!n}if(n&&skjult.has(likt(n)))continue;if(!n&&win&&!store.vanlige){ute++;continue}L.push({id,k,t,sky,n:n||(win?'Other':'Steam'),gjett})}
  return{L,ute};
}
async function hentSkjerm(){
  if(!own||sbHenter||playing()||Date.now()-sbSist<6e4)return;sbHenter=true;sbSist=Date.now();
  try{const t=await desk.fs.readFile('skjermbilder:','utf8');if(t!==sbRaa||!SB){sbRaa=t;SB=JSON.parse(t).filter(x=>Array.isArray(x)&&/^[0-9a-f]{16}$/.test(x[0])&&Number.isFinite(x[3]));sbNr++}}catch(e){SB||=[];sbNr++;console.warn(e)}
  sbHenter=false;if(page==='spill'&&!sideNavn&&spillFane()==='bilder')soft();
}
const sbKlokke=t=>`${p2(new Date(t).getHours())}:${p2(new Date(t).getMinutes())}`,SBD=new Map,sbDag=(t,lang)=>{const n=key(t),k=n+lang+key(Date.now());if(!SBD.has(k)){if(SBD.size>9e3)SBD.clear();SBD.set(k,sbDagen(t,-until(n),lang))}return SBD.get(k)},sbDagen=(t,k,lang)=>k===0?'today':k===1?'yesterday':fmt(t,{day:'numeric',month:lang?'long':'short',...(new Date(t).getFullYear()===new Date().getFullYear()?{}:{year:'numeric'})});
let SBV=[];
function skjermside(){
  hentSkjerm();sbTegnet=sbNr+'|'+(store.vanlige?1:0);const{L,ute}=sbListe(),spill=[...new Set(L.map(x=>x.n))].sort((a,b)=>(a==='Other')-(b==='Other')||a.localeCompare(b,'en'));if(!spill.includes(sbSpill))sbSpill='';SBV=sbSpill?L.filter(x=>x.n===sbSpill):L;
  const idag=+dayAt(0),uke=+dayAt((new Date().getDay()+6)%7),G=[];SBV.forEach((x,i)=>{const d=new Date(x.t),id=x.t>=idag?'dag':x.t>=uke?'uke':key(x.t).slice(0,7);let g=G.at(-1);if(g?.id!==id)G.push(g={id,ut:id==='dag'?'Today':id==='uke'?'This week':fmt(d,{month:'long',...(d.getFullYear()===new Date().getFullYear()?{}:{year:'numeric'})}),L:[]});g.L.push([x,i])});
  const K=[...new Set(SBV.map(x=>x.k))],fra=K.length>1?K.slice(0,-1).join(', ')+' and '+K.at(-1):K[0],under=demo?'Every picture you take, in one place':!SB?'Looking for your pictures':SBV.length?`${fl(SBV.length,'screenshot')} from ${fra}`:'Every picture you take, in one place';
  const kort=([x,i],stor)=>`<button class="sbk${stor?' stor2':''}" data-do="sbapne" data-id="${i}" data-sb="${x.id}" aria-label="${esc(x.n)}, ${sbDag(x.t,true)} at ${sbKlokke(x.t)}"><i>${ic(x.sky?'globe':'image')}${x.sky?'<span>In the cloud</span>':''}</i><span>${esc(x.n)}, ${sbKlokke(x.t)}</span></button>`;
  const M=G.filter(g=>g.id.length===7),aar=new Set(M.map(g=>g.id.slice(0,4))),hopp=M.length>24?M.filter((g,i)=>!i||g.id.slice(0,4)!==M[i-1].id.slice(0,4)):M;
  const h=G.map((g,i)=>{const s=!i&&g.L.length>4;return`<section id="sb-${g.id}">${hdr(g.ut,fl(g.L.length,'picture'),i?'':sel('sbspill',sbSpill,[['','All games'],...spill.map(n=>[n,n])],'Game'))}<div class="sbg">${g.L.map((x,j)=>kort(x,s&&!j)).join('')}</div></section>`}).join('');
  const rest=ute?`<section class="srad"><div><b>${fl(ute,'picture')} from Windows ${ute===1?'is':'are'} not from a game</b><span class="m">They may be private, so they are left out until you turn them on.</span></div><button class="bt" data-do="sbvanlige">Show them too</button></section>`:'';
  return['Games',under,spillFaner(),`<div class="sbw${hopp.length>2?' har2':''}"><div>${h||`<section>${empty(SB||demo?'No screenshots yet. They show up here when you take one.':'Looking for your pictures …')}</section>`}${rest}</div>${hopp.length>2?`<nav class="sbd" aria-label="Go to month">${hopp.map((g,i)=>{const y=g.id.slice(0,4),ny=aar.size>1&&(!i||hopp[i-1].id.slice(0,4)!==y);if(M.length>24)return`<button data-do="sbhopp" data-id="${g.id}" aria-label="Go to ${y}">${y}</button>`;return`${ny?`<b>${y}</b>`:''}<button data-do="sbhopp" data-id="${g.id}" aria-label="Go to ${fmt(from(g.id+'-01'),{month:'long',year:'numeric'})}">${fmt(from(g.id+'-01'),{month:'short'})}</button>`}).join('')}</nav>`:''}</div>`];
}
// Siden har ingen tall som går, så den tegnes bare på nytt når listen er ny. Da hopper den ikke mens du ruller.
const sbRolig=()=>page==='spill'&&!sideNavn&&!sok&&spillFane()==='bilder'&&sbTegnet===sbNr+'|'+(store.vanlige?1:0)&&!!document.querySelector('.sbw')&&(hentSkjerm(),true);
function settSkjerm(){
  sbSer?.disconnect();SBK.length=0;const E=document.querySelectorAll('[data-sb]');if(!E.length)return;
  sbSer=new IntersectionObserver(L=>{for(const o of L){const e=o.target,id=e.dataset.sb;e.synes=o.isIntersecting;if(o.isIntersecting){const i=SBI.get(id);if(i){if(i.parentNode!==e.firstChild)e.firstChild.replaceChildren(i);SBI.delete(id);SBI.set(id,i)}else if(!e.dataset.tom)SBK.push(e)}}sbKjor()},{root:document.body.classList.contains('own')?$('main'):null,rootMargin:'500px 0px'});
  for(const e of E)sbSer.observe(e);
}
// Små utgaver hentes to om gangen, bare for det som er nær skjermen, og aldri mens et spill er foran.
function sbKjor(){
  if(playing()){if(SBK.length)setTimeout(sbKjor,5e3);return}
  while(sbJobb<2&&SBK.length){const e=SBK.shift(),id=e.dataset.sb;if(!e.synes||!e.isConnected||SBI.has(id))continue;sbJobb++;
    desk.fs.readFile('litebilde:'+id).then(async u=>{if(!/^data:image\/jpeg;base64,/.test(u)){e.dataset.tom=1;return}const i=new Image;i.alt='';i.draggable=false;i.src=u;await i.decode();SBI.set(id,i);const m=document.querySelector(`[data-sb="${id}"]`);if(m)m.firstChild.replaceChildren(i);
      if(SBI.size>500)for(const[k,j]of SBI){if(SBI.size<=400)break;const b=j.closest?.('[data-sb]');if(b?.synes)continue;SBI.delete(k);if(b)b.firstChild.innerHTML=ic('image')}}).catch(()=>{e.dataset.tom=1}).finally(()=>{sbJobb--;sbKjor()})}
}
async function sbVis(i){
  const x=SBV[i];if(!x)return;sbApen=i;const ny=!$('sbv');
  if(ny)$('dlg').innerHTML=`<div class="f sbv" id="sbv"><div class="sbs" id="sbs"></div><div class="sbf"><div><b class="el" id="sbn"></b><span class="m el" id="sbt"></span></div><button class="bt" id="sbm" data-do="sbmappe">Show in folder</button><button class="bt" id="sbf" data-do="sbforrige" aria-label="Newer picture">${ic('chevron-down')}</button><button class="bt" id="sbe" data-do="sbneste" aria-label="Older picture">${ic('chevron-down')}</button><button class="bt bk" data-do="close">Close</button></div></div>`;
  $('sbn').textContent=x.n;$('sbt').textContent=`${sbDag(x.t,true).replace(/^./,c=>c.toUpperCase())} at ${sbKlokke(x.t)}${x.gjett?`, taken while you played`:x.n===x.k?'':`, from ${x.k}`}`;$('sbf').disabled=!i;$('sbe').disabled=i===SBV.length-1;
  const liten=SBI.get(x.id);if(liten){const k=new Image;k.src=liten.src;k.alt='';$('sbs').replaceChildren(k)}else $('sbs').innerHTML=`<p>${x.sky?'Getting it from the cloud …':'Opening …'}</p>`;if(!$('dlg').open)$('dlg').showModal();
  try{const u=await desk.fs.readFile('stortbilde:'+x.id);if(!/^data:image\/(png|jpeg|webp);base64,/.test(u))throw 0;const k=new Image;k.src=u;k.alt=`Screenshot from ${x.n}`;await k.decode();if(sbApen===i&&$('sbs'))$('sbs').replaceChildren(k)}catch{if(sbApen===i&&$('sbs')&&!liten)$('sbs').innerHTML='<p>Could not open this picture. It may have been moved or deleted.</p>'}
}
document.addEventListener('keydown',e=>{const d={ArrowLeft:-1,ArrowRight:1}[e.key];if(!d||!$('dlg').open||!$('sbv'))return;e.preventDefault();sbVis(sbApen+d)});
document.addEventListener('change',e=>{if(e.target.id==='sbspill'){sbSpill=e.target.value;draw()}});
const sbValg=(row,sw)=>row('Screenshots outside games','Include pictures from Windows that were taken when no game was running. They may be private',sw('vanlige',!!store.vanlige),'vanlige');
document.addEventListener('change',e=>{if(e.target.id!=='vanlige')return;if(venterPåFil())return draw();store.vanlige=e.target.checked;save()});
const GDO={sbapne:i=>sbVis(+i),sbneste:()=>sbVis(sbApen+1),sbforrige:()=>sbVis(sbApen-1),sbhopp:id=>$('sb-'+id)?.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'}),
  sbvanlige:()=>{store.vanlige=true;undone=()=>{store.vanlige=false};save();draw();say('Pictures outside games are shown too. You can change it in Settings.',true)},
  sbmappe:()=>{const x=SBV[sbApen];if(x)desk.fs.writeFile('visbilde:',x.id).catch(()=>say('Couldn’t find the file. It may have been moved or deleted.'))}};
