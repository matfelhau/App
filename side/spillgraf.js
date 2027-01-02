/* Siden for et spill, under de fire tallene: kortruta til venstre, og grafen med alt du spiller bak. Settes inn foran start.js av build.py. */
// store.sider={spill: {slag: typen du har valgt, rute:'bilder' når ruta viser det nyeste bildet, ikkekort:true når kortet er skjult, snitt:true når grafen viser de vanlige ukene, lenker:[{id,n,u}]}}.
// Resten huskes bare så lenge siden er åpen. sgListe er listen som ligger der kortet var, sgVindu er dagene grafen viser (talt bakover fra i dag), sgTid er året eller måneden de fire tallene gjelder, og sgMnd er måneden grafen er åpnet på, dag for dag.
let sgListe=null,sgVindu=null,sgHist=false,sgRekke=false,sgTid='',sgMnd='';
// ikkeover:true tar spillet ut av Playing now, Most used og Your games på Overview. Tiden telles som før.
const sgInfo=n=>has(store.sider||{},n)?store.sider[n]:{},sgSett=(n,o)=>{store.sider={...store.sider,[n]:{...sgInfo(n),...o}};save();draw()};
const sgNull=()=>{sgListe=sgVindu=null;sgHist=sgRekke=false;sgTid=sgMnd='';sgFane='';omBilde=0;sgDato='';sgDatoK=null;sgAlleOkter=0;sgMerNull();prNull();sgFaneInn()};
function renskSider(s){
  if(s.sider===undefined)return;const obj=o=>o&&typeof o==='object'&&!Array.isArray(o);if(!obj(s.sider)){delete s.sider;return}
  s.sider=Object.fromEntries(Object.entries(s.sider).filter(([,o])=>obj(o)).map(([n,o])=>[n,{...o,lenker:(Array.isArray(o.lenker)?o.lenker:[]).filter(l=>obj(l)&&typeof l.id==='string'&&typeof l.n==='string'&&typeof l.u==='string'&&okUrl(l.u))}]));
}
// To spill som blir ett: valgene til det som blir igjen, gjelder, og lenkene fra begge blir med.
function sgFlytt(s,g,n){if(!has(s.sider||{},g))return;const a=s.sider[g],b=has(s.sider,n)?s.sider[n]:{},L=[...(b.lenker||[]),...(a.lenker||[])];s.sider={...s.sider,[n]:{...a,...b,lenker:L.filter((l,i)=>L.findIndex(m=>m.u===l.u)===i)}};delete s.sider[g]}

