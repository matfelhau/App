/* Ask Maya: et spørsmål om dine egne tall, på norsk eller engelsk, skrevet i søket eller sagt til mikrofonen. Settes inn etter sokspor.js av build.py. */
// mayaSvar(tekst) er den eneste inngangen, også for talen. Den gir null når teksten ikke er et spørsmål MAYA forstår helt. Ellers gir den ett av to:
//   {stor, p, h, bilde, side, fig, knapp:[navn, det som skjer]}: svaret. stor og p er ren tekst. side er grafen til høyre, fig er den under.
//   {valg:[[ikon, navn, spørsmålet, tekst til høyre]], stor, p}: MAYA er usikker på spillet eller tiden, og viser valgene.
// MAYA gjetter aldri: hele setningen må være en av dem i ASKMAL, ellers er svaret null. Tallene kommer fra de samme funksjonene som sidene bruker.
const askOrd=s=>new Set(s.split(' ')),askRe=(s,f='')=>new RegExp(`(?<![\\p{L}\\p{N}])(?:${s})(?![\\p{L}\\p{N}])`,'u'+f);
// Tallord slik talen skriver dem: «twenty twenty five» er 2025, og «Hades two» er Hades II.
const ASKTALL=[['one','en','i'],['two','to','ii'],['three','tre','iii'],['four','fire','iv'],['five','fem','v'],['six','seks','vi'],['seven','sju','vii'],['eight','åtte','viii'],['nine','ni','ix']],ASKNR=new Map(ASKTALL.flatMap(([e,n],i)=>[[e,i+1],[n,i+1]])),
  ASKAAR=askRe(`twenty twenty (${ASKTALL.map(x=>x[0]).join('|')})|tjue ?tjue ?(${ASKTALL.map(x=>x[1]).join('|')})`,'g');
