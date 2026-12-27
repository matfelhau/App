/* Musikken mens Claude Code jobber, på fanen AI. Regnes ut av avspillingene i lytt.js og øktene i Claude Code. Settes inn foran start.js av build.py. */
const MAVIS=5;let maMot=false,maAlle=false;
const maKutt=(x,U)=>{let m=0;for(const[a,b]of U)m+=Math.max(0,Math.min(x.e,b)-Math.max(x.s,a));return Math.min(m,x.m)},maBiter=(L,t0,g)=>{const U=[];for(let i=0;i+1<L.length;i+=2)U.push([t0+L[i]-g,t0+L[i+1]+g]);return U};
// Øktene med sangene sine, og sekunder per artist og sang. Jobber to økter samtidig, teller tiden én gang.
function maRegn(a,b){
  const S=store.lytt||[],O=new Map,A=new Map,T=new Map;let sek=0;
  for(let k=a;k>=b;k--){const n=key(dayAt(k)),d=store.days[n],M=lyDag(n);if(!M.length||!d.akt)continue;const t0=+from(n)/1e3,alt=[];
    for(const id in d.akt){const L=d.akt[id],ak=d.ak?.[id];if(!Array.isArray(L)||!ak)continue;alt.push(...L);const U=maBiter(L,t0,60),V=M.map(x=>({...x,m:maKutt(x,U)})).filter(x=>x.m>=20);if(!V.length)continue;const o=O.get(id)||{id,a:ak[0],w:ak[1],s:ak[2],L:[]};o.s=Math.min(o.s,ak[2]);o.L.push(...V);O.set(id,o)}
    const U=maBiter(loggSlaaI(alt,120),t0,60);for(const x of M){const m=maKutt(x,U);if(m<20)continue;sek+=m;const[t,r]=S[x.i];A.set(r,(A.get(r)||0)+m);const q=T.get(x.i)||{i:x.i,t,a:r,n:0};q.n++;T.set(x.i,q)}}
  return{O:[...O.values()].sort((x,y)=>y.L.at(-1).s-x.L.at(-1).s),A,T:[...T.values()],sek};
}
// Musikken mens et spill var i gang i perioden, og hvilke sanger det var. Pausene i økta er ikke med.
function maSpill(a,b){
  const S=store.lytt||[],A=new Map,I=new Set,fra=+dayAt(a),til=+dayAt(b-1),X=store.sess.filter(x=>x.e>fra&&x.s<til).flatMap(x=>{const U=[];let s=x.s;for(const[p,q]of[...(x.b||[])].sort((a,b)=>a[0]-b[0])){if(p>s)U.push([s/1e3,p/1e3]);s=Math.max(s,q)}if(x.e>s)U.push([s/1e3,x.e/1e3]);return U});let sek=0;
  for(let k=a;X.length&&k>=b;k--)for(const x of lyDag(key(dayAt(k)))){const m=maKutt(x,X);if(m<20)continue;I.add(x.i);sek+=m;A.set(S[x.i][1],(A.get(S[x.i][1])||0)+m)}return{A,I,sek};
}
/* ---------- På fanen AI ---------- */
function maFelt(a,b){
  const hode=(u,x='')=>hdr('Music while Claude works',u,x);
  if(!lyPaa())return'';if(!store.lytt?.length)return own?`<section class="maf">${hode('The songs show up here when you play music while Claude Code is working')}</section>`:'';
  const R=maRegn(a,b),G=maSpill(a,b),S=store.lytt;if(!R.O.length)return`<section class="maf">${hode('No songs while Claude worked in this period')}</section>`;
  const beg=R.T.filter(q=>G.I.has(q.i)).length,topp=rank(R.A).filter(x=>x[0])[0],mest=R.T.sort((x,y)=>y.n-x.n)[0];
  const velg=`<div class="ss" role="group" aria-label="Show">${[['','By session'],['1','Against gaming']].map(([k,n])=>`<button data-do="mavis" data-id="${k}" aria-pressed="${maMot===!!k}">${n}</button>`).join('')}</div>`;
  const under=[dur(R.sek/60),topp&&`mostly ${esc(topp[0])}`,mest.n>2&&`${esc(mest.t)} played ${mest.n} times`,beg&&`${beg} of ${fl(R.T.length,'song')} also in your games`].filter(Boolean).join(', ');
  return`<section class="maf">${hode(under,velg)}${maMot?maDuell(R,G):maOkter(R.O,S)}</section>`;
}
function maOkter(O,S){
  const V=maAlle?O:O.slice(0,MAVIS),M=Math.max(...V.map(o=>add(o.L.map(x=>x.m)))),når=t=>{const k=-until(key(t));return`${k>1&&k<7?fmt(dayAt(k),{weekday:'long'}):near(k)}, ${klok(t)}`};
  return`<ol class="mao">${V.map(o=>`<li><div><b class="el">${aiNavn(o.w)}</b><span class="m el">${når(o.s)}</span></div><div>${o.L.map(x=>{const[t,a]=S[x.i];return`<span class="el" tabindex="0" style="width:${(x.m/M*100).toFixed(2)}%" data-tip="${esc(`${t}\n${a||'Unknown artist'}\n${klok(x.s*1e3)}`)}">${esc(t)}</span>`}).join('')}</div><span>${fl(o.L.length,'song')}</span></li>`).join('')}</ol>${O.length>MAVIS?`<button class="bt" data-do="maalle">${maAlle?'Show less':`Show ${O.length-MAVIS} more`}</button>`:''}`;
}
// Andelen hver artist har av musikken, mens Claude jobber og mens du spiller.
function maDuell(R,G){
  if(!G.sek)return empty('No music while you played in this period.');
  const N=[...new Set([...rank(R.A).slice(0,5),...rank(G.A).slice(0,5)].map(x=>x[0]))],p=(X,n)=>(X.A.get(n)||0)/X.sek*100,L=N.map(n=>[n,p(R,n),p(G,n)]).sort((x,y)=>(y[1]-y[2])-(x[1]-x[2])).slice(0,8),M=Math.max(...L.flatMap(x=>[x[1],x[2]])),pr=v=>v>0&&v<1?'< 1%':Math.round(v)+'%';
  const stolpe=(v,f)=>`<span class="mas"><span>${pr(v)}</span><i style="width:${(v/M*78).toFixed(1)}%${f?';background:'+f:''}"></i></span>`;
  return`<div class="mad"><div class="mah"><span>${dur(R.sek/60)} while Claude works${ico('Claude')}</span><span></span><span>${ic('gamepad-2')}${dur(G.sek/60)} while you play</span></div>${L.map(([n,x,y])=>`<div>${stolpe(x,spillfarge('Claude'))}<b class="el" title="${esc(n)}">${esc(n||'Unknown artist')}</b>${stolpe(y)}</div>`).join('')}</div>`;
}
const MADO={mavis:k=>{maMot=!!k;draw()},maalle:()=>{maAlle=!maAlle;draw()}};
