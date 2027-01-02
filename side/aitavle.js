/* AI-siden, fanen Now: de samme øktene som tavle, tre eller tidslinje. Tegnet av Team Idé (skisser/ai-siden-2). Settes inn foran start.js av build.py.
   Alt regnes ut av AINAA. Klassene begynner med ay. */
// '' er de tre kolonnene (aprNaa i aiprosjekt.js). Valget lå i aivis før 30.12.2026. Det leses ikke lenger, så alle får den nye siden først.
const AYVIS=[['','list','Simple'],['deg','user','For you'],['tavle','columns-3','Board'],['tre','network','Tree'],['linje','chart-gantt','Timeline']],ayVis=()=>AYVIS.some(v=>v[0]===store.aisyn)?store.aisyn:'';
// Figurene er våre egne: fem ruter brede, speilet. e er øyne.
const AYFIG=['00100/00011/00111/01e11/11111/10111/10100/00010','00011/00111/01111/01e11/01111/01111/01111/01010','01000/01100/01111/01e11/01111/00110/01111/01001','00001/00001/01111/01e11/11111/01100/01111/00100','10000/10011/11111/01e11/01111/00111/01010/10000','00011/00111/01111/11111/00e01/00111/00111/00010'],
  AYCO=['light-dark(#7a4fd0,#ab8bf0)','light-dark(#16877c,#4fc4b6)','light-dark(#b8691d,#f0a95d)','light-dark(#c2417c,#ee86b3)','light-dark(#2f6fd6,#7fb0f7)','light-dark(#4d8f2f,#93d073)'];
