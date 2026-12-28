/* Flere kurver i samme graf, og prikkene under dem. Brukes av Two games, egne grafer og den åpne raden i PC time. Settes inn foran start.js av build.py. */
// To farger som er så like at kurvene ikke kan skilles.
const likFarge=(a,b)=>{const t=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16));return a===b||a.length===7&&b.length===7&&!(SPFARGE.includes(a)&&SPFARGE.includes(b))&&Math.hypot(...t(a).map((v,i)=>v-t(b)[i]))<75};
// Hver kurve får sin egen farge, også når to spill har nesten den samme. En type beholder alltid fargen sin.
function ulikeFarger(N){const B=[],R=['#8a63e8','#1fa8a0','#e0609a','#3f7df6','#f0982c','#2fae66','#b5483d','#5d6470'];const F=new Map,ta=n=>{let c=hvFarge(n);if(B.some(b=>likFarge(b,c)))c=R.find(r=>!B.some(b=>likFarge(b,r)))||c;B.push(c);F.set(n,c)};N.filter(hvType).forEach(ta);return N.map(n=>{if(!F.has(n))ta(n);return F.get(n)})}
// Trinnene på den loddrette linjen. tid er minutter, ellers er det antall.
function linjeAkse(top,tid){const tier=10**Math.max(0,Math.floor(Math.log10(Math.max(1,top)))-1),T=tid?[10,15,30,60,120,180,300,600,1200,3000,6000,12000]:[1,2,5,10,20,50,100].map(v=>v*tier),st=T.find(s=>top/s<=4)||T.at(-1),Y=Math.max(1,Math.ceil(top/st))*st;return[st,Y,v=>tid?akseTid(v)||(Y<=90?v+' min':nf(v/60,1)+' h'):v>=1e4||Y>=1e4&&v?v>=1e6||Y>=1e7?nf(v/1e6,1)+'M':nf(v/1e3,1)+'k':nf(v)]}
// S er kurvene [{n, f: fargen, D: tallene eldst først, ico, stipl: en stiplet kurve å måle mot}], og L er punktene [{l, full}]. null i D er et brudd: da fantes det ingen måling.
function linjer(S,L,{tid=true,vis=dur,tom='Not tracked',ende=false,kl='',flate=false,ord='Used',tekst=false,aks=null,rett=false}={}){
  const n=L.length,[st,Y,akse]=linjeAkse(Math.max(tid?20:1,...S.flatMap(s=>s.D.map(v=>v||0))),tid),x=i=>n>1?i/(n-1)*100:50,y=v=>100-v/Y*100,ev=Math.max(1,Math.ceil(n/(($('main').clientWidth||900)<600?5:8)));
  const bane=D=>{const R=[];let r=[];D.forEach((v,i)=>{if(v===null){if(r.length)R.push(r);r=[]}else r.push([x(i),y(v)])});if(r.length)R.push(r);return R.map(r=>[r.length>1?rett?'M'+r.map(p=>p.join(' ')).join('L'):curve(r):`M${r[0][0]-.6} ${r[0][1]}h1.2`,r[0][0],r.at(-1)[0]])};
  // Ikonene ytterst til høyre skyves fra hverandre når kurvene slutter på samme sted.
  const E=ende?S.map((s,i)=>({i,t:y(s.D.at(-1)||0)})).sort((a,b)=>a.t-b.t):[];E.forEach((e,i)=>{if(i)e.t=Math.max(e.t,E[i-1].t+9)});const for_mye=E.length?Math.max(0,E.at(-1).t-100):0;
  return`<div class="tog lin ${kl} ${ende?'ende':''}">${Array.from({length:Math.round(Y/st)+1},(_,i)=>`<div class="gl" style="bottom:${i*st/Y*100}%"><em>${(aks||akse)(i*st)}</em></div>`).join('')}<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${S.map(s=>bane(s.D).map(([d,fra,til])=>(flate&&!s.stipl?`<path class="fl" style="fill:${s.f}" d="${d}L${til} 100L${fra} 100Z"/>`:'')+`<path class="c${s.stipl?' us':''}" style="stroke:${s.f}" d="${d}"/>`).join('')).join('')}</svg>
  ${E.map(e=>`<span class="lie" style="top:${e.t-for_mye}%">${S[e.i].ico||ico(S[e.i].n)}</span>`).join('')}${L.map((l,i)=>`<${l.k?`button data-do="ukokt" data-id="${l.k}" aria-label="${esc(l.full)}. See the day in Sessions"`:'div tabindex="0" role="img"'} class="col" style="left:${x(i)}%;width:${i&&i<n-1?100/(n-1)+'%':`min(${100/Math.max(1,n-1)}%,28px)`}" data-tip="${esc(l.full+S.map(s=>`\n${s.pk?'\u0002'+s.pk+'|':S.length>1&&!tekst?'\u0001':''}${S.length>1||s.pk?s.n:ord}\t${s.D[i]===null?tom:vis(s.D[i])}`).join(''))}">${(n-1-i)%ev?'':`<s>${esc(l.l)}</s>`}</${l.k?'button':'div'}>`).join('')}</div>`;
}
// Dagene fra a til b (b er nærmest i dag), delt i høyst maks punkter. Det første punktet får resten.
function punkter(a,b,maks=14){
  const n=a-b+1,g=Math.max(1,Math.ceil(n/maks)),L=[];for(let q=b;q<=a;q+=g){const p=Math.min(a,q+g-1);L.unshift({a:p,b:q,l:!q?'Today':n<=7&&!b?WD[(dayAt(q).getDay()+6)%7]:fmt(dayAt(g===1?q:p),SH),full:p===q?q?fmt(dayAt(q),{weekday:'long',day:'numeric',month:'long'}):'Today':pspenn(key(dayAt(p)),key(dayAt(q)))})}return L;
}
