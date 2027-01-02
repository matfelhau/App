/* Sessions, visningen All: filteret over listen med ukedag, lengde, tid på døgnet og klipp, og hvor mange økter og timer det ble. Settes inn foran start.js av build.py. */
// Valgene står så lenge MAYA er åpen, også når du går inn på en økt og tilbake. Tiden på døgnet er delV, den samme som i menyen med spillene, så de to aldri sier hver sin ting.
const OFV={dag:'',lengde:'',klipp:''};
const OFDAG=[['uke','Weekdays'],['helg','Weekends'],...['Mondays','Tuesdays','Wednesdays','Thursdays','Fridays','Saturdays','Sundays'].map((t,i)=>[String(i),t])];
const OFLEN=[['30','Under 30 min',0,30],['90','30 to 90 min',30,90],['over','Over 90 min',90,Infinity],['lang','Over 3 h',180,Infinity]],OFKL=[['med','With clips'],['uten','Without clips']];
const OFMENY={dag:['Any day',()=>OFDAG],lengde:['Any length',()=>OFLEN],tid:['Any time',()=>[...DELER.slice(1),...(delV.includes('-')?[[delV,delNavn()]]:[])]],klipp:['Clips',()=>OFKL]};
const ofNaa=k=>k==='tid'?delV:OFV[k],ofPaa=()=>Object.keys(OFMENY).some(ofNaa);
// Øktene med et klipp. Regnes ut på nytt bare når klippene eller øktene er nye, for listen kan være flere tusen lang.
let ofKl={L:null,n:-1,S:new Set};
function ofMedKlipp(){
  const K=opnKlListe().filter(k=>k.type==='klipp').filter(oqSkjult()),A=gameSess();if(ofKl.fra===OQL&&ofKl.k===K.length&&ofKl.n===A.length&&ofKl.e===A.at(-1)?.e)return ofKl.S;
  const S=new Set,G=new Map;for(const k of K)for(const n of new Set([likt(navnEkte(k.n)),likt(clNavn(k.n))]))(G.get(n)||G.set(n,[]).get(n)).push(k);
  for(const x of A){const L=[...G.get(likt(navnEkte(x.n)))||[],...G.get(likt(clNavn(x.n)))||[]];if(L.some(k=>k.s<opnSlutt(x)&&k.s+k.l*1e3>x.s))S.add(oktId(x))}
  ofKl={fra:OQL,k:K.length,n:A.length,e:A.at(-1)?.e,S};return S;
}
// Uten et valg kommer den samme listen tilbake. Tiden på døgnet er alt tatt med i oktside().
function ofTreff(L){
  if(oktV!=='alle'||!OFV.dag&&!OFV.lengde&&!OFV.klipp)return L;
  const{dag,lengde,klipp}=OFV,l=OFLEN.find(x=>x[0]===lengde),K=klipp?ofMedKlipp():null,ned=l?.[0]==='30';
  return L.filter(x=>{
    if(dag){const d=(new Date(x.s).getDay()+6)%7;if(dag==='uke'?d>4:dag==='helg'?d<5:d!==+dag)return false}
    // Det som står på raden gjelder: 30 min er ikke under 30.
    if(l){const m=visMin(delMin(x));if(ned?m>=30:l[0]==='90'?m<30||m>90:m<=l[2])return false}
    return !K||K.has(oktId(x))===(klipp==='med')});
}
function ofLinje(L){
  if(own&&!demo)oqLes();const tom=!opnKlListe().length&&!OFV.klipp,kn=k=>{const v=ofNaa(k),t=v&&OFMENY[k][1]().find(x=>x[0]===v)?.[1],av=k==='klipp'&&tom;
    return`<button class="bt${v?' ofpa':''}" data-do="${v?'offjern':'ofvelg'}" data-id="${k}" ${v?`aria-label="Remove ${esc(t)}"`:`aria-haspopup="menu"${av?' aria-disabled="true" data-tip="No clips yet"':''}`}>${esc(t||OFMENY[k][0])}${ic(v?'x':'chevron-down')}</button>`},m=delSum(L);
  return`<div class="ofl" role="group" aria-label="Filter the sessions">${Object.keys(OFMENY).map(kn).join('')}<span class="ofn" role="status"><b>${fl(antOkter(L),'session')}</b><span class="m">${m>=60?nf(Math.floor(visMin(m)/60))+' h':dur(m)}</span></span></div>`;
}
const ofTom=()=>`<section>${tomSide('history','No sessions match','','<button class="bt" data-do="ofalle">Show all sessions</button>')}</section>`;
const ofSett=(k,v)=>{if(k==='tid'){delV=v}else OFV[k]=v;oaAnt=50;oaOp.clear();draw();document.querySelector(`.ofl [data-id="${k}"]`)?.focus({preventScroll:true})};
const OFLDO={offjern:k=>ofSett(k,''),ofalle:()=>{for(const k in OFV)OFV[k]='';ofSett('tid','')},
  ofvelg:k=>{const r=trykket.getBoundingClientRect();if(trykket.ariaDisabled==='true')return;meny(OFMENY[k][1]().map(([v,t])=>['',t,()=>ofSett(k,v)]),r.left,r.bottom+6)}};