const ayNr=a=>{let h=Math.floor((a.s||0)/1e3);for(const c of a.n||a.r||'')h=(h*31+c.charCodeAt(0))>>>0;return h%6};
const ayFig=(i,paa)=>{let s='';AYFIG[i].split('/').forEach((l,y)=>[...l].forEach((c,x)=>{if(c==='0')return;for(const X of x<4?[x,8-x]:[x])s+=`<rect${c==='e'?' class="e"':''} x="${X}" y="${y}" width="1.04" height="1.04"/>`}));return`<svg class="ayf${paa?' paa':''}" style="--c:${AYCO[i]}" viewBox="-.5 -.8 10 9.8" aria-hidden="true"><g>${s}</g></svg>`};
const aySpinn='<svg class="aysp" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="7.5"/><path d="M10 2.5a7.5 7.5 0 0 1 7.5 7.5"/></svg>',ayLys=t=>`<span class="ayl el">${t}</span>`,ayLogo=id=>`<span class="ayb ay-${id[0]}">${ic(id[0]==='x'?'logo-codex':'logo-claude')}</span>`;
const ayHvem=r=>`<div class="ayh">${ayLogo(r.id)}<div><b class="el">${aiNavn(aiW2(r.id))}</b><small>${aiProg(r.id)}${r.fast?', scheduled':''}</small></div></div>`,ayNavnA=a=>esc(a.n||a.r||'Agent');
const ayPil=(k,t)=>`<span class="ayp ay-${k}">${k==='jobb'?aySpinn:ic(AIMERKE[k][1])}${t||AIMERKE[k][0]}</span>`;
const ayKnapp=(r,k)=>acKan(r)&&!r.fast?aiKnapp2(r,k):k==='vent'?`<button class="bt bk liten" data-do="aivindu" data-id="${r.id}">Open</button>`:aiKnapp2(r,k).replace(/<svg.*?<\/svg>/,''),ayTidT=r=>{const m=aiJobbet(r.id);return m===null?'':`${ic('clock')}<time>${aiTid(m)}</time>`};
const ayFot=(r,k)=>`<footer>${ayTidT(r)}<span>${aiPauseKnapp(r,k)}${aiKnapp({id:r.id})}${ayKnapp(r,k)}</span></footer>`,ayTitR=r=>`<a class="ayt" href="#ai/${r.id}"${aiTitHel(r,28)}>${aiTit(r)}</a>`;
const ayStatus=(r,k)=>k==='vent'&&acSpor(r.id)[0]?acKort(acSpor(r.id)[0]):k==='vent'?`<p class="ayq">${aiStatT(r,k)}</p>`:`<p class="ays ay-${k}">${ic(k==='jobb'?'corner-down-right':['tur','lest','lagt'].includes(k)?r.tom?'message-circle':'check':r.galt||r.state==='failed'?'circle-x':'clock')}${k==='jobb'?ayLys(aiStatT(r,k)):`<span class="el">${aiStatT(r,k)}</span>`}</p>`;
// De som jobber først, så de nyeste. Rekkefølgen på linjen er etter når de begynte.
const ayAg=(r,n)=>[...r.A].sort((a,b)=>(a.st!=='jobber')-(b.st!=='jobber')||b.s-a.s).slice(0,n).sort((a,b)=>a.s-b.s);
const ayAgent=a=>{const j=a.st==='jobber',i=ayNr(a);return`<li class="aya-${a.st}"><s>${j?aySpinn:ic(a.st==='ferdig'?'check':'x')}</s><div><b class="el"${aiKalT(a)}>${ayNavnA(a)}</b><small>${j?ayLys(aiGjorNaa(a.naa)):a.st==='ferdig'?`Done${aiAgT(a)?` in ${aiAgT(a)}`:''}`:'Stopped'}</small></div><span class="ayb">${ayFig(i,j)}</span></li>`};
/* ---------- Tavla ---------- */
// De som ikke trenger noe fra deg: lest, på pause, eller en fast jobb som bare sjekker.
const AYRO=['lest','selv','lagt'];
function ayKort(r,k){
  const V=k==='jobb'?ayAg(r,4):[];
  return`<article class="ayk ay-${k}" data-ay="${r.id}"><header>${ayHvem(r)}${AYRO.includes(k)?ayPil(k):''}</header>${ayTitR(r)}${ayStatus(r,k)}${ncKort(r)}${V.length?`<ul class="aya">${V.map(ayAgent).join('')}</ul>${r.A.length>V.length?`<a class="aym" href="#ai/${r.id}">All ${r.A.length} agents</a>`:''}`:k!=='jobb'&&r.A.length?`<div class="ayc">${ayAg(r,5).map(a=>`<span class="ayb">${ayFig(ayNr(a))}</span>`).join('')}<small>${r.A.length} ${r.A.length===1?'agent':'agents'} helped</small></div>`:''}${ayFot(r,k)}</article>`;
}
// Et svar fra i går eller før er ikke din tur lenger (Mathias 29.12.). Rett over midnatt gjelder de siste tre timene.
const ayNylig=r=>r.e>=Math.min(+dayAt(0),Date.now()-108e5);
// Codex trenger ingenting. Er Claude Code for gammel til å si at den venter, står utgaven du har her.
const ayVentT=()=>AINAA.st!=='ok'&&AINAA.cc&&AINAA.L.some(r=>r.id[0]==='c')?`Claude Code ${AINAA.cc==='?'?'on this PC':esc(AINAA.cc)} is too old to say when it needs you. Update it, and it shows here.`:'';
// «Nothing for you to do» er én linje til du folder den ut, og det huskes på denne PC-en.
let ayRoUt=false;try{ayRoUt=localStorage.getItem('altmulig-ayro')==='1'}catch{}
function ayTavle(K){
  // Jobber ingen, får det som venter på deg, plassen i stedet.
  const stille=!K.jobb.length,kol=(k,navn,L,tom)=>{const V=aiFlere.has(k)?L:k==='tur'?L.slice(0,stille?K.vent.length?6:9:4):L.slice(0,k==='jobb'?8:3),kort=V.map(r=>ayKort(r,aiKol(r)));let inn;
    // To rader kort i midten. Hvert nytt kort legges der det er kortest.
    if(k==='jobb'||k==='tur'&&stille){const alene=k==='tur'&&!K.vent.length,R=alene&&innerWidth>1250?[[],[],[]]:k==='jobb'&&D.length===2&&!K.vent.length&&innerWidth<=900?[[]]:[[],[]],h=R.map(()=>0);V.forEach((r,i)=>{const j=h.indexOf(Math.min(...h));R[j].push(kort[i]);h[j]+=170+Math.min(4,r.A.length)*48});inn=V.length>1?`<div class="ay2${R.length>2?' ay3':R.length<2?' ayen':''}">${R.map(x=>`<div>${x.join('')}</div>`).join('')}</div>`:kort.join('')}else inn=kort.join('');
    return`<div class="ayo ay-${k}${k==='jobb'&&V.length<2?' en':''}"><h2>${k==='jobb'?V.length?aySpinn:ic('play'):ic(AIMERKE[k][1])}${navn}<span>${L.length}</span></h2>${inn||`<p>${tom}</p>`}${L.length>V.length||aiFlere.has(k)?`<button class="bt liten" data-do="aiflere" data-id="${k}">${aiFlere.has(k)?'Show fewer':`Show ${L.length-V.length} more`}</button>`:''}</div>`};
  // Your turn viser alt det teller, så den aldri er en tom boks. En økt som stanset i går eller før, er ikke noe du må gjøre nå.
  const gammel=r=>!ayNylig(r),T=[...K.tur,...K.stopp.filter(r=>!gammel(r))].sort((a,b)=>b.e-a.e),D=[['vent','Needs you',K.vent],['jobb','Working',K.jobb],['tur','Your turn',T]].filter(d=>d[2].length),gml=ayVentT(),ro=[...K.lagt,...K.selv,...K.lest,...K.stopp.filter(gammel)].sort((a,b)=>b.e-a.e);
  // Bare kolonner med noe i. Er det én, får den hele bredden.
  return`${gml?`<p class="m aygml">${gml}</p>`:''}${K.vent.length||T.length?'':`<p class="ayin">${ic('check')}No chat needs you</p>`}${D.length?`<div class="ayt1 ayn${D.length}${stille?' ayst':''}">${D.map(d=>kol(...d,'')).join('')}</div>`:''}${ro.length?`<div class="ayo ay-ro"><h2><button data-do="ayro" data-nk="ayro" aria-expanded="${ayRoUt}">${ic('chevron-right')}Nothing for you to do<span>${ro.length}</span></button></h2>${!ayRoUt?'':`<div class="ayrk">${(aiFlere.has('ro')?ro:ro.slice(0,9)).map(r=>ayKort(r,aiKol(r))).join('')}</div>${ro.length>9?`<button class="bt liten" data-do="aiflere" data-id="ro">${aiFlere.has('ro')?'Show fewer':`Show ${ro.length-9} more`}</button>`:''}`}</div>`:''}`;
}
/* ---------- Treet ---------- */
// Linjene tegnes av ayLinjer når delene har fått plassen sin. data-til sier hvem som startet hvem.
const ayFaa=L=>L.slice(0,Math.max(5,L.filter(r=>['vent','jobb'].includes(aiKol(r))).length));
function ayTre(L){
  const V=aiFlere.has('tre')?L:ayFaa(L);
  return`<div class="ayr"><svg aria-hidden="true"></svg><div class="ayrh"><span>Chat</span><span>Agents it started</span><span>Files they changed</span></div>${V.map(r=>{const k=aiKol(r),A=ayAg(r,6),sett=new Set,F=[];
    for(const[i,a]of A.entries())for(const f of(a.F||[]).slice(0,3))if(!sett.has(f[0])&&F.length<6){sett.add(f[0]);F.push([f,r.id+i,ayNr(a)])}if(!A.length)for(const f of(r.F0||[]).slice(0,3))F.push([f,r.id,-1]);
    return`<div class="ayrr"><div><article class="ayk ay-${k}" data-ay="${r.id}" data-fra="${r.id}"><header>${ayHvem(r)}${ayPil(k)}</header>${ayTitR(r)}${ayStatus(r,k)}${ayFot(r,k)}</article></div>
     <ul>${A.map((a,i)=>`<li class="ayg aya-${a.st}" data-ay="${r.id}-${a.s}" data-fra="${r.id+i}" data-til="${r.id}" data-paa="${a.st==='jobber'?1:''}" style="--c:${AYCO[ayNr(a)]}"><span class="ayb">${ayFig(ayNr(a),a.st==='jobber')}</span><div><b class="el"${aiKalT(a)}>${ayNavnA(a)}</b><small>${a.st==='jobber'?ayLys(aiGjorNaa(a.naa)):a.st==='ferdig'?'Finished':'Stopped'}</small></div><time>${aiAgT(a)}</time>${ayPil(a.st==='jobber'?'jobb':a.st==='ferdig'?'ok':'stopp')}</li>`).join('')}${r.A.length>A.length?`<li class="aym"><a href="#ai/${r.id}">All ${r.A.length} agents</a></li>`:''}</ul>
     <ul>${F.map(([[n,t,ny],til,c])=>`<li class="ayx" data-ay="${r.id}/${esc(n)}" data-til="${esc(til)}" style="--c:${c<0?'var(--acc)':AYCO[c]}">${ic('file-code')}<span class="el" title="${esc(n)}">${esc(n)}</span>${ny?'<em>New</em>':''}</li>`).join('')}</ul></div>`}).join('')}${L.length>V.length||aiFlere.has('tre')?`<button class="bt" data-do="aiflere" data-id="tre">${aiFlere.has('tre')?'Show fewer':`Show ${L.length-V.length} more`}</button>`:''}</div>`;
}
const ayKurve=(x1,y1,x2,y2)=>{const m=(x1+x2)/2,d=y2-y1,R=Math.min(9,Math.abs(d)/2),q=Math.sign(d);return Math.abs(d)<1?`M${x1} ${y1}H${x2}`:`M${x1} ${y1}H${m-R}Q${m} ${y1} ${m} ${y1+q*R}V${y2-q*R}Q${m} ${y2} ${m+R} ${y2}H${x2}`};
function ayLinjer(){
  const T=document.querySelector('.ayr');if(!T)return;const s=T.querySelector('svg'),o=T.getBoundingClientRect();if(getComputedStyle(s).display==='none')return;const P=e=>{const r=e.getBoundingClientRect();return{a:r.left-o.left,b:r.right-o.left,y:Math.round(r.top+r.height/2-o.top)}},fra=new Map([...T.querySelectorAll('[data-fra]')].map(e=>[e.dataset.fra,e]));let g='',p='';const port=new Set;
  s.setAttribute('width',o.width);s.setAttribute('height',T.scrollHeight);
  for(const e of T.querySelectorAll('[data-til]')){const f=fra.get(e.dataset.til);if(!f)continue;const A=P(f),B=P(e),paa=e.dataset.paa,fil=e.classList.contains('ayx'),d=ayKurve(Math.round(A.b),A.y,Math.round(B.a),B.y),c=fil?getComputedStyle(e).getPropertyValue('--c'):'var(--acc)';
    g+=`<path d="${d}" style="stroke:${fil||paa?`color-mix(in srgb,${c} 45%,var(--card))`:'var(--ayg)'}"/>`;if(paa)g+=`<path class="gaar" pathLength="1" d="${d}"/>`;if(!port.has(f)){port.add(f);p+=`<circle cx="${Math.round(A.b)}" cy="${A.y}" r="3.75" style="stroke:${fil?c:paa||f.classList.contains('ay-jobb')?'var(--acc)':'var(--mut)'}"/>`}}
  s.innerHTML=g+p;
}
/* ---------- Tidslinjen ---------- */
// Stegene i loggen blir til blokker. Korte steg slås sammen, og blokken får navnet til det siste av dem.
function ayBlokker(r,fra,nå){
  const D=nå-fra,S=(r.steg||[]).filter(x=>Array.isArray(x)&&x[0]>fra).map(x=>[...x]),B=[],natt=k=>+dayAt(k),akt=[];
  for(const k of[1,0])for(let a=aiDag(k)?.akt?.[r.id]||[],i=0;i+1<a.length;i+=2)akt.push([natt(k)+a[i]*1e3,natt(k)+a[i+1]*1e3]);
  const jobber=aiKol(r)==='jobb',slutt=jobber?nå:Math.min(nå,r.e);if(!S.length){for(const[a,b]of akt)if(b>fra)B.push([Math.max(a,fra),Math.min(b,nå),'Working']);if(jobber&&(!B.length||B.at(-1)[1]<nå-9e4))B.push([Math.max(fra,r.e-6e4),nå,aiGjorNaa(r.naa)]);else if(jobber)B.at(-1)[1]=nå;return B}
  if(r.s<S[0][0]-1e3&&S[0][0]-fra<3e5)S.unshift([Math.max(fra,r.s),'','']);
  S.forEach((x,i)=>{const n=S[i+1]?.[0]??Math.max(slutt,x[0]+2e4),b=Math.min(n,n-x[0]>3e5&&!(i===S.length-1&&jobber)?x[0]+6e4:n,nå),t=aiGjorNaa([x[1],x[2]]),g=B.at(-1);if(g&&x[0]-g[1]<2e3&&(g[2]===t||g[1]-g[0]<D*.13)){g[1]=b;g[2]=t}else B.push([x[0],b,t])});
  return B;
}
function ayLinje(L){
  const nå=Date.now(),V=aiFlere.has('linje')?L:ayFaa(L),levende=V.filter(r=>['jobb','vent'].includes(aiKol(r))),først=Math.min(nå,...levende.map(r=>Math.max(r.s||nå,nå-36e5))),D=Math.min(36e5,Math.max(6e5,(nå-først)*1.06)),fra=nå-D,X=t=>((Math.max(fra,t)-fra)/D*100).toFixed(2),steg=[12e4,3e5,6e5,9e5].find(s=>D/s<=6)||9e5,T=[];for(let t=Math.ceil(fra/steg)*steg;t<nå-D*.09;t+=steg)if(t>fra+D*.02)T.push(t);
  return`<div class="ayi"><div class="ayit">${T.map(t=>`<i style="left:${X(t)}%"><s>${klok(t)}</s></i>`).join('')}<u><s>now</s></u></div>${V.map(r=>{const k=aiKol(r),B=ayBlokker(r,fra,nå),A=ayAg(r,6).filter(a=>a.e>fra||a.st==='jobber').sort((a,b)=>a.s-b.s),v=k==='vent'?Math.max(fra,r.e):0;if(v)for(const b of B)b[1]=Math.min(b[1],v);
    return`<div class="ayir"><div>${ayHvem(r)}<a class="bt ikon" href="#ai/${r.id}" aria-label="Open this chat" title="${aiTit(r)}">${ic('chevron-right')}</a></div><div class="ayis" style="--n:${A.length}">${B.filter(b=>b[1]>b[0]).map(([a,b,t])=>`<span class="ayu ay-${r.id[0]}${k==='jobb'&&b>=nå-1e3?' aypaa':''}" style="${k==='jobb'&&b>=nå-1e3?`left:min(${X(a)}%,calc(100% - 18px));right:0`:`left:min(${X(a)}%,calc(100% - 18px));width:calc(${(X(b)-X(a)).toFixed(2)}% - 3px)`}" data-tip="${esc(t.replace(/&#\d+;/g,m=>String.fromCharCode(+m.slice(2,-1))))}\n${klok(a)} to ${klok(b)}"><b>${t}</b></span>`).join('')}${v?`<span class="ayu ay-vent aypaa" data-tip="Needs you\nSince ${klok(v)}" style="left:${X(v)}%;right:0"><b>Needs you</b></span>`:k==='tur'||k==='stopp'?`${+X(Math.max(fra,r.e))<84?`<u style="left:calc(${X(Math.max(fra,r.e))}% + 6px)"></u>`:''}<em>${ayPil(k)}</em>`:''}
     ${A.map((a,i)=>{const j=a.st==='jobber',e=j?nå:a.e,x=+X(a.s),y=+X(e),c=ayNr(a),y0=(i+1)*38;return`${a.s>fra?`<i class="ayv" style="left:${x}%;height:${y0-14}px;--c:${AYCO[c]}"></i>`:''}<span class="ayu ag${j?' aypaa':''}" data-ay="t${r.id}-${a.s}" style="--c:${AYCO[c]};left:min(calc(${x}% + ${a.s>fra?9:0}px),calc(100% - 18px));width:max(${j?4:6}px,calc(${(y-x).toFixed(2)}% - ${a.s>fra?9:0}px));top:${y0}px" data-tip="${ayNavnA(a)}\n${aiKal(a)?aiKal(a)+'\n':''}${klok(a.s)} to ${j?'now':klok(a.e)}">${ayFig(c,j)}<b>${ayNavnA(a)}</b><small>${j?aiGjorNaa(a.naa):a.st==='ferdig'?'Done':'Stopped'}</small></span>`}).join('')}</div></div>`}).join('')}</div>${L.length>V.length||aiFlere.has('linje')?`<button class="bt aymk" data-do="aiflere" data-id="linje">${aiFlere.has('linje')?'Show fewer':`Show ${L.length-V.length} more`}</button>`:''}`;
}
/* ---------- Faste jobber ---------- */
// En økt som en fast jobb startet, står ikke på tavla. Venter den på deg, kommer den likevel dit.
// Navn, hvor ofte og neste gang kommer fra listene til Claude-appen og Codex (aifaste:). Mangler de, står navnet fra loggen.
let ayPanel=false,ayJobber={L:[],R:{},feil:[]},ayJobbN='',ayJobbH=false,ayJobbT=0,ayJobbLest=false;
const ayJobbTil=r=>ayJobber.L.some(j=>j.paa&&j.til&&j.til===r.id),ayFast=r=>!!r.fast&&aiKol(r)!=='vent'&&!ayJobbTil(r);
function ayTa(o){const S=x=>typeof x==='string'?x:'';ayJobber={L:(Array.isArray(o.L)?o.L:[]).filter(x=>x&&S(x.id)&&/^[cx]$/.test(x.k)).map(x=>({k:x.k,id:x.id,n:S(x.n),w:S(x.w),ofte:S(x.ofte),paa:x.paa!==false,neste:+x.neste||0,til:S(x.til)})),R:o.R&&typeof o.R==='object'?o.R:{},feil:Array.isArray(o.feil)?o.feil.filter(k=>k==='c'||k==='x'):[]};ayJobbLest=true}
async function ayHentJobber(tving){
  const n=(AINAA?.L||[]).filter(r=>r.fast).map(r=>r.id).sort().join()||'0';if(ayJobbH||!own||demo||roBorte()||playing()||!tving&&n===ayJobbN&&Date.now()-ayJobbT<3e5)return;ayJobbH=true;ayJobbN=n;ayJobbT=Date.now();
  try{const o=JSON.parse(await desk.fs.readFile('aifaste:'));ayTa(o);if(!ayJobber.feil.length)sistGjem('faste',o)}catch{if(!playing())ayJobber.feil=['c','x']}finally{ayJobbH=false}if(page==='ai'&&aiFane==='ainaa')soft();
}
// Codex på Windows lager noen ganger økta uten å starte den. Da har loggen bare den første linjen.
const ayGikkGalt=r=>!!r.galt||r.fast==='codex'&&!r.ferdig&&!(r.steg||[]).length&&!add(r.tok||[])&&r.e-r.s<2e3&&Date.now()-r.e>6e5;
function ayFaste(L){
  const G=new Map,pen=n=>n.replace(/[-_]+/g,' ').replace(/^./,c=>c.toUpperCase());for(const j of ayJobber.L)G.set(j.k+j.id,{j,n:pen(j.n||j.id),R:[]});
  for(const r of L){const k=r.id[0],t=ayJobber.L.find(j=>j.til===r.id);if(t){G.get(k+t.id)?.R.push(r);continue}if(!r.fast)continue;const id=k==='x'?ayJobber.R[r.id]||'':r.fast,j=ayJobber.L.find(j=>j.k===k&&j.id===id),n=pen(j?.n||(k==='x'?r.tit||'Codex job':r.fast)),K=k+(id||n);(G.get(K)||G.set(K,{j,n,R:[]}).get(K)).R.push(r)}
  const M=g=>g.j?.paa===false?4:!g.R.length?3:aiKol(g.R[0])==='jobb'?0:ayGikkGalt(g.R[0])?1:2;return[...G.values()].map(g=>(g.R.sort((a,b)=>b.e-a.e),g)).sort((a,b)=>M(a)-M(b)||(b.R[0]?.e||0)-(a.R[0]?.e||0)||a.n.localeCompare(b.n))}
