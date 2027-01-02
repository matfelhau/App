/* Game Market: Company. Byen din, med en bedrift for hvert spill du velger, og folk som handler for deg. Settes inn etter firmabilder.js av build.py. Satsene står i GM.FI i mynt.js. */
// store.firma={n: navnet, b: bedriftene, h: hovedkontoret, a: de ansatte}.
// b=[{id, g: spillet, k: typen, n: navnet, f: fargen, p: tomten, l: [[tid, pris] for hvert nivå], i: {mandagen: [tid, coins]}, s: [tid, coins] når den er solgt}], h=[[tid, pris] for hvert nivå etter det første].
// a=[{id: hvem i LDRS, t: begynte, m: coins hun fikk, l: {mandagen: [tid, lønnen]}, ut: [tid, coins du fikk tilbake]}].
// Alt som er kjøpt, solgt og tjent, er rader med tid. En mandag har bare én rad for hver, så ingenting kommer to ganger, heller ikke etter en kopi.
const FITYPE={kafe:['Café','#ff8d6b'],studio:['Studio','#8f7bff'],arena:['Arena','#ffc02e']},FIFARGE=[['Peach','#ff8d6b'],['Mint','#37c2a8'],['Violet','#8f7bff'],['Honey','#ffc02e'],['Sky','#5aa9ff'],['Rose','#ff7fae']];
const FINYTT={kafe:['a second floor','a big cup and more tables','a roof terrace','a wing and a giant cup'],studio:['a second floor','a dish and floodlights','a tall tower','a new top with rings'],arena:['a full bowl','floodlights','a roof over the stands','arches and big screens']};
const FIFOLK=['otto','viktor','iris','saga','nova','felix'],FITOMT=[[0,1],[0,0],[2,0],[2,1],[1,1],[3,0],[3,1],[4,0],[4,1]]; // tomtene i den rekkefølgen de åpner: kolonne, og rad bak eller foran. Hovedkontoret står på [1,0]
{const S=document.createElement('style');S.textContent=Object.entries(FIBILDER).map(([k,v])=>`.fib-${k}{background-image:url(data:image/webp;base64,${v[4]})}`+(v[5]?`.fic-${k}{--b:url(data:image/webp;base64,${v[5]})}`:'')).join('');document.head.append(S)}
const fiL=(k,s=store)=>Array.isArray(s.firma?.[k])?s.firma[k]:[],fiHar=()=>fiL('b').length+fiL('h').length+fiL('a').length>0,fiLev=()=>fiL('b').filter(b=>!b.s),fiFolk=()=>fiL('a').filter(a=>!a.ut);
/* ---------- Coins ---------- */
const fiPris=n=>Math.round(GM.FI.PRIS*GM.FI.VEKST**(n-1)),fiKost=(L,til=Infinity)=>add(L.filter(x=>x[0]<til).map(x=>x[1])),fiHk=()=>fiL('h').length+1;
// Alt firmaet har gjort med det du har å bruke, som [tid, coins].
const fiRader=(s=store)=>s.firma?[...fiL('b',s).flatMap(b=>[...b.l.map(([t,p])=>[t,-p]),...Object.values(b.i||{}),...(b.s?[b.s]:[])]),...fiL('h',s).map(([t,p])=>[t,-p]),...fiL('a',s).flatMap(a=>[[a.t,-a.m],...Object.values(a.l||{}).map(([t,c])=>[t,-c]),...(a.ut?[a.ut]:[])])]:[];
const fiSum=til=>store.firma?add(fiRader().filter(x=>x[0]<til).map(x=>x[1])):0;
// Det firmaet er verdt for d dager siden: halvparten av det som er bygget, og det de ansatte har.
function fiVerdi(K,d=0){
  if(!store.firma)return 0;const til=d?+dayAt(d-1):Infinity;
  return GM.FI.SALG*(add(fiL('b').filter(b=>!b.s||b.s[0]>=til).map(b=>fiKost(b.l,til)))+fiKost(fiL('h'),til))+add(fiL('a').filter(a=>a.t<til&&(!a.ut||a.ut[0]>=til)).map(a=>{const V=fiJobb(K,a).V;return V[V.length-1-(d-(a.ut?dgSiden(key(a.ut[0])):0))]??a.m}));
}
/* ---------- Uken ---------- */
const fiAapen=b=>key(Date.now())>key(b.l[0][0]);
// Hvert nivå teller fra dagen etter at du kjøpte det.
function fiInnt(K,b,uke){
  const a=K.has(b.g)?utbAndel(K,b.g,uke)||0:0,dager=t=>{let n=0;for(let j=0;j<7;j++){const k=pluss(uke,j);if(k>key(t)&&(!b.s||k<=key(b.s[0])))n++}return n/7};
  return add(b.l.map(([t,p])=>p*dager(t)))*(GM.FI.STILLE+(GM.FI.UKE-GM.FI.STILLE)*a);
}
const fiVanlig=b=>fiKost(b.l)*GM.FI.UKE,fiLonn=a=>a.m*GM.FI.LONN;
// Kalles når utbyttet kommer, for uken før mon. Lønnen blir aldri mer enn du har.
// Med pause er det bare bedriftene, for uken før en pause (utbPause).
function fiUke(mon,nå,pause){
  if(!store.firma)return[];const K=kurser(),uke=pluss(mon,-7),R=[];
  for(const b of fiL('b')){if(has(b.i||{},mon))continue;const c=myRund(fiInnt(K,b,uke));if(c>=.01){(b.i||={})[mon]=[nå,c];R.push({b,c})}}if(pause)return R;
  for(const a of fiFolk()){if(has(a.l||{},mon))continue;let n=0;for(let j=0;j<7;j++)if(pluss(uke,j)>key(a.t))n++;const c=Math.min(myRund(fiLonn(a)*n/7),myNed(Math.max(0,ubrukt())));if(c>=.01){(a.l||={})[mon]=[nå,c];R.push({a,c:-c})}}
  return R;
}
// Det som er kommet etter mandagen du sist fikk se, til øyeblikket på mandag.
function fiSiden(sist){
  const L=[];for(const b of fiL('b')){const c=add(Object.entries(b.i||{}).filter(([k])=>k>sist).map(x=>x[1][1]));if(c)L.push({b,c})}
  const l=add(fiL('a').flatMap(a=>Object.entries(a.l||{}).filter(([k])=>k>sist).map(x=>x[1][1])));if(l)L.push({lonn:true,c:-l});
  return{L,uker:[...fiL('b').map(b=>b.i),...fiL('a').map(a=>a.l)].flatMap(o=>Object.keys(o||{})).filter(k=>k>sist)};
}
/* ---------- De som handler for deg ---------- */
// De følger de samme reglene som på Leaderboard, fra de begynte og med det de fikk. Handlene lagres ikke, de regnes ut av prisene.
// Dagene som er ferdige, beholdes så lenge de andre spillernes dager gjør det (rot i lmHusk), så etter midnatt regnes bare den nye.
let fiMinne={};
function fiJobb(K,a){
  const M=K.fi||=new Map;if(M.has(a))return M.get(a);const G=fiGang(K,a);for(;;){const r=G.next();if(r.done){M.set(a,r.value);return r.value}}
}
// Stopper ved hver yield, så det kan gjøres i små biter når MAYA starter (lmVarm i markedet.js). Er noe endret imens, gjelder ikke K lenger.
function* fiGang(K,a){
  const nr=LDRS.findIndex(B=>B.id===a.id),d0=Math.min(Math.max(0,dgSiden(key(a.t))),Math.max(0,age())),d1=a.ut?dgSiden(key(a.ut[0])):0,id=[a.id,a.t,a.m,a.ut?.[0]].join('|'),merke=(lmHusk?.merke||'')+key(Date.now()),Sp=[...K.keys()].filter(g=>catOf(g)==='Spill'&&ntSpilt(K)(g)),øk=new Map;
  const økt=g=>{if(!øk.size){øk.set('',[]);for(const x of store.sess){let L=øk.get(x.n);if(!L)øk.set(x.n,L=[]);L.push(x)}}return øk.get(g)||[]},spilt=(g,d,m)=>{const L=K.min.get(g);if(!L)return 0;let s=0;for(let j=1;j<=m;j++)s+=L[L.length-1-d-j]||0;return s};
  const dag=(S,d)=>{knTom(K,[S],d);const k=key(dayAt(d));if(nyKurs(k)&&(!bkAv(k)||rtPaa(k))&&lmHusk){const x=+from(k),l=+from(pluss(k,1))-x,R=lmRuter(k).filter(([f,i])=>i===nr&&x+f*l>a.t&&(!a.ut||x+f*l<a.ut[0])).map(([f,,ny])=>[f,0,ny]);lmHandle(K,Sp,[S],d,R,økt,spilt,null,true)}S.V.push(S.c+add([...S.E].map(([g,n])=>n*(d?K.get(g)?.at(-1-d)??BK.NY:naa(K,g)))))};
  if(fiMinne.merke!==merke)fiMinne={merke,rot:lmHusk?.rot,S:lmHusk&&fiMinne.rot===lmHusk.rot?fiMinne.S:{}};else fiMinne.rot=lmHusk?.rot;const H=fiMinne;let f=H.S[id];
  if(!f)f=H.S[id]={c:a.m,E:new Map,kost:{},N:[],V:[],ut:mandag(a.t),fi:a.id,til:pluss(key(dayAt(d0)),-1)};
  for(let d=dgSiden(f.til)-1;d>Math.max(0,d1-1)&&d>=d1;d--){dag(f,d);f.til=key(dayAt(d));yield;if(fiMinne!==H)return}
  const S={c:f.c,E:new Map(f.E),kost:{...f.kost},N:[...f.N],V:[...f.V],ut:f.ut,fi:a.id};if(!d1)dag(S,0);if(a.ut)S.V[S.V.length-1]=a.ut[1];return S;
}
const fiHvem=id=>LDRS.find(B=>B.id===id),fiNaa=(K,a)=>fiJobb(K,a).V.at(-1);
// Siden månedsskiftet, eller siden hun begynte.
function fiMnd(K,a){const V=fiJobb(K,a).V,d=1-until(key(Date.now()).slice(0,8)+'01');return V.at(-1)-(V.length-1-d>=0?V[V.length-1-d]:a.m)}
// Det hun gjorde på Leaderboard, uten coins fra spillingen din.
function fiSist(K,id){
  const o=ldrAlleSp(K).find(o=>o.id===id),n=Math.min(30,o.V.length-1),V=o.V.slice(-1-n).map((v,i)=>{const d=n-i;return v-(myInn(d?+dayAt(d-1):Infinity)-myInn(+dayAt(n-1)))});return{n,V,p:n?V.at(-1)/V[0]-1:0};
}
/* ---------- Byen ---------- */
// Hvor et punkt på bakken havner i bildet, i samme mål som i FIBILDER.
const fiPkt=(x,z)=>[.9514*x-.3078*z,.1228*x+.3796*z],fiTrinn=n=>Math.min(5,Math.ceil(n/2)),fiHex=f=>FIFARGE[f]?.[1]||FIFARGE[0][1];
const fiBygg=(navn,f,s='')=>{const v=FIBILDER[navn];return`<i class="fib fib-${navn}" style="${s||`aspect-ratio:${v[2]}/${v[3]}`}">${v[5]?`<u class="fic fic-${navn}" style="--c:${fiHex(f)}"></u>`:''}</i>`};
const fiKol=()=>GM.FI.TOMT[fiHk()-1]>7?5:GM.FI.TOMT[fiHk()-1]>5?4:3;
const fiKort=c=>c<1e5?nf(c):mtal(c);
function fiBy(){
  const C=fiKol(),T=GM.FI.TOMT[fiHk()-1],B=fiLev(),vis=FITOMT.map((t,p)=>({t,p,b:B.find(b=>b.p===p)})).filter(x=>x.t[0]<C),R=[{t:[1,0],k:'hk'+fiHk()},...vis.map(x=>({...x,f:x.b?.f,k:x.b?fiAapen(x.b)?x.b.k+fiTrinn(x.b.l.length):'bygg':x.p<T?'tom':'park'}))].sort((a,b)=>a.t[1]-b.t[1]||a.t[0]-b.t[0]);
  for(const x of R){const v=FIBILDER[x.k],[X,Y]=fiPkt((x.t[0]-(C-1)/2)*6.2,x.t[1]?3.1:-3.1);x.x=X;x.y=Y;x.v=v;x.X=X+v[0];x.Y=Y+v[1]}
  const br=FIBILDER['brett'+C],x0=br[0],W=br[2],y0=Math.min(br[1],...R.map(x=>x.Y))-.7,H=br[1]+br[3]-y0,pst=(x,y,w)=>`left:${nf2((x-x0)/W*100)}%;top:${nf2((y-y0)/H*100)}%${w?`;width:${nf2(w/W*100)}%`:''}`,b=(k,f,x,y,v)=>fiBygg(k,f,`${pst(x,y,v[2])};aspect-ratio:${v[2]}/${v[3]}`);
  const pin=x=>x.k==='park'||x.k.startsWith('hk')?'':x.b?`<button class="fzp ${fiAapen(x.b)?'':'fzsnart'}" style="${pst(x.sx,x.sy)}" data-do="fiaapne" data-id="${x.b.id}" aria-label="${esc(fiNavn(x.b))}">${mkIko(x.b.g)}<b>${fiAapen(x.b)?fiKort(fiVanlig(x.b)):'Opens tomorrow'}</b></button>`:`<button class="fzp" style="${pst(x.sx,x.sy)}" data-do="fiby" data-id="${x.p}">${ic('plus')}<b>Build</b></button>`;
  // Skiltene legges fra de nederste og opp, og løftes til ingen dekker et annet.
  const bred=$('main').clientWidth||900,smal=innerWidth<=600,u=Math.min(bred-(smal?8:56),smal?1e9:W/H*500)/W,hø=(smal?33:40)/u,L=[];
  for(const x of R){if(x.k==='park'||x.k.startsWith('hk'))continue;const s=x.b?fiAapen(x.b)?C>3&&smal?'':fiKort(fiVanlig(x.b)):smal?'':'Opens tomorrow':'Build',q=x.b?1:0;x.sx=x.x+(q?x.t[1]?-.8:1:0);x.sy=q?x.Y+(x.k==='bygg'?.75:.4):x.y+.3;x.sb=(s?(smal?46:56)+s.length*(smal?7:8):smal?34:44)/u;L.push(x)}
  L.sort((a,b)=>b.sy-a.sy);for(let i=1;i<L.length;i++)for(let n=0,j=0;j<i&&n<40;j++){const a=L[i],b=L[j];if(Math.abs(a.sx-b.sx)<(a.sb+b.sb)/2&&Math.abs(a.sy-b.sy)<hø){a.sy=b.sy-hø;j=-1;n++}}
  // Et skilt som er løftet over byen, får plass under navnet og tallet.
  const over=Math.max(0,...L.map(x=>y0+hø-x.sy))/W*100;
  const uke=add(B.map(fiVanlig))-add(fiFolk().map(fiLonn));
  return`<section class="fzh"><div class="fzt"><h2 class="bto"><button data-do="finavn" data-tip="Change the name">${esc(store.firma?.n||'Your company')}${ic('pencil')}</button></h2><span>${B.length} of ${T} plots</span></div>${B.length?`<div class="fzs"><b>${uke<0?'−':'+'}${mtal(Math.abs(uke))}</b><span>coins a week</span></div>`:''}<div class="fzby ${C>3?'fzmange':''}" style="--r:${nf2(W/H)};--o:${nf2(over)}">${b('brett'+C,0,br[0],br[1],br)}${R.map(x=>b(x.k,x.f,x.X,x.Y,x.v)).join('')}${R.map(pin).join('')}</div></section>`;
}
/* ---------- Siden ---------- */
const fiKnapp=(gjor,id,t,pris,av)=>`<button class="bt" data-do="${gjor}" data-id="${id}" ${av||pris>ubrukt()+1e-6?'disabled':''}>${t}<em>${ic('coins')}${fiKort(pris)}</em></button>`;
function fiSide(K){
  const B=fiLev().sort((a,b)=>a.p-b.p),h=fiHk(),F=fiFolk(),lonn=add(F.map(fiLonn)),rad=(i,t,m,s,k)=>`<div class="fzr">${i}<div>${t}<small>${m}</small></div><strong>${s}</strong>${k||'<span class="m">Top level</span>'}</div>`,mer=[...(GM.FI.FOLK[h]>GM.FI.FOLK[h-1]?['1 more person']:[]),`${GM.FI.TOMT[h]-GM.FI.TOMT[h-1]} more ${GM.FI.TOMT[h]-GM.FI.TOMT[h-1]===1?'plot':'plots'}`].join(' and ');
  return`${fiBy()}<div class="r fzg"><section>${hdr('Businesses','',`<span class="m">${mtFl(Math.floor(ubrukt()+1e-6))} to spend</span>`)}${B.map(b=>{const n=b.l.length;return rad(mkIko(b.g),`<button class="el" data-do="fiaapne" data-id="${b.id}">${esc(fiNavn(b))}</button>`,fiAapen(b)?`Level ${n}`:'Opens tomorrow',`+${fiKort(fiVanlig(b))}`,n<GM.FI.MAKS?fiKnapp('fiopp',b.id,'Upgrade',fiPris(n+1),!fiAapen(b)):'')}).join('')}${rad(`<span class="fzq">${ic('layers')}</span>`,'<b>Headquarters</b>',h<GM.FI.HK.length?`Level ${h}. The next gives ${mer}`:`Level ${h}`,'',h<GM.FI.HK.length?fiKnapp('fihk','','Upgrade',GM.FI.HK[h]):'')}</section>
  <section>${hdr('Your team','',lonn?`<span class="m">${utbTall(lonn)} coins a week in pay</span>`:'')}<div class="fzf">${F.map(a=>{const o=fiHvem(a.id),d=fiMnd(K,a);return`<button class="fzk" data-do="fihun" data-id="${a.id}">${fiBilde(o)}<span><b>${o.n}</b><small>${o.s}</small><i><s>Manages</s><u>${mtal(fiNaa(K,a))}</u></i><i><s>This month</s><u class="${fkl(d)}">${Math.abs(d)<.5?'0':fmynt(d)}</u></i></span></button>`}).join('')}${F.length<GM.FI.FOLK[h-1]?`<button class="fzk fzn" data-do="fifolk">${ic('plus')}<b>Hire</b></button>`:''}</div></section></div>${fiUker()}`;
}
/* ---------- Ukene ---------- */
// Det bedriftene har gitt hver mandag, det siste året. De som er solgt, er med for ukene de hadde. To bedrifter får aldri samme farge før fargene er brukt opp.
function fiUker(){
  const br=$('main').clientWidth||900,N=fiL('b').flatMap(b=>Object.keys(b.i||{}));if(!N.length)return'';
  const fra=N.reduce((a,k)=>k<a?k:a),til=N.reduce((a,k)=>k>a?k:a);
  const først=pluss(til,-7*(br<620?25:51)),U=[];for(let k=fra>først?fra:først;k<=til;k=pluss(k,7))U.push(k);
  const B=fiL('b').filter(b=>U.some(k=>b.i?.[k])).sort((a,b)=>a.l[0][0]-b.l[0][0]),F=[...FIFARGE.map(f=>f[1]),'#8b6f5a','#7d8594','#7fae4a'],tatt=new Set,M=new Map;
  for(const b of[...B.filter(b=>!b.s),...B.filter(b=>b.s)]){const f=[fiHex(b.f),...F].find(f=>!tatt.has(f))||fiHex(b.f);tatt.add(f);M.set(b,`color-mix(in srgb,${f} 88%,#000)`)}
  const sum=U.map(k=>add(B.map(b=>b.i?.[k]?.[1]||0))),topp=Math.max(1,...sum),st=[.5,1,2,5,10,20,25,50,100,200,250,500].find(s=>topp/s<=3.6)||myTrinn(topp/3.6),w=(br-110)/U.length,ev=Math.ceil(54/w),tall=w>=34;
  return`<section class="fzuk"><div class="t"><div><h2>Week by week</h2></div><div class="gsol">${B.map(b=>`<span><i style="background:${M.get(b)}"></i>${esc(fiNavn(b))}</span>`).join('')}</div></div>${gmSoyler(U.map((k,i)=>({l:(U.length-1-i)%ev?'':fmt(from(k),SH),b:tall&&sum[i]?sum[i]<1?ett(sum[i]):mtal(sum[i]):'',tip:sum[i]?`Paid ${fmt(from(k),dMnd)}${tall?'':`\t${loTall(sum[i])}`}${B.filter(b=>b.i?.[k]).map(b=>`\n${fiNavn(b)}\t${loTall(b.i[k][1])}`).join('')}`:'',D:B.map(b=>[b.i?.[k]?.[1]||0,M.get(b)])})),Math.ceil(topp/st)*st,st)}</section>`;
}
const fiBilde=o=>`<span class="fzb1"><i class="ldrp ldrp-${o.id}"></i></span>`;
/* ---------- Vinduene ---------- */
// fiV er vinduet som er åpent: {v: 'by', p, g, k, f, n, eget} for en ny, {v: 'b', id}, {v: 'folk', id, m}, {v: 'hun', id} eller {v: 'navn'}.
let fiV=null;
// Navnet på bedriften har ofte spillet i seg. Er spillet skjult, står bare typen.
const fiNavn=b=>b.g&&mkSkjult(b.g)?FITYPE[b.k][0]:b.n;
const fiKortNavn=g=>{const n=vis(g).replace(/^[^:]+: (?=.)/,'');return({'Genshin Impact':'Genshin','Marvel Rivals':'Rivals','Zenless Zone Zero':'Zenless','Wuthering Waves':'Wuthering'})[n]||n},fiForslag=(g,k)=>`${fiKortNavn(g)} ${FITYPE[k][0]}`.slice(0,28),fiLukk=()=>`<button type="button" class="bt ikon fzx0" data-do="close" aria-label="Close">${ic('x')}</button>`;
const fiSpill=K=>[...K.keys()].filter(g=>catOf(g)==='Spill'&&!mkSkjult(g)&&ntSpilt(K)(g)&&!fiLev().some(b=>b.g===g)).sort((a,b)=>add(Array.from({length:28},(_,i)=>store.days[key(dayAt(i))]?.a?.[b]||0))-add(Array.from({length:28},(_,i)=>store.days[key(dayAt(i))]?.a?.[a]||0)));
const fiFarger=(k,n,f)=>`<h3>Look</h3><div class="fz5">${FIFARGE.map(([t],i)=>`<button type="button" class="fzu" data-do="fifarge" data-id="${i}" aria-pressed="${i===f}" aria-label="${t}">${fiBygg(k+fiTrinn(n),i)}</button>`).join('')}</div>`;
const fiNavnFelt=n=>`<input class="in fznv" id="finv" value="${esc(n)}" maxlength="28" aria-label="Name" autocomplete="off" spellcheck="false">`;
function fiVindu(){
  const K=kurser(),U=ubrukt(),tr=(a,b)=>`<div class="tr"><span>${a}</span><b>${b}</b></div>`,v=fiV;let h='';
  if(v.v==='by'){
    const G=fiSpill(K);if(!G.length)h=`<div class="fzdh"><h2>New business</h2>${fiLukk()}</div>${tomSide('gamepad-2','No game to build for','Every business belongs to a game you play.','')}`;
    else{if(!G.includes(v.g))v.g=G[0];if(!v.eget)v.n=fiForslag(v.g,v.k);
      h=`<div class="fz2"><div class="fzv">${fiBygg(v.k+1,v.f)}</div><div class="fzw"><div class="fzdh">${fiNavnFelt(v.n)}${fiLukk()}</div><h3>Game</h3><div class="fzgs">${G.slice(0,12).map(g=>`<button type="button" data-do="figame" data-id="${esc(g)}" aria-pressed="${g===v.g}" data-tip="${esc(vis(g))}" aria-label="${esc(vis(g))}">${ico(g)}</button>`).join('')}</div><h3>Type</h3><div class="ss" role="group" aria-label="Type">${Object.entries(FITYPE).map(([k,[t]])=>`<button type="button" data-do="fitype" data-id="${k}" aria-pressed="${k===v.k}">${t}</button>`).join('')}</div>${fiFarger(v.k,1,v.f)}<div class="fzl">${tr('A week when you play as usual',`${nf(GM.FI.PRIS*GM.FI.UKE)} coins`)}</div><button type="button" class="bt bk stor fzy" data-do="fikjop" ${U+1e-6<GM.FI.PRIS?'disabled':''}>Build<em>${ic('coins')}${nf(GM.FI.PRIS)}</em></button>${U+1e-6<GM.FI.PRIS?`<p class="fzx">You have ${nf(Math.floor(Math.max(0,U)))} coins to spend</p>`:''}</div></div>`}
  }else if(v.v==='b'){
    const b=fiLev().find(b=>b.id===v.id);if(!b)return false;const n=b.l.length,k=fiKost(b.l),p=fiPris(n+1),t=fiTrinn(n+1)>fiTrinn(n)?FINYTT[b.k][fiTrinn(n)-1]:'';
    h=`<div class="fz2"><div class="fzv">${fiBygg(fiAapen(b)?b.k+fiTrinn(n):'bygg',b.f)}</div><div class="fzw"><div class="fzdh">${mkIko(b.g)}${fiNavnFelt(fiNavn(b))}${fiLukk()}</div>${fiAapen(b)?tr('Level',n):tr('Opens','Tomorrow')}${tr('A week when you play as usual',`${fiKort(k*GM.FI.UKE)} coins`)}${tr('A quiet week',`${fiKort(k*GM.FI.STILLE)} coins`)}${tr('Earned so far',`${utbTall(add(Object.values(b.i||{}).map(x=>x[1])))} coins`)}${n<GM.FI.MAKS?`<button type="button" class="bt bk stor fzy" data-do="fiopp" data-id="${b.id}" ${!fiAapen(b)||p>U+1e-6?'disabled':''}>Upgrade to level ${n+1}<em>${ic('coins')}${fiKort(p)}</em></button><p class="fzx">${fiKort((k+p)*GM.FI.UKE)} coins a week${t?`, and ${t}`:''}</p>`:''}${fiFarger(b.k,n,b.f)}<button type="button" class="lnk fzse" data-do="fiselg" data-id="${b.id}">Sell for ${fiKort(k*GM.FI.SALG)} coins</button></div></div>`;
  }else if(v.v==='folk'){
    const L=FIFOLK.filter(id=>!fiFolk().some(a=>a.id===id)),st=10**Math.max(0,Math.floor(Math.log10(Math.max(1,U)/1e4)));if(!L.includes(v.id))v.id=L[0];const M=[1,3,5,10].map(x=>x*1e3*st);if(!M.includes(v.m)||v.m>U)v.m=M.filter(m=>m<=U).at(v.m?-1:-2)||M.find(m=>m<=U)||M[0];const o=fiHvem(v.id);
    h=`<div class="fzdh"><h2>Hire</h2>${fiLukk()}</div><div class="fz4">${L.map(id=>{const o=fiHvem(id),s=fiSist(K,id);return`<button type="button" class="fzk" data-do="fivelg" data-id="${id}" aria-pressed="${id===v.id}">${fiBilde(o)}<span><b>${o.n}</b><small>${o.s}</small>${s.n>1?fiKurve(s.V):''}<i><s>${s.n?`Last ${fl(s.n,'day')}`:'New today'}</s>${s.n?`<u class="${s.p>=.0005?'opp':s.p<=-.0005?'ned':''}">${s.p>=.0005?'+':s.p<=-.0005?'−':''}${Math.abs(s.p*100).toFixed(1)}%</u>`:''}</i></span></button>`}).join('')}</div><div class="fzb"><div><h3>What ${o.n} gets to trade with</h3><div class="ss" role="group" aria-label="Coins">${M.map(m=>`<button type="button" data-do="fimye" data-id="${m}" aria-pressed="${m===v.m}" ${m>U+1e-6?'disabled':''}>${fiKort(m)}</button>`).join('')}</div></div><span><b>${utbTall(v.m*GM.FI.LONN)} coins a week in pay</b><br>${mtFl(Math.floor(Math.max(0,U)))} to spend</span><button type="button" class="bt bk" data-do="fiansett" ${v.m>U+1e-6?'disabled':''}>Hire ${o.n}</button></div>`;
  }else if(v.v==='hun'){
    const a=fiFolk().find(a=>a.id===v.id);if(!a)return false;const o=fiHvem(a.id),S=fiJobb(K,a),nå=S.V.at(-1),H=[...S.E].map(([g,n])=>[g,n,n*naa(K,g)]).sort((x,y)=>y[2]-x[2]);
    h=`<div class="fzw"><div class="fzdh"><i class="ldrp ldrp-${o.id} fzhu"></i><h2>${o.n}<small>${o.s}</small></h2>${fiLukk()}</div>${tr('Got',`${nf(a.m)} coins`)}${tr('Has now',`<span class="${fkl(nå-a.m)}">${mtFl(nå)}</span>`)}${tr('Pay a week',`${utbTall(fiLonn(a))} coins`)}${S.V.length>2?cnLinjer([[o.n,o.f,S.V]],0,true):''}<h3>What ${o.n} owns</h3>${H.slice(0,5).map(([g,n,v])=>`<div class="hl">${cnIko(g)}<div><b class="el">${esc(cnNavn(g))}</b><span class="m">${krAnt(n)} at ${ett(naa(K,g))}</span></div><b>${mtal(v)}</b></div>`).join('')}<div class="tr"><span class="m">To spend</span><b>${mtal(Math.max(0,S.c))}</b></div><button type="button" class="bt stor fzy" data-do="fislutt" data-id="${a.id}">End the job and get ${mtFl(Math.round(nå))}</button></div>`;
  }else h=`<form id="finf"><div class="fzdh"><h2>Name</h2>${fiLukk()}</div><div class="fzin"><input class="in" id="finv" value="${esc(store.firma?.n||'')}" maxlength="28" placeholder="Your company" aria-label="Name of the company" autocomplete="off"><button class="bt bk">Save</button></div></form>`;
  $('dlg').innerHTML=`<div class="fzd fzd-${v.v}">${h}</div>`;return true;
}
function fiKurve(V){const a=Math.min(...V),b=Math.max(...V),Q=V.map((v,i)=>`${nf2(i/(V.length-1)*100)},${nf2(34-(v-a)/(b-a||1)*30)}`);return`<svg class="fzc ${V.at(-1)>=V[0]?'opp':'ned'}" viewBox="0 0 100 36" preserveAspectRatio="none" aria-hidden="true"><polygon points="0,36 ${Q.join(' ')} 100,36"/><polyline points="${Q.join(' ')}"/></svg>`}
// Tegner vinduet på nytt uten å flytte rullingen eller det du står på.
function fiTegn(){
  if(!fiV)return;const D=$('dlg'),a=document.activeElement?.closest?.('#dlg [data-do]'),q=a&&`[data-do="${a.dataset.do}"]${'id'in a.dataset?`[data-id="${CSS.escape(a.dataset.id)}"]`:''}`,y=D.scrollTop;if(!fiVindu())return D.open&&D.close();if(!D.open){D.showModal();D.scrollTop=0}else{D.scrollTop=y;(q&&D.querySelector(q))?.focus({preventScroll:true})}
}
const fiAapne=v=>{if(demo||!loaded)return say('This is only sample data.');fiV=v;fiTegn();if(v.v==='navn')$('finv').select();else($('dlg').querySelector('.fzy:not(:disabled)')||$('dlg').querySelector('[aria-pressed=true]')||$('dlg').querySelector('.fzx0'))?.focus({preventScroll:true})};
const fiFirma=()=>store.firma||={},fiVis=()=>{fane='market';mvis='f';if(page==='challenges')draw();else location.hash='challenges'};
// Kopien brukes når du angrer. Kom det en mandag imens, tas den på nytt. Rader som alt er der, kommer aldri to ganger.
const fiGjor=(f,t)=>{const før=structuredClone(store.firma),ut=store.mynt?.ut,inn=fiSum(Infinity);f(fiFirma());const F0=tilFør({firma:før});undone=()=>{F0();if(store.mynt&&store.mynt.ut!==ut){if(ut)store.mynt.ut=ut;else delete store.mynt.ut}};undone.salg=fiSum(Infinity)>inn;save();draw();say(t,true)};
document.getElementById('dlg').addEventListener('close',()=>{if(fiV&&!$('dlg').open)fiV=null});
document.getElementById('dlg').addEventListener('input',e=>{if(e.target.id!=='finv'||!fiV)return;const n=e.target.value.trim().slice(0,28);if(fiV.v==='by'){fiV.eget=!!n;if(n)fiV.n=n}else if(fiV.v==='b'){const b=fiLev().find(b=>b.id===fiV.id);if(b&&n&&!venterPåFil()){b.n=n;save();draw()}}});
document.getElementById('dlg').addEventListener('submit',e=>{if(e.target.id!=='finf')return;e.preventDefault();if(venterPåFil())return;const n=$('finv').value.trim().slice(0,28),F=fiFirma();if(n)F.n=n;else delete F.n;save();$('dlg').close();draw()});
const FIDO={
  fiaapne:id=>fiAapne({v:'b',id}),fiby:p=>fiAapne({v:'by',p:+p,g:'',k:Object.keys(FITYPE).sort((a,b)=>fiLev().filter(x=>x.k===a).length-fiLev().filter(x=>x.k===b).length)[0],f:fiLev().length%FIFARGE.length}),fifolk:()=>fiAapne({v:'folk',id:'',m:0}),fihun:id=>fiAapne({v:'hun',id}),finavn:()=>fiAapne({v:'navn'}),
  figame:g=>{fiV.g=g;fiTegn()},fitype:k=>{fiV.k=k;fiTegn()},fivelg:id=>{fiV.id=id;fiTegn()},fimye:m=>{fiV.m=+m;fiTegn()},
  fifarge:i=>{if(fiV.v==='by'){fiV.f=+i;return fiTegn()}const b=fiLev().find(b=>b.id===fiV.id);if(!b||venterPåFil())return;b.f=+i;save();draw();fiTegn()},
  fikjop:()=>{const v=fiV,t=Date.now();if(venterPåFil()||ubrukt()+1e-6<GM.FI.PRIS||fiLev().some(b=>b.p===v.p||b.g===v.g)||v.p>=GM.FI.TOMT[fiHk()-1])return;$('dlg').close();fiGjor(F=>(F.b||=[]).push({id:t.toString(36),g:v.g,k:v.k,n:v.n,f:v.f,p:v.p,l:[[t,GM.FI.PRIS]],i:{}}),`${v.n} opens tomorrow.`)},
  fiopp:id=>{if(dobbelt())return;const b=fiLev().find(b=>b.id===id),n=b?.l.length+1;if(!b||!fiAapen(b)||n>GM.FI.MAKS||venterPåFil()||ubrukt()+1e-6<fiPris(n))return;fiGjor(()=>b.l=[...b.l,[Date.now(),fiPris(n)]],`${fiNavn(b)} is level ${n} now.`);fiTegn()},
  fihk:()=>{if(dobbelt())return;const h=fiHk();if(h>=GM.FI.HK.length||venterPåFil()||ubrukt()+1e-6<GM.FI.HK[h])return;fiGjor(F=>(F.h||=[]).push([Date.now(),GM.FI.HK[h]]),`Headquarters is level ${h+1} now.`)},
  fiselg:id=>{const b=fiLev().find(b=>b.id===id);if(!b||venterPåFil())return;const c=myRund(fiKost(b.l)*GM.FI.SALG);$('dlg').close();fiGjor(()=>b.s=[Date.now(),c],`${fiNavn(b)} is sold for ${mtFl(c)}.`)},
  fiansett:()=>{const v=fiV,o=fiHvem(v.id);if(venterPåFil()||!v.m||ubrukt()+1e-6<v.m||fiFolk().length>=GM.FI.FOLK[fiHk()-1]||fiFolk().some(a=>a.id===v.id))return;$('dlg').close();fiGjor(F=>(F.a||=[]).push({id:v.id,t:Date.now(),m:v.m,l:{}}),`${o.n} works for you now.`)},
  fislutt:id=>{const a=fiFolk().find(a=>a.id===id);if(!a||venterPåFil())return;const c=myRund(Math.max(0,fiNaa(kurser(),a)));$('dlg').close();fiGjor(()=>a.ut=[Date.now(),c],`${fiHvem(id).n} is done. You got ${mtFl(c)} back.`)}};
