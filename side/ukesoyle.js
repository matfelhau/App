/* Your week og Your month på Overview: én søyle for hver dag, delt i spill, AI, musikk og resten, med en strek for samme dag uka eller måneden før (ho-ukesoyle A, valgt av Mathias 2.1.2027). Settes inn foran start.js av build.py. */
// Farge og rekkefølge er som i Your day, Hours (dagsoyle.js).
const HESL=[['Games','c:Spill','var(--gr)'],['AI','c:AI','var(--li)'],['Music','c:Musikk','var(--ro)'],['Other','','color-mix(in srgb,var(--ga) 42%,var(--card))']];
// Minuttene i hver del av dagen. Other er det som er igjen, så søylen alltid er like høy som tiden på PC-en.
function hesDag(k){const m=f=>k?mins(k,f):iDag(f),D=HESL.slice(0,3).map(x=>m(x[1])),sum=m('');return{sum,D:[...D,Math.max(0,sum-add(D))]}}
// Høyst fire linjer over null, på hele timer når det er plass til det.
const hesAkse=t=>{const st=[15,30,60,120,180,240,360].find(s=>t/s<=4)||480;return[Math.max(1,Math.ceil(t/st))*st,st]},hesTid=m=>m%60?`${m} min`:`${m/60} h`;
function hesGraf(D){
  const n=age(),uke=heVis==='uke',N=D.length,harFør=D.every(x=>x.før===null||x.før<=n),S=nSkjult(),fN=uke?'Last week':heMnd(-1);
  const B=D.map(x=>{const no=x.k<0||x.k>n,d=no?{sum:0,D:[0,0,0,0]}:hesDag(x.k),G=no?[]:rank(group(x.k,x.k,'c:Spill','a')).filter(g=>g[1]>=1&&!S(g[0]));return{...x,...d,no,G,u:harFør&&x.før!==null?mins(x.før):0}});
  const[Y,st]=hesAkse(Math.max(30,...B.map(b=>Math.max(b.sum,b.u)))),pr=m=>(m/Y*100).toFixed(2),brukt=HESL.map((_,i)=>B.some(b=>b.D[i]>=1));
  const tips=b=>fmt(b.d,{weekday:'long',day:'numeric',month:'long'})+(b.no?b.k<0?'\nStill to come':'\nNot tracked':`\nOn the PC\t${dur(b.sum)}`+HESL.map(([t],i)=>(b.D[i]>=1?`\n${t}\t${dur(b.D[i])}`:'')+(i?'':b.G.slice(0,3).map(([p,t])=>`\n\u0001${vis(p)}\t${dur(t)}`).join(''))).join(''))+(b.u>=1?`\n${fN}\t${dur(b.u)}`:'');
  const kol=b=>{const gaa=!b.no&&b.sum>=1,t=tips(b);return`<div class="col ${b.no?'no':''}" tabindex="0" ${gaa?`role="button" data-do="rekdag" data-id="${key(b.d)}"`:'role="img"'} style="left:${((b.i+.5)/N*100).toFixed(2)}%;width:${(100/N).toFixed(2)}%" data-tip="${esc(t)}" aria-label="${esc(t.replace(/\u0001/g,'').replace(/\n/g,', ').replace(/\t/g,' '))}">${gaa?`<p>${b.D.map((m,i)=>m>=1?`<i style="height:${pr(m)}%;background:${HESL[i][2]}"></i>`:'').join('')}</p>`:''}${b.u>=1?`<em style="bottom:${pr(b.u)}%"></em>`:''}${uke||b.i%5===0?`<s>${uke?WD[b.i]:b.i+1}</s>`:''}${uke&&b.G[0]?`<span>${ico(b.G[0][0])}</span>`:''}</div>`};
  return hdr(uke?'Your week':'Your month',uke?'From Monday until now':'From the 1st until now',uke?'<a class="bt" href="#uka">See the week</a>':'')+`<p class="lg2 hesl">${HESL.map(([t,,f],i)=>brukt[i]?`<span><i style="background:${f}"></i>${t}</span>`:'').join('')}${B.some(b=>b.u>=1)?`<span class="hesf"><i></i>${fN}</span>`:''}</p><div id="plot" class="hes ${uke?'':'hesm'}">${Array.from({length:Y/st+1},(_,i)=>`<div class="hesr" style="bottom:${pr(i*st)}%"><b>${i?hesTid(i*st):st<60?'0 min':'0 h'}</b></div>`).join('')}${B.map(kol).join('')}</div>`;
}
