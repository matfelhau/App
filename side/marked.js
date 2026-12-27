/* Challenges: den levende prisen i Game Market, salg av seg selv, og punktene på kurven. Settes inn foran start.js av build.py. */
// Det finnes én ekte pris. Fallet på 7 % er fordelt jevnt over døgnet, så prisen ved midnatt er den samme som før. Tallet på skjermen beveger seg bare mellom to ekte priser.
// store.selgved={spill: {p: tallet, opp: om prisen skal stige til det, t: sjekket fram til}}
const dagdel=(T,k=key(T))=>{const a=+from(k),b=+from(pluss(k,1));return Math.max(0,Math.min(1,(T-a)/(b-a)))},tre=x=>x.toLocaleString('en-GB',{minimumFractionDigits:3,maximumFractionDigits:3}),kr3=x=>Math.round(x*1000)/1000;
let prvis='d',pSist={g:'',v:0,t:0},selgUt=null;try{if(localStorage.getItem('altmulig-prisvis')==='m')prvis='m'}catch{}
// Minuttene av et spill som var spilt den dagen fram til et klokkeslett. Øktene gir formen, og dagens tall gir summen.
function dagBit(g,k,S=store.sess.filter(x=>x.n===g)){
  const a=+from(k),b=+from(pluss(k,1)),M=has(store.days[k]?.a||{},g)?store.days[k].a[g]:0,L=S.filter(x=>x.e>a&&x.s<b).map(x=>({x,v:x.m/Math.max(1,aktiv(x,x.s,x.e)),s:Math.max(a,x.s),e:Math.min(b,x.e)})),til=T=>L.reduce((s,o)=>s+(T>o.s?aktiv(o.x,o.s,Math.min(T,o.e))*o.v:0),0),tot=til(b);
  return Object.assign(T=>tot>.01?M*Math.min(1,til(T)/tot):T>=Math.min(b,Date.now())?M:0,{okter:L.length,M});
}
// Den ekte prisen på et klokkeslett. K er prisene ved slutten av hver dag, der den siste er nå.
function prisBane(K,g,k,S){const P=K.get(g)||[],s=(P[P.length-2-dgSiden(k)]??10)-10,m=dagBit(g,k,S),fall=hviler(k)?0:.07;return Object.assign(T=>10+s*(1-fall*dagdel(T,k))+m(T)*.1,{okter:m.okter})}
const dgSiden=k=>-until(k);
/* ---------- Selg av seg selv ---------- */
const selgved=()=>store.selgved&&typeof store.selgved==='object'?store.selgved:{},selgFjern=g=>{if(!has(selgved(),g))return;delete store.selgved[g];if(!Object.keys(store.selgved).length)delete store.selgved};
// Finner tiden og prisen salget skal ha, eller null. Er tallet passert med en gang, blir det første ekte pris etterpå.
function selgNaar(o,g,K,nå=Date.now()){
  const forbi=p=>o.opp?p>=o.p-1e-9:p<=o.p+1e-9,S=store.sess.filter(x=>x.n===g),fra=Math.max(o.t,nå-400*864e5),siste=naa(K,g);
  if(fra<nå)for(let k=key(fra);k<=key(nå);k=pluss(k,1)){
    const B=prisBane(K,g,k,S),a=Math.max(fra,+from(k)),b=Math.min(nå,+from(pluss(k,1)));if(a===fra&&forbi(B(a)))return{t:nå,p:siste};
    if(!B.okter&&!forbi(B(b-1)))continue; // uten spilling går prisen bare én vei
    for(let T=a+6e4;T<b+6e4;T+=6e4){const t=Math.min(T,b-1);if(forbi(B(t)))return{t,p:o.p}}
  }
  return forbi(siste)?{t:nå,p:siste}:null;
}
let selgSist=0;
function selgSjekk(nå=Date.now()){
  if(!demo&&loaded&&!store.hvile){store.hvile=key(nå);dirty=true}
  if(demo||!loaded||!Object.keys(selgved()).length||nå-selgSist<2e4&&nå>=selgSist)return;selgSist=nå;const K=kurser();
  for(const g of Object.keys(selgved())){
    const o=store.selgved[g],har=eier(g);if(!har||catOf(g)!=='Spill'||!K.has(g)){selgFjern(g);dirty=true;continue}if(o.t>nå){o.t=nå;continue}
    const x=selgNaar(o,g,K,nå);if(!x){o.t=nå;continue}
    store.market.push([x.t,g,-har,kr3(x.p)]);selgFjern(g);const d=key(x.t)===key(nå)?`at ${klok(x.t)}`:`on ${fmt(x.t,{weekday:'long',day:'numeric',month:'long'})} at ${klok(x.t)}`;
    varsle('utfordring',{id:'salg'+x.t+g,n:g,T:`Sold ${fl(har,'share')} of ${vis(g)}`,s:`For ${nf(x.p,2)} coins each, ${d}`,k:['Show','marked']});save();
  }
}
const lesTall=v=>{const t=String(v).trim().replace(',','.');return/^\d+(\.\d+)?$|^\.\d+$/.test(t)?Math.round(+t*100)/100:NaN};
// Hva som skjer med tallet som er skrevet inn. gyldig er falsk når knappen skal være av.
function selgTekst(v,p){
  if(!String(v).trim())return['Type the price you want',false];const n=lesTall(v);if(Number.isNaN(n))return['Type a number, for example 80 or 80.5',false];
  if(n<=10)return['The price never goes as low as that',false];if(n>2000)return['The price never gets that high',false];if(Math.abs(n-p)<5e-4)return['Same as today’s price',false];return[n>p?'Sells when it rises to this':'Sells when it falls to this',true];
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
  for(const e of E){const t=tre(pSist.v);if(e.textContent!==t)e.textContent=t}
  const T=document.querySelector('[data-tjent]'),v=T&&tjenerNaa(pSist.g);if(v)T.textContent=tjentTall(v.sum);
}
// Klokka går bare mens et slikt tall vises.
let prisKl=0;const prisStart=()=>{prisKl||=setInterval(prisTikk,1000)};
/* ---------- Dagen i dag, og handlene ---------- */
// Punktene for det du har kjøpt og solgt. Hva og hvor mye står i boksen for dagen.
const handelPunkter=H=>H.map(h=>`<i class="hpk ${h.n<0?'s':'b'}" style="left:${h.x}%;top:${h.y}%"></i>`).join('');
// Første dagen et spill er på børsen. Da begynner dagen når det først ble spilt.
const førsteDag=(K,g)=>{const P=K.get(g);return!!P&&P.slice(0,-1).every(p=>p===10)};
function prisDag(K,g){
  const nå=Date.now(),k=key(nå),B=prisBane(K,g,k),d0=new Date(+from(k)),t=h=>+new Date(d0.getFullYear(),d0.getMonth(),d0.getDate(),h),ny=førsteDag(K,g),f=ny&&store.sess.find(x=>x.n===g&&x.e>t(0)),start=f?Math.max(t(0),f.s):t(0);
  const h0=f?new Date(start).getHours():0,h1=f?Math.min(24,Math.max(h0+2,new Date(nå).getHours()+1)):24,a=t(h0),b=h1===24?+from(pluss(k,1)):t(h1),hopp=Math.max(1,Math.ceil((h1-h0)/4)),V=[];for(let T=start;T<nå;T+=3e5)V.push([T,B(T)]);V.push([nå,naa(K,g)]);
  const P=V.map(v=>v[1]),lo=Math.min(...P),hi=Math.max(...P),st=[.1,.2,.5,1,2,5,10,20,50,100].find(s=>(hi-lo+s*.4)/s<=4)||200,A=Math.max(0,Math.floor((lo-st*.2)/st)*st),Y=Math.max(A+st,Math.ceil((hi+st*.1)/st)*st),x=T=>(T-a)/(b-a)*100,y=v=>100-(v-A)/(Y-A)*100,d='M'+V.map(v=>x(v[0]).toFixed(2)+' '+y(v[1]).toFixed(2)).join('L');
  const timer=Array.from({length:h1-h0},(_,i)=>h0+i).map(h=>[h,Math.max(start,t(h))]).filter(([h,T])=>T<=nå&&(!f||T>start||h===h0)),merker=Array.from({length:Math.floor((h1-h0)/hopp)+1},(_,i)=>h0+i*hopp);
  return`<div id="plot" class="pdag">${Array.from({length:Math.round((Y-A)/st)+1},(_,i)=>`<div class="gl" style="bottom:${i*st/(Y-A)*100}%"><em>${nf(A+i*st,st<1?1:0)}</em></div>`).join('')}<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="fade" x1="0" y1="0" x2="0" y2="1"><stop stop-color="var(--acc)" stop-opacity=".2"/><stop offset="1" stop-color="var(--acc)" stop-opacity="0"/></linearGradient></defs><path d="${d}L${x(nå)} 100L${x(start)} 100Z" fill="url(#fade)"/><path class="c" d="${d}"/></svg>
  ${timer.map(([h,T])=>`<div class="col" tabindex="0" role="img" style="left:${x(T)}%;width:${100/(h1-h0)}%" data-tip="${klok(T)}\nPrice\t${tre(B(T))}${h&&T>start&&(o=>o>=.5?`\nPlayed the hour before\t${dur(o)}`:'')(dagBit(g,k)(T)-dagBit(g,k)(t(h-1)))||''}"><u style="top:${y(B(T))}%"></u></div>`).join('')}${merker.map(h=>`<s class="pdx" style="left:${h===24?100:x(t(h))}%">${p2(h%24)}:00</s>`).join('')}<i class="lvp" style="left:${x(nå)}%;top:${y(P.at(-1))}%;animation-delay:-${nå%2000}ms"></i></div>`;
}
// Hvorfor prisen ble som den ble: øktene den dagen, prisen før og etter, og det du handlet.
function prisHvorfor(K,g,k){
  const P=K.get(g),i=P.length-1-dgSiden(k),fr=P[i-1]??10,a=+from(k),b=+from(pluss(k,1)),m=store.days[k]?.a?.[g]||0,O=store.sess.filter(x=>x.n===g&&x.e>a&&x.s<b&&x.m>=1),H=handler().filter(h=>h[1]===g&&key(h[0])===k),D=new Map;
  for(const[,,n,p]of H){const s=n<0?'You sold':'You bought',o=D.get(s)||{n:0,v:0};o.n+=Math.abs(n);o.v+=Math.abs(n)*p;D.set(s,o)}
  return`${dgSiden(k)?fmt(from(k),{weekday:'long',day:'numeric',month:'long'}):'Today'}${m>=1?`\n\u0001${g}\t${dur(m)}${O.slice(0,3).map(x=>`\n${x.s<a?'From the day before':`From ${klok(x.s)}`}\tto ${x.e>b?'after midnight':klok(x.e)}`).join('')}${O.length>3?`\nAnd ${fl(O.length-3,'more session','more sessions')}\t`:''}`:hviler(k)?'\nThe PC was off, so it stood still\t':'\nNot played, so it fell\t'}\nPrice that day\t${ett(fr)} to ${ett(P[i])}${[...D].map(([s,o])=>`\n${s}\t${nf(o.n)} at ${ett(o.v/o.n)}`).join('')}`;
}
// Det økta har gitt andelene til nå: 0,1 per minutt for hver andel, fra den ble kjøpt. Det ligger alt i prisen.
function tjenerNaa(g){
  const o=playing();if(o?.n!==g)return null;const x=store.sess.findLast(x=>x.n===g),m=nowMin(),v=x?m/Math.max(1,aktiv(x,x.s,x.e)):0,L=handler().filter(h=>h[1]===g);let s=0,fra=0;
  for(const[t,,n]of L)if(!x||t<=x.s)fra+=n;else s+=n*Math.min(m,aktiv(x,Math.min(t,x.e),x.e)*v);
  return{m,sum:(s+fra*m)*.1};
}
const tjentTall=v=>`${v<-.049?'−':'+'}${ett(Math.abs(v))}`;
// Et spill som kom på børsen i dag, og som du ikke har kjøpt. Er det flere, vises det siste.
function nykommer(K,G){
  if(age()<1)return'';const L=G.filter(g=>førsteDag(K,g)&&!handler().some(h=>h[1]===g)).map(g=>({g,s:store.sess.find(x=>x.n===g)?.s||0})).sort((a,b)=>b.s-a.s),g=L[0]?.g;if(!g)return'';
  const x=medNavn(g),p=naa(K,g);VIST.set(x.id,x);return`<section class="nyk"><div>${spillPynt(x)}<div><span class="m opp">New on the market today</span><b class="el">${esc(vis(g))}</b><span class="m">${p<10.05?'Starts at 10.0, the lowest price there is':'Started at 10.0, the lowest price there is'}</span></div><button class="bt kjop" data-do="mkjopny" data-id="${esc(g)}" ${p>ubrukt()+1e-6?'disabled':''}>Buy at ${ett(p)}</button></div></section>`;
}
// Snittprisen på andelene du har nå. Selger du alt og kjøper igjen, begynner den på nytt.
function kostnad(g){let n=0,k=0;for(const[,s,a,p]of[...handler()].sort((a,b)=>a[0]-b[0]))if(s===g){if(a>0){k+=a*p;n+=a}else if(n>0){k-=k/n*Math.min(n,-a);n=Math.max(0,n+a)}if(!n)k=0}return k}
let mandel=0;
const MARKDO={mkjopny:g=>{if(handle(g,1))say(`Bought 1 share of ${g} at ${nf(store.market.at(-1)[3],3)} coins.`);else say('You don’t have enough coins for that.');draw()},prvis:k=>{prvis=k;try{localStorage.setItem('altmulig-prisvis',k)}catch{}draw()},mdel:d=>{mandel=+d;antall=Math.max(1,Math.floor(ubrukt()*d/naa(kurser(),aksje)+1e-9));draw()},selgendre:()=>{const o=selgved()[aksje];selgUt={g:aksje,v:o?String(o.p):''};draw();$('savp')?.select()}};
