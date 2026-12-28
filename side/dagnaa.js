/* Overview, det som bare vises når det gjelder: linjen under datoen, streken mot i går, planen i menyen, Claude mens du var borte, prosjektet du bygger på, og runde dager. Settes inn foran start.js av build.py. */
/* ---------- Linjen under datoen, høyst én ---------- */
// Kvelden du sitter i når klokka har passert midnatt. Den begynner tidligst klokka 17, og er over når PC-en har vært stille i en halvtime, eller klokka seks.
function kveldNaa(){
  const P=store.pc||[],nå=Date.now(),t0=+dayAt(0),kl17=new Date(+dayAt(1)).setHours(17);let i=P.length-1;if(new Date().getHours()>=6||i<0||nå-P[i][1]>18e5)return null;
  let s=P[i][0],m=P[i][1]-Math.max(s,kl17);while(i>0&&s>kl17&&s-P[i-1][1]<36e5){i--;s=P[i][0];m+=Math.max(0,P[i][1]-Math.max(s,kl17))}s=Math.max(s,kl17);if(s>=t0||m<36e5)return null;
  const SK=skjulteNavn(),S=gameSess().filter(x=>x.e>s&&!SK.has(likt(x.n))),G=new Map;for(const x of S)G.set(x.n,(G.get(x.n)||0)+(pagar(x)?Math.max(x.m,nowMin()):x.m)*(x.s<s?(x.e-s)/(x.e-x.s):1));
  return{s,m:m/6e4,g:add([...G.values()]),n:rank(G)[0]?.[0]};
}
const nalRad=(i,t,k,u='')=>`<section class="nalin">${i}<div><b>${t}</b>${u?`<span class="m">${u}</span>`:''}</div>${k}</section>`;
function nalKveld(){
  const v=kveldNaa();if(!v)return'';
  return nalRad(v.n?ico(v.n):ic('moon'),'Tonight',`<button class="bt" data-do="kveldvis">See the evening</button>`,v.g>=1?`${dur(v.g)} of games`:`${dur(v.m)} on the PC`);
}
// Ligaen de to siste dagene i uka.
function nalLiga(){
  const l=liga();if(!l||l.lag.length<3)return'';const d=until(pluss(l.uke,6));if(d>1||d<0)return'';const[a,b]=stilling(l,l.uke),SK=nSkjult();if(!a||!(a.min>=1)||SK(a.n))return'';
  const diff=lHva(l)==='tid'?Math.round(a.min)-Math.round(b?.min||0):0;
  {const o=sisteOkt();if(o&&oktKortet(o)&&oktTre(o).R.some(r=>r[0]==='liga'))return''} // kortet for den siste økta sier det samme
  return nalRad(ic('trophy')+ico(a.n),`The league is decided ${d?'tomorrow':'tonight'}, and ${esc(vis(a.n))} leads${diff>=1?` by ${dur(diff)}`:''}`,'<button class="bt" data-do="seligaen">See the table</button>');
}
// Et kort som fikk ny ramme i dag.
function nalKort(){
  const SK=skjulteNavn(),x=aarets().filter(x=>!SK.has(likt(x.n))).map(x=>({x,r:rang(x.m),f:rang(Math.max(0,x.m-mins(0,'a:'+x.n)))})).filter(o=>o.r!==o.f&&o.r[1]>0&&mins(0,'a:'+o.x.n)>=1).sort((a,b)=>b.r[1]-a.r[1])[0];
  return x?nalRad(ico(x.x.n),`${esc(vis(x.x.n))} became a ${x.r[0]} card today`,'<a class="bt" href="#samlekort">See your cards</a>'):'';
}
function nalUtenom(){
  if(age()+1<utMin)return'';const x=utRader(0,false).find(x=>x.en>=10&&(x.siden<0||x.siden>=14));if(!x)return'';
  return nalRad(ico(x.n),`${dur(x.m)} ${utMed(x.n)} ${esc(vis(x.n))}, the most ${x.siden<0?'ever':'since '+otDag(x.siden)}`,'<a class="bt" href="#utenom">What stands out</a>');
}
const naaLinje=()=>!loaded&&!demo?'':nalKveld()||nalLiga()||nalKort()||nalUtenom();
/* ---------- Mot gårsdagen, mens du spiller ---------- */
function igarStrek(){
  if(!playing()||age()<1)return'';const y=mins(1,'c:Spill'),t=iDag('c:Spill');if(y<1||t>=Math.floor(y))return'';const n=Date.now()+(y-t)*6e4;
  return`<span class="pastr"><i><u style="width:${(t/y*100).toFixed(1)}%"></u></i><span>${n<+dayAt(-1)?`${dur(y)} at ${klok(n)}`:`${dur(y)} yesterday`}</span></span>`;
}
/* ---------- Dagens plan, øverst blant spillene i menyen ---------- */
// Bare til du har spilt det. Starter aldri av seg selv.
const planIdag=()=>!loaded&&!demo?null:planSynlig(key(Date.now())).find(n=>mins(0,'a:'+n)<1&&mins(0,'a:'+(medNavn(n).m||n))<1)||null;
function menyPlan(ikoner){
  const n=planIdag();if(!n)return'';const x=medNavn(n),t=planTid(key(Date.now()),n),kan=x.v&&x.s==='ok'&&!kjorer(x),und=`Planned${t?`, ${dur(t)}`:' today'}`;
  return`<div class="mpn" data-nk="plan"><a href="${sideAdr(sideFor(x))}" data-nk="plan-a" ${ikoner?`data-tip="${esc(vis(n))}\n${und}"`:''}>${spillIko(x)}<span><b class="el">${esc(vis(n))}</b><small>${und}</small></span></a>${kan&&!ikoner?`<button class="bt bk ikon" data-do="planspill" data-id="${esc(n)}" data-nk="plan-b" aria-label="Play ${esc(vis(n))}" title="${x.v.b==='HoYoPlay'?'Open HoYoPlay':'Play'}">${ic('play')}</button>`:''}</div>`;
}
/* ---------- Claude Code og Codex, prosjekt for prosjekt ---------- */
// Stykkene hvert prosjekt var i arbeid mellom a og b. Opphold under fem minutter er samme stykke. id er den nyeste økta, a verktøyet den brukte, og A alle verktøyene som jobbet der.
function aiPros(a,b){
  const P=new Map;for(let t=a;t<b;){const k=key(t),n=+from(pluss(k,1)),d=store.days[k],t0=+from(k);
    for(const id in d?.akt||{}){const o=d.ak?.[id];if(!o||!Array.isArray(d.akt[id]))continue;for(let i=0;i+1<d.akt[id].length;i+=2){const s=Math.max(a,t0+d.akt[id][i]*1e3),e=Math.min(b,t0+d.akt[id][i+1]*1e3);if(e<=s)continue;const p=P.get(o[1])||{w:o[1],R:[],id,a:id[0],e:0,A:new Set};p.R.push(s,e);p.A.add(id[0]);if(o[3]>=p.e){p.e=o[3];p.id=id;p.a=id[0]}P.set(o[1],p)}}t=n}
  for(const p of P.values()){p.R=loggSlaaI(p.R,3e5);p.m=0;for(let i=0;i+1<p.R.length;i+=2)p.m+=(p.R[i+1]-p.R[i])/6e4;p.sist=p.R.at(-1)}
  return[...P.values()].filter(p=>p.m>=1).sort((x,y)=>x.R[0]-y.R[0]);
}
// Rader med stykker på samme tidslinje. R: [ikon, navn, under, stykker, tall].
function baner(R,a,b){
  const S=[5,10,15,30,60,120,240,360].find(s=>(b-a)/6e4/s<=6)||720,X=t=>((t-a)/(b-a)*100).toFixed(2),T=[];for(let t=new Date(a).setMinutes(0,0,0);t<=b;t+=S*6e4)if(t>=a)T.push(t);
  return`<div class="banr">${R.map(([i,n,u,L,v])=>`<div class="bnd">${i}<div><b class="el">${n}</b><span class="m">${u}</span></div><p>${T.map(t=>`<s style="left:${X(t)}%"></s>`).join('')}${L.map(([s,e,q,h,t,k])=>{const st=`style="left:${X(s)}%;width:${Math.max(.6,X(e)-X(s)).toFixed(2)}%;--q:${q}" data-tip="${esc(t)}"`;return k?`<button class="blokk" data-do="banvis" data-id="${k}" aria-expanded="${banV===k}" aria-label="${esc(t.replace(/[\n\t]/g,', '))}" ${st}>${h}</button>`:`<i ${st}>${h}</i>`}).join('')}</p><b>${v}</b></div>`).join('')}<div class="bnt" aria-hidden="true"><p>${T.map(t=>`<span style="left:${X(t)}%">${klok(t)}</span>`).join('')}</p></div></div>`;
}
// Stykker [fra, til] som overlapper, eller ligger nærmere enn hull, blir ett. Tiden telles da bare én gang.
const aiSlaa=(L,hull)=>{const R=loggSlaaI(L.flat(),hull),U=[];for(let i=0;i+1<R.length;i+=2)U.push([R[i],R[i+1]]);return U};
const aiBit=(p,q=farge(p.w||'No folder'))=>{const L=[];for(let i=0;i+1<p.R.length;i+=2)L.push([p.R[i],p.R[i+1],q,'',`${p.w||'No folder'}\n${klok(p.R[i])} to ${klok(p.R[i+1])}\t${dur((p.R[i+1]-p.R[i])/6e4)}`]);return L};
/* ---------- Mens du var borte ---------- */
// Den siste pausen fra PC-en, i to timer etter at du er tilbake. abSett er pausen du har lukket.
let abSett=0;try{abSett=+localStorage.getItem('altmulig-aiborte')||0}catch{}
function sistePause(){const P=store.pc||[],i=P.length-1;if(i<1)return null;const[a,b]=[P[i-1][1],P[i][0]];return b-a>=6e5&&Date.now()-b<72e5?[a,b]:null}
const aiIkoner=A=>{const L=['c','x'].filter(a=>A.has(a)).map(a=>ico(a==='c'?'Claude':'ChatGPT'));return L.length>1?`<span class="abto">${L.join('')}</span>`:L.join('')};
function borteFelt(){
  const g=sistePause();if(!g||abSett===g[1])return'';const[a,b]=g,P=aiPros(a,b),ferdig=P.filter(p=>!ais.some(x=>x.a+x.id===p.id&&Date.now()-x.t<12e4)),sum=add(P.map(p=>p.m));if(!ferdig.length||sum<5)return'';
  const s=Math.max(a,Math.min(...P.map(p=>p.R[0]))-3e5),alleA=new Set(P.flatMap(p=>[...p.A])),hv=alleA.size>1?'Claude Code and Codex':alleA.has('x')?'Codex':'Claude Code',ulik=key(a)!==key(b);
  return`<section>${hdr(`${hv} worked for ${dur(sum)} while you were away`,`You left the PC at ${klok(a)}${ulik?' '+lav(near(-until(key(a)))):''} and came back at ${klok(b)}`,`<button class="bt" data-do="ablukk" data-id="${b}">Close</button>`)}${baner(P.slice(0,6).map(p=>[aiIkoner(p.A),aiNavn(p.w),ferdig.includes(p)?`Stopped ${klok(p.sist)}`:'<span class="ainaa">Working now</span>',aiBit(p),dur(p.m)]),s,b)}</section>`;
}
/* ---------- Når du bygger noe ---------- */
// Prosjektet Claude Code eller Codex arbeidet med de siste ti minuttene, mens du selv er ved PC-en. Et spill går foran.
// Bare når det jobbet i minst tre minutter, eller venter på deg. At loggen er stille, betyr verken ferdig eller avbrutt, så da står det når den sist var i gang.
function byggFelt(){
  if(!store.pc?.length&&!demo||aapentSpill())return'';const nå=Date.now(),R=x=>AINAA?.L?.find(r=>r.id===x.a+x.id),x=ais.find(x=>nå-x.t<6e5&&store.days[key(x.t)]?.ak?.[x.a+x.id]&&(aiSiste(x.a+x.id,x.t)>=AIMINST||R(x)&&aiKol(R(x))==='vent'));if(!x)return'';
  const P=store.pc||[],B=P.at(-1);if(!B||nå-B[1]>6e5)return'';const w=store.days[key(x.t)].ak[x.a+x.id][1],s=Math.max(B[0],+dayAt(0)),id=x.a+x.id,hv=x.a==='c'?'Claude Code':'Codex',L=aiPros(+dayAt(0),nå).filter(p=>p.w===w),p=L[0];if(!p)return'';
  const alt=aiProsjekter(Math.max(0,age()),0,aiAlleOkter()).find(q=>q.w===w)?.m||p.m,a=Math.min(s,Math.max(p.R[0],s-36e5)),arb=nå-x.t<12e4,q=x.a==='c'?'var(--bygc)':'var(--bygx)',t0=+dayAt(0),D=bnSamle(zbStykker(0).map(z=>({n:z.n,s:t0+z.a*1e3,e:t0+z.b*1e3,m:z.m})).filter(z=>z.e>a).map(z=>z.s<a?{...z,m:z.m*(z.e-a)/(z.e-z.s),s:a}:z),a,nå),KR=aiKorte(w),KS=aiSlaa(KR,3e5),kort=add(aiSlaa(KR,0).map(z=>z[1]-z[0]))/6e4,r=R(x),kol=r?aiKol(r):'',nO=new Set(aiAlleOkter().filter(o=>o.w===w&&key(o.e)===key(nå)).map(o=>o.id)).size;
  const lange=aiBit(p,q).filter(z=>!KS.some(k=>k[0]<=z[0]&&k[1]>=z[1])),mine=lange.filter(z=>z[1]>a).map(z=>[Math.max(a,z[0]),...z.slice(1)]),st=kol==='jobb'||!kol&&arb?'is working':kol?aiStatT(r,kol).replace(/^./,c=>c.toLowerCase()):`was last active ${klok(x.t)}`;
  // Går det flere økter, eller er loggen til denne borte, åpnes AI-siden på Now.
  const flere=(AINAA?.L||[]).filter(r=>!ayFast(r)&&['jobb','vent'].includes(aiKol(r))).length>1,gaar=st==='is working',naa=r&&gaar?aiGjorNaa(r.naa):'',iAlt=Math.round(alt)>Math.round(p.m);
  return`<section class="hs"><div class="he lav byg">${ayLogo(x.a)}<div><p class="over">${ayLogo(x.a)}${hv} ${st}${gaar?'<i class="gaar"></i>':''}</p><h2>${aiNavn(w)}</h2>${naa?`<p class="bygn el">${naa}</p>`:''}<p class="bygt"><b>${dur(p.m)}</b> today${iAlt?`<span>${dur(alt)} in all</span>`:''}</p>${own?`<div class="hk"><button class="bt bk" data-do="bygokt" data-id="${flere||!r?'':id}">${ic('arrow-right')}${flere?'Go to sessions':'Go to session'}</button><button class="bt ikon" data-do="aimer" data-id="${id}" aria-label="More" title="More">${ic('ellipsis')}</button></div>`:''}</div></div>${nå-a>=6e5?baner([[ico(x.a==='c'?'Claude':'ChatGPT'),hv,fl(Math.max(1,nO),'session'),mine,dur(add(lange.map(z=>z[1]-z[0]))/6e4)],...(KR.length?[['<span class="app byu">'+ic('timer')+'</span>','Short runs',KR.length+' today',KR.filter(z=>z[1]>a).map(([s,e])=>[Math.max(a,s),e,'var(--ga)','',`${klok(s)}\t${dur((e-s)/6e4)}`]),dur(kort)]]:[]),['<span class="app byu">'+ic('monitor')+'</span>','You at the PC',D.length?fl(new Set(D.flatMap(z=>[...z.P.keys()])).size,'program'):'&nbsp;',bnBlokker(D),dur((nå-s)/6e4)]],a,nå)+bnUnder(D):''}</section>`;
}
/* ---------- Runde dager ---------- */
let rdSett='';try{rdSett=localStorage.getItem('altmulig-runddag')||''}catch{}
function rundFelt(){
  const n=age()+1;if(n<100||n%100||rdSett===String(n))return'';const a=age(),SK=nSkjult(),L=rank(group(a,0,'c:Spill','a')).filter(x=>x[1]>=1&&!SK(x[0]));if(!L.length)return'';
  const x=medNavn(L[0][0]),S=gameSess().filter(s=>s.m>=1).length,D=Array.from({length:n},(_,k)=>k).filter(k=>mins(k,'c:Spill')>=1).length,T=[[yTimer(span(a,1,'c:Spill')+iDag('c:Spill')),'played'],[nf(S),S===1?'session':'sessions'],[fl(D,'day'),'with a game'],[fl(streak()[1],'day'),'your longest streak']].filter(([v])=>!/^[01]( |$)/.test(v)||/ min$/.test(v));VIST.set(x.id,x);
  return`<section class="hs rnd">${hdr(`Day ${nf(n)} with MAYA`,`Everything since ${fmt(dayAt(a),{weekday:'long',day:'numeric',month:'long',year:'numeric'})}`,`<button class="bt ikon" data-do="rdlukk" data-id="${n}" aria-label="Close" title="Close">${ic('x')}</button>`)}<div class="he lav ${hodeSpill()?'uflt':''}" data-spill="${esc(x.id)}" style="--t:${spillTone(x)}">${!hodeSpill()&&spillBilde(x)?`<span class="bi" data-pic="${esc(x.id)}"></span>`:''}<div class="byt">${T.map(([v,t])=>`<span><b>${v}</b>${t}</span>`).join('')}</div></div></section>`;
}
// Dagen står lenger nede på siden, så den rulles fram. Ellers ser det ut som om knappen ikke gjør noe.
const dagFram=()=>{const e=document.querySelector('.dgr'),m=$('main');if(e)m.scrollTo({top:m.scrollTop+e.getBoundingClientRect().top-m.getBoundingClientRect().top,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})};
const DNDO={rekdag:k=>{DO.dagv(k);dagFram()},kveldvis:()=>{DO.dagv(key(dayAt(1)));dagFram()},planspill:n=>{const x=medNavn(n);if(x.v)startSpill(x)},bygokt:id=>{if(id)location.hash='ai/'+id;else AISDO.aifane('ainaa')},ablukk:t=>{abSett=+t;try{localStorage.setItem('altmulig-aiborte',t)}catch{}draw()},rdlukk:n=>{rdSett=n;try{localStorage.setItem('altmulig-runddag',n)}catch{}draw()}};
