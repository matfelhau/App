/* Siden All stats under Stats: rammen, oversikten, søket og boksen med tallet måned for måned. Hvert område regner tallene sine i sin egen fil (statspill.js, statmusikk.js, statai.js, statpc.js) og melder seg inn i STATOMR. Formatet står i samordning/stats-bygging.md. Settes inn foran start.js av build.py. */
// #stats er oversikten, #stats/games ett område, og #stats/games/Valheim ett av valgene i det.
const STATOMR={},ALSNAVN={games:'Games',music:'Music',ai:'AI',coding:'Coding',pc:'The PC',maya:'MAYA'},ALSDAGER=84;
let alsApen='',alsBak=0,alsQ='',alsI=0,alsVist=new Map,alsLys='',alsGr='',alsM={k:'',t:0,s:null,M:new Map};
function alsHer(){const[h,o='',...r]=location.hash.slice(1).split('/');if(h!=='stats'||!has(ALSNAVN,o))return{o:'',v:'',u:[]};const les=t=>{try{return decodeURIComponent(t)}catch{return''}},dyp=STATOMR[o]?.side;return{o,v:les(dyp?r[0]||'':r.join('/')),u:dyp?r.slice(1).map(les):[]}}
const alsAdr=(o,v='')=>'#stats'+(o?'/'+o:'')+(v?'/'+encodeURIComponent(v):'');
/* ---------- Regningen, som huskes ett minutt ---------- */
// Det som er regnet ut, kastes når du går til siden, når det er en ny dag, og når økter eller skjulte spill er endret. Mens du søker, står tallene i ro, ellers ville radene for hvert spill falt ut av listen.
function alsMinne(){
  const nå=Date.now(),k=[key(nå),demo,store.sess.length,(store.skjulte||[]).join('\n')].join();
  if(alsM.k!==k||alsM.s!==store||(nå-alsM.t>6e4||nå<alsM.t)&&!['alsok','q'].includes(document.activeElement?.id))alsM={k,t:nå,s:store,M:new Map};return alsM.M;
}
// Feiler ett område, skal de andre fortsatt vises.
const alsHusk=(k,f)=>{const M=alsMinne();if(!M.has(k))M.set(k,medBuf(()=>{try{return f()}catch(e){console.error(e);return null}}));return M.get(k)};
const alsVises=r=>r&&r.v!==null&&r.v!==undefined&&!(typeof r.v==='number'&&!Number.isFinite(r.v))&&!skjultSpill(r.naar?.n);
const alsTom=g=>!(g.rader.length||g.soyler?.length||g.bilder?.length||g.liste?.length||g.punkter?.length||g.kort?.length||g.tabell?.rader.length||g.eget||g.filtre?.length);
function alsRegn(o,v='',aar=''){
  return has(STATOMR,o)&&alsHusk((aar?'y'+aar:'r')+o+'/'+v,()=>((aar?STATOMR[o].aarTall(aar):STATOMR[o].regn(v))||[]).map(g=>({...g,rader:(g.rader||[]).filter(alsVises),...Object.fromEntries(['soyler','bilder','liste'].filter(f=>g[f]).map(f=>[f,g[f].filter(x=>!skjultSpill(x.n))]))})).filter(g=>!alsTom(g)))||[];
}
const alsHver=o=>{const H=has(STATOMR,o)&&STATOMR[o].hver&&alsHusk('h'+o,()=>STATOMR[o].hver());return H?{...H,L:H.L.filter(x=>!skjultSpill(x.n))}:null};
const alsForside=o=>has(STATOMR,o)&&STATOMR[o].forside?alsHusk('f'+o,()=>STATOMR[o].forside()):null;
// En fane uten innhold vises ikke.
const alsHar=o=>!!alsForside(o)||alsRegn(o).length>0;
// Menyen viser de samme områdene. Utenfor oversikten regnes de bare ut på nytt når noe har fått eller mistet de første tallene sine, som når musikken slettes, ellers ventet hver side her på tallene til alle de andre.
const alsSpor=()=>{const d=store.days[key(Date.now())];return[key(Date.now()),store.lytt?.length>0,store.sanger?.length>0,store.sess.length>0,!!d,!!d?.ak].join()};
let alsSidene=null;function alsSider(){const f=alsSpor(),ny=alsSidene&&alsSidene.f!==f;if(ny)alsM.t=0;const o=page==='stats'?alsHer().o:null;if(o===''||o&&!alsSidene?.L.includes(o)||ny||alsSidene?.s!==store||!alsSidene.L.length)alsSidene={s:store,f,L:Object.keys(ALSNAVN).filter(alsHar)};return alsSidene.L}
// Områdene regnes ut én gang i ro etter start, ett om gangen, så den første siden du åpner her, ikke venter på dem. Aldri mens et spill er foran.
// MAYA sitt område bruker prisene i Game Market. De gjøres klare litt om gangen samtidig (lmVarm), så det venter på dem. Ellers ble alle regnet ut på én gang, og MAYA sto stille så lenge.
async function alsVarm(){const st=store,nei=()=>playing()||!loaded||store!==st||page==='stats'||document.hidden||alsSidene?.s===st;for(const o of Object.keys(ALSNAVN)){await klarRo(200);while(o==='maya'&&lmVarmFra&&!nei())await klarRo(500);if(nei())return;alsForside(o)}await klarRo(200);if(nei())return;alsRegn('music');await klarRo(200);if(!nei())alsSider()}
/* ---------- Tallene i ord ---------- */
const ALSF={tid:v=>dur(v),tall:v=>nf(Math.round(v)),pst:v=>Math.round(v)+'%',pst2:v=>nf(v,2)+'%',dager:v=>fl(Math.round(v),'day'),kl:v=>`${p2(Math.floor(v/60)%24)}:${p2(Math.floor(v%60))}`,km:v=>nf(v,v<100?1:0)+' km',gb:v=>nf(v,v<100?1:0)+' GB',coins:v=>nf(Math.round(v)),usd:v=>'$'+nf(v,2)};
const alsT=(v,f)=>v===null||v===undefined?'':typeof v==='string'?v:typeof f==='function'?f(v):(ALSF[f]||ALSF.tall)(v);
const alsDato=k=>fmt(from(k),{day:'numeric',month:'long',...(k.slice(0,4)===key(Date.now()).slice(0,4)?{}:{year:'numeric'})});
const alsNavn=x=>esc(x.n?vis(x.n):x.navn||''),alsIko=x=>x.ikon||(x.n?ico(x.n):'');
function alsNaar(r){
  const a=r.naar;if(!a)return'';
  const d=a.k?alsDato(a.k):'',t=a.tekst?esc(a.tekst):'';return`${alsIko(a)}<span class="el">${a.slutt?'Ended '+d:[t,d].filter(Boolean).join(', ')}</span>`;
}
/* ---------- Én rad, og tallet måned for måned ---------- */
// Er tallet målt i bare én måned, sier månedene ikke mer enn raden selv, og da kan den ikke åpnes.
const alsKan=r=>typeof r.mnd==='function'&&!!r.siden&&r.siden.slice(0,7)<key(Date.now()).slice(0,7);
// Dagen bak en rekord: hva du spilte, hvilken AI som jobbet, eller hva som var foran, med klokkeslett. Uten klokkeslett er det ingenting å vise. Et trykk på en økt åpner den.
const ALSDAG={
  games:(k,v)=>gameSess().filter(x=>key(x.s)===k&&(!v||x.n===v)&&!skjultSpill(x.n)&&catOf(x.n)==='Spill').map(x=>({n:x.n,navn:vis(x.n),m:x.m,a:x.s,b:Math.max(x.e,x.s+6e4),til:'#'+eoAdr(x)})),
  ai:(k,v)=>{const d=aiDag(-until(k));return Object.keys(STAI).filter(id=>!v||id===v).flatMap(id=>alsSlaa(stABiter(d,id),600).map(([a,b,m])=>({navn:STAI[id][0],ikon:ico(STAI[id][2]),farge:STAI[id][1],m:m/60,a:+from(k)+a*1e3,b:+from(k)+b*1e3})))},
  pc:k=>{const f=store.days[k]?.f||{},skj=nSkjult(),L=Object.entries(f).filter(([n,x])=>Array.isArray(x)&&catOf(n)!==HIDE&&!skj(n)).map(([n,x])=>[n,loggSlaaI(x,1)]).map(([n,x])=>[n,x,add(x.map((t,i)=>i%2?t:-t))]).sort((a,b)=>b[2]-a[2]).slice(0,6);return L.flatMap(([n,x])=>alsSlaa(x,300).map(([a,b,m])=>({n,navn:vis(n),farge:spillfarge(n),m:m/60,a:+from(k)+a*1e3,b:+from(k)+b*1e3,til:progAdr(n)})))}
};
// Stykker med kort pause mellom seg blir ett: [fra, til, sekundene som er med].
const alsSlaa=(L,pause)=>{const ut=[];for(let i=0;i+1<L.length;i+=2){const s=ut.at(-1);if(s&&L[i]-s[1]<pause){s[1]=Math.max(s[1],L[i+1]);s[2]+=L[i+1]-L[i]}else ut.push([L[i],L[i+1],L[i+1]-L[i]])}return ut.filter(x=>x[2]>=60)};
const alsDagen=(o,v,r)=>{const k=r.naar?.k;if(!k||r.naar.slutt||!has(ALSDAG,o))return[];return alsHusk(`d${o}/${v}/${k}`,()=>{try{return ALSDAG[o](k,v)}catch(e){console.warn(e);return[]}})||[]};
function alsDagBoks(o,v,r){
  const L=alsDagen(o,v,r);if(!L.length)return'';const t0=+from(r.naar.k),h=t=>(t-t0)/36e5,H0=Math.floor(Math.min(...L.map(x=>h(x.a)))),H1=Math.max(H0+4,Math.ceil(Math.max(...L.map(x=>h(x.b))))),T=H1-H0,steg=T<=10?1:T<=16?2:3,p=t=>(h(t)-H0)/T*100,S=new Map;for(const x of L){const s=S.get(x.navn);s?s.m+=x.m:S.set(x.navn,{...x})}
  const kl=t=>{const d=new Date(t);return`${p2(d.getHours())}:${p2(d.getMinutes())}`},timer=[];for(let i=0;i<=T;i+=steg)timer.push(i);
  return`<div class="alsdb"><div>${timer.map(i=>`<s style="left:${i/T*100}%"></s>`).join('')}${L.map(x=>{const g=x.n&&o==='games'?medNavn(x.n):null,b=g&&spillBilde(g),tag=x.til?'a':'i';if(g)VIST.set(g.id,g);return`<${tag} ${x.til?`href="${esc(x.til)}" aria-label="${esc(x.navn)}, ${kl(x.a)} to ${kl(x.b)}, ${dur(x.m)}"`:''} style="left:${p(x.a).toFixed(2)}%;width:${Math.max(.4,p(x.b)-p(x.a)).toFixed(2)}%;--f:${x.farge||(x.n?spillfarge(x.n):'var(--acc)')}" data-tip="${esc(`${x.navn}\n${kl(x.a)} to ${kl(x.b)}\t${dur(x.m)}`)}">${b?`<span class="bi" data-pic="${esc(g.id)}"></span>`:''}</${tag}>`}).join('')}</div><div aria-hidden="true">${timer.map(i=>`<span style="left:${i/T*100}%">${p2((H0+i)%24)}</span>`).join('')}</div><p>${[...S.values()].sort((a,b)=>b.m-a.m).map(x=>`<span>${alsIko(x)}<span class="el">${esc(x.navn)}</span><b>${dur(x.m)}</b></span>`).join('')}</p></div>`}
