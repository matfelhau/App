/* Tilbake og fram går dit du var: samme sted på siden, samme fane, filter og søk, og like mange rader åpne. Gjelder alle sidene. Settes inn foran start.js av build.py. */
// En side du åpner fra menyen, søket eller en lenke, begynner øverst. Veien opp (ordet foran navnet, i vei.js) går dit du var når du kom derfra.
// Det som skal huskes for hver side: [les, sett]. Fanene som har sin egen plass i historikken (huskFane), og valg som er lagret, skal ikke stå her. Ny side eller nytt søk: legg navnet inn begge steder.
const TGVAR={
  spill:[()=>[bvalg,bsok,btopp,bfV,bfFra,alleBib,bibAnt,bpan,baAar,koVis,kalSteg,kalDag,stedAapen,haAar,haV,haRek,haAlle,slippAlle,alleGratis,alleSpill,merke,iGraf,tallV,peri,per,grain,zoom],v=>{[bvalg,bsok,btopp,bfV,bfFra,alleBib,bibAnt,bpan,baAar,koVis,kalSteg,kalDag,stedAapen,haAar,haV,haRek,haAlle,slippAlle,alleGratis,alleSpill,merke,iGraf,tallV,peri,per,grain,zoom]=v}],
  spillside:[()=>[sgFane,sgAlleOkter,sgListe,sgVindu,sgHist,sgRekke,sgTid,sgMnd,sgKart,sgTrykt,sgAarV,sgRingM,sgAndV,sgKartV,sgMndV,sgUtvalg,sgSeireAlle,sgDato,sgDatoK,prVis,prSok,prAlle,ptValgt,ptAlle,mcVerden],v=>{[sgFane,sgAlleOkter,sgListe,sgVindu,sgHist,sgRekke,sgTid,sgMnd,sgKart,sgTrykt,sgAarV,sgRingM,sgAndV,sgKartV,sgMndV,sgUtvalg,sgSeireAlle,sgDato,sgDatoK,prVis,prSok,prAlle,ptValgt,ptAlle,mcVerden]=v}],
  hylle:[()=>[hsAar],v=>{[hsAar]=v}],
  wishlist:[()=>[olnAlle],v=>{[olnAlle]=v}],
  okter:[()=>[valgteS,delV,mnd,mside,apen,oaV,ukeOp,ukeKun,ukedagV,shown,oktMrk,opnId,oaSort,oaSam,oaAnt,langN,langVis,dagN,ukeVis,vaE,lnSpill,lnValgt,lnAlle,sifO],v=>{[valgteS,delV,mnd,mside,apen,oaV,ukeOp,ukeKun,ukedagV,shown,oktMrk,opnId,oaSort,oaSam,oaAnt,langN,langVis,dagN,ukeVis,vaE,lnSpill,lnValgt,lnAlle,sifO]=v}],
  okt:[()=>[eoMot,eoRad,eoDagen],v=>{[eoMot,eoRad,eoDagen]=v}],
  uka:[()=>[uke,ukdag],v=>{[uke,ukdag]=v}],
  oversikt:[()=>[heVis,dagV,dagForm,dagMot,dagTil,filt,zbV],v=>{[heVis,dagV,dagForm,dagMot,dagTil,filt,zbV]=v}],
  samlekort:[()=>[serie,valgt,krVis,kvFane,motN,alleKort,kkAlle],v=>{[serie,valgt,krVis,kvFane,motN,alleKort,kkAlle]=v}],
  jakten:[()=>[kfVis,kfAar,kfMerk,kfRamme,jApen],v=>{[kfVis,kfAar,kfMerk,kfRamme,jApen]=v}],
  milepaeler:[()=>[mmAlle],v=>{[mmAlle]=v}],
  veien:[()=>[veiDag],v=>{[veiDag]=v}],
  albumet:[()=>[alNr,alSnudd,alVis],v=>{[alNr,alSnudd,alVis]=v}],
  ferdig:[()=>[fsMnd],v=>{[fsMnd]=v}],
  snart:[()=>[slippAlle,alleGratis,gratisApen],v=>{[slippAlle,alleGratis,gratisApen]=v}],
  stats:[()=>[alsApen,alsBak,alsVist,alsFq,alsFo,alsRulle,uten,alleSpill,merke],v=>{[alsApen,alsBak,alsVist,alsFq,alsFo,alsRulle,uten,alleSpill,merke]=v}],
  prest:[()=>[pqAar,pqM,pqSp,pqMotV,pqMotAar,pqAlleB,pqFylt,pviMer,pqLin],v=>{[pqAar,pqM,pqSp,pqMotV,pqMotAar,pqAlleB,pqFylt,pviMer,pqLin]=v}],
  to:[()=>[cmUke,cmDager,cmLed,cmDiff,cmG,cmM,cmAltOm],v=>{[cmUke,cmDager,cmLed,cmDiff,cmG,cmM,cmAltOm]=v}],
  graf:[()=>[eg,gfPer,gfValgt,gfT,gfMer],v=>{[eg,gfPer,gfValgt,gfT,gfMer]=v}],
  utenom:[()=>[utPer,utNavn,utAlle],v=>{[utPer,utNavn,utAlle]=v}],
  'pc-tid':[()=>[pcSort,pcDag,pcBare,pcMot,pcUt,pq,typeInne,pdR,pdU,pdAlleProg,pkU,pkF,pkNatt,pkS,pvType,lopPer,lopHva,lopType,toppApen],v=>{[pcSort,pcDag,pcBare,pcMot,pcUt,pq,typeInne,pdR,pdU,pdAlleProg,pkU,pkF,pkNatt,pkS,pvType,lopPer,lopHva,lopType,toppApen]=v}],
  musikk:[()=>[msPer,msBak,msAntall,msDag,hiDag,hiQ,hiAlt,hiSok,abPan,abQ,abSj,abVis,arPer,arBak,arFane,saFane,msQ,msSj,msSort],v=>{[msPer,msBak,msAntall,msDag,hiDag,hiQ,hiAlt,hiSok,abPan,abQ,abSj,abVis,arPer,arBak,arFane,saFane,msQ,msSj,msSort]=v}],
  ai:[()=>[aiFlere,aiSok,aiGraf,pjsFane,pjsW,pjsMer],v=>{[aiFlere,aiSok,aiGraf,pjsFane,pjsW,pjsMer]=v}],
  events:[()=>[evlRull,evlValgt,evlAlt],v=>{[evlRull,evlValgt,evlAlt]=v}],
  clips:[()=>[oqSpill,oqSok,oqMer,sbBunke,sbBare,sbSok,sifK],v=>{[oqSpill,oqSok,oqMer,sbBunke,sbBare,sbSok,sifK]=v}],
  spending:[()=>[pzAar,pzAuto,pzValgt,pzAlle,pzHvorAlle,pzKomAlle,pzMV,pzSpV],v=>{[pzAar,pzAuto,pzValgt,pzAlle,pzHvorAlle,pzKomAlle,pzMV,pzSpV]=v}],
  challenges:[()=>[mvis,aksje,gmsQ,ldrApen,inValgt,lgDag,lgAarValg],v=>{[mvis,aksje,gmsQ,ldrApen,inValgt,lgDag,lgAarValg]=v}],
  ytelse:[()=>[ytDag,ytAlle,ytUke,ytApent],v=>{[ytDag,ytAlle,ytUke,ytApent]=v}],
  versjoner:[()=>[vlVis,vlSok,vlAlle],v=>{[vlVis,vlSok,vlAlle]=v}],
  lest:[()=>[lsApen,lsMer],v=>{[lsApen,lsMer]=v}],
  innstillinger:[()=>[valgtDel(),idSok,idFra],v=>{velgDel(v[0]);[,idSok,idFra]=v}]
};
// tgSteder er {plassen i historikken: stedet}. Et sted er {h adressen, f fanen, o siden over, p siden, v valgene, r hvor langt nede}. tgNaa er stedet du er på, slik det var før det siste trykket.
// tgHent er stedet det skal hentes fra, tgMaal hvor langt ned det skal rulles, og tgOpp veien opp som nettopp ble trykket på.
const tgSteder=new Map,tgPlass=()=>globalThis.navigation?.currentEntry?.key||'',tgNk=()=>page==='spill'&&sideNavn?'spillside':page,tgKopi=v=>v instanceof Map?new Map(v):v instanceof Set?new Set(v):Array.isArray(v)?[...v]:v;
let tgVist='',tgNaa=null,tgHent=null,tgMaal=null,tgOpp=null,tgMeny=false,tgVent=0,tgTegnet=true;
const tgLes=()=>(TGVAR[tgNk()]?.[0]()||[]).map(tgKopi);
function tgOver(){if(page==='ai')return aiHer()||beT()||tvOver()?'ai':'';if(page==='musikk')return muDyp()?'musikk':'';const v=tvOver();return v?String(v[2]||v[1]).split('/')[0]:''}
// Etter hver tegning, og rett før alt du gjør: da er valgene slik de sto da du gikk.
const tgEtter=()=>{tgTegnet=true;tgVist=location.hash;tgNaa={h:location.hash,f:faneNk(),o:tgOver(),p:tgNk(),v:tgLes(),r:tgNaa?.r||0}},tgFrisk=()=>{if(tgNaa?.h===location.hash&&tgNaa.p===tgNk())tgNaa={...tgNaa,v:tgLes(),r:faRuller().scrollTop}};
globalThis.navigation?.addEventListener('currententrychange',e=>{
  const fra=e.from?.key;if(!fra||fra===tgPlass())return;
  if(tgNaa){if(!glTegner)tgNaa.r=faRuller().scrollTop;tgSteder.delete(fra);tgSteder.set(fra,tgNaa);if(tgSteder.size>200)tgSteder.delete(tgSteder.keys().next().value);tgNaa=null}
  tgHent=e.navigationType==='traverse'?tgSteder.get(tgPlass())||null:null;
  if(glTegner&&tgMeny)glNed=true; // en underside i menyen er en ny side, selv om adressen er den samme
});
/* ---------- Å rulle dit ---------- */
// Stedet holdes i noen sekunder, til du gjør noe selv. Det som blir hentet og tegnet etterpå, flytter det da ikke, og ble siden for kort først, rulles den i samme bilde som den blir lang nok.
const tgSlipp=()=>{tgMaal=null;clearTimeout(tgVent)},tgRull=r=>{tgMaal=r;clearTimeout(tgVent);tgVent=setTimeout(tgSlipp,5e3)};
function tgNed(){if(tgMaal===null)return;const e=faRuller();if(Math.abs(e.scrollTop-tgMaal)>1)e.scrollTo({top:tgMaal,behavior:'instant'});if(!tgMaal)tgSlipp()}
new ResizeObserver(tgNed).observe(document.getElementById('view'));
for(const t of['wheel','pointerdown','touchmove','keydown'])addEventListener(t,tgSlipp,{capture:true,passive:true});
/* ---------- Å hente stedet ---------- */
function tgSett(s){tgHent=tgOpp=null;faRull=null;if(s.p===tgNk())TGVAR[s.p]?.[1](s.v.map(tgKopi));tgTegnet=false;tgRull(s.r)}
// Veien opp: det siste stedet med samme adresse og fane, når alt du har vært innom siden, lå under den samme siden.
function tgFinn(){
  const o=tgOpp,E=globalThis.navigation?.entries()||[];tgOpp=null;if(!o?.o)return null;
  for(let i=o.i;i>=0;i--){const s=tgSteder.get(E[i]?.key);if(!s)return null;if(s.h===location.hash&&s.f===faneNk())return s;if(s.o!==o.o)return null}return null;
}
// Kalles av route når adressen er byttet, etter at sidene har nullstilt seg.
function tgRute(){const s=tgHent?.h===location.hash?tgHent:tgFinn();tgHent=tgOpp=null;if(s)return tgSett(s);if(faRull!==null&&loaded){const r=faRull;faRull=null;return tgRull(r)}tgSlipp()}
// Er adressen den samme, som mellom Library og Up next, kommer det ingen hashchange. Valgene settes før fanen byttes (ramme.js), og er ikke siden tegnet da, tegnes den her.
addEventListener('popstate',()=>{if(tgHent&&tgHent.h===location.hash&&tgVist===location.hash)tgSett(tgHent)},true);
addEventListener('popstate',()=>{if(!tgTegnet)draw()});
for(const t of['click','keydown','mousedown','drop'])document.addEventListener(t,e=>{tgFrisk();if(t!=='click'&&t!=='keydown')return;tgMeny=!!e.target.closest?.('#nav,#side,#top,#mpop,#sf');
  if(t==='click')tgOpp=!e.ctrlKey&&!e.metaKey&&e.target.closest?.('.tvei button,.muvei :is(a,button)')?{i:navigation.currentEntry?.index??-1,o:tgNaa?.o,k:tgPlass(),h:location.hash}:null},true);
addEventListener('input',tgFrisk);
addEventListener('click',()=>{if(!tgOpp||location.hash!==tgOpp.h)return;const ny=tgPlass()!==tgOpp.k,s=ny&&tgFinn();tgOpp=null;if(s){tgSett(s);draw()}});
