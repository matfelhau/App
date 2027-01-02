/* Dette ga økta: plassen den fikk denne måneden, ny ramme og ny rekord. Settes inn foran start.js av build.py. */
const plass=p=>p+(p%100>10&&p%100<14?'th':['th','st','nd','rd'][p%10]||'th');
// Plassen blant øktene i det samme spillet denne måneden. Like lange deler plass.
function oktPlass(x){const d=new Date(x.s),L=gameSess().filter(y=>y.n===x.n&&y.s>=+new Date(d.getFullYear(),d.getMonth(),1)&&y.s<=x.s),p=1+L.filter(y=>visMin(y.m)>visMin(x.m)).length;return L.length<2?'':p===1?'Longest this month':p<=3?`${plass(p)} longest this month`:`${plass(p)} longest of ${L.length} this month`}
// Det økta førte til: ny ramme på årets kort, eller den lengste økta i spillet når det finnes minst tre fra før.
function nyttIOkta(x){
  const n=x.n,år=key(x.s).slice(0,4),slutt=+from(+år+1+'-01-01'),iÅr=y=>delAv(y,0,slutt),k0=samling(år).find(y=>y.n===n),k=k0&&{...k0,m:k0.m-add(gameSess().filter(y=>y.n===n&&y.s>x.s&&key(y.s).startsWith(år)).map(iÅr))},før=k?rang(k.m-iÅr(x)):TOM,nå=k?rang(k.m):TOM,E=gameSess().filter(y=>y.n===n&&y.s<x.s),best=Math.max(0,...E.map(y=>y.m));
  return{k,før,nå,E,best,ramme:nå!==før&&nå!==TOM?nå:null,rekord:E.length>=3&&visMin(x.m)>visMin(best)};
}