const aySiden=t=>{const m=Math.floor((Date.now()-t)/6e4);return m<1?'just now':m<60?`${m} min ago`:m<1440?`${Math.floor(m/60)} h ago`:fl(Math.floor(m/1440),'day')+' ago'};
const ayFastPanel=G=>`<aside class="ayz" aria-label="Scheduled jobs"><header><h2>Scheduled</h2><button class="bt ikon" data-do="ayfast" aria-label="Close" title="Close">${ic('x')}</button></header>${ayJobber.feil.map(k=>`<p class="ayzf" role="status">${ic('triangle-alert')}<span>MAYA couldn’t read the schedule from ${k==='c'?'the Claude app':'Codex'}.</span></p>`).join('')}${G.length||ayJobber.feil.length||atJobber().length?'':own&&!demo&&!ayJobbLest?'<p class="m empty" role="status">Reading the schedule…</p>':tomSide('clock','Nothing is scheduled','')}<ul>${G.map(g=>{const r=g.R[0],k=r&&aiKol(r),w=esc(aiS(g.j?.w)||'')||(r?aiNavn(aiW2(r.id)):''),nst=g.j?.paa&&g.j.neste>Date.now()?`<span>Next ${dag2(g.j.neste)}${klok(g.j.neste)}</span>`:'',for_=g.R.slice(1,5);
  return`<li>${ayLogo(r?r.id:g.j.k)}<div>${r?`<a class="el" href="#ai/${r.id}">${esc(g.n)}</a>`:`<b class="el">${esc(g.n)}</b>`}<small class="el">${[w,esc(g.j?.ofte||'')].filter(Boolean).join(', ')}</small></div><time>${r?aySiden(r.e):g.j?.paa===false?'':'Not run today'}</time>${g.j?.paa===false?ayPil('lagt','Off'):!r?'':k==='jobb'?ayPil('jobb','Running'):ayGikkGalt(r)?ayPil('stopp','Failed'):r.ferdig?ayPil('ok'):''}${nst||for_.length?`<p>${nst}${for_.length?`<span>Before that ${for_.map(x=>`<a href="#ai/${x.id}">${klok(x.s||x.e)}</a>`).join(', ')}</span>`:''}</p>`:''}</li>`}).join('')}</ul>${atSkyliste()}<p class="m">${atJobber().length?`Jobs on this PC${atJobbT?`, and the ones for MAYA in the cloud as of ${dag2(atJobbT)}${klok(atJobbT)}`:' and the ones for MAYA in the cloud'}. Other jobs in the cloud can’t be read.`:'Jobs that run on this PC. Jobs in the cloud can’t be read.'}</p></aside>`;
