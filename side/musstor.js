/* Music: siden Albums, en egen side for hver sjanger, to artister mot hverandre, og forslag som passer i en spilleliste. Valgt av Mathias 2.1.2027. Settes inn foran start.js av build.py. */
/* ---------- Albums ---------- */
const MABSORT={mest:'Most heard',sist:'Last heard',navn:'A to Z',nye:'Newest'},MABMER=60;
let mabQ='',mabSj='',mabSort='mest',mabForm='kort',mabVis=MABMER,mabSe=null,mabAlle=[],mabSum=null;
try{const s=localStorage.getItem('altmulig-albumsort'),f=localStorage.getItem('altmulig-albumform');if(Object.hasOwn(MABSORT,s||''))mabSort=s;if(f==='liste')mabForm=f}catch{}
// {albumet: [første gang, siste gang, sangene du har hørt, avspillinger, navnet på den første sangen]}, med den samme nøkkelen som msAlbum.
const mabTall=P=>msRegn('albumtall',P,()=>new Map,(M,P)=>{
  const N=[],egen=new Set;for(const x of P)if(x.al){const k=N[x.opprinnelig]??=x.ar+'\n'+likN(x.al);let r=M.get(k);if(!egen.has(k)){M.set(k,r=r?[r[0],r[1],new Set(r[2]),r[3],r[4]]:[x.s,x.s,new Set,0,x.t]);egen.add(k)}r[0]=Math.min(r[0],x.s);r[1]=Math.max(r[1],x.s);if(x.m>=MSFULL){r[2].add(x.i);r[3]++}}return M},msKopi);
