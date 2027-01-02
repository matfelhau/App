/* Gårsdagen i News. Settes inn foran start.js av build.py. */
// igarSett er dagen du lukket gårsdagen. Neste dag kommer den igjen.
let igarSett='';try{igarSett=localStorage.getItem('altmulig-igar')||''}catch{}
// Det som lukkes, blir borte for dagen eller for godt, så det kan alltid angres. gjor setter tilbake det som ble lukket.
const feltLukket=gjor=>{undone=gjor;say('Closed.',true)};
// Fra kl. 05, til den lukkes eller dagen har fått 30 minutter.
const visIgar=()=>new Date().getHours()>=5&&igarSett!==key(Date.now())&&mins(0)<30&&mins(1)>=1;
function igarMest(){const SK=skjulteNavn(),L=rank(group(1,1,'c:Spill','a')).filter(x=>x[1]>=1&&!SK.has(likt(x[0])));if(L.length)return[L[0][0],'played'];const P=rank(group(1,1,'','a')).filter(x=>x[1]>=1&&catOf(x[0])!=='Spill');return P.length?[P[0][0],'used']:null}
function nyhIgar(){
  const M=visIgar()&&igarMest();if(!M)return[];const[n,hva]=M;
  return[{i:ico(n),T:`Yesterday, ${fmt(dayAt(1),{weekday:'long',day:'numeric',month:'long'})}`,s:`Most ${hva} ${vis(n)}. ${[['on the PC',mins(1)],['of games',mins(1,'c:Spill')],['of AI',mins(1,'c:AI')]].filter(x=>x[1]>=1).map(([t,m])=>`${dur(m)} ${t}`).join(', ')}`,gjor:['igarse',key(dayAt(1))],lukk:['igarlukk','']}];
}
// Er Your day slått av i Edit, åpnes dagen i Sessions.
const DFDO={igarse:k=>oppsett().av.includes('dag')?DAGENDO.oktdag(k):DNDO.rekdag(k),igarlukk:()=>{const sett=v=>{igarSett=v;try{localStorage.setItem('altmulig-igar',v)}catch{}},før=igarSett;sett(key(Date.now()));draw();feltLukket(()=>sett(før))}};
