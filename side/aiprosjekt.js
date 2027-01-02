/* Prosjektene på AI-siden (Mathias valgte A 30.12.2026, skisser/rydding-3): radene i menyen, kortene, Other folders, siden for ett prosjekt og de tre kolonnene på Now. Settes inn foran start.js av build.py.
   Id-ene, klassene og DO-navnene begynner med apr. */
// store.aipro={prosjekt: {n: navnet du ga det, i: tegnet, f: fargen (0 til 7), p: 1 når du har sagt at mappen er et prosjekt}}. Bare visningen: mappen, øktene og timene beholder sitt eget navn.
// MAYA er alltid et prosjekt. Finnes mappen til MAYA på PC-en, er det den. Ellers er det APRMAYA, som bare har idéene, sakene og teamene i skyen. En mappe i Windows kan ikke ha stjerne i navnet.
const APRMAYA='*maya',APRPAL=['#6d3fd6','#1f66d6','#c0356f','#137a6d','#b4540a','#55657e','#8a6200','#2a7a2c'],APRFARGE=['Purple','Blue','Pink','Teal','Orange','Grey','Gold','Green'],
  APRIKON={folder:'Folder',sparkles:'Sparkles',globe:'Globe',bot:'Robot',image:'Picture','gamepad-2':'Game controller',music:'Music',video:'Video','book-open':'Book',terminal:'Terminal','chart-column':'Chart','message-circle':'Chat',map:'Map',rocket:'Rocket',hammer:'Hammer',star:'Star'};
