/* PC-en nå som levende kurver for de siste ti minuttene. Bare i minnet, lagres ikke. Settes inn foran app.js av build.py. */
const PCL=[]; // [tid, prosessor, skjermkort eller null, minne], eldst først
function pcLogg(f,t=Date.now()){if(PCL.length&&t<PCL.at(-1)[0])PCL.length=0;PCL.push([t,f.c,f.g,f.r]);while(PCL[0][0]<=t-6e5)PCL.shift()} // Målingen fra akkurat ti minutter siden hører ikke med, ellers får kurven to punkter lengst til venstre
// Snittet av hvert halve minutt, så korte hopp ikke gir en hakkete strek. Plassen bortover følger klokka.
function pcKurve(i){const slutt=PCL.at(-1)?.[0],K=new Map;for(const x of PCL){if(x[i]===null)continue;const k=Math.floor((slutt-x[0])/3e4),b=K.get(k)||[0,0];b[0]+=x[i];b[1]++;K.set(k,b)}return[...K].sort((a,b)=>b[0]-a[0]).map(([k,[s,n]])=>[100-Math.min(k,19)/19*100,s/n])}
const pcLinje=(navn,verdi,i,p)=>{const P=pcKurve(i);return P.length<3?line(navn,verdi,p):`<div class="lv" data-pcl="${i}"><div><b>${navn}</b><b>${verdi}</b><span class="m">Peak ${Math.round(Math.max(...P.map(x=>x[1])))}%</span></div>${spark(P,'var(--acc)',100)}</div>`};
const pcTid=()=>{const m=PCL.length?Math.round((PCL.at(-1)[0]-PCL[0][0])/6e4):0;return pcKurve(1).length<3||m<1?'':`Last ${fl(m,'minute')}`};