// Navnet, og navnet med tallet sagt som et ord.
const askNavn=n=>{const r=askRen(n),i=ASKTALL.findIndex((x,i)=>i&&r.split(' ').slice(1).some(o=>o===x[2]||o===String(i+1)));return i<0?[r]:[r,...ASKTALL[i].slice(0,2).map(o=>r.split(' ').map((x,j)=>j&&(x===ASKTALL[i][2]||x===String(i+1))?o:x).join(' '))]};
const askRen=t=>String(t).toLowerCase().replace(/[™®©]/g,'').replace(/['’`´]s(?![\p{L}])/gu,' is').replace(/['’`´]/g,'').replace(/[^\p{L}\p{N}]+/gu,' ').replace(/\bpc (?=en\b|n\b)/g,'pc').replace(/\bmaa?ned/g,'måned').replace(/\bi gar\b/g,'i går').replace(ASKAAR,(_,a,b)=>2020+ASKNR.get(a||b)).trim();
// Ordene et spørsmål kan ha. De brukes bare til å se at et spørsmål ikke er skrevet ferdig, og at et ord ikke er navnet på et spill.
const ASKFYLL=askOrd('a an the my mine min mitt mi did do does have has had i ive jeg meg me you du is was are been er var blir ble vært har hadde for of on in at to på av og and so far så langt hittil can kan could kunne tell si show vis please maya hei hey hi then da nå now egentlig actually time times tid tiden spent spend brukt bruke how hvor what hva which hvilken hvilket hvilke who hvem when når that det den with med til from fra this get gets går'),
  ASKORD={mye:askOrd('much many long mye mange lenge hours hour minutes timer time minutter spilletid playtime'),spill:askOrd('play played playing plays spill spille spilt spilte spiller spilling game games spillet spillene gaming gamet gama game spilletid playtime'),sist:askOrd('last sist siste latest lastly'),mest:askOrd('most mest top favourite favorite favoritt favorittspill favorittspillet favorittsang favorittsangen favorittartist favorittartisten'),
    sang:askOrd('song songs track sang sangen sanger sangene låt låta låten låter favorittsang favorittsangen'),artist:askOrd('artist artists artisten artister band bandet favorittartist favorittartisten'),musikk:askOrd('music musikk musikken'),hort:askOrd('listen listened listening heard hear hørt hørte hører høre lytte lyttet lytta'),
    pc:askOrd('pc pcen pcn computer datamaskin datamaskinen maskinen'),bruk:askOrd('use used using brukt brukte bruker bruke sat sit sitting sittet satt open åpen'),ai:askOrd('ai kien ki'),reset:askOrd('reset resets resette resetter resettes nullstilles nullstiller nullstilling nullstillingen dailies daily server serveren happen happens next neste skjer'),ukes:askOrd('weekly week ukentlig ukentlige uke uken uka ukens'),lengst:askOrd('longest lengste'),okt:askOrd('session sessions økt økta økten økter øktene')};
const ASKALLE=new Set([ASKFYLL,...Object.values(ASKORD)].flatMap(x=>[...x]));
/* ---------- Tiden ---------- */
const ASKUD=['mandag','tirsdag','onsdag','torsdag','fredag','lørdag','søndag'],ASKUE=['monday','tuesday','wednesday','thursday','friday','saturday','sunday'],ASKMN=['januar','februar','mars','april','mai','juni','juli','august','september','oktober','november','desember'],askMnd=s=>{const i=ASKMN.indexOf(s);return i<0?s:SVM[i]},ASKMA=[...new Set([...SVM,...ASKMN])].join('|');
const askUke=n=>{const a=pluss(mandag(Date.now()),7*n);return{slag:'kuke',a,b:pluss(a,6)}};
const ASKTID=[
  [`(?:on |the |den |på )*(\\d{1,2})(?:st|nd|rd|th)? (?:of )?(${ASKMA})(?: (20\\d\\d))?`,m=>svTid(`${m[1]} ${askMnd(m[2])}${m[3]?' '+m[3]:''}`)],[`(?:on )?(${ASKMA}) (\\d{1,2})(?:st|nd|rd|th)?(?: (20\\d\\d))?`,m=>svTid(`${m[2]} ${askMnd(m[1])}${m[3]?' '+m[3]:''}`)],
  ['(?:so far )?today|(?:så langt |hittil )?i ?dag',()=>svTid('today')],['yesterday|i ?går',()=>svTid('yesterday')],
  ['(?:in |i )?(?:the |de )?(?:past|last|siste) (?:7|seven|sju|syv) (?:days|dagene|dager)|(?:in |over )?the past week',()=>svTid('last 7 days')],
  ['(?:so far )?this week|(?:så langt |hittil )?(?:denne (?:uk(?:a|en|e)|week|weeken)|i uk(?:a|en)$)',()=>askUke(0)],['last week|(?:the )?previous week|(?:i )?(?:forrige|sist|siste) uk(?:a|en|e)',()=>askUke(-1)],
  ['(?:so far )?this month|(?:så langt |hittil )?denne (?:måneden|måned|mnd)',()=>svTid('this month')],['last month|(?:the )?previous month|(?:i )?(?:forrige|sist) (?:måned|måneden|mnd)',()=>svTid('last month')],
  ['(?:in |i )?(?:the |de )?(?:past|last|siste) (?:30|thirty|tretti) (?:days|dagene|dager)|(?:in |over )?the past month',()=>({slag:'dager',a:key(dayAt(29)),b:key(Date.now())})],
  // «Siste måneden» kan være måneden før denne, eller de siste 30 dagene. Da viser MAYA begge.
  ['(?:i |den )?siste (?:måned|måneden|mnd)',()=>({...svTid('last month'),velg:true})],
  ['(?:so far )?this year|(?:så langt |hittil )?i år|dette året',()=>svTid('this year')],['last year|i fjor|(?:forrige|sist|siste) år',()=>svTid('last year')],
  ['in total|in all|(?:of )?all time|altogether|ever|totalt|i alt|noen ?gang|noensinne|til ?sammen|gjennom tidene',()=>({slag:'alt'})],
  [`(?:on |på )?(?:last |sist |forrige )?(${[...ASKUD,...ASKUE].join('|')})`,m=>{const i=ASKUD.indexOf(m[1]);return svTid('last '+(i<0?m[1]:ASKUE[i]))}],
  [`(?:in |i )(${ASKMA})(?: (20\\d\\d))?|(${ASKMA}) (20\\d\\d)`,m=>svTid(askMnd(m[1]||m[3])+(m[2]||m[4]?' '+(m[2]||m[4]):''))],['(?:in |i )?(20\\d\\d)',m=>svTid(m[1])]].map(([s,f])=>[askRe(s),f]);
// Slik står tiden i en setning.
function askNaar(t){
  const idag=key(Date.now()),år=t.a?.slice(0,4)===idag.slice(0,4)?{}:{year:'numeric'};if(t.slag==='alt')return'in all';
  if(t.slag==='dag'){const k=dagerSiden(t.a);return k===0?'today':k===1?'yesterday':`on ${fmt(from(t.a),{weekday:'long',day:'numeric',month:'long',...år})}`}
  if(t.slag==='kuke')return t.b>=idag?'this week':'last week';if(t.slag==='uke')return'in the last 7 days';if(t.slag==='dager')return'in the last 30 days';
  if(t.slag==='mnd')return t.m===idag.slice(0,7)?'this month':`in ${fmt(from(t.a),{month:'long',...år})}`;return t.a.slice(0,4)===idag.slice(0,4)?'this year':`in ${t.a.slice(0,4)}`;
}
const ASKPER=[['Today','today'],['This week','this week'],['This month','this month'],['This year','this year']];
/* ---------- Spillet ---------- */
// Spillene du har spilt, og de du har. Skjulte spill finnes ikke her, så MAYA svarer som om den ikke kjenner dem.
function askSpill(){const S=nSkjult(),N=toNavn().filter(svSpill),har=new Set(N.map(likt));for(const x of bibliotek()){const n=x.m||x.n;if(!har.has(likt(n))&&!S(n)&&!S(x.n)&&(!has(store.apps,n)||catOf(n)==='Spill')&&!skjultSpill(x.n)){har.add(likt(n));N.push(n)}}return N}
// Det hele navnet, det lengste først: «Hades II» går foran «Hades».
function askHelt(t,N){let b=null;for(const n of N)for(const r of new Set([...askNavn(n),...askNavn(vis(n))]))if(r&&(!b||r.length>b.r.length)&&(' '+t+' ').includes(' '+r+' ')&&!r.split(' ').every(o=>ASKALLE.has(o)))b={n,r};return b}
// Vanlige ord kan også være et stykke av et navn, som «it» i It Takes Two. Da spør MAYA om det var det spillet du mente.
const ASKVANLIG=askOrd('it its they them we us he she him her his hers our your yours alone together phone friend friends again still just only here there home work school outside inside online offline dark light day night life world war city house man men woman girl boy people one two three four five six seven eight nine ten old new good bad best big small little long short fast slow hard easy up down out over under into back all any some no yes every everything something nothing anything stuff things thing fun free dead alive black white red blue green fire water story stories last left right end start stop go run walk fight kill call take takes make find keep love baby car cars money king kings gold star stars sky sea sun moon space way road room rooms hands party team solo co op multiplayer mobile console controller tv bed sofa vi oss han hun hen dere alene sammen venner venn telefon telefonen hjemme jobb jobben skolen ute inne igjen fortsatt bare her der ny nye gammel god bra stor liten lang kort alt alle ingen ingenting noe noen ja nei gøy moro bilen bil penger senga sofaen');
// Slik navnet høres ut: talen skriver «selest» for Celeste og «star due valley» for Stardew Valley. Det gir bare et valg, aldri et svar.
const askLyd=s=>s.split(' ').map((o,i)=>i&&ASKNR.get(o)||o).join('').replace(/ph/g,'f').replace(/c(?=[eiy])/g,'s').replace(/[cq]/g,'k').replace(/z/g,'s').replace(/(.)\1+/gu,'$1').replace(/[aeiouyæøåwh]/g,'');
// Et stykke av navnet, forkortelsen, eller nesten riktig skrevet. sikker er sann når bare ett spill passer, og det ikke er skrevet feil.
function askLikt(s,N){
  if(!/\p{L}/u.test(s))return{L:[],sikker:false}; // Bare et tall er ikke et navn.
  const k=s.replace(/ /g,''),g=GSNAVN.get(k),R=N.map(n=>[n,askRen(n)]);
  for(const f of[([n])=>g&&gachaInfo(n)===g,([,r])=>(r+' ').startsWith(s+' '),([,r])=>(' '+r+' ').includes(' '+s+' '),([n])=>k.length>1&&(forbokst(n)===k||forbokst(n.replace(/[:\-–]/g,' '))===k),([,r])=>s.length>2&&r.startsWith(s)]){const L=R.filter(f);if(L.length)return{L:L.map(x=>x[0]),sikker:L.length===1&&!s.split(' ').every(o=>ASKVANLIG.has(o)||ASKALLE.has(o))}}
  const L=R.filter(([,r])=>nesten(s,r)),lyd=askLyd(s);return{L:(L.length||lyd.length<3?L:R.filter(([,r])=>askLyd(r)===lyd)).map(x=>x[0]),sikker:false};
}
/* ---------- Svarene ---------- */
// Et skjult spill teller med, og heter «Hidden game» som ellers i MAYA. Det navnet setter vis().
const askMed=n=>catOf(n)==='Spill',askStor=s=>s[0].toUpperCase()+s.slice(1),askTekst=h=>sqbTekst(String(h).replace(/<span class="sqb">[^]*$/,'')),askSiden=n=>nSkjult()(n)?['Open Games',gaaTil('spill')]:['Open the game page',tilSide(n)],askDato=(k,o={})=>fmt(from(k),{day:'numeric',month:'long',...(k.slice(0,4)===key(Date.now()).slice(0,4)?{}:{year:'numeric'}),...o});
const askEtter=t=>{const først=key(dayAt(Math.max(0,age())));return age()<0?{stor:'Nothing yet',p:'MAYA has no numbers yet.'}:t.a&&(t.b<først)?{stor:'Not tracked',p:`MAYA started tracking on ${askDato(først)}.`}:t.a&&t.a>key(Date.now())?{stor:'Not yet',p:'That day hasn’t come.'}:null};
// Minuttene i en periode. I dag er det samme tallet som øverst på Overview.
const askMin=(t,f)=>{const nå=key(Date.now()),x=Math.min(Math.max(0,age()),dagerSiden(t.a||nå)),y=t.slag==='alt'?0:Math.max(0,dagerSiden(t.b));return t.slag==='dag'&&!y&&!x?iDag(f):span(t.slag==='alt'?Math.max(0,age()):x,y,f)};
// Uka før, like mange dager inn i den. Samme sammenligning som på Your week.
function askMot(t,f,sum=span){
  const u=t.a,fu=forsteUke(),k0=dagerSiden(u),k1=Math.max(0,k0-6),n=k0-k1+1;if(!(u>fu&&(pluss(u,-7)>fu||!!store.days[fu])))return'';const m=sum(k0+7,k1+7,f);
  return m<1?'':n<7?` It was ${dur(m)} by ${fmt(dayAt(k1),{weekday:'long'})} last week.`:` The week before was ${dur(m)}.`;
}
function askSpilt(t,n){
  if(t.slag==='alt'){if(!n){const m=add(samling().map(x=>x.m));return{stor:timerTekst(m),h:'Played in all',p:`Played since ${askDato(key(dayAt(Math.max(0,age()))))}.`,fig:svSoyler(samling().filter(x=>askMed(x.n)).map(x=>[x.n,x.m]).sort((a,b)=>b[1]-a[1])),knapp:['Open Games',gaaTil('spill')]}}
    const x=medNavn(n),m=x.min,u=span(6,0,'a:'+n);return m<1?{stor:'Not played yet',bilde:n,p:`MAYA hasn’t seen you play ${vis(n)}.`,knapp:askSiden(n)}:{stor:timerTekst(m),h:`${vis(n)}, in all`,bilde:n,p:`${vis(n)} in all.${u>=1?` ${dur(u)} of it in the last 7 days.`:''}`,knapp:askSiden(n)}}
  const naar=askNaar(t),f=n?'a:'+n:'c:Spill',hva=n?vis(n):'Played',h=`${hva} ${naar}`;
  if(['kuke','uke','dager'].includes(t.slag)){const m=askMin(t,f),knapp=n?askSiden(n):t.slag==='kuke'?['Open Your week',()=>UDO.uke(t.a)]:['Open Games',gaaTil('spill')];return{stor:dur(m),h,bilde:n,p:(m>=1?`${h}.`:n?`You didn’t play ${vis(n)} ${naar}.`:`No games ${naar}.`)+(t.slag==='kuke'&&m>=1?askMot(t,f):''),side:m>=1?svDager(t.a,t.b,n):'',knapp}}
  const P=svPeriode({t,n}),ved=askTekst(P.ved),m=askMin(t,f),kn=P.H[0],knapp=n?askSiden(n):kn?[t.slag==='dag'?'Open Sessions':'Open Time and stats',kn[3]]:['Open Overview',gaaTil('oversikt')];
  if(/^Not /.test(P.stor)&&!(t.slag==='dag'&&!dagerSiden(t.a)))return{stor:P.stor,h,bilde:n,p:ved+'.',knapp:n?askSiden(n):null};
  if(m<1)return{stor:dur(0),h,bilde:n,p:n?`You didn’t play ${vis(n)} ${naar}.`:`No games ${naar}.`,knapp};
  const mer=/^played, (.+)$/.exec(ved)||/^played (on .+)$/.exec(ved);return{stor:dur(m),h,bilde:n,p:`${h}.${mer?` ${/^\d/.test(mer[1])?'That is '+mer[1]:askStor(mer[1])}.`:''}`,fig:n?t.slag==='mnd'?svDager(t.a,t.b,n):'':svSoyler(rank(group(Math.min(Math.max(0,age()),dagerSiden(t.a)),Math.max(0,dagerSiden(t.b)),'c:Spill','a')).filter(g=>g[1]>=1&&askMed(g[0]))),knapp};
}
// Økta på en strek med klokkeslett, minst fire timer bred.
function askLinje(x){
  const time=(t,o)=>{const d=new Date(t);d.setMinutes(0,0,0);return+d+o*36e5};let a=time(x.s,-1),b=time(x.e,2);while(b-a<4*36e5){a-=36e5;if(b-a<4*36e5)b+=36e5}const p=t=>(t-a)/(b-a)*100;
  return`<div class="amtl" role="img" aria-label="${klok(x.s)} to ${klokE(x)}" style="--c:${spillfarge(x.n)}"><i style="left:${p(x.s).toFixed(2)}%;width:${Math.max(1,p(x.e)-p(x.s)).toFixed(2)}%"></i><span>${klok(a)}</span><span>${klok((a+b)/2)}</span><span>${klok(b)}</span></div>`;
}
function askSist(n){
  const x=gameSess().findLast(s=>askMed(s.n)&&(!n||s.n===n)),navn=n?'':`${x?vis(x.n):''}, `;
  if(!x){const y=n&&medNavn(n),k=y&&y.sist?key(y.sist):'';return k?{stor:askStor(askDag(k)),bilde:n,p:`${askDato(k)}. MAYA doesn’t know the time of day.`,knapp:askSiden(n)}:{stor:'Not played yet',bilde:n,p:n?`MAYA hasn’t seen you play ${vis(n)}.`:'MAYA hasn’t seen you play a game.',knapp:n?askSiden(n):null}}
  const k=key(x.s),knapp=['Open Sessions',()=>svDagen(k)];if(pagar(x))return{stor:'Now',bilde:x.n,p:`${n?'You’re playing':`You’re playing ${vis(x.n)}`}. You started at ${klok(x.s)}.`,knapp};
  return{stor:askStor(askDag(k)),kort:`${askStor(askDag(k))}, until ${klokE(x)}`,bilde:x.n,p:`${navn}${askDato(k)}, ${klok(x.s)} to ${klokE(x)}. That is ${dur(x.m)}.`,side:askLinje(x),knapp};
}
const askDag=k=>{const d=dagerSiden(k);return d===0?'today':d===1?'yesterday':d<7?fmt(from(k),{weekday:'long'}):askDato(k)};
function askMest(t){
  const naar=askNaar(t),G=(t.slag==='alt'?samling().map(x=>[x.n,x.m]):rank(group(Math.min(Math.max(0,age()),dagerSiden(t.a)),Math.max(0,dagerSiden(t.b)),'c:Spill','a'))).filter(g=>g[1]>=1&&askMed(g[0])).sort((a,b)=>b[1]-a[1]);
  if(!G.length)return{stor:'No games',p:`No games ${naar}.`,knapp:null};const[n,m]=G[0];return{stor:vis(n),bilde:n,p:`Your most played game ${t.slag==='alt'?'of all':naar}, with ${dur(m)}.`,fig:G.length>1?svSoyler(G):'',knapp:askSiden(n)};
}
// Musikken: samme liste og samme rekkefølge som på Music. Sanger etter antall ganger, artister etter tid.
const askListe=L=>L.length>1?`<div class="svs aml">${L.slice(0,5).map(([n,v,t])=>`<div><b class="el">${esc(n)}</b><u><i style="width:${v/L[0][1]*100}%"></i></u><span>${t}</span></div>`).join('')}</div>`:'';
function askMusikk(t,hva){
  const P=t.slag==='alt'?msAlle():msInni({a:t.a,b:t.b}),T=msSum(P),naar=askNaar(t),knapp=['Open Music',()=>{const bak=t.slag==='alt'?['alt',0]:t.slag==='kuke'?['uke',Math.round((dagerSiden(t.a)-dagerSiden(askUke(0).a))/7)]:t.slag==='mnd'?['mnd',(+key(Date.now()).slice(0,4)-+t.m.slice(0,4))*12+ +key(Date.now()).slice(5,7)-+t.m.slice(5,7)]:t.slag==='aar'?['aar',+key(Date.now()).slice(0,4)-+t.a.slice(0,4)]:null;muFane=hva==='sang'?'musang':hva==='artist'?'muart':'muover';abPeriode();if(bak)[msPer,msBak]=bak;gaaTil('musikk')()}];
  if(!msAlle().length)return{stor:'No music yet',p:'MAYA counts the songs you play in Spotify.',knapp};const tom={stor:'No music',p:`MAYA didn’t hear any music ${naar}.`,knapp};
  if(hva==='sang'){const s=T.S[0];return s?{stor:s.t,p:`${s.a?`By ${s.a}. `:''}Played ${fl(s.c,'time')} ${naar}.`,fig:askListe(T.S.slice(0,5).map(x=>[x.t,x.c,fl(x.c,'time')])),knapp}:tom}
  if(hva==='artist'){const a=T.A[0];return a?{stor:a.n||'Unknown artist',p:`You listened for ${msTid(a.m)} ${naar}.`,fig:askListe(T.A.slice(0,5).map(x=>[x.n||'Unknown artist',x.m,msTid(x.m)])),knapp}:tom}
  return T.m>=60?{stor:msTid(T.m),h:`Music ${naar}`,p:`You listened to music ${naar}.`,knapp}:tom;
}
// AI er tiden øktene jobbet, det samme tallet som på AI, Time. Uten økter i perioden er det tiden AI-programmene var framme.
const askAi=(a,b)=>add(aiSamtidig(a,b).T)/60;
function askPc(t,f){
  const naar=askNaar(t),ai=f==='c:AI',w=ai?t.slag==='alt'?askAi(Math.max(0,aiAlder()),0):askAi(Math.min(Math.max(0,aiAlder()),dagerSiden(t.a)),Math.max(0,dagerSiden(t.b))):0,jobb=w>=1,m=jobb?w:askMin(t,f),h=`${ai?'AI':'On the PC'} ${naar}`;
  return{stor:t.slag==='alt'?timerTekst(m):dur(m),h,p:`${jobb?'Your AI sessions worked for this long':ai?'With AI':'On the PC'} ${naar}.${t.slag==='kuke'?askMot(t,f,jobb?askAi:span):''}`,side:(t.slag==='kuke'||t.slag==='uke')&&m>=1?svDager(t.a,t.b,'',f,jobb?iDagAi:undefined):'',knapp:ai?['Open AI',gaaTil('ai')]:['Open PC time',gaaTil('pc-tid')]};
}
function askReset(n,uke){
  const I=gqValg(n),t=uke?I.uk===null?null:gqNyUke(I.nt,I.uk):gqNyDag(I.nt),knapp=['Open Gacha',gaaTil('gacha')];if(!I.vet||t===null)return{stor:'Not known',bilde:n,p:`MAYA doesn’t know when ${uke?'the week in ':''}${vis(n)} resets.`,knapp};
  const k=key(t),d=-dagerSiden(k),kveld=new Date(t).getHours()<6&&(d===0||d===1);return uke?{stor:`${d===0?'Today':d===1?'Tomorrow':fmt(t,{weekday:'long'})} ${klok(t)}`,bilde:n,p:`The week in ${vis(n)} resets then.`,knapp}:{stor:klok(t),kort:`At ${klok(t)}`,bilde:n,p:`${vis(n)} resets ${kveld?'tonight':d===0?'today':'tomorrow'}.`,knapp};
}
/* ---------- Forstå spørsmålet ---------- */
// Leser teksten: spillet, tiden og setningen, der § er spillet og ¤ er tiden.
const askGacha=()=>gqSpill().filter(n=>!skjultSpill(n));
function askLes(tekst){const L=askLes1(askRen(tekst));if(!L||askSlag(L))return L;const t=askRen(tekst),u=askNol(t),M=u!==t&&askLes1(u);return M&&askSlag(M)?M:L}
// Slik en setning blir når du nøler, eller talen hører det samme to ganger. Det prøves bare når setningen ikke er kjent som den står, og resten må fortsatt passe helt. «Play this this week» er et spill og en tid, så «this this» står.
const askNol=t=>t.replace(/(?<= |^)(?:eh+m?|uh+m?|um+|øh+m?|hm+|egentlig|actually|liksom|altså)(?= |$)/gu,' ').replace(/ +/g,' ').trim().replace(/^(.+?)(?: \1)+$/u,'$1').replace(/(?<= |^)(?!(?:this|that|den|det|dette) (?:this|that|den|det|dette) )((?:\S+ ){0,3}\S+)(?: \1)+(?= |$)/gu,'$1').replace(/(?: da| then)+$/u,'');
function askLes1(t){
  if(!t||t.length>160)return null;const N=askSpill(),h=askHelt(t,N);let n='',T=null;if(h){n=h.n;t=(' '+t+' ').replace(' '+h.r+' ',' § ').trim()}
  for(const[re,f]of ASKTID){const m=re.exec(t);if(!m)continue;const v=f(m);if(!v)continue;T=v;t=(t.slice(0,m.index)+' ¤ '+t.slice(m.index+m[0].length)).replace(/ +/g,' ').trim();break}
  return{n,t:T,s:t,N};
}
// Setningene MAYA kjenner. Hele setningen må passe, for et lite ord kan snu den: «Når spilte jeg i dag?» og «Hvem spilte jeg med?» er ikke spørsmål om hvor lenge.
// § er et spill MAYA kjenner, og tiden er tatt ut på forhånd. Navn er et spill, eller ord som kan være et stykke av et navn.
const askMal=(k,R)=>R.trim().split('\n').map(r=>[k,new RegExp(`^${r.trim()}$`,'u')]);
const ASKMAL=(()=>{
  // Norsk og engelsk blandes i samme setning, som «hva er min most played song».
  const N=`(?<navn>.+?)`,PC=`(?:the |my )?(?:pc|computer)`,PN=`(?:pc|pcen|pcn|datamaskin|datamaskinen|maskinen|computer|computeren)(?: min)?`,
    HM=`(?:how|hvor) (?:much|long|much time|many hours|many minutes)`,JEG=`(?:did i|have i|ive|i have|i)`,SP=`(?:been )?(?:play|played|playing|spend playing|spent playing|game|gamed|gaming)`,MP=`(?:most played|top|favou?rite)`,MH=`(?:most played|most listened to|top|favou?rite)`,WS=`(?:is|was|s)`,M=`(?:the )?most`,
    HN=`(?:hvor|how) (?:mye|lenge|mye tid|lang tid|mange timer|mange minutter)`,SN=`(?:spilte jeg|gamet jeg|gama jeg|har jeg spilt|har jeg gamet|har jeg gama|jeg har spilt|jeg spilte)`,H1=`(?:hørte jeg|har jeg hørt|lyttet jeg|lytta jeg|har jeg lyttet)`,MN=`(?:mest spilte|mest hørte)`,SO=`(?:song|track)`,SA=`(?:sang|sangen|låt|låta|låten)`,AR=`(?:artist|band)`,ØK=`(?:økt|økta|økten|spilløkt|spilløkta|spilløkten)`,UR=`(?:the |my )?(?:next )?(?:daily |weekly |server )?(?:reset|dailies)`;
  return[...askMal('sist',`
    when (?:did|have) i (?:last )?(?:play|played)(?: ${N})?(?: last)?
    (?:when ${WS} )?(?:the )?last time i played(?: ${N})?
    (?:what|which)(?: game)? did i (?:play last|last play)
    what ${WS} (?:the|my) last (?:game i played|game|played game)
    når spilte jeg (?:sist|siste gang)(?: ${N})?
    når spilte jeg ${N}(?: sist| siste gang)?
    når har jeg sist spilt(?: ${N})?
    when i (?:last )?played(?: ${N})?(?: last)?
    what i (?:last played|played last)
    når jeg (?:sist|siste gang) spilte(?: ${N})?
    når jeg spilte ${N} (?:sist|siste gang)
    hva jeg spilte sist
    (?:når var (?:det )?)?(?:sist|siste gang)(?: jeg)? spilte(?: jeg)?(?: ${N})?
    når var det jeg (?:sist )?spilte ${N}(?: sist)?
    (?:hva|hvilket spill) spilte jeg sist
    hva var det siste (?:spillet )?jeg spilte`),
  ...askMal('lengst',`
    (?:what ${WS} )?(?:my )?longest (?:gaming |play )?session(?: (?:of|in|with|playing|for) ${N})?
    (?:(?:hva|hvor lang) (?:er|var) )?(?:den )?(?:min )?lengste ${ØK}(?: mi| min)?(?: (?:i|med|av|på) ${N})?`),
  ...askMal('sang',`
    (?:what ${WS} |hva er )?(?:my |min |den )?${MH} (?:song|track|sang|låt)
    (?:what|which) ${SO} (?:did|have) i (?:play|played|listen to|listened to|hear|heard) ${M}
    (?:what|which) ${SO} (?:did|have) i (?:listen|listened) ${M} to
    (?:hva er )?(?:den )?(?:min )?${MN} ${SA}(?: min| mi)?
    hva er (?:favorittsangen|favorittlåta|favorittlåten)(?: min| mi)?
    hvilken ${SA} (?:spilte jeg|har jeg spilt|hørte jeg|har jeg hørt) mest(?: på)?`),
  ...askMal('artist',`
    (?:(?:who|what) ${WS} |(?:hvem|hva) er )?(?:my |min |mitt |den )?${MH} ${AR}
    (?:who|(?:what|which) ${AR}) (?:did|have) i (?:listen|listened) (?:to ${M}|${M} to)
    (?:what|which) ${AR} (?:did|have) i (?:play|played) ${M}
    (?:(?:hvem|hva) er )?(?:den )?(?:min )?${MN} (?:artist|artisten|band|bandet)(?: min| mitt)?
    hvem er favorittartisten(?: min)?
    (?:hvem|hvilken artist|hvilket band) (?:hørte jeg|har jeg hørt) mest på
    (?:hvilken artist|hvilket band) (?:spilte jeg|har jeg spilt) mest`),
  ...askMal('mest',`
    (?:(?:what|which) ${WS} |(?:hva|hvilket) er )?(?:my |mitt |min |det )?${MP} (?:game|spill)
    (?:what|which)(?: game)? (?:did|have) i (?:play|played) ${M}
    (?:hva er )?(?:det )?(?:mitt )?mest spilte (?:spill|spillet)(?: mitt)?
    hva er favorittspillet(?: mitt)?
    (?:hva|hvilket spill) (?:spilte jeg|har jeg spilt|spiller jeg|jeg spilte|jeg har spilt|jeg spiller) mest
    (?:what|which)(?: game)? (?:i|ive|i have|do i|have i been|ive been) (?:play|played|playing) ${M}`),
  ...askMal('musikk',`
    ${HM} music ${JEG} (?:been )?(?:listen|listened|listening)(?: to)?
    ${HM} music ${JEG} (?:play|played|hear|heard)
    ${HM} ${JEG} (?:been )?(?:listen|listened|listening)(?: to music)?
    ${HM} ${JEG} (?:play|played) music
    ${HN} musikk ${H1}(?: på| til)?
    ${HN} musikk ${SN}
    ${HN} ${H1}(?: på musikk| til musikk| musikk)?`),
  ...askMal('pc',`
    ${HM} ${JEG} (?:been )?(?:use|used|using) ${PC}
    ${HM} (?:was i|i was|have i been|ive been|i have been|did i sit|have i sat|did i spend|have i spent) (?:on|at|in front of) ${PC}
    (?:what ${WS} )?(?:my )?(?:pc|computer) time
    ${HN} (?:brukte jeg|har jeg brukt|jeg har brukt|jeg brukte) ${PN}
    ${HN} (?:var jeg|har jeg vært|jeg har vært|jeg var|satt jeg|har jeg sittet) (?:på|ved|foran) ${PN}
    hvor (?:mye|lang) tid (?:brukte jeg|har jeg brukt) (?:på|ved|foran) ${PN}
    ${HN} (?:pc tid|tid på ${PN}) (?:hadde jeg|har jeg|har jeg hatt)`),
  ...askMal('ai',`
    ${HM} ${JEG} (?:been )?(?:use|used|using) ai
    ${HM} (?:did i spend|have i spent|was i|have i been) (?:on|with) ai
    ${HN} (?:brukte jeg|har jeg brukt|jeg har brukt|jeg brukte)(?: på| med)? (?:ai|kien|ki)`),
  ...askMal('reset',`
    (?:when|what time|at what time) (?:does|do|is|will)(?: ${N})? (?:reset|resets)
    (?:when|what time|at what time) (?:is|are|does|do) ${UR}(?: happen| reset)?(?: (?:in|for|of) ${N})?
    (?:when|what time) (?:does|do) (?:the )?(?:week|server|dailies)(?: in ${N})? reset(?: in ${N.replace('navn','navn2')})?
    når (?:er|blir|skjer|kommer|går) (?:det |den )?(?:neste )?(?:daglige |ukentlige )?(?:reset|resetten|nullstilling|nullstillingen|dailies)(?: (?:i|for|på) ${N})?
    når (?:resetter|resettes|nullstilles|nullstiller) (?:dailies|uka|uken|serveren|det)(?: (?:i|for|på) ${N})?
    når (?:resetter|resettes|nullstilles|nullstiller) ${N}`),
  ...askMal('spilt',`
    ${HM} ${JEG} ${SP}(?: games| video games)?
    ${HM} ${JEG} ${SP} (?:in )?${N}
    ${HM}(?: of)? ${N} ${JEG} (?:been )?(?:play|played|playing)
    how (?:much time|many hours|many minutes) (?:do i have|have i got|have i|did i spend|have i spent|did i put|have i put) (?:in|on|into) ${N}
    how much gaming (?:did i do|have i done)
    how (?:much time|many hours) (?:did i spend|have i spent) (?:on |with )?(?:my )?(?:games|video games|gaming)
    hvor (?:mye tid|lang tid|mange timer) (?:brukte jeg|har jeg brukt) på (?:spill|spillene|spilling|gaming|å spille)
    (?:what(?: is|s) )?(?:my )?(?:time played|playtime|play time|gaming time|time gaming)(?: (?:in|of|on|for) ${N})?
    ${HN} ${SN}(?: spill)?
    ${HN} ${SN} (?:i )?${N}
    ${HN} ${N} ${SN}
    hvor (?:mye tid|mange timer|mange minutter) (?:har jeg|hadde jeg|brukte jeg|har jeg brukt) (?:i|på|med) ${N}
    (?:hva er )?(?:min )?(?:spilletid|spilletiden)(?: min)?(?: (?:i|på|med) ${N})?
    hvor mye (?:spilletid|playtime) (?:har|hadde) jeg(?: hatt)?(?: (?:i|på|med) ${N})?`),
  // «Hva spilte jeg i dag?» trenger tiden, ellers er det et annet spørsmål.
  ...askMal('hva',`
    (?:what|which games) (?:did i play|have i played|was i playing|have i been playing|i played|ive played|i have played|i was playing|ive been playing)
    (?:hva|hvilke spill) (?:spilte jeg|har jeg spilt|jeg spilte|jeg har spilt)`)];
})();
// Høflige ord foran og bak sier ingenting om hva det spørres om.
const ASKFORAN=/^(?:(?:um|uh|uhm|eh|øh|hm|hmm|so|well|så|ja|jo|yes|yeah|altså) )*(?:(?:hey|hi|hello|hei|hallo|ok|okay) )?(?:maya )?(?:please )?(?:(?:can|could) you |(?:kan|kunne) du |do you (?:know|remember) |(?:vet|husker) du )?(?:please )?(?:(?:tell|show) me |(?:si|vis|vise|fortell|fortelle) (?:til )?meg )?/u,ASKBAK=/ (?:please|maya|thanks|thank you|takk|er du snill)$/u;
// Ord som aldri er et stykke av navnet på et spill. Står ett av dem der navnet skulle stått, spør du om noe annet.
const ASKIKKENAVN=/(?:^| )(?:and|og|or|eller|except|uten|without|than|enn|with|med|from|fra|since|siden|until|til|before|før|after|etter|between|mellom|per|average|snitt|days?|dag|dager|weeks?|uke|uka|uken|uker|months?|måned|måneden|måneder|years?|år|weekends?|helg|helga|helgen|helgene|night|natt|natta|morning|evening|kveld|kvelden|midnight|midnatt|noon|today|yesterday|tomorrow|tonight|morgen|morges|ago|not|ikke|more|mer|less|mindre|least|minst|most|mest|first|første)(?= |$)/u;
// Finner setningen. Gir slaget og ordene der navnet på et spill skulle stått, eller null.
function askSlag(L){
  const s=L.s.replace('¤',' ').replace(/ +/g,' ').trim().replace(ASKFORAN,'').replace(ASKBAK,'');
  for(const[k,re]of ASKMAL){const m=re.exec(s);if(!m)continue;const g=m.groups||{},navn=(g.navn||g.navn2||'').trim();
    if(navn!=='§'&&(s.includes('§')||navn&&(ASKIKKENAVN.test(navn)||navn.split(' ').every(o=>ASKALLE.has(o)))))continue;
    if(k==='hva'&&!L.t||(k==='sist'||k==='lengst')&&L.t&&L.t.slag!=='alt'||k==='reset'&&L.t&&!(L.t.slag==='dag'&&!dagerSiden(L.t.a)))continue;
    return{k:k==='hva'?'spilt':k,navn:navn==='§'?'':navn,uke:k==='reset'&&/(?:^| )(?:weekly|week|ukentlige|uka|uken)(?: |$)/.test(s.replace(navn||'§',''))}}
  return null;
}
const askValg=(stor,p,V)=>({stor,p,valg:V}),askSpm=(k,n,t)=>{const g=n?' '+vis(n):'';return{reset:`When does${g} reset?`,lengst:`What is my longest session of${g}?`,sist:`When did I last play${g}?`,spilt:n&&!t?`How much have I played${g}?`:`How much did I play${g} ${t||''}?`,pc:`How much did I use the PC ${t}?`,ai:`How much did I use AI ${t}?`,musikk:`How much music did I listen to ${t}?`,sang:`What is my most played song ${t}?`,artist:`Who is my most played artist ${t}?`,mest:`What is my most played game ${t}?`,hardest:`Who hits the hardest${n?' in'+g:''} ${t||''}?`,skade:`Who does the most damage${n?' in'+g:''} ${t||''}?`,brukt:`Which character do I use the most${n?' in'+g:''} ${t||''}?`}[k].replace(/\s+\?/,'?')};
// Penger står bare på Spending, så MAYA åpner siden på måneden eller året det spørres om, uten å si beløpet.
const ASKPENGER=/^(?:how much (?:(?:real )?money|cash) (?:did i|have i) (?:spend|spent|use|used)|(?:hvor mye|hvor mange) (?:penger|kroner|kr) (?:brukte jeg|har jeg brukt)|hva har jeg brukt av penger)(?: |$)/u,
  ASKBRUKT=/^(?:(?:how much|what) (?:did i|have i) (?:spend|spent|pay|paid)(?: (?:on|for)(?<a> .+))?|(?:hvor mye|hva) (?:brukte jeg|har jeg brukt|betalte jeg|har jeg betalt)(?: (?:på|for)(?<b> .+))?)$/u,ASKKJOP=/^(?:my |the |mine )?(?:games?|video games|gaming|subscriptions?|dataspill|spill|spillene|spilling|abonnement|abonnementer|abonnementene|§)$/u;
// Uten ordet penger må det stå hva pengene gikk til, eller når. «How much did I spend on AI?» er tid, som før.
function askPenger(tekst){
  const r=askRen(tekst).replace(ASKFORAN,'').replace(ASKBAK,''),L=/spen[dt]|paid|pay|use|cash|bruk|betal/.test(r)&&askLes(r);if(!L)return null;
  if(!ASKPENGER.test(r)){const m=ASKBRUKT.exec(L.s.replace('¤',' ').replace(/ +/g,' ').trim());if(!m)return null;const hva=(m.groups.a||m.groups.b||'').trim();if(hva?!ASKKJOP.test(hva)&&!(!ASKIKKENAVN.test(hva)&&!hva.split(' ').every(o=>ASKALLE.has(o))&&askLikt(hva,L.N).sikker):!L.t)return null}
  const t=L.t&&L.t.slag!=='alt'?L.t:null,idag=key(Date.now()),b=t&&(t.b<idag?t.b:idag),mnd=t&&t.slag!=='aar'?b.slice(0,7):'',å=b?b.slice(0,4):'',navn=!t?'':mnd?fmt(from(mnd+'-01'),{month:'long',...(å===iAar()?{}:{year:'numeric'})}):å;
  if(å&&å!==iAar()&&!pzAlt().some(x=>x.d.startsWith(å)))return{stor:'That’s on Spending',p:`Nothing is added there for ${å}.`,vet:true,knapp:['Open Spending',gaaTil('spending')]};
  return{stor:'That’s on Spending',p:'The page shows what you’ve spent on your games.',vet:true,knapp:[navn?`Open ${navn} in Spending`:'Open Spending',()=>{if(å)pzTil(å);gaaTil('spending')();if(mnd)pzFram(mnd)}]};
}
// Skrivefeil i ord om tid: «this weak» og «yesterdy». Bare når setningen ellers ikke forstås, bare til ett mulig ord, og aldri i ord som finnes i navnet på et spill.
const ASKTIDORD=[...new Set(`today yesterday week month year måned måneden forrige denne ${[...SVM,...ASKMN,...ASKUD,...ASKUE].join(' ')}`.split(' '))].filter(o=>o.length>3);
const askAvstand=(a,b)=>Math.max(skrivefeil(a,b),skrivefeil(b,a));
function askRett(tekst){
  const O=askRen(tekst).split(' '),S=new Set(askSpill().flatMap(n=>askRen(n).split(' ')));let ny=false;
  const ut=O.map(o=>{if(o.length<4||ASKALLE.has(o)||ASKVANLIG.has(o)||ASKIKKENAVN.test(o)||ASKTIDORD.includes(o)||S.has(o))return o;const T=ASKTIDORD.filter(t=>t[0]===o[0]&&o!==t+'s'&&askAvstand(o,t)===1);if(T.length!==1)return o;ny=true;return T[0]});return ny?ut.join(' '):'';
}
const mayaSvar=tekst=>{const a=askSvar(tekst);if(a)return a;const r=askRett(tekst);return r?askSvar(r):null};
function askSvar(tekst){
  const P=askPenger(tekst)||askFri(tekst)||askAi1(tekst)||askNivaa(tekst);if(P)return P;
  const L=askLes(tekst),S=L&&askSlag(L);if(!S)return null;const perTekst=L.t?askNaar(L.t).replace(/^on \w+ /,'on '):'';let n=L.n;
  if(S.navn){
    const A=askLikt(S.navn,S.k==='reset'?askGacha():L.N);if(!A.L.length)return null;if(A.sikker)n=A.L[0];
    else return askValg(A.L.length>1?'Which game?':'Is it this one?','',A.L.slice(0,5).map(x=>[x,vis(x),askSpm(S.k,x,perTekst),'']));
  }
  if(S.k==='reset'){const G=askGacha(),uke=S.uke;if(!n&&!G.length||n&&!erGacha(n))return null;if(!n&&G.length>1)return askValg('Which game?','',G.slice(0,6).map(x=>{const a=askReset(x);return[x,vis(x),askSpm('reset',x),/\d/.test(a.stor)?a.stor:'']}));return askReset(n||G[0],uke)}
  if(S.k==='sist')return askSist(n);if(S.k==='lengst'){if(L.t&&L.t.slag!=='alt')return null;const x=gameSess().filter(x=>askMed(x.n)&&(!n||x.n===n)).sort((a,b)=>b.m-a.m||a.s-b.s)[0];return x?{stor:dur(x.m),h:'Longest session',bilde:x.n,p:`${vis(x.n)}, ${askDato(key(x.s))}, ${klok(x.s)} to ${klokE(x)}.`,side:askLinje(x),knapp:['Open Sessions',()=>svDagen(key(x.s))]}:{stor:'No sessions yet',p:'MAYA hasn’t seen you play a game.',knapp:null}}
  if(L.t?.velg)return askValg('Which one?','',[[fmt(from(L.t.a),{month:'long'}),'last month'],['Last 30 days','in the last 30 days']].map(([v,q])=>['',v,askSpm(S.k,n,q),'']));
  if(ASKFOLK.has(S.k))return askFolk(S,L);
  const hele={slag:'alt'},t=L.t||(['sang','artist','mest'].includes(S.k)||n?hele:null);if(!t)return askValg('When?','',ASKPER.map(([v,q])=>['',v,askSpm(S.k,'',q),'']));
  const ut=askEtter(t)||(S.k==='mest'?askMest(t):S.k==='pc'?askPc(t,''):S.k==='ai'?askPc(t,'c:AI'):S.k==='spilt'?askSpilt(t,n):askMusikk(t,S.k));if(ut&&!ut.valg)ut.om={k:S.k,n,t};return ut;
}
/* ---------- I søket ---------- */
// Spørsmålene MAYA foreslår. Uten tall eller spill foreslås ingenting.
function askForslag(){
  if(age()<0)return[];const n=gameSess().findLast(x=>svSpill(x.n))?.n,g=askGacha()[0];return[...(n?[askSpm('spilt','','this week'),askSpm('sist',n)]:[]),...(g?[askSpm('reset',g)]:[]),askSpm('pc','','today'),...(n?['What is my most played game this year?']:[])].slice(0,4);
}
// Svaret står til høyre ved spørsmålet, når MAYA har ett.
const askKort=q=>{const a=mayaSvar(q);return a&&!a.valg&&!a.vet?a.kort||a.stor:''};
const askHusk=q=>{const a=erAsk(q)&&mayaSvar(q);return a?.h?{h:esc(a.h),stor:esc(a.stor)}:null},askRad=q=>[sokSy('message-circle'),q,askKort(q),()=>sqbSok(q),{bli:true,svar:true}],askRader=(q='',n=3)=>{const L=askForslag().filter(x=>askRen(x)!==askRen(q)).slice(0,n).map(askRad);return L.length?[['Ask Maya',L]]:[]};
const ASKCUE=askOrd('how what when which who hvor hva når hvilken hvilket hvilke hvem did har show vis tell i jeg my min mitt mine'),erAsk=q=>/\?\s*$/.test(q)||askRen(q).split(' ').some(o=>ASKCUE.has(o));
// Et spørsmål som ikke er skrevet ferdig: bare det siste ordet er ukjent.
const askHalv=q=>!/\?\s*$/.test(q)&&askRen(q).split(' ').slice(0,-1).every(o=>ASKALLE.has(o));
// Svaret venter til du har latt være å skrive en liten stund, så det ikke blinker mellom to bokstaver. Med spørsmålstegn eller Enter kommer det med en gang.
// Står det alt et svar der, blir det stående til pausen er over.
let askUr=0;const askStopp=()=>{clearTimeout(askUr);askUr=0},askStaar=()=>!!askUr&&!!q0()&&!sokVed&&$('sf').classList.contains('spm');
function askSkriv(e){
  askStopp();if(q0()&&!sokVed&&!/\?\s*$/.test($('q').value)&&e?.inputType!=='insertFromPaste')askUr=setTimeout(()=>{askUr=0;if($('sf').classList.contains('stor'))find()},300);find();
}
// Viser svaret nå. Sann når det kom et nytt svar, så Enter viser det først og åpner siden neste gang.
function askNaa(){if(!askUr)return false;askStopp();const før=askVist;find();return!!askVist&&askVist!==før}
// Er q et spørsmål til MAYA? Da er svaret {a: svaret fra mayaSvar, eller null når MAYA ikke forstår det}. Navnet på noe du har, går foran. Også for det lille vinduet (lite.js).
function askGjelder(q,T){
  // «Time played today» er også et spørsmål, men uten spørreord må MAYA kjenne hele svaret.
  const spm=erAsk(q);if(!spm&&askRen(q).split(' ').length<3)return null;const a=mayaSvar(q);if(!spm&&!a?.h)return null;
  return T.some(([t,H])=>t==='Your word'||H.some(h=>begynner(q.toLowerCase(),h[1])))||sosPasser(q,T)?null:{a};
}
// Det søket viser for et spørsmål, eller null når det er et vanlig søk. T er de vanlige treffene.
function askSok(q,T){
  const R=askGjelder(q,T);if(!R)return null;const a=R.a;
  if(askUr&&(a||erSporsmaal(q)))return{G:[...askRader(q),...nettOgSpor(q,T).filter(g=>g[0]!=='Ask')]};
  if(a?.valg)return{A:{ask:a,stor:a.stor},G:[['',[]],['',a.valg.map(([n,v,s,x])=>[n?ico(n):sokSy('calendar-days'),v,x,()=>sqbSok(s),{bli:true}])]]};
  if(a)return{A:{ask:a,stor:a.stor},G:[['',a.knapp?[[ic(a.knapp[2]||'arrow-right'),a.knapp[0],'',a.knapp[1]]]:[],'amk'],...(videre=>videre.length?videre:askRader(q))(askVidere(q))]};if(!erSporsmaal(q))return null;
  const D=nettOgSpor(q,T).filter(g=>g[0]!=='Ask');if(askHalv(q))return{G:[...askRader(),...D]};
  const[C,G]=sporR(q);return{A:{ask:{stor:'That isn’t in your numbers',p:'Claude can try. It uses some of your Claude limit.',vet:true},stor:'?',ingen:true},F:[],G:[['',[[ic('sparkles'),'Ask Claude','',C[3]]],'amk'],...askRader(),...D,['Somewhere else',[G]]]};
}
// Svaret: bildet og det store tallet, én linje, knappen, og grafen til høyre når den hjelper.
const askHtml=(a,knapp)=>`<div class="ama ${a.side?'medg':''} ${a.vet||a.valg?'vet':''}"><div><div class="amt">${a.ikon||(a.bilde?ico(a.bilde):'')}<b>${esc(a.stor)}</b></div>${a.p?`<p>${esc(a.p)}</p>`:''}${knapp}</div>${a.side?`<div class="amg">${a.side}</div>`:''}</div>${a.fig?`<div class="amf">${a.fig}</div>`:''}`;
// Svaret kommer mykt inn én gang. Tegnes det samme svaret på nytt, som når du går med piltastene, står det stille.
let askVist='';function askInn(a){const k=a?a.stor+'|'+(a.p||''):'';if(k&&k!==askVist)for(const e of $('hits').querySelectorAll('.ama,.amf'))e.classList.add('amny');askVist=k}