const aprS=w=>{const S=loggObj(store.aipro)?store.aipro:{};return has(S,w)?S[w]:w&&w===aprMappe&&has(S,APRMAYA)?S[APRMAYA]:{}}; // det du valgte på MAYA før mappen var funnet, gjelder også etterpå
function renskAipro(s){
  if(s.aipro===undefined)return;if(!loggObj(s.aipro)){delete s.aipro;return}
  for(const w in s.aipro){const x=s.aipro[w],r={};if(loggObj(x)){if(typeof x.n==='string'&&x.n.trim())r.n=x.n.trim().slice(0,60);if(has(APRIKON,x.i))r.i=x.i;if(Number.isInteger(x.f)&&x.f>=0&&x.f<8)r.f=x.f;if(x.p===1)r.p=1}if(w&&Object.keys(r).length)s.aipro[w]=r;else delete s.aipro[w]}
  if(!Object.keys(s.aipro).length)delete s.aipro;
}
function aprSett(w,x){const S={...store.aipro},r={...aprS(w),...x};for(const k in r)if(r[k]===undefined)delete r[k];if(Object.keys(r).length)S[w]=r;else delete S[w];if(Object.keys(S).length)store.aipro=S;else delete store.aipro;save()}
// Mappen til MAYA kjennes på lageret på GitHub. Den huskes på denne PC-en, så navnet ikke skifter mens lagrene leses ved start.
// Flere mapper kan ha det samme lageret, og noen av dem er ikke prosjekter her. Da gjelder den som heter det samme som lageret, så den som var det sist, og så den du brukte sist. Har ingen lageret, men du har skrevet det inn under Issues, er det mappen med samme navn som lageret.
let aprMappe='';try{aprMappe=localStorage.getItem('altmulig-mayamappe')||''}catch{}
function aprMayaW(){
  const P=aprAlle(),er=w=>!!w&&P.some(p=>p.w===w);
  if(SKR){const L=[...new Set(SKR.filter(x=>x[1].toLowerCase()===ATREP).map(x=>aiS(x[0])))].filter(er),heter=w=>w.toLowerCase()===ATREP.split('/')[1],navn=(skS().egne||[]).some(r=>r.toLowerCase()===ATREP)?P.find(p=>heter(p.w)&&!SKR.some(x=>aiS(x[0])===p.w&&x[1].toLowerCase()!==ATREP))?.w:'',w=L.find(heter)||navn||(L.includes(aprMappe)?aprMappe:L[0])||'';
    if(w!==aprMappe){aprMappe=w;try{w?localStorage.setItem('altmulig-mayamappe',w):localStorage.removeItem('altmulig-mayamappe')}catch{}}}
  if(!er(aprMappe))return APRMAYA;
  // Sto du på MAYA før mappen var funnet, står du der fortsatt.
  if(aiValgt===APRMAYA){if(pjsW===APRMAYA)pjsW=aiVId(aprMappe);aiValgt=aiVId(aprMappe)}return aprMappe;
}
const aprErMaya=w=>!!w&&(w===APRMAYA||w===aprMayaW()),aprMed=()=>own&&!demo&&(aprMayaW()!==APRMAYA||MI?.st==='ok'||miVis===true||atPaa());
const aprNavn=w=>aprS(w).n||(w===APRMAYA||w&&w===aprMappe?'MAYA':w||'No folder'),aprIkon=w=>aprS(w).i||(w===APRMAYA||w&&w===aprMappe?'sparkles':w?'folder':'terminal');
// Lilla er MAYA sin. De andre får en farge ingen av prosjektene har, så lenge det finnes en, og beholder den på denne PC-en. Det du velger selv, går foran.
let aprF={};try{const x=JSON.parse(localStorage.getItem('altmulig-prosjektfarge'));if(loggObj(x))for(const w in x)if(x[w]>0&&x[w]<8)aprF[w]=x[w]}catch{}
// Eksemplene i demoen får farger i minnet, så de aldri tar fargene til dine egne prosjekter.
let aprFD={};
function aprNr(w){
  const s=aprS(w).f;if(s!==undefined)return s;if(w===APRMAYA||w&&w===aprMappe)return 0;const ekte=own&&!demo,H=ekte?aprF:aprFD;if(has(H,w))return H[w];const F=aiFarger();
  const P=aprAlle().filter(aprEr).filter(p=>!aprErMaya(p.w)).sort((a,b)=>(F.get(a.w)??1/0)-(F.get(b.w)??1/0));if(!P.some(p=>p.w===w))return 1+(F.get(w)??0)%7;
  const N=[0,0,0,0,0,0,0,0],brukt=p=>aprS(p.w).f??H[p.w];for(const p of P)if(brukt(p)!==undefined)N[brukt(p)]++;
  for(const p of P)if(brukt(p)===undefined){let m=1;for(let i=2;i<8;i++)if(N[i]<N[m])m=i;H[p.w]=m;N[m]++}
  if(ekte)try{localStorage.setItem('altmulig-prosjektfarge',JSON.stringify(H))}catch{}return H[w];
}
const aprFlis=w=>`<i class="aim" style="--f:${APRPAL[aprNr(w)]}">${ic(aprIkon(w))}</i>`;
/* ---------- Hva som er et prosjekt ---------- */
// Alle mappene med økter. Hele historikken er tung å lese for hver tegning av menyen, så svaret gjelder til noe er endret, og høyst et halvt minutt.
let aprM=null,aprMN=[],aprMT=0;
function aprAlle(){
  const N=[store.days,store.aifor,store.aiforav,ais,store.aisam,store.aiunder,Object.keys(store.days).length,key(Date.now())],nå=Date.now();if(aprM&&nå-aprMT>=0&&nå-aprMT<3e4&&N.every((x,i)=>x===aprMN[i]))return aprM;
  aprMN=N;aprMT=nå;return aprM=aiProsjekter(Math.max(0,aiAlder()),0,aiAlleOkter()).sort((a,b)=>b.e-a.e);
}
// Et prosjekt er laget med New project, eller har minst så mange samtaler eller minutter. Det du velger selv, går alltid foran.
const APRCHATS=3,APRMIN=30;
const aprEr=p=>!!p.w&&(aprS(p.w).p===1||p.O.length>=APRCHATS||(p.m||0)>=APRMIN||aprErMaya(p.w));
// Det som venter på deg eller jobber, for hvert prosjekt: {vent, jobb}, og den siste av hver: ventS og jobbS, en samtale eller {e, t: teksten} fra et team i skyen. Til prikkene og kortene.
function aprStatus(){
  const S=new Map,pluss=(w,k,x)=>{const s=S.get(w)||{vent:0,jobb:0};s[k]++;if(!(s[k+'S']?.e>x.e))s[k+'S']=x;S.set(w,s)};
  for(const r of AINAA?.L||[]){if(ayFast(r))continue;const k=aiVenter(r)?'vent':aiKol(r);if(k==='vent'||k==='jobb')pluss(aiW2(r.id)||'',k,r)}
  if(page==='ai')setTimeout(atHent);if(atMed())for(const x of ATL||[]){const nå=Date.now(),v=atVenter(x,nå);if(v)pluss(aprMayaW(),'vent',{e:v.naar,t:v.t});else if(x[1]==='working'&&x[3]<=nå&&nå-x[3]<=ATGML)pluss(aprMayaW(),'jobb',{e:x[3],t:x[2]})}
  return S;
}
const aprMaya=()=>({w:APRMAYA,O:[],e:0,m:null});
// MAYA står der til du skjuler MAYA selv, også når mappen er skjult eller borte, for teamene, ideene og sakene ligger der.
// Prosjektene dine, det du brukte sist først. Et skjult prosjekt vises likevel så lenge noe i det venter på deg eller jobber.
function aprListe(S=aprStatus()){
  const maya=p=>aprErMaya(p.w)&&!aiBorte(APRMAYA),L=aprAlle().filter(p=>aprEr(p)&&(maya(p)||(!aiBorte(p.w)||S.has(p.w))&&(!ideUten(p.w)||S.has(p.w))));return aprMed()&&aprMayaW()===APRMAYA&&!aiBorte(APRMAYA)?[aprMaya(),...L]:L;
}
const aprFinn=v=>v===APRMAYA?aprMed()?aprMaya():null:aprAlle().find(p=>aiVId(p.w)===v)||null;
const aprPrikk=s=>!s?'':s.vent?'<i class="tkp tkpv"></i>':s.jobb?'<i class="tkp tkpj"></i>':'',aprPrikkT=s=>!s?'':s.vent?'Waiting for you':s.jobb?'Working now':'';
/* ---------- Radene i menyen ---------- */
const APRRAD=10,aprPaaW=()=>{const id=aiHer();return page!=='ai'||beT()?null:id?aiW2(id)||'':aiFane==='aipro'&&aiValgt?aiValgt==='?'?'':aiValgt:null},aprIMeny=w=>w!==null&&aprListe().slice(0,APRRAD).some(p=>p.w===w);
function aprMeny(){
  const S=aprStatus(),L=aprListe(S).slice(0,APRRAD),paa=aprPaaW();if(!L.length)return'';
  return`<h6 class="aprh">Your projects</h6>${L.map(p=>{const n=esc(aprNavn(p.w)),g=aprErMaya(p.w)?gnSaker():0,t=[aprPrikkT(S.get(p.w)),g?fl(g,'new issue'):''].filter(Boolean).join('. ');return`<button class="aprr" data-do="veiprosjekt" data-id="${esc(aiVId(p.w))}" data-nk="ai-${esc(p.w)}" ${p.w===paa?'aria-current="page"':''} ${t?`aria-label="${n}. ${t}"`:''}>${aprFlis(p.w)}<span class="el">${n}</span>${aprPrikk(S.get(p.w))}${gnPrikk(g)}</button>`}).join('')}`;
}
/* ---------- Projects ---------- */
const aprTimer=m=>m>=60?`${nf(Math.floor(m/60))} h`:m>=1?dur(m):'';
// Kortet sier hva som skjer (valgt av Mathias 2.1.2027, skisser/natt-100, ai-kort): det siste spørsmålet til deg, navnet på chatten som jobber, eller den siste endringen i Git. Er mappen ikke i Git, når du brukte den sist.
// Spørsmål, navn og endringer er skrevet av andre, og vises som ren tekst.
const aprKortVises=()=>page==='ai'&&aiFane==='aipro'&&!aiValgt&&!aiHer()&&!beT()&&!playing();
const aprTilT=s=>s.vent?s.vent>1?`${s.vent} chats wait for you`:'Waiting for you':s.jobb>1?`Working on ${s.jobb} things`:'Working now',aprSpm=r=>{const k=rsKort(r);return k.html?k.q:esc(rsRen(k.q))};
function aprSier(p,s){
  const x=s&&(s.vent?s.ventS:s.jobbS),g=x?null:PJSE.get(p.w)?.L[0],t=g?`${esc(g[2]||'No message')}, ${lav(nearT(g[1]))}`:x?(x.id?s.vent?aprSpm(x):aiTit(x):esc(x.t||''))||aprTilT(s):p.w===APRMAYA?miVent()?`${fl(miVent(),'idea')} for you`:'Ideas and issues':`Last used ${lav(nearT(p.e))}`;
  return`<span class="el"${t.length>24?` title="${t}"`:''}>${t}</span>`;
}
// Answer går rett til chatten, som på raden i Chats. Resten av kortet åpner prosjektet. Et team i skyen svares der, så der er Answer bare en del av kortet.
const aprSvar=x=>{const be=x.id&&beI(x.id);return`<span class="aprsv"${x.id?` data-do="${be?'beapne':rsVent(x)&&x.fast?'aivindu':'acapne'}" data-id="${be?be.t:x.id}"`:''}>Answer</span>`};
const aprKort=(p,s)=>`<button class="aprk" data-do="aipros" data-id="${esc(aiVId(p.w))}" data-apr="${esc(aiVId(p.w))}" style="--f:${APRPAL[aprNr(p.w)]}">${ic(aprIkon(p.w))}${s?.vent?aprSvar(s.ventS):`<em>${aprTimer(p.m||0)}</em>`}<b class="el">${esc(aprNavn(p.w))}</b><small>${aprPrikk(s).replace('></i>',()=>` role="img" aria-label="${aprTilT(s)}"></i>`)}${aprSier(p,s)}${aprErMaya(p.w)?gnPrikk(gnSaker(),'New issues'):''}</small></button>`;
// Alt som ikke er et prosjekt: mapper du bare har spurt om noe i, dem du har skjult, og lagre på GitHub uten mappe her. Lukket til du åpner det, og det huskes til MAYA lukkes.
let aprUt=false;
function aprAndre(S){
  const vist=new Set(aprListe(S).map(p=>p.w)),B=store.aibort||{},rad=(ikon,n,s,kn,v='')=>`<li ${v?`data-apr="${esc(v)}"`:''}>${ic(ikon)}<div>${v?`<button class="el" data-do="aipros" data-id="${esc(v)}">${esc(n)}</button>`:`<b class="el">${esc(n)}</b>`}<small class="el">${s}</small></div>${kn}</li>`,kn=(g,id,t)=>`<button class="bt liten" data-do="${g}" data-id="${esc(id)}">${t}</button>`,tid=p=>[fl(p.O.length,'chat'),aprTimer(p.m||0),lav(nearT(p.e))].filter(Boolean).join(', ');
  const A=aprAlle().filter(p=>!vist.has(p.w)&&!has(B,p.w)&&!ideUten(p.w)),L=[
    ...A.map(p=>{const v=aiVId(p.w);return rad(p.w?'folder':'terminal',aprNavn(p.w),tid(p),kn('aprskjul',v,'Hide')+(p.w?kn('aprlag',v,'Make it a project'):''),v)}),
    ...Object.entries(B).filter(([w])=>!vist.has(w)&&!(w===APRMAYA&&aprMayaW()!==APRMAYA)).sort((a,b)=>b[1]-a[1]).map(([w])=>rad('eye-off',aprNavn(w),'Hidden',kn('apbtilbake',aiVId(w),'Bring back'))),
    ...aprLagre().map(x=>`<li>${ic('git-branch')}<div><button class="el" data-do="aiprosak" data-id="${esc(x.r)}">${esc(x.w)}</button><small class="el">${esc(x.r)}, only on GitHub</small></div></li>`)];
  return L.length?`<section class="apro"><button class="aproh" data-do="aprut" aria-expanded="${aprUt}">Other folders<span>${L.length}</span>${ic('chevron-down')}</button><div class="aprf${aprUt?' ut':''}"><ul>${L.join('')}</ul></div></section>`:'';
}
// Mapper som er flyttet eller borte, også de små, så ingen timer mangler et sted å høre til. De er ikke på siden, men kan pekes på nytt under de tre prikkene.
// Uten et kort for MAYA er dette veien til skjemaet som kobler til den private listen.
const aprListen=()=>own&&!demo&&!aprMed()?[['sparkles','Ideas for MAYA',()=>{miVis=true;if(aiBorte(APRMAYA))aiTaBort(APRMAYA,false);aiValgt=APRMAYA;pjsF();DO.pjsfane('ideer')}]]:[];
const aprBorte=()=>aprAlle().filter(p=>ideUten(p.w)&&!aiBorte(p.w)&&!aprStatus().has(p.w)),aprProValg=()=>{const V=aprBorte().map(p=>['folder',aprNavn(p.w),()=>DO.aihusk(aiProOkt(p))]);return[...(V.length?[V.length>12?['folder-x','Moved folders',()=>{const r=$('aprmer')?.getBoundingClientRect();menySok(V,[],r?.x||0,r?.bottom+4||0,'folders')}]:['folder-x','Moved folders',null,{under:['Choose the folder for',...V]}]]:[]),...aprListen()]};
// Lagre du har lagt til selv, som ikke hører til en mappe her. Sakene deres har fortsatt sin egen side.
const aprProAv=r=>{const q=(r||'').toLowerCase();if(q===ATREP&&aprMed())return aprMayaW();const w=(SKR||[]).find(x=>x[1].toLowerCase()===q)?.[0];return w&&aprAlle().some(p=>p.w===aiS(w))?aiS(w):null},aprLagre=()=>skAlle().filter(x=>(skS().egne||[]).includes(x.r)&&aprProAv(x.r)===null);
function aprSide(){
  const v=aiValgt&&aprFinn(aiValgt);if(v)return aiProSide(v);
  pjsSist();setTimeout(pjsGitAlle);const S=aprStatus(),L=aprListe(S),q=aiSok.trim().toLowerCase(),V=q?L.filter(p=>aprNavn(p.w).toLowerCase().includes(q)||p.w.toLowerCase().includes(q)):L,sok=L.length>9||q;
  return`<section class="aprp">${sok?`<label class="sfl aprs">${ic('search')}<input class="in" id="aisok" value="${esc(aiSok)}" placeholder="Find a project" aria-label="Find a project" autocomplete="off"></label>`:''}${V.length?`<div class="aprg">${V.map(p=>aprKort(p,S.get(p.w))).join('')}</div>`:q?empty('No project has that name.'):tomSide('folder','No projects yet','A folder shows up here after three chats or half an hour with AI, or when you make a new project.')}</section>${q?'':aprAndre(S)}`;
}
// Mest tid denne uken. Står på Time.
function aprUke(){
  const mnd=(new Date().getDay()+6)%7,U=aiProsjekter(mnd,0,aiOkter(mnd,0)).filter(p=>p.m>=1&&!aiBorte(p.w)).sort((a,b)=>b.m-a.m),V=aiFlere.has('uke')?U:U.slice(0,8);
  return U.length?`<section>${hdr('Built this week','')}<ul class="aiuk" style="--r:${Math.ceil(V.length/2)}">${V.map(p=>`<li><button data-do="veiprosjekt" data-id="${esc(aiVId(p.w))}"><b>${aiNavn(p.w)}</b><span class="bar" style="--f:${aiFarge(p.w)}"><i style="width:${Math.max(1.5,p.m/U[0].m*100)}%"></i></span><span>${dur(p.m)}</span></button></li>`).join('')}</ul>${U.length>8?`<button class="bt" data-do="aiflere" data-id="uke">${aiFlere.has('uke')?'Show fewer':`Show all ${U.length}`}</button>`:''}</section>`:'';
}
/* ---------- Radene med samtaler ---------- */
// Hele raden åpner samtalen. En fast jobb som venter, svares i sitt eget vindu. o er økta i historikken, r er den levende fra loggen.
function aprRad(o,r,pro){
  if(o.be)return beRad(o.be,pro);if(o.avt)return avtDob(o.avt);const gr=avtGr(r);
  // En ny Codex-chat som ikke ble åpnet, sier hvorfor her også. Gikk det bra, står den som sin egen samtale.
  const nc=r&&ncO.get(r.id)?.st!=='apnet'?ncKort(r):'';
  if(pro&&r&&!gr&&(rsVent(r)||!r.fast&&rsAlle(r)))return rsRad(r);const k=r?aiKol(r):'',staar=rsStaar(r),sv=k==='tur'&&typeof r.sv==='string'&&r.sv&&!nevnerSkjult(r.sv)&&!r.tom?r.sv:'',sier=staar?rsStaarT(r):gr?avtGrT(r):r?aiStatT(r,k):aiNaa(o)?'Working now':`Last used ${lav0(aiNaarT(o.e))}`,vindu=k==='vent'&&r.fast;
  const inni=`${ayLogo(o.id)}<span><b${r?aiTitHel(r,60):''}>${pjsTit(o,r)}</b>${sv?`<span class="rssv">${esc(sv)}</span>`:''}<small>${staar?'<i class="rspr"></i>':k==='jobb'?aySpinn:''}<span>${staar?sier:sv?(pro?`${aiNavn(aiW2(o.id))}, `:'')+(t=>pro?lav0(t):t)(aiNaarT(r.svart||r.e)):pro?`${aiNavn(aiW2(o.id))}, ${lav0(sier)}`:gr?avtStor(sier):sier}</span></small></span>`,hale=`${staar?rsStaarK(r):''}${aiKnapp({id:o.id})}${gr?avtBytt(r):''}${nc}`;if(pro&&k==='jobb'&&!gr&&!nc&&flgKan(r))return flgRad(r,inni,hale);
  return`<li class="aprc${k==='vent'?' vent':''}" data-ay="${o.id}"><button data-do="${vindu?'aivindu':k==='lagt'?'aividere':'acapne'}" data-id="${o.id}">${inni}${k==='vent'?'<em>Answer</em>':k==='lagt'?'<em class="ro">Continue</em>':''}</button>${hale}</li>`;
}
const APRGR=[['vent','Needs you'],['jobb','Working'],['tur','Your turn']];
const aprGruppe=(k,n,L,pro,maks,id,X=[])=>{const V=k==='jobb'?avtPar(aiFlere.has(id)?L:L.slice(0,maks)):aiFlere.has(id)?L:L.slice(0,maks);return L.length+X.length?`<section class="aprgr apr-${k}"><h2>${n}<span>${L.length+X.length}</span></h2><ul>${X.map(avtEn).join('')}${V.map(([o,r])=>aprRad(o,r,pro)).join('')}</ul>${L.length>maks?`<button class="bt" data-do="aiflere" data-id="${id}">${aiFlere.has(id)?'Show fewer':`Show all ${L.length}`}</button>`:''}</section>`:''};
/* ---------- Now ---------- */
function aprNaa(K){
  const gammel=r=>!ayNylig(r),T=[...K.tur,...K.stopp.filter(r=>!gammel(r))].filter(r=>!avtPaaVei(r)).sort((a,b)=>b.e-a.e),ro=[...K.lagt,...K.selv,...K.lest,...K.stopp.filter(gammel)].sort((a,b)=>b.e-a.e),par=(L,k)=>bePar(L.map(r=>[r,r]),k),RO=par(ro,'ro'),D=rsRekke([...K.vent,...T]).map(r=>[r,r]),F=RS?D:D.filter(([r])=>rsAlle(r)||aiKol(r)==='vent'||avtGr(r)),DG=avtDeg(),VT=sxcListe()+avtHtml(null,DG),G=[['jobb','Working',par(K.jobb,'jobb')],['tur','Your turn',[...bePar([],'vent'),...F,...bePar([],'tur'),...D.filter(x=>!F.includes(x))]]].filter(g=>g[2].length||g[0]==='tur'&&DG.length),gml=ayVentT();
  return`${gml?`<p class="m aygml">${gml}</p>`:''}${G.length||VT?`<div class="apr3 n${G.length+(VT&&!(G[0]?.[0]==='jobb')?1:0)}">${VT?`<div class="avtkol">${G[0]?.[0]==='jobb'?aprGruppe(...G[0],true,8,'aprjobb'):''}${VT}</div>`:''}${(VT&&G[0]?.[0]==='jobb'?G.slice(1):G).map(([k,n,L])=>aprGruppe(k,n,L,true,8,'apr'+k,k==='tur'?DG:[])).join('')}</div>`:`<p class="ayin">${ic('check')}No chat needs you</p>`}${RO.length?`<div class="apro aprro"><button class="aproh" data-do="ayro" aria-expanded="${ayRoUt}">Nothing for you to do<span>${RO.length}</span>${ic('chevron-down')}</button>${ayRoUt?`<div class="aprgr"><ul>${(aiFlere.has('ro')?RO:RO.slice(0,9)).map(([o,r])=>aprRad(o,r,true)).join('')}</ul>${RO.length>9?`<button class="bt" data-do="aiflere" data-id="ro">${aiFlere.has('ro')?'Show fewer':`Show all ${RO.length}`}</button>`:''}</div>`:''}</div>`:''}`;
}
const aprMer=t=>`<button class="bt ikon" id="aprmer" data-do="aprmer" aria-haspopup="menu" aria-label="${t}" title="More">${ic('ellipsis')}</button>`;
function aprNaaValg(){
  const v=ayVis(),n=AINAA?ayFaste(AINAA.L).filter(g=>g.j?.paa!==false).length+atJobber().filter(j=>j[4]).length:0;
  return[['layout-grid','Change view',null,{under:AYVIS.map(([k,i,t])=>[i,t,()=>AYDO.ayvis(k),v===k?{valgt:true}:{}])}],['clock','Scheduled',()=>{ayPanel=false;AYDO.ayfast()},n?{h:String(n)}:{}],['cloud','Cloud chats',()=>DO.aisky()],['logo-codex','Open ChatGPT',()=>DO.aigpt()],['moon','Good night',()=>gntApne(),GNT?{h:'On'}:{}]];
}
/* ---------- Ett prosjekt ---------- */
function aprChats(v){
  ayLes();const R=new Map((AINAA?.L||[]).map(r=>[r.id,r])),G={vent:[],jobb:[],tur:[],for:[]};
  for(const p of beP)if(beW(p)===v.w)G[{ro:'for'}[beKol(p)]||beKol(p)].push([{be:p}]);
  for(const o of[...v.O].sort((a,b)=>b.e-a.e)){if(beI(o.id)||ovsEr(o.id))continue;const r=R.get(o.id),k=r?ayFast(r)?'':aiKol(r):aiNaa(o)?'jobb':'';G[k==='vent'||k==='jobb'?k:k==='tur'||k==='stopp'&&ayNylig(r)?'tur':'for'].push([o,r])}
  const F=aiFlere.has('aprfor')?G.for:G.for.slice(0,5);setTimeout(auNavn,0,[...G.jobb,...F].filter(x=>!x[1]&&!x[0].be).map(x=>x[0].id));
  const maya=aprErMaya(v.w),inn=APRGR.map(([k,n])=>aprGruppe(k,n,G[k],false,10,'aprp'+k,k==='tur'?avtDeg(v.w):[])+(k==='jobb'?sxcListe(v.w)+avtHtml(v.w,avtDeg(v.w))+sjsListe(v.w):'')).join('')+aprGruppe('for','Earlier',G.for,false,5,'aprfor');
  const sky=maya?atDel():'';
  return`${inn||!sky?`<div class="aprch">${aiMangler(v.O)}${inn||tomSide('message-circle','No chats yet','Start one, and it stays here.',pjsNy(v))}</div>`:''}${sky}${v.w&&v.w!==APRMAYA&&own&&!demo&&(inn||PJSE.get(v.w)?.L.length)?pjsEndringer(v):''}`;
}
const aprKnapper=()=>{const v=aprFinn(aiValgt);if(!v||!own||demo)return'';const h=v.O.length?aiProOkt(v):'';return(v.w?aprMer(`More for ${esc(aprNavn(v.w))}`):'')+LT.knapp(v)+(v.w===APRMAYA?'':!v.w?aiNyKnapp():ideUten(v.w)?`<button class="bt bk" data-do="aihusk" data-id="${h}">${ic('folder-open')}Choose the folder</button>`:`<button class="bt bk" data-do="ainy" data-id="${h}"${aiStiHint(v.w)}>${ic('plus')}New chat</button>`)};
// Menyen til et prosjekt: fra de tre prikkene på siden, og med høyreklikk på et kort eller en rad.
function aprValg(v){
  const p=aprFinn(v);if(!p||!own||demo)return null;const w=p.w,uten=ideUten(w),skjul=['eye-off',aprEr(p)||w===APRMAYA?'Hide project':'Hide',()=>aprSkjul(w)];if(w===APRMAYA||!w)return[...(w?[['pencil','Change name, icon and colour',()=>aprEndre(w)]]:[]),skjul];
  return[['folder-open',uten?'Choose the folder':'Open folder',()=>uten?DO.aihusk(aiProOkt(p)):DO.aiapne(aiProOkt(p)),{tip:aiProSti(w)}],...(!uten&&IDEFLYTTET.has(w)?[['folder','Choose another folder',()=>DO.aihusk(IDEFLYTTET.get(w))]]:[]),['pencil','Change name, icon and colour',()=>aprEndre(w)],...(aprEr(p)?[]:[['folder-plus','Make it a project',()=>aprLag(w)]]),...aiSamValg(w),null,skjul,...(uten||aiDeler(w).length?[]:[['trash-2','Delete folder',()=>apbSlett(p),{fare:true}]])];
}
function aprSkjul(w){if(venterPåFil())return;aiTaBort(w);if(aiValgt===aiVId(w))aiValgt='';undone=()=>aiTaBort(w,false);draw();say(`${aprNavn(w)} is hidden. ${w===APRMAYA?'Your ideas are':'The folder and your hours are'} still there.`,true)}
function aprLag(w){if(venterPåFil())return;aprSett(w,{p:1});undone=()=>aprSett(w,{p:undefined});draw();say(`${aprNavn(w)} is a project now.`,true)}
function aprEndre(w){
  if(venterPåFil())return;const D=$('dlg'),f=aprNr(w),i=aprIkon(w),std=w===APRMAYA||w===aprMappe?'MAYA':w;
  D.innerHTML=`<form class="f aprd" id="aprd" data-w="${esc(w)}"><h2>Change ${esc(aprNavn(w))}</h2><label>Name<input class="in" id="aprn" maxlength="60" value="${esc(aprS(w).n||'')}" placeholder="${esc(std)}" autocomplete="off"></label>
   <fieldset><legend>Icon</legend><div class="aprv">${Object.entries(APRIKON).map(([k,t])=>`<label title="${t}"><input type="radio" name="apri" value="${k}" aria-label="${t}" ${k===i?'checked':''}><span>${ic(k)}</span></label>`).join('')}</div></fieldset>
   <fieldset><legend>Colour</legend><div class="aprv aprvf">${APRPAL.map((c,n)=>`<label title="${APRFARGE[n]}"><input type="radio" name="aprf" value="${n}" aria-label="${APRFARGE[n]}" ${n===f?'checked':''}><span style="--f:${c}">${ic('check')}</span></label>`).join('')}</div></fieldset>
   <div class="end"><button type="button" class="bt" data-do="close">Cancel</button><button class="bt bk">Save</button></div></form>`;if(!D.open)D.showModal();$('aprn').focus();
}
document.addEventListener('submit',e=>{if(e.target.id!=='aprd')return;e.preventDefault();const w=e.target.dataset.w,n=$('aprn').value.trim(),v=k=>e.target.querySelector(`[name=${k}]:checked`)?.value,i=v('apri'),f=+v('aprf'),S=aprS(w),ut={n:n&&n!==w&&n!==$('aprn').placeholder?n:undefined};if(i!==aprIkon(w)||S.i)ut.i=i;if(f!==aprNr(w)||S.f!==undefined)ut.f=f;$('dlg').close();aprSett(w,ut);draw()});
/* ---------- Gamle veier til Ideas og Issues ---------- */
// Ideas og Issues var egne sider. Lenker, varsler, søket og «start der du sluttet» dit åpner nå fanen i riktig prosjekt. Finnes det ikke noe prosjekt for sakene, vises de på sin gamle side.
function aprInn(k){
  let w=null;if(k==='aiide'){const M=aprMed()?aprMayaW():null,L=aprListe().filter(p=>p.w!==APRMAYA);w=M&&miVent()?M:L.find(p=>IDEANT.get(p.w)>0)?.w||M||L[0]?.w||null}
  else if(k==='aisak'){const r=skS().r;w=r?aprProAv(r):aprMed()?aprMayaW():aprProAv(skAlle()[0]?.r)}
  aiValgt='';aiFane=k==='aiide'?'aipro':k;if(w){aiFane='aipro';aiValgt=aiVId(w);pjsF();pjsFane=k==='aiide'?'ideer':'saker';if(k==='aiide'&&w===aprMayaW()&&miVent())miVis=true}
}
const APRDO={aprut:()=>{aprUt=!aprUt;const b=document.querySelector('.apro>[data-do=aprut]');b?.setAttribute('aria-expanded',aprUt);b?.nextElementSibling.classList.toggle('ut',aprUt);if(aprUt)setTimeout(()=>b?.parentElement.scrollIntoView({block:'nearest',behavior:glRolig()?'auto':'smooth'}),260)},
  aprskjul:v=>aprSkjul(v==='?'?'':v),aprlag:aprLag,
  aprmer:()=>{const r=$('aprmer').getBoundingClientRect(),V=aiFane!=='aipro'?aprNaaValg():aiValgt?aprValg(aiValgt):aprProValg();if(!V)return;meny(V,r.right-250,r.bottom+6);const m=$('smeny');m.style.left=Math.max(8,r.right-m.offsetWidth)+'px'}};
document.addEventListener('contextmenu',e=>{const k=e.target.closest?.('[data-apr],.aprr'),V=k&&aprValg(k.dataset.apr||k.dataset.id);if(!V)return;e.preventDefault();e.stopImmediatePropagation();const r=k.getBoundingClientRect();meny(V,e.clientX||r.x,e.clientY||r.bottom)},true);
