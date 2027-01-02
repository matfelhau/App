/* Søket: spillene dine, det du kan åpne, og sidene. Settes inn foran app.js av build.py. */
// Hvert treff er [ikon, navn, tekst til høyre, det som skjer]. «Open all» ligger sist, så Enter aldri åpner en hel gruppe ved et uhell.
// «cs» og «cs2» finner Counter-Strike 2: første bokstav i hvert ord, og hele tall.
const forbokst=n=>(n.toLowerCase().match(/[\p{L}\p{N}’']+/gu)||[]).map(o=>/^\d/.test(o)?o:o[0]).join('');
// Hvor mange feil som skal til fra q til begynnelsen av o: feil, manglende, ekstra eller ombyttet bokstav.
function skrivefeil(q,o){
  if(q.length>o.length+2)return q.length-o.length;let p2=[],p=Array.from({length:o.length+1},(_,j)=>j);
  for(let i=1;i<=q.length;i++){const r=[i];for(let j=1;j<=o.length;j++){r[j]=Math.min(p[j]+1,r[j-1]+1,p[j-1]+(q[i-1]===o[j-1]?0:1));if(i>1&&j>1&&q[i-1]===o[j-2]&&q[i-2]===o[j-1])r[j]=Math.min(r[j],p2[j-2]+1)}p2=p;p=r}
  return Math.min(...p);
}
// Én feil i korte ord og to i lange. Første bokstav må stemme, ellers blir det for mange gale treff.
const nesten=(q,n)=>{const f=q.length<4?0:q.length<8?1:2,O=n.toLowerCase().split(/[^\p{L}\p{N}’']+/u).filter(Boolean);return f>0&&O.some((_,i)=>{const o=O.slice(i).join(' ');return o[0]===q[0]&&skrivefeil(q,o)<=f})};
const tilSide=n=>()=>{location.hash=sideAdr(n)};
// h er [ikon, navn, tekst til høyre, det som skjer, {under: rad under et spill, valg: det Tab viser, pluss: kan legges i en gruppe, to: linje to}].
const sokSy=i=>`<span class="sy">${ic(i)}</span>`,gaaTil=h=>()=>{if(location.hash==='#'+h)draw();else location.hash=h};
// Er q hele navnet eller begynnelsen av det?
const begynner=(q,n)=>n.toLowerCase().startsWith(q);
// Navnet uten tegn og aksenter, også med romertall som vanlige tall: «honkai star rail», «pokemon», «final fantasy 7» og «gta 5».
const SOKN=new Map,sokTall=s=>s.replace(/ (ii|iii|iv|v|vi|vii|viii|ix)(?= |$)/g,(_,r)=>' '+(ASKTALL.findIndex(x=>x[2]===r)+1)),sokNavn=n=>{let r=SOKN.get(n);if(!r){if(SOKN.size>2e4)SOKN.clear();const t=sosTekst(n),u=sokTall(t);SOKN.set(n,r={t:u===t?t:t+' '+u,f:[...new Set([forbokst(n),forbokst(t.trim()),forbokst(u.trim())])]})}return r};
const sokTreffer=q=>{const kort=q.replace(/\s+/g,''),r=sosNorm(q),ord=/\s/.test(r)?sosOrd(r):null;return n=>{if(n.toLowerCase().includes(q))return true;const N=sokNavn(n);return!!r&&N.t.includes(r)||kort.length>1&&N.f.some(f=>f.startsWith(kort))||!!ord&&ord(N.t)}};
// «open valheim» og «spill valheim»: finnes ingenting som heter det, letes det etter resten.
const SOKGJOR=/^(?:open|play|start|launch|åpne|spill)\s+(?=\S{2})/,treff=q=>{const G=sosInn(finnTreff(sokTreffer(q),q),sosTreff(q),q);if(G.length)return G;const N=sosInn(finnTreff(Object.assign(n=>nesten(q,n),{feil:true}),q),sosTreff(q,true),q);return N.length||!SOKGJOR.test(q)?N:treff(q.replace(SOKGJOR,''))};
// Hele navnet går foran et lengre navn, også når det lengre er spilt mer: «hades» er Hades før Hades II.
const sokGrad=q=>{const r=sosNorm(q);return n=>{if(n.toLowerCase()===q)return 3;const t=sokNavn(n).t;return r&&(t===' '+r||t.endsWith('  '+r))?2:begynner(q,n)||r&&t.startsWith(' '+r)?1:0}};
/* ---------- Spill ---------- */
const sokSist=n=>{const s=gameSess().findLast(x=>x.n===n);return s?`Last one ${near(dagerSiden(key(s.s))).replace(/^[TY]/,c=>c.toLowerCase())}`:''},sokKort=x=>samling().some(g=>g.n===x.m&&g.m>=600)?aaretsKort(x.m):null;
// Valgene er de samme som når du høyreklikker på spillet.
function sokValg(x){const k=sokKort(x),u=x.m?span(6,0,'a:'+x.m):0;return menyValg(x).map(([i,t,f])=>[sokSy(i),t,t==='Open its card'&&k?rang(k.m)[0]:t==='See its stats'&&u>=1?dur(u)+' this past week':'',f])}
function spillUnder(x){
  const H=[],k=sokKort(x),o=x.m?sokSist(x.m):'',r=(i,t,h,f)=>H.push([ic(i),t,h,f,{under:true}]);if(x.v&&x.s==='ok'&&!kjorer(x))r('play',x.v.b==='HoYoPlay'?'Open HoYoPlay':'Play','',()=>startSpill(x));
  if(o)r('history','Sessions',o,()=>BDO.spillokt(x.id));if(k)r('layers','Card',rang(k.m)[0],()=>VDO.tilkort(x.m));if(!o&&iKo(x)<0)r('list','Add to Up next','',()=>leggIKo(x.n));return H;
}
/* ---------- Sidene og innstillingene ---------- */
const SOKSIDER=()=>[...PAGES.map(p=>[p[1],p[2],'',gaaTil(p[0])]),['Next','circle-check','Overview',gaaTil('next')],['Your week','calendar','Overview',gaaTil('uka')],['Coming up','calendar-days','Cards',gaaTil('snart')],['What stands out','sparkles','Overview',gaaTil('utenom')],['Version history','history','Settings',gaaTil('versjoner')],['Your hunt','layers','Cards',()=>tilRamme('hunt')],['Frames','layers','Cards',()=>tilRamme('aar')],['Race to a frame','flag','Cards',()=>tilRamme('race')],['Milestones','flag','Cards',gaaTil('milepaeler')],['Road','route','Cards',gaaTil('veien')],['Program cards','monitor','Cards',gaaTil('progkort')],['Artist cards','mic-vocal','Cards',gaaTil('artkort')],['Album','book-open','Cards',gaaTil('albumet')],...yKlare().map(y=>[yNavn(y),'sparkles','Games',()=>aarApne(y)]),...(own&&!demo?[['New project','plus','AI',npApne]]:[]),['All stats','chart-column','Stats',gaaTil('stats')],...(pqKan()?[['Achievements','trophy','Stats',gaaTil('prest')]]:[]),['Compare','versus','Stats',gaaTil('to')],['Two months','calendar','Compare',()=>CMPDO.cmvis('mnd')],
  ...[['bib','Library','layout-grid'],['ko','Up next','list'],['tid','Time and stats','chart-line']].map(([k,n,i])=>[n,i,'Games',()=>{sfane=k;gaaTil('spill')()}]),
  ['Screenshots','image','Clips',()=>clGaa('bilde')],['Add purchase','coins','Spending',()=>pzSkjema()],['Battle passes','ticket','Gacha',gaaTil('gacha')],['Dailies','star','Gacha',gaaTil('gacha')],['Events','calendar','Gacha',gaaTil('gacha')],
  ...UFALLE.filter(k=>k!=='fantasy'||!utfSkjult(k)).map(k=>[k,UTFNAVN[k],UFIKON[k]]).map(([k,n,i])=>[n,i,'Arcade',()=>{DO.fane(k);gaaTil('challenges')()}]),...undSok()];
// Sidene på norsk, hele ordet først: ordene talen kjenner (TLKSIDE i talekom.js), og noen til. Ordet må være begynnelsen av ett av dem.
const SOKORD={Overview:['forside'],Games:['spill'],Spending:['penger','kostnader'],Screenshots:['bilder'],Events:['kalender','banner','bannere'],Settings:['instillinger'],Dailies:['daglige'],'Version history':['versjoner','nyheter']},sokSideord=(n,r)=>{const O=r.length>2?[...(TLKSIDE[n]||[]),...(SOKORD[n]||[])]:[];return O.includes(r)?2:O.some(o=>o.startsWith(r))?1:0};
// Navnene på innstillingene leses fra siden selv, så de alltid er de samme.
// Hver rad i Settings med delen den står i, også delene som ikke er framme.
// Radene i Settings leses én gang, og huskes til søket lukkes (sokInnA). sokInnD er delene selv, når ingen side har det samme navnet.
let sokInnL=null,sokInnD=[],sokInnT=0,sokInnA=false;
function sokInnst(){const åpent=$('sf').classList.contains('stor'),nytt=sokInnL&&(sokInnA&&åpent||Math.abs(Date.now()-sokInnT)<2e4);sokInnA=åpent;if(nytt)return sokInnL;sokInnT=Date.now();salV.clear();const D=innstDeler(),med=([n,d])=>[n,d,idOrdL(n),idSyn(n),idOrdL(d)];sokInnD=D.filter(d=>!d.u&&d.i&&!PAGES.some(p=>p[1]===d.n)).map(d=>med([d.n,'']));return sokInnL=D.flatMap(d=>{const t=document.createElement('template');t.innerHTML=d.html;return[...t.content.querySelectorAll('.row,.vav')].map(r=>[r.querySelector('label,b')?.textContent.trim(),r]).filter(x=>x[0]).map(([n,r])=>[...med([n,d.n]),salBryter(r)])})}
// Innstillingene som passer, best treff først. De samme ordene som i Settings (IDORD i innstdel.js). Bare navnet på delen er ikke nok. m.feil: ordet er skrevet feil, og da prøves de andre ordene også.
function sokInnTreff(m,q){const R=sokInnst(),X=[...sokInnD,...R].filter(x=>!skjultSpill(x[0])),L=O=>O.length?X.map(x=>{const[p,best]=idPoeng(O,x[2],x[3],x[4]);return[best<3?p:m(x[0])||m.feil&&x[3].some(w=>m(w))?4:9,x]}).filter(x=>x[0]<9).sort((a,b)=>a[0]-b[0]):[];let T=[];for(const O of idSpor(q))if(!T.length)T=L(O);return T}
const tilInnst=(n,del)=>()=>{if(!del){ylV=null;velgDel(n);return gaaTil('innstillinger')()}ylV=null;velgDel(del);gaaTil('innstillinger')();let i=0;const finnRad=()=>{const r=[...document.querySelectorAll(':is(.set,.evgr) :is(.row,.vav)')].find(r=>r.querySelector('label,b')?.textContent.trim()===n);if(!r)return ++i<20?setTimeout(finnRad,50):0;if(r.hidden){if(r.dataset.oqd)oqDelVis(r.dataset.oqd);else{vnvAapne();return finnRad()}}r.scrollIntoView({block:'center'});r.classList.add('lys');setTimeout(()=>r.classList.remove('lys'),2500)};setTimeout(finnRad,30)};
/* ---------- Programmer og grupper ---------- */
const apentNaa=a=>erApen({n:a.n,u:a.u||'app:'+a.id})?'Open now':'';
const progRad=(n,u,b,h,f)=>[b,n,h,f,{pluss:{n,u},valg:()=>[[sokSy('play'),'Open','',f],...(own&&erApen({n,u})?[[sokSy('maximize'),'Go to its window','',()=>hopp(n)]]:[]),festetSom(u,n)?[sokSy('x'),'Unpin from Shortcuts','',()=>DO.dellink(festetSom(u,n).id)]:[sokSy('plus'),'Pin to Shortcuts','',()=>festFra({n,u})],...(has(store.apps,n)?progValg(n).map(([i,t,g])=>[sokSy(i),t,'',g]):[])]}];
// «Uninstall Valheim» ligger også i startmenyen, men skal ikke stå foran programmene.
const avinst=a=>/^uninstall\b/i.test(a.n);
function finnTreff(m,q){
  const S=nSkjult(),grad=sokGrad(q),qn=sosNorm(q),qb=sosBrett(qn),L=store.links.filter((l,i,A)=>m(l.n)&&A.findIndex(x=>x.u===l.u)===i&&!S(l.n)&&!S(snProg(l))),B=bibliotek().filter(x=>m(x.n)&&!S(x.n)&&!S(x.m||x.n)&&(x.min>=1||x.k.length)).map(x=>[x,grad(x.n)]).sort(([a,i],[b,j])=>j-i||b.min-a.min||b.sist-a.sist).map(x=>x[0]),X=B.slice(0,sokN(4)),sett=new Set([...L.map(l=>likt(snProg(l))),...B.flatMap(navnene)]),
    G=X.map(x=>[spillIko(x),x.n,x.min>=1?timerTekst(x.min):'Not played yet',tilSide(sideFor(x)),{valg:()=>sokValg(x),sp:x}]);if(B.length===1&&!sokPlass())G.push(...spillUnder(B[0]));
  // Gruppens eget ord, skrevet helt likt, står aller først. Ellers står gruppene sist blant det som kan åpnes.
  const gRad=g=>[sokSy('play'),vis(g),`Opens ${fl(aapnes(g).length,'program')}`,()=>openAll(g)],ord=grpNavn().filter(g=>grp(g).ord&&likt(grp(g).ord)===likt(q)&&aapnes(g).length),grupper=grpNavn().filter(g=>!ord.includes(g)&&m(vis(g))&&aapnes(g).length).slice(0,2).map(gRad);
  const I=sokInnTreff(m,q),[KA,KK]=sknTreff(m,q),[BK,BA]=skbTreff(m,q),ut=salInn([['Your word',ord.map(gRad)],['Games',G],['Open',[...L.filter(l=>!erSide(l)&&!B.some(x=>navnene(x).includes(likt(snProg(l))))).map(l=>progRad(l.n,l.u,lenkeIko(l),erApen(l)?'Open now':'',()=>launch(l))),...start.filter(a=>m(a.n)&&!sett.has(likt(a.n))&&!S(a.n)).sort((a,b)=>avinst(a)-avinst(b)).map(a=>progRad(a.n,'app:'+a.id,ico(a.n),apentNaa(a),()=>launch({n:a.n,u:'app:'+a.id})))].slice(0,sokN(5)-grupper.length).concat(grupper)],
    ['Characters',KA],['Fights',BK],['Go to',BA],['Clips',[...KK,...sklTreff(m,q)]],['Artists',artTreff(n=>m(n)||!!qn&&sokNavn(n).t.includes(qn))],['Achievements',prTreff(m)],['Screenshots',sbTreff(m)],['Pages and settings',[...SOKSIDER().map((p,i,A)=>[p,m(p[0])||p[0]==='Arcade'&&m('Challenges')||p[0]==='World'&&m('Across Norway')?3:A.findIndex(x=>x[0]===p[0])===i?sokSideord(p[0],qb):0]).filter(x=>x[1]).sort((a,b)=>b[1]-a[1]).map(([[n,i,h,f]])=>[sokSy(i),n,h,f]),...I.map(([,x])=>salRad(x,tilInnst(x[0],x[1])))].slice(0,sokN(4))]],m,q).filter(g=>g[1].length);
  // «lys» er et helt ord for Appearance, men bare midt inne i «Disco Elysium». Da står innstillingen først. Det samme gjelder en side som heter akkurat det, som AI.
  const K=idOrdL(q),helt=q.length>2&&I[0]?.[0]<3&&K.every(o=>I[0][1].slice(2,4).flat().includes(o)),starter=g=>g[0]!=='Your word'&&g[1].some(h=>idOrdL(h[1]).some(w=>w.startsWith(K[0])));
  // «league» er hele navnet på League, men bare det siste ordet i «Rocket League». Et spill som begynner med det, som League of Legends, står fortsatt først.
  const P=ut.at(-1),side=likt(P?.[1][0]?.[1]||'')===likt(q),foer=ut.slice(0,-1);return P?.[0]==='Pages and settings'&&(side||helt&&[P[1][0][2],P[1][0][4]?.to||''].some(t=>t.startsWith('Settings')))&&!foer.some(g=>g[0]==='Your word'||(side?g[1].some(h=>likt(h[1]).startsWith(likt(q))):starter(g)))?[P,...ut.slice(0,-1)]:ut;
}
/* ---------- På nettet. Ingenting sendes ut før du velger raden. ---------- */
const SOKNETT=[['YouTube','https://www.youtube.com/results?search_query='],['Google','https://www.google.com/search?q='],['Reddit','https://www.reddit.com/search/?q=']],sokNettR=q=>SOKNETT.map(([n,u])=>[ico(n),n,'',()=>launch({n,u:u+encodeURIComponent(q)})]);
const nettDel=(q,noe)=>['On the web',noe?[[sokSy('globe'),`Search the web for “${q}”`,'YouTube, Google or Reddit',()=>sokInn({ikon:sokSy('globe'),navn:q,H:sokNettR(q),sp:'Where do you want to search?'}),{bli:true}]]:sokNettR(q)];
/* ---------- Før du skriver noe ---------- */
// Programmene med et vindu åpent, de du bruker mest i dag først. Bare navnet på programmet vises, aldri tittelen.
function apneProg(){
  if(demo)return['Google Chrome','Discord','Spotify','Visual Studio Code'];const S=nSkjult(),N=new Map;for(const n of Object.keys(store.apps)){const f=filnavn(n);if(f&&VINDU.has(f)&&!S(n)&&!/^(alt mulig|maya|electron|explorer|applicationframehost)$/.test(f)&&!SKIP.test(f))N.set(n,mins(0,'a:'+n))}return rank(N).map(x=>x[0]);
}
const apneNaa=()=>apneProg().slice(0,5);
const hopp=n=>{if(demo)return say(`In the app on your PC, ${n} would come to the front.`);desk.fs.writeFile('hopp:',filnavn(n)).catch(()=>say(`Couldn’t find the window of ${vis(n)}. It may have been closed.`))};
const morkNaa=()=>getComputedStyle(document.documentElement).colorScheme.includes('dark')&&!/light/.test(getComputedStyle(document.documentElement).colorScheme)||document.documentElement.dataset.theme==='dark'||!document.documentElement.dataset.theme&&matchMedia('(prefers-color-scheme:dark)').matches;
function tomtSok(){
  const uke=group(6,0,'c:Spill','a'),S=nSkjult(),N=[...new Set(gameSess().map(x=>x.n).reverse())].filter(n=>!S(n)).slice(0,3),A=apneNaa(),q=night(),mork=morkNaa();
  return[...askRader(),
    ['Do something',[...(q?[[ic('play'),`Open ${vis(q)}`,'',()=>openAll(q)]]:[]),...(own?[[ic('sparkles'),'New AI chat','',()=>nyApne()]]:[]),[ic('plus'),'Add to Shortcuts','',()=>linkForm()],[ic(mork?'sun':'moon'),mork?'Switch to light':'Switch to dark','',()=>temaNaa(mork?'light':'dark')],...(own?[[ic('download'),'Save a copy','',()=>DO.export()]]:[])].slice(0,4),'svg4'],
    ...(A.length?[['Open now',A.map(n=>[ico(n),vis(n),'',()=>hopp(n)]),'svn']]:[]),...(sqbSiste()||(N.length?[['Played lately',N.map(n=>[ico(n),vis(n),uke.get(n)>=1?dur(uke.get(n))+' this past week':'',tilSide(n),{valg:()=>sokValg(medNavn(n)),sp:medNavn(n)}])]]:[]))];
}
/* ---------- Fest et program fra søket ---------- */
function festFra({n,u}){if(festetSom(u,n))return say(`${vis(n)} is already pinned.`);if(venterPåFil())return;festNy({n,u});say(`Pinned ${vis(n)}.`,true)}