/* ---------- Filen ---------- */
function renskFirma(s){
  const obj=o=>o&&typeof o==='object'&&!Array.isArray(o),tall=Number.isFinite,F=s.firma;if(F===undefined)return;if(!obj(F)){delete s.firma;return}
  const par=x=>Array.isArray(x)&&x.length===2&&x.every(tall)&&x[1]>=0,uker=o=>Object.fromEntries(Object.entries(obj(o)?o:{}).filter(([k,x])=>/^\d{4}-\d\d-\d\d$/.test(k)&&par(x))),L=x=>Array.isArray(x)?x.filter(obj):[],S=new Set;
  s.firma={...(typeof F.n==='string'&&F.n?{n:F.n.slice(0,28)}:{}),
    b:L(F.b).filter(b=>typeof b.id==='string'&&b.id&&!S.has(b.id)&&S.add(b.id)&&typeof b.g==='string'&&has(FITYPE,b.k)&&Array.isArray(b.l)&&b.l.length&&b.l.length<=GM.FI.MAKS&&b.l.every(par)).map(b=>({id:b.id,g:b.g,k:b.k,n:typeof b.n==='string'&&b.n?b.n.slice(0,28):FITYPE[b.k][0],f:has(FIFARGE,b.f)?+b.f:0,p:Number.isInteger(b.p)&&b.p>=0&&b.p<FITOMT.length?b.p:0,l:b.l,i:uker(b.i),...(par(b.s)?{s:b.s}:{})})),
    h:(Array.isArray(F.h)?F.h:[]).filter(par).slice(0,GM.FI.HK.length-1),a:L(F.a).filter(a=>FIFOLK.includes(a.id)&&tall(a.t)&&tall(a.m)&&a.m>0).map(a=>({id:a.id,t:a.t,m:a.m,l:uker(a.l),...(par(a.ut)?{ut:a.ut}:{})}))};
}
const fiBytt=(s,g,n)=>{for(const b of fiL('b',s))if(b?.g===g)b.g=n};
// Slettes alt om et spill, selges bedriften, og navnet på spillet blir borte.
function fiSlett(s,S){for(const b of fiL('b',s))if(S.has(b.g)){if(!b.s)b.s=[Date.now(),myRund(fiKost(b.l)*GM.FI.SALG)];b.g='';b.n=FITYPE[b.k][0]}}
