/* Challenges: den levende prisen i Game Market, salg av seg selv, og punktene på kurven. Settes inn foran start.js av build.py. */
// Det finnes én ekte pris. Fallet på 7 % er fordelt jevnt over døgnet, så prisen ved midnatt er den samme som før. Tallet på skjermen beveger seg bare mellom to ekte priser.
// store.selgved={spill: {p: tallet, opp: om prisen skal stige til det, t: sjekket fram til}}
const dagdel=(T,k=key(T))=>{const a=+from(k),b=+from(pluss(k,1));return Math.max(0,Math.min(1,(T-a)/(b-a)))},tre=x=>x.toLocaleString('en-GB',{minimumFractionDigits:3,maximumFractionDigits:3}),kr3=x=>Math.round(x*1000)/1000;
let pSist={g:'',v:0,t:0},selgUt=null;
// Minuttene av et spill som var spilt den dagen fram til et klokkeslett. Øktene gir formen, og dagens tall gir summen.
function dagBit(g,k,S=store.sess.filter(x=>x.n===g)){
  const a=+from(k),b=+from(pluss(k,1)),M=has(store.days[k]?.a||{},g)?store.days[k].a[g]:0,L=S.filter(x=>x.e>a&&x.s<b).map(x=>({x,v:x.m/Math.max(1,aktiv(x,x.s,x.e)),s:Math.max(a,x.s),e:Math.min(b,x.e)})),til=T=>L.reduce((s,o)=>s+(T>o.s?aktiv(o.x,o.s,Math.min(T,o.e))*o.v:0),0),tot=til(b);
  return Object.assign(T=>tot>.01?M*Math.min(1,til(T)/tot):T>=Math.min(b,Date.now())?M:0,{okter:L.length,M});
}
// Den ekte prisen på et klokkeslett. K er prisene ved slutten av hver dag, der den siste er nå.
function prisBane(K,g,k,S){if(nyKurs(k))return bkBane(K,g,k,S);const P=K.get(g)||[],s=(P[P.length-2-dgSiden(k)]??10)-10,m=dagBit(g,k,S),fall=hviler(k)?0:.07;return Object.assign(T=>10+s*(1-fall*dagdel(T,k))+m(T)*.1,{okter:m.okter})}
const dgSiden=k=>-until(k);
/* ---------- Selg av seg selv ---------- */
const selgved=()=>store.selgved&&typeof store.selgved==='object'?store.selgved:{},selgFjern=g=>{if(!has(selgved(),g))return;delete store.selgved[g];if(!Object.keys(store.selgved).length)delete store.selgved};
// Finner tiden og prisen salget skal ha, eller null. Er tallet passert med en gang, blir det første ekte pris etterpå.
// Med de nye kursene sjekkes de samme tidspunktene, hvert 20. sekund etter klokka, enten MAYA har vært åpen eller tar igjen noe. Da gir de samme kursene samme handel.
const SGSTEG=2e4,sgSjekket=nå=>nyKurs(key(nå))?Math.max(+from(key(nå)),Math.floor(nå/SGSTEG)*SGSTEG):nå;
function selgNaar(o,g,K,nå=Date.now()){
  const forbi=p=>o.opp?p>=o.p-1e-9:p<=o.p+1e-9,S=store.sess.filter(x=>x.n===g),fra=Math.max(o.t,nå-400*864e5),siste=naa(K,g);
  if(fra<nå)for(let k=key(fra);k<=key(nå);k=pluss(k,1)){
    const B=prisBane(K,g,k,S),a=Math.max(fra,+from(k)),b=Math.min(nå,+from(pluss(k,1)));if(a===fra&&forbi(B(a)))return{t:nå,p:siste};
    if(!nyKurs(k)&&!B.okter&&!forbi(B(b-1)))continue; // uten spilling går prisen bare én vei
    if(nyKurs(k)){for(let T=a===fra?Math.floor(a/SGSTEG)*SGSTEG+SGSTEG:a;T<b||T===nå;T+=SGSTEG)if(forbi(B(T)))return{t:T,p:o.p};continue}
    for(let T=a+6e4;T<b+6e4;T+=6e4){const t=Math.min(T,b-1);if(forbi(B(t)))return{t,p:o.p}}
  }
  return!nyKurs(key(nå))&&forbi(siste)?{t:nå,p:siste}:null;
}
let selgSist=0;
function selgSjekk(nå=Date.now()){
  bkStart(nå);
  if(!demo&&loaded&&!store.hvile){store.hvile=key(nå);dirty=true}
  if(demo||!loaded||![selgved(),kjopved(),mandagsk()].some(o=>Object.keys(o).length)||nå-selgSist<2e4&&nå>=selgSist)return;selgSist=nå;const K=kurser();
  for(const g of Object.keys(selgved())){
    const o=store.selgved[g],har=eier(g);if(!har||!omsettes(g)||!K.has(g)){selgFjern(g);dirty=true;continue}if(o.t>nå){o.t=nå;continue}
    const fra=Math.max(o.t,autosist(g)+864e5);if(fra>nå&&autosist(g)<=nå)continue;const x=selgNaar({...o,t:Math.min(nå,fra)},g,K,nå);if(!x){o.t=sgSjekket(nå);continue}
    store.market.push([x.t,g,-har,kr3(x.p)]);autoHandlet(g,x.t);selgFjern(g);const d=key(x.t)===key(nå)?`at ${klok(x.t)}`:`on ${fmt(x.t,{weekday:'long',day:'numeric',month:'long'})} at ${klok(x.t)}`;
    varsle('utfordring',{id:'salg'+x.t+g,n:g,T:`Sold ${fl(har,'share')} of ${vis(g)}`,s:`For ${nf(x.p,2)} coins each, ${d}`,k:['Show','marked']});save();
  }
  kjopSjekk(K,nå);
}
const lesTall=v=>{const t=String(v).trim().replace(',','.');return/^\d+(\.\d+)?$|^\.\d+$/.test(t)?Math.round(+t*100)/100:NaN};
// Hva som skjer med tallet som er skrevet inn. gyldig er falsk når knappen skal være av.
function selgTekst(v,p){
  if(!String(v).trim())return['Type the price you want',false];const n=lesTall(v);if(Number.isNaN(n))return['Type a number, for example 80 or 80.5',false];
  if(n<=bkBunn())return['The price never goes as low as that',false];if(n>2000)return['The price never gets that high',false];if(Math.abs(n-p)<5e-4)return['Same as today’s price',false];return[n>p?'Sells when it rises to this':'Sells when it falls to this',true];
}
function selgDel(g,p,har){
  if(!har)return'';const o=selgved()[g],e=selgUt?.g===g,[t,ok]=e?selgTekst(selgUt.v,p):[];
  return`<div class="sav"><label for="savb"><span><b>Sell all automatically</b><span class="m" id="savt">${e?t:o?`When the price ${o.opp?'rises':'falls'} to ${nf(o.p,2)}`:'At a price you choose'}</span></span><input type="checkbox" class="sw" role="switch" id="savb" ${e||o?'checked':''}></label>${e?`<form id="savf"><span class="in"><input id="savp" inputmode="decimal" autocomplete="off" aria-label="Price to sell at" aria-describedby="savt" value="${esc(selgUt.v)}"><i>coins</i></span><button class="bt" id="savk" ${ok?'':'disabled'}>Set</button></form>`:o?`<button class="lnk" data-do="selgendre">Change the price</button>`:''}</div>`;
}
document.addEventListener('change',e=>{if(e.target.id!=='savb')return;if(venterPåFil())return draw();if(e.target.checked){selgUt={g:aksje,v:''};draw();$('savp')?.focus()}else{selgUt=null;if(has(selgved(),aksje)){const før=store.selgved;store.selgved={...før};selgFjern(aksje);if(loaded)save()}draw()}});
document.addEventListener('input',e=>{if(e.target.id!=='savp'||!selgUt)return;selgUt.v=e.target.value;const[t,ok]=selgTekst(selgUt.v,naa(kurser(),selgUt.g));$('savt').textContent=t;$('savk').disabled=!ok});
document.addEventListener('submit',e=>{if(e.target.id!=='savf')return;e.preventDefault();if(!selgUt||venterPåFil())return;const g=selgUt.g,p=naa(kurser(),g);if(!selgTekst(selgUt.v,p)[1])return draw();const n=lesTall(selgUt.v);store.selgved={...selgved(),[g]:{p:n,opp:n>p,t:Date.now()}};selgUt=null;if(loaded)save();draw();$('savb')?.focus()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&e.target.id==='savp'){selgUt=null;draw();$('savb')?.focus()}});
/* ---------- Tallet som beveger seg ---------- */
// Går et stykke av veien mot den ekte prisen hvert sekund, aldri forbi den.
// Har siden vært borte, eller PC-en sovet, går tallet rett til riktig pris.
const visPris=(g,p)=>pSist.g===g&&!demo&&Date.now()-pSist.t<4e3&&Date.now()>=pSist.t?tre(pSist.v):(pSist={g,v:p,t:Date.now()},tre(p));
function prisTikk(){
  const E=document.querySelectorAll('[data-pris]');if(!E.length||!pSist.g){clearInterval(prisKl);prisKl=0;return}if(document.hidden)return;
  const K=kurser();if(!K.has(pSist.g))return;const nå=Date.now(),p=naa(K,pSist.g),d=p-pSist.v,sov=nå-pSist.t>4e3||nå<pSist.t;pSist.t=nå;pSist.v=sov||Math.abs(d)<.0015||matchMedia('(prefers-reduced-motion:reduce)').matches?p:kr3(pSist.v+d*(.2+Math.random()*.6));
  // De små hoppene er bare for øyet, og de står stille mens et spill er foran.
  const rolig=blStille(),ny=nyKurs(key(nå));if(ny){pSist.v=p;if(rolig&&nå-pRolig<1e4&&nå>=pRolig)return;pRolig=nå}
  const v0=ny?p:rolig?pSist.v:Math.max(10,pSist.v+blDrag(pSist.g,Math.floor(nå/1e3),pSist.v));if(!rolig){blTikk(K,pSist.g,v0);bljTikk(v0)}
  for(const e of E){const t=tre(v0),før=+e.textContent.replaceAll(',','');if(e.textContent===t)continue;e.textContent=t;e.className=v0>før?'blo':'bln';setTimeout(()=>e.isConnected&&(e.className=''),420)}
  const T=document.querySelector('[data-tjent]'),v=T&&tjenerNaa(pSist.g);if(v)T.textContent=tjentTall(v.sum);
}
// Klokka går bare mens et slikt tall vises.
let prisKl=0,pRolig=0;const prisStart=()=>{prisKl||=setInterval(prisTikk,1000)};
/* ---------- Dagen i dag, og handlene ---------- */
// Første dagen et spill er på børsen. Da begynner dagen når det først ble spilt.
const førsteDag=(K,g)=>{const P=K.get(g);return!!P&&(P.length===1||K.fra?.get(g)===P.length-1)};
// Hvorfor prisen ble som den ble: øktene den dagen, prisen før og etter, og det du handlet.
function prisHvorfor(K,g,k){
  const P=K.get(g),i=P.length-1-dgSiden(k),fr=P[i-1]??10,a=+from(k),b=+from(pluss(k,1)),m=store.days[k]?.a?.[g]||0,O=store.sess.filter(x=>x.n===g&&x.e>a&&x.s<b&&x.m>=1),H=handler().filter(h=>h[1]===g&&key(h[0])===k),D=new Map;
  for(const[,,n,p]of H){const s=n<0?'You sold':'You bought',o=D.get(s)||{n:0,v:0};o.n+=Math.abs(n);o.v+=Math.abs(n)*p;D.set(s,o)}
  return`${dgSiden(k)?fmt(from(k),{weekday:'long',day:'numeric',month:'long'}):'Today'}${m>=1?`\n\u0001${g}\t${dur(m)}${O.slice(0,3).map(x=>`\n${x.s<a?'From the day before':`From ${klok(x.s)}`}\tto ${x.e>b?'after midnight':klok(x.e)}`).join('')}${O.length>3?`\nAnd ${fl(O.length-3,'more session','more sessions')}\t`:''}`:hviler(k)?'\nThe PC was off, so it stood still\t':nyKurs(k)?`\nNot ${catOf(g)==='Spill'?'played':'used'}\t`:'\nNot played, so it fell\t'}\nPrice that day\t${ett(fr)} to ${ett(P[i])}${[...D].map(([s,o])=>`\n${s}\t${nf(o.n)} at ${ett(o.v/o.n)}`).join('')}`;
}
// Det økta har gitt andelene til nå, fra den begynte eller fra de ble kjøpt. Det ligger alt i prisen.
function tjenerNaa(g){
  const o=playing();if(o?.n!==g)return null;const x=store.sess.findLast(x=>x.n===g),m=nowMin(),v=x?m/Math.max(1,aktiv(x,x.s,x.e)):0,L=handler().filter(h=>h[1]===g);let s=0,fra=0;
  if(nyKurs(key(Date.now()))){const K=kurser();if(!K.has(g))return null;const p=naa(K,g),p0=x?prisBane(K,g,key(x.s),store.sess.filter(y=>y.n===g))(x.s):p;return{m,sum:L.reduce((q,[t,,n,k])=>q+n*(p-(!x||t<=x.s?p0:k)),0)}}
  for(const[t,,n]of L)if(!x||t<=x.s)fra+=n;else s+=n*Math.min(m,aktiv(x,Math.min(t,x.e),x.e)*v);
  return{m,sum:(s+fra*m)*.1};
}
const tjentTall=v=>`${v<-.049?'−':'+'}${ett(Math.abs(v))}`;
// Et spill som kom på børsen i dag, og som du ikke har kjøpt. Er det flere, vises det siste.
function nykommer(K,G){
  if(age()<1)return'';const L=G.filter(g=>ntSpilt(K)(g)&&førsteDag(K,g)&&!handler().some(h=>h[1]===g)).map(g=>({g,s:store.sess.find(x=>x.n===g)?.s||0})).sort((a,b)=>b.s-a.s),g=L[0]?.g;if(!g)return'';
  const x=medNavn(g),p=naa(K,g);VIST.set(x.id,x);return`<section class="nyk"><div>${spillPynt(x)}<div><span class="m opp">New on the market today</span><b class="el">${esc(vis(g))}</b><span class="m">${nyKurs(key(Date.now()))?'Started at 20.0':p<10.05?'Starts at 10.0, the lowest price there is':'Started at 10.0, the lowest price there is'}</span></div><button class="bt kjop" data-do="mkjopny" data-id="${esc(g)}" ${p>ubrukt()+1e-6?'disabled':''}>Buy at ${ett(p)}</button></div></section>`;
}
// Snittprisen på andelene du har nå. Selger du alt og kjøper igjen, begynner den på nytt.
function kostnad(g){let n=0,k=0;for(const[,s,a,p]of[...handler()].sort((a,b)=>a[0]-b[0]))if(s===g){if(a>0){k+=a*p;n+=a}else if(n>0){k-=k/n*Math.min(n,-a);n=Math.max(0,n+a)}if(!n)k=0}return k}
let mandel=0;
const MARKDO={mkjopny:g=>{if(handle(g,1))say(`Bought 1 share of ${g} at ${nf(store.market.at(-1)[3],3)} coins.`);else say('You don’t have enough coins for that.');draw()},mdel:d=>{mandel=+d;antall=Math.max(1,Math.floor(ubrukt()*d/naa(kurser(),aksje)+1e-9));draw()},selgendre:()=>{const o=selgved()[aksje];selgUt={g:aksje,v:o?String(o.p):''};draw();$('savp')?.select()}};
