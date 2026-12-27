/* Overview, dagen din og det du brukte mest: de sju siste dagene, hva som er vanlig for klokka, typene, boksene ved peking og økta i grafen. Settes inn foran start.js av build.py. */
/* ---------- Uka som kurve ---------- */
// Sju dager for ett program, der dag k er den siste. Samme kurve i alle boksene.
function ukeKurve(n,k,farge){
  const V=[6,5,4,3,2,1,0].map(b=>mins(k+b,'a:'+n)),M=Math.max(1,...V),x=i=>4+i*32,y=m=>44-m/M*38,P=V.map((m,i)=>[x(i),y(m)]);
  return`<div class="uku"><svg viewBox="0 0 200 50" preserveAspectRatio="none" aria-hidden="true"><path d="M${P.map(([a,b],i)=>i?`C${a-16} ${P[i-1][1].toFixed(1)} ${a-16} ${b.toFixed(1)} ${a} ${b.toFixed(1)}`:`${a} ${b.toFixed(1)}`).join('')}" style="stroke:${farge}"/></svg><p><span>${WD[(dayAt(k+6).getDay()+6)%7]}</span><span>${k?WD[(dayAt(k).getDay()+6)%7]:'Today'}</span></p></div>`;
}
const typeFarge=c=>`var(--${hueC(c)})`;
/* ---------- Hva som er vanlig ---------- */
// De samme ukedagene de siste åtte ukene, og for i dag bare fram til klokka nå. Dager PC-en ikke var på, er ikke med. Under fire dager finnes det ikke noe vanlig.
// Er programmet nytt, finnes det ikke i svaret, for null minutter er ikke det vanlige for noe du nettopp begynte med.
function vanligMest(k,til=-1){
  const nå=new Date(),t=til>=0?til:k?24:nå.getHours()+nå.getMinutes()/60,D=like(k).filter(d=>mins(d)>=1&&(k&&til<0||kjentTime(d)));if(D.length<4)return null;const M=new Map;
  for(const d of D)for(const[n,m]of k&&til<0?group(d,d,'','a'):progTimer(d).map(([n,o])=>[n,add(Array.from({length:Math.floor(t)},(_,i)=>o[i]||0))+(o[Math.floor(t)]||0)*(t%1)]))M.set(n,(M.get(n)||0)+m/D.length);return M;
}
const mestMot=(m,v)=>{if(v===undefined)return'<b class="mu7 m">–</b>';const d=Math.round(m)-Math.round(v);return`<b class="mu7 ${d>0?'up9':'m'}">${d?(d>0?'+':'−')+dur(Math.abs(d)):'Same'}</b>`};
/* ---------- De sju siste dagene ---------- */
// Knappen fylles etter hvor mye du spilte, mot den største av de sju.
const dagRad=k=>{const S=[6,5,4,3,2,1,0].map(b=>mins(b,'c:Spill')).map(m=>m>=1?m:0),M=Math.max(1,...S);return`<div class="ss dku" role="group" aria-label="Choose a day">${[6,5,4,3,2,1,0].map(b=>{const m=mins(b);return`<button data-do="dagv" data-id="${key(dayAt(b))}" aria-pressed="${b===k}" style="--f:${S[6-b]?Math.max(6,S[6-b]/M*100).toFixed(0):0}%" ${b&&m<1?'aria-disabled="true"':''} data-tip="${esc(fmt(dayAt(b),{weekday:'long',day:'numeric',month:'long'})+(b&&m<1?'\nNot tracked':`\nOn the PC\t${dur(m)}\nGames\t${dur(mins(b,'c:Spill'))}`))}">${b?WD[(dayAt(b).getDay()+6)%7]:'Today'}</button>`}).join('')}</div>`};
const dagKal=k=>`<span class="kalw"><button class="bt ${k>6?'':'ikon'}" data-do="kalapne" aria-expanded="${!!kal}" aria-label="Choose another day" title="Choose another day">${ic('calendar')}${k>6?fmt(dayAt(k),{day:'numeric',month:'short'}):''}</button>${kal?kalender():''}</span>`;
/* ---------- Linjen under datoen ---------- */
function dagLinje(){
  const g=iDag('c:Spill'),L=like(0),W=ukedag(0),[st]=streak();
  if(g>=30&&L.length>=2){const i=L.findIndex(d=>mins(d,'c:Spill')>=g);if(i<0&&L.length>=4&&L.some(d=>mins(d,'c:Spill')>=1))return`Your longest ${W} of games in ${L.length} weeks`;if(i>=1)return`Your longest ${W} of games since ${fmt(dayAt(L[i]),{day:'numeric',month:'long'})}`}
  if(g>=1&&(st+1)%10===0)return`Play tomorrow too, and it is ${st+1} days in a row`;
  if(g<1&&L.length>=4){const v=add(L.map(d=>mins(d,'c:Spill')))/L.length;if(v>=10)return`You usually play ${dur(v)} on a ${W}`}
  return g>=1?`${dur(g)} played so far`:'No games played yet today';
}
/* ---------- Siden sist du var her ---------- */
// Når siden har vært ute av syne i en halvtime, står det i ett minutt hva som er kommet til. Etter midnatt begynner det på nytt.
let sistSett=null,sidenSist=null;
const settTall=()=>['','c:Spill','c:AI'].map(f=>iDag(f));
const borteFra=()=>{sistSett={t:Date.now(),k:key(Date.now()),v:settTall()}};
function tilbakeHer(){const s=sistSett;sistSett=null;if(!s)return;if(s.k!==key(Date.now()))return soft();if(Date.now()-s.t<18e5)return;const v=settTall();sidenSist={til:Date.now()+6e4,t:s.t,d:v.map((x,i)=>x-s.v[i])};if(page==='oversikt'){draw();setTimeout(()=>{if(page==='oversikt')soft()},60500)}}
document.addEventListener('visibilitychange',()=>document.hidden?borteFra():tilbakeHer());addEventListener('blur',()=>sistSett||borteFra());addEventListener('focus',tilbakeHer);
const sidenTekst=i=>{const s=sidenSist;return s&&Date.now()<s.til&&s.d[i]>=1?`<span class="up9">+${dur(s.d[i])}</span> since ${new Date(s.t).toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'})}`:''};
/* ---------- Boksene ved peking ---------- */
const ttL=(a,b)=>`<div class="ttr"><span>${a}</span><b>${b}</b></div>`,ttP=(n,m)=>`<div class="ttr">${ico(n)}<span class="el">${esc(vis(n))}</span><b>${dur(m)}</b></div>`,TTHR='<hr>';
// Et av de tre første tallene: hva det består av, så uka, måneden og det vanlige.
function tallTitt(c){
  const f=c?'c:'+c:'',R=rank(group(0,0,f,'a')).filter(x=>x[1]>=1),L=like(0),rest=R.slice(3),P=dagPlass(f),uke=ukeDel(f);
  return R.slice(0,3).map(x=>ttP(...x)).join('')+(rest.length?ttL(`${rest.length} more`,dur(add(rest.map(x=>x[1])))):'')+(R.length?TTHR:'')+(uke?uke+TTHR:'')+igarLinje(f)+(L.length>=4?ttL(`A usual ${ukedag(0)}`,dur(add(L.map(d=>mins(d,f)))/L.length)):'')+(P?`<p class="m">${plassTekst(P.p)}</p>`:'');
}
const prikkTitt=b=>{const R=rank(group(b,b,'c:Spill','a')).filter(x=>x[1]>=1);return`<h6>${b?fmt(dayAt(b),{weekday:'long',day:'numeric',month:'long'}):'Today'}</h6>`+(R.slice(0,4).map(x=>ttP(...x)).join('')||`<p class="m">${pausedag(b)?'Paused':b>age()?'Not tracked':'No games'}</p>`)};
// Når det ble brukt: spill har økter med klokkeslett, andre programmer bare minuttene per time.
function bruktNaar(k,n){
  const kl=t=>new Date(t).toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'}),S=store.sess.filter(s=>s.n===n&&s.m>=1&&s.e>+dayAt(k)&&s.s<+dayAt(k-1)),åpen=!k&&cur?.n===n;let fra='',til='',slutt=0;
  if(S.length){const a=Math.min(...S.map(s=>s.s)),b=Math.max(...S.map(s=>s.e));fra=a<+dayAt(k)?'00:00':kl(a);til=kl(Math.min(b,+dayAt(k-1)-1));slutt=b}
  else{const o=Object.fromEntries(progTimer(k))[n];if(!o)return'';const T=Object.keys(o).map(Number).filter(i=>(o[i]||0)>=1).sort((a,b)=>a-b);if(!T.length)return'';fra=p2(T[0])+':00';const i=T.at(-1),nå=new Date();slutt=!k&&i===nå.getHours()?0:+dayAt(k)+(i+1)*36e5;til=slutt?p2((i+1)%24)+':00':''}
  if(åpen)return`Since ${fra}, open now`;if(!til)return`Since ${fra}`;const g=Math.round((Date.now()-slutt)/6e4);return`${fra} to ${til}${k||g<1?'':`, ${g<60?`${g} min`:fl(Math.floor(g/60),'hour')} ago`}`;
}
function radTitt(n){
  const k=dagK(),L=like(k).filter(d=>mins(d)>=1),b=bruktNaar(k,n),v=L.length>=4&&L.some(d=>mins(d,'a:'+n)>=1)?add(L.map(d=>mins(d,'a:'+n)))/L.length:null;
  return`<h6>${esc(vis(n))}</h6>`+(b?`<p class="m">${b}</p>`:'')+(v===null?'':ttL(`A usual ${ukedag(k)}`,dur(v)))+(L2=>L2?TTHR+L2:ttL('Last 7 days',dur(span(k+6,k,'a:'+n)))+ukeKurve(n,k,typeFarge(catOf(n))))(paaLengeTitt('a:'+n,k));
}
TITT.push(['button.kf',150,e=>tallTitt(e.dataset.id),e=>'tall'+e.dataset.id],['.prk [data-prikk]',0,e=>prikkTitt(+e.dataset.prikk),e=>'prikk'+e.dataset.prikk],['.dgr .mu>div[data-mest]',250,e=>oppRed||$('smeny')?'':radTitt(e.dataset.mest),e=>'mest'+e.dataset.mest]);
/* ---------- Økta i grafen ---------- */
// Trykk på et farget felt viser økta. Utenfor feltene velger trykket timen, som før.
function oktBoks(e,s){
  const går=playing()?.n===s.n&&s===gameSess().at(-1),A=gameSess().filter(x=>x.n===s.n&&x!==s).map(x=>x.m),kl=t=>new Date(t).toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'}),m=går?Math.max(s.m,nowMin()):s.m;
  tittVis(e,'okt'+s.s,`<h6 class="oh">${ico(s.n)}${esc(vis(s.n))}</h6>${ttL('Started',(key(s.s)===key(dayAt(dagK()))?'':fmt(s.s,{weekday:'short'})+' ')+kl(s.s))}${går?'':ttL('Ended',kl(s.e))}${ttL(går?'So far':'Played',dur(m))}${A.length>=3?ttL('Usually',dur(add(A)/A.length)):''}${ttL('Longest ever',dur(Math.max(m,...A)))}${aiOrd(s)}${TTHR}<button class="lenk" data-do="oktdag" data-id="${key(s.s)}">Open in Sessions</button>`,true);
}
const spfVed=x=>{let b=null,av=8;for(const e of document.querySelectorAll('.dgr .spf')){const r=e.getBoundingClientRect(),d=x<r.left?r.left-x:x>r.right?x-r.right:0;if(d<av&&(d===0||r.width<10)){b=e;av=d;if(!d)break}}return b};
document.addEventListener('click',e=>{if(!e.clientX||!e.target.closest?.('.dgr .col'))return;const f=spfVed(e.clientX),s=f&&gameSess().find(x=>x.s===+f.dataset.s&&x.n===f.dataset.n);if(!s)return;e.stopPropagation();e.preventDefault();oktBoks(f,s)},true);
document.addEventListener('pointermove',e=>{const f=e.target.closest?.('.dgr .col')?spfVed(e.clientX):null;for(const x of document.querySelectorAll('.spf.pekt'))if(x!==f)x.classList.remove('pekt');f?.classList.add('pekt')});
/* ---------- Most used ---------- */
// mestV er 'typer' eller tomt for programmer. store.mestkol er kolonnen til høyre: tomt er «vs usual», 'v' sorterer etter den, og '7' og '30' er dager.
// store.mestbort={program: 'alltid' eller den siste dagen det er skjult}. Tiden telles fortsatt, og ligger i «Everything else».
let mestV='',typeApen='';try{mestV=localStorage.getItem('altmulig-mest')==='typer'?'typer':''}catch{}
const KOL={'':'vs usual',v:'vs usual',7:'7 days',30:'30 days'},mestBort=n=>{if(sgInfo(n).ikkeover)return true;const b=has(store.mestbort||{},n)?store.mestbort[n]:'';return b==='alltid'||b>=key(Date.now())};
const kolMeny=(e,V)=>{const r=e.getBoundingClientRect(),v=store.mestkol||'';meny([['','Today'],...(V?[['v','vs usual']]:[]),['7','Last 7 days'],['30','Last 30 days']].map(([k,t])=>[k===v?'check':'',t,()=>{settValg('mestkol',k)}]),r.right-200,r.bottom+4)};
function typeListe(k){
  const T=rank(dagTil<0?group(k,k,'','c'):[...dagTilProg(k)].reduce((M,[n,m])=>M.set(catOf(n),(M.get(catOf(n))||0)+m),new Map)).filter(x=>x[1]>=1),sum=add(T.map(x=>x[1])),M=T[0]?.[1]||1,P=T.map(x=>x[1]/sum*100),H=P.map(Math.floor);[...P.keys()].sort((a,b)=>P[b]%1-P[a]%1).slice(0,Math.max(0,100-add(H))).forEach(i=>H[i]++);
  return T.map(([c,m],i)=>{const a=typeApen===c;return`<div class="tyr ${hueC(c)}"><button data-do="typeapne" data-id="${esc(c)}" aria-expanded="${a}"><b class="el">${esc(visT(c))}</b><span>${dur(m)}</span><span class="m">${H[i]}%</span>${ic('chevron-down')}${bar(m/M*100)}</button>${a?`<div>${rank(dagTil<0?group(k,k,'c:'+c,'a'):new Map([...dagTilProg(k)].filter(([n])=>catOf(n)===c))).filter(x=>x[1]>=1).map(x=>`<p>${ico(x[0])}<span class="el">${catOf(x[0])==='Spill'?tilSpill(x[0]):esc(vis(x[0]))}</span><span>${dur(x[1])}</span></p>`).join('')}</div>`:''}</div>`}).join('');
}
function mestListe(k){
  const f=filt?'c:'+filt:'',st=dagStykke,time=!!st||timeV>=0,typer=mestV&&!time&&!filt,valg=store.mestkol||'',N=valg==='30'?29:6;
  const D=st?stykkeProg(k,...st):time?new Map(progTimer(k).filter(([n])=>!filt||catOf(n)===filt).map(([n,o])=>[n,o[timeV]||0])):dagTil>=0?new Map([...dagTilProg(k)].filter(([n])=>!filt||catOf(n)===filt)):group(k,k,f,'a'),V=time?null:vanligMest(k,dagTil),lang=!time&&(valg==='7'||valg==='30'||!V),U=time?new Map:group(Math.min(k+N,Math.max(k,age())),k,f,'a');
  const skj=n=>!time&&mestBort(n),idag=rank(D).filter(x=>x[1]>=1),tom=!idag.length&&!time,alle=(tom||lang&&valg?rank(U).filter(x=>x[1]>=1).map(([n])=>[n,D.get(n)||0]):idag);
  const L0=alle.filter(x=>!skj(x[0]));if(valg==='v'&&V)L0.sort((a,b)=>(V.has(b[0])?b[1]-V.get(b[0]):-1e9)-(V.has(a[0])?a[1]-V.get(a[0]):-1e9));
  const R=L0.slice(0,5),L=R.map(x=>x[0]),mål=([n,m])=>lang&&(valg||tom)?U.get(n)||0:m,M=Math.max(1,...R.map(x=>Math.max(mål(x),!lang&&V?.get(x[0])||0))),rest=time||tom?[]:idag.filter(x=>!L.includes(x[0]));
  const rad=x=>{const[n,m]=x,op=!time&&foldP===n,d=m>=1?m:0,kn=kanApne(n),v=!lang&&V?.get(n);return`<div class="${hueC(catOf(n))} ${op?'op':''}" ${time?'':`data-mest="${esc(n)}"`}>${kn?`<button class="apk" data-do="aapne" data-id="${esc(n)}" data-tip="Open ${esc(vis(n))}">${ico(n)}<i>${ic('arrow-up-right')}</i></button>`:ico(n)}${catOf(n)==='Spill'?`<span class="tyhe"><b class="el">${tilSpill(n)}</b>${time?'':dgNaal(n)}</span>`:`<span class="tyhe"><b class="el">${esc(vis(n))}</b>${time?'':`<button data-do="typeher" data-id="${esc(n)}" aria-haspopup="menu" aria-label="${esc(vis(n))} counts as ${visT(catOf(n))}. Change it" title="Counts as ${visT(catOf(n))}">${ic('chevron-down')}</button>${dgNaal(n)}`}</span>`}${time?`<span>${dur(m)}</span>`:`<button class="mtd" data-do="fold" data-id="${esc(n)}" aria-expanded="${op}" aria-label="${esc(vis(n))}, ${d?dur(d):'not used'}. Show the last 7 days">${d?dur(d):'–'}</button>${lang?`<b class="mu7">${dur(U.get(n)||0)}</b>`:mestMot(m,V.get(n))}`}${bar(mål(x)/M*100).replace('</u>',v?`<s class="vnl" style="left:${Math.min(100,v/M*100)}%"></s></u>`:'</u>')}${op?folden(k,n):''}</div>`};
  const velg=`<div class="ss mev" role="group" aria-label="Show programs or types">${[['','Programs'],['typer','Types']].map(([i,t])=>`<button data-do="mestv" data-id="${i}" aria-pressed="${mestV===i}">${t}</button>`).join('')}</div>`;
  const topp=st?dsTopp(k,D):time?hdr(`${p2(timeV)}:00 to ${p2((timeV+1)%24)}:00`,`${dur(hver(k)[timeV])} on the PC`,'<button class="bt" data-do="time" data-id="-1">Whole day</button>'):hdr(`<a href="#pc-tid" data-tip="Open PC time">${filt?`Most used ${{Spill:'games',AI:'AI'}[filt]}`:'Most used'}</a>`,'',filt?'':velg);
  const bort=oppRed?Object.keys(store.mestbort||{}).filter(mestBort):[],vist=bort.length?`<div class="mbo"><span class="m">Hidden here</span>${bort.map(n=>`<button class="bt liten" data-do="mestvis" data-id="${esc(n)}">Show ${esc(vis(n))}</button>`).join('')}</div>`:'';
  if(typer){const T=typeListe(k);return{L:[],h:topp+(T?`<div class="tyl">${T}</div>`:empty('The programs you use show up here.'))+vist}}
  return{L,h:topp+(L.length?`${time?'':`<div class="muh"><span>${dagTil>=0?`By ${p2(dagTil)}:00`:k?fmt(dayAt(k),SH):'Today'}</span><button data-do="mestkol" data-id="${V?1:''}" aria-haspopup="menu" aria-label="Sort by, ${KOL[lang?valg==='30'?30:7:valg]}">${KOL[lang?valg==='30'?30:7:valg]}${ic('chevron-down')}</button></div>`}<div class="mu ${time?'en':''}">${R.map(rad).join('')}</div>${rest.length?`<a class="mre" href="#pc-tid"><span class="ik">${rest.slice(0,2).map(x=>ico(x[0])).join('')}</span><span>Everything else, ${fl(rest.length,'program')}</span><b>${dur(add(rest.map(x=>x[1])))}</b></a>`:''}${!k&&!time&&dagTil<0?pleierDel(L):''}`:empty(st&&kjentTime(k)?'You were away from the PC then.':time&&!kjentTime(k)?'MAYA didn’t keep track of each program by the hour back then, only the total.':rest.length?'Everything you used today is hidden from this list.':'The programs you use show up here.'))+vist};
}
// Høyreklikk på en rad: ta den ut av listen, eller bytt type.
const mestSkjul=(n,v)=>{const før=store.mestbort;store.mestbort={...før,[n]:v};undone=()=>store.mestbort=før;save();draw();say(`${vis(n)} is hidden from this list${v==='alltid'?'. Get it back with Edit':v===key(Date.now())?' today':' for a week'}. The time still counts.`,true)};
const typeMeny=(n,x,y)=>meny(alleTyper().map(c=>[c===catOf(n)?'check':'',visT(c),()=>settType(n,c)]),x,y);
const mestMeny=(e,V)=>{const r=e.closest?.('.dgr .mu>div[data-mest]'),n=r?.dataset.mest;if(!n)return V;const b=r.getBoundingClientRect();return[['calendar','Hide today',()=>mestSkjul(n,key(Date.now()))],['calendar-days','Hide for a week',()=>mestSkjul(n,pluss(key(Date.now()),6))],['eye-off','Always hide here',()=>mestSkjul(n,'alltid')],...(catOf(n)==='Spill'?[]:[['layers',`Counts as ${visT(catOf(n))}`,()=>typeMeny(n,b.left+40,b.bottom)]]),null,...(V||[]).filter(v=>v?.[1]!=='Change its type')]};
const DAGENDO={mestv:v=>{mestV=v;try{localStorage.setItem('altmulig-mest',v||'prog')}catch{}draw()},mestkol:v=>kolMeny(document.querySelector('.muh button'),v),typeapne:c=>{typeApen=typeApen===c?'':c;draw()},mestvis:n=>{const b={...store.mestbort};delete b[n];store.mestbort=b;save();draw()},oktdag:k=>{tittBort();svDagen(k)}};
