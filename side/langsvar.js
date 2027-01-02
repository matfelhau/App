/* Et langt svar med spørsmålet øverst og resten foldet (Mathias valgte A 2.1.2027, natt-400: ai-langsvar). Settes inn foran start.js av build.py.
   Ordene er AI-ens egne: overskriftene i svaret er radene, og det under dem er urørt. Det som ikke kan deles trygt, vises som før. Ingenting brukes av kvoten. */
// LSG: svaret (chatten, tiden og lengden) → 'alle' når alt vises, ellers et sett med delene som er åpne. Bare i minnet.
const LSG=new Map;let lsgSatt=['',0],lsgSender=false;
// Svaret delt ved overskriftene, aldri inne i kode. null når det er kort eller har færre enn to overskrifter.
function lsgDel(t){
  const L=String(t||'').split('\n');if(L.reduce((n,l)=>n+(l.trim()?Math.ceil(l.length/95):0),0)<=25)return null;
  let kode=false;const H=[],fri=L.map((l,i)=>{const ut=!kode;if((l.match(/```/g)||[]).length%2)kode=!kode;const m=ut&&!l.includes('```')&&(/^\s{0,3}(#{1,6})\s+(.+?)\s*#*$/.exec(l)||/^()\*\*([^*\n]{2,120})\*\*:?\s*$/.exec(l));if(m)H.push({i,n:m[1].length||7,T:rsRen(m[2]).replace(/:$/,'')});return ut});
  // Nivået er det øverste der det er minst to. En linje i bare fet skrift er en overskrift når svaret ikke har noen andre.
  const niv=[1,2,3,4,5,6,7].find(n=>H.filter(h=>h.n<=n).length>1);if(!niv)return null;const S=H.filter(h=>h.n<=niv&&(niv<7||H.every(x=>x.n===7)||h.n<7));if(S.length<2)return null;
  let inn=L.slice(0,S[0].i).join('\n').trim();const D=S.map((h,k)=>{const fra=h.i+1,til=S[k+1]?.i??L.length,x=L.slice(fra,til).join('\n').trim();let p=Infinity,n=0;for(let j=fra;j<til;j++){const m=fri[j]&&/^(\s*)(?:[-*•]|\d{1,3}[.)])\s+\S/.exec(L[j]);if(m)m[1].length<p?(p=m[1].length,n=1):m[1].length===p&&n++}return{T:h.T,x,n}});
  // Tittelen på hele svaret har ingen tekst under seg, og står øverst.
  while(D.length&&!D[0].x){inn+=(inn?'\n\n':'')+'### '+D.shift().T}return D.length>1?{inn,D}:null;
}
// Setningen rett foran spørsmålet, ellers ingenting. Aldri fra en liste, en tabell eller kode.
function lsgFoer(t,q){
  const L=t.replace(/```[\s\S]*?(?:```|$)/g,'\n|\n').split('\n').map(l=>l.trim()).filter(Boolean),i=L.findLastIndex(l=>rsRen(l).includes(q));if(i<0)return'';
  const sist=s=>(/(?:^|[.!?…]\s+)([^.!?…]*(?:[.!?…](?!\s)[^.!?…]*)*[.!…])$/.exec(s.trim())?.[1]||'').trim(),l=rsRen(L[i]),s=sist(l.slice(0,l.lastIndexOf(q)))||(l.startsWith(q)&&i&&!/^(?:#|>|\||[-*•]\s|\d{1,3}[.)]\s|\*\*[^*]+\*\*:?$)/.test(L[i-1])?sist(rsRen(L[i-1])):'');return s.length<=240?s:'';
}
const lsgRad=()=>AINAA?.L.find(r=>r.id===acId),lsgJaNei=sp=>!!sp&&sp.f===false&&rsJaNei({sp:{...sp,u:false}}),lsgKan=()=>['skriv','bak','felles'].includes(acD?.kan);
function lsgSpor(t){
  const r=lsgRad();if(!r||rsQ(r)||!rsSpor(r)||!rsRen(t).includes(r.sp.q))return'';const nr=acId+rsNr(r);if(lsgSatt[0]!==nr)lsgSatt=[nr,Date.now()];
  const f=lsgFoer(t,r.sp.q),V=Array.isArray(r.sp.V)?r.sp.V:[],av=playing()||acSend||lsgSender?' disabled':'';
  return`<section class="lsgq"><b>${esc(r.sp.q)}</b>${f?`<p>${esc(f)}</p>`:''}${!lsgKan()?'':V.length?`<div class="rsvg" role="group" aria-label="Choices">${V.map((v,i)=>`<button data-do="lsgvalg" data-id="${i}"${av}><i>${i+1}</i><span>${esc(v)}</span></button>`).join('')}</div>`:lsgJaNei(r.sp)?`<div class="lsgk" role="group" aria-label="Quick answers">${RSJN.map((v,i)=>`<button class="bt${i?'':' bk'}" data-do="lsgja" data-id="${i}"${av}>${v}</button>`).join('')}</div>`:''}</section>`;
}
// Teksten i boblen. m er meldingen i samtalen, og spørsmålet står bare på den siste.
function lsgTekst(m,t){
  const d=lsgDel(t);if(!d)return acTekst(t);const k=`${acId}-${m[2]||0}-${t.length}`,a=LSG.get(k),knapp=n=>`<button class="bt lsga" data-do="lsgalle" data-id="${k}">${n}</button>`;if(a==='alle')return acTekst(t)+knapp('Show less');
  return`${d.inn?acTekst(d.inn):''}${m===acD?.S?.at(-1)?lsgSpor(t):''}<div class="lsgl">${d.D.map((x,i)=>x.x?`<div><button data-do="lsgap" data-id="${k}|${i}" aria-expanded="${!!a?.has(i)}"><b>${esc(x.T)}</b>${x.n?`<small>${fl(x.n,'point')}</small>`:''}${ic('chevron-down')}</button>${a?.has(i)?`<div>${acTekst(x.x)}</div>`:''}</div>`:`<div><p><b>${esc(x.T)}</b></p></div>`).join('')}</div>${knapp('Show all')}`;
}
// Det du trykket på, blir stående der det sto.
function lsgSett(k,v){LSG.delete(k);if(v)LSG.set(k,v);if(LSG.size>200)LSG.delete(LSG.keys().next().value);const R=document.querySelector('#aich .acr'),h=R?.scrollTop;acTegn();if(R)R.scrollTop=h}
// Det samme vernet som på raden under Now: samtalen leses på nytt, og har den sagt noe mer, sendes ingenting.
async function lsgJa(i){
  const id=acId,v=RSJN[+i],r=lsgRad(),nr=r&&rsNr(r),s=acD&&rsSiste(acD);if(!v||!r||!s||lsgSender||acSend||acKlikk>1||Date.now()-lsgSatt[1]<900||!rsSpor(r)||!lsgJaNei(r.sp)||!lsgKan())return;if(playing())return void say(ACNEI.spill);
  if((acUtk.get(id)||'').trim()||acSit.has(id)||cblIds(id).length){$('acf')?.focus();return void say('Send or remove what you have written first.')}
  lsgSender=true;acTegn();let d=null;try{d=await acLes('aichat',id)}catch{}lsgSender=false;if(acId!==id)return;
  if(!d||!Array.isArray(d.S)||d.spor?.length||rsSiste(d)!==s||rsNr(lsgRad())!==nr||(acUtk.get(id)||'').trim()){acTegn();say(d?'The chat said something new.':'It didn’t get through. Try again in a moment.');acHenter=false;return void acHent()}
  acUtk.set(id,v);if($('acf'))$('acf').value=v;acSendt();
}
const LSGDO={lsgalle:k=>lsgSett(k,LSG.get(k)==='alle'?null:'alle'),lsgap:v=>{const[k,i]=v.split('|'),S=new Set(LSG.get(k)||[]);S.has(+i)?S.delete(+i):S.add(+i);lsgSett(k,S)},lsgja:i=>lsgJa(i),
  // Et valg fyller bare feltet, så du kan skrive mer før du sender.
  lsgvalg:i=>{const v=lsgRad()?.sp?.V?.[+i],f=$('acf');if(!v||!f||acSend||f.readOnly)return;if(f.value.trim()&&!lsgRad().sp.V.includes(f.value.trim())){f.focus();return void say('Send or remove what you have written first.')}f.value=v;f.dispatchEvent(new Event('input',{bubbles:true}));f.focus({preventScroll:true})}};
