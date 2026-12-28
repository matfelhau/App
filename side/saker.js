/* AI-siden, fanen Issues: sakene på GitHub i prosjektet du velger, og hver sak til å lese. Settes inn foran start.js av build.py.
   Titler og tekst er skrevet av andre. De vises som ren tekst, og ingenting i dem blir til kode, bilder eller lenker. */
// store.sakrep={r: lageret du valgte sist, egne: [lagre du skrev inn selv]}. SKR=[[prosjekt, lager]] fra mappene til øktene dine. SKD={lager: svaret fra core.js}.
let skProT=0,skProN='',SKR=null,skHenter=false,skFeil='',skId=0,skSak=null;const SKD=new Map,skS=()=>loggObj(store.sakrep)?store.sakrep:{},SKRE=/^[a-z\d](?:[a-z\d-]{0,38})\/(?!\.{1,2}$)[\w.-]{1,100}$/i;
const skAlle=()=>{const M=new Map;for(const[w,r]of[...(SKR||[]),...(skS().egne||[]).map(r=>[r.split('/')[1],r])])if(!M.has(r.toLowerCase()))M.set(r.toLowerCase(),{w,r});return[...M.values()]};
const skVelg=()=>{const L=skAlle(),v=skS().r;return L.find(x=>x.r===v)||L[0]||null};
async function skHent(){
  if(skHenter||!own||demo||page!=='ai'||aiFane!=='aisak'&&!(aiFane==='aipro'&&aiValgt)||aiHer()||document.hidden||playing())return;skHenter=true;const vis=()=>{if(page==='ai'&&(aiFane==='aisak'||aiFane==='aipro'&&aiValgt))soft()};
  try{if(!SKR){const o=JSON.parse(await desk.fs.readFile('airepoer:'));SKR=(Array.isArray(o)?o:[]).filter(x=>Array.isArray(x)&&SKRE.test(x[1])).map(x=>[String(x[0]),x[1]]);vis()}
    const v=aiFane==='aipro'?skAlle().find(x=>x.w.toLowerCase()===aiValgt.toLowerCase()):skVelg();if(!v)return;const les=async x=>{const o=JSON.parse(await desk.fs.readFile('aisaker:'+v.r+x));if(o)SKD.set(v.r,{...o,L:(Array.isArray(o.L)?o.L:[]).filter(q=>q&&q.nr>0).map(q=>({...q,t:String(q.t),merk:Array.isArray(q.merk)?q.merk.map(String):[]}))})};
    // Det forrige svaret først, så noe står der med en gang.
    if(!SKD.has(v.r)){await les('');if(SKD.has(v.r))vis()}
    try{await les('|ny');skFeil=''}catch(e){skFeil=/404/.test(e?.message)?'borte':'nett'}
  }catch{SKR||=[];skFeil='nett'}finally{skHenter=false;vis();if(page==='ai'&&aiFane==='aisak'&&skVelg()&&!SKD.has(skVelg().r)&&!skFeil)setTimeout(skHent)}
}
setInterval(skHent,6e4);
const skHar=(x,m)=>x.merk.some(q=>q.toLowerCase()===m),skNaar=x=>x.lukket?`${x.ikke?'Closed':'Fixed'} ${aySiden(x.slutt||x.endret)}`:`Opened ${aySiden(x.laget)}`;
const skRad=x=>`<li><button data-do="sakapne" data-id="${x.nr}" aria-pressed="${skId===x.nr}"><small>#${x.nr}</small><b class="el">${esc(x.t)}</b>${x.lukket?'':skHar(x,'fixing')?`<span class="ayp ay-jobb">${ic('git-branch')}Being fixed</span>`:skHar(x,'confirmed')?`<span class="ayp ay-tur">${ic('check')}Confirmed</span>`:x.merk[0]?`<span class="ayp">${esc(x.merk[0].slice(0,24))}</span>`:''}<time>${skNaar(x)}</time></button></li>`;
function aySakFane(){
  if(!own||demo)return`<section>${tomSide('git-branch','Only in the app','In the app on your PC, this shows the GitHub issues of your projects.')}</section>`;const v=skVelg();
  if(!v)return`<section>${SKR?tomSide('git-branch','No project on GitHub yet','A project shows up here when its folder is connected to GitHub.',`<button class="bt" data-do="sakny">${ic('plus')}Add one by name</button>`):'<p class="m empty" role="status">Finding your projects…</p>'}</section>`;
  const D=SKD.get(v.r),topp=`<div class="sktopp"><button class="bt" data-do="sakvelg" id="sakvelg" aria-haspopup="menu">${ic('folder')}${esc(v.w)}${ic('chevron-down')}</button><span class="m">${esc(v.r)}</span></div>`;
  if(!D)return`<section class="ay">${topp}${skFeil?tomSide('git-branch',skFeil==='borte'?'Can’t read this project':'Couldn’t reach GitHub',skFeil==='borte'?'It is private, or it has another name now. MAYA can only read public projects.':'MAYA tries again by itself in a minute.'):'<p class="m empty" role="status">Reading the issues…</p>'}</section>`;
  const rang=x=>skHar(x,'fixing')?0:skHar(x,'confirmed')?1:2,A=D.L.filter(x=>!x.lukket).sort((a,b)=>rang(a)-rang(b)||b.nr-a.nr),F=D.L.filter(x=>x.lukket).sort((a,b)=>b.slutt-a.slutt),paa=aiFlere.has('sakf');
  return`<section class="ay">${topp}<h2 class="skh">Open<span>${A.length}</span></h2>${A.length?`<ul class="skl">${A.map(skRad).join('')}</ul>`:empty(F.length?'Everything is fixed.':'No issues here.')}
   ${F.length?`<button class="bt skf" data-do="aiflere" data-id="sakf" aria-expanded="${paa}">${ic('check')}${F.length}${D.mer?'+':''} fixed${ic('chevron-down')}</button>${paa?`<ul class="skl">${F.map(skRad).join('')}</ul>`:''}`:''}</section>`;
}
/* ---------- Én sak ---------- */
// Åpnes saken fra en samtale, går du tilbake til den når du lukker.
let skFra='';
async function skApne(nr,rep){
  const v=rep?{r:rep}:skVelg();if(!v)return;skFra=rep?acId:'';nyLukk();npLukk();acLukk();skId=+nr;const r=v.r;skSak={r,x:SKD.get(r)?.L.find(x=>x.nr===skId)||null,D:null,feil:false};skTegn();$('skp').focus({preventScroll:true});draw();const S=skSak;
  try{const o=JSON.parse(await desk.fs.readFile(`aisak:${r}#${skId}`));if(S===skSak){S.D={...o,K:(Array.isArray(o.K)?o.K:[]).filter(Array.isArray)};skTegn()}}catch{if(S===skSak){S.feil=true;skTegn()}}
}
function skLukk(){if(!skId)return;const n=skId,f=skFra;skId=0;skSak=null;skFra='';skTegn();if(f&&/^#ai(\/|$)/.test(location.hash))return acApne(f);if(page==='ai')draw();document.querySelector(`[data-do=sakapne][data-id="${n}"]`)?.focus({preventScroll:true})}
function skTegn(){
  let e=$('skp');if(!skId){e?.remove();return}if(!e){e=document.createElement('aside');e.id='skp';e.tabIndex=-1;e.setAttribute('aria-label','Issue');e.innerHTML='<header></header><div class="acr"></div>';document.body.append(e);acPlass()}
  const{x,D,feil,r}=skSak,bit=(av,t,b)=>`<article class="skb"><small><b>${esc(av||'Someone')}</b><time>${t?aiNaarT(t):''}</time></small>${b?acTekst(b):'<p class="m">No text.</p>'}</article>`;
  e.firstChild.innerHTML=`<h2>#${skId}</h2><a class="bt" href="https://github.com/${esc(r)}/issues/${skId}" target="_blank" rel="noopener">${ic('arrow-up-right')}Open on GitHub</a><button class="bt ikon" data-do="saklukk" aria-label="Close" title="Close">${ic('x')}</button>`;
  e.lastChild.innerHTML=`<h2>${esc(D?.t||x?.t||'')}</h2>${x?`<p class="m">${skNaar(x)}</p>`:''}${D?bit(D.av,D.laget,D.b)+D.K.map(k=>bit(k[0],k[1],k[2])).join('')+(D.n>D.K.length?'<p class="m">The rest is on GitHub.</p>':''):feil?'<p class="m">Couldn’t reach GitHub. Try again in a moment.</p>':'<p class="m" role="status">Reading the issue…</p>'}`;
}
function skNy(){
  $('dlg').innerHTML=`<form class="f" id="skny"><h2>Add a project from GitHub</h2><p class="m">It has to be public. Write it the way GitHub does.</p><input class="in" id="sknavn" placeholder="owner/project" aria-label="Owner and project" autocomplete="off" spellcheck="false"><p class="er" id="skner" role="alert"></p><div class="end"><button type="button" class="bt" data-do="close">Cancel</button><button class="bt bk">Add</button></div></form>`;$('dlg').showModal();
}
document.addEventListener('submit',e=>{if(e.target.id!=='skny')return;e.preventDefault();const r=$('sknavn').value.trim().replace(/^https?:\/\/github\.com\//i,'').split('/').slice(0,2).join('/').replace(/\.git$/,'');if(!SKRE.test(r)){$('skner').textContent='Write it like owner/project.';return}
  const E=skS().egne||[];store.sakrep={r,egne:skAlle().some(x=>x.r.toLowerCase()===r.toLowerCase())?E:[...E,r].slice(-30)};store.sakrep.r=skAlle().find(x=>x.r.toLowerCase()===r.toLowerCase()).r;save();$('dlg').close();skFeil='';draw();skHent()});
const SKSDO={sakapne:n=>skApne(n),saklukk:skLukk,sakny:skNy,sakvelg:()=>{const b=$('sakvelg').getBoundingClientRect(),v=skVelg();meny([...skAlle().slice(0,12).map(x=>[x.r===v.r?'check':'folder',x.w===x.r.split('/')[1]?x.w:`${x.w} (${x.r.split('/')[1]})`,()=>{store.sakrep={...skS(),r:x.r};save();skLukk();skFeil='';draw();skHent()}]),null,['plus','Add one by name',skNy],...((skS().egne||[]).includes(v.r)?[['trash-2',`Take away ${v.w}`,()=>{store.sakrep={egne:skS().egne.filter(x=>x!==v.r)};save();draw();skHent()}]]:[])],b.left,b.bottom+6)}};
document.addEventListener('keydown',e=>{if(skId&&e.key==='Escape'&&!$('dlg').open&&!$('smeny')){e.preventDefault();skLukk()}});
addEventListener('hashchange',()=>{if(!/^#ai(\/|$)/.test(location.hash))skLukk()});
function renskSak(s){const x=s.sakrep;if(x===undefined)return;if(!loggObj(x)){delete s.sakrep;return}s.sakrep={...(SKRE.test(x.r)?{r:x.r}:{}),egne:(Array.isArray(x.egne)?x.egne:[]).filter(r=>typeof r==='string'&&SKRE.test(r)).slice(0,30)}}
