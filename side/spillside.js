/* En egen side for hvert spill, på adressen #spill/<navn>. Settes inn foran start.js av build.py. */
let sideNavn='';
const sideAdr=n=>'#spill/'+encodeURIComponent(n),tilSpill=(n,h=esc(vis(n)))=>`<a class="til" href="${sideAdr(n)}">${h}</a>`,sideFor=x=>x.m||x.n;
// Bildet av et spill med navnet, linjen og knappene, på forsiden av Library. Toppen på siden for et spill er sgTopp (spilltopp.js).
const spillHe=(h,mer='',bla='',ekstra='')=>`<div class="he${spillBilde(h)?'':' ik'}" data-spill="${esc(h.id)}" style="--t:${spillTone(h)}">${spillBilde(h)?`<span class="bi" data-pic="${esc(h.id)}"></span>`:ikonBak(h)+storIko(h)}<div><h2>${tilSpill(sideFor(h),esc(visX(h)))}</h2><p>${h.min>=1?`${h.min<60?dur(h.min):fl(Math.floor(h.min/60),'hour')}, ${litenForst(sistSpilt(h))}`:sistSpilt(h)}</p><div class="hk">${h.v||h.s!=='ikke'?spillKnapp(h,true):''}${mer}</div></div>${ekstra||own?`<div class="sgbi">${ekstra}`:''}${own?`<button class="bt gl2" data-do="bbilde" data-id="${esc(h.id)}">${ic('image')}${egetBilde(h)?'Change picture':'Choose picture'}</button>`:''}${ekstra||own?'</div>':''}${bla}</div>`;
// Passet som går i spillet nå. Nivået ligger bak de tre prikkene i toppen (spilltopp.js).
const sgPass=x=>sgErSpill(x)?passer().filter(p=>until(p.slutt)>=0&&navnene(x).includes(likt(p.n))).sort((a,b)=>a.slutt.localeCompare(b.slutt))[0]:null,sgIkkeFerdig=x=>sgErSpill(x)&&!navnene(x).some(n=>(store.fullfort||[]).some(f=>likt(f.n)===n));
// Samme ord som på siden for spillet (spilltopp.js). Etter timene står de midt i linjen.
const sistSpilt=h=>sgLinje(h),litenForst=t=>t[0].toLowerCase()+t.slice(1);
// Den lengste rekken med dager på rad, og måneden den sluttet i.
function besteRekke(n,y=''){let r=0,b=0,slutt='',f=1/0;for(const k of maalteDager().slice().sort()){if(!k.startsWith(y)||!(has(store.days[k].a,n)&&store.days[k].a[n]>=1))continue;const u=until(k);r=u-f===1?r+1:1;f=u;if(r>=b){b=r;slutt=k}}return{b,slutt,naa:b&&r===b&&f>=-1}}
const plassNr=i=>i+(i%100>10&&i%100<14?'th':['th','st','nd','rd'][i%10]||'th');
// Kortet følger året, som på Cards. Til spillet er spilt i det nye året, vises det siste kortet det fikk, med årstallet under.
function aaretsKort(n){for(const y of serieAar()){const k=serieKort(y).find(x=>x.n===n&&x.m>=1);if(k)return k}return null}
// Viser siden en gammel dag, regnes kurven og fanene av i dag, og resten slik det var (spilldato.js).
function spillside(){const kom=komHer();if(kom)return kommerSide(kom);if(sgDato){sgDatoFast();if(sgDato&&(!sgFane||!sgDatoK.F.includes(sgFane)))sgDatoK.pris=medBuf(()=>sgPriser(-until(sgDato)))}return medDato(spillsideLag)}
// Et spill uten ett helt minutt ennå. Er det åpent, vises økten som er i gang.
function sgForste(x,n){
  const G=sgDato?null:aapentSpill(),her=G?.n===n,o=store.sess.findLast(s=>s.s<=Date.now()&&s.n===n),om=omHar(x)?sgOm(x):'';if(!her&&(sgDato||!kjorer(x)))return(om&&x.s!=='ok'?'':`<section>${empty(x.s==='ok'?'Start it once and your time shows up here.':'No time tracked yet.')}</section>`)+om;
  return`<section class="sgfo"><h2><i class="gaar"></i>Your first session</h2><b>${her?naaTid(G):dur(0)}</b>${o&&Date.now()-o.e<432e5?`<p>Started at ${klok(o.s)}</p>`:''}</section>`+om;
}
// Prisen i Game Market. Den følger minuttene, så den regnes ut igjen når det er gått et minutt, når du har spilt mer eller når du har handlet, ikke ved hvert trykk på siden.
// Like etter start gjøres prisene klare litt om gangen (lmVarm). Da vises de fra sist, ellers sto siden stille til to år med kurser var regnet ut. De nye kommer når de er klare.
let sgKursM={},sgPrisT=0;const sgKursVent=()=>own&&!demo&&loaded&&!lmHusk&&(lmVarmer()||!!playing());
// Ett tall for alle dagene, som blir et annet når en gammel økt kuttes, flyttes eller to spill slås sammen. Rundt ti tusen ledd for tre år, langt under ett millisekund mot selve kursene.
const SGNT=new Map,sgNavnTall=n=>{let t=SGNT.get(n);if(!t){t=7;for(let i=0;i<n.length;i++)t=(t*31+n.charCodeAt(i))%9973;SGNT.set(n,++t)}return t};
function sgFinger(){let t=0;for(const k in store.days){const a=store.days[k]?.a;let d=0;for(const n in a)d+=a[n]*sgNavnTall(n);t=(t*31+d)%1e9}return t}
function sgKurser(){
  const H=handler(),i=key(Date.now()),id=[i,Math.floor(Date.now()/6e4),H.length,H.at(-1)?.[0],sgFinger(),store.sess.length,loaded,demo].join();if(sgKursM.s===store&&sgKursM.id===id)return sgKursM.K;
  const K=kurser();sgKursM={s:store,id,K};
  if(own&&!demo&&alderNaa(sgPrisT)>6e5){sgPrisT=Date.now();const S=nSkjult();sistGjem('sgpris',Object.fromEntries([...K].filter(([g])=>catOf(g)==='Spill'&&!S(g)).map(([g,P])=>[g,[naa(K,g),knIgår(P)]])))}return K;
}
// Gir [nå, i går] for et spill, eller null når det ikke er i markedet. Med d er det prisen så mange dager før i dag. Da brukes kursene fra i dag, for å regne dem ut igjen for hver gamle dag tok sekunder.
function sgPriser(d=0){
  if(sgKursVent()){const L=d?null:sistTa('sgpris');return n=>{const v=L&&has(L,n)?L[n]:null;return Array.isArray(v)&&v.every(Number.isFinite)?v:[null,null]}}
  const K=sgKurser();return n=>{const P=K.get(n),i=P?P.length-d:0;if(i<1||d&&(K.fra.get(n)??0)>=i)return null;const Q=d?Object.assign(P.slice(0,i),{ny:P.ny}):P;return[Math.round(Q.at(-1)*1000)/1000,Q.length>1?knIgår(Q):null]};
}
const sgValgene=(x,n)=>{const h=sgTidKnapp(x,n)+sgMotKnapp(n);return h&&`<span class="sgvlg">${h}</span>`};
// Play, som på bildet på Overview: samme knapp, og borte mens spillet er i gang eller siden vises for en annen dag.
const sgPlay=x=>!sgDato&&!kjorer(x)&&(x.v||x.s!=='ikke')?spillKnapp(x,true):'';
function spillsideLag(){
  sgNyTid(sideFor(medNavn(sideNavn)));
  const x=medNavn(sideNavn),n=sideFor(x),g=samling().find(y=>y.n===n),S=maalteOkter().filter(s=>s.n===n&&s.m>=1).sort((a,b)=>a.e-b.e),F=synligFerdig().filter(f=>navnene(x).includes(likt(f.n))).at(-1),første=maalteDager().filter(k=>has(store.days[k].a,n)&&store.days[k].a[n]>0).sort()[0];VIST=new Map([[x.id,x]]);
  const mnd=k=>fmt(from(k),from(k).getFullYear()===new Date().getFullYear()?{day:'numeric',month:'long'}:{day:'numeric',month:'long',year:'numeric'}),under=F?`Finished ${mnd(F.d)}${F.k?`, ${F.k} of 10`:''}`:'';
  omKlar(x);sgBildene(x);if(!sgFanene(S).includes(sgFane))sgFane='';const topp=(sgFane?'':sgTopp(x))+(sgDato?'':sgFest(x,S)),K=[];const faner=sgFaneRad(S),rad=faner&&`<nav class="sgfa" aria-label="Parts of the page">${faner}${!sgFane&&g&&g.m>=1?sgValgene(x,n):sgFane==='okter'?sgMndKnapp(sgUtvalgt(S)):sgFane==='hist'?sgDatoKnapp(n):''}</nav>`;
  // De fire tallene står bare på Overview, så de regnes ikke ut for de andre fanene.
  if(!sgFane&&g&&g.m>=1){
    const spiller=catOf(n)==='Spill',uke=span(6,0,'a:'+n),r=besteRekke(n,sgTid),i=sgTid?samling(sgTid).find(y=>y.n===n)||{m:0,long:0}:g,pris=spiller?sgDato?sgDatoK.pris:sgPriser():()=>null,l=loaded||demo?liga():null,d=sgMot(n),g2=d&&((sgTid?samling(sgTid):samling()).find(y=>y.n===d)||{m:0,long:0});
    K.push(['clock','bl','Played'+sgPlass(n),i.m<600?dur(i.m):tt(i.m),sgFelt(sgMaaltip(n,i.m))+sgSoyler(n),d?sgForskjell(visDiff(i.m,g2.m),`${dur(visDiff(i.m,g2.m))} ahead`,`${dur(visDiff(g2.m,i.m))} behind`):sgTid?sgTid.length===4?`In ${sgTid}`:`In ${fmt(from(sgTid+'-01'),{month:'long',year:'numeric'})}`:uke>=1?sgUke(n,uke):'Not played the last 7 days']);
    if(spiller&&l&&Array.isArray(l.lag)&&l.lag.length>=3&&l.lag.includes(n)&&Array.isArray(l.hist)&&l.uke===mandag(Date.now())){const p=stilling(l,l.uke).findIndex(y=>y.n===n),f=l.hist.at(-1)?.L.indexOf(n)??-1;const p2_=d?stilling(l,l.uke).findIndex(y=>y.n===d):-1;K.push(['trophy','or','League',plassNr(p+1),'',p2_>=0?sgForskjell(p2_-p,`${fl(p2_-p,'place')} ahead`,`${fl(p-p2_,'place')} behind`):f<0?l.hist.length?'New this week':'The first week':f===p?'Same as last week':`${f>p?'Up':'Down'} ${Math.abs(f-p)===1?'one place':fl(Math.abs(f-p),'place')}`])}
    if(pris(n)){const e=eier(n),[nå,igår]=pris(n),p2_=d&&pris(d);K.push(['trending-up','gr','Game Market',nå===null?'–':ett(nå),(igår===null?'':`<span class="d">${pst(nå,igår)}</span>`)+(nå!==null&&sgBors(n)?`<button class="kf sgk2" data-do="sgbors" aria-label="Open ${esc(vis(n))} on Game Market"></button>`:''),nå!==null&&p2_&&p2_[0]!==null?(q=>sgForskjell(q,`${ett(q)} points higher`,`${ett(-q)} points lower`))(Math.round((nå-p2_[0])*10)/10):e?fl(e,'share'):'No shares'])}
    if(r.b)K.push(['calendar','li','Best streak',fl(r.b,'day'),`<button class="kf sgk2" data-do="sgrekke" aria-pressed="${sgRekke}" aria-label="Show the days in the graph" data-tip="${esc(sgBestTip(n,r))}"></button>`,d?(q=>sgForskjell(q,`${fl(q,'day')} longer`,`${fl(-q,'day')} shorter`))(r.b-besteRekke(d,sgTid).b):r.naa?'Right now':`In ${fmt(from(r.slutt),{month:'long',...(r.slutt.startsWith(iAar())?{}:{year:'numeric'})})}`]);
    if(K.length<4&&i.long)K.push(['timer','ro','Longest session',dur(i.long),'',d&&g2.long?sgForskjell(visDiff(i.long,g2.long),`${dur(visDiff(i.long,g2.long))} longer`,`${dur(visDiff(g2.long,i.long))} shorter`):nearT(S.find(s=>s.m===i.long)?.s??S.findLast(s=>key(s.e).startsWith(sgTid))?.s??Date.now())]);
    if(K.length<4&&spiller){const D=k=>{let s=0;for(const t of maalteDager())if(t.startsWith(sgTid)&&has(store.days[t].a,k)&&store.days[t].a[k]>=1)s++;return s},s=D(n),q=d?s-D(d):0;K.push(['calendar-days','bl','Days played',nf(s),sgFelt(sgDagTip(n)),d?sgForskjell(q,`${fl(q,'day')} more`,`${fl(-q,'day')} fewer`):sgTid?'With at least a minute':`Of ${fl(s?Math.max(s,sgForst(n)+1):age()+1,'day')}`])}
  }
  const valg=`<button class="bt ikon" data-do="sgvalg" id="sgvalg" aria-haspopup="menu" aria-label="Settings for this game" title="Settings for this game">${ic('settings')}</button>`,spill=sgFane?sgPlay(x):'';
  return[visX(x),under,`${spill.startsWith('<button')?spill:''}${valg}`,rad+sgDatoLinje()+topp+(sgFane==='okter'?sgUtvalgRad(S)+sgOktfane(x,sgUtvalgt(S),S):sgFane==='hist'?sgHistorie(x,S):sgFane==='bilder'?sgBildefane():sgFane==='prest'?prInnhold(x,sgPrest()):sgFane==='verden'?mcFane(x):sgFane==='om'?sgOm(x):shrLinje(x)+(K.length?kpi(ptRuter(x,K)):'')+(sgDato?'':shrNaa(x)+shrFolk(x)+sgKlippRad(x)+svdDel(x))+(g&&g.m>=1?sgDel(x,S,g)+(sgErSpill(x)?sgTime(n,S)+sgDuell(n):''):sgForste(x,n)))];
}
// Tegnes kortet på nytt mens du trykker, havner trykket på kortet i stedet for knappen. Derfor sees det etter hvor knappene ligger.
const paaKnapp=(s,e)=>[...s.querySelectorAll('button,a')].some(b=>{const r=b.getBoundingClientRect();return e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom});
document.addEventListener('click',e=>{const s=e.target.closest('.spk[data-spill],.pr[data-spill],.blr[data-spill]');if(!s||e.detail>1||e.target.closest('button,a')||paaKnapp(s,e)||getSelection()?.toString())return;const x=finnSpill(s.dataset.spill);if(x)location.hash=sideAdr(sideFor(x))});
// Ruten med prisen åpner spillet på Game Market (gmsAapne i gmside.js). Den kjøper aldri noe, og er bare en ramme når spillet ikke er på børsen eller er skjult.
const sgBors=n=>typeof gmsAapne==='function'&&kurser().has(n)&&!mkSkjult(n);
// Steam spør om å installere når et spill som ikke ligger på PC-en, startes. Adressen steam://install slipper ikke gjennom core.js.
const VDO={sgbors:()=>{const n=sgHvem();if(n&&sgBors(n))gmsAapne(n)},installer:id=>{const x=finnSpill(id),s=x&&steamId(x);if(!s)return;if(demo)return say('In the app on your PC, Steam would open now.');desk.childProcess.spawn('rundll32.exe',['url.dll,FileProtocolHandler','steam://rungameid/'+s]).on('error',f=>say('Couldn’t open Steam: '+grunn(f)))},tilkort:n=>{serie=aaretsKort(n)?.serie||'alle';valgt=n;location.hash='samlekort'}};
