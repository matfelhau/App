/* Overview slik Mathias valgte den: dagen din, med en annen dag, bare én type, én time, og det du brukte mest. Settes inn foran start.js av build.py. */
// dagV er dagen som vises ('ÅÅÅÅ-MM-DD', eller tom for i dag, som følger med over midnatt), filt er typen, timeV timen og foldP programmet som er foldet ut.
let dagV='',filt='',timeV=-1,kal='',foldP='';
const dagK=()=>{const k=dagV?-until(dagV):0;if(k>0&&k<=age())return k;dagV='';return 0};
const FT={Spill:'Games',AI:'AI'},ukedag=k=>fmt(dayAt(k),{weekday:'long'});
// Det vanlige for ukedagen: de samme ukedagene de siste åtte ukene. Med færre enn fire slike dager finnes det ikke noe vanlig.
const like=k=>[1,2,3,4,5,6,7,8].map(u=>k+u*7).filter(d=>d<=age());
// Minuttene per time på en dag, for alt eller for én type. Eldre dager har bare timene til sammen, ikke per program, og da er svaret null.
const progTimer=k=>Object.entries(store.days[key(dayAt(k))]?.t||{}).filter(([n])=>catOf(n)!==HIDE);
const kjentTime=k=>progTimer(k).length>0||mins(k)<1;
function timerFor(k,c=''){
  if(!c)return hver(k);if(!kjentTime(k))return null;
  const L=progTimer(k).filter(([n])=>catOf(n)===c).map(x=>x[1]);// Natten klokka stilles tilbake, er timen 02 på to timer.
  const d=dayAt(k);return Array.from({length:dgN(k)},(_,i)=>{const m=add(L.map(o=>o[i]||0));return m>60?Math.min(m,Math.max(60,(dagPunkt(d,i+1)-dagPunkt(d,i))/6e4)):m});
}
function vanligDag(k,c=''){const L=like(k).map(d=>k?timerFor(d,c):ntTimer(d,c)).filter(Boolean);return L.length>=4?Array.from({length:dgN(k)},(_,i)=>add(L.map(o=>o[i]))/L.length):null}
const sjuDager=()=>`<span class="prk" role="img" aria-label="Last 7 days, games on ${[6,5,4,3,2,1,0].filter(b=>mins(b,'c:Spill')>=1).length} of them">${[6,5,4,3,2,1,0].map(b=>`<i data-prikk="${b}" class="${mins(b,'c:Spill')>=1?'ja':b?'':'na'}">${WD[(dayAt(b).getDay()+6)%7][0]}</i>`).join('')}</span>`;
// Programmet du brukte mest i hver time, eller null. Skjulte programmer er ikke med.
const mestHver=k=>{const T=progTimer(k).filter(([n])=>!filt||catOf(n)===filt);return Array.from({length:dgN(k)},(_,i)=>{let b=null,m=1;for(const[n,o]of T)if((o[i]||0)>=m){m=o[i];b=n}return b})};
/* Tallene øverst. Trykk på et tall for å se bare det i dagen din, og pek på det for å se uka og måneden. */
const dagTall=()=>medNatt(dagTallet);
function dagTallet(){
  let rek;
  const ny=age()<1;
  const F=(i,h,n,c)=>{const f=c?'c:'+c:'',d=iDag(f)-visMin(mins(1,f)),til=dagTil>=0&&!dagK(),P=!ny&&dagPlass(f),j=['','Spill','AI'].indexOf(c),s=sidenTekst(j),r=til||s?null:(rek??=rekordDager())[j];
    return`<div class="${filt===c&&c?'paa':''}"><h3><i class="${h}">${ic(i)}</i>${til?n.replace('today',`by ${p2(dagTil%24)}:00`):n}</h3><div class="v"><b>${til?dur(dagTilT(timerFor(0,c))):teller(f)?livTekst(f):dur(iDag(f))}</b></div><p class="el">${til?'&nbsp;':(c==='Spill'&&igarStrek())||(c==='AI'&&(borteLinje()||agLinje()))||(s?s:P&&P.p===1&&!rekordTekst(f,r).includes('New record')&&P.i>=0&&P.L.length>=8?dmPlass(f,0,P.p):rekordLinje(f,r)||(ny?c?'&nbsp;':'First day of tracking':d?`${d>0?`<span class="up9">${dur(d)} more</span>`:dur(-d)+' less'} than yesterday`:'Same as yesterday'))}</p><button class="kf" data-do="filt" data-id="${c}" aria-pressed="${filt===c}" aria-label="Show only this in Your day"></button></div>`};
  const V=`<div class="kp">${etFelt([F('monitor','bl','On the PC today',''),F('gamepad-2','gr','Played today','Spill'),F('sparkles','li','AI today','AI'),etSpesFlis('s:rekke')])}</div>`;
  const dag=dagK();return dag?hdTall(dag,V):V;
}
/* Kalenderen. kal er måneden den viser, 'ÅÅÅÅ-MM', eller tom når den er lukket. */
const mndFlytt=(m,d)=>{const[y,n]=m.split('-');return key(new Date(+y,n-1+d,1)).slice(0,7)};
function kalender(){
  const[y,m]=kal.split('-'),s=new Date(+y,m-1,1),n=new Date(+y,+m,0).getDate(),tom=(s.getDay()+6)%7,første=key(dayAt(Math.max(0,age()))).slice(0,7),nå=key(dayAt(0)),pil=(d,t,av)=>`<button class="kpl" data-do="kalm" data-id="${d}" aria-label="${t}" ${av?'disabled':''}>${ic('chevron-down')}</button>`;
  return`<div class="kal ${age()>=14?'dgkh':''}" role="dialog" aria-label="Choose a day">${hoppDel()}<div class="kat"><b>${fmt(s,{month:'long',year:'numeric'})}</b>${pil(-1,'Month before',kal<=første)}${pil(1,'Month after',kal>=nå.slice(0,7))}</div><div class="kag">${WD.map(d=>`<span>${d.slice(0,2)}</span>`).join('')}${'<i></i>'.repeat(tom)}${Array.from({length:n},(_,i)=>{const k=`${kal}-${p2(i+1)}`,b=-until(k),av=b<0||b&&mins(b)<1;return`<button data-do="dagv" data-id="${k}" ${av?'disabled':''} aria-pressed="${k===(dagV||nå)}" aria-label="${fmt(from(k),{weekday:'long',day:'numeric',month:'long'})}">${i+1}</button>`}).join('')}</div>${kalMot?'<p class="m">The day you pick is shown as the dashed line.</p>':'<a class="bt" href="#uka">'+ic('calendar-days')+'Your week</a>'}</div>`;
}
// Timene et program ble brukt. De lyser når du peker på raden.
function dagNaar(k,L,P){
  const T=Object.fromEntries(progTimer(k));return L.map((p,r)=>{const o=T[p]||{};let h='';for(let i=0;i<dgN(k);i++)if((o[i]||0)>=1){let j=i;while((o[j+1]||0)>=1)j++;if(P(j+1)-P(i)>.4)h+=`<div class="nrb" style="left:${P(i)}%;width:${P(j+1)-P(i)}%" data-r="${r}"></div>`;i=j}return h}).join('');
}
// Laget over kurven. B er timene i grafen, f den første av dem, M det du brukte mest hver time, og L programmene i listen ved siden av.
function dagLag(k,B,f,M,L){
  const n=B.length-1,top=Math.max(20,...B.map(b=>Math.max(b.py??b.m,b.u||0))),st=[10,20,30,60,120,180,300,600].find(s=>top/s<=3.4)||1200,Y=Math.ceil(top/st)*st,x=i=>i/n*100,P=t=>Math.max(0,Math.min(100,(t-f-.5)/n*100)),kl=t=>{const d=t-dayAt(k);return d<0?0:t>=dayAt(k-1)?24:ntTime(k,t)};
  const felt=(a,b,h)=>P(b)-P(a)>.4?`<div class="${h}" style="left:${P(a)}%;width:${P(b)-P(a)}%`:'';
  const S=filt&&filt!=='Spill'?[]:gameSess().filter(o=>o.e>+dayAt(k)&&o.s<+dayAt(k-1)&&o.m>=1),lag=S.map(o=>{const a=kl(o.s),b=kl(o.e),h=felt(a,b>a?b:Math.min(dgN(k),a+(o.e-o.s)/36e5),'spf');return h&&h.replace('<div ',`<div data-s="${o.s}" data-n="${esc(o.n)}" `)+`;--q:${spillfarge(o.n)}">${ico(o.n)}${aiBaand(key(dayAt(k)),o,kl,P)}</div>`}).join('');
  const når=dagNaar(k,L,P);
  const f0=hver(k).findIndex(x=>x>0),h=k?-1:dgH()-f,b=B[h]||{},m=b.m||0,y=100-(b.py??m)/Y*100,xh=b.px??x(h);
  return(dagForm==='dogn'&&f0>0?`<div class="dgg" style="width:${P(f0)}%"></div>`:'')+(filt||dagForm==='sum'?'':borteLag(k,P))+lag+når+festLag(k,B,f,Y)+dsLag(P)+(timeV>=0?(s=>s&&s+'"></div>')(felt(timeV,timeV+1,'tmv')):'')+`<div class="tmr" style="--k:${n}">${dgBand(k,P)}</div>`+(m>=1&&dagTil<0&&!b.kort?`<i class="naa" style="left:${xh}%;top:${y}%"></i><span class="naat ${h<1?'v':xh>94?'h':''}" style="left:${xh}%;top:${y}%">${dagForm==='sum'?dur(m)+' so far':`${Math.round(Math.min(m,b.gaatt))} of ${b.gaatt} min`}</span>`:'')+dagEkstra(k,B,f,Y,P,kl);
}
// De to delene som hører sammen: dagen din, og det du brukte mest. kl er fargen når bare én type vises.
// Hvor langt foran eller bak du ligger, regnet til nå i timen.
function dagForan(V,H,U,nå){const u=(nå?U[nå-1]:0)+V.T[nå]*new Date().getMinutes()/60,d=Math.round(H[nå])-Math.round(u),n=V.navn.replace(/^(A |Yester|Longest|The )/,x=>x.toLowerCase());return d?`${dur(Math.abs(d))} ${d>0?'ahead of':'behind'} ${n}`:`The same as ${n}`}
// Timen som går, vises i samme takt som de andre: minuttene du har brukt av dem som er gått, på klokkeslettet det er nå. Etter under fem minutter sier det for lite, og da slutter kurven ved forrige time.
function dagNaa(B,f,nå){
  const b=B[nå-f],g=new Date().getMinutes();if(!b)return;b.gaatt=Math.max(1,g);if(g<5&&nå>f){b.kort=true;return}
  b.py=Math.min(60,b.m/b.gaatt*60);b.px=Math.max(0,Math.min(100,(nå+g/60-f-.5)/(B.length-1)*100));b.stip=nå>f;
}
const dagDeler=()=>medNatt(dagDelene);
function dagDelene(){
  const k=dagK(),nå=dgH(),tomt=!k&&mins(0)<1,velger=()=>`<div class="ctl">${dagKal(k)}${sel('dagform',dagForm,dagFormer(k),'How to show the day')}${dagRad(k)}</div>`;
  if(!tomt&&dagForm==='lop'){dagNull();timeV=-1;const d=k?fmt(dayAt(k),{weekday:'long',day:'numeric',month:'long'})+', ':'';return{kl:'',mest:mestListe(k).h,dag:hdr('Your day',filt?`${d}${FT[filt]}, ${dur(mins(k,'c:'+filt))}`:k?d+dur(mins(k))+' on the PC':'Who took most of your time, hour by hour',velger())+dagLop(k)}}
  if(!tomt&&has(DGEGNE,dagForm)){dagNull();timeV=-1;const[t,h]=DGEGNE[dagForm];return{kl:'',mest:mestListe(k).h,dag:hdr('Your day',t(k),velger())+(festLeg(k)&&dagForm==='minutt'?`<p class="lg2">${festLeg(k)}</p>`:'')+h(k)}}
  if(tomt||dagForm==='bilde'){dagNull();timeV=-1;const først=zbStykker(k)[0],d=k?fmt(dayAt(k),{weekday:'long',day:'numeric',month:'long'})+', ':'';return{kl:'',mest:mestListe(k).h,dag:hdr('Your day',tomt?'':først&&!zbKjent(k)?'The order inside each hour is not known for this day':(filt?`${d}${FT[filt]}, ${dur(mins(k,'c:'+filt))}`:k?d+dur(mins(k))+' on the PC':først&&zbKjent(k)?satteDegTekst(t=>{const s=t?(t-dayAt(0))/1e3-60:0,x=zbStykker(0).find(q=>q.a>=s)||først;return klok(+dayAt(0)+x.a*1e3)}):'Time on the PC, one field for each program'),velger())+(tomt?zbTomt():zbBand(k))}}
  if(timeV>=0&&(!k&&timeV>nå||hver(k)[timeV]<1))timeV=-1;if(dagTil>=0&&(!iSoyler()||!kjentTime(k)||!k&&dagTil>nå))dagNull();
  const kjent=!filt||kjentTime(k),c=kjent?filt:'',H0=timerFor(k,c),A=hver(k),V=motTimer(k,c),H=dagForm==='sum'?dagSum(H0):H0,U=V&&(dagForm==='sum'?dagSum(V.T):V.T),strk=dagForm==='sum'||c?null:lengstStrekk(k),først=Math.max(0,A.findIndex(x=>x>0)),sist=k?A.findLastIndex(x=>x>0):nå,T0=progTimer(k).filter(([n])=>!c||catOf(n)===c),f=Math.max(0,Math.min(først,sist-5)),M=mestHver(k),mest=mestListe(k);
  const B=Array.from({length:dgN(k)},(_,i)=>({l:p2(i%24),t:i,no:!k&&i>nå&&dagForm!=='sum',nt:'Not yet',full:dagForm==='sum'?`By ${p2((i+1)%24)}:00`:`${p2(i%24)}:00 to ${p2((i+1)%24)}:00`,m:H[i],u:U?.[i],un:V&&V.v!=='v'?V.navn:'',ek:(dagForm==='sum'?'':dgTime(T0,i))+(strk&&dagTreff(k,i,strk)?`\nWithout a break\t${dur((strk[1]-strk[0])/6e4)}`:''),do:A[i]>=1?`data-do="time" data-id="${i}" aria-pressed="${timeV===i}"`:''})).slice(f,Math.max(sist,f+5)+1);
  if(!k&&dagForm!=='sum')dagNaa(B,f,nå);
  const t=mins(k,c&&'c:'+c),dag=k?fmt(dayAt(k),{weekday:'long',day:'numeric',month:'long'})+', ':'',tekst=filt?`${dag}${FT[filt]}${kjent?`, ${dur(t)}`:'. Types weren’t tracked by the hour back then, so this is everything'}`:k?dag+dur(t)+' on the PC':t>=1&&dagForm==='sum'&&V?dagForan(V,H,U,nå):t>=1?[satteDegTekst(t=>{const s=t?new Date(t).getHours():0,i=A.findIndex((x,i)=>i>=s&&x>0);return p2((i<0?først:i)%24)+':00'}),borteSum(0)>=5?`${satteDeg()?.t===0?'Away':'away'} ${dur(borteSum(0))}`:''].filter(Boolean).join(', '):'Time on the PC, hour by hour';
  if(iSoyler())return{kl:c?hueC(c):'',mest:mest.h,dag:hdr('Your day',tekst,`<div class="ctl">${dagKal(k)}${dagTil>=0?`<button class="bt" data-do="dagnaa">${k?'Whole day':'Now'}</button>`:sel('dagform',dagForm,dagFormer(k),'How to show the day')}${dagRad(k)}</div>`)+(kjentTime(k)?dsyLeg(k,dsyDeler(k)):'')+dagSoyler(k,mest.L)};
  return{kl:(c?hueC(c):'')+(dagForm==='sum'?' samlet':''),mest:mest.h,dag:`${hdr('Your day',tekst,`<div class="ctl">${dagKal(k)}${dagTil>=0?`<button class="bt" data-do="dagnaa">${k?'Whole day':'Now'}</button>`:sel('dagform',dagForm,dagFormer(k),'How to show the day')}${dagRad(k)}</div>`)}${dagLeg(k,V)}${plot(B,'',dagLag(k,B,f,M,mest.L)).replace('id="plot"',`id="plot" style="--k:${B.length-1}"`)}`};
}
/* Å åpne et program fra listen. Selve listen ligger i dagen.js. */
const kanApne=n=>{if(demo)return true;const x=catOf(n)==='Spill'&&medNavn(n);if(x?.v?.s==='ok')return true;const p=store.apps[n]?.p||'';return!!finn(navnEkte(n))||has(NETT,n)||/^[a-z]:\\/i.test(p)&&!/\\windowsapps\\/i.test(p)};
function apneProgram(n){
  if(demo)return say(`In the app on your PC, ${vis(n)} would open now.`);const x=catOf(n)==='Spill'&&medNavn(n);if(x?.v?.s==='ok')return startSpill(x);
  const a=finn(navnEkte(n));launch({n:navnEkte(n),u:a?'app:'+a.id:has(NETT,n)?NETT[n]:store.apps[n]?.p||''});
}
// Uka til ett program, under raden.
function folden(k,n){
  const D=[6,5,4,3,2,1,0].map(b=>({b:k+b,m:mins(k+b,'a:'+n)})),M=Math.max(1,...D.map(d=>d.m)),I=miiListe(k,n);
  return`<div class="fld">${I.length?miiDel(I):''}<div>${D.map(d=>`<span role="img" aria-label="${esc(near(d.b))}, ${dur(d.m)}"><b>${d.m>=1?nf(visMin(d.m)):'–'}</b><u style="height:${Math.max(3,d.m/M*62)}px"></u><span>${d.b?WD[(dayAt(d.b).getDay()+6)%7]:'Today'}</span></span>`).join('')}</div>${I.length?'':`<p class="m">Minutes per day, ${dur(add(D.map(d=>d.m)))} in all</p>`}</div>`;
}
const DAGDO={filt:c=>{filt=filt===c?'':c;draw()},time:i=>{timeV=timeV===+i?-1:+i;draw()},fold:n=>{foldP=foldP===n?'':n;draw()},aapne:apneProgram,
  kalapne:()=>{kalMot=false;kal=kal?'':(dagV||medNatt(()=>key(dayAt(0)))).slice(0,7);draw()},kalm:d=>{kal=mndFlytt(kal,+d);draw()},dagv:d=>{heVis='';dagNull();if(kalMot){kalMot=false;kal='';dagMot=d;draw();document.querySelector('[data-do=dagmot]')?.focus({preventScroll:true});return}dagV=d===medNatt(()=>key(dayAt(0)))?'':d;kal='';timeV=-1;draw();document.querySelector('[data-do=kalapne]')?.focus({preventScroll:true})}};