/* Grafen. Hele uker talt bakover fra i dag, eller dager de tre første ukene. */
const SGMIN=4,SGMAKS=52,sgEnhet=()=>!sgMnd&&age()>=21?7:1,sgSpenn=()=>sgMnd?{a:-until(sgMnd+'-01'),b:-until(pluss(mndFlytt(sgMnd,1)+'-01',-1))}:sgVindu||{a:sgEnhet()===7?83:13,b:0};
function sgUker(n,{a,b}=sgSpenn()){
  const g=sgEnhet(),alder=Math.max(0,age()),N=Math.floor((a-b+1)/g);
  return Array.from({length:N},(_,i)=>{const y=b+(N-1-i)*g,x=y+g-1;return{a:x,b:y,no:y>alder||y<0,m:span(x,y,'a:'+n),u:span(x,y,'c:Spill'),full:g===7?pspenn(key(dayAt(x)),key(dayAt(y))):y<0||sgMnd?fmt(dayAt(y),{weekday:'long',...SH}):near(y)}});
}
const sgMndNavn=()=>fmt(from(sgMnd+'-01'),{month:'long'}),sgNavn=()=>{const{a,b}=sgSpenn(),g=sgEnhet();return sgMnd?`${sgMndNavn()} ${sgMnd.slice(0,4)}`:b?pspenn(key(dayAt(a)),key(dayAt(b))):`Last ${(a+1)/g} ${g===7?'weeks':'days'}`};
const sgMidt=L=>{const S=[...L].sort((x,y)=>x-y),i=S.length>>1;return S.length?S.length%2?S[i]:(S[i-1]+S[i])/2:0};
function sgGraf(n,B){
  const g=sgEnhet(),N=B.length,{a,b}=sgSpenn(),spill=catOf(n)==='Spill',alt=g===7&&spill&&!sgInfo(n).snitt&&B.some(x=>x.u-x.m>=1),top=Math.max(20,...B.map(x=>alt?x.u:x.m)),st=[10,20,30,60,120,180,300,600,1200,3000,6000].find(s=>top/s<=3.4)||12000,Y=Math.ceil(top/st)*st,y=m=>100-m/Y*100,x=i=>g===7?i/(N-1)*100:(i+.5)/N*100;
  // Hvor en dag ligger i grafen. Punktet for en uke er midt i uka.
  const vedDag=k=>Math.max(0,Math.min(100,g===7?((a-k-3)/7)/(N-1)*100:(a-k)/N*100)),synlig=B.map((o,i)=>[i,o]).filter(([,o])=>!o.no),P=synlig.map(([i,o])=>[x(i),y(o.m)]),U=synlig.map(([i,o])=>[x(i),y(o.u)]),flate=L=>`${curve(L)}L${L.at(-1)[0]} 100L${L[0][0]} 100Z`;
  const vanlig=g===7&&sgInfo(n).snitt?sgMidt(synlig.map(([,o])=>o.m)):0,bi=B.reduce((q,o,i)=>o.m>=B[q].m?i:q,0),alder=Math.max(0,age());
  let rekord=0;if(g===7)for(let k=b%7;k<=alder;k+=7)rekord=Math.max(rekord,span(k+6,k,'a:'+n));
  const farge=vanlig?`<linearGradient id="sgv" gradientUnits="userSpaceOnUse" x1="0" x2="100" y1="0" y2="0">${synlig.map(([i,o])=>{const h=50/(N-1),s=o.m>vanlig?1:.3;return`<stop offset="${Math.max(0,x(i)-h)}%" stop-color="var(--acc)" stop-opacity="${s}"/><stop offset="${Math.min(100,x(i)+h)}%" stop-color="var(--acc)" stop-opacity="${s}"/>`}).join('')}</linearGradient>`:'',blå=vanlig?' style="stroke:url(#sgv)"':'';
  const tegning=g===1?B.map((o,i)=>`<i class="sgs${o.m>=1?'':' tom'}" style="left:${i/N*100}%;width:${100/N}%;height:${Math.max(0,o.m/Y*100)}%"></i>`).join('')
    :`<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><defs>${farge}</defs>${alt&&U.length>1?`<path class="sgu" d="${flate(U)}"/><path class="sgk" d="${curve(U)}"/>`:''}${P.length>1?`<path class="sgf" d="${flate(P)}"${vanlig?' style="fill:url(#sgv)"':''}/><path class="c" d="${curve(P)}"${blå}/>`:''}</svg>`;
  // Månedene under grafen. Peking viser hele måneden, også dagene utenfor grafen.
  const M=[];for(let m=key(dayAt(a)).slice(0,7);m<=key(dayAt(b)).slice(0,7);m=mndFlytt(m,1)){const f=-until(m+'-01'),t=-until(pluss(mndFlytt(m,1)+'-01',-1)),v=vedDag(Math.min(a,f)),h=vedDag(Math.max(b,t)-(g===1?1:0));if(h>v)M.push({m,v,h,s:span(Math.min(alder,f),Math.max(0,t),'a:'+n)})}
  const hopp=Math.ceil(M.length/12),mnd=sgMnd?B.map((o,i)=>i%7?'':`<div class="sgm" style="left:${i/N*100}%"><s>${i?i+1:fmt(dayAt(o.a),SH)}</s></div>`).join(''):g===1?`<div class="sgm" style="left:0;right:0"><s>${fmt(dayAt(a),SH)}</s><s class="sge">${b?fmt(dayAt(b),SH):'Today'}</s></div>`:M.map((o,i)=>`<div class="sgm" tabindex="0" ${o.s>=1?`role="button" data-do="sgmaaned" data-id="${o.m}"`:'role="img"'} style="left:${o.v}%;width:${o.h-o.v}%" data-tip="${fmt(from(o.m+'-01'),{month:'long',...(o.m.startsWith(iAar())?{}:{year:'numeric'})})}, ${dur(o.s)}${o.s>=1?'\nPress to see the days':''}"><s>${o.h-o.v<5&&M.length>1||i%hopp?'':fmt(from(o.m+'-01'),{month:'short'})}</s></div>`).join('');
  const koll=B.map((o,i)=>{const v=g===7?Math.max(0,x(i)-50/(N-1)):i/N*100,h=g===7?Math.min(100,x(i)+50/(N-1)):(i+1)/N*100,kan=!o.no&&o.m>=1,valgt=sgListe?.a===o.a;return`<div class="col sgc${o.no?' no':''}${valgt?' sgp':''}" tabindex="0" ${kan?`role="button" data-do="sguke" data-id="${o.a}" aria-pressed="${valgt}"`:'role="img"'} style="left:${v}%;width:${h-v}%;--p:${g===7?(x(i)-v)/(h-v)*100:50}%" data-tip="${esc(o.full+(o.no?o.b<0?'':'\nNot tracked':`\n${vis(n)}\t${dur(o.m)}`+(alt?`\nAll your games\t${dur(o.u)}`:'')+(vanlig?`\nA usual week\t${dur(vanlig)}`:'')))}">${g===7?`<u style="top:${y(o.m)}%"></u>`:''}</div>`}).join('');
  let pynt='';const r=sgRekke&&besteRekke(n,sgTid);
  if(r&&r.b){const s=-until(r.slutt),f=s+r.b-1,v=vedDag(f+(g===7?.5:0)),h=vedDag(s-(g===7?.5:1)),m=(v+h)/2;
    pynt=`<div class="sgr" style="left:${v}%;width:${Math.max(.4,h-v)}%">${Array.from({length:r.b},(_,i)=>`<i data-tip="${esc(near(f-i)+'\n'+vis(n)+'\t'+dur(mins(f-i,'a:'+n)))}"></i>`).join('')}</div><div class="sgn ${m<20?'v':m>80?'h':''}" style="left:${m<20?v:m>80?h:m}%"><b>${pspenn(key(dayAt(f)),r.slutt)}</b><span>${dur(span(f,s,'a:'+n))} in ${fl(r.b,'day')}</span></div>`}
  else if(B[bi].m>=1&&g===7){const X=x(bi),h=Math.max(...[bi-1,bi,bi+1].map(i=>B[i]?alt?B[i].u:B[i].m:0)),t=Math.max(0,y(h)-9);pynt=`<div class="sgb ${X<18?'v':X>82?'h':''}" style="left:${X}%;top:${t}%;height:${y(B[bi].m)-t}%"><span>${B[bi].m>=rekord-.5?'Best week ever':'Best of these weeks'}, ${dur(B[bi].m)}</span></div><i class="pk" style="left:${X}%;top:${y(B[bi].m)}%"></i>`}
  else if(B[bi].m>=1)pynt=`<span class="tp ${bi===N-1?'h':bi?'':'v'}" style="left:${bi===N-1?100:bi?x(bi):0}%;top:${y(B[bi].m)}%">${dur(B[bi].m)}</span>`;
  const linjer=Array.from({length:Math.round(Y/st)+1},(_,i)=>`<div class="gl" style="bottom:${i*st/Y*100}%"><em>${Y<=60?i*st+' min':nf(i*st/60,1)+' h'}</em></div>`).join('');
  return{html:`<div id="plot" class="sgg">${linjer}${tegning}${vanlig?`<div class="sgl" style="top:${y(vanlig)}%"></div>`:''}${mnd}${koll}${pynt}${g===7?prMerker(B,y,x)+(r?'':ssbGraf(B,y,x,bi,alt)):''}</div>`,alt,vanlig,over:synlig.filter(([,o])=>o.m>vanlig).length,uker:synlig.length};
}
// Hele tiden du har hatt spillet, med en ramme rundt det grafen viser. Rammen flyttes og strekkes med musen eller piltastene.
const sgForst=n=>{const f=maalteDager().filter(k=>has(store.days[k].a,n)&&store.days[k].a[n]>=1).sort()[0];return f?-until(f):0};
const sgLengde=n=>Math.max(1,Math.ceil((sgForst(n)+1)/7)),sgKanBla=n=>sgEnhet()===7&&sgLengde(n)>12;
function sgStripe(n){
  const N=sgLengde(n),L=Array.from({length:N},(_,i)=>span((N-i)*7-1,(N-1-i)*7,'a:'+n)),M=Math.max(1,...L),P=L.map((m,i)=>[i/(N-1)*100,94-m/M*84]),{a,b}=sgSpenn(),v=(N-(a+1)/7)/N*100,h=(N-b/7)/N*100;
  return`<div class="sgh"><div><b>Since you started</b><span class="m">Drag the frame to see another period</span><button class="bt uten ikon liten" data-do="sghist" aria-label="Close" title="Close">${ic('x')}</button></div><div class="sgz" data-uker="${N}"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="${curve(P)}L100 100L0 100Z"/></svg><div class="sgw" id="sgw" tabindex="0" role="slider" aria-label="The weeks in the graph" aria-valuemin="0" aria-valuemax="${N}" aria-valuenow="${b/7}" aria-valuetext="${esc(sgNavn())}" style="left:${v}%;width:${h-v}%"><i></i></div></div><div class="m"><span>${fmt(dayAt(sgForst(n)),{month:'short',year:'numeric'})}</span><span>Today</span></div></div>`;
}
function sgFlyttTil(n,fra,til){ // uker talt bakover: fra er den eldste (med), til er hvor mange uker siden den nyeste er
  const N=sgLengde(n),l=Math.max(SGMIN,Math.min(SGMAKS,N,fra-til));til=Math.max(0,Math.min(N-l,til));const ny={a:(til+l)*7-1,b:til*7},g=sgSpenn();if(ny.a===g.a&&ny.b===g.b)return;sgVindu=ny;sgRekke=false;if(sgListe?.a!==undefined)sgListe=null;draw();
}
let sgDrag=null;
document.addEventListener('pointerdown',e=>{
  const z=e.button===0&&e.target.closest?.('.sgz');if(!z||!sideNavn)return;e.preventDefault();const r=z.getBoundingClientRect(),N=+z.dataset.uker,{a,b}=sgSpenn(),u=N-(e.clientX-r.left)/r.width*N,l=(a+1-b)/7,w=e.target.closest('.sgw');
  const til=w?b/7:Math.round(u-l/2);sgDrag={r,N,n:sgHvem(),x:e.clientX,fra:w?(a+1)/7:til+l,til,strekk:e.target.matches('.sgw i')};if(!w)sgFlyttTil(sgDrag.n,til+l,til);$('sgw')?.focus({preventScroll:true});
});
document.addEventListener('pointermove',e=>{if(!sgDrag)return;if(!(e.buttons&1)){sgDrag=null;return}const d=Math.round((sgDrag.x-e.clientX)/sgDrag.r.width*sgDrag.N),{n,fra,til}=sgDrag;sgDrag.strekk?sgFlyttTil(n,Math.min(til+SGMAKS,fra+d),til):sgFlyttTil(n,fra+d,til+d)});
addEventListener('pointerup',()=>sgDrag=null);addEventListener('pointercancel',()=>sgDrag=null);
const sgHvem=()=>sideFor(medNavn(sideNavn));


