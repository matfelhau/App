/* Spørsmålet fra Claude eller Codex øverst i det lille vinduet (he-liteai, A). Settes inn foran start.js av build.py.
   Svarene og reglene er de samme som på raden i bjella (bjellesvar.js), og svaret går samme vei (aspTrykk). Teksten ligger bare i minnet.
   Venter ingen, ser vinduet ut som før. Et spørsmål som kommer mens vinduet står åpent, flytter ingenting: det vises neste gang. */
// ltaiV er det som vises: {id, k: «nr|h», T, u, d: bansInn, n: «1 of 2», slutt: teksten når det er besvart}. ltaiT er når det kom fram, ltaiH det forrige trykket.
// ltaiKan er om programmet kjenner knappene (fra omstart etter he-liteai). Ellers valgte pil ned og Enter et svar i stedet for den første snarveien, så da står bare Open der.
let ltaiV=null,ltaiT=0,ltaiH=0,ltaiKan=false,ltaiQ='';
const LTAIRO=600,ltaiListe=()=>own&&!demo&&(vValg('aispor').m||vValg('aispor').w)?[...bansSpm().values()].filter(q=>!bansSvart.has(bansNr(q))):[];
function ltaiNy(q,av){
  const w=q.b?.w||aiW2(q.id)||'',W=w?aiW(w):'',navn=W&&!nevnerSkjult(W)?W:aspTittel(q.id)||aspHvem(q.id),hvem=aspFra(q);
  return{id:q.id,k:bansNr(q),T:navn,hvem:aspHvem(q.id),u:q.V||!q.nr?hvem==='Claude'?'Claude Code':hvem:`${hvem} ${q.gjor?`wants to ${q.gjor}`:'wants your OK'}`,d:q.nr?bansInn(q):{m:aiStatRen(q.r),K:[]},n:av>1?`1 of ${av}`:'',slutt:''};
}
const ltaiKnapp=(t,f,vindu=false,bli=true,x='')=>{lite.push([f,vindu]);return`<button class="bt liten${x}" data-hit="${lite.length-1}" data-svar="1"${bli?' data-bli="1"':''}>${t}</button>`};
function ltaiDel(){
  const L=ltaiListe();if(!ltaiV?.slutt){const q=L.find(q=>ltaiV&&q.id===ltaiV.id&&bansNr(q)===ltaiV.k)||L[0];ltaiV=q?ltaiNy(q,L.length):null}if(!ltaiV)return'';ltaiT=Date.now();
  const{id,k,d,slutt}=ltaiV,fare=!slutt&&d.obs?.length,K=ltaiKan&&!playing()?d.K:[];
  return`<section class="ltai" aria-label="Needs you"><header><span class="m">Needs you</span>${ltaiV.n&&!slutt?`<span class="m">${ltaiV.n}</span>`:''}</header><div class="ltaib">${ico(ltaiV.hvem==='Codex'?'ChatGPT':'Claude')}<div><b class="el" title="${esc(ltaiV.T)}">${esc(ltaiV.T)}</b><span class="m">${esc(ltaiV.u)}</span>${d.s?`<code class="bansk">${esc(d.s)}</code>`:''}${d.q?`<p>${esc(d.q)}</p>`:''}${d.m?`<p class="m">${esc(d.m)}</p>`:''}${fare?`<span class="bansf">${ic('triangle-alert')}${d.obs.map(esc).join('. ')}</span>`:''}<div class="ltaik"${slutt?' role="status"':''}>${slutt?`<span>${ic('check')}${esc(slutt)}</span>${L.length?ltaiKnapp('Next question',ltaiNeste):''}`:K.map(([i,t])=>ltaiKnapp(esc(t),()=>ltaiSvar(k,i),false,true,i==='j'&&d.trygg&&!fare?' bk':'')).join('')+ltaiKnapp('Open',()=>aspAapne(id),true,false,' uten')}</div></div></div></section>`;
}
// Bare når feltet er tomt, for da er det denne siden som vises.
const ltaiTegn=()=>{if(!ltaiQ&&!liteVelg)liteVis('')};
// Holdes en tast nede, kommer trykkene tett. Bare det første teller, og hvert nytt forskyver ventingen.
const ltaiRo=()=>{const nå=Date.now(),f=nå-ltaiH;ltaiH=nå;return f>=LTAIRO&&nå-ltaiT>=BANSRO};
function ltaiNeste(){if(!ltaiRo())return;ltaiV=null;ltaiTegn()}
async function ltaiSvar(k,i){
  if(!ltaiRo()||bansGaar||bansSvart.has(k)||Date.now()-acSvarT<900||ltaiV?.k!==k||ltaiV.slutt)return;
  // Spørsmålet må være det samtalen venter på nå. Hovedprogrammet sjekker nr og h en gang til.
  const V=ltaiV,q=bansSpm().get(V.id),inn=q&&bansNr(q)===k&&!playing()&&bansInn(q).K.find(x=>x[0]===i);if(!inn){aspHent();return ltaiSe()}
  bansGaar=k;acSvarT=Date.now();let r='feil';try{r=await aspTrykk(q,[i==='j'?true:i==='n'?false:+i],0,'')}finally{bansGaar=''}
  const t=r==='ok'?i==='j'?'Allowed once':i==='n'?'Denied':`Answered: ${inn[1]}`:r==='borte'?'Answered somewhere else':'';if(!t)return;bansSvart.set(k,t);if(bansSvart.size>50)bansSvart.delete(bansSvart.keys().next().value);if(vApen)tegnVarsler();
  if(ltaiV===V){V.slutt=t;ltaiTegn()}
}
// Kalles mens vinduet er framme. Er spørsmålet borte, sier raden det, på samme plass.
function ltaiSe(){const V=ltaiV;if(!V||V.slutt||bansGaar||ltaiQ||liteVelg)return;const q=bansSpm().get(V.id);if(q&&bansNr(q)===V.k&&!bansSvart.has(V.k))return;V.slutt=bansSvart.get(V.k)||'No longer waiting';ltaiTegn()}
function ltaiKall(o){if(typeof o.q==='string'){ltaiQ=o.q.trim();if(o.ny){ltaiKan=o.sv===1;ltaiV=null}else if(ltaiV?.slutt)ltaiV=null}else if(o.mus)ltaiSe()}