// Trykk utenfor kalenderen, eller Escape, lukker den. Timene i grafen kan også velges med tastaturet.
document.addEventListener('click',e=>{if(kal&&!e.target.closest?.('.kalw,#smeny')&&e.target.isConnected){kal='';kalMot=false;draw()}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&kal){kal='';kalMot=false;draw();document.querySelector('[data-do=kalapne]')?.focus({preventScroll:true})}const c=(e.key==='Enter'||e.key===' ')&&e.target.closest?.('.col[data-do]');if(c){e.preventDefault();c.click();document.querySelector(`.col[data-id="${c.dataset.id}"]`)?.focus({preventScroll:true})}});
/* ---------- Det du ser på, blir stående ---------- */
// Starter eller lukkes et spill, kommer og går felt øverst mens du leser lenger nede. Åpnes en dag på Sessions, lukkes den over. Da blir det du ser på, stående: helst det du trykket på, ellers den øverste delen du ser hele overskriften til.
// Merkes før siden bygges, og settes tilbake av hodeBilde når det nye står der. slag er visningen: er den en annen, er det en annen side, og da holdes ingenting.
let bliSted=null,bliSlag='',bliNaa='';const BLIDEL={oversikt:'#view>*,#view .dgr>section,#view .dgr .mu>[data-mest]',okter:'#view .uk[data-uke],#view .urw[data-k],#view .okx[data-okt]'};
const bliDeler=()=>glAlle(BLIDEL[page]||'.ingen').map(e=>[e.dataset.mest||e.dataset.okt||e.dataset.k||e.dataset.uke||e.querySelector('h2')?.textContent||e.className.split(' ')[0],e]),bliRuller=()=>{const m=faRuller();return m&&[m,m===document.scrollingElement?0:m.getBoundingClientRect().top]};
const bliTrykk=()=>{const f=document.activeElement,a=f?.matches('#view :is(select,input)')?f:trykket;if(!glFersk()||!a?.isConnected||!a.closest('#view')||a.closest('.kal,.bpn'))return'';return a.dataset.do?`#view [data-do="${a.dataset.do}"]${a.dataset.id===undefined?'':`[data-id="${CSS.escape(a.dataset.id)}"]`}`:a.id?'#'+CSS.escape(a.id):''},bliFinn=s=>glAlle(s).find(e=>!e.closest('.kal,.bpn')&&e.getClientRects().length);
function bliMerk(slag,egen){
  const samme=bliSlag===(bliNaa=page+'|'+slag),bytt=hdBytter();bliSted=null;if(egen||!samme||tegnSist?.page!==page)return;const[m,o]=bliRuller()||[];if(!(m?.scrollTop>0)&&!(m&&bytt))return;
  const s=bliTrykk(),b=s&&bliFinn(s),D=bliDeler().map(([k,e])=>[k,e.getBoundingClientRect()]).filter(([,r])=>r.height&&r.bottom>o+8&&r.top<innerHeight).map(([k,r])=>[k,r.top]).sort((x,y)=>(x[1]<o)-(y[1]<o)||x[1]-y[1]);bliSted={m,s:b?s:'',y:b?b.getBoundingClientRect().top:0,D,f:glFersk()};
}
function bliTilbake(){
  const S=bliSted,her=has(BLIDEL,page),ny=!her||bliSlag!==bliNaa;bliSted=null;bliSlag=her?bliNaa:'';if(!S||ny)return;
  const N=new Map;for(const[k,e]of bliDeler())N.has(k)||N.set(k,e);const b=S.s&&bliFinn(S.s),d=b?[b,S.y]:S.D.map(([k,y])=>[N.get(k),y]).find(x=>x[0]);if(!d)return;
  if(ssLuft)ssSett(0);const av=()=>d[0].getBoundingClientRect().top-d[1],rull=()=>S.m.scrollBy({top:av(),behavior:'instant'});if(Math.abs(av())>=1)rull();
  // Ble siden for kort til det, får den luft nederst til du ruller opp, som i staarstille.js.
  const r=av();if(S.f&&r>=1){ssSett(r);rull()}
}
let bliRed=false;
function forsiden(){
  bliMerk(heVis,oppRed&&bliRed);bliRed=oppRed; // I Edit flytter du delene selv, og da følger ikke siden etter.
  if(heVis&&!oppRed){const u=helhet();return['Overview','',heBryter()+nyhKnapp()+oppKnapp(),u.h,u.t,u.u]}
  const h=dlrRad()+nxtFelt()+oppBygg();
  const k=dagK();
  return['Overview','',heBryter()+nyhKnapp()+oppKnapp(),h,medNatt(()=>{const k=dagK();return fmt(dayAt(k),{weekday:'long',day:'numeric',month:'long',...(dayAt(k).getFullYear()===new Date().getFullYear()||k<200?{}:{year:'numeric'})})}),`<span class="dli">${esc(k?hdLinje(k):medNatt(dagLinje))}</span>`];
}
