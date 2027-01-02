/* Game Market: kursen med lys, to spill i samme kurs, og kjøp når prisen faller. Settes inn foran start.js av build.py. */
let bsV='d',bsFri=null,bsMed='',bsMeny=false,bsLik=false,bsDra=null,bsSort={k:'pris',o:-1},bsFlis=false,bsLaas=null; // bsFri er et eget utsnitt av grafen: {a, b}, dager siden, eldst først
try{const v=localStorage.getItem('altmulig-prisvis'),s=JSON.parse(localStorage.getItem('altmulig-prissort')||'null');if('xfhdwma'.includes(v||'-'))bsV={f:'x',h:'d'}[v]||v;if(s&&['pris','dag','uke','mnd','eier'].includes(s.k)&&Math.abs(s.o)===1)bsSort={k:s.k,o:s.o}}catch{}
const bsHusk=(k,v)=>{try{localStorage.setItem('altmulig-'+k,v)}catch{}};
/* ---------- Lysene ---------- */
// Åpning, slutt, høyeste og laveste for et tidsrom. Prisen går i rette linjer mellom øktene, så bare endene av dem må sjekkes.
// Med den nye regelen svinger prisen hele tiden, så den sjekkes også innimellom.
const bsPrøver=(a,b)=>{const n=Math.max(4,Math.min(24,Math.round((b-a)/18e5)));return Array.from({length:n-1},(_,i)=>a+(b-a)*(i+1)/n)};
function bsLys(K,g){
  // Øktene legges på dagene sine først, så ikke alle leses på nytt for hver dag.
  const DS=new Map,B=new Map,bane=k=>{let b=B.get(k);if(!b){const S=DS.get(k)||[],p=prisBane(K,g,k,S,true);B.set(k,b={S,p,m:p.m})}return b};for(const x of mkOkter(g))for(let k=key(x.s);+from(k)<x.e;k=pluss(k,1))DS.has(k)?DS.get(k).push(x):DS.set(k,[x]);
  return(t0,t1)=>{const kl=knLys(K,g,t0,t1);if(kl!==undefined)return kl;const k=key(t0),b=bane(k),nå=Date.now(),slutt=Math.min(t1,nå),T=[t0,...b.S.filter(x=>x.e>t0&&x.s<slutt).flatMap(x=>[x.s,x.e]).filter(t=>t>t0&&t<slutt),...nyKurs(k)?bsPrøver(t0,slutt):[],slutt],P=T.map(b.p);if(t1>=nå)P[P.length-1]=naa(K,g);
    return{t0,t1,o:P[0],c:P.at(-1),h:Math.max(...P),l:Math.min(...P),m:Math.max(0,b.m(slutt)-b.m(t0))}};
}
// Hvilke tidsrom som vises, og hvor brede de er. Første dagen begynner dagen da spillet først ble spilt.
function bsRom(K,g){
  const nå=Date.now(),n=K.get(g).length,L=[];let a,b=0,type=bsV,start=0;const ny=førsteDag(K,g);if(type==='x')type='h';if(ny&&type!=='h')type='d';
  if(bsFri&&!ny){a=Math.min(n-1,bsFri.a);b=Math.min(a,bsFri.b);type=a-b<3?'t':a-b<10?'w':a-b<=100?'m':'a'}
  else if(type==='h'){for(let t=Math.floor(nå/6e4)*6e4-59*6e4;t<=nå;t+=6e4)L.push([t,t+6e4]);return{L,type}}
  else{const alder=n-1-(K.fra?.get(g)??0);a={x:0,f:0,d:0,w:Math.min(6,alder),m:Math.min(29,Math.max(9,alder)),a:Math.max(9,alder)}[type];a=Math.min(a,n-1);if(type==='a'&&a<=60)type='m'}
  if(ny){const f=store.sess.find(x=>x.n===g&&x.e>+dayAt(0));start=f?Math.max(+dayAt(0),new Date(f.s).setMinutes(0,0,0)):0}
  if(type==='m')for(let k=a;k>=b;k--)L.push([+dayAt(k),+dayAt(k-1)]);
  else if(type==='a'){const v=Math.ceil((a-b+1)/60);for(let k=b;k<=a;k+=v)L.unshift([+dayAt(Math.min(a,k+v-1)),+dayAt(k-1)])}
  else{const steg=type==='w'?(($('main').clientWidth||900)<620?6:3):type==='t'?1:.5;for(let k=a;k>=b;k--){const d=dayAt(k),s=+dayAt(k-1);for(let t=0;t<24;t+=steg){const q=+new Date(d.getFullYear(),d.getMonth(),d.getDate(),Math.floor(t),t%1*60);if(q>=start&&q<s&&(!L.length||q>L.at(-1)[0])){if(L.length)L.at(-1)[1]=q;L.push([q,s])}}}const slutt=L.findIndex(x=>x[0]>nå);if(slutt>0)L.length=Math.min(L.length,Math.max(type==='w'?1:4,slutt))}
  return{L,type:type==='t'?'w':type};
}
let bsTegnet={g:'',M:null};
function bsRegn(K,g,R){
  const nå=Date.now(),f=bsLys(K,g),første=+dayAt(K.get(g).length-1-(K.fra?.get(g)??0));if(R.type!=='a')return R.L.map(([a,b])=>a>nå||b<=første?null:f(a,b));
  const i0=+dayAt(0);if(bsTegnet.g!==g)bsTegnet={g,M:new WeakMap};try{return R.L.map(([a,b])=>{bkTegnet=b<=i0?bsTegnet.M:null;const D=[];for(let t=+from(key(a));t<b&&t<=nå;){const til=+from(pluss(key(t),1));if(t>=første){const x=f(t,til);if(x)D.push(x)}t=til}return D.length?{t0:a,t1:b,o:D[0].o,c:D.at(-1).c,h:Math.max(...D.map(x=>x.h)),l:Math.min(...D.map(x=>x.l)),m:add(D.map(x=>x.m))}:null})}finally{bkTegnet=null}
}
// Tallet på aksen skjules når lappen med prisen nå ligger oppå det.
const bsBak=(a,p)=>Math.abs(a-p)<7.5?' bak':'';
const bsSkala=(lo,hi)=>{const v=hi-lo,st=[.05,.1,.2,.5,1,2,5,10,20,25,50,100,200,500].find(s=>(v+s*.3)/s<=4)||myTrinn((v)/3.7),A=Math.max(lo>=0?0:-Infinity,Math.floor((lo-st*.1)/st)*st);return[st,A,Math.max(A+st*2,Math.ceil((hi+st*.1)/st)*st)]};
// Navnene under grafen. Høyst seks, og aldri to like etter hverandre.
function bsMerker(R){
  const n=R.L.length,smal=($('main').clientWidth||900)<620,maks=smal?4:7,M=[];let sist='';R.L.forEach(([a],i)=>{const d=new Date(a),t=R.type==='h'?(Math.round(a/6e4)%10===0?klok(a):''):R.type==='d'?(d.getMinutes()?'':klok(a)):R.type==='w'?(d.getHours()?'':fmt(a,{weekday:'short',day:'numeric'})):R.type==='m'?fmt(a,SH):fmt(a,{month:'short'});if(t&&t!==sist){M.push([i,t]);sist=t}});
  const h=Math.max(1,Math.ceil(M.length/maks));// To merker som ville ligget oppå hverandre: det siste blir stående.
  const bred=$('bsg')?.clientWidth||($('main').clientWidth||900)*.5,L=[];for(let j=M.length-1;j>=0;j-=h)if(!L.length||(L[0][0]-M[j][0])/n*bred>=M[j][1].length*4+L[0][1].length*4+10)L.unshift(M[j]);return L.map(([i,t])=>`<s style="left:${(i+.5)/n*100}%">${t}</s>`).join('');
}
const bsNaar=(R,x)=>R.type==='m'?near(-until(key(x.t0))):R.type==='a'?pspenn(key(x.t0),key(x.t1-1)):R.type==='w'?`${fmt(x.t0,{weekday:'long'})}, ${klok(x.t0)} to ${klok(x.t1)}`:`${klok(x.t0)} to ${klok(x.t1)}`;
// Timene du spilte, nederst i grafen på Month og All, som omsetningen under en aksje. Én søyle for hver dag, eller for dagene som deler plass når det er mange. For musikk er det tiden du hørte.
const bsTimer=(g,R,V)=>/[ma]/.test(R.type)?V.map((x,i)=>{let m=0;if(x)for(let k=key(R.L[i][0]),til=key(R.L[i][1]-1);k<=til;k=pluss(k,1))m+=mkTid(k,g);return m>=.5?m:0}):[];
const bsBrukt=g=>mxEr(g)?'Listened':catOf(g)==='Spill'?'Played':'Used';
function bsGraf(K,g,R,V){
  const n=V.length,E=V.filter(Boolean),p=naa(K,g),lav=Math.min(...E.map(x=>x.l)),høy=Math.max(...E.map(x=>x.h)),Q=bsStrek()&&bsPunkter(K,g,R,V),strek=Q?.length>0,/* Fargen følger prosenten øverst. Drar du i grafen, følger den utsnittet. */ned=bsFri?p<(E[0]?.o??p):gmsNed(gmsE(K,g)),[st,A,Y]=strek?bsSkala(Math.min(...Q.map(q=>q[1])),Math.max(...Q.map(q=>q[1]))):bsSkala(lav,høy),y=v=>100-(v-A)/(Y-A)*100,w=100/n,d=st<1?st<.1?2:1:0,H=utbHandler().filter(h=>h[1]===g&&h[4]?.[0]!=='x'),T=bsTimer(g,R,V),mest=Math.max(...T);
  const lys=strek?bsLinje(Q,y):V.map((x,i)=>{if(!x)return'';const ned=x.c<x.o-1e-9,t=y(Math.max(x.o,x.c)),h=Math.max(.9,Math.abs(y(x.o)-y(x.c))),c=ned?'n':'o',m=(i+.5)*w;return`<path class="${c}" d="M${nf2(m)} ${nf2(y(x.h))}V${nf2(y(x.l))}"/><rect class="${c}" x="${nf2(m-w*.29)}" y="${nf2(t)}" width="${nf2(w*.58)}" height="${nf2(h)}"/>`}).join('');
  const sist=V.findLastIndex(Boolean),felt=V.map((x,i)=>{if(!x)return'';const D=new Map;for(const[t,,a,q]of H)if(t>=x.t0&&t<x.t1){const s=a<0?'You sold':'You bought',o=D.get(s)||{n:0,v:0};o.n+=Math.abs(a);o.v+=Math.abs(a)*q;D.set(s,o)}
    const tip=`${bsNaar(R,x)}${T[i]?`\n${bsBrukt(g)}\t${dur(T[i])}`:''}\nPrice\t${ett(x.o)} to ${ett(x.c)}${[...D].map(([s,o])=>`\n${s}\t${krAnt(o.n)} at ${ett(o.v/o.n)}`).join('')}`;
    return`<div role="img" tabindex="${i===sist?0:-1}" class="col" style="left:${nf2((i+.5)*w)}%;width:${nf2(w)}%" data-tip="${esc(tip)}"></div>`}).join(''),prikker=H.map(([t,,a,q])=>{const i=V.findIndex(x=>x&&t>=x.t0&&t<x.t1);return i<0?'':`<i class="hpk ${a<0?'s':'b'}" data-p="${q}" style="left:${nf2((i+(t-V[i].t0)/(V[i].t1-V[i].t0))*w)}%;top:${nf2(Math.max(0,Math.min(100,y(q))))}%"></i>`}).join('');
  return`<div class="bsg${strek?` blj ${ned?'n':''}`:''}" id="bsg" data-akse="${A},${Y}" ${bsFri?'data-fri="1"':''} style="--n:${n}">${Array.from({length:Math.round((Y-A)/st)+1},(_,i)=>`<div class="gl${bsBak(y(A+i*st),y(p))}" style="bottom:${nf2(i*st/(Y-A)*100)}%"><em>${nf(A+i*st,d)}</em></div>`).join('')}${T.map((m,i)=>m?`<i class="bsti" style="left:${nf2((i+.155)*w)}%;width:${nf2(w*.69)}%;height:${nf2(Math.max(.7,m/mest*24))}%"></i>`:'').join('')}<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${lys}</svg><div class="bsl ${ned?'n':''}" style="top:${nf2(y(p))}%">${strek?`<i style="left:${nf2(Q.at(-1)[0])}%"></i>`:''}<b>${blPris(p)}</b></div>${vrFlagg(K,g,R,V)}${felt}${prikker}${lvAnsikt(K,g,V,w,y)}${bsMerker(R)}</div>`;
}
/* ---------- To spill i samme kurs ---------- */
function bsTo(K,g,h,R){
  const F=ulikeFarger([g,h]),B=[g,h].map(n=>bsRegn(K,n,R)),P=B.map(L=>L.map(x=>x&&x.c)),fra=P[0].findIndex((_,i)=>P.every(L=>L[i]!==null));if(fra<0)return'';
  const V=bsLik?P.map(L=>L.map((v,i)=>v===null||i<fra?null:(v/B[P.indexOf(L)][fra].o-1)*100)):P,E=V.flat().filter(v=>v!==null).concat(bsLik?[0]:[]),[st,A,Y]=bsSkala(Math.min(...E),Math.max(...E)),n=R.L.length,x=i=>(i+.5)/n*100,y=v=>100-(v-A)/(Y-A)*100,nok=st<.1?.005:.05,tall=v=>bsLik?`${v>=nok?'+':v<=-nok?'−':''}${nf(Math.abs(v),st<.1?2:Math.abs(v)<10&&v%1?1:0)}%`:ett(v);
  const slutt=V.map((L,i)=>({i,v:L.findLast(v=>v!==null),t:0})).map(o=>({...o,t:y(o.v)})).sort((a,b)=>a.t-b.t);if(slutt[1].t-slutt[0].t<10)slutt[1].t=slutt[0].t+10;
  return`<div class="bsg to" id="bsg">${Array.from({length:Math.round((Y-A)/st)+1},(_,i)=>`<div class="gl ${bsLik&&Math.abs(A+i*st)<1e-9?'null':''}" style="bottom:${nf2(i*st/(Y-A)*100)}%"><em>${bsLik?tall(A+i*st):nf(A+i*st,st<1?1:0)}</em></div>`).join('')}<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${V.map((L,j)=>{let på=false;/* Begge begynner på null, der den første prisen er. */if(bsLik)på=true;return`<path class="c" style="stroke:${F[j]}" d="${bsLik?`M${nf2(fra/n*100)} ${nf2(y(0))}`:''}${L.map((v,i)=>{if(v===null){if(i>fra)på=false;return''}const s=`${på?'L':'M'}${nf2(x(i))} ${nf2(y(v))}`;på=true;return s}).join('')}"/>`}).join('')}</svg>${slutt.map(o=>`<span class="bse" style="top:${nf2(o.t)}%">${mkIko([g,h][o.i])}<b>${bsLik?`${o.v<0?'−':'+'}${Math.abs(o.v).toFixed(1)}%`:ett(o.v)}</b></span>`).join('')}${R.L.map((_,i)=>V.every(L=>L[i]===null)?'':`<div class="col" role="img" tabindex="${i===n-1?0:-1}" style="left:${nf2(x(i))}%;width:${nf2(100/n)}%" data-tip="${esc(bsNaar(R,{t0:R.L[i][0],t1:R.L[i][1]})+[g,h].map((m,j)=>V[j][i]===null?'':`\n${mkSkjult(m)||mxEr(m)?mkVis(m):'\u0001'+m}\t${tall(V[j][i])}`).join(''))}"></div>`).join('')}${bsMerker(R)}</div>`;
}
const bsFelt=(K,g)=>{if(knBorte(K,g)&&(blPaa()||!bsRegn(K,g,bsRom(K,g)).some(Boolean)))return knTomt();if(blPaa())return blGraf(K,g);const R=bsRom(K,g);return bsMed&&K.has(bsMed)&&bsMed!==g&&!førsteDag(K,g)&&bsTo(K,g,bsMed,R)||bsGraf(K,g,R,bsRegn(K,g,R))};
// Grafen er ett stopp med tabulator. Pilene går fra dag til dag.
document.addEventListener('keydown',e=>{const c=/^(Arrow(Left|Right)|Home|End)$/.test(e.key)&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&e.target.matches?.('#bsg .col')&&e.target;if(!c)return;e.preventDefault();const C=[...$('bsg').querySelectorAll('.col')],i=C.indexOf(c),n=C[e.key==='Home'?0:e.key==='End'?C.length-1:Math.max(0,Math.min(C.length-1,i+(e.key==='ArrowLeft'?-1:1)))];c.tabIndex=-1;n.tabIndex=0;n.focus({preventScroll:true})});
/* ---------- All games ---------- */
// Prisen da dagen for d dager siden var over. Var spillet ikke på børsen da, finnes ingen.
const bsDa=(K,g,d)=>{const P=K.get(g),i=P.length-1-d;return i<0||i<(K.fra?.get(g)??0)||knVed(K,g,i)||!knSamme(K,g,i,P.length-1)?null:P[i]};
/* ---------- Tiles ---------- */
// Deler flaten slik at hver rute får sin del, og ingen blir for smale. V er [navn, størrelse], størst først.
function bsRuter(V,x=0,y=0,w=100,h=100,f=2.4,ut=[]){
  if(!V.length)return ut;if(V.length===1){ut.push({n:V[0][0],x,y,w,h});return ut}const sum=add(V.map(v=>v[1]));let i=1,s=V[0][1];while(i<V.length-1&&s+V[i][1]/2<sum/2)s+=V[i++][1];const d=s/sum;
  if(w*f>=h){bsRuter(V.slice(0,i),x,y,w*d,h,f,ut);bsRuter(V.slice(i),x+w*d,y,w*(1-d),h,f,ut)}else{bsRuter(V.slice(0,i),x,y,w,h*d,f,ut);bsRuter(V.slice(i),x,y+h*d,w,h*(1-d),f,ut)}return ut;
}
/* ---------- Automatic: kjøp når prisen faller ---------- */
// store.kjopved={spill:{p, n: hvor mye, e: 'c' når det er coins, t og h: som i selgved, av: slått av}} og store.autosist={spill: da det sist ble handlet på pris}.
const kjopved=()=>store.kjopved&&typeof store.kjopved==='object'?store.kjopved:{},autosist=g=>(store.autosist||{})[g]||0;
function autoFjern(k,g){if(!has(store[k]||{},g))return;delete store[k][g];if(!Object.keys(store[k]).length)delete store[k]}
function renskAuto(s){
  const tall=Number.isFinite,obj=o=>o&&typeof o==='object'&&!Array.isArray(o),bare=(k,ok,f)=>{if(s[k]===undefined)return;const E=obj(s[k])?Object.entries(s[k]).filter(([,o])=>ok(o)).map(([g,o])=>[g,f(o)]):[];if(E.length)s[k]=Object.fromEntries(E);else delete s[k]};
  bare('kjopved',o=>obj(o)&&tall(o.p)&&o.n>=1&&tall(o.n)&&tall(o.t),o=>({p:o.p,n:Math.floor(o.n),t:o.t,...(tall(o.h)?{h:o.h}:{}),...(o.e==='c'?{e:'c'}:{}),...(o.av===true?{av:true}:{})}));bare('autosist',tall,t=>t);
}
const autoHandlet=(g,t)=>{store.autosist={...store.autosist,[g]:t}};
const autoNaar=(t,nå)=>key(t)===key(nå)?`at ${klok(t)}`:`on ${fmt(t,{weekday:'long',day:'numeric',month:'long'})} at ${klok(t)}`;
// Salget er gjort først. Regelen slår seg av når den har kjøpt.
function kjopSjekk(K,nå){
  for(const g of Object.keys(kjopved())){
    const o=store.kjopved[g];if(o.av)continue;/* Et skjult spill har pause. Det prisen gjør imens, tas ikke igjen. */if(!omsettes(g)){o.t=nå;continue}if(!K.has(g)||knBorte(K,g)){autoFjern('kjopved',g);dirty=true;continue}if(sgKlokke(o,nå))continue;const fra=Math.max(sgFram(o,nå),autosist(g)+864e5);if(fra>nå&&autosist(g)<=nå)continue;
    const x=selgNaar({p:o.p,opp:false,t:Math.min(nå,fra)},g,K,nå);if(!x){o.t=sgSjekket(nå);continue}o.av=true;const p=kr3(x.p),a=krAndeler(o,p),kost=a*p,U=ubrukt();
    if(!autoHandle(g,a,'k'+nf2(o.p),x.t,p)){autoMangler(g,'k'+nf2(o.p),x.t,kost);autoVarsel('kjop'+x.t+g,g,`Not enough coins for ${mkVis(g)}`,`The price fell to ${nf(p,2)}. ${krMengde(o)} cost ${nf(kost)}, and you have ${nf(U)}`)}
    else{autoHandlet(g,x.t);autoVarsel('kjop'+x.t+g,g,`Bought ${krAnt(a)} of ${mkVis(g)}`,`For ${nf(p,2)} coins each, ${autoNaar(x.t,nå)}`)}save();autoNytt();
  }
}
// Prisen låses når knappen trykkes ned, og det er den du betaler.
document.addEventListener('pointerdown',e=>{if(e.target.closest?.('[data-do=mkjop],[data-do=mselg]'))bsLaas={g:hnG,p:naa(kurser(),hnG),t:Date.now()}},true);
const bsPris=(K,g)=>bsLaas?.g===g&&Date.now()-bsLaas.t<3e3&&Date.now()>=bsLaas.t?bsLaas.p:naa(K,g);
const BSDO={prvis:k=>{bsV=k;bsFri=null;if(BLSEK[k])bsMed='';bsHusk('prisvis',k);gmkGli(()=>bljGli(draw))}};
