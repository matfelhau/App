/* Overview slik Mathias valgte den: det vanlige for ukedagen, sju dager som prikker, det du brukte mest hver time, og hvor du er nå. */
// Snittet av samme ukedag de siste åtte ukene. Med færre enn fire slike dager vises gårsdagen.
const vanlig=(k,ig)=>{const L=[1,2,3,4,5,6,7,8].map(u=>u*7).filter(d=>d<=age()).map(d=>mins(d,k));return L.length>=4?`Usually ${dur(add(L)/L.length)}`:age()<1?'First day of tracking':`${dur(ig)} yesterday`};
const sjuDager=()=>`<span class="prk" role="img" aria-label="Last 7 days, games on ${[6,5,4,3,2,1,0].filter(b=>mins(b,'c:Spill')>=1).length} of them">${[6,5,4,3,2,1,0].map(b=>`<i class="${mins(b,'c:Spill')>=1?'ja':b?'':'na'}">${WD[(dayAt(b).getDay()+6)%7][0]}</i>`).join('')}</span>`;
// Programmet du brukte mest i hver time i dag, eller null. Skjulte programmer er ikke med.
const mestHver=()=>{const T=Object.entries(store.days[key(dayAt(0))]?.t||{}).filter(([n])=>catOf(n)!==HIDE);return Array.from({length:24},(_,i)=>{let b=null,m=1;for(const[n,o]of T)if((o[i]||0)>=m){m=o[i];b=n}return b})};
// B er timene i grafen, f den første av dem, M det du brukte mest hver time, og h timen nå.
function dagLag(B,f,M,h){
  const n=B.length-1,top=Math.max(20,...B.map(b=>b.m)),st=[10,20,30,60].find(s=>top/s<=3.4)||60,Y=Math.ceil(top/st)*st,x=i=>i/n*100,j=h-f,m=B[j]?.m||0,y=100-m/Y*100;
  return`<div class="tmr" style="--k:${n}">${B.map((_,i)=>M[f+i]?`<div class="tme" style="left:${x(i)}%">${ico(M[f+i])}</div>`:'').join('')}</div>`+(m>=1?`<i class="naa" style="left:${x(j)}%;top:${y}%"></i><span class="naat ${j<1?'v':j>n-1?'h':''}" style="left:${x(j)}%;top:${y}%">${dur(m)} this hour</span>`:'');
}
