/* Mer på Torn-siden: aksjene dine, medaljer du er nær, og priser du følger. Panelene står i torn.js, tallene hentes av program/src/tornmer.js. Settes inn foran start.js av build.py. */
// store.torn.pris=[{i: id hos Torn, n: navn, g: grensen, u: under grensen og ikke over, s: sagt fra, d: [[dag, pris]]}]. Torn har ingen historikk på priser, så grafen starter den dagen du følger varen.
// tmrD[k]={t: når det er fra, l: radene, null når nøkkelen ikke gir det}. Aksjer og medaljer hentes bare mens siden er åpen.
let tmrD={},tmrLest=false,tmrH='',tmrVent={},tmrVarer=null;const TMRHVER={aksjer:9e5,medaljer:36e5},TMRMAKS=12,TMRDAGER=365;
const tmrPris=()=>tnS().pris||[],tmrNull=()=>{tmrD={};tmrLest=false;tmrVent={};tmrVarer=null};
const tmrRensk=v=>Array.isArray(v)?v.filter(x=>x&&Number.isInteger(x.i)&&x.i>0&&typeof x.n==='string'&&x.n).slice(0,TMRMAKS).map(x=>({i:x.i,n:x.n.slice(0,60),...(x.g>0&&Number.isFinite(x.g)?{g:x.g}:{}),...(x.u===true?{u:true}:{}),...(x.s===true?{s:true}:{}),d:(Array.isArray(x.d)?x.d:[]).filter(p=>Array.isArray(p)&&/^\d{4}-\d\d-\d\d$/.test(p[0])&&p[1]>0&&Number.isFinite(p[1])).slice(-TMRDAGER).map(p=>[p[0],p[1]])})):[];
const tmrSpor=async v=>JSON.parse(await desk.fs.readFile('tornmer:'+v,'utf8')||'{}');
// Hva panelene kan vise. Før svaret er kommet, går MAYA ut fra det nøkkelen sa sist.
const tmrGir=k=>k==='pr'?!!tnInfo.i:k==='ak'?tnInfo.a!==false&&tmrD.aksjer?.l!==null:tnInfo.m!==false&&tmrD.medaljer?.l!==null;
async function tmrTikk(){
  if(!tnHar||tmrH||tnFeil||playing()||!loaded)return;const gang=tnInfo,nå=Date.now(),paa=page==='torn'&&!roBorte();
  if(paa&&!tmrLest){tmrLest=true;for(const k of['aksjer','medaljer','deler'])try{const d=await tmrSpor(k+'|lager');if(gang===tnInfo&&!tmrD[k]&&d.t&&(d.l===null||typeof d.l==='object'))tmrD[k]=d}catch{}if(gang!==tnInfo)return;tnTegn()}
  const gammelt=k=>!(Math.abs(nå-(tmrD[k]?.t||0))<TMRHVER[k])&&!(nå<tmrVent[k]&&tmrVent[k]-nå<2e6),k=paa&&tnPan('ak')&&gammelt('aksjer')?'aksjer':paa&&tnPan('me')&&gammelt('medaljer')?'medaljer':tnPan('pr')&&tmrPris().some(x=>x.d.at(-1)?.[0]!==key(nå))&&gammelt('pris')?'pris':paa?tmrMangler():'';if(!k||tmrH)return;tmrH=k;
  try{if(k==='pris')tmrNy(await tmrSpor('pris|'+tmrPris().map(x=>x.i).join()),gang);else{const d=await tmrSpor(k);if(gang===tnInfo)tmrD[k.split('|')[0]]=d}tmrVent[k]=nå+(k==='pris'?18e5:6e5)}
  catch(e){if(gang===tnInfo){const f=tnKode(e);tmrVent[k]=Date.now()+(f==='spill'?3e4:/TORN:/.test(e?.message||'')?6e5:18e5);if(f==='nokkel')tnMistet(f)}}finally{tmrH='';tnTegn()}
}
// En ny pris per dag. Beskjeden kommer når prisen går over eller under grensen, og er klar igjen når den har vært tilbake.
const tmrNaadd=(x,p)=>x.g>0&&(x.u?p<=x.g:p>=x.g);
function tmrNy(d,gang){
  if(gang!==tnInfo||!d?.p)return;const dag=key(Date.now());let ny=false;
  const L=tmrPris().map(x=>{const p=d.p[x.i];if(!(p>0))return x;ny=true;const y={...x,d:[...x.d.filter(q=>q[0]!==dag),[dag,p]].slice(-TMRDAGER)},n=tmrNaadd(y,p);if(n&&!x.s){y.s=true;varselBorte(i=>i.startsWith(`torn-pris${x.i}-`));varsle('torn',{id:`torn-pris${x.i}-${Date.now()}`,T:`${x.n} is at $${nf(p)}`,s:`${x.u?'Below':'Above'} your $${nf(x.g)}`,k:['Show','#torn']})}else if(!n&&x.s){delete y.s;varselBorte(i=>i.startsWith(`torn-pris${x.i}-`))}return y});
  if(ny){store.torn={...tnS(),pris:L};dirty=true}
}
const tmrSett=L=>{const T={...tnS()};if(L.length)T.pris=L;else delete T.pris;store.torn=T;if(loaded)save();draw()};
/* ---------- Panelene ---------- */
const tmrUt=u=>!u?'':u[0]==='klar'?'<b class="opp">Ready now</b>':u[0]==='paa'?'Active':`${u[0]==='snart'?'Active in':'In'} ${u[1]} ${u[1]===1?'day':'days'}`;
function tmrAksjer(){
  const L=tmrD.aksjer?.l;if(!L?.length)return'';
  return`<section class="tmra"><h2>Stocks</h2><table><thead><tr><th>Stock</th><th>Shares</th><th>Worth</th><th>Since you bought</th><th>Next payout</th></tr></thead><tbody>${L.map(([,k,n,a,v,g,u])=>`<tr><th scope="row" data-tip="${esc(n)}">${esc(k)}</th><td>${nf(a)}</td><td>$${tnK(v)}</td><td class="${g>0?'opp':g<0?'ned':''}">${g===null?'':`${g<0?'−':g>0?'+':''}$${tnK(Math.abs(g))}`}</td><td>${tmrUt(u)}</td></tr>`).join('')}</tbody></table></section>`;
}
function tmrMedaljer(){
  const L=tmrD.medaljer?.l;if(!L?.length)return'';
  return`<section class="tmrm"><h2>Medals you are close to</h2><div>${L.map(([,n,b,c,m],i)=>`<div class="${['or','bl','li','gr'][i]}"><span class="el" data-tip="${esc(n)}">${esc(b||n)}</span><strong>${nf(c)}<small> / ${nf(m)}</small></strong><u role="img" aria-label="${Math.floor(c/m*100)}%"><i style="width:${Math.min(100,c/m*100).toFixed(1)}%"></i></u></div>`).join('')}</div></section>`;
}
function tmrGraf(x){
  const P=x.d;if(P.length<2)return'<span class="tmrg"></span>';const t=P.map(p=>+from(p[0])),V=P.map(p=>p[1]),a=Math.min(...V),b=Math.max(...V),X=i=>(t[i]-t[0])/(t.at(-1)-t[0])*400,Y=v=>b===a?20:36-(v-a)/(b-a)*32;
  return`<svg class="tmrg ${V.at(-1)<V[0]?'or':'gr'}" viewBox="0 0 400 40" preserveAspectRatio="none" role="img" aria-label="From $${nf(V[0])} on ${fmt(t[0],SH)} to $${nf(V.at(-1))}"><path d="M${P.map((p,i)=>`${X(i).toFixed(1)},${Y(p[1]).toFixed(1)}`).join(' L')}"/></svg>`;
}
// Uten varer står bare knappen der, på linjen til Sell an item, så siden ikke får en tom rad.
const tmrTom=()=>tmrPris().length?'':`<button class="bt" data-do="tmrleggtil">${ic('plus')}Follow a price</button>`;
const tmrPriser=()=>{const L=tmrPris();return!L.length?'':`<section class="tmrp">${hdr('Prices you follow','',L.length<TMRMAKS?`<button class="bt" data-do="tmrleggtil">${ic('plus')}Add an item</button>`:'')}<div>${L.map(x=>{const p=x.d.at(-1)?.[1];return`<div><b class="el">${esc(x.n)}</b>${tmrGraf(x)}<b class="tmrt" ${p?'data-tip="Market value on Torn"':''}>${p?'$'+nf(p):''}</b><button data-do="tmrendre" data-id="${x.i}">${ic('bell')}<span>${x.g?`Tell me ${x.u?'below':'above'} $${nf(x.g)}`:'Tell me'}</span></button></div>`}).join('')}</div></section>`};
/* ---------- Følg en vare ---------- */
const tmrTall=t=>{const m=/^\$?\s*(\d[\d\s,.]*?)\s*([kmb]?)$/i.exec(t.trim());if(!m)return NaN;const g={k:1e3,m:1e6,b:1e9}[m[2].toLowerCase()],n=g?+m[1].replace(/\s/g,'').replace(',','.'):+m[1].replace(/[\s,.]/g,'');return Math.round(n*(g||1))};
function tmrBoks(id){
  const x=id?tmrPris().find(v=>v.i===+id):null;if(id&&!x)return;
  $('dlg').innerHTML=`<form id="tmrf" class="stf"><h2>${x?esc(x.n):'Follow a price'}</h2>${x?'':'<label>Item<input class="in" id="tmri" list="tmrv" autocomplete="off" maxlength="60" required placeholder="Item, for example Xanax"></label><datalist id="tmrv"></datalist>'}<div class="tmrn"><label>Tell me when it is${sel('tmru',x?.u?'u':'o',[['o','Above'],['u','Below']],'Tell me when it is')}</label><label>Price<input class="in" id="tmrk" inputmode="numeric" autocomplete="off" maxlength="18" placeholder="Optional" value="${x?.g?nf(x.g):''}"></label></div><p class="fm" id="tmre" role="alert" hidden></p><div class="end">${x?`<button type="button" class="bt" data-do="tmrbort" data-id="${x.i}">Stop following</button>`:''}<button type="button" class="bt" data-do="close">Cancel</button><button class="bt bk">${x?'Save':'Follow'}</button></div></form>`;
  const si=(t,e)=>{$('tmre').hidden=false;$('tmre').textContent=t;e.focus()};
  if(!x){const fyll=()=>{const v=$('tmrv');if(v&&tmrVarer)v.innerHTML=tmrVarer.map(v=>`<option value="${esc(v[1])}">`).join('')};if(tmrVarer)fyll();else tmrHentVarer().then(fyll)}
  $('tmrf').onsubmit=async e=>{e.preventDefault();const k=$('tmrk'),g=k.value.trim()?tmrTall(k.value):0,u=$('tmru').value==='u';if(k.value.trim()&&!(g>0))return si('Type the price as a number, like 850,000 or 850k.',k);
    let v=x;if(!x){const i=$('tmri');if(!tmrVarer?.length)await tmrHentVarer();if(!$('tmri'))return;if(!tmrVarer?.length)return si(playing()?'MAYA asks Torn when you have closed the game.':'Couldn’t get the list of items from Torn. Try again in a minute.',i);const t=i.value.trim().toLowerCase(),f=t=>tmrVarer.find(v=>v[1].toLowerCase()===t),q=f(t)||f(t.replace(/s$/,''));if(!q)return si('Torn has no item with that name. Pick one from the list.',i);if(tmrPris().some(p=>p.i===q[0]))return si('You already follow this one.',i);v={i:q[0],n:q[1],d:[]}}
    if(venterPåFil())return;const p=v.d.at(-1)?.[1],y={i:v.i,n:v.n,...(g?{g}:{}),...(g&&u?{u:true}:{}),d:v.d};if(x&&x.g===y.g&&!x.u===!y.u){if(x.s)y.s=true}else if(p&&tmrNaadd(y,p))y.s=true;
    $('dlg').close();tmrSett(x?tmrPris().map(q=>q.i===x.i?y:q):[...tmrPris(),y]);if(!x){delete tmrVent.pris;tmrTikk()}};
  if(!$('dlg').open)$('dlg').showModal();
}
const tmrHentVarer=async()=>{if(playing())return;try{const L=await tmrSpor('varer');if(Array.isArray(L))tmrVarer=L.filter(v=>Array.isArray(v)&&Number.isInteger(v[0])&&typeof v[1]==='string')}catch{}};
const TMRDO={tmrleggtil:()=>tmrBoks(''),tmrendre:tmrBoks,tmrbort:id=>{if(venterPåFil())return;const L=tmrPris(),i=L.findIndex(x=>x.i===+id);if(i<0)return;const x=L[i];$('dlg').close();tmrSett(L.filter(v=>v!==x));varselBorte(v=>v.startsWith(`torn-pris${x.i}-`));undone=()=>{const N=[...tmrPris()];if(!N.some(v=>v.i===x.i)){N.splice(i,0,x);tmrSett(N.slice(0,TMRMAKS))}};say(`You no longer follow ${x.n}.`,true)}};
/* ---------- Hva formuen består av (Mathias valgte A 2.1.2027, natt-300: tn-formue) ---------- */
// tmrD.deler.l = {dagen: [når, [ting, aksjer, eiendom, penger]]}. Resten er det som er igjen av networth, også gjeld, så radene alltid blir tallet over grafen. Bare den første og den siste dagen i grafen hentes.
const TMRDEL=[['Items','bl'],['Stocks','gr'],['Property','or'],['Money','li'],['Other','ga']],tmrDag=t=>Math.floor(t/864e5);
function tmrMangler(){
  if(!tnPan('nw')||!tnInfo.h||tmrD.deler?.l===null)return'';const P=(tnG[tnDager()]?.d||[]).filter(([,v])=>v.networth>0),H=tmrD.deler?.l||{};if(!P.length)return'';const D=[...new Set([P.at(-1),P[0]].map(p=>tmrDag(p[0])))],k='deler|'+D.join(),i=tmrDag(Date.now());
  return D.every(d=>H[d]&&(d<i||Math.abs(Date.now()-H[d][0])<216e5))||Date.now()<tmrVent[k]&&tmrVent[k]-Date.now()<2e6?'':k;
}
function tmrFormue(P,venter){
  if(!P.length&&!venter||!tnInfo.h||tmrD.deler?.l===null)return'';const H=tmrD.deler?.l||{},del=([t,v])=>{const d=H[tmrDag(t)]?.[1];return Array.isArray(d)&&d.length===4&&d.every(Number.isFinite)?[...d,v.networth-add(d)]:null},B=P.length?del(P.at(-1)):null,A=P.length>1?del(P[0]):null,rad=([n,h],a,b)=>`<li class="${h}"><i></i><span>${n}</span><b>${a}</b>${b}</li>`;
  // Mens de hentes første gang, holdes plassen av. Går det ikke, står bare grafen der.
  if(!B)return venter||tmrMangler()||tmrH.startsWith('deler')?`<div class="tmrd" aria-hidden="true"><div><i></i></div><ul>${TMRDEL.map(r=>rad(r,'&nbsp;','<s></s>')).join('')}</ul></div>`:'';
  const m=n=>`${n<0?'−':''}$${tnK(Math.abs(n))}`,f=i=>{if(!A)return'<s></s>';const x=Math.round(B[i]-A[i]);return`<s class="${x>0?'opp':x<0?'ned':'m'}">${x>0?'+':''}${m(x)}</s>`},R=TMRDEL.map((r,i)=>[r,i]).filter(([,i])=>Math.round(B[i])||A&&Math.round(A[i]));
  return`<div class="tmrd"><div aria-hidden="true">${R.filter(([,i])=>B[i]>0).map(([r,i])=>`<i class="${r[1]}" style="flex-grow:${Math.round(B[i])}"></i>`).join('')}</div><ul aria-label="What it is made of">${R.map(([r,i])=>rad(r,m(B[i]),f(i))).join('')}</ul></div>`;
}
