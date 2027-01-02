/* Your day som bilder: ett felt for hvert program, plassert etter klokka. Settes inn foran start.js av build.py. */
// Et felt er {n, a, b, m}: programmet, start og slutt i sekunder etter midnatt, og minuttene det faktisk var foran.
const ZBSLAA=300,ZBMIN=60;let zbV='';
const zbMed=n=>med(n,catOf(n),filt&&'c:'+filt)&&!nSkjult()(n);
// Kjenner MAYA rekkefølgen den dagen? Den dagen lagringen begynte, mangler starten, og da brukes timene.
const zbKjent=k=>{const f=store.days[key(dayAt(k))]?.f;return!!f&&add(Object.values(f).map(L=>{let s=0;for(let i=0;i+1<L.length;i+=2)s+=L[i+1]-L[i];return s}))/60>=mins(k)*.8};
function zbStykker(k){
  const D=store.days[key(dayAt(k))]||{},U=[];
  if(zbKjent(k)){
    const A=[];for(const n in D.f)if(zbMed(n)){const R=D.f[n],S=loggSlaaI(R,ZBSLAA);for(let i=0;i<S.length;i+=2){let s=0;for(let j=0;j+1<R.length;j+=2)if(R[j]>=S[i]&&R[j+1]<=S[i+1])s+=R[j+1]-R[j];if(s>=ZBMIN)A.push({n,a:S[i],b:S[i+1],m:s/60})}}
    // Et kort bytte midt i noe langt ligger under det lange. Det lengste stykket får plassen sin, og de andre det som er igjen.
    for(const x of A.sort((p,q)=>q.b-q.a-(p.b-p.a))){let{a,b}=x;for(const u of U){if(a>=u.a&&b<=u.b){b=a;break}if(a<u.a&&b>u.a)b=u.a;else if(a<u.b&&b>u.b)a=u.b}if(b-a>=ZBMIN)U.push({...x,a,b})}
  }else{
    // Natten klokka stilles tilbake, er timen 02 på to timer. Da fyller to timer hele timen på klokka.
    const T=progTimer(k).filter(([n])=>zbMed(n)),d=dayAt(k);for(let h=0;h<dgN(k);h++){const tak=Math.max(60,(dagPunkt(d,h+1)-dagPunkt(d,h))/6e4);let p=h*3600;for(const[n,m]of T.map(([n,o])=>[n,Math.min(tak,o[h]||0)]).filter(x=>x[1]>=1).sort((x,y)=>y[1]-x[1])){const b=Math.min((h+1)*3600,p+m*3600/tak);if((b-p)*tak/60>=ZBMIN)U.push({n,a:p,b,m});p=b}}
  }
  return U.sort((x,y)=>x.a-y.a);
}
// f er sekunder fra midnatt, mens eldre timefordelinger alt er på klokken.
// Behold s og e for oppslag, og tegn hver side av et klokkeskift for seg.
function zbKlokke(k){
  const L=zbStykker(k),d=dayAt(k),m=+d;
  if(!zbKjent(k))return L.map(x=>({...x,s:dagPunkt(d,x.a/3600),e:dagPunkt(d,x.b/3600)}));
  const U=[];
  for(const x of L){
    const s=m+x.a*1000,e=m+x.b*1000;
    const legg=(a,b)=>{
      const v=Math.round(dagTime(d,a)*3600);
      U.push({...x,s:a,e:b,a:v,b:v+(b-a)/1000,m:x.m*(b-a)/(e-s)})
    };
    const f=new Date(s).getTimezoneOffset();
    if(f===new Date(e-1).getTimezoneOffset()){legg(s,e);continue}
    let a=s,b=e;
    while(b-a>1){const t=Math.floor((a+b)/2);if(new Date(t).getTimezoneOffset()===f)a=t;else b=t}
    legg(s,b);legg(b,e)
  }
  return U.sort((a,b)=>a.a-b.a)
}
const zbKl=s=>p2(Math.floor(s/3600)%24)+':'+p2(Math.floor(s/60)%60),zbId=x=>x.n+'|'+(x.s??x.a);
function zbTid(k,x,kjent){const h=Math.floor(x.a/3600);return kjent?`${zbKl(x.a)} to ${!k&&cur?.n===x.n&&zbNaa()-x.b<90?'now':zbKl(x.b)}`:`Between ${p2(h%24)}:00 and ${p2((h+1)%24)}:00`}
const zbNaa=()=>{const d=new Date;return dgH()*3600+d.getMinutes()*60+d.getSeconds()};
function zbBand(k){
  const L=zbKlokke(k),kjent=zbKjent(k);if(!L.length)return'<p class="tomt">'+(kjent||kjentTime(k)?'Nothing of this kind that day':'Only the hours were tracked back then, not the programs')+'</p>';
  const a=Math.floor(L[0].a/3600)*3600,slutt=k?Math.ceil(L.reduce((b,x)=>Math.max(b,x.b),0)/3600)*3600:L.reduce((b,x)=>Math.max(b,x.b),zbNaa()),b=Math.max(slutt,a+3600),P=s=>(s-a)/(b-a)*100,t=(b-a)/3600,hv=[1,2,3,4,6].find(s=>t/s<=8)||6,M=[];for(let h=a;h<=b;h+=hv*3600)if(k||P(h)<93)M.push([P(h),zbKl(h)]);if(!k)M.push([100,'Now']);
  const valgt=L.find(x=>zbId(x)===zbV);if(!valgt)zbV='';
  return`<div class="zbb" role="group" aria-label="Your day, one field for each program">${L.map(x=>{const g=catOf(x.n)==='Spill'&&medNavn(x.n),bi=g&&staaBilde(g),n=esc(vis(x.n));if(g)VIST.set(g.id,g);
    return`<button data-do="zbvelg" data-id="${esc(zbId(x))}" class="${x.m<6?'zbk':''} ${bi?'zbm':''}" style="--a:${P(x.a)}%;--b:${P(x.b)-P(x.a)}%;--m:${Math.min(120,Math.round(x.m))};--t:${g?spillfarge(x.n):`light-dark(color-mix(in srgb,${typeFarge(catOf(x.n))} 22%,#fff),color-mix(in srgb,${typeFarge(catOf(x.n))} 34%,#1c1c1f))`}" aria-pressed="${x===valgt}" ${g?'data-g':''} data-tip="${esc(`${vis(x.n)}\t${dur(x.m)}${kjent?'\n'+zbTid(k,x,kjent):''}`)}">${bi?`<span class="bi" data-stp="${esc(g.id)}"></span>`:''}${x.m<6?'':`<span class="zbi">${ico(x.n)}</span><span class="zbt"><b class="el">${n}</b><span>${dur(x.m)}</span></span>`}</button>`}).join('')}</div><div class="zbx" aria-hidden="true">${M.map(([p,s])=>`<span class="${s==='Now'?'na':''}" style="left:${p}%">${s}</span>`).join('')}</div>${valgt?zbUnder(k,valgt,kjent,L):''}`;
}
function zbUnder(k,x,kjent,L){
  const g=catOf(x.n)==='Spill'&&medNavn(x.n),bi=g&&spillBilde(g),økt=g&&kjent&&gameSess().some(s=>s.n===x.n&&s.s>=+dayAt(k)&&s.s<+dayAt(k-1)),i=L.indexOf(x),pil=(d,t,ik)=>`<button class="bt ikon liten" data-do="zbgaa" data-id="${d}" aria-label="${t}" ${L[i+d]?'':'disabled'}>${ic(ik)}</button>`;
  return`<div class="zbu ${bi?'mb1':''}" style="--t:${g?spillTone(g):'var(--fill)'}">${bi?`<span class="bi" data-pic="${esc(g.id)}"></span>`:''}<div class="zbh"><div>${bi?'':ico(x.n)}<div><h3>${esc(vis(x.n))}</h3><p>${zbTid(k,x,kjent)}</p></div></div><div>${pil(-1,'The one before','chevron-left')}${pil(1,'The next one','chevron-right')}</div></div><div class="zbh"><dl><div><dt>${kjent?g?'This session':'This time':'That hour'}</dt><dd>${dur(x.m)}</dd></div><div><dt>${k?'That day':'Today'}</dt><dd>${dur(mins(k,'a:'+x.n))}</dd></div><div><dt>Last 7 days</dt><dd>${dur(span(6,0,'a:'+x.n))}</dd></div></dl>${økt?`<button class="bt" data-do="oktdag" data-id="${key(dayAt(k))}">Open in Sessions</button>`:g?`<a class="bt" href="${sideAdr(x.n)}">Open its page</a>`:kanApne(x.n)?`<button class="bt" data-do="aapne" data-id="${esc(x.n)}">Open ${esc(vis(x.n))}</button>`:''}</div></div>`;
}
// Ingenting er målt i dag ennå. Det samme feltet i alle visningene.
const zbTomt=()=>`<div class="zbn"><i>${ic('monitor')}</i><div><b>Nothing yet today</b><p class="m">The day begins when you use a program.</p></div>${mins(1)>=1?`<button class="bt" data-do="dagv" data-id="${key(dayAt(1))}">Show yesterday</button>`:''}</div>`;
const zbFokus=()=>[...document.querySelectorAll('.zbb button')].find(b=>b.dataset.id===zbV)?.focus({preventScroll:true});
const ZBDO={zbvelg:id=>{zbV=zbV===id?'':id;draw();[...document.querySelectorAll('.zbb button')].find(b=>b.dataset.id===id)?.focus({preventScroll:true})},zbgaa:d=>{const L=medNatt(()=>zbKlokke(dagK())),x=L[L.findIndex(q=>zbId(q)===zbV)+ +d];if(!x)return;zbV=zbId(x);draw();document.querySelector(`[data-do=zbgaa][data-id="${d}"]:enabled`)?.focus({preventScroll:true})||zbFokus()}};
// Pilene går til det neste feltet, og tar med seg det som er åpent.
document.addEventListener('keydown',e=>{const b=e.target.closest?.('.zbb button');if(!b)return;const d={ArrowLeft:-1,ArrowUp:-1,ArrowRight:1,ArrowDown:1}[e.key],A=[...document.querySelectorAll('.zbb button')],n=d&&A[A.indexOf(b)+d];if(n){e.preventDefault();if(zbV){zbV=n.dataset.id;draw();zbFokus()}else n.focus()}else if(e.key==='Escape'&&zbV){const id=zbV;zbV='';draw();A.length&&[...document.querySelectorAll('.zbb button')].find(x=>x.dataset.id===id)?.focus({preventScroll:true})}});
addEventListener('hashchange',()=>{zbV=''});
