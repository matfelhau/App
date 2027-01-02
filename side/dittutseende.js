/* Settings: Your look. Farge, ramme, hjørner, store tall og meny, prøvd på appen selv før det tas i bruk, og høyst fem lagrede utseender. Settes inn foran start.js av build.py. */
// store.hjorne (0 til 8 px), store.storetall (85 til 120 %) og store.ramme ligger ved siden av store.farge, store.theme og store.meny.
// store.looks=[{navn, farge, theme, ramme, hjorne, tall, meny, kveld?}], og den med kveld gjelder mens det er mørkt om kvelden.
// Uten eget valg er rammen lilla til rosa, som ikonet til MAYA. Har du valgt en annen hovedfarge, følger den fargen, så ingenting du har valgt, blir byttet ut.
const YLRAMME=[['maya','Violet to pink'],['farge','Follows the colour'],['graa','Grey'],['lilla','Violet'],['gronn','Green'],['sand','Sand'],['blaa','Blue']],YLHJORNE=3,YLTALL=100,YLMAKS=5,YLFELT=['farge','theme','ramme','hjorne','tall','meny'];
// ylRull er hvor langt du hadde rullet i Settings, så «Back to Settings» går dit, også til treffene i søket.
let ylV=null,ylRull=0;
// Tekststørrelsen og bildene i Library hører til PC-en, og følger derfor ikke med i et lagret utseende.
const ylPc=()=>({tekst:store.tekst||'n',bilder:osAnt}),ylPcVanlig={tekst:'n',bilder:4},ylPcLik=(a,b)=>a.tekst===b.tekst&&a.bilder===b.bilder;
const ylMellom=(v,a,b,ellers)=>Number.isInteger(v)&&v>=a&&v<=b?v:ellers;
// Bare verdier appen kjenner. Alt annet blir det vanlige.
const ylRamme=f=>INNFARGE.some(x=>x[0]===f&&f!=='blue')?'farge':'maya';
const ylRens=v=>({farge:INNFARGE.some(f=>f[0]===v?.farge)?v.farge:'blue',theme:['light','dark'].includes(v?.theme)?v.theme:'system',ramme:YLRAMME.some(r=>r[0]===v?.ramme)?v.ramme:v?.ramme===''?'farge':ylRamme(v?.farge),hjorne:ylMellom(v?.hjorne,0,8,YLHJORNE),tall:ylMellom(v?.tall,85,120,YLTALL),meny:typeof v?.meny==='string'&&has(MFORMER,v.meny)?v.meny:'liste'});
const ylNaa=()=>ylRens({farge:store.farge,theme:store.theme,ramme:store.ramme,hjorne:store.hjorne,tall:store.storetall,meny:store.meny}),ylVanlig=()=>ylRens({}),ylLik=(a,b)=>YLFELT.every(k=>a[k]===b[k]);
const ylKveld=()=>erKveld()&&!(store.morktTil>Date.now()&&store.morktV)?(store.looks||[]).find(l=>l.kveld):null;
// Setter utseendet på et element: hele siden, eller forhåndsvisningen.
function ylSett(e,v){
  const D=(k,x)=>x?e.dataset[k]=x:delete e.dataset[k];D('theme',v.theme==='system'?'':v.theme);D('farge',v.farge==='blue'?'':v.farge);D('ramme',v.ramme==='farge'?'':v.ramme);
  for(const[k,x,n]of[['--d-hjorne',v.hjorne+'px',v.hjorne===YLHJORNE],['--tall',v.tall/100,v.tall===YLTALL]])if(n)e.style.removeProperty(k);else e.style.setProperty(k,x);
}
function ylBruk(v){
  const n=ylVanlig(),S=(k,x,std)=>{if(x===std)delete store[k];else store[k]=x};S('farge',v.farge,n.farge);S('ramme',v.ramme,ylRamme(v.farge));S('hjorne',v.hjorne,n.hjorne);S('storetall',v.tall,n.tall);S('meny',v.meny,n.meny);
  if(v.tekst)S('tekst',v.tekst,'n');if(v.bilder)osSett(v.bilder);
  if(erKveld()&&v.theme!=='dark'){store.morktV=v.theme;store.morktTil=kveldSlutt()}else{delete store.morktV;delete store.morktTil}store.theme=v.theme;look();if(loaded)save();
}
function renskLooks(s){
  if(s.hjorne!==undefined&&ylMellom(s.hjorne,0,8,null)===null)delete s.hjorne;if(s.storetall!==undefined&&ylMellom(s.storetall,85,120,null)===null)delete s.storetall;if(s.ramme!==undefined&&!YLRAMME.some(r=>r[0]===s.ramme))delete s.ramme;
  if(s.looks===undefined)return;let k=false;s.looks=(Array.isArray(s.looks)?s.looks:[]).filter(l=>l&&typeof l==='object'&&typeof l.navn==='string'&&l.navn.trim()).slice(0,YLMAKS).map(l=>{const n={navn:l.navn.trim().slice(0,24),...ylRens(l)};if(l.kveld===true&&!k){k=true;n.kveld=true}return n});if(!s.looks.length)delete s.looks;
}
// Rammen fra første bilde, før dataene dine er lest.
document.documentElement.dataset.ramme='maya';
/* ---------- Siden ---------- */
function ylSide(){
  const v=ylV,ss=(k,O,l)=>`<div class="ss" role="group" aria-label="${l}">${O.map(([i,n])=>`<button data-do="ylsett" data-id="${k}|${i}" aria-pressed="${v[k]===i}">${n}</button>`).join('')}</div>`,felt=(t,h)=>`<div class="yuf"><h3>${t}</h3>${h}</div>`,glid=(k,a,b,s,l,fra,til)=>`<input type="range" id="yl${k}" data-yl="${k}" min="${a}" max="${b}" step="${s}" value="${v[k]}" aria-label="${l}"><p class="m"><span>${fra}</span><span>${til}</span></p>`;
  const L=store.looks||[],naa=ylNaa(),endret=!ylLik(v,naa)||!ylPcLik(v,ylPc()),mork=v.theme==='dark'||v.theme==='system'&&matchMedia('(prefers-color-scheme:dark)').matches;
  const kort=(l,i)=>`<div class="yuk"><button data-do="yltaibruk" data-id="${i}" data-look="${i}" aria-pressed="${ylLik(l,v)}"><i class="yum" data-farge="${l.farge}" data-ramme="${l.ramme}" style="color-scheme:${l.theme==='system'?'light dark':l.theme}"><s></s><u></u></i><b class="el">${esc(l.navn)}</b></button>${i===''?'':`<button class="bt uten ikon liten" data-do="ylendre" data-id="${i}" aria-label="Change ${esc(l.navn)}" title="Change">${ic('ellipsis')}</button>`}${l.kveld?`<span class="m">${ic('moon')}In the evening</span>`:''}</div>`;
  return['Your look','Try it here first. Nothing changes until you use it.',`<button class="bt" data-do="ylut">${ic('chevron-left')}Back to Settings</button>`,
    `<section class="yus"><div class="yuv">${felt('Main colour',`<div class="frg" role="group" aria-label="Main colour">${INNFARGE.map(([k,n])=>`<button data-do="ylsett" data-id="farge|${k}" data-farge="${k}" aria-pressed="${v.farge===k}" aria-label="${n}" title="${n}">${ic('check')}</button>`).join('')}</div>`)}${felt('Appearance',ss('theme',[['system','Windows'],['light','Light'],['dark','Dark']],'Appearance'))}${felt('Colour around the page',`<div class="frg yur" role="group" aria-label="Colour around the page" style="color-scheme:${mork?'dark':'light'}">${YLRAMME.map(([k,n])=>`<button data-do="ylsett" data-id="ramme|${k}" data-farge="${v.farge}" data-ramme="${k}" aria-pressed="${v.ramme===k}" aria-label="${n}" title="${n}">${ic('check')}</button>`).join('')}</div>`)}${felt('Corners',glid('hjorne',0,8,1,'Corners','Square','Round'))}${felt('Big numbers',glid('tall',85,120,5,'Big numbers','Smaller','Larger'))}${own?felt('Text size',ss('tekst',TEKST,'Text size')):''}${felt('Pictures in Library',sel('ylbilder',v.bilder,OSBREDDE,'How large the pictures are in Library'))}${felt('Menu',ss('meny',Object.entries(MFORMER).map(([k,[n]])=>[k,n]),'Menu'))}</div>
    <div class="yuh"><div id="yuh" role="img" aria-label="MAYA with this look"></div><div class="yul">${kort({navn:'MAYA',...ylVanlig()},'')}${L.map(kort).join('')}</div></div></section>
    <section class="yub"><button class="bt" data-do="ylnull" ${ylLik(v,ylVanlig())&&ylPcLik(v,ylPcVanlig)?'disabled':''}>Go back to normal</button><div class="ctl"><button class="bt" data-do="yllagre">Save this look</button><button class="bt bk" data-do="ylbruk" ${endret?'':'disabled'}>${endret?'Use it':'In use'}</button></div></section>`];
}
/* ---------- Forhåndsvisningen ---------- */
// Appen selv, tegnet med Overview og menyen du valgte, i sitt eget rom. Den kan ikke trykkes på, og lagrer ingenting.
let ylBoks=null,ylMaal=null,ylSist='';
function ylTegn(){
  const plass=$('yuh');if(!plass)return ylMaal?.disconnect();if(!ylBoks){ylBoks=document.createElement('div');ylBoks.className='yuu';ylBoks.inert=true;ylBoks.attachShadow({mode:'open'})}
  const W=innerWidth,H=Math.min(innerHeight,W*.68),skygge=ylBoks.shadowRoot;plass.replaceChildren(ylBoks);ylSett(ylBoks,ylV);
  const id=[ylV.meny,W,H,Math.floor(Date.now()/6e4),store.sess.length].join('|');
  if(id!==ylSist||!skygge.firstChild){
    ylSist=id;const p=page,m=store.meny;let a,s;try{page='oversikt';store.meny=ylV.meny;tegnMeny();a=$('app').cloneNode(true);s=V.oversikt()}finally{page=p;if(m===undefined)delete store.meny;else store.meny=m;tegnMeny()}
    const q=i=>a.querySelector('#'+i),[t,u,c,h,o=t,r='']=s;q('head').innerHTML=`<div><h1>${esc(o)}</h1><p class="m">${r||esc(enSetning(u))}</p></div><div class="ctl">${c}</div>`;q('view').innerHTML=h;q('msg').hidden=true;const sti=q('where')?.querySelector('nav');if(sti)sti.innerHTML='<b>Overview</b>';const mob=q('mobk')?.querySelector('.el');if(mob)mob.textContent='Overview';
    const k=document.createElement('div');k.className=document.documentElement.className+' yuk0';k.append(a);skygge.replaceChildren(document.querySelector('symbol').closest('svg').cloneNode(true),...[...document.querySelectorAll('style')].map(x=>x.cloneNode(true)),k);settBilder(skygge);
  }
  const skaler=()=>{const f=plass.clientWidth/W;if(!f)return;plass.style.height=H*f+'px';skygge.lastChild.style.cssText=`width:${W}px;height:${H}px;transform:scale(${f});transform-origin:0 0;overflow:hidden;background:var(--frame);color:var(--ink)`;skygge.lastChild.firstChild.style.cssText=`height:${H}px;min-height:0`};
  ylMaal?.disconnect();ylMaal=new ResizeObserver(skaler);ylMaal.observe(plass);skaler();
}
document.addEventListener('input',e=>{const k=e.target.dataset?.yl;if(!k||!ylV)return;ylV[k]=+e.target.value;if(ylBoks)ylSett(ylBoks,ylV)});
document.addEventListener('change',e=>{if(e.target.id==='ylbilder'&&ylV){ylV.bilder=+e.target.value;draw();return $('ylbilder')?.focus({preventScroll:true})}const k=e.target.dataset?.yl;if(!k||!ylV)return;draw();$('yl'+k)?.focus({preventScroll:true})});
document.addEventListener('contextmenu',e=>{const b=e.target.closest?.('[data-look]');if(!b||b.dataset.look==='')return;e.preventDefault();e.stopImmediatePropagation();ylSkjema(+b.dataset.look)},true);
addEventListener('hashchange',()=>{if(location.hash!=='#innstillinger')ylV=null});
/* ---------- Lagrede ---------- */
// i er plassen i listen, eller -1 for et nytt.
function ylSkjema(i){
  const L=store.looks||[],l=L[i];if(i<0&&L.length>=YLMAKS)return ylBytt();ylNavnBoks(i,l?.navn||'',!!l?.kveld,l?`<button class="bt red" type="button" data-do="ylslett" data-id="${i}">Delete</button>`:'');
}
function ylNavnBoks(i,navn,kveld,mer=''){
  $('dlg').innerHTML=`<form id="ylform" data-i="${i}" class="f"><h2>${mer?'Change this look':'Name this look'}</h2><input class="in" id="ylnavn" maxlength="24" required value="${esc(navn)}" placeholder="Late evening" aria-label="Name" autocomplete="off"><label class="yukv"><input type="checkbox" class="sw" role="switch" id="ylkveld" ${kveld?'checked':''}><span>Use it when it is dark in the evening${store.morkt?.paa?`<br><span class="m">From ${morktFra()} to ${morktSlutt()}</span>`:'<br><span class="m">Turns on Dark in the evening</span>'}</span></label><div class="end">${mer}<button class="bt" type="button" data-do="close">Cancel</button><button class="bt bk">Save</button></div></form>`;$('dlg').showModal();$('ylnavn').select();
}
function ylBytt(){$('dlg').innerHTML=`<div class="f"><h2>You have five saved looks. Replace one?</h2><div class="yubt">${store.looks.map((l,i)=>`<button class="bt" data-do="ylover" data-id="${i}">${esc(l.navn)}</button>`).join('')}</div>${kryss}</div>`;$('dlg').showModal()}
document.addEventListener('submit',e=>{if(e.target.id!=='ylform')return;e.preventDefault();const navn=$('ylnavn').value.trim();if(!navn)return;const i=+e.target.dataset.i,ny=e.target.dataset.ny!==undefined,kveld=$('ylkveld').checked,L=(store.looks||[]).map(l=>{const n={...l};if(kveld)delete n.kveld;return n}),v=i<0||ny?ylV:L[i],l={navn,...ylRens(v),...(kveld?{kveld:true}:{})};
  if(i<0)L.push(l);else L[i]=l;store.looks=L;if(kveld&&!store.morkt?.paa)store.morkt={...store.morkt,fra:morktFra(),til:morktSlutt(),paa:true};$('dlg').close();look();if(loaded)save();draw();say(i<0||ny?`${navn} is saved`:'Changed')});
