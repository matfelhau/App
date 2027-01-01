/* Game Market: Automatic. Én knapp under Buy og Sell, og ett vindu med alle reglene, det de har gjort, og skjemaet for en regel. Reglene er i regelkjop.js, kjøp når prisen faller i bors.js og salg i marked.js. Settes inn etter regelkjop.js av build.py. */
// kr er vinduet: {v: 'r' reglene, 'h' det som er gjort, eller skjemaet 'k' (kjopregel), 'f' (kjopved) og 's' (selgved), g: spillet, o: regelen slik den står i skjemaet, var: regelen som endres, eller null for en ny, fra: spillet den regelen står på}.
let kr=null,krFlere=false;
const AUNYE=[['tid','k','calendar','Buy on chosen days','Days and times','b'],['spill','k','gamepad-2','Buy while I play','Every hour, or when I finish','l'],['fall','f','trending-down','Buy when it falls','At a price you choose','r'],['salg','s','trending-up','Sell when it rises','At a price you choose','g']];
const AUTITTEL={tid:'Buy on chosen days',spill:'Buy while I play',ferdig:'Buy when I finish',maya:'Buy while MAYA is open'},AUDAGER=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'],AUDAGERL=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
// Alle reglene, uansett hvor de ligger: [slag, spill, regel]. Et spill du har skjult, vises ikke her, og reglene har pause til det vises igjen.
const auAlle=()=>[...krListe().map(([g,o])=>['k',g,o]),...Object.entries(kjopved()).map(([g,o])=>['f',g,o]),...Object.entries(selgved()).map(([g,o])=>['s',g,o])].filter(([,g])=>g==='*'||omsettes(g)),auSpill=g=>g==='*'||catOf(g)==='Spill'||mxEr(g),auPrisbar=g=>!fnEr(g)&&!inEr(g);
const auEide=()=>[...new Set(handler().map(h=>h[1]))].filter(g=>eier(g)>0&&auPrisbar(g)&&omsettes(g));
function autoKnapp(){const n=auAlle().filter(x=>!x[2].av).length;return`<button class="auk" data-do="auapne">${ic('clock')}Automatic<em>${n?`${n} on`:'Off'}</em></button>`}
const auOg=L=>L.length>1?`${L.slice(0,-1).join(', ')} and ${L.at(-1)}`:L[0]||'',auDagnavn=(D,foran='')=>{const k=D.join('');return k==='1234567'?foran?'':'Every day':k==='12345'?foran?'on weekdays':'Weekdays':k==='67'?foran?'at weekends':'Weekends':(foran&&'on ')+auOg(D.map(d=>(D.length>3?AUDAGER:AUDAGERL)[d-1]))};
// Hva regelen gjør, i to linjer.
function auTekst(t,g,o){
  const n=esc(g==='*'?'the game I play':cnNavn(g)),bruk=auSpill(g)?'play':'use it';
  if(t==='s')return[`Sell ${o.n?`${fl(o.n,'share')} of`:'all'} ${n}`,`When it ${o.opp?'reaches':'falls to'} ${nf(o.p,2)} coins`];if(t==='f')return[`Buy ${krMengde(o)} of ${n}`,`When it falls to ${nf(o.p,2)} coins`];
  const dg=auDagnavn(o.dg,1),d=dg&&(dg==='at weekends'?', ':' ')+dg;return[`Buy ${krMengde(o)} of ${n}`,o.naar==='tid'?`${auDagnavn(o.dg)} at ${auOg([...o.kl].sort())}`:o.naar==='ferdig'?`Every time I finish${d}`:`E${krHvert(o.h).slice(1)} ${o.naar==='maya'?'with MAYA open':'I '+bruk}${d}`];
}
const auDagen=d=>{const n=until(d);return n===0?'today':n===1?'tomorrow':`on ${fmt(from(d),{weekday:'long'})}`};
function auStatus(t,g,o,K){
  if(o.av)return'Off';if(t!=='k')return K.has(g)?`It is ${ett(naa(K,g))} now`:'';if(o.naar==='tid'){const x=krNeste(o);return x?`Next ${auDagen(x.d)}`:''}
  const f=o.naar==='ferdig'?'f':(o.naar==='maya'?'m':'s')+o.h,n=krHandler(g==='*'?'':g,+from(mandag(Date.now()))).filter(h=>h[2]>0&&(f==='f'?h[4][0]==='f':h[4]===f)&&(g!=='*'||!krEgen(h[1],o))).length;return n?n===1?'Once this week':`${n} times this week`:'Not yet this week';
}
const auGrunn=h=>{const r=h[4]??h[2],m=+r.slice(1),v=nf(m,2);return{t:()=>r.slice(1)===klok(h[0])?'As planned':`Planned for ${r.slice(1)}`,f:()=>`When you finished, after ${dur(m)}`,m:()=>`MAYA had been open for ${m===60?'an hour':krTid(m)}`,s:()=>`After ${m===60?'an hour':krTid(m)} of ${auSpill(h[1])?'play':'use'}`,k:()=>`It fell to ${v}`,n:()=>`It fell to ${v}`,o:()=>`It reached ${v}`}[r[0]]?.()||''};
/* ---------- Listene ---------- */
function auRegler(K){
  const R=auAlle(),eide=auEide().length;
  return`<div class="aul">${typeof utRad==='function'?utRad():''}${R.map(([t,g,o])=>{const id=`${t}|${t==='k'?krAlle()[g].indexOf(o):0}|${g}`,[a,b]=auTekst(t,g,o);return`<div class="aur ${o.av?'av':''}">${krIko(g)}<button type="button" data-do="krapne" data-id="${esc(id)}"><b>${a}</b><span class="m">${b}</span></button><em>${auStatus(t,g,o,K)}</em><input type="checkbox" class="sw" role="switch" data-krpaa="${esc(id)}" aria-label="${a}" ${o.av?'':'checked'}></div>`}).join('')}</div>
  <div class="aun"><h3>New rule</h3><div>${AUNYE.map(([k,,i,t,s,f])=>`<button type="button" class="${f}" data-do="krny" data-id="${k}" ${k==='salg'&&!eide?sperret(t,'You don’t own any shares yet'):''}><i>${ic(i)}</i><span><b>${t}</b><span class="m">${s}</span></span>${ic('chevron-right')}</button>`).join('')}</div></div>`;
}
function auGjort(){
  const H=[...krHandler(''),...(Array.isArray(store.autologg)?store.autologg:[]).map(x=>[...x,,'mangler'])].sort((a,b)=>b[0]-a[0]),ant=krFlere?60:8;let dag='';
  return`<div class="aul auh">${H.slice(0,ant).map(h=>{const d=near(-until(key(h[0]))),ny=d!==dag,m=h[5]==='mangler';dag=d;return`${ny?`<h3 class="cnhh">${d}</h3>`:''}<div class="hl">${cnIko(h[1])}<div><b class="el">${esc(cnNavn(h[1]))}</b><span class="m">${klok(h[0])}. ${auGrunn(m?[h[0],h[1],,,h[2]]:h)}</span></div><b class="${m?'m':''}">${m?`Not enough coins, it cost ${ett(h[3])}`:`${h[2]<0?'Sold':'Bought'} ${krAnt(Math.abs(h[2]))} for ${fl(Math.round(Math.abs(h[2]*h[3])),'coin')}`}</b></div>`}).join('')||tomSide('clock','Nothing yet','What the rules buy and sell shows up here.')}${H.length>8?`<button type="button" class="lnk cnal" data-do="krflere">${krFlere?'Show fewer':'Show more'}</button>`:''}</div>`;
}
/* ---------- Skjemaet ---------- */
const krTrinn=(k,t,under,min,maks)=>`<span class="stk krt"><button type="button" data-do="krsteg" data-id="${k}|-1" aria-label="Less" ${min?sperret('Less',typeof min==='string'?min:'This is the least'):''}>−</button><b role="status">${t}</b><button type="button" data-do="krsteg" data-id="${k}|1" aria-label="More" ${maks?sperret('More',typeof maks==='string'?maks:'This is the most'):''}>+</button></span>${under?`<span class="m">${under}</span>`:''}`;
// Prisen går én og én coin under 30, fem og fem til 200, og så i større hopp, så det aldri er langt til tallet du vil ha. Andelene i et salg gjør det samme.
const krHopp=(x,d,L)=>{const q=x+d*.01,s=L.find(l=>q<l[0])[1];return d>0?Math.floor(x/s+1e-9)*s+s:Math.ceil(x/s-1e-9)*s-s},krPris=(p,d)=>krHopp(p,d,[[30,1],[200,5],[500,10],[1e3,25],[1/0,50]]),krSalg=(n,d)=>krHopp(n,d,[[10,1],[50,5],[200,10],[1e3,50],[1/0,100]]),krRundt=p=>p<30?Math.ceil(p*1.2):Math.ceil(p*1.2/5)*5,krUnder=p=>p<30?Math.floor(p*.9):Math.floor(p*.9/5)*5;
// Hvorfor regelen ikke kan lagres, eller ingenting.
function auFeil(K){
  const{v,g,o}=kr;if((!kr.var||kr.fra!==g)&&auAlle().filter(x=>x[1]===g).length>=KRMAKS)return'Five rules is the most for one game';if(v==='k')return'';
  const p=naa(K,g),k=v==='f'?o.p:kjopved()[g]&&!kjopved()[g].av?kjopved()[g].p:0,s=v==='s'?o.p:selgved()[g]&&!selgved()[g].av?selgved()[g].p:0;
  if(v==='s'&&!eier(g))return'You don’t own any shares in this one yet';if(o.p<=bkBunn()*mxF(g))return'The price never goes as low as that';if(v==='s'&&o.opp?o.p<=p:o.p>=p)return`It has to be ${v==='s'&&o.opp?'higher':'lower'} than the price now`;
  return k&&s&&k>s*.95&&(v==='f'||o.opp)?`The buy price has to be at least 5% under the sell price, ${nf(v==='f'?s:k,2)}`:'';
}
function auBunn(K){const f=auFeil(K),{v,o}=kr;if(f)return f;if(v==='k'&&o.naar==='tid'){const x=krNeste(kr.var&&!kr.var.av?{...o,td:kr.var.td,tk:kr.var.tk}:o);return x?`Next on ${fmt(from(x.d),{weekday:'long',day:'numeric',month:'long'})} at ${x.t}`:''}return v==='k'?`You have ${nf(Math.floor(ubrukt()+1e-6))} coins to spend`:`It turns off after it has ${v==='f'?'bought':'sold'}`}
const auKlar=()=>kr.var&&!kr.var.av?'Save':'Start';
function auUke(K){
  const{g,o}=kr,U=krUke(g,o,K);if(age()<1)return'<span class="m">From tomorrow, you see what it would have bought.</span>';
  return`<div><span class="m">${age()<7?`The last ${fl(U.D.length,'day')}`:'Last week'} it would have bought</span><b class="pris">${U.n&&g!=='*'?`${nf(U.a,U.a%1?1:0)} ${U.a===1?'share':'shares'}`:U.n?fl(U.n,'time'):'Nothing'}</b><span class="m">${!U.n?o.naar==='tid'?'Try more days or a higher price':'Try a shorter time or a higher price':g==='*'?'of what you played that day':`for about ${fl(Math.round(U.c),'coin')}`}</span></div><div class="krd">${U.D.map(d=>`<div data-tip="${esc(`${fmt(dayAt(d.k),{weekday:'long',day:'numeric',month:'long'})}\nBuys\t${d.n}`)}"><span>${'<i></i>'.repeat(Math.min(d.n,6))}</span><em>${fmt(dayAt(d.k),{weekday:'short'})}</em><em>${o.naar==='tid'?d.t>1?fl(d.t,'time'):d.t?[...o.kl][0]:'–':o.naar==='ferdig'?d.t?fl(d.t,'session'):'–':d.t>=1?dur(d.t):'–'}</em></div>`).join('')}</div>`;
}
function auSkjema(K){
  const{v,g,o}=kr,spill=auSpill(g),pris=g==='*'?0:naa(K,g),nå=g==='*'?'':`It is ${ett(pris)} now`,T=(k,t,u)=>{const L=KRTRINN[k==='n'?o.e==='c'?'c':'a':k],x=o[k];return krTrinn(k,t,u,x<=L[0],x>=L.at(-1))},rad=(t,h)=>`<div class="krr"><b>${t}</b><div>${h}</div></div>`;
  const ss=(navn,hva,L)=>`<div class="ss" role="group" aria-label="${navn}">${L.map(([k,t,s])=>`<button type="button" data-do="krvelg" data-id="${hva}|${k}" aria-pressed="${(o[hva]||'a')===k}" ${s?sperret(t,s):''}>${t}</button>`).join('')}</div>`,mengde=rad('Buy',ss('Buy','e',[['a','Shares'],['c','Coins']])+T('n',krMengde(o)));
  const spilt=n=>gameSess().findLast(x=>x.n===n)?.s||0,G=[...new Set([g,...(v==='s'?auEide():[...K.keys()].filter(n=>mkSlag(n)===(mxEr(g)?'m':'t')&&auPrisbar(n))).sort((a,b)=>spilt(b)-spilt(a)).slice(0,4)])].filter(n=>n!=='*').slice(0,4);
  const spillene=rad('For',`<div class="krg">${G.map(n=>`<button type="button" class="bt" data-do="krfor" data-id="${esc(n)}" aria-pressed="${n===g}">${cnIko(n)}<span class="el">${esc(cnNavn(n))}</span></button>`).join('')}${v==='k'?`<button type="button" class="bt" data-do="krfor" data-id="*" aria-pressed="${g==='*'}">All games I play</button>`:''}</div>`);
  if(v==='s'){const har=Math.ceil(eier(g)),ned=krPris(o.p,-1),opp=krPris(o.p,1);return rad('Sell',`<div class="ss" role="group" aria-label="Sell"><button type="button" data-do="kralle" data-id="1" aria-pressed="${!o.n}">All</button><button type="button" data-do="kralle" data-id="" aria-pressed="${!!o.n}">Shares</button></div>${o.n?krTrinn('salg',fl(o.n,'share'),'',o.n<=1,o.n>=har&&`You have ${krAnt(eier(g))}`):''}`)+rad(o.opp?'When it reaches':'When it falls to',krTrinn('p',`${nf(o.p,2)} coins`,nå,o.opp?ned<=pris:ned<=bkBunn(),o.opp?opp>2e3:opp>=pris))+spillene}
  if(v==='f')return mengde+rad('When it falls to',krTrinn('p',`${nf(o.p,2)} coins`,nå,krPris(o.p,-1)<=bkBunn(),krPris(o.p,1)>=pris))+spillene;
  const alle=o.dg.length===7;
  return mengde+rad('When',ss('When','naar',[['tid',KRNAAR.tid],['spill',spill?KRNAAR.spill:'While I use it'],['ferdig',KRNAAR.ferdig,spill&&!mxEr(g)?'':'Only for games'],['maya',KRNAAR.maya]]))
    +rad('Days',`<div class="aud vk" role="group" aria-label="Days">${AUDAGER.map((d,i)=>{const på=o.dg.includes(i+1);return`<button type="button" data-do="krdag" data-id="${i+1}" aria-label="${AUDAGERL[i]}" aria-pressed="${på}" ${på&&o.dg.length===1?sperret(AUDAGERL[i],'It needs at least one day'):''}>${d}</button>`}).join('')}</div>${alle?'':'<button type="button" class="lnk" data-do="krdag" data-id="alle">Every day</button>'}`)
    +(o.naar==='tid'?rad('Time',`${o.kl.map((t,i)=>`<span class="auf"><input data-krkl="${i}" value="${t}" maxlength="5" inputmode="numeric" autocomplete="off" aria-label="${o.kl.length>1?`Time ${i+1}`:'Time'}">${o.kl.length>1?`<button type="button" data-do="krklbort" data-id="${i}" aria-label="Remove ${t}">${ic('x')}</button>`:''}</span>`).join('')}${o.kl.length<3?`<button type="button" class="bt" data-do="krklny">${ic('plus')}Add a time</button>`:''}`)+rad('If MAYA is closed',ss('If MAYA is closed','luk',[['kjop','Buy when I open it'],['hopp','Skip it']]))
      :o.naar==='ferdig'?'':rad('How often',`<span>every</span>${T('h',krTid(o.h),o.naar==='maya'?'of the time you use the PC with MAYA open':spill?'I play':'I use it')}`))
    +(o.naar==='tid'?rad('Always keep',T('hold',fl(o.hold,'coin'))):rad('Not more than',T('maks',`${o.maks} a day`)+`<span class="m">and always keep</span>`+T('hold',fl(o.hold,'coin'))))
    +(g==='*'?'':rad('Only if the price is under',`<input type="checkbox" class="sw" role="switch" id="krp" aria-label="Only if the price is under" ${o.p?'checked':''}>${o.p?krTrinn('p',`${nf(o.p,2)} coins`,nå,krPris(o.p,-1)<=bkBunn(),false):`<span class="m">${nå}</span>`}`))
    +spillene+`<div class="krsu" id="krsu">${auUke(K)}</div>`;
}
/* ---------- Vinduet ---------- */
document.addEventListener('close',e=>{if(e.target.id==='dlg')e.target.style.margin=''},true); // Det samme vinduet brukes av resten av MAYA.
function krVindu(){
  const K=kurser(),{v}=kr,liste=v==='r'||v==='h',tittel=v==='s'?`Sell when it ${kr.o.opp?'rises':'falls'}`:v==='f'?'Buy when it falls':v==='k'?AUTITTEL[kr.o.naar]:'',f=liste?'':auFeil(K);
  $('dlg').innerHTML=`<form id="krf"><div class="krh"><h2>${liste?'Automatic':`<button type="button" class="aub" data-do="auvis" data-id="r">Automatic</button><i>/</i>${tittel}`}</h2>${liste?`<div class="ss" role="group" aria-label="Automatic">${[['r','Rules'],['h','What it did']].map(([k,t])=>`<button type="button" data-do="auvis" data-id="${k}" aria-pressed="${k===v}">${t}</button>`).join('')}</div>`:''}</div>
  <div class="aus">${v==='r'?auRegler(K):v==='h'?auGjort():auSkjema(K)}</div>
  <div class="end"><span class="m krs" id="krs" role="status">${liste?`You have ${nf(Math.floor(ubrukt()+1e-6))} coins to spend`:auBunn(K)}</span>${liste?'<button type="button" class="bt" data-do="close">Close</button>':`${kr.var?'<button type="button" class="bt" data-do="krbort">Remove</button>':''}<button type="button" class="bt" data-do="auvis" data-id="r">Cancel</button><button class="bt bk" id="krok" ${f?'disabled':''}>${auKlar()}</button>`}</div></form>`;
}
const krAapent=()=>kr&&$('dlg').open&&!!$('krf');
// Knappene står stille når du bytter mellom Rules og What it did, og når du velger noe annet under When. Listen ruller inni vinduet.
function krStaa(D,fra,h0,t0){
  const A=D.querySelector('.aus'),v=kr.v;if(v==='h'&&fra==='r')krHoyde=h0;if(v==='h'&&krHoyde)A.style.height=krHoyde+'px';
  D.style.marginTop='';if(!fra||fra!==v||v==='r'||v==='h')return;A.style.minHeight=h0+'px';D.style.marginTop=Math.max(18,Math.min(t0,innerHeight-D.offsetHeight-18))+'px';
}
let krHoyde=0;const krSlipp=()=>{document.getElementById('dlg').style.marginTop='';krHoyde=0};document.getElementById('dlg').addEventListener('close',krSlipp);addEventListener('resize',krSlipp);
function krTegn(){
  if(!kr)return;const D=$('dlg'),a=document.activeElement?.closest?.('#dlg [data-do],#dlg [data-krpaa],#dlg [data-krkl]'),k=a&&['do','krpaa','krkl'].find(k=>k in a.dataset),q=a&&`[data-${k}="${CSS.escape(a.dataset[k])}"]${k==='do'&&'id'in a.dataset?`[data-id="${CSS.escape(a.dataset.id)}"]`:''}`,id=document.activeElement?.id,y=D.querySelector('.aus')?.scrollTop||0,s=$('krf')?.dataset.v,h0=D.querySelector('.aus')?.offsetHeight||0,t0=D.getBoundingClientRect().top;
  krVindu();const F=$('krf');F.dataset.v=kr.v;krStaa(D,s,h0,t0);if(s===kr.v)D.querySelector('.aus').scrollTop=y;((q||id&&id!=='dlg')&&D.querySelector(q||'#'+CSS.escape(id))||D.querySelector('.krh button[aria-pressed=true],.krh button')||D.querySelector('button'))?.focus({preventScroll:true});
}
// Noe er kjøpt eller solgt av seg selv. Skjemaet får stå mens du fyller det ut.
function autoNytt(){if(krAapent()){if('rh'.includes(kr.v))krTegn();else{const K=kurser();$('krs').textContent=auBunn(K);$('krok').disabled=!!auFeil(K);$('krok').textContent=auKlar()}}if(page==='challenges'&&!document.hidden)soft()}
const krStandard=naar=>({e:'a',n:1,naar,dg:naar==='tid'?[krUkedag(key(Date.now()))]:[...KRALLE],kl:['18:00'],luk:'kjop',h:60,maks:3,hold:50,p:0});
const auFinn=id=>{const[t,i,...g]=id.split('|'),n=g.join('|');return[t,n,t==='k'?krAlle()[n]?.[i]:(t==='f'?kjopved():selgved())[n]]};
const auKopi=o=>({...o,...(o.dg?{dg:[...o.dg],kl:[...o.kl]}:{})});
// Skjemaet for et spill. Finnes det alt en regel for fall eller salg der, er det den som endres.
function auSkjemaFor(v,g,naar='tid'){
  if(v==='k')return{v,g,var:null,o:krStandard(naar)};const x=(v==='f'?kjopved():selgved())[g],K=kurser(),p=naa(K,g),ny=v==='f'?{e:'a',n:1,p:krUnder(p)}:{p:krRundt(p),opp:true},før=kr;
  // Har regelen alt gjort sitt, og prisen er forbi tallet, begynner skjemaet på et tall som går an.
  kr={v,g,var:x,fra:g,o:x?auKopi(x):ny};if(x?.av&&auFeil(K))Object.assign(kr.o,v==='f'?{p:ny.p}:ny);const o=kr.o;kr=før;return{v,g,var:x||null,fra:g,o};
}
// Starter du en regel på pris selv, gjelder den med en gang, også når noe nettopp er handlet på pris. Det samme gjør et trykk i grafen.
const auFri=g=>{if(has(store.autosist||{},g))delete store.autosist[g]};
// Et klokkeslett som ikke går an, lagres aldri som det forrige: trykket som forlot feltet, stopper her.
let auTull='';for(const t of['keydown','pointerdown'])addEventListener(t,()=>{auTull=''},true);
const auFast=()=>{if(kr.v==='k'&&!auSpill(kr.g)&&kr.o.naar==='ferdig')kr.o.naar='maya'};
document.addEventListener('change',e=>{
  if(e.target.id==='krp'&&kr){kr.o.p=e.target.checked?krRundt(naa(kurser(),kr.g)):0;krTegn();return}
  if('krkl'in e.target.dataset&&kr?.o){const i=+e.target.dataset.krkl,m=/^\s*(\d{1,2})(?:[:. ]?(\d\d))?\s*$/.exec(e.target.value),t=m&&`${m[1].padStart(2,'0')}:${m[2]||'00'}`,ok=t&&KLOKKE.test(t),skrev=e.target.value.trim();if(ok)kr.o.kl[i]=t;e.target.value=kr.o.kl[i];auTull=ok?'':e.target.dataset.krkl;const K=kurser();$('krs').textContent=ok?auBunn(K):`${skrev?`${skrev} is not a time`:'It needs a time'}. Write it like 18:30`;$('krsu').innerHTML=auUke(K);return}
  const id=e.target.dataset?.krpaa;if(id===undefined)return;if(venterPåFil())return krTegn();const[t,g,o]=auFinn(id);if(!o)return krTegn();
  if(!e.target.checked)o.av=true;else{if(t==='s'&&!eier(g)){kr={v:'s',g,var:o,fra:g,o:auKopi(o)};return krTegn()}delete o.av;if(t==='k')krStart(g,o);else{o.t=Date.now();const før=kr;kr={v:t,g,var:o,fra:g,o};const f=auFeil(kurser());kr=før;if(f){o.av=true;kr={v:t,g,var:o,fra:g,o:auKopi(o)};return krTegn()}auFri(g)}}
  if(loaded)save();draw();krTegn();
});
// Tar én regel bort fra spillet den står på.
function auBort(v,g,x){const k=v==='k'?'kjopregel':v==='f'?'kjopved':'selgved';if(!has(store[k]||{},g))return;const R=store[k]={...store[k]};if(v==='k')R[g]=R[g].filter(o=>o!==x);if(v!=='k'||!R[g].length)delete R[g];if(!Object.keys(R).length)delete store[k]}
document.addEventListener('submit',e=>{
  if(e.target.id!=='krf')return;e.preventDefault();if(!kr?.o||venterPåFil())return;if(auTull)return void $('krf').querySelector(`[data-krkl="${auTull}"]`)?.focus();if(auFeil(kurser()))return krTegn();const{v,g,o}=kr,før=kr.var,flytt=før&&kr.fra!==g;delete o.av;
  if(v==='k'){
    o.kl=[...new Set(o.kl)].sort();const L=krAlle()[g]||[],i=L.indexOf(før);
    if(i<0||før.av||før.naar!==o.naar||før.h!==o.h)krStart(g,o);else if(o.naar==='tid'&&(før.kl.join()!==o.kl.join()||før.dg.join()!==o.dg.join())){const d=key(Date.now()),w=klok(Date.now());if(o.td!==d||o.tk<w){o.td=d;o.tk=w}}else for(const k of['m','d','s','sist','td','tk','k','kd','mk'])o[k]=før[k];
    store.kjopregel={...krAlle(),[g]:i<0?[...L,o]:L.map((x,j)=>j===i?o:x)};
  }else{o.t=Date.now();auFri(g);const k=v==='f'?'kjopved':'selgved';store[k]={...(v==='f'?kjopved():selgved()),[g]:o}}
  if(flytt)auBort(v,kr.fra,før);
  kr={v:'r'};if(loaded)save();draw();krTegn();
});
document.addEventListener('utbvalg',()=>{if(krAapent())krTegn()});
const KRDO={auapne:()=>{kr={v:'r'};krVindu();$('krf').dataset.v='r';$('dlg').style.margin='';if(!$('dlg').open)$('dlg').showModal()},auvis:v=>{kr={v};krTegn()},krflere:()=>{krFlere=!krFlere;krTegn()},
  krapne:id=>{const[t,g,o]=auFinn(id);if(!o)return krTegn();kr={v:t,g,var:o,fra:g,o:auKopi(o)};krTegn()},
  krny:k=>{const v=AUNYE.find(x=>x[0]===k)[1],eide=auEide(),g0=aksje&&omsettes(aksje)&&auPrisbar(aksje)?aksje:gameSess().at(-1)?.n||[...kurser().keys()].find(auPrisbar);if(!g0&&v!=='k')return;kr=auSkjemaFor(v,v==='s'?eide.includes(g0)?g0:eide[0]:g0||'*',k);krTegn()},
  krvelg:v=>{const[k,x]=v.split('|');if(!kr?.o)return;if(k==='e'&&(kr.o.e||'a')!==x)kr.o.n=x==='a'?1:25;kr.o[k]=x;krTegn()},kralle:v=>{if(!kr?.o)return;if(v)delete kr.o.n;else kr.o.n=kr.o.n||1;krTegn()},
  krdag:d=>{if(!kr?.o)return;const D=kr.o.dg;kr.o.dg=d==='alle'?[...KRALLE]:D.includes(+d)?D.length>1?D.filter(x=>x!==+d):D:[...D,+d].sort();krTegn()},
  krklny:()=>{if(!kr?.o||kr.o.kl.length>2)return;const L=kr.o.kl;let t=krMinutt(L.at(-1));do t=(t+60)%1440;while(L.some(x=>krMinutt(x)===t));L.push(p2(Math.floor(t/60))+':'+p2(t%60));krTegn();const f=$('dlg').querySelector(`[data-krkl="${L.length-1}"]`);f.focus();f.select()},krklbort:i=>{if(!kr?.o||kr.o.kl.length<2)return;kr.o.kl.splice(+i,1);krTegn();$('dlg').querySelector('[data-krkl]').focus()},
  krsteg:v=>{if(!kr?.o)return;const[k,d]=v.split('|'),o=kr.o;if(k==='p')o.p=krPris(o.p,+d);else if(k==='salg')o.n=Math.max(1,Math.min(Math.ceil(eier(kr.g)),krSalg(o.n,+d)));else{const L=KRTRINN[k==='n'?o.e==='c'?'c':'a':k],i=+d>0?L.findIndex(x=>x>o[k]):L.findLastIndex(x=>x<o[k]);if(i>=0)o[k]=L[i]}krTegn()},
  // Et annet spill. Valgene står, bortsett fra prisen, som følger spillet. En regel du endrer, flytter dit når du lagrer. Har spillet alt en regel på pris, er det den som endres.
  krfor:g=>{
    if(!kr?.o||kr.g===g)return;const{v,o,fra}=kr,x=kr.var;
    if(v==='k')kr={...kr,g,o:{...o,p:!o.p||g==='*'?0:x?.p&&g===fra?x.p:krRundt(naa(kurser(),g))}};
    else{const ny=auSkjemaFor(v,g);if(!ny.var||ny.var===x){if(v==='f')Object.assign(ny.o,{e:o.e||'a',n:o.n});else{delete ny.o.n;if(o.n)ny.o.n=Math.min(o.n,Math.ceil(eier(g)))}if(x&&!x.av){ny.var=x;ny.fra=fra}}kr=ny}auFast();krTegn()},
  krbort:()=>{
    if(!kr?.var||venterPåFil())return;const{v,fra}=kr,k=v==='k'?'kjopregel':v==='f'?'kjopved':'selgved',før=store[k],videre=fmNeste();auBort(v,fra,kr.var);
    kr=null;$('dlg').close();undone=tilFør({[k]:før});if(loaded)save();draw();say('The rule is removed.',true);videre(document.querySelector('.auk'));
  }};
