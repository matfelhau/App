/* Kappløpet: søylene som vokser og bytter plass dag for dag. Brukes av Long term på PC time, og kan brukes av andre sider. Settes inn foran start.js av build.py. */
// Et løp er {N: [navn], V: [tallene til hvert navn, ett for hvert steg, lagt sammen], n: steg, maks: hvor mange som vises, tittel(p), midt(p), dato(p), merker: [[steg, tekst, kort tekst]], sek: sekunder for hele løpet, vis: minutter til tekst}.
// LOP[id]={D, p: hvor langt det er kommet, i steg, kj: om det går, sist: forrige bilde}. Tegnes siden på nytt mens løpet går, fortsetter det der det var.
const LOP={},lopRolig=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
let lopFart='';try{lopFart=localStorage.getItem('maya-lopfart')==='15'?'15':''}catch{}
const lopSek=D=>D.sek*(lopFart?.375:1),lopV=(D,i,p)=>{const a=Math.floor(p),L=D.V[i],v=L[a]||0;return a+1<D.n?v+(L[a+1]-v)*(p-a):v};
// En type heter bare AI i et løp, ikke All AI.
const lopNavn=n=>hvType(n)?visT(n.slice(2)):hvNavn(n);
const lopRekke=(D,p)=>D.N.map((_,i)=>[i,lopV(D,i,p)]).sort((a,b)=>b[1]-a[1]||a[0]-b[0]);
// Alle gangene noen gikk forbi noen i lista: [steget, den som gikk forbi, den som ble passert]. Regnes ut én gang for hvert løp.
function lopForbi(D){
  if(D.forbi)return D.forbi;const F=[],K=D.N.length,min=Math.max(...D.V.map(L=>L.at(-1)))*.02;
  for(let s=0;s+1<D.n;s++){const topp=new Set(lopRekke(D,s).slice(0,D.maks).map(x=>x[0]));for(const b of topp)for(let a=0;a<K;a++){const d0=D.V[b][s]-D.V[a][s],d1=D.V[a][s+1]-D.V[b][s+1];if(a!==b&&d0>=0&&d1>0&&d0+d1>0&&D.V[b][s]>=min)F.push([s+d0/(d0+d1),a,b])}}
  return D.forbi=F.sort((x,y)=>x[0]-y[0]);
}
function lopSlutt(D){
  const R=lopRekke(D,D.n-1),a=R[0][0],F=lopForbi(D);let t=-1;for(const[s]of F.filter(f=>f[1]===a))if(lopRekke(D,Math.min(D.n-1,s+.001))[0][0]===a&&lopRekke(D,Math.max(0,s-.001))[0][0]!==a)t=s;
  return t<0?`${lopNavn(D.N[a])} led all the way`:`${lopNavn(D.N[a])} took the lead ${D.dato(t)} and kept it`;
}
// Det som skal stå på skjermen når løpet er kommet til p.
function lopBilde(D,p){
  const slutt=p>=D.n-1,R=lopRekke(D,p),M=Math.max(1,R[0]?.[1]||0),vindu=(D.n-1)/lopSek(D)*2,nye=new Map;if(!slutt)for(const[s,a,b]of lopForbi(D)){if(s>p)break;if(s>p-vindu)nye.set(a,b)}
  // Den som er passert igjen, viser ikke at den gikk forbi.
  for(const[a,b]of nye)if(lopV(D,a,p)<lopV(D,b,p))nye.delete(a);const siste=[...nye].at(-1);
  return{slutt,tittel:D.tittel(p),under:slutt?lopSlutt(D):siste?`${lopNavn(D.N[siste[0]])} just passed ${lopNavn(D.N[siste[1]])}`:D.midt(p),R:R.map(([i,v],plass)=>({i,v,plass,b:v/M*100,ny:nye.has(i)?lopNavn(D.N[nye.get(i)]):'',ute:plass>=D.maks||v<1}))};
}
const lopKnapp=S=>lopRolig()?['chevron-left','One step back']:S.kj?['pause','Pause']:S.p>=S.D.n-1?['rotate-ccw','Play again']:['play','Play'],lopMerke=(D,p)=>D.merker.reduce((b,m,i)=>m[0]<=p+.01?i:b,0);
function lopFelt(id,D,{valg='',fart=true}={}){
  const S=LOP[id]=LOP[id]?.D.nr===D.nr?Object.assign(LOP[id],{D}):{D,p:D.n-1,kj:false,sist:0};S.p=Math.min(S.p,D.n-1);
  // Én gang om dagen går det av seg selv.
  if(!lopRolig()){try{const k='maya-lop-'+id,d=key(Date.now());if(localStorage.getItem(k)!==d){localStorage.setItem(k,d);S.p=0;lopStart(id)}}catch{}}
  const B=lopBilde(D,S.p),[i,t]=lopKnapp(S),nå=lopMerke(D,S.p),høyde=Math.min(D.maks,D.N.length);
  return`<div class="lop" data-lop="${esc(id)}"><div class="t"><div><h2 class="lopt">${esc(B.tittel)}</h2><p class="m lopu">${esc(B.under)}</p></div>${valg}</div><div class="lopr" style="--h:${høyde}">${B.R.map(r=>{const n=D.N[r.i];return`<div class="lopl" data-i="${r.i}" style="--y:${r.plass};--b:${r.b.toFixed(2)};--q:${hvFarge(n)}" ${r.ute?'data-ute':''}><em>${r.plass+1}</em><b class="el" ${lopNavn(n).length>12?`title="${esc(lopNavn(n))}"`:''}>${!hvType(n)&&catOf(n)==='Spill'?tilSpill(n):esc(lopNavn(n))}</b><span class="lops"><i>${hvIko(n)}</i><span class="lopv">${esc(D.vis(r.v))}</span><span class="lopn">${r.ny?`${ic('arrow-up')}Passed ${esc(r.ny)}`:''}</span></span></div>`}).join('')}</div>
    <div class="lopb"><button class="bt bk ikon" data-do="lopspill" data-id="${esc(id)}" aria-label="${t}" title="${t}">${ic(i)}</button><div class="lopd"><input type="range" min="0" max="${D.n-1}" step="any" value="${S.p}" style="--p:${S.p/(D.n-1)*100}%" data-lopd="${esc(id)}" aria-label="${D.aria||'Go to a day'}" aria-valuetext="${esc(B.tittel)}"><div aria-hidden="true">${D.merker.map(([p,l,k],j)=>`<span class="${j===nå?'na':''}" style="left:${p/(D.n-1)*100}%"><u>${esc(l)}</u><s>${esc(k??l)}</s></span>`).join('')}</div></div>${fart&&!lopRolig()?`<div class="ss" role="group" aria-label="Speed">${[['','Slow'],['15','Fast']].map(([k,t])=>`<button data-do="lopfart" data-id="${k}" aria-pressed="${lopFart===k}">${t}</button>`).join('')}</div>`:''}</div></div>`;
}
// Bare det som har endret seg, byttes, så søylene glir og knappene beholder fokus.
function lopTegn(id,dra=false){
  const S=LOP[id],e=document.querySelector(`[data-lop="${CSS.escape(id)}"]`);if(!S||!e)return false;const{D,p}=S,B=lopBilde(D,p),sett=(x,t)=>{if(x&&x.textContent!==t)x.textContent=t};
  sett(e.querySelector('.lopt'),B.tittel);sett(e.querySelector('.lopu'),B.under);
  for(const r of B.R){const l=e.querySelector(`.lopl[data-i="${r.i}"]`);if(!l)continue;l.style.setProperty('--y',r.plass);l.style.setProperty('--b',r.b.toFixed(2));l.toggleAttribute('data-ute',r.ute);sett(l.firstElementChild,String(r.plass+1));sett(l.querySelector('.lopv'),D.vis(r.v));const n=l.querySelector('.lopn'),t=r.ny?'Passed '+r.ny:'';if(n.textContent!==t)n.innerHTML=t?ic('arrow-up')+esc(t):''}
  const f=e.querySelector('.lopd input');if(!dra)f.value=p;f.style.setProperty('--p',p/(D.n-1)*100+'%');f.setAttribute('aria-valuetext',B.tittel);const nå=lopMerke(D,p);e.querySelectorAll('.lopd div>span').forEach((s,j)=>s.classList.toggle('na',j===nå));
  const k=e.querySelector('[data-do=lopspill]'),[i,t]=lopKnapp(S);if(k.getAttribute('aria-label')!==t){if(k.title||k.dataset.hl!==undefined)k.title=t;k.setAttribute('aria-label',t);k.innerHTML=ic(i)}return true;
}
function lopStart(id){const S=LOP[id];if(!S||S.kj)return;if(S.p>=S.D.n-1)S.p=0;S.kj=true;S.sist=0;requestAnimationFrame(t=>lopGaa(id,t))}
function lopGaa(id,t){
  const S=LOP[id];if(!S?.kj)return;const{D}=S,dt=S.sist?Math.min(.1,Math.max(0,(t-S.sist)/1e3)):0;S.sist=t;S.p=Math.min(D.n-1,S.p+(D.n-1)/lopSek(D)*dt);if(S.p>=D.n-1)S.kj=false;
  // Er siden byttet, stopper løpet på slutten.
  if(!lopTegn(id)){S.kj=false;S.p=D.n-1;return}if(S.kj)requestAnimationFrame(t=>lopGaa(id,t));
}
document.addEventListener('input',e=>{const id=e.target.dataset?.lopd,S=id&&LOP[id];if(!S)return;S.kj=false;S.p=Math.max(0,Math.min(S.D.n-1,+e.target.value));lopTegn(id,true)});
document.addEventListener('keydown',e=>{const id=e.target.dataset?.lopd,S=id&&LOP[id],v={ArrowLeft:-1,ArrowDown:-1,ArrowRight:1,ArrowUp:1}[e.key];if(!S||!v)return;e.preventDefault();S.kj=false;S.p=Math.max(0,Math.min(S.D.n-1,v<0?Math.ceil(S.p-1e-6)-1:Math.floor(S.p+1e-6)+1));lopTegn(id)});

