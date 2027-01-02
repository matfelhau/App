/* PC time, Calendar: uka time for time, med programmene på klokkeslettet. Settes inn foran start.js av build.py. */
// pkU er mandagen uka begynner, pkF det ene programmet som vises ('a:navn'), pkC typene som er valgt (tom er alle), pkV blokka som er trykket på, pkNatt om natta er åpen, og pkS den første av de tre dagene når det er smalt.
let pkU='',pkF='',pkV='',pkNatt=false,pkS=-1;const pkC=new Set;
const PKT=56,PKHULL=120,PKMIN=120,pkFarge=n=>catOf(n)==='Spill'?spillfarge(n):`var(--${hueC(catOf(n))})`,pkUke=()=>pkU||mandag(Date.now()),pkForst=()=>age()<0?key(Date.now()):key(dayAt(age()));
const pkPasser=n=>pkF?pkF.slice(2)===n:!pkC.size||pkC.has(catOf(n)),pkSumAv=f=>pkF?f(pkF):pkC.size?add([...pkC].map(c=>f('c:'+c))):f('');
// Blokkene på én dag: {n, a, b} i sekunder etter midnatt. Vet vi bare minuttene per time, blir de lagt etter hverandre inne i timen (g), med minuttene i m.
// Loggen teller sekunder siden midnatt. Dagen klokka stilles, er det ikke det samme som klokkeslettet.
const pkVegg=(k,s)=>{const m=+from(k),d=new Date(m+s*1e3);return m+s*1e3>=+from(pluss(k,1))?86400:d.getHours()*3600+d.getMinutes()*60+d.getSeconds()};
function pkDag(k){
  const d=store.days[k],B=[];if(!d)return{B,g:false};const N=Object.keys(d.a||{}).filter(n=>catOf(n)!==HIDE),alt=add(N.map(n=>d.a[n])),f=d.f?add(N.map(n=>aiMin(Array.isArray(d.f[n])?d.f[n]:[]))):0,g=alt>=1&&f<alt*.5;
  if(!g){for(const n of N){const L=loggSlaaI(d.f&&Array.isArray(d.f[n])?d.f[n]:[],PKHULL,PKMIN);for(let i=0;i<L.length;i+=2){const a=pkVegg(k,L[i]),b=pkVegg(k,L[i+1]);B.push({n,a,b:Math.max(a+60,b),s:+from(k)+L[i]*1e3,e:+from(k)+L[i+1]*1e3})}}return{B:B.sort((x,y)=>x.a-y.a),g}}
  for(let i=0;i<24;i++){let t=i*3600;for(const[n,m]of N.map(n=>[n,d.t?.[n]?.[i]||0]).filter(x=>x[1]>=2).sort((x,y)=>y[1]-x[1])){const b=Math.min((i+1)*3600,t+m*60);if(b-t<60)break;B.push({n,a:t,b,g:true,i,m});t=b}}return{B,g};
}
// Blokkene som vises. Korte bytter tett på hverandre slås sammen til blokker på minst 20 minutter, med navnet på det det var mest av. En spilløkt er alltid sin egen, også når du var kort innom noe annet underveis.
// En blokk er {n, a, b, s, e, L: byttene i rekkefølge, M: Map(program → minutter)}. Summene og det som er lagret, røres ikke.
const PKBLOKK=1200,PKPAUSE=900,PKOKT=600,pkMest=M=>rank(M)[0][0],pkSum=L=>{const M=new Map;for(const x of L)M.set(x.n,(M.get(x.n)||0)+(x.b-x.a)*(x.vekt??1)/60);return M},pkHusk=new Map;
function pkBlokker(k){
  const d=k<=key(Date.now())&&store.days[k];if(!d)return{B:[],g:false};const F=d.f||{},N=Object.keys(d.a||{}).filter(n=>catOf(n)!==HIDE&&pkPasser(n)),id=pkF+[...pkC].sort()+'|'+Object.keys(d.a||{}).map(n=>n+catOf(n)+Math.round(d.a[n])+':'+d.a[n]+':'+(Array.isArray(F[n])?F[n].length+':'+F[n].at(-1):'0:')).join('|'),h=pkHusk.get(k);if(h?.id===id)return h.R;
  const g=pkDag(k).g,B=g?pkGrove(d,N):pkFine(k,F,N),R={B,g};if(pkHusk.size>60)pkHusk.clear();pkHusk.set(k,{id,R});return R;
}
// Vet vi bare minuttene per time, blir alt i timen utenom spill én blokk.
function pkGrove(d,N){
  const B=[];for(let i=0;i<24;i++){const G=[],an=new Map;for(const n of N){const m=d.t?.[n]?.[i]||0;if(m<2)continue;if(catOf(n)==='Spill')G.push([n,m,new Map([[n,m]])]);else an.set(n,m)}if(an.size)G.push([pkMest(an),add([...an.values()]),an]);
    let t=i*3600;for(const[n,m,M]of G.sort((x,y)=>y[1]-x[1])){const b=Math.min((i+1)*3600,t+m*60);if(b-t<60)break;B.push({n,a:t,b,g:true,i,m,M,L:[]});t=b}}return B;
}
function pkFine(k,F,N,minst=PKBLOKK){
  // En komprimert rad kan dekke tid i et annet program. Fordel dagsmålingen
  // på stykkene etter lengde, uten å endre start og slutt i loggen.
  const P=N.flatMap(n=>{
    const L=loggSlaaI(Array.isArray(F[n])?F[n]:[],1,10),U=[];let sum=0;
    for(let i=0;i<L.length;i+=2){U.push({n,a:L[i],b:L[i+1]});sum+=L[i+1]-L[i]}
    const m=store.days[k]?.a?.[n];
    if(Number.isFinite(m)&&m>=0&&m*60<sum)for(const x of U)x.vekt=m*60/sum;
    return U;
  }).sort((x,y)=>x.a-y.a),spill=[];
  for(const x of P.filter(x=>catOf(x.n)==='Spill')){const f=spill.at(-1);if(f&&f.n===x.n&&x.a-f.b<PKOKT){f.b=Math.max(f.b,x.b);f.L.push(x)}else spill.push({n:x.n,a:x.a,b:x.b,L:[x]})}
  const S=spill.filter(x=>add(x.L.map(q=>q.b-q.a))>=PKMIN),K=[];let j=0,ny=true;
  for(const x of P){if(catOf(x.n)==='Spill')continue;while(j<S.length&&S[j].b<=x.a+1){j++;ny=true}if(S[j]&&x.a>=S[j].a-1){S[j].L.push(x);continue}
    const f=K.at(-1);if(ny||!f||x.a-Math.max(...f.map(q=>q.b))>PKPAUSE)K.push([x]);else f.push(x);ny=false}
  const ut=S.map(x=>({...x,L:x.L.sort((p,q)=>p.a-q.a)}));for(const L of K)ut.push(...pkSlaa(L,minst));const m=+from(k);
  return ut.filter(x=>add(x.L.map(q=>q.b-q.a))>=PKMIN).sort((x,y)=>x.a-y.a).map((x,i,A)=>{const slutt=Math.max(x.a,Math.min(x.b,A[i+1]?.a??x.b)),a=pkVegg(k,x.a),M=pkSum(x.L),sum=add([...M.values()]),maks=(x.b-x.a)/60;
    const andel=sum>maks?maks/sum:1;
    if(andel<1)for(const [n,v]of M)M.set(n,v*andel);
    return{...x,anslag:andel<1||x.L.some(q=>q.vekt!==undefined),a,b:Math.max(a+60,pkVegg(k,slutt)),s:m+x.a*1e3,e:m+slutt*1e3,M,L:x.L.map(q=>({n:q.n,vekt:(q.vekt??1)*andel,s:m+q.a*1e3,e:m+q.b*1e3}))}});
}
// Den korteste blokka går inn i naboen til alle er lange nok: helst en med samme navn, ellers den korteste av dem.
// Loggene kan gå over hverandre, så lengden er det som er igjen før neste blokk begynner.
function pkSlaa(P,minst){
  const G=[],len=i=>Math.min(G[i].b,G[i+1]?.a??G[i].b)-G[i].a,sett=x=>{x.n=pkMest(pkSum(x.L));return x},inn=i=>{G[i]=sett({a:G[i].a,b:Math.max(G[i].b,G[i+1].b),L:[...G[i].L,...G[i+1].L]});G.splice(i+1,1)},lik=()=>{for(let i=0;i<G.length-1;)if(G[i].n===G[i+1].n)inn(i);else i++};
  for(const x of P){const f=G.at(-1);if(f&&(f.n===x.n&&f.L.length<2||f.b-f.a<120)){f.L.push(x);f.b=Math.max(f.b,x.b);sett(f)}else G.push({n:x.n,a:x.a,b:x.b,L:[x]})}lik();
  for(;G.length>1;){let i=0;for(let q=1;q<G.length;q++)if(len(q)<len(i))i=q;if(len(i)>=minst)break;const f=G[i-1],e=G[i+1];inn(!f?i:!e?i-1:f.n===G[i].n?i-1:e.n===G[i].n?i:len(i-1)<=len(i+1)?i-1:i)}
  lik();return G;
}
// Stripa til venstre: hvor mye av hver type blokka har, størst først.
const pkStripe=b=>{const T=new Map;for(const[n,m]of b.M)T.set(catOf(n),(T.get(catOf(n))||0)+m);const R=rank(T),S=add(R.map(x=>x[1]));let t=0;return R.length<2?'':`--s:linear-gradient(${R.map(([c,m])=>{const f=`var(--${hueC(c)})`,a=t/S*100;t+=m;return`${f} ${a.toFixed(1)}% ${(t/S*100).toFixed(1)}%`}).join(',')})`};
const pkLengde=s=>s<59.5?`${Math.max(1,Math.round(s))} s`:dur(s/60);
const pkSpenn=(u,s=pluss(u,6))=>{const a=from(u),b=from(s),y=b.getFullYear()===new Date().getFullYear()?{}:{year:'numeric'};return a.getMonth()===b.getMonth()?`${a.getDate()} to ${fmt(b,{day:'numeric',month:'long',...y})}`:`${fmt(a,{day:'numeric',month:'long',...(a.getFullYear()===b.getFullYear()?{}:{year:'numeric'})})} to ${fmt(b,{day:'numeric',month:'long',...y})}`};
// Klokkeslettet hentes fra det faktiske tidspunktet. a og b på blokka er bare til tegningen, og stemmer ikke når klokka stilles tilbake underveis.
const pkT=t=>`${p2(new Date(t).getHours())}:${p2(new Date(t).getMinutes())}`;
const pkKl=s=>`${p2(Math.floor(s/3600)%24)}:${p2(Math.floor(s%3600/60))}`,pkDagN=k=>fmt(from(k),{weekday:'long',day:'numeric',month:'long'}),pkSmal=()=>sideB()<=700;
// Hele stykket, også det som begynte før midnatt eller går inn i neste dag.
function pkHel(k,b){
  const S={fra:k,a:b.a,til:k,b:b.b,s:b.s,e:b.e};if(b.g)return S;if(b.a<PKHULL){const q=pkBlokker(pluss(k,-1)).B.findLast(x=>x.n===b.n&&!x.g&&x.b>86400-PKHULL);if(q){S.fra=pluss(k,-1);S.a=q.a;S.s=q.s}}
  if(b.b>86400-PKHULL){const q=pkBlokker(pluss(k,1)).B.find(x=>x.n===b.n&&!x.g&&x.a<PKHULL);if(q){S.til=pluss(k,1);S.b=q.b;S.e=q.e}}return S;
}
function pkOkt(k,b){if(b.g||catOf(b.n)!=='Spill')return null;const{s:a,e}=pkHel(k,b),nå=Date.now();return store.sess.filter(x=>x.s<=nå&&x.n===b.n&&x.s<e&&x.e>a).sort((x,y)=>Math.min(y.e,e)-Math.max(y.s,a)-Math.min(x.e,e)+Math.max(x.s,a))[0]||null}
// Alle byttene i blokka, på sekundet. For dagene med bare timer: hvor mye hvert program tok.
const pkBytter=b=>`<ol class="pkby" tabindex="0" aria-label="What you switched between">${b.g||b.anslag?rank(b.M).map(([n,m])=>`<li><time></time>${ico(n)}<span class="el">${esc(vis(n))}</span><em>${dur(m)}</em></li>`).join(''):b.L.map(x=>`<li><time>${pkT(x.s)}</time>${ico(x.n)}<span class="el">${esc(vis(x.n))}</span><em>${pkLengde((x.e-x.s)/1e3)}</em></li>`).join('')}</ol>`;
function pkBoks(k,b,B,kol,topp,ant){
  const H=pkHel(k,b),fl2=b.M.size>1,L=B.filter(x=>x!==b&&x.n!==b.n),før=b.g?null:L.findLast(x=>x.b<=b.a+60&&b.a-x.b<=1800),et=b.g?null:L.find(x=>x.a>=b.b-60&&x.a-b.b<=1800),rad=(t,v)=>`<dt>${t}</dt><dd>${v}</dd>`,p=x=>`${ico(x.n)}<span class="el">${esc(vis(x.n))}</span>`,sp=catOf(b.n)==='Spill',o=pkOkt(k,b),en='a:'+b.n===pkF,x=sp?pkOpptak(k,b):null,v=x&&pkVideo(k,b,x),hva=pkHva(k,b),hv=hva?rad(hva[0],`<span class="el">${esc(hva[1])}</span>`):'';
  return`<div class="pkx ${kol>=ant/2?'vn':''}${v?' medv':''}" style="--k:${kol};--t:${Math.round(topp)}px" role="dialog" aria-label="${esc(vis(b.n))}"><div class="pkh">${ico(b.n)}<div><b class="el">${fl2&&!sp?'Mostly ':''}${tilProg(b.n)}</b><span class="m">${pkDagN(k)}</span></div><button class="bt ikon" data-do="pklukk" aria-label="Close" title="Close">${ic('x')}</button></div>
    ${v?v.bilde+(hv?`<dl>${hv}</dl>`:'')+v.liste:`<dl>${hv}${b.g?rad(`Between ${p2(b.i)} and ${p2((b.i+1)%24)}`,dur(b.m)):rad('On screen',`${pkT(H.s)} to ${pkT(H.e)}`)}${H.fra!==k?rad('Began',pkDagN(H.fra)):''}${fl2&&!sp?'':rad(k===key(Date.now())?'All of today':`All of ${fmt(from(k),{weekday:'long'})}`,dur(store.days[k]?.a?.[b.n]||0))}${fl2&&!sp?'':(før?rad('Right before',p(før)):'')+(et?rad('Right after',p(et)):'')}</dl>${fl2?pkBytter(b):''}`}
    <div class="pkk">${v?v.knapp:o?`<button class="bt" data-do="eogaa" data-id="${mid(o)}">Open session</button>`:''}<button class="bt" data-do="pkbare" data-id="${esc(en?'':'a:'+b.n)}">${en?'Show all':`Only this ${sp?'game':'program'}`}</button></div></div>`;
}
function pckalside(){
  const u=pkUke(),forst=pkForst(),idag=key(Date.now()),denne=mandag(Date.now()),D=Array.from({length:7},(_,i)=>pluss(u,i)).filter(k=>k>=forst),alle=D.map(k=>({k,...pkBlokker(k)})),a=-until(u),e=Math.max(0,a-6),sum=f=>a<0?0:span(a,e,f);
  const topp=`<span class="pkn"><button class="bt ikon" data-do="pkuke" data-id="-7" aria-label="Week before" title="Week before" ${u<=mandag(+from(forst))?'disabled':''}>${ic('chevron-left')}</button><button class="bt" id="pkvelg" data-do="pkvelg" aria-haspopup="menu">${pkSpenn(u)}</button><button class="bt ikon" data-do="pkuke" data-id="7" aria-label="Week after" title="Week after" ${u>=denne?'disabled':''}>${ic('chevron-right')}</button></span>`;
  const tot=sum('');if(tot<1)return['PC time','',topp,pcFaner()+`<section>${tomSide('calendar','No PC time in this week',age()<0?'It fills in while you use the PC.':`MAYA has measured since ${fmt(from(forst),{day:'numeric',month:'long',year:'numeric'})}.`,u===denne?'':'<button class="bt bk" data-do="pkuke" data-id="0">Go to this week</button>')}</section>`];
  const T=rank(group(a,e,'','c')).filter(x=>x[1]>=1),smal=pkSmal();let V=alle;if(smal&&alle.length>3){if(pkS<0||pkS>alle.length-3){const j=alle.findIndex(d=>d.k===idag);pkS=Math.max(0,Math.min(alle.length-3,(j<0?alle.length-1:j)-2))}V=alle.slice(pkS,pkS+3)}
  // Timene: fra den tidligste til den seneste som er brukt, minst ti. Natta er for seg selv.
  const X=alle.flatMap(d=>d.B);if(!X.length&&!pkF&&!pkC.size)return['PC time','',topp,pcFaner()+`<section>${tomSide('calendar','No hours to show for this week',`You used the PC for ${dur(tot)}. These days are from before MAYA saved the hours for each program.`,u===denne?'':'<button class="bt bk" data-do="pkuke" data-id="0">Go to this week</button>')}</section>`];
  const N=X.some(b=>b.a<21600),O=X.filter(b=>b.b>21600);let lo=O.length?Math.floor(Math.min(...O.map(b=>Math.max(21600,b.a)))/3600):10,hi=O.length?Math.ceil(Math.max(...O.map(b=>b.b))/3600):20;hi=Math.min(24,Math.max(hi,lo+10));lo=Math.max(6,Math.min(lo,hi-10));
  const nh=N?pkNatt?6*PKT:PKT:0,y=s=>s<21600?s/21600*nh:nh+(Math.max(lo*3600,s)/3600-lo)*PKT,H=nh+(hi-lo)*PKT,L=[...(N?pkNatt?[0,1,2,3,4,5].map(i=>[i*PKT,p2(i)]):[[0,'']]:[]),...Array.from({length:hi-lo+1},(_,i)=>[nh+i*PKT,p2((lo+i)%24)])];let boks='';
  // Er natta lukket, får hver dag høyst én blokk der. Var det flere, åpner et trykk natta.
  // Bare stykkene før seks teller i nattas sum. De hele blokkene brukes fortsatt i detaljene.
  const nattSum=(k,B)=>{
    const M=new Map,grense=from(k).setHours(6,0,0,0),legg=(n,m)=>M.set(n,(M.get(n)||0)+m);
    for(const b of B){
      if(b.g){for(const [n,m] of b.M)legg(n,m);continue}
      for(const x of b.L)if(x.s<grense)legg(x.n,(Math.min(x.e,grense)-x.s)*(x.vekt??1)/6e4)
    }
    return M
  };
  const deler=d=>{const nt=d.B.filter(b=>b.a<21600),en=N&&!pkNatt&&nt.length>1,U=[];if(en){const M=nattSum(d.k,nt);U.push({natt:true,n:pkMest(M),M,a:nt[0].a,b:Math.min(21600,Math.max(...nt.map(b=>b.b))),g:d.g})}
    for(const b of d.B){if(b.a>=21600){U.push({...b,hel:b});continue}if(!en)U.push({...b,b:Math.min(21600,b.b),hel:b});if(b.b>21600&&b.b>lo*3600)U.push({...b,a:Math.max(21600,lo*3600),hel:b})}return U};
  const tips=(n,b,Q)=>{const fl=b.M.size>1,nr=b.natt?`${pkKl(b.a)} to ${pkKl(b.b)}`:b.g?`Between ${p2(b.i)} and ${p2((b.i+1)%24)}`:`${pkT(Q.s)} to ${pkT(Q.e)}`;return fl?`${nr}\n${pdRader(b.M)}`:`${vis(n)}\n${nr}${b.natt?'':`\t${dur(b.g?b.m:(Q.e-Q.s)/6e4)}`}`};
  // En strek er minst 3 px. Begynner den neste før den er ferdig, flyttes den ned de få pikslene, så de aldri går inn i hverandre.
  const kol=(d,i)=>{const U=deler(d);let fri=0;return`<div class="pkd">${U.map((b,q)=>{const t=Math.max(fri,y(b.a)),plass=Math.max(3,(U[q+1]?y(U[q+1].a):H)-t-1),h=Math.min(plass,Math.max(18,y(b.b)-t-(b.g?1:2))),n=b.n;fri=t+h+.5;const id=b.natt?'':`${d.k}|${b.hel.a}|${n}`,sp=catOf(n)==='Spill',Q=b.natt?null:pkHel(d.k,b.hel),s=sp?'':pkStripe(b),på=!!id&&pkV===id;if(på&&!boks)boks=pkBoks(d.k,b.hel,d.B,i,t,V.length);
    const hva=h>=38&&!b.natt?pkHva(d.k,b.hel):null;return`<button class="pkb ${sp?'spl':''} ${b.g?'grov':''} ${s?'fl':''}${hva?' medhva':''}" style="top:${t.toFixed(1)}px;height:${h.toFixed(1)}px;--q:${pkFarge(n)};${s}" ${b.natt?'data-do="pknatt"':`data-do="pkblokk" data-id="${esc(id)}" aria-pressed="${på}"`} data-tip="${esc(tips(n,b,Q))}">${h<17?'':`<span>${ico(n)}<b class="el">${esc(vis(n))}</b></span>${hva?`<em class="el">${esc(hva[1])}</em>`:''}`}</button>`}).join('')}</div>`};
  const grid=V.map(kol).join('');
  // Raden med typer står alltid. Flere kan være på samtidig, og summen gjelder det som er valgt.
  const valgt=pkF||pkC.size,typer=[...new Set([...T.map(x=>x[0]),...pkC])],hode=`<div class="pkt"><div role="group" aria-label="Types to show" class="${valgt?'valgt':''}">${typer.map(c=>`<button data-do="pktype" data-id="${esc(c)}" aria-pressed="${pkC.has(c)}"><i class="pcr ${ringF(c)}"></i>${esc(visT(c))}</button>`).join('')}${pkF?`<button data-do="pkbare" data-id="" aria-pressed="true" aria-label="Stop showing only ${esc(vis(pkF.slice(2)))}">${ico(pkF.slice(2))}<span class="el">${esc(vis(pkF.slice(2)))}</span>${ic('x')}</button>`:''}</div><span>${valgt?'<button class="lnk" data-do="pkbare" data-id="">Show all</button>':''}<span class="m">Used</span> <b>${dur(pkSumAv(sum))}</b></span></div>`;
  return['PC time','',topp,pcFaner()+`<section class="pks">${hode}${smal&&alle.length>3?`<div class="pk3"><button class="bt ikon" data-do="pkdag" data-id="-1" aria-label="Day before" ${pkS<1?'disabled':''}>${ic('chevron-left')}</button><span class="m">${pkSpenn(V[0].k,V.at(-1).k)}</span><button class="bt ikon" data-do="pkdag" data-id="1" aria-label="Day after" ${pkS>=alle.length-3?'disabled':''}>${ic('chevron-right')}</button></div>`:''}
    <div class="pkg" style="--n:${V.length}"><div class="pkhd"><span></span>${V.map(d=>{const m=pkSumAv(f=>mins(-until(d.k),f));return`<div class="${d.k===idag?'na':''}"><b>${d.k===idag?'Today':fmt(from(d.k),{weekday:'short',day:'numeric'}).replace(',','').split(' ').sort((x,y)=>isNaN(x)?-1:1).join(' ')}</b><span class="m">${m>=1?dur(m):d.k>idag?'':'–'}</span></div>`}).join('')}</div>
    <div class="pkr" style="height:${H}px"><div class="pkl">${N?`<button class="pknt" data-do="pknatt" aria-expanded="${pkNatt}" title="From 00 to 06">Night${ic('chevron-down')}</button>`:''}${L.map(([t,n],i)=>n&&!(N&&pkNatt&&!i)?`<span style="top:${t}px">${n}</span>`:'').join('')}</div>${L.map(([t])=>`<i class="pkgl" style="top:${t}px"></i>`).join('')}${grid}${boks}</div></div></section>`];
}
function pkMeny(){
  const r=$('pkvelg').getBoundingClientRect(),V=[];for(let u=mandag(Date.now()),f=mandag(+from(pkForst()));u>=f;u=pluss(u,-7)){const a=-until(u),m=span(a,Math.max(0,a-6),'');V.push(['',pkSpenn(u),()=>{pkU=u;pkV='';pkS=-1;draw()},{valgt:u===pkUke(),h:m>=1?dur(m):'–'}])}
  meny(V,r.left,r.bottom+6);$('smeny').classList.add('pkmn');
}
const pkLukk=()=>{if(!pkV)return false;const id=pkV;pkV='';draw();[...document.querySelectorAll('.pkb')].find(b=>b.dataset.id===id)?.focus({preventScroll:true});return true};
const PKDO={pkuke:d=>{const n=+d;pkU=n?pluss(pkUke(),n):'';if(pkU>=mandag(Date.now()))pkU='';pkV='';pkS=-1;draw()},pkvelg:pkMeny,pkdag:d=>{pkS+=+d;pkV='';draw()},pkblokk:id=>{const åpen=!!document.querySelector('.pkx');pkV=pkV===id?'':id;draw();if(pkV){document.querySelector('.pkx .pkk button')?.focus({preventScroll:true});const m=$('main'),r=document.querySelector('.pkx')?.getBoundingClientRect(),R=m.getBoundingClientRect();if(r&&r.bottom>Math.min(R.bottom,innerHeight-40)-12)m.scrollTop+=r.bottom-Math.min(R.bottom,innerHeight-40)+12;const x=document.querySelector('.pkx');if(x&&!åpen&&!glRolig())glInn(x,x.matches('.vn')?null:0)}},pklukk:pkLukk,pkbare:f=>{pkF=f;pkC.clear();pkV='';draw()},pktype:c=>{pkF='';if(!pkC.delete(c))pkC.add(c);pkV='';draw()},pknatt:()=>{pkNatt=!pkNatt;pkV='';draw()}};
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!e.defaultPrevented&&pcFane==='pckal'&&page==='pc-tid'&&!$('dlg').open&&!$('smeny')&&pkLukk())e.preventDefault()});
document.addEventListener('click',e=>{if(pkV&&e.target.isConnected&&!e.target.closest?.('.pkx,.pkb'))pkLukk()});
addEventListener('hashchange',e=>{pkV='';if(pcNy(e)){pkU=pkF='';pkC.clear();pkNatt=false;pkS=-1}});
