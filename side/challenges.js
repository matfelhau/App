/* Challenges. Game Market: prisen på et spill følger minuttene du spiller. Settes inn foran app.js av build.py. */
// Til og med dagen i store.nykurs: poengene bak prisen faller 7 % hver dag og stiger 0,1 per minutt. Etter den gjelder borskurs.js. Bare handlene lagres: store.market=[[tid, spill, antall (minus er salg), pris]]. Resten regnes ut.
const COINS=1000,PRIS=(s,min)=>s*.93+min*.1;
let aksje='',mvis='t';
// Slettes et spill, forsvinner handlene med det. Var gevinsten alt brukt på andre spill, kvitteres den, så saldoen aldri blir under null.
const kvittet=s=>s.mkvitt>0&&Number.isFinite(s.mkvitt)?s.mkvitt:0;
const mkBelop=h=>utbRad(h)&&!h[2]?h[3]:-h[2]*h[3]; // det en rad gjør med det du har å bruke
// Saldoen slik den gikk: slutt er det du har nå, og lav er det laveste under null. Alt som skjer i samme øyeblikk, regnes som ett, for et lån og kjøpet det går til, har samme tid.
function mkSaldo(s){const inn=Object.entries(s.mynt?.u||{}).flatMap(([w,u])=>u.d.map((c,j)=>[+from(pluss(w,j)),c])),R=[...(Array.isArray(s.market)?s.market:[]).map(h=>[h[0],mkBelop(h)]),...inn,...fiRader(s),...bnkRader(s)].sort((x,y)=>x[0]-y[0]);let v=COINS+kvittet(s),lav=0;R.forEach(([t,b],i)=>{v+=b;if(R[i+1]?.[0]!==t)lav=Math.min(lav,v)});return{slutt:v,lav}}
// før er saldoen før slettingen. Bare det slettingen selv gjorde, kvitteres, og du får aldri mer enn du hadde.
function mkKvitt(s,før){const{slutt,lav}=mkSaldo(s),m=Math.max(-slutt,Math.min(før.lav-lav,før.slutt-slutt));if(m>1e-6)s.mkvitt=kvittet(s)+m}
const handler=()=>Array.isArray(store.market)?store.market:[];
// Et register over rader med tid, så summen fram til et øyeblikk ikke går gjennom alle radene. Det legges sammen i samme rekkefølge som i listen, så svaret er likt til siste siffer, også når en rad ikke står etter tiden.
// S[i] er summen av de i første. F er den seneste tiden til og med hver rad, og E den tidligeste fra og med.
function hrLag(T,A){const n=T.length,S=[0],F=[],E=Array(n);for(let i=0;i<n;i++){S.push(S[i]+A[i]);F.push(i&&F[i-1]>T[i]?F[i-1]:T[i])}for(let i=n-1;i>=0;i--)E[i]=i<n-1&&E[i+1]<T[i]?E[i+1]:T[i];return{T,A,S,F,E}}
const hrPlass=(L,til)=>{let a=0,b=L.length;while(a<b){const i=a+b>>1;if(L[i]<til)a=i+1;else b=i}return a};
function hrSum(r,til){if(!r)return 0;const a=hrPlass(r.F,til),b=hrPlass(r.E,til);let s=r.S[a];for(let i=a;i<b;i++)if(r.T[i]<til)s+=r.A[i];return s}
// Den samme summen når spørsmålene kommer i rekkefølge etter tiden: da holder det å gå videre fra forrige svar. f gjør om summen, og kalles bare når den er en annen.
function hrLoper(r,f=s=>s){if(!r)return()=>f(0);const n=r.T.length;let a=0,b=0,sist=-1,v;return til=>{while(a<n&&r.F[a]<til)a++;while(b<n&&r.E[b]<til)b++;if(a===b&&a===sist)return v;let s=r.S[a];for(let i=a;i<b;i++)if(r.T[i]<til)s+=r.A[i];sist=a===b?a:-1;return v=f(s)}}
const hrRader=L=>hrLag(L.map(x=>x[0]),L.map(x=>x[1]));
// Registeret over handlene lever bare til koden som kjører, er ferdig, eller til listen er en annen eller lengre. Det som endrer en rad der den står, må kalle hrNy.
let hrMinne=null;const hrNy=()=>{hrMinne=null};
function hrHandler(){
  const H=handler();if(hrMinne?.H===H&&hrMinne.n===H.length)return hrMinne;const R=new Map;for(const h of H){let L=R.get(h[1]);if(!L)R.set(h[1],L=[]);L.push(h)}
  if(!hrMinne)queueMicrotask(hrNy);return hrMinne={H,n:H.length,R,G:new Map,alt:null};
}
const hrAv=g=>{const m=hrHandler();let r=m.G.get(g);if(!r){const L=m.R.get(g);if(!L)return null;m.G.set(g,r=hrLag(L.map(h=>h[0]),L.map(h=>h[2])))}return r},hrRad=g=>hrHandler().R.get(g)||[],hrAlt=()=>{const m=hrHandler();return m.alt||=hrLag(m.H.map(h=>h[0]),m.H.map(mkBelop))};
// Prisene hviler på dager PC-en aldri var på. store.hvile er dagen regelen kom, og dagene før den står som de er. Har MAYA vært satt på pause, var PC-en på. Dager du har satt Days in a row på pause, hviler prisene også, om du ikke spilte.
const hviler=k=>typeof store.hvile==='string'&&k>=store.hvile&&k<key(Date.now())&&(!has(store.days,k)&&!store.pausedag?.includes(k)||rpPaa(k)&&mins(-until(k),'c:Spill')<1);
// Mens siden tegnes, brukes de samme prisene hele veien. En handel eller en annen lagring midt i gir nye.
const kurser=()=>bibBuf?bibBuf.P||=kursLag():kursLag();
const kursLag=()=>{const G=kursGang();for(;;){const r=G.next();if(r.done)return r.value}};
// Stopper ved hver yield, så det kan gjøres i små biter (lmVarm i markedet.js). Med varm er den ferdig når dagene til og med i går er husket.
function* kursGang(varm){ // pris per dag for hvert spill, fra første dag med måling til i dag
  const n=Math.max(0,age())+1,K=new Map,N=Array.from({length:n},(_,i)=>dagNk(n-1-i)),D=N.map(k=>store.days[k]?.a||{}),R=N.map(hviler);
  const f=dagdel(Date.now()),ny=bkDager(n);K.fra=new Map;K.st=new Map;K.uspilt=new Set;K.spfra=new Map;K.min=new Map;K.kon=new Map;K.hv=R.map(x=>+x).join('');const GG=new Map,NT=ntDager(),MB=mxBors(n),DM=MB.size&&ny?ny.D.map(x=>!x?x:mxStille(x.k)?{...x,av:true}:x.st?{...x,fra:mxForste(x.k)}:x):null;K.mxAv=DM?DM.slice(ny.i0,-1).map(x=>+x.av).join(''):'';K.mxFra=DM?DM.slice(ny.i0,-1).map(x=>x.fra||''):[]; // dagen i dag er ikke ferdig, så bare en del av fallet er kommet
  // Minuttene hver dag for hvert navn, og dagene der noe var åpent uten å ligge foran. Alle andre dager er null, og regnes ikke.
  const MM=new Map,AP=[];for(let i=0;i<n;i++){for(const g of Object.keys(D[i])){let M=MM.get(g);if(!M)MM.set(g,M=Array(n).fill(0));M[i]=D[i][g]}const a=ny&&i>=ny.i0&&bkApenPaa(N[i])&&store.days[N[i]]?.aap;if(a)AP.push([i,a])}
  for(const g of new Set([...MM.keys(),...NT.keys(),...MB.keys()].filter(g=>!nettSp(g)||NT.has(g)))){let s=0,tot=0,fra=-1;const mb=MB.get(g),nt=!!mb||NT.has(g),nett=nettSp(g),ni=mb?mb.i:nt?Math.max(0,n-1-dgSiden(NT.get(g))):0,bunn=nt?BK.NY:10,M=mb?mb.M:MM.get(g)||Array(n).fill(0),P=Array(n).fill(0);if(nett)M.fill(0,0,ni);for(let i=0;i<n;i++){const m=M[i];tot+=m;if(m>0&&fra<0)fra=i;if(!ny||i<ny.i0)P[i]=i===n-1?bunn+s*(1-.07*f)+m*.1:bunn+(s=R[i]?s:PRIS(s,m))}if(tot<1&&!nt)continue;if(tot<1&&!mb)K.uspilt.add(g);if(nt){const i=ni;if(nett)K.spfra.set(g,Math.max(fra<0?i:fra,n-1-dgSiden(NETTFRA)));else if(!mb&&fra>i&&NT.get(g)>=NTSP)K.spfra.set(g,fra);if(fra<0||i<fra)fra=ny?Math.max(i,Math.min(ny.i0,fra<0?n:fra)):i}K.set(g,P);K.min.set(g,M);K.fra.set(g,fra);if(ny){let MA=M;for(const[i,a]of AP)if(has(a,g)){if(MA===M)MA=M.slice();MA[i]+=bkTillegg(g,N[i])}const G=bkGang(g,MA,P,ny.i0,fra,mb?DM:ny.D,f);G.M=M;G.MA=MA;GG.set(g,G);K.kon.set(g,G.kon);K.st.set(g,G.T)}}
  if(ny)yield*lmGang(K,GG,ny,n,varm);if(varm)return;for(const g of MB.keys()){const P=K.get(g),f=mxF(g);if(!P)continue;for(let i=0;i<n;i++)P[i]*=f;P.ny=BK.NY*f} // regnet som et spill, vist i sin egen størrelse
  for(const[g,L]of K.kon)if(!L.length)K.kon.delete(g);
  K.gml=ny&&lmHusk?`${n}|${R.map(x=>x?1:0).join('')}`:'';
  return inKurser(fnKurser(K,n),n);
}
const eierTall=s=>Number.isInteger(s)?s:Math.abs(s)<1e-6?0:Math.round(s*1e9)/1e9,eier=(g,til=Infinity)=>eierTall(hrSum(hrAv(g),til)),ubrukt=(til=Infinity,firma=fiSum(til),bank=bnkSum(til),handlet=hrSum(hrAlt(),til))=>COINS+kvittet(store)+myInn(til)+firma+bank+handlet;
const naa=(K,g)=>Math.round((K.get(g)?.at(-1)??10)*1000)/1000,verdi=K=>ubrukt()+fiVerdi(K)-bnkGjeld()+[...new Set(handler().map(h=>h[1]))].reduce((s,g)=>s+eier(g)*naa(K,g),0);
// Klokka på PC-en står bak dagene som alt er målt. Da er prisene fra en annen tid, og ingenting kan kjøpes, selges eller lånes. Én dag foran kan være en reise eller en klokke som var feil, så det må være minst tre.
// En handel litt fram i tid sier det samme, ellers kunne klokka stilles fram og tilbake om igjen. Er den over fire dager fram, var det klokka som sto feil da, og markedet låses ikke for det.
const klBak=(nå=Date.now())=>{if(handler().some(h=>h[0]>nå+36e5&&h[0]<nå+3456e5))return true;const i=key(nå);let n=0;for(const k in store.days)if(k>i&&++n>2)return true;return false},klStopp=()=>klBak()&&(say('The clock on this PC is behind. Set it right first.',false,'Undo',{slag:'feil'}),true);
// Gikk det konkurs ved midnatt, er andelene alt tapt, også før sjekken har skrevet raden. Et salg da ville tatt dem to ganger, og et kjøp ville gått til prisen fra i går.
function handle(g,a,K=kurser()){if(knBorte(K,g)){knSist=0;knSjekk();return false}const p=bsPris(K,g);if(klBak()||!a||a>0&&!(p>0)||a>0&&a*p>ubrukt()+1e-6||a<0&&-a>eier(g)+1e-9)return false;if(!Array.isArray(store.market))store.market=[];store.market.push([Date.now(),g,a,p]);if(a<0)bnkSolgt(g,p);save();return true}
// Slås to spill sammen, eller slettes timene til ett, regnes prisene på nytt fra første dag. Da deles andelene om, som en aksjesplitt: det du har er verdt det samme, og det hver handel kostet står. Utbytte som ble coins, har ingen andeler og røres ikke. Raden som tok andelene i en konkurs, følger handlene før den, og de står.
function mkSplitt(gjor){
  const H=handler().map(h=>[h,h[1]]);if(demo||!H.length)return gjor();const K=kurser();gjor();const N=kurser(),M=new Set(handler());
  for(const[h,g]of H){if(!M.has(h)||!K.has(g)||!N.has(h[1])||!naa(K,g)||!naa(N,h[1])||knTapt(K,g,h[0])||/^x\d/.test(h[4]||''))continue;const f=naa(K,g)/naa(N,h[1]);if(h[2]&&Math.abs(f-1)>1e-6){h[2]*=f;h[3]/=f}}hrNy();
}
// Et spill som skjules eller får en annen type, forlater markedet. Andelene selges til siste pris.
function ryddMarked(K){if(undone?.spill)return;ntRydd();fnRydd(K);for(const g of new Set(handler().map(h=>h[1])))if(eier(g)>0&&!omsettes(g)){const n=eier(g);bsLaas=null;if(handle(g,-n,K))say(`${mkVis(g)} left the market. Your ${fl(n,'share')} sold for ${nf(n*naa(K,g))} coins.`)}for(const g of Object.keys(selgved()))if(!eier(g)&&!selgved()[g].av){selgved()[g].av=true;dirty=true}}
const pst=(a,b)=>{const p=(a/b-1)*100;return`<span class="${p>=.05?'opp':p<=-.05?'ned':''}">${p>=.05?'+':p<=-.05?'−':''}${Math.abs(p).toFixed(1)}%</span>`},NFF=new Map,nfast=(x,d)=>{let f=NFF.get(d);if(!f)NFF.set(d,f=new Intl.NumberFormat('en-GB',{minimumFractionDigits:d,maximumFractionDigits:d}));return f.format(x)},ett=x=>nfast(x,1);
// P er verdier, én per dag, der den siste er i dag.
function kurve(P,hva,des){
  if(P.length<2)P=[P[0],P[0]];const n=P.length,lo=Math.min(...P),hi=Math.max(...P),st=[1,2,5,10,20,25,50,100,200,250,500,1000,2000,5000].find(s=>Math.max(des?hi:hi-lo,hi*.1,1)/s<=4)||1e4,A=des?0:Math.max(0,Math.floor(lo/st-.01)*st),Y=Math.max(A+st,Math.ceil(hi/st)*st),x=i=>i/(n-1)*100,y=v=>100-(v-A)/(Y-A)*100,Q=P.map((v,i)=>[x(i),y(v)]),w=$('main').clientWidth||900,ev=Math.max(1,Math.ceil(n/((w>940?w-460:w-110)/90))),ny=n===2&&P[0]===P[1];
  return`<div id="plot">${Array.from({length:Math.round((Y-A)/st)+1},(_,i)=>`<div class="gl" style="bottom:${i*st/(Y-A)*100}%"><em>${nf(A+i*st)}</em></div>`).join('')}
  <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="fade" x1="0" y1="0" x2="0" y2="1"><stop stop-color="var(--acc)" stop-opacity=".2"/><stop offset="1" stop-color="var(--acc)" stop-opacity="0"/></linearGradient></defs>${A?'':`<path d="${curve(Q)}L100 100L0 100Z" fill="url(#fade)"/>`}<path class="c" d="${curve(Q)}"/></svg>
  ${P.map((v,i)=>ny&&!i?'':`<button class="col" data-do="ukokt" data-id="${key(dayAt(n-1-i))}" aria-label="${near(n-1-i)}, ${des?ett(v):nf(v)}. See the day in Sessions" style="left:${x(i)}%;width:${Math.min(16,100/(n-1))}%" data-tip="${esc(`${near(n-1-i)}\n${hva}\t${des?ett(v):nf(v)}`)}"><u style="top:${y(v)}%"></u>${(n-1-i)%ev?'':`<s>${near(n-1-i)}</s>`}</button>`).join('')}</div>`;
}
function marked(){
  const K=kurser(),pr=mvis==='p',mu=mvis==='m',ix=mvis==='x';ryddMarked(K);oyBe();const G=[...K.keys()].filter(g=>mu?mxEr(g):pr?!mxEr(g)&&!fnEr(g)&&!inEr(g)&&!['Spill',HIDE].includes(catOf(g)):catOf(g)==='Spill').filter(g=>(!mkSkjult(g)||eier(g)>0)&&!knBorte(K,g)).sort((a,b)=>naa(K,b)-naa(K,a)),H=handler(),igår=g=>knIgår(K.get(g)),V=verdi(K),U=ubrukt();
  const under=mu?'Artists and songs, as shares':pr?'Your programs and websites, as shares':ix?'Many games or programs, one price':'Your games, as shares',side=mvis==='c',led=mvis==='l',topp=gmsFaner(K,G);
  if(mvis==='f')return[under,fiSide(K),topp];if(led&&ldrApen){const D=ldrTavle(K),o=ldrDen(D);if(o)return[under,ldrEn(K,D,o),topp]}
  if(!ix&&!side&&!led){
    if(!G.includes(aksje)&&!(K.has(aksje)&&knBorte(K,aksje)&&mkSlag(aksje)===(mu?'m':pr?'p':'t')&&catOf(aksje)!==HIDE&&!mkSkjult(aksje)))aksje=pr&&G.find(g=>ktType(g)&&ktEgen(K,g))||G[0]||'';if(bsMed&&!K.has(bsMed))bsMed='';
    if(aksje)prisStart();return[under,bnkSide()||gmsSide(K,G),topp];
  }
  // Hva coins har gjort siden midnatt.
  const før=ubrukt(+dayAt(0))+fiVerdi(K,1)-bnkGjeld(+dayAt(0))+[...new Set(H.map(h=>h[1]))].reduce((s,g)=>s+eier(g,+dayAt(0))*igår(g),0),iDag=V-før;
  const uka=myUka(),spill=uka>=.5?`<span class="opp">+${mtal(uka)}</span> ${loOrd()} this week`:'Coins you have not used',niv=cnNiva(K),S=side?coinside(K,niv):null,D=led?ldrTavle(K):null,mot=(d,hvem)=>Math.abs(d)<.5?`Even with ${hvem}`:`${d>0?'Ahead of':'Behind'} ${hvem}`;
  return[under,(ix?'':kpi([...cnBokser({...cnHar(K),tom:'Buy a game to get started'},spill,niv?cnMerke(niv)+' ':'',iDag),led?ldrKort(D):S.M?(d=>['versus','or','MAYA',`<span class="${fkl(d)}">${fmynt(d)}</span>`,'',`${mot(d,'MAYA')}, until ${until(store.maya.slutt)<=0?'tonight':fmt(from(store.maya.slutt),SH)}`])(V-S.M.V.at(-1)):(d=>['chart-line','or','The whole market',`<span class="${fkl(d)}">${fmynt(d)}</span>`,'',mot(d,'a bit of every game')])(V-S.B.at(-1))]))+(led?ldrSide(K,D):ix?fsSide(K):S.topp+S.html()),topp];
}
// Fanen som er åpen. «alt» er siden som viser alle.
let fane='alt';try{const f=localStorage.getItem('altmulig-fane');if(['norge','league','market','fantasy'].includes(f))fane=f}catch{}
const velgFane=k=>{fane=k;nLukk();try{localStorage.setItem('altmulig-fane',k)}catch{}};
function utfordringer(){if(fane==='fantasy'&&utfSkjult(fane))velgFane('alt');const[u,h,c='']={alt:utfAlt,norge:norgeside,market:marked,league:ligaside,fantasy:fantasyside}[fane]();return['Arcade',u,c,utfFaner()+(fane==='market'?gmsUnder():'')+h]}
// Kaster rader i datafilen som ikke har riktig form, så én ødelagt rad aldri kan stoppe appen.
function renskUtfordringer(s){
  const tall=Number.isFinite,navn=L=>Array.isArray(L)?[...new Set(L.filter(n=>typeof n==='string'&&n))]:null,dag=u=>typeof u==='string'&&/^\d{4}-\d\d-\d\d$/.test(u),obj=o=>o&&typeof o==='object'&&!Array.isArray(o);
  if(s.market!==undefined)s.market=(Array.isArray(s.market)?s.market:[]).filter(x=>Array.isArray(x)&&tall(x[0])&&typeof x[1]==='string'&&x[1]&&tall(x[2])&&tall(x[3])&&x[3]>=0);
  if(s.serier!==undefined)s.serier=obj(s.serier)?Object.fromEntries(Object.entries(s.serier).filter(([y,L])=>/^\d{4}$/.test(y)&&Array.isArray(L)).map(([y,L])=>[y,L.filter(x=>Array.isArray(x)&&typeof x[0]==='string'&&x[0]&&tall(x[1])).map(x=>[x[0],x[1],+x[2]||0,+x[3]||0])])):{};
  if(s.hvile!==undefined&&!dag(s.hvile))delete s.hvile;bkRensk(s);ntRensk(s);mxRensk(s);renskIndeks(s);renskRegel(s);renskUtlogg(s);renskLinjetall(s);renskTopptall(s);renskFirma(s);renskLaan(s);
  if(s.selgved!==undefined)s.selgved=obj(s.selgved)?Object.fromEntries(Object.entries(s.selgved).filter(([,o])=>obj(o)&&tall(o.p)&&tall(o.t)&&typeof o.opp==='boolean').map(([g,o])=>[g,{p:o.p,opp:o.opp,t:o.t,...(tall(o.h)?{h:o.h}:{}),...(o.n>0&&tall(o.n)?{n:o.n}:{}),...(o.av===true?{av:true}:{})}])):{};
  const l=s.league;if(l===undefined||l===null)return;if(!obj(l)||!dag(l.uke)||!navn(l.lag)||!Array.isArray(l.hist)){s.league=null;return}
  l.lag=navn(l.lag);l.ut=obj(l.ut)?Object.fromEntries(Object.entries(l.ut).filter(([,u])=>dag(u))):{};l.hist=l.hist.filter(h=>obj(h)&&dag(h.u)&&navn(h.L)?.length).map(h=>({...h,L:navn(h.L),m:typeof h.m==='string'?h.m:''})).map(h=>{if(!Array.isArray(h.R)||h.R.length!==h.L.length||!h.R.every(r=>Array.isArray(r)&&r.length===5&&r.every(tall)))delete h.R;if(!has(LHVA,h.h))delete h.h;return h});if(!has(LHVA,l.hva))delete l.hva;
}
// Når to spill blir ett, blir prisen en annen, så reglene for kjøp og salg på pris slås av (krPrisBytt). Navnene fra eldre utgaver går gjennom her hver gang MAYA åpnes, også når det ikke er noe å bytte.
function nyttSpillnavn(s,g,n){const U=s.league?.ut;if(U&&has(U,g)){if(!has(U,n)||U[g]>U[n])U[n]=U[g];delete U[g]}krPrisBytt(s,g,n);vsBytt(s,g,n);if(Array.isArray(s.egne))s.egne=[...new Set(s.egne.map(x=>x===g?n:x))];for(const v of Array.isArray(s.varsler)?s.varsler:[])if(v?.n===g){v.n=n;for(const k of['T','s'])if(typeof v[k]==='string')v[k]=v[k].split(g).join(n)}if(s.varselMinne?.r&&has(s.varselMinne.r,g))delete s.varselMinne.r[g];fnNavn(s,g,n);bkNavn(s,g,n);inBytt(s,g,n);krBytt(s,g,n);fiBytt(s,g,n);utbNavn(s,g,n);ulBytt(s,g,n);if(s.maya?.f?.[0]===g)s.maya.f[0]=n;mesterNavn(s,g,n);cupNavn(s,g,n);kortMerNavn(s,g,n);const F=s.fantasy,bytt=L=>Array.isArray(L)?[...new Set(L.map(x=>x===g?n:x))]:L;if(F&&typeof F==='object'){F.lag=bytt(F.lag);F.neste=bytt(F.neste);for(const h of Array.isArray(F.hist)?F.hist:[])if(h)h.L=bytt(h.L)}for(const p of Array.isArray(s.pass)?s.pass:[])if(p?.n===g)p.n=n;if(s.jakt?.n===g)s.jakt.n=n;for(const j of Array.isArray(s.jaktmer)?s.jaktmer:[])if(j?.n===g)j.n=n;for(const x of Array.isArray(s.grafer)?s.grafer:[])if(x){x.n=bytt(x.n);if(x.an)x.an=bytt(x.an);if(x.f&&has(x.f,g)){x.f[n]??=x.f[g];delete x.f[g]}}if(Array.isArray(s.par)){for(const x of s.par)if(x)x.n=bytt(Array.isArray(x.n)?x.n.map(q=>typeof q==='string'&&hvLag(q)?hvLagAv(...hvDeler(q).map(y=>y===g?n:y)):q):x.n);renskPar(s)}s.ikkespor=bytt(s.ikkespor);s.korden=bytt(s.korden);if(s.knr&&typeof s.knr==='object')for(const y in s.knr)s.knr[y]=bytt(s.knr[y]);if(s.merker&&has(s.merker,g)){if(!has(s.merker,n))s.merker[n]=s.merker[g];delete s.merker[g]}if(has(s.foer||{},g)){s.foer[n]=Math.max(s.foer[n]||0,s.foer[g]);delete s.foer[g]}if(has(s.steamda?.m||{},g)){loggPluss(s.steamda.m,n,s.steamda.m[g]);delete s.steamda.m[g]}if(has(s.haand||{},g)){s.haand[n]=Math.max(s.haand[n]||0,s.haand[g]);delete s.haand[g]}if(Array.isArray(s.steam))s.steam=[...new Set(s.steam.map(x=>x===g?n:x))];for(const k in s.mnd||{})if(s.mnd[k].n===g)s.mnd[k].n=n;for(const y in s.serier||{}){const L=s.serier[y];serieBytt(s,y,L,g,n)}if(Array.isArray(s.market)){for(const x of s.market)if(x[1]===g)x[1]=n;hrNy()}const l=s.league,b=L=>[...new Set(L.map(x=>x===g?n:x))];if(l&&Array.isArray(l.lag)&&Array.isArray(l.hist)){l.lag=b(l.lag);for(const h of l.hist){if(h.R&&h.L.includes(g)&&h.L.includes(n))delete h.R;h.L=b(h.L);if(h.m===g)h.m=n}}}
const MDO={
  fane:k=>{ufX=null;velgFane(k);if(page!=='challenges')return void(location.hash='challenges');draw();$('main').scrollTo(0,0)},
  mvis:k=>{mvis=k;gmsMeny='';ldrApen='';fnSlutt();inRed=null;inValgt='';draw()},maksje:g=>{gmsMeny='';gmsValgt(g);aksje=g;if(bsMed===g)bsMed='';hnBytt();mvis=mkSlag(g);draw();$('main').scrollTo({top:0,behavior:glRolig()?'auto':'smooth'})}};
