/* What stands out: det du har brukt mer enn på lenge, og hvor sjelden det er i alle dagene som er målt. Settes inn foran start.js av build.py. */
// utPer er '' for dagen og 'uke' for uka. utNavn er programmet du har åpnet.
let utPer='',utNavn='',utAlle=false;
const utMin=30,utUke=k=>Math.floor((k+6-(dayAt(0).getDay()+6)%7)/7);
// Dagene fra i dag og bakover til den første målte. De slås opp én gang per tegning, og ikke for hvert program.
const utDager=()=>{const F=()=>Array.from({length:age()+1},(_,k)=>store.days[dagNk(k)]);return bibBuf?bibBuf.UD||=F():F()};
// Tiden i ett program, dag for dag eller uke for uke, fra den første målte dagen. Plass 0 er i dag eller denne uka.
function utSerie(n,uke=utPer==='uke'){
  const S=[],D=utDager(),d=(dayAt(0).getDay()+6)%7;for(let k=0;k<D.length;k++){const m=D[k]?.a?.[n]||0,i=uke?Math.floor((k+6-d)/7):k;S[i]=(S[i]||0)+m}return S;
}
function utStor(n,k,uke=utPer==='uke'){
  const S=utSerie(n,uke),fra=uke?0:k,m=S[fra]||0,D=S.slice(fra);if(m<10||D.slice(1).filter(x=>x>=1).length<(uke?2:5))return null; // et nytt program har ikke noe vanlig ennå
  const nr=D.filter(x=>x>=m-.5).length;let siden=-1;for(let i=1;i<D.length;i++)if(D[i]>=m-.5){siden=i+fra;break}
  return{n,m,S:D,nr,av:D.length,en:Math.max(1,Math.round(D.length/nr)),siden,fra};
}
function utRader(k,uke){
  const S=nSkjult(),a=uke?Math.min(age(),(dayAt(0).getDay()+6)%7):k,b=uke?0:k;
  return rank(group(a,b,'','a')).filter(([n,m])=>m>=10&&!S(n)&&!mestBort(n)).slice(0,20).map(([n])=>utStor(n,k,uke)).filter(Boolean).sort((x,y)=>y.av/y.nr-x.av/x.nr||y.m-x.m);
}
const utDag=k=>k===1?'yesterday':k<7?`last ${fmt(dayAt(k),{weekday:'long'})}`:otDag(k);
const utSist=x=>x.siden<0?x.fra?'The most up to that day':'The most ever':utPer==='uke'?`The most since the week from ${otDag(Math.min(age(),(dayAt(0).getDay()+6)%7+x.siden*7))}`:x.siden-x.fra===1?x.fra?'Just as much the day before':'You had as much yesterday':`The most since ${utDag(x.siden)}`;
const utMed=n=>catOf(n)==='Spill'?'of':'with';
// Hvor mange dager som har så mye tid. Kurven er dagene du brukte det, fra lite til mye.
function utKurve(x){
  const V=x.S.filter(m=>m>=1),M=Math.max(...V),N=24,H=Array(N+1).fill(0),b=M/N;for(const m of V)for(let i=0;i<=N;i++)H[i]+=Math.exp(-(((i*b-m)/(b*1.7))**2));
  const T=Math.max(...H),P=H.map((h,i)=>[i/N*100,96-h/T*84]),c=curve(P);
  return`<div class="utk" style="--q:${x.q||(catOf(x.n)==='Spill'?spillfarge(x.n):dgFarge(x.n))}" role="img" aria-label="${fl(x.nr,utPer==='uke'?'week':'day')} of ${nf(x.av)} reach this"><svg viewBox="0 0 100 100" preserveAspectRatio="none"><path class="u" d="${c}L100 100L0 100Z"/><path d="${c}"/></svg><i style="left:${x.m/M*100}%"></i><span style="left:${Math.min(94,Math.max(6,x.m/M*100))}%">${utPer==='uke'?'This week':x.fra?fmt(dayAt(x.fra),SH):'Today'}</span></div>`;
}
function utside(){
  const k=dagK(),uke=utPer==='uke',e=uke?'week':'day';if(utNavn&&store.apps[utNavn])return utEn(k);
  const ctl=(uke?'':dagKal(k))+`<div class="ss" role="group" aria-label="Show">${[['',k?fmt(dayAt(k),SH):'Today'],['uke','This week']].map(([i,t])=>`<button data-do="utper" data-id="${i}" aria-pressed="${utPer===i}">${t}</button>`).join('')}</div>`,titt=uke?'What stands out this week':k?`What stood out ${fmt(dayAt(k),{weekday:'short',day:'numeric',month:'short'}).replace(',','')}`:'What stands out today';
  if(age()+1<utMin)return['What stands out','','',`<section>${tomSide('sparkles','Too early to tell what is rare',`Ready after ${utMin} days in MAYA. This is day ${Math.max(1,age()+1)}.`,'')}</section>`,titt];
  const A=utmSamlet(utRader(k,uke),utmRader(k,uke)),R=A.filter(x=>x.en>=4),V=utAlle?A:R.slice(0,6),rest=A.length-V.length;
  return['What stands out',`Measured against all ${nf(uke?utUke(age())+1:age()-k+1)} ${e}s in MAYA`,ctl,(V.length?V.map((x,i)=>`<section class="utr ${i?'':'utf'}"${x.T?` style="--q:${x.q}"`:''}>${x.T?`<a class="kf" href="#${esc(x.h)}" aria-label="${x.T}"></a>${x.ikon}<div><b>${x.T}</b><span class="m">${x.u}</span></div>`:`<button class="kf" data-do="utnavn" data-id="${esc(x.n)}" aria-label="${dur(x.m)} ${utMed(x.n)} ${esc(vis(x.n))}. See every ${e}"></button>${ico(x.n)}<div><b>${dur(x.m)} ${utMed(x.n)} ${esc(vis(x.n))}</b><span class="m">${utSist(x)}</span></div>`}${x.T&&x.siden<0&&x.h.startsWith('stats/')?`<div><b>Most</b><span class="m">in ${fl(x.av,e)}</span></div>`:`<div><b>${x.en>1?`1 in ${nf(x.en)}`:'Most'}</b><span class="m">${e}s reach this</span></div>`}${utKurve(x)}</section>`).join(''):A.length?'':`<section>${empty('What you use shows up here.')}</section>`)+(rest>0||utAlle?`<section class="utm">${ic('monitor')}<span>${utAlle?`Everything you used for 10 minutes or more`:V.length?'Everything else is close to the usual':`Everything is close to the usual ${uke?'this week':k?'that day':'today'}`}</span><button class="bt" data-do="utalle" aria-expanded="${utAlle}">${utAlle?'Show fewer':'Show all'}</button></section>`:''),titt];
}
// Ett program: alle dagene som søyler, og de lengste på en liste.
function utEn(k){
  const n=utNavn,uke=utPer==='uke',S=utSerie(n),fra=uke?0:k,m=S[fra]||0,M=Math.max(1,...S),N=S.length,e=uke?'week':'day',dag=i=>uke?Math.min(age(),(dayAt(0).getDay()+6)%7+i*7):i,mer=S.map((v,i)=>[i,v]).filter(([i,v])=>i>fra&&v>=Math.max(1,m-.5)).length,T=S.map((v,i)=>[i,v]).filter(x=>x[1]>=1).sort((a,b)=>b[1]-a[1]).slice(0,10),egen=S.map((v,i)=>[i,v]).filter(x=>x[1]>m+.5).length+1,q=catOf(n)==='Spill'?spillfarge(n):dgFarge(n);
  if(m>=1&&!T.some(t=>t[0]===fra))T.push([fra,m,egen]);
  const merker=[];let sist='';for(let i=N-1;i>=0;i--){const d=dayAt(dag(i)),t=fmt(d,{month:'short'});if(t!==sist){if(sist)merker.push([(N-1-i)/N*100,t]);sist=t}}const steg=Math.ceil(merker.length/7);
  const hvem=i=>{const a=dag(i),b=uke?Math.max(0,a-6):a,H=nSkjult();return rank(group(a,b,'','a')).filter(([p,m])=>p!==n&&m>=1&&!H(p)).slice(0,4).map(([p])=>ico(p)).join('')},navn=i=>uke?`Week from ${otDag(dag(i))}`:i?fmt(dayAt(i),{day:'numeric',month:'long',year:'numeric'}):'Today';
  return['What stands out','','',
    `<section>${hdr(`Every ${e} ${utMed(n)} ${esc(vis(n))}`,`${nf(N)} ${e}s${m>=1?`, and ${mer?`only ${nf(mer)} ${mer===1?'was':'were'}`:'none were'} as long`:''}`)}<div class="uts" style="--q:${q};--n:${N}" role="img" aria-label="${esc(vis(n))}, ${e} by ${e}">${m>=1?`<s style="bottom:${m/M*100}%"></s>`:''}${S.map((v,i)=>v>=1?`<i class="${i===fra?'na':m>=1&&i>fra&&v>=m-.5?'st':''}" style="left:${(N-1-i)/N*100}%;height:${v/M*100}%" data-tip="${esc(`${navn(i)}\t${dur(v)}`)}"></i>`:'').join('')}</div><p class="utx" aria-hidden="true">${merker.filter((_,i)=>i%steg===0).map(([p,t])=>`<span style="left:${p}%">${t}</span>`).join('')}</p></section><section>${hdr('The longest ones',uke?'':'And what else you did on those days')}<div class="utl">${T.map(([i,v,nr],j)=>`<div class="${i===fra?'jeg':''}"><em>${nr||j+1}</em><b>${uke?navn(i):`<button data-do="utdag" data-id="${key(dayAt(i))}">${navn(i)}</button>`}</b><span>${dur(v)}</span><u style="--q:${q}"><i style="width:${v/M*100}%"></i></u><span class="ik">${hvem(i)}</span></div>`).join('')}</div></section>`,`${dur(m)} ${utMed(n)} ${esc(vis(n))}`];
}
addEventListener('hashchange',()=>{if(location.hash.slice(1)!=='utenom'){utNavn='';utAlle=false;utPer=''}});
const UTDO={utper:v=>{utPer=v;utAlle=false;kal='';draw()},utnavn:n=>{utNavn=n;draw();$('main').scrollTo(0,0)},utalle:()=>{utAlle=!utAlle;draw()},utdag:k=>DAGENDO.oktdag?DAGENDO.oktdag(k):0};
