/* How long you play at a time på Sessions, Habits, og foreløpig på Time and stats: øktene de siste tolv ukene, delt etter hvor lange de er. Settes inn foran start.js av build.py. */
// lnSpill er spillet som vises ('' er alle), lnValgt søylen du har trykket på (-1 er ingen), og lnAlle om hele listen vises.
let lnSpill='',lnValgt=-1,lnAlle=false;
const LNG=[[15,'Under 15 min'],[30,'15 to 30 min'],[60,'30 min to 1 h'],[90,'1 h to 1 h 30'],[120,'1 h 30 to 2 h'],[Infinity,'Over 2 h']],LNTITTEL=['Under 15 minutes','15 to 30 minutes','30 to 60 minutes','1 hour to 1 h 30 min','1 h 30 min to 2 hours','Over 2 hours'];
// Det hele minuttet du ser i listen, avgjør hvilken søyle økta ligger i.
const lnNr=x=>LNG.findIndex(g=>visMin(x.m)<g[0]);
// Tallet der en så stor del av øktene er kortere. S er sortert etter lengde.
const lnDel=(S,d)=>{const p=(S.length-1)*d,a=Math.floor(p),b=Math.min(S.length-1,a+1);return S[a]+(S[b]-S[a])*(p-a)};
// En økt som pågår, er ikke ferdig, og har ingen lengde ennå. Skjulte spill telles med, som «Hidden game».
const lnOkter=()=>{const fra=+dayAt(83),V=page==='okter'?valgteS:[];return gameSess().filter(x=>x.s>=fra&&(!V.length||V.includes(x.n))&&!pagar(x))};
function lengder(){
  const A=lnOkter();if(A.length<5)return'';const N=rank(new Map([...new Set(A.map(x=>x.n))].map(n=>[n,A.filter(x=>x.n===n).length]))).map(x=>x[0]);if(!N.includes(lnSpill))lnSpill='';
  const S=lnSpill?A.filter(x=>x.n===lnSpill):A,T=LNG.map((_,i)=>S.filter(x=>lnNr(x)===i)),M=Math.max(...T.map(t=>t.length));if(lnValgt>=0&&!T[lnValgt].length)lnValgt=-1;
  const M50=S.map(x=>x.m).sort((a,b)=>a-b),uker=Math.min(12,Math.max(1,Math.ceil((age()+1)/7))),under=`${fl(S.length,'session')}, last ${fl(uker,'week')}${S.length>1?`. Half are longer than ${dur(lnDel(M50,.5))}`:''}`;
  const graf=`<div class="lnb ${lnValgt>=0?'lnv':''}" role="group" aria-label="Sessions by length" style="--q:${lnSpill?spillfarge(lnSpill):'var(--acc)'}">${T.map((t,i)=>`<button data-do="lnvelg" data-id="${i}" aria-pressed="${lnValgt===i}" aria-label="${LNTITTEL[i]}, ${fl(t.length,'session')}" ${t.length?'':'disabled'}><b>${nf(t.length)}</b><i style="--v:${(t.length/M).toFixed(3)}"></i><span>${LNG[i][1]}</span></button>`).join('')}</div>`;
  return`<div class="r ln"><section>${hdr('How long you play at a time',under,N.length>1?sel('lnspill',lnSpill,[['','All games'],...N.map(n=>[n,vis(n)])],'Which game'):'')}${graf}</section><section>${lnValgt>=0?lnListe(T[lnValgt]):lnHvert(lnSpill?[lnSpill]:N,A)}</section></div>`;
}
function lnListe(L){
  L=[...L].reverse();const V=lnAlle?L:L.slice(0,4);
  return hdr(LNTITTEL[lnValgt],`${fl(L.length,'session')}, newest first`,`<button class="bt ikon" data-do="lnvelg" data-id="-1" aria-label="Close" title="Close">${ic('x')}</button>`)+`<div class="${lnAlle?'lnl':''}">${V.map(x=>`<button class="tso" data-do="eogaa" data-id="${mid(x)}" data-spill="${esc(x.n)}">${ico(x.n)}<span><b class="el">${esc(vis(x.n))}</b><span class="m">${nearT(x.s)}, ${klok(x.s)}</span></span><b>${dur(x.m)}</b></button>`).join('')}</div>`+(L.length>4?`<button class="bt flere" data-do="lnalle" aria-expanded="${lnAlle}">${lnAlle?'Show fewer':`Show all ${nf(L.length)}`}</button>`:'');
}
// Halvparten av øktene ligger innenfor streken. Alle strekene har samme målestokk.
function lnHvert(N,A){
  const R=N.map(n=>{const S=A.filter(x=>x.n===n).map(x=>x.m).sort((a,b)=>a-b);return{n,k:S.length,a:lnDel(S,.25),m:lnDel(S,.5),b:lnDel(S,.75)}}).filter(r=>r.k>=3).slice(0,4),M=Math.max(60,...R.map(r=>r.b))*1.15;
  return hdr(N.length>1?'Each game':'A usual session',N.length>1?'':'The last 12 weeks')+(R.map(r=>{const a=dur(r.a),b=dur(r.b);return`<div class="lnh" style="--q:${spillfarge(r.n)}"><div>${ico(r.n)}<b class="el">${tilSpill(r.n)}</b><span>${dur(r.m)}</span></div><u aria-hidden="true"><i style="left:${(r.a/M*100).toFixed(1)}%;width:${Math.max(1.5,(r.b-r.a)/M*100).toFixed(1)}%"></i></u><p class="m">${a===b?`Mostly ${a}`:`Mostly between ${a} and ${b}`}</p></div>`}).join('')||empty('Shows up after three sessions in a game.'));
}
document.addEventListener('change',e=>{if(e.target.id!=='lnspill')return;lnSpill=e.target.value;lnValgt=-1;lnAlle=false;draw();$('lnspill')?.focus({preventScroll:true})});
addEventListener('hashchange',()=>{lnValgt=-1;lnAlle=false});
const LNDO={lnvelg:i=>{lnValgt=lnValgt===+i?-1:+i;lnAlle=false;draw()},lnalle:()=>{lnAlle=!lnAlle;draw()}};
