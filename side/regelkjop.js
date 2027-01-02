/* Game Market: reglene i Automatic. MAYA kjøper andeler for deg på dager og klokkeslett du velger, mens MAYA er åpen, mens du spiller eller når du er ferdig. Vinduet er i automatic.js. Settes inn etter indeks.js av build.py. */
// store.kjopregel={spill: [regel, …]}, høyst fem regler per spill. Navnet '*' er spillet du spiller, eller spilte sist. Én regel er {e: 'a' andeler eller 'c' coins, n: hvor mye, naar: 'tid'|'maya'|'spill'|'ferdig',
// dg: dagene den gjelder, 1 er mandag, kl: klokkeslett, luk: 'kjop' når MAYA åpnes eller 'hopp' over, h: minutter mellom, maks: per dag, hold: coins som alltid blir igjen, p: høyeste pris eller 0, av: slått av,
// td og tk: dagen og klokkeslettet det er kjøpt fram til, k og kd: kjøp den dagen, mk: dagen det sist sto at det var for lite coins, m: minutter siden sist, d og s: dagen og minuttene ved forrige sjekk, sist: starten på den siste økta som er tatt}.
// Fram til 0.103.0 var det én regel per spill, og mandagskjøpet lå i store.mandag={spill: {n, sist: mandagen for siste uke som er tatt}}. renskRegel gjør dem om.
// Hver handel har grunnen som femte felt i store.market: t18:00 (klokkeslett), m180 (MAYA var åpen), s30 (spilt), f105 (ferdig etter så mange minutter), k60 (falt til 60), o140 (steg til 140) eller n60 (solgt da den falt til 60). u er utbytte.
// store.autologg=[[tid, spill, grunn, hva det kostet]] er det som ikke ble kjøpt fordi det var for lite coins.
const KRNAAR={tid:'At a time',spill:'While I play',ferdig:'When I finish',maya:'While MAYA is open'},KRTRINN={h:[15,30,60,120,180,240,360,480,720],maks:[1,2,3,4,5,6,8,10,15,20],hold:[0,10,25,50,100,200,300,500],c:[5,10,15,20,25,30,40,50,75,100,150,200],a:[1,2,3,4,5,6,7,8,9,10,15,20]},KRMAKS=5,KRALLE=[1,2,3,4,5,6,7],KLOKKE=/^([01]\d|2[0-3]):[0-5]\d$/;
const krAlle=()=>store.kjopregel&&typeof store.kjopregel==='object'?store.kjopregel:{},krListe=()=>Object.entries(krAlle()).flatMap(([g,L])=>L.map(o=>[g,o])),krNavn=g=>g==='*'?'All games I play':cnNavn(g),krIko=g=>g==='*'?`<span class="app cnfi">${ic('gamepad-2')}</span>`:cnIko(g);
const krTid=m=>m<60?`${m} minutes`:m===60?'hour':`${m/60} hours`,krHvert=m=>`every ${krTid(m)}`,krBrukt=(k,g)=>mxEr(g)?mxTid(key(dayAt(k)),g):mins(k,g==='*'?'c:Spill':'a:'+g),krMin=(o,g,k=0)=>o.naar==='maya'?mins(k,''):krBrukt(k,g),krUkedag=k=>(from(k).getDay()+6)%7+1;
const krAnt=n=>{const r=+n.toFixed(n<9.995?2:1);return r%1?`${inTall(r)} shares`:fl(r,'share')},krMengde=o=>o.e==='c'?fl(o.n,'coin'):fl(o.n,'share'),krUtbytte=h=>typeof utbRad==='function'?utbRad(h):h[4]?.[0]==='u',krHandler=(g,fra=0)=>handler().filter(h=>typeof h[4]==='string'&&!krUtbytte(h)&&h[0]>=fra&&(!g||h[1]===g));
// Et spill med egen regel er ikke med i «All games I play». Klokkeslett og spilletid er hver for seg.
const krEgen=(n,o)=>has(krAlle(),n)&&krAlle()[n].some(x=>(x.naar==='tid')===(o.naar==='tid'));
function krMaal(g,o){if(g!=='*')return g;const n=playing()?.n||gameSess().at(-1)?.n;return n&&!krEgen(n,o)?n:''}
// Hvor mange andeler kjøpet blir, eller 0. Coins gir deler av en andel.
const krAndeler=(o,p)=>o.e==='c'?Math.floor(o.n/p*1e6)/1e6:o.n;
// Alt som handles av seg selv, går gjennom denne. Brukes coins fra et salg som kunne angres, er det for sent å angre det.
function autoHandle(g,a,grunn,t,p){if(!omsettes(g)||!a||a>0&&a*p>ubrukt()+1e-6||a<0&&-a>eier(g)+1e-9)return false;if(a>0&&undone?.salg){undone=null;say('')}store.market=[...handler(),[t,g,a,p,grunn]];if(a<0)bnkSolgt(g,p);dirty=krNy=true;return true}
function autoMangler(g,grunn,t,kost){store.autologg=[...(Array.isArray(store.autologg)?store.autologg:[]),[t,g,grunn,kost]].slice(-60);dirty=krNy=true}
const autoVarsel=(id,g,T,s)=>varsle('utfordring',{id,n:g,T,s,k:['Show','marked']});
function krKjop(g,o,hvorfor,nå,K){
  const n=krMaal(g,o),i=key(nå),tid=o.naar==='tid';if(!n||!K.has(n)||knBorte(K,n)||!omsettes(n))return;const p=naa(K,n),a=krAndeler(o,p);if(!(a>0)||o.p&&p>=o.p)return;if(o.kd!==i){o.kd=i;o.k=0}if(!tid&&o.k>=o.maks)return;
  const har=Math.max(0,ubrukt()-(o.hold||0)),id=`auto${nå}${g}${hvorfor}${krAlle()[g]?.indexOf(o)}`;
  if(a*p>har+1e-6){if(!tid){if(o.mk===i)return;o.mk=i}autoMangler(n,hvorfor,nå,a*p);if(tid)autoVarsel(id,n,`Not enough coins for ${mkVis(n)}`,`${krMengde(o)} at ${hvorfor.slice(1)} cost ${nf(Math.ceil(a*p))}, and you have ${nf(Math.floor(ubrukt()+1e-6))}${o.hold?` but always keep ${nf(o.hold)}`:''}`);return}
  if(!autoHandle(n,a,hvorfor,nå,p))return;o.k++;if(tid)autoVarsel(id,n,`Bought ${krAnt(a)} of ${mkVis(n)}`,`For ${nf(p,2)} coins each, at ${klok(nå)}`);
}
let krSist=0,krNy=false;
const KRSENT=18e4,krMinutt=t=>+t.slice(0,2)*60+ +t.slice(3);
// Klokkeslettene som er passert i dag, og ikke tatt. Det sammenlignes med klokken på veggen, så en time som ikke finnes den natten, tas ved neste sjekk, og en time som kommer to ganger, tas én gang.
// Er dagen over, er kjøpet tapt. Flere klokkeslett som er gått, blir ett kjøp.
function krTidSjekk(g,o,nå,før,K){
  const i=key(nå),w=klok(nå);if(o.td>i){if(o.td>pluss(i,8)){o.td=i;o.tk=w;dirty=true}return}
  const T=o.dg.includes(krUkedag(i))?o.kl.filter(t=>t<=w&&!(o.td===i&&t<=o.tk)):[];if(!T.length)return;o.td=i;o.tk=w;dirty=krNy=true;
  if(o.luk==='hopp'&&!(nå>=før&&nå-før<KRSENT)&&krMinutt(w)-krMinutt(T.at(-1))>KRSENT/6e4)return;krKjop(g,o,'t'+T.at(-1),nå,K());
}
// Tiden telles når PC-en er i bruk. Er MAYA lukket, telles ingenting, og det tas ikke igjen etterpå.
// Økter fra da klokka på PC-en gikk for fort, ligger i framtiden og er ikke den siste.
const krSisteOkt=(g,nå)=>(g==='*'?gameSess():store.sess).findLast(x=>x.s<=nå&&(g==='*'||x.n===g));
function krSjekk(nå=Date.now()){
  if(demo||!loaded||nå-krSist<2e4&&nå>=krSist||klBak(nå))return;const før=krSist;krSist=nå;const R=krListe().filter(([,o])=>!o.av);if(!R.length)return;const i=key(nå);let _K=null;const K=()=>_K||=kurser(),gjelder=(o,k)=>o.dg.includes(krUkedag(k));krNy=false;
  for(const[g,o]of R){
    if(o.naar==='tid'){krTidSjekk(g,o,nå,før,K);continue}
    if(o.naar==='ferdig'){
      const x=krSisteOkt(g,nå);if(o.sist>nå)o.sist=0;const siste=x&&osmSiste(x);if(!x||siste===o.sist||siste<(o.sist||0)||playing()?.n===x.n||nå-x.e<GAP)continue;o.sist=siste;dirty=true;if(nå-x.e<GAP+18e5&&x.m>=1&&gjelder(o,key(x.e)))krKjop(g,o,'f'+Math.round(x.m),nå,K());continue;
    }
    const t=krMin(o,g),y=key(dayAt(1));let d=0;if(o.d===i)d=gjelder(o,i)?Math.max(0,t-o.s):0;else if(o.d)d=(gjelder(o,i)?t:0)+(o.d===y&&gjelder(o,y)?Math.max(0,krMin(o,g,1)-o.s):0);if(o.d!==i||t!==o.s){o.d=i;o.s=t;o.m=(o.m||0)+d;dirty=true}
    if(o.m>=o.h-1e-6){[,o.m]=krHele(o.m,o.h);krKjop(g,o,(o.naar==='maya'?'m':'s')+o.h,nå,K())}
  }
  if(krNy){save();autoNytt()}
}
// Hele ganger h går opp i m, og resten. Målingene er brøker, så litt under en hel gang teller som en hel, og resten blir aldri nesten en gang til.
const krHele=(m,h)=>{const n=Math.floor((m+1e-6)/h),r=m-n*h;return[n,r>1e-6?r:0]};
// Begynner å telle fra nå. Klokkeslett som alt er gått i dag, tas ikke.
const krStart=(g,o)=>{const nå=Date.now(),x=krSisteOkt(g,nå);Object.assign(o,{m:0,d:key(nå),s:krMin(o,g),sist:x&&!pagar(x)?osmSiste(x):x?osmSiste(x)-1:0,td:key(nå),tk:klok(nå)})};
function renskRegel(s){
  const tall=Number.isFinite,obj=o=>o&&typeof o==='object'&&!Array.isArray(o),i=(v,L)=>L.includes(v)?v:L[0],dag=d=>typeof d==='string'&&/^\d{4}-\d\d-\d\d$/.test(d),i0=key(Date.now()),R={};
  const en=(g,o,gammel)=>{
    if(!obj(o)||!has(KRNAAR,o.naar)||!tall(o.n)||o.n<=0)return null;const tid=o.naar==='tid',dg=Array.isArray(o.dg)?KRALLE.filter(d=>o.dg.includes(d)):[...KRALLE],kl=[...new Set(Array.isArray(o.kl)?o.kl.filter(t=>typeof t==='string'&&KLOKKE.test(t)):[])].sort().slice(0,3);if(tid&&(!dg.length||!kl.length))return null;
    const r={e:o.e==='c'?'c':'a',n:o.n,naar:o.naar,dg:dg.length?dg:[...KRALLE],kl:kl.length?kl:['18:00'],luk:o.luk==='hopp'?'hopp':'kjop',h:i(o.h,KRTRINN.h),maks:i(o.maks,KRTRINN.maks),hold:i(o.hold,KRTRINN.hold),p:tall(o.p)&&o.p>0?o.p:0,...(o.av===true?{av:true}:{}),m:tall(o.m)&&o.m>=0?o.m:0,d:dag(o.d)?o.d:'',s:tall(o.s)?o.s:0,sist:tall(o.sist)?o.sist:0,td:dag(o.td)?o.td:'',tk:typeof o.tk==='string'?o.tk:'',k:tall(o.k)?o.k:0,kd:dag(o.kd)?o.kd:'',mk:dag(o.mk)?o.mk:''};
    if(gammel){r.kd=i0;r.k=(Array.isArray(s.market)?s.market:[]).filter(h=>Array.isArray(h)&&typeof h[4]==='string'&&'msf'.includes(h[4][0])&&key(h[0])===i0&&(g==='*'?!has(s.kjopregel,h[1]):h[1]===g)).length}return r;
  };
  for(const[g,v]of obj(s.kjopregel)?Object.entries(s.kjopregel):[]){if(!g)continue;const L=(Array.isArray(v)?v:[v]).map(o=>en(g,o,!Array.isArray(v))).filter(Boolean).slice(0,KRMAKS);if(L.length)R[g]=L}
  // Mandagskjøpet. Uken som er tatt, følger med, så det aldri kjøpes to ganger samme uke.
  for(const[g,o]of obj(s.mandag)?Object.entries(s.mandag):[])if(g&&obj(o)&&tall(o.n)&&o.n>=1&&dag(o.sist)&&(R[g]?.length||0)<KRMAKS)(R[g]||=[]).push(en(g,{e:'a',n:Math.floor(o.n),naar:'tid',dg:[1],kl:['06:00'],luk:'kjop',h:60,maks:3,hold:0,td:o.sist,tk:'24:00'}));
  delete s.mandag;if(Object.keys(R).length)s.kjopregel=R;else delete s.kjopregel;
  if(s.autologg!==undefined){s.autologg=(Array.isArray(s.autologg)?s.autologg:[]).filter(x=>Array.isArray(x)&&tall(x[0])&&typeof x[1]==='string'&&x[1]&&typeof x[2]==='string'&&tall(x[3]));if(!s.autologg.length)delete s.autologg}
}
// Nytt navn. Hadde begge navnene regler, slås listene sammen, og minuttene telles på nytt fra neste sjekk. To helt like regler blir én, så det ikke kjøpes dobbelt, og er det flere enn fem, beholdes de som er på.
const krLik=o=>JSON.stringify([o.e,o.n,o.naar,o.dg,o.kl,o.luk,o.h,o.maks,o.hold,o.p]);
function krBytt(s,g,n){for(const x of Array.isArray(s.autologg)?s.autologg:[])if(x[1]===g)x[1]=n;const R=s.kjopregel;if(!R||!has(R,g))return;R[n]=[...(has(R,n)?R[n]:[]),...R[g]].sort((a,b)=>!!a.av-!!b.av).filter((o,i,L)=>L.findIndex(x=>krLik(x)===krLik(o))===i).slice(0,KRMAKS);for(const o of R[n])o.d='';delete R[g]}
// Reglene på pris. Et nytt navn på det samme spillet endrer ingenting. Blir to spill ett, slås de av, og står i Automatic til du slår dem på igjen.
function krPrisBytt(s,g,n){
  const to=has(s.apps||{},g)&&has(s.apps||{},n);for(const k of['selgved','kjopved']){const R=s[k];if(!R)continue;if(has(R,g)){if(!has(R,n)||R[n].av&&!R[g].av)R[n]=R[g];delete R[g]}if(to&&has(R,n))R[n].av=true}
  if(s.autosist&&has(s.autosist,g)){s.autosist[n]=Math.max(s.autosist[n]||0,s.autosist[g]);delete s.autosist[g]}
}
const krSlett=(s,S)=>{if(!Array.isArray(s.autologg))return;s.autologg=s.autologg.filter(x=>!S.has(x[1]));if(!s.autologg.length)delete s.autologg};
/* ---------- Neste gang, og forrige uke ---------- */
// Dagen og klokkeslettet regelen kjøper neste gang.
function krNeste(o,nå=Date.now()){
  const i=key(nå),w=klok(nå);for(let k=0;k<=7;k++){const d=pluss(i,k);if(!o.dg.includes(krUkedag(d)))continue;const t=[...o.kl].sort().find(t=>k||t>w&&!(o.td===i&&t<=o.tk));if(t)return{d,t,om:k}}return null;
}
// Hva regelen ville kjøpt de sju siste hele dagene, med timene dine og prisen hver dag. Coins du ikke hadde, regnes ikke med.
function krUke(g,o,K){
  const D=[],P=K.get(g);let m=0;for(let k=Math.min(7,age());k>=1;k--){
    const med=o.dg.includes(krUkedag(key(dayAt(k)))),t=!med?0:o.naar==='tid'?mins(k,'')>=1?o.kl.length:0:o.naar==='ferdig'?gameSess().filter(x=>g==='*'||x.n===g).flatMap(osmDeler).filter(p=>key(p[1])===key(dayAt(k))).length:krMin(o,g,k),p=P?.at(-1-k)??0;let n=t;
    if(o.naar!=='tid'){if(o.naar!=='ferdig')[n,m]=krHele(m+t,o.h);n=Math.min(n,o.maks)}if(g!=='*'&&(!p||o.p&&p>=o.p))n=0;D.push({k,t,n,p})}
  return{D,n:add(D.map(d=>d.n)),a:add(D.map(d=>d.n*(o.e==='a'?o.n:d.p?o.n/d.p:0))),c:add(D.map(d=>d.n*(o.e==='c'?o.n:d.p*o.n)))};
}