/* Ruta til venstre: kortet eller det nyeste bildet. Trykker du på en uke, tar øktene plassen. */
const sgSider=n=>[...(catOf(n)==='Spill'&&!sgInfo(n).ikkekort?['kort']:[]),...(SBV.length?['bilder']:[])];
const sgKryss=()=>`<button class="bt uten ikon liten" data-do="sglukk" aria-label="Close" title="Close">${ic('x')}</button>`;
function sgOkter(x,S){
  const g=sgEnhet(),f=+dayAt(sgListe.a),t=+dayAt(sgListe.a-g),A=S.filter(o=>o.s>=f&&o.s<t),år=new Date().getFullYear();
  return`<div class="sgt"><h2>${g===7?pspenn(key(f),key(+dayAt(sgListe.a-6))):near(sgListe.a)}</h2><p class="m">${dur(span(sgListe.a,sgListe.a-g+1,'a:'+x.m))}, ${fl(A.length,'session')}</p>${sgKryss()}</div><div class="sgq">${A.slice(0,7).map(o=>`<div${o.k?` data-tip="${esc(o.k)}"`:''}><span><b>${fmt(o.s,{weekday:'short',...SH,...(new Date(o.s).getFullYear()===år?{}:{year:'numeric'})})}</b><span class="m">${klok(o.s)} to ${klokE(o)}</span></span><b>${dur(o.m)}</b></div>`).join('')||`<p class="m">These sessions are no longer stored one by one.</p>`}</div>${sgMnd&&A.length?`<button class="bt" data-do="sgdag" data-id="${key(f)}">Open in Sessions</button>`:S.length?`<button class="bt" data-do="sgfane" data-id="okter">See all</button>`:''}`;
}
function sgRute(x,S,g){
  const n=sideFor(x);if(sgListe)return`<div class="sgx">${sgOkter(x,S)}</div>`;const A=sgSider(n);if(!A.length)return'';const v=A.includes(sgInfo(n).rute)?sgInfo(n).rute:A[0],pil=(d,t,i)=>`<button class="bt uten ikon liten" data-do="sgbla" data-id="${d}" aria-label="${t}">${ic(i)}</button>`;
  const ak=aaretsKort(n)||g,tekst=v==='bilder'?'Your latest picture':ak.serie&&ak.serie<iAar()?`Your ${ak.serie} card. The ${iAar()} card starts when you play again`:over(ak.m)?`${kvIgjen(ak)} to ${over(ak.m)[0].toLowerCase()}`:'Holo, the highest there is';
  const h=v==='bilder'?sgAlbum():`<button class="kk" data-do="tilkort" data-id="${esc(n)}" aria-label="Open the card for ${esc(vis(n))}">${kort(ak,false,ak.serie?ak.serie+':':'')}</button>`;
  return h+(A.length>1?`<div class="sgv">${pil(-1,'Show the previous one','chevron-left')}<span class="m">${tekst}</span>${pil(1,'Show the next one','chevron-right')}</div>`:v==='kort'?`<p class="m">${tekst}</p>`:'')+ssbSist(n,S);
}
function sgDel(x,S,g){
  const n=sideFor(x),B=sgUker(n),u=sgEnhet()===7,tom=!B.some(b=>b.m>=1),G=tom?null:sgGraf(n,B),kan=!sgDato&&sgKanBla(n),snitt=!!sgInfo(n).snitt;if(!kan)sgHist=false;
  const linje=sgMnd?`<div class="sgi"><nav class="sgsti" aria-label="What the graph shows"><button data-do="sgaar">${sgMnd.slice(0,4)}</button><i>,</i>${sgListe?`<button data-do="sglukk">${sgMndNavn()}</button><i>,</i><b>${fmt(dayAt(sgListe.a),{weekday:'long',day:'numeric'})}</b>`:`<b>${sgMndNavn()}</b>`}</nav></div>`:`<div class="sgi">${kan?`<button data-do="sghist" aria-expanded="${sgHist}">${sgNavn()}${ic('chevron-down')}</button>`:`<span>${sgNavn()}</span>`}${u&&!tom?`<button data-do="sgsnitt" aria-pressed="${snitt}">${snitt?ic('check'):''}Compare with a usual week</button>`:''}</div>`,aar=sgAarV&&sgForst(n)>=21;
  const topp=`<div class="t sgo2"><div><h2>${aar?'Your year in one ring':u?'Time per week':'Time per day'}</h2>${aar?`<p class="m">${sgRingM?'Press the month again to see the whole year':'One line for each day. Press a month to look closer'}</p>`:linje}</div><div class="sgy">${!aar&&G?.alt?`<span><i></i>${esc(vis(n))}</span><span><i class="sgalt"></i>All your games</span>`:''}${!aar&&G?.vanlig?`<span>${G.over} of ${fl(G.uker,'week')} over your usual ${dur(G.vanlig)}</span>`:''}${sgForst(n)>=21?ssg('sgaarv',aar?'aar':'',[['','Weeks'],['aar','Year']],'Weeks or the whole year'):''}</div></div>`;
  const rute=sgRute(x,S,g);
  return`<div class="r ssd">${rute?`<section>${rute}</section>`:''}<section>${topp}${aar?sgRing(x):tom?empty(`Not played ${sgMnd?`in ${sgMndNavn()}`:sgSpenn().b?'in these weeks':`in the last ${u?`${B.length} weeks`:'14 days'}`}.`):G.html}${aar?'':sgHist?sgStripe(n):catOf(n)==='Spill'?sgAndel(n):''}</section></div>`;
}

