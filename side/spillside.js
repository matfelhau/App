/* En egen side for hvert spill, på adressen #spill/<navn>. Settes inn foran start.js av build.py. */
let sideNavn='',sideFra='spill';
const FRA={samlekort:'Cards',okter:'Sessions',oversikt:'Overview'};
const sideAdr=n=>'#spill/'+encodeURIComponent(n),tilSpill=(n,h=esc(vis(n)))=>`<a class="til" href="${sideAdr(n)}">${h}</a>`,sideFor=x=>x.m||x.n;
const spillHe=(h,mer='',bla='',ekstra='')=>`<div class="he${spillBilde(h)?'':' ik'}" data-spill="${esc(h.id)}" style="--t:${spillTone(h)}">${spillBilde(h)?`<span class="bi" data-pic="${esc(h.id)}"></span>`:ikonBak(h)+storIko(h)}<div><h2>${mer?tilSpill(sideFor(h),esc(h.n)):esc(h.n)}</h2><p>${mer&&h.min>=1?`${h.min<60?dur(h.min):fl(Math.floor(h.min/60),'hour')}. `:''}${sistSpilt(h,!mer)}</p><div class="hk">${h.v||h.s!=='ikke'?spillKnapp(h,true):''}${mer||sgKnapper(h)}</div></div>${ekstra||own?`<div class="sgbi">${ekstra}`:''}${own?`<button class="bt gl2" data-do="${mer?'bbilde':'sgvelg'}" data-id="${esc(h.id)}">${ic('image')}${egetBilde(h)?'Change picture':'Choose picture'}</button>`:''}${ekstra||own?'</div>':''}${bla}</div>`,spillTopp=(...a)=>`<section class="hs">${spillHe(...a)}</section>`;
// På siden for et spill: fullført, plassen i køen, og lenkene. Har du ingen lenker, åpner knappen skjemaet med en gang.
// Passet som går i spillet nå. Er det et, står nivået ved siden av Play, og Finish ligger bak knappen for resten, så det aldri er mer enn fire knapper på bildet.
const sgPass=x=>sgErSpill(x)?passer().filter(p=>until(p.slutt)>=0&&navnene(x).includes(likt(p.n))).sort((a,b)=>a.slutt.localeCompare(b.slutt))[0]:null,sgIkkeFerdig=x=>sgErSpill(x)&&!navnene(x).some(n=>(store.fullfort||[]).some(f=>likt(f.n)===n));
const sgKnapper=x=>`${!sgErSpill(x)?'':`${(p=>p?`<button class="bt gl2" data-do="pniva" data-id="${esc(p.id)}" title="Battle pass, ends ${esc(fmt(from(p.slutt),dMnd))}. Press to update your level">${ic('ticket')}Level ${nf(p.L.at(-1)[1])}</button>`:'')(sgPass(x))}${!sgIkkeFerdig(x)||sgPass(x)?'':`<button class="bt gl2" data-do="ferdig" data-id="${esc(x.n)}">${ic('check')}Finish</button>`}<button class="bt gl2" data-do="sgko" id="sgko">${ic('list')}${iKo(x)>=0?'In your queue':'Add to queue'}</button>`}<button class="bt gl2 ikon stor" data-do="sglenker" id="sglenker" ${sgPass(x)?`aria-label="More" title="More">${ic('ellipsis')}`:`aria-label="Links" title="Links">${ic('link')}`}</button>`;
// «Played 9 days ago for 1 h 38 min.» Lengden er den siste økten.
function sistSpilt(h,lengde){
  const t=spillDag(h),i=h.m?mins(0,'a:'+h.m):0;if(i>=1)return kjorer(h)?`${dur(i)} today.`:`You played for ${dur(i)} earlier today.`;if(!h.sist)return h.min>=1?'Played before MAYA.':'No time yet.';
  const o=lengde&&gameSess().findLast(s=>s.n===h.m),f=o&&key(o.e)===key(h.sist)?` for ${dur(o.m)}`:'';return t.startsWith('Played')?`You ${t.toLowerCase()}${f}.`:/ago$/.test(t)?`You played ${t}${f}.`:`You last played on ${t}${f}.`;
}
// Den lengste rekken med dager på rad, og måneden den sluttet i.
function besteRekke(n,y=''){let r=0,b=0,slutt='',f=1/0;for(const k of Object.keys(store.days).sort()){if(!k.startsWith(y)||!(has(store.days[k].a,n)&&store.days[k].a[n]>=1))continue;const u=until(k);r=u-f===1?r+1:1;f=u;if(r>=b){b=r;slutt=k}}return{b,slutt,naa:b&&r===b&&f>=-1}}
const plassNr=i=>i+(i%100>10&&i%100<14?'th':['th','st','nd','rd'][i%10]||'th');
// Kortet følger året, som på Cards. Til spillet er spilt i det nye året, vises det siste kortet det fikk, med årstallet under.
function aaretsKort(n){for(const y of serieAar()){const k=serieKort(y).find(x=>x.n===n&&x.m>=1);if(k)return k}return null}
function spillside(){
  const kom=komHer();if(kom)return kommerSide(kom);
  sgNyTid(sideFor(medNavn(sideNavn)));
  const x=medNavn(sideNavn),n=sideFor(x),g=samling().find(y=>y.n===n),S=store.sess.filter(s=>s.n===n&&s.m>=1).sort((a,b)=>a.e-b.e),F=synligFerdig().filter(f=>navnene(x).includes(likt(f.n))).at(-1),første=Object.keys(store.days).filter(k=>has(store.days[k].a,n)&&store.days[k].a[n]>0).sort()[0];VIST=new Map([[x.id,x]]);
  const mnd=k=>fmt(from(k),from(k).getFullYear()===new Date().getFullYear()?{day:'numeric',month:'long'}:{day:'numeric',month:'long',year:'numeric'}),butikk=x.v?.b?`On ${x.v.b}`:'',siden=første?`${butikk?', since':'Since'} ${mnd(første)}`:'',under=butikk+siden+(F?`${butikk||siden?'. ':''}Finished ${mnd(F.d)}${F.k?`, ${F.k} of 10`:''}`:'')||'Not played yet';
  sgBildene(x);const topp=spillTopp(x,'',sgPynt(x))+sgFest(x,S),K=[];if(!sgFanene(S).includes(sgFane))sgFane='';const faner=sgFaneRad(S),rad=faner&&`<nav class="sgfa" aria-label="Parts of the page">${faner}</nav>`;
  if(g&&g.m>=1){
    const uke=span(6,0,'a:'+n),r=besteRekke(n,sgTid),i=sgTid?samling(sgTid).find(y=>y.n===n)||{m:0,long:0}:g,M=kurser(),l=store.league?liga():null,spiller=catOf(n)==='Spill';
    K.push(['clock','bl','Played',tt(i.m),'',sgTid?sgTid.length===4?`In ${sgTid}`:`In ${fmt(from(sgTid+'-01'),{month:'long',year:'numeric'})}`:uke>=1?`${dur(uke)} the last 7 days`:'Not played the last 7 days']);
    if(spiller&&l&&Array.isArray(l.lag)&&l.lag.length>=3&&l.lag.includes(n)&&Array.isArray(l.hist)&&l.uke===mandag(Date.now())){const p=stilling(l,l.uke).findIndex(y=>y.n===n),f=l.hist.at(-1)?.L.indexOf(n)??-1;K.push(['trophy','or','League',plassNr(p+1),'',f<0?'New this week':f===p?'Same place as last week':`${f>p?'Up':'Down'} ${Math.abs(f-p)===1?'one place':fl(Math.abs(f-p),'place')}`])}
    if(spiller&&M.has(n)){const e=eier(n),P=M.get(n);K.push(['trending-up','gr','Game Market',ett(naa(M,n)),P.length>1?`<span class="d">${pst(naa(M,n),P.at(-2))}</span>`:'',e?`You own ${fl(e,'share')}`:'You own no shares'])}
    if(r.b)K.push(['calendar','li','Best streak',fl(r.b,'day'),`<button class="kf sgk2" data-do="sgrekke" aria-pressed="${sgRekke}" aria-label="Show the days in the graph"></button>`,r.naa?'Right now':`In ${fmt(from(r.slutt),{month:'long',...(r.slutt.startsWith(iAar())?{}:{year:'numeric'})})}`]);
    if(K.length<4&&i.long)K.push(['timer','ro','Longest session',dur(i.long),'',nearT(S.find(s=>s.m===i.long)?.s??S.findLast(s=>key(s.e).startsWith(sgTid))?.s??Date.now())]);
  }
  const valg=`<button class="bt ikon" data-do="sgvalg" id="sgvalg" aria-haspopup="menu" aria-label="Settings for this game" title="Settings for this game">${ic('settings')}</button>`;
  return[vis(x.n),under,`${valg}<a class="bt" href="#${sideFra}">${FRA[sideFra]||'All games'}</a>`,topp+rad+(sgFane==='okter'?sgOktfane(x,S):sgFane==='bilder'?sgBildefane():sgFane==='prest'?prInnhold(x,sgPrest()):sgFane==='verden'?mcFane(x):(K.length?kpi(ptRuter(x,K)):'')+(g&&g.m>=1?sgDel(x,S,g)+(sgErSpill(x)?sgTime(n,S)+sgDuell(n):''):`<section>${empty(x.s==='ok'?'Start it once and your time shows up here.':'No time tracked yet.')}</section>`))];
}
// Tegnes kortet på nytt mens du trykker, havner trykket på kortet i stedet for knappen. Derfor sees det etter hvor knappene ligger.
const paaKnapp=(s,e)=>[...s.querySelectorAll('button,a')].some(b=>{const r=b.getBoundingClientRect();return e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom});
document.addEventListener('click',e=>{const s=e.target.closest('.spk[data-spill],.pr[data-spill],.blr[data-spill]');if(!s||e.detail>1||e.target.closest('button,a')||paaKnapp(s,e)||getSelection()?.toString())return;const x=finnSpill(s.dataset.spill);if(x)location.hash=sideAdr(sideFor(x))});
// Steam spør om å installere når et spill som ikke ligger på PC-en, startes. Adressen steam://install slipper ikke gjennom core.js.
const VDO={installer:id=>{const x=finnSpill(id),s=x&&steamId(x);if(!s)return;if(demo)return say('In the app on your PC, Steam would open now.');desk.childProcess.spawn('rundll32.exe',['url.dll,FileProtocolHandler','steam://rungameid/'+s]).on('error',f=>say('Couldn’t open Steam: '+grunn(f)))},tilkort:n=>{serie=aaretsKort(n)?.serie||'alle';valgt=n;location.hash='samlekort'}};
