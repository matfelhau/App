/* Cards: Road. Alle kortene på samme vei fra bronse til obsidian, og hvor de er om en stund i samme fart som nå. Settes inn foran start.js av build.py. */
// Timene er de samme som i kvLop, og farten er de siste 28 dagene. veiDag er hvor mange dager fram du har dratt.
const VEIMAKS=365,VEIMIN=7,VEIFART=28,VEISMAA=5;let veiDag=0,veiAf=0;
// Veien er rader med en halvsirkel mellom. En stasjon er [rad, hvor langt ut i raden]. Den siste er enden, 2000 timer.
const VEIMAL={bred:{W:1000,L:115,R:885,r:80,y0:106,rader:4,kort:68,gap:70,st:[[0,.22],[0,.7],[1,.1],[2,.08],[3,.08],[3,.45],[3,.82],[3,1]]},smal:{W:400,L:104,R:296,r:70,y0:92,rader:5,kort:54,gap:62,st:[[0,.55],[1,.12],[1,.88],[2,.5],[3,.12],[3,.88],[4,.5],[4,1]]}};
// Navnene har fast størrelse, så på et smalt vindu trenger radene mer luft for at kortene på neste rad ikke skal dekke timene.
const veiMal=b=>{if(b<720)return VEIMAL.smal;const M=VEIMAL.bred,s=b/M.W;return{...M,r:Math.min(100,Math.max(M.r,47.5+34.5/s))}};
const veiSteder=()=>[0,...[...RANG].reverse().map(r=>r[1]),2000];
function veiPunkt(M,s){
  const rad=M.R-M.L,bue=Math.PI*M.r,ett=rad+bue,i=Math.min(M.rader-1,Math.floor(s/ett)),q=Math.min(s-i*ett,i===M.rader-1?rad:1/0),h=i%2===0,y=M.y0+i*2*M.r;
  if(q<=rad)return[h?M.L+q:M.R-q,y];const a=(q-rad)/M.r;return[h?M.R+Math.sin(a)*M.r:M.L-Math.sin(a)*M.r,y+M.r-Math.cos(a)*M.r];
}
const veiStasjon=(M,i)=>i?M.st[i-1][0]*(M.R-M.L+Math.PI*M.r)+M.st[i-1][1]*(M.R-M.L):0;
function veiSted(M,m){const t=m/60,S=veiSteder();let i=0;while(i<S.length-2&&t>=S[i+1])i++;const a=veiStasjon(M,i),b=veiStasjon(M,i+1);return[a+(b-a)*Math.min(1,(t-S[i])/(S[i+1]-S[i])),i,a,b]}
// Kort som er nesten like langt, legges ved siden av hverandre, men aldri forbi neste ramme.
function veiPlass(M,L){
  const G=new Map;for(const x of L){const[s,i,a,b]=veiSted(M,x.til);G.has(i)||G.set(i,{a,b,L:[]});G.get(i).L.push(Object.assign(x,{s}))}
  for(const{a,b,L}of G.values()){L.sort((x,y)=>x.til-y.til);const g=Math.min(M.gap,(b-a)/(L.length+.5));L.forEach((x,i)=>{if(i)x.s=Math.max(x.s,L[i-1].s+g)});for(let i=L.length-1,t=b-g/2;i>=0;i--,t-=g)L[i].s=Math.min(L[i].s,t)}
  return L;
}
function veiSpill(){
  const SK=skjulteNavn(),n=Math.min(VEIFART,age()+1),F=group(n-1,0,'c:Spill','a'),A=kortSynlig(samling()).filter(x=>x.m>=1&&!SK.has(likt(x.n))).map(x=>({x,naa:x.m,til:x.m+(F.get(x.n)||0)/n*veiDag}));
  return[...A.filter(q=>rang(q.til)!==TOM),...A.filter(q=>rang(q.til)===TOM).slice(0,VEISMAA)];
}
// drar: bildene på kortene tegnes ikke på nytt for hvert steg, bare når rammen skifter.
function veiKart(drar){
  const M=veiMal($('view').clientWidth),H=M.y0+(M.rader-1)*2*M.r+58,L=veiPlass(M,veiSpill()),lengst=Math.max(0,...L.map(q=>q.s)),pst=([x,y])=>`left:${(x/M.W*100).toFixed(2)}%;top:${(y/H*100).toFixed(2)}%`;
  let d=`M${M.L} ${M.y0}`;for(let i=0;i<M.rader;i++){const h=i%2===0,y=M.y0+i*2*M.r;d+=`H${h?M.R:M.L}`;if(i<M.rader-1)d+=`A${M.r} ${M.r} 0 0 ${h?1:0} ${h?M.R:M.L} ${y+2*M.r}`}const hel=(M.R-M.L)*M.rader+Math.PI*M.r*(M.rader-1);
  return`<div class="vkart" style="aspect-ratio:${M.W}/${H};--kb:${(M.kort/M.W*100).toFixed(2)}%"><svg viewBox="0 0 ${M.W} ${H}" aria-hidden="true"><path d="${d}"/><path class="paa" d="${d}" style="stroke-dasharray:${lengst.toFixed(1)} ${(hel+50).toFixed(1)}"/></svg>
  ${[...RANG].reverse().map((r,i)=>`<span class="vst" style="${pst(veiPunkt(M,veiStasjon(M,i+1)))}">${kfIkon(r)}<b>${r[0]}</b><span class="m">${nf(r[1])} h</span></span>`).join('')}
  ${veiDag?L.filter(q=>q.til-q.naa>=1).map(q=>`<u class="vnaa" style="${pst(veiPunkt(M,veiSted(M,q.naa)[0]))};--q:${spillfarge(q.x.n)}"></u>`).join(''):''}
  ${L.map(q=>{const r=rang(q.til),n=q.x.n,o=over(q.til),m=drar?rang(q.x.m)===r?q.x.m:r[1]*60:q.til,tip=`${esc(vis(n))}\n${q.til<600?dur(q.til):heleTimer(q.til)}${o?`\n${dur(o[1]*60-Math.round(q.til))} to ${o[0].toLowerCase()}`:''}`,st=`style="${pst(veiPunkt(M,q.s))}" data-tip="${tip}" aria-label="${tip.replace(/\n/g,', ')}"`;return r===TOM?`<a class="vikk" href="${sideAdr(n)}" ${st}>${ico(n)}</a>`:rang(q.naa)===TOM?`<span class="vko" role="img" ${st}>${kort({...q.x,m},false,'vei:')}</span>`:`<button class="vko" data-do="veikort" data-id="${esc(n)}" ${st}>${kort({...q.x,m},false,'vei:')}</button>`}).join('')}</div>`;
}
const veiTittel=()=>hdr(veiDag?`On ${fmt(dayAt(-veiDag),{day:'numeric',month:'long',year:'numeric'})}`:'Today');
function veiside(){
  const kan=age()+1>=VEIMIN;if(!kan)veiDag=0;const topp=['Cards','',kortVelger('veien')];
  if(!veiSpill().length)return[...topp,`<section>${tomSide('route','No games on the road yet','They start here the first time you play.')}</section>`];
  const drar=kan?`<label class="vdr"><span class="m">Today</span><input type="range" id="veidr" min="0" max="${VEIMAKS}" value="${veiDag}" style="--p:${veiPro()}" aria-label="Days from today"><span class="m">${fmt(dayAt(-VEIMAKS),{day:'numeric',month:'short',year:'numeric'})}</span></label>`:`<span class="m vdr">You can look ahead from ${fmt(dayAt(age()+1-VEIMIN),{weekday:'long',day:'numeric',month:'long'}).replace(',','')}</span>`;
  return[...topp,`<section class="veis"><div class="vtp"><div id="veit">${veiTittel()}</div>${drar}</div><div id="veik">${veiKart()}</div></section>`];
}
const veiPro=()=>(veiDag/VEIMAKS*100).toFixed(1)+'%';
function veiTegn(drar){const k=$('veik');if(!k)return;$('veidr')?.style.setProperty('--p',veiPro());$('veit').innerHTML=veiTittel();k.innerHTML=veiKart(drar);tip.hidden=true;settInn()}
document.addEventListener('input',e=>{if(e.target.id!=='veidr')return;veiDag=+e.target.value;cancelAnimationFrame(veiAf);veiAf=requestAnimationFrame(()=>veiTegn(true))});
document.addEventListener('change',e=>{if(e.target.id!=='veidr')return;veiDag=+e.target.value;cancelAnimationFrame(veiAf);veiTegn()});
addEventListener('hashchange',()=>{if(page!=='veien')veiDag=0});
const VEIDO={veikort:n=>{serie='alle';valgt=n;kvFane='sti';motN='';location.hash='samlekort'}};
