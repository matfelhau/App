/* Ask Maya: et spørsmål om dine egne tall, på norsk eller engelsk, skrevet i søket eller sagt til mikrofonen. Settes inn etter sokspor.js av build.py. */
// mayaSvar(tekst) er den eneste inngangen, også for talen. Den gir null når teksten ikke er et spørsmål MAYA forstår helt. Ellers gir den ett av to:
//   {stor, p, h, bilde, side, fig, knapp:[navn, det som skjer]}: svaret. stor og p er ren tekst. side er grafen til høyre, fig er den under.
//   {valg:[[ikon, navn, spørsmålet, tekst til høyre]], stor, p}: MAYA er usikker på spillet eller tiden, og viser valgene.
// MAYA gjetter aldri: ett ord den ikke kjenner, og svaret er null. Tallene kommer fra de samme funksjonene som sidene bruker.
const askOrd=s=>new Set(s.split(' ')),askRe=(s,f='')=>new RegExp(`(?<![\\p{L}\\p{N}])(?:${s})(?![\\p{L}\\p{N}])`,'u'+f);
const askRen=t=>String(t).toLowerCase().replace(/[™®©]/g,'').replace(/['’`´]s(?![\p{L}])/gu,' is').replace(/['’`´]/g,'').replace(/[^\p{L}\p{N}]+/gu,' ').replace(/\bpc (?=en\b|n\b)/g,'pc').replace(/\bmaa?ned/g,'måned').replace(/\bi gar\b/g,'i går').trim();
// Ordene et spørsmål kan ha. Fyll sier ingenting om hva det spørres om.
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
  ['(?:so far )?this week|(?:så langt |hittil )?(?:denne uk(?:a|en|e)|i uk(?:a|en))',()=>askUke(0)],['last week|(?:the )?previous week|(?:i )?(?:forrige|sist|siste) uk(?:a|en|e)',()=>askUke(-1)],
  ['(?:so far )?this month|(?:så langt |hittil )?denne (?:måneden|måned|mnd)',()=>svTid('this month')],['last month|(?:the )?previous month|(?:i )?(?:forrige|sist|siste) (?:måned|måneden|mnd)',()=>svTid('last month')],
  ['(?:so far )?this year|(?:så langt |hittil )?i år|dette året',()=>svTid('this year')],['last year|i fjor|(?:forrige|sist|siste) år',()=>svTid('last year')],
  ['in total|in all|(?:of )?all time|altogether|ever|totalt|i alt|noen ?gang|noensinne|til ?sammen|gjennom tidene',()=>({slag:'alt'})],
  [`(?:on |på )?(?:last |sist |forrige )?(${[...ASKUD,...ASKUE].join('|')})`,m=>{const i=ASKUD.indexOf(m[1]);return svTid('last '+(i<0?m[1]:ASKUE[i]))}],
  [`(?:in |i )(${ASKMA})(?: (20\\d\\d))?|(${ASKMA}) (20\\d\\d)`,m=>svTid(askMnd(m[1]||m[3])+(m[2]||m[4]?' '+(m[2]||m[4]):''))],['(?:in |i )?(20\\d\\d)',m=>svTid(m[1])]].map(([s,f])=>[askRe(s),f]);
// Slik står tiden i en setning.
function askNaar(t){
  const idag=key(Date.now()),år=t.a?.slice(0,4)===idag.slice(0,4)?{}:{year:'numeric'};if(t.slag==='alt')return'in all';
  if(t.slag==='dag'){const k=dagerSiden(t.a);return k===0?'today':k===1?'yesterday':`on ${fmt(from(t.a),{weekday:'long',day:'numeric',month:'long',...år})}`}
  if(t.slag==='kuke')return t.b>=idag?'this week':'last week';if(t.slag==='uke')return'in the last 7 days';
  if(t.slag==='mnd')return t.m===idag.slice(0,7)?'this month':`in ${fmt(from(t.a),{month:'long',...år})}`;return t.a.slice(0,4)===idag.slice(0,4)?'this year':`in ${t.a.slice(0,4)}`;
}
const ASKPER=[['Today','today'],['This week','this week'],['This month','this month'],['This year','this year']];
/* ---------- Spillet ---------- */
// Spillene du har spilt, og de du har. Skjulte spill finnes ikke her, så MAYA svarer som om den ikke kjenner dem.
function askSpill(){const S=nSkjult(),N=toNavn().filter(svSpill),har=new Set(N.map(likt));for(const x of bibliotek()){const n=x.m||x.n;if(!har.has(likt(n))&&!S(n)&&!S(x.n)&&(!has(store.apps,n)||catOf(n)==='Spill')&&!skjultSpill(x.n)){har.add(likt(n));N.push(n)}}return N}
// Det hele navnet, det lengste først: «Hades II» går foran «Hades».
function askHelt(t,N){let b=null;for(const n of N)for(const r of new Set([askRen(n),askRen(vis(n))]))if(r&&(!b||r.length>b.r.length)&&(' '+t+' ').includes(' '+r+' ')&&!r.split(' ').every(o=>ASKALLE.has(o)))b={n,r};return b}
// Et stykke av navnet, forkortelsen, eller nesten riktig skrevet. sikker er sann når bare ett spill passer, og det ikke er skrevet feil.
function askLikt(s,N){
  if(!/\p{L}/u.test(s))return{L:[],sikker:false}; // Bare et tall er ikke et navn.
  const k=s.replace(/ /g,''),g=GSNAVN.get(k),R=N.map(n=>[n,askRen(n)]);
  for(const f of[([n])=>g&&gachaInfo(n)===g,([,r])=>(r+' ').startsWith(s+' '),([,r])=>(' '+r+' ').includes(' '+s+' '),([n])=>k.length>1&&(forbokst(n)===k||forbokst(n.replace(/[:\-–]/g,' '))===k),([,r])=>s.length>2&&r.startsWith(s)]){const L=R.filter(f);if(L.length)return{L:L.map(x=>x[0]),sikker:L.length===1}}
  return{L:R.filter(([,r])=>nesten(s,r)).map(x=>x[0]),sikker:false};
}
/* ---------- Svarene ---------- */
// Et skjult spill teller med, og heter «Hidden game» som ellers i MAYA. Det navnet setter vis().
const askMed=n=>catOf(n)==='Spill',askStor=s=>s[0].toUpperCase()+s.slice(1),askTekst=h=>sqbTekst(String(h).replace(/<span class="sqb">[^]*$/,'')),askSiden=n=>nSkjult()(n)?['Open Games',gaaTil('spill')]:['Open the game page',tilSide(n)],askDato=(k,o={})=>fmt(from(k),{day:'numeric',month:'long',...(k.slice(0,4)===key(Date.now()).slice(0,4)?{}:{year:'numeric'}),...o});
const askEtter=t=>{const først=key(dayAt(Math.max(0,age())));return age()<0?{stor:'Nothing yet',p:'MAYA has no numbers yet.'}:t.a&&(t.b<først)?{stor:'Not tracked',p:`MAYA started tracking on ${askDato(først)}.`}:t.a&&t.a>key(Date.now())?{stor:'Not yet',p:'That day hasn’t come.'}:null};
// Minuttene i en periode. I dag er det samme tallet som øverst på Overview.
const askMin=(t,f)=>{const nå=key(Date.now()),x=Math.min(Math.max(0,age()),dagerSiden(t.a||nå)),y=t.slag==='alt'?0:Math.max(0,dagerSiden(t.b));return t.slag==='dag'&&!y&&!x?iDag(f):span(t.slag==='alt'?Math.max(0,age()):x,y,f)};
// Uka før, like mange dager inn i den. Samme sammenligning som på Your week.
function askMot(t,f){
  const u=t.a,fu=forsteUke(),k0=dagerSiden(u),k1=Math.max(0,k0-6),n=k0-k1+1;if(!(u>fu&&(pluss(u,-7)>fu||!!store.days[fu])))return'';const m=span(k0+7,k1+7,f);
  return m<1?'':n<7?` It was ${dur(m)} by ${fmt(dayAt(k1),{weekday:'long'})} last week.`:` The week before was ${dur(m)}.`;
}
function askSpilt(t,n){
  if(t.slag==='alt'){if(!n){const m=add(samling().map(x=>x.m));return{stor:timerTekst(m),h:'Played in all',p:`Played since ${askDato(key(dayAt(Math.max(0,age()))))}.`,fig:svSoyler(samling().filter(x=>askMed(x.n)).map(x=>[x.n,x.m]).sort((a,b)=>b[1]-a[1])),knapp:['Open Games',gaaTil('spill')]}}
    const x=medNavn(n),m=x.min,u=span(6,0,'a:'+n);return m<1?{stor:'Not played yet',bilde:n,p:`MAYA hasn’t seen you play ${vis(n)}.`,knapp:askSiden(n)}:{stor:timerTekst(m),h:`${vis(n)}, in all`,bilde:n,p:`${vis(n)} in all.${u>=1?` ${dur(u)} of it in the last 7 days.`:''}`,knapp:askSiden(n)}}
  const naar=askNaar(t),f=n?'a:'+n:'c:Spill',hva=n?vis(n):'Played',h=`${hva} ${naar}`;
  if(t.slag==='kuke'||t.slag==='uke'){const m=askMin(t,f),knapp=n?askSiden(n):t.slag==='kuke'?['Open Your week',()=>UDO.uke(t.a)]:['Open Games',gaaTil('spill')];return{stor:dur(m),h,bilde:n,p:(m>=1?`${h}.`:n?`You didn’t play ${vis(n)} ${naar}.`:`No games ${naar}.`)+(t.slag==='kuke'&&m>=1?askMot(t,f):''),side:m>=1?svDager(t.a,t.b,n):'',knapp}}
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
  return{stor:askStor(askDag(k)),bilde:x.n,p:`${navn}${askDato(k)}, ${klok(x.s)} to ${klokE(x)}. That is ${dur(x.m)}.`,side:askLinje(x),knapp};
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
function askPc(t,f){
  const naar=askNaar(t),ai=f==='c:AI',m=askMin(t,f),h=`${ai?'AI':'On the PC'} ${naar}`;
  return{stor:t.slag==='alt'?timerTekst(m):dur(m),h,p:`${ai?'With AI':'On the PC'} ${naar}.${t.slag==='kuke'?askMot(t,f):''}`,side:(t.slag==='kuke'||t.slag==='uke')&&m>=1?svDager(t.a,t.b,'',f):'',knapp:ai?['Open AI',gaaTil('ai')]:['Open PC time',gaaTil('pc-tid')]};
}
function askReset(n,uke){
  const I=gqValg(n),t=uke?I.uk===null?null:gqNyUke(I.nt,I.uk):gqNyDag(I.nt),knapp=['Open Gacha',gaaTil('gacha')];if(!I.vet||t===null)return{stor:'Not known',bilde:n,p:`MAYA doesn’t know when ${uke?'the week in ':''}${vis(n)} resets.`,knapp};
  const k=key(t),d=-dagerSiden(k),kveld=new Date(t).getHours()<6&&(d===0||d===1);return uke?{stor:`${d===0?'Today':d===1?'Tomorrow':fmt(t,{weekday:'long'})} ${klok(t)}`,bilde:n,p:`The week in ${vis(n)} resets then.`,knapp}:{stor:klok(t),bilde:n,p:`${vis(n)} resets ${kveld?'tonight':d===0?'today':'tomorrow'}.`,knapp};
}
/* ---------- Forstå spørsmålet ---------- */
// Leser teksten: spillet, tiden, og ordene som er igjen. svar er null når et ord er ukjent.
const askGacha=()=>gqSpill().filter(n=>!skjultSpill(n));
function askLes(tekst){
  let t=askRen(tekst);if(!t||t.length>160)return null;const N=askSpill(),h=askHelt(t,N);let n='',T=null;if(h){n=h.n;t=(' '+t+' ').replace(' '+h.r+' ',' | ').trim()}
  for(const[re,f]of ASKTID){const m=re.exec(t);if(!m)continue;const v=f(m);if(!v)continue;T=v;t=t.slice(0,m.index)+' | '+t.slice(m.index+m[0].length);break}
  return{n,t:T,O:t.split(' ').filter(o=>o&&o!=='|'),N};
}
// Hvert slag spørsmål: [ordene som må være med, ordene som ellers kan være med, om det kan ha et spill, hvordan det spørres, svaret].
function askSlag(L){
  // «How many games» og «how much did I spend» spør om antall og penger, ikke om tid.
  const W=new Set(L.O),s0=L.O.join(' ');if(askRe('(?:many|mange)(?! (?:hours|minutes|timer|minutter))').test(s0)||askRe('spent|spend|brukte?|bruke').test(s0)&&!askRe('time|tid|tiden|hours|timer|minutes|minutter|pc|pcen|pcn|computer|datamaskinen?|maskinen|ai|ki').test(s0))return null;
  const har=k=>[...ASKORD[k]].some(o=>W.has(o)),naar=W.has('when')||W.has('når'),i=k=>k.split(' ').flatMap(x=>[...ASKORD[x]]);
  if(har('reset')&&(naar||W.has('time')||W.has('reset'))&&!har('spill'))return{k:'reset',ord:i('reset ukes mye'),spill:'gacha'};
  if(har('lengst')&&har('okt'))return{k:'lengst',ord:i('lengst okt spill'),spill:1};
  if(har('sang')&&har('mest'))return{k:'sang',ord:i('sang mest spill hort')};if(har('mest')&&(har('artist')||har('hort')&&(W.has('hvem')||W.has('who'))))return{k:'artist',ord:i('artist mest spill hort')};
  if((har('musikk')||har('hort'))&&!har('mest')&&har('mye'))return{k:'musikk',ord:i('musikk hort mye spill')};
  if(har('mest')&&har('spill')&&!naar)return{k:'mest',ord:i('mest spill mye')};
  if(har('spill')&&!L.t&&(har('sist')||naar))return{k:'sist',ord:i('sist spill'),spill:1};
  // «How many hours do I have in Rust»: timene og et spill, uten ordet spilt.
  if(L.n&&!har('spill')&&(W.has('hours')||W.has('timer'))&&(W.has('have')||W.has('har')))return{k:'spilt',ord:i('mye'),spill:1};
  if(har('pc')&&(har('mye')||L.t))return{k:'pc',ord:i('pc bruk mye')};if(har('ai')&&(har('mye')||L.t))return{k:'ai',ord:i('ai bruk mye')};
  if(har('spill')&&(har('mye')||L.t&&!naar))return{k:'spilt',ord:i('spill mye'),spill:1};return null;
}
const askValg=(stor,p,V)=>({stor,p,valg:V}),askSpm=(k,n,t)=>{const g=n?' '+vis(n):'';return{reset:`When does${g} reset?`,lengst:`What is my longest session of${g}?`,sist:`When did I last play${g}?`,spilt:n&&!t?`How much have I played${g}?`:`How much did I play${g} ${t||''}?`,pc:`How much did I use the PC ${t}?`,ai:`How much did I use AI ${t}?`,musikk:`How much music did I listen to ${t}?`}[k].replace(/\s+\?/,'?')};
function mayaSvar(tekst){
  const L=askLes(tekst),S=L&&askSlag(L);if(!S)return null;const rest=L.O.filter(o=>!ASKFYLL.has(o)&&!S.ord.includes(o)),perTekst=L.t?askNaar(L.t).replace(/^on \w+ /,'on '):'';let n=L.n;
  if(rest.length){
    if(!S.spill||n)return null;const s=rest.join(' ');if(!askRen(tekst).includes(s))return null;const A=askLikt(s,S.spill==='gacha'?askGacha():L.N);if(!A.L.length)return null;if(A.sikker)n=A.L[0];
    else return askValg(A.L.length>1?'Which game?':'Is it this one?','',A.L.slice(0,5).map(x=>[x,vis(x),askSpm(S.k,x,perTekst),'']));
  }
  if(n&&!S.spill)return null;
  if(S.k==='reset'){const G=askGacha(),uke=L.O.some(o=>ASKORD.ukes.has(o));if(!n&&!G.length||n&&!erGacha(n))return null;if(!n&&G.length>1)return askValg('Which game?','',G.slice(0,6).map(x=>{const a=askReset(x);return[x,vis(x),askSpm('reset',x),/\d/.test(a.stor)?a.stor:'']}));return askReset(n||G[0],uke)}
  if(S.k==='sist')return askSist(n);if(S.k==='lengst'){if(L.t&&L.t.slag!=='alt')return null;const x=gameSess().filter(x=>askMed(x.n)&&(!n||x.n===n)).sort((a,b)=>b.m-a.m||a.s-b.s)[0];return x?{stor:dur(x.m),h:'Longest session',bilde:x.n,p:`${vis(x.n)}, ${askDato(key(x.s))}, ${klok(x.s)} to ${klokE(x)}.`,side:askLinje(x),knapp:['Open Sessions',()=>svDagen(key(x.s))]}:{stor:'No sessions yet',p:'MAYA hasn’t seen you play a game.',knapp:null}}
  const hele={slag:'alt'},t=L.t||(['sang','artist','mest'].includes(S.k)||n?hele:null);if(!t)return askValg('When?','',ASKPER.map(([v,q])=>['',v,askSpm(S.k,'',q),'']));
  return askEtter(t)||(S.k==='mest'?askMest(t):S.k==='pc'?askPc(t,''):S.k==='ai'?askPc(t,'c:AI'):S.k==='spilt'?askSpilt(t,n):askMusikk(t,S.k));
}
/* ---------- I søket ---------- */
// Spørsmålene MAYA foreslår. Uten tall eller spill foreslås ingenting.
function askForslag(){
  if(age()<0)return[];const n=gameSess().findLast(x=>svSpill(x.n))?.n,g=askGacha()[0];return[...(n?[askSpm('spilt','','this week'),askSpm('sist',n)]:[]),...(g?[askSpm('reset',g)]:[]),askSpm('pc','','today'),...(n?['What is my most played game this year?']:[])].slice(0,4);
}
const askHusk=q=>{const a=erAsk(q)&&mayaSvar(q);return a?.h?{h:esc(a.h),stor:esc(a.stor)}:null},askRad=q=>[sokSy('message-circle'),q,'',()=>sqbSok(q),{bli:true}],askRader=(q='',n=3)=>{const L=askForslag().filter(x=>askRen(x)!==askRen(q)).slice(0,n).map(askRad);return L.length?[['Ask Maya',L]]:[]};
const ASKCUE=askOrd('how what when which who hvor hva når hvilken hvilket hvilke hvem did har show vis tell i jeg my min mitt mine'),erAsk=q=>/\?\s*$/.test(q)||askRen(q).split(' ').some(o=>ASKCUE.has(o));
// Et spørsmål som ikke er skrevet ferdig: bare det siste ordet er ukjent.
const askHalv=q=>!/\?\s*$/.test(q)&&askRen(q).split(' ').slice(0,-1).every(o=>ASKALLE.has(o));
// Det søket viser for et spørsmål, eller null når det er et vanlig søk. T er de vanlige treffene.
function askSok(q,T){
  // «Time played today» er også et spørsmål, men uten spørreord må MAYA kjenne hele svaret.
  const spm=erAsk(q);if(!spm&&askRen(q).split(' ').length<3)return null;const a=mayaSvar(q);if(!spm&&!a?.h)return null;
  const navn=T.some(([t,H])=>t==='Your word'||H.some(h=>begynner(q.toLowerCase(),h[1])));if(navn)return null;
  if(a?.valg)return{A:{ask:a,stor:a.stor},G:[['',[]],['',a.valg.map(([n,v,s,x])=>[n?ico(n):sokSy('calendar-days'),v,x,()=>sqbSok(s),{bli:true}])]]};
  if(a)return{A:{ask:a,stor:a.stor},G:[['',a.knapp?[[ic('arrow-right'),a.knapp[0],'',a.knapp[1]]]:[],'amk'],...askRader(q)]};if(!erSporsmaal(q))return null;
  const D=nettOgSpor(q,T).filter(g=>g[0]!=='Ask');if(askHalv(q))return{G:[...askRader(),...D]};
  const[C,G]=sporR(q);return{A:{ask:{stor:'That isn’t in your numbers',p:'Claude can try. It uses some of your Claude limit.',vet:true},stor:'?',ingen:true},F:[],G:[['',[[ic('sparkles'),'Ask Claude','',C[3]]],'amk'],...askRader(),...D,['Somewhere else',[G]]]};
}
// Svaret: bildet og det store tallet, én linje, knappen, og grafen til høyre når den hjelper.
const askHtml=(a,knapp)=>`<div class="ama ${a.side?'medg':''} ${a.vet||a.valg?'vet':''}"><div><div class="amt">${a.bilde?ico(a.bilde):''}<b>${esc(a.stor)}</b></div>${a.p?`<p>${esc(a.p)}</p>`:''}${knapp}</div>${a.side?`<div class="amg">${a.side}</div>`:''}</div>${a.fig?`<div class="amf">${a.fig}</div>`:''}`;
// Svaret kommer mykt inn én gang. Tegnes det samme svaret på nytt, som når du går med piltastene, står det stille.
let askVist='';function askInn(a){const k=a?a.stor+'|'+(a.p||''):'';if(k&&k!==askVist)for(const e of $('hits').querySelectorAll('.ama,.amf'))e.classList.add('amny');askVist=k}
