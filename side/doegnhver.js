/* Time and stats: Your days med roligste, vanlige og største dag, og Time of day for hvert spill. Settes inn foran start.js av build.py. */
// Snittet for hver ukedag de siste tolv ukene. Dager uten spill er med, men ikke dagene før målingen startet, og ikke i dag. Fra fire av samme ukedag vises spennet.
function ukedager(f){
  if(age()<7)return hdr('Your days','Average per day')+empty('Shows up after a week of tracking.');
  const V=Array.from({length:7},()=>[]);for(let k=Math.min(84,age());k>=1;k--)V[(dayAt(k).getDay()+6)%7].push(mins(k,f));
  const uker=Math.min(12,Math.ceil(age()/7)),spenn=V.every(v=>v.length>=4),M=V.map(v=>v.length?add(v)/v.length:null),top=Math.max(1,...(spenn?V.flat():M)),navn=i=>fmt(new Date(2024,0,1+i),{weekday:'long'});
  if(!spenn)return hdr('Your days',`Average per day, last ${fl(uker,'week')}`)+`<div class="ukg">${M.map((m,i)=>`<div><span>${navn(i)}</span>${bar(m/top*100)}<b>${m===null?'–':dur(m)}</b></div>`).join('')}</div>`;
  return hdr('Your days',`Last ${fl(uker,'week')}`)+`<div class="ukg dhsp">${V.map((v,i)=>{const a=Math.min(...v),b=Math.max(...v);return`<div tabindex="0" data-tip="${esc(`${navn(i)}s\nBiggest\t${dur(b)}\nAverage\t${dur(M[i])}\nCalmest\t${dur(a)}`)}"><span>${navn(i)}</span><span class="dhb"><i style="left:${a/top*100}%;width:${Math.max(.8,(b-a)/top*100)}%"></i><u style="left:${M[i]/top*100}%"></u></span><span class="dho"><span class="m">up to</span> <b>${dur(b)}</b></span></div>`}).join('')}</div>`;
}
/* ---------- Time of day ---------- */
// dhVis er det som står i ruten: én linje for hvert spill, bølgene, eller dagen i dag mot det vanlige.
let dhVis='spill';try{const v=localStorage.getItem('altmulig-doegn');if(['spill','bolger','idag'].includes(v))dhVis=v}catch{}
// De tre spillene med mest tid de siste tolv ukene, og minst fem økter.
function dhSpill(){
  const a=+dayAt(84),SK=skjulteNavn(),N=new Map;for(const s of gameSess())if(s.e>a&&!uten.has(s.n)&&!SK.has(likt(s.n)))(N.get(s.n)||N.set(s.n,{n:s.n,o:0,m:0}).get(s.n),N.get(s.n).o++,N.get(s.n).m+=s.m);
  return[...N.values()].filter(x=>x.o>=5&&x.m>=60).sort((p,q)=>q.m-p.m).slice(0,3).map(x=>({...x,T:doegnTimer(x.n)}));
}
const dhBiter=v=>{const til=v.fra+v.n;return til>24?[[0,til-24],[v.fra,24]]:[[v.fra,til]]},dhKl=v=>v.n===24?'All day':`${p2(v.fra)}:00 to ${p2((v.fra+v.n)%24)}:00`,dhAkse=()=>'<div class="dgk" aria-hidden="true">'+[0,6,12,18,24].map(x=>`<span>${p2(x)}</span>`).join('')+'</div>';
function doegnet(){
  const v=doegnVindu(doegnTimer()),uker=Math.min(12,Math.max(1,Math.ceil(age()/7))),L=dhSpill(),spill=page==='spill';if(!v)return hdr('Time of day','')+empty('Shows up after an hour of games.');
  const kn=(k,t,hv)=>`<button data-do="dhvis" data-id="${k}" aria-pressed="${dhVis===k}" ${hv?sperret(t,hv):''}>${t}</button>`,ctl=spill?`<div class="ctl"><div class="ss" role="group" aria-label="Show">${kn('spill','Games')}${kn('bolger','Waves',L.length?'':'Shows up when a game has five sessions')}${kn('idag','Today')}</div>${trKnapp()}</div>`:'';
  const flat=!L.length||!spill,topp=hdr('Time of day',`Last ${fl(uker,'week')}`,ctl,flat&&!(spill&&dhVis==='idag')?'':'dhtt');if(spill&&dhVis==='idag')return topp+dhIdag(v);
  if(flat){const t=Math.round(v.del*10);return topp+`<div class="dgv"><b>${dhKl(v)}</b><span class="m">${t>=10?'Almost all your hours are played here':`${t} of 10 hours are played here`}</span><div class="dgb" aria-hidden="true">${dhBiter(v).map(([a,b])=>`<i style="left:${a/24*100}%;width:${(b-a)/24*100}%"></i>`).join('')}</div>${dhAkse()}</div>`}
  const F=ulikeFarger(L.map(x=>x.n));
  if(dhVis==='bolger'){const M=Math.max(1,...L.flatMap(x=>x.T)),P=T=>[...T,T[0]].map((m,h)=>[h/24*100,98-m/M*92]);
    return topp+`<div class="dhw"><div class="dhl">${L.map((x,i)=>`<span style="--q:${F[i]}">${ico(x.n)}<b>${esc(vis(x.n))}</b><i></i></span>`).join('')}</div><svg viewBox="0 0 100 100" preserveAspectRatio="none" role="img" aria-label="When you play each game">${L.map((x,i)=>{const d=curve(P(x.T));return`<path style="--q:${F[i]}" class="u" d="${d}L100 100L0 100Z"/><path style="--q:${F[i]}" d="${d}"/>`}).join('')}</svg>${dhAkse()}</div>`}
  return topp+`<div class="dhg">${L.map((x,i)=>{const w=doegnVindu(x.T);return w?`<div>${ico(x.n)}<div><p><b class="el">${tilSpill(x.n)}</b><span class="m">${dhKl(w)}</span></p><div class="dhb" style="--q:${F[i]}">${dhBiter(w).map(([a,b])=>`<i style="left:${a/24*100}%;width:${(b-a)/24*100}%"></i>`).join('')}</div></div></div>`:''}).join('')}<div class="dhx">${dhAkse()}</div></div>`;
}
// Øktene i dag på det vanlige døgnet. De tre første dagene finnes ikke noe vanlig ennå.
function dhIdag(v){
  const a=+dayAt(0),SK=skjulteNavn(),nå=Date.now(),S=gameSess().filter(s=>s.e>a&&!uten.has(s.n)&&!SK.has(likt(s.n))),p=t=>{const d=new Date(t);return t<=a?0:t>=+dayAt(-1)?100:(d.getHours()*60+d.getMinutes()+d.getSeconds()/60)/14.4},vanlig=age()>=3,F=new Map(ulikeFarger([...new Set(S.map(s=>s.n))]).map((f,i)=>[[...new Set(S.map(s=>s.n))][i],f]));
  const tekst=(vanlig?'The usual time. ':'')+(S.length?`Today you ${S.some(pagar)?'have played':'played'} from ${klok(Math.max(a,S[0].s))} to ${S.some(pagar)?'now':klok(S.at(-1).e)}`:'No games yet today');
  return`<div class="dgv dhi"><b>${vanlig?dhKl(v):S.length?`${klok(Math.max(a,S[0].s))} to ${klok(S.at(-1).e)}`:'Today'}</b><span class="m">${tekst}</span><div class="dgb">${vanlig?dhBiter(v).map(([x,y])=>`<i style="left:${x/24*100}%;width:${(y-x)/24*100}%"></i>`).join(''):''}${S.map(s=>`<u style="left:${p(s.s)}%;width:${Math.max(.7,p(s.e)-p(s.s))}%;--q:${F.get(s.n)}" data-tip="${esc(`${vis(s.n)}\t${dur(s.m)}\n${klok(s.s)} to ${pagar(s)?'now':klokE(s)}`)}"></u>`).join('')}<s style="left:${p(nå)}%"></s></div>${dhAkse()}<div class="dhl">${S.slice(-3).map(s=>`<span>${ico(s.n)}${klok(Math.max(a,s.s))} to ${pagar(s)?'now':klokE(s)}</span>`).join('')}<span class="m">Line: now</span></div></div>`;
}
const DHDO={dhvis:k=>{dhVis=k;tsHusk('doegn',k);draw();document.querySelector(`[data-do=dhvis][data-id=${k}]`)?.focus({preventScroll:true})}};
