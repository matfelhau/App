/* All musikken du hører på: hver sang Spotify, Apple Music, TIDAL eller YouTube Music som app spiller, når den startet, og hvor lenge den faktisk ble spilt. Settes inn foran start.js av build.py. */
// store.lytt=[[sang, artist, sekunder, album, appen når det ikke var Spotify], …], hver sang én gang per app. Dagen har ly=[nummer i listen, start i sekunder etter midnatt, hørt i sekunder, …], tre tall per avspilling, eldst først.
// En avspilling hører til dagen den begynte. Numrene regnes aldri om, så en dag som hentes fra en kopi, peker fortsatt på riktig sang.
// Måleskriptet spør Windows om sangen, uten innlogging. Alt lagres bare på PC-en. Bare navnet på artisten sendes, til sjangrene i sjanger.js.
const LYMAKS=1e5,LYDAG=1500,LYTEGN=300,LYLANG=35999,lyPaa=()=>!store.lyttav,lyAppen=m=>['Apple Music','TIDAL','YouTube Music'].includes(m.ap)?m.ap:'Spotify',lyMed=m=>lyPaa()&&catOf(lyAppen(m))!==HIDE;let lySist=null,lyGml=false,lyNr=0,lyNy=false,lyStum=null,lyApp={},lyLest=false;
// Et navn kuttes aldri midt i et tegn, og é er det samme tegnet uansett hvordan appen skriver det.
const lyHel=v=>v.replace(/[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/g,'').trim(),lyRen=v=>lyHel(String(v||'').normalize('NFC').replace(/\s+/g,' ').trim().slice(0,LYTEGN));
// Navn ble kuttet etter 120 tegn før 0.117.0. Kommer hele navnet nå, er det den samme sangen.
const lyLikt=(s,t)=>s===t||t.length>s.length&&s.length>=115&&s.length<=120&&t.startsWith(s);
// Reklamen i Spotify har Spotify eller ingenting som artist, eller annonsøren og ikke noe album.
const lyReklame=m=>{const t=lyRen(m.t),a=lyRen(m.a);return lyAppen(m)==='Spotify'&&(['Spotify','Advertisement'].includes(a)||t==='Advertisement'&&(!a||!lyRen(m.al)))};
// Så lenge kan det gå mellom to målinger før vi ikke vet om sangen spilte hele tiden. Er det lenger, kan PC-en ha sovet.
const LYHULL=300,LYVET=20;
// lyNr teller hver gang en avspilling blir lengre, også en fra i går som fortsatt går. Musikksiden regner på nytt når den endres.
// Mellom to målinger er det plassen i sangen som teller, ikke klokka. Står den stille, var det pause, og går den mer fram enn klokka, ble det spolt.
// Plassene ligger også i localStorage, bare som tall, så en omstart etter en pause eller spoling ikke gir en ny avspilling. Er avspillingen ikke lagret i data.json, brukes de ikke.
function lyHusk(){if(lyLest)return;lyLest=true;try{const H=JSON.parse(localStorage.getItem('altmulig-lysist')||'{}');for(const ap in H){const x=H[ap];if(Number.isFinite(x?.p)&&Number.isFinite(x.t)&&x.t<=Date.now()+6e4&&store.days[x.k]?.ly?.[x.n]===x.i){lyApp[ap]=x;if(!lySist||x.t>lySist.t)lySist=x}}lyStum=lySist?.m?lySist.t:Number.isFinite(H.stum)?H.stum:null}catch{}}
// Er lyden av eller på null i Windows (dm fra måleskriptet), teller verken tiden eller avspillingen. Plassen flyttes med, så det som gikk stille, ikke legges til når lyden kommer på igjen. Tiden mellom to målinger følger lyden ved den første av dem.
// Plassen skrives også ned her (m:1), ellers ble det stille lagt til når MAYA startet på nytt imens.
function lyStille(er,m,nå,legg){
  const q=lySist,skriv=x=>{lySist=x;lyApp=x?{...lyApp,[x.ap]:x}:{};try{localStorage.setItem('altmulig-lysist',JSON.stringify(x?lyApp:{stum:nå}))}catch{}};
  // Ingen hørbar rad ennå. Husk bare tidspunktet, også når samme sang startet på nytt.
  if(!q)return skriv(null);
  const s=store.lytt?.[q.i],len=s?.[2]||1/0,gikk=Math.max(0,(nå-q.t)/1e3),p0=Math.max(0,+m.p||0),p=Math.min(len,p0>len+5?q.p+(gikk<=35?gikk:LYVET):p0);
  if(!er(s)){if(gikk<=60)legg(q,Math.min(gikk-p,len-q.p));return skriv(null)}
  if(p>=q.p-3)legg(q,Math.min(p-q.p,gikk>LYHULL?LYVET:gikk+2));else if(p<=gikk+3){if(gikk<=60)legg(q,Math.min(gikk-p,len-q.p));return skriv(null)}
  skriv({...q,p,r:p0,t:nå,m:1});
}
// Fortsetter en sang der den var, er det den samme avspillingen: etter en pause, når du spoler, og når en annen app spilte imens. lyApp husker hvor hver app var.
function lySett(m,nå=Date.now()){
  lyNy=false;const t=lyRen(m.t),a=lyRen(m.a),al=lyRen(m.al);let l=Math.round(+m.l)||0,bra=l>0&&l<36e3;if(!lyMed(m)||pauset){lySist=null;return}if(!t||lyReklame(m))return;lyHusk();if(!lySist)lyApp={};const stum=m.dm===1,før=lyStum!==null&&Math.abs(nå-lyStum)<=6e5;lyStum=stum?nå:null;
  const S=store.lytt||=[],ap=lyAppen(m),er=s=>s?.[0]===t&&s[1]===a&&(s[4]||'Spotify')===ap;
  const legg=(x,sek)=>{const L=store.days[x.k]?.ly;if(L?.[x.n]===x.i&&sek>0&&!før){litenDag(x.k);L[x.n+2]=Math.round(Math.min(S[x.i]?.[2]||1/0,LYLANG,L[x.n+2]+sek));lyNr++;dirty=true}};
  if(stum){lyGml=false;lyStille(er,m,nå,legg);return}
  let i=lySist&&er(S[lySist.i])?lySist.i:S.findIndex(er);
  if(i<0&&(t.length>115||a.length>115)){i=S.findIndex(s=>s?.[0]&&lyLikt(s[0],t)&&lyLikt(s[1],a)&&(s[4]||'Spotify')===ap);if(i>=0){S[i]=[t,a,...S[i].slice(2)];LYKAN.delete(S);dirty=true}}
  // Windows kan bytte navnet før plassen og lengden, eller omvendt. Har den nye sangen tallene til den forrige, vet vi ikke plassen ennå. Begynner den forrige på nytt med en annen lengde, venter vi på navnet, men bare én måling.
  const f=lySist?.ap===ap&&nå-lySist.t<=6e4?lySist:null,gått=f?(nå-f.t)/1e3:0;let annen=false,raa=Math.max(0,+m.p||0);
  if(f&&f.l>0&&l>0){if(i!==f.i&&l===f.l&&Math.abs(raa-f.r-gått)<=3){raa=l=0;bra=false}else if(i===f.i&&Math.abs(l-f.l)>1&&raa<=gått+3){if(!lyGml){lyGml=true;return}annen=true}}lyGml=false;
  if(i<0){if(S.length>=LYMAKS)return;i=S.push([t,a,bra?l:0,al,...(ap==='Spotify'?[]:[ap])])-1;dirty=true}
  const s=S[i];if(bra&&!s[2]||al&&!s[3]){S[i]=[t,a,s[2]||(bra?l:0),s[3]||al,...s.slice(4)];dirty=true}
  // En sang du først hørte som singel, flyttes til albumet når du hører den derfra. Det må ha minst to andre sanger du har hørt, ellers kunne en samleplate ta den.
  if(al&&S[i][3]&&S[i][3]!==al&&likN(S[i][3])===likN(t)&&likN(al)!==likN(t)&&S.filter((x,j)=>j!==i&&x?.[1]===a&&x[3]===al).length>1){S[i]=[...S[i]];S[i][3]=al;dirty=true}
  // En gal lengde fra før rettes når Windows sier det samme to ganger.
  if(bra&&f?.i===i&&f.l===l&&Math.abs(S[i][2]-l)>1){S[i]=[...S[i]];S[i][2]=l;dirty=true}
  const len=S[i][2]||1/0,q=lySist,gikk=q?Math.max(0,(nå-q.t)/1e3):1/0,k=key(nå),finnes=x=>x?.i===i&&store.days[x.k]?.ly?.[x.n]===i,r=finnes(q)?q:finnes(lyApp[ap])?lyApp[ap]:null;let p=raa;
  // Noen apper oppgir plassen i hele lista og ikke i sangen, og etter dvale står den langt etter slutten. Da brukes klokka. I et spill er det et halvt minutt mellom målingene.
  if(p>len+5&&(m.ap||r))p=r?r.p+(gikk<=35?gikk:LYVET):0;p=Math.min(len,p);
  const her=(k,n)=>{lySist=lyApp[ap]={k,n,i,p,t:nå,ap,l,r:raa};try{localStorage.setItem('altmulig-lysist',JSON.stringify(lyApp))}catch{}};
  // Står sangen lenger fram enn det har gått tid til å spille, ble den ikke startet på nytt.
  // Plassen etter slutten kommer av dvale, så det er fortsatt den samme avspillingen, også dagen etter.
  const sov=raa>len+5&&!m.ap;if(r&&!annen){const borte=(nå-r.t)/1e3,fram=p>=r.p-3;if(r===q?sov||borte<36e2&&(fram||p>gikk+3)||k===r.k&&fram&&p<=r.p+60:(borte<36e2||k===r.k)&&fram&&p<=r.p+gikk+5){
    const sek=fram?Math.min(p-r.p,gikk>LYHULL?LYVET:gikk+2):gikk<=60?gikk:0;legg(r,sek);if(r!==q&&gikk<=60)legg(q,Math.min(gikk-Math.max(0,sek),(S[q.i]?.[2]||1/0)-q.p));her(r.k,r.n);return}}
  // En ny sang: den forrige fikk spille til den nye begynte. Bytter du app, er den ikke hoppet over.
  if(q&&gikk<=60)legg(q,Math.min(gikk-p,(S[q.i]?.[2]||1/0)-q.p));
  if(q&&!før&&q.i!==i&&gikk<=60&&q.ap===ap)laHopp(q.k,q.i,q.p+Math.max(0,gikk-p),S[q.i]?.[2]);
  // MAYA ble startet på nytt midt i sangen: fortsett på den samme avspillingen, også når den begynte før midnatt.
  if(!q&&!før)for(const d of new Set([k,key(nå-6e5)])){const L=store.days[d]?.ly||[];for(let n=L.length-3,x=0;n>=0&&x<3;n-=3,x++){const h=L[n+2],siden=nå/1e3-+from(d)/1e3-L[n+1]-h;if(L[n]===i&&siden<600&&p>=h-5&&(!x&&d===k||p<=h+Math.max(0,siden)+5)){her(d,n);return}}}
  const d=day(nå),L=d.ly||=[],n=Math.round((nå-+from(k))/1e3);
  // Er det lenge siden forrige måling, vet vi bare at den spiller nå. Plassen i sangen kan være fra før pausen.
  if(L.length>=LYDAG*3)return;const h=før?0:Math.round(Math.min(p,gikk<=60?gikk:15));L.push(i,Math.max(0,n-h),h);laTilfeldig(k,ap);her(k,L.length-3);lyNy=true;dirty=true;
}
function lyTom(s){laMusSlett(s);delete s.lytt;delete s.sjanger;delete s.sjegen;for(const k in s.days||{})if(s.days[k]?.ly!==undefined)delete s.days[k].ly}
// Sletter du tiden til én musikkapp, går bare det den spilte. Raden tømmes og blir stående, for numrene regnes aldri om. Sangene i øktene sier ikke hvilken app de kom fra, så det slås opp her. Står de ikke her, er de fra den gangen bare Spotify ble husket.
function musSlett(s,N){
  const A=['Spotify','Apple Music','TIDAL','YouTube Music'].filter(n=>N.includes(n));if(!A.length)return;if(s===store)lySist=null;
  const S=Array.isArray(s.lytt)?s.lytt:[],vk=x=>x[0]+'\n'+x[1],ut=x=>A.includes(lyAppen({ap:x[4]})),app=S.filter(x=>x?.[0]).reduce((M,x)=>M.set(vk(x),(M.get(vk(x))??true)&&ut(x)),new Map),bort=i=>!S[i]?.[0]||ut(S[i]);
  if(!S.some((x,i)=>!bort(i)))lyTom(s);else{
    for(const k in s.days||{}){const L=s.days[k]?.ly;if(!Array.isArray(L))continue;const M=[];for(let i=0;i+2<L.length;i+=3)if(!bort(L[i]))M.push(L[i],L[i+1],L[i+2]);if(M.length)s.days[k].ly=M;else delete s.days[k].ly}
    laMusSlett(s,bort,A.includes('Spotify'));s.lytt=S.map((x,i)=>bort(i)?['','',0,'']:x);const igjen=new Set(s.lytt.map(x=>sjNokkel(x[1])));for(const a in s.sjanger||{})if(!igjen.has(a))delete s.sjanger[a];for(const a in s.sjegen||{})if(!igjen.has(a))delete s.sjegen[a]}
  // Sanger på økter fra før 0.96 har ikke appen. Er den samme sangen spilt i flere apper, vet vi ikke hvilken det var, og da blir den stående.
  const G=Array.isArray(s.sanger)?s.sanger:[],vekk=G.map(x=>!x||(x[4]?A.includes(x[4]):app.get(vk(x))??A.includes('Spotify')));if(!vekk.includes(false))return moTom(s);if(!vekk.includes(true))return;endrUtenMus(s);
  for(const x of s.sess||[])if(Array.isArray(x?.mu)){const M=[];for(let i=0;i+1<x.mu.length;i+=2)if(vekk[x.mu[i]]===false)M.push(x.mu[i],x.mu[i+1]);if(M.length)x.mu=M;else delete x.mu}
  s.sanger=G.map((x,i)=>vekk[i]?['','']:x);
}
// En skadet rad hentes fra kopien når resten av listen er lik, ellers går bare den. mus er begge listene.
const helSang=x=>Array.isArray(x)&&typeof x[0]==='string'&&typeof x[1]==='string',helMus=s=>['lytt','sanger'].every(f=>s[f]===undefined||Array.isArray(s[f])&&s[f].every(helSang));
function reddMus(s,K){
  for(const f of['lytt','sanger']){const k=K?.[f];if(s[f]===undefined)continue;if(!Array.isArray(s[f])){delete s[f];continue}
    if(!Array.isArray(k)||!s[f].every((x,i)=>!helSang(x)||!helSang(k[i])||x[0]===k[i][0]&&x[1]===k[i][1]))continue;s[f]=s[f].map((x,i)=>helSang(x)||!helSang(k[i])?x:[...k[i]])}
}
function renskLytt(s){
  if(s.lyttav!==undefined&&s.lyttav!==true)delete s.lyttav;if(s.musokt!==undefined)delete s.musokt; // før 0.77.0 hadde sangene i øktene sin egen bryter
  if(s.lytt===undefined&&!Object.values(s.days||{}).some(d=>d?.ly!==undefined))return;if(!Array.isArray(s.lytt))return lyTom(s);
  s.lytt=s.lytt.map(x=>Array.isArray(x)&&typeof x[0]==='string'&&typeof x[1]==='string'?[lyHel(x[0]),lyHel(x[1]),Number.isFinite(x[2])&&x[2]>0?x[2]:0,typeof x[3]==='string'?lyHel(x[3]):'',...(lyAppen({ap:x[4]})==='Spotify'?[]:[x[4]])]:null);
  for(const k in s.days||{}){const L=s.days[k]?.ly;if(L===undefined)continue;const N=[];if(Array.isArray(L))for(let i=0;i+2<L.length;i+=3)if(s.lytt[L[i]]&&L[i+1]>=0&&L[i+1]<9e4&&L[i+2]>=0&&Number.isFinite(L[i+2]))N.push(L[i],L[i+1],Math.min(LYLANG,L[i+2]));if(N.length)s.days[k].ly=N;else delete s.days[k].ly}
  s.lytt=s.lytt.map(x=>x||['','',0,'']);
}
// Den samme sangen kan ligge flere ganger: én per app, og én per skrivemåte, som «Song» og «Song (feat. …)». Sidene får nummeret til den første, så den telles og vises som én sang, likt overalt.
let LYKAN=new WeakMap;
function lyKan(S,i){let K=LYKAN.get(S);if(!K||K.n>S.length)LYKAN.set(S,K={n:0,M:new Map,I:[]});for(;K.n<S.length;K.n++){const v=likN(S[K.n]?.[0])+'\n'+sjNokkel(S[K.n]?.[1]);if(!K.M.has(v))K.M.set(v,K.n);K.I.push(K.M.get(v))}return K.I[i]??i}
// Avspillingene en dag: {i: nummeret på sangen, s: start og e: slutt i sekunder siden 1970, m: sekunder hørt}.
const lyDag=(k,til=Date.now()/1e3)=>{const L=store.days[k]?.ly,t0=+from(k)/1e3,R=[];for(let i=0;L&&i+2<L.length;i+=3)if(t0+L[i+1]<=til&&store.lytt?.[L[i]])R.push({i:lyKan(store.lytt,L[i]),opprinnelig:L[i],s:t0+L[i+1],e:t0+L[i+1]+L[i+2],m:L[i+2]});return R};
/* ---------- Av og på ---------- */
function lyBryter(paa){
  if(venterPåFil())return draw();if(paa)delete store.lyttav;else store.lyttav=true;dekValg();lySist=null;save();moSkriv();draw();
  if(!paa&&(store.lytt?.length||store.sanger?.length))skjema('Keep your music history?','<p class="m">No new songs are added now. The history is only on this PC.</p>','Delete the history',()=>{$('dlg').close();LYDO.lyslett()}),$('dlg').querySelector('.end .bt').textContent='Keep it';
  else say(paa?'MAYA remembers your music from now on.':'No more music is remembered.');
}
const LYDO={lypaa:()=>lyBryter(true),lyslett:()=>{
  // Musikken kan spille videre etterpå. Undo legger det gamle tilbake og beholder sangene som er kommet siden, som når tiden til en musikkapp slettes.
  const før=structuredClone(store),u=ubrukt();artGlem();mkSplitt(()=>{lyTom(store);const mb=mxBorte(store);if(mb.length)slettMaalt(store,mb)});moTom(store);lySist=null;const klipp=oqSangBort(),etter=structuredClone(store);
  undone=()=>{store=medNytt(før,etter,store);cur=null;lySist=null;lyApp={};lyNr++;klipp()};undone.salg=ubrukt()>u+1e-6;save();draw();say('Your music history is deleted.',true)}};
