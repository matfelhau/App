/* ---------- Sidene: [tittel, undertittel, knapper, innhold] ---------- */
const V={
challenges:()=>utfordringer(),
uka:()=>ukeside(),
jakten:()=>jaktside(),
to:()=>toSide(),graf:()=>egenSide(),snart:()=>snartSide(),
oversikt:()=>forsiden(),
spill(){
  if(sideNavn)return spillside();if(spillFane()==='bib')return bibside();if(spillFane()==='ko')return koside();if(spillFane()==='bilder')return skjermside();
  const N=len(),e=pB(),sk=skift(),f=uten.size?'v:Spill':'c:Spill',g=group(e+N-1,e,f,'a'),tot=span(e+N-1,e,f),was=sk?span(e+N-1+sk,e+sk,f):0,today=iDag('c:Spill'),G=playing(),S=gameSess().filter(x=>!uten.has(x.n));
  const inn=(a,b)=>S.filter(x=>x.s>=+dayAt(a)&&(b<0||x.s<+dayAt(b))),I=gameSess().filter(x=>x.s>=+dayAt(e+N-1)&&(!e||x.s<+dayAt(e-1))),long=l=>l.reduce((m,x)=>!m||x.m>m.m?x:m,null),L=long(inn(e+N-1,e-1)),LP=sk?long(inn(e+N-1+sk,e+sk-1)):null;let bk=e,bm=0;for(let k=e+N-1;k>=e;k--){const m=mins(k,f);if(m>=bm){bm=m;bk=k}}
  const[st,best]=streak(),days=Math.min(N,Math.max(1,age()+1-e)),før=iFjor()?'the same days last year':'the period before';
  return['Games',G?`${G.n} is on screen now, for ${dur(nowMin())}.`:today>=1?`You have played ${dur(today)} today.`:'You haven’t played today.',spillFaner()+period()+nightBtn(),
  ukeRekka(f)+kpi([['clock','bl','Played',dur(tot),delta(tot,was),was?`${dur(was)} ${før}`:fl(g.size,'game')],['calendar','li','Daily average',dur(tot/days),delta(tot,was),bm>=1?`Most ${lav(near(bk))}, ${dur(bm)}`:'No games yet'],['timer','or','Longest session',L?dur(L.m):'–',L&&LP?delta(L.m,LP.m):'',L?`${esc(L.n)}, ${lav(nearT(L.s))}`:tot?'No session started then':'No sessions yet'],['flame','gr','Days in a row',st,st>1&&st===best?'<span class="d up">Record</span>':'',best?`Your record is ${fl(best,'day')}`:'Play today to start']])+
  two(chart(f,'Game time over time'),mestSpilt(I,tot)+nowBox())+
  `<div class="r lik"><section>${ukedager(f)}</section><section>${doegnet()}</section></div>`+toLiten()+mineGrafer()+toMaaneder(f)+merkdel()+spillene()];
},
'pc-tid'(){
  const N=len(),e=pB(),sk=skift(),tot=span(e+N-1,e),C=rank(group(e+N-1,e,'','c')),days=Math.min(N,Math.max(1,age()+1-e)),A=group(e+N-1,e,'','a');
  // Prosenten står ved tallet, og timene under. Fra null finnes ingen prosent.
  const card=(i,h,n,c,nr)=>{const f=c?'c:'+c:'',m=c?span(e+N-1,e,f):tot,was=sk?span(e+N-1+sk,e+sk,f):0,b=c?rank(group(e+N-1,e,f,'a'))[0]:null,d=Math.round(m)-Math.round(was);return[i,h,nr?toppHode(nr,c):n,dur(m),sk&&was<1&&m>=1?'<span class="d up">New</span>':delta(m,was),sk&&(was>=1||m>=1)?d?`${dur(Math.abs(d))} ${d>0?'more':'less'} than ${førT(1)}`:`The same as ${førT(1)}`:c?b?`Mostly ${esc(vis(b[0]))}`:'Nothing yet':`${dur(tot/days)} a day on average`]};
  return['PC time',`You have used the PC for ${dur(iDag(''))} today.`,period(),
  kpi([card('monitor','bl','On the PC',''),...topptyper().map((c,i)=>card(TIKON[c]||'layers',hueC(c),'',c,i+1))])+
  two(chart('','PC time over time'),A.size&&tot>0?ringen(C,tot):hdr('Where the time goes',plab())+empty('Types show up once the app has tracked for a while.'))+merAv()+progDel()];
},
okter:()=>oktside(),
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
  const T=store.links.some(l=>!erSide(l)&&snIdag(l.n)>=1);return['Shortcuts',T?'Under each name is the time you used it today.':'Open one program, or a whole group with one click.',grVelger()+'<button class="bt bk" data-do="newlink">New shortcut</button>',(store.links.length?grupper():'')+F||`<section>${tomSide('zap','No shortcuts yet','For example, make a group called “Game night” with Steam, Discord and Spotify, and open everything at once.','<button class="bt bk" data-do="newlink">New shortcut</button>')}</section>`];
},
innstillinger(){
  const sw=(id,on)=>`<input type="checkbox" class="sw" role="switch" id="${id}" ${on?'checked':''}>`,row=(n,d,r,id='')=>`<div class="row"><div><label ${id?`for="${id}"`:''}>${n}</label>${d?`<p class="m">${d}</p>`:''}</div><div class="ctl">${r}</div></div>`,btn=(t,k,c='')=>`<button class="bt ${c}" data-do="${k}">${t}</button>`;
  const P=(h,d,R)=>`<section class="set"><div><h2>${h}</h2><p class="m">${d}</p></div><div class="bx">${R.join('')}</div></section>`;
  return['Settings','Everything is stored only on this PC.','',
  P('General','How the app behaves',[own?row('Start with Windows','The app starts quietly next to the clock',sw('login',auto),'login'):'',row('Track my time',own?'Keeps going when you close the window':'Leave the app open or minimised',sw('measure',!!child),'measure'),gjemRad(row,sw),tastRad(row,sw),row('Appearance','',temaValg(store.theme||'system'))])+
  P('Tracking','What counts, and how',[row('Count me as away after','Doesn’t apply to games and video',sel('away',store.away||5,[[2,'2 minutes'],[5,'5 minutes'],[10,'10 minutes'],[20,'20 minutes']],'Away after'),'away'),row('Games and programs','Choose what counts as a game, and what to hide',btn('Change','types')),row('Notifications','What you get told, in MAYA and from Windows',btn('Choose','vvalg')),row('How time is tracked','What the app sees, and what it doesn’t',btn('Read','how'))])+bibValg(P,row,sw,btn)+
  P('Data','Your numbers are yours',own?[row('Save a copy','Everything tracked, in one file in Downloads. The file also shows where programs are located on your PC',btn('Save','export')),diskRad(row,sw),row('Go back to a copy','MAYA keeps one for each of the last seven days',(kanAngre()?btn('Undo','angrekopi'):'')+btn('Choose','hentkopi')),row('Data folder','',btn('Open','dir')),row('Delete everything tracked','Can’t be undone. Your shortcuts stay',btn('Delete','wipe','red'))]:[row('Save and delete','Available in the app on your PC','')])+
  (own?P('About the app','Checks for a new version every 5 minutes',[row(`Version ${esc(own.version)}`,newV?`${esc(newV)} is ready`:'',btn('What’s new','news')+(newV?btn('Update now','update','bk'):btn('Check now','check'))),autoRad(row,sw),LOGG.length?row('Error log',`${fl(LOGG.length,'error')} saved, in case you want to send ${LOGG.length===1?'it':'them'}`,btn('Show','logg')):'']):'')];
}};

