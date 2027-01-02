/* Up next: uka i kalenderen, time for time. Vakter, avtaler, øktene du spilte og det du har planlagt. Settes inn foran start.js av build.py. */
// kalUke er om uka vises i stedet for måneden. Uka er den kalDag ligger i, så dagen du har valgt følger med når du bytter.
let kalUke=false;try{kalUke=localStorage.getItem('altmulig-kaluke')==='1'}catch{}
const KUT=34,KUMIN=38*6e4,kuVelg=()=>`<div class="ss" role="group" aria-label="Month or week">${[['','Month'],['1','Week']].map(([v,n])=>`<button data-do="kaluke" data-id="${v}" aria-pressed="${kalUke===!!v}">${n}</button>`).join('')}</div>`;
// Måneden i kalenderen skal være den samme som dagen ligger i.
const kuSteg=k=>{const d=from(k),n=new Date;return(d.getFullYear()-n.getFullYear())*12+d.getMonth()-n.getMonth()};
// Øktene på dagen. Starter du det samme spillet igjen innen et kvarter, er det én boks.
function kuOkter(a,b,S){
  const M=[];for(const x of gameSess()){if(x.e<=a||x.s>=b||S.has(likt(x.n)))continue;const f=M.findLast(y=>y.n===x.n);if(f&&x.s-f.b<9e5)f.b=Math.max(f.b,x.e);else M.push({y:'t',n:x.n,a:x.s,b:x.e,id:mid(x)})}return M;
}
// Et planlagt spill har ingen klokke. Det legges i den første ledige tida fra klokka 18, ellers i den første fra klokka 10. I dag aldri før nå.
function kuPlan(k,T,idag){
  const L=[],B=T.map(x=>[x.a,x.b]),nå=k===idag?Math.ceil(Date.now()/18e5)*18e5:0,slutt=avT(k,24),s=kalSkjult();
  const hull=(fra,m)=>{let p=Math.max(avT(k,fra),nå);for(const[a,b]of[...B].sort((x,y)=>x[0]-y[0])){if(b<=p)continue;if(a-p>=m)break;p=b}return p+m<=slutt?p:0};
  for(const n of planSynlig(k,s)){const x=medNavn(n);if(k<idag||planSpilt(k,x)>=1)continue;const m=(planTid(k,n)||upVanlig(x)||60)*6e4,kl=planKl(k,n),a=kl===null?hull(18,m)||hull(10,m):avT(k,0)+kl*6e4;if(a)B.push([a,a+m]);L.push({y:'p',n,a,b:a+m,x})}return L;
}
// Bokser som ligger oppå hverandre, deler bredden.
function kuSpor(L){
  L.sort((x,y)=>x.a-y.a||y.b-x.b);let G=[],til=0;const ferdig=()=>{const n=Math.max(0,...G.map(x=>x.sp))+1;for(const x of G)x.av=n;G=[]};
  for(const x of L){if(x.a>=til){ferdig();til=0}const e=Math.max(x.b,x.a+KUMIN);let i=0;while(G.some(y=>y.sp===i&&Math.max(y.b,y.a+KUMIN)>x.a))i++;x.sp=i;G.push(x);til=Math.max(til,e)}ferdig();return L;
}
function kalUkeSide(){
  const idag=key(Date.now());if(!kalDag)kalDag=kalSteg?key(kalMnd()):idag;kalSteg=kuSteg(kalDag);kalMinn();
  const u=mandag(+from(kalDag)),D=upDager(u),ME=new Map(D.map(k=>[k,avEndret(k)])),H=kalHendelser(D[0],D[6]),S=skjulteNavn(),tid=kalVises('tid');
  const K=D.map(k=>{const a=avT(k,0),b=avT(k,24),T=[...(kalVises('avtale')?avRorer(k,a,b).map(x=>({y:x.s==='jobb'?'j':'a',a:x.a,b:x.b,v:x})):[]),...(tid&&k<=idag?kuOkter(a,b,S):[])],P=kalVises('plan')?kuPlan(k,T,idag):[];
    return{k,a,b,T:kuSpor([...T,...P.filter(x=>x.a)].map(x=>({...x,ea:x.a,eb:x.b,a:Math.max(a,x.a),b:Math.min(b,x.b)}))),topp:[...(H.get(k)||[]).filter(e=>e.k!=='p'&&!(e.k==='j'||e.k==='a'&&e.u)).map(e=>({k:e.k,t:e.k==='g'?e.n:e.t,m:e.m})),...P.filter(x=>!x.a).map(x=>({k:'p',x:x.x}))]}});
  // Timene før åtte vises bare når det er noe der.
  const t0=Math.min(8,...K.flatMap(d=>d.T.map(x=>new Date(x.a).getHours()))),fra=t0<8?t0-t0%2:8,N=24-fra,y=(d,t)=>(new Date(t).getHours()+new Date(t).getMinutes()/60-fra)*KUT;
  const tegn=(d,x)=>{
    const top=y(d,x.a),h=Math.max(21,(x.b>=d.b?N*KUT:y(d,x.b))-top-1),st=`top:${top.toFixed(1)}px;height:${h.toFixed(1)}px;left:${(x.sp/x.av*100).toFixed(2)}%;width:${(100/x.av).toFixed(2)}%`,c=h<38?' lav':h<64?' mid':'',kl=x.eb>x.ea?`${klok(x.ea)}–${klok(x.eb)}`:klok(x.ea),km=c===' mid'?kl.replace(/–.*/,'<wbr><i>$&</i>'):kl.replace('–','–<wbr>');
    if(x.y==='j'||x.y==='a')return`<button class="kuxb kh-${x.y}${c}" style="${st}" data-do="kaldag" data-id="${d.k}" data-tip="${esc(avNavn(x.v))}\t${kl}"><span><b>${esc(avNavn(x.v))}</b><small>${km}</small>${ME.get(d.k)?.get(x.v)?`<small class="avgl">${ME.get(d.k).get(x.v).h}</small>`:''}</span></button>`;
    const g=medNavn(x.n);VIST.set(g.id,g);
    return x.y==='t'?`<button class="kuxb kuxo${c}" style="${st};--t:${spillfarge(x.n)}" data-do="eogaa" data-id="${x.id}" data-tip="${esc(vis(x.n))}\t${kl}">${spillIko(g)}<span><b>${esc(vis(x.n))}</b><small>${km}</small></span></button>`
      :`<button class="kuxb kuxp${c}" style="${st};--t:${spillTone(g)}" data-do="kaldag" data-id="${d.k}" ${d.k>=idag?`draggable="true" data-kpl="${esc(g.m||g.n)}" data-fra="${d.k}"`:''} data-tip="${esc(visX(g))}\tPlanned">${spillIko(g)}<span><b>${esc(visX(g))}</b><small>${planKl(d.k,x.n)===null?'Planned':`Planned, ${klok(x.ea)}`}</small></span></button>`;
  };
  const nå=new Date,nåH=nå.getHours()+nå.getMinutes()/60,m1=from(D[0]),m7=from(D[6]),år=m7.getFullYear()!==nå.getFullYear()&&m1.getFullYear()!==nå.getFullYear()?{year:'numeric'}:{};
  return`<section><div class="t kato"><div class="kan"><h2 aria-live="polite" style="min-width:8.6em">${fmt(m1,m1.getMonth()===m7.getMonth()?{day:'numeric'}:SH)} to ${fmt(m7,{...SH,...år})}</h2><button class="bt ikon liten" data-do="kusteg" data-id="-7" aria-label="Week before" title="Week before">${ic('chevron-left')}</button><button class="bt ikon liten" data-do="kusteg" data-id="7" aria-label="Next week" title="Next week">${ic('chevron-right')}</button>${D.includes(idag)?'':'<button class="bt liten" data-do="kalidag">Today</button>'}</div><div class="ctl">${avAntall()}${kuVelg()}${kalSokFelt()}<button class="bt" data-do="kalplan" aria-pressed="${kalPlan}">Plan</button></div></div>${planRad()}
<div class="kuxk" style="--n:${N};--t1:${KUT}px"><div class="kuxh"><i></i>${K.map(d=>`<button data-do="kaldag" data-id="${d.k}" class="${d.k===idag?'idag':''}" aria-pressed="${d.k===kalDag}" aria-label="${fmt(from(d.k),{weekday:'long',day:'numeric',month:'long'})}">${d.k===idag?'Today':`${fmt(from(d.k),{weekday:'short'})} <span>${+d.k.slice(8)}</span>`}${avPrikk(d.k)}</button>`).join('')}</div>${K.some(d=>d.topp.length)?`<div class="kuxh kuxt"><i></i>${K.map(d=>`<div>${d.topp.slice(0,3).map(e=>`<em class="kh-${e.k}" title="${esc(e.x?visX(e.x):e.t)}">${e.x?spillIko(e.x):''}<span>${esc(e.x?visX(e.x):e.t)}${e.m?` <i class="avgl">${e.m.h}</i>`:''}</span></em>`).join('')}${d.topp.length>3?`<small class="m">+${d.topp.length-3}</small>`:''}</div>`).join('')}</div>`:''}
<div class="kuxg"><div class="kuxs" aria-hidden="true">${Array.from({length:N/2-1},(_,i)=>`<s style="top:${(i+1)*2*KUT}px">${p2(fra+i*2+2)}:00</s>`).join('')}</div>${K.map(d=>`<div class="kuxd ${d.k===idag?'idag':''}" data-kuxd="${d.k}"><div>${d.T.map(x=>tegn(d,x)).join('')}</div>${d.k===idag&&nåH>=fra?`<u style="top:${((nåH-fra)*KUT).toFixed(1)}px"></u>`:''}</div>`).join('')}</div></div></section>
<section class="kad">${kalRad(kalDag,H.get(kalDag)||[],kalDag>idag||!tid?0:mins(-until(kalDag),'c:Spill'),idag,ksLinjer(ksLag(D),kalDag))}</section>${planListe(kalDag,idag)?`<section class="kpr4">${planListe(kalDag,idag)}</section>`:''}`;
}
const KUDO={kaluke:v=>{kalUke=!!v;osHusk('kaluke',v);if(!kalUke&&kalDag)kalSteg=kuSteg(kalDag);draw();document.querySelector(`[data-do=kaluke][data-id="${v}"]`)?.focus({preventScroll:true})},kusteg:d=>{kalDag=pluss(kalDag||key(Date.now()),+d);kalSteg=kuSteg(kalDag);draw()}};
