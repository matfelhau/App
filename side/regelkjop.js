/* Game Market: Buy by itself. MAYA kjøper andeler for deg mens MAYA er åpen, mens du spiller eller når du er ferdig. Settes inn etter indeks.js av build.py. */
// store.kjopregel={spill: {e: 'a' andeler eller 'c' coins, n: hvor mye, naar: 'maya'|'spill'|'ferdig', h: minutter mellom, maks: per dag, hold: coins som alltid blir igjen, p: høyeste pris eller 0,
// av: satt på pause, m: minutter siden sist, d og s: dagen og minuttene ved forrige sjekk, sist: starten på den siste økta som er tatt}}. Navnet '*' er spillet du spiller, eller spilte sist.
// Et slikt kjøp har grunnen som femte tall i store.market: m180 (MAYA var åpen), s30 (spilt) eller f105 (ferdig etter så mange minutter).
const KRNAAR={maya:'While MAYA is open',spill:'While I play',ferdig:'When I finish'},KRTRINN={h:[15,30,60,120,180,240,360,480,720],maks:[1,2,3,4,5,6,8,10,15,20],hold:[0,10,25,50,100,200,300,500],c:[5,10,15,20,25,30,40,50,75,100,150,200],a:[1,2,3,4,5,6,7,8,9,10,15,20]};
let kr=null,krFlere=false; // kr={g, o, ny} mens vinduet er åpent
const krAlle=()=>store.kjopregel&&typeof store.kjopregel==='object'?store.kjopregel:{},krNavn=g=>g==='*'?'All games I play':vis(g),krIko=g=>g==='*'?`<span class="app cnfi">${ic('gamepad-2')}</span>`:ico(g);
const krTid=m=>m<60?`${m} minutes`:m===60?'hour':`${m/60} hours`,krHvert=m=>`every ${krTid(m)}`,krBrukt=(k,g)=>mins(k,g==='*'?'c:Spill':'a:'+g),krMin=(o,g,k=0)=>o.naar==='maya'?mins(k,''):krBrukt(k,g);
const krAnt=n=>n%1?`${inTall(n)} shares`:fl(n,'share'),krMengde=o=>o.e==='a'?fl(o.n,'share'):fl(o.n,'coin'),krHandler=(g,fra=0)=>handler().filter(h=>typeof h[4]==='string'&&h[2]>0&&h[0]>=fra&&(!g||h[1]===g));
// Spillet regelen gjelder nå. For '*' er det spillet du spiller eller spilte sist, om det ikke har en egen regel.
function krMaal(g){if(g!=='*')return g;const n=playing()?.n||gameSess().at(-1)?.n;return n&&!has(krAlle(),n)?n:''}
// Hvor mange andeler kjøpet blir, eller 0. Coins gir deler av en andel.
const krAndeler=(o,p)=>o.e==='a'?o.n:Math.floor(o.n/p*1e6)/1e6;
function krKjop(g,o,hvorfor,nå,K){
  const n=krMaal(g);if(!n||!K.has(n)||!omsettes(n))return;const p=naa(K,n),a=krAndeler(o,p);if(!(a>0)||o.p&&p>=o.p||ubrukt()-a*p<(o.hold||0)-1e-6||a*p>ubrukt()+1e-6)return;
  const iDag=krHandler('',+dayAt(0)).filter(h=>g==='*'?!has(krAlle(),h[1]):h[1]===n);if(iDag.length>=o.maks)return;store.market=[...handler(),[nå,n,a,p,hvorfor]];dirty=true;krNy=true;
}
let krSist=0,krNy=false;
// Tiden telles når PC-en er i bruk. Er MAYA lukket, kjøpes ingenting, og det tas ikke igjen etterpå.
function krSjekk(nå=Date.now()){
  if(demo||!loaded||nå-krSist<2e4&&nå>=krSist)return;krSist=nå;const R=Object.entries(krAlle()).filter(([,o])=>!o.av);if(!R.length)return;const i=key(nå);let K=null;krNy=false;
  for(const[g,o]of R){
    if(o.naar==='ferdig'){
      const x=g==='*'?gameSess().at(-1):store.sess.findLast(x=>x.n===g);if(!x||x.s===o.sist||x.s<(o.sist||0)||playing()?.n===x.n||nå-x.e<GAP)continue;o.sist=x.s;dirty=true;if(nå-x.e<GAP+18e5&&x.m>=1)krKjop(g,o,'f'+Math.round(x.m),nå,K||=kurser());continue;
    }
    const t=krMin(o,g);let d=0;if(o.d===i)d=Math.max(0,t-o.s);else if(o.d)d=t+(o.d===key(dayAt(1))?Math.max(0,krMin(o,g,1)-o.s):0);if(o.d!==i||t!==o.s){o.d=i;o.s=t;o.m=(o.m||0)+d;dirty=true}
    if(o.m>=o.h-1e-6){o.m%=o.h;krKjop(g,o,(o.naar==='maya'?'m':'s')+o.h,nå,K||=kurser())}
  }
  if(krNy){save();if(page==='challenges'&&!document.hidden)soft()}
}
// Begynner å telle fra nå.
const krStart=(g,o)=>{const x=g==='*'?gameSess().at(-1):store.sess.findLast(x=>x.n===g);Object.assign(o,{m:0,d:key(Date.now()),s:krMin(o,g),sist:x&&!pagar(x)?x.s:x?x.s-1:0})};
function renskRegel(s){
  if(s.kjopregel===undefined)return;const tall=Number.isFinite,obj=o=>o&&typeof o==='object'&&!Array.isArray(o),i=(v,L)=>L.includes(v)?v:L[0];
  s.kjopregel=Object.fromEntries((obj(s.kjopregel)?Object.entries(s.kjopregel):[]).filter(([g,o])=>g&&obj(o)&&has(KRNAAR,o.naar)&&tall(o.n)&&o.n>0).map(([g,o])=>[g,{e:o.e==='c'?'c':'a',n:o.n,naar:o.naar,h:i(o.h,KRTRINN.h),maks:i(o.maks,KRTRINN.maks),hold:i(o.hold,KRTRINN.hold),p:tall(o.p)&&o.p>0?o.p:0,...(o.av===true?{av:true}:{}),m:tall(o.m)&&o.m>=0?o.m:0,d:typeof o.d==='string'?o.d:'',s:tall(o.s)?o.s:0,sist:tall(o.sist)?o.sist:0}]));if(!Object.keys(s.kjopregel).length)delete s.kjopregel;
}
function krBytt(s,g,n){const R=s.kjopregel;if(!R||!has(R,g))return;if(!has(R,n))R[n]=R[g];delete R[g]}
/* ---------- Forrige uke ---------- */
// Hva regelen ville kjøpt de sju siste hele dagene, med timene dine og prisen hver dag. Coins du ikke hadde, regnes ikke med.
function krUke(g,o,K){
  const D=[],P=K.get(g);let m=0;for(let k=Math.min(7,age());k>=1;k--){const t=o.naar==='ferdig'?gameSess().filter(x=>(g==='*'||x.n===g)&&key(x.e)===key(dayAt(k))).length:krMin(o,g,k),p=P?.at(-1-k)??0;let n=0;if(o.naar==='ferdig')n=t;else{m+=t;n=Math.floor(m/o.h);m%=o.h}n=Math.min(n,o.maks);if(g!=='*'&&(!p||o.p&&p>=o.p))n=0;D.push({k,t,n,p})}
  return{D,n:add(D.map(d=>d.n)),a:add(D.map(d=>d.n*(o.e==='a'?o.n:d.p?o.n/d.p:0))),c:add(D.map(d=>d.n*(o.e==='c'?o.n:d.p*o.n)))};
}
/* ---------- Vinduet ---------- */
const krTrinn=(k,t,under,min,maks)=>`<span class="stk krt"><button type="button" data-do="krsteg" data-id="${k}|-1" aria-label="Less" ${min?sperret('Less','This is the least'):''}>−</button><b role="status">${t}</b><button type="button" data-do="krsteg" data-id="${k}|1" aria-label="More" ${maks?sperret('More','This is the most'):''}>+</button></span>${under?`<span class="m">${under}</span>`:''}`;
function krVindu(){
  const{g,o}=kr,K=kurser(),spill=g==='*'||catOf(g)==='Spill',pris=g==='*'?0:naa(K,g),T=(k,t,u)=>{const L=KRTRINN[k==='n'?o.e:k],v=o[k];return krTrinn(k,t,u,v<=L[0],v>=L.at(-1))},ss=(navn,hva,L)=>`<div class="ss" role="group" aria-label="${navn}">${L.map(([k,t,s])=>`<button type="button" data-do="krvelg" data-id="${hva}|${k}" aria-pressed="${o[hva]===k}" ${s?sperret(t,s):''}>${t}</button>`).join('')}</div>`,rad=(t,h)=>`<div class="krr"><b>${t}</b><div>${h}</div></div>`;
  const G=[...new Set([g,...[...K.keys()].filter(n=>catOf(n)==='Spill').sort((a,b)=>(gameSess().findLast(x=>x.n===b)?.s||0)-(gameSess().findLast(x=>x.n===a)?.s||0)).slice(0,4)])].filter(n=>n!=='*').slice(0,4),U=krUke(g,o,K),topp=Math.max(1,...U.D.map(d=>d.n));
  $('dlg').innerHTML=`<form id="krf"><div class="krh">${krIko(g)}<div><h2 class="el">Buy by itself</h2><p class="m">MAYA buys ${g==='*'?'the game you play':esc(vis(g))} for you${o.naar==='maya'?`, also when you are not ${spill?'playing':'using it'}`:''}</p></div></div>
  ${rad('Buy',ss('Buy','e',[['a','Shares'],['c','Coins']])+T('n',krMengde(o)))}
  ${rad('When',ss('When','naar',[['maya',KRNAAR.maya],['spill',spill?KRNAAR.spill:'While I use it'],['ferdig',KRNAAR.ferdig,spill?'':'Only for games']]))}
  ${o.naar==='ferdig'?'':rad('How often',T('h',krTid(o.h),o.naar==='maya'?'of the time you use the PC with MAYA open, the icon by the clock counts too':spill?'you play':'you use it').replace('<span class="stk','<span>every</span><span class="stk'))}
  ${rad('Not more than',T('maks',`${o.maks} a day`)+`<span class="m">and always keep</span>`+T('hold',fl(o.hold,'coin')))}
  ${g==='*'?'':rad('Only if the price is under',`<input type="checkbox" class="sw" role="switch" id="krp" aria-label="Only if the price is under" ${o.p?'checked':''}>${o.p?krTrinn('p',fl(o.p,'coin'),`It is ${ett(pris)} now`,o.p<=11,false):`<span class="m">It is ${ett(pris)} now</span>`}`)}
  ${rad('For',`<div class="krg">${G.map(n=>`<button type="button" class="bt" data-do="krfor" data-id="${esc(n)}" aria-pressed="${n===g}">${ico(n)}<span class="el">${esc(vis(n))}</span></button>`).join('')}<button type="button" class="bt" data-do="krfor" data-id="*" aria-pressed="${g==='*'}">All games I play</button></div>`)}
  <div class="krsu">${age()<1?`<span class="m">From tomorrow, you see what it would have bought.</span>`:`<div><span class="m">${age()<7?`The last ${fl(U.D.length,'day')}`:'Last week'} it would have bought</span><b class="pris">${U.n&&g!=='*'?`${nf(U.a,U.a%1?1:0)} ${U.a===1?'share':'shares'}`:U.n?fl(U.n,'time'):'Nothing'}</b><span class="m">${!U.n?'Try a shorter time or a higher price':g==='*'?'of what you played that day':`for about ${fl(Math.round(U.c),'coin')}`}</span></div><div class="krd">${U.D.map(d=>`<div data-tip="${esc(`${fmt(dayAt(d.k),{weekday:'long',day:'numeric',month:'long'})}\nBuys\t${d.n}`)}"><span>${'<i></i>'.repeat(Math.min(d.n,6))}</span><em>${fmt(dayAt(d.k),{weekday:'short'})}</em><em>${o.naar==='ferdig'?fl(d.t,'session'):d.t>=1?dur(d.t):'–'}</em></div>`).join('')}</div>`}</div>
  <div class="end"><span class="m krs">You have ${ett(ubrukt())} coins to spend</span>${kr.ny?'':`<button type="button" class="bt" data-do="krbort">Remove</button>`}<button type="button" class="bt" data-do="close">Cancel</button><button class="bt bk">${kr.ny?'Start':'Save'}</button></div></form>`;
}
const krTegn=()=>{const a=document.activeElement?.closest?.('#dlg [data-do]'),q=a&&`[data-do="${a.dataset.do}"][data-id="${CSS.escape(a.dataset.id||'')}"]`,id=document.activeElement?.id;krVindu();($('dlg').querySelector(q||(id?'#'+CSS.escape(id):'form button'))||$('dlg').querySelector('button'))?.focus()};
const krStandard=g=>({e:'a',n:1,naar:'maya',h:180,maks:3,hold:50,p:0}),krRundt=p=>p<30?Math.ceil(p*1.2):Math.ceil(p*1.2/5)*5;
const krApne=g=>{const o=krAlle()[g];kr={g,ny:!o,o:{...krStandard(g),...o}};if(g!=='*'&&catOf(g)!=='Spill'&&kr.o.naar==='ferdig')kr.o.naar='maya';krVindu();if(!$('dlg').open)$('dlg').showModal()};
document.addEventListener('change',e=>{
  if(e.target.id==='krp'&&kr){kr.o.p=e.target.checked?krRundt(naa(kurser(),kr.g)):0;krTegn();return}
  const g=e.target.dataset?.krpaa;if(g===undefined)return;if(venterPåFil())return draw();const o=store.kjopregel?.[g];if(!o)return;if(e.target.checked){delete o.av;krStart(g,o)}else o.av=true;if(loaded)save();draw();document.querySelector(`[data-krpaa="${CSS.escape(g)}"]`)?.focus();
});
document.addEventListener('submit',e=>{
  if(e.target.id!=='krf')return;e.preventDefault();if(!kr||venterPåFil())return;const{g,o,ny}=kr,før=krAlle()[g];if(ny||før.naar!==o.naar||før.h!==o.h)krStart(g,o);delete o.av;store.kjopregel={...krAlle(),[g]:o};kr=null;$('dlg').close();if(loaded)save();draw();say(ny?`MAYA buys ${g==='*'?'the games you play':vis(g)} by itself from now on.`:`The rule for ${krNavn(g)} is saved.`);
});
/* ---------- Under Your coins ---------- */
const krTekst=(g,o)=>{const n=o.n===1&&o.e==='a'?'1 share':krMengde(o),s=g==='*'||catOf(g)==='Spill';return`${n} ${o.naar==='ferdig'?'every time you finish':`${krHvert(o.h)} ${o.naar==='maya'?'while MAYA is open':s?'while you play':'while you use it'}`}, not more than ${o.maks} a day`};
const krGrunn=t=>{const m=+t.slice(1);return t[0]==='f'?`When you finished, after ${dur(m)}`:t[0]==='m'?`MAYA had been open for ${m===60?'an hour':krTid(m)}`:`After ${m===60?'an hour':krTid(m)} of it`};
function krSide(){
  const R=Object.entries(krAlle()),H=krHandler('').reverse(),fra=+dayAt(6),ant=krFlere?60:8;
  if(!R.length&&!H.length)return`<section>${hdr('Buying by itself','MAYA buys shares for you')}${tomSide('coins','Nothing buys by itself yet','Pick a game, how much and how often. It stops when you have few coins left.','<button class="bt bk" data-do="krny">Add a game</button>')}</section>`;
  const kj=g=>{const L=krHandler(g==='*'?'':g,fra).filter(h=>g!=='*'||!has(krAlle(),h[1])),a=add(L.map(h=>h[2]));return L.length?`${nf(a,a%1?1:0)} ${a===1?'share':'shares'}, ${fl(Math.round(add(L.map(h=>h[2]*h[3]))),'coin')}`:'Nothing yet'};let dag='';
  return`<section class="tb">${hdr('Buying by itself','These run while MAYA is open, and never use the coins you keep',`<button class="bt" data-do="krny">${ic('plus')}Add a game</button>`)}<div class="scroll"><table class="bsta krta"><thead><tr><th>Rule</th><th>Price</th><th>Last 7 days</th><th aria-label="On"></th></tr></thead><tbody>${R.map(([g,o])=>`<tr class="${o.av?'av':''}"><td><button class="krn" data-do="krapne" data-id="${esc(g)}" aria-label="Change the rule for ${esc(krNavn(g))}">${krIko(g)}<span><b class="el">${esc(krNavn(g))}</b><span class="m">${krTekst(g,o)}</span></span></button></td><td>${o.p?`Under ${fl(o.p,'coin')}`:'Any price'}</td><td>${o.av?'Paused':kj(g)}</td><td><input type="checkbox" class="sw" role="switch" data-krpaa="${esc(g)}" aria-label="Buy ${esc(krNavn(g))} by itself" ${o.av?'':'checked'}></td></tr>`).join('')||'<tr><td colspan="4" class="m">No rules now</td></tr>'}</tbody></table></div></section>
  <section>${hdr('What it bought',H.length?'The newest first':'')}${H.slice(0,ant).map(h=>{const d=near(-until(key(h[0]))),ny=d!==dag;dag=d;return`${ny?`<h3 class="cnhh">${d}</h3>`:''}<div class="hl">${ico(h[1])}<div><b class="el">${esc(vis(h[1]))}</b><span class="m">${klok(h[0])}. ${krGrunn(h[4])}</span></div><b>${h[2]%1?`${nf(h[2]*h[3],1)} coins`:`${fl(h[2],'share')}, ${ett(h[2]*h[3])} coins`}</b></div>`}).join('')||empty('Nothing yet. The first one shows up here.')}${H.length>8?`<button class="lnk cnal" data-do="krflere">${krFlere?'Show fewer':'Show more'}</button>`:''}</section>`;
}
const KRDO={krapne:g=>krApne(g),krny:()=>{const N=gameSess().map(x=>x.n).reverse(),g=N.find(n=>!has(krAlle(),n))||'*';krApne(g)},krflere:()=>{krFlere=!krFlere;draw()},
  krvelg:v=>{const[k,x]=v.split('|');if(!kr)return;if(k==='e'&&kr.o.e!==x)kr.o.n=x==='a'?1:25;kr.o[k]=x;krTegn()},
  krsteg:v=>{if(!kr)return;const[k,d]=v.split('|'),o=kr.o;if(k==='p')o.p=Math.max(11,o.p+(o.p+ +d*.5<30?+d:+d*5));else{const L=KRTRINN[k==='n'?o.e:k],i=L.findIndex(x=>x>=o[k]);o[k]=L[Math.max(0,Math.min(L.length-1,(i<0?L.length-1:i)+ +d))]}krTegn()},
  krfor:g=>{if(!kr||kr.g===g)return;const o=krAlle()[g];kr={g,ny:!o,o:o?{...krStandard(g),...o}:{...kr.o,av:undefined,p:kr.o.p&&g!=='*'?krRundt(naa(kurser(),g)):0}};if(g!=='*'&&catOf(g)!=='Spill'&&kr.o.naar==='ferdig')kr.o.naar='maya';krTegn()},
  krbort:()=>{if(!kr||venterPåFil())return;const g=kr.g,før=store.kjopregel;store.kjopregel={...før};delete store.kjopregel[g];if(!Object.keys(store.kjopregel).length)delete store.kjopregel;kr=null;$('dlg').close();undone=()=>{store.kjopregel=før};if(loaded)save();draw();say(`${krNavn(g)} is no longer bought by itself.`,true)}};
