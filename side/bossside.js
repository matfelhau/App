/* Boss i Arcade. Bildene er innebygd i stilarket, aldri i lagringen. */
const bossNavnet=id=>BOSSER.find(x=>x[0]===id)?.[1]||'Boss';
const bossSvakhet={kode:['file-code','Coding'],musikk:['music','Music'],favoritt:['star','Favourite game'],ny:['gamepad-2','Something new'],kveld:['moon','Evening']};
const bossKl=t=>fmt(t,{hour:'2-digit',minute:'2-digit'}),bossDato=t=>fmt(t,{day:'numeric',month:'short'});
const bossIkon=n=>n===SKJULTNAVN?skjultIko():n==='Coding'?ic('file-code'):n==='Music'?ic('music'):ico(n);
const bossVenter='Your first hour on the PC this week starts the battle.';
// Før ukas første time, og mens et spill er foran rett etter en start, finnes det ingen ny regning. Bossen som ikke er slått, står da med livet fra sist.
function bossStaar(){
  const b=store.boss;if(!b?.id||!(b.naa>0))return null;
  const u=mandag(Date.now()),samme=b.fra===u,skj=skjulteNavn();
  return{id:b.id,liv:b.liv,igjen:b.naa,sv:samme?b.sv[b.naa>b.liv/2?0:1]:'',treff:[],hist:b.hist,venter:true,
    dager:bossDager(b)+(b.fra<u?7:0),start:samme?b.start:undefined,lag:(b.bytter.at(-1)?.lag||b.lag).filter(n=>bossSynlig(n,skj))};
}
const bossLukk='Close the game to see your hits.';
function bossRad(){
  const r=bossSjekk()||bossStaar();if(!r)return{tt:'No boss yet',tom:bossVenter};
  return{stort:bossNavnet(r.id),under:nf(Math.ceil(r.igjen))+' health left',graf:`<div class="ufbo" style="background-image:var(--boss-${r.id}-${r.igjen/r.liv<=.5?'halv':'stor'})"></div>`,neste:'Boss card',pst:100*(1-r.igjen/r.liv)};
}
function bossKort(x,stor=false){
  const t=x.slag?.[1];
  return `<div class="ukbosskort ${stor?'ukbossstor':''} ${x.sjelden?'ukbossfolie':''}" style="background-image:var(--boss-${x.id}-kort)"><span>${bossNavnet(x.id)}<small>${x.sjelden&&stor?'Rare, ':''}${t===undefined?'Week of '+bossDato(from(x.u)):bossDato(t)}${stor?' '+new Date(t??from(x.u)).getFullYear():''}</small></span></div>`;
}
// Bossen du nettopp slo, ved siden av den nye. Står ut uka.
function bossNettopp(r){
  const x=r.start&&r.hist.at(-1);if(!x)return'';const t=x.slag?.[1];
  return`<button class="bsny" data-do="bosskort"><i style="background-image:var(--boss-${x.id}-kort)"></i><span><b>You beat ${bossNavnet(x.id)}</b>${t===undefined?'':`<small>${key(t)===key(Date.now())?'Today':fmt(t,{weekday:'long'})}, ${bossKl(t)}</small>`}</span></button>`;
}
/* Bevegelse, kalt fra bevegelse.js. Bossen mister liv: linjen går ned, det du slo bort, står igjen som et lyst spor og tømmes like etter, og tallet ruller. */
let bossRull={t:-1e4};const bossTallet=()=>document.querySelector('#view .ukbossliv p b'),bossHits=()=>glAlle('#view .ukbosssl>div').filter(e=>!e.closest('.glut'));
function bossFor(){
  const B=document.querySelector('#view .ukbossba');if(!B)return null;const i=B.querySelector('i'),o=B.getBoundingClientRect(),s=B.querySelector('.ukbossspor'),y0=document.querySelector('#view .ukbosssl')?.getBoundingClientRect().top,pst=e=>{const r=e.getBoundingClientRect();return r.width?100*(r.right-o.left)/o.width:0};
  const b=B.closest('.ukboss'),m=b.querySelector('.bsny>i');
  return{b,slo:b.querySelector('.bsny b')?.textContent,lag:glAlle(':scope>.glut',b),Gm:m?glGaar(m):[],i,hvem:document.querySelector('#view .ukboss h2')?.textContent,ny:i.style.width,f:pst(i),h:Math.max(...glAlle('u',B).map(pst)),n:bossTallet().textContent,Gi:glGaar(i),s:s&&[s.style.left,glGaar(s)],L:bossHits().map(e=>({t:e.textContent,n:e.querySelector('.el').firstChild.textContent,y:e.getBoundingClientRect().top-y0,G:glGaar(e)}))};
}
function bossGli(f){
  const B=document.querySelector('#view .ukbossba');if(!B||!f||f.b===B.closest('.ukboss'))return;if(f.hvem!==document.querySelector('#view .ukboss h2')?.textContent)return bossVant(f,B.closest('.ukboss'));
  // Det siste slaget, tegnet på nytt midt i: lagene er de samme elementene, så de går videre der de var.
  if(f.lag.length){B.closest('.ukboss').append(...f.lag);const m=B.closest('.ukboss').querySelector('.bsny>i');if(m)glVidere(m,f.Gm)}
  const i=B.querySelector('i'),u=B.querySelector('u'),ny=parseFloat(i.style.width),N=bossTallet(),L=bossHits(),lik=f.ny===i.style.width;if(f.i===i||!lik&&!(f.f-ny>.3))return;
  const spor=(left,start)=>{const s=document.createElement('u');s.className='ukbossspor';s.style.left=left;u.style.visibility='hidden';i.before(s);start(s);const slutt=()=>{s.remove();u.style.visibility=''},a=s.getAnimations()[0];if(a)a.finished.then(slutt,()=>{});else slutt()};
  // Tegnet på nytt midt i, uten nytt treff: alt går videre der det var.
  if(lik){
    glVidere(i,f.Gi);if(f.s)spor(f.s[0],s=>glVidere(s,f.s[1]));for(const e of L)glVidere(e,f.L.find(x=>x.t===e.textContent)?.G||[]);
    const t=glNaa()-bossRull.t;if(t<420&&glRull(N,bossRull.fra,N.textContent))for(const a of N.getAnimations({subtree:true}))a.currentTime=t;return;
  }
  const y0=L[0]?.parentElement.getBoundingClientRect().top,Y=L.map(e=>e.getBoundingClientRect().top-y0),T=L.map(e=>e.textContent),w=parseFloat(u.style.width);
  glSpill(i,[{width:f.f+'%'},{width:ny+'%'}],{duration:280});
  spor(ny+'%',s=>glSpill(s,[{width:f.h-ny+'%',opacity:.9},{width:f.h-ny+'%',opacity:.9,offset:.5,easing:GLSTOR},{width:w+'%',opacity:.85}],{duration:500,easing:'linear'}));
  // Et treff som bare er blitt større, er den samme raden. Den nederste kan like gjerne være skjøvet ut av et nytt treff.
  L.forEach((e,j)=>{if(!e.offsetWidth)return;const g=f.L.find(x=>x.t===T[j])||f.L.find((x,k)=>k<3&&x.n===e.querySelector('.el').firstChild.textContent&&!T.includes(x.t));
    if(!g)glSpill(e,[{opacity:0,transform:'translateY(-10px)'},{opacity:0,offset:.35},{opacity:1,transform:'none'}],{duration:320});else if(Math.abs(g.y-Y[j])>=1)glSpill(e,[{translate:`0 ${g.y-Y[j]}px`},{translate:'0 0'}],{duration:320,easing:GLSTOR})});
  if(glRull(N,f.n,N.textContent))bossRull={t:glNaa(),fra:f.n};
}
// Det siste slaget, mens du ser på: livet tømmes helt, kampen blir mørk, og kortet du vant, reiser seg midt på (Mathias valgte A 2.1.2027, an-bossvant). Så glir kortet til plassen sin ved den neste bossen, som kommer fram under.
// Kampen som var, ligger igjen som en kopi oppå. Ingenting under den venter, og den tar ikke imot trykk.
function bossVant(f,b){
  const n=b.querySelector(':scope>.ukbosssl>.bsny'),x=store.boss?.hist?.at(-1);if(!n||!x||f.slo===n.querySelector('b').textContent||n.querySelector('b').textContent!=='You beat '+f.hvem)return;
  const o=f.b.cloneNode(true),k=document.createElement('div'),m=n.querySelector('i'),T=1650,BLI=1230/T,R=b.getBoundingClientRect(),flat='position:absolute;inset:0;height:auto;z-index:2;pointer-events:none;';
  for(const e of glAlle('.glut,.ukbossba u',o))e.remove();o.style.cssText+=';'+flat;o.querySelector('.ukbossliv p b').textContent='0';o.insertAdjacentHTML('beforeend','<div style="position:absolute;inset:0;background:#05070dc4"></div>');
  k.style.cssText=flat+'display:grid;place-items:center';k.innerHTML=bossKort(x,true);
  const mål=m.getBoundingClientRect(),inn=mål.width>0;glUt(o,b,{k:[{opacity:1},{opacity:1,offset:BLI},{opacity:0}],tid:T,easing:'linear'});glUt(k,b,{k:inn?[{opacity:1},{opacity:1}]:[{opacity:1},{opacity:1,offset:BLI},{opacity:0}],tid:T,easing:'linear'});
  const[O,K]=glAlle(':scope>.glut',b),kort=K.firstElementChild,r=kort.getBoundingClientRect();
  glSpill(O.querySelector('.ukbossba i'),[{width:f.f+'%'},{width:'0%'}],{duration:130,fill:'forwards'});glSpill(O.lastElementChild,[{opacity:0},{opacity:1}],{duration:240,delay:130,fill:'backwards'});
  const til=inn?`translate(${mål.left+mål.width/2-r.left-r.width/2}px,${mål.top+mål.height/2-r.top-r.height/2}px) scale(${mål.width/r.width})`:'none';
  glSpill(kort,[{opacity:0,transform:'translateY(26px) scale(.84)',easing:GLSTOR},{opacity:1,offset:.11},{opacity:1,transform:'none',offset:340/(T-150)},{opacity:1,transform:'none',offset:(1230-150)/(T-150),easing:GLSTOR},{opacity:1,transform:til}],{duration:T-150,delay:150,easing:'linear',fill:'both'});
  if(inn){glSpill(kort.querySelector('span'),[{opacity:1},{opacity:1,offset:BLI},{opacity:0,offset:.85},{opacity:0}],{duration:T,easing:'linear',fill:'forwards'});glSpill(m,[{opacity:0},{opacity:0}],{duration:T})}
}
// De åtte siste vises først, og alle seirene ligger bak knappen.
let bossAlle=false;
function bossSamling(){const H=(store.boss?.hist||[]).toReversed(),kort=bossAlle?H:H.slice(0,8);return `${kort.length?`<section class="ukbosssam"><h2>Bosses</h2><div class="ukbosssr">${kort.map(x=>bossKort(x)).join('')}${('<div class="ukbosslaas">'+ic('lock')+'</div>').repeat(Math.max(0,8-kort.length))}</div>${H.length>8?`<button class="bt" data-do="bossalle">${bossAlle?'Show fewer':`Show all ${H.length}`}</button>`:''}</section>`:''}`}
// Livet gjennom uka, fra mandag (eller da bossen kom) til nå eller til det siste slaget. Det regnes bakover fra livet nå, så linjen alltid ender der stolpen over står. Treff som ville ligget oppå hverandre, deler ikonet til det største.
function bossLinje(r){
  if(!r.treff.length)return'';const u=mandag(Date.now()),a=+from(u),b=+from(pluss(u,7)),nå=Math.min(b,Date.now()),T=r.treff.filter(x=>x.slag).toSorted((x,y)=>x.slag[1]-y.slag[1]),X=t=>Math.min(1,Math.max(0,(t-a)/(b-a))),Y=v=>1-v/r.liv,pst=v=>+(100*v).toFixed(2),bred=Math.max(200,($('view')?.clientWidth||1000)-90);
  let v=Math.min(r.liv,r.igjen+add(T.map(x=>x.skade))),x0=r.start?pst(X(r.start)):0,d=`M${x0} ${pst(Y(v))}`;const P=[];
  T.forEach((x,i)=>{v=Math.max(r.igjen,Math.min(r.liv,r.igjen+add(T.slice(i+1).map(q=>q.skade))));const q={x:X(x.slag[1]),y:Y(v),L:[x]},l=P.at(-1);d+=`H${pst(q.x)}V${pst(q.y)}`;if(l&&(q.x-l.x)*bred<34&&Math.abs(q.y-l.y)*190<34)P[P.length-1]={...q,L:[...l.L,x]};else P.push(q)});
  const slutt=pst(r.igjen?X(nå):P.at(-1).x);d+=`H${slutt}`;
  const tip=q=>[...q.L.slice(-4).map(x=>`${vis(x.slag[0])}, ${nf(Math.round(x.skade))} damage, ${fmt(x.slag[1],{weekday:'short'})} ${bossKl(x.slag[1])}`),...(q.L.length>4?[`and ${q.L.length-4} more`]:[])].join('\n');
  return`<section class="bokamp"><div class="ukbosst"><h2>The battle so far</h2></div><div class="bokg" role="group" aria-label="Health through the week, ${nf(Math.ceil(r.igjen))} of ${nf(Math.round(r.liv))} left">${[1,.5,0].map(k=>`<div class="bokl" style="top:${100-k*100}%"><em>${nf(Math.round(r.liv*k))}</em></div>`).join('')}<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path class="f" d="${d}V100H${x0}Z"/><path d="${d}"/></svg>${P.map(q=>{const t=esc(tip(q));return`<span class="boki" role="img" style="left:${pst(q.x)}%;top:${pst(q.y)}%" data-tip="${t}" aria-label="${t}">${bossIkon(q.L.reduce((m,x)=>x.skade>=m.skade?x:m).slag[0])}</span>`}).join('')}${Array.from({length:7},(_,i)=>`<s style="left:${pst(i/7)}%">${fmt(from(pluss(u,i)),{weekday:'short'})}</s>`).join('')}</div></section>`;
}
function bossSide(r=bossSjekk()||bossStaar()){
  if(!r)return '<section>'+tomSide('swords','No boss yet',playing()?bossLukk:bossVenter)+'</section>'+bossSamling();
  const [ikon,sv]=bossSvakhet[r.sv]||[],liv=100*r.igjen/r.liv,siste=100*(r.treff[0]?.skade||0)/r.liv;
  const sum=new Map;
  for(const x of r.treff){const n=x.slag[0];sum.set(n,(sum.get(n)||0)+x.skade)}
  const L=[...sum].sort((a,b)=>b[1]-a[1]),dager=r.dager??bossDager(store.boss),dag=dager+1+(new Date().getDay()+6)%7;
  const treff=x=>{const [n,t]=x.slag||[];return `<div>${n==='Music'||n==='Coding'?'<span class="ukbossi">'+bossIkon(n)+'</span>':bossIkon(n)}<span class="el">${esc(vis(n))}<small>${key(t)===key(Date.now())?'':fmt(t,{weekday:'short'})+' '}${bossKl(t)}</small></span><b class="${x.svak?'ukbosstreff':''}">${nf(Math.round(x.skade))}</b></div>`};
  const lag=n=>{
    const x=medNavn(n),b=spillBilde(x);VIST.set(x.id,x);
    return `<article data-spill="${esc(n)}"${b?'':' style="background-image:linear-gradient(160deg,'+spillfarge(n)+',#000)"'}>${b?spillPynt(x):ico(n)}<b class="el">${esc(vis(n))}</b><span>${nf(Math.round(sum.get(n)||0))} damage</span><a class="ukbossapne" href="${sideAdr(sideFor(x))}" aria-label="${esc(vis(n))}"></a></article>`;
  };
  const R=L.slice(0,5);
  if(L.length>5)R.push([null,L.slice(5).reduce((a,x)=>a+x[1],0)]);
  const maks=Math.max(...R.map(x=>x[1]),1);
  const rad=([n,m])=>`<div>${n===null?ic('gamepad-2'):bossIkon(n)}<span class="el">${n===null?(L.length-5)+(L.length===6?' other':' others'):esc(vis(n))}</span><b>${nf(Math.round(m))}</b><i class="ukbosslinje"><u style="width:${100*m/maks}%"></u></i></div>`;
  const halv=liv<=50;
  return `<div class="ukboss" style="background-image:var(--boss-${r.id}-${halv?'halv':'stor'});--b:${halv?'linear-gradient(90deg,#ff3846,#ffa24c)':'linear-gradient(90deg,#00b7ed,#77f0ff)'}">
    <h2 class="bto">${bossNavnet(r.id)}</h2>${sv?`<div class="ukbosssv">Weak to <b>${ic(ikon)}${sv}</b></div>`:''}
    ${L.length||r.start?`<div class="ukbosssl">${L.length?`<h3>Last hits</h3>${r.treff.slice(0,r.start?3:4).map(treff).join('')}`:''}${bossNettopp(r)}</div>`:''}
    <div class="ukbossliv"><p><b>${nf(Math.ceil(r.igjen))}</b> of ${nf(Math.round(r.liv))} left<em>Day ${dag}</em></p><div class="ukbossba"><i style="width:${liv}%"></i><u style="left:${liv}%;width:${siste}%"></u><s></s></div></div>
    </div><div class="ukbossh"><section><div class="ukbosst"><h2>Your team</h2>${r.lag.length?`<button class="bt" data-do="bosslag" ${playing()?sperret('Change','Close the game to change your team.'):r.venter?sperret('Change',bossVenter):''}>Change</button>`:''}</div>
    ${r.lag.length?`<div class="ukbossk">${r.lag.map(lag).join('')}</div>`:'<p class="m">Play a game to add it to your team.</p>'}</section>
    <section><div class="ukbosst"><h2>Damage this week</h2></div>${L.length?`<div class="ukbossr">${R.map(rad).join('')}</div>`:`<p class="m">${!r.venter?'Play a game, code or listen to music to deal damage.':playing()?bossLukk:bossVenter}</p>`}</section></div>${bossLinje(r)}
    ${bossSamling()}`;
}
function bossLagvalg(){
  const r=bossSjekk();if(!r||playing())return;
  const tid=group(27,0,'','a'),skj=skjulteNavn(),L=Object.keys(store.apps).filter(n=>bossSynlig(n,skj)).sort((a,b)=>r.lag.includes(b)-r.lag.includes(a)||(tid.get(b)||0)-(tid.get(a)||0)||vis(a).localeCompare(vis(b)));
  const sum=new Map,svak=new Set;for(const x of r.treff){const n=x.slag[0];sum.set(n,(sum.get(n)||0)+x.skade);if(x.svak)svak.add(n)}
  const skade=n=>Math.round(sum.get(n)||0),felt=L.map((n,i)=>`<button type="button" role="checkbox" aria-checked="${r.lag.includes(n)}" value="${i}"><i class="hkb" aria-hidden="true">${ic('check')}</i>${ico(n)}<span class="el">${esc(vis(n))}</span>${skade(n)?`${svak.has(n)?'<em>Hits the weak spot</em>':''}<b>${nf(skade(n))}</b>`:''}</button>`).join('');
  skjema('Your team',`<p class="m ukbossvt"><span>Up to three games</span>${L.some(skade)?'<span>Damage this week</span>':''}</p>${L.length>12?`<label class="sfl ukbossok">${ic('search')}<input class="in" id="bossq" type="search" placeholder="Find a game" aria-label="Find a game"></label>`:''}<div class="gva ukbossvalg">${felt}</div>`,'Save',()=>{
    const lag=[...$('dlg').querySelectorAll('.ukbossvalg [aria-checked=true]')].map(e=>L[e.value]);
    if(!lag.length||lag.length>3||!bossBytt(lag))return;
    $('dlg').close();if(loaded)save();draw();
  });
  const rot=$('dlg').querySelector('.ukbossvalg'),knapp=$('dlg').querySelector('.bk');
  const q=$('bossq');
  function visLag(){
    const n=rot.querySelectorAll('[aria-checked=true]').length;
    for(const e of rot.children){
      const valgt=e.getAttribute('aria-checked')==='true';
      e.disabled=!valgt&&n>=3;
      e.hidden=!valgt&&!!q&&!e.querySelector('.el').textContent.toLowerCase().includes(q.value.trim().toLowerCase());
      e.style.order=valgt?-1:0;
    }
    knapp.setAttribute('aria-disabled',String(!n));
    if(!n)knapp.dataset.tip='Save\nChoose at least one game';else delete knapp.dataset.tip;
  }
  if(q)q.oninput=visLag;
  rot.onclick=e=>{
    const b=e.target.closest('button');if(!b||b.disabled)return;
    b.setAttribute('aria-checked',String(b.getAttribute('aria-checked')!=='true'));visLag();
  };
  visLag();
}
function bossVisKort(){
  const x=bossSjekk()?.hist.at(-1);if(!x)return;
  $('dlg').innerHTML=`<form class="f" method="dialog">${bossKort(x,true)}${kryss}</form>`;$('dlg').showModal();
}

try{if(localStorage.getItem('altmulig-fane')==='boss')fane='boss'}catch{}