/* ---------- PC time, Long term ---------- */
// lopPer er et år, 'alt' for alt som er målt, 'd0' og 'd1' for i dag og i går, eller tomt for det som passer best. lopHva er alt, spill eller resten.
let lopPer='',lopHva='',lopType='',lopMinne=['',null];
const LOPVENT=14,lopHvem={'':['Everything',()=>true],spill:['Games',n=>catOf(n)==='Spill'],rest:['Not games',n=>catOf(n)!=='Spill']};
const lopDager=(f,t)=>{let n=0;for(const k in store.days)if(k>=f&&k<=t&&mins(-until(k))>=1)n++;return n};
function lopPerioder(){
  const idag=key(Date.now()),f=key(dayAt(Math.max(0,age()))),å=[];for(let y=+idag.slice(0,4);y>=+f.slice(0,4);y--){const a=[y+'-01-01',f].sort()[1],b=[y+'-12-31',idag].sort()[0];if(lopDager(a,b)>=LOPVENT)å.push([String(y),String(y),a,b])}
  const alt=['alt','Since you started',f,idag];return f.slice(0,4)===idag.slice(0,4)?å.length?å:[alt]:age()<365||!å.length?[alt,...å]:[...å,alt];
}
// I dag og i går. De virker fra første dag, så er det målt for lite til resten, begynner siden der.
const lopDagene=()=>[['d0','Today',0],['d1','Yesterday',1]].filter(d=>dagLopProg(d[2]).length>1),lopValg=()=>[...lopDagene(),...lopPerioder()];
const lopNaa=()=>{const P=lopPerioder(),D=lopDagene();return[...D,...P].find(p=>p[0]===lopPer)||(age()<0||lopDager(P[0][2],P[0][3])<LOPVENT?D[0]:0)||P[0]};
// Dagen time for time. Everything er typene mot hverandre, og de to andre er spillene og programmene hver for seg.
function lopDagData(k){
  const L=dagLopProg(k);if(lopHva)return dagLopData(k,L.filter(([n])=>lopHvem[lopHva][1](n)),'l'+lopHva);
  const M=new Map;for(const[n,h]of L){const c='c:'+catOf(n),o=M.get(c)||M.set(c,Array(24).fill(0)).get(c);for(let i=0;i<24;i++)o[i]+=h[i]||0}return dagLopData(k,[...M],'l');
}
// Hva «Other» er mest av, de to som er brukt lengst.
const lopAnnet=k=>{const L=dagLopProg(k).filter(([n])=>catOf(n)==='Annet').map(([n,h])=>[vis(n),add(h)]).filter(x=>x[1]>=1).sort((a,b)=>b[1]-a[1]).slice(0,2);return L.length?`Other is mostly ${L.map(x=>x[0]).join(' and ')}`:''};
function lopDagen([,,k],hode,valg){
  const D=lopDagData(k),S=LOP.pctid;if(!D)return[...hode,pcFaner()+`<section><div class="t"><div></div>${valg}</div><div class="lopf"><i>${ic('flag')}</i><div><b>No race here yet</b><span class="m">It takes at least two ${lopHva==='spill'?'games':lopHva?'programs':'types'}.</span></div></div></section>`];
  if(S&&!S.kj&&S.D.nr===D.nr&&S.p>=S.D.n-1)S.p=D.n-1;const F=ulikeFarger(D.N),V=D.N.map((_,i)=>i).sort((a,b)=>D.V[b].at(-1)-D.V[a].at(-1)).slice(0,6);
  return[...hode,pcFaner()+`<section>${lopFelt('pctid',D,{valg,fart:false})}</section><section>${hdr('How the day went')}${linjer(V.map(i=>({n:lopNavn(D.N[i]),f:F[i],D:D.V[i],ico:hvIko(D.N[i],hvType(D.N[i])?F[i]:''),t:hvType(D.N[i])?D.N[i].slice(2):undefined})),Array.from({length:D.n},(_,p)=>({l:D.tittel(p),full:D.tittel(p),etter:p===D.n-1&&V.some(i=>D.N[i]==='c:Annet')?lopAnnet(k):''})),{ende:true,rett:true,tom:'None',kl:'lopg'})}</section>`];
}
// Summene for hvert steg: ett steg per dag under to måneder, ellers ett per uke. Timer fra Steam ligger ikke i dagene, så de er aldri med.
function lopData([id,,f,t]){
  const nr=[id,lopHva,f,t].join('|'),ny=nr+'|'+Math.floor(mins(0)/5)+'|'+JSON.stringify(store.apps).length;if(lopMinne[0]===ny)return lopMinne[1];
  const tot=until(t)-until(f)+1,g=tot<60?1:7,E=[];for(let d=0;d<tot-1;d+=g)E.push(d);E.push(tot-1);const ok=lopHvem[lopHva][1],S=new Map,F=[];let j=0;
  for(let d=0;d<tot;d++){const a=store.days[pluss(f,d)]?.a||{};for(const n in a)if(a[n]>0&&catOf(n)!==HIDE&&ok(n))S.set(n,(S.get(n)||0)+a[n]);if(d===E[j]){F.push(new Map(S));j++}}
  const med=new Set;for(const M of F)for(const[n]of rank(M).slice(0,10))med.add(n);const N=rank(S).map(x=>x[0]).filter(n=>med.has(n)&&S.get(n)>=1),dag=p=>{const a=Math.floor(p);return E[a]+(a+1<E.length?(E[a+1]-E[a])*(p-a):0)},steg=d=>{const a=E.findLastIndex(x=>x<=d);return a+1<E.length?a+(d-E[a])/(E[a+1]-E[a]):a};
  const merker=[],år=f.slice(0,4)!==t.slice(0,4);if(g===7){let m=f.slice(0,7);while(m<=t.slice(0,7)){const d=Math.max(0,until(m+'-01')-until(f)),x=from(m+'-01');merker.push([steg(d),fmt(x,{month:'short'}).slice(0,3)+(år&&m.endsWith('-01')?' '+m.slice(0,4):''),fmt(x,{month:'short'})[0]]);m=mndFlytt(m,1)}while(merker.length>13)merker.splice(0,merker.length,...merker.filter((_,i)=>!(i%2)));if(merker.length>2&&merker[1][0]-merker[0][0]<2.5)merker.shift()}
  else{const h=Math.ceil((tot-1)/42)*7;for(let d=0;d<tot-Math.ceil(h/2);d+=h)merker.push([d,fmt(from(pluss(f,d)),SH)]);merker.push([tot-1,t===key(Date.now())?'Today':fmt(from(t),SH)])}
  const D={nr,N,V:N.map(n=>F.map(M=>M.get(n)||0)),n:E.length,maks:10,sek:40*Math.min(1,Math.max(.25,(E.length-1)/50)),vis:v=>v<60?dur(v):v<600&&g===1?dur(v):heleTimer(v),tittel:p=>fmt(from(pluss(f,Math.round(dag(p)))),{day:'numeric',month:'long',year:'numeric'}),dato:p=>'on '+fmt(from(pluss(f,Math.ceil(dag(p)))),{day:'numeric',month:'long',...(år?{year:'numeric'}:{})}),midt:p=>`Day ${Math.round(dag(p))+1} of ${tot}`,merker,dager:tot};
  lopMinne=[ny,D];return D;
}
/* Hver type, måned for måned */
function lopTyper([,,f,t]){
  const M=[];for(let m=f.slice(0,7);m<=t.slice(0,7);m=mndFlytt(m,1)){const s=m+'-01',e=pluss(mndFlytt(m,1)+'-01',-1),a=s<f?f:s,b=e>t?t:e,n=until(b)-until(a)+1;M.push({m,a,b,n,hel:a===s&&b===e})}
  if(M.filter(x=>x.hel).length<2)return'';const L=M.filter(x=>x.n>=7),G=L.map(x=>group(-until(x.a),-until(x.b),'','c')),alle=new Map;for(const g of G)for(const[c,m]of g)alle.set(c,(alle.get(c)||0)+m);
  const T=rank(alle).filter(x=>x[1]>=60&&x[0]!==HIDE).slice(0,6).map(x=>x[0]);if(!T.length)return'';if(!T.includes(lopType))lopType='';const år=f.slice(0,4)!==t.slice(0,4),P=L.map(x=>({l:fmt(from(x.a),{month:'short'}).slice(0,3),full:fmt(from(x.a),{month:'long',...(år?{year:'numeric'}:{})})+(x.hel?'':`, ${fl(x.n,'day')}`)}));
  const S=T.filter(c=>!lopType||c===lopType).map(c=>({n:visT(c),t:c,f:`var(--${hueC(c)})`,D:G.map((g,i)=>(g.get(c)||0)/L[i].n*7)})),uke=(until(t)-until(f)+1)/7,R=lopType?rank(group(-until(f),-until(t),'c:'+lopType,'a')).filter(x=>x[1]>=1).slice(0,6):[];
  return`<section>${hdr('Each type, month by month','Hours a week')}${linjer(S,P,{kl:'lopg'})}<div class="lopy" role="group" aria-label="Show one type">${T.map(c=>`<button data-do="loptype" data-id="${esc(c)}" aria-pressed="${lopType===c}"><i class="pcr ${ringF(c)}"></i>${esc(visT(c))}</button>`).join('')}${lopType?`<button class="bt" data-do="loptype" data-id="${esc(lopType)}">${ic('x')}Show all</button>`:''}</div>${R.length?`<div class="lopp">${R.map(([n,m])=>`<div style="--q:${spillfarge(n)}">${ico(n)}<b class="el">${catOf(n)==='Spill'?tilSpill(n):esc(vis(n))}</b>${bar(m/R[0][1]*100)}<span>${dur(m/uke)} a week</span></div>`).join('')}</div>`:''}</section>`;
}
function kapplopside(){
  const P=lopValg(),p=lopNaa(),dag=typeof p[2]==='number',n=dag?LOPVENT:age()<0?0:lopDager(p[2],p[3]),knapp=P.length>1?`<button class="bt" id="lopper" data-do="lopper" aria-haspopup="menu">${ic('calendar')}${p[1]}${ic('chevron-down')}</button>`:`<span class="m">${n>=LOPVENT?p[1]:''}</span>`,hode=['PC time','What takes your time, month by month',knapp],valg=`<div class="ss" role="group" aria-label="What is in the race">${Object.entries(lopHvem).map(([k,[t]])=>`<button data-do="lophva" data-id="${k}" aria-pressed="${lopHva===k}">${t}</button>`).join('')}</div>`;
  if(dag)return lopDagen(p,hode,valg);if(n<LOPVENT)return[...hode,pcFaner()+`<section>${tomSide('flag',`The race starts on ${fmt(from(pluss(key(Date.now()),LOPVENT-n)),{day:'numeric',month:'long'})}`,`It needs ${LOPVENT} days to have something to show. You have ${n}.`)}</section>`];
  if(tgfVis&&tgfMnd(p).length>1)return[...hode,pcFaner()+`<section>${tgfRuter(p,valg)}</section>`+lopTyper(p)];
  const D=lopData(p);return[...hode,pcFaner()+`<section>${D.N.length<2?`<div class="t"><div></div>${valg}</div><div class="lopf"><i>${ic('flag')}</i><div><b>No race here yet</b><span class="m">It takes at least two ${lopHva==='spill'?'games':'programs'}.</span></div></div>`:lopFelt('pctid',D,{valg:`<div class="ctl">${tgfVelg(p)}${valg}</div>`})}</section>`+lopTyper(p)];
}
const LOPDO={lopspill:id=>{const S=LOP[id];if(!S)return;if(lopRolig()){S.p=S.p>0?Math.ceil(S.p-1e-6)-1:S.D.n-1;return lopTegn(id)}if(S.kj){S.kj=false;lopTegn(id)}else{lopStart(id);lopTegn(id)}},lopfart:k=>{lopFart=k;try{localStorage.setItem('maya-lopfart',k)}catch{}draw()},lophva:k=>{lopHva=k;draw()},loptype:c=>{lopType=lopType===c?'':c;glFold(draw,{sek:'#view>section',rad:':scope>:not(.lopp)',panel:'.lopp',hold:()=>document.querySelector(`.lopy [data-id="${c}"]`)})},
  lopper:()=>{const r=$('lopper').getBoundingClientRect(),v=lopNaa()[0];meny(lopValg().map(p=>['',p[1],()=>{lopPer=p[0];draw()},{valgt:p[0]===v}]),r.right-200,r.bottom+6)}};
addEventListener('hashchange',e=>{if(pcNy(e))lopPer=lopHva=lopType=''});
