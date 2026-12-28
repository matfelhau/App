/* Game Market: kursen med lys og stripe, to spill i samme kurs, listen med dag, uke og måned, Tiles, det som flytter markedet, og Automatic. Settes inn foran start.js av build.py. */
const BSVALG={x:'1 min',f:'5 min',h:'1 h',d:'Today',w:'1 week',m:'1 month',a:'All'};
let bsV='d',bsFri=null,bsMed='',bsMeny=false,bsLik=false,bsDra=null,bsSort={k:'pris',o:-1},bsFlis=false,bsLaas=null,bsAuto=false,bsSiden='',autoUt=null; // bsFri er det du har dratt fram i stripen: {a, b}, dager siden, eldst først
try{const v=localStorage.getItem('altmulig-prisvis'),s=JSON.parse(localStorage.getItem('altmulig-prissort')||'null'),sist=localStorage.getItem('altmulig-prissett');if('xfhdwma'.includes(v||'-'))bsV=v;if(s&&['pris','dag','uke','mnd','eier'].includes(s.k)&&Math.abs(s.o)===1)bsSort={k:s.k,o:s.o};if(/^\d{4}-\d\d-\d\d$/.test(sist||''))bsSiden=sist}catch{}
const bsHusk=(k,v)=>{try{localStorage.setItem('altmulig-'+k,v)}catch{}};
/* ---------- Lysene ---------- */
// Åpning, slutt, høyeste og laveste for et tidsrom. Prisen går i rette linjer mellom øktene, så bare endene av dem må sjekkes.
// Med den nye regelen svinger prisen hele tiden, så den sjekkes også innimellom.
const bsPrøver=(a,b)=>{const n=Math.max(4,Math.min(24,Math.round((b-a)/18e5)));return Array.from({length:n-1},(_,i)=>a+(b-a)*(i+1)/n)};
function bsLys(K,g){
  const S=store.sess.filter(x=>x.n===g),B=new Map,bane=k=>{if(!B.has(k))B.set(k,{p:prisBane(K,g,k,S),m:dagBit(g,k,S)});return B.get(k)};
  return(t0,t1)=>{const k=key(t0),b=bane(k),nå=Date.now(),slutt=Math.min(t1,nå),T=[t0,...S.filter(x=>x.e>t0&&x.s<slutt).flatMap(x=>[x.s,x.e]).filter(t=>t>t0&&t<slutt),...nyKurs(k)?bsPrøver(t0,slutt):[],slutt],P=T.map(b.p);if(t1>=nå)P[P.length-1]=naa(K,g);
    return{t0,t1,o:P[0],c:P.at(-1),h:Math.max(...P),l:Math.min(...P),m:Math.max(0,b.m(slutt)-b.m(t0))}};
}
// Hvilke tidsrom som vises, og hvor brede de er. Første dagen begynner dagen da spillet først ble spilt.
function bsRom(K,g){
  const nå=Date.now(),n=K.get(g).length,L=[];let a,b=0,type=bsV,start=0;const ny=førsteDag(K,g);if(ny&&type!=='h')type='d';
  if(bsFri&&!ny){a=Math.min(n-1,bsFri.a);b=Math.min(a,bsFri.b);type=a-b<3?'t':a-b<10?'w':a-b<=100?'m':'a'}
  else if(type==='h'){for(let t=Math.floor(nå/12e4)*12e4-58*6e4;t<=nå;t+=12e4)L.push([t,t+12e4]);return{L,type}}
  else{a={x:0,f:0,d:0,w:6,m:29,a:n-1}[type];a=Math.min(a,n-1);if(type==='a'&&a<=60)type='m'}
  if(ny){const f=store.sess.find(x=>x.n===g&&x.e>+dayAt(0));start=f?Math.max(+dayAt(0),new Date(f.s).setMinutes(0,0,0)):0}
  if(type==='m')for(let k=a;k>=b;k--)L.push([+dayAt(k),+dayAt(k-1)]);
  else if(type==='a'){let q=mandag(dayAt(a));for(const s=+dayAt(b-1);+from(q)<s;q=pluss(q,7))L.push([+from(q),Math.min(s,+from(pluss(q,7)))])}
  else{const steg=type==='w'?(($('main').clientWidth||900)<620?4:1):type==='t'?1:.5;for(let k=a;k>=b;k--){const d=dayAt(k),s=+dayAt(k-1);for(let t=0;t<24;t+=steg){const q=+new Date(d.getFullYear(),d.getMonth(),d.getDate(),Math.floor(t),t%1*60);if(q>=start&&q<s&&(!L.length||q>L.at(-1)[0])){if(L.length)L.at(-1)[1]=q;L.push([q,s])}}}if(ny)L.splice(Math.max(4,Math.ceil((nå-start)/18e5)+1))}
  return{L,type:type==='t'?'w':type};
}
function bsRegn(K,g,R){
  const nå=Date.now(),f=bsLys(K,g),første=+dayAt(K.get(g).length-1);if(R.type!=='a')return R.L.map(([a,b])=>a>nå||b<=første?null:f(a,b));
  return R.L.map(([a,b])=>{const D=[];for(let k=key(a);+from(k)<b&&+from(k)<=nå;k=pluss(k,1))if(+from(k)>=første)D.push(f(+from(k),+from(pluss(k,1))));return D.length?{t0:a,t1:b,o:D[0].o,c:D.at(-1).c,h:Math.max(...D.map(x=>x.h)),l:Math.min(...D.map(x=>x.l)),m:add(D.map(x=>x.m))}:null});
}
const bsSkala=(lo,hi)=>{const v=hi-lo,st=[.05,.1,.2,.5,1,2,5,10,20,25,50,100,200,500].find(s=>(v+s*.3)/s<=4)||1000,A=Math.floor((lo-st*.1)/st)*st;return[st,A,Math.max(A+st*2,Math.ceil((hi+st*.1)/st)*st)]};
// Navnene under grafen. Høyst seks, og aldri to like etter hverandre.
function bsMerker(R){
  const n=R.L.length,smal=($('main').clientWidth||900)<620,maks=smal?4:7,M=[];let sist='';R.L.forEach(([a],i)=>{const d=new Date(a),t=R.type==='h'?(Math.round(a/6e4)%10===0?klok(a):''):R.type==='d'?(d.getMinutes()?'':klok(a)):R.type==='w'?(d.getHours()?'':fmt(a,{weekday:'short',day:'numeric'})):R.type==='m'?fmt(a,SH):fmt(a,{month:'short'});if(t&&t!==sist){M.push([i,t]);sist=t}});
  const h=Math.max(1,Math.ceil(M.length/maks));return M.filter((_,j)=>(M.length-1-j)%h===0).map(([i,t])=>`<s style="left:${(i+.5)/n*100}%">${t}</s>`).join('');
}
const bsNaar=(R,x)=>R.type==='m'?near(-until(key(x.t0))):R.type==='a'?ukeNavn(key(x.t0)):R.type==='w'?`${fmt(x.t0,{weekday:'long'})}, ${klok(x.t0)} to ${klok(x.t1)}`:`${klok(x.t0)} to ${klok(x.t1)}`;
function bsGraf(K,g,R,V){
  const n=V.length,E=V.filter(Boolean),p=naa(K,g),lav=Math.min(...E.map(x=>x.l)),høy=Math.max(...E.map(x=>x.h)),strek=bsStrek(R,V,bsSkala(lav,høy)[2]-bsSkala(lav,høy)[1]),Q=strek&&bsPunkter(K,g,R,V),[st,A,Y]=strek?bsSkala(Math.min(...Q.map(q=>q[1])),Math.max(...Q.map(q=>q[1]))):bsSkala(lav,høy),y=v=>100-(v-A)/(Y-A)*100,w=100/n,mest=Math.max(1,...E.map(x=>x.m)),d=st<1?st<.1?2:1:0,H=handler().filter(h=>h[1]===g);
  const lys=strek?bsLinje(Q,y):V.map((x,i)=>{if(!x)return'';const ned=x.c<x.o-1e-9,t=y(Math.max(x.o,x.c)),h=Math.max(.9,Math.abs(y(x.o)-y(x.c))),c=ned?'n':'o',m=(i+.5)*w;return`<path class="${c}" d="M${nf2(m)} ${nf2(y(x.h))}V${nf2(y(x.l))}"/><rect class="${c}" x="${nf2(m-w*.29)}" y="${nf2(t)}" width="${nf2(w*.58)}" height="${nf2(h)}"/>`}).join('');
  const felt=V.map((x,i)=>{if(!x)return'';const D=new Map;for(const[t,,a,q]of H)if(t>=x.t0&&t<x.t1){const s=a<0?'You sold':'You bought',o=D.get(s)||{n:0,v:0};o.n+=Math.abs(a);o.v+=Math.abs(a)*q;D.set(s,o)}
    const k=key(x.t0),tip=R.type==='m'?prisHvorfor(K,g,k):`${bsNaar(R,x)}\nPrice\t${ett(x.o)} to ${ett(x.c)}${x.m>=1?`\n${catOf(g)==='Spill'?'Played':'Used'}\t${dur(x.m)}`:''}${[...D].map(([s,o])=>`\n${s}\t${nf(o.n)} at ${ett(o.v/o.n)}`).join('')}`,dag=R.type==='m';
    return`<${dag?`button data-do="ukokt" data-id="${k}"`:`div role="img" tabindex="${n>60?-1:0}"`} class="col" style="left:${nf2((i+.5)*w)}%;width:${nf2(w)}%" data-tip="${esc(tip)}">${x.m>=1?`<i class="bsm ${x.c<x.o-1e-9?'n':'o'}" style="height:${nf2(Math.max(3,x.m/mest*38))}px"></i>`:''}${[...D].map(([s],j)=>`<i class="hpk ${s==='You sold'?'s':'b'}" style="top:calc(${nf2(y(x.l))}% + ${12+j*11}px)"></i>`).join('')}</${dag?'button':'div'}>`}).join('');
  return`<div class="bsg${strek?` blj ${Q.at(-1)[1]<Q[0][1]?'n':''}`:''}" id="bsg" ${bsFri?'data-fri="1"':''} style="--n:${n}">${Array.from({length:Math.round((Y-A)/st)+1},(_,i)=>`<div class="gl" style="bottom:${nf2(i*st/(Y-A)*100)}%"><em>${nf(A+i*st,d)}</em></div>`).join('')}<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${lys}</svg><div class="bsl ${p<(E[0]?.o??p)?'n':''}" style="top:${nf2(y(p))}%">${strek?`<i style="left:${nf2(Q.at(-1)[0])}%"></i>`:''}<b>${ett(p)}</b></div>${felt}${bsMerker(R)}</div>`;
}
/* ---------- To spill i samme kurs ---------- */
function bsTo(K,g,h,R){
  const F=ulikeFarger([g,h]),P=[g,h].map(n=>bsRegn(K,n,R).map(x=>x&&x.c)),fra=P[0].findIndex((_,i)=>P.every(L=>L[i]!==null));if(fra<0)return'';
  const V=bsLik?P.map(L=>L.map((v,i)=>v===null||i<fra?null:(v/L[fra]-1)*100)):P,E=V.flat().filter(v=>v!==null),[st,A,Y]=bsSkala(Math.min(...E),Math.max(...E)),n=R.L.length,x=i=>(i+.5)/n*100,y=v=>100-(v-A)/(Y-A)*100,tall=v=>bsLik?`${v>.5?'+':v<-.5?'−':''}${nf(Math.abs(v))}%`:ett(v);
  const slutt=V.map((L,i)=>({i,v:L.findLast(v=>v!==null),t:0})).map(o=>({...o,t:y(o.v)})).sort((a,b)=>a.t-b.t);if(slutt[1].t-slutt[0].t<10)slutt[1].t=slutt[0].t+10;
  return`<div class="bsg to" id="bsg">${Array.from({length:Math.round((Y-A)/st)+1},(_,i)=>`<div class="gl ${bsLik&&Math.abs(A+i*st)<1e-9?'null':''}" style="bottom:${nf2(i*st/(Y-A)*100)}%"><em>${bsLik?tall(A+i*st):nf(A+i*st,st<1?1:0)}</em></div>`).join('')}<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${V.map((L,j)=>{let på=false;return`<path class="c" style="stroke:${F[j]}" d="${L.map((v,i)=>{if(v===null){på=false;return''}const s=`${på?'L':'M'}${nf2(x(i))} ${nf2(y(v))}`;på=true;return s}).join('')}"/>`}).join('')}</svg>${slutt.map(o=>`<span class="bse" style="top:${nf2(o.t)}%">${ico([g,h][o.i])}<b>${tall(o.v)}</b></span>`).join('')}${R.L.map((_,i)=>V.every(L=>L[i]===null)?'':`<div class="col" role="img" tabindex="${n>60?-1:0}" style="left:${nf2(x(i))}%;width:${nf2(100/n)}%" data-tip="${esc(bsNaar(R,{t0:R.L[i][0],t1:R.L[i][1]})+[g,h].map((m,j)=>V[j][i]===null?'':`\n\u0001${m}\t${tall(V[j][i])}`).join(''))}"></div>`).join('')}${bsMerker(R)}</div>${bsLik?`<p class="m bsd1">Change since ${R.type==='m'||R.type==='a'?fmt(R.L[fra][0],{day:'numeric',month:'long'}):fmt(R.L[fra][0],{weekday:'long',hour:'2-digit',minute:'2-digit'})}</p>`:''}`;
}
/* ---------- Stripen under ---------- */
const bsVindu=n=>bsFri?{a:Math.min(n-1,bsFri.a),b:Math.min(n-1,bsFri.b)}:{a:Math.min(n-1,{x:0,f:0,h:0,d:0,w:6,m:29,a:n-1}[bsV]),b:0};
function bsStripe(K,g){
  const P=K.get(g),n=P.length;if(n<8)return'';const{a,b}=bsVindu(n),lo=Math.min(...P),h=Math.max(...P)-lo||1,ut=Math.max(1,Math.ceil(n/240)),L=[];for(let i=n-1;i>=0;i-=ut)L.unshift(i);if(L[0])L.unshift(0);
  return`<div class="bss" id="bss"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 100L${L.map(i=>`${nf2(i/(n-1)*100)} ${nf2(92-(P[i]-lo)/h*78)}`).join('L')}L100 100Z"/></svg><div class="bsw" id="bsw" tabindex="0" role="slider" aria-label="Days in the graph. Move with the arrow keys, and hold Shift to change the length" aria-valuemin="0" aria-valuemax="${n-1}" aria-valuenow="${n-1-b}" aria-valuetext="${pspenn(key(dayAt(a)),key(dayAt(b)))}" style="left:${nf2((n-1-a)/n*100)}%;width:${nf2((a-b+1)/n*100)}%"><i data-kant="v"></i><i data-kant="h"></i></div></div><p class="m bsst"><span>${near(n-1)}</span><span>Today</span></p>`;
}
const bsFelt=(K,g)=>{if(blPaa())return blGraf(K,g)+(førsteDag(K,g)?'':bsStripe(K,g));const R=bsRom(K,g);return(bsMed&&K.has(bsMed)&&bsMed!==g&&!førsteDag(K,g)&&bsTo(K,g,bsMed,R)||bsGraf(K,g,R,bsRegn(K,g,R)))+(førsteDag(K,g)?'':bsStripe(K,g))};
function bsTil(a,b){const n=kurser().get(aksje)?.length||1;b=Math.max(0,Math.min(n-1,b));a=Math.max(b,Math.min(n-1,a));bsFri={a,b};const e=$('bsfelt');if(!e)return;e.innerHTML=bsFelt(kurser(),aksje);for(const x of document.querySelectorAll('[data-do=prvis]'))x.setAttribute('aria-pressed','false');const u=$('bsu');if(u)u.textContent=bsUnder()}
const bsUnder=()=>bsFri?pspenn(key(dayAt(bsFri.a)),key(dayAt(bsFri.b))):{x:'The last minute, live',f:'The last 5 minutes, live',h:'The last hour',d:'Price today, live',w:'The last 7 days, hour by hour',m:'The last 30 days, day by day',a:'Since you started'}[bsV];
document.addEventListener('pointerdown',e=>{const s=e.target.closest?.('#bss');if(!s||e.button)return;e.preventDefault();const n=kurser().get(aksje).length,r=s.getBoundingClientRect();let{a,b}=bsVindu(n);if(!e.target.closest('.bsw')){const l=a-b;b=Math.max(0,Math.min(n-1-l,Math.round((1-(e.clientX-r.left)/r.width)*n-l/2)));a=b+l;bsTil(a,b)}bsDra={r,n,a,b,x:e.clientX,kant:e.target.dataset?.kant||''}});
document.addEventListener('pointermove',e=>{if(!bsDra)return;if(!(e.buttons&1)){bsDra=null;return}const{r,n,a,b,x,kant}=bsDra,d=Math.round((x-e.clientX)/r.width*n);let A=a,B=b;if(!kant){const l=a-b;B=Math.max(0,Math.min(n-1-l,b+d));A=B+l}else if(kant==='v')A=Math.max(b,a+d);else B=Math.min(a,b+d);const v=bsVindu(n);if(A!==v.a||B!==v.b)bsTil(A,B)});
addEventListener('pointerup',()=>{if(bsDra){bsDra=null;$('bsw')?.focus({preventScroll:true})}});addEventListener('pointercancel',()=>bsDra=null);
document.addEventListener('keydown',e=>{if(e.target.id!=='bsw'||!/^Arrow(Left|Right)$/.test(e.key))return;e.preventDefault();const n=kurser().get(aksje).length,{a,b}=bsVindu(n),d=e.key==='ArrowLeft'?1:-1;if(e.shiftKey)bsTil(Math.max(b,a+d),b);else{const l=a-b,q=Math.max(0,Math.min(n-1-l,b+d));bsTil(q+l,q)}$('bsw')?.focus({preventScroll:true})});
/* ---------- Toppen av grafen ---------- */
function bsTopp(K,g,G,p){
  const ny=førsteDag(K,g),i=K.get(g).at(-2)??10,med=!ny&&bsMed&&bsMed!==g&&K.has(bsMed)?bsMed:'',A=G.filter(n=>n!==g&&!førsteDag(K,n));
  return`<div class="bsh">${ico(g)}<div><h2 class="el">${esc(vis(g))}${med?` <span class="m">and</span> ${esc(vis(med))}`:''}</h2><p class="m" id="bsu">${ny?'First day on the market'+(BLSEK[bsV]?', live':''):bsUnder()}</p></div>${med?'':`<b class="pris"><span data-pris>${visPris(g,p)}</span></b><span class="bsdd ${p>=i?'opp':'ned'}">${pst(p,i)}</span>`}</div><div class="ctl bsc">${`<div class="ss" role="group" aria-label="Show">${Object.entries(BSVALG).map(([k,t])=>`<button data-do="prvis" data-id="${k}" aria-pressed="${!bsFri&&k===(ny&&'wma'.includes(bsV)?'d':bsV)}" ${ny&&'wma'.includes(k)?sperret(t,'Ready tomorrow'):''}>${t}</button>`).join('')}</div>`}${med?`<div class="ss" role="group" aria-label="Compare as"><button data-do="bslik" data-id="0" aria-pressed="${!bsLik}">Prices</button><button data-do="bslik" data-id="1" aria-pressed="${bsLik}">Same start</button></div><button class="bt" data-do="bsmed" data-id="">${ic('x')}<span class="el">Remove ${esc(vis(med))}</span></button>`:ny||!A.length?'':`<span class="kalw bskm"><button class="bt" data-do="bsmeny" id="bsmb" aria-expanded="${bsMeny}">Compare with</button>${bsMeny?`<span class="kal meny lgm" role="group" aria-label="Compare prices with">${A.map(n=>`<button data-do="bsmed" data-id="${esc(n)}">${ico(n)}<span class="el">${esc(vis(n))}</span><span class="m">${ett(naa(K,n))}</span></button>`).join('')}</span>`:''}</span>`}${med?'':blFormValg()}</div>`;
}
/* ---------- All games ---------- */
// Prisen da dagen for d dager siden var over. Var spillet ikke på børsen da, finnes ingen.
const bsDa=(K,g,d)=>{const P=K.get(g),i=P.length-1-d;return i<0||i<(K.fra?.get(g)??0)?null:P[i]};
// Har du ikke vært innom på to dager, måler dagen fra sist du var her.
function bsDag(){const d=bsSiden?-until(bsSiden):0;return d>=2&&d<=60?{d,t:'Since '+(d<7?fmt(dayAt(d),{weekday:'long'}):fmt(dayAt(d),SH))}:{d:1,t:'Day'}}
const bsEndring=(K,g,d)=>{const f=bsDa(K,g,d);return f===null?null:naa(K,g)/f-1};
function bsListe(K,G){
  const D=bsDag(),v={pris:g=>naa(K,g),dag:g=>bsEndring(K,g,D.d),uke:g=>bsEndring(K,g,7),mnd:g=>bsEndring(K,g,30),eier:g=>eier(g)}[bsSort.k],L=[...G].sort((a,b)=>{const x=v(a),y=v(b);return x===null?1:y===null?-1:(x-y)*bsSort.o||naa(K,b)-naa(K,a)}),hode=(k,t)=>`<th aria-sort="${bsSort.k===k?bsSort.o<0?'descending':'ascending':'none'}"><button data-do="bssort" data-id="${k}">${t}${bsSort.k===k?ic(bsSort.o<0?'arrow-down':'arrow-up'):''}</button></th>`,e=(g,d)=>(f=>f===null?'<span class="m">–</span>':pst(naa(K,g),f))(bsDa(K,g,d));
  return`<div class="scroll"><table class="bsta"><thead><tr><th>${mvis==='p'?'Program':'Game'}</th>${hode('pris','Price')}${hode('dag',D.t)}${hode('uke','Week')}${hode('mnd','Month')}${hode('eier','You have')}</tr></thead><tbody>${L.map(g=>`<tr><td><button class="vg1" data-do="maksje" data-id="${esc(g)}" aria-pressed="${g===aksje&&'tp'.includes(mvis)}">${name(g)}</button></td><td>${ett(naa(K,g))}</td><td>${e(g,D.d)}</td><td>${e(g,7)}</td><td>${e(g,30)}</td><td>${(n=>n?`<span title="Worth ${nf(n*naa(K,g))} coins">${nf(n)}</span>`:'<span class="m">None</span>')(eier(g))}</td></tr>`).join('')}</tbody></table></div>`;
}
/* ---------- Tiles ---------- */
// Deler flaten slik at hver rute får sin del, og ingen blir for smale. V er [navn, størrelse], størst først.
function bsRuter(V,x=0,y=0,w=100,h=100,f=2.4,ut=[]){
  if(!V.length)return ut;if(V.length===1){ut.push({n:V[0][0],x,y,w,h});return ut}const sum=add(V.map(v=>v[1]));let i=1,s=V[0][1];while(i<V.length-1&&s+V[i][1]/2<sum/2)s+=V[i++][1];const d=s/sum;
  if(w*f>=h){bsRuter(V.slice(0,i),x,y,w*d,h,f,ut);bsRuter(V.slice(i),x+w*d,y,w*(1-d),h,f,ut)}else{bsRuter(V.slice(0,i),x,y,w,h*d,f,ut);bsRuter(V.slice(i),x,y+h*d,w,h*(1-d),f,ut)}return ut;
}
let bsTid='u';const BSTID={d:['Today',0,1],u:['This week',null,7],m:['30 days',29,30]};
function bsFliser(K,G){
  const[,fra,siden]=BSTID[bsTid],a=fra===null?-until(mandag(Date.now())):fra,V=G.map(g=>[g,add(Array.from({length:a+1},(_,i)=>store.days[key(dayAt(i))]?.a?.[g]||0))]).sort((x,y)=>y[1]-x[1]),mest=V[0]?.[1]||0;if(mest<1)return empty('Nothing played in this time.');
  const T=new Map(V),R=bsRuter(V.filter(v=>v[1]>=1).slice(0,12).map(([g,m])=>[g,Math.max(m,mest*.05)]),0,0,100,100,($('main').clientWidth||900)<620?1.2:1.75);
  const bred=($('main').clientWidth||900)-40;return`<div class="bsv">${R.map(r=>{const f=bsDa(K,r.n,siden),x=medNavn(r.n);VIST.set(x.id,x);const e=f===null?0:naa(K,r.n)/f-1;return`<button data-do="maksje" data-id="${esc(r.n)}" class="${r.w/100*bred<78||r.h*3.3<44?'bsmi':r.w*r.h<700||r.w<16?'li':''} ${e<-.0005?'ned':'opp'}" style="left:${nf2(r.x)}%;top:${nf2(r.y)}%;width:${nf2(r.w)}%;height:${nf2(r.h)}%;--k:${spillfarge(r.n)}" title="${esc(vis(r.n))}, ${dur(T.get(r.n))} played">${spillPynt(x)}<span class="el">${esc(vis(r.n))}</span><em>${dur(T.get(r.n))} played</em><b>${f===null?'New':pst(naa(K,r.n),f)}</b></button>`}).join('')}</div>`;
}
/* ---------- What moves the market ---------- */
function bsNytt(K,G){
  const nå=playing()?.n,tekst=g=>{const m=store.days[key(dayAt(0))]?.a?.[g]||0;if(m>=1){if(g===nå)return`${catOf(g)==='Spill'?'You played ':''}${dur(nowMin()||m)} just now`;const x=store.sess.findLast(s=>s.n===g&&s.e>+dayAt(0));return`${dur(m)} ${x?(h=>h<12?'this morning':h<18?'this afternoon':'this evening')(new Date(x.e).getHours()):'today'}`}let d=1;while(d<400&&!((store.days[key(dayAt(d))]?.a?.[g]||0)>=1))d++;return d<2?'No hours today':d>=400?'No hours yet':`No hours for ${fl(d,'day')}`};
  const L=G.map(g=>({g,d:naa(K,g)-(K.get(g).at(-2)??10)})).filter(x=>Math.abs(x.d)>=.05).sort((a,b)=>Math.abs(b.d)-Math.abs(a.d)).slice(0,5);
  return hdr('What moves the market','Since midnight')+(L.map(({g,d})=>`<div class="hl">${ico(g)}<div><b class="el">${esc(vis(g))}</b><span class="m">${tekst(g)}</span></div><b class="${d>0?'opp':'ned'}">${d>0?'+':'−'}${ett(Math.abs(d))}</b></div>`).join('')||empty('Quiet so far today.'));
}
/* ---------- Automatic ---------- */
// store.kjopved={spill:{p, n: andeler, t: sjekket fram til}}, store.mandag={spill:{n, sist: mandagen for siste uke som er tatt}} og store.autosist={spill: da det sist ble handlet av seg selv}.
const kjopved=()=>store.kjopved&&typeof store.kjopved==='object'?store.kjopved:{},mandagsk=()=>store.mandag&&typeof store.mandag==='object'?store.mandag:{},autosist=g=>(store.autosist||{})[g]||0;
function autoFjern(k,g){if(!has(store[k]||{},g))return;delete store[k][g];if(!Object.keys(store[k]).length)delete store[k]}
function renskAuto(s){
  const tall=Number.isFinite,obj=o=>o&&typeof o==='object'&&!Array.isArray(o),bare=(k,ok,f)=>{if(s[k]===undefined)return;const E=obj(s[k])?Object.entries(s[k]).filter(([,o])=>ok(o)).map(([g,o])=>[g,f(o)]):[];if(E.length)s[k]=Object.fromEntries(E);else delete s[k]};
  bare('kjopved',o=>obj(o)&&tall(o.p)&&o.n>=1&&tall(o.n)&&tall(o.t),o=>({p:o.p,n:Math.floor(o.n),t:o.t}));bare('mandag',o=>obj(o)&&o.n>=1&&tall(o.n)&&/^\d{4}-\d\d-\d\d$/.test(o.sist),o=>({n:Math.floor(o.n),sist:o.sist}));bare('autosist',tall,t=>t);
}
const autoHandlet=(g,t)=>{store.autosist={...store.autosist,[g]:t}},autoFri=(g,t)=>t-autosist(g)>=864e5||t<autosist(g);
const autoNaar=(t,nå)=>key(t)===key(nå)?`at ${klok(t)}`:`on ${fmt(t,{weekday:'long',day:'numeric',month:'long'})} at ${klok(t)}`;
// Salget er gjort først. Så kjøp når prisen har falt, og til sist mandagskjøpet.
function kjopSjekk(K,nå){
  for(const g of Object.keys(kjopved())){
    const o=store.kjopved[g];if(!omsettes(g)||!K.has(g)){autoFjern('kjopved',g);dirty=true;continue}if(o.t>nå){o.t=nå;continue}const fra=Math.max(o.t,autosist(g)+864e5);if(fra>nå&&autosist(g)<=nå)continue;
    const x=selgNaar({p:o.p,opp:false,t:Math.min(nå,fra)},g,K,nå);if(!x){o.t=nå;continue}autoFjern('kjopved',g);
    if(o.n*x.p>ubrukt()+1e-6)varsle('utfordring',{id:'kjop'+x.t+g,n:g,T:`Not enough coins for ${vis(g)}`,s:`The price fell to ${nf(x.p,2)}, and ${fl(o.n,'share')} cost ${nf(o.n*x.p)}`,k:['Show','marked']});
    else{store.market=[...handler(),[x.t,g,o.n,kr3(x.p)]];autoHandlet(g,x.t);varsle('utfordring',{id:'kjop'+x.t+g,n:g,T:`Bought ${fl(o.n,'share')} of ${vis(g)}`,s:`For ${nf(x.p,2)} coins each, ${autoNaar(x.t,nå)}`,k:['Show','marked']})}save();
  }
  const u=mandag(nå);for(const g of Object.keys(mandagsk())){
    const o=store.mandag[g];if(!omsettes(g)){autoFjern('mandag',g);dirty=true;continue}if(o.sist>=u||!autoFri(g,nå))continue;o.sist=u;const p=naa(K,g);
    if(o.n*p>ubrukt()+1e-6)varsle('utfordring',{id:'man'+u+g,n:g,T:`Not enough coins for Monday’s ${vis(g)}`,s:`${fl(o.n,'share')} cost ${nf(o.n*p)}, and you have ${nf(ubrukt())}`,k:['Show','marked']});
    else{store.market=[...handler(),[nå,g,o.n,p]];autoHandlet(g,nå);varsle('utfordring',{id:'man'+u+g,n:g,T:`Bought ${fl(o.n,'share')} of ${vis(g)}`,s:`Your Monday buy, for ${nf(p,2)} coins each`,k:['Show','marked']})}save();
  }
}
// Hva som skjer med prisen som er skrevet inn for et kjøp. Den må ligge minst 5 % under salget.
function kjopTekst(v,p,g){
  if(!String(v).trim())return['Type the price you want',false];const n=lesTall(v),s=selgved()[g];if(Number.isNaN(n))return['Type a number, for example 80 or 80.5',false];if(n<=bkBunn())return['The price never goes as low as that',false];if(n>=p)return['It has to be lower than the price now',false];if(s&&n>s.p*.95)return[`It has to be at least 5% under your sell price, ${nf(s.p,2)}`,false];return['Buys when it falls to this',true];
}
function autoDel(g,p,har){
  const k=kjopved()[g],m=mandagsk()[g],s=selgved()[g],r=krAlle()[g],på=[s,k,m,r&&!r.av].filter(Boolean).length,ek=autoUt?.g===g&&autoUt.k==='kjop',[t,ok]=ek?kjopTekst(autoUt.v,p,g):[];
  const linje=(id,navn,under,on,mer='',av=false)=>`<div class="sav"><label for="${id}"><span><b>${navn}</b><span class="m" id="${id}t">${under}</span></span><input type="checkbox" class="sw" role="switch" id="${id}" ${on?'checked':''} ${av?'disabled':''}></label>${mer}</div>`;
  return`<div class="aut"><button class="aub" data-do="bsauto" aria-expanded="${bsAuto}"><span>Automatic</span><b>${på?`${på} on`:'Off'}</b>${ic('chevron-down')}</button>${bsAuto?(har||s?selgDel(g,p,har):linje('savb0','Sell all automatically','When you own shares',false,'',true))+linje('kjb','Buy when it falls',ek?t:k?`${fl(k.n,'share')} at ${nf(k.p,2)}`:'At a price you choose',ek||k,ek?`<form id="kjf"><span class="in"><input id="kjp" inputmode="decimal" autocomplete="off" aria-label="Price to buy at" aria-describedby="kjbt" value="${esc(autoUt.v)}"><i>coins</i></span><button class="bt" id="kjk" ${ok?'':'disabled'}>Set</button></form><div class="vk kjv">${[5,10,20].map(d=>[d,Math.round(p*(100-d))/100]).filter(x=>x[1]>bkBunn()).map(([d,v])=>`<button data-do="kjpv" data-id="${v}">${d}% down</button>`).join('')}</div>`:'')+linje('mnb',`Buy ${fl(m?.n||antall,'share')} every Monday`,m?`Next on ${fmt(from(pluss(m.sist,7)<=mandag(Date.now())?mandag(Date.now()):pluss(m.sist,7)),{weekday:'long',day:'numeric',month:'long'})}`:'At the price that day',!!m)+`<button class="sav krl" data-do="krapne" data-id="${esc(g)}"><span><b>Buy by itself</b><span class="m">${r?r.av?'Paused':krTekst(g,r):'While MAYA is open, or while you play'}</span></span>${ic('chevron-right')}</button>`:''}</div>`;
}
document.addEventListener('change',e=>{
  if(!['kjb','mnb'].includes(e.target.id))return;if(venterPåFil())return draw();const på=e.target.checked,g=aksje;
  if(e.target.id==='mnb'){if(på)store.mandag={...mandagsk(),[g]:{n:antall,sist:mandag(Date.now())}};else autoFjern('mandag',g);if(loaded)save();draw();$('mnb')?.focus()}
  else if(på){selgUt=null;autoUt={k:'kjop',g,v:''};draw();$('kjp')?.focus()}else{autoUt=null;autoFjern('kjopved',g);if(loaded)save();draw();$('kjb')?.focus()}
});
const kjopSkriv=()=>{const[t,ok]=kjopTekst(autoUt.v,naa(kurser(),autoUt.g),autoUt.g);$('kjbt').textContent=t;$('kjk').disabled=!ok};
document.addEventListener('input',e=>{if(e.target.id==='kjp'&&autoUt){autoUt.v=e.target.value;kjopSkriv()}});
document.addEventListener('submit',e=>{if(e.target.id!=='kjf')return;e.preventDefault();if(!autoUt||venterPåFil())return;const g=autoUt.g;if(!kjopTekst(autoUt.v,naa(kurser(),g),g)[1])return draw();store.kjopved={...kjopved(),[g]:{p:lesTall(autoUt.v),n:antall,t:Date.now()}};autoUt=null;if(loaded)save();draw();$('kjb')?.focus()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&e.target.id==='kjp'){autoUt=null;draw();$('kjb')?.focus()}else if(e.key==='Escape'&&bsMeny){e.stopImmediatePropagation();bsMeny=false;draw();$('bsmb')?.focus()}});
document.addEventListener('click',e=>{if(bsMeny&&e.target.isConnected&&!e.target.closest(".bskm")){bsMeny=false;draw()}});
// Prisen låses når knappen trykkes ned, og det er den du betaler.
document.addEventListener('pointerdown',e=>{if(e.target.closest?.('[data-do=mkjop],[data-do=mselg]'))bsLaas={g:aksje,p:naa(kurser(),aksje),t:Date.now()}},true);
const bsPris=(K,g)=>bsLaas?.g===g&&Date.now()-bsLaas.t<3e3&&Date.now()>=bsLaas.t?bsLaas.p:naa(K,g);
addEventListener('hashchange',()=>{bsMeny=false;bsDra=null;autoUt=null});
const BSDO={prvis:k=>{bsV=k;bsFri=null;if(BLSEK[k])bsMed='';bsHusk('prisvis',k);draw()},bslik:k=>{bsLik=k==='1';draw()},bsmeny:()=>{bsMeny=!bsMeny;draw();if(bsMeny)document.querySelector('.bskm .meny button')?.focus()},bsmed:g=>{bsMed=g;if(g&&BLSEK[bsV])bsV='h';bsMeny=false;draw()},
  bssort:k=>{bsSort=bsSort.k===k?{k,o:-bsSort.o}:{k,o:-1};bsHusk('prissort',JSON.stringify(bsSort));draw()},bsflis:k=>{bsFlis=k==='1';draw()},bstid:k=>{bsTid=k;draw()},bsauto:()=>{bsAuto=!bsAuto;autoUt=null;selgUt=null;draw()},kjpv:v=>{if(autoUt){autoUt.v=v;$('kjp').value=v;kjopSkriv();$('kjk').focus()}}};