/* Det som ligger rundt: listen ved navnet, tannhjulet, plassen i køen og lenkene. */
const sgPerioder=n=>{const f=dayAt(sgForst(n)),å=iAar(),m=key(Date.now()).slice(0,7);return[['','All time'],...(key(f)<å+'-01-01'?[[å,'This year']]:[]),...(key(f)<m+'-01'?[[m,'This month']]:[])]};
// Bytter måneden eller året mens siden er åpen, følger tallene med til den nye.
const sgNyTid=n=>{if(sgTid&&!sgPerioder(n).some(q=>q[0]===sgTid))sgTid=sgPerioder(n).find(q=>q[0].length===sgTid.length)?.[0]||''};
// Et program, og et spill som ikke telles, har ingen timer å dele opp og hører ikke hjemme i køen.
const sgErSpill=x=>{const n=sideFor(x);return!has(store.apps,n)||catOf(n)==='Spill'};
// Settes inn etter at toppen er tegnet, fordi overskriften på alle andre sider er ren tekst.
function sgHode(){
  if(page!=='spill'||!sideNavn||komHer())return;const x=medNavn(sideNavn),n=sideFor(x),h=document.querySelector('#head h1'),p=document.querySelector('#head p');if(!h||!p)return;
  h.insertAdjacentHTML('beforeend',`<button class="sgj" data-do="sgbytt" id="sgbytt" aria-haspopup="menu" aria-label="Go to another game" title="Go to another game">${ic('chevron-down')}</button>`);
  const dt=sgErSpill(x)&&sgDagTip(n);if(dt&&p.firstChild?.nodeType===3){const f=p.firstChild,e=document.createElement('span');e.className='sgdt0';e.tabIndex=0;e.dataset.tip=dt;e.textContent=f.textContent;f.replaceWith(e)}
}
// Perioden de fire tallene gjelder. Den står i raden med fanene, til venstre for Against.
const sgTidKnapp=(x,n)=>{const P=sgPerioder(n),T=P.find(q=>q[0]===sgTid)?.[1]||'All time';return P.length>1&&sgErSpill(x)?`<button class="sgmk${T==='All time'?'':' sgper'}" data-do="sgtid" id="sgtid" aria-haspopup="menu" aria-label="Numbers for: ${T}" title="Numbers for: ${T}">${ic('calendar')}<span>${T}</span>${ic('chevron-down')}</button>`:''};
const sgMeny=(id,V)=>{const r=($(id)||$('sgmer'))?.getBoundingClientRect();if(r)meny(V,r.left,r.bottom+6)},sgMenySok=(id,V,hale=[])=>{const r=($(id)||$('sgmer'))?.getBoundingClientRect();if(r)menySok(V,hale,r.left,r.bottom+6)};
function sgLenke(l=null){
  const n=sgHvem(),L=sgInfo(n).lenker||[];
  $('dlg').innerHTML=`<form id="sgl"><h2>${l?'Change the link':`Add a link to ${esc(vis(n))}`}</h2><label>Web address or folder<input class="in" id="sglu" required autocomplete="off" placeholder="https:// or C:\\Games" value="${esc(l?.u||'')}"></label><label>Name, optional<input class="in" id="sgln" maxlength="40" autocomplete="off" placeholder="For example Map" value="${esc(l?.n||'')}"></label><p class="fm" id="sgle" role="alert" hidden></p><div class="end">${l?'<button type="button" class="bt red" id="sglx">Remove</button>':''}<button type="button" class="bt" data-do="close">Cancel</button><button class="bt bk">Save</button></div></form>`;
  if(l)$('sglx').onclick=()=>{
    $('dlg').close();const i=L.findIndex(o=>o.id===l.id);if(i<0)return;
    sgSett(n,{lenker:L.filter(o=>o.id!==l.id)});
    // Sett bare den fjernede lenken tilbake. Andre kan være endret eller lagt til siden.
    undone=()=>{const info=sgInfo(n),lenker=[...info.lenker||[]];if(lenker.some(o=>o.id===l.id))return;lenker.splice(i,0,l);store.sider={...store.sider,[n]:{...info,lenker}}};
    say(`Removed ${l.n}.`,true)
  };
  $('sgl').onsubmit=e=>{e.preventDefault();let u=$('sglu').value.trim(),t=$('sgln').value.trim();if(/^[\w-]+(\.[\w-]+)+(\/\S*)?$/.test(u))u='https://'+u;
    if(!/^https?:\/\/[^\s"]+$/i.test(u)&&!/^[a-z]:\\[^"<>|?*]*$/i.test(u)){$('sgle').hidden=false;$('sgle').textContent='Type a web address, or a folder like C:\\Games.';return}
    try{t||=/^http/i.test(u)?new URL(u).hostname.replace(/^www\./,''):u.split('\\').filter(Boolean).pop()}catch{$('sgle').hidden=false;$('sgle').textContent='That web address isn’t complete.';return}
    const ny={id:l?.id||uid(),n:t,u};$('dlg').close();sgSett(n,{lenker:l?L.map(o=>o.id===l.id?ny:o):[...L,ny]})};
  $('dlg').showModal();
}
// Et spill settes på plass i i køen du ser på siden, den første.
function sgKoInn(x,i){
  const u=koHusk(),a=iAlltid(x),q=koer()[0].id,n=navnEkte(x.m||x.n);if(iKo(x)>=0)return;const foran=koForan(q)[i];koInn(n,q);koSett(n,{q,foer:foran});if(a>=0)store.alltid=store.alltid.filter((_,j)=>j!==a);const F=new Set(store.ko.filter(m=>!koErL(m)));undone=u;koLagre();
  const ut=store.ko.find(m=>m!==n&&F.has(m)&&koErL(m));say(koErL(n)?`Your queue is full, so ${visX(x)} is in Later.`:`${visX(x)} is ${i?'in your queue':'first in your queue'}.${ut?` ${medNavn(ut).n} moved to Later.`:''}`,true);
}
// Et spill som alt er i køen eller i Later, flyttes uten å tas ut, så datoen, målet og lengden står. Plassen det har nå, er merket.
// Er køen sortert etter timer, finnes det ingen plass å velge.
function sgKoPlasser(x){
  const n=store.ko[iKo(x)],l=koErL(n),q=koQ(n),F=koForan(q),Q=F.filter(m=>m!==n),her=l?-1:F.indexOf(n),timer=store.kosort==='timer',navn=visX(x),sett=(i,t)=>()=>{if(i!==her)koGjor(()=>{koSett(n,{q,foer:Q[i]});return n},`${navn} is ${t}.`)};
  return[...(timer?l?[['list','Add to queue',()=>koOpp(n)]]:[]:[['plus','First',sett(0,'first in your queue'),{valgt:her===0}],...Q.slice(0,KOPLASS-1).map((m,i)=>[spillIko(medNavn(m)),`After ${medNavn(m).n}`,sett(i+1,`after ${medNavn(m).n} now`),{valgt:her===i+1}])]),['history','Later',()=>{if(!l)koNed(n)},{valgt:l}]];
}
// Året i stien: ukene i det året, eller de siste tolv når alt får plass der.
function sgAaret(n){const å=sgMnd.slice(0,4),a=Math.min(Math.max(0,age()),-until(å+'-01-01')),b=Math.max(0,-until(å+'-12-31'));sgMnd='';sgListe=null;sgVindu=null;if(!sgKanBla(n))return;const N=sgLengde(n),til=Math.floor(b/7),l=Math.min(SGMAKS,N-til,Math.max(SGMIN,Math.ceil((a+1)/7)-til));if(l>=SGMIN&&(l>12||til))sgVindu={a:(til+l)*7-1,b:til*7}}
const SGDO={
  sgmaaned:m=>{sgMnd=m;sgListe=null;sgRekke=sgHist=false;draw()},sgaar:()=>{medDato(()=>sgAaret(sgHvem()));draw()},sgdag:k=>{const n=sgHvem();UDO.ukokt(k);valgteS=[n];if(location.hash!=='#okter')location.hash='okter'},
  sguke:a=>{sgListe=sgListe?.a===+a?null:{a:+a};draw()},sglukk:()=>{sgListe=null;draw()},
  sgbla:d=>{const n=sgHvem(),A=sgSider(n),v=A.includes(sgInfo(n).rute)?sgInfo(n).rute:A[0];sgSett(n,{rute:A[(A.indexOf(v)+ +d+A.length)%A.length]})},
  sghist:()=>{sgHist=!sgHist;if(!sgHist){sgVindu=null;if(sgListe?.a!==undefined)sgListe=null}draw()},sgsnitt:()=>{const n=sgHvem();sgSett(n,{snitt:!sgInfo(n).snitt})},
  // Ligger rekken utenfor grafen, flytter grafen seg til den.
  sgrekke:()=>{medDato(()=>{sgRekke=!sgRekke;if(sgMnd){sgMnd='';sgListe=null}if(sgRekke){const n=sgHvem(),r=besteRekke(n,sgTid),s=-until(r.slutt),f=s+r.b-1,{a,b}=sgSpenn(),N=sgLengde(n);if((f>a||s<b)&&sgEnhet()===7){const l=Math.max(12,Math.min(SGMAKS,Math.ceil(r.b/7)+4)),til=Math.max(0,Math.min(Math.max(0,N-l),Math.floor(s/7)-Math.floor((l-r.b/7)/2)));sgVindu={a:(til+l)*7-1,b:til*7};sgListe=null}}});draw()},
  sgbytt:()=>{const n=sgHvem(),A=synlige().filter(x=>x.min>=1).sort((a,b)=>b.min-a.min).slice(0,8);sgMeny('sgbytt',[...A.map(x=>[spillIko(x),x.n,()=>sgByttTil(sideFor(x)),{h:spillTid(x),valgt:sideFor(x)===n}]),null,['gamepad-2','All games',()=>{location.hash='spill'}]])},
  sgtid:()=>sgMeny('sgtid',medDato(()=>sgPerioder(sgHvem())).map(([k,t])=>['calendar',t,()=>{sgTid=k;sgRekke=false;draw()},{valgt:k===sgTid}])),
  sgvalg:()=>{const x=medNavn(sideNavn),n=sideFor(x),I=sgInfo(n),teller=catOf(n)!==HIDE;sgMeny('sgvalg',[
    ...(has(store.apps,n)?[['timer','Count the time',()=>{const a=store.apps[n];store.apps[n]=teller?{...a,c:HIDE,u:1}:{...a,c:'Spill',u:1};angreType(n,()=>store.apps[n]=a);save();draw();say(teller?`${vis(n)} is no longer counted.`:`${vis(n)} is counted again.`,true)},{paa:teller}]]:[]),
    ...(own&&kjorer(x)&&spillSti(x)?[['x','Close the game',()=>spillukk(x)]]:[]),...(teller?[['versus','Weekly duel against',()=>setTimeout(()=>sgDuellMeny('sgvalg'))],...(catOf(n)==='Spill'?[['gamepad-2','Kind of game',()=>setTimeout(()=>sptMeny(n)),{h:sptFor(n)}]]:[]),['layout-grid','Show on Overview',()=>sgSett(n,{ikkeover:!I.ikkeover}),{paa:!I.ikkeover}],['layers','Show the card',()=>sgSett(n,{ikkekort:!I.ikkekort}),{paa:!I.ikkekort}]]:[]),...(SBV.length>=SKMIN?[['image','Change the picture by itself',()=>{sk.t=Date.now();sgSett(n,{skift:!sgSkifter(x)})},{paa:sgSkifter(x)}]]:[]),null,...(I.lenker||[]).map(l=>['link',`Change ${l.n}`,()=>sgLenke(l)]),['plus','Add link',()=>sgLenke()]])},
  sgko:()=>{const x=medNavn(sideNavn);if(iKo(x)>=0)return sgMeny('sgmer',[...sgKoPlasser(x),null,['x',iLater(x)?'Take out of Later':'Take out of the queue',()=>utAvKo(x)],['list','Open Up next',()=>{sfane='ko';location.hash='spill'}]]);const q=koer()[0].id,Q=koForan(q);if(!Q.length)return sgKoInn(x,0);
    sgMeny('sgmer',[['plus','First',()=>sgKoInn(x,0)],...Q.slice(0,KOPLASS-1).map((n,i)=>[spillIko(medNavn(n)),`After ${medNavn(n).n}`,()=>sgKoInn(x,i+1)]),['history','Later',()=>leggIKo(x.n,{l:true})]])},
};
document.addEventListener('keydown',e=>{
  const c=e.target.closest?.(':is(.sgc,.sgm)[role=button]');if(c&&(e.key==='Enter'||e.key===' ')){e.preventDefault();return DO[c.dataset.do](c.dataset.id)}
  if(e.target.id==='sgw'&&/^Arrow(Left|Right)$/.test(e.key)){e.preventDefault();const{a,b}=sgSpenn(),d=e.key==='ArrowLeft'?1:-1,f=(a+1)/7;e.shiftKey?sgFlyttTil(sgHvem(),f+d,b/7):sgFlyttTil(sgHvem(),f+d,b/7+d);$('sgw')?.focus({preventScroll:true})}
  else if(e.key==='Escape'&&sideNavn&&!$('smeny')&&!$('dlg').open&&!e.target.closest?.('input,select')){if(sgListe)SGDO.sglukk();else if(sgMnd){sgMnd='';draw()}else if(sgRekke){sgRekke=false;draw()}else if(sgHist)SGDO.sghist()}
});
