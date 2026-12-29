/* ---------- Sidene: [tittel, undertittel, knapper, innhold] ---------- */
const V={
challenges:()=>fane==='boss'?['Arcade','','',utfFaner()+bossSide()]:fane==='krig'?['Arcade','','',utfFaner()+krigSide()]:utfordringer(),
uka:()=>ukeside(),utenom:()=>utside(),versjoner:()=>versjonside(),
jakten:()=>rammeside(),milepaeler:()=>mileside(),veien:()=>veiside(),progkort:()=>kortprogside(),albumet:()=>kortAlbum(),ferdig:()=>fullfortSide(),okt:()=>enOktSide(),kveld:()=>kveldSide(),
prest:()=>pqHele(),klippvis:()=>klippvisside(),to:()=>toSide(),stats:()=>alsSide(),graf:()=>egenSide(),hylle:()=>hylleside(),snart:()=>snartSide(),
oversikt:()=>forsiden(),next:()=>nxtSide(),
spill(){
  if(sideNavn)return spillside();if(spillFane()==='bib')return bibside();if(spillFane()==='ko')return koside();if(spillFane()==='bilder')return skjermside();if(spillFane()==='klipp')return klippside();
  if(haAar&&haAarene().includes(haAar)){const G=playing();return['Games',G?`${G.n} is on screen now, for ${dur(nowMin())}.`:`Everything you played in ${haAar}${haAar===iAar()?' so far':''}.`,period()+aarKnapp(haAar)+spillFaner(),haaret()]}
  const N=len(),e=pB(),sk=skift(),f=uten.size?'v:Spill':'c:Spill',g=group(e+N-1,e,f,'a'),tot=span(e+N-1,e,f),was=sk?span(e+N-1+sk,e+sk,f):0,today=iDag('c:Spill'),G=playing(),S=gameSess().filter(x=>!uten.has(x.n));
  const inn=(a,b)=>S.filter(x=>x.s>=+dayAt(a)&&(b<0||x.s<+dayAt(b))),I=gameSess().filter(x=>x.s>=+dayAt(e+N-1)&&(!e||x.s<+dayAt(e-1))),L=velgOkt(inn(e+N-1,e-1)),LP=sk?velgOkt(inn(e+N-1+sk,e+sk-1)):null;let bk=e,bm=0;for(let k=e+N-1;k>=e;k--){const m=mins(k,f);if(m>=bm){bm=m;bk=k}}
  const[st,best]=streak(),days=Math.min(N,Math.max(1,age()+1-e)),før=førT(1);
  return['Games',G?`${G.n} is on screen now, for ${dur(nowMin())}.`:today>=1?`You have played ${dur(today)} today.`:'You haven’t played today.',period()+pqKnapp()+aarKnapp()+spillFaner(),
  kpi([['clock','bl','Played',dur(tot),delta(tot,was),was?`${dur(was)} ${før}`:fl(g.size,'game'),tallV?tallKnapp('','hours'):''],['calendar','li','Daily average',dur(tot/days),delta(tot,was),bm>=1?`Most ${lav(near(bk))}, ${dur(bm)}`:'No games yet',tallKnapp('snitt','the daily average')],['timer','or',`${TLEN[tallL][0]} session${tallPil()}`,L?dur(L.m):'–',L&&LP?delta(L.m,LP.m):'',L?`${esc(vis(L.n))}, ${lav(nearT(L.s))}`:tot?'No session started then':'No sessions yet',tallKnapp('lengst','the '+TLEN[tallL][1])],['flame','gr','Days in a row',st,st>1&&st===best?'<span class="d up">Record</span>':'',best?haAarene().length?`<button class="lnk" data-do="harekorder">Your record is ${fl(best,'day')}</button>`:`Your record is ${fl(best,'day')}`:'Play today to start',tallKnapp('rekka','days in a row')]])+
  two(tallGraf(f,'Game time over time',mestSpilt(I,tot)),mestSpilt(I,tot))+
  (trPaa&&gameSess().length?timeruter():age()<7?`<section>${doegnet()}</section>`:`<div class="r lik"><section>${ukedager(f)}</section><section>${doegnet()}</section></div>`)+dagen1()+mineGrafer()+merkdel()];
},
'pc-tid'(){
  const pn=pcProg();if(pn)return progside(pn);if(pcFane==='pckal')return pckalside();if(pcFane==='pcdogn')return pcdognside();if(pcFane==='kapplop')return kapplopside();
  return pcUtvalg(()=>{const N=len(),e=pB(),sk=skift(),tot=span(e+N-1,e),days=Math.min(N,Math.max(1,age()+1-e));
  // Prosenten står ved tallet, og timene under. Fra null finnes ingen prosent.
  const card=(i,h,n,c,nr)=>{const f=c?'c:'+c:'',m=c?span(e+N-1,e,f):tot,was=sk?span(e+N-1+sk,e+sk,f):0,b=c?rank(group(e+N-1,e,f,'a'))[0]:null,d=visDiff(m,was),ord=pcOrd(f),tekst=t=>ord?`<span class="el">${t}</span>${ord}`:t;if(c&&pcUt.has(c)&&!pcBare)return[i,h+' pcute',toppHode(nr,c),dur(m),'<span class="d">Left out</span>','<button class="pctb" data-do="pctilbake">Take back</button>'];return[i,h,nr?toppHode(nr,c):n,c?pcEnhet(m,tot):dur(m),sk&&was<1&&m>=1?'<span class="d up">New</span>':delta(m,was),tekst(sk&&(was>=1||m>=1)?ord?d?`${dur(Math.abs(d))} ${d>0?'more':'less'}`:'The same':`${was>=1?dur(was):'Nothing'} ${førT(1)}`:c?b?`Mostly ${esc(vis(b[0]))}`:'Nothing yet':`${dur(tot/days)} a day on average`)]};
  return['PC time','',pcPeriode(),
  pcFaner()+pcSisteTo()+kpi([card('monitor','bl',pcBare?`Only ${esc(pcTypeN(pcBare))}`:pcUt.size?'On the PC, some left out':'On the PC',''),...topptyper().map((c,i)=>card(TIKON[c]||'layers',hueC(c),'',c,i+1))])+
  two(pcMot?pcMotGraf():chart('',pcBare?pcTypeN(pcBare)+' over time':'PC time over time'),ringen())+merAv()+progDel()];})
},
musikk:()=>musikkside(),
ai:()=>aiHoved(),
ytelse:()=>ytside(),
torn:()=>tnSide(),spending:()=>pengeside(),gacha:()=>gachaside(),
okter:()=>oktside(),
samlekort(){
  const y=valgtSerie(),n=krKort(y).length;return['Cards',n?`${fl(n,'card')} ${y==='alle'?'in all':'in '+y}.`:'Every game gets its own card.',serieValg()+aarKnapp(y==='alle'?undefined:y)+krLagreKnapp()+kortVelger('samlekort'),serieNytt(y)+kortsiden(y)+kortBunn(y)];
},
snarveier(){
  const F=forslag();
  const T=store.links.some(l=>!erSide(l)&&snIdag(l.n)>=1);return['Shortcuts',T?'Under each name is the time you used it today.':'Open one program, or a whole group with one press.',grVelger()+'<button class="bt bk" data-do="newlink">New shortcut</button>',(store.links.length?grupper():'')+F||`<section>${tomSide('zap','No shortcuts yet','For example, make a group called “Game night” with Steam, Discord and Spotify, and open everything at once.','<button class="bt bk" data-do="newlink">New shortcut</button>')}</section>`];
},
innstillinger(){return innstSide()}};
