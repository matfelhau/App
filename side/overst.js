/* Øverste felt på Overview: spillet som er åpent, det økta ga, uka som var, eller fire spill med store bilder. Settes inn foran start.js av build.py. */
// uketSett er mandagen i den siste uka du har sett eller lukket.
let uketSett='';try{uketSett=localStorage.getItem('altmulig-uke')||''}catch{}
const ukeSett=u=>{if(u<=uketSett)return;uketSett=u;try{localStorage.setItem('altmulig-uke',u)}catch{}};
// Forrige uke, bare på mandag, og bare til den er sett. På mandag er uka dagene 7 til 1 dager siden.
function mandagFelt(velg=''){
  const u=pluss(mandag(Date.now()),-7);if(new Date().getDay()!==1||uketSett>=u||forsteUke()>u||!forsteUke())return'';
  const SK=skjulteNavn(),L=rank(group(7,1,'c:Spill','a')).filter(x=>x[1]>=1&&!SK.has(likt(x[0]))),tot=span(7,1,'c:Spill');if(tot<1)return'';
  const was=span(14,8,'c:Spill'),d=Math.round(tot)-Math.round(was),før=forsteUke()<u&&was>=1,D=[7,6,5,4,3,2,1].map(k=>[k,mins(k,'c:Spill')]),B=D.reduce((a,b)=>b[1]>a[1]?b:a),S=gameSess().filter(x=>x.s>=+dayAt(7)&&x.s<+dayAt(0)),a=dayAt(7),b=dayAt(1);
  const R=[['Played',dur(tot),før?d?`${dur(Math.abs(d))} ${d>0?'more':'less'} than the week before`:'Same as the week before':`On ${fl(D.filter(x=>x[1]>=1).length,'day')}`],['Best day',fmt(dayAt(B[0]),{weekday:'long'}),dur(B[1])],...(L.length?[['Most played',esc(vis(L[0][0])),dur(L[0][1])]]:[]),['Sessions',nf(S.length),S.length?`${dur(add(S.map(x=>x.m))/S.length)} each`:'Only short stops']];
  return`<section class="okt"><div class="okk"><div class="t"><div><h2>${velg?'':'Your week, '}${a.getMonth()===b.getMonth()?a.getDate():fmt(a,{day:'numeric',month:'long'})} to ${fmt(b,{day:'numeric',month:'long'})}</h2></div><div class="ctl"><button class="bt bk" data-do="mandagse">See the week</button>${velg}<button class="bt ikon" data-do="mandaglukk" aria-label="Close" title="Close">${ic('x')}</button></div></div><div class="okr uten" style="--n:${R.length}">${R.map(([t,v,s])=>`<div class="okb"><span class="m">${t}</span><b class="el" title="${v}">${v}</b><p class="m">${s}</p></div>`).join('')}</div></div></section>`;
}
// Ingenting spilles: de samme fire spillene som i Your games, med store bilder. Da vises ikke Your games lenger nede.
const storRad=()=>{const R=dineSpill(true);return R?`<section class="hs">${R}</section>`:''};
// Er et spill åpent, står det øverst, også når du har vært lenge i MAYA.
const opptattFelt=()=>hodeSpill()?.G?'':tidslinje()||rundFelt()||okta()||mandagFelt()&&dagStart()||aarFelt()||dagStart();
/* ---------- Rutene etter en økt. Pila i hver rute bytter hva som står der. ---------- */
// store.oktrute er det du har valgt for de tre rutene. Har valget ikke noe å vise, står det vanlige der.
const oktValgte=()=>Array.from({length:3},(_,i)=>{const v=Array.isArray(store.oktrute)?store.oktrute[i]:null;return typeof v==='string'&&v?v:null});
function oktTre(x){
  const A=oktRuter(x),V=oktValgte().map(v=>A.find(r=>r[0]===v)||null),brukt=new Set(V.filter(Boolean).map(r=>r[0])),R=A.filter(r=>!brukt.has(r[0]));
  return{A,R:V.map(v=>v||R.shift()).filter(Boolean)};
}
const oktRute=(r,i,flere)=>{const[id,ik,f,t,v,s]=r;return`<div class="okb" data-rute="${id}"><i class="${f}">${ic(ik)}</i>${flere?`<button class="bt ikon liten okp" data-do="oktbytt" data-id="${i}" aria-haspopup="menu" aria-label="Show something else than ${t}">${ic('chevron-down')}</button>`:''}<span class="m">${t}</span><b>${v}</b><p class="m">${s}</p></div>`};
const OVDO={mandagse:()=>{const u=pluss(mandag(Date.now()),-7);ukeSett(u);UDO.uke(u)},mandaglukk:()=>{if(visIgar())return DFDO.igarlukk();const u=uketSett;ukeSett(pluss(mandag(Date.now()),-7));draw();feltLukket(()=>{uketSett=u;try{localStorage.setItem('altmulig-uke',u)}catch{}})},
  oktbytt:i=>{const x=visteOkt();if(!x)return;const{A,R}=oktTre(x),b=document.querySelector(`[data-do=oktbytt][data-id="${i}"]`),r=b?.getBoundingClientRect(),inne=new Set(R.map(y=>y[0]));if(!r)return;
    meny(A.filter(y=>!inne.has(y[0])).map(y=>[y[1],y[3],()=>{store.oktrute=R.map((z,j)=>j===+i?y[0]:z[0]);save();draw();document.querySelector(`[data-do=oktbytt][data-id="${i}"]`)?.focus({preventScroll:true})}]),r.right-190,r.bottom+4)}};
