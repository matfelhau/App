/* ---------- Sidene: [tittel, undertittel, knapper, innhold] ---------- */
const V={
challenges:()=>fane==='boss'?['Arcade','','',utfFaner()+bossSide()]:fane==='krig'?['Arcade','','',utfFaner()+krigSide()]:utfordringer(),
uka:()=>ukeside(),utenom:()=>utside(),versjoner:()=>versjonside(),lest:()=>lestside(),
jakten:()=>rammeside(),milepaeler:()=>mileside(),veien:()=>veiside(),progkort:()=>kortprogside(),artkort:()=>kortartside(),albumet:()=>kortAlbum(),ferdig:()=>fullfortSide(),okt:()=>enOktSide(),kveld:()=>kveldSide(),
prest:()=>pqHele(),klippvis:()=>klippvisside(),to:()=>toSide(),stats:()=>alsSide(),graf:()=>egenSide(),hylle:()=>hylleside(),snart:()=>snartSide(),
oversikt:()=>forsiden(),next:()=>nxtSide(),
spill(){
  if(sideNavn)return spillside();if(spillFane()==='bib')return bibside();if(spillFane()==='ko')return koside();
  if(haAar&&haAarene().includes(haAar)){const G=playing();return['Games',G?`${G.n} is on screen now, for ${dur(nowMin())}.`:`Everything you played in ${haAar}${haAar===iAar()?' so far':''}.`,period()+aarKnapp(haAar)+spillFaner(),haaret()]}
  const N=len(),e=pB(),sk=skift(),f=uten.size?'v:Spill':'c:Spill',g=group(e+N-1,e,f,'a'),tot=span(e+N-1,e,f),was=sk?span(e+N-1+sk,e+sk,f):0,today=iDag('c:Spill'),G=playing(),S=gameSess().filter(x=>!uten.has(x.n));
  const mellom=(L,a,b)=>{const f=+dayAt(a),t=b<0?Infinity:+dayAt(b);return L.filter(x=>x.s>=f&&x.s<t)},inn=(a,b)=>mellom(S,a,b),I=mellom(gameSess(),e+N-1,e-1),L=velgOkt(inn(e+N-1,e-1)),LP=sk?velgOkt(inn(e+N-1+sk,e+sk-1)):null;let bk=e,bm=0;for(let k=e+N-1;k>=e;k--){const m=mins(k,f);if(m>=bm){bm=m;bk=k}}
  const[st,best]=streak(),days=Math.min(N,Math.max(1,age()+1-e)),før=førT(1),/* Dagen som går, er ikke ferdig og er ikke med i snittet, som på Stats. Ser du bare på i dag, er den alt som er. */utenNå=e===0&&days>1,snT=utenNå?tot-mins(0,f):tot,snW=utenNå&&sk?was-mins(sk,f):was;
  return['Games',G?`${G.n} is on screen now, for ${dur(nowMin())}.`:today>=1?`You have played ${dur(today)} today.`:'You haven’t played today.',period()+pqKnapp()+aarKnapp()+spillFaner(),
  kpi([['clock','bl','Played',dur(tot),tot>=1?hvfKnapp(delta(tot,was),'t'):'',was?`${dur(was)} ${før}`:fl(g.size,'game'),(tallV?tallKnapp('','hours'):'')+hvfBoks('t',f,tot,was)],['calendar','li','Daily average',dur(snT/(days-utenNå)),snT>=1?delta(snT,snW):'',bm>=1?`Most ${lav(near(bk))}, ${dur(bm)}`:'No games yet',tallKnapp('snitt','the daily average')],['timer','or',`${TLEN[tallL][0]} session${tallPil()}`,L?dur(L.m):'–',L&&LP?delta(L.m,LP.m):'',L?`${esc(vis(L.n))}, ${lav(nearT(L.s))}`:tot?'No session started then':'No sessions yet',tallKnapp('lengst','the '+TLEN[tallL][1])],['flame','gr','Days in a row',st,st>1&&st===best?'<span class="d up">Record</span>':'',best?haAarene().length?`<button class="lnk" data-do="harekorder">Your record is ${fl(best,'day')}</button>`:`Your record is ${fl(best,'day')}`:'Play today to start',tallKnapp('rekka','days in a row')]])+
  (M=>two(tallGraf(f,'Game time over time',M),M))(mestSpilt(I,tot))+
  sptDel()+(trPaa&&gameSess().length?timeruter():age()<7?`<section>${doegnet()}</section>`:`<div class="r lik"><section>${ukedager(f)}</section><section>${doegnet()}</section></div>`)+dagen1()+mineGrafer()+merkdel()];
},
'pc-tid'(){
  const pn=pcProg();if(pn)return progside(pn);if(pcFane==='pckal')return pckalside();if(pcFane==='pcdogn')return pcdognside();if(pcFane==='kapplop')return kapplopside();
  return pcUtvalg(()=>['PC time','',pcPeriode(),
  pcFaner()+pcSisteTo()+two(pcMot?pcMotGraf():chart('',pcBare?pcTypeN(pcBare)+' over time':'PC time over time'),ringen())+tgfListe(progDel)])
},
musikk:()=>musikkside(),
ai:()=>aiHoved(),
clips:()=>klippside(),ytelse:()=>ytside(),
torn:()=>tnSide(),spending:()=>pengeside(),wishlist:()=>onskeside(),events:()=>eventside(),gacha:()=>gachaside(),koder:()=>kodeside(),
okter:()=>oktside(),
samlekort(){
  oqLes();const y=valgtSerie(),n=krKort(y).length;return['Cards',n?`${fl(n,'card')} ${y==='alle'?'in all':'in '+y}.`:'Every game gets its own card.',serieValg()+aarKnapp(y==='alle'?undefined:y)+krLagreKnapp()+kortVelger('samlekort'),kortsiden(y)+kortFjor(y)+kortBunn(y)];
},
snarveier(){return['Shortcuts','',`<button class="bt" data-do="nysett">${ic('plus')}New set</button>`,snarSide()]},
innstillinger(){return innstSide()}};