const dag2=t=>{const d=new Date(t),n=key(d);return n===key(new Date)?'':fmt(d,{weekday:'long'})+' '};
// Listen over faste jobber glir som panelene (panellukk.js). Den er en del av siden, så en kopi glir ut, og tegnes siden på nytt imens, går den nye videre der den gamle var.
let ayzA=null,ayzUt=null;
const ayzKant=e=>$('main').getBoundingClientRect().right-e.getBoundingClientRect().left+sipX(e);
function ayzGli(tegn){
  const e=document.querySelector('#view .ayz'),stille=plStille();let k=null,x=ayzUt?.isConnected?sipX(ayzUt):null;
  if(e&&!stille){const X=sipX(e),r=e.getBoundingClientRect(),s=getComputedStyle(e);k=e.cloneNode(true);k.classList.add('plut');k.inert=true;k.setAttribute('aria-hidden','true');for(const v of['--ayb','--ayg','--ays'])k.style.setProperty(v,s.getPropertyValue(v));Object.assign(k.style,{position:'fixed',left:r.left-X+'px',top:r.top+'px',right:'auto',width:r.width+'px'});k.plX=X;k.plTil=ayzKant(e)}
  ayzA=null;tegn();const n=document.querySelector('#view .ayz');ayzUt?.remove();ayzUt=null;if(stille||!!n===!!e)return;
  if(!n){ayzUt=k;plHylle.prepend(k);return plGli(k,k.plX,k.plTil,SIPUT,()=>k.remove())}
  const til=ayzKant(n);ayzA={x:x??til,t:performance.now()};ayzVidere();
}
function ayzVidere(){const n=ayzA&&document.querySelector('#view .ayz');if(!n||n.getAnimations().length)return;const t=performance.now()-ayzA.t;if(t>=SIPINN)return void(ayzA=null);// Siden skal ikke få rullefelt bortover av det som ennå er utenfor.
  const m=$('main').style,a=glSpill(n,[{transform:`translateX(${ayzA.x}px)`},{transform:'none'}],{duration:SIPINN,easing:SIPGLID});m.overflowX='hidden';a.currentTime=t;a.finished.then(()=>m.overflowX='',()=>{})}
