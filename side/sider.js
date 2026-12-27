/* ---------- Sidene: [tittel, undertittel, knapper, innhold] ---------- */
const V={
challenges:()=>utfordringer(),
oversikt(){
  const t=mins(0),y=mins(1),g=mins(0,'c:Spill'),a=mins(0,'c:AI'),[st,best]=streak(),h=new Date().getHours(),A=group(0,0,'','a'),yes=(m,b)=>age()<1?'First day of tracking':`${dur(b)} yesterday`;
  const H=hver(0),f=Math.max(0,Math.min(H.findIndex(x=>x>0),h-5)),B=Array.from({length:24},(_,i)=>({l:p2(i),full:`${p2(i)}:00–${p2((i+1)%24)}:00`,m:H[i]})).slice(f,Math.max(h,f+5)+1),X=t=>Math.max(0,Math.min(100,((t-dayAt(0))/36e5-f)/(B.length-1)*100));
  const lane=gameSess().filter(x=>x.e>+dayAt(0)+f*36e5).sort((a,b)=>(b.e-b.s)-(a.e-a.s)).map(x=>{const q=Math.min(97,X(x.s)),w=Math.max(3,X(x.e)-q);return`<div class="lane" style="left:${q}%;width:${w}%">${ico(x.n)}<span class="el">${esc(x.n)}</span></div>`}).join('');
  return['Overview',fmt(Date.now(),{weekday:'long',day:'numeric',month:'long'}).replace(/^./,c=>c.toUpperCase()),nightBtn(),
  naaFelt()+kpi([['monitor','bl','On the PC today',dur(t),'',yes(t,y)],['gamepad-2','gr','Played today',dur(g),'',yes(g,mins(1,'c:Spill'))],['sparkles','li','AI today',dur(a),'',yes(a,mins(1,'c:AI'))],['flame','or','Days in a row',st,st>1&&st===best?'<span class="d up">Record</span>':'',best?`Your record is ${fl(best,'day')}`:'Counts days with games']])+
  two(hdr('Your day',t>=1?`You started around ${p2(Math.max(0,H.findIndex(x=>x>0)))}:00`:'Time on the PC, hour by hour')+plot(B,'',lane),mestBrukt(A))+pcBand()+dineSpill()];
},
spill(){
  if(sideNavn)return spillside();if(spillFane()==='bib')return bibside();if(spillFane()==='ko')return koside();if(spillFane()==='bilder')return skjermside();
  const S=gameSess(),N=len(),g=group(N-1,0,'c:Spill','a'),tot=span(N-1,0,'c:Spill'),pv=prev(),was=pv?span(2*per-1,per,'c:Spill'):0,today=mins(0,'c:Spill'),G=playing();
  const inn=(a,b)=>S.filter(x=>x.s>=+dayAt(a)&&(b<0||x.s<+dayAt(b))),I=inn(N-1,-1),long=l=>l.reduce((m,x)=>!m||x.m>m.m?x:m,null),L=long(I),LP=pv?long(inn(2*per-1,per-1)):null;let bk=0,bm=0;for(let k=N-1;k>=0;k--){const m=mins(k,'c:Spill');if(m>=bm){bm=m;bk=k}}
  const[st,best]=streak(),ls={},tm={};for(const k in store.days)for(const n in store.days[k].a)if(catOf(n)==='Spill'){tm[n]=(tm[n]||0)+store.days[k].a[n];if(!(ls[n]>k))ls[n]=k}
  const ALL=Object.keys(tm).sort((a,b)=>(g.get(b)||0)-(g.get(a)||0)||tm[b]-tm[a]),top=rank(g).slice(0,3),days=Math.min(N,Math.max(1,age()+1)),R=[...S].reverse();
  return['Games',G?`${G.n} is on screen now, for ${dur(nowMin())}.`:today>=1?`You have played ${dur(today)} today.`:'You haven’t played today.',spillFaner()+period()+nightBtn(),
  kpi([['clock','bl','Played',dur(tot),delta(tot,was),was?`${dur(was)} the period before`:fl(g.size,'game')],['calendar','li','Daily average',dur(tot/days),delta(tot,was),bm>=1?`Most ${lav(near(bk))}, ${dur(bm)}`:'No games yet'],['timer','or','Longest session',L?dur(L.m):'–',L&&LP?delta(L.m,LP.m):'',L?`${esc(L.n)}, ${lav(nearT(L.s))}`:'No sessions yet'],['flame','gr','Days in a row',st,st>1&&st===best?'<span class="d up">Record</span>':'',best?`Your record is ${fl(best,'day')}`:'Play today to start']])+
  two(chart('c:Spill','Game time over time'),hdr('Most played',`${fl(g.size,'game')}, ${plab().toLowerCase()}`)+(top.map(([n,m])=>{const k=I.filter(x=>x.n===n).length;return line(n,dur(m),m/tot*100,[fl(k,'session'),`${Math.round(m/tot*100)}% of the time`],ico(n)).replace(`>${esc(n)}</b>`,()=>`>${tilSpill(n)}</b>`)}).join('')||empty('The games you play most show up here.'))+nowBox())+
  spillene()];
},
'pc-tid'(){
  const N=len(),pv=prev(),tot=span(N-1,0),A=group(N-1,0,'','a'),L=rank(A),C=rank(group(N-1,0,'','c')),days=Math.min(N,Math.max(1,age()+1));
  const card=(i,h,n,c)=>{const f=c?'c:'+c:'',m=c?span(N-1,0,f):tot,was=pv?span(2*per-1,per,f):0,b=c?rank(group(N-1,0,f,'a'))[0]:null;return[i,h,n,dur(m),delta(m,was),c?b?`Mostly ${esc(vis(b[0]))}`:'Nothing yet':`${dur(tot/days)} a day on average`]};
  return['PC time',`You have used the PC for ${dur(mins(0))} today.`,period(),
  kpi([card('monitor','bl','On the PC',''),card('gamepad-2','gr','Games','Spill'),card('video','or','Video','Video'),card('sparkles','li','AI','AI')])+
  two(chart('','PC time over time'),tot>0?ringen(C,tot,N):hdr('Where the time goes',plab())+empty('Types show up once the app has tracked for a while.'))+
  `<section class="tb">${hdr(all?'All programs':'Most used','',L.length>8?`<button class="bt" data-do="all">${all?'Show fewer':'Show all'}</button>`:'')}${table(['Program',plab(),'Share','Type'],(all?L:L.slice(0,8)).map(([n,m])=>[name(n),dur(m),share(m,tot),typ(n)]),'The programs you use show up here.')}</section>`];
},
okter(){
  const S0=gameSess(),S=[...S0].reverse(),G=[...new Set(S.map(x=>x.n))];if(!G.includes(game))game='';const L=game?S.filter(x=>x.n===game):S;
  return['Sessions',L.length?`${fl(L.length,'session')}, ${dur(add(L.map(x=>x.m)))} in total.`:'Every time you play, it becomes a session.',G.length>1?sel('game',game,[['','All games'],...G.map(n=>[n,n])],'Game','gamepad-2'):'',
  maneder(S0,L)||`<section>${empty(NOSES)}</section>`];
},
samlekort(){
  const y=valgtSerie(),neste1=`The ${+iAar()+1} series starts on 1 January.`;if(y!=='alle'){const k=serieKort(y).filter(x=>rang(x.m)!==TOM).length;return['Cards',new Date().getMonth()===11&&y===iAar()?neste1:'Every game gets its own, every year.',serieValg()+(own&&k?`<button class="bt" data-do="kortkopi">${ic('copy')}Copy card</button><button class="bt bk" data-do="kortbilde">${ic('image')}Save as image</button>`:''),serieside(y)+maaneder(y)+ferdige(y)]}
  const A=samling(),K=A.filter(x=>rang(x.m)!==TOM),P=A.filter(x=>rang(x.m)===TOM),B=K.find(x=>x.n===valgt)||K[0]||P[0],N=K.filter(x=>over(x.m)).sort((a,b)=>over(a.m)[1]*60-a.m-over(b.m)[1]*60+b.m)[0],igjen=x=>dur(over(x.m)[1]*60-Math.round(x.m));
  const regler=`<div class="rg"><h2>How cards get better</h2>${[...RANG].reverse().map(r=>`<div><i style="background:linear-gradient(135deg,${r[3]})"></i><b>${r[0]}</b><span class="m">${r[1]} hours</span></div>`).join('')}</div>`;
  const vei=P.slice(0,K.length?6:12).map(x=>`<div class="vei">${ico(x.n)}<div><div><b class="el">${esc(x.n)}</b><span class="m">${dur(x.m)} of 10 h</span></div>${bar(x.m/6)}</div></div>`).join('');
  const kan=!K.length&&B?`<div class="vs">${hdr(`What ${esc(B.n)} can become`,'The card gets nicer the more you play')}<div class="vg">${[...RANG].reverse().map((r,i)=>`<div class="${i?'':'nx'}"><div aria-hidden="true">${kort({...B,m:r[1]*60},false,r[0]+':')}</div><b>${i?`${r[1]} hours`:`In ${igjen(B)}`}</b><span class="m">${r[0]}</span></div>`).join('')}</div></div>`:'';
  const neste='<div class="ny">'+ic('lock')+'<b>Next card</b><span class="m">Play a new game<br>for 10 hours</span></div>';
  return['Cards',K.length?`${fl(K.length,'card')} in your collection. ${new Date().getMonth()===11?neste1:'Every game gets its own.'}`:'Every game gets its own card after 10 hours.',serieValg()+(own&&K.length?`<button class="bt" data-do="kortkopi">${ic('copy')}Copy card</button><button class="bt bk" data-do="kortbilde">${ic('image')}Save as image</button>`:''),
  (K.length?kortvei(K,P,B):`<div class="sk ${B&&K.length?rang(B.m)[0]:''}"><section>${B?`<div class="big">${kort(B,true)}</div>${K.length?'':`<p class="ig"><b>${igjen(B)} to go</b><span class="m">until ${esc(B.n)} becomes a bronze card</span></p>`}`:'<div class="big"><div class="ny">'+ic('layers')+'<b>Your first card</b><span class="m">Play one game for 10 hours in total<br>and it shows up here.</span></div></div>'}${kan?'':regler}</section>
  <section>${kan}${K.length?hdr('Your collection','',N?`<span class="m">${esc(N.n)} is ${igjen(N)} away from ${over(N.m)[0].toLowerCase()}</span>`:'')+`<div class="kg">${K.filter(x=>x!==B).map(x=>`<button data-do="kort" data-id="${esc(x.n)}">${kort(x)}</button>`).join('')}${neste}</div>`:''}${vei?`<div class="vs">${hdr('In progress',K.length?'':'Time counts by itself while you play')}${vei}</div>`:K.length?'':hdr('In progress')+empty('The games you play show up here with how far there is to go.')}</section></div>`)+maaneder('alle')+ferdige('alle')];
},
snarveier(){
  const F=forslag();
  return['Shortcuts','Open one program, or a whole group with one click.','<button class="bt bk" data-do="newlink">New shortcut</button>',(store.links.length?grupper():'')+F||`<section>${empty('For example, make a group called “Game night” with Steam, Discord and Spotify, and open everything at once.')}</section>`];
},
innstillinger(){
  const sw=(id,on)=>`<input type="checkbox" class="sw" role="switch" id="${id}" ${on?'checked':''}>`,row=(n,d,r,id='')=>`<div class="row"><div><label ${id?`for="${id}"`:''}>${n}</label>${d?`<p class="m">${d}</p>`:''}</div><div class="ctl">${r}</div></div>`,btn=(t,k,c='')=>`<button class="bt ${c}" data-do="${k}">${t}</button>`;
  const P=(h,d,R)=>`<section class="set"><div><h2>${h}</h2><p class="m">${d}</p></div><div class="bx">${R.join('')}</div></section>`;
  return['Settings','Everything is stored only on this PC.','',
  P('General','How the app behaves',[own?row('Start with Windows','The app starts quietly next to the clock',sw('login',auto),'login'):'',row('Track my time',own?'Keeps going when you close the window':'Leave the app open or minimised',sw('measure',!!child),'measure'),row('Appearance','',`<div class="ss" role="group" aria-label="Appearance">${[['system','Same as Windows'],['light','Light'],['dark','Dark']].map(([k,n])=>`<button data-do="theme" data-id="${k}" aria-pressed="${(store.theme||'system')===k}">${n}</button>`).join('')}</div>`)])+
  P('Tracking','What counts, and how',[row('Count me as away after','Doesn’t apply to games and video',sel('away',store.away||5,[[2,'2 minutes'],[5,'5 minutes'],[10,'10 minutes'],[20,'20 minutes']],'Away after'),'away'),row('Games and programs','Choose what counts as a game, and what to hide',btn('Change','types')),row('How time is tracked','What the app sees, and what it doesn’t',btn('Read','how'))])+bibValg(P,row,sw,btn)+
  P('Data','Your numbers are yours',own?[row('Save a copy','Everything tracked, in one file in Downloads. The file also shows where programs are located on your PC',btn('Save','export')),row('Data folder','',btn('Open','dir')),row('Delete everything tracked','Can’t be undone. Your shortcuts stay',btn('Delete','wipe','red'))]:[row('Save and delete','Available in the app on your PC','')])+
  (own?P('About the app','Checks for a new version every 5 minutes',[row(`Version ${esc(own.version)}`,newV?`${esc(newV)} is ready`:'',btn('What’s new','news')+(newV?btn('Update now','update','bk'):btn('Check now','check'))),LOGG.length?row('Error log',`${fl(LOGG.length,'error')} saved, in case you want to send ${LOGG.length===1?'it':'them'}`,btn('Show','logg')):'']):'')];
}};

