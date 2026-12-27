/* Dette ga økta: den siste økten, øverst på Overview når spillet er lukket. Settes inn foran start.js av build.py. */
let lukketOkt=0;try{lukketOkt=+localStorage.getItem('altmulig-okt')||0}catch{}
// Bare den siste økten i dag, på minst 15 minutter, og aldri mens et spill er foran.
function sisteOkt(){const x=gameSess().at(-1);return x&&!playing()&&x.m>=15&&key(x.e)===key(Date.now())&&x.s!==lukketOkt?x:null}
function oktRuter(x){
  const R=[],n=x.n,k=samling().find(y=>y.n===n),før=k?rang(k.m-x.m):TOM,nå=k?rang(k.m):TOM,E=gameSess().filter(y=>y.n===n&&y!==x),best=Math.max(0,...E.map(y=>y.m));
  if(nå!==før&&nå!==TOM)R.push(['layers','or','New frame',nå[0],`${esc(n)} has passed ${nå[1]} hours`]);
  if(E.length>=3&&Math.round(x.m)>Math.round(best))R.push(['timer','li','New record',dur(x.m),`The longest was ${dur(best)}`]);
  const l=store.league&&Array.isArray(store.league.lag)&&Array.isArray(store.league.hist)?liga():null;
  if(l&&l.lag.length>=3&&l.lag.includes(n)&&x.s>=+from(l.uke)){
    const T=stilling(l,l.uke),U=tabell(T.map(t=>({n:t.n,forrige:t.forrige,min:t.n===n?Math.max(0,t.min-x.m):t.min}))),p=T.findIndex(t=>t.n===n),q=U.findIndex(t=>t.n===n),ord=['1st','2nd','3rd'][p]||p+1+'th',a=T[p],o=T[p?p-1:1],d=Math.abs(a.min-o.min);
    R.push(['trophy','or','League',p===q?'Still '+ord:ord,p?`${dur(Math.ceil(Math.max(0,o.min-a.min)+UAVGJORT))} to beat ${esc(o.n)}`:`Now ${dur(d)} ahead of ${esc(o.n)}`])}
  if(handler().length&&catOf(n)==='Spill'){const K=kurser();if(K.has(n)){const p=K.get(n).at(-1),f=p-x.m*.1;if(f>=10&&p/f>=1.0005)R.push(['trending-up','gr','Game Market',`+${((p/f-1)*100).toFixed(1)}%`,`${ett(naa(K,n))} per share${eier(n)?`, you own ${nf(eier(n))}`:''}`])}}
  const[st,rek]=streak();if(st>1)R.push(['flame','ro','Days in a row',nf(st),st===rek?'This is your record':`Your record is ${fl(rek,'day')}`]);
  const o=k&&nå===før&&over(k.m);if(o)R.push(['layers','bl','Next frame',o[0],`${dur(o[1]*60-Math.round(k.m))} to go`]);
  return R.slice(0,4);
}
function okta(){
  const x=sisteOkt();if(!x)return'';
  const T=+from(mandag(Date.now())),D=new Set(gameSess().filter(y=>y.n===x.n&&y.s>=T).map(y=>key(y.s))).size,k=samling().find(y=>y.n===x.n),R=oktRuter(x);
  return`<section class="okt"><div class="okk"><div class="t"><div class="okh">${ico(x.n)}<div><h2>${esc(x.n)}, ${dur(x.m)}</h2><p class="m">${Date.now()-x.e<GAP?'Until':'Finished at'} ${klok(x.e)}.${D>1?` You have played it on ${D} days this week.`:''}</p></div></div><button class="bt" data-do="oktlukk">Close</button></div>
  <div class="okr" style="--n:${R.length}">${k?`<a class="okc" href="#samlekort" aria-label="Cards">${kort(k,false,'okt:')}</a>`:''}${R.map(([i,f,t,v,s])=>`<div class="okb"><i class="${f}">${ic(i)}</i><span class="m">${t}</span><b>${v}</b><p class="m">${s}</p></div>`).join('')}</div>${merkRad(x)}</div></section>`;
}
// Øverst på Overview: det økta ga, ellers spillet som er foran. Er ruten lukket, kommer ikke «Just played» i stedet.
const toppFelt=()=>okta()||(playing()||gameSess().at(-1)?.s!==lukketOkt?naaFelt():'');
const ODO={oktlukk:()=>{const x=sisteOkt();if(x){lukketOkt=x.s;try{localStorage.setItem('altmulig-okt',x.s)}catch{}}draw()}};
