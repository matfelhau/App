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
function spillside(){const kom=komHer();if(kom)return kommerSide(kom);if(sgDato)sgDatoFast();return medDato(spillsideLag)}
// Et spill uten ett helt minutt ennå. Er det åpent, vises økten som er i gang.
function sgForste(x,n){
  const G=sgDato?null:aapentSpill(),her=G?.n===n,o=store.sess.findLast(s=>s.s<=Date.now()&&s.n===n),om=omHar(x)?sgOm(x):'';if(!her&&(sgDato||!kjorer(x)))return`<section>${empty(x.s==='ok'?'Start it once and your time shows up here.':'No time tracked yet.')}</section>`+om;
  return`<section class="sgfo"><h2><i class="gaar"></i>Your first session</h2><b>${her?naaTid(G):dur(0)}</b>${o&&Date.now()-o.e<432e5?`<p>Started at ${klok(o.s)}</p>`:''}<p class="m">Counts while the game is in front</p></section>`+om;
}
function spillsideLag(){
  sgNyTid(sideFor(medNavn(sideNavn)));
  const x=medNavn(sideNavn),n=sideFor(x),g=samling().find(y=>y.n===n),S=maalteOkter().filter(s=>s.n===n&&s.m>=1).sort((a,b)=>a.e-b.e),F=synligFerdig().filter(f=>navnene(x).includes(likt(f.n))).at(-1),første=maalteDager().filter(k=>has(store.days[k].a,n)&&store.days[k].a[n]>0).sort()[0];VIST=new Map([[x.id,x]]);
  const mnd=k=>fmt(from(k),from(k).getFullYear()===new Date().getFullYear()?{day:'numeric',month:'long'}:{day:'numeric',month:'long',year:'numeric'}),under=F?`Finished ${mnd(F.d)}${F.k?`, ${F.k} of 10`:''}`:'';
  sgBildene(x);if(!sgFanene(S).includes(sgFane))sgFane='';const topp=(sgFane?'':sgTopp(x))+(sgDato?'':sgFest(x,S)),K=[];const faner=sgFaneRad(S),rad=faner&&`<nav class="sgfa" aria-label="Parts of the page">${faner}${!sgFane&&g&&g.m>=1?sgMotKnapp(n):sgFane==='okter'?sgMndKnapp(sgUtvalgt(S)):sgFane==='hist'?sgDatoKnapp(n):''}</nav>`;
  if(g&&g.m>=1){
    const uke=span(6,0,'a:'+n),r=besteRekke(n,sgTid),i=sgTid?samling(sgTid).find(y=>y.n===n)||{m:0,long:0}:g,M=kurser(),l=loaded||demo?liga():null,spiller=catOf(n)==='Spill',d=sgMot(n),g2=d&&((sgTid?samling(sgTid):samling()).find(y=>y.n===d)||{m:0,long:0});
    K.push(['clock','bl','Played',i.m<600?dur(i.m):tt(i.m),sgFelt(sgMaaltip(n,i.m))+sgSoyler(n),d?sgForskjell(Math.round(i.m-g2.m),`${dur(i.m-g2.m)} ahead`,`${dur(g2.m-i.m)} behind`):sgTid?sgTid.length===4?`In ${sgTid}`:`In ${fmt(from(sgTid+'-01'),{month:'long',year:'numeric'})}`:uke>=1?`${dur(uke)} the last 7 days`:'Not played the last 7 days']);
    if(spiller&&l&&Array.isArray(l.lag)&&l.lag.length>=3&&l.lag.includes(n)&&Array.isArray(l.hist)&&l.uke===mandag(Date.now())){const p=stilling(l,l.uke).findIndex(y=>y.n===n),f=l.hist.at(-1)?.L.indexOf(n)??-1;const p2_=d?stilling(l,l.uke).findIndex(y=>y.n===d):-1;K.push(['trophy','or','League',plassNr(p+1),'',p2_>=0?sgForskjell(p2_-p,`${fl(p2_-p,'place')} ahead`,`${fl(p-p2_,'place')} behind`):f<0?'New this week':f===p?'Same as last week':`${f>p?'Up':'Down'} ${Math.abs(f-p)===1?'one place':fl(Math.abs(f-p),'place')}`])}
    if(spiller&&M.has(n)){const e=eier(n),P=M.get(n);K.push(['trending-up','gr','Game Market',ett(naa(M,n)),P.length>1?`<span class="d">${pst(naa(M,n),knIgår(P))}</span>`:'',d&&M.has(d)?(q=>sgForskjell(q,`${ett(q)} points higher`,`${ett(-q)} points lower`))(Math.round((naa(M,n)-naa(M,d))*10)/10):e?fl(e,'share'):'No shares'])}
    if(r.b)K.push(['calendar','li','Best streak',fl(r.b,'day'),`<button class="kf sgk2" data-do="sgrekke" aria-pressed="${sgRekke}" aria-label="Show the days in the graph" data-tip="${esc(sgBestTip(n,r))}"></button>`,d?(q=>sgForskjell(q,`${fl(q,'day')} longer`,`${fl(-q,'day')} shorter`))(r.b-besteRekke(d,sgTid).b):r.naa?'Right now':`In ${fmt(from(r.slutt),{month:'long',...(r.slutt.startsWith(iAar())?{}:{year:'numeric'})})}`]);
    if(K.length<4&&i.long)K.push(['timer','ro','Longest session',dur(i.long),'',d&&g2.long?sgForskjell(Math.round(i.long-g2.long),`${dur(i.long-g2.long)} longer`,`${dur(g2.long-i.long)} shorter`):nearT(S.find(s=>s.m===i.long)?.s??S.findLast(s=>key(s.e).startsWith(sgTid))?.s??Date.now())]);
    if(K.length<4&&spiller){const D=k=>{let s=0;for(const t of maalteDager())if(t.startsWith(sgTid)&&has(store.days[t].a,k)&&store.days[t].a[k]>=1)s++;return s},s=D(n),q=d?s-D(d):0;K.push(['calendar-days','bl','Days played',nf(s),sgFelt(sgDagTip(n)),d?sgForskjell(q,`${fl(q,'day')} more`,`${fl(-q,'day')} fewer`):sgTid?'With at least a minute':`Of ${fl(s?Math.max(s,sgForst(n)+1):age()+1,'day')}`])}
  }
  const valg=`<button class="bt ikon" data-do="sgvalg" id="sgvalg" aria-haspopup="menu" aria-label="Settings for this game" title="Settings for this game">${ic('settings')}</button>`;
  return[visX(x),under,`${valg}`,rad+sgDatoLinje()+topp+(sgFane==='okter'?sgUtvalgRad(S)+sgOktfane(x,sgUtvalgt(S),S):sgFane==='hist'?sgHistorie(x,S):sgFane==='bilder'?sgBildefane():sgFane==='prest'?prInnhold(x,sgPrest()):sgFane==='verden'?mcFane(x):sgFane==='om'?sgOm(x):(K.length?kpi(ptRuter(x,K)):'')+(sgDato?'':clStripe(x)+svdDel(x))+(g&&g.m>=1?sgDel(x,S,g)+(sgErSpill(x)?sgTime(n,S)+sgDuell(n):''):sgForste(x,n)))];
}
// Tegnes kortet på nytt mens du trykker, havner trykket på kortet i stedet for knappen. Derfor sees det etter hvor knappene ligger.
const paaKnapp=(s,e)=>[...s.querySelectorAll('button,a')].some(b=>{const r=b.getBoundingClientRect();return e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom});
document.addEventListener('click',e=>{const s=e.target.closest('.spk[data-spill],.pr[data-spill],.blr[data-spill]');if(!s||e.detail>1||e.target.closest('button,a')||paaKnapp(s,e)||getSelection()?.toString())return;const x=finnSpill(s.dataset.spill);if(x)location.hash=sideAdr(sideFor(x))});
// Steam spør om å installere når et spill som ikke ligger på PC-en, startes. Adressen steam://install slipper ikke gjennom core.js.
const VDO={installer:id=>{const x=finnSpill(id),s=x&&steamId(x);if(!s)return;if(demo)return say('In the app on your PC, Steam would open now.');desk.childProcess.spawn('rundll32.exe',['url.dll,FileProtocolHandler','steam://rungameid/'+s]).on('error',f=>say('Couldn’t open Steam: '+grunn(f)))},tilkort:n=>{serie=aaretsKort(n)?.serie||'alle';valgt=n;location.hash='samlekort'}};
