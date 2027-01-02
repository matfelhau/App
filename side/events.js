/* Siden Events under Play: tidslinje for gacha-spillene, med bannere, nye versjoner og hendelser (Mathias 29.12.2026, nye-sider-1 A). Settes inn foran start.js av build.py. */
// store.evdato={t: {gi: sist hentet}, l: [{i: id, k: kilden, y: 'b' banner, 'e' hendelse eller 'v' versjon, n: navnet, a, b: fra og til, b er '' når slutten ikke er kjent, u: nyheten det står i, gv: det eventet gir og krever (eventgave.js)}], f: {id: 'a' eller 'b'}, det du vil ha beskjed om dagen før, h: {id: [dagen som kjenner igjen perioden, siste dag eller '']}, det du har haket av, v: karakterene du venter på (eventvent.js)}.
// Datoene leses bare fra spillets egne nyheter, og bare når de står der. Et klokkeslett er '2027-01-12T14:59' og så '8' for UTC+8 eller 's' for tiden på serveren din. Ingenting gjettes.
const EVLK={'Genshin Impact':'gi','Honkai: Star Rail':'sr','Zenless Zone Zero':'zz','Neverness to Everness':'nte','StarSavior':'ss'},EVLNYTT={gi:'https://genshin.hoyoverse.com/en/news/detail/',sr:'https://hsr.hoyoverse.com/en-us/news/',zz:'https://zenless.hoyoverse.com/en-us/news/',nte:'https://store.steampowered.com/news/app/4508340/view/',ss:'https://store.steampowered.com/news/app/3609080/view/'};
// Versjoner og event huskes i litt over et år, for de står under grafen på Time and stats (grafhend.js). Gamle bannere står i tidslinjen her (ga-eventbak A, Mathias 2.1.2027).
const EVLGJEM=400;
// EVLFOR er hvor mange dager tidslinjen går tilbake. Den er så lang som det eldste banneret.
let EVLFOR=10;const EVLDAG=30,EVLMINST=10,EVLTID=/^20\d\d-\d\d-\d\dT\d\d:\d\d[8s]$/,EVLHENT=12*36e5;let evlRull=null,evlValgt='',evlAlt=new Set,evlGang=false,evlProvd={},evlDrar=null,evlDro=false,evlVist='';
// Kom datoene ikke sist, står det med en gang du åpner siden, også etter omstart, mens MAYA prøver igjen. Et spill som hentes for første gang, holder av tre linjer til svaret er her. Er det færre, folder det seg sammen.
const evlFeil=(k,ja)=>{const F={...sistTa('evlfeil')};if(ja===undefined)return!!F[k];if(!!F[k]===ja)return;if(ja)F[k]=1;else delete F[k];if(Object.keys(F).length)sistGjem('evlfeil',F);else sistGlem('evlfeil')};
// Et program som er eldre enn siden, kjenner ikke alle kildene. Da er spillet som et uten datoer.
const evlUkjent=new Set,evlKilde=n=>{const k=EVLK[gachaInfo(n)?.[0]]||'';return evlUkjent.has(k)?'':k},evlL=()=>store.evdato?.l||[];
function renskEvdato(s){
  if(s.evdato===undefined)return;const o=erObj(s.evdato)?s.evdato:{},I=new Set,K=Object.values(EVLK),L=(Array.isArray(o.l)?o.l:[]).filter(x=>erObj(x)&&typeof x.i==='string'&&K.includes(x.k)&&['b','e','v'].includes(x.y)&&pzTekst(x.n,160)&&EVLTID.test(x.a)&&(x.b===''||EVLTID.test(x.b))&&/^\d{1,20}$/.test(x.u)&&!I.has(x.i)&&I.add(x.i)).map(({i,k,y,n,a,b,u,gv})=>{const v=y==='e'&&evgRens(gv);return{i,k,y,n,a,b,u,...(v?{gv:v}:{})}});
  const t=Object.fromEntries(Object.entries(erObj(o.t)?o.t:{}).filter(([k,v])=>K.includes(k)&&Number.isFinite(v)&&v>0)),f=Object.fromEntries(Object.entries(erObj(o.f)?o.f:{}).filter(([,v])=>v==='a'||v==='b')),h=Object.fromEntries(Object.entries(erObj(o.h)?o.h:{}).filter(([,v])=>Array.isArray(v)&&pzErDag(v[0])&&(v[1]===''||pzErDag(v[1]))).map(([i,v])=>[i,v.slice(0,2)]));
  const v=evvRens(o.v);if([L,t,f,h,v].some(x=>Object.keys(x).length))s.evdato={t,l:L,f,...(Object.keys(h).length?{h}:{}),...(Object.keys(v).length?{v}:{})};else delete s.evdato;
}
/* ---------- Nyhetene ---------- */
const EVLMND='Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' '),evlUtc=t=>Date.parse(t.slice(0,16)+'Z');
// «Dec 23» uten år hører til det året som er nærmest dagen nyheten kom. Alt blir til 2026/12/23 06:00.
const evlDatoer=(x,ute)=>x.replace(/\b(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.? (\d{1,2})(?:, (20\d\d))?(?:,? +(?:from )?(\d\d:\d\d))?/g,(_,m,d,å,k)=>{
  const M=EVLMND.indexOf(m),Å=å?+å:[-1,0,1].map(j=>new Date(ute).getUTCFullYear()+j).sort((a,b)=>Math.abs(Date.UTC(a,M,+d)-ute)-Math.abs(Date.UTC(b,M,+d)-ute))[0];return`${Å}/${p2(M+1)}/${p2(+d)}${k?' '+k:''}`});
const EVLD=/(20\d\d)[/-](\d\d?)[/-](\d\d?)(?:\s+(\d\d):(\d\d))?/;
function evlEn(t,sone,slutt){const m=EVLD.exec(t);if(!m)return'';const s=/UTC ?\+ ?8/.test(t)?'8':/server time/i.test(t)?'s':sone,r=`${m[1]}-${p2(+m[2])}-${p2(+m[3])}T${m[4]?m[4]+':'+m[5]:slutt?'23:59':'00:00'}`;return Number.isFinite(evlUtc(r))&&pzErDag(r.slice(0,10))?r+s:''}
// Spillet stenger når oppdateringen begynner, kl. 06.00 (UTC+8), og alle fire skriver at den tar fem timer. Det nye kan spilles fra da.
const EVLOPPD=5,evlAapner=t=>new Date(evlUtc(t)+EVLOPPD*36e5).toISOString().slice(0,16)+t[16];
// «After the Version 7.3 update—2027/01/05 17:59» eller «2026/12/23 10:00 (server time) – 2027/01/12 03:59 (server time)».
function evlFraTil(linje,V){
  const D=/^(.*?)\s*[–—]\s*(.*)$/.exec(linje)||/^(.*?\d)\s*-\s*(20\d\d[/-].*)$/.exec(linje);if(!D)return null;const b=evlEn(D[2],'s',true);if(!b)return null;
  const v=/after (?:the )?(?:Version (\d+\.\d) )?update/i.exec(D[1]);let a=evlEn(D[1],b.at(-1));if(v){const dag=a.slice(0,10);a=v[1]?V[v[1]]||'':a&&(Object.values(V).find(x=>x.slice(0,10)===dag)||evlAapner(dag+'T06:008'))}
  return a&&evlUtc(b)>evlUtc(a)&&evlUtc(b)-evlUtc(a)<130*864e5?{a,b}:null;
}
const evlOg=L=>L.length<2?L.join(''):L.slice(0,-1).join(', ')+' and '+L.at(-1),evlRent=t=>t.replace(/\s+/g,' ').trim().replace(/^[“"](.*)[”"]$/,'$1');
// StarSavior skriver «After the December 31, 2026 maintenance - January 15, 2027 04:00 (UTC+9)», og eldre notater bruker UTC. Alt lagres som UTC+8. F er når vedlikeholdet er ferdig, for hver dag.
const evlSone=(t,ni)=>Number.isFinite(evlUtc(t))&&pzErDag(t.slice(0,10).replaceAll('/','-'))?new Date(evlUtc(t.replaceAll('/','-').replace(' ','T'))+(ni?-1:8)*36e5).toISOString().slice(0,16)+'8':'';
function evlSsTid(l,F){
  const m=/Event Period:\s*(.+?)\s+[-–—]\s+(20\d\d\/\d\d\/\d\d \d\d:\d\d),? \(?UTC( ?\+ ?9)?(?![ \d]*\+)/.exec(l);if(!m)return null;const b=evlSone(m[2],m[3]),e=/after the (20\d\d\/\d\d\/\d\d) maintenance/i.exec(m[1]),s=/^(20\d\d\/\d\d\/\d\d \d\d:\d\d)/.exec(m[1]),a=e?F[e[1]]:s&&evlSone(s[1],m[3]);
  return a&&b&&evlUtc(b)>evlUtc(a)&&evlUtc(b)-evlUtc(a)<130*864e5?{a,b}:null;
}
// Navnet står i linjen over perioden: The “Base Missions” event will begin. Noen har to anførselstegn etter hverandre, og noen står uten.
const evlSsNavn=l=>{const m=/[“”"](.+)[“”"]((?: [A-Z][\w’'-]*)*)/.exec(l),n=m?m[1].replace(/^.*[“"]\s*/,'').replace(/[,.\s]+$/,'')+m[2]:/^▶\s*(.+?) will begin\b/.exec(l)?.[1]||'';return n.replace(/\s+Event$/i,'')};
// Alle hendelsene i nyhetene til et spill. V er når hver versjon kan spilles, og VS når den er over.
function evlLes(k,N){
  const V={},VS={},U=[],inn=(y,n,p,u,B)=>{n=evlRent(n).slice(0,160);if(!n||!p)return;const i=`${k}:${y}:${likt(n)}:${p.a.slice(0,10)}`;const v=B&&evgLes(B)||null,f=U.find(x=>x.i===i);if(!f)U.push({i,k,y,n,a:p.a,b:p.b,u,...(v?{gv:v}:{})});else if(v)f.gv??=v};
  const A=N.map(x=>({u:x.i,T:evlDatoer(x.n,x.t),L:evlDatoer(x.x,x.t).split('\n').map(l=>l.trim()).filter(Boolean),v:/(?:Version |\bV)(\d+\.\d)\b/.exec(x.n)?.[1]})),kilde={};
  for(const x of A)if(x.v)for(const[i,l]of x.L.entries()){
    if(!V[x.v]&&/^(?:Begins at|.*Update maintenance begins|.*begin update maintenance on|.*undergo maintenance on|\[(?:Version )?Update (?:Start )?Time\])/i.test(l)){const t=evlEn(l,'8')||l[0]==='['&&evlEn(x.L[i+1]||'','8');if(t){V[x.v]=evlAapner(t);kilde[x.v]=x.u}}
    const s=/^(?:※ )?.*?Version (\d+\.\d) will run (?:for \d+ days, ending on|from .*? until) (20.*)$/.exec(l),t=s&&evlEn(s[2],'8');if(t){VS[s[1]]=t;kilde['s'+s[1]]=x.u}
  }
  const bann=(M,u)=>{for(const[p,L]of M){const[a,b]=p.split('|');inn('b',evlOg([...new Set(L)]),{a,b},u)}},til=(M,p,n)=>{if(p&&n){const k=p.a+'|'+p.b;M.set(k,[...(M.get(k)||[]),evlRent(n)])}};
  for(const{T,L,u}of A){
    const M=new Map,neste=(i,f,n=3)=>L.slice(i,i+n).map(f).find(Boolean);
    if(k==='gi'&&/Event Wishes Notice/i.test(T))L.forEach((l,i)=>{const m=/^Event Wish .*?Boosted Drop Rate for (.+)!$/i.exec(l);if(m&&!/Epitome/.test(l)){const p=L.slice(i+1,i+6).map(q=>evlFraTil(q,V)).find(Boolean);for(const n of m[1].matchAll(/["”]\s*([^"“”(]+?)\s*\(/g))til(M,p,n[1])}});
    // Fase I har én periode for alle øverst. Fase II har en egen linje før hver figur.
    if(k==='zz'&&/Limited-Time Channels/i.test(T)){let p=null;for(const l of L){p=/^Event Duration:/i.test(l)?evlFraTil(l.replace(/^Event Duration:\s*/i,''),V):/period is as follows/i.test(l)?evlFraTil(l.replace(/^.*?as follows:?\s*/i,'').replace(/(\((?:server time|UTC\+8)\)).*$/i,'$1'),V)||p:p;for(const n of l.matchAll(/reception rate for the limited S-Rank Agents? ([^(]+?) \(/g))til(M,p,n[1])}}
    if(k==='nte')L.forEach((l,i)=>{const m=/Limited S-Class Character(?: Rerun)?s?: (.+)$/i.exec(l)||/Limited S-Class Characters? (.+?) Returns?$/i.exec(l);if(m)til(M,neste(i+1,q=>evlFraTil(q.replace(/^\w+:\s*/,''),V),2),m[1])});
    // Bare notatene til en oppdatering har tidene. Arcana følger alltid figuren, som våpnene i de andre spillene, så bare figuren står der.
    if(k==='ss'&&/Update Notes/i.test(T)){const F={};for(const l of L){const m=/Maintenance Schedule:\s*(20\d\d\/\d\d\/\d\d) \d\d:\d\d\s*[-–—]\s*(\d\d:\d\d),? \(?UTC( ?\+ ?9)?/i.exec(l);if(m)F[m[1]]=evlSone(m[1]+' '+m[2],m[3])}
      L.forEach((l,i)=>{const p=evlSsTid(l,F),h=L[i-1]||'';if(!p||/Arcana Observation/i.test(h))return;const n=evlSsNavn(h);if(/Savior Observation/i.test(h))til(M,p,n);else inn('e',n,p,u)})}
    bann(M,u);
    if(k==='sr'&&/Update Details/i.test(T)){let h='';for(const[i,l]of L.entries()){
      if(/^■/.test(l))h=l.replace(/^■\s*/,'');const m=/^Event Period:\s*(.+)$/i.exec(l);if(m)inn('e',h,evlFraTil(m[1],V),u,evgBlokk(L,i,/^■/));
      const r=/^((?:Apocalyptic Shadow|Pure Fiction|Memory of Chaos|Isee.?s Odyssey)): /.exec(l);if(r&&L[i+1])inn('e',r[1],evlFraTil(L[i+1],V),u)}}
    if(k==='zz'&&/(?:Event|City Fund) Details$/i.test(T)){const i=L.findIndex(l=>/^Event Duration/i.test(l));if(i>=0)inn('e',T.replace(/^Version [\d.]+ |\s*(?:Event )?Details$/gi,''),evlFraTil(L[i].replace(/^Event Duration:?\s*/i,'')||L[i+1]||'',V),u,L)}
    // Hendelsene som bare står i nyheten om hele versjonen: navnet på én linje, tiden under.
    if(k==='zz'&&/Update Announcement$/i.test(T)){let h='';for(const[i,l]of L.entries()){if(/^•/.test(l))h=l.replace(/^•\s*/,'');const m=/^Event Duration:\s*(.+)$/i.exec(l);if(m&&h){inn('e',h,evlFraTil(m[1],V),u,evgBlokk(L,i,/^•/));h=''}}}
    if(k==='nte'&&/Update Notice|Patch Notes/i.test(T))L.forEach((l,i)=>{const m=/^●\s*["“](.+)["”].*\bEvent$/i.exec(l),d=m&&/^Duration:\s*(.+)$/i.exec(L[i+1]||'');if(d)inn('e',m[1],evlFraTil(d[1],V),u,evgBlokk(L,i+1,/^●/))});
    if(k==='nte'&&/Limited-Time Event$/i.test(T)){const i=L.findIndex(l=>/Duration$/i.test(l));if(i>=0&&L[i+1])inn('e',T.replace(/\s*Limited-Time Event$/i,''),evlFraTil(L[i+1],V),u,L)}
    if(k==='gi'&&!/Event Wishes/i.test(T)&&/event/i.test(T)){const i=L.findIndex(l=>/^〓Event Duration〓$/i.test(l)),m=/"([^"]+)"/.exec(T);if(i>=0&&m&&L[i+1])inn('e',m[1],evlFraTil(L[i+1],V),u,L)}
  }
  // Slutter en versjon, begynner den neste da. Den får navnet sitt først når spillet har skrevet det.
  for(const v in V)inn('v','Version '+v,{a:V[v],b:VS[v]||''},kilde[v]);for(const v in VS)if(!Object.keys(V).some(w=>evlUtc(V[w])>=evlUtc(VS[v])-2*864e5))inn('v',EVLNESTE,{a:evlAapner(VS[v]),b:''},kilde['s'+v]);
  return U;
}
const EVLNESTE='Next version';
// Startdagen er del av id-en. Ved en rettelse må samme hendelse være entydig både før og etter.
// Det du har haket av, følger med på samme måte, med de nye dagene.
function evlFlyttVarsel(o,k,ny,har,f=o.f,som=v=>v){
  for(const x of o.l){
    if(x.k!==k||!f[x.i]||har.has(x.i))continue;
    // «Next version» får navnet sitt i en egen nyhet. Det er den første versjonen med navn fra da av, også om den er utsatt.
    if(x.y==='v'&&x.n===EVLNESTE){const y=ny.filter(y=>y.y==='v'&&y.n!==EVLNESTE&&evlUtc(y.a)>=evlUtc(x.a)-2*864e5).sort((p,q)=>evlUtc(p.a)-evlUtc(q.a))[0];if(y){f[y.i]??=som(f[x.i],y);delete f[x.i];continue}}
    // Et banner i samme nyhet på samme dager er det samme, også når MAYA har funnet en figur til.
    const lik=y=>y.k===k&&y.y===x.y&&y.u===x.u&&(y.n===x.n||x.y==='b'&&y.b===x.b&&y.a.slice(0,10)===x.a.slice(0,10)),L=ny.filter(lik);
    if(L.length!==1||o.l.some(y=>y!==x&&lik(y))||f[L[0].i])continue;
    f[L[0].i]=som(f[x.i],L[0]);delete f[x.i]
  }
}
// To ganger i døgnet, aldri mens du spiller, og bare for spillene på siden Gacha. Det som ikke lenger står i nyhetene, blir stående til det er over. Versjonene blir i tre år, til kurven i Performance (ytmer.js) og Version by version på siden for spillet (bibmer.js).
async function evlHent(){
  const st=store,nå=Date.now();if(!own||demo||!loaded||evlGang||playing())return;const K=[...new Set(gqSpill().map(evlKilde).filter(Boolean))].filter(k=>alderNaa(store.evdato?.t?.[k]||0,nå)>=EVLHENT&&alderNaa(evlProvd[k]||0,nå)>=18e5);if(!K.length)return;evlGang=true;let opptatt=false;
  try{for(const k of K){
    evlProvd[k]=nå;let N;try{N=JSON.parse(await desk.fs.readFile('spillnytt:'+k,'utf8'))}catch(e){if(/BUSY/.test(e.message)){delete evlProvd[k];opptatt=true;break}if(/EINVAL/.test(e.message)){evlUkjent.add(k);evlFeil(k,false);continue}console.warn(e);evlFeil(k,true);continue}
    if(st!==store||!loaded)return;if(!Array.isArray(N)||!N.length){evlFeil(k,true);continue}evlFeil(k,false);N=N.filter(x=>/^\d{1,20}$/.test(x?.i)&&typeof x.n==='string'&&typeof x.x==='string'&&Number.isFinite(x.t));
    const o=store.evdato||={t:{},l:[],f:{}},I=new Set(N.map(x=>x.i)),ny=evlLes(k,N),har=new Set(ny.map(x=>x.i));
    evlFlyttVarsel(o,k,ny,har);if(o.h)evlFlyttVarsel(o,k,ny,har,o.h,(_,y)=>[y.a.slice(0,10),y.b.slice(0,10)]);
    o.l=[...o.l.filter(x=>x.k!==k||!I.has(x.u)&&!har.has(x.i)&&!(x.n===EVLNESTE&&ny.some(y=>y.y==='v'))),...ny].filter(x=>evlUtc(x.b||x.a)>nå-(x.y==='v'&&x.n!==EVLNESTE?1100:x.y==='v'&&x.n!==EVLNESTE?1100:EVLGJEM)*864e5);o.t[k]=nå;evlHakRydd();save();soft()}}
  // Er et spill foran, spørres det igjen om et minutt. Tegnes siden på nytt her, spør den seg selv uten stans.
  finally{evlGang=false;if(!opptatt&&page==='events'&&K.some(evlGammel))soft()}
}
addEventListener('online',()=>{evlProvd={};if(page==='events')evlHent()});
/* ---------- Det som vises ---------- */
// En ny dag begynner kl. 04 på serveren, og kl. 05 i Neverness to Everness.
const evlServer=n=>{const m=(evlKilde(n)==='nte'?300:240)-gqValg(n).nt;return m<-720?m+1440:m},evlMs=(t,n)=>t?evlUtc(t)-(t[16]==='8'?480:evlServer(n))*6e4:null,evlMidt=t=>+from(key(t));
// evlVist er det du trykket på under grafen på Time and stats. Det er med også når det er over.
// Alt for ett spill, i millisekunder. Egne events har bare en siste dag, og vises fra i dag.
function evlFor(n){
  const nå=Date.now(),k=evlKilde(n),L=demo?EVLPROVE(n):evlL().filter(x=>k&&x.k===k).map(x=>({...x,a:evlMs(x.a,n),b:evlMs(x.b,n)})),i0=evlMidt(nå);
  return[...L.filter(x=>x.i===evlVist||(x.y==='v'?x.a>=i0:x.y==='b'?x.b>nå-EVLGJEM*864e5:x.b>nå)),...gqEvs(gqX(n),true).map(e=>({i:'o:'+e[0],y:'o',n:e[1],a:i0,b:+from(pluss(e[2],1))-6e4,id:e[0]})),...gkfFor(n)].map(x=>({...x,g:n}));
}
const evlAlle=()=>gqOrden().flatMap(evlFor),evlD=t=>fmt(t,{day:'numeric',month:'long'});
// Slutter noe om natten, er kvelden før den siste. Da står klokkeslettet også. Egne events og funn med bare en dag har ikke noe.
const evlSlutt=x=>evlD(x.b)+(x.y!=='o'&&!x.dag&&new Date(x.b).getHours()<6?', '+klok(x.b):'');
const evlNaar=x=>!x.b||x.a>Date.now()&&x.y==='v'?`from ${evlD(x.a)}`:x.a>Date.now()?`${evlD(x.a)} to ${evlSlutt(x)}`:x.b<Date.now()?`ended ${evlD(x.b)}`:`until ${evlSlutt(x)}`;
const evlOm=t=>{const d=until(key(t)),h=(t-Date.now())/36e5;return d<=0?h<1?'in less than an hour':`in ${fl(Math.round(h),'hour')}`:d===1?'tomorrow':`in ${d} days`};
const evlIgjen=x=>x.a>Date.now()?`Starts ${evlOm(x.a)}`:x.b&&x.b<=Date.now()?'Over':x.b?`Ends ${evlOm(x.b)}`:x.gf&&x.y!=='v'?'Started':'Out now';
// Det som slutter innen tre dager først, så bannere, nye versjoner, dine egne og resten. Hver boks får den første linjen med plass.
function evlLinjer(L){
  const R={b:0,v:1,o:2,e:3},nå=Date.now(),haster=x=>x.b>nå&&until(key(x.b))<=3?0:1,dag=x=>x.b?until(key(x.b)):1e6,S=[...L].sort((p,q)=>(p.b&&p.b<nå)-(q.b&&q.b<nå)||haster(p)-haster(q)||(haster(p)?0:dag(p)-dag(q))||R[p.y]-R[q.y]||(p.b||1e15)-(q.b||1e15)),B=[];
  // Et banner som starter samme dag som det forrige slutter, står rett etter det på samme rad, også når tidene går litt over hverandre.
  const etter=(p,q)=>p.y==='b'&&q.y==='b'&&p.b&&p.a<q.a&&key(p.b)===key(q.a);
  for(const x of S){let a=evlX(x.a),b=Math.max(a+EVLDAG*(evlKan(x)?2:1),evlX(x.b||x.ut||x.a+14*864e5));let l=B.findIndex(r=>{const n=r.find(q=>etter(q.x,x)||etter(x,q.x));if(!n)return false;const[v,h]=etter(n.x,x)?[Math.max(a,n.h),b]:[a,Math.min(b,n.v)];if(h-v<EVLDAG||!r.every(q=>q.v>=h||q.h<=v))return false;a=v;b=h;return true});
    if(l<0)l=B.findIndex(r=>r.every(q=>q.v>=b||q.h<=a));if(l<0){l=B.length;B.push([])}B[l].push({x,v:a,h:b})}return B;
}
const evlX=t=>Math.max(0,((t-evlMidt(Date.now()))/864e5+EVLFOR)*EVLDAG);
// Hvert spill har sin egen farge her. Den vanlige fargen til spillet brukes. Har et annet spill på siden den fra før, får det som kom sist, en ledig. De som har stått lengst, beholder altså sin når et nytt spill kommer til.
const EVLFARGE=['#b23b34','#4a55c9','#93389a','#7b5a1e','#35752a','#9c4a5e','#2b6f73','#80472a'];
// Grått ser avslått ut som bunn i en boks, så et spill med en grå farge får en ekte farge her. Et spill som aldri er målt på PC-en, har farge fra en annen liste, og den har også grått.
const evlGraa=f=>{const t=[1,3,5].map(i=>parseInt(f.slice(i,i+2),16));return Math.max(...t)-Math.min(...t)<36};
function evlFarger(N){
  const F={};for(const k in store.days)for(const n in store.days[k]?.a)if(!F[n]||k<F[n])F[n]=k;
  const M=new Map,valgt=n=>!!sFarge(sideFor(medNavn(n))),R=[...N].sort((a,b)=>valgt(b)-valgt(a)||(F[a]||'9').localeCompare(F[b]||'9')||a.localeCompare(b,'en')),tatt=new Set;
  for(const n of R){let q=spillfarge(n);const g=evlGraa(q);if(g||tatt.has(q))q=(g?['#4a55c9',...EVLFARGE,...SPFARGE]:[...SPFARGE,...EVLFARGE]).find(f=>!evlGraa(f)&&!tatt.has(f))||`hsl(${Math.round(M.size*137.5)%360} 48% 27%)`;tatt.add(q);M.set(n,q)}return M;
}
/* ---------- Ansiktene på bannerne ---------- */
// Bare karakterer MAYA har lest fra opptakene, med ikonet som alt ligger på PC-en (svB i statvideo.js). Ingenting hentes herfra. Navnet må være det samme, og stå på bare én karakter i spillet.
function evlKar(n,navn){
  const l=gkLik(navn);if(!l)return null;const en=L=>L.length===1?L[0]:null;
  if(SVSPILL.test(n)){const id=en(Object.keys(svF).filter(id=>gkLik(svFolk(id))===l));return id&&svM?.P.some(x=>x.id===id)?id:null}
  return en((gkM.get(n)?.P||[]).filter(x=>gkLik(x.navn)===l))?.id||null;
}
// Plassen bestemmes første gang banneret tegnes etter at du kom til siden, så navnet aldri flytter seg når et ikon kommer. Ikonene fra sist huskes, så plassen er der fra start også etter omstart. Et ikon som er nytt mens du ser på, er med neste gang.
const evlFPlass=new Map,evlFHusk=(n,navn,ja)=>{const k=likt(n)+'|'+gkLik(navn),F=sistTa('evlansikt')||{};if(ja===undefined)return has(F,k);if(has(F,k)===ja)return;const N={...F};if(ja)N[k]=1;else delete N[k];if(Object.keys(N).length)sistGjem('evlansikt',N);else sistGlem('evlansikt')};
addEventListener('hashchange',()=>{if(location.hash!=='#events'){evlFPlass.clear();evlVist=''}});
function evlAnsikt(x){
  if(x.y!=='b'||!own||demo)return[];let P=evlFPlass.get(x.i);const N=evlKar(x.g,x.n)||evlFHusk(x.g,x.n)?[x.n]:x.n.split(/, | and /).map(t=>t.trim()).filter(Boolean);if(!P)evlFPlass.set(x.i,P=new Map);
  return N.flatMap(navn=>{const id=evlKar(x.g,navn),b=!!id&&!!svB[id];if(!P.has(navn))P.set(navn,b||evlFHusk(x.g,navn));if(b||svTekst&&(!id||svBProvd.get(id)===0))evlFHusk(x.g,navn,b);return P.get(navn)?[{navn,id:b?id:''}]:[]});
}
const evlFj=(a,n)=>`<i class="evlfj" aria-hidden="true">${a.id?svImg(a.id,n):esc(a.navn.split(/\s+/).slice(0,2).map(t=>t[0]).join(''))}</i>`;
/* ---------- Hak av et event ---------- */
// Event og runder som har begynt, også dine egne. Starter det samme på nytt med en annen periode, er det ikke gjort. To dager er rom for en rettelse og for tidssonen.
const evlKan=x=>(x.y==='e'||x.y==='o')&&x.a<=Date.now(),evlMerk=x=>[key(x.y==='o'?x.b:x.a),x.b?key(x.b):''],evlGjortI=(i,dag)=>{const r=store.evdato?.h?.[i];return!!r&&Math.abs(from(r[0])-from(dag))<2.5*864e5},evlGjort=x=>(x.y==='e'||x.y==='o')&&evlGjortI(x.i,evlMerk(x)[0]);
function evlHakRydd(){
  const o=store.evdato,h=o?.h;if(!h)return false;const før=JSON.stringify(h),A=new Map(evlAlle().map(x=>[x.i,x]));
  const H0=new Set(Object.keys(h));gkfFlytt(h);for(const i in h)if(!H0.has(i)&&A.has(i))h[i]=evlMerk(A.get(i));
  for(const i in h){const x=A.get(i);if(x?evlGjort(x):(h[i][1]||pluss(h[i][0],15))>=key(Date.now()-864e5)){if(x)h[i]=[h[i][0],evlMerk(x)[1]]}else delete h[i]}
  const ut=JSON.stringify(h)!==før;if(!Object.keys(h).length)delete o.h;return ut;
}
function evlHak(i){
  if(evlDro){evlDro=false;return}if(dobbelt())return;if(demo)return say('Works in the app on your PC.');const x=evlFinn(i);if(!x||!evlKan(x)||venterPåFil())return;
  const sett=v=>{const o=store.evdato||={t:{},l:[],f:{}},h=o.h||={};if(v)h[i]=v;else delete h[i];if(!Object.keys(h).length)delete o.h},før=store.evdato?.h?.[i],ja=!evlGjort(x),V=ja?(store.varsler||[]).filter(v=>v.id==='event'+i):[];
  sett(ja?evlMerk(x):null);if(V.length)varselBorte(v=>v==='event'+i);
  undone=()=>{sett(før);if(V.length&&!store.varsler?.some(v=>v.id==='event'+i)){store.varsler=[...(store.varsler||[]),...V].sort((a,b)=>b.at-a.at);tegnVarsler()}};
  save();draw();say(ja?`${x.n} is done.`:`${x.n} isn’t done yet.`,true);
}
// Noe nytt som ligger bak «3 more», folder ut spillet én gang. Folder du det inn igjen, blir det slik.
/* ---------- Valget over tidslinjen (ga-slag A, Mathias 2.1.2027) ---------- */
// Ett slag, ett spill eller begge. Huskes til MAYA lukkes, aldri lenger, så ingenting er borte neste gang.
let evlSlag='',evlSpill='';const EVLVALG=[['','All'],['b','Banners'],['e','Events'],['v','Versions'],['o','Yours']],EVLINGEN={b:'No banners right now',e:'No events right now',v:'No new versions yet',o:'No events of your own'};
const evlMed=x=>(!evlSlag||x.y===evlSlag)&&(!evlSpill||x.g===evlSpill);
// Skal noe vises som ikke er med i valget, vises alt igjen.
const evlVisAlt=x=>{if(x&&!evlMed(x))evlSlag=evlSpill=''};
const evlValgH=N=>`<div class="kdrf evlvl" role="group" aria-label="Show">${EVLVALG.map(([k,t])=>`<button data-do="evlslag" data-id="${k}" aria-pressed="${k?evlSlag===k:!evlSlag&&!evlSpill}">${t}</button>`).join('')}${N.length>1?N.map(n=>`<button class="evlvs" data-eget data-do="evlspill" data-id="${esc(n)}" aria-pressed="${evlSpill===n}" aria-label="${esc(vis(n))}" data-tip="${esc(vis(n))}">${ico(n)}</button>`).join(''):''}</div>`;
const evlUtMed=new Set;function evlUt(n,B){const N=B.flat().filter(r=>r.x.ny&&!evlUtMed.has(r.x.i));for(const r of N)evlUtMed.add(r.x.i);if(N.length)evlAlt.add(n)}
// Kom ikke nyhetene sist MAYA spurte, står dagen datoene er fra, ved navnet. Det som er hentet, vises hele tiden.
const evlGammel=k=>!(alderNaa(store.evdato?.t?.[k]||0)<EVLHENT);
function evlEldre(n){const k=evlKilde(n),t=!demo&&store.evdato?.t?.[k];return t&&t<Date.now()&&evlGammel(k)&&evlProvd[k]>t?`<small class="evlgm">Updated ${lav(nearT(t))}</small>`:''}
// Banneret er over: karakteren du fikk fra det, og dagen. Fra de samme trekkene som «New characters» på Gacha (gachatrukket.js), så lån og Trial er aldri med.
function evlFikk(x){
  if(x.y!=='b'||!x.b||x.b>Date.now()||!own||demo)return'';const fra=key(x.a),til=key(x.b),T=geL.filter(e=>e.type==='kast'&&e.d.dag>=fra&&e.d.dag<=til&&gsSamme(x.g,e.spill));if(!T.length)return'';
  const F=geBanner(x).flatMap(navn=>{const D=T.filter(e=>gkLik(e.k)===gkLik(navn)).map(e=>e.d.dag).sort();return D.length?[`${navn}, ${evlD(+from(D[0]))}`]:[]});return F.length?'You got '+F.join(', and '):'';
}
// Hva som står når et spill ikke har noen datoer.
const evlTomT=n=>{const k=evlKilde(n);return!k?'This game has no dates MAYA can read.':demo||store.evdato?.t?.[k]?'No dates right now':evlFeil(k)?'Couldn’t get the dates. MAYA tries again by itself.':'Looking for dates…'};
const evlVenter=n=>{const k=evlKilde(n);return!demo&&!!k&&!store.evdato?.t?.[k]&&!evlFeil(k)};
/* ---------- Spillene til venstre (ga-evskjerm A, Mathias 2.1.2027) ---------- */
// Navnet står i en egen kolonne ved siden av tidslinjen, så den står stille når du drar. I et smalt vindu står bare ikonet.
const evlKol=()=>{const smal=document.querySelector('.evlnk')?.offsetWidth<100;for(const e of glAlle('.evlnv h3'))if(smal){e.tabIndex=0;e.dataset.tip=e.textContent}else{e.removeAttribute('tabindex');delete e.dataset.tip}};
addEventListener('resize',()=>page==='events'&&evlKol());
// Gir navnet og raden, som alltid er like høye.
function evlRad(n,q){
  const L=evlFor(n).filter(evlMed),B=evlLinjer(L);if(B.length>3)evlUt(n,B.slice(3));const å=evlAlt.has(n),venter=evlVenter(n),V=å||B.length<=3?B:B.slice(0,3),rest=add(B.slice(V.length).map(r=>r.length)),gml=evlEldre(n),høy=Math.max(12+Math.max(venter?3:1,V.length)*42,gml?68:0),T=å?'Show fewer':`${rest} more`;
  const navn=`<div class="evlnv" data-evr="${esc(n)}" style="height:${høy}px"><h3>${ico(n)}<span>${esc(vis(n))}</span></h3>${gml}${rest||å&&B.length>3?`<button class="bt liten" data-do="evlalt" data-id="${esc(n)}" aria-expanded="${å}"><span>${T}</span><i aria-hidden="true">${å?ic('chevron-up'):`+${rest}`}</i></button>`:''}</div>`;
  return[navn,`<div data-evr="${esc(n)}" role="group" aria-label="${esc(vis(n))}" class="evlr${L.length?'':' evltm'}${venter?' evlvt':''}" style="--q:${q};height:${høy}px">${L.length?V.map((r,l)=>r.sort((a,b)=>a.v-b.v).map(({x,v,h})=>{const A=evlAnsikt(x),kan=evlKan(x),gjort=kan&&evlGjort(x),over=x.b&&x.b<Date.now(),fikk=evlFikk(x),pl=`left:${Math.round(v)+2}px;width:${Math.round(h-v)-4}px;top:${9+l*42}px`;return`<button class="evlb${v?'':' evlfr'}${over?' evlov':''}${fikk?' evlfk':''}${x.b?'':' evlop'}${x.ny?' evlny':''}${kan?' evlhr':''}${gjort?' evlgj':''}${A.length?' evlmf':''}" data-do="evlvelg" data-id="${esc(x.i)}" aria-pressed="${evlValgt===x.i}" style="${pl}" ${evlValgt===x.i?'':`data-tip="${esc(x.n)}\t${fikk?`${esc(fikk)}. ${stor1(evlNaar(x))}`:evlNaar(x)}"`}><span>${A.length?`<span class="evlfa">${A.map(a=>geEier(n,a.navn)?.har?`<span class="gemin">${evlFj(a,SVLITEN)}</span>`:evlFj(a,SVLITEN)).join('')}</span>`:''}${x.ny?gkfPrikk('New'):''}${evvStjerne(x)}<b>${esc(x.n)}</b><small>${over&&x.y==='b'?fikk&&ic('check')+esc(fikk):evlNaar(x)}</small></span></button>${kan?`<div class="evlrg${h-v<90?' evlrs':''}" style="${pl}"><button data-do="evlhak" data-id="${esc(x.i)}" aria-pressed="${gjort}" aria-label="Mark ${esc(x.n)} as done"><i>${gjort?ic('check'):''}</i></button></div>`:''}`}).join('')+(r.some(q=>q.x.a>Date.now())?`<div class="evlh" style="top:${9+l*42}px"><button data-do="evlfram" hidden></button></div>`:'')).join(''):`<p class="m">${evlTomT(n)}</p>`}</div>`];
}
// Spill uten datoer deler én linje nederst. Grunnen står når du peker, når den er en annen enn at ingenting er på gang.
const evlUten=N=>`<div class="evlud"><span class="m">No dates</span>${N.map(n=>{const t=evlTomT(n);return`<span${t==='No dates right now'?'':` tabindex="0" data-tip="${esc(t)}"`}>${ico(n)}${esc(vis(n))}</span>`}).join('')}</div>`;
/* ---------- Panelet fra høyre, det samme som i Library ---------- */
const EVLSLAG={b:'Banner',v:'New version',e:'Event',o:'Your own'};let evlRekke=[],evlSett='',evlTrykt=0;
const EVPAN=sipLag({valgt:()=>evlValgt,sett:i=>{evlValgt=i;gkfSe(i)},rekke:()=>evlRekke,aapen:()=>page==='events',deler:'.evlt',rad:i=>`.evlb[data-id="${CSS.escape(i)}"]`,fokus:i=>`.evlb[data-id="${CSS.escape(i)}"]`});
function evlPanel(x,A,q,liste){
  const nå=Date.now(),t=x.a>nå?x.a:x.b,kan=t&&t-nå>864e5&&!evlGjort(x),Eie=gePanel(x),An=Eie?[]:evlAnsikt(x),på=!!store.evdato?.f?.[x.i],y=medNavn(x.g),kl=x.y==='o'||x.dag?'':x.a>nå?`Starts ${gqNaar(x.a)}`:x.b>nå?`Ends ${gqNaar(x.b)}`:'',mer=A.filter(y=>y.g===x.g&&y.i!==x.i&&!(y.b&&y.b<nå-EVLMINST*864e5));VIST.set(y.id,y);
  return EVPAN.skall(liste,{id:x.i,navn:x.n,tilbake:'Events',hva:'event',attr:'data-evp',bilde:spillPynt(y),under:`<span class="evlg">${ico(x.g)}${esc(vis(x.g))}</span>`,innhold:`<div class="evld" style="--q:${q}">${An.length?`<div class="evlpa">${An.map(a=>`<span>${evlFj(a,SVLAG)}<b>${esc(a.navn)}</b></span>`).join('')}</div>`:''}<p class="evln2"${kl?` tabindex="0" data-tip="${esc(kl)}"`:''}><b>${evlIgjen(x)}</b><span class="m">${EVLSLAG[x.y]}</span></p>${x.y!=='o'&&x.b?`<u class="evll"><i style="width:${Math.max(0,Math.min(100,(nå-x.a)/(x.b-x.a)*100)).toFixed(1)}%"></i></u><p class="evlft m"><span>${evlD(x.a)}</span><span>${evlSlutt(x)}</span></p>`:`<p class="m">${evlNaar(x)}</p>`}${Eie}${evgPanel(x)}${avKvelder(x)}<div class="evlk">${kan?`<button class="bt evls${på?' paa':''}" data-do="evlsi" data-id="${esc(x.i)}" aria-pressed="${på}">${ic(på?'check':'bell')}${på?`You get a message ${evlD(+from(pluss(key(t),-1)))}`:'Tell me the day before'}</button>`:''}${x.y==='o'?`<button class="bt" data-do="gqev" data-id="${x.id}|${esc(x.g)}">Edit</button>`:x.u?`<button class="bt" data-do="evlles" data-id="${esc(x.i)}"${x.gf?` data-tip="${esc(gkfVert(x.u))}"`:''}>${ic('arrow-up-right')}Read the news</button>`:''}</div>${mer.length?`<h3>More in ${esc(vis(x.g))}</h3><div class="evlme">${mer.map(y=>`<button data-do="evlmer" data-id="${esc(y.i)}"><i></i><span><b>${esc(y.n)}</b><small>${evlIgjen(y)}</small></span>${ic('chevron-right')}</button>`).join('')}</div>`:''}</div>`});
}
function eventside(){
  const N=gqOrden(),nå=Date.now();if(!N.length)return['Events','','',`<section>${tomSide('calendar-days','No gacha games yet','Play one MAYA knows, like Genshin Impact, and its events show up here.')}</section>`];
  setTimeout(evlHent,50);const A=N.flatMap(n=>evlFor(n).sort((p,q)=>p.a-q.a||(p.b||1e15)-(q.b||1e15))),F=evlFarger(N),før=EVLFOR;if(evlSpill&&!N.includes(evlSpill))evlSpill='';
  // Blir tidslinjen lengre bakover, står den på de samme dagene som før.
  EVLFOR=Math.max(EVLMINST,...A.filter(x=>x.y==='b').map(x=>Math.min(EVLGJEM,Math.ceil((nå-x.a)/864e5)+3)));if(evlRull!==null)evlRull+=(EVLFOR-før)*EVLDAG;
  // Tidslinjen er like lang uansett hva du velger, så den står der du dro den. Med et slag valgt er spillene uten det borte.
  const V=A.filter(evlMed),x=V.find(x=>x.i===evlValgt),S0=N.filter(n=>!evlSpill||n===evlSpill),S=S0.filter(n=>V.some(x=>x.g===n)||!evlSlag&&evlVenter(n)),uten=evlSlag?[]:S0.filter(n=>!S.includes(n));evlValgt=x?.i||'';evlRekke=V.map(x=>x.i);
  const slutt=Math.min(75,Math.max(49,...A.map(x=>Math.ceil(((x.b||x.ut||x.a+14*864e5)-nå)/864e5)+2))),bak=Math.floor((EVLFOR-3)/7),U=Array.from({length:Math.floor((slutt+EVLFOR)/7)+1},(_,i)=>(i-bak)*7).filter(d=>d<slutt-1);
  const R=S.map(n=>evlRad(n,F.get(n))),feilet=uten.find(n=>evlKilde(n)&&!store.evdato?.t?.[evlKilde(n)]),tom=evlSlag?EVLINGEN[evlSlag]:uten.length===1?evlTomT(uten[0]):feilet&&!demo?evlTomT(feilet):'No dates right now';
  const liste=`${evvDel()}<section class="evls0">${A.length||evlSlag||evlSpill?evlValgH(N):''}<div class="evlgr${R.length?'':' evlig'}">${R.length?`<div class="evlnk">${R.map(r=>r[0]).join('')}</div>`:''}<div class="evlt" id="evlt"><div class="evli" style="width:${(slutt+EVLFOR)*EVLDAG}px">${U.map(d=>`<span class="evlu" style="left:${(d+EVLFOR)*EVLDAG}px">${d?fmt(dayAt(-d),SH):''}</span>`).join('')}<i class="evln" style="left:${EVLFOR*EVLDAG}px"></i>${avSkygge(slutt)}${R.map(r=>r[1]).join('')||`<div class="evlr evltm" style="height:96px"><p class="m">${tom}</p></div>`}</div></div></div>${uten.length&&(R.length||uten.length>1)?evlUten(uten):''}</section>`;
  return['Events','',`${gkfKnapp(A.filter(x=>x.ny).length,'gkfevent')}${evvKan()?`<button class="bt" data-do="evvlegg" data-id="|${x?esc(x.g):''}" aria-haspopup="menu">${ic('plus')}Add${ic('chevron-down')}</button>`:`<button class="bt" data-do="gqev" data-id="|${x?esc(x.g):''}">${ic('plus')}Add event</button>`}<button class="bt" data-do="evlidag">Today</button>`,x?evlPanel(x,V,F.get(x.g),liste):liste];
}
// Tidslinjen står der du dro den, også når siden tegnes på nytt.
const evlStart=()=>EVLFOR*EVLDAG-($('evlt').clientWidth<600?60:120);
// Boksen du valgte, kommer fram når panelet dekker den, eller når pilene går til en som ligger utenfor.
let evlBredde=0;
let evlVentet=new Map;
function evlFerdig(){
  const F=evlVentet;evlVentet=new Map(glAlle('.evlvt').map(e=>[e.dataset.evr,e.offsetHeight]));if(!F.size||glRolig())return;
  for(const e of glAlle('.evlr:not(.evlvt),.evlnv')){const f=F.get(e.dataset.evr),h=e.offsetHeight;if(f&&Math.abs(f-h)>1)glSpill(e,[{height:f+'px'},{height:h+'px'}],{duration:280,easing:GLSTOR})}
}
function settEvents(){
  const e=$('evlt');evlFerdig();if(!e)return;evlKol();const ny=evlValgt!==evlSett&&evlValgt,apnet=ny&&!evlSett,lukket=evlSett&&!evlValgt,før=evlBredde;evlSett=evlValgt;evlBredde=e.clientWidth;const b=ny&&e.querySelector(EVPAN.o.rad(evlValgt)),r=evlRull??evlStart();
  // På smale skjermer er tidslinjen borte bak panelet, og får plassen sin når det lukkes.
  const til=s=>{if(!b)return null;const v=parseFloat(b.style.left),h=v+parseFloat(b.style.width);return h<s+60||v>s+(e.clientWidth||innerWidth)-160?Math.max(0,v-60):null};
  if(!e.clientWidth){evlRull=til(r)??evlRull;return}
  if(Math.abs(e.scrollLeft-r)>1)e.scrollLeft=r;const mangler=r-e.scrollLeft;evlPlass();const x=til(e.scrollLeft);
  // Når panelet kommer, gir tidslinjen plass i samme takt, så det ikke blir et tomt felt der panelet ennå ikke er framme.
  // Så lenge den er bred, er det mindre å rulle. Derfor er den like mye lengre til den er på plass, så en boks langt til høyre også kommer fram.
  const maks=e.scrollWidth-evlBredde;if(apnet&&før-evlBredde>60&&!sipRolig()){const i=e.firstElementChild,br=i.style.width;i.style.width=parseFloat(br)+før-evlBredde+'px';
    e.parentElement.animate({marginRight:[evlBredde-før+'px','0px']},{duration:SIPINN,easing:SIPGLID}).finished.then(()=>{i.style.width=br;if(!e.isConnected)return;evlPlass();const x=til(e.scrollLeft);if(x!==null)e.scrollTo({left:Math.min(x,maks),behavior:'smooth'})},()=>{})}
  // Sto du helt til høyre, er det for lite å rulle når tidslinjen blir bred igjen. Da får den være litt lengre mens den ruller på plass.
  if(lukket&&mangler>1&&!sipRolig()){const i=e.firstElementChild,b=i.style.width,mål=e.scrollLeft;i.style.width=r+e.clientWidth+'px';e.scrollLeft=r;e.scrollTo({left:mål,behavior:'smooth'});e.addEventListener('scrollend',()=>{if(e.scrollLeft<=mål+1)i.style.width=b})}
  if(x!==null)e.scrollTo({left:Math.min(x,maks),behavior:evlMyk()});
}
const evlMyk=()=>sipRolig()?'auto':'smooth';
// Navnet står ved kanten så lenge boksen synes. Er det for trangt til datoen, vises bare navnet, og datoen står ved peking.
const evlMaal=new WeakMap,evlMn=(b,t)=>t.textContent+b.className.includes('evlmf')+!!t.querySelector('.evvst');
function evlPlass(){
  const e=$('evlt');if(!e?.clientWidth)return;const s=e.scrollLeft,B=[...e.querySelectorAll('.evlb')];
  // Alle navnene gjøres klare før det første måles, så nettleseren regner ut siden én gang og ikke én gang for hver boks.
  for(const b of B){const t=b.lastElementChild;if(evlMaal.get(b)?.n!==evlMn(b,t)){b.classList.remove('evlsm','evluf');t.style.maxWidth='none'}}
  const A=B.map(b=>{const t=b.lastElementChild,l=parseFloat(b.style.left),igjen=l+parseFloat(b.style.width)-Math.max(s,l),n=evlMn(b,t);let m=evlMaal.get(b);if(m?.n!==n){const[x,y]=t.querySelectorAll('b,small'),p=x.scrollWidth,q=y.scrollWidth,f=t.querySelector('.evlfa'),s=p+26+(b.classList.contains('evlhr')?29:0)+(f?f.childElementCount*32:0)+(t.querySelector('.gnp')?17:0)+(t.querySelector('.evvst')?26:0);evlMaal.set(b,m={n,s:f?s:0,w:s+q+9})}return[b,t,igjen,m.w,m.s]});
  // En dato øverst vises når hele får plass. En linje uten noe i vinduet sier hva som kommer lenger til høyre, i stedet for å stå tom.
  const h=s+e.clientWidth,U=[...e.querySelectorAll('.evlu')].map(u=>{const l=parseFloat(u.style.left)+9;return[u,l>=s&&l+u.scrollWidth-9<=h]});
  const F=[...e.querySelectorAll('.evlh')].map(w=>{const L=[];for(let b=w.previousElementSibling;b?.matches('.evlb,.evlrg');b=b.previousElementSibling)if(b.matches('.evlb'))L.push(b);const P=L.map(b=>[b,parseFloat(b.style.left),parseFloat(b.style.width)]),synes=P.some(([,l,w])=>l<h-24&&l+w>s+24);return[w.firstElementChild,synes?null:P.filter(x=>x[1]>=h-24).sort((x,y)=>x[1]-y[1])[0]?.[0]]});
  if(F.length)e.style.setProperty('--evlv',h-s-44+'px');
  for(const[u,v]of U)u.classList.toggle('evluv',!v);
  for(const[k,b]of F){k.hidden=!b;if(b&&k.dataset.id!==b.dataset.id){const x=evlFinn(b.dataset.id);k.dataset.id=b.dataset.id;k.innerHTML=x?`<b>${esc(x.n)}</b><small>${evlNaar(x)}</small>${ic('chevron-right')}`:''}}
  // Er det ikke plass til hele navnet, går det foran ansiktene.
  for(const[b,t,i,w,s]of A){b.classList.toggle('evlsm',i<w);b.classList.toggle('evluf',i<s);t.style.maxWidth=Math.max(0,i)+'px'}
}
document.addEventListener('scroll',e=>{if(e.target.id==='evlt'&&e.target.clientWidth){evlRull=e.target.scrollLeft;evlPlass()}},true);
document.addEventListener('pointerdown',e=>{evlDro=false;const t=e.target.closest?.('#evlt');if(t&&e.pointerType==='mouse'&&e.button===0)evlDrar={x:e.clientX,s:t.scrollLeft,m:false}});
document.addEventListener('pointermove',e=>{const t=evlDrar&&$('evlt');if(!t)return;const d=e.clientX-evlDrar.x;if(Math.abs(d)>4)evlDrar.m=true;if(evlDrar.m){t.classList.add('evldr');t.scrollLeft=evlDrar.s-d}});
for(const h of['pointerup','pointercancel'])document.addEventListener(h,()=>{if(!evlDrar)return;evlDro=evlDrar.m;evlDrar=null;$('evlt')?.classList.remove('evldr');setTimeout(()=>{evlDro=false})});
/* ---------- Beskjed dagen før ---------- */
function evlVarsle(){
  const f=store.evdato?.f;if(!own||demo||!loaded||!f||!Object.keys(f).length)return;const nå=Date.now(),A=new Map(evlAlle().map(x=>[x.i,x]));let endret=gkfFlytt(f);
  for(const i in f){const x=A.get(i),t=x&&x[f[i]];if(!x){if(!i.startsWith('o:')&&evlL().some(y=>y.i===i)||i.startsWith('g:')&&!GN.length)continue;delete f[i];endret=true;continue}if(!t||t-nå>864e5)continue;/* Det du er ferdig med, er stille. Haken kan tas av igjen, så ønsket står. */if(f[i]==='b'&&t>nå&&evlGjort(x))continue;delete f[i];endret=true;
    if(t>nå)varsle('event',{id:'event'+i,T:`${x.n} ${evlVerb(x,t)} ${key(t)===key(nå)?'today':'tomorrow'}`,s:vis(x.g),n:x.g,k:['Show','evlvis'],kort:true})}
  if(endret){save();soft()}
}
const evlVerb=(x,t)=>(t===x.a?'start':'end')+(x.y==='b'&&/ and /.test(x.n)?'':'s');
setInterval(()=>{evlHent();evlVarsle();if(own&&!demo&&loaded&&evlHakRydd()){save();soft()}},6e4);
const evlFinn=i=>evlAlle().find(x=>x.i===i);
// Fram til en hendelse som ligger utenfor vinduet, med litt av tiden før.
function evlFram(i){evlSett='';evlVisAlt(evlFinn(i));EVPAN.apne(i);$('evlt')?.querySelector(EVPAN.o.rad(i))?.focus({preventScroll:true});tip.hidden=true}
// «Show» på en beskjed åpner det den handler om. Er det over, er Events nok.
const evlVis=id=>{const i=id.replace(/^(event(?:v:)?|oppd-v:)/,''),gaa=()=>{if(evlFinn(i))evlFram(i)};if(page==='events'&&location.hash==='#events')return gaa();addEventListener('hashchange',gaa,{once:true});location.hash='events'};
// Det andre trykket i et dobbelttrykk lukker ikke det det første åpnet.
const EVLDO={evlslag:k=>{evlSlag=k;if(!k)evlSpill='';draw()},evlspill:n=>{evlSpill=evlSpill===n?'':n;draw()},evlhak:evlHak,evlfram:evlFram,evlmer:i=>EVPAN.apne(i),evlvelg:i=>{if(evlDro){evlDro=false;return}const t=Date.now();if(evlValgt===i&&t-evlTrykt<400)return;evlTrykt=t;evlRull??=$('evlt').scrollLeft;EVPAN.veksle(i);tip.hidden=true},evlalt:n=>gqFold('.evlr,.evlnv',e=>e.className.slice(0,5)+e.dataset.evr,()=>{evlAlt.has(n)?evlAlt.delete(n):evlAlt.add(n);draw()},e=>[...e.querySelectorAll('.evlb,.evlrg')].filter(b=>parseFloat(b.style.top)>130)),evlidag:()=>{const e=$('evlt');if(e)e.scrollTo({left:evlStart(),behavior:evlMyk()})},
  evlles:i=>{const x=evlFinn(i);if(x?.u)launch({n:vis(x.g),u:x.gf?x.u:EVLNYTT[x.k]+x.u})},evlsi:i=>{if(demo)return say('Works in the app on your PC.');const x=evlFinn(i);if(!x)return;const o=store.evdato||={t:{},l:[],f:{}};if(o.f[i])delete o.f[i];else o.f[i]=x.a>Date.now()?'a':'b';save();draw()}};
/* ---------- Eksempler, til siden vises uten appen ---------- */
const EVLPROVE=n=>{const d=k=>+dayAt(-k)+6e4*600,k=evlKilde(n);return(({gi:[['b','First half banners',-6,7],['v','Next version',15,0]],sr:[['e','Containment Starts With a Roll',2,20],['e','Memory of Chaos',-3,12],['v','Next version',20,0]],zz:[['b','New banner',-8,14],['e','Operation Maximum Decibels',-6,9],['e','Starbound Rendezvous',-2,14],['v','Next version',15,0]]})[k]||[]).map(([y,t,a,b],i)=>({i:k+i,k,y,n:t,a:d(a),b:b?d(b):null,u:''}))};
