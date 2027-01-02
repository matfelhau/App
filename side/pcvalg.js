/* PC time, Overview: det ringen kan vise, og Most used som liste, kart eller hvor lenge du blir om gangen. Settes inn foran start.js av build.py. */
const pvHusk=(k,v)=>{try{localStorage.setItem('altmulig-'+k,v)}catch{}},pvLes=(k,L)=>{try{const v=localStorage.getItem('altmulig-'+k);return L.includes(v)?v:L[0]}catch{return L[0]}};
/* ---------- Dagene du drar over ---------- */
// Drar du over dager i grafen, gjelder ringen bare dem. [eldste, nyeste] i dager siden, eller null.
const pvMerket=()=>{if(page!=='pc-tid'||pcFane!=='pcover'||!merke||!GRAF||merke.id!==grafId())return null;const[i,j]=[merke.i,merke.j].sort((a,b)=>a-b);return[GRAF[i].a,Math.max(0,GRAF[j].b)]};
const pvDager=(a,e)=>{const t=k=>!k?'today':fmt(dayAt(k),{weekday:'short',day:'numeric',month:'short'});return a===e?t(a):`${t(a)} ${a-e===1?'and':'to'} ${t(e)}`};
let pvSist='';
function pvFolg(){
  const m=pvMerket(),id=m?m.join():'',s=$('plot')?.closest('.r')?.lastElementChild;if(id===pvSist||page!=='pc-tid'||pcFane!=='pcover'||!s||s.contains($('plot')))return;pvSist=id;s.innerHTML=pcUtvalg(ringen);
}
/* ---------- Det ringen viser ---------- */
const PVRING=[['del','Share'],['start','When it starts'],['linje','When it starts, as a line'],['ti','Of ten hours']],PVVENT=3,PVUKER=56;
let pvRing=pvLes('pcring',PVRING.map(x=>x[0]));
const pvRingKnapp=()=>`<button class="bt" data-do="pvring" aria-haspopup="menu" aria-label="Change what this shows">${{del:'Share',start:'Start',linje:'Start',ti:'Ten hours'}[pvRing]}${ic('chevron-down')}</button>`;
// Når hver type vanligvis begynner: det midterste klokkeslettet av dagene den var i bruk, i timer fra midnatt.
function pvStart(){
  const T=new Map;let dager=0;for(let k=Math.min(age(),PVUKER);k>=0;k--){const q=dayAt(k),S=pbForstType(key(q));if(!S)continue;if(Object.keys(S).length)dager++;const D=new Map;for(const c in S){if(pcUt.has(c))continue;const n=pcSam?.includes(c)?pcSam[0]:c;if(!(D.get(n)<=S[c]))D.set(n,S[c])}for(const[c,t]of D)(T.get(c)||T.set(c,[]).get(c)).push(dagTime(q,t))}
  return{dager,T:new Map([...T].filter(([,L])=>L.length>=PVVENT).map(([c,L])=>[c,pdMed(L)]))};
}
function pvLinje(C){
  const{dager,T}=pvStart(),R=C.map(([c])=>[pcSam?.includes(c)?pcSam[0]:c,c]).filter(([n])=>T.has(n)).map(([n,c])=>[c,T.get(n)]).sort((a,b)=>a[1]-b[1]);if(!R.length)return empty(`It comes after ${PVVENT} days with exact times. ${Math.min(dager,PVVENT)} of ${PVVENT}.`);
  // Avstanden mellom to typer følger tiden mellom dem, men er aldri så liten at de dekker hverandre.
  const lo=R[0][1],hi=R.at(-1)[1],H=Math.max(0,330-R.length*36);let sist=lo;return`<div class="pvl">${R.map(([c,t],i)=>{const m=i&&hi>lo?(t-sist)/(hi-lo)*H:0;sist=t;return`<div class="${ringF(c)}" style="margin-top:${m.toFixed(0)}px"><em>${pdKl(t)}</em><i></i><b>${esc(pcTypeN(c))}</b></div>`}).join('')}</div>`;
}
// Av ti timer på PC-en: måned for måned, uke for uke, eller dag for dag når det er målt lite.
function pvTi(C){
  const N=age()+1,g=N>=90?'m':N>=14?'u':'d',P=[];if(N<2)return empty('It comes tomorrow.');
  if(g==='m'){const G=new Map;for(let k=Math.min(age(),364);k>=0;k--){const m=mkey(+dayAt(k)),x=G.get(m);if(x)x.b=k;else G.set(m,{a:k,b:k,l:fmt(dayAt(k),{month:'short'}),full:fmt(dayAt(k),{month:'long',year:'numeric'})})}P.push(...G.values())}
  else if(g==='u'){const dow=pdUkedag(0);for(let i=Math.floor((N-1+6-dow)/7);i>=0;i--){const b=i?dow+1+(i-1)*7:0,a=Math.min(age(),dow+i*7);P.push({a,b,l:fmt(dayAt(a),SH),full:`Week from ${fmt(dayAt(a),SH)}`})}}
  else for(let k=age();k>=0;k--)P.push({a:k,b:k,l:k?fmt(dayAt(k),{weekday:'short'}):'Today',full:near(k)});
  const V=C.filter(([c])=>c!=='Annet').slice(0,4),tot=P.map(p=>span(p.a,p.b,'')),brukt=P.map((p,i)=>i).filter(i=>tot[i]>=1);if(brukt.length<2)return empty('It comes when you have used the PC on two days.');
  const D=V.map(([c])=>P.map((p,i)=>tot[i]>=1?span(p.a,p.b,pcTypeF(c))/tot[i]*10:null)),rest=C.length>V.length?P.map((p,i)=>tot[i]>=1?Math.max(0,10-add(D.map(d=>d[i]))):null):null,S=[...V.map(([c],i)=>({n:pcTypeN(c),t:c,f:`var(--${ringF(c)==='an'?'mut':ringF(c)})`,k:ringF(c),D:D[i]})),...(rest?[{n:'Everything else',t:'',f:'var(--mut)',k:'an',D:rest}]:[])],h=v=>nf(v,1)+' h',siste=brukt.at(-1);
  return linjer(S,P,{vis:h,tid:false,kl:'pvt',aks:v=>v+' h'})+`<div class="pvn">${S.map(s=>`<div class="${s.k}"><i></i><b class="el">${esc(s.n)}</b><span>${h(s.D[siste])}</span></div>`).join('')}</div>`;
}
/* ---------- Most used ---------- */
const PVVIS=[['l','List'],['k','Map'],['g','At a time']];let pvVis=pvLes('pcvis',PVVIS.map(x=>x[0])),pvType='',pvBort='';
const pvVelg=()=>`<div class="ss" role="group" aria-label="View">${PVVIS.map(([k,t])=>`<button data-do="pvvis" data-id="${k}" aria-pressed="${pvVis===k}">${t}</button>`).join('')}</div>`;
// Søket gjelder listen, så den kommer fram når du skriver.
const pvInnhold=()=>pq.trim()||pvVis==='l'?progListe():pvVis==='k'?pvKart():pvGang();
// Bredden av en tekst i kartet, målt med den samme skriften.
let pvLerret=null;
const pvBredde=(t,vekt=500,px=13.5)=>{pvLerret||=document.createElement('canvas').getContext('2d');pvLerret.font=`${vekt} ${px}px ${getComputedStyle(document.body).fontFamily}`;return pvLerret.measureText(t).width*1.03+1};
// Ruter der hver er stor nok til det som skal stå i den: de minste får større flate til passer(rute) sier ja for alle. Går det ikke, er svaret null.
function pvRuter(L,forhold,passer){
  const tot=add(L.map(x=>x[1]));for(let gulv=.05;;gulv+=.02){const g=Math.min(gulv,1/L.length),R=bsRuter(rank(new Map(L.map(([n,m])=>[n,Math.max(m,tot*g)]))),0,0,100,100,forhold);if(R.every(passer))return R;if(g===1/L.length)return null}
}
// Programmene i én type. Det som ikke får plass til et ikon, samles i en rute som åpner typen.
const PVMER='\u0000mer',PVMIN=48;
function pvProgram(L,w,h,maks){
  const f=Math.max(.2,w/Math.max(20,h));for(let k=Math.min(maks,L.length);k>0;k--){const V=L.slice(0,k),rest=add(L.slice(k).map(x=>x[1]));if(rest)V.push([PVMER,rest]);const R=pvRuter(V,f,r=>r.w/100*w>=PVMIN&&r.h/100*h>=PVMIN);if(R)return R.map(r=>r.n===PVMER?{...r,ant:L.length-k}:r)}
  return[{n:L[0][0],x:0,y:0,w:100,h:100,til:L.length-1}]; // Ikke plass til en rute for resten: da står det når du peker.
}
// Kartet: flaten er tiden. Først typene, og så programmene i hver type.
function pvKart(){
  const dg=pcDagK(),e=dg<0?pB():dg,N=dg<0?len():1,a=e+N-1,G=new Map;for(const[n,m]of rank(group(a,e,'','a')))if(m>=1){const c=catOf(n);(G.get(c)||G.set(c,[]).get(c)).push([n,m])}if(!G.size)return empty(dg<0?'It fills in while you use the PC.':'The PC was not used then.');if(pvType&&!G.has(pvType))pvType='';
  const W=($('main').clientWidth||900)-44,H=W<620?520:430,sum=c=>add(G.get(c).map(x=>x[1])),tot=add([...G.keys()].map(sum)),hode=c=>pvBredde(visT(c),500,13)+22;
  const TT=pvType?[[pvType,1]]:[...G.keys()].map(c=>[c,sum(c)]),plass=(b,hoy)=>t=>t.w/100*W-6>=Math.max(b,hode(t.n))&&t.h/100*H-32>=hoy,R=pvRuter(TT,W/H,plass(112,60))||pvRuter(TT,W/H,plass(PVMIN,PVMIN))||bsRuter(rank(new Map(TT)),0,0,100,100,W/H);
  const rute=(r,w,h,c)=>{
    const sted=`left:${nf2(r.x)}%;top:${nf2(r.y)}%;width:${nf2(r.w)}%;height:${nf2(r.h)}%`,bw=r.w/100*w,bh=r.h/100*h;if(r.n===PVMER)return`<button class="mer" ${pvType?'data-do="pvvis" data-id="l"':`data-do="pvtype" data-id="${esc(c)}"`} style="${sted}" aria-label="${r.ant} more in ${esc(visT(c))}">+${r.ant}</button>`;
    const spill=catOf(r.n)==='Spill',x=spill&&medNavn(r.n),bi=x&&spillBilde(x),m=G.get(c).find(q=>q[0]===r.n)[1],navn=vis(r.n),fri=bw-(bh<56?55:59),en=pvBredde(navn)<=fri,to=!en&&bh>=66&&/ /.test(navn)&&navn.split(' ').every(o=>pvBredde(o)<=fri)&&pvBredde(navn)<=fri*1.7,tid=(en&&bh>=62||to&&bh>=84)&&pvBredde(dur(m),400)<=fri,soy=pvType&&N>1&&N<=14&&bw>=190&&bh>=130;if(bi)VIST.set(x.id,x);
    return`<a href="${progAdr(r.n)}" class="${bi?'bi1':''} ${bh<56?'lav':''}" style="${sted};--q:${pkFarge(r.n)}" aria-label="${esc(`${navn}, ${dur(m)}${r.til?`, and ${r.til} more in ${visT(c)}`:''}`)}" data-tip="${esc(`${navn}\t${dur(m)}\nShare of your PC time\t${pcAndel(m,tot)}${r.til?`\nAlso in ${visT(c)}\t${r.til} more`:''}`)}">${bi?spillPynt(x):''}<div>${ico(r.n)}${en||to?`<span><b${to?' class="to"':''}>${esc(navn)}</b>${tid?`<em>${dur(m)}</em>`:''}</span>`:''}</div>${soy?(D=>{const M=Math.max(...D,1);return`<p aria-hidden="true">${D.map(v=>`<i style="height:${v<1?2:Math.max(4,v/M*56).toFixed(0)}px"></i>`).join('')}</p>`})(Array.from({length:N},(_,i)=>mins(a-i,'a:'+r.n))):''}</a>`};
  // Tiden går ned på en skjult linje når den ikke får plass ved siden av navnet, så de aldri ligger oppå hverandre. Da står den når du peker.
  return`<div class="pvk" style="height:${H}px">${R.map(t=>{const L=G.get(t.n),s=sum(t.n),w=t.w/100*W-6,h=t.h/100*H-32,tid=hode(t.n)+7+pvBredde(dur(s),400,13)<=w;return`<div class="${hueC(t.n)}" style="left:${nf2(t.x)}%;top:${nf2(t.y)}%;width:${nf2(t.w)}%;height:${nf2(t.h)}%"><button data-do="pvtype" data-id="${pvType?'':esc(t.n)}" aria-label="${pvType?'Show the whole map':`Only ${esc(visT(t.n))}, ${dur(s)}`}" ${tid?'':`data-tip="${esc(`${visT(t.n)}\t${dur(s)}`)}"`}>${pvType?ic('arrow-left'):'<i></i>'}<b>${esc(visT(t.n))}</b>${tid?`<span class="m">${dur(s)}</span>`:''}</button><div>${pvProgram(L,w,h,pvType?14:8).map(r=>rute(r,w,h,t.n)).join('')}</div></div>`}).join('')}</div>`;
}
/* Trykker du på en type, vokser programmene fra de små rutene sine til hele kartet, og resten tones bort under dem. Tilbake går samme vei (Mathias valgte A 2.1.2027, an-kartzoom). */
// Typen kjennes på navnet sitt og programmet på adressen. Kopiene som toner bort (.glut) er med for seg, så et nytt trykk midt i går videre derfra det står.
const PVKT={duration:440,easing:'cubic-bezier(.32,.72,0,1)'},pvkDeler=o=>[...o.children].filter(e=>!e.matches('.glut')).map(e=>[e.querySelector('button>b').textContent,e]),pvkHele=o=>!!o.querySelector(':scope>div:not(.glut)>button:not([data-id=""])'),pvkSe=e=>+getComputedStyle(e).opacity,pvkRuter=e=>[...e.querySelectorAll('a')].map(a=>[a.getAttribute('href'),a]);
function pvkFor(){
  const o=document.querySelector('#view .pvk');if(!o)return null;const K=[...o.querySelectorAll(':scope>.glut')].filter(k=>k.getAnimations().length),D=pvkDeler(o);
  return{o,r:o.getBoundingClientRect(),hele:pvkHele(o),K,ko:new Map(K.flatMap(k=>pvkRuter(k).map(([h,a])=>[h,pvkSe(k)*pvkSe(a)]))),D:new Map(D.map(([n,e])=>[n,{e,o:pvkSe(e),G:glGaar(e)}])),A:new Map(D.flatMap(([,e])=>pvkRuter(e).map(([h,a])=>[h,{r:a.getBoundingClientRect(),o:pvkSe(a),G:glGaar(a)}])))};
}
function pvkGli(F){
  const o=document.querySelector('#view .pvk');if(!F||!o||o===F.o)return;const hele=pvkHele(o),D=pvkDeler(o);
  // Tegnes siden på nytt imens, går alt videre derfra, også det som toner bort.
  if(hele===F.hele){for(const[n,e]of D){glVidere(e,F.D.get(n)?.G||[]);for(const[h,a]of pvkRuter(e))glVidere(a,F.A.get(h)?.G||[])}o.append(...F.K);return}
  if(!glFersk())return;const typen=hele?[...F.D.keys()][0]:D[0][0],O=o.getBoundingClientRect(),inn=(x,delay=200)=>[[{opacity:x},{opacity:1}],x?{duration:240}:{duration:240,delay,fill:'backwards'}],S=[],igjen=new Set;
  for(const[n,e]of D){
    if(n!==typen){S.push([e,...inn(F.ko.get(pvkRuter(e)[0]?.[0])||0,60)]);continue}S.push([e,[{zIndex:1},{zIndex:1}],PVKT]);const p=e.lastElementChild.getBoundingClientRect();
    for(const[h,a]of pvkRuter(e)){const f=F.A.get(h);if(!f){S.push([a,...inn(F.ko.get(h)||0)]);continue}igjen.add(h);const r=a.getBoundingClientRect(),P=(r,l,t)=>({left:r.left-l+'px',top:r.top-t+'px',width:r.width+'px',height:r.height+'px'});
      S.push([a,[{...P(f.r,F.r.left-O.left+p.left,F.r.top-O.top+p.top),opacity:f.o},{...P(r,p.left,p.top),opacity:1}],PVKT])}
  }
  // Det som ikke er med videre, blir liggende under og toner bort.
  for(const{e,o:x}of F.D.values()){for(const[h,a]of pvkRuter(e))if(igjen.has(h))a.remove();else if(F.A.get(h)?.o<1)a.style.opacity=F.A.get(h).o;if(!e.lastElementChild.childElementCount)continue;e.firstElementChild.style.visibility='hidden';glUt(e,o,{k:[{opacity:x},{opacity:0}],tid:240,easing:GLK})}
  for(const[e,K,T]of S)glSpill(e,K,T);
}
// Hvor lenge du blir om gangen, av gangene og tiden på dager med nøyaktige tider. S er {program: [ganger, minutter]}.
function pvGanger(){
  const dg=pcDagK(),e=dg<0?pB():dg,a=dg<0?Math.min(age(),e+len()-1,e+PVUKER-1):dg,S={};for(let k=a;k>=e;k--){const D=pbDag(key(dayAt(k)));if(D)for(const n in D){const s=S[n]||=[0,0];s[0]+=D[n][0];s[1]+=D[n][1]/60}}return S;
}
function pvGang(){
  const S=pvGanger(),R=Object.entries(S).filter(([n,[g,m]])=>g>=2&&m>=5&&!pcUt.has(catOf(n))&&(!pcBare||catOf(n)===pcBare)).sort((a,b)=>b[1][1]-a[1][1]).slice(0,($('main').clientWidth||900)<620?6:10).map(([n,[g,m]])=>({n,g,m:m/g})).sort((a,b)=>a.m-b.m);if(!R.length)return empty('MAYA needs the exact times to tell. It fills in while you use the PC.');
  const M=Math.max(...R.map(r=>r.m));return`<div class="pvg" style="--n:${R.length}">${R.map(r=>`<a href="${progAdr(r.n)}" style="--q:${pkFarge(r.n)}" data-tip="${esc(`${vis(r.n)}\nEach time you open it\t${dur(r.m)}\nOpened\t${fl(r.g,'time')}`)}"><span>${dur(r.m)}</span><u style="height:${Math.max(4,r.m/M*190).toFixed(0)}px"></u>${ico(r.n)}</a>`).join('')}</div>`;
}
// Én linje når noe i dag er mest på lenge. Samme regel som What stands out: ikke oftere enn hver fjerde dag, og minst en måned målt.
function pvStorst(){
  if(pB()||age()+1<utMin||pvBort===key(dayAt(0)))return'';const før=utPer;utPer='';try{const x=utRader(0,false).find(x=>x.en>=4&&(x.siden<0||x.siden>=14)&&x.m>=30&&!pcUt.has(catOf(x.n))&&(!pcBare||catOf(x.n)===pcBare));return x?`<div class="pvs" style="--q:${pkFarge(x.n)}">${ico(x.n)}<p><b>${dur(x.m)} ${utMed(x.n)} ${tilProg(x.n)} today</b> <span class="m">${utSist(x)}</span></p><button class="bt ikon" data-do="pvbort" aria-label="Hide this">${ic('x')}</button></div>`:''}finally{utPer=før}
}
const PVDO={
  pvring:()=>{const r=document.querySelector('[data-do=pvring]').getBoundingClientRect();meny(PVRING.map(([k,t])=>['',t,()=>{pvRing=k;pvHusk('pcring',k);draw()},{valgt:k===pvRing}]),r.right-230,r.bottom+6)},
  pvvis:k=>{pvVis=k;pvType='';pq='';pvHusk('pcvis',k);draw()},pvtype:c=>{pvType=c;draw()},pvbort:()=>{pvBort=key(dayAt(0));draw()},
  pvmerkbort:()=>{merke=null;tegnMerke()}
};
addEventListener('hashchange',e=>{pvSist='';if(pcNy(e))pvType=''});
