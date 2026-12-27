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
function prisBane(K,g,k,S){const P=K.get(g)||[],s=(P[P.length-2-dgSiden(k)]??10)-10,m=dagBit(g,k,S);return Object.assign(T=>10+s*(1-.07*dagdel(T,k))+m(T)*.1,{okter:m.okter})}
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
  if(document.hidden||page!=='challenges'||fane!=='market'||!pSist.g)return;const E=document.querySelectorAll('[data-pris]');if(!E.length)return;
  const K=kurser();if(!K.has(pSist.g))return;const nå=Date.now(),p=naa(K,pSist.g),d=p-pSist.v,sov=nå-pSist.t>4e3||nå<pSist.t;pSist.t=nå;pSist.v=sov||Math.abs(d)<.0015||matchMedia('(prefers-reduced-motion:reduce)').matches?p:kr3(pSist.v+d*(.2+Math.random()*.6));
  for(const e of E){const t=tre(pSist.v);if(e.textContent!==t)e.textContent=t}
}
setInterval(prisTikk,1000);
/* ---------- Dagen i dag, og handlene ---------- */
// Punktene for det du har kjøpt og solgt. Teksten vises når den får plass, ellers når du peker.
function handelPunkter(H){
  const slutt={b:-99,s:-99};return H.sort((a,b)=>a.x-b.x).map(h=>{const s=h.n<0?'s':'b',plass=h.x-slutt[s]>13;if(plass)slutt[s]=h.x;return`<i class="hpk ${s}" style="left:${h.x}%;top:${h.y}%"></i>${plass?`<span class="hpt ${s} ${h.x<7?'v':h.x>93?'h':''}" style="left:${h.x}%;top:${h.y}%">${s==='s'?'Sold':'Bought'} ${nf(Math.abs(h.n))}</span>`:''}`}).join('');
}
function prisDag(K,g){
  const nå=Date.now(),k=key(nå),a=+from(k),b=+from(pluss(k,1)),B=prisBane(K,g,k),V=[];for(let T=a;T<nå;T+=3e5)V.push([T,B(T)]);V.push([nå,naa(K,g)]);
  const P=V.map(v=>v[1]),lo=Math.min(...P),hi=Math.max(...P),st=[.1,.2,.5,1,2,5,10,20,50,100].find(s=>(hi-lo+s*.4)/s<=4)||200,A=Math.max(0,Math.floor((lo-st*.2)/st)*st),Y=Math.max(A+st,Math.ceil((hi+st*.1)/st)*st),x=T=>(T-a)/(b-a)*100,y=v=>100-(v-A)/(Y-A)*100,d='M'+V.map(v=>x(v[0]).toFixed(2)+' '+y(v[1]).toFixed(2)).join('L'),t=h=>+new Date(new Date(a).getFullYear(),new Date(a).getMonth(),new Date(a).getDate(),h);
  const H=handler().filter(h=>h[1]===g&&key(h[0])===k&&h[0]<=nå).map(h=>({n:h[2],x:x(h[0]),y:y(B(h[0]))}));
  return`<div id="plot" class="pdag">${Array.from({length:Math.round((Y-A)/st)+1},(_,i)=>`<div class="gl" style="bottom:${i*st/(Y-A)*100}%"><em>${nf(A+i*st,st<1?1:0)}</em></div>`).join('')}<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="fade" x1="0" y1="0" x2="0" y2="1"><stop stop-color="var(--acc)" stop-opacity=".2"/><stop offset="1" stop-color="var(--acc)" stop-opacity="0"/></linearGradient></defs><path d="${d}L${x(nå)} 100L0 100Z" fill="url(#fade)"/><path class="c" d="${d}"/></svg>
  ${Array.from({length:24},(_,h)=>[h,t(h)]).filter(([,T])=>T<=nå).map(([h,T])=>`<div class="col" tabindex="0" role="img" style="left:${x(T)}%;width:${100/24}%" data-tip="${p2(h)}:00\nPrice\t${tre(B(T))}${h&&(o=>o>=.5?`\nPlayed the hour before\t${dur(o)}`:'')(dagBit(g,k)(T)-dagBit(g,k)(t(h-1)))||''}"><u style="top:${y(B(T))}%"></u></div>`).join('')}${[0,6,12,18,24].map(h=>`<s class="pdx" style="left:${h===24?100:x(t(h))}%">${p2(h)}</s>`).join('')}<i class="lvp" style="left:${x(nå)}%;top:${y(P.at(-1))}%;animation-delay:-${nå%2000}ms"></i>${handelPunkter(H)}</div>`;
}
// Snittprisen på andelene du har nå. Selger du alt og kjøper igjen, begynner den på nytt.
function kostnad(g){let n=0,k=0;for(const[,s,a,p]of[...handler()].sort((a,b)=>a[0]-b[0]))if(s===g){if(a>0){k+=a*p;n+=a}else if(n>0){k-=k/n*Math.min(n,-a);n=Math.max(0,n+a)}if(!n)k=0}return k}
const MARKDO={prvis:k=>{prvis=k;try{localStorage.setItem('altmulig-prisvis',k)}catch{}draw()},mdel:d=>{antall=Math.max(1,Math.floor(ubrukt()*d/naa(kurser(),aksje)+1e-9));draw()},selgendre:()=>{const o=selgved()[aksje];selgUt={g:aksje,v:o?String(o.p):''};draw();$('savp')?.select()}};
