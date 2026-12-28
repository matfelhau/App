/* Game Market: programmene, og indeksene. En indeks er en gruppe spill eller programmer med én pris. Settes inn etter fond.js av build.py. */
// store.indeks=[{id, t: startet, M: [[navn, fra, til]], n: eget navn, hv: etter timer, eg: {navn: om du har tatt det med eller ut}, b: borte}].
// De ferdige heter som i INDF og fylles av seg selv. Et medlem teller fra dagen etter fra, til og med til. Tom fra er fra første dag med pris. Slik hopper aldri prisen når noe legges til.
// I handlene og prisene heter indeksen «ind:id». Den handles i coins, så andelene er ikke hele.
const INDF={alle:['All games','light-dark(#3f7df6,#7ba6ff)','Every game you play is added by itself'],gacha:['Gacha','light-dark(#c23a7e,#f07fb4)','New gacha games you play are added by themselves'],action:['Action','light-dark(#d9742a,#f0a066)','New action games you play are added by themselves'],survival:['Survival','light-dark(#3f8f3a,#79c873)','New survival games you play are added by themselves'],ent:['Entertainment','light-dark(#c8322b,#f0807a)','New programs and websites with video are added by themselves'],ki:['AI','light-dark(#7a4fd0,#b195f2)','New AI programs you use are added by themselves']};
const INFARGE=['light-dark(#1b8a8f,#58c4c9)','light-dark(#8a6a1c,#d3b25e)','light-dark(#b0446a,#e88eaa)','light-dark(#44618f,#8fadda)','light-dark(#6a7a1f,#b4c766)'];
// Spill Steam ikke har, og noen kjente, så gruppene er riktige før Steam har svart. Hele navnet må stemme.
const INLISTE={genshinimpact:'ga',honkaistarrail:'g',zenlesszonezero:'ga',wutheringwaves:'ga',honkaiimpact3rd:'ga',arknightsendfield:'ga',nevernesstoeverness:'ga',minecraft:'s',minecraftlauncher:'s',valorant:'a',fortnite:'a',valheim:'s',rust:'sa',eldenring:'a',hades:'a',hadesii:'a'};
const inKort=n=>likt(n).replace(/[^\p{L}\p{N}]/gu,'');
let inValgt='',inRed=null,inTid='m',inMynt=50,inDemo=null; // inRed={id, n, hv, V: Set med navn, q: søket}
const inEr=g=>typeof g==='string'&&g.startsWith('ind:'),omsettes=g=>fnEr(g)||inEr(g)||catOf(g)!==HIDE;
const inAlle=()=>demo||!loaded?inDemo||[]:Array.isArray(store.indeks)?store.indeks:[],inFinn=g=>inAlle().find(r=>'ind:'+r.id===g),inNavn=r=>r?INDF[r.id]?.[0]||r.n||'Index':'Index';
const inFarge=r=>INDF[r?.id]?.[1]||INFARGE[Math.max(0,inAlle().filter(x=>!INDF[x.id]).indexOf(r))%INFARGE.length],inUkjent=r=>!has(INDF,r.id);
/* ---------- Hvem som er med ---------- */
const inSteam=n=>{const x=finnSpill(n);return x?.k?.find(e=>e.b==='Steam')?.id||''};
// Hvilke ferdige indekser et navn hører til i. Steam teller når merket er minst en tredel av det sterkeste på spillet.
function inTyper(n){
  const c=catOf(n),T=new Set;if(c==='Video')T.add('ent');if(c==='AI')T.add('ki');if(c!=='Spill')return T;T.add('alle');
  const l=INLISTE[inKort(vis(n))]||INLISTE[inKort(n)];if(l){if(l.includes('g'))T.add('gacha');if(l.includes('a'))T.add('action');if(l.includes('s'))T.add('survival');return T}if(erGacha(n))T.add('gacha');
  const s=store.steamtype?.[inSteam(n)];if(s){if(s[0]>=33)T.add('action');if(s[1]>=33)T.add('survival')}return T;
}
const inMed=r=>r.M.filter(m=>!m[2]).map(m=>m[0]);
// De ferdige holdes oppdatert. Er en indeks aldri handlet, regnes nye medlemmer inn fra første dag, ellers fra i dag.
function inSynk(K,L,i=key(Date.now())){
  const N=[...K.keys()].filter(g=>!fnEr(g)&&!inEr(g)&&catOf(g)!==HIDE&&ntSpilt(K)(g)),T=new Map(N.map(g=>[g,inTyper(g)]));let ny=false;
  for(const id in INDF){
    let r=L.find(x=>x.id===id);if(!r){L.push(r={id,t:Date.now(),M:[]});ny=true}const handlet=handler().some(h=>h[1]==='ind:'+id),vil=new Set(N.filter(g=>r.eg&&has(r.eg,g)?r.eg[g]:T.get(g).has(id)));
    for(const m of r.M)if(!m[2]&&!vil.has(m[0])){if(handlet)m[2]=i;else m[2]='-';ny=true}if(!handlet)r.M=r.M.filter(m=>m[2]!=='-');const nå=new Set(inMed(r));for(const g of vil)if(!nå.has(g)){r.M.push([g,handlet?i:'','']);ny=true}
  }
  for(const r of L)if(inUkjent(r))for(const m of r.M)if(!m[2]&&K.has(m[0])&&catOf(m[0])===HIDE){m[2]=i;ny=true}
  return ny;
}
/* ---------- Prisen ---------- */
// Hver dag flytter indeksen seg like mye som medlemmene i snitt. Teller den etter timer, veier de siste fire ukene.
function inPriser(K,r,n){
  const g=fnGamle(K,'ind:'+r.id,JSON.stringify([r.M,r.hv]),()=>inGamle(K,r,n)),i=n-1;if(!g.M.length||i<=g.start)return[[...g.V],g.start];
  let s=0,v=0;g.M.forEach((m,j)=>{if(m.f>=i||i>m.t)return;const w=g.W?g.W[j]:1,P=K.get(m.g);s+=w*P[i]/P[i-1];v+=w});return[[...g.V.slice(0,i),g.V[i-1]*(v?s/v:1)],g.start];
}
// Alle dagene før i dag, og det hvert medlem veier i dag.
function inGamle(K,r,n){
  const N=Array.from({length:n},(_,i)=>key(dayAt(n-1-i))),M=r.M.map(([g,fra,til])=>{const P=K.get(g);if(!P)return null;const f=Math.max(K.fra?.get(g)??0,fra?N.findIndex(k=>k>=fra)<0?n:N.findIndex(k=>k>=fra):0);return{g,P,f,t:til?N.findLastIndex(k=>k<=til):n}}).filter(Boolean),V=Array(n).fill(100);if(!M.length)return{V,M,start:n};
  const start=Math.min(...M.map(m=>m.f)),W=r.hv?M.map(m=>{let s=0;return N.map((k,i)=>{s+=store.days[k]?.a?.[m.g]||0;if(i>=28)s-=store.days[N[i-28]]?.a?.[m.g]||0;return s})}):null;
  for(let i=start+1;i<n-1;i++){let s=0,v=0;M.forEach((m,j)=>{if(m.f>=i||i>m.t)return;const w=W?W[j][i-1]+1:1;s+=w*m.P[i]/m.P[i-1];v+=w});V[i]=V[i-1]*(v?s/v:1)}
  return{V,start,M:M.map(m=>({g:m.g,f:m.f,t:m.t})),W:W&&n>1?W.map(w=>w[n-2]+1):null};
}
function inKurser(K,n){
  if(demo||!loaded)inSynk(K,inDemo||=[]);
  if(!demo&&loaded&&!Array.isArray(store.indeks)){store.indeks=[];inSynk(K,store.indeks);dirty=true}for(const r of inAlle()){const[V,s]=inPriser(K,r,n);K.set('ind:'+r.id,V);K.fra?.set('ind:'+r.id,Math.min(s,n-1))}return K;
}
let inSist=0;
function indeksSjekk(nå=Date.now()){if(demo||!loaded||nå-inSist<6e4&&nå>=inSist)return;inSist=nå;const L=Array.isArray(store.indeks)?store.indeks:[];if(inSynk(kurser(),L)){store.indeks=L;dirty=true}inHent()}
// Merkene på Steam, én gang per spill og aldri mens et spill er foran. Bare nummeret til spillet sendes, til Valve.
let inHenter=false,inVent=0;
async function inHent(nå=Date.now()){
  if(inHenter||!own||demo||!loaded||playing()||nå<inVent||!desk?.fs)return;const A=[...new Set(Object.keys(store.apps).filter(n=>catOf(n)==='Spill').map(inSteam).filter(i=>/^\d+$/.test(i)&&!has(store.steamtype||{},i)))].slice(0,50);if(!A.length){inVent=nå+36e5;return}
  inHenter=true;const for_=store;try{const r=JSON.parse(await desk.fs.readFile('steamtype:'+A.join(),'utf8'));if(store===for_&&r&&typeof r==='object'){const T={...store.steamtype};for(const i of A){const v=r[i];T[i]=Array.isArray(v)&&v.every(Number.isFinite)?[v[0]||0,v[1]||0]:[0,0]}store.steamtype=T;dirty=true;inSist=0}inVent=nå+6e4}catch{inVent=nå+36e5}finally{inHenter=false}
}
function renskIndeks(s){
  const obj=o=>o&&typeof o==='object'&&!Array.isArray(o),dag=d=>d===''||typeof d==='string'&&/^\d{4}-\d\d-\d\d$/.test(d),S=new Set;
  if(s.steamtype!==undefined){if(!obj(s.steamtype))delete s.steamtype;else for(const k in s.steamtype)if(!Array.isArray(s.steamtype[k])||s.steamtype[k].length!==2||!s.steamtype[k].every(Number.isFinite))delete s.steamtype[k]}
  if(s.indeks===undefined)return;if(!Array.isArray(s.indeks)){delete s.indeks;return}
  s.indeks=s.indeks.filter(r=>obj(r)&&typeof r.id==='string'&&r.id&&!S.has(r.id)&&S.add(r.id)&&Array.isArray(r.M)).map(r=>({id:r.id,t:Number.isFinite(r.t)?r.t:0,M:r.M.filter(m=>Array.isArray(m)&&typeof m[0]==='string'&&m[0]&&dag(m[1])&&dag(m[2])).map(m=>[m[0],m[1],m[2]]),...(typeof r.n==='string'&&r.n.trim()?{n:r.n.trim().slice(0,30)}:{}),...(r.hv===true?{hv:true}:{}),...(obj(r.eg)?{eg:Object.fromEntries(Object.entries(r.eg).filter(([,v])=>typeof v==='boolean'))}:{}),...(r.b===true?{b:true}:{})}));
}
function inBytt(s,g,n){for(const r of Array.isArray(s.indeks)?s.indeks:[]){if(r?.eg&&has(r.eg,g)){r.eg[n]=r.eg[g];delete r.eg[g]}if(!Array.isArray(r?.M))continue;const har=r.M.some(m=>m[0]===n&&!m[2]);r.M=r.M.filter(m=>!(m[0]===g&&!m[2]&&har));for(const m of r.M)if(m[0]===g)m[0]=n}}
// Slettes timene, går navnet ut. En egen indeks uten noe i er borte, med handlene.
function inSlett(s,S){if(!Array.isArray(s.indeks))return;for(const r of s.indeks){r.M=r.M.filter(m=>!S.has(m[0]));if(r.eg)for(const g of S)delete r.eg[g]}const B=s.indeks.filter(r=>!r.M.length&&!has(INDF,r.id)).map(r=>'ind:'+r.id);s.indeks=s.indeks.filter(r=>!B.includes('ind:'+r.id));if(B.length&&Array.isArray(s.market))s.market=s.market.filter(h=>!B.includes(h[1]))}
/* ---------- Siden ---------- */
const INTID={u:['1 week',7],m:['1 month',30],a:['All',0]},inPerioder=()=>`<div class="ss" role="group" aria-label="Time">${Object.entries(INTID).map(([k,[t]])=>`<button data-do="intid" data-id="${k}" aria-pressed="${k===inTid}">${t}</button>`).join('')}</div>`;
const inHva=r=>{const N=inMed(r),s=N.filter(g=>catOf(g)==='Spill').length;return s===N.length?fl(s,'game'):!s?fl(N.length,'program'):`${fl(s,'game')} and ${fl(N.length-s,'program')}`},inTall=v=>nf(v,v<10?2:1);
const inVist=K=>inAlle().filter(r=>!r.b&&K.has('ind:'+r.id)&&inMed(r).filter(g=>K.has(g)).length>(inUkjent(r)?0:1)),inDager=K=>Math.max(2,Math.min([...K.values()][0]?.length||2,INTID[inTid][1]?INTID[inTid][1]+1:1e9));
const inEndring=(K,g,d)=>{const P=K.get(g),i=Math.max(P.length-1-d,Math.min(K.fra?.get(g)??0,P.length-1));return P[i]?naa(K,g)/P[i]-1:0},inPst=v=>`<span class="${v>=5e-4?'opp':v<=-5e-4?'ned':'m'}">${v>=5e-4?'+':v<=-5e-4?'−':''}${Math.abs(v*100).toFixed(1)}%</span>`;
// Alle gruppene i samme graf, som endring siden den første dagen.
function inGraf(K,L){
  const n=inDager(K),R=L.map(r=>{const P=K.get('ind:'+r.id),f=K.fra.get('ind:'+r.id)-(P.length-n),S=P.slice(-n),b=S[Math.max(0,Math.min(n-1,f))];S[n-1]=naa(K,'ind:'+r.id);return{r,c:inFarge(r),V:S.map((v,i)=>i<f?null:(v/b-1)*100)}}).sort((a,b)=>b.V.at(-1)-a.V.at(-1)),E=R.flatMap(o=>o.V).filter(v=>v!==null),[st,A,Y]=bsSkala(Math.min(0,...E),Math.max(1,...E)),x=i=>i/(n-1)*100,y=v=>100-(v-A)/(Y-A)*100,p=v=>`${v>.05?'+':v<-.05?'−':''}${nf(Math.abs(v),Math.abs(v)<10?1:0)}%`,ut=Math.max(1,Math.ceil(n/120));
  const T=R.map(o=>({o,t:y(o.V.at(-1))}));for(let i=1;i<T.length;i++)if(T[i].t-T[i-1].t<8)T[i].t=T[i-1].t+8;const over=T.length?T.at(-1).t-100:0;if(over>0)for(let i=T.length-1;i>=0;i--)T[i].t=Math.min(T[i].t,100-(T.length-1-i)*8);
  return`<div class="ing"><div class="bsg to inb">${Array.from({length:Math.round((Y-A)/st)+1},(_,i)=>`<div class="gl ${Math.abs(A+i*st)<1e-9?'null':''}" style="bottom:${nf2(i*st/(Y-A)*100)}%"><em>${p(A+i*st)}</em></div>`).join('')}<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${R.map(o=>`<path class="c" style="stroke:${o.c}" d="${o.V.map((v,i)=>v===null||(n-1-i)%ut?'':`${o.V.slice(0,i).some((q,j)=>q!==null&&!((n-1-j)%ut))?'L':'M'}${nf2(x(i))} ${nf2(y(v))}`).join('')}"/>`).join('')}</svg>${Array.from({length:n},(_,i)=>(n-1-i)%ut?'':`<div class="col" role="img" tabindex="${n>60?-1:0}" style="left:${nf2(x(i))}%;width:${nf2(100/(n-1)*ut)}%" data-tip="${esc(near(n-1-i)+R.map(o=>o.V[i]===null?'':`\n${inNavn(o.r)}\t${p(o.V[i])}`).join(''))}"></div>${(n-1-i)%Math.max(1,Math.ceil(n/(($('main').clientWidth||900)<620?4:6)))?'':`<s style="left:${nf2(x(i))}%">${n-1-i?fmt(dayAt(n-1-i),SH):'Today'}</s>`}`).join('')}</div><div class="inl">${T.map(({o,t})=>`<button data-do="invelg" data-id="${esc(o.r.id)}" style="top:${nf2(t)}%"><i style="background:${o.c}"></i><span class="el">${esc(inNavn(o.r))}</span><b class="${o.V.at(-1)>=.05?'opp':o.V.at(-1)<=-.05?'ned':'m'}">${p(o.V.at(-1))}</b></button>`).join('')}</div></div>`;
}
const inStrek=(K,g,n,c)=>{const S=K.get(g).slice(-Math.min(n,60));S[S.length-1]=naa(K,g);if(S.length<2)S.unshift(S[0]);const lo=Math.min(...S),h=Math.max(...S)-lo||1,d=S.map((v,i)=>`${i?'L':'M'}${nf2(i/(S.length-1)*100)} ${nf2(92-(v-lo)/h*84)}`).join('');return`<svg class="ins" style="--c:${c}" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path class="f" d="${d}V100H0Z"/><path d="${d}"/></svg>`};
function inKortet(K,r){
  const g='ind:'+r.id,N=inMed(r).filter(x=>K.has(x)).sort((a,b)=>naa(K,b)-naa(K,a)),e=eier(g);
  return`<button class="ink" data-do="invelg" data-id="${esc(r.id)}"><span class="inh"><i style="background:${inFarge(r)}"></i><b class="el">${esc(inNavn(r))}</b><span class="m">${inHva(r)}</span></span><span class="inp"><b>${ett(naa(K,g))}</b>${inPst(inEndring(K,g,1))}<span class="m">today</span></span>${inStrek(K,g,inDager(K),inFarge(r))}<span class="ini">${N.slice(0,6).map(x=>ico(x)).join('')}${N.length>6?`<span class="m">+${N.length-6}</span>`:''}${e?`<em>You own ${inTall(e)}</em>`:''}</span></button>`;
}
function inSide(K){
  if(inRed)return inSkjema(K);const L=inVist(K),r=L.find(x=>x.id===inValgt);if(r)return inEn(K,r);
  if(!L.length)return`<section>${hdr('Indexes','')}${tomSide('layers','No groups yet','A group needs two games or programs of the same kind.','<button class="bt bk" data-do="inny">New index</button>')}</section>`;
  const n=inDager(K)-1;return`<section>${hdr('How the groups are doing',`Change over the last ${fl(n,'day')}. `,inPerioder())}${inGraf(K,L)}</section><section class="inkk">${L.map(r=>inKortet(K,r)).join('')}</section><section class="inm">${hdr('Make your own','',`<button class="bt" data-do="inny">${ic('plus')}New index</button>`)}</section>`;
}
function inEn(K,r){
  const g='ind:'+r.id,p=naa(K,g),n=inDager(K),P=K.get(g).slice(-n),har=eier(g),U=ubrukt(),N=inMed(r).filter(x=>K.has(x)),L=N.map(x=>({x,p:naa(K,x),d:inEndring(K,x,1),m:inEndring(K,x,30),t:add(Array.from({length:-until(mandag(Date.now()))+1},(_,i)=>store.days[key(dayAt(i))]?.a?.[x]||0)),e:eier(x)})).sort((a,b)=>b.p-a.p),best=[...L].sort((a,b)=>b.m-a.m)[0],rad=(a,b)=>`<div class="tr"><span>${a}</span><b>${b}</b></div>`;P[P.length-1]=p;const m=Math.max(1,inMynt),dyr=m>U+1e-6,tom=m>har*p+.05&&m>=har*p*1.0001;
  return`<div class="r cnr2"><section><div class="t inet"><div class="bsh"><button class="bt ikon" data-do="invelg" data-id="" aria-label="All indexes" title="All indexes">${ic('arrow-left')}</button><span class="ini">${L.slice(0,3).map(o=>ico(o.x)).join('')}</span><div><h2 class="el">${esc(inNavn(r))}${inUkjent(r)?'':' index'}</h2><p class="m">${inHva(r)}${r.hv?', by hours':''}</p></div><b class="pris">${ett(p)}</b><span class="bsdd">${inPst(inEndring(K,g,1))}</span></div><div class="ctl">${inPerioder()}</div></div>${cnLinjer([[esc(inNavn(r)),inFarge(r),P]],1)}</section>
  <section>${hdr('Trade','')}<div class="stk"><button data-do="inmynt" data-id="-10" aria-label="Fewer coins" ${m<=10?sperret('Fewer coins','Ten coins is the least you can trade'):''}>−</button><b role="status">${fl(Math.round(m),'coin')}</b><button data-do="inmynt" data-id="10" aria-label="More coins">+</button></div><div class="kjdel vk" role="group" aria-label="Part of your coins">${[[.25,'25%'],[.5,'50%'],[1,'Max']].map(([d,t])=>`<button class="bt" data-do="indel" data-id="${d}" ${U*d>=1?'':'disabled'}>${t}</button>`).join('')}</div>${rad('You get',`${inTall(m/p)} shares`)}${rad('You own',har?`${inTall(har)} shares, worth ${ett(har*p)}`:'None')}${rad('Left after',dyr?'<span class="ned">Not enough coins</span>':`${ett(U-m)} coins`)}<div class="kjs"><button class="bt kjop" data-do="inkjop" ${dyr?sperret('Buy','You don’t have that many coins'):''}>Buy</button><button class="bt selg" data-do="inselg" ${!har?sperret('Sell','You don’t own any of this index yet'):''}>${har&&tom?'Sell all':'Sell'}</button></div>${best&&L.length>1&&best.m>5e-4?`<div class="now">${ic('trending-up')}<div><b>${esc(vis(best.x))} does best</b><span class="m">+${(best.m*100).toFixed(1)}% in 30 days</span></div></div>`:''}</section></div>
  <section class="tb">${hdr('What is in it',inUkjent(r)?'You picked these':INDF[r.id][2],`<div class="ctl">${inUkjent(r)?`<button class="bt" data-do="inslett">Close the index</button>`:''}<button class="bt" data-do="inendre">${ic('sliders')}Edit index</button></div>`)}<div class="scroll"><table class="bsta"><thead><tr><th>Name</th><th>Price</th><th>Today</th><th>30 days</th><th>This week</th><th>You own</th></tr></thead><tbody>${L.map(o=>`<tr><td><button class="vg1" data-do="maksje" data-id="${esc(o.x)}">${name(o.x)}</button></td><td>${ett(o.p)}</td><td>${inPst(o.d)}</td><td>${inPst(o.m)}</td><td>${o.t>=1?dur(o.t):'<span class="m">–</span>'}</td><td>${o.e?nf(o.e):'<span class="m">None</span>'}</td></tr>`).join('')}</tbody></table></div></section>`;
}
/* ---------- Lag eller endre ---------- */
const inValg=(K,spill)=>[...K.keys()].filter(g=>!fnEr(g)&&!inEr(g)&&catOf(g)!==HIDE&&(catOf(g)==='Spill')===spill).sort((a,b)=>naa(K,b)-naa(K,a));
function inHoyre(K){
  const N=[...inRed.V].filter(g=>K.has(g));if(N.length<2)return`<p class="m">How it would have gone</p><p>${N.length?'Add one more.':'Pick at least two.'}</p>`;
  const n=K.get(N[0]).length,[V]=inPriser(K,{M:N.map(g=>[g,'','']),hv:inRed.hv},n),d=Math.min(30,n-1),b=V[n-1-d],nå=100*V[n-1]/b;
  const lo=Math.min(...V.slice(-d-1)),h=Math.max(...V.slice(-d-1))-lo||1,s=V.slice(-d-1).map((v,i)=>`${i?'L':'M'}${nf2(i/d*100)} ${nf2(92-(v-lo)/h*84)}`).join('');
  return`<p class="m">How it would have gone</p><b class="pris">${ett(nå)}</b><p>${inPst(nå/100-1)} <span class="m">in ${fl(d,'day')}</span></p><svg class="ins" style="--c:var(--acc)" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path class="f" d="${s}V100H0Z"/><path d="${s}"/></svg><span class="ini">${N.slice(0,7).map(g=>ico(g)).join('')}${N.length>7?`<span class="m">+${N.length-7}</span>`:''}</span>`;
}
const inRader=(K,spill)=>{const q=likt(inRed.q),L=inValg(K,spill).filter(g=>!q||likt(vis(g)).includes(q));return L.map(g=>`<label class="inr">${ico(g)}<span class="el">${esc(vis(g))}</span><input type="checkbox" data-inm="${esc(g)}" ${inRed.V.has(g)?'checked':''}></label>`).join('')||`<p class="m">${q?'No match.':spill?'No games yet.':'No programs yet.'}</p>`};
function inSkjema(K){
  const r=inRed.id&&inAlle().find(x=>x.id===inRed.id),fast=r&&!inUkjent(r);
  return`<section>${hdr(r?`Edit ${esc(inNavn(r))}`:'New index',r?'The price goes on from where it is. Changes count from tomorrow':'Pick what goes in it. You can change it later')}<form id="inf" class="inf"><div>${fast?'':`<label class="fnn"><span class="m">Name</span><input class="in" id="innavn" maxlength="30" autocomplete="off" placeholder="Evening" value="${esc(inRed.n)}"></label>`}<input class="in insok" id="insok" type="text" autocomplete="off" spellcheck="false" aria-label="Search games and programs" placeholder="Search games and programs" value="${esc(inRed.q)}"><div class="int"><div><h3>Games</h3><div id="ing1">${inRader(K,true)}</div></div><div><h3>Programs and websites</h3><div id="ing2">${inRader(K,false)}</div></div></div></div><aside><div id="inh">${inHoyre(K)}</div>${fast?'':`<p class="m">How much each one counts</p><div class="ss" role="group" aria-label="How much each one counts"><button type="button" data-do="invekt" data-id="" aria-pressed="${!inRed.hv}">The same</button><button type="button" data-do="invekt" data-id="t" aria-pressed="${!!inRed.hv}">By hours</button></div>`}</aside><div class="cns"><span class="m" id="inant">${inRed.V.size} chosen</span><span class="ctl"><button type="button" class="bt" data-do="inavbryt">Cancel</button><button class="bt bk" id="inok" ${inRed.V.size<2?'disabled':''}>${r?'Save':'Make index'}</button></span></div></form></section>`;
}
document.addEventListener('input',e=>{
  if(!inRed)return;if(e.target.id==='innavn'){inRed.n=e.target.value;return}if(e.target.id==='insok'){inRed.q=e.target.value;const K=kurser();$('ing1').innerHTML=inRader(K,true);$('ing2').innerHTML=inRader(K,false);return}
  const g=e.target.dataset?.inm;if(g===undefined)return;e.target.checked?inRed.V.add(g):inRed.V.delete(g);$('inant').textContent=`${inRed.V.size} chosen`;$('inok').disabled=inRed.V.size<2;$('inh').innerHTML=inHoyre(kurser());
});
document.addEventListener('submit',e=>{
  if(e.target.id!=='inf')return;e.preventDefault();if(!inRed||inRed.V.size<2||venterPåFil())return;const nå=Date.now(),i=key(nå),r=inRed.id&&inAlle().find(x=>x.id===inRed.id),n=inRed.n.trim().slice(0,30);
  if(r){const fast=!inUkjent(r),før=new Set(inMed(r)),handlet=handler().some(h=>h[1]==='ind:'+r.id);for(const m of r.M)if(!m[2]&&!inRed.V.has(m[0])){m[2]=handlet?i:'-';if(fast)(r.eg||={})[m[0]]=false}r.M=r.M.filter(m=>m[2]!=='-');for(const g of inRed.V)if(!før.has(g)){r.M.push([g,handlet?i:'','']);if(fast)(r.eg||={})[g]=true}if(!fast){if(n)r.n=n;if(inRed.hv)r.hv=true;else delete r.hv}}
  else{const id='e'+nå.toString(36),ny={id,t:nå,n:n||`Index ${inAlle().filter(inUkjent).length+1}`,M:[...inRed.V].map(g=>[g,'','']),...(inRed.hv?{hv:true}:{})};(demo||!loaded?inDemo||=[]:store.indeks||=[]).push(ny);inValgt=id}
  const ny=!r;inRed=null;if(loaded)save();draw();$('main').scrollTo(0,0);say(ny?`${inNavn(inAlle().at(-1))} is on the market.`:`${inNavn(r)} is saved.`);
});
addEventListener('hashchange',()=>{inRed=null});
const inHandle=(g,coins)=>{const p=naa(kurser(),g),har=eier(g),alt=coins<0&&-coins>=har*p-.05,n=alt?-har:Math.floor(coins/p*1e6)/1e6;return n&&handle(g,n)?n:0};
const IXDO={invelg:id=>{inValgt=id;inRed=null;inMynt=Math.max(10,Math.min(50,Math.floor(ubrukt())));mvis='x';draw();$('main').scrollTo(0,0)},intid:k=>{inTid=k;draw()},inmynt:d=>{inMynt=Math.max(10,Math.round(inMynt/10)*10+ +d);draw()},indel:d=>{inMynt=Math.max(1,Math.floor(ubrukt()*d));draw()},
  inkjop:()=>{const r=inAlle().find(x=>x.id===inValgt),n=r&&inHandle('ind:'+r.id,Math.max(1,inMynt));say(n?`Bought ${inTall(n)} shares of ${inNavn(r)} for ${ett(n*store.market.at(-1)[3])} coins.`:'You don’t have enough coins for that.');draw()},
  inselg:()=>{const r=inAlle().find(x=>x.id===inValgt),n=r&&inHandle('ind:'+r.id,-Math.max(1,inMynt));say(n?`Sold ${inTall(-n)} shares of ${inNavn(r)} for ${ett(-n*store.market.at(-1)[3])} coins.`:'You don’t own any of this index.');draw()},
  inny:()=>{inRed={id:'',n:'',hv:false,V:new Set,q:''};mvis='x';draw();$('main').scrollTo(0,0);$('innavn')?.focus()},inendre:()=>{const r=inAlle().find(x=>x.id===inValgt);if(!r)return;inRed={id:r.id,n:r.n||'',hv:!!r.hv,V:new Set(inMed(r)),q:''};draw();$('main').scrollTo(0,0)},inavbryt:()=>{inRed=null;draw()},invekt:k=>{inRed.hv=k==='t';draw()},
  inslett:()=>{const r=inAlle().find(x=>x.id===inValgt);if(!r||!inUkjent(r))return;const M=[...handler()],g='ind:'+r.id,n=eier(g),p=naa(kurser(),g);if(n)handle(g,-n);r.b=true;inValgt='';undone=()=>{delete r.b;store.market=M};if(loaded)save();draw();say(n?`${inNavn(r)} is closed. Your shares sold for ${ett(n*p)} coins.`:`${inNavn(r)} is closed.`,true)}};
