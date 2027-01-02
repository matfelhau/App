/* Game Market: Leaderboard. Åtte spillere som handler av seg selv etter hver sin regel, og du. Reglene her gjelder til og med dagen i store.nykurs.m, og siden de i markedet.js. Settes inn etter coins.js av build.py. */
// Handlene deres lagres ikke. De regnes ut av prisene, så det samme skjer uansett om MAYA var åpen, og ingen kan handle på noe som ikke har skjedd ennå.
// store.ldr={r: da de nye reglene i LMN begynte, t: dagen alle begynte, p: plassen din sist, m: måneden som sist er gjort opp}
let ldrV='alt',ldrAlle=false,ldrMinne=null;
const LDRTID={alt:'All time',mnd:'Month',uke:'Week'};
// Hver regel får x: k er dager siden, w er ukedagen, q(g,d) er prisen da dagen for d dager siden var over, og spilt(g,n) er minuttene de siste n dagene før.
const ldrBest=(G,f)=>{let b=null,v=0;for(const g of G){const x=f(g);if(x!==null&&(b===null||x>v)){b=g;v=x}}return b},ldrOpp=(x,g,n)=>paaBors(x.K,g,x.k+1+n)?x.q(g,x.k+1)/x.q(g,x.k+1+n)-1:null;
const LDRS=[
  {id:'maya',s:'Follows the trend',n:'Maya',i:'sparkles',f:'#3f7df6',t:8,r:'Buys what has risen for a few days, and sells when it turns.',gjor(x){const g=ldrBest(x.G,g=>(v=>v>.0005?v:null)(ldrOpp(x,g,1)));if(g&&!x.E.has(g)){x.selgAlt();x.kjop(g,x.c())}}},
  {id:'viktor',s:'Everything on one game',n:'Mathilde',i:'flame',f:'#d9534a',t:18,r:'Puts everything on the hottest game, and moves on when it drops 5% or another gets hotter.',gjor(x){const g=ldrBest(x.G,g=>x.q(g,x.k+1));if(g&&!x.E.has(g)){x.selgAlt();x.kjop(g,x.c())}}},
  {id:'luna',s:'A little of everything',n:'Hedda',i:'layers',f:'#8a63e8',t:20,r:'Spreads the coins over the six games you play most, and keeps them even.',gjor(x){if(x.w)return;const L=x.G.map(g=>[g,ldrOpp(x,g,7)]).filter(o=>o[1]>.0005).sort((a,b)=>b[1]-a[1]).slice(0,5);if(!L.length)return;x.selgAlt();const del=x.c()/L.length;for(const[g]of L)x.kjop(g,del)}},
  {id:'otto',s:'Hunts bargains',n:'Emilie',i:'coins',f:'#d08a12',t:12,r:'Buys the cheapest of the games you play, and sells at 7% up.',gjor(x){if(x.w!==1)return;const g=ldrBest(x.G,g=>x.spilt(g,30)>=1?-x.q(g,x.k+1):null);if(g)x.kjop(g,x.sum()*.25)}},
  {id:'iris',s:'Buys small dips',n:'Nora',i:'calendar',f:'#1b9a90',t:9,r:'Buys a little when a game falls, and sells half when it is up 4%.',gjor(x){if(x.w!==1)return;const g=ldrBest(x.G,g=>(v=>v<-.0005?-v:null)(ldrOpp(x,g,7)));if(g)x.kjop(g,x.sum()*.1)}},
  {id:'nova',s:'Plays what you play',n:'Mia',i:'zap',f:'#d6568f',t:17,r:'Buys the games you have played the last three days, and sells what you put away.',gjor(x){if(x.w===1)return x.selgAlt();if(x.w!==5||x.E.size)return;const g=ldrBest(x.G,g=>(m=>m>=1?m:null)(x.spilt(g,7)));if(g)x.kjop(g,x.c())}},
  {id:'felix',s:'In and out',n:'Sofie',i:'trending-up',f:'#5a9e3a',t:21,r:'Trades many times a day. Sells at 3% up or 2% down.',gjor(x){const solgt=[...x.E.keys()];for(const g of solgt){const v=x.p(g)/x.S.kost[g];if(v<1.1&&v>.93)return;x.selg(g)}const g=ldrBest(x.G.filter(g=>!solgt.includes(g)),g=>(v=>v>.0005?v:null)(ldrOpp(x,g,3)));if(g)x.kjop(g,x.c())}},
  {id:'saga',s:'Thinks long term',n:'Emma',i:'star',f:'#5d6470',t:10,r:'Holds your three most played games, and rarely sells.',gjor(x){if(x.dato!==1&&x.S.N.length)return;const L=x.G.map(g=>[g,x.spilt(g,30)]).filter(o=>o[1]>=1).sort((a,b)=>b[1]-a[1]).slice(0,3),del=x.sum()*.25/L.length;for(const[g]of L)x.kjop(g,del)}}];
