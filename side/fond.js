/* Game Market: dine egne fond. Mange spill, én pris. Settes inn foran start.js av build.py. */
// store.fond=[{id, n: navnet, t: startet, S:[{t, u:{spill: hvor mye av det ett fond er}}], b: borte}]. En ny blanding er en ny rad i S, regnet slik at prisen er den samme før og etter.
// I handlene og i prisene heter fondet «fond:id», så det kjøpes og selges som et spill.
let fnValgt='',fnRed=null,fnAnt=1; // fnRed={id, n, W:{spill: prosent}} mens du lager eller endrer
const fnEr=g=>typeof g==='string'&&g.startsWith('fond:'),fnAlle=()=>Array.isArray(store.fond)?store.fond:[],fnLev=()=>fnAlle().filter(f=>!f.b),fnFinn=g=>fnAlle().find(f=>'fond:'+f.id===g);
const fnSum=(K,u,k)=>add(Object.entries(u).map(([g,x])=>x*(k?K.get(g)?.at(-1-k)??10:naa(K,g))));
function fnKurser(K,n){for(const f of fnAlle())K.set('fond:'+f.id,Array.from({length:n},(_,i)=>{const k=n-1-i,til=+dayAt(k-1);return fnSum(K,(f.S.findLast(s=>s.t<til)||f.S[0]).u,k)}));return K}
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
  const N=Object.keys(fnRed.W);if(N.length<2)return hdr('How it would have done','From 100')+`<p class="m">${N.length?'Add one more game.':'Pick at least two games.'}</p>`;
  const p=fnProve(K,fnRed.W),F=fnFarger(N),L=N.map(g=>[g,fnRed.W[g]]).sort((a,b)=>b[1]-a[1]);
  return hdr('How it would have done',`The last ${fl(p.n,'day')}, starting at 100`,`<b class="pris">${ett(p.V.at(-1))}</b>`)+cnLinjer([['This mix','var(--acc)',p.V]],1,true)+fnStripe(L,F)+L.map(([g,w])=>{const f=K.get(g).at(-1-p.n)??10;return`<div class="hl">${ico(g)}<div><b class="el">${esc(vis(g))}</b><span class="m">${w}% of the fund</span></div><b>${pst(naa(K,g),f)}</b></div>`}).join('');
}
function fnSkjema(K){
  const G=fnG(K),N=Object.keys(fnRed.W),L=[...N,...G.filter(g=>!N.includes(g))],full=N.length>=8;
  return`<div class="r cnr2"><section>${hdr(fnRed.id?'Change the mix':'New fund',fnRed.id?'The price goes on from where it is':'Many games, one price')}<form id="fnf"><label class="fnn"><span class="m">Name</span><input class="in" id="fnnavn" maxlength="30" autocomplete="off" placeholder="Winter evenings" value="${esc(fnRed.n)}"></label><p class="m fnp">Two to eight games. Drag to give a game more, and the others share the rest.</p><div class="fnl">${L.map(g=>{const med=has(fnRed.W,g);return`<div class="fng ${med?'':'av'}">${ico(g)}<div><span class="fnt"><b class="el">${esc(vis(g))}</b><b data-fnp="${esc(g)}">${med?fnRed.W[g]+'%':ett(naa(K,g))}</b></span>${med?`<input type="range" min="1" max="99" step="1" value="${fnRed.W[g]}" data-fng="${esc(g)}" aria-label="How much of the fund is ${esc(vis(g))}, in percent" ${N.length<2?'disabled':''}>`:''}</div><button type="button" class="bt liten ikon" data-do="fnmed" data-id="${esc(g)}" aria-label="${med?'Take out':'Add'} ${esc(vis(g))}" ${!med&&full?'disabled':''}>${ic(med?'x':'plus')}</button></div>`}).join('')}</div><div class="cns"><button type="button" class="bt" data-do="fnavbryt">Cancel</button><button class="bt bk" id="fnok" ${N.length<2?'disabled':''}>${fnRed.id?'Save the mix':'Start the fund'}</button></div></form></section><section id="fnh">${fnHoyre(K)}</section></div>`;
}
function fnSide(K){
  const F=fnLev(),G=fnG(K);if(fnRed)return fnSkjema(K);if(!F.length)return`<section>${hdr('Your funds','Many games, one price')}${tomSide('layers',G.length<2?'You need two games first':'Put your games together',G.length<2?'A fund is made of two games or more.':'A fund follows two to eight games at once. You buy and sell it like one game.',G.length<2?'':'<button class="bt bk" data-do="fnny">New fund</button>')}</section>`;
  const f=F.find(x=>x.id===fnValgt)||F[0],id='fond:'+f.id,p=naa(K,id),i=K.get(id).at(-2)??p,U=ubrukt(),har=eier(id),L=fnBland(f,K),C=fnFarger(L.map(x=>x[0])),dg=Math.max(0,-until(key(f.t))),n=Math.min(K.get(id).length,Math.max(8,dg+1)),V=K.get(id).slice(-n);V[V.length-1]=p;fnAnt=Math.max(1,fnAnt);
  const rad=(a,b)=>`<div class="tr"><span>${a}</span><b>${b}</b></div>`,u=f.S.at(-1).u,dyr=fnAnt*p>U+1e-6,D=L.map(([g])=>[g,u[g]*(naa(K,g)-(K.get(g)?.at(-2)??10)),store.days[key(dayAt(0))]?.a?.[g]||0]).sort((a,b)=>Math.abs(b[1])-Math.abs(a[1]));
  return`<section class="lgv">${F.length>1?`<div class="ss" role="group" aria-label="Fund">${F.map(x=>`<button data-do="fnvelg" data-id="${esc(x.id)}" aria-pressed="${x===f}">${esc(x.n)}</button>`).join('')}</div>`:'<span></span>'}<button class="bt" data-do="fnny">${ic('plus')}New fund</button></section><div class="r cnr2"><section>${hdr(esc(f.n),dg<1?'Started today at 100':`Started ${dg===1?'yesterday':near(dg)} at 100`,`<div class="fnx"><b class="pris">${ett(p)}</b><span class="m">${pst(p,i)} today</span></div>`)}${cnLinjer([[esc(f.n),'var(--acc)',V]],1)}${n>dg+1?'<p class="m cnx">The days before you started show how the same mix would have done.</p>':''}${fnStripe(L,C)}<div class="bsf cnt">${L.map(([g,x])=>`<span><i style="background:${C[g]}"></i>${esc(vis(g))} <span class="m">${Math.round(x)}%</span></span>`).join('')}</div><h3 class="cnhh">What moved it today</h3>${D.map(([g,d,m])=>`<div class="hl">${ico(g)}<div><b class="el">${esc(vis(g))}</b><span class="m">${m>=1?`Played ${dur(m)}`:'Not played today'}</span></div><b class="${d>=.05?'opp':d<=-.05?'ned':''}">${d>=.05?'+':d<=-.05?'−':''}${ett(Math.abs(d))}</b></div>`).join('')}</section><section>${hdr('Trade',har?`You have ${fl(har,'share')}`:esc(f.n))}<div class="stk"><button data-do="fnant" data-id="-1" aria-label="Fewer shares" ${fnAnt<2?sperret('Fewer shares','One share is the least you can trade'):''}>−</button><b role="status">${fl(fnAnt,'share')}</b><button data-do="fnant" data-id="1" aria-label="More shares">+</button></div>${rad('Price',ett(p))}${rad('Total',ett(fnAnt*p)+' coins')}${rad('To spend',nf(U)+' coins')}${rad('You own',nf(har))}${dyr?`<p class="m s">${U>=p?`You can afford ${nf(Math.floor(U/p+1e-9))}.`:'You can’t afford this one yet.'}</p>`:''}<div class="kjs"><button class="bt kjop" data-do="fnkjop" ${dyr?sperret('Buy','You can’t afford this many'):''}>Buy</button><button class="bt selg" data-do="fnselg" ${fnAnt>har?sperret('Sell',har?`You only have ${fl(har,'share')}`:'You don’t own any shares in this one yet'):''}>Sell</button></div><div class="fnk"><button class="bt" data-do="fnendre">${ic('sliders')}Change the mix</button><button class="bt" data-do="fnslett">Close the fund</button></div><div class="now">${ic('gamepad-2')}<div><b>${esc(vis(L[0][0]))} moves it the most</b><span class="m">${Math.round(L[0][1])}% of the fund</span></div></div></section></div>`;
}
document.addEventListener('input',e=>{
  if(!fnRed)return;if(e.target.id==='fnnavn'){fnRed.n=e.target.value;return}const g=e.target.dataset?.fng;if(!g||!has(fnRed.W,g))return;fnRed.W=fnFordel(fnRed.W,g,+e.target.value);
  for(const x of document.querySelectorAll('[data-fng]')){const v=fnRed.W[x.dataset.fng];if(+x.value!==v)x.value=v}for(const x of document.querySelectorAll('[data-fnp]'))if(has(fnRed.W,x.dataset.fnp))x.textContent=fnRed.W[x.dataset.fnp]+'%';const h=$('fnh');if(h)h.innerHTML=fnHoyre(kurser());
});
document.addEventListener('submit',e=>{
  if(e.target.id!=='fnf')return;e.preventDefault();if(!fnRed||venterPåFil())return;const K=kurser(),W=fnRed.W,N=Object.keys(W).filter(g=>K.has(g)&&catOf(g)==='Spill');if(N.length<2)return draw();const f=fnRed.id&&fnLev().find(x=>x.id===fnRed.id),P=f?naa(K,'fond:'+f.id):100,s=add(N.map(g=>W[g])),u=Object.fromEntries(N.map(g=>[g,W[g]/s*P/naa(K,g)])),n=fnRed.n.trim().slice(0,30),nå=Date.now();
  if(f){f.S.push({t:nå,u});if(n)f.n=n}else{const id=nå.toString(36);store.fond=[...fnAlle(),{id,n:n||`Fund ${fnAlle().length+1}`,t:nå,S:[{t:nå,u}]}];fnValgt=id;fnAnt=1}fnRed=null;if(loaded)save();draw();say(f?`${f.n} has a new mix. The price is the same.`:`${store.fond.at(-1).n} is on the market at 100 coins.`);
});
addEventListener('hashchange',()=>{fnRed=null});
const fnNaa=()=>{const F=fnLev();return F.find(x=>x.id===fnValgt)||F[0]};
const fnHandle=n=>{const f=fnNaa();if(!f)return;const a=Math.abs(n);if(handle('fond:'+f.id,n)){fnAnt=1;say(`${n>0?'Bought':'Sold'} ${fl(a,'share')} of ${f.n} at ${nf(store.market.at(-1)[3],3)} coins.`)}else say(n>0?'You don’t have enough coins for that.':'You don’t own that many shares.');draw()};
const FNDO={fnny:()=>{const K=kurser(),N=fnG(K).filter(g=>naa(K,g)>10.05).slice(0,3),L=N.length>1?N:fnG(K).slice(0,2);fnRed={id:'',n:'',W:fnLikt(L)};draw();$('fnnavn')?.focus()},fnavbryt:()=>{fnRed=null;draw()},fnvelg:k=>{fnValgt=k;fnAnt=1;draw()},fnapne:g=>{fnValgt=g.slice(5);fnRed=null;fnAnt=1;cnDel='f';mvis='c';draw()},
  fnmed:g=>{const W=fnRed.W,N=Object.keys(W);if(has(W,g))fnRed.W=N.length<2?{}:fnFordel(Object.fromEntries(Object.entries(W).filter(([n])=>n!==g)),'',0);else if(N.length<8){const d=N.length?Math.round(100/(N.length+1)):100;fnRed.W=N.length?fnFordel({...W,[g]:d},g,d):{[g]:100}}draw();document.querySelector(`[data-do=fnmed][data-id="${CSS.escape(g)}"]`)?.focus()},
  fnant:d=>{fnAnt=Math.max(1,fnAnt+ +d);draw()},fnkjop:()=>fnHandle(fnAnt),fnselg:()=>fnHandle(-fnAnt),
  fnendre:()=>{const f=fnNaa();if(!f)return;const L=fnBland(f);fnRed={id:f.id,n:f.n,W:fnFordel(Object.fromEntries(L),'',0)};draw()},
  fnslett:()=>{const f=fnNaa();if(!f)return;const M=[...handler()],n=eier('fond:'+f.id),p=naa(kurser(),'fond:'+f.id);if(n)handle('fond:'+f.id,-n);f.b=true;undone=()=>{delete f.b;store.market=M};if(loaded)save();draw();say(n?`${f.n} is closed. Your ${fl(n,'share')} sold for ${nf(n*p)} coins.`:`${f.n} is closed.`,true)}};
