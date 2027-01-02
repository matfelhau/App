/* AI: ta med en chat fra PC-en til skyen (Mathias valgte A 2.1.2027, natt-500: ai-skyvidere). Byggearket er runde5/sky.md, del 5. Settes inn etter skychat.js av build.py.
   Claude i den gamle chatten skriver oppsummeringen. Det bruker kvote, så det skjer først når du trykker Read eller Start. Den går i teksten til den nye chatten, aldri som en fil. */
// CVD={id, F: filene (sxcFiler), sum: oppsummeringen, st: '', 'skriver', 'ok' eller 'selv', t: da Claude ble bedt om den, vil: det som venter på å starte, les: du trykket Read, feil}
let CVD=null,cvdTikker=false;
const CVDBE='I’m going on with this in a new chat in the cloud. Write a summary for it: what we want, what is done, what is left, which files matter, and what we decided. Keep it short. Leave out keys, passwords and folder paths. Don’t change anything now, and answer with only the summary.';
const cvdHer=()=>!!CVD&&CVD.id===acId&&!acFunn,cvdKan=()=>own&&!demo&&acId?.[0]==='c'&&!!acD&&!['ser','borte','flyttet'].includes(acD.kan)&&!ovsEr(acId)&&!!aiW2(acId);
const cvdIkon=()=>cvdKan()?`<button class="bt ikon" data-do="cvdapne" aria-expanded="${cvdHer()}" aria-label="Continue in the cloud" title="Continue in the cloud">${ic('cloud')}</button>`:'';
// Står i den gamle chatten, også etter at den i skyen er tatt bort fra listen.
function cvdSpor(){const v=(SXC.V||[]).findLast(v=>v[0]===acId&&(!v[3]||v[3]==='ok'));if(!v)return'';const t=`${ic('cloud')}Continued in the cloud ${dag2(v[1])}${klok(v[1])}`;return SXC.L.some(x=>x.nr===v[2])?`<button class="cvds" data-do="sxcapne" data-id="${v[2]}">${t}</button>`:`<p class="cvds">${t}</p>`}
function cvdHtml(){
  const S=CVD,F=S.F,n=F.V.size;
  return`<header><h3>Continue in the cloud</h3><button class="bt ikon" data-do="cvdlukk" aria-label="Close" title="Close">${ic('x')}</button></header>${F.leser||F.feil?sxcFilLinje(F):F.L.length?n?sxcFilLinje(F):`<p class="sxcx">${ic('git-branch')}<button class="under" data-do="sxcfiler">No files</button><span class="m">go with it</span></p>`:''}<div class="cvdo">${ic('list')}<span>Summary of this chat${S.st==='selv'?'<small>From your last messages. Claude couldn’t write it.</small>':''}</span>${S.st==='skriver'?`<span class="m">${aySpinn}Claude is writing it</span>`:`<button class="bt" data-do="cvdles"${S.st?'':' title="Claude writes it first. That uses your Claude plan"'}>Read</button>`}</div>${S.feil?`<div class="sxcf">${sxcFeilHtml(S.feil)}</div>`:''}`;
}
function cvdTegn(){
  const F=document.querySelector('#aich>footer');if(!F)return;let e=F.querySelector('.cvd');if(!cvdHer())return void e?.remove();if(!e){e=document.createElement('section');e.className='cvd';e.setAttribute('aria-label','Continue in the cloud');F.prepend(e)}
  const h=cvdHtml();if(e.sxH===h)return;const f=e.contains(document.activeElement)&&document.activeElement.dataset.do;e.sxH=h;e.innerHTML=h;if(f)(e.querySelector(`[data-do=${f}]`)||$('acf'))?.focus({preventScroll:true});
}
const cvdLaas=()=>cvdHer()&&!!CVD.vil;
// Linjen og knappen i feltet når delen er åpen.
function cvdFot(f){
  if(!cvdHer())return f;const S=CVD,o={t:S.feil?'Start again':'Start in the cloud',i:'cloud',spill:!!playing()};if(o.spill)return{...o,v:sfV('','Close the game to start'),av:true};
  if(S.vil)return{...o,v:S.starter?sfV(aySpinn,'Starting'):sfV(aySpinn,'Starts when the summary is ready',{kort:'Summary first',k:'<button class="sfu" data-do="cvdstopp">Cancel</button>'}),av:true};
  if(cblIds(S.id).length)return{...o,v:sfV('','Pictures can’t go to the cloud yet',{kort:'No pictures yet'}),av:true};return{...o,v:ntkEtter(S.id).length&&ntkMed(S)?sfV('','Starts a new chat, and takes what waits for this one',{kort:'Starts a new chat'}):sfV('','Starts a new chat'),av:!!S.F.leser||!!S.F.feil};
}
async function cvdApne(){
  if(!cvdKan())return;if(cvdHer())return cvdLukk();if(!SXC.paa)return sxcKoble();if(playing())return void say(ACNEI.spill);if(CVD?.vil)return void say('Another chat is on its way to the cloud. Wait until it has started.');
  const S=CVD={id:acId,F:{leser:true,L:[],V:new Set},sum:'',st:'',vil:null,feil:null};acTegn();$('acf')?.focus({preventScroll:true});const F=await sxcFiler(S.id);if(CVD!==S)return;if(SXCLAGER[F.st]){CVD=null;if(acId===S.id)acTegn();return void say(SXCLAGER[F.st])}S.F=F;if(acId===S.id)acTegn();
}
// Det som venter på chatten, holdes så lenge, og slippes når det ikke ble noe av.
const cvdSlipp=S=>{if(S?.E?.length)ntkSlipp(S);if(S)S.E=[]};
function cvdLukk(){if(!CVD||CVD.starter)return;cvdSlipp(CVD);CVD=null;acTegn();document.querySelector('[data-do=cvdapne]')?.focus({preventScroll:true})}
/* ---------- Oppsummeringen ---------- */
// Får ikke Claude skrevet den, lager MAYA en av det du sist ba om, og filene som er endret. Da står det.
const cvdSelv=d=>{const S=Array.isArray(d?.S)?d.S:[],M=S.filter(m=>m[0]==='m'&&typeof m[1]==='string'&&!acLik(m[1],CVDBE)).slice(-3).map(m=>'- '+m[1].trim().replace(/\s+/g,' ').slice(0,1500)),c=S.findLast(m=>m[0]==='c'),E=(Array.isArray(d?.E)?d.E:[]).map(f=>f?.[1]||f?.[0]).filter(f=>typeof f==='string').slice(0,30);return[M.length?'What I asked for:\n'+M.join('\n'):'',c?'The last answer:\n'+String(c[1]).trim().slice(0,4e3):'',E.length?'Files that were changed:\n'+E.map(f=>'- '+f).join('\n'):''].filter(Boolean).join('\n\n')};
function cvdFaatt(S,t,st){if(CVD!==S)return;S.sum=t.trim().slice(0,2e4);S.st=st;if(acId===S.id)acTegn();if(S.vil)return cvdGaa();if(S.les&&cvdHer()&&!$('dlg').open){S.les=false;cvdVis()}}
async function cvdSkriv(){
  const S=CVD;if(!S||S.st)return;S.st='skriver';S.t=Date.now();acTegn();const s=await flgTil(S.id,CVDBE);if(CVD!==S||s==='sender'||s==='koe')return;if(s==='spill'){S.st='';S.vil=null;cvdSlipp(S);if(acId===S.id)acTegn();return void say(ACNEI.spill)}
  let d=null;try{d=await acLes('aichat',S.id)}catch{}cvdFaatt(S,cvdSelv(d),'selv');
}
// Leser chatten og ser om svaret på be er kommet. null: ikke ennå. Tekst: svaret. false: det kom ikke noe svar, og d er samtalen.
async function cvdLes(S,be){
  const d=await acLes('aichat',S.id),L=Array.isArray(d.S)?d.S:[],r=AINAA?.L.find(r=>r.id===S.id),i=L.findLastIndex(m=>m[0]==='m'&&acLik(m[1],be)&&(!m[2]||m[2]>S.t-6e4)),c=i<0?null:L.slice(i+1).findLast(m=>m[0]==='c');S.d=d;
  if(['sender','ko','ser'].includes(d.kan)||d.iGang||(d.koe||[]).some(x=>acLik(x.tekst,be)&&['venter','sendes','prover','styres'].includes(x.st))||(d.spor||[]).length){S.stille=0;return null}
  // Loggen kan være et øyeblikk etter, så et manglende svar tror vi på først når det har vært stille litt.
  if(c&&String(c[1]).trim())return skIChat(String(c[1]),S.id);if(['feil','stoppet','angret'].includes(d.send?.st))return false;S.stille=(S.stille||0)+1;return S.stille>=8?false:null;
}
async function cvdSe(){
  const S=CVD;if(!S||S.st!=='skriver'||!S.t||cvdTikker||playing()||Date.now()-S.t<1500)return;cvdTikker=true;if(S.vil&&S.E?.length&&Date.now()-(S.h||0)>6e5)ntkHold(S);
  try{const t=await cvdLes(S,CVDBE);if(CVD!==S||S.st!=='skriver'||t===null)return;t?cvdFaatt(S,t,'ok'):cvdFaatt(S,cvdSelv(S.d),'selv')}catch{}finally{cvdTikker=false}
}
setInterval(cvdSe,1500);
function cvdVis(){const S=CVD;if(!S)return;$('dlg').innerHTML=`<div class="f cvdd"><h2>Summary of this chat</h2><textarea class="in" id="cvdt" maxlength="20000" aria-label="Summary of this chat">${esc(S.sum)}</textarea><div class="end"><button class="bt bk" data-do="close">Done</button></div>${kryss}</div>`;$('dlg').showModal()}
document.addEventListener('input',e=>{if(e.target.id==='cvdt'&&CVD)CVD.sum=e.target.value});
/* ---------- Starte ---------- */
const cvdNavn=F=>JSON.stringify(F.L.map(x=>[x[0],x[1],x[2]]));
async function cvdStart(){
  const S=CVD,id=acId,rent=(acUtk.get(id)||'').trim();if(!cvdHer()||!rent||S.vil||S.spor||S.F.leser||S.F.feil||cblIds(id).length||playing()||acKlikk>1)return;const V={t:svdMed(id,rent),rent,apen:false};S.feil=null;
  if(!ntkMed({id})){S.feil=['Something that waits for this chat can’t go with it','Remove it from Now, or let this chat finish first.'];return acTegn()}
  // Spørsmålet om et åpent lager kommer før noe annet, mens du fortsatt er her.
  if(S.F.V.size){S.spor=true;let a='ukjent';try{a=await desk.fs.readFile('skychatapen:'+id)}catch{}S.spor=false;if(CVD!==S)return;if(a!=='nei')return sxcSporr({a,n:S.F.V.size},()=>{if(CVD!==S||S.vil)return;V.apen=true;cvdSett(S,V)})}cvdSett(S,V);
}
function cvdSett(S,V){S.vil=V;S.E=ntkEtter(S.id).map(v=>v.nr);S.holdt=ntkHold(S);if(acId===S.id)acTegn();if(S.st==='ok'||S.st==='selv')cvdGaa();else cvdSkriv()}
const cvdTit=id=>{try{return aiTitRen(id)||''}catch{return''}}; // en gammel chat står ikke alltid i listen
async function cvdGaa(){
  const S=CVD,V=S?.vil;if(!V||S.starter)return;S.starter=true;if(acId===S.id)acTegn();let r,F=S.F;const slutt=f=>{S.starter=false;S.vil=null;S.feil=f;if(r?.st!=='uviss')cvdSlipp(S);if(acId===S.id)acTegn();else if(f)say(`${f[0]}. ${f[1]}`)};
  if(!await S.holdt)return slutt(['What waits for this chat has changed','Nothing was started.']);
  // Claude kan ha endret noe etter at du så listen. Er det andre filer nå, ser du dem først.
  if(F.L.length||F.h){const N=await sxcFiler(S.id);if(N.feil||SXCLAGER[N.st])return slutt(['MAYA couldn’t read the changes','Nothing was started.']);const samme=cvdNavn(N)===cvdNavn(F);N.V=new Set(N.L.filter(x=>!x[2]&&(F.V.has(x[0])||!x[3]&&!F.L.some(y=>y[0]===x[0]))).map(x=>x[0]));S.F=F=N;if(!samme)return slutt(['The files changed','Look at the list, and start again.'])}
  r=await sxcKall({id:S.id,w:aiW2(S.id),tekst:V.t,tit:cvdTit(S.id)||V.rent.split('\n')[0],foran:S.sum?'Claude wrote this summary of the chat I had on my PC:\n'+S.sum+'\n\nGo on with this:':'',videre:true,...(S.E.length?{etter:S.E}:{})},F.V.size?F:null,V.apen);
  if(r.st==='ok'){CVD=null;avtHent();acTom(S.id,V.rent);acSit.delete(S.id);beVekk(S.id);await sxcHent();if(page==='ai')draw();if(acId===S.id){acTegn();const R=document.querySelector('#aich .acr');if(R)R.scrollTop=R.scrollHeight;return}return void say(`Claude goes on in the cloud, in ${aiW(aiW2(S.id))}.`)}
  if(r.st==='apent'){slutt(null);return sxcSporr(r,()=>{if(CVD!==S||S.vil)return;cvdSett(S,{...V,apen:true})})}slutt(sxcFeilTa(r));sxcHent();
}
document.addEventListener('keydown',e=>{if(e.key!=='Escape'||!cvdHer()||$('dlg').open||$('smeny')||document.querySelector('.sfp')||!e.target.closest?.('#aich>footer'))return;e.preventDefault();e.stopImmediatePropagation();if(!CVD.vil)cvdLukk()},true);
const CVDDO={cvdapne:cvdApne,cvdlukk:cvdLukk,cvdles:()=>{const S=CVD;if(!S)return;if(S.st==='ok'||S.st==='selv')return cvdVis();if(playing())return void say(ACNEI.spill);S.les=true;cvdSkriv()},cvdstopp:()=>{if(!CVD?.vil||CVD.starter)return;CVD.vil=null;cvdSlipp(CVD);acTegn();$('acf')?.focus({preventScroll:true})}};
