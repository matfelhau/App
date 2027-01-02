/* Your day time for time: én søyle for hver time, delt etter hva timen gikk til, og øktene under på den samme aksen. Settes inn foran start.js av build.py. */
// De fire typene det gikk mest til, får hvert sitt navn. Resten er Other. Er et program festet, har det sin egen del av søylen.
const DSYREK=['Spill','AI','Video','Nett','Prat','Musikk','Lage'];
function dsyDeler(k){
  const T=progTimer(k),F=dgFest(),M=new Map;for(const[n,o]of T){const c=catOf(n);if(filt&&c!==filt)continue;const id=n===F?'*':c,R=M.get(id)||M.set(id,Array(dgN(k)).fill(0)).get(id);for(let i=0;i<dgN(k);i++)R[i]+=o[i]||0}
  const sum=new Map([...M].map(([c,R])=>[c,add(R)])),store4=[...sum].filter(([c,m])=>c!=='*'&&c!=='Annet'&&m>=1).sort((a,b)=>b[1]-a[1]).slice(0,filt?1:4).map(x=>x[0]),plass=c=>{const i=DSYREK.indexOf(c);return i<0?99:i};
  const D=store4.sort((a,b)=>plass(a)-plass(b)).map(c=>({c,navn:visT(c),farge:typeFarge(c),R:M.get(c)})),rest=[...M].filter(([c])=>c!=='*'&&!store4.includes(c));
  if(rest.length)D.push({c:'',navn:rest.length===1?visT(rest[0][0]):'Other',farge:'color-mix(in srgb,var(--ga) 42%,var(--card))',R:Array.from({length:dgN(k)},(_,i)=>add(rest.map(x=>x[1][i])))});
  if(M.has('*'))D.unshift({c:'*',navn:'',farge:spillfarge(F),R:M.get('*')});return D;
}
const dsyLeg=(k,D)=>`<p class="lg2 dsyl">${festLeg(k)}${D.filter(d=>d.navn&&add(d.R)>=1).map(d=>`<span><i style="background:${d.farge}"></i>${esc(d.navn)}<b>${dur(add(d.R))}</b></span>`).join('')}</p>`;
// Hours og Whole day er samme graf. Whole day har alle 24 timene.
const iSoyler=()=>!dagForm||dagForm==='dogn';
/* ---------- Øktene under søylene ---------- */
// Øktene den dagen, på minst ett minutt. Går en økt over midnatt, er bare det som hører til dagen, med. a og b er klokka i timer. Skjulte spill, og spill som ikke skal være på Overview, er ikke med.
function dsyOkter(k){
  const d=dayAt(k),t0=+d,t1=+dayAt(k-1),SK=skjulteNavn();
  return gameSess().filter(x=>x.s<t1&&(pagar(x)?Date.now():x.e)>t0&&!SK.has(likt(x.n))&&!sgInfo(x.n).ikkeover).map(x=>{const na=pagar(x),s=Math.max(x.s,t0),e=Math.min(na?Date.now():x.e,t1),m=na?Math.max(x.m,nowMin()):x.m;return{x,na,s,e,a:dagTime(d,s),b:dagTime(d,e),m:s===x.s&&(na||e===x.e)?m:x.m*aktiv(x,s,e)/Math.max(1,aktiv(x,x.s,x.e))}}).filter(o=>o.m>=1).sort((a,b)=>a.s-b.s);
}
// En kort økt får plass til ikonet, og skyver dem som kommer etter litt til høyre, så ingen ligger oppå hverandre. --m er det minste en økt får. Regnestykket står i CSS, så det stemmer i alle bredder.
function dsyStripe(k,O,P){
  const n=O.length,pr=x=>x.toFixed(3)+'cqw',S=O.map((o,i)=>[P(o.a),Math.max(P(o.a),Math.min(P(o.b),i<n-1?P(O[i+1].a):100))]);
  // Under 12 % er det minste alltid mindre enn, også i det smaleste vinduet. Lenger unna kan en økt ikke skyve.
  const fra=i=>{const T=[pr(S[i][0])];for(let j=0;j<i;j++){const q=i-j;if(S[j][0]+q*12>S[i][0])T.push(`${pr(S[j][0])} + ${q}*var(--m)`);if(S[j][1]+(q-1)*12+1>S[i][0])T.push(`${pr(S[j][1])} + 2px + ${q-1}*var(--m)`)}return`min(max(${T.join(',')}),100cqw + 2px - ${n-i}*var(--m))`};
  return`<div class="dsys" style="--m:min(30px,100cqw/${n||1})">${O.map((o,i)=>{const v=fra(i),h=`min(max(${pr(S[i][1])},${v} + var(--m) - 2px),100cqw - ${n-1-i}*var(--m))`,kl=`${klok(o.s)} to ${o.na?'now':klokE(o)}`;
    return`<button class="dsyo" data-s="${o.x.s}" data-n="${esc(o.x.n)}" aria-haspopup="dialog" data-tip="${esc(`${vis(o.x.n)}\n${kl}\t${dur(o.m)}`)}" style="left:${v};right:calc(100cqw - ${h});--q:${spillfarge(o.x.n)}">${ico(o.x.n)}</button>`}).join('')}</div>`;
}
// Grafen. L er programmene i listen ved siden av, som lyser opp timene sine når du peker på dem.
function dagSoyler(k,L){
  const nå=new Date(),h=dgH(),N=dgN(k),kjent=kjentTime(k),A=hver(k),D=kjent?dsyDeler(k):[],V=motTimer(k,kjent?filt:''),strk=filt?null:lengstStrekk(k),T0=progTimer(k).filter(([n])=>!filt||catOf(n)===filt),H=timerFor(k,kjent?filt:'');
  // Fra den første timen til den siste, med alle øktene, og minst fire, så én time alene ikke fyller hele bredden.
  const O=filt&&filt!=='Spill'?null:dsyOkter(k),a0=A.findIndex(x=>x>0),sist=k?A.findLastIndex(x=>x>0):h;
  let f=Math.max(0,Math.min(a0<0?23:a0,...(O||[]).map(x=>Math.floor(x.a)),h*!k+23*!!k)),til=Math.max(f,sist,...(O||[]).map(x=>Math.ceil(x.b)-1));while(til-f<3)til<N-1?til++:f--;if(dagForm==='dogn'){f=0;til=N-1}
  const n=til-f+1,P=t=>Math.max(0,Math.min(100,(t-f)/n*100)),br=($('main').clientWidth||900),ev=n>(br>940?12:br>600?10:6)?br>600?2:3:1;
  const soyle=i=>{if(!k&&i>h)return'';const R=D.map(d=>[d,d.R[i]]).filter(x=>x[1]>=.5),s=add(R.map(x=>x[1])),q=100/Math.max(60,s),igjen=!k&&i===h?60-Math.max(nå.getMinutes(),Math.min(60,s)):0;
    return(igjen>1?`<u style="height:${igjen/60*100}%"></u>`:'')+(kjent?`<p>${R.map(([d,m])=>`<i style="height:${m*q}%;background:${d.farge}"></i>`).join('')}</p>`:A[i]>=1?`<p><i style="height:${Math.min(60,A[i])/60*100}%;background:var(--ga)"></i></p>`:'')};
  const tips=i=>`${p2(i%24)}:00 to ${p2((i+1)%24)}:00`+(!k&&i>h?'\nNot yet':`\nUsed\t${dur(H[i])}${V?`\n${V.navn}\t${dur(V.T[i])}`:''}${dgTime(T0,i)}${strk&&dagTreff(k,i,strk)?`\nWithout a break\t${dur((strk[1]-strk[0])/6e4)}`:''}`);
  const kol=Array.from({length:n},(_,j)=>{const i=f+j,ja=(k||i<=h)&&A[i]>=1;return`<div class="col ${!k&&i>h?'no':''}" tabindex="0" data-t="${i}" ${ja?`role="button" data-do="time" data-id="${i}" aria-pressed="${timeV===i}"`:'role="img"'} style="left:${(j+.5)/n*100}%;width:${100/n}%" data-tip="${esc(tips(i))}">${soyle(i)}${i%ev?'':`<s>${p2(i%24)}</s>`}</div>`}).join('');
  const slutt=k?til+1:h+1;
  return`<div id="plot" class="dsy" style="--k:${n}"><div class="dsyr" style="top:0"><em>60 min</em></div><div class="dsyr" style="top:50%"><em>30</em></div>${kol}${dagNaar(k,L,P)}${dsLag(P)}${timeV>=0?`<div class="tmv" style="left:${P(timeV)}%;width:${100/n}%"></div>`:''}<div class="tmr">${O?dsyStripe(k,O,P):dgBand(k,P)}</div>${kjent&&!dagStykke?dagHaandtak(f+1,slutt,P):''}</div>`;
}
// Klokka under musa. I de andre visningene står timen midt på punktet sitt, her begynner den ved venstre kant av søylen.
function dagKlokke(p,x){const r=p.getBoundingClientRect(),C=p.querySelectorAll('.col[data-t]'),f=+C[0].dataset.t,q=(x-r.left)/r.width,s=p.classList.contains('dsy');return{f,til:f+C.length,q,t:s?f+q*C.length:q*(C.length-1)+f+.5}}
// Trykk på en økt under søylene viser den. I båndet i de andre visningene er økter tett på hverandre ett stykke, så da gjelder den som er nærmest der du trykket.
const dsyNaermest=(n,t)=>gameSess().filter(x=>x.n===n&&x.m>=1).reduce((a,x)=>{const v=Math.max(x.s-t,t-x.e,0);return a&&a[1]<=v?a:[x,v]},0)?.[0];
const dsyOkt=e=>{const b=e.target.closest?.('.dgr :is(.tmb[data-s],.dsyo)'),pl=b&&b.closest('#plot'),t=!b?0:e.type==='click'&&e.clientX&&pl?medNatt(()=>dagPunkt(dagK(),dagKlokke(pl,e.clientX).t,+b.dataset.s)):+b.dataset.s,s=b&&(b.matches('.dsyo')?gameSess().find(x=>x.s===+b.dataset.s&&x.n===b.dataset.n):dsyNaermest(b.dataset.n,t));if(!s)return;e.stopPropagation();e.preventDefault();tip.hidden=true;tittFast&&tittVed==='okt'+s.s?tittBort():oktBoks(b,s)};
document.addEventListener('click',dsyOkt,true);
document.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' ')dsyOkt(e)},true);