// En singel er ikke et album: enten har sanglisten bare én sang, eller så er den ene sangen du har hørt, det samme som navnet.
const mabSingel=(r,t)=>{const x=albInfo(r.a,r.al);return x?.T?x.T.length<2:t[2].size<2&&likN(t[4])===likN(r.al)};
function mabSamling(P){
  const T=mabTall(P);return[...msAlbum(P)].filter(([k,r])=>r.ar&&r.m>=MSFULL&&T.get(k)?.[2].size&&!mabSingel(r,T.get(k))).map(([k,r])=>({...r,k,t:T.get(k)})).sort((a,b)=>b.m-a.m);
}
function mabUtvalg(L){
  const q=mabQ.trim().toLowerCase(),ord=sosOrd(q),n=(a,b)=>a.al.localeCompare(b.al,'en',{numeric:true})||a.a.localeCompare(b.a,'en'),U=L.filter(x=>(!mabSj||sjFor(x.ar).includes(mabSj))&&(!q||(x.al+' '+x.a).toLowerCase().includes(q)||ord(abOrd(x.al+' '+x.a))));
  return mabSort==='navn'?U.sort(n):mabSort==='sist'?U.sort((a,b)=>b.t[1]-a.t[1]||n(a,b)):mabSort==='nye'?U.sort((a,b)=>b.t[0]-a.t[0]||n(a,b)):U;
}
const mabPlay=(x,c='lstp')=>{if(!lstKan())return'';const naa=albNaa(x.a,x.al),id=x.a+'\n'+x.al,v=!naa&&['finner','aapnet'].includes(LSTS.s)&&albPaaVei===id,t=naa&&MUS.s==='spiller'?'Pause':'Play';return`<button class="${c}" ${naa?'data-do="muspause"':`data-do="albspill" data-id="${esc(id)}"`} aria-label="${t} ${esc(x.al)}" title="${t}"${v?' aria-busy="true"':''}>${v?aySpinn:ic(t==='Pause'?'pause':'play')}</button>`};
const mabKort=x=>`<div><a href="${albAdr(x.a,x.al)}" title="${esc(x.al)}">${omsl(x.a,x.al,'plate')}<b class="el">${esc(x.al)}</b></a><span class="m el">${artLenke(x.a)}</span><span class="m">${msTid(x.m)}</span>${mabPlay(x)}</div>`;
const mabRad=x=>`<li class="bred"><em>${x.nr+1}</em>${omsl(x.a,x.al)}<div><a class="el" href="${albAdr(x.a,x.al)}" title="${esc(x.al)}"><b>${esc(x.al)}</b></a><small>${artLenke(x.a)}</small></div><span class="bar" style="--f:${artFarge(x.ar)}"><i style="width:${(x.m/mabSum*100).toFixed(1)}%"></i></span><span>${msTid(x.m)}</span><span class="m">${fl(x.t[3],'play')}</span>${mabPlay(x,'abp')}</li>`;
const mabEn=x=>mabForm==='liste'?mabRad(x):mabKort(x);
function msAlbumer(p,P){
  const A=mabSamling(P);A.forEach((x,i)=>x.nr=i);mabSum=A[0]?.m||1;const L=mabAlle=mabUtvalg(A.slice()),V=L.slice(0,mabVis),noe=mabSj||mabQ.trim();sangListe=sangMusNk();
  if(!A.length)return`<section>${tomSide('layers','No albums yet','Singles don’t count as albums.')}</section>`;
  const sj=mabSj||A.some(x=>sjFor(x.ar).length)?`<button class="bt absk" data-do="mameny" aria-haspopup="menu" title="${esc(mabSj?sjNavn(mabSj):'Genre')}"><span class="el">${esc(mabSj?sjNavn(mabSj):'All genres')}</span>${ic('chevron-down')}</button>`:'';
  const ctl=`<div class="ctl"><label class="sfl">${ic('search')}<input class="in" id="masok" type="search" value="${esc(mabQ)}" placeholder="Find an album" aria-label="Find an album" autocomplete="off" spellcheck="false" maxlength="60"></label>${sj}<button class="bt absk" data-do="masorter" aria-haspopup="menu">${MABSORT[mabSort]}${ic('chevron-down')}</button><div class="ss ikk" role="group" aria-label="Layout">${[['kort','layout-grid','Grid'],['liste','list','List']].map(([k,i,n])=>`<button data-do="maform" data-id="${k}" aria-pressed="${mabForm===k}" aria-label="${n}" title="${n}">${ic(i)}</button>`).join('')}</div></div>`;
  const andre=!L.length&&msPer!=='alt'?mabUtvalg(mabSamling(msAlle())).length:0,inn=L.length?(mabForm==='liste'?`<ol class="mql mal">${V.map(mabEn).join('')}</ol>`:`<div class="ara lstg mal">${V.map(mabEn).join('')}</div>`)+(L.length>V.length?'<i id="mamere"></i>':''):andre?tomSide('search','Not in this period',`${fl(andre,'album')} in all time`,'<button class="bt bk" data-do="maalt">Show all time</button>'):tomSide('search','No albums fit','','<button class="bt bk" data-do="manull">Show all</button>');
  queueMicrotask(mabEtter);return`<section class="mav">${hdr('Your albums',noe?`${nf(L.length)} of ${fl(A.length,'album')}`:fl(A.length,'album'),ctl)}${inn}</section>`;
}
// Resten settes inn når du ruller, som artistene (abLegg).
function mabLegg(){const e=$('mamere');if(!e)return;const N=mabAlle.slice(mabVis,mabVis+MABMER);mabVis+=MABMER;document.querySelector('.mav .mal').insertAdjacentHTML('beforeend',N.map(mabEn).join(''));settAlbum();if(mabVis>=mabAlle.length)e.remove();else{mabSe?.unobserve(e);mabSe?.observe(e)}}
function mabEtter(){mabSe?.disconnect();mabSe=null;const e=$('mamere');if(!e)return;const r=faRuller();mabSe=new IntersectionObserver(E=>{if(E.some(x=>x.isIntersecting))mabLegg()},{root:r===document.scrollingElement?null:r,rootMargin:'900px 0px'});mabSe.observe(e)}
const mabNytt=()=>{mabVis=MABMER;bfHold()};
document.addEventListener('input',e=>{if(e.target.id!=='masok'||e.isComposing)return;mabQ=e.target.value;mabNytt()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&e.target.id==='masok'&&mabQ){e.preventDefault();mabQ='';mabNytt()}});
/* ---------- En sjanger ---------- */
// Adressen er #musikk//genre/<sjangeren>. Artisten hører til den vanligste sjangeren sin, som på Genres, så timene er de samme begge steder.
const sgAdr=g=>'#musikk//genre/'+encodeURIComponent(g),sgHer=()=>{if(page!=='musikk')return'';const m=/^#musikk\/\/genre\/(.+)$/.exec(location.hash);try{return m?decodeURIComponent(m[1]):''}catch{return''}};
const sgSanger=g=>sjSanger(msSum(msAlle()).S).get(g)||[];
function sjangerside(g){
  const P=msAlle(),G=sjSum(P),nr=G.L.findIndex(x=>x.g===g)+1,x=G.L[nr-1],f=sjFarger()(g),R=msSum(P).rekke,navn=sjNavn(g);
  // Er sjangeren ikke den vanligste hos noen, vises artistene som har den.
  const A=(x?[...x.A.keys()].map(k=>R.get(k)):[...R.values()].filter(r=>sjFor(r.k).includes(g))).sort((a,b)=>b.m-a.m),nk=new Set(A.map(r=>r.k)),I=P.filter(q=>nk.has(q.ar)),T=msSum(I),S=T.S.filter(s=>s.t&&s.a);
  const bilder=A.slice(0,4),bilde=`<span class="lstb stor sjgb n${bilder.length<4?Math.min(1,bilder.length):4}">${bilder.length?(bilder.length<4?bilder.slice(0,1):bilder).map(r=>artBolge(r.k)).join(''):ic('tag')}</span>`;
  const hode=(under,plass,kn='')=>muTopp(f,bilde,'Genre',navn,under,plass,'',kn);if(!T.m)return[navn,'','',hode('You haven’t heard this genre on this PC yet','')+`<section>${tomSide('tag','Nothing played yet','')}</section>`];
  sangListe=sangMusNk();const naa=MUS?.s==='spiller'&&nk.has(sjNokkel(lyRen(MUS.a)))&&!!MUS.k[1],kn=lstKan()&&S.length?`<button class="bt bk mutpl" ${naa?'data-do="muspause"':`data-do="sgspill" data-id="${esc(g)}"`}>${ic(naa?'pause':'play')}${naa?'Pause':'Play'}</button>`:'';
  const p=msPeriode('alt',0),L=msPunkter(p,'alt'),t=msFordel(L,I),mnd=L[0].k.length===7,graf=L.length>2?`<section class="mqg">${hdr(mnd?'Hours a month':'Hours a day','')}${linjer([{n:navn,f,D:L.map(l=>t(l.k))}],L,{flate:true,naa:mnd&&L.at(-1).k===key(Date.now()).slice(0,7),ord:'Listened'})}</section>`:'';
  const alle=(h,n)=>n>5?`<button class="bt" data-do="${h}" data-id="${esc(g)}">See all</button>`:'';
  return[navn,'','',hode(`${msTid(T.m)}, ${fl(A.length,'artist')}, ${fl(S.length,'song')}`,nr?muPlass(nr,G.L.length,'of your genres',`${msPst(x.m,G.alt)} of your listening`):'',kn)+graf+
    `<div class="r lik"><section>${hdr('Top artists','',alle('absj',A.length))}${msListe(A.slice(0,5).map((r,i)=>artRad(r,i,null)))}</section><section>${hdr('Top songs','',alle('sgsanger',S.length))}${msListe(S.slice(0,5).map((s,i)=>sangRad(s,i)))}</section></div>`];
}
/* ---------- To artister mot hverandre ---------- */
// Adressen er #musikk/<artist>/vs/<artist>.
const motAdr=(a,b)=>artAdr(a)+'/vs/'+encodeURIComponent(lyHel(b));
const motKn=(ar,n)=>msForst(msAlle()).size>1?`<button class="bt motkn" data-do="artvs" data-id="${esc(n)}" aria-haspopup="menu">${ic('versus')}Compare</button>`:'';
function motTall(k,alle,S){
  const P=alle.filter(x=>x.ar===k),T=msSum(P),topp=T.S[0],D=new Set(P.map(x=>x.k));return{k,n:P.at(-1)?.a||'',P,m:T.m,c:T.n,d:D.size,s:T.S.length,t:topp?.c||0,topp,nr:S.A.findIndex(x=>x.k===k)+1};
}
function motside(a,b){
  const alle=msAlle(),S=msSum(alle),X=motTall(sjNokkel(a),alle,S),Y=motTall(sjNokkel(b),alle,S);if(!X.P.length||!Y.P.length)return['Compare','','',muTopp('var(--acc)','','Compare',[a,b].map(n=>artNavnet(n)).join(' and '),'')+`<section>${tomSide('music','Nothing to compare yet','You have to hear both of them first.')}</section>`];
  const f=artFarge(X.k),g0=artFarge(Y.k),g=g0===f?msFarge[(msFarge.indexOf(f)+1)%msFarge.length]:g0,side=(x,h)=>`<div class="mots${h?' h':''}">${artBolge(x.k)}<div>${artLenke(x.n,`<b>${esc(x.n)}</b>`)}<span class="m">${x.nr?`#${x.nr} of all time`:''}</span>${h?`<button class="bt" data-do="artvs" data-id="${esc(X.n)}" aria-haspopup="menu">Change artist${ic('chevron-down')}</button>`:''}</div></div>`;
  const rad=(navn,v,w,vis=nf,a='',b='')=>`<div><b${a} class="${v>w?'mest':''}">${vis(v)}</b><span>${navn}</span><b${b} class="${w>v?'mest':''}">${vis(w)}</b></div>`,gg=v=>fl(v,'time'),sangen=x=>x.topp?` data-tip="${esc(x.topp.t)}"`:'';
  const p=msPeriode('alt',0),L=msPunkter(p,'alt'),mnd=L[0].k.length===7,t=msFordel(L,X.P),u=msFordel(L,Y.P),naa=mnd&&L.at(-1).k===key(Date.now()).slice(0,7);
  return['Compare','','',`<section class="snh moth" style="--f:${f};--g2:${g}"><h1 class="motskj">Compare</h1>${side(X)}<span class="motvs">vs</span>${side(Y,true)}</section><section class="motr" aria-label="${esc(X.n)} and ${esc(Y.n)}">${rad('Listened',X.m,Y.m,msTid)}${rad('Songs played',X.c,Y.c)}${rad('Days with them',X.d,Y.d)}${rad('Different songs',X.s,Y.s)}${rad('Most in one song',X.t,Y.t,gg,sangen(X),sangen(Y))}</section>`+
    (L.length>2?`<section class="mqg">${hdr(mnd?'Hours a month':'Hours a day','',`<div class="mqt"><span><i style="--f:${f}"></i>${esc(X.n)}</span><span><i style="--f:${g}"></i>${esc(Y.n)}</span></div>`)}${linjer([{n:X.n,f,D:L.map(l=>t(l.k))},{n:Y.n,f:g,D:L.map(l=>u(l.k))}],L,{tekst:true,naa,ord:'Listened'})}</section>`:'')];
}
/* ---------- Forslag til en spilleliste ---------- */
// Bare fra det du har hørt selv. En stund er avspillinger med under en halv time mellom. En sang du ofte hører rett etter en i listen, teller mest, så den samme artisten, så den samme sjangeren. De står i den rekkefølgen, med flest ganger øverst.
const PSTUND=1800,PSNAER=3,PSVIS=5;let psH=[],psFra={};
function psRegn(l){
  const P=msAlle(),id=l.id+'|'+l.s.length+'|'+lstMerke(l.s);if(psH[0]===P&&psH[1]===id)return psH[2];
  const iL=new Set(l.s.filter(x=>x[0]).map(lstNk)),NK=[],nk=x=>NK[x.i]??=x.ar+'\n'+likN(x.t),C=new Map,E=new Map,sett=[];
  // sett er de siste avspillingene i den samme stunden: [nøkkelen, om den er i listen].
  let slutt=-1e9;for(const x of P){if(!x.t||!x.a||x.m<MSFULL)continue;const k=nk(x),med=iL.has(k);if(x.s-slutt>PSTUND)sett.length=0;slutt=x.s+x.m;
    if(!med){let c=C.get(k);if(!c)C.set(k,c={k,x,c:0});c.x=x;c.c++}
    for(const[q,m]of sett){if(q===k)continue;if(m&&!med){const M=E.get(k)||E.set(k,new Map).get(k);M.set(q,(M.get(q)||0)+1)}else if(med&&!m){const M=E.get(q)||E.set(q,new Map).get(q);M.set('før',(M.get('før')||0)+1)}}
    sett.push([k,med]);if(sett.length>PSNAER)sett.shift()}
  const AR=new Map,SJ=new Map;for(const x of l.s)if(x[1]){const a=sjNokkel(x[1]);AR.set(a,(AR.get(a)||0)+1);for(const g of sjFor(a).slice(0,1))SJ.set(g,(SJ.get(g)||0)+1)}
  const navn=new Map(l.s.filter(x=>x[0]).map(x=>[lstNk(x),x[0]])),n=l.s.length,ut=[];
  for(const c of C.values()){
    if(c.c<2)continue;const M=E.get(c.k),etter=M&&[...M].filter(q=>q[0]!=='før').sort((a,b)=>b[1]-a[1])[0],naer=M?add([...M.values()]):0,g=sjFor(c.x.ar)[0],ar=AR.get(c.x.ar)||0,sj=g&&SJ.get(g)||0;
    const poeng=3*naer/Math.sqrt(c.c*3+9)+2.2*ar/n+1.4*sj/n+Math.log(c.c)/6;if(!naer&&!ar&&!sj)continue;
    ut.push({...c,n:naer,p:poeng,r:etter&&etter[1]>1?0:ar?1:sj?2:3,hv:etter&&etter[1]>1?['Often after ',navn.get(etter[0])]:ar?['Same artist','']:sj?[sjNavn(g),'']:['Heard together with these','']});
  }
  ut.sort((a,b)=>a.r-b.r||b.p-a.p||b.c-a.c);psH=[P,id,ut.slice(0,60)];return psH[2];
}
function psDel(l){
  if(!l.s.some(x=>x[0]))return'';const L=psRegn(l);if(!L.length)return'';const fra=(psFra.id===l.id?psFra.n:0)%L.length,V=(L.length<=PSVIS?[...L]:Array.from({length:PSVIS},(_,i)=>L[(fra+i)%L.length])).sort((a,b)=>a.r-b.r||b.c-a.c);
  return`<section class="psd">${hdr('Fits this playlist','',L.length>PSVIS?`<button class="bt" data-do="psandre">${ic('rotate-ccw')}Show others</button>`:'')}<ol class="mql">${V.map(c=>{const s={t:c.x.t,a:c.x.a,al:c.x.al};return`<li>${lstBi(s)}<div>${sangL(s,true)}<small>${artLenke(s.a)}</small></div><span class="m el psh" title="${esc(c.hv.join(''))}">${esc(c.hv.join(''))}</span><span class="m psg">${fl(c.c,'time')}</span><button class="bt" data-do="psinn" data-id="${lstData(s)}" aria-label="Add ${esc(s.t)}">${ic('plus')}Add</button></li>`}).join('')}</ol></section>`;
}
const STODO={mameny:()=>{const velg=g=>()=>{mabSj=g;mabNytt()};const M=new Map;for(const x of mabSamling(msInni(msPeriode())))for(const g of new Set(sjFor(x.ar)))M.set(g,(M.get(g)||0)+1);menySok(rank(M).map(([g,n])=>['',sjNavn(g),velg(g),{h:nf(n),valgt:mabSj===g}]),mabSj?[['','All genres',velg('')]]:[],...abUnder(),'genres')},
  masorter:()=>meny(Object.entries(MABSORT).map(([k,t])=>['',t,()=>{mabSort=k;osHusk('albumsort',k);mabNytt()},{valgt:mabSort===k}]),...abUnder()),maform:k=>{mabForm=k;osHusk('albumform',k);mabNytt()},maalt:()=>{msPer='alt';msBak=0;mabNytt();$('masok')?.focus({preventScroll:true})},manull:()=>{mabSj=mabQ='';mabNytt();$('masok')?.focus({preventScroll:true})},
  sgvis:g=>{location.hash=sgAdr(g).slice(1)},sgspill:g=>{const L=sgSanger(g);if(L.length)lstSpill(L.slice(0,MSSPILL).map(lstRad),0,'',true)},sgsanger:g=>{muFane='musang';abPeriode();msPer='alt';msBak=0;msSj=g;msQ='';msAntall=1;location.hash='musikk'},
  artvs:n=>{const nk=sjNokkel(n),q=muAdr(),nå=q.hva==='vs'?sjNokkel(q.n):'';menySok(msSum(msAlle()).A.filter(x=>x.n&&x.k!==nk).slice(0,400).map(x=>['',x.n,()=>{location.hash=motAdr(n,x.n).slice(1)},{h:msTid(x.m),valgt:x.k===nå}]),[],...abUnder(),'artists')},
  psandre:()=>{const l=lstHer();if(l){psFra={id:l.id,n:(psFra.id===l.id?psFra.n:0)+PSVIS};draw();document.querySelector('[data-do=psandre]')?.focus({preventScroll:true})}},psinn:d=>{const l=lstHer(),s=lstLes(d);if(l&&s)lstTil(l,[s])}};
