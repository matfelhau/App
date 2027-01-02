/* Neste som venter på deg, nederst i chatten rett etter at du har svart (Mathias valgte A 2.1.2027, natt-300: ai-nestespor). Chatten du er i, bytter aldri av seg selv. Settes inn etter radsvar.js av build.py.
   Korte valg kan svares her. Skal du gi lov til noe, må du åpne chatten og lese det først. */
// NWT er chatten du nettopp svarte i, nwtSig er raden som står der nå, og nwtT når den kom.
let NWT='',nwtSig='',nwtT=0,nwtVent='';
const nwtEtter=id=>{NWT=id;nwtSig=''},nwtListe=()=>(AINAA?.L||[]).filter(r=>r.id!==NWT&&r.id!==acId&&!aiVekk(r)&&!aiSkjult(r)&&(rsAlle(r)||rsVent(r))).sort((a,b)=>rsAlle(b)-rsAlle(a)||b.e-a.e);
// Bare når svaret er ett av noen få korte valg, og chatten ikke spør om lov til noe.
const nwtValg=r=>{const V=!rsQ(r)&&rsSpor(r)&&Array.isArray(r.sp.V)?r.sp.V:[];return V.length>1&&V.length<4&&V.every(v=>v.length<=26)&&V.join('').length<=56?V:[]};
function nwtTegn(e){
  if(NWT!==acId)NWT='';const F=e.querySelector(':scope>footer');let n=F.querySelector('.nwt');const L=NWT&&!playing()&&!acFunn?nwtListe():[],r=L[0];if(!r){nwtSig='';n?.remove();return}
  const V=nwtValg(r),k=rsKort(r),h=`${ayLogo(r.id)}<div><small>${L.length>1?`Next, 1 of ${L.length}`:'Next'}</small><b${aiTitHel(r,0)}>${k.html?k.q:esc(k.q)}</b></div><div class="nwtk">${V.map((v,i)=>`<button class="bt" data-do="nwtsvar" data-id="${r.id}|${i}"${nwtVent?' disabled':''}>${esc(v)}</button>`).join('')}<button class="bt ikon" data-do="acapne" data-id="${r.id}" aria-label="Open ${esc(aiTitRen(r.id))}" title="Open the chat">${ic('arrow-right')}</button></div>`,sig=r.id+'|'+k.q;
  if(!n){n=document.createElement('section');n.className='nwt';n.setAttribute('aria-label','Next one waiting for you');F.prepend(n)}if(sig!==nwtSig){nwtSig=sig;nwtT=Date.now()}if(n.nwtH!==h){const f=n.contains(document.activeElement)&&document.activeElement.dataset.do;n.nwtH=h;n.innerHTML=h;if(f)n.querySelector(`[data-do=${f}]`)?.focus({preventScroll:true})}
}
// Svaret sendes bare når chatten fortsatt spør om det som står på raden.
async function nwtSvar(v){
  const[id,i]=v.split('|'),r=AINAA?.L.find(r=>r.id===id),t=r&&nwtValg(r)[+i];if(!t||Date.now()-nwtT<700)return;return nwtUt(r,t);
}
// Brukes også av God natt (godnatt.js).
async function nwtUt(r,t){
  const id=r.id,her=acId;if(nwtVent||rsSender||acSend||acKlikk>1)return;if(playing())return void say(ACNEI.spill);nwtVent=id;acTegn();
  let d=null,s='feil';try{d=await acLes('aichat',id);if(d?.kan==='ser')d=await new Promise(j=>setTimeout(j,500)).then(()=>acLes('aichat',id))}catch{}
  const lik=d&&Array.isArray(d.S)&&!d.spor?.length&&rsRen(d.S.filter(x=>x[0]==='c').at(-1)?.[1]||'').includes(r.sp.q);
  if(lik&&['skriv','bak','felles'].includes(d.kan))try{s=await desk.fs.writeFile('aisend:',JSON.stringify({id,tekst:t}))}catch{}nwtVent='';
  if(s==='sender'||s==='koe'){rsBesvart(id);acSporK=++acKall;acSvarK.set(id,acKall);acHenter=false;acG.add(id);if(s==='sender'){acFor.set(id,t);rsFolg(id,t)}say(`Sent “${t}” to ${aiTitRen(r.id)}.`);if(page==='ai')draw();setTimeout(acHent,300)}
  else say(d&&!lik?'That chat asked something new. Open it to answer.':lik&&d.kan==='vindu'?'It is open in its own window. Open the chat to answer.':'It didn’t get through. Open the chat to answer.');
  if(her===acId)acTegn();
}
const NWTDO={nwtsvar:v=>nwtSvar(v)};
