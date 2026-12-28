/* Game Market: dine egne fond. Mange spill, én pris. Settes inn foran start.js av build.py. */
// store.fond=[{id, n: navnet, t: startet, S:[{t, u:{spill: hvor mye av det ett fond er}}], b: borte}]. En ny blanding er en ny rad i S, regnet slik at prisen er den samme før og etter.
// I handlene og i prisene heter fondet «fond:id», så det kjøpes og selges som et spill.
let fnValgt='',fnRed=null,fnAnt=1; // fnRed={id, n, W:{spill: prosent}} mens du lager eller endrer
const fnEr=g=>typeof g==='string'&&g.startsWith('fond:'),fnAlle=()=>Array.isArray(store.fond)?store.fond:[],fnLev=()=>fnAlle().filter(f=>!f.b),fnFinn=g=>fnAlle().find(f=>'fond:'+f.id===g);
const fnSum=(K,u,k)=>add(Object.entries(u).map(([g,x])=>x*(k?K.get(g)?.at(-1-k)??10:naa(K,g))));
// Dagene til og med i går er ferdige og huskes for hvert fond, til noe i dem er endret (lmHusk i markedet.js byttes da ut). Bare i dag regnes hver gang.
let ghHusk={h:null,k:'',M:new Map};
function fnGamle(K,id,merke,lag){
  if(!K.gml)return lag();if(ghHusk.h!==lmHusk||ghHusk.k!==K.gml)ghHusk={h:lmHusk,k:K.gml,M:new Map};const x=ghHusk.M.get(id);if(x?.merke===merke)return x.v;const v=lag();ghHusk.M.set(id,{merke,v});return v;
}
function fnKurser(K,n){
  const dag=(f,i)=>{const k=n-1-i,til=+dayAt(k-1);return fnSum(K,(f.S.findLast(s=>s.t<til)||f.S[0]).u,k)};
  for(const f of fnAlle())K.set('fond:'+f.id,[...fnGamle(K,'fond:'+f.id,JSON.stringify(f.S),()=>Array.from({length:n-1},(_,i)=>dag(f,i))),dag(f,n-1)]);return K;
}
// Hvor mange prosent hvert spill er av fondet nå, størst først.
const fnBland=(f,K=kurser())=>{const u=f.S.at(-1).u,s=fnSum(K,u,0);return Object.entries(u).map(([g,x])=>[g,x*naa(K,g)/s*100]).sort((a,b)=>b[1]-a[1])};
// Hele prosent som alltid blir 100. Den du drar i, får det du sier, og de andre deler resten som før. Hver har minst 1.
function fnFordel(W,g,v){
  const N=Object.keys(W),R=N.filter(n=>n!==g);if(!R.length)return{...W,[g]:100};v=has(W,g)?Math.max(1,Math.min(100-R.length,Math.round(v))):0;const igjen=100-v,sum=add(R.map(n=>W[n]))||1,U=R.map(n=>[n,Math.max(1,W[n]/sum*igjen)]),L=U.map(([n,x])=>[n,Math.floor(x),x%1]);
  let d=igjen-add(L.map(x=>x[1]));for(const x of[...L].sort((a,b)=>b[2]-a[2])){if(d<=0)break;x[1]++;d--}while(d>0){L[0][1]++;d--}while(d<0){const x=[...L].sort((a,b)=>b[1]-a[1])[0];x[1]--;d++}
  const ut=Object.fromEntries(L.map(x=>[x[0],x[1]]));return Object.fromEntries(N.map(n=>[n,n===g?v:ut[n]]));
}
const fnLikt=N=>{const a=Math.floor(100/N.length),r=100-a*N.length;return Object.fromEntries(N.map((n,i)=>[n,a+(i<r?1:0)]))};
// Skjules et spill, deles verdien på resten. Med ett spill igjen blir andelene dine til andeler i det spillet.
function fnRydd(K){
  for(const f of fnLev()){
    const u=f.S.at(-1).u,N=Object.keys(u),B=N.filter(g=>catOf(g)==='Spill');if(B.length===N.length)continue;const id='fond:'+f.id,P=naa(K,id),rest=B.length?fnSum(K,Object.fromEntries(B.map(g=>[g,u[g]])),0):0;dirty=true;
    if(B.length>1){f.S.push({t:Date.now(),u:Object.fromEntries(B.map(g=>[g,u[g]*P/rest]))});K.set(id,[...K.get(id).slice(0,-1),P]);continue}
    const n=eier(id);f.b=true;if(n>0&&handle(id,-n,K)&&B.length){const x=Math.floor(n*P/naa(K,B[0])+1e-9);if(x)handle(B[0],x,K);say(`${f.n} had one game left. Your shares are now in ${vis(B[0])}.`)}else say(`${f.n} had no games left, so it is gone.`);
  }
}
function fnNavn(s,g,n){for(const f of Array.isArray(s.fond)?s.fond:[])for(const x of f?.S||[])if(x?.u&&has(x.u,g)){x.u[n]=(x.u[n]||0)+x.u[g];delete x.u[g]}}
// Slettes timene til et spill, går det ut av fondene. Et fond uten spill er borte, med handlene.
function fnSlett(s,uten){if(!Array.isArray(s.fond))return;for(const f of s.fond){for(const x of f.S)uten(x.u);f.S=f.S.filter(x=>Object.keys(x.u).length)}const B=s.fond.filter(f=>!f.S.length).map(f=>'fond:'+f.id);s.fond=s.fond.filter(f=>f.S.length);if(B.length&&Array.isArray(s.market))s.market=s.market.filter(h=>!B.includes(h[1]))}
function renskFond(s){
  if(s.fond===undefined)return;const tall=Number.isFinite,obj=o=>o&&typeof o==='object'&&!Array.isArray(o),S=new Set;
  s.fond=(Array.isArray(s.fond)?s.fond:[]).filter(f=>obj(f)&&typeof f.id==='string'&&f.id&&!S.has(f.id)&&S.add(f.id)&&Array.isArray(f.S)).map(f=>({id:f.id,n:typeof f.n==='string'&&f.n.trim()?f.n.trim().slice(0,30):'Fund',t:tall(f.t)?f.t:0,S:f.S.filter(x=>obj(x)&&tall(x.t)&&obj(x.u)).map(x=>({t:x.t,u:Object.fromEntries(Object.entries(x.u).filter(([,v])=>tall(v)&&v>0))})).filter(x=>Object.keys(x.u).length),...(f.b?{b:true}:{})})).filter(f=>f.S.length);
}
/* ---------- Siden ---------- */
const FNF=['#3f7df6','#e08a24','#1b9a90','#8a63e8','#d6568f','#5a9e3a','#b5483d','#5d6470'];
const fnFarger=N=>{const F=ulikeFarger(N);return Object.fromEntries(N.map((n,i)=>[n,F[i]||FNF[i%8]]))};
const fnStripe=(L,F)=>`<div class="bst fnb" role="img" aria-label="${esc(L.map(([g,p])=>`${vis(g)} ${Math.round(p)}%`).join(', '))}">${L.map(([g,p])=>`<i style="flex:${nf2(p)} 1 0;background:${F[g]}" data-tip="${esc(`${vis(g)}\n${Math.round(p)}%`)}"></i>`).join('')}</div>`;
// Slik ville blandingen gått, fra 100, så langt tilbake som alle spillene har hatt en pris. Høyst 30 dager.
function fnProve(K,W){
  const N=Object.keys(W);let n=Math.min(30,K.get(N[0]).length-1);while(n>1&&N.some(g=>bsDa(K,g,n)===null))n--;const u=Object.fromEntries(N.map(g=>[g,W[g]/(K.get(g).at(-1-n)??10)]));return{n,u,V:Array.from({length:n+1},(_,i)=>fnSum(K,u,n-i))};
}
const fnG=K=>[...K.keys()].filter(g=>catOf(g)==='Spill').sort((a,b)=>naa(K,b)-naa(K,a));
function fnHoyre(K){
  const N=Object.keys(fnRed.W),T='How it would have done';if(N.length<2)return hdr(T,'From 100')+`<p class="m">${N.length?'Add one more game.':'Pick at least two games.'}</p>`;
  // Spill uten historie kan ikke være med bakover. Da vises de andre, og det står at de mangler.
  const G=N.filter(g=>bsDa(K,g,1)!==null),nye=N.length-G.length,L=N.map(g=>[g,fnRed.W[g]]).sort((a,b)=>b[1]-a[1]),F=fnFarger(L.map(x=>x[0])),p=G.length?fnProve(K,Object.fromEntries(G.map(g=>[g,fnRed.W[g]/add(G.map(x=>fnRed.W[x]))]).map(([g,w])=>[g,w*100]))):null;
  return hdr(T,p?`The last ${fl(p.n,'day')}, starting at 100`:'From 100',p?`<b class="pris">${ett(p.V.at(-1))}</b>`:'')+(p?cnLinjer([['This mix','var(--acc)',p.V]],1,true):'')+(nye?`<p class="m fnny">${p?`${fl(nye,'game')} without a price before today ${nye>1?'are':'is'} not in the graph.`:'None of these had a price before today.'}</p>`:'')+fnStripe(L,F)+L.slice(0,6).map(([g,w])=>{const f=p&&G.includes(g)?K.get(g).at(-1-p.n)??10:null;return`<div class="hl">${ico(g)}<div><b class="el">${esc(vis(g))}</b><span class="m">${w}% of the fund</span></div><b>${f===null?'<span class="m">New</span>':pst(naa(K,g),f)}</b></div>`}).join('')+(L.length>6?`<p class="m">And ${L.length-6} more.</p>`:'');
}
const FNMAKS=30;let fnAlt=[];
// Spillene som ikke er med, etter søket.
function fnResten(K){
  const L=ntTreff(fnAlt,fnRed.q||'').filter(e=>!has(fnRed.W,e.g)),n=fnRed.flere?200:fnRed.q?12:8,full=Object.keys(fnRed.W).length>=FNMAKS;
  return L.slice(0,n).map(e=>`<button type="button" class="ntr" data-do="fnmed" data-id="${esc(e.g)}" aria-label="Add ${esc(vis(e.g))}" ${full?sperret('Add',`A fund holds ${FNMAKS} games`):''}>${ico(e.g)}<span><b class="el">${esc(vis(e.g))}</b><span class="m">${ntUnder(e)}</span></span><b>${ett(naa(K,e.g))}</b>${ic('plus')}</button>`).join('')+(L.length>n?`<button type="button" class="bt liten" data-do="fnflere">${L.length-n} more</button>`:'')||`<p class="m ntt">${fnRed.q?'No game with that name.':'Every game you have is in the fund.'}</p>`;
}
function fnSkjema(K){
  const N=Object.keys(fnRed.W),GR=ntGrupper(fnAlt);
  return`<div class="r cnr2"><section>${hdr(fnRed.id?'Change the fund':'New fund',fnRed.id?'The price goes on from where it is':'')}<form id="fnf"><label class="fnn"><span class="m">Name</span><input class="in" id="fnnavn" maxlength="30" autocomplete="off" placeholder="My gacha games" value="${esc(fnRed.n)}"></label>
  <label class="bsk fnsk">${ic('search')}<input id="fnq" autocomplete="off" placeholder="Search your games" aria-label="Search your games" value="${esc(fnRed.q||'')}"></label>${GR.length?`<div class="fngr" role="group" aria-label="Add many at once">${GR.map(([k,t,G])=>`<button type="button" class="bt liten" data-do="fngr" data-id="${k}" aria-pressed="${G.every(g=>has(fnRed.W,g))}">${t} <span class="m">${G.length}</span></button>`).join('')}</div>`:''}
  <div id="fnres" class="fnres">${fnResten(K)}</div>
  <div class="fnhd"><h3>In the fund <span class="m">${N.length}</span></h3>${N.length>1?'<button type="button" class="bt liten" data-do="fnlikt">Share equally</button>':''}</div>${N.length?`<div class="fnl">${N.map(g=>`<div class="fng">${ico(g)}<div><span class="fnt"><b class="el">${esc(vis(g))}</b><b data-fnp="${esc(g)}">${fnRed.W[g]}%</b></span><input type="range" min="1" max="99" step="1" value="${fnRed.W[g]}" data-fng="${esc(g)}" aria-label="How much of the fund is ${esc(vis(g))}, in percent" ${N.length<2?'disabled':''}></div><button type="button" class="bt liten ikon" data-do="fnmed" data-id="${esc(g)}" aria-label="Take out ${esc(vis(g))}">${ic('x')}</button></div>`).join('')}</div>`:'<p class="m">Nothing yet. Pick two games or more.</p>'}
  <div class="cns"><button type="button" class="bt" data-do="fnavbryt">Cancel</button><button class="bt bk" id="fnok" ${N.length<2?'disabled':''}>${fnRed.id?'Save the mix':'Start the fund'}</button></div></form></section><section id="fnh">${fnHoyre(K)}</section></div>`;
}
// Alle spillene i biblioteket kan velges. Rekkefølgen står fast så lenge vinduet er åpent.
const fnStart=r=>{fnAlt=ntAlle();ntVelg(fnAlt);fnRed={q:'',flere:false,...r}},fnSlutt=()=>{fnRed=null;fnAlt=[];ntProv=new Set};
function fnSide(K){
  if(fnRed)return fnSkjema(K);const F=fnLev(),G=ntAlle();if(!F.length)return`<section>${hdr('Your funds','')}${tomSide('layers',G.length<2?'You need two games first':'Put your games together',G.length<2?'A fund is made of two games or more.':'A fund follows many games at once. You buy and sell it like one game.',G.length<2?'':'<button class="bt bk" data-do="fnny">New fund</button>')}</section>`;
  const f=F.find(x=>x.id===fnValgt)||F[0],id='fond:'+f.id,p=naa(K,id),i=K.get(id).at(-2)??p,U=ubrukt(),har=eier(id),L=fnBland(f,K),C=fnFarger(L.map(x=>x[0])),dg=Math.max(0,-until(key(f.t))),n=Math.min(K.get(id).length,Math.max(8,dg+1)),V=K.get(id).slice(-n);V[V.length-1]=p;fnAnt=Math.max(1,fnAnt);
  const rad=(a,b)=>`<div class="tr"><span>${a}</span><b>${b}</b></div>`,u=f.S.at(-1).u,dyr=fnAnt*p>U+1e-6,D=L.map(([g])=>[g,u[g]*(naa(K,g)-(K.get(g)?.at(-2)??10)),store.days[key(dayAt(0))]?.a?.[g]||0]).sort((a,b)=>Math.abs(b[1])-Math.abs(a[1]));
  return`<section class="lgv">${F.length>1?`<div class="ss" role="group" aria-label="Fund">${F.map(x=>`<button data-do="fnvelg" data-id="${esc(x.id)}" aria-pressed="${x===f}">${esc(x.n)}</button>`).join('')}</div>`:'<span></span>'}<button class="bt" data-do="fnny">${ic('plus')}New fund</button></section><div class="r cnr2"><section>${hdr(esc(f.n),dg<1?'Started today at 100':`Started ${dg===1?'yesterday':near(dg)} at 100`,`<div class="fnx"><b class="pris">${ett(p)}</b><span class="m">${pst(p,i)} today</span></div>`)}${cnLinjer([[esc(f.n),'var(--acc)',V]],1)}${n>dg+1?'<p class="m cnx">The days before you started show how the same mix would have done.</p>':''}${fnStripe(L,C)}<div class="bsf cnt">${L.slice(0,8).map(([g,x])=>`<span><i style="background:${C[g]}"></i>${esc(vis(g))} <span class="m">${Math.round(x)}%</span></span>`).join('')}</div><h3 class="cnhh">What moved it today</h3>${D.slice(0,6).map(([g,d,m])=>`<div class="hl">${ico(g)}<div><b class="el">${esc(vis(g))}</b><span class="m">${m>=1?`Played ${dur(m)}`:'Not played today'}</span></div><b class="${d>=.05?'opp':d<=-.05?'ned':''}">${d>=.05?'+':d<=-.05?'−':''}${ett(Math.abs(d))}</b></div>`).join('')}</section><section>${hdr('Trade',har?`You have ${fl(har,'share')}`:esc(f.n))}<div class="stk"><button data-do="fnant" data-id="-1" aria-label="Fewer shares" ${fnAnt<2?sperret('Fewer shares','One share is the least you can trade'):''}>−</button><b role="status">${fl(fnAnt,'share')}</b><button data-do="fnant" data-id="1" aria-label="More shares">+</button></div>${rad('Price',ett(p))}${rad('Total',ett(fnAnt*p)+' coins')}${rad('To spend',nf(U)+' coins')}${rad('You own',nf(har))}<p class="m kjbs" role="status">${dyr?U>=p?`You can afford ${nf(Math.floor(U/p+1e-9))}.`:'You can’t afford this one yet.':''}</p><div class="kjs"><button class="bt kjop" data-do="fnkjop" ${dyr?sperret('Buy','You can’t afford this many'):''}>Buy</button><button class="bt selg" data-do="fnselg" ${fnAnt>har?sperret('Sell',har?`You only have ${fl(har,'share')}`:'You don’t own any shares in this one yet'):''}>Sell</button></div><div class="fnk"><button class="bt" data-do="fnendre">${ic('sliders')}Change the mix</button><button class="bt" data-do="fnslett">Close the fund</button></div><div class="now">${ic('gamepad-2')}<div><b>${esc(vis(L[0][0]))} moves it the most</b><span class="m">${Math.round(L[0][1])}% of the fund</span></div></div></section></div>`;
}
document.addEventListener('input',e=>{
  if(!fnRed)return;if(e.target.id==='fnnavn'){fnRed.n=e.target.value;return}if(e.target.id==='fnq'){fnRed.q=e.target.value;fnRed.flere=false;$('fnres').innerHTML=fnResten(kurser());return}const g=e.target.dataset?.fng;if(!g||!has(fnRed.W,g))return;fnRed.W=fnFordel(fnRed.W,g,+e.target.value);
  for(const x of document.querySelectorAll('[data-fng]')){const v=fnRed.W[x.dataset.fng];if(+x.value!==v)x.value=v}for(const x of document.querySelectorAll('[data-fnp]'))if(has(fnRed.W,x.dataset.fnp))x.textContent=fnRed.W[x.dataset.fnp]+'%';const h=$('fnh');if(h)h.innerHTML=fnHoyre(kurser());
});
document.addEventListener('submit',e=>{
  if(e.target.id!=='fnf')return;e.preventDefault();if(!fnRed||venterPåFil())return;const K=kurser(),W=fnRed.W,N=Object.keys(W).filter(g=>K.has(g)&&catOf(g)==='Spill');if(N.length<2)return draw();ntNoter(N);const f=fnRed.id&&fnLev().find(x=>x.id===fnRed.id),P=f?naa(K,'fond:'+f.id):100,s=add(N.map(g=>W[g])),u=Object.fromEntries(N.map(g=>[g,W[g]/s*P/naa(K,g)])),n=fnRed.n.trim().slice(0,30),nå=Date.now();
  if(f){f.S.push({t:nå,u});if(n)f.n=n}else{const id=nå.toString(36);store.fond=[...fnAlle(),{id,n:n||`Fund ${fnAlle().length+1}`,t:nå,S:[{t:nå,u}]}];fnValgt=id;fnAnt=1}fnSlutt();if(loaded)save();draw();say(f?`${f.n} has a new mix. The price is the same.`:`${store.fond.at(-1).n} is on the market at 100 coins.`);
});
addEventListener('hashchange',()=>{if(fnRed)fnSlutt()});
const fnNaa=()=>{const F=fnLev();return F.find(x=>x.id===fnValgt)||F[0]};
const fnHandle=n=>{const f=fnNaa();if(!f)return;const a=Math.abs(n);if(handle('fond:'+f.id,n)){fnAnt=1;say(`${n>0?'Bought':'Sold'} ${fl(a,'share')} of ${f.n} at ${nf(store.market.at(-1)[3],3)} coins.`)}else say(n>0?'You don’t have enough coins for that.':'You don’t own that many shares.');draw()};
const FNDO={fnny:()=>{fnStart({id:'',n:'',W:{}});draw();$('main').scrollTo(0,0);$('fnnavn')?.focus()},fnavbryt:()=>{fnSlutt();draw()},fnflere:()=>{fnRed.flere=true;draw()},fnlikt:()=>{fnRed.W=fnLikt(Object.keys(fnRed.W));draw()},
  // Trykk én gang til på en gruppe som er med, tar den ut igjen.
  fngr:k=>{const G=ntGrupper(fnAlt).find(x=>x[0]===k)?.[2]||[],N=Object.keys(fnRed.W),ut=G.every(g=>has(fnRed.W,g)),M=ut?N.filter(g=>!G.includes(g)):[...new Set([...N,...G])];fnRed.W=M.length?fnLikt(M.slice(0,FNMAKS)):{};draw();if(!ut&&M.length>FNMAKS)say(`A fund holds ${FNMAKS} games. The first ${FNMAKS} are in.`);document.querySelector(`[data-do=fngr][data-id="${k}"]`)?.focus()},fnvelg:k=>{fnValgt=k;fnAnt=1;draw()},fnapne:g=>{fnValgt=g.slice(5);fnSlutt();fnAnt=1;cnDel='f';mvis='c';draw()},
  // Ligger alle likt, gjør de det fortsatt når noe kommer til eller går ut. Har du dratt i dem, beholder de forholdet.
  fnmed:g=>{const W=fnRed.W,N=Object.keys(W),V=Object.values(W),likt=!V.length||Math.max(...V)-Math.min(...V)<=1,ut=has(W,g),M=ut?N.filter(n=>n!==g):[...N,g];if(M.length>FNMAKS)return;fnRed.W=!M.length?{}:likt?fnLikt(M):ut?fnFordel(Object.fromEntries(M.map(n=>[n,W[n]])),'',0):fnFordel({...W,[g]:Math.round(100/M.length)},g,Math.round(100/M.length));draw();ut||$('fnq')?.focus({preventScroll:true})},
  fnant:d=>{fnAnt=Math.max(1,fnAnt+ +d);draw()},fnkjop:()=>fnHandle(fnAnt),fnselg:()=>fnHandle(-fnAnt),
  fnendre:()=>{const f=fnNaa();if(!f)return;const L=fnBland(f);fnStart({id:f.id,n:f.n,W:fnFordel(Object.fromEntries(L),'',0)});draw();$('main').scrollTo(0,0)},
  fnslett:()=>{const f=fnNaa();if(!f)return;const M=[...handler()],n=eier('fond:'+f.id),p=naa(kurser(),'fond:'+f.id);if(n)handle('fond:'+f.id,-n);f.b=true;undone=()=>{delete f.b;store.market=M};if(loaded)save();draw();say(n?`${f.n} is closed. Your ${fl(n,'share')} sold for ${nf(n*p)} coins.`:`${f.n} is closed.`,true)}};
