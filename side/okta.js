/* Dette ga økta: den siste økten, øverst på Overview når spillet er lukket. Settes inn foran start.js av build.py. */
let lukketOkt=0;try{lukketOkt=+localStorage.getItem('altmulig-okt')||0}catch{}
// Øktene i dag på minst 15 minutter, aldri mens et spill er foran. Den siste vises, og du kan trykke deg til de andre.
let oktVist=0;
const dagensOkter=()=>{const SK=skjulteNavn();return playing()?[]:gameSess().filter(x=>x.m>=15&&key(x.e)===key(Date.now())&&!SK.has(likt(x.n)))};
const sisteSynlig=()=>{const SK=skjulteNavn();return gameSess().findLast(x=>!SK.has(likt(x.n)))};
// Åpner du et spill et par minutter etterpå, står den lange økta der fortsatt.
const sisteOkt=()=>dagensOkter().at(-1)||null;
// Den du har trykket på, også når den er kortere enn 15 minutter. Ellers den siste.
const visteOkt=()=>{const s=sisteOkt();return s&&(oktVist&&dagsOkter().find(y=>y.s===oktVist)||s)};
const oktLukket=()=>sisteOkt()?.s===lukketOkt;
// Om kortet for den siste økta er framme på Overview. Da sier ikke toppen det samme en gang til.
const oktKortet=o=>{const x=visteOkt();return!!x&&x.s===o?.s&&!oktLukket()&&!heleDagen()&&!sgInfo(x.n).ikkeover};
const plass=p=>p+(p%100>10&&p%100<14?'th':['th','st','nd','rd'][p%10]||'th');
// Plassen blant øktene i det samme spillet denne måneden. Like lange deler plass.
function oktPlass(x){const d=new Date(x.s),L=gameSess().filter(y=>y.n===x.n&&y.s>=+new Date(d.getFullYear(),d.getMonth(),1)&&y.s<=x.s),p=1+L.filter(y=>visMin(y.m)>visMin(x.m)).length;return L.length<2?'':p===1?'Longest this month':p<=3?`${plass(p)} longest this month`:`${plass(p)} longest of ${L.length} this month`}
// Det økta førte til: ny ramme på årets kort, eller den lengste økta i spillet når det finnes minst tre fra før.
function nyttIOkta(x){
  const n=x.n,år=key(x.s).slice(0,4),slutt=+from(+år+1+'-01-01'),iÅr=y=>delAv(y,0,slutt),k0=samling(år).find(y=>y.n===n),k=k0&&{...k0,m:k0.m-add(gameSess().filter(y=>y.n===n&&y.s>x.s&&key(y.s).startsWith(år)).map(iÅr))},før=k?rang(k.m-iÅr(x)):TOM,nå=k?rang(k.m):TOM,E=gameSess().filter(y=>y.n===n&&y.s<x.s),best=Math.max(0,...E.map(y=>y.m));
  return{k,før,nå,E,best,ramme:nå!==før&&nå!==TOM?nå:null,rekord:E.length>=3&&visMin(x.m)>visMin(best)};
}
function oktRuter(x){
  const R=[],n=x.n,siste=x===gameSess().at(-1),N=nyttIOkta(x),{k,før,nå,E,best}=N;
  if(N.ramme)R.push(['ramme','layers','or','New frame',nå[0],`${esc(n)} has passed ${nå[1]} hours`]);
  if(N.rekord)R.push(['rekord','timer','li','New record',dur(x.m),`The longest was ${dur(best)}`]);
  // De fem siste øktene i spillet, med denne til høyre.
  if(E.length){const F=[...E.slice(-4),x],M=Math.max(...F.map(y=>y.m)),d=visMin(x.m)-visMin(E.at(-1).m);R.unshift(['forrige','history','gr',F.length>2?`Last ${F.length} sessions`:'Last time and now',`<span class="sfm">${F.map(y=>`<i class="${y===x?'na':''}" style="height:${Math.max(3,y.m/M*34)}px" data-tip="${esc(y===x?'This one':fmt(y.s,{weekday:'long',day:'numeric',month:'long'}))}\t${dur(y.m)}"></i>`).join('')}</span>`,d?`${dur(Math.abs(d))} ${d>0?'longer':'shorter'} than last time`:'As long as last time'])}
  const l=store.league&&Array.isArray(store.league.lag)&&Array.isArray(store.league.hist)?liga():null;
  if(siste&&l&&lHva(l)==='tid'&&l.lag.length>=3&&l.lag.includes(n)&&x.s>=+from(l.uke)){
    const T=stilling(l,l.uke,'tid'),U=tabell(T.map(t=>({n:t.n,forrige:t.forrige,min:t.n===n?Math.max(0,t.min-x.m):t.min}))),p=T.findIndex(t=>t.n===n),q=U.findIndex(t=>t.n===n),ord=['1st','2nd','3rd'][p]||p+1+'th',a=T[p],o=T[p?p-1:1],d=Math.abs(a.min-o.min);
    R.push(['liga','trophy','or','League',p===q?'Still '+ord:ord,p?`${dur(Math.ceil(Math.max(0,o.min-a.min)+UAVGJORT))} to beat ${esc(visX(o))}`:`Now ${dur(d)} ahead of ${esc(visX(o))}`])}
  if(siste&&handler().length&&catOf(n)==='Spill'){const K=kurser();if(K.has(n)){const p=K.get(n).at(-1),ny=nyKurs(key(Date.now())),f=ny?prisBane(K,n,key(x.s),store.sess.filter(y=>y.n===n))(x.s):p-x.m*.1,d=(p/f-1)*100;if(ny?Math.abs(d)>=.05:f>=10&&d>=.05)R.push(['marked',d<0?'trending-down':'trending-up',d<0?'ro':'gr','Game Market',`${d<0?'−':'+'}${Math.abs(d).toFixed(1)}%`,`${ett(naa(K,n))} per share${eier(n)?`, you own ${nf(eier(n))}`:''}`])}}
  const[st,rek]=streak();if(st>1)R.push(['rad','flame','ro','Days in a row, any game',nf(st),st===rek?'This is your record':`Your record is ${fl(rek,'day')}`]);
  const o=k&&nå===før&&over(k.m);if(o)R.push(['neste','layers','bl','Next frame',o[0],`${dur(o[1]*60-Math.round(k.m))} to go`]);
  if(E.length)R.push(['lengst','timer','li','Longest session',dur(Math.max(best,x.m)),`Your longest in ${esc(n)}`]);
  // Resten kommer bare fram når du velger det med pila i en rute.
  const f=siste&&!utfSkjult('fantasy')&&store.fantasy&&Array.isArray(store.fantasy.hist)?fantasy():null;
  if(f&&f.lag.length&&x.s>=+from(f.uke)){const A=bibliotek(),i=f.lag.findIndex(q=>{const g=fFinn(A,q);return g&&(g.m===n||g.n===n)});if(i>=0){const m=fMin(A,f.lag[i],f.uke),p=fPoeng(m,!i)-fPoeng(Math.max(0,m-x.m),!i);if(p>0)R.push(['fantasy','star','or','Fantasy',`+${fl(p,'point')}`,`${nf(fSum(A,f.lag,f.uke))} for your lineup this week`])}}
  const km=(store.days[key(x.s)]?.mp?.[n]||0)/10;if(km>=1)R.push(['norge','map-pin','li','World',`${nf(Math.floor(km+1e-6))} km`,`In ${esc(n)} that day`]);
  if(own&&!SB&&!sbHenter)hentSkjerm()?.then(()=>SB?.length&&page==='oversikt'&&soft());
  const b=SB?.length?sbListe().L.filter(q=>q.t>=x.s&&q.t<=x.e+6e4&&likt(q.n)===likt(navnEkte(n))).length:0;if(b)R.push(['bilder','image','bl','Pictures you took',nf(b),'In this session']);
  return R;
}
// Etter Close står bare én linje, og de fire spillene kommer under.
function oktIgjen(){const s=oktLukket()&&sisteOkt();return s?`<section class="okt"><div class="now">${ico(s.n)}<div><b class="el">${esc(vis(s.n))}, ${dur(s.m)}</b><span class="m">Finished at ${klok(s.e)}</span></div><button class="bt" data-do="oktigjen">Show again</button></div></section>`:''}
function okta(){
  const x=visteOkt();if(!x||sgInfo(x.n).ikkeover&&!heleDagen())return'';
  if(oktLukket())return'';if(heleDagen())return dagenFelt();
  const pl=oktPlass(x);
  const T=+from(mandag(Date.now())),D=new Set(gameSess().filter(y=>y.n===x.n&&y.e>T).flatMap(y=>[y.s>=T&&key(y.s),y.e-Math.max(T,+from(key(y.e)))>=6e4&&key(y.e)]).filter(Boolean)).size,k=samling(key(x.s).slice(0,4)).find(y=>y.n===x.n),{A:alle,R}=oktTre(x);
  return`<section class="okt"><div class="okk"><div class="t"><div class="okh">${ico(x.n)}<div><h2>${esc(vis(x.n))}, ${dur(x.m)}${pl?` <span class="d ${/longest this month$/i.test(pl)?'up':''}">${pl}</span>`:''}</h2><p class="m">${Date.now()-x.e<GAP?'Until':'Finished at'} ${klok(x.e)}.${D>1?` You have played it on ${D} days this week.`:''}</p></div></div><div class="ctl">${oktVelg(false,x)}<button class="bt" data-do="oktlukk">Close</button></div></div>
  <div class="okr" style="--n:${R.length}">${k?`<a class="okc" href="#samlekort" aria-label="Cards">${kort(k,false,'okt:')}</a>`:''}${R.map((r,i)=>oktRute(r,i,alle.length>R.length)).join('')}</div>${merkRad(x)}</div></section>`;
}
const ODO={oktlukk:()=>{const x=sisteOkt(),før=[oktVist,oktVis];if(x){lukketOkt=x.s;oktVist=0;oktVis='';try{localStorage.setItem('altmulig-okt',x.s)}catch{}}draw();if(x)feltLukket(()=>{[oktVist,oktVis]=før;lukketOkt=0;try{localStorage.removeItem('altmulig-okt')}catch{}})},
  oktigjen:()=>{lukketOkt=0;try{localStorage.removeItem('altmulig-okt')}catch{}draw()},oktvis:s=>{oktVist=+s;oktVis='okt';draw()}};
