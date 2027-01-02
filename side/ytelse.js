/* Siden Performance under PC: hvor hardt PC-en jobber nå, gjennom dagen og i spillene. Tegnet av Team Idé (skisser/nye-sider-1), ja fra Mathias 29.12.2026. Settes inn foran start.js av build.py.
   Tallene kommer fra ytlogg.js (dagen) og logg.js (.l, hvert spill). Temperaturen er ikke med. */
const YTSPILL=8,YTF=[['Processor','var(--bl)'],['Graphics','var(--li)'],['Memory','var(--gr)']];let ytDag=0,ytAlle=false,ytG=null,ytPek=null,ytNett=null;
// Sto klokka på PC-en for langt fram en stund, ligger det tall senere i dag. De vises ikke.
const ytMidnatt=k=>{const D=dayAt(k);return+new Date(D.getFullYear(),D.getMonth(),D.getDate())},ytTall=k=>Object.entries(store.days[key(dayAt(k))]?.yt||{}).filter(([i,v])=>ytOk(v,i)&&(k||+i<=(Date.now()-ytMidnatt(0))/YTBOLK)).map(([i,v])=>({i:+i,n:v[0],c:v[1],g:v[2]<0?null:v[2],m:v[4]??v[0]})).sort((a,b)=>a.i-b.i);
const ytSnitt=(P,f)=>{const L=P.filter(p=>p[f]!==null),vekt=p=>f==='g'?p.m:p.n,n=add(L.map(vekt));return n?Math.round(add(L.map(p=>p[f]*vekt(p)))/n):null},ytPst=v=>v===null||!Number.isFinite(v)?'–':Math.round(v)+'%';
// Farten er snittet mellom de to siste lesingene, som kommer hvert andre minutt (pxNettet i pctall.js).
const ytFart=()=>{if(!ytNett||Math.abs(Date.now()-ytNett[1])>3e5)return'–';const v=ytNett[0];return`${v>=9.95?nf(Math.round(v)):v>=.05?nf(v,1):0} Mb/s`};
// Har målingen stoppet, er det siste tallet ikke lenger «now».
const ytNaaTall=()=>{const P=child||demo?perf:null;return`<div class="yt4">${[['Processor now',ytPst(P?P.c:null)],['Graphics now',ytPst(P?P.g:null)],['Memory now',P&&info?.ram?`${Math.round(info.ram*P.r/100)} of ${info.ram} GB`:ytPst(P?P.r:null)],['Network now',ytFart()]].map(([n,v])=>`<div><span>${n}</span><strong>${v}</strong></div>`).join('')}</div>`};
// Når spillene var åpne den dagen, som [navn, start, slutt] i bolker. To økter tett etter hverandre er ett stykke.
function ytSpill(k){
  const m=ytMidnatt(k),slutt=ytMidnatt(k-1),SK=skjulteNavn(),R=[];
  for(const x of store.sess){if(!(x.e>m)||x.s>=slutt||catOf(x.n)!=='Spill'||SK.has(likt(x.n))||SK.has(likt(navnEkte(x.n))))continue;const a=(Math.max(x.s,m)-m)/YTBOLK,b=(Math.min(x.e,slutt)-m)/YTBOLK,f=R.findLast(r=>r[0]===x.n);if(f&&a-f[2]<3&&R.at(-1)===f)f[2]=Math.max(f[2],b);else R.push([x.n,a,b])}
  return R.sort((a,b)=>a[1]-b[1]);
}
// Strekene brytes der ingenting ble målt.
function ytStrek(G,f){
  const D=[];let r=[];for(const p of G.P){if(p[f]===null||r.length&&p.i-r.at(-1).i>2){if(r.length)D.push(r);r=[]}if(p[f]!==null)r.push(p)}if(r.length)D.push(r);
  return D.map(r=>{const L=r.map(p=>[G.x(p.i+.5)*10,250-p[f]*2.4].map(v=>+v.toFixed(1)));if(L.length===1)L.push([L[0][0]+2,L[0][1]]);return[`M${L.map(q=>q.join(' ')).join('L')}`,L[0][0],L.at(-1)[0]]});
}
function ytGraf(){
  const P=ytTall(ytDag),t=ytDagN(ytDag),bak=ytDag>1?`<button class="bt ytb0" data-do="ytuke">${ic('arrow-left')}Last 7 days</button>`:'';ytG=null;if(P.length<2)return`<section class="ytg">${hdr(t,'',bak)}${empty(ytDag?ytDag>1?'Nothing was tracked that day.':'Nothing was tracked yesterday.':'It fills in while you use the PC.')}</section>`;
  // Hele timer på begge sider, og minst fire timer, så noen få minutter ikke fyller hele bredden.
  let a=Math.floor(P[0].i/12)*12,b=Math.ceil((P.at(-1).i+1)/12)*12;const m=ytMidnatt(ytDag);if(b-a<48){b=Math.min(Math.round((ytMidnatt(ytDag-1)-m)/YTBOLK),a+48);a=Math.max(0,b-48)} // en dag har 23, 24 eller 25 timer
  const x=i=>(i-a)/(b-a)*100,S=ytSpill(ytDag).map(([n,s,e])=>[n,Math.max(a,s),Math.min(b,e)]).filter(r=>r[2]>r[1]),G=ytG={P,a,b,m,x,S},timer=(b-a)/12,steg=[1,2,3,4,6].find(s=>timer/s<=(($('main').clientWidth||900)<600?5:8))||6;
  const strek=(f,q,flate)=>ytStrek(G,f).map(([d,p,s])=>(flate?`<path class="ytfl" style="fill:${q}" d="${d}L${s} 250L${p} 250Z"/>`:'')+`<path class="ytst" style="stroke:${q}" d="${d}"/>`).join('');
  const T=[];for(let i=a;i<=b;i+=steg*12)T.push(`<s style="left:${x(i).toFixed(2)}%"${i===a?' class="f"':i===b?' class="s"':''}>${klok(m+i*YTBOLK)}</s>`);
  const c=ytSnitt(P,'c'),g=ytSnitt(P,'g');
  return`<section class="ytg">${hdr(t,'',`<div class="ytlg">${bak}<span><i style="--q:${YTF[0][1]}"></i>Processor<em>, ${ytPst(c)} on average</em></span>${g===null?'':`<span><i style="--q:${YTF[1][1]}"></i>Graphics<em>, ${ytPst(g)} on average</em></span>`}</div>`)}
  <div class="ytb" id="ytb" tabindex="0" role="img" aria-label="${t}, on average: processor ${ytPst(c)}${g===null?'':`, graphics ${ytPst(g)}`}"><svg viewBox="0 0 1000 250" preserveAspectRatio="none" aria-hidden="true">${[10,130,249.5].map(y=>`<path class="yth" d="M0 ${y}H1000"/>`).join('')}${strek('g',YTF[1][1],true)}${strek('c',YTF[0][1])}</svg><div class="ytt" aria-hidden="true">${T.join('')}</div>${S.length?`<div class="ytsl">${S.map(([n,s,e])=>`<span style="left:min(${x(s).toFixed(2)}%,100% - 24px);width:${(x(e)-x(s)).toFixed(2)}%" title="${esc(vis(n))}"><i>${ico(n)}<b class="el">${esc(vis(n))}</b></i></span>`).join('')}</div>`:''}${ymoRader(ytDag,a,b,x)}<div class="ytpk" id="ytpk" hidden><span><div class="yttx"></div></span></div></div></section>`;
}
// Snittet mens hvert spill var foran, alle dagene lagt sammen. Under fem minutter sier ingenting.
function ytSpillTall(){
  const M=new Map,SK=skjulteNavn();for(const d of Object.values(store.days))for(const n in d?.l||{}){const l=d.l[n];if(!(l?.[0]>0))continue;const s=M.get(n);M.set(n,s?s.map((v,i)=>i>4?Math.max(v,l[i]):v+l[i]):[...l])}
  return[...M].filter(([n,l])=>l[0]>=20&&catOf(n)==='Spill'&&!SK.has(likt(n))&&!SK.has(likt(navnEkte(n)))).sort((a,b)=>b[1][0]-a[1][0]).map(([n,l])=>({n,V:[[l[1]/l[0],l[5]],l[2]?[l[3]/l[2],l[6]]:null,[l[4]/l[0]]]}));
}
function ytSpillene(){
  const T=ymoTall();if(!T.length)ymoRec=false;if(ymoRec)return ymoSpillene(T);const R=ytSpillTall(),V=ytAlle?R:R.slice(0,YTSPILL);if(!R.length)return`<section>${hdr('In your games, all time','')}${empty('It fills in when you play.')}</section>`;
  return`<section class="ytsp">${hdr('In your games, all time','',`<div class="ytlg">${YTF.map(([n,q])=>`<span><i style="--q:${q}"></i>${n}</span>`).join('')}</div>${ymoValg(T)}`)}<ul>${V.map(r=>`<li><button class="ytrk" data-do="ytapne" data-id="${esc(r.n)}" aria-expanded="${r.n===ytApent}">${ico(r.n)}<b>${esc(vis(r.n))}</b>${ic('chevron-down')}</button>${r.V.map((v,i)=>`<span class="ytm" style="--q:${YTF[i][1]}" aria-label="${YTF[i][0]} ${v?ytPst(v[0]):'not measured'}"${v?.[1]?` data-tip="${YTF[i][0]}\t${ytPst(v[0])}\nHighest\t${ytPst(v[1])}"`:v?'':` data-tip="${YTF[i][0]}\tNot measured"`}><u>${v?`<i style="width:${Math.min(100,v[0]).toFixed(1)}%"></i>`:''}</u>${v?ytPst(v[0]):'–'}</span>`).join('')}${r.n===ytApent?ytKurve(r.n):''}</li>`).join('')}</ul>${R.length>YTSPILL?`<button class="bt" data-do="ytalle">${ytAlle?'Show less':`Show all ${R.length}`}</button>`:''}</section>`;
}
function ytside(){
  if(own)oqLes();ymoLes();const igaar=ytTall(1).length>1,uke=ytUkeHar();if(!uke)ytUke=false;if(!igaar&&ytDag===1)ytDag=0;queueMicrotask(ytVis);
  return['Performance','',`<div class="ss" role="group" aria-label="Day">${['Today','Yesterday'].map((n,i)=>`<button data-do="ytdag" data-id="${i}" aria-pressed="${!ytUke&&ytDag===i}"${i&&!igaar?' '+sperret(n,'Nothing tracked'):''}>${n}</button>`).join('')}<button data-do="ytuke" aria-pressed="${ytUke||ytDag>1}"${uke?'':' '+sperret('Week','Nothing tracked')}>Week</button></div>`,ytNaaTall()+(ytUke?ytUka():ytGraf())+ytSpillene()];
}
/* ---------- Opptaket fra det du peker på (Mathias valgte A 2.1.2027) ---------- */
// Opptaket som dekker de fem minuttene. En hel økt går foran et klipp. t er sekundet i opptaket der de fem minuttene begynner.
function ytOpptak(i){
  if(!ytG||!own)return null;const a=ytG.m+i*YTBOLK,b=a+YTBOLK,S=oqSkjult(),r=(OQL||[]).filter(o=>o.type!=='bilde'&&o.l>0&&S(o)&&o.s<b&&o.s+o.l*1e3>a+1e3).sort((p,q)=>(q.type==='okt')-(p.type==='okt')||q.l-p.l)[0];
  return r?{r,t:Math.max(0,(a-r.s)/1e3)}:null;
}
// Bildet er ruten i selve opptaket. Den hentes når pekeren står stille, og aldri mens et spill er foran. Filen slippes når boksen går bort.
let ytBi=null,ytBiT=0;
function ytBildeSlutt(){clearTimeout(ytBiT);const v=ytBi?.querySelector('video');ytBi?.remove();ytBi=null;if(v){v.removeAttribute('src');v.load()}}
function ytBilde(q,o){
  if(!o||playing()||ytBi?.dataset.borte===o.r.id&&ytBi.hidden){if(!o||playing())ytBildeSlutt();return}
  if(ytBi&&ytBi.dataset.id!==o.r.id)ytBildeSlutt();
  if(!ytBi){
    ytBi=document.createElement('div');ytBi.className='ytbi';ytBi.dataset.id=o.r.id;const W=ytBi,v=document.createElement('video');v.muted=true;v.preload='auto';v.disablePictureInPicture=true;W.append(v);
    v.addEventListener('error',()=>{if(ytBi!==W||!v.getAttribute('src'))return;W.dataset.borte=o.r.id;W.hidden=true;ytPlass()});for(const h of['loadeddata','seeked'])v.addEventListener(h,()=>{if(v.readyState>1&&!v.seeking)v.classList.add('inn')});
  }
  if(ytBi.parentElement!==q)q.prepend(ytBi);if(+ytBi.dataset.t===o.t)return;ytBi.dataset.t=o.t;clearTimeout(ytBiT);const v=ytBi.firstChild;
  ytBiT=setTimeout(()=>{if(!v.getAttribute('src'))v.src=`app://alt/opptak/${o.r.id}.mp4`;v.currentTime=Math.min(o.t,Math.max(0,o.r.l-.5))},120);
}
let ytValgt=null;
function ytSe(){const o=ytValgt;if(!o)return;ytBildeSlutt();kvFra=o.t;oqVis(o.r.id)}
/* ---------- Boksen når du peker på grafen ---------- */
// Boksen holder seg innenfor grafen, også med et langt navn.
function ytPlass(){const e=$('ytpk');if(!e||e.hidden)return;const q=e.firstChild,W=e.parentElement.clientWidth,x=e.offsetLeft;q.style.maxWidth=W+'px';q.style.translate='';const bak=e.classList.contains('ytbak'),v=bak?x-9-q.offsetWidth:x+9,ny=Math.max(0,Math.min(W-q.offsetWidth,v));if(ny!==v)q.style.translate=ny-v+'px';}
// ytPek er plassen i grafen fra 0 til 1. Den står når siden tegnes på nytt med musa på samme sted.
function ytVis(){
  const e=$('ytpk'),G=ytG;ytValgt=null;if(!e||!G||ytPek===null){if(e)e.hidden=true;$('ytb')?.classList.remove('ytse');return ytBildeSlutt()}
  const i=G.a+ytPek*(G.b-G.a),p=G.P.reduce((b,q)=>Math.abs(q.i+.5-i)<Math.abs(b.i+.5-i)?q:b),maalt=Math.abs(p.i+.5-i)<=1.5,s=G.S.find(r=>i>=r[1]&&i<=r[2]);
  e.hidden=false;e.style.left=(maalt?(p.i+.5-G.a)/(G.b-G.a):ytPek)*100+'%';e.classList.toggle('ytbak',ytPek>.68);
  const o=ytValgt=maalt?ytOpptak(p.i):null;$('ytb').classList.toggle('ytse',!!o);ytBilde(e.firstChild,o);
  e.querySelector('.yttx').innerHTML=`<b>${klok(G.m+(maalt?p.i:Math.floor(i))*YTBOLK)}${s?`, ${esc(vis(s[0]))}`:''}</b>${maalt?[['c',0],['g',1]].filter(([f])=>p[f]!==null).map(([f,j])=>`<span><i style="--q:${YTF[j][1]}"></i>${YTF[j][0]}<em>${p[f]}%</em></span>`).join(''):'<span>Not tracked</span>'}${ymoBoks(ytDag,maalt?p.i:Math.floor(i))}${o?`<strong>${ic('play')}Press to watch</strong>`:''}`;ytPlass();
  for(const u of e.querySelectorAll('u'))u.remove();if(maalt)for(const[f,j]of[['g',1],['c',0]])if(p[f]!==null)e.insertAdjacentHTML('beforeend',`<u style="--q:${YTF[j][1]};top:${250-p[f]*2.4}px"></u>`);
}
document.addEventListener('pointermove',e=>{
  const b=page==='ytelse'&&e.target.closest?.('#ytb');if(!b){if(ytPek!==null&&!document.activeElement?.matches('#ytb:focus-visible')){ytPek=null;ytVis()}return}
  const r=b.getBoundingClientRect();ytPek=Math.max(0,Math.min(1,(e.clientX-r.left)/r.width));ytVis();
},{passive:true});
document.addEventListener('keydown',e=>{
  if(e.target.id!=='ytb'||!ytG||!['ArrowLeft','ArrowRight','Home','End','Escape'].includes(e.key))return;e.preventDefault();const G=ytG,P=G.P,n=q=>(q.i+.5-G.a)/(G.b-G.a);
  if(e.key==='Escape')ytPek=null;else{const her=ytPek===null?-1:P.reduce((b,q,j)=>Math.abs(n(q)-ytPek)<Math.abs(n(P[b])-ytPek)?j:b,0),j=e.key==='Home'?0:e.key==='End'||her<0?P.length-1:Math.max(0,Math.min(P.length-1,her+(e.key==='ArrowLeft'?-1:1)));ytPek=n(P[j])}ytVis();
});
// Et trykk, eller Enter med tastaturet, åpner opptaket der. Ved berøring viser det første trykket boksen.
document.addEventListener('click',e=>{const b=e.target.closest?.('#ytb');if(!b||e.button)return;if(ytPek===null){const r=b.getBoundingClientRect();ytPek=Math.max(0,Math.min(1,(e.clientX-r.left)/r.width));return ytVis()}ytSe()});
document.addEventListener('keydown',e=>{if(e.target.id==='ytb'&&e.key==='Enter'&&ytValgt){e.preventDefault();ytSe()}});
document.addEventListener('focusout',e=>{if(e.target.id==='ytb'&&e.target.isConnected){ytPek=null;ytVis()}});
const YTDO={ytdag:i=>{ytUke=false;ytDag=+i;ytPek=null;draw()},ytalle:()=>{ytAlle=!ytAlle;draw()}};
// Kommer du hit fra menyen, begynner siden på i dag. Går du tilbake hit, står dagen, listen og stedet som du forlot dem (sted.js).
addEventListener('hashchange',()=>{ytDag=0;ytAlle=ymoRec=false;ytPek=null;ytBildeSlutt()});