const YLDO={ylapne:()=>{ylRull=faRuller().scrollTop;ylV={...ylNaa(),...ylPc()};draw();$('main').scrollTo(0,0)},ylut:()=>{ylV=null;if(!idSokt())velgDel('Look');draw();faRuller().scrollTop=ylRull;document.querySelector('.idd [data-do=ylapne]')?.focus({preventScroll:true})},
  ylsett:x=>{const[k,v]=x.split('|');if(k==='farge'&&ylV.ramme===ylRamme(ylV.farge))ylV.ramme=ylRamme(v);ylV[k]=v;draw()},ylnull:()=>{ylV={...ylVanlig(),...ylPcVanlig};draw()},
  ylbruk:()=>{const f={...ylNaa(),...ylPc()};const v=ylV;glTema(()=>{ylBruk(v);draw()});undone=()=>{glTema(()=>{ylBruk(f);ylV=ylV&&f;draw()})};say('Your new look is on',true)},
  yltaibruk:i=>{const{tekst,bilder}=ylV;ylV={...(i===''?ylVanlig():ylRens(store.looks[+i])),tekst,bilder};draw()},yllagre:()=>ylSkjema(-1),ylendre:i=>ylSkjema(+i),
  ylover:i=>{const l=store.looks[+i];$('dlg').close();ylNavnBoks(+i,l.navn,!!l.kveld);$('ylform').dataset.ny=''},
  ylslett:i=>{const f=store.looks;store.looks=f.filter((_,j)=>j!==+i);if(!store.looks.length)delete store.looks;$('dlg').close();look();if(loaded)save();draw();undone=tilFør({looks:f},()=>{look();if(loaded)save();draw()});say(`${f[+i].navn} is deleted`,true)}};
