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
  const P=ytTall(ytDag),t=ytDag?'Yesterday':'Today';ytG=null;if(P.length<2)return`<section class="ytg">${hdr(t,'')}${empty(ytDag?'Nothing was tracked yesterday.':'It fills in while you use the PC.')}</section>`;
  // Hele timer på begge sider, og minst fire timer, så noen få minutter ikke fyller hele bredden.
  let a=Math.floor(P[0].i/12)*12,b=Math.ceil((P.at(-1).i+1)/12)*12;const m=ytMidnatt(ytDag);if(b-a<48){b=Math.min(Math.round((ytMidnatt(ytDag-1)-m)/YTBOLK),a+48);a=Math.max(0,b-48)} // en dag har 23, 24 eller 25 timer
  const x=i=>(i-a)/(b-a)*100,S=ytSpill(ytDag).map(([n,s,e])=>[n,Math.max(a,s),Math.min(b,e)]).filter(r=>r[2]>r[1]),G=ytG={P,a,b,m,x,S},timer=(b-a)/12,steg=[1,2,3,4,6].find(s=>timer/s<=(($('main').clientWidth||900)<600?5:8))||6;
  const strek=(f,q,flate)=>ytStrek(G,f).map(([d,p,s])=>(flate?`<path class="ytfl" style="fill:${q}" d="${d}L${s} 250L${p} 250Z"/>`:'')+`<path class="ytst" style="stroke:${q}" d="${d}"/>`).join('');
  const T=[];for(let i=a;i<=b;i+=steg*12)T.push(`<s style="left:${x(i).toFixed(2)}%"${i===a?' class="f"':i===b?' class="s"':''}>${klok(m+i*YTBOLK)}</s>`);
  const c=ytSnitt(P,'c'),g=ytSnitt(P,'g');
  return`<section class="ytg">${hdr(t,'',`<div class="ytlg"><span><i style="--q:${YTF[0][1]}"></i>Processor<em>, ${ytPst(c)} on average</em></span>${g===null?'':`<span><i style="--q:${YTF[1][1]}"></i>Graphics<em>, ${ytPst(g)} on average</em></span>`}</div>`)}
  <div class="ytb" id="ytb" tabindex="0" role="img" aria-label="${t}, on average: processor ${ytPst(c)}${g===null?'':`, graphics ${ytPst(g)}`}"><svg viewBox="0 0 1000 250" preserveAspectRatio="none" aria-hidden="true">${[10,130,249.5].map(y=>`<path class="yth" d="M0 ${y}H1000"/>`).join('')}${strek('g',YTF[1][1],true)}${strek('c',YTF[0][1])}</svg><div class="ytt" aria-hidden="true">${T.join('')}</div>${S.length?`<div class="ytsl">${S.map(([n,s,e])=>`<span style="left:min(${x(s).toFixed(2)}%,100% - 24px);width:${(x(e)-x(s)).toFixed(2)}%" title="${esc(vis(n))}"><i>${ico(n)}<b class="el">${esc(vis(n))}</b></i></span>`).join('')}</div>`:''}<div class="ytpk" id="ytpk" hidden><span></span></div></div></section>`;
}
// Snittet mens hvert spill var foran, alle dagene lagt sammen. Under fem minutter sier ingenting.
function ytSpillTall(){
  const M=new Map,SK=skjulteNavn();for(const d of Object.values(store.days))for(const n in d?.l||{}){const l=d.l[n];if(!(l?.[0]>0))continue;const s=M.get(n);M.set(n,s?s.map((v,i)=>i>4?Math.max(v,l[i]):v+l[i]):[...l])}
  return[...M].filter(([n,l])=>l[0]>=20&&catOf(n)==='Spill'&&!SK.has(likt(n))&&!SK.has(likt(navnEkte(n)))).sort((a,b)=>b[1][0]-a[1][0]).map(([n,l])=>({n,V:[[l[1]/l[0],l[5]],l[2]?[l[3]/l[2],l[6]]:null,[l[4]/l[0]]]}));
}
function ytSpillene(){
  const R=ytSpillTall(),V=ytAlle?R:R.slice(0,YTSPILL);if(!R.length)return`<section>${hdr('In your games, all time','')}${empty('It fills in when you play.')}</section>`;
  return`<section class="ytsp">${hdr('In your games, all time','',`<div class="ytlg">${YTF.map(([n,q])=>`<span><i style="--q:${q}"></i>${n}</span>`).join('')}</div>`)}<ul>${V.map(r=>`<li>${ico(r.n)}<b>${tilSpill(r.n)}</b>${r.V.map((v,i)=>`<span class="ytm" style="--q:${YTF[i][1]}" aria-label="${YTF[i][0]} ${v?ytPst(v[0]):'not measured'}"${v?.[1]?` data-tip="${YTF[i][0]}\t${ytPst(v[0])}\nHighest\t${ytPst(v[1])}"`:v?'':` data-tip="${YTF[i][0]}\tNot measured"`}><u>${v?`<i style="width:${Math.min(100,v[0]).toFixed(1)}%"></i>`:''}</u>${v?ytPst(v[0]):'–'}</span>`).join('')}</li>`).join('')}</ul>${R.length>YTSPILL?`<button class="bt" data-do="ytalle">${ytAlle?'Show less':`Show all ${R.length}`}</button>`:''}</section>`;
}
function ytside(){
  const igaar=ytTall(1).length>1;if(!igaar)ytDag=0;queueMicrotask(ytVis);
  return['Performance','',`<div class="ss" role="group" aria-label="Day">${['Today','Yesterday'].map((n,i)=>`<button data-do="ytdag" data-id="${i}" aria-pressed="${ytDag===i}"${i&&!igaar?' '+sperret(n,'Nothing tracked'):''}>${n}</button>`).join('')}</div>`,ytNaaTall()+ytGraf()+ytSpillene()];
}
/* ---------- Boksen når du peker på grafen ---------- */
// ytPek er plassen i grafen fra 0 til 1. Den står når siden tegnes på nytt med musa på samme sted.
function ytVis(){
  const e=$('ytpk'),G=ytG;if(!e)return;if(!G||ytPek===null){e.hidden=true;return}
  const i=G.a+ytPek*(G.b-G.a),p=G.P.reduce((b,q)=>Math.abs(q.i+.5-i)<Math.abs(b.i+.5-i)?q:b),maalt=Math.abs(p.i+.5-i)<=1.5,s=G.S.find(r=>i>=r[1]&&i<=r[2]);
  e.hidden=false;e.style.left=(maalt?(p.i+.5-G.a)/(G.b-G.a):ytPek)*100+'%';e.classList.toggle('ytbak',ytPek>.68);
  e.firstChild.innerHTML=`<b>${klok(G.m+(maalt?p.i:Math.floor(i))*YTBOLK)}${s?`, ${esc(vis(s[0]))}`:''}</b>${maalt?[['c',0],['g',1]].filter(([f])=>p[f]!==null).map(([f,j])=>`<span><i style="--q:${YTF[j][1]}"></i>${YTF[j][0]}<em>${p[f]}%</em></span>`).join(''):'<span>Not tracked</span>'}`;
  // Boksen holder seg innenfor grafen, også med et langt navn.
  const q=e.firstChild,W=e.parentElement.clientWidth,x=e.offsetLeft;q.style.maxWidth=W+'px';q.style.translate='';const bak=e.classList.contains('ytbak'),v=bak?x-9-q.offsetWidth:x+9,ny=Math.max(0,Math.min(W-q.offsetWidth,v));if(ny!==v)q.style.translate=ny-v+'px';
  for(const u of e.querySelectorAll('u'))u.remove();if(maalt)for(const[f,j]of[['g',1],['c',0]])if(p[f]!==null)e.insertAdjacentHTML('beforeend',`<u style="--q:${YTF[j][1]};top:${250-p[f]*2.4}px"></u>`);
}
document.addEventListener('pointermove',e=>{
  const b=page==='ytelse'&&e.target.closest?.('#ytb');if(!b){if(ytPek!==null&&document.activeElement?.id!=='ytb'){ytPek=null;ytVis()}return}
  const r=b.getBoundingClientRect();ytPek=Math.max(0,Math.min(1,(e.clientX-r.left)/r.width));ytVis();
},{passive:true});
document.addEventListener('keydown',e=>{
  if(e.target.id!=='ytb'||!ytG||!['ArrowLeft','ArrowRight','Home','End','Escape'].includes(e.key))return;e.preventDefault();const G=ytG,P=G.P,n=q=>(q.i+.5-G.a)/(G.b-G.a);
  if(e.key==='Escape')ytPek=null;else{const her=ytPek===null?-1:P.reduce((b,q,j)=>Math.abs(n(q)-ytPek)<Math.abs(n(P[b])-ytPek)?j:b,0),j=e.key==='Home'?0:e.key==='End'||her<0?P.length-1:Math.max(0,Math.min(P.length-1,her+(e.key==='ArrowLeft'?-1:1)));ytPek=n(P[j])}ytVis();
});
document.addEventListener('focusout',e=>{if(e.target.id==='ytb'&&e.target.isConnected){ytPek=null;ytVis()}});
const YTDO={ytdag:i=>{ytDag=+i;ytPek=null;draw()},ytalle:()=>{ytAlle=!ytAlle;draw()}};
// Åpner du et spill herfra og går tilbake, står siden som du forlot den: dagen, hele listen og stedet. Kommer du hit fra menyen, begynner den på i dag. oktNk og oktNokkel (oktpek.js) er plassen i historikken du forlot, og den du er på.
const ytSteder=new Map;
addEventListener('hashchange',e=>{
  const fra=new URL(e.oldURL||location.href).hash,til=location.hash;if(fra===til)return;
  if(fra==='#ytelse'&&page==='ytelse'&&oktNk)ytSteder.set(oktNk,[key(dayAt(ytDag)),ytAlle,faRuller().scrollTop]);ytDag=0;ytAlle=false;ytPek=null;
  const s=til==='#ytelse'&&ytSteder.get(oktNokkel());if(!s)return;ytDag=s[0]===key(dayAt(1))?1:0;ytAlle=s[1];if(s[2])setTimeout(()=>{if(page==='ytelse')faRuller().scrollTo({top:s[2],behavior:'instant'})});
});
