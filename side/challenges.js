/* Challenges. Game Market: prisen på et spill følger minuttene du spiller. Settes inn foran app.js av build.py. */
// Poengene bak prisen faller 7 % hver dag og stiger 0,1 per minutt. Bare handlene lagres: store.market=[[tid, spill, antall (minus er salg), pris]]. Resten regnes ut.
const COINS=1000,PRIS=(s,min)=>s*.93+min*.1,HOLDE=p=>(p-10)*.7;
let aksje='',antall=1,mvis='t';
const handler=()=>Array.isArray(store.market)?store.market:[];
function kurser(){ // pris per dag for hvert spill, fra første dag med måling til i dag
  const n=Math.max(0,age())+1,K=new Map,D=Array.from({length:n},(_,i)=>store.days[key(dayAt(n-1-i))]?.a||{});
  for(const g of new Set(D.flatMap(Object.keys))){let s=0,tot=0;const P=D.map(a=>{const m=has(a,g)?a[g]:0;tot+=m;return 10+(s=PRIS(s,m))});if(tot>=1)K.set(g,P)}
  return K;
}
const eier=(g,til=Infinity)=>handler().reduce((s,[t,n,a])=>n===g&&t<til?s+a:s,0),ubrukt=(til=Infinity)=>COINS-handler().reduce((s,[t,,a,p])=>t<til?s+a*p:s,0);
const naa=(K,g)=>Math.round((K.get(g)?.at(-1)??10)*10)/10,verdi=K=>ubrukt()+[...new Set(handler().map(h=>h[1]))].reduce((s,g)=>s+eier(g)*naa(K,g),0);
function handle(g,a,K=kurser()){const p=naa(K,g);if(!a||a>0&&a*p>ubrukt()+1e-6||a<0&&-a>eier(g))return false;if(!Array.isArray(store.market))store.market=[];store.market.push([Date.now(),g,a,p]);save();return true}
// Et spill som skjules eller får en annen type, forlater markedet. Andelene selges til siste pris.
function ryddMarked(K){for(const g of new Set(handler().map(h=>h[1])))if(eier(g)>0&&catOf(g)!=='Spill'){const n=eier(g);if(handle(g,-n,K))say(`${vis(g)} left the market. Your ${fl(n,'share')} sold for ${nf(n*naa(K,g))} coins.`)}}
const pst=(a,b)=>{const p=(a/b-1)*100;return`<span class="${p>=.05?'opp':p<=-.05?'ned':''}">${p>=.05?'+':p<=-.05?'−':''}${Math.abs(p).toFixed(1)}%</span>`},ett=x=>x.toLocaleString('en-GB',{minimumFractionDigits:1,maximumFractionDigits:1});
const mini=P=>{const L=P.slice(-30),a=Math.min(...L),b=Math.max(...L)-a||1;return L.length<2?'–':`<svg class="mini" viewBox="0 0 100 30" preserveAspectRatio="none" aria-hidden="true"><path d="${L.map((p,i)=>`${i?'L':'M'}${i/(L.length-1)*100} ${28-(p-a)/b*26}`).join('')}"/></svg>`};
// P er verdier, én per dag, der den siste er i dag.
function kurve(P,hva,des){
  if(P.length<2)P=[P[0],P[0]];const n=P.length,lo=Math.min(...P),hi=Math.max(...P),st=[1,2,5,10,20,25,50,100,200,250,500,1000,2000,5000].find(s=>Math.max(des?hi:hi-lo,hi*.1,1)/s<=4)||1e4,A=des?0:Math.max(0,Math.floor(lo/st-.01)*st),Y=Math.max(A+st,Math.ceil(hi/st)*st),x=i=>i/(n-1)*100,y=v=>100-(v-A)/(Y-A)*100,Q=P.map((v,i)=>[x(i),y(v)]),w=$('main').clientWidth||900,ev=Math.max(1,Math.ceil(n/((w>940?w-460:w-110)/90))),ny=n===2&&P[0]===P[1];
  return`<div id="plot">${Array.from({length:Math.round((Y-A)/st)+1},(_,i)=>`<div class="gl" style="bottom:${i*st/(Y-A)*100}%"><em>${nf(A+i*st)}</em></div>`).join('')}
  <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="fade" x1="0" y1="0" x2="0" y2="1"><stop stop-color="var(--acc)" stop-opacity=".2"/><stop offset="1" stop-color="var(--acc)" stop-opacity="0"/></linearGradient></defs>${A?'':`<path d="${curve(Q)}L100 100L0 100Z" fill="url(#fade)"/>`}<path class="c" d="${curve(Q)}"/></svg>
  ${P.map((v,i)=>ny&&!i?'':`<div class="col" tabindex="0" role="img" style="left:${x(i)}%;width:${Math.min(16,100/(n-1))}%" data-tip="${near(n-1-i)}\n${hva}\t${des?ett(v):nf(v)}"><u style="top:${y(v)}%"></u>${(n-1-i)%ev?'':`<s>${near(n-1-i)}</s>`}</div>`).join('')}</div>`;
}
function marked(){
  const K=kurser();ryddMarked(K);const G=[...K.keys()].filter(g=>catOf(g)==='Spill').sort((a,b)=>naa(K,b)-naa(K,a)),H=handler(),igår=g=>K.get(g).at(-2)??10,V=verdi(K),U=ubrukt();
  const under='Buy the games you will play. Sell the ones you forget.',bytt=(k,n)=>H.length?`<button class="bt" data-do="mvis" data-id="${k}">${n}</button>`:'';
  if(!G.length)return[under,`<section>${hdr('Game Market','Every game you play gets a price')}${tomSide('coins','No prices yet','Prices appear when you have played.',seSpill)}</section>`];
  if(!G.includes(aksje))aksje=G[0];const beste=[...G].sort((a,b)=>naa(K,b)/igår(b)-naa(K,a)/igår(a))[0],opp=G.filter(g=>naa(K,g)>igår(g)).length,p=naa(K,aksje),har=eier(aksje);antall=Math.max(1,antall);
  const L=K.get(aksje).slice(-30),min=store.days[key(dayAt(0))]?.a[aksje]||0,rest=Math.ceil(HOLDE(igår(aksje))-min-1e-6);
  const topp=(t,s,v)=>hdr(t,s,`<b class="pris">${v}</b>`),rad=(a,b)=>`<div class="tr"><span>${a}</span><b>${b}</b></div>`;
  const T=()=>two(topp(esc(aksje),L.length>1?`Price, last ${L.length} days`:'Price, first day',ett(p))+kurve(L,'Price',1),hdr('Trade',esc(aksje),bytt('c','Your coins'))+`<div class="stk"><button data-do="mant" data-id="-1" aria-label="Fewer shares" ${antall<2?'disabled':''}>−</button><b role="status">${fl(antall,'share')}</b><button data-do="mant" data-id="1" aria-label="More shares">+</button></div>${rad('Price',ett(p))}${rad('Total',ett(antall*p)+' coins')}${rad('You own',nf(har))}${antall*p>U+1e-6?`<p class="m s">${Math.floor(U/p+1e-9)?`You can afford ${nf(Math.floor(U/p+1e-9))}.`:'You can’t afford this one yet.'}</p>`:''}<div class="kjs"><button class="bt ba" data-do="mkjop" ${antall*p>U+1e-6?'disabled':''}>Buy</button><button class="bt" data-do="mselg" ${antall>har?'disabled':''}>Sell</button></div><div class="now">${ic('timer')}<div><b>${rest>0?`${dur(rest)} ${min>=1?'more ':''}today keeps the price`:p>Math.round(igår(aksje)*10)/10?'The price is going up':'You have kept the price today'}</b><span class="m">${rest>0?'Play more and it goes up':p>Math.round(igår(aksje)*10)/10?'You have played enough today':'Play more and it goes up'}</span></div></div>`);
  const C=()=>{const n=-until(key(H[0][0]))+1,P=Array.from({length:n},(_,i)=>{const k=n-1-i,til=+dayAt(k-1);return k?ubrukt(til)+[...new Set(H.map(h=>h[1]))].reduce((s,g)=>s+eier(g,til)*(K.get(g)?.at(-1-k)??10),0):V});
    const R=[...new Set(H.map(h=>h[1]))].map(g=>{const h=H.filter(x=>x[1]===g),kj=h.filter(x=>x[2]>0),sa=h.filter(x=>x[2]<0),nk=add(kj.map(x=>x[2])),ns=-add(sa.map(x=>x[2])),ut=add(kj.map(x=>x[2]*x[3])),inn=-add(sa.map(x=>x[2]*x[3])),e=nk-ns;return{g,kj:ut/nk,hva:e?`worth ${nf(naa(K,g))}`:`sold at ${nf(inn/ns)}`,r:inn+e*naa(K,g)-ut}}).sort((a,b)=>b.r-a.r);
    return two(topp('Your coins',n>1?`Since you started, ${n>14?fl(Math.floor((n-1)/7),'week'):fl(n-1,'day')} ago`:'You started today',nf(V))+kurve(P.slice(-120),'Coins'),hdr('Your trades','Best first',bytt('t','Trade'))+R.slice(0,5).map(x=>`<div class="hl">${ico(x.g)}<div><b class="el">${esc(x.g)}</b><span class="m">Bought at ${nf(x.kj)}, ${x.hva}</span></div><b class="${x.r>=.5?'opp':x.r<=-.5?'ned':''}">${x.r>=.5?'+':x.r<=-.5?'−':''}${nf(Math.abs(x.r))}</b></div>`).join(''))};
  return[under,kpi([['coins','bl','You have',nf(V),Math.round((V/COINS-1)*100)?delta(V,COINS):'',`Coins, started with ${nf(COINS)}`],['layers','li','To spend',nf(U),'','Coins you have not used'],['trending-up','gr','Best today',esc(beste),'',`${pst(naa(K,beste),igår(beste))} since yesterday`],['flame','or','Going up',`${opp} of ${G.length}`,'','Games you play enough']])+
  (mvis==='c'&&H.length?C():T())+`<section class="tb mk">${hdr('All games','A price falls at midnight and rises while you play')}${table(['Game','Price','Since yesterday','Last 30 days','You own'],G.map(g=>{const e=eier(g);return[`<button class="vg1" data-do="maksje" data-id="${esc(g)}" aria-pressed="${g===aksje&&mvis==='t'}">${name(g)}</button>`,ett(naa(K,g)),pst(naa(K,g),igår(g)),mini(K.get(g)),e?`<b>${nf(e)}</b>, worth ${nf(e*naa(K,g))}`:'–']}),'')}</section>`];
}
// Fanene i Challenges
// Battle pass er skjult til Mathias har bestemt om den skal være med. Prøvene slår den på.
let medPass=false;try{medPass=localStorage.getItem('altmulig-pass')==='1'}catch{}
let fane='norge';try{const f=localStorage.getItem('altmulig-fane');if(['league','market','fantasy',...(medPass?['pass']:[])].includes(f))fane=f}catch{}
function utfordringer(){const[u,h]=fane==='norge'?norgeside():fane==='league'?ligaside():fane==='fantasy'?fantasyside():fane==='pass'?passide():marked();return['Challenges',u,`<div class="ss" role="group" aria-label="Challenge">${[['norge','Across Norway'],['market','Game Market'],['league','League'],['fantasy','Fantasy'],...(medPass?[['pass','Battle pass']]:[])].map(([k,n])=>`<button data-do="fane" data-id="${k}" aria-pressed="${fane===k}">${n}</button>`).join('')}</div>`,h]}
// Kaster rader i datafilen som ikke har riktig form, så én ødelagt rad aldri kan stoppe appen.
function renskUtfordringer(s){
  const tall=Number.isFinite,navn=L=>Array.isArray(L)?[...new Set(L.filter(n=>typeof n==='string'&&n))]:null,dag=u=>typeof u==='string'&&/^\d{4}-\d\d-\d\d$/.test(u),obj=o=>o&&typeof o==='object'&&!Array.isArray(o);
  if(s.market!==undefined)s.market=(Array.isArray(s.market)?s.market:[]).filter(x=>Array.isArray(x)&&tall(x[0])&&typeof x[1]==='string'&&x[1]&&tall(x[2])&&tall(x[3])&&x[3]>=0);
  if(s.serier!==undefined)s.serier=obj(s.serier)?Object.fromEntries(Object.entries(s.serier).filter(([y,L])=>/^\d{4}$/.test(y)&&Array.isArray(L)).map(([y,L])=>[y,L.filter(x=>Array.isArray(x)&&typeof x[0]==='string'&&x[0]&&tall(x[1])).map(x=>[x[0],x[1],+x[2]||0,+x[3]||0])])):{};
  const l=s.league;if(l===undefined||l===null)return;if(!obj(l)||!dag(l.uke)||!navn(l.lag)||!Array.isArray(l.hist)){s.league=null;return}
  l.lag=navn(l.lag);l.ut=obj(l.ut)?Object.fromEntries(Object.entries(l.ut).filter(([,u])=>dag(u))):{};l.hist=l.hist.filter(h=>obj(h)&&dag(h.u)&&navn(h.L)?.length).map(h=>({...h,L:navn(h.L),m:typeof h.m==='string'?h.m:''}));
}
function nyttSpillnavn(s,g,n){const F=s.fantasy,bytt=L=>Array.isArray(L)?[...new Set(L.map(x=>x===g?n:x))]:L;if(F&&typeof F==='object'){F.lag=bytt(F.lag);F.neste=bytt(F.neste);for(const h of Array.isArray(F.hist)?F.hist:[])if(h)h.L=bytt(h.L)}for(const p of Array.isArray(s.pass)?s.pass:[])if(p?.n===g)p.n=n;if(s.jakt?.n===g)s.jakt.n=n;s.ikkespor=bytt(s.ikkespor);if(s.merker&&has(s.merker,g)){if(!has(s.merker,n))s.merker[n]=s.merker[g];delete s.merker[g]}if(has(s.foer||{},g)){s.foer[n]=Math.max(s.foer[n]||0,s.foer[g]);delete s.foer[g]}if(Array.isArray(s.steam))s.steam=[...new Set(s.steam.map(x=>x===g?n:x))];for(const k in s.mnd||{})if(s.mnd[k].n===g)s.mnd[k].n=n;for(const y in s.serier||{}){const L=s.serier[y];if(!L.some(x=>x[0]===n))for(const x of L)if(x[0]===g)x[0]=n}if(Array.isArray(s.market))for(const x of s.market)if(x[1]===g)x[1]=n;const l=s.league,b=L=>[...new Set(L.map(x=>x===g?n:x))];if(l&&Array.isArray(l.lag)&&Array.isArray(l.hist)){l.lag=b(l.lag);for(const h of l.hist){h.L=b(h.L);if(h.m===g)h.m=n}}}
const MDO={
  fane:k=>{fane=k;try{localStorage.setItem('altmulig-fane',k)}catch{}draw();$('main').scrollTo(0,0)},
  mvis:k=>{mvis=k;draw()},maksje:g=>{aksje=g;antall=1;mvis='t';draw();$('main').scrollTo({top:0,behavior:'smooth'})},mant:d=>{antall=Math.max(1,antall+ +d);draw()},
  mkjop:()=>{const n=antall,g=aksje;if(handle(g,n)){antall=1;say(`Bought ${fl(n,'share')} of ${g}.`)}else say('You don’t have enough coins for that.');draw()},
  mselg:()=>{const n=antall,g=aksje;if(handle(g,-n)){antall=1;say(`Sold ${fl(n,'share')} of ${g}.`)}else say('You don’t own that many shares.');draw()}};
