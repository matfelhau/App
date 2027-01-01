/* Music: alt du har hørt på, uke for uke, måned for måned og år for år. Regnes av avspillingene i lytt.js. Settes inn foran start.js av build.py. */
// Fanene huskes i historikken som på Games. Artistsiden (artist.js) ligger på #musikk/<artisten>.
// «Songs played» er avspillinger på minst 30 sekunder. Kortere er med i tiden, ikke i antallet.
const MUFANER={muover:'Overview',muart:'Artists',musang:'Songs',musjang:'Genres',muhist:'History',mulister:'Playlists'},MSFULL=30,MSPER={uke:'Week',mnd:'Month',aar:'Year',alt:'All'},MSVIS=50;
let muFane='muover',msPer='mnd',msBak=0,msAntall=1,msDag='';
const msFarge=['light-dark(#257de0,#338ced)','light-dark(#f47230,#e76624)','light-dark(#00b894,#00a888)','light-dark(#f2a600,#d28e05)','light-dark(#ee7fac,#e24d8b)','light-dark(#008a17,#0aac23)','light-dark(#6a4ce2,#9887ef)','light-dark(#ec4647,#eb6263)'],MSREST='light-dark(#a3a3ab,#6d6d77)',MSUTEN='light-dark(#dcdde2,#3c3d45)',SJUTEN='No genre yet';
const msTall=s=>{let h=7;for(const c of s)h=(h*31+c.codePointAt(0))>>>0;return h},artFarge=k=>msFarge[msTall(k)%msFarge.length],artAdr=a=>'#musikk/'+encodeURIComponent(lyHel(a));
/* ---------- Tallene ---------- */
// Alle avspillingene, eldst først, med dagen og nøkkelen til artisten. Huskes til en ny sang eller en ny dag kommer til.
let msHusk=[null,'',null];
function msAlle(){
  const D=store.days,S=store.lytt||[],t=Date.now(),nå=key(t),L=D[nå]?.ly,id=[Object.keys(D).length,nå,S.length,L?.length,L?.at(-1),store.lyttav,lyNr].join('|');
  // Regn på nytt hvis klokken gikk bakover eller har tatt igjen neste avspilling.
  if(msHusk[0]===D&&msHusk[3]===store.lytt&&msHusk[1]===id&&msHusk[4]<=t&&t<msHusk[5])return msHusk[2];
  const P=[],AR=[];let neste=Infinity;
  for(const k of Object.keys(D).sort())if(k<=nå&&D[k].ly)for(const x of lyDag(k,Infinity)){
    if(x.s*1000>t){neste=Math.min(neste,x.s*1000);continue}
    const s=S[x.i];if(s[0])P.push({...x,k,t:s[0],a:s[1],ar:AR[x.i]??=sjNokkel(s[1]),al:S[x.opprinnelig]?.[3]||s[3]})
  }
  msHusk=[D,id,P,store.lytt,t,neste];return P;
}
// Første og siste dag i en periode, bak perioder tilbake. Navnet står på knappen.
function msPeriode(per=msPer,bak=msBak){
  const nå=key(Date.now()),P=msAlle(),f=P[0]?.k||nå,år=nå.slice(0,4);
  if(per==='uke'){const a=pluss(mandag(Date.now()),-7*bak);return{a,b:pluss(a,6),n:bak?bak===1?'Last week':pspenn(a,pluss(a,6)):'This week',f}}
  if(per==='mnd'){const m=mndFlytt(nå.slice(0,7),-bak);return{a:m+'-01',b:pluss(mndFlytt(m,1)+'-01',-1),n:fmt(from(m+'-01'),{month:'long',...(m.startsWith(år)?{}:{year:'numeric'})}),f}}
  if(per==='aar'){const y=String(år-bak);return{a:y+'-01-01',b:y+'-12-31',n:y,f}}
  return{a:f,b:nå,n:'All time',f};
}
const msInni=(p,P=msAlle())=>P.filter(x=>x.k>=p.a&&x.k<=p.b);
// Perioden før, like mange dager inn i den som nå. Finnes bare når hele den perioden er sporet.
function msForrige(p,per=msPer,bak=msBak){
  if(per==='alt')return null;const q=msPeriode(per,bak+1);if(q.f>q.a)return null;const nå=key(Date.now());if(per!=='uke'&&p.b>nå&&!mNok(until(nå)-until(p.a)+1))return null;return p.b<=nå?q:{...q,hel:q.b,b:[q.b,pluss(q.a,until(nå)-until(p.a))].sort()[0]};
}
function msSum(P){
  const A=new Map,S=new Map;let m=0,n=0;
  for(const x of P){m+=x.m;const f=x.m>=MSFULL;if(f)n++;if(x.ar){const r=A.get(x.ar)||{k:x.ar,n:x.a,m:0,c:0,S:new Set};r.m+=x.m;if(f){r.c++;r.S.add(x.i)}A.set(x.ar,r)}const s=S.get(x.i)||{i:x.i,t:x.t,a:x.a,al:x.al,m:0,c:0};s.m+=x.m;if(f)s.c++;S.set(x.i,s)}
  return{m,n,A:[...A.values()].sort((a,b)=>b.m-a.m),S:[...S.values()].filter(s=>s.c).sort((a,b)=>b.c-a.c||b.m-a.m)};
}
/* ---------- Sjangrene ---------- */
const sjFor=ar=>{const x=has(store.sjanger||{},ar)&&store.sjanger[ar];return x&&x[1]||[]},sjNavn=g=>g?g[0].toUpperCase()+g.slice(1):'';
// Fargen følger sjangeren, ikke plassen i perioden. De åtte du har hørt mest på i alt, har hver sin.
function sjFarger(){const T=new Map;for(const x of msAlle()){const g=sjFor(x.ar)[0];if(g)T.set(g,(T.get(g)||0)+x.m)}const L=rank(T);return g=>{const i=L.findIndex(x=>x[0]===g);return i>=0&&i<msFarge.length?msFarge[i]:MSREST}}
// Andelen er av alt du hørte på i perioden, også det MAYA ikke kjenner sjangeren til. Det står som en egen rad, så alt blir til sammen 100 %.
// Tiden uten sjanger vises når den er minst et minutt eller synes i prosentene, så stolpen aldri er full uten den.
const sjVisU=G=>G.ukjent>=60||G.ukjent>0&&G.ukjent/G.alt>=.005;
function sjSum(P){const T=new Map;let kjent=0,ukjent=0;for(const x of P){const g=sjFor(x.ar)[0];if(!g){ukjent+=x.m;continue}kjent+=x.m;const r=T.get(g)||{g,m:0,A:new Map};r.m+=x.m;r.A.set(x.ar,(r.A.get(x.ar)||0)+x.m);T.set(g,r)}return{kjent,ukjent,alt:kjent+ukjent,L:[...T.values()].sort((a,b)=>b.m-a.m)}}
/* ---------- Hva du gjorde imens ---------- */
// Artist og Music gjenbruker avspillingene fra msAlle. Rettelser lagres, men siste økt og dagens logg kan endres før lagring.
let msFordelt=null;
function msGrunnlag(H){
  const S=store.sess,s=S.at(-1),dag=key(Date.now()),d=store.days[dag],logg=JSON.stringify([d?.akt,d?.ly?.length,d?.ly?.at(-1),store.lytt?.length]);
  if(H&&H.lagring===saving&&H.dager===store.days&&H.S===S&&H.ant===S.length&&H.dag===dag&&H.logg===logg&&
    (!s||s===H.s&&s.e===H.e&&s.m===H.m&&s.n===H.n&&(s.b||[]).length===H.b.length&&!(s.b||[]).some(([a,b],i)=>a!==H.b[i][0]||b!==H.b[i][1])))return H;
  return{lagring:saving,dager:store.days,S,ant:S.length,dag,logg,s,e:s?.e,m:s?.m,n:s?.n,b:(s?.b||[]).map(p=>p.slice())};
}
// Bare her fordeles hvert sekund på én aktivitet. Spill går foran kode.
function msImens(P){
  const H=msGrunnlag(msFordelt);
  if(H.P?.length===P.length&&P.every((x,i)=>x===H.P[i]))return H.svar;
  const G=new Map,D=new Map,X=maAktive(store.sess);let kode=0,annet=0;
  for(const x of P){if(!D.has(x.k))D.set(x.k,[]);D.get(x.k).push(x)}
  for(const[k,M]of D){
    const U=maBiter([...maKoding(k,M).values()].flatMap(o=>o.T));
    for(const x of M){
      const m=maKutt(x,X,(a,b,n)=>G.set(n,(G.get(n)||0)+(b-a))),c=maLedig(x,U,X);
      kode+=c;annet+=Math.max(0,x.m-m-c);
    }
  }
  const svar={G,spill:add([...G.values()]),kode,annet};
  H.P=P.slice();H.svar=svar;msFordelt=H;return svar;
}
/* ---------- Byggeklosser ---------- */
const msPst=(m,s)=>{const p=s>0?m/s*100:0;return p>0&&p<1?'<1%':Math.round(p)+'%'},msTid=s=>dur(s/60),artNavn=a=>esc(a||'Unknown artist');
// Uten omslag: en liten lydbølge i artistens farge, alltid den samme for samme artist.
const msBolge=(k,c='')=>{let t=msTall(k||'?');return`<span class="mqb ${c}" style="--f:${artFarge(k||'?')}" aria-hidden="true">${Array.from({length:7},(_,i)=>{t=(t*1103515245+12345)>>>0;return`<i style="height:${Math.round((30+(t>>>16)%60)*(1-Math.abs(i-3)*.09))}%"></i>`}).join('')}</span>`};
const artLenke=(a,t=esc(a))=>a?`<a class="el" href="${artAdr(a)}">${t}</a>`:`<span class="el">${artNavn(a)}</span>`;
function msListe(R){return`<ol class="mql">${R.join('')}</ol>`}
// Plassen mot perioden før. New bare når artisten aldri er hørt før.
function artFlytt(F){
  const M=F&&new Map(F.A.map((x,i)=>[x.k,i])),sett=F&&new Set(msAlle().filter(x=>x.k<F.a).map(x=>x.ar));return(k,i)=>{if(!F)return'';const j=M.get(k);if(j===undefined)return sett.has(k)?'<span class="m">Back</span>':'<span class="mqn">New</span>';return j===i?'<span class="m">Same</span>':j>i?`<span class="mqn">Up ${j-i}</span>`:`<span class="m">Down ${i-j}</span>`};
}
const artRad=(x,i,til='',nr=true)=>`<li>${nr?`<em>${i+1}</em>`:''}${artBolge(x.k)}<div>${artLenke(x.n,`<b>${esc(x.n)}</b>`)}</div><span>${msTid(x.m)}</span>${til===null?'':`<span class="mqf">${til}</span>`}</li>`;
const sangRad=(s,i,hoyre=fl(s.c,'time'),nr=true)=>`<li>${nr?lstNr(s,i+1)+omsl(s.a,s.al||s.t):lstBi(s)}<div>${sangL(s)}<small>${artLenke(s.a)}</small></div><span class="mqgn">${hoyre}</span></li>`;
const msMer=(n,av,steg=MSVIS)=>n<av?`<button class="bt mqm" data-do="msflere">Show ${Math.min(steg,av-n)} more</button>`:'';
/* ---------- Grafen ---------- */
// Punktene i en periode: timer per dag i uker og måneder, og per måned i år og alt.
function msPunkter(p,per=msPer){
  const nå=key(Date.now()),b=p.b<nå?p.b:nå;if(per==='aar'||per==='alt'&&until(b)-until(p.a)>62){const L=[];for(let m=p.a.slice(0,7);m<=b.slice(0,7);m=mndFlytt(m,1))L.push({k:m,l:fmt(from(m+'-01'),{month:'short'}),full:fmt(from(m+'-01'),{month:'long',year:'numeric'})});return L}
  const L=[];for(let k=p.a;k<=b;k=pluss(k,1))L.push({k,l:per==='uke'?fmt(from(k),{weekday:'short'}):fmt(from(k),SH),full:k===nå?'Today':fmt(from(k),{weekday:'long',day:'numeric',month:'long'}).replace(',','')});return L;
}
const msFordel=(L,P)=>{const T=new Map;for(const x of P){const k=L[0]?.k.length===7?x.k.slice(0,7):x.k;T.set(k,(T.get(k)||0)+x.m/60)}return k=>T.get(k)||0};
function msGraf(p,P,F){
  const L=msPunkter(p),t=msFordel(L,P),mnd=L[0].k.length===7;if(L.length<2)return'';const S=[{n:p.n,f:'var(--acc)',D:L.map(x=>x.k<(mnd?p.f.slice(0,7):p.f)?null:t(x.k))}];
  // Perioden før vises dag for dag ved siden av, stiplet. I et år er det måned mot måned.
  if(F){const Q=msPunkter({a:F.a,b:F.hel||F.b}),q=msFordel(Q,msInni({a:F.a,b:F.hel||F.b}));S.push({n:F.n,f:'var(--mut)',stipl:true,D:L.map((_,i)=>Q[i]?q(Q[i].k):null)})}
  return`<section class="mqg">${hdr(mnd?'Hours a month':'Hours a day','',F?`<div class="mqt"><span><i style="--f:var(--acc)"></i>${esc(p.n)}</span><span><i class="pr2"></i>${esc(F.n)}</span></div>`:'')}${linjer(S,L,{flate:true,tekst:true,naa:mnd&&!F&&L.at(-1).k===key(Date.now()).slice(0,7),ord:'Listened',tom:'Not counted yet'})}</section>`;
}
/* ---------- Når på dagen, og hva du gjorde imens ---------- */
function msNaar(P){
  const H=Array(24).fill(0);for(const x of P)for(let t=x.s,e=x.s+x.m;t<e;){const d=new Date(t*1e3),n=Math.min(e,new Date(t*1e3).setMinutes(60,0,0)/1e3);H[d.getHours()]+=n-t;t=n}
  const M=Math.max(1,...H),h=H.indexOf(M),I=msImens(P),s=I.spill+I.kode+I.annet,rad=(i,n,m)=>m>=60?`<li>${ic(i)}<div>${n}</div><span>${msTid(m)}</span><span class="mqf m">${msPst(m,s)}</span></li>`:'';
  return`<section>${hdr('When you listen',M>1?`Most between ${p2(h)}:00 and ${p2((h+1)%24)}:00`:'')}<div class="mqh" role="img" aria-label="Hours of the day">${H.map((m,i)=>`<u data-tip="${p2(i)}:00 to ${p2((i+1)%24)}:00\nListened\t${msTid(m)}"><i class="${i===h?'na':''}" style="height:${(m/M*100).toFixed(1)}%"></i>${i%6?'':`<s>${p2(i)}</s>`}</u>`).join('')}</div>${msListe([rad('gamepad-2','While gaming',I.spill),rad('terminal','While coding',I.kode),rad('monitor','Everything else',I.annet)])}</section>`;
}
const sjVenter=P=>`${hdr('Genres','')}<p class="m">${lyPaa()&&P.length?'Your genres show up here soon.':'No genres in this period.'}</p>`;
function msSjanger(P){
  const G=sjSum(P),f=sjFarger();if(G.kjent<60)return`<section>${sjVenter(P)}</section>`;const V=G.L.slice(0,6),rest=add(G.L.slice(6).map(x=>x.m)),R=[...V.map(x=>[sjNavn(x.g),x.m,f(x.g)]),...(rest?[['Other genres',rest,MSREST]]:[]),...(sjVisU(G)?[[SJUTEN,G.ukjent,MSUTEN]]:[])];
  return`<section>${hdr('Genres','')}<div class="mqs" role="img" aria-label="${esc(R.map(r=>`${r[0]} ${msPst(r[1],G.alt)}`).join(', '))}">${R.map(r=>`<i style="flex:${Math.max(1,Math.round(r[1]))};--f:${r[2]}" data-tip="${esc(`${r[0]}\t${msTid(r[1])}`)}"></i>`).join('')}</div>${msListe(R.map((r,i)=>`<li><i class="mqp" style="--f:${r[2]}"></i><div>${i<V.length?sjKnapp(V[i].g):esc(r[0])}</div><span>${msTid(r[1])}</span><span class="mqf m">${msPst(r[1],G.alt)}</span></li>`))}</section>`;
}
/* ---------- Fanene ---------- */
function msOversikt(p,P,F){
  const T=msSum(P),Q=F&&{...msSum(msInni(F)),...{a:F.a}},G=sjSum(P),nå=key(Date.now()),dager=Math.max(1,until(p.b<nå?p.b:nå)-until(p.a>p.f?p.a:p.f)+1),før=new Set(msAlle().filter(x=>x.k<p.a).map(x=>x.ar)),nye=T.A.filter(x=>!før.has(x.k)).length,fl_=artFlytt(Q);
  const topp=G.L[0]&&G.kjent>=60,mest=T.S[0];
  return kpi([['clock','bl','Listened',msTid(T.m),Q?delta(T.m,Q.m):'',`${msTid(T.m/dager)} a day`],['music','li','Songs played',nf(T.n),Q?delta(T.n,Q.n):'',fl(T.S.length,'different song')],['mic-vocal','or','Artists',nf(T.A.length),'',før.size?`${nye?nf(nye):'None'} new ${msPer==='uke'?msBak?'that week':'this week':'in '+esc(p.n)}`:T.A[0]?`Most: ${esc(T.A[0].n)}`:'None yet'],
    topp?['sparkles','gr','Top genre',`<span class="${G.L[0].g.length>12?'mqlg':''}" title="${esc(sjNavn(G.L[0].g))}">${esc(sjNavn(G.L[0].g))}</span>`,'',`${msPst(G.L[0].m,G.alt)} of your listening`]:['repeat','gr','Most played',mest?fl(mest.c,'time'):'–','',mest?esc(mest.t):'No songs yet']])+msGraf(p,P,F)+
    `<div class="r lik"><section>${hdr('Top artists','',T.A.length>5?'<button class="bt" data-do="msfane" data-id="muart">See all</button>':'')}${msListe(T.A.slice(0,5).map((x,i)=>artRad(x,i,Q?fl_(x.k,i):null)))}</section><section>${hdr('Top songs','',T.S.length>5?'<button class="bt" data-do="msfane" data-id="musang">See all</button>':'')}${msListe(T.S.slice(0,5).map((s,i)=>sangRad(s,i)))}</section></div>`+
    `<div class="r lik">${msSjanger(P)}${msNaar(P)}</div>`;
}
const msIPer=p=>msPer==='alt'?`since ${fmt(from(p.f),{day:'numeric',month:'long',year:'numeric'})}`:msPer==='uke'?/week/.test(p.n)?p.n.toLowerCase():esc(p.n):'in '+esc(p.n);
function msSanger(p,P){
  const T=msSum(P),V=T.S.slice(0,MSVIS*msAntall);const naa=s=>MUS?.s==='spiller'&&sangNaa(s.a,s.t);sangListe=sangMusNk();return spMed(`<section>${hdr(fl(T.S.length,'song'),'')}${msListe(V.map((s,i)=>`<li class="bred${naa(s)?' lsnaa':''}${spSang===spId(s)?' valgt':''}" data-sipd="${esc(spId(s))}">${lstNr(s,naa(s)?'<span class="snnaa" role="img" aria-label="Playing now"><i></i><i></i><i></i></span>':i+1)}${spBilde(s)}<div>${sangL(s)}<small>${artLenke(s.a)}</small></div><span class="m el mqal">${albL(s.a,s.al)}</span><span>${fl(s.c,'time')}</span><span class="m">${msTid(s.m)}</span></li>`))}${msMer(V.length,T.S.length)}</section>`,V);
}
// Andelen hver sjanger har av hver måned, som bånd som følger hverandre.
function sjBaand(p,P,G,f){
  const L=msPunkter(p,'aar').filter(x=>x.k>=p.f.slice(0,7));if(L.length<3)return'';const N=G.L.slice(0,7).map(x=>x.g),M=Map.groupBy(P,x=>x.k.slice(0,7)),D=L.map(l=>{const S=sjSum(M.get(l.k)||[]);return S.kjent?[...N.map(g=>(S.L.find(x=>x.g===g)?.m||0)/S.alt),add(S.L.filter(x=>!N.includes(x.g)).map(x=>x.m))/S.alt,sjVisU(S)?S.ukjent/S.alt:0]:null}),I=D.map((d,i)=>d?i:-1).filter(i=>i>=0);if(I.length<3)return'';
  const x=i=>i/(L.length-1)*100,navn=[...N,'',null],bn=g=>g?sjNavn(g):g===''?'Other genres':SJUTEN;let under=I.map(()=>0);const B=navn.map((g,j)=>{const over=I.map((i,n)=>under[n]+D[i][j]),pkt=A=>A.map((v,n)=>[x(I[n]),100-v*100]),ned=curve(pkt(under).reverse()),h=over.some((v,n)=>v>under[n]+1e-6)?`<path style="fill:${g?f(g):g===''?MSREST:MSUTEN}" d="${curve(pkt(over))}L${ned.slice(1)}Z"/>`:'';under=over;return h}).join('');
  return`<section>${hdr('How your taste moved','')}<div class="mqv"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${B}</svg>${L.map((l,i)=>`<u style="left:${x(i)}%;width:${100/L.length}%" tabindex="0" role="img" data-tip="${esc([l.full,...(D[i]?navn.map((g,j)=>[g,D[i][j]]).filter(q=>q[1]>0).sort((a,b)=>b[1]-a[1]).map(q=>`${bn(q[0])}\t${Math.round(q[1]*100)}%`):['No music'])].join('\n'))}"><s>${l.l}</s></u>`).join('')}</div></section>`;
}
function msSjangrer(p,P){
  const G=sjSum(P),f=sjFarger();if(G.kjent<60)return`<section>${sjVenter(P)}</section>`;const flere=until(p.b)-until(p.a)>62,navn=new Map(P.map(x=>[x.ar,x.a]));
  const A=new Map,SM=new Map;if(flere)for(const x of P){const s=sjFor(x.ar)[0],m=x.k.slice(0,7);A.set(m,(A.get(m)||0)+x.m);if(!s)continue;const M=SM.get(s)||new Map;M.set(m,(M.get(m)||0)+x.m);SM.set(s,M)}
  const best=g=>{const[m,v]=[...SM.get(g)].map(([m,v])=>[m,v/A.get(m)]).sort((a,b)=>b[1]-a[1])[0];return`Biggest in ${fmt(from(m+'-01'),{month:'long'})}, ${Math.round(v*100)}%`};
  return(flere?sjBaand(p,P,G,f):'')+`<section>${hdr('All genres','')}${msListe(G.L.map(x=>`<li class="sj"><i class="mqp" style="--f:${f(x.g)}"></i><div>${sjKnapp(x.g)}</div><span class="sja">${rank(x.A).slice(0,2).map(([k])=>`<a href="${artAdr(navn.get(k))}">${artBolge(k)}<span class="el">${esc(navn.get(k))}</span></a>`).join('')}</span><span class="m sjb">${flere?best(x.g):fl(x.A.size,'artist')}</span><span>${msTid(x.m)}</span><span class="mqf m">${msPst(x.m,G.alt)}</span></li>`).concat(sjVisU(G)?`<li class="sj"><i class="mqp" style="--f:${MSUTEN}"></i><div class="m">${SJUTEN}</div><span class="sja"></span><span class="m sjb"></span><span>${msTid(G.ukjent)}</span><span class="mqf m">${msPst(G.ukjent,G.alt)}</span></li>`:[]))}</section>`;
}
/* ---------- Den første uka ---------- */
function msForste(P,f){
  const T=msSum(P),n=-until(f)+1,S=msFordel([{k:f}],P),D=Array.from({length:7},(_,i)=>{const k=pluss(f,i);return{k,m:S(k),nå:!until(k),ute:until(k)>0}}),M=Math.max(1,...D.map(d=>d.m)),mest=T.S[0],mm=mndFlytt(f.slice(0,7),f.endsWith('-01')?1:2)+'-01',helt=until(mm)-until(f);
  const neste=(t,u,p)=>`<div><b>${t}</b><span class="m">${u}</span>${bar(p)}</div>`;
  return kpi([['clock','bl','Listened',msTid(T.m),'',n===1?'On your first day':`In your first ${n} days`],['music','li','Songs played',nf(T.n),'',fl(T.S.length,'different song')],['mic-vocal','or','Artists',nf(T.A.length),'',T.A[0]?`Most: ${esc(T.A[0].n)}`:'None yet'],['repeat','gr','Most played',mest?fl(mest.c,'time'):'–','',mest?esc(mest.t):'No songs yet']])+
  `<section>${hdr('Your first week','')}<div class="mq7">${D.map(d=>`<div class="${d.ute?'ute':''}"><b>${d.ute?'':d.m>=1?dur(d.m):'None'}</b><i style="height:${d.ute?16:Math.max(1,d.m/M*100)}%"></i><span class="m">${d.nå?'Today':fmt(from(d.k),{weekday:'short'})+' '+from(d.k).getDate()}</span></div>`).join('')}</div></section>
  <div class="r lik"><section>${hdr('Artists so far','')}${msListe(T.A.slice(0,5).map((x,i)=>artRad(x,i,null,false)))}</section><section>${hdr('Last played','')}${msListe([...P].reverse().slice(0,5).map(x=>sangRad(x,0,`${x.k===key(Date.now())?'':fmt(from(x.k),{weekday:'short'})+' '}${klok(x.s*1e3)}`,false)))}</section></div>
  <section>${hdr('What comes next','')}<div class="mqk">${neste('Top artists and songs',`After a week. ${n} of 7 days`,n/7*100)}${neste('Compared with last month',`From ${fmt(from(mm),{day:'numeric',month:'long'})}`,n/Math.max(1,helt)*100)}</div></section>`;
}
/* ---------- Siden ---------- */
const msFaner=N=>`<nav class="fnr pcfn mqn2" aria-label="Pages in Music">${N.map(k=>`<button data-do="msfane" data-id="${k}" aria-pressed="${muFane===k}">${MUFANER[k]}</button>`).join('')}</nav>`;
const msValg=()=>`<button class="bt" data-do="msinnst">${ic('settings')}Settings</button>`;
// Undersidene som har noe å vise. Uten avspillinger er det bare listene.
// Menyen spør om sidene flere ganger per tegning, så artistene i en liste over avspillinger samles én gang.
const msArH=new WeakMap,msArNokler=P=>{let A=msArH.get(P);if(!A)msArH.set(P,A=[...new Set(P.map(x=>x.ar))]);return A};
const msSider=(P=msAlle())=>P.length?Object.keys(MUFANER).filter(k=>k!=='musjang'||msArNokler(P).some(a=>sjFor(a).length)):store.lister?.length?['mulister']:[];
// Er perioden tom, sier siden når du sist hørte på noe. Ser du bakover, går knappen tilbake til nå.
const msTom=(p,P)=>tomSide('music',`No music ${msIPer(p)}`,`You last listened ${muSist(P.at(-1).k)}.`,msBak?`<button class="bt bk" data-do="msper" data-id="${msPer}">Go to this ${MSPER[msPer].toLowerCase()}</button>`:'');
function musikkside(){
  const q=muAdr(),l=lstHer();if(l)return listeside(l);if(q.a)return q.hva==='album'?albumside(q.a,q.n):q.hva==='song'?sangside(q.a,q.n):artistside(q.a);const P=msAlle(),nå=key(Date.now()),idag=P.filter(x=>x.k===nå),f=P[0]?.k;
  const under=idag.length?`${msTid(add(idag.map(x=>x.m)))} today, ${fl(idag.filter(x=>x.m>=MSFULL).length,'song')}`:'No music today yet';
  if(!f&&!store.lister?.length)return['Music','What you listen to on this PC',msValg(),`<section>${lyPaa()?tomSide('music','No music yet','Play a song in Spotify, Apple Music, TIDAL or YouTube Music, and it shows up here. Everything stays on this PC.'):tomSide('music','Music is turned off','MAYA doesn’t remember what you listen to.','<button class="bt bk" data-do="lypaa">Turn on</button>')}</section>`];
  abPeriode();const første=!!f&&-until(f)<7,av=lyPaa()?'':'<section class="mqa"><span>MAYA isn’t counting your music right now.</span><button class="bt" data-do="lypaa">Turn on</button></section>',N=msSider(P);if(f&&!N.includes(muFane))muFane='muover';if(!f)muFane='mulister';if(muFane==='mulister')return['Music',under,msValg(),av+msFaner(N)+lstFane()];
  if(første){const p={...msPeriode('alt',0)},per=msPer;msPer='alt';try{return['Music',under,muFane==='muhist'?hiValg():msValg(),av+msFaner(N)+(muFane==='muart'?msArtister(p,P,null):muFane==='musang'?msSanger(p,P):muFane==='musjang'?msSjangrer(p,P):muFane==='muhist'?msHistorie():msForste(P,f))]}finally{msPer=per}}
  const p=msPeriode(),I=msInni(p,P),F=msForrige(p),eldre=msPer!=='alt'&&p.a>f,velg=`<span class="mqper"><div class="ss" role="group" aria-label="Period">${Object.entries(MSPER).map(([k,t])=>`<button data-do="msper" data-id="${k}" aria-pressed="${msPer===k}">${t}</button>`).join('')}</div>${msPer==='alt'?'':`<button class="bt" data-do="msvelg" id="msvelg" aria-haspopup="menu">${esc(p.n)}${ic('chevron-down')}</button><button class="bt ikon" data-do="msbla" data-id="1" aria-label="Earlier" title="Earlier" ${eldre?'':'disabled'}>${ic('chevron-left')}</button><button class="bt ikon" data-do="msbla" data-id="-1" aria-label="Later" title="Later" ${msBak?'':'disabled'}>${ic('chevron-right')}</button>`}</span>`;
  const inn=muFane==='muhist'?msHistorie():!I.length?`<section>${msTom(p,P)}</section>`:muFane==='muart'?msArtister(p,I,F):muFane==='musang'?msSanger(p,I):muFane==='musjang'?msSjangrer(p,I):msOversikt(p,I,F);
  return['Music',under,muFane==='muhist'?hiValg():velg,av+msFaner(N)+inn];
}
const MSDO={msfane:k=>{muFane=k;msAntall=1;abVis=ABMER;if(page==='musikk'&&!msArtist()&&!lstHer())draw();else location.hash='musikk'},msper:k=>{msPer=k;msBak=0;msAntall=1;draw()},msbla:d=>{msBak=Math.max(0,msBak+ +d);msAntall=1;draw()},msflere:()=>{msAntall++;draw()},msinnst:()=>tilInnst('Music history','Menu and bars')(),
  msvelg:()=>{const r=$('msvelg')?.getBoundingClientRect(),f=msAlle()[0]?.k;if(!r||!f)return;const L=[];for(let i=0;i<24;i++){const p=msPeriode(msPer,i);if(p.b<f)break;L.push([msBak===i?'check':'calendar',p.n,()=>{msBak=i;msAntall=1;draw()},{valgt:msBak===i}])}meny(L,r.left,r.bottom+6)}};
