/* Musikken mens Claude Code jobber, på fanen AI. Regnes ut av avspillingene i lytt.js og øktene i Claude Code. Settes inn foran start.js av build.py. */
const MAVIS=5;let maMot=false,maAlle=false;
// Sorterte, adskilte tidsrom. Finn første mulige treff, også når sangene kommer i en annen rekkefølge.
const maKutt=(x,U,treff)=>{let i=0,j=U.length,m=0;while(i<j){const h=(i+j)>>1;if(U[h][1]<=x.s)i=h+1;else j=h}
  for(;i<U.length&&U[i][0]<x.e;i++){const[a,b,n]=U[i],s=Math.max(a,x.s),e=Math.min(b,x.e);if(e>s){m+=e-s;treff?.(s,e,n)}}return m};
function maAktive(S){
  const L=[];for(const x of S){if(x.m<1||x.n&&catOf(x.n)!=='Spill')continue;let a=x.s;
    for(const[p,q]of[...(x.b||[])].sort((u,v)=>u[0]-v[0])){if(p>a)L.push([a/1000,Math.min(p,x.e)/1000,x.n]);a=Math.max(a,q);if(a>=x.e)break}
    if(a<x.e)L.push([a/1000,x.e/1000,x.n])}
  const U=[];let til=-Infinity;for(const[a,b,n]of L.sort((x,y)=>x[0]-y[0]))if(b>til){U.push([Math.max(a,til),b,n]);til=b}return U;
}
// En sang hører til dagen den startet. Ta også med arbeid neste dag hvis den går over midnatt.
function maKoding(k,M){
  const start=+from(k),d=new Date(start);d.setDate(d.getDate()+1);const L=new Map;
  for(const n of M.some(x=>x.e>d/1000)?[k,key(d)]:[k]){
    const dag=store.days[n],t=+from(n)/1000;for(const[id,R]of Object.entries(dag?.akt||{})){
      const ak=dag.ak?.[id];if(!ak||!Array.isArray(R))continue;const o=L.get(id)||{ak,T:[]};L.set(id,o);
      for(let i=0;i+1<R.length;i+=2)o.T.push(Math.max(t,t+R[i]-60),Math.min(n===k?+d/1000:Infinity,t+R[i+1]+60))}}
  return L;
}
const maBiter=T=>{const U=[],R=loggSlaaI(T,1);for(let i=0;i<R.length;i+=2)U.push([R[i],R[i+1]]);return U};
function maLedig(x,U,X){let m=0;maKutt(x,U,(s,e)=>{m+=e-s-maKutt({s,e},X)});return Math.max(0,m)}
// Øktene med sangene sine, og sekunder per artist og sang. Jobber to økter samtidig, teller tiden én gang.
// På AI teller også arbeid under spill. Korte treff gir tid, men ikke egne sangrader.
function maRegn(a,b){
  const S=store.lytt||[],O=new Map,A=new Map,T=new Map;let sek=0;
  for(let k=a;k>=b;k--){const n=key(dayAt(k)),M=lyDag(n);if(!M.length)continue;const alt=[];
    for(const[id,{ak,T}]of maKoding(n,M)){alt.push(...T);const U=maBiter(T),V=M.map(x=>({...x,m:maKutt(x,U)})).filter(x=>x.m>=20);if(!V.length)continue;const o=O.get(id)||{id,a:ak[0],w:ak[1],s:ak[2],L:[]};o.s=Math.min(o.s,ak[2]);o.L.push(...V);O.set(id,o)}
    const U=maBiter(alt);for(const x of M){const m=maKutt(x,U);if(!m)continue;sek+=m;const[t,r]=S[x.i];A.set(r,(A.get(r)||0)+m);if(m<20)continue;const q=T.get(x.i)||{i:x.i,t,a:r,n:0};q.n++;T.set(x.i,q)}}
  return{O:[...O.values()].sort((x,y)=>y.L.at(-1).s-x.L.at(-1).s),A,T:[...T.values()],sek};
}
// Musikken mens et spill var i gang i perioden, og hvilke sanger det var. Pausene i økta er ikke med.
function maSpill(a,b,X=maAktive(store.sess)){
  const S=store.lytt||[],A=new Map,I=new Set;let sek=0;
  for(let k=a;X.length&&k>=b;k--)for(const x of lyDag(key(dayAt(k)))){const m=maKutt(x,X);if(!m)continue;if(m>=20)I.add(x.i);sek+=m;A.set(S[x.i][1],(A.get(S[x.i][1])||0)+m)}return{A,I,sek};
}
/* ---------- På fanen AI ---------- */
let maHusk=null;
function maFelt(a,b){
  const hode=(u,x='')=>hdr('Music while Claude works',u,x);
  if(!lyPaa())return'';if(!store.lytt?.length)return own?`<section class="maf">${hode('The songs show up here when you play music while Claude Code is working')}</section>`:'';
  const H=msGrunnlag(maHusk);
  if(H.a!==a||H.bak!==b||!H.R){H.a=a;H.bak=b;H.R=maRegn(a,b);H.G=maSpill(a,b);maHusk=H}
  const {R,G}=H,S=store.lytt;if(!R.sek)return`<section class="maf">${hode('No songs while Claude worked in this period')}</section>`;
  const beg=R.T.filter(q=>G.I.has(q.i)).length,topp=rank(R.A).filter(x=>x[0])[0],mest=R.T.sort((x,y)=>y.n-x.n)[0];
  const velg=`<div class="ss" role="group" aria-label="Show">${[['','By session'],['1','Against gaming']].map(([k,n])=>`<button data-do="mavis" data-id="${k}" aria-pressed="${maMot===!!k}">${n}</button>`).join('')}</div>`;
  const under=[dur(R.sek/60),topp&&`mostly ${artLenke(topp[0])}`,mest?.n>2&&`${esc(mest.t)} played ${mest.n} times`,beg&&`${beg} of ${fl(R.T.length,'song')} also in your games`].filter(Boolean).join(', ');
  return`<section class="maf">${hode(under,velg)}${maMot?maDuell(R,G):R.O.length?maOkter(R.O,S):''}</section>`;
}
function maOkter(O,S){
  const V=maAlle?O:O.slice(0,MAVIS),M=Math.max(...V.map(o=>add(o.L.map(x=>x.m)))),når=t=>{const k=-until(key(t));return`${k>1&&k<7?fmt(dayAt(k),{weekday:'long'}):near(k)}, ${klok(t)}`};
  return`<ol class="mao">${V.map(o=>`<li><div><b class="el">${aiNavn(o.w)}</b><span class="m el">${når(o.s)}</span></div><div${o.L.length>40?` style="gap:${o.L.length>90?0:1}px"`:''}>${o.L.map(x=>{const[t,a]=S[x.i];return`<span class="el" tabindex="0" style="width:${(x.m/M*100).toFixed(2)}%" data-tip="${esc(`${t}\n${a||'Unknown artist'}\n${klok(x.s*1e3)}`)}">${esc(t)}</span>`}).join('')}</div><span>${fl(o.L.length,'song')}</span></li>`).join('')}</ol>${O.length>MAVIS?`<button class="bt" data-do="maalle">${maAlle?'Show less':`Show ${O.length-MAVIS} more`}</button>`:''}`;
}
// Andelen hver artist har av musikken, mens Claude jobber og mens du spiller.
function maDuell(R,G){
  if(!G.sek)return empty('No music while you played in this period.');
  const N=[...new Set([...rank(R.A).slice(0,5),...rank(G.A).slice(0,5)].map(x=>x[0]))],p=(X,n)=>(X.A.get(n)||0)/X.sek*100,L=N.map(n=>[n,p(R,n),p(G,n)]).sort((x,y)=>(y[1]-y[2])-(x[1]-x[2])).slice(0,8),M=Math.max(...L.flatMap(x=>[x[1],x[2]])),pr=v=>v>0&&v<1?'< 1%':Math.round(v)+'%';
  const stolpe=(v,f)=>`<span class="mas"><span>${pr(v)}</span><i style="width:${(v/M*78).toFixed(1)}%${f?';background:'+f:''}"></i></span>`;
  return`<div class="mad"><div class="mah"><span>${dur(R.sek/60)} while Claude works${ico('Claude')}</span><span></span><span>${ic('gamepad-2')}${dur(G.sek/60)} while you play</span></div>${L.map(([n,x,y])=>`<div>${stolpe(x,spillfarge('Claude'))}<b class="el" title="${esc(n)}">${esc(n||'Unknown artist')}</b>${stolpe(y)}</div>`).join('')}</div>`;
}
const MADO={mavis:k=>{maMot=!!k;draw()},maalle:()=>{maAlle=!maAlle;draw()}};
