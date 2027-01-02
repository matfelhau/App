/* League: knappene øverst, Today med dagens kamper, og Both der spill og programmer står ved siden av hverandre. Settes inn foran start.js av build.py. */
// lgBaade er Both. lgKamp er kampen som vises stort, som «dag|spill|spill», og tom er den som er mest spilt i dag.
let lgBaade=false,lgKamp='';
const lgProgIUka=()=>{const M=lgUkeSum(mandag(Date.now()),lgOk(true));return[...M.values()].some(m=>m>=1)};
// Games, Programs og Both står alltid på samme sted. Det som ikke gjelder visningen, er slått av og sier hvorfor.
function lgHvem(){
  const bareSpill=lgSide==='d'||lgSide==='c',prog=lgProgIUka();if(lgBaade&&!prog)lgBaade=false;const valgt=lgBaade&&lgSide==='u'?'b':lgApp&&!bareSpill?'a':'s';
  return`<div class="ss" role="group" aria-label="Who plays">${[['s','Games',''],['a','Programs',bareSpill?`${LGSIDER[lgSide]} is only for games`:''],['b','Both',lgSide!=='u'?'Only in This week':prog?'':'No programs this week']].map(([k,t,u])=>`<button data-do="lgapp" data-id="${k}" aria-pressed="${k===valgt}"${u?` aria-disabled="true" title="${u}"`:''}>${t}</button>`).join('')}</div>`;
}
/* ---------- Both ---------- */
function lgBaadeVis(){
  const u=mandag(Date.now()),del=(t,app)=>{const M=lgUkeSum(u,lgOk(app)),L=rank(M).filter(x=>x[1]>=1).slice(0,LAG);return`<div><p class="lbt"><b>${t}</b><b>${dur(add([...M.values()]))}</b></p>${L.map(([n,m],i)=>`<div class="hl"><em>${i+1}</em>${ico(n)}<b class="el">${app?esc(vis(n)):tilSpill(n)}</b><b>${dur(m)}</b></div>`).join('')||empty('No games yet this week.')}</div>`};
  return`<section>${hdr('This week','')}<div class="lbg">${del('Games',false)}${del('Programs',true)}</div></section>`;
}
/* ---------- Today ---------- */
// Kampene en dag. De er lagret når dagen begynner, så en gammel kamp aldri bytter motstander. Bare i dag kan de regnes ut før de er skrevet ned.
function lgPar(k){const ok=lgOk(false),l=liga(),i=key(Date.now());let P=has(store.ligpar||{},k)?store.ligpar[k]:null;if(!P&&l&&(k===i||demo&&k<i))P=ulPar(l.lag.filter(ok),k);return(P||[]).filter(p=>p.every(ok))}
function lgResultat([a,b],k){const m=n=>Math.floor((store.days[k]?.a?.[n]||0)+1e-6),x=m(a),y=m(b);return{a,b,x,y,v:x===y?'':x>y?a:b,spilt:x>0||y>0}}
// Tre poeng for seier og ett når det står likt på minuttet. En kamp ingen spilte, teller ikke.
function lgKampTabell(D){
  const T=new Map,f=n=>T.get(n)||T.set(n,{n,v:0,u:0,t:0,m:0}).get(n);for(const r of D){const a=f(r.a),b=f(r.b);a.m+=r.x;b.m+=r.y;if(!r.spilt)continue;if(!r.v){a.u++;b.u++}else{f(r.v).v++;f(r.v===r.a?r.b:r.a).t++}}
  return[...T.values()].map(x=>({...x,p:x.v*3+x.u})).sort((a,b)=>b.p-a.p||b.m-a.m||a.n.localeCompare(b.n,'en'));
}
// Forspranget til a over b gjennom dagen, med punktene der noen begynte, sluttet eller gikk forbi.
function lgForlop(r,k){
  const nå=Date.now(),A=dagBit(r.a,k),B=dagBit(r.b,k),a0=+from(k),b0=Math.min(+from(pluss(k,1)),nå),S=store.sess.filter(x=>(x.n===r.a||x.n===r.b)&&x.e>a0&&x.s<b0&&x.m>=1).sort((a,b)=>a.s-b.s);if(!S.length)return null;
  const t0=Math.max(a0,Math.floor((S[0].s-a0)/36e5)*36e5+a0),slutt=Math.max(...S.map(x=>Math.min(x.e,b0))),t1=k===key(nå)?nå:Math.min(b0,Math.ceil((slutt-a0)/36e5)*36e5+a0),f=t=>A(t)-B(t),T=[...new Set([t0,...S.flatMap(x=>[Math.max(t0,x.s),Math.min(x.e,t1)]),t1])].sort((x,y)=>x-y),P=[];let bytte=0;
  T.forEach((t,i)=>{const v=f(t);if(i){const[p,w]=P.at(-1);if(w*v<0){const q=p+(t-p)*w/(w-v);P.push([q,0]);bytte=q}else if(w===0&&v!==0&&r.v===(v>0?r.a:r.b))bytte=p}P.push([t,v])});
  return{S,P,t0,t1,bytte:r.v&&P.some(([,v])=>v*(r.v===r.a?1:-1)<-.5)?bytte:0,nå:k===key(nå)};
}
function lgForlopGraf(r,o,F){
  const mx=Math.max(1,...o.P.map(p=>Math.abs(p[1]))),x=t=>(t-o.t0)/Math.max(1,o.t1-o.t0)*100,y=v=>50-v/mx*46,h=(o.t1-o.t0)/36e5,steg=[1,2,3,4,6].find(s=>h/s<=6)||6,H=[];for(let t=o.t0;t<=o.t1;t+=steg*36e5)if(!o.nå||x(t)<92)H.push(t);
  const flate=(s,f)=>`<path style="fill:${f}" d="M0 50${o.P.map(([t,v])=>`L${x(t).toFixed(2)} ${y(Math.max(0,v*s)*s).toFixed(2)}`).join('')}L100 50Z"/>`;
  return`<div class="lkg" role="img" aria-label="${esc(`${vis(r.a)} ${dur(r.x)}, ${vis(r.b)} ${dur(r.y)}`)}"><span class="m" style="top:0">${esc(vis(r.a))} ahead</span><span class="m" style="bottom:0">${esc(vis(r.b))} ahead</span><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${flate(1,F[0])}${flate(-1,F[1])}<path class="lknu" d="M0 50H100"/><path class="c" d="M${o.P.map(([t,v])=>`${x(t).toFixed(2)} ${y(v).toFixed(2)}`).join('L')}"/></svg>${o.bytte?`<i style="left:${x(o.bytte)}%"></i>`:''}</div><p class="lkh m">${H.map(t=>`<s style="left:${x(t)}%">${klok(t)}</s>`).join('')}${o.nå?'<s class="na">Now</s>':''}</p>`;
}
const lkId=(k,r)=>`${k}|${r.a}|${r.b}`,lkDag=(k,lang)=>k===key(Date.now())?'Today':fmt(from(k),{weekday:'long',...(lang?{day:'numeric',month:'long'}:{})}).replace(',','');
function lgStorKamp(r,k,spiller){
  const F=ulikeFarger([r.a,r.b]),o=lgForlop(r,k),l={app:false},live=k===key(Date.now())&&[r.a,r.b].includes(spiller),side=(n,m,h)=>`<div class="${h}" style="--k:${spillfarge(n)}">${lgBilde(l,n)}<p>${tilSpill(n)}<b>${dur(m)}</b></p></div>`;
  const under=!r.spilt?'Not played yet':!r.v?'Even to the minute':o?.bytte?`${esc(vis(r.v))} took the lead at ${klok(o.bytte)}`:`${esc(vis(r.v))} ${k===key(Date.now())?'has led':'led'} all the way`;
  return hdr(`${k===key(Date.now())?'':lkDag(k)+', '}${esc(vis(r.a))} against ${esc(vis(r.b))}`,k===key(Date.now())||r.spilt?under:'Nobody played',live?tag('Playing now','gr'):'')+`<div class="lkb">${side(r.a,r.x,'')}${side(r.b,r.y,'h')}<span>${r.v?`Ahead by ${dur(Math.abs(r.x-r.y))}`:r.spilt?'Even':''}</span></div>`+(o?lgForlopGraf(r,o,F)+`<h3 class="lku">Sessions in the match</h3><div class="lks">${o.S.slice(-6).map(x=>`<div>${ico(x.n)}<span>${klok(x.s)} to ${pagar(x)?'now':klok(x.e)}</span><b>${dur(x.m)}</b></div>`).join('')}</div>`:'');
}
const lkRad=(r,k,valgt)=>{const s=(n,m,h)=>`${h?'':ico(n)}<span class="${r.v===n?'lvv':''}">${r.spilt?dur(m):''}</span>${h?ico(n):''}`;return`<button class="lkm" data-do="lgkamp" data-id="${esc(lkId(k,r))}" aria-pressed="${valgt}" aria-label="${esc(`${vis(r.a)} ${dur(r.x)}, ${vis(r.b)} ${dur(r.y)}`)}" title="${esc(`${vis(r.a)} against ${vis(r.b)}`)}">${s(r.a,r.x)}<em>${r.spilt?'–':'Not played'}</em>${s(r.b,r.y,1)}</button>`};
function lgIdag(){
  const i=key(Date.now()),u=mandag(Date.now()),D=[];for(let k=u;k<=i;k=pluss(k,1)){const P=lgPar(k).map(p=>lgResultat(p,k));if(P.length)D.push({k,P})}
  const d0=D.find(d=>d.k===i);if(!d0)return`<section>${tomSide('trophy','No matches yet',(liga()?.lag.length||0)<3?'The first ones are drawn when you have played three games.':'Today’s matches are drawn in a moment.')}</section>`;
  const spiller=playing()?.n||aapentSpill()?.n||'',mest=[...d0.P].sort((a,b)=>[b.a,b.b].includes(spiller)-[a.a,a.b].includes(spiller)||b.x+b.y-a.x-a.y)[0];
  let k=i,r=mest;for(const d of D)for(const q of d.P)if(lkId(d.k,q)===lgKamp){k=d.k;r=q}
  const andre=D.find(d=>d.k===k).P.filter(q=>q!==r),T=lgKampTabell(D.flatMap(d=>d.P));
  return`<div class="r lkd"><section>${lgStorKamp(r,k,spiller)}</section><section>${andre.length?`<div>${hdr(k===i?'Also today':'Also that day','')}<div class="lka">${andre.map(q=>lkRad(q,k,false)).join('')}</div></div>`:''}<div>${hdr('Matches won','')}<table class="lkt"><thead><tr><th>Game</th><th title="Won, even, lost">W–E–L</th><th title="Three for a win, one when it is even">Points</th></tr></thead><tbody>${T.map((x,j)=>`<tr><td><span><em>${j+1}</em>${ico(x.n)}<span class="el">${tilSpill(x.n)}</span></span></td><td>${x.v}–${x.u}–${x.t}</td><td><b>${x.p}</b></td></tr>`).join('')}</tbody></table></div></section></div>${D.length>1?`<section>${hdr('This week’s matches','')}<div class="lkw">${[...D].reverse().map(d=>`<div><p><b>${lkDag(d.k)}</b><span class="m">${fmt(from(d.k),{day:'numeric',month:'short'})}</span></p><div>${d.P.map(q=>lkRad(q,d.k,d.k===k&&q===r)).join('')}</div></div>`).join('')}</div></section>`:''}`;
}
const LGIDO={lgapp:k=>{lgVinn='';lgBaade=k==='b';lgApp=k==='a';lgUke='';lgDag=0;lgApen=false;lgTit='';lgValgtRt='';draw()},lgkamp:id=>{lgKamp=id;draw();$('main').scrollTop=0}};