// Dagen alle begynte med 1000: da du handlet første gang, eller for 30 dager siden om du ikke har handlet ennå.
const ldrFra=()=>{const f=handler()[0]?.[0],maks=Math.max(0,age());return Math.min(maks,store.ldr?.t?Math.max(0,-until(store.ldr.t)):f?Math.max(0,-until(key(f))):30)};
function ldrDag(K,G,B,S,k,økt){
  const d=dayAt(k),T=+new Date(d.getFullYear(),d.getMonth(),d.getDate(),B.t),nå=Date.now(),q=(g,n)=>K.get(g)?.at(-1-n)??10;
  if(T<=nå){
    const dk=key(d),bane=new Map,p=g=>{if(!bane.has(g))bane.set(g,Math.round(prisBane(K,g,dk,økt(g))(T)*1000)/1000);return bane.get(g)};
    const x={k,w:d.getDay(),dato:d.getDate(),K,G:G.filter(g=>paaBors(K,g,k+1,10.0005)),E:S.E,S,q,p,c:()=>S.c,sum:()=>S.c+add([...S.E].map(([g,n])=>n*p(g))),
      spilt:(g,n)=>{let s=0;for(let i=1;i<=n;i++)s+=store.days[key(dayAt(k+i))]?.a?.[g]||0;return s},
      kjop:(g,m)=>{const v=p(g),n=Math.floor(Math.min(m,S.c)/v+1e-9);if(n<1)return;const før=S.E.get(g)||0;S.kost[g]=(før*(S.kost[g]||0)+n*v)/(før+n);S.c-=n*v;S.E.set(g,før+n);S.N.push([T,g,n,v])},
      selg:g=>{const n=S.E.get(g),v=p(g);S.c+=n*v;S.E.delete(g);delete S.kost[g];S.N.push([T,g,-n,v])},selgAlt:()=>{for(const g of[...S.E.keys()])x.selg(g)}};B.gjor(x);
  }
  S.V.push(S.c+add([...S.E].map(([g,n])=>n*(k?q(g,k):naa(K,g)))));
}
// Alle dagene til og med i går er ferdige og huskes. Dagen i dag regnes hver gang, så verdiene følger prisen mens du spiller.
function ldrAlleSp(K){
  if(K.ldr)return LDRS.map((B,i)=>({...B,...K.ldr[i]}));
  const a=ldrFra(),G=[...K.keys()].filter(g=>catOf(g)==='Spill'&&ntSpilt(K)(g)),øk=new Map,økt=g=>{if(!øk.size){øk.set('',[]);for(const x of store.sess){if(!øk.has(x.n))øk.set(x.n,[]);øk.get(x.n).push(x)}}return øk.get(g)||[]};
  const merke=[a,key(Date.now()),store.sess.length,...G.map(g=>g+add(K.get(g).slice(0,-1)).toFixed(3))].join('|');
  if(ldrMinne?.merke!==merke)ldrMinne={merke,S:LDRS.map(B=>{const S={c:COINS,E:new Map,kost:{},N:[],V:[]};for(let k=a;k>0;k--)ldrDag(K,G,B,S,k,økt);return S})};
  return LDRS.map((B,i)=>{const o=ldrMinne.S[i],S={c:o.c,E:new Map(o.E),kost:{...o.kost},N:[...o.N],V:[...o.V]};ldrDag(K,G,B,S,0,økt);return{...B,...S}});
}
// Verdien da dagen før var over. Før alle begynte, hadde alle 1000.
const ldrDa=(o,k)=>o.V.at(-1-k)??COINS,ldrSort=(L,f)=>[...L].sort((x,y)=>f(y)-f(x)||(y.id==='du')-(x.id==='du')),ldrNr=n=>n+(n%10===1&&n%100!==11?'st':n%10===2&&n%100!==12?'nd':n%10===3&&n%100!==13?'rd':'th');
function ldrTavle(K){
  const V=verdiRekke(K,ldrFra()+1),E=new Map([...new Set(handler().map(h=>h[1]))].map(g=>[g,eier(g)]).filter(x=>x[1]>0)),L=[{id:'du',n:'You',f:CNIVA[cnNiva(K)][2],V,E,c:ubrukt(),N:utbHandler()},...ldrAlleSp(K)],nå=o=>o.V.at(-1),R=ldrSort(L,nå);return{L,R,plass:R.findIndex(o=>o.id==='du')+1,nå};
}
const ldrStart=v=>v==='uke'?mandag(Date.now()):key(Date.now()).slice(0,8)+'01',ldrVekst=v=>{const k=1-until(ldrStart(v));return o=>o.V.at(-1)-ldrDa(o,k)};
// Hver ferdige måned, nyeste først: hvem som tjente mest, og plassen din.
function ldrMnder(L){
  const n=L[0].V.length,U=[];let d=new Date;d=new Date(d.getFullYear(),d.getMonth(),1);
  while(U.length<12){const b=1-until(key(d)),fr=new Date(d.getFullYear(),d.getMonth()-1,1),a=1-until(key(fr));if(b>=n)break;const f=o=>ldrDa(o,b)-ldrDa(o,a),R=ldrSort(L,f);U.push({m:key(fr).slice(0,7),v:R[0],s:f(R[0]),plass:R.findIndex(o=>o.id==='du')+1,du:f(L[0])});d=fr}return U;
}
/* ---------- Siden ---------- */
// Bildene ligger én gang i en stil, så de ikke skrives på nytt for hver rad.
{const S=document.createElement('style'),R=(k,i)=>`{background-image:url(${LDRB[k][i]})}`;S.textContent=Object.keys(LDRB).map(k=>`.ldrp-${k}${R(k,0)}`+(LDRB[k].length<2?'':`@media(prefers-color-scheme:dark){:root:not([data-theme=light]) .ldrp-${k}${R(k,1)}}:root[data-theme=dark] .ldrp-${k}${R(k,1)}`)).join('');document.head.append(S)}
const ldrIko=(o,st='')=>has(LDRB,o.id)?`<i class="ldri ldrp ldrp-${o.id} ${st}"></i>`:`<i class="ldri ${st}" style="--f:${o.f}">${o.i?ic(o.i):'You'}</i>`,ldrKl=t=>{const d=-until(key(t));return`${d===0?'Today':d===1?'Yesterday':near(d)}, ${klok(t)}`};
function ldrRad(o,i,D,v){
  const vekst=ldrVekst(v),dag=o.V.at(-1)-ldrDa(o,1),x=v==='alt'?null:vekst(o),før=v==='alt'&&o.V.length>1?ldrSort(D.L,o=>ldrDa(o,1)).findIndex(y=>y.id===o.id)-i:0;
  return`<button class="ldrr ${o.id==='du'?'du':''}" data-do="ldrvelg" data-id="${o.id}"><span class="ldrn">${i+1}${før?`<em class="${før>0?'opp':'ned'}" title="${Math.abs(før)} ${før>0?'up':'down'} since yesterday">${ic(før>0?'arrow-up':'arrow-down')}${Math.abs(før)}</em>`:''}</span>${ldrIko(o)}<span class="ldrt"><b class="el">${o.n}${oyMerke(o.id==='du'?cnNiva(kurser()):oyNivaFor(Math.max(...o.V)))}</b><span class="m el">${o.id==='du'?o.E.size?cnHva([...o.E.keys()]):'You haven’t bought anything yet':o.s}</span></span><span class="ldrd ${v==='alt'?fkl(dag):''}">${v==='alt'?`${Math.abs(dag)<.5?'0':fmynt(dag)} today`:`${mtal(o.V.at(-1))} in all`}</span><b class="ldrv ${x===null?'':fkl(x)}">${x===null?mtal(o.V.at(-1)):Math.abs(x)<.5?'0':fmynt(x)}<span class="m">${x===null?'in all':'coins'}</span></b></button>`;
}
// Handlene til de andre kommer i rekkefølge, så bare de nyeste trengs.
function ldrHandler(D){
  const n=ldrAlle?40:8,alle=add(D.L.map(o=>o.N.length)),L=D.L.flatMap(o=>(o.id==='du'?[...o.N]:o.N.slice(-n)).reverse().map(h=>[o,...h])).sort((a,b)=>b[1]-a[1]);
  return hdr('Latest trades','')+(L.slice(0,n).map(([o,t,g,a,p])=>`<button class="hl" data-do="ldrvelg" data-id="${o.id}">${ldrIko(o)}<div><b class="el">${o.n} ${a>0?'bought':'sold'} ${inTall(Math.abs(a)).replace(/\.0+$/,'')} ${esc(cnNavn(g))}</b><span class="m">${ldrKl(t)}</span></div><span>at ${ett(p)}</span></button>`).join('')||empty('The first trades come soon.'))+(alle>8?`<button class="lnk cnal" data-do="ldralle">${ldrAlle?'Show fewer':'Show more'}</button>`:'');
}
function ldrMndDel(D){
  const M=ldrMnder(D.L);return hdr('Winner of the month','')+(M.slice(0,6).map(x=>`<div class="hl">${ldrIko(x.v)}<div><b class="el">${fmt(from(x.m+'-01'),{month:'long',year:'numeric'})}</b><span class="m">${x.v.id==='du'?'You won':`${x.v.n} won, you came ${ldrNr(x.plass)}`}</span></div><b class="${fkl(x.s)}" data-tip="${x.v.id==='du'?'You':x.v.n} earned this in ${fmt(from(x.m+'-01'),{month:'long'})}">${Math.abs(x.s)<.5?'0':fmynt(x.s)}</b></div>`).join('')||empty('The first winner is ready when the month is over.'));
}
// Plassen til alle, dag for dag, i perioden som er valgt under. Regnes bare for dagene som tegnes, høyst 120.
const LDRLF={du:'var(--acc)',maya:'#d9694a',viktor:'#8a63e8',luna:'#1fa8a0',otto:'#e0609a',iris:'#f0982c',nova:'#2fae66',felix:'light-dark(#8b6f5a,#a98c76)',saga:'light-dark(#5d6470,#9aa1ad)'};
function ldrLop(D){
  const N=D.L[0].V.length;if(N<2)return'';
  const a=ldrV==='alt'?N-1:Math.min(N-1,-until(ldrStart(ldrV))),null_=1+a,f=k=>ldrV==='alt'?o=>ldrDa(o,k):o=>ldrDa(o,k)-ldrDa(o,null_),ut=Math.ceil((a+1)/120),I=[];for(let k=0;k<=a;k+=ut)I.unshift(k);if(I.length<2)I.unshift(0);
  const R=I.map(k=>ldrSort(D.L,f(k))),n=I.length,m=D.L.length-1,x=i=>i/(n-1)*100,pl=R.map(L=>new Map(L.map((o,i)=>[o.id,i]))),farge=o=>LDRLF[o.id]||o.f;
  const sti=o=>{let y=pl[0].get(o.id),d=`M0 ${y}`;for(let i=1;i<n;i++){const ny=pl[i].get(o.id),b=nf2(x(i)*10);if(ny===y)d+=`H${b}`;else{const c=nf2(x(i-.5)*10);d+=`C${c} ${y} ${c} ${ny} ${b} ${ny}`}y=ny}return d.replace(/(?:H[\d.]+)+(?=H)/g,'')};
  const X=[...new Set((($('main').clientWidth||900)<620?[0,.5,1]:[0,.25,.5,.75,1]).map(t=>Math.round(t*(n-1))))].filter(i=>I[i]||i===n-1);
  return`<section>${hdr('The race so far','')}<div class="ldk" style="--n:${m}">${R[0].map((_,i)=>`<div class="gl" style="top:${nf2(i/m*100)}%"><em>${i+1}</em></div>`).join('')}<svg viewBox="0 0 1000 ${m}" preserveAspectRatio="none" aria-hidden="true">${[...D.L].reverse().map(o=>`<path class="${o.id==='du'?'du':''}" style="stroke:${farge(o)}" d="${sti(o)}"/>`).join('')}</svg>${I.map((k,i)=>!k&&i<n-1?'':`<div class="col" ${cnFelt(i,n)} data-tip="${esc(near(k)+R[i].map((o,j)=>`\n${o.n}\t${ldrNr(j+1)}`).join(''))}"></div>`).join('')}${X.map(i=>`<s style="left:${nf2(x(i))}%">${near(I[i])}</s>`).join('')}${R[n-1].map((o,i)=>`<button data-do="ldrvelg" data-id="${o.id}" aria-label="${o.n}, ${ldrNr(i+1)}" style="top:${nf2(i/m*100)}%;--r:${farge(o)}">${ldrIko(o)}</button>`).join('')}</div></section>`;
}
function ldrSide(K,D){
  const R=ldrV==='alt'?D.R:ldrSort(D.L,ldrVekst(ldrV)),n=D.L[0].V.length-1;return`${ldrLop(D)}<div class="r ldr2"><section>${hdr('Leaderboard',`Since ${ldrV==='uke'?'Monday':ldrV==='mnd'?fmt(from(ldrStart('mnd')),dMnd):n?fmt(dayAt(n),dMnd):'today'}`,`<div class="ss" role="group" aria-label="Time">${Object.entries(LDRTID).map(([k,t])=>`<button data-do="ldrtid" data-id="${k}" aria-pressed="${k===ldrV}">${t}</button>`).join('')}</div>`)}<div class="ldrl">${R.map((o,i)=>ldrRad(o,i,D,ldrV)).join('')}</div></section><section>${ldrHandler(D)}<div class="ldrn2">${ldrMndDel(D)}</div></section></div>`;
}
// Avstanden til den foran, eller til nummer to når du leder.
function ldrKort(D){
  const i=D.plass-1,v=D.nå(D.R[i]),a=D.R[i?i-1:1],d=Math.round(Math.abs(D.nå(a)-v));
  return['trophy','or','Your place',ldrNr(D.plass),`<span class="d">of ${D.R.length}</span>`,!d?`Even with ${a.n}`:`${mtFl(d)} ${i?'behind':'ahead of'} ${a.n}`];
}
// Første gang huskes dagen, plassen og måneden uten å si noe. Siden sies det fra når du tar eller mister ledelsen, og når en måned er over.
function ldrSjekk(K,nå){
  const m=key(nå).slice(0,7);let lagre=false;if(!store.ldr){store.ldr={t:key(dayAt(ldrFra())),p:0,m};lagre=true}if(!(store.ldr.r>0&&store.ldr.r<=nå)){store.ldr.r=nå;lagre=true;K=kurser()}const D=ldrTavle(K),o=store.ldr,p=D.plass;
  if(o.m<m){const x=ldrMnder(D.L)[0];o.m=m;lagre=true;if(x&&handler().length)varsle('utfordring',{id:'ldrm'+x.m,T:x.v.id==='du'?`You won ${fmt(from(x.m+'-01'),{month:'long'})} in Game Market`:`${x.v.n} won ${fmt(from(x.m+'-01'),{month:'long'})} in Game Market`,s:x.v.id==='du'?`You earned ${mtFl(x.s)}`:`You came ${ldrNr(x.plass)} of ${D.R.length}`,k:['Show','ldrvis']})}
  if(p!==o.p){if(o.p&&(p===1||o.p===1)&&handler().length&&Math.abs(D.nå(D.R[0])-D.nå(D.R[1]))>=1)varsle('utfordring',{id:'ldr'+key(nå),T:p===1?'You lead Game Market':`${D.R[0].n} took the lead in Game Market`,s:p===1?`${D.R[1].n} is right behind you`:`You are ${ldrNr(p)} now`,k:['Show','ldrvis']});o.p=p;lagre=true}
  if(lagre)save();
}
function renskLdr(s){const o=s.ldr;if(o!==undefined&&!(o&&typeof o==='object'&&/^\d{4}-\d\d-\d\d$/.test(o.t)&&Number.isInteger(o.p)&&/^\d{4}-\d\d$/.test(o.m)))delete s.ldr}
const LDRDO={ldrtid:k=>{ldrV=k;draw()},ldralle:()=>{ldrAlle=!ldrAlle;draw()}},ldrVis=()=>{fane='market';mvis='l';ldrApen='';if(page==='challenges')draw();else location.hash='challenges'};