function alsRad(o,v,r){
  const id=[o,v,r.id].join('/'),mnd=alsKan(r),kan=mnd||alsDagen(o,v,r).length>0,apen=kan&&alsApen===id,u=r.uke===undefined||r.uke===null?'':(r.pluss&&typeof r.uke==='number'&&r.uke>0?'+':'')+alsT(r.uke,r.f),t=kan?'button':'div',naar=alsNaar(r);
  return`<${t} class="alsd${apen?' apen':''}${alsLys===id?' lys':''}" data-alsr="${esc(id)}" ${kan?`data-do="alsrad" data-id="${esc(id)}" aria-expanded="${apen}"`:''} ${r.tips?`data-tip="${esc(r.tips)}"`:''}><span class="el">${esc(r.navn)}</span><span class="alse m">${naar}</span><b>${esc(alsT(r.v,r.f))}</b><span class="m alsu">${esc(u)}</span></${t}>${apen?alsDagBoks(o,v,r)+(mnd?alsBoks(r):''):''}`;
}
function alsBoks(r){
  const nå=key(Date.now()).slice(0,7),M=alsHusk('m'+alsApen,r.mnd)||[],V=new Map(M.map(x=>[x[0],x])),f=M[0]?.[0]||nå,L=[];for(let m=nå;m>=f||L.length<12;m=mndFlytt(m,-1))L.push(m);L.reverse();
  alsBak=Math.max(0,Math.min(alsBak,Math.ceil((L.length-12)/12)));const slutt=L.length-alsBak*12,S=L.slice(Math.max(0,slutt-12),Math.max(12,slutt)),tall=m=>{const v=V.get(m)?.[1];return typeof v==='number'?v:null};
  const T=S.map(tall),maks=Math.max(0,...T.filter(x=>x!==null)),K=T.map((t,i)=>[t,i]).filter(x=>x[0]!==null&&(r.best==='min'||x[0]>0)).sort((a,b)=>r.best==='min'?a[0]-b[0]:b[0]-a[0]),b=K.length?K[0][1]:-1;
  const om=i=>{const x=V.get(S[i])?.[2];return!x||skjultSpill(x.n)?null:x},ikoner=S.some((_,i)=>om(i)&&alsIko(om(i))),B=b>=0?om(b):null,tekst=B?[B.k?alsDato(B.k):'',[B.n?vis(B.n):'',B.tekst||''].filter(Boolean).join(', ')].filter(Boolean).join(': '):'';
  const navn=(m,o)=>fmt(from(m+'-01'),o),aar=S[0].slice(0,4)!==S.at(-1).slice(0,4)||S[0].slice(0,4)!==nå.slice(0,4);
  const pil=(d,av,t,i)=>`<button class="bt" data-do="alsbla" data-id="${d}" aria-label="${t}" ${av?'disabled':''}>${ic(i)}</button>`;
  return`<div class="alsa">${L.length>12&&f<L.at(-12)?`<div class="alsp"><span class="m">${navn(S[0],{month:'long',year:'numeric'})} to ${navn(S.at(-1),{month:'long',year:'numeric'})}</span>${pil(1,Math.max(0,slutt-12)<1,'Earlier','chevron-left')}${pil(-1,!alsBak,'Later','chevron-right')}</div>`:''}
  <div class="alss">${S.map((m,i)=>{const t=T[i],x=om(i),tip=`${navn(m,{month:'long',year:'numeric'})}\t${t===null?'Not measured':alsT(t,r.f)}${x?`\n${[x.n?vis(x.n):'',x.tekst||'',x.k?alsDato(x.k):''].filter(Boolean).join(', ')}`:''}`;
    return`<div class="${i===b?'topp':''}${t===null?' uten':''}" data-tip="${esc(tip)}"><em>${i===b?esc(alsT(t,r.f)):''}</em><u style="height:${t===null?0:Math.max(2,maks?Math.round(t/maks*120):2)}px"></u>${ikoner?`<span class="alsi">${x?alsIko(x):''}</span>`:''}<span class="m">${navn(m,{month:'short'})}${aar&&(!i||m.endsWith('-01'))?`<small>${m.slice(0,4)}</small>`:''}</span></div>`}).join('')}</div>
  ${tekst||r.gaa?`<p class="m">${tekst?esc(tekst)+'.':''}${r.gaa?` <a class="lnk" href="#${esc(r.gaa)}">Open it</a>`:''}</p>`:''}</div>`;
}
/* ---------- Listene under radene ---------- */
// Først de øverste, så ALSOM om gangen, for noen tusen rader tar lang tid å tegne. Gir radene, knappen i overskriften og knappen under listen.
// Er listen foldet ut, har den et søk øverst. Listen til venstre har også ett når den er lang (alsFelt).
const alsOrd=q=>q.toLowerCase().split(/\s+/).filter(Boolean),alsNavnTreff=(t,q)=>{const l=t.toLowerCase();return alsOrd(q).every(w=>l.includes(w))},alsLQ=new Map;
const alsFelt=(id,q,t,navn=t,data='')=>`<label class="sfl alsfs">${ic('search')}<input class="in" id="${esc(id)}" type="search" autocomplete="off" spellcheck="false" placeholder="${esc(t)}" aria-label="${esc(navn)}" value="${esc(q)}" ${data}></label>`;
const ALSOM=200,alsKnapp=(k,n,t)=>`<button class="lnk" data-do="alsalle" data-id="${n} ${esc(k)}">${t}</button>`;
function alsAlt(g,L,n){
  const k=location.hash+'/'+g.id,v=alsVist.get(k)||0,q=alsLQ.get(k)||'';let N=L.length;if(N<=n+1)return[L,'','',''];if(!v)return[L.slice(0,n),alsKnapp(k,ALSOM,`Show all ${nf(N)}`),'',''];
  const felt=alsFelt('alsf-'+g.id,q,'Find in this list','Find in '+g.navn,`data-alsf="${esc(k)}"`);if(q.trim())L=L.filter(x=>alsNavnTreff([(x.n?vis(x.n):x.navn)||'',x.under||''].join(' '),q));N=L.length;
  return[L.slice(0,v),alsKnapp(k,0,'Show fewer'),!N?'<p class="m alsfl">No matches</p>':v<N?`<p class="alsfl">${alsKnapp(k,v+ALSOM,`Show ${nf(Math.min(ALSOM,N-v))} more`)}</p>`:'',felt];
}
function alsLister(g){
  let H='',alle='',ned='';const rn=x=>`data-alsn="${esc(x.n?vis(x.n):x.navn||'')}"`,gaa=(x,i,k)=>k!==undefined?`<div class="alskn">${gaa(x,i)}<span>${k}</span></div>`:x.gaa?`<a ${rn(x)} href="#${esc(x.gaa)}">${i}</a>`:`<div ${rn(x)}>${i}</div>`;
  if(g.soyler?.length){const[L,a,n,f]=alsAlt(g,g.soyler,10),T=Math.max(1e-9,...g.soyler.map(x=>x.v));alle=a;ned=n;H+=f+`<div class="alsmu">${L.map(x=>`<${x.gaa?`a href="#${esc(x.gaa)}"`:'div'}${alsIko(x)?'':' class="alsui"'} ${rn(x)}>${alsIko(x)||'<i></i>'}<span class="el">${alsNavn(x)}</span><u><i style="width:${x.v/T*100}%"></i></u><b>${esc(alsT(x.v,x.f))}</b><span class="alsti">${x.til?`${x.til.ikon||''}<span class="el">${esc(x.til.navn)}</span>`:''}</span></${x.gaa?'a':'div'}>`).join('')}</div>`}
  if(g.bilder?.length){const[L,a,n,f]=alsAlt(g,g.bilder,5);alle=alle||a;ned=ned||n;H+=f+`<div class="alsar">${L.map(x=>gaa(x,`${x.bilde||''}<b class="el">${alsNavn(x)}</b><span class="m el">${[x.under?esc(x.under):'',esc(alsT(x.v,x.f))].filter(Boolean).join(', ')}</span>`)).join('')}</div>`}
  if(g.liste?.length){const[L,a,n,f]=alsAlt(g,g.liste,10);alle=alle||a;ned=ned||n;H+=f+`<div class="alsli">${L.map(x=>gaa(x,`<em class="m">${g.liste.indexOf(x)+1}</em>${alsIko(x)}<span class="el"><b>${alsNavn(x)}</b>${x.under?`<span class="m">${esc(x.under)}</span>`:''}</span><b>${esc(alsT(x.v,x.f))}</b>`,x.knapp)+(x.svar||'')).join('')}</div>`}
  return[H+ned,alle];
}
function alsGruppe(o,v,g){
  const s=g.rader.some(r=>r.siden),[H,a]=alsLister(g),alle=g.rader.length?'':g.knapp||a; // Har gruppen tall øverst, står knappen under listen, så den ikke dytter bort kolonnene.
  return`<section data-alsg="${esc(g.id)}"><div class="alshd"><h2>${esc(g.navn)}</h2>${g.rader.length?`<span class="m">${g.aar||(s?'In all':'')}</span><span class="m">${g.rader.some(r=>r.uke!==undefined&&r.uke!==null)?'This week':''}</span>`:''}${alle}${g.mer||''}</div>${g.over||''}${g.eget?g.eget():''}${g.rader.map(r=>alsRad(o,v,r)).join('')}${H}${a&&alle!==a?`<p class="alsfl">${a}</p>`:''}</section>`;
}
/* ---------- Det viktigste stort ---------- */
// Valgt av Mathias 2.1.2027 (st-hoved): fire store tall, så rekordene i to kolonner, og resten bak «Show everything». Det som alt er en graf eller en liste, står som før. Rader med 0 både i alt og denne uka vises ikke her.
const ALSHODE={
  games:['Your games',['timer','okter','okt-snitt','rad'],['mest-dag','mest-uke','lengst','rad-spill','ukedag','time']],
  ai:['Your AI',['timer','okter','snitt','besvart'],['mest','samtidig','lengst','besvartdag','ukedag','time']],
  coding:['Your coding',['timer','dager','snitt','rekke'],['mest','mestuke','senest','helg']],
  pc:['Your PC',['timer','dager','snitt','rekke'],['mest','strekk','tidligst','senest','ukedag','time']]};
