/* Tilbake og fram ved søket, og de siste stedene når en av knappene holdes inne (he-tilbakeknapp, A). Settes inn foran start.js av build.py. */
// Nettleseren holder selv orden på stedene (navigation.entries). Her huskes bare navnet og bildet på hvert av dem, til vinduet lukkes: nøkkelen på stedet → {h: adressen, f: fanen, n: navnet, o: siden over, i: bildet}.
const tbkN=new Map,TBKMAKS=8,TBKHOLD=450;let tbkTid=0,tbkHeldt=false,tbkFra=null;
const tbkDel=()=>{const d=TKDELER.find(d=>d[3].includes(tkHer()));return d?d[1]:''};
// [navnet, siden over] for siden som vises nå.
function tbkHer(){
  if(page==='stats'){const{o,v,u}=alsHer();if(v){const n=vis(v),k=u.length&&document.querySelector('#view :is(.stthe,.sttov) h2')?.textContent.trim();return k&&k!==n?[k,'Stats, '+n]:[n,'Stats']}}
  const id=page==='ai'&&aiHer(),r=id&&AINAA?.L.find(r=>r.id===id);if(r){const w=aiW2(id);return[r.tit||'Session',w?'AI, '+aprNavn(w):'AI']}
  const u=undTittel();if(u)return[u[0],u[1]];
  const S=sti(),n=S.at(-1)[0],o=S.length>1?S.at(-2)[0]:tbkDel();return[n,o===n?'':o];
}
function tbkIko(){
  if(page==='stats'){const{o,v}=alsHer();if(o==='games'&&v)return spillIko(medNavn(v));if(o==='apps'&&v)return ico(v)}
  return page==='okt'&&eoHer()?spillIko(medNavn(eoHer().n)):faNavn({h:faHer(),f:faSubNaa()})[1];
}
// Et spill som er skjult etterpå, har verken navn eller bilde i listen.
const tbkVis=x=>nevnerSkjult(x.n)||nevnerSkjult(x.o)?{...x,n:SKJULTNAVN,o:nevnerSkjult(x.o)?'':x.o,i:skjultIko()}:x;
// Stedene i en retning, det nærmeste først. Flere trykk på samme side, som en ny periode, er ett sted. Et sted fra før siden ble lastet på nytt, får navnet fra adressen.
function tbkSteder(vei){
  const E=globalThis.navigation?.entries?.()||[],i=navigation.currentEntry?.index??-1,L=vei<0?E.slice(0,Math.max(0,i)).reverse():E.slice(i+1),ut=[],lik=x=>x.h+'\n'+x.n+'\n'+x.o;let sist=i<0?'':lik(tbkVis(tbkN.get(E[i].key)||{}));
  for(const e of L){if(ut.length===TBKMAKS)break;let x=tbkN.get(e.key);if(!x){const h=decodeURI(new URL(e.url).hash).slice(1)||'oversikt',[n,ik]=faNavn({h:new URL(e.url).hash.slice(1)||'oversikt',f:''});x={h,n:new DOMParser().parseFromString(n,'text/html').body.textContent,o:'',i:ik}}x=tbkVis(x);const k=lik(x);if(k===sist)continue;sist=k;ut.push({...x,k:e.key})}
  return ut;
}
const tbkKan=vei=>{const n=globalThis.navigation;return!n?.currentEntry||(vei<0?n.canGoBack:n.canGoForward)};
function tegnTilbake(){
  const k=globalThis.navigation?.currentEntry?.key;
  if(k&&(loaded||demo)){const[n,o]=tbkHer();tbkN.set(k,{h:location.hash.slice(1),f:faSubNaa(),n,o,i:tbkIko()});if(tbkN.size>120){const E=new Set(navigation.entries().map(e=>e.key));for(const q of tbkN.keys())if(!E.has(q))tbkN.delete(q);while(tbkN.size>120)tbkN.delete(tbkN.keys().next().value)}}
  for(const b of $('tbk').children){const av=!tbkKan(+b.dataset.vei);if((b.getAttribute('aria-disabled')==='true')!==av)av?b.setAttribute('aria-disabled','true'):b.removeAttribute('aria-disabled')}
}
function tbkListe(b){
  clearTimeout(tbkTid);if($('dlg').open||b.getAttribute('aria-disabled')==='true')return;const L=tbkSteder(+b.dataset.vei);if(!L.length)return;const r=b.getBoundingClientRect();b.focus({preventScroll:true});
  meny(L.map(x=>[x.i[0]==='<'&&/class="app|<img/.test(x.i)?x.i:`<span class="sy">${x.i}</span>`,x.n,()=>{try{navigation.traverseTo(x.k).finished?.catch(()=>{})}catch{}}]),r.left,r.bottom+10);
  const m=$('smeny');m.classList.add('tbkl');m.setAttribute('aria-label',+b.dataset.vei<0?'Last places':'Next places');[...m.children].forEach((e,i)=>{const t=e.querySelector('.el');t.title=L[i].n;if(L[i].o)t.insertAdjacentHTML('beforeend',`<small class="el">${esc(L[i].o)}</small>`)});
}
{const T=$('tbk'),knapp=e=>e.target.closest?.('#tbk button');
  T.addEventListener('click',e=>{const b=knapp(e);if(!b)return;if(tbkHeldt){tbkHeldt=false;return}if(b.getAttribute('aria-disabled')==='true'||$('dlg').open)return;+b.dataset.vei<0?history.back():history.forward()});
  T.addEventListener('pointerdown',e=>{const b=knapp(e);tbkHeldt=false;if(!b||e.button)return;tbkFra=[e.clientX,e.clientY];clearTimeout(tbkTid);tbkTid=setTimeout(()=>{tbkListe(b);tbkHeldt=!!$('smeny')},TBKHOLD)});
  T.addEventListener('contextmenu',e=>{const b=knapp(e);if(!b)return;e.preventDefault();e.stopPropagation();tbkListe(b)});
  T.addEventListener('keydown',e=>{const b=knapp(e);if(b&&e.key==='ArrowDown'&&!e.altKey){e.preventDefault();e.stopPropagation();tbkListe(b)}});
  // Slippes knappen et annet sted enn på seg selv, kommer det ikke noe klikk, og det neste skal virke som vanlig.
  for(const h of['pointerup','pointercancel'])document.addEventListener(h,()=>{clearTimeout(tbkTid);if(tbkHeldt)setTimeout(()=>{tbkHeldt=false})});
  T.addEventListener('pointermove',e=>{if(tbkFra&&Math.hypot(e.clientX-tbkFra[0],e.clientY-tbkFra[1])>12)clearTimeout(tbkTid)})}
globalThis.navigation?.addEventListener?.('currententrychange',()=>{if(loaded||demo)queueMicrotask(()=>{for(const b of $('tbk').children)tbkKan(+b.dataset.vei)?b.removeAttribute('aria-disabled'):b.setAttribute('aria-disabled','true')})});
