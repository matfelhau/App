/* Your day: båndet med det du brukte, når du var borte, å dra over et stykke, et program du har festet, hele døgnet, minutt for minutt, de samme ukedagene, og hopp i dagene. Settes inn foran start.js av build.py. */
const dgKl=h=>zbKl(Math.round(h*3600)),dgFarge=n=>catOf(n)==='Spill'?spillfarge(n):typeFarge(catOf(n));
/* ---------- Når du var borte ---------- */
// Hull på minst fem minutter mellom det første og det siste du brukte. Svaret er [[fra, til]] i timer etter midnatt.
function dagBorte(k){
  if(!zbKjent(k))return[];const f=store.days[key(dayAt(k))].f,L=[];for(const n in f)for(let i=0;i+1<f[n].length;i+=2)L.push([f[n][i],f[n][i+1]]);L.sort((a,b)=>a[0]-b[0]);
  const R=[];let e=L[0]?.[1];for(const[a,b]of L){if(a-e>=300)R.push([e/3600,a/3600]);e=Math.max(e,b)}return R;
}
const borteSum=k=>add(dagBorte(k).map(([a,b])=>(b-a)*60));
function borteLag(k,P){
  let sist=-99;return dagBorte(k).map(([a,b])=>{const d=dayAt(k),v=P(dagTime(d,+d+a*36e5)),w=P(dagTime(d,+d+b*36e5))-v,m=(b-a)*60,midt=v+w/2;if(w<.15)return'';const t=midt-sist>9;if(t)sist=midt;return`<div class="dgpa" style="left:${v}%;width:${w}%">${t?`<span>${dur(m)}</span>`:''}</div>`}).join('');
}
/* ---------- Båndet under grafen ---------- */
const dgBand=(k,P)=>zbKlokke(k).map(x=>{const v=P(x.a/3600),w=P(x.b/3600)-v,s=catOf(x.n)==='Spill'&&gameSess().find(o=>o.n===x.n&&o.m>=1&&o.s<x.e&&o.e>x.s);return w<.25?'':`<div class="tmb blokk" ${s?`role="button" tabindex="0" aria-label="${esc(vis(x.n))}, open the session" data-s="${s.s}" data-n="${esc(x.n)}"`:''} style="left:${v}%;width:${w}%;--q:${dgFarge(x.n)}" data-tip="${esc(`${vis(x.n)}\t${dur(x.m)}${zbKjent(k)?'\n'+zbTid(k,x,true):''}`)}">${ico(x.n)}</div>`}).join('');
// Alt du brukte i en time, til boksen ved peking.
const dgTime=(T,i)=>{return tipListe(T.map(([n,o])=>[n,Math.min(120,o[i]||0)]).sort((a,b)=>b[1]-a[1]))};
/* ---------- Dra over et stykke ---------- */
// dagStykke er [fra, til] i timer, eller null. Den følger ikke med til en annen dag.
let dagStykke=null,dsFra=null,dsStopp=false;
// Sekunder fra midnatt til et klokkeslett. De to dagene klokken stilles, er det ikke det samme som timen ganger 3600.
function dagSek(k,h){
  const d=k instanceof Date?k:dayAt(k),s=Math.round(h*3600),t=new Date(d.getFullYear(),d.getMonth(),d.getDate(),0,0,s);
  // Date skyver manglende klokkeslett forbi hoppet. Hele gapet skal peke på selve overgangen.
  const sprang=t.getHours()*3600+t.getMinutes()*60+t.getSeconds()-s;
  if(sprang<=0)return(t-d)/1e3;
  let a=+t-sprang*1000,b=+t;
  while(b-a>1000){const m=a+Math.floor((b-a)/2000)*1000;if(new Date(m).getTimezoneOffset()===t.getTimezoneOffset())b=m;else a=m}
  return(b-d)/1e3
}
// Mellom klokkens timer og faktiske tidspunkt. Ved to like klokkeslett kan
// økten vi trykket på fortelle hvilken av de to timene det er.
function dagPunkt(k,h,ref){
  const d=k instanceof Date?k:dayAt(k),t=+d+dagSek(d,h)*1000;
  if(!Number.isFinite(ref))return t;
  const a=new Date(t),b=new Date(ref),u=t+(b.getTimezoneOffset()-a.getTimezoneOffset())*60000;
  return dagTime(d,u)===dagTime(d,t)?u:t
}
// Døgnet for en spillekveld skifter ved lokal 05, uansett lengden på natta.
const dagFraFem=t=>{const k=key(t);return t<dagPunkt(from(k),5)?pluss(k,-1):k};
function dagTime(k,t){
  const d=k instanceof Date?k:dayAt(k);
  return (t-d+(d.getTimezoneOffset()-new Date(t).getTimezoneOffset())*60000)/36e5
}
function dagTreff(k,h,[s,e]){
  const a=dagPunkt(k,h),b=dagPunkt(k,h+1);
  return b>a&&b>s&&a<e
}