let alsHel=(()=>{try{return localStorage.getItem('altmulig-stalt')==='1'}catch{return false}})();
function alsHode(o,G){
  if(!has(ALSHODE,o))return null;const[navn,S,T]=ALSHODE[o],M=new Map(G.flatMap(g=>g.rader).filter(r=>r.v!==0||r.uke>0).map(r=>[r.id,r])),hent=L=>L.map(id=>M.get(id)).filter(Boolean),stor=hent(S),rek=hent(T);
  // Timene fra før MAYA er med i det store tallet, så det er det samme som i Library.
  const alt=M.get('alt');if(alt&&stor[0]?.id==='timer')stor[0]={...stor[0],v:alt.v};
  return stor.length>1&&rek.length?{navn,stor,rek}:null}
const alsHodeKn=()=>`<p class="alshe"><button class="lnk" data-do="alshel" aria-expanded="${alsHel}">${alsHel?'Show less':'Show everything'}</button></p>`;
function alsEnkel(o,G,h){
  const uke=r=>r.uke===undefined||r.uke===null||r.uke===0&&r.pluss?'':`${r.pluss&&typeof r.uke==='number'&&r.uke>0?'+':''}${esc(alsT(r.uke,r.f))} this week`;
  return`<section data-alsg="hode"><div class="alshd"><h2>${h.navn}</h2></div><div class="sttst">${h.stor.map(r=>`<div data-alsr="${esc([o,'',r.id].join('/'))}"${r.tips?` data-tip="${esc(r.tips)}"`:''}><b>${esc(alsT(r.v,r.f))}</b><span>${esc(r.navn)}</span><small>${uke(r)}</small></div>`).join('')}</div></section>${G.filter(g=>!g.rader.length).map(g=>alsGruppe(o,'',g)).join('')}<section data-alsg="rekorder"><div class="alshd"><h2>Records and habits</h2></div><div class="alshr">${h.rek.map(r=>alsRad(o,'',r)).join('')}</div></section>${alsHodeKn()}`}
