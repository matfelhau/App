/* Uka som var, til News på mandag, og det som står øverst på Overview: tidslinjen med AI, eller fire spill med store bilder. Settes inn foran start.js av build.py. */
// uketSett er mandagen i den siste uka du har sett eller lukket.
let uketSett='';try{uketSett=localStorage.getItem('altmulig-uke')||''}catch{}
const ukeSett=u=>{if(u<=uketSett)return;uketSett=u;try{localStorage.setItem('altmulig-uke',u)}catch{}};
// Forrige uke, bare på mandag, og bare til den er sett. På mandag er uka dagene 7 til 1 dager siden.
function nyhUke(){
  const u=pluss(mandag(Date.now()),-7),f=forsteUke(),tot=span(7,1,'c:Spill');if(new Date().getDay()!==1||uketSett>=u||!f||f>u||tot<1)return[];
  const was=span(14,8,'c:Spill'),d=Math.round(tot)-Math.round(was),a=dayAt(7),b=dayAt(1);
  return[{i:nxtIkon('calendar','bl'),T:`Your week, ${a.getMonth()===b.getMonth()?a.getDate():fmt(a,{day:'numeric',month:'long'})} to ${fmt(b,{day:'numeric',month:'long'})}`,s:`${dur(tot)} of games${f<u&&was>=1?d?`, ${dur(Math.abs(d))} ${d>0?'more':'less'} than the week before`:', the same as the week before':''}`,gjor:['mandagse',''],lukk:['mandaglukk','']}];
}
// Ingenting spilles: de samme fire spillene som i Your games, med store bilder. Da vises ikke Your games lenger nede.
const storRad=()=>{const R=dineSpill(true);return R?`<section class="hs">${R}</section>`:''};
// Er et spill åpent, står det øverst, også når du har vært lenge i MAYA.
const opptattFelt=()=>hodeSpill()?.G?'':tidslinje();
const OVDO={mandagse:()=>{const u=pluss(mandag(Date.now()),-7);ukeSett(u);UDO.uke(u)},mandaglukk:()=>{const u=uketSett;ukeSett(pluss(mandag(Date.now()),-7));draw();feltLukket(()=>{uketSett=u;try{localStorage.setItem('altmulig-uke',u)}catch{}})}};
