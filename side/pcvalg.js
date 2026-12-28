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
  const T=new Map;let dager=0;for(let k=Math.min(age(),PVUKER);k>=0;k--){const q=dayAt(k),S=pbForstType(key(q));if(!S)continue;if(Object.keys(S).length)dager++;const D=new Map;for(const c in S){if(pcUt.has(c))continue;const n=pcSam?.includes(c)?pcSam[0]:c;if(!(D.get(n)<=S[c]))D.set(n,S[c])}for(const[c,t]of D)(T.get(c)||T.set(c,[]).get(c)).push((t-+q)/36e5)}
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
  const D=V.map(([c])=>P.map((p,i)=>tot[i]>=1?span(p.a,p.b,pcTypeF(c))/tot[i]*10:null)),rest=C.length>V.length?P.map((p,i)=>tot[i]>=1?Math.max(0,10-add(D.map(d=>d[i]))):null):null,S=[...V.map(([c],i)=>({n:pcTypeN(c),f:`var(--${ringF(c)==='an'?'mut':ringF(c)})`,k:ringF(c),D:D[i]})),...(rest?[{n:'Everything else',f:'var(--mut)',k:'an',D:rest}]:[])],h=v=>nf(v,1)+' h',siste=brukt.at(-1);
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
  return[{n:L[0][0],x:0,y:0,w:100,h:100}];
}
// Kartet: flaten er tiden. Først typene, og så programmene i hver type.
function pvKart(){
  const e=pB(),N=len(),a=e+N-1,G=new Map;for(const[n,m]of rank(group(a,e,'','a')))if(m>=1){const c=catOf(n);(G.get(c)||G.set(c,[]).get(c)).push([n,m])}if(!G.size)return empty('It fills in while you use the PC.');if(pvType&&!G.has(pvType))pvType='';
  const W=($('main').clientWidth||900)-44,H=W<620?520:430,sum=c=>add(G.get(c).map(x=>x[1])),tot=add([...G.keys()].map(sum)),hode=c=>pvBredde(visT(c),500,13)+22;
  const TT=pvType?[[pvType,1]]:[...G.keys()].map(c=>[c,sum(c)]),plass=(b,hoy)=>t=>t.w/100*W-6>=Math.max(b,hode(t.n))&&t.h/100*H-32>=hoy,R=pvRuter(TT,W/H,plass(112,60))||pvRuter(TT,W/H,plass(PVMIN,PVMIN))||bsRuter(rank(new Map(TT)),0,0,100,100,W/H);
  const rute=(r,w,h,c)=>{
    const sted=`left:${nf2(r.x)}%;top:${nf2(r.y)}%;width:${nf2(r.w)}%;height:${nf2(r.h)}%`,bw=r.w/100*w,bh=r.h/100*h;if(r.n===PVMER)return`<button class="mer" ${pvType?'data-do="pvvis" data-id="l"':`data-do="pvtype" data-id="${esc(c)}"`} style="${sted}" aria-label="${r.ant} more in ${esc(visT(c))}">+${r.ant}</button>`;
    const spill=catOf(r.n)==='Spill',x=spill&&medNavn(r.n),bi=x&&spillBilde(x),m=G.get(c).find(q=>q[0]===r.n)[1],navn=vis(r.n),fri=bw-(bh<56?55:59),en=pvBredde(navn)<=fri,to=!en&&bh>=66&&/ /.test(navn)&&navn.split(' ').every(o=>pvBredde(o)<=fri)&&pvBredde(navn)<=fri*1.7,tid=(en&&bh>=62||to&&bh>=84)&&pvBredde(dur(m),400)<=fri,soy=pvType&&N>1&&N<=14&&bw>=190&&bh>=130;if(bi)VIST.set(x.id,x);
    return`<a href="${progAdr(r.n)}" class="${bi?'bi1':''} ${bh<56?'lav':''}" style="${sted};--q:${pkFarge(r.n)}" aria-label="${esc(`${navn}, ${dur(m)}`)}" data-tip="${esc(`${navn}\t${dur(m)}\nShare of your PC time\t${pcAndel(m,tot)}`)}">${bi?spillPynt(x):''}<div>${ico(r.n)}${en||to?`<span><b${to?' class="to"':''}>${esc(navn)}</b>${tid?`<em>${dur(m)}</em>`:''}</span>`:''}</div>${soy?(D=>{const M=Math.max(...D,1);return`<p aria-hidden="true">${D.map(v=>`<i style="height:${v<1?2:Math.max(4,v/M*56).toFixed(0)}px"></i>`).join('')}</p>`})(Array.from({length:N},(_,i)=>mins(a-i,'a:'+r.n))):''}</a>`};
  // Tiden går ned på en skjult linje når den ikke får plass ved siden av navnet, så de aldri ligger oppå hverandre. Da står den når du peker.
  return`<div class="pvk" style="height:${H}px">${R.map(t=>{const L=G.get(t.n),s=sum(t.n),w=t.w/100*W-6,h=t.h/100*H-32,tid=hode(t.n)+7+pvBredde(dur(s),400,13)<=w;return`<div class="${hueC(t.n)}" style="left:${nf2(t.x)}%;top:${nf2(t.y)}%;width:${nf2(t.w)}%;height:${nf2(t.h)}%"><button data-do="pvtype" data-id="${pvType?'':esc(t.n)}" aria-label="${pvType?'Show the whole map':`Only ${esc(visT(t.n))}, ${dur(s)}`}" ${tid?'':`data-tip="${esc(`${visT(t.n)}\t${dur(s)}`)}"`}>${pvType?ic('arrow-left'):'<i></i>'}<b>${esc(visT(t.n))}</b>${tid?`<span class="m">${dur(s)}</span>`:''}</button><div>${pvProgram(L,w,h,pvType?14:8).map(r=>rute(r,w,h,t.n)).join('')}</div></div>`}).join('')}</div>`;
}
// Hvor lenge du blir om gangen, av gangene og tiden på dager med nøyaktige tider. S er {program: [ganger, minutter]}.
function pvGanger(){
  const e=pB(),a=Math.min(age(),e+len()-1,e+PVUKER-1),S={};for(let k=a;k>=e;k--){const D=pbDag(key(dayAt(k)));if(D)for(const n in D){const s=S[n]||=[0,0];s[0]+=D[n][0];s[1]+=D[n][1]/60}}return S;
}
function pvGang(){
  const S=pvGanger(),R=Object.entries(S).filter(([n,[g,m]])=>g>=2&&m>=5&&!pcUt.has(catOf(n))&&(!pcBare||catOf(n)===pcBare)).sort((a,b)=>b[1][1]-a[1][1]).slice(0,($('main').clientWidth||900)<620?6:10).map(([n,[g,m]])=>({n,g,m:m/g})).sort((a,b)=>a.m-b.m);if(!R.length)return empty('MAYA needs the exact times to tell. It fills in while you use the PC.');
  const M=Math.max(...R.map(r=>r.m));return`<div class="pvg" style="--n:${R.length}">${R.map(r=>`<a href="${progAdr(r.n)}" style="--q:${pkFarge(r.n)}" data-tip="${esc(`${vis(r.n)}\nEach time you open it\t${dur(r.m)}\nOpened\t${fl(r.g,'time')}`)}"><span>${dur(r.m)}</span><u style="height:${Math.max(4,r.m/M*190).toFixed(0)}px"></u>${ico(r.n)}</a>`).join('')}</div>`;
}
// Dager på rad fram til i dag. Er i dag tom så langt, gjelder rekken fram til i går.
function pvRad(n){let k=(store.days[key(dayAt(0))]?.a?.[n]||0)>=1?0:1,r=0;while((store.days[key(dayAt(k))]?.a?.[n]||0)>=1){r++;k++}return r}
// Bare de tre lengste i listen, ellers får nesten alle et merke. L er navnene i listen.
const pvRader=L=>new Map(L.map(n=>[n,pvRad(n)]).filter(x=>x[1]>=4).sort((a,b)=>b[1]-a[1]).slice(0,3)),pvRadMerke=r=>r?`<span class="pvr">${ic('flame')}${r} days</span>`:'';
// Én linje når noe i dag er mest på lenge. Samme regel som What stands out: ikke oftere enn hver fjerde dag, og minst en måned målt.
function pvStorst(){
  if(pB()||age()+1<utMin||pvBort===key(dayAt(0)))return'';const før=utPer;utPer='';try{const x=utRader(0,false).find(x=>x.en>=4&&(x.siden<0||x.siden>=14)&&x.m>=30&&!pcUt.has(catOf(x.n))&&(!pcBare||catOf(x.n)===pcBare));return x?`<div class="pvs" style="--q:${pkFarge(x.n)}">${ico(x.n)}<p><b>${dur(x.m)} ${utMed(x.n)} ${tilProg(x.n)} today</b> <span class="m">${utSist(x)}</span></p><button class="bt ikon" data-do="pvbort" aria-label="Hide this">${ic('x')}</button></div>`:''}finally{utPer=før}
}
/* ---------- Dagene som gjorde forskjellen ---------- */
let pvForsk='';
function pvForskjell(n){
  const e=pB(),N=len(),sk=skift(),b=Math.max(1,Math.ceil(N/14)),R=[];for(let i=N-1;i>=0;i-=b){const a=e+i,til=e+Math.max(0,i-b+1);R.push({l:b>1?fmt(dayAt(a),SH):!a?'Today':N>7?String(dayAt(a).getDate()):fmt(dayAt(a),{weekday:'short'}),full:b>1?`${fmt(dayAt(a),SH)} to ${fmt(dayAt(til),SH)}`:near(a),m:span(a,til,'a:'+n),w:span(a+sk,til+sk,'a:'+n)})}
  const M=Math.max(1,...R.flatMap(r=>[r.m,r.w])),kort=d=>{const x=Math.abs(d),h=Math.floor(x/60);return(d>0?'+':'−')+(h?`${h}:${p2(x%60)}`:x)};
  return hdr(`${tilProg(n)}, day by day`,'',`<button class="bt ikon" data-do="pvforsk" data-id="" aria-label="Close">${ic('x')}</button>`)+`<div class="pvd" style="--q:${pkFarge(n)};--n:${R.length}">${R.map(r=>{const d=Math.round(r.m)-Math.round(r.w);return`<div tabindex="0" role="img" data-tip="${esc(`${r.full}\t${dur(r.m)}\n${førT(1).replace(/^t/,'T')}\t${dur(r.w)}`)}"><em class="${d>0?'up':''}">${d?kort(d):''}</em><span><u style="height:${(r.w/M*96).toFixed(0)}px"></u><i style="height:${(r.m/M*96).toFixed(0)}px"></i></span><s>${r.l}</s></div>`}).join('')}</div>`;
}
const PVDO={
  pvring:()=>{const r=document.querySelector('[data-do=pvring]').getBoundingClientRect();meny(PVRING.map(([k,t])=>[k===pvRing?'check':'',t,()=>{pvRing=k;pvHusk('pcring',k);draw()},{paa:k===pvRing}]),r.right-230,r.bottom+6)},
  pvvis:k=>{pvVis=k;pvType='';pq='';pvHusk('pcvis',k);draw()},pvtype:c=>{pvType=c;draw()},pvbort:()=>{pvBort=key(dayAt(0));draw()},pvforsk:n=>{pvForsk=pvForsk===n?'':n;draw();document.querySelector(`[data-do=pvforsk]${n?`[data-id="${CSS.escape(n)}"]`:''}`)?.focus({preventScroll:true})},
  pvmerkbort:()=>{merke=null;tegnMerke()}
};
addEventListener('hashchange',()=>{pvForsk=pvType='';pvSist=''});