/* ---------- Ett område ---------- */
// Er ett spill valgt, står gruppene for alle fortsatt i menyen, så ett trykk går tilbake dit. En gruppe spillet ikke har tall i, står på siden og sier det.
function alsOmrade(o,v,u){
  const H=alsHver(o),valgt=v&&(H?.L.find(x=>x.id===v)||o==='games'&&v===STTALLE&&alsRegn(o,v).length&&{id:v,n:''}),A=alsRegn(o),aar=!valgt&&STATOMR[o].aar?.()||'',G=valgt?alsRegn(o,v):aar?alsRegn(o,'',aar):A,hode=valgt?null:alsHode(o,G),her=valgt||hode&&!alsHel?'':A.some(g=>g.id===alsGr)?alsGr:A[0]?.id,tomme=STATOMR[o]?.tomme||{},uten=valgt?A.filter(g=>has(tomme,g.id)&&!G.some(x=>x.id===g.id)):[];
  const venstre=STATOMR[o].liste?STATOMR[o].liste(H,valgt?v:'',u):`<nav class="alsv" aria-label="${ALSNAVN[o]}">${H?.L.length?`<h6>${esc(H.alle)}</h6>`:''}${A.map(g=>`<button data-do="alsgr" data-id="${esc(g.id)}" ${g.id===her?'aria-current="true"':''}>${esc(g.navn)}</button>`).join('')}${H?.L.length?`<h6>${esc(H.navn)}</h6>${H.L.map(x=>`<a class="alsj" href="${alsAdr(o,x.id)}" ${x===valgt?'aria-current="page"':''}>${alsIko(x)}<span class="el">${alsNavn(x)}</span></a>`).join('')}`:''}</nav>`;
  const vei=[['','Stats'],[o,ALSNAVN[o]]].map(([a,n])=>`<a href="${alsAdr(a)}">${n}</a><i aria-hidden="true">/</i>`).join('');
  return`<div class="alsS">${venstre}<div class="alsR">${valgt&&STATOMR[o].side?STATOMR[o].side(v,u):(valgt?`<div class="alsvn"><nav class="alstv" aria-label="Back">${vei}</nav><div>${alsIko(valgt)}<h2 class="el">${alsNavn(valgt)}</h2></div></div>`:STATOMR[o].aarValg?.()||'')+(hode&&!alsHel?alsEnkel(o,G,hode):G.length||uten.length?G.map(g=>alsGruppe(o,valgt?v:'',g)).join('')+uten.map(g=>`<section class="alsut"><h2>${esc(g.navn)}</h2><span class="m">${tomme[g.id]}</span></section>`).join('')+(hode?alsHodeKn():''):`<section>${tomSide('chart-column','No numbers yet','They show up here as you use your PC.')}</section>`)}</div></div>`;
}
/* ---------- Oversikten ---------- */
// Linjen nederst i hver boks (Mathias, 29.12.2026): den sier hvor et trykk går, så boksen trenger ingen pil ved navnet.
const ALSSE={games:'game',music:'music',ai:'AI',coding:'coding',pc:'PC',maya:'MAYA'},alsSe=o=>`<a class="alsse" href="${alsAdr(o)}">All ${ALSSE[o]} stats</a>`;
const alsStor=(o,F,u='')=>`<a class="alsh" href="${alsAdr(o)}"><h2>${ALSNAVN[o]}</h2></a><div class="alsn">${(t=>F.f==='tid'?esc(t).replace(/ (h|min)\b/g,'<i> $1</i>'):esc(t))(alsT(F.v,F.f))}${F.enhet?`<i> ${esc(F.enhet)}</i>`:''}</div>${F.under?`<p class="m">${esc(F.under)}</p>`:''}${u}`;
// Den siste måneden er ikke ferdig, så den er en prikkete strek til en åpen prikk, i samme takt som de andre (naaVist).
function alsKurve(M){
  const L=M.slice(-12),vist=naaVist(L.at(-1)[1],periodeGaatt('m')),T=Math.max(1,...L.map(x=>x[1]||0),vist||0)*1.12,n=L.length,x=i=>i/(n-1)*100,y=v=>60-v/T*60,P=L.map((m,i)=>[x(i),y((i===n-1?vist:m[1])||0)]),[q0,q1]=P.slice(-2),d=curve(P.slice(0,-1)),br=100/(n-1);
  return`<div class="alsw"><div class="alsgw"><svg viewBox="0 0 100 60" preserveAspectRatio="none" aria-hidden="true"><path class="fl" d="${d}L${q0[0]} 60L0 60Z"/><path class="li" d="${d}"/>${vist===null?'':`<path class="li naad" d="M${q0.join(' ')}L${q1.join(' ')}"/>`}</svg>${vist===null?'':`<i class="naap" style="--c:var(--acc);left:100%;top:${q1[1]/.6}%"></i>`}${L.map((m,i)=>`<span style="left:${i?x(i)-br/2:0}%;width:${i&&i<n-1?br:br/2}%" data-tip="${esc(fmt(from(m[0]+'-01'),{month:'long',year:'numeric'}))}${i===n-1?', so far':''}\t${m[1]===null?'Not measured':dur(m[1])}${m[2]?`\nMost played\t${esc(vis(m[2].n))}`:''}"></span>`).join('')}</div><div class="alsm${L.some(m=>m[2])?' alsmi':''}">${L.map((m,i)=>m.length>2?`<span style="left:${x(i)}%"${i===n-1?' class="na"':''}>${m[2]?ico(m[2].n):'<i></i>'}${fmt(from(m[0]+'-01'),{month:'short'})}</span>`:`<span>${n>6&&i%2?'':fmt(from(m[0]+'-01'),{month:'short'})}</span>`).join('')}</div></div>`;
}
// De første ukene er det for få måneder til en kurve. Da vises dagene, og i dag er den som går.
function alsDagene(){
  const N=Math.min(28,Math.max(0,age())+1),L=Array.from({length:N},(_,i)=>[N-1-i,mins(N-1-i,'c:Spill')]),T=Math.max(1,...L.map(x=>x[1])),d=k=>k?fmt(dayAt(k),SH):'Today';
  return`<div class="alsw" style="max-width:${N*64}px"><div class="alsdg alsdd">${L.map(([k,m])=>`<i class="${k?'':'topp'}" style="height:${Math.max(1,m/T*100)}%" data-tip="${k?esc(fmt(dayAt(k),{weekday:'long',day:'numeric',month:'long'})):'Today'}\t${dur(m)}"></i>`).join('')}</div><div class="alsm${N>1?' alsto':''}">${N>1?`<span>${d(N-1)}</span>`:''}<span>Today</span></div></div>`;
}
const ALSBILDE={
  games(F){
    const T=(F.topp||[]).filter(x=>!skjultSpill(x.n)).slice(0,3),M=F.mnd||[];
    return`<div>${alsStor('games',F)}${T.length?`<div class="alst">${T.map(x=>`<a href="${alsAdr('games',x.n)}" data-spill="${esc(x.n)}" aria-label="${esc(vis(x.n))}, ${tt(x.m)}">${(g=>{VIST.set(g.id,g);return osBilde(g)})(medNavn(x.n))}<span class="m">${tt(x.m)}</span></a>`).join('')}</div>`:''}</div>${M.length>2?alsKurve(M):alsDagene()}`;
  },
  music:F=>alsStor('music',F,F.topp?.length?`<div class="alsl">${F.topp.slice(0,3).map(x=>`${x.gaa?`<a href="#${esc(x.gaa)}" ${x.artist?`data-artist="${esc(x.artist)}"`:''}>`:'<div>'}${x.bilde||''}<span><b class="el">${esc(x.navn)}</b><span class="m el">${esc(x.under||'')}</span></span><em>${esc(x.v)}</em></${x.gaa?'a':'div'}>`).join('')}</div>`:''),
  ai(F){const L=(F.linjer||[]).slice(0,3),T=Math.max(1e-9,...L.map(x=>x.m));return alsStor('ai',F,L.length?`<div class="alsb">${L.map(x=>`<div><span>${esc(x.navn)}</span><em>${tt(x.m)}</em><u><i style="width:${x.m/T*100}%;background:${x.farge||'var(--ink)'}"></i></u></div>`).join('')}</div>`:'')},
  coding(F){
    const D=(F.dager||[]).slice(-ALSDAGER),T=Math.max(1,...D.map(x=>x||0)),u=(new Date().getDay()+6)%7,N=[...D.slice(-(ALSDAGER-6+u)),...Array(6-u).fill(undefined)],n=v=>v===undefined?-1:!v?0:Math.min(4,1+Math.floor(v/T*3.999));
    return alsStor('coding',F,D.length?`<div class="alsq">${N.map((v,i)=>{const k=N.length-7+u-i;return`<i data-v="${n(v)}" ${k<0?'':`data-tip="${esc(fmt(dayAt(k),{weekday:'long',day:'numeric',month:'long'}))}\t${v===null?'Not measured':dur(v)}"`}></i>`}).join('')}</div>`:'');
  },
  pc(F){const T=F.timer||[],m=Math.max(0,...T),t=T.indexOf(m);return alsStor('pc',F,m>0?`<div class="alsdg">${T.map((v,i)=>`<i class="${i===t?'topp':''}" style="height:${Math.max(2,v/m*100)}%" data-tip="${p2(i)}:00–${p2((i+1)%24)}:00\t${dur(v)}"></i>`).join('')}</div><div class="alsm alsto"><span>00</span><span>06</span><span>12</span><span>18</span><span>24</span></div>`:'')},
  maya:F=>`<a class="alsh" href="${alsAdr('maya')}"><h2>MAYA</h2></a>${(F.tall||[]).slice(0,5).map(([a,t])=>`<div><b>${esc(typeof a==='number'?nf(a):a)}</b><span class="m">${esc(t)}</span></div>`).join('')}`
};
// Games er to ruter bred, de andre én. Den siste i hver rad fyller det som er igjen, så det aldri blir et hull når et område mangler.
function alsAlt1(){
  const O=Object.keys(ALSNAVN).filter(o=>alsForside(o)),B=O.filter(o=>o!=='maya');if(!O.length)return tomSide('chart-column','No numbers yet','They show up here as you use your PC.');
  const R=[];let r=[],n=0;for(const o of B){const b=o==='games'?2:1;if(n+b>3){R.push(r);r=[];n=0}r.push([o,b]);n+=b}if(r.length)R.push(r);
  for(const x of R)x.at(-1)[1]+=3-add(x.map(y=>y[1]));
  return`<div class="alsA"><div>${R.map(x=>x.map(([o,b],i)=>`<section data-alsb="${o}" class="als-${o}${i===x.length-1?' ytterst':''}" style="--b:${b}">${ALSBILDE[o](alsForside(o))}${alsSe(o)}</section>`).join('')).join('')}${O.includes('maya')?`<section data-alsb="maya" class="als-maya">${ALSBILDE.maya(alsForside('maya'))}${alsSe('maya')}</section>`:''}</div></div>`;
}
// Hele boksen åpner området. Spillene og sangene inni går til sitt eget.
document.addEventListener('click',e=>{const b=e.target.closest?.('[data-alsb]');if(b&&!e.target.closest('a,button')&&!String(getSelection()))location.hash=alsAdr(b.dataset.alsb)});
/* ---------- Siden ---------- */
// Er ett spill åpent, er navnet på det overskriften, med Stats foran.
const alsSpillet=()=>{const{o,v}=alsHer();if(o!=='games'||!v)return'';const x=alsHver(o)?.L.find(x=>x.id===v);return x?vis(x.n):v===STTALLE&&alsRegn(o,v).length?'All characters':''};
function alsSide(){
  const{o,v,u}=alsHer(),O=alsSider(),her=O.includes(o)?o:'';
  const felt=`<label class="sfl alsf">${ic('search')}<input class="in" id="alsok" autocomplete="off" spellcheck="false" role="combobox" aria-expanded="false" placeholder="Find a number" aria-label="Find a number" value="${esc(alsQ)}"></label>`;
  return['Stats','',(O.length?sideFaner('Stats','alsfane',her,[['','All'],...O.map(k=>[k,ALSNAVN[k]])])+felt:''),her?alsOmrade(her,v,u):alsAlt1(),alsSpillet()||'Stats'];
}
// Gruppen du har rullet til, er den som er merket til venstre.
// Listen til venstre står der du rullet den når siden tegnes på nytt, også når du går til en annen underside eller et annet spill i den. Kommer du utenfra, er det valgte midt i listen.
let alsRulle=['',0,0],alsTrykk=null;const alsSted=h=>h.split('/').slice(0,2).join('/');
document.addEventListener('click',e=>{const a=e.target.closest?.('.alsv a'),r=a?.getBoundingClientRect();alsTrykk=a?{h:a.hash,x:r.left,y:r.top,m:$('main').scrollTop,spill:a.matches('.alsj')}:null},true);
// Ruller listen akkurat så langt at a til b er synlig. Er det for høyt, gjelder a.
function alsSynlig(n,a,b=a){
  const o=n.getBoundingClientRect(),t=(n.querySelector('.alsfs')?.offsetHeight||0)+4,A=a.getBoundingClientRect(),B=b.getBoundingClientRect(),luft=8;
  if(n.scrollWidth>n.clientWidth){if(A.left<o.left+luft)n.scrollLeft+=A.left-o.left-luft;else if(A.right>o.right-luft)n.scrollLeft+=A.right-o.right+luft;return}
  const ned=B.bottom-o.bottom+luft,opp=A.top-o.top-t;if(ned>0)n.scrollTop+=Math.min(ned,opp);else if(opp<0)n.scrollTop+=opp;
}
// Lenken du trykket på, blir stående under musa. Er siden rullet, begynner den nye rett under overskriften, for da har listen samme plass.
function alsStaa(){
  const t=alsTrykk;alsTrykk=null;const n=t&&t.h===location.hash&&page==='stats'&&document.querySelector('.alsv');if(!n)return;const a=[...n.querySelectorAll('a')].filter(e=>e.hash===t.h),e=(t.spill?a[0]:a.at(-1));if(!e)return;const M=$('main'),bred=getComputedStyle(n).position==='sticky';
  if(bred&&t.m)M.scrollTop=Math.min(t.m,n.parentElement.getBoundingClientRect().top-M.getBoundingClientRect().top+M.scrollTop);
  const r=e.getBoundingClientRect();n.scrollTop+=r.top-t.y;if(!bred)n.scrollLeft+=r.left-t.x;alsSynlig(n,e,t.spill?e.nextElementSibling?.matches('.sttun')?e.nextElementSibling:e:e);alsRulle=[location.hash,n.scrollLeft,n.scrollTop];
}
let alsLyser=null;
function alsEtter(){
  alsLyser?.()?.classList?.add('lys');
  const n=page==='stats'&&document.querySelector('.alsv');if(!n)return;const h=location.hash;const samme=alsSted(alsRulle[0])===alsSted(h),valgt=[...n.querySelectorAll('[aria-current=page],[aria-current=true]')].filter(e=>e.offsetWidth);if(samme){const ny=alsRulle[0]!==h;n.scrollLeft=alsRulle[1];n.scrollTop=alsRulle[2];if(ny&&valgt.length)alsSynlig(n,valgt.at(-1));alsRulle=[h,n.scrollLeft,n.scrollTop]}else{const e=valgt[0];alsRulle=[h,0,0];if(e){n.scrollLeft=e.matches('.sttal')?0:Math.max(0,e.offsetLeft-n.offsetLeft-60);n.scrollTop=Math.max(0,e.offsetTop-n.offsetTop-n.clientHeight/2)}}
  const rad=document.querySelector('.sttfa'),her=rad?.querySelector('[aria-current]');if(her)rad.scrollLeft=Math.max(0,her.offsetLeft-rad.offsetLeft-60);
  alsFinn();n.onscroll=()=>{alsRulle=[h,n.scrollLeft,n.scrollTop]};
}
// Søket i listen til venstre skjuler radene som ikke passer. Det står til du går til et annet område.
let alsFq='',alsFo='';
function alsFinn(){
  const n=document.querySelector('.alsv'),f=n&&$('alsfi');if(!f)return;const o=alsHer().o;if(alsFo!==o){alsFo=o;alsFq=f.value=''}
  const q=alsFq.trim();let vis=true,treff=0;for(const e of n.children){if(e.matches('.alsfs,.alsing'))continue;if(!e.matches('.sttun'))vis=!q||e.matches('.alsj')&&alsNavnTreff(e.querySelector('.el').textContent,q);e.hidden=!vis;if(vis&&e.matches('.alsj'))treff++}
  n.querySelector('.alsing').hidden=!q||treff>0;
}
document.addEventListener('input',e=>{const t=e.target;if(t.id==='alsfi'){alsFq=t.value;alsFinn();t.closest('.alsv').scrollTo(0,0)}else if(t.dataset?.alsf){alsLQ.set(t.dataset.alsf,t.value);draw()}});
document.addEventListener('keydown',e=>{const t=e.target;if(t.id!=='alsfi'&&!t.dataset?.alsf)return;if(e.key==='Escape'){e.preventDefault();e.stopPropagation();if(!t.value)return t.blur();t.value='';t.dispatchEvent(new Event('input',{bubbles:true}))}else if(e.key==='Enter'&&t.id==='alsfi'&&alsFq.trim()){e.preventDefault();document.querySelector('.alsv .alsj:not([hidden])')?.click()}});
// Helt nede er det den siste. Den du trykket på, er merket til du ruller selv, også når den ikke rekker opp til toppen.
let alsFast=false;for(const t of['wheel','touchmove','pointerdown','keydown'])document.addEventListener(t,()=>{alsFast=false},{capture:true,passive:true});
function alsRull(){
  const M=$('main'),S=[...document.querySelectorAll('#view [data-alsg]')];if(page!=='stats'||!S.length||alsFast||alsHer().v)return;const y=Math.max(0,M.getBoundingClientRect().top)+120;
  let g=S[0];for(const s of S)if(s.getBoundingClientRect().top<=y)g=s;if(M.scrollTop>0&&M.scrollTop+M.clientHeight>=M.scrollHeight-2)g=S.at(-1);alsMerkGr(g.dataset.alsg)
}
function alsMerkGr(k){
  if(alsGr===k)return;alsGr=k;for(const b of document.querySelectorAll('.alsv [data-do=alsgr]'))b.toggleAttribute('aria-current',false),b.dataset.id===alsGr&&b.setAttribute('aria-current','true');
}
document.addEventListener('scroll',e=>{if(page==='stats'&&(e.target===document||e.target.id==='main'))alsRull()},{capture:true,passive:true});
addEventListener('hashchange',()=>{alsM.t=0;alsBak=0;alsGr='';if(!alsLys)alsApen='';alsLukkSok()});
/* ---------- Søket, i alle områdene samtidig ---------- */
// Radene for ett spill og de lange listene er også med. De regnes ut litt etter litt mens feltet er i bruk, for alle spillene på en gang tar for lang tid. Det som gjelder alt, står først.
let alsFyllT=0;
function alsFyll(){
  clearTimeout(alsFyllT);let ny=false;const f=()=>{if(page!=='stats'||document.activeElement?.id!=='alsok')return;const M=alsMinne(),t=performance.now();
    for(const o of Object.keys(ALSNAVN))for(const x of alsHver(o)?.L||[])if(!M.has('r'+o+'/'+x.id)){alsRegn(o,x.id);ny=true;if(performance.now()-t>12){alsFyllT=setTimeout(f,16);return}}
    if(ny&&$('alssk'))alsTegnSok()};alsFyllT=setTimeout(f,60);
}
// klar: bare områdene som alt er regnet ut, til søket øverst (sokalt.js). ord: navnet på tallet har ordene selv, ikke bare spillet eller gruppen.
function alsTreff(q,klar){
  const O=q.toLowerCase().split(/\s+/).filter(Boolean),T=[],M=alsMinne();if(!O.length)return T;const har=t=>O.every(w=>t.includes(w)),rang=n=>n.startsWith(O[0])?0:har(n)?1:3;
  const ta=(o,v,vn)=>{if(klar&&!M.has('r'+o+'/'+v))return;for(const g of alsRegn(o,v)){
    let sted;const til=()=>alsAdr(o,v)+(sted??=v&&STATOMR[o].sted?STATOMR[o].sted(v,g.id):'');
    for(const r of g.rader){
      const n=r.navn.toLowerCase(),a=r.naar,sp=a?.n?vis(a.n):'';if(!har([n,g.navn,ALSNAVN[o],r.sok||'',sp,a?.tekst||'',vn].join(' ').toLowerCase()))continue;
      T.push({r:rang(n)+(v?.5:0),navn:r.navn,under:vn||(a?[sp||a.tekst||'',a.k?(a.slutt?'Ended ':'')+alsDato(a.k):''].filter(Boolean).join(', '):g.navn===r.navn?'':g.navn),o,v:alsT(r.v,r.f),id:[o,v,r.id].join('/'),til:til(),rad:r,ord:har(n+' '+(r.sok||'').toLowerCase())});
    }
    for(const f of['soyler','bilder','liste','kort'])for(const[i,x]of(g[f]||[]).entries()){const n=(x.n?vis(x.n):x.navn)||'',l=n.toLowerCase();if(har(l)||har([l,g.navn,vn].join(' ').toLowerCase()))T.push({r:rang(l)+(v?.7:.3),navn:n,under:[vn,g.navn].filter(Boolean).join(', '),o,v:x.v===undefined?'':alsT(x.v,x.f),til:x.gaa?'#'+x.gaa:til(),gr:x.gaa?'':g.id,nr:i,rute:n})}
  }};
  for(const o of Object.keys(ALSNAVN)){ta(o,'','');for(const x of klar?[]:alsHver(o)?.L||[]){const n=x.n?vis(x.n):x.navn;if(har(n.toLowerCase()))T.push({r:rang(n.toLowerCase())-.5,navn:n,under:'',o,v:'',til:alsAdr(o,x.id)});if(M.has('r'+o+'/'+x.id))ta(o,x.id,n)}}
  return T.map((t,i)=>[t,i]).sort((a,b)=>a[0].r-b[0].r||a[1]-b[1]).map(x=>x[0]).slice(0,klar?60:10);
}
const alsMerk=(t,q)=>{const O=q.toLowerCase().split(/\s+/).filter(Boolean),l=t.toLowerCase(),w=O.find(w=>l.includes(w));if(!w||l.length!==t.length)return esc(t);const i=l.indexOf(w);return`${esc(t.slice(0,i))}<mark>${esc(t.slice(i,i+w.length))}</mark>${esc(t.slice(i+w.length))}`};
let alsL=[];
function alsLukkSok(){$('alssk')?.remove();$('alsok')?.removeAttribute('aria-controls');$('alsok')?.setAttribute('aria-expanded','false')}
function alsTegnSok(){
  const f=$('alsok');if(!f||!alsQ.trim())return alsLukkSok();alsL=alsTreff(alsQ);alsI=Math.max(0,Math.min(alsI,alsL.length-1));
  let e=$('alssk');if(!e){e=document.createElement('div');e.id='alssk';e.popover='manual';e.setAttribute('role','listbox');e.setAttribute('aria-label','Numbers');document.body.append(e);e.showPopover()}
  e.innerHTML=alsL.map((t,i)=>`<button type="button" role="option" id="alst${i}" tabindex="-1" data-alst="${i}" aria-selected="${i===alsI}"><span><b class="el">${alsMerk(t.navn,alsQ)}</b>${t.under?`<span class="m el">${esc(t.under)}</span>`:''}</span><span class="m">${ALSNAVN[t.o]}</span><strong>${esc(t.v)}</strong></button>`).join('')||'<p class="m empty">No matches</p>';
  const r=f.getBoundingClientRect(),b=Math.min(520,innerWidth-24);e.style.cssText=`width:${b}px;left:${Math.max(12,Math.min(r.right-b,innerWidth-b-12))}px;top:${r.bottom+8}px;max-height:${Math.max(160,innerHeight-r.bottom-24)}px`;
  f.setAttribute('aria-expanded','true');f.setAttribute('aria-controls','alssk');alsL.length?f.setAttribute('aria-activedescendant','alst'+alsI):f.removeAttribute('aria-activedescendant');
}
// Til raden: området åpnes, raden står åpen midt på siden og lyser et øyeblikk. Et treff i en liste går til listen, som da viser alt.
function alsGaa(t){
  if(!t)return;alsQ='';alsLukkSok();const f=$('alsok');if(f){f.value='';f.blur()}if(t.id){if(t.id.startsWith('games//'))stsValgt='';alsLys=t.id;alsApen=t.id;alsBak=0;/* Et treff som ligger bak «Show everything», åpner alt. */{const[o,v,...r]=t.id.split('/');if(!v&&has(ALSHODE,o)&&!ALSHODE[o][2].includes(r.join('/')))alsHel=true}}if(t.gr){const k=t.til+'/'+t.gr;alsLQ.delete(k);alsVist.set(k,Math.max(ALSOM,alsVist.get(k)||0,t.nr+20))}
  if(location.hash===t.til)draw();else location.hash=t.til;if(!t.id&&!t.gr)return;
  // Tegnes siden på nytt mens treffet lyser (et ikon som ble hentet), får det nye elementet lyset også (alsEtter).
  let i=0;const sted=()=>{const g=page==='stats'&&t.gr&&document.querySelector(`[data-alsg="${CSS.escape(t.gr)}"]`);return t.id?page==='stats'&&document.querySelector(`[data-alsr="${CSS.escape(t.id)}"]`):g&&([...g.querySelectorAll('[data-alsn]')].find(e=>e.dataset.alsn===t.rute)||g)},finn=()=>{const e=sted();
    if(!e)return++i<20?setTimeout(finn,50):alsLys='';e.scrollIntoView({block:'center'});e.classList.add('lys');alsLyser=sted;alsFast=false;alsRull();setTimeout(()=>{if(alsLyser===sted)alsLyser=null;alsLys='';document.querySelectorAll('.alsR .lys').forEach(e=>e.classList.remove('lys'))},2500)};setTimeout(finn,60);
}
document.addEventListener('input',e=>{if(e.target.id==='alsok'){alsQ=e.target.value;alsI=0;alsTegnSok();alsFyll()}});
document.addEventListener('focusin',e=>{if(e.target.id==='alsok'){alsTegnSok();alsFyll()}});
document.addEventListener('focusout',e=>{if(e.target.id==='alsok')alsLukkSok()});
document.addEventListener('keydown',e=>{
  if(e.target.id!=='alsok')return;const d={ArrowDown:1,ArrowUp:-1}[e.key];
  if(d&&alsL.length&&$('alssk')){e.preventDefault();alsI=(alsI+d+alsL.length)%alsL.length;alsTegnSok()}else if(e.key==='Enter'&&$('alssk')){e.preventDefault();alsGaa(alsL[alsI])}else if(e.key==='Escape'){e.preventDefault();e.stopPropagation();if(alsQ){alsQ=e.target.value='';alsLukkSok()}else e.target.blur()}
});
// Feltet skal ikke miste markøren før trykket er ferdig.
document.addEventListener('pointerdown',e=>{if(e.target.closest?.('#alssk'))e.preventDefault()});document.addEventListener('mousedown',e=>{if(e.target.closest?.('#alssk'))e.preventDefault()});
document.addEventListener('click',e=>{const b=e.target.closest?.('[data-alst]');if(b)alsGaa(alsL[+b.dataset.alst])});
addEventListener('resize',()=>{if($('alssk'))alsTegnSok()});
const ALSDO={
  alsfane:k=>{alsApen='';location.hash=alsAdr(k)},
  alshel:()=>{alsHel=!alsHel;try{localStorage.setItem('altmulig-stalt',alsHel?'1':'')}catch{}draw();if(alsHel)document.querySelector('[data-do=alshel]')?.focus({preventScroll:true});else{const b=document.querySelector('[data-do=alshel]');b?.focus({preventScroll:true});b?.scrollIntoView({block:'nearest'})}},
  svflere:()=>svFlere(),svhver:()=>{svHver=!svHver;alsM.t=0;draw();document.querySelector('[data-do=svhver]')?.focus({preventScroll:true})},svlag:id=>{svLagApen=svLagApen===id?'':id;draw();document.querySelector(`[data-do=svlag][data-id="${CSS.escape(id)}"]`)?.focus({preventScroll:true})},svsorter:k=>svSorter(k),svskade:v=>svSkade(v,trykket),...KABGDO,
  // Var en rad over den du trykket på åpen, lukkes den. Raden under musa blir likevel stående.
  alsrad:id=>{alsApen=alsApen===id?'':id;alsBak=0;glFold(draw,{sek:'.alsR>*',rad:':scope>:not(.alsa)',panel:'.alsa',hold:()=>document.querySelector(`[data-do=alsrad][data-id="${CSS.escape(id)}"]`)})},alsbla:d=>{alsBak+=+d;draw()},alsalle:x=>{const i=x.indexOf(' '),k=x.slice(i+1),n=+x.slice(0,i);n?alsVist.set(k,n):(alsVist.delete(k),alsLQ.delete(k));draw();if(!n)document.querySelector(`[data-alsg="${CSS.escape(k.split('/').pop())}"]`)?.scrollIntoView({block:'nearest'})},
  alsgr:g=>{const{o,v}=alsHer();if(v){location.hash=alsAdr(o);addEventListener('hashchange',()=>setTimeout(()=>ALSDO.alsgr(g)),{once:true});return}let s=document.querySelector(`[data-alsg="${CSS.escape(g)}"]`);if(!s&&!alsHel&&has(ALSHODE,o)){alsHel=true;draw();s=document.querySelector(`[data-alsg="${CSS.escape(g)}"]`)}if(!s)return;alsMerkGr(g);alsFast=true;s.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})}
};