function stykkeProg(k,a,b){
  const M=new Map,D=store.days[key(dayAt(k))]||{},ok=n=>catOf(n)!==HIDE&&(!filt||catOf(n)===filt);
  const A=dagSek(k,a),B=dagSek(k,b);if(B<=A)return M;
  if(zbKjent(k)){for(const n in D.f)if(ok(n)){let s=0;const L=D.f[n];for(let i=0;i+1<L.length;i+=2)s+=Math.max(0,Math.min(B,L[i+1])-Math.max(A,L[i]));if(s>=30)M.set(n,s/60)}}
  else for(const[n,o]of progTimer(k))if(ok(n)){let m=0;for(let h=Math.floor(a);h<b;h++)m+=(o[h]||0)*(Math.min(b,h+1)-Math.max(a,h));if(m>=.5)M.set(n,m)}
  return M;
}
const dsLag=P=>{if(!dagStykke)return'';const[a,b]=dagStykke,v=P(a),h=P(b);return`<div class="dgs" style="left:${v}%;width:${h-v}%"><s>${dgKl(a)}</s><s>${dgKl(b)}</s></div>`};
function dsTopp(k,D){
  const [a,b]=dagStykke,s=dagSek(k,b)-dagSek(k,a);
  return hdr(`${dgKl(a)} to ${dgKl(b)}`,!s?'This hour didn’t exist that day':!D.size&&kjentTime(k)?'Nothing used in this time':`${dur(add([...D.values()]))} used in ${dur(Math.round(s/60))}`,'<button class="bt" data-do="dsvekk">Whole day</button>')
}
// Klokka under musa. Helt ute i kanten er det hele den første eller den siste timen.
function dsTid(x){
  const p=document.querySelector('.dgr #plot');if(!p)return null;const{f,til,q,t}=dagKlokke(p,x),nå=medNatt(()=>dagK()?24:zbNaa()/3600);
  return Math.max(f,Math.min(nå,q<=.004?f:q>=.996?til:Math.round(t*12)/12));
}
document.addEventListener('pointerdown',e=>{if(e.button||!e.target.closest?.('.dgr #plot')?.querySelector('.col[data-t]')||e.target.closest('button')||!kjentTime(dagK()))return;dsFra={x:e.clientX,t:dsTid(e.clientX),d:false};dsStopp=false});
addEventListener('pointermove',e=>{
  if(!dsFra)return;if(!dsFra.d){if(Math.abs(e.clientX-dsFra.x)<8)return;dsFra.d=true;timeV=-1;dagNull();document.body.classList.add('dgdra')}
  const t=dsTid(e.clientX);if(t===null)return;const a=Math.min(t,dsFra.t),b=Math.max(t,dsFra.t);if(b-a<.08||dagStykke&&dagStykke[0]===a&&dagStykke[1]===b)return;dagStykke=[a,b];tip.hidden=true;tittBort();draw();
});
for(const t of['pointerup','pointercancel','blur'])addEventListener(t,()=>{if(!dsFra)return;const d=dsFra.d;dsFra=null;document.body.classList.remove('dgdra');if(d){dsStopp=true;setTimeout(()=>{dsStopp=false},60)}else if(dagStykke){dagStykke=null;dsStopp=true;setTimeout(()=>{dsStopp=false},60);draw()}});
document.addEventListener('click',e=>{if(dsStopp){dsStopp=false;e.stopPropagation();e.preventDefault()}else if(dagStykke&&e.isTrusted&&!e.target.closest?.('.dgr,#smeny,#msg')){dagStykke=null;if(page==='oversikt')draw()}},true);
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&dagStykke&&page==='oversikt'&&!$('dlg').open&&!kal){dagStykke=null;draw()}});
/* ---------- Et program du har festet ---------- */
// store.dagfest er navnet på programmet. Det ligger som en egen kurve til du tar det bort.
const dgFest=()=>typeof store.dagfest==='string'&&store.dagfest&&!nSkjult()(store.dagfest)?store.dagfest:'';
const dgNaal=n=>{const p=dgFest()===n;return`<button class="dgna" data-do="dagfest" data-id="${esc(n)}" aria-pressed="${p}" aria-label="${p?'Take':'Keep'} ${esc(vis(n))} ${p?'out of':'in'} the graph" title="${p?'Take it out of the graph':'Keep it in the graph'}">${ic('pin')}</button>`};
const dgMinTak=(k,h,m)=>m?Math.min(m,(dagPunkt(k,h+1)-dagPunkt(k,h))/6e4):0;
const festTimer=k=>{const n=dgFest(),o=n&&progTimer(k).find(x=>x[0]===n)?.[1];return n&&Array.from({length:dgN(k)},(_,i)=>dgMinTak(k,i,o?.[i]))};
function festLag(k,B,f,Y){
  const T=festTimer(k);if(!T||!add(T)||!kjentTime(k))return'';const V=dagForm==='sum'?dagSum(T):T,n=B.length-1,L=B.map((b,i)=>b.no||b.kort?null:[b.px??i/n*100,Math.max(0,100-(b.px===undefined?V[f+i]:Math.min(60,V[f+i]/b.gaatt*60))/Y*100)]).filter(Boolean),c=curve(L),q=spillfarge(dgFest());
  return`<svg class="dgf" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" style="--q:${q}"><path class="u" d="${c}L${L.at(-1)[0]} 100L${L[0][0]} 100Z"/>${toBiter(c,B.some(b=>b.stip)&&'stip')}</svg>`;
}
const festLeg=k=>{const n=dgFest();if(!n)return'';const m=kjentTime(k)&&mins(k,'a:'+n);return`<button class="dgl" data-do="dagfest" data-id="${esc(n)}" aria-label="Take ${esc(vis(n))} out of the graph" title="Take it out of the graph" style="--q:${spillfarge(n)}"><i></i>${esc(vis(n))}${m>=1?'':!kjentTime(k)?', hours not saved that day':k?', not that day':', not today'}${ic('x')}</button>`};
/* ---------- Minutt for minutt ---------- */
// Én rad for hver time, med seksti ruter. Det du har festet, står klart, og resten blekt.
function dgMinutt(k){
  const L=zbKlokke(k);if(!L.length)return'<p class="tomt">'+(kjentTime(k)?'Nothing of this kind that day':'Only the hours were tracked back then, not the programs')+'</p>';
  const nå=k?86400:zbNaa(),a=Math.floor(L[0].a/3600),b=Math.min(dgN(k)-1,Math.floor(((k?L.reduce((b,x)=>Math.max(b,x.b),0):nå)-1)/3600)),F=dgFest(),harF=F&&L.some(x=>x.n===F),H=hver(k);
  return`<div class="dgm ${harF?'fest':''}"><div class="dgx" aria-hidden="true"><s></s><p>${[0,15,30,45].map(m=>`<span>:${p2(m)}</span>`).join('')}</p><b></b></div>${Array.from({length:b-a+1},(_,i)=>{const h=a+i,s=h*3600,m=dgMinTak(k,h,filt?add(progTimer(k).filter(([n])=>catOf(n)===filt).map(([,o])=>o[h]||0)):H[h]);
    return`<div class="dgq"><s>${p2(h%24)}</s><p>${L.filter(x=>x.a<s+3600&&x.b>s).map(x=>{const v=Math.max(0,x.a-s)/36,w=Math.min(3600,x.b-s)/36-v,g=catOf(x.n)==='Spill'&&medNavn(x.n),bi=g&&staaBilde(g);if(g)VIST.set(g.id,g);return`<i class="${x.n===F?'med':''}" style="left:${v}%;width:${w}%;--q:${dgFarge(x.n)}" data-tip="${esc(`${vis(x.n)}\t${dur(x.m)}${zbKjent(k)?'\n'+zbTid(k,x,true):''}`)}">${bi?`<span class="bi" data-stp="${esc(g.id)}"></span>`:''}${w>7?ico(x.n):''}</i>`}).join('')}${!k&&h===b?`<u style="left:${(nå-s)/36}%"></u>`:''}</p><b>${dur(m)}</b></div>`}).join('')}</div>`;
}
/* ---------- De samme ukedagene ---------- */
// dgLen er tomt for klokka, eller 'l' når de lengste kveldene med spill ligger øverst.
let dgLen='';
function dgLike(k){
  const D=[k,...like(k)].filter(d=>d===k||mins(d)>=1),W=ukedag(k);if(D.length<3)return empty(`This fills up as MAYA tracks more ${W}s. ${D.length<2?'This is the first one':'There is one before this'}.`);
  const navn=d=>d===k&&!k?'Today':fmt(dayAt(d),SH),sp=d=>mins(d,'c:Spill'),felt=(x,v,w)=>{const g=catOf(x.n)==='Spill'&&medNavn(x.n),bi=g&&staaBilde(g);if(g)VIST.set(g.id,g);return`<i class="${bi?'':'blokk'}" style="left:${v}%;width:${w}%;--q:${dgFarge(x.n)}" data-tip="${esc(`${vis(x.n)}\t${dur(x.m)}`)}">${bi?`<span class="bi" data-stp="${esc(g.id)}"></span>`:''}${w>4.5?ico(x.n):''}</i>`};
  if(dgLen){
    const R=[...D].sort((a,b)=>sp(b)-sp(a)||a-b),M=Math.max(1,...R.map(sp)),nr=R.indexOf(k);
    return`<div class="dgd rk">${R.map((d,i)=>{let v=0;const m=sp(d),mot=i&&d===k?Math.ceil(sp(R[i-1])-m):0;return`<div class="${d===k?'jeg':''}"><button data-do="dagv" data-id="${key(dayAt(d))}"><em>${i+1}</em>${navn(d)}</button><p>${rank(group(d,d,'c:Spill','a')).filter(x=>x[1]>=1).map(([n,q])=>{const w=q/M*100,h=felt({n,m:q},v,w);v+=w;return h}).join('')}${mot?`<span style="left:${v}%">${dur(mot)} to number ${nr}</span>`:''}</p><b>${dur(m)}</b></div>`}).join('')}</div>`;
  }
  const S=D.map(d=>[d,zbKlokke(d)]),A=S.flatMap(x=>x[1]);if(!A.length)return empty(`Nothing of this kind on these ${W}s.`);
  const a=Math.floor(Math.min(...A.map(x=>x.a))/3600),b=Math.max(a+1,Math.ceil(Math.max(...A.map(x=>x.b),k?0:zbNaa())/3600)),P=s=>(s/3600-a)/(b-a)*100,st=[1,2,3,4,6].find(s=>(b-a)/s<=8)||6,M=[];for(let h=a;h<b;h+=st)M.push(h);
  return`<div class="dgd"><div class="dgx" aria-hidden="true"><s></s><p>${M.map(h=>`<span style="left:${P(h*3600)}%">${p2(h%24)}</span>`).join('')}</p><b>${filt?FT[filt]:'Games'}</b></div>${S.map(([d,L])=>`<div class="${d===k?'jeg':''}"><button data-do="dagv" data-id="${key(dayAt(d))}">${navn(d)}</button><p>${L.map(x=>felt(x,P(x.a),P(x.b)-P(x.a))).join('')}${d===k&&!k?`<u style="left:${P(zbNaa())}%"></u>`:''}</p><b>${dur(mins(d,'c:'+(filt||'Spill')))}</b></div>`).join('')}</div>`;
}
const dgLenVelg=()=>`<div class="ss dglv" role="group" aria-label="How to sort them">${[['','By the clock'],['l','Longest first']].map(([i,t])=>`<button data-do="dglen" data-id="${i}" aria-pressed="${dgLen===i}">${t}</button>`).join('')}</div>`;
// De to visningene som ikke er en kurve.
const DGEGNE={minutt:[k=>{const m=visMin(mins(k,filt?'c:'+filt:'')),a=zbKlokke(k)[0];return`${fl(m,'minute')}${filt?' of '+FT[filt].toLowerCase().replace('ai','AI'):''}${a?` since ${zbKl(a.a)}`:''}${k?'':', and counting'}`},dgMinutt],like:[k=>`${k?fmt(dayAt(k),{weekday:'long',day:'numeric',month:'long'}):'Today'}, and the ${ukedag(k)}s before it`,k=>dgLenVelg()+dgLike(k)]};
const dagFormer=k=>[['','Hours'],['dogn','Whole day'],['sum','Added up'],['minutt','Minutes'],['like',ukedag(k)+'s'],['lop','Race'],['bilde','Pictures']];
/* ---------- Hopp i dagene ---------- */
// Alle dagene som en stripe over kalenderen, fra to uker etter den første. Den kan også styres med piltastene.
function hoppDel(){
  const N=age();if(N<14)return'';const V=Array.from({length:N+1},(_,i)=>mins(N-i)),M=Math.max(1,...V),k=kalMot?0:dagK(),B=300/(N+1);
  return`<div class="dgh"><output id="dghs" for="dghr">${hoppTekst(k)}</output><div><svg viewBox="0 0 300 40" preserveAspectRatio="none" aria-hidden="true"><path d="${V.map((m,i)=>m>=1?`M${(i*B).toFixed(2)} 40v${(-Math.max(1.5,m/M*38)).toFixed(1)}h${(B*.82).toFixed(2)}V40Z`:'').join('')}"/></svg><i id="dghi" style="left:${(N-k+.5)/(N+1)*100}%"></i><input type="range" id="dghr" min="${-N}" max="0" value="${-k}" aria-label="Drag through your days"></div><p><span>${otDag(N)}</span><span>Today</span></p></div>`;
}
const hoppTekst=k=>`<b>${k?fmt(dayAt(k),{weekday:'long',day:'numeric',month:'long',...(dayAt(k).getFullYear()===new Date().getFullYear()?{}:{year:'numeric'})}):'Today'}</b><span>${k&&mins(k)<1?'Not tracked':dur(mins(k))}</span>`;
document.addEventListener('input',e=>{if(e.target.id!=='dghr')return;const k=-e.target.value,N=medNatt(age);$('dghs').innerHTML=medNatt(()=>hoppTekst(k));$('dghi').style.left=(N-k+.5)/(N+1)*100+'%'});
let hpTast=0;document.addEventListener('keydown',e=>{if(e.target.id==='dghr')hpTast=e.key==='Enter'?0:Date.now();if(e.target.id==='dghr'&&e.key==='Enter')hoppTil(-e.target.value)});
const hoppTil=k=>{const d=medNatt(()=>(mins(k)>=1||!k)&&key(dayAt(k)));if(d)DO.dagv(d)};
document.addEventListener('change',e=>{if(e.target.id==='dghr'&&Date.now()-hpTast>300)hoppTil(-e.target.value)});
const DGDO={dsvekk:()=>{dagStykke=null;draw()},dglen:i=>{dgLen=i;draw()},
  dagfest:n=>{const før=store.dagfest,av=dgFest()===n;if(av)delete store.dagfest;else store.dagfest=n;undone=tilFør({dagfest:før});save();draw();say(`${vis(n)} ${av?'is out of':'stays in'} the graph.`,true)}};
