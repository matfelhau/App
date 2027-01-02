/* Svarene i søket: en dag, en uke, en måned, et år, rekordene, lange dager, øktene og «play». Settes inn foran start.js av build.py. */
// Et svar er {h: den grå linjen, stor, ved, fig, H: radene under}. Radene er like dem i søket: [ikon, navn, tekst til høyre, det som skjer, {under, valg}].
const svRad=(i,t,f,h='')=>[`<span class="sy">${ic(i)}</span>`,t,h,f],svLang=k=>{const å=k.slice(0,4)!==key(Date.now()).slice(0,4);return fmt(from(k),{weekday:'long',day:'numeric',month:'long',...(å?{year:'numeric'}:{})})};
const svSpill=n=>catOf(n)==='Spill'&&!nSkjult()(n);
const SVM=['january','february','march','april','may','june','july','august','september','october','november','december'],SVU=['sunday','monday','tuesday','wednesday','thursday','friday','saturday'];
// Tida som er spurt om: {a, b} er første og siste dag, slag er dag, uke, mnd eller aar. Det som ikke er kommet ennå, er sist gang det var.
const SVNO={'i dag':'today','i går':'yesterday','i år':'this year','i fjor':'last year','denne uka':'this week','denne uken':'this week','forrige uke':'last week','forrige uka':'last week','denne måneden':'this month','forrige måned':'last month'};
function svTid(t){
  t=t.trim();t=SVNO[t]||t;const nå=new Date(),idag=key(nå),å=nå.getFullYear(),mnd=(y,m)=>({slag:'mnd',a:key(new Date(y,m,1)),b:key(new Date(y,m+1,0)),m:key(new Date(y,m,1)).slice(0,7)});
  if(/^(this week|past week|last 7 days|week)$/.test(t))return{slag:'uke',a:key(dayAt(6)),b:idag,na:true};if(t==='last week'){const m=pluss(mandag(+nå),-7);return{slag:'uke',a:m,b:pluss(m,6)}}
  if(/^(this month|month)$/.test(t))return mnd(å,nå.getMonth());if(t==='last month')return mnd(å,nå.getMonth()-1);
  if(/^(this year|year)$/.test(t))return{slag:'aar',a:å+'-01-01',b:å+'-12-31'};if(t==='last year')return{slag:'aar',a:å-1+'-01-01',b:å-1+'-12-31'};
  let x=/^(20\d\d)$/.exec(t);if(x)return{slag:'aar',a:x[1]+'-01-01',b:x[1]+'-12-31'};
  x=/^([a-z]{3,})\.?(?:\s+(20\d\d))?$/.exec(t);if(x){const m=SVM.findIndex(n=>n===x[1]||n.slice(0,3)===x[1]||x[1]==='sept'&&n==='september');if(m>=0)return mnd(x[2]?+x[2]:m>nå.getMonth()?å-1:å,m)}
  x=/^(?:last |on )?([a-z]+)$/.exec(t);const u=x?SVU.findIndex(n=>n===x[1]||x[1].length>=3&&n.slice(0,3)===x[1]):-1;if(u>=0){let k=(nå.getDay()-u+7)%7;if(!k)k=7;return svDag(key(dayAt(k)))}
  const d=lesDato(t);return d?svDag(d):null;
}
const svDag=k=>({slag:'dag',a:k,b:k});
// «valheim yesterday» er et spill og en tid. «games» og ingenting er alle spillene.
function svDel(q){
  if(TOPPSOK.test(q))return{t:svTid('this year'),n:''};
  const O=q.split(/\s+/);for(let i=0;i<O.length;i++){const t=svTid(O.slice(i).join(' '));if(!t)continue;const s=O.slice(0,i).join(' ').replace(/\s+(in|on|from|for)$/,'').trim();if(!s||/^(all )?(games|gaming|played|time)$|^all$/.test(s)||TOPPSOK.test(s))return{t,n:''};const n=svNavn(s);return n?{t,n}:null}return null;
}
function svNavn(s){const k=s.replace(/\s+/g,''),L=toNavn().filter(svSpill);return L.find(n=>n.toLowerCase()===s)||L.find(n=>n.toLowerCase().startsWith(s))||L.find(n=>s.length>2&&n.toLowerCase().includes(s))||L.find(n=>k.length>1&&forbokst(n).startsWith(k))||''}
const svSoyler=(G,n=5)=>`<div class="svs">${G.slice(0,n).map(([n,m])=>`<div>${ico(n)}<b class="el">${esc(vis(n))}</b><u><i style="width:${m/G[0][1]*100}%;background:${spillfarge(n)}"></i></u><span>${dur(m)}</span></div>`).join('')}</div>`;
// Hver dag som en søyle. Dagene som ikke er kommet, og de før målingen startet, er tomme.
function svDager(a,b,n,f=n?'a:'+n:'c:Spill',tid=mins){
  const D=[],idag=key(Date.now()),først=key(dayAt(Math.max(0,age())));for(let k=a;k<=b;k=pluss(k,1))D.push([k,k>idag||k<først?null:tid(dagerSiden(k),f)]);const top=Math.max(1,...D.map(d=>d[1]||0)),uke=D.length===7,kort=m=>m>=60?`${Math.floor(m/60)} h${uke&&Math.floor(m%60)?' '+Math.floor(m%60):''}`:Math.floor(m)+' min';
  return`<div class="svd ${uke?'uke':''}" style="--c:${n?spillfarge(n):'var(--acc)'}">${D.map(([k,m])=>`<div class="${k===idag?'na':m===null?'svik':''}" data-tip="${esc(`${svLang(k)}\t${m===null?k>idag?'Not yet':'Not tracked':m>=1?dur(m):f===''||f==='c:AI'?dur(0):'No games'}`)}">${uke?`<span>${m===null?'':kort(m)}</span>`:''}<i style="height:${m?Math.max(3,m/top*(uke?56:72)):2}px"></i>${uke?`<span class="m">${k===idag?'Today':WD[(from(k).getDay()+6)%7]}</span>`:''}</div>`).join('')}</div>${uke?'':`<p class="svf m"><span>${fmt(from(a),SH)}</span><span>${b>=idag&&a<=idag?`<em style="left:${(D.findIndex(d=>d[0]===idag)+.5)/D.length*100}%">Today</em>`:fmt(from(b),SH)}</span></p>`}`;
}
function svPeriode({t,n}){
  const idag=key(Date.now()),først=key(dayAt(Math.max(0,age()))),b=t.b>idag?idag:t.b,f=n?'a:'+n:'c:Spill',mn=(k,o={month:'long'})=>fmt(from(k),k.slice(0,4)===idag.slice(0,4)?o:{...o,year:'numeric'}),pag=t.b>=idag&&t.a<=idag;
  const navn=t.slag==='dag'?svLang(t.a):t.slag==='uke'?t.na?'last 7 days':ukeSpenn(t.a):t.slag==='aar'?t.a.slice(0,4)+(pag?' so far':''):mn(t.a,{month:'long'})+(pag?' so far':''),h=n?`${esc(vis(n))}${t.slag==='mnd'||t.slag==='aar'?' in':','} ${t.slag==='dag'&&t.a===idag?'today':navn}`:t.slag==='uke'?`All games, ${navn}`:navn;
  if(t.a>idag)return{h,stor:'Not yet',ved:{dag:'That day hasn’t come',uke:'That week hasn’t come',mnd:'That month hasn’t come',aar:'That year hasn’t come'}[t.slag],fig:'',H:[]};if(age()<0||t.b<først)return{h,stor:'Not tracked',ved:age()<0?'MAYA has no numbers yet':`MAYA started tracking on ${fmt(from(først),{day:'numeric',month:'long',year:'numeric'})}`,fig:'',H:[]};
  if(t.slag==='dag'&&!store.days[t.a])return{h,stor:t.a===idag?dur(0):'Not tracked',ved:t.a===idag?'No games yet today':'The PC wasn’t used, or MAYA was closed',fig:'',H:[]};
  const x=dagerSiden(t.a<først?først:t.a),y=dagerSiden(b),m=span(x,y,f),G=rank(group(x,y,'c:Spill','a')).filter(g=>g[1]>=1&&svSpill(g[0])),H=[];let ved='played',fig='';
  if(n){let d=0;for(let k=x;k>=y;k--)if(mins(k,f)>=1)d++;ved=t.slag==='dag'?m>=1?'played':'Not played that day':m>=1?`played on ${fl(d,'day')}`:'Not played then'}
  else if(t.slag==='uke'&&t.na&&age()>=13){const v=span(13,7,f),p=v>=1?Math.round((m-v)/v*100):0;ved=v>=1&&Math.abs(p)<1000?p?`${Math.abs(p)}% ${p>0?'more':'less'} than the week before`:'the same as the week before':'played'}
  else if(t.slag==='mnd'&&!pag){const p=svTid(SVM[(+t.a.slice(5,7)+10)%12]+' '+(t.a.slice(5,7)==='01'?+t.a.slice(0,4)-1:t.a.slice(0,4)));if(p.a>=først){const v=span(dagerSiden(p.a),dagerSiden(p.b),f),d=visMin(m)-visMin(v);ved=`played, ${Math.abs(d)<1?'the same as':`${dur(Math.abs(d))} ${d>0?'more':'less'} than`} ${mn(p.a,{month:'long'})}`}}
  else if(m<1)ved=t.slag==='dag'&&t.a===idag?'No games yet today':'No games';
  if(m>=1){if(!n)fig=t.slag==='aar'?svSoyler(G,10)+sqvAar(t.a.slice(0,4)):svSoyler(G);if(t.slag==='uke'||n&&t.slag==='mnd')fig+=svDager(t.a,t.b,n)}
  if(t.slag==='mnd'){ved+=sqbPiler(t.m,n);fig+=sqbAar(t.m,n)}
  const Ø=gameSess().filter(s=>key(s.s)>=t.a&&key(s.s)<=b&&(!n||s.n===n)),okter=()=>{if(t.slag==='mnd'){mnd=t.m;oktV='mnd';apen='';delV='';oktMrk='';shown=30}else{UDO.ukokt(key(Ø.at(-1).s))}valgteS=n?[n]:[];svUt=null;location.hash==='#okter'?draw():location.hash='okter'};
  if(t.slag==='dag'&&!n){const D=smkDagen(t.a,m,Ø,G,okter);H.push(...D.H);fig+=D.fig}else if(t.slag==='dag'){if(Ø.length)H.push(svRad('history','See the day in Sessions',okter))}else if(n){if(Ø.length)H.push(svRad('history','See the sessions',okter))}
  else H.push(svRad('chart-line',`See ${t.slag==='uke'?'the week':t.slag==='aar'?t.a.slice(0,4):fmt(from(t.a),{month:'long'})} in Time and stats`,()=>{zoom=null;if(t.slag==='uke'&&t.na){peri=null;per=7}else peri={fra:t.a<først?først:t.a,til:b,...(t.slag==='mnd'?{m:t.m}:{})};sfane='tid';location.hash==='#spill'?draw():location.hash='spill'}));
  if(n)H.push([`<span class="sy">${ic('gamepad-2')}</span>`,'Open the game page','',tilSide(n)]);const vf=etFraSok({t,n});if(vf)H.push(vf);return{h,stor:m>=1?dur(m):dur(0),ved,fig,H};
}
/* ---------- Rekorder, øktene og lange dager ---------- */
const svDagen=k=>{const her=page==='okter';UDO.ukokt(k);if(her)draw()},svOkt=x=>()=>svDagen(key(x.s)),svRekke=(x,t)=>[ico(x.n),vis(x.n),dur(x.m),svOkt(x),{to:t}];
function svRekord(n){
  const S=gameSess().filter(x=>svSpill(x.n)&&(!n||x.n===n)).sort((a,b)=>b.m-a.m||a.s-b.s),x=S[0];if(!x)return{h:'Your longest session',stor:'–',ved:'No sessions yet',fig:'',H:[]};
  const N=new Map;for(const s of S)if(n||!N.has(s.n))N.set(n?s:s.n,s);return{h:n?`Your longest session of ${esc(vis(n))}`:'Your longest session',stor:dur(x.m),ved:n?svLang(key(x.s)):`${esc(vis(x.n))}, ${svLang(key(x.s))}`,fig:'',under:n?'The longest ones':'Longest in each game',H:[...[...N.values()].slice(0,5).map(s=>svRekke(s,svLang(key(s.s)))),svRad('list','See all sessions, longest first',()=>svVis({t:n?`Longest sessions of ${vis(n)}`:'Longest sessions',L:S}))]};
}
function svSiste(){const S=gameSess().filter(x=>svSpill(x.n)).reverse();return S.length?{h:'',under:'Your last sessions',H:[...S.slice(0,6).map(x=>svRekke(x,`${near(dagerSiden(key(x.s)))}, ${klok(x.s)}–${klokE(x)}`)),svRad('history','See all sessions',()=>{svUt=null;location.hash==='#okter'?draw():location.hash='okter'})]}:null}
function svOver(min){
  const å=iAar(),idag=key(Date.now()),først=key(dayAt(Math.max(0,age()))),D=[];for(let k=å+'-01-01';k<=idag;k=pluss(k,1))if(mins(dagerSiden(k),'c:Spill')>min)D.push(k);const S=new Set(D),hva=min%60?dur(min):fl(min/60,'hour');
  const M=Array.from({length:12},(_,m)=>{const a=new Date(+å,m,1),n=new Date(+å,m+1,0).getDate();return`<div><span class="m">${fmt(a,{month:'short'})}</span><div>${'<b></b>'.repeat((a.getDay()+6)%7)}${Array.from({length:n},(_,i)=>{const k=`${å}-${p2(m+1)}-${p2(i+1)}`;return`<i class="${S.has(k)?'ja':k>idag||k<først?'nei':''}" ${S.has(k)?`data-tip="${esc(svLang(k)+'\t'+dur(mins(dagerSiden(k),'c:Spill')))}"`:''}></i>`}).join('')}</div></div>`}).join('');
  return{h:`Days in ${å} with more than ${hva} of games`,stor:fl(D.length,'day'),ved:D.length?'':'None yet',fig:`<div class="sva">${M}</div>`,H:D.length?[svRad('history','See the days in Sessions',()=>svVis({t:`Days over ${dur(min)}`,D:S}))]:[]};
}
// De installerte spillene, sist spilt først. Her starter Enter spillet.
function svPlay(q){
  const S=nSkjult(),A=synlige().filter(x=>x.s==='ok'&&x.v&&!S(x.m||x.n)&&(!q||x.n.toLowerCase().includes(q)||forbokst(x.n).startsWith(q.replace(/\s+/g,'')))).sort(BIBSORT.sist).slice(0,8);
  // Et spill som bare har teksten midt i et ord, tar ikke plassen til en sang: «play low» er ikke Hollow Knight.
  const ekte=A.some(x=>sosOrd(q)(sosTekst(x.n))||forbokst(x.n).startsWith(q.replace(/\s+/g,'')));
  const sang=f=>sosTreff(q,f).find(g=>g[0]==='Songs')?.[1];
  if(q&&!ekte){const H=sang()||!A.length&&!synlige().some(x=>x.s==='ok'&&nesten(q,x.n))&&sang(true);if(H)return{h:'',under:'Play a song',enter:'Play',H:[...H,...sosFlere(q)]};if(!A.length)return null}
  if(!A.length)return{h:'',under:'Play a game',tom:'No installed games found',H:[]};
  return{h:'',under:'Play a game',enter:'Play',H:A.map(x=>[spillIko(x),x.n,x.v.b==='HoYoPlay'?'Opens HoYoPlay':x.sist?`Played ${near(dagerSiden(key(x.sist))).replace(/^[TY]/,c=>c.toLowerCase())}`:'Not played yet',()=>startSpill(x),{valg:()=>sokValg(x)}])};
}
function sokSvar(q){
  let x;if(q==='play'||(x=/^play\s+(.+)$/.exec(q)))return svPlay(x?x[1]:'');if(q==='sessions')return svSiste();
  if(/^(longest( sessions?)?|records?|my records?)$/.test(q))return svRekord('');if(x=/^longest\s+(.+?)(?:\s+sessions?)?$/.exec(q)||/^(.+?)\s+(?:longest(?: session)?|record)$/.exec(q)){const n=svNavn(x[1]);if(n)return svRekord(n)}
  if(x=/^(?:days\s+)?(?:over|more than)\s+(\d+(?:[.,]\d+)?)\s*(h|hours?|hrs?|m|min|minutes?)?$/.exec(q)){const v=+x[1].replace(',','.')*(/^m/.test(x[2]||'')?1:60);if(v<1440)return svOver(v)}
  const l=sqvLukk(q)||sqvUkedag(q);if(l)return l;const d=svDel(q);return d?svPeriode(d):sqvBilder(q);
}
/* ---------- Et utvalg i Sessions, åpnet fra søket ---------- */
// svUt er {t: overskriften, D: dagene} eller {t, L: øktene, lengst først}. Det gjelder til du viser alt eller går til en annen side.
let svUt=null;
const svVis=u=>{svUt=u;mnd='';oktV='';ukeBare('');valgteS=[];delV='';apen='';oktMrk='';shown=30;location.hash==='#okter'?draw():location.hash='okter'};
function svSide(S){
  const G=svUt.L?svUt.L.filter(x=>S.includes(x)):S.filter(x=>svUt.D.has(key(x.s))).reverse(),D=svUt.D?[...svUt.D].sort().reverse():[],rad=x=>`<button class="svo" data-do="svdag" data-id="${key(x.s)}">${ico(x.n)}<b class="el">${esc(vis(x.n))}</b><span class="m">${svLang(key(x.s))}, ${klok(x.s)}–${klokE(x)}</span><b>${dur(x.m)}</b></button>`;
  const inn=svUt.L?G.slice(0,shown).map(rad).join(''):D.slice(0,shown).map(k=>{const P=perSpill(S.filter(x=>key(x.s)===k));return`<button class="svo" data-do="svdag" data-id="${k}"><span class="svi">${P.slice(0,3).map(p=>ico(p[0])).join('')}</span><b>${svLang(k)}</b><span class="m el">${P.map(p=>`${esc(vis(p[0]))} ${dur(p[1])}`).join(', ')}</span><b>${dur(mins(dagerSiden(k),'c:Spill'))}</b></button>`}).join('');
  return`<section>${hdr(esc(svUt.t),svUt.L?fl(G.length,'session'):fl(D.length,'day'),'<button class="bt" data-do="svalt">Show all sessions</button>')}<div class="svl">${inn}</div>${(svUt.L?G:D).length>shown?'<div class="mer"><button class="bt" data-do="more">Show more</button></div>':''}</section>`;
}
const SVDO={svdag:svDagen,svalt:()=>{svUt=null;draw()}};
addEventListener('hashchange',()=>{if(location.hash!=='#okter')svUt=null});
