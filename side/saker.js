/* AI-siden, fanen Issues: sakene og pull requests på GitHub i prosjektet du velger, og hver sak til å lese. Settes inn foran start.js av build.py.
   Titler og tekst er skrevet av andre. De vises som ren tekst, og ingenting i dem blir til kode, bilder eller lenker. */
// store.sakrep={r: lageret du valgte sist, egne: [lagre du skrev inn selv], eldst: 1 når de eldste svarene står øverst}. SKR=[[prosjekt, lager]] fra mappene til øktene dine. SKD={lager: svaret fra core.js}.
let skProT=0,skProN='',SKR=null,skId=0,skSak=null;const SKD=new Map,skHenter=new Set,skFeil=new Map,skS=()=>loggObj(store.sakrep)?store.sakrep:{},SKRE=/^[a-z\d](?:[a-z\d-]{0,38})\/(?!\.{1,2}$)[\w.-]{1,100}$/i;
const skAlle=()=>{const M=new Map;for(const[w,r]of[...(SKR||[]),...(skS().egne||[]).map(r=>[r.split('/')[1],r])])if(!M.has(r.toLowerCase()))M.set(r.toLowerCase(),{w,r});return[...M.values()]};
const skVises=()=>aiFane==='aisak'||pjsI(),skVelg=()=>{if(pjsI())return pjsLager();const L=skAlle(),v=skS().r;return L.find(x=>x.r===v)||L[0]||null};
const skRep=async()=>{const o=JSON.parse(await desk.fs.readFile('airepoer:'));skTa(o);sistGjem('lagrene',SKR)},skTa=o=>{SKR=(Array.isArray(o)?o:[]).filter(x=>Array.isArray(x)&&SKRE.test(x[1])).map(x=>[String(x[0]),x[1]])};
const skRen=o=>({...o,prov:psjRens(o.prov),L:(Array.isArray(o.L)?o.L:[]).filter(q=>q&&q.nr>0).map(q=>({...q,t:String(q.t),merk:Array.isArray(q.merk)?q.merk.map(String):[]}))}),skLes=async(r,x)=>{const o=JSON.parse(await desk.fs.readFile('aisaker:'+r+x));if(o){o.prov||=SKD.get(r)?.prov;SKD.set(r,skRen(x==='|ny'?{...o,tid:Date.now()}:{...o,tid:SKD.get(r)?.tid}));skHusk(r);skfRydd(r)}};
// Listen fra sist gang, så sakene og tallet på fanen står der med en gang også etter en omstart. Av en lang liste huskes de åpne og de siste som ble lukket.
const skGml=new Set,skSett=new Map;
function skHusk(r){const D=SKD.get(r),v=D.L.length<150?D:{...D,L:[...D.L.filter(x=>!x.lukket),...D.L.filter(x=>x.lukket).sort((a,b)=>b.slutt-a.slutt).slice(0,40)]},h=JSON.stringify(v);if(h.length<8e4&&h!==skSett.get(r)){skSett.set(r,h);sistGjem('saker:'+r,v)}}
function skSist(r){if(SKD.has(r)||skSett.has(r)||!own||demo)return;skSett.set(r,'');const v=sistTa('saker:'+r);if(Array.isArray(v?.L)){SKD.set(r,skRen(v));skGml.add(r)}}
// Hvert lager har sin egen henting og sin egen feil, så ett som er tregt eller borte, ikke stopper et annet.
async function skHent(){
  if(!own||demo||page!=='ai'||!skVises()||aiHer()||beT()||roBorte()||playing())return;const vis=()=>{if(page==='ai'&&skVises())soft()};
  if(!SKR){if(skHenter.has('*'))return;skHenter.add('*');try{await skRep()}catch{SKR||=[]}finally{skHenter.delete('*')}vis()}
  const v=skVelg();if(!v||skHenter.has(v.r))return;const r=v.r;skHenter.add(r);
  // Det forrige svaret først, så noe står der med en gang.
  try{if(!SKD.has(r)||skGml.delete(r)){await skLes(r,'');if(SKD.has(r))vis()}await skLes(r,'|ny');skFeil.delete(r);skOppdater();if(skPull)await psjLes(r)}catch(e){skFeil.set(r,/404/.test(e?.message)?'borte':'nett')}
  finally{skHenter.delete(r);vis();skfSjekk();if(page==='ai'&&skVises()&&skVelg()&&skVelg().r!==r&&!SKD.has(skVelg().r)&&!skFeil.has(skVelg().r))setTimeout(skHent)}
}
setInterval(skHent,6e4);roNaar(skHent);
// Sakene i de fire prosjektene du brukte sist, hentes også mens du er et annet sted i MAYA, så de er klare når du kommer. Sier GitHub nei, venter vi en time, og et lager vi ikke får lese, står over et døgn.
const SKBAK=new Map;let skBakT=0,skBaker=false;
async function skBak(){
  if(skBaker||!own||demo||!loaded||playing()||iVente(skBakT,36e5))return;skBaker=true;
  try{await skRep();const v=skVelg()?.r,L=[...new Set([v,...skAlle().map(x=>x.r)].filter(Boolean))].slice(0,4);for(const r of L){if(iVente(SKBAK.get(r)||0,864e5)||playing())continue;SKBAK.set(r,Date.now()+18e5);try{if(!SKD.has(r))await skLes(r,'');await skLes(r,'|ny')}catch(e){if(/404/.test(e?.message))SKBAK.set(r,Date.now()+864e5);else{skBakT=Date.now()+36e5;break}}}if(page==='ai'&&skVises())soft()}
  catch{skBakT=Date.now()+36e5}finally{skBaker=false}
}
setTimeout(skBak,2e4);setInterval(skBak,3e5);
const skHar=(x,m)=>x.merk.some(q=>q.toLowerCase()===m),skNaar=x=>x.lukket?`${x.pr===2?'Merged':x.pr||x.ikke?'Closed':'Fixed'} ${aySiden(x.slutt||x.endret)}`:`Opened ${aySiden(x.laget)}`;
const skRad=(x,r)=>{const psj=psjMerke(x,r),gal=psjMerke(x,r,true),hale=`<time>${skNaar(x)}</time><span class="skn"${x.n>0?` role="img" aria-label="${fl(x.n,'reply','replies')}">${ic('message-circle')}${x.n}`:'>'}</span>`;return`<li${gnISak(x)||gal?` class="${[gnISak(x)?'gns':'',gal?'psjr':''].filter(Boolean).join(' ')}"`:''}><button data-do="sakapne" data-id="${x.nr}" aria-pressed="${skId===x.nr}"><small>#${x.nr}</small><b class="el">${esc(x.t)}</b>${x.lukket?'':x.ut?'<span class="ayp">Draft</span>':skHar(x,'fixing')?`<span class="ayp ay-jobb">${ic('git-branch')}Being fixed</span>`:skHar(x,'confirmed')?`<span class="ayp ay-ok">${ic('check')}Confirmed</span>`:x.merk[0]?`<span class="ayp">${esc(x.merk[0].slice(0,24))}</span>`:''}${gnISak(x)?gnPrikk(1,'New'):''}${psj}${gal?'':hale}</button>${gal?gal+hale:''}${skfRad(x,r)}</li>`};
// Hva listen viser: saker eller pull requests. Valget huskes bare til MAYA lukkes.
let skPull=false;const skType=D=>D.L.filter(x=>!x.pr===!skPull);
function aySakFane(){
  if(!own||demo)return`<section>${tomSide('git-branch','Only in the app','In the app on your PC, this shows the GitHub issues of your projects.')}</section>`;const v=skVelg();
  if(!v)return`<section>${SKR&&pjsI()?tomSide('git-branch','Not on GitHub','Issues show up here when the folder of this project is connected to GitHub.'):SKR?tomSide('git-branch','No project on GitHub yet','A project shows up here when its folder is connected to GitHub.',`<button class="bt" data-do="sakny">${ic('plus')}Add one by name</button>`):'<p class="m empty" role="status">Finding your projects…</p>'}</section>`;
  skSist(v.r);const D=SKD.get(v.r),ant=p=>D?.L.filter(x=>!x.lukket&&!x.pr===!p).length||0,topp=`<div class="sktopp">${pjsI()?'':`<button class="bt" data-do="sakvelg" id="sakvelg" aria-haspopup="menu">${ic('folder')}${esc(v.w)}${ic('chevron-down')}</button>`}<div class="ss" role="group" aria-label="Show">${[['','Issues'],['1','Pull requests']].map(([k,t])=>`<button data-do="saktype" data-id="${k}" aria-pressed="${skPull===!!k}">${t}${ant(k)?`<span class="m">${ant(k)}</span>`:''}</button>`).join('')}</div><span class="m">${esc(v.r)}</span></div>`;
  if(!D)return`<section class="ay">${topp}${skFeil.has(v.r)?tomSide('git-branch',skFeil.get(v.r)==='borte'?'Can’t read this project':'Couldn’t reach GitHub',skFeil.get(v.r)==='borte'?'It is private, or it has another name now. MAYA can only read public projects.':'MAYA tries again by itself in a minute.'):'<p class="m empty" role="status">Reading from GitHub…</p>'}</section>`;
  const gml=skFeil.get(v.r)==='nett'?`<p class="m skgml" role="status">${ic('wifi-off')}Couldn’t reach GitHub.${D.tid>0&&D.tid<=Date.now()?` This is from ${key(new Date(D.tid))===key(new Date)?'':fmt(new Date(D.tid),SH)+', '}${klok(D.tid)}.`:''}</p>`:'',rang=x=>skHar(x,'fixing')?0:skHar(x,'confirmed')?1:2,T=skType(D),A=T.filter(x=>!x.lukket).sort((a,b)=>rang(a)-rang(b)||b.nr-a.nr),F=T.filter(x=>x.lukket).sort((a,b)=>b.slutt-a.slutt),paa=aiFlere.has('sakf');
  return`<section class="ay">${topp}${gml}${nskFelt(v.r)}${A.length?`<h2 class="skh">Open<span>${A.length}</span></h2><ul class="skl">${A.map(x=>skRad(x,v.r)).join('')}</ul>`:F.length?skPull?tomSide('circle-check','Nothing is open','Every pull request is closed.','','tmok'):tomSide('circle-check','Nothing to fix','Every issue is closed.','','tmok'):skPull?tomSide('git-branch','No pull requests yet','They show up here from GitHub.'):tomSide('circle-check','No issues yet','They show up here from GitHub.')}
   ${F.length?`<button class="bt skf" data-do="aiflere" data-id="sakf" aria-expanded="${paa}">${ic('check')}${F.length}${D.mer?'+':''} ${skPull?'closed':'fixed'}${ic('chevron-down')}</button>${paa?`<ul class="skl">${F.map(x=>skRad(x,v.r)).join('')}</ul>`:''}`:''}</section>`;
}
/* ---------- Én sak ---------- */
// Veien inn til saken, når den er åpnet fra en samtale eller en annen sak: [{id: økta, y: hvor langt ned du var}] eller [{S: saken, y}]. Tilbake, Escape og klikk utenfor går ett steg. Krysset lukker alt.
let skSti=[];const skY=()=>document.querySelector('#skp .acr,#aich .acr')?.scrollTop||0,skBred=()=>!!skSti[0]?.id;
// Leser saken inn i panelet. Svarer om alt er med. Det som er hentet i bakgrunnen, kommer med en gang.
async function skInn(S,x){
  let o=null;try{o=JSON.parse(await desk.fs.readFile(`aisak:${S.r}#${S.nr}${x}`))}catch(e){if(!x)throw e}if(!o||S!==skSak)return!!o&&o.hel!==false;
  const D={...o,K:(Array.isArray(o.K)?o.K:[]).filter(Array.isArray)};if(JSON.stringify(D)!==JSON.stringify(S.D)){S.D=D;S.feil=false;skTegn()}return o.hel!==false;
}
// Listen er hentet på nytt mens en sak er åpen. Er den endret, vises det nye.
const skOppdater=async()=>{const S=skSak;if(!S?.D)return;S.x=SKD.get(S.r)?.L.find(x=>x.nr===S.nr)||S.x;if(!await skInn(S,'|lager').catch(()=>true)&&S===skSak)skInn(S,'').catch(()=>{})};
async function skApne(nr,rep){
  const v=rep?{r:rep}:skVelg();if(!v||rep&&skSak&&skSak.r===rep&&skSak.nr===+nr)return;const y=skY();if(!rep)skSti=[];else if(skSak)skSti=[...skSti.slice(-9),{S:skSak,y}];else skSti=acId?[{id:acId,y}]:[];nyLukk();npLukk();acLukk();skId=+nr;const r=v.r;if(r.toLowerCase()===ATREP&&gnSak(SKD.get(r)?.L.find(x=>x.nr===skId)))gnSett('issue-'+skId);skSak={r,nr:skId,x:SKD.get(r)?.L.find(x=>x.nr===skId)||null,D:null,feil:false};skTegn();$('skp').focus({preventScroll:true});draw();const S=skSak;
  if(!await skInn(S,'|lager'))try{await skInn(S,'')}catch{if(S===skSak){S.feil=true;skTegn()}}
}
// Ett steg tilbake, til samme sted i teksten.
function skLukk(){
  if(!skId)return;const f=skSti.pop();if(!f||!/^#ai(\/|$)/.test(location.hash))return skLukkAlt();
  if(f.S){skSak=f.S;skId=f.S.nr;skTegn();document.querySelector('#skp .acr').scrollTop=f.y;return $('skp').focus({preventScroll:true})}
  skId=0;skSak=null;skSti=[];skTegn();acApne(f.id);const R=document.querySelector('#aich .acr');if(R)R.scrollTop=f.y;
}
function skLukkAlt(){
  if(!skId)return;const n=skId;skId=0;skSak=null;skSti=[];skTegn();if(page==='ai')draw();document.querySelector(`[data-do=sakapne][data-id="${n}"]`)?.focus({preventScroll:true});
}
// Signaturen verktøyene legger nederst, sier ingenting om saken. #12 og hele adresser til saker i samme lager blir til knapper som åpner dem her.
const SKSIGN=/(?:^|\n)[ \t]*(?:(?:-{3,}|\*{3,}|_{3,})[ \t]*|[_*]{0,2}(?:🤖[ \t]*)?Generated (?:by|with)[ \t]+(?:\[[^\]\n]{1,60}\]\([^)\s]{1,300}\)|(?:Claude Code|Claude|Codex)\b)[^\n]{0,40}|https:\/\/claude\.ai\/code\S*[ \t]*|Co-Authored-By:[^\n]{0,200}|)$/i;
const skRens=t=>{t=String(t||'').trimEnd();let f=t;for(let i=0;i<12;i++){const n=f.replace(SKSIGN,'').trimEnd();if(n===f)break;f=n}return/Generated (?:by|with)|claude\.ai\/code|Co-Authored-By/i.test(t.slice(f.length))?f.trim():t.trim()};
const skTekst=(t,r)=>{const R=r.replace(/[.\-]/g,'\\$&'),lenk=x=>x.replace(new RegExp(`(^|[\\s(])https://github\\.com/${R}/(?:issues|pull)/(\\d{1,7})(?=[\\s).,;:]|$)`,'gi'),'$1#$2').replace(/(^|[\s(])#(\d{1,7})(?![\w-])/g,(_,f,n)=>+n?`${f}[#${n}](https://github.com/${r}/issues/${n})`:_);return acTekst(skRens(t).split(/(```[^]*?(?:```|$)|`[^`\n]+`)/).map((x,i)=>i%2?x:lenk(x)).join(''))};
// #12 i en samtale blir en knapp når prosjektet ligger på GitHub og nummeret finnes der. Kode og ferdige lenker står som de er.
const skIChat=(t,id)=>{if(!t.includes('#'))return t;const w=aiW2r(id),r=w&&(SKR||[]).find(x=>x[0].toLowerCase()===w.toLowerCase())?.[1],L=r&&SKD.get(r)?.L;if(!L)return t;const N=new Map(L.map(x=>[x.nr,x]));
  return t.split(/(```[^]*?(?:```|$)|`[^`\n]+`|\[[^\]\n]*\]\([^)\n]*\))/).map((x,i)=>i%2?x:x.replace(/(^|[\s(])#(\d{1,7})(?![\w-])/g,(h,f,n)=>N.has(+n)?`${f}[#${n}](https://github.com/${r}/${N.get(+n).pr?'pull':'issues'}/${n})`:h)).join('')};
// Den første setningen i et svar, uten tegnene som er for utseendet. Vises på linjen til svaret er åpnet.
const SKFORK=/(?:^|[\s(])(?:kl|ca|nr|bl\.a|f\.eks|osv|dvs|e\.g|i\.e|vs|no|approx)\.$/i;
function skForste(t){
  t=skRens(String(t||'').slice(0,6000));const uten=t.replace(/```[^]*?(?:```|$)/g,'\n\n'),rent=x=>x.replace(/!?\[([^\]\n]*)\]\([^)\n]*\)/g,'$1').replace(/(`+)(.+?)\1/g,'$2').replace(/(\*\*|__|~~)(.+?)\1/g,'$2').replace(/(^|[\s(])([*_])(?=\S)(.+?)\2(?=[\s).,:;!?]|$)/g,'$1$3').replace(/\s+/g,' ').trim();
  // Et sitat er noe andre har skrevet, så teksten etter det går foran.
  const les=q=>{for(const a of uten.split(/\n\s*\n/)){const R=a.split('\n').filter(l=>/[\p{L}\p{N}]/u.test(l)&&(q||!/^\s*>/.test(l)));if(!R.length)continue;
    const start=/^\s*(?:>\s*)*(?:#{1,6}\s+|(?:[-*+]|\d{1,3}[.)])\s+(?:\[[ xX]\]\s*)?|\|)/,egen=start.test(R[0]);let n=1;if(!egen)while(n<R.length&&!start.test(R[n]))n++;
    const s=rent((egen?R[0].replace(start,'').replace(/\s*#+\s*$/,'').replace(/\s*\|\s*/g,' '):R.slice(0,n).join(' ')).replace(/^\s*(?:>\s*)+/,''));if(!s)continue;
    let u='';for(const d of s.split(/(?<=[.!?…])\s+(?=[^\p{Ll}])|(?<=\p{L}{4}[.!?])\s+/u)){u+=(u?' ':'')+d;if(u.length>=12&&!SKFORK.test(u))break}return u.replace(/:$/,'')}return''};
  return les(0)||les(1)||rent(t.replace(/```[^\n]*\n?/g,'').split('\n').find(l=>l.trim())||'')||'No text.';
}
// Ett svar er én linje til du trykker på det. Navnene vises bare når flere har skrevet i saken.
function skSvar(D,r,mangler,feil){
  if(!D.K.length&&!mangler)return'';const eldst=!!skS().eldst,flere=new Set([D.av,...D.K.map(k=>k[0])]).size>1,sett=new Map,L=D.K.map(k=>{const id=`${k[1]}|${k[0]}`,n=sett.get(id)||0;sett.set(id,n+1);return[n?`${id}|${n}`:id,k]});if(!eldst)L.reverse();
  const rest=mangler?`<p class="m skrest">${D.hel===false&&!feil?`Getting ${fl(mangler,'more reply','more replies')}…`:`${fl(mangler,'older reply is','older replies are')} on GitHub.`}</p>`:'';
  return`<div class="sksv"><h3>${fl(D.n>D.K.length?D.n:D.K.length,'reply','replies')}</h3>${L.length>1?`<button class="bt" data-do="sksort" data-sv="sort" aria-haspopup="menu">${eldst?'Oldest':'Newest'} first${ic('chevron-down')}</button>`:''}</div>${eldst?rest:''}<ul class="aisl">${L.map(([id,k])=>{const paa=skSak.aap?.has(id),t=skForste(k[2]),hvem=k[0]||'Someone';
    return`<li><button data-do="sksv" data-id="${esc(id)}" data-sv="${esc(id)}" aria-expanded="${!!paa}"${paa?` aria-label="${esc(t)}"`:''}><span>${paa?'':esc(t)}</span><small>${flere?`<b class="el">${esc(hvem)}</b>`:''}${k[1]?`<time>${aiNaarT(k[1])}</time>`:''}</small>${ic('chevron-down')}</button>${paa?`<div class="skb">${skTekst(k[2],r)||'<p class="m">No text.</p>'}</div>`:''}</li>`}).join('')}</ul>${eldst?'':rest}`;
}
// Saksteksten er kortet til fem linjer. Knappen vises bare når det er mer å lese.
function skMaal(){const a=$('skhele'),b=a?.nextElementSibling;if(!a)return;if(skSak?.hel){b.hidden=false;return}a.classList.add('kort');const mer=a.scrollHeight>a.clientHeight+24;a.classList.toggle('kort',mer);b.hidden=!mer}
addEventListener('resize',()=>{if(skId)skMaal()});
function skTegn(){
  let e=plEl('skp',skId);if(!skId){e?.remove();return}if(!e){e=document.createElement('aside');e.id='skp';e.tabIndex=-1;e.innerHTML='<header></header><div class="acr"></div>';document.body.append(e);acPlass()}
  const{x,D,feil,r}=skSak,pr=D?.pr||x?.pr||0,ut=x?x.ut:D?.ut,tid=t=>t?`<time>${aiNaarT(t)}</time>`:'',L=x?.lukket??D?.lukket,fok=e.contains(document.activeElement)&&document.activeElement.dataset.sv,mangler=D?Math.max(0,D.n-D.K.length):0;
  e.classList.toggle('bred',skBred());const fra=skSti.at(-1);e.setAttribute('aria-label',pr?'Pull request':'Issue');e.firstChild.innerHTML=`${fra?`<button class="bt sktil" data-do="skbak" aria-label="Back to ${fra.id?`${aiNavn(aiW2(fra.id))}, ${aiProg(fra.id)}`:'#'+fra.S.nr}">${ic('chevron-left')}<span class="el">${fra.id?`${aiNavn(aiW2(fra.id))}, ${aiProg(fra.id)}`:'#'+fra.S.nr}</span></button>`:''}<h2>${pr?'Pull request ':''}#${skId}</h2><a class="bt skut" href="https://github.com/${esc(r)}/${pr?'pull':'issues'}/${skId}" target="_blank" rel="noopener" aria-label="Open on GitHub">${ic('arrow-up-right')}<span>Open on GitHub</span></a><button class="bt ikon" data-do="saklukk" aria-label="Close" title="Close">${ic('x')}</button>`;
  e.lastChild.innerHTML=`<h2>${esc(D?.t||x?.t||'')}</h2><p class="m sko">${x||D?`<span class="ayp ${L?'':'ay-ok'}">${ic(L?'check':'git-branch')}${L?pr===2?'Merged':pr||x?.ikke?'Closed':'Fixed':ut?'Draft':'Open'}</span>`:''}${D?`${esc(D.av||'Someone')}${tid(D.laget)}`:x?skNaar(x):''}</p>${D?`<article class="skb skf1${skSak.hel?' hel':''}" id="skhele">${skTekst(D.b,r)||'<p class="m">No text.</p>'}</article><button class="lnk skmer" data-do="skhel" data-sv="hel" aria-controls="skhele" aria-expanded="${!!skSak.hel}" hidden>${skSak.hel?'Show less':`Read the whole ${pr?'pull request':'issue'}`}</button>${skSvar(D,r,mangler,feil)}`:feil?'<p class="m">Couldn’t reach GitHub. Try again in a moment.</p>':'<div class="empty" aria-busy="true" aria-label="Reading from GitHub"></div>'}`;
  skMaal();if(fok)[...e.querySelectorAll('[data-sv]')].find(b=>b.dataset.sv===fok)?.focus({preventScroll:true});
}
function skNy(){
  $('dlg').innerHTML=`<form class="f" id="skny"><h2>Add a project from GitHub</h2><p class="m">It has to be public. Write it the way GitHub does.</p><input class="in" id="sknavn" placeholder="owner/project" aria-label="Owner and project" autocomplete="off" spellcheck="false"><p class="er" id="skner" role="alert"></p><div class="end"><button type="button" class="bt" data-do="close">Cancel</button><button class="bt bk">Add</button></div></form>`;$('dlg').showModal();
}
document.addEventListener('submit',e=>{if(e.target.id!=='skny')return;e.preventDefault();const r=$('sknavn').value.trim().replace(/^https?:\/\/github\.com\//i,'').split('/').slice(0,2).join('/').replace(/\.git$/,'');if(!SKRE.test(r)){$('skner').textContent='Write it like owner/project.';return}
  const E=skS().egne||[];store.sakrep={...skS(),r,egne:skAlle().some(x=>x.r.toLowerCase()===r.toLowerCase())?E:[...E,r].slice(-30)};store.sakrep.r=skAlle().find(x=>x.r.toLowerCase()===r.toLowerCase()).r;save();$('dlg').close();skFeil.clear();draw();skHent()});
const SKSDO={sakfiks:skfStart,skfvent:nr=>{const v=AVT.find(v=>v.nr===+nr);if(!v)return;skLukkAlt();if(pjsI())PJSDO.pjsfane('naa');else salTilPro(v.w,'naa')()},saktype:k=>{skPull=!!k;aiFlere.delete('sakf');draw();if(skPull)skHent()},sakapne:n=>skApne(n),saklukk:skLukkAlt,skbak:skLukk,sakny:skNy,skhel:()=>{skSak.hel=!skSak.hel;skTegn();if(!skSak.hel)document.querySelector('#skp .acr').scrollTop=0},sksv:(k,e)=>{const A=skSak.aap||=new Set;if(!A.delete(k))A.add(k);skTegn()},
  sksort:()=>{const b=document.querySelector('[data-do=sksort]').getBoundingClientRect(),v=!!skS().eldst;meny([['Newest first',false],['Oldest first',true]].map(([t,g])=>['clock',t,()=>{const{eldst,...R}=skS();store.sakrep=g?{...R,eldst:1}:R;save();skTegn()},{valgt:v===g}]),b.left,b.bottom+6)},sakvelg:()=>{const b=$('sakvelg').getBoundingClientRect(),v=skVelg();meny([...skAlle().slice(0,12).map(x=>['folder',x.w===x.r.split('/')[1]?x.w:`${x.w} (${x.r.split('/')[1]})`,()=>{store.sakrep={...skS(),r:x.r};save();skLukkAlt();skFeil.clear();draw();skHent()},{valgt:x.r===v.r}]),null,['plus','Add one by name',skNy],...((skS().egne||[]).includes(v.r)?[['trash-2',`Take away ${v.w}`,()=>{store.sakrep={...skS(),r:undefined,egne:skS().egne.filter(x=>x!==v.r)};delete store.sakrep.r;save();draw();skHent()}]]:[])],b.left,b.bottom+6)}};
addEventListener('hashchange',()=>{if(!/^#ai(\/|$)/.test(location.hash))skLukkAlt()});
function renskSak(s){const x=s.sakrep;if(x===undefined)return;if(!loggObj(x)){delete s.sakrep;return}s.sakrep={...(SKRE.test(x.r)?{r:x.r}:{}),...(x.eldst===1?{eldst:1}:{}),egne:(Array.isArray(x.egne)?x.egne:[]).filter(r=>typeof r==='string'&&SKRE.test(r)).slice(0,30)}}