/* ---------- Fanen ---------- */
function ayNaa(){
  ayLes();ayHentJobber();const G=ayFaste(AINAA.L),L=AINAA.L.filter(r=>!ayFast(r)&&!aiSkjult(r)&&!aiVekk(r)&&!beI(r.id)&&!ovsEr(r.id)),K={vent:[],jobb:[],tur:[],stopp:[],selv:[],lest:[],lagt:[]};for(const r of L)K[aiKol(r)].push(r);for(const k in K)K[k].sort((a,b)=>b.e-a.e);const v=ayVis(),rolig=!L.length&&!beP.length,deg=v==='deg';
  const alle=[...K.vent,...K.jobb,...K.tur,...K.stopp,...K.selv,...K.lest,...K.lagt],sok=csPaa(),topp=`<div class="ayn">${csFelt()}${aiKn()}${ayPanel?ayFastPanel(G):''}</div>`;if(sok)return`<section class="ay">${topp}${csVis()}</section>`;
  // Alle animasjonene følger klokka, så de går videre selv om siden tegnes på nytt.
  return`<section class="ay">${topp}${ogVenter()}${mbtVis()}${aflHtml()}${acSky()}${v?beListe():''}${deg?fdVis(K):rolig?'':v==='tre'?ayTre(alle):v==='linje'?ayLinje(alle):v==='tavle'?ayTavle(K):aprNaa(K)}${!deg&&(rolig||['tre','linje','tavle'].includes(v))?sxcListe()+avtHtml():''}</section>${rolig&&!deg&&!SXC.L.some(x=>key(new Date(Math.max(x.t,x.g)))===key(new Date))?aiRolig():''}`;
}
let ayFor=new Map,ayForVis='',ayGl=new Map;
// Radene på Now og i et prosjekt, og overskriftene over dem.
const ayRot=()=>document.querySelector('.ay,.aprch'),ayRader=R=>[...R.querySelectorAll('[data-ay],.aprgr>h2')].map(e=>[e.dataset.ay||'h2 '+e.firstChild.data,e]),ayPaa=()=>pjsI()?'pro '+aiValgt:ayVis();
// Rett før en ny tegning leses plassen alt har nå. Er noe på vei et sted, begynner den neste bevegelsen der, og har en rad foldet seg ut siden sist, hopper ikke radene under tilbake.
function ayLes(){ayGl=new Map;const R=ayRot();if(!R||!ayFor.size)return;const o=R.getBoundingClientRect();for(const[k,e]of ayRader(R)){if(!ayFor.has(k))continue;const r=e.getBoundingClientRect(),n=[r.left-o.left,r.top-o.top],G=glGaar(e);if(G.length)ayGl.set(k,[G,...n]);else ayFor.set(k,n)}}
// Kjøres etter hver tegning: linjene i treet, og kort som har fått ny plass, glir dit.
function ayEtter(){ayzVidere();acMerk();ideEtter();rsEtter();flgEtter();aflEtter();
  const R=ayRot();if(!R){ayFor.clear();return}ayLinjer();const o=R.getBoundingClientRect(),N=new Map,vis=ayPaa(),rolig=matchMedia('(prefers-reduced-motion:reduce)').matches||document.hidden,P=[];
  // Mens det neste spørsmålet folder seg ut, skyves radene under av det, og skal ikke gli i tillegg.
  const aa=glNaa()<rsTil&&R.querySelector('.rsq.rsut'),folger=e=>!!aa&&e!==aa&&e.parentElement===aa.parentElement&&!!(aa.compareDocumentPosition(e)&4);
  for(const[k,e]of ayRader(R)){const r=e.getBoundingClientRect(),n=[r.left-o.left,r.top-o.top],g=ayFor.get(k);N.set(k,n);if(rolig||ayForVis!==vis||!ayFor.size)continue;
    // Du svarte på et spørsmål (rsGlir i radsvar.js). Tegnes siden på nytt imens, går raden videre derfra den er.
    const s=rsFra?.get(k),l=ayGl.get(k);if(s||l){const[x,y]=s||l.slice(1),f=ayFor.get(k);if(!s&&(folger(e)||f&&Math.hypot(n[0]-f[0],n[1]-f[1])<1))P.push(()=>glVidere(e,l[0]));else if(Math.hypot(x-n[0],y-n[1])>1&&(!s||s[2]||glSynlig(r))){const z=Math.abs(x-n[0])>40?4:1;P.push(()=>glSpill(e,[{translate:`${x-n[0]}px ${y-n[1]}px`,zIndex:z},{translate:'0 0',zIndex:z}],{duration:300,easing:GLSTOR}))}continue}if(g&&folger(e))continue;
    if(!g)e.animate([{opacity:0,scale:'.94'},{opacity:1,scale:'1'}],{duration:420,easing:'cubic-bezier(.2,.8,.2,1)'});else if(vis!=='linje'&&Math.hypot(n[0]-g[0],n[1]-g[1])>3){e.style.zIndex=5;e.animate([{translate:`${g[0]-n[0]}px ${g[1]-n[1]}px`},{translate:'0 0'}],{id:'ayflytt',duration:640,easing:'cubic-bezier(.5,0,.2,1)'}).finished.then(()=>e.style.zIndex='',()=>{})}}
  for(const f of P)f();ayFor=N;ayForVis=vis;ayGl=new Map;
}
addEventListener('resize',()=>{if(page==='ai')requestAnimationFrame(ayLinjer)});
const AYDO={ayro:()=>{ayRoUt=!ayRoUt;try{localStorage.setItem('altmulig-ayro',ayRoUt?'1':'0')}catch{}draw()},ayvis:k=>{if(k)store.aisyn=k;else delete store.aisyn;save();draw()},ayfast:()=>{ayPanel=!ayPanel;if(ayPanel)acLukk();if(ayPanel)ayHentJobber(true);ayzGli(draw)}};
