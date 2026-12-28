/* Game Market, Leaderboard: siden for én av de andre spillerne, med det spilleren eier. Settes inn etter spillere.js av build.py. */
// Alt hentes fra raden i LDRS og fra ldrTavle, så en ny spiller får siden sin av seg selv.
let ldrApen='',ldrSinAlle=false;
const ldrDen=D=>D.L.find(o=>o.id===ldrApen&&o.id!=='du')||null;
function ldrEn(K,D,o){
  const du=D.L[0],n=D.R.findIndex(x=>x.id===o.id)+1,v=o.V.at(-1),dag=v-ldrDa(o,1),H=[...o.E].map(([g,n])=>[g,n,n*naa(K,g)]).sort((a,b)=>b[2]-a[2]),sum=add(H.map(h=>h[2])),N=[...o.N].reverse();
  return`<section class="ldre">${ldrIko(o,'stor')}<div><div class="medvei"><div class="tvei"><button data-do="ldrut">Leaderboard</button><i aria-hidden="true">/</i></div><h2>${o.n}</h2></div><p class="m">${o.r}</p></div><div class="ldrs" role="group" aria-label="Players">${D.L.slice(1).map(x=>`<button data-do="ldrvelg" data-id="${x.id}" aria-label="${x.n}" data-tip="${x.n}" aria-pressed="${x.id===o.id}">${ldrIko(x)}</button>`).join('')}</div></section>`+
    kpi([...cnBokser({u:Math.max(0,o.c),a:sum,g:sum-add(H.map(([g,n])=>n*(o.kost[g]??naa(K,g)))),n:H.length,f:0,alt:v,tom:'No shares right now'},`${Math.round(Math.max(0,o.c)/v*100)}% of ${mtFl(v)}`,cnMerke(oyNivaFor(Math.max(...o.V)))+' ',dag),['trophy','or','Place',ldrNr(n),`<span class="d">of ${D.R.length}</span>`,(a=>(m=>m?`${mtFl(m)} ${n>1?'behind':'ahead of'} ${a.id==='du'?'you':a.n}`:`Even with ${a.id==='du'?'you':a.n}`)(Math.round(Math.abs(a.V.at(-1)-v))))(D.R[n>1?n-2:1])]])+

    two(hdr(`What ${o.n} owns`,H.length?cnHva(H.map(h=>h[0])):'')+(H.map(([g,n])=>cnKort(K,g,n,o.kost[g]>0?`<span class="m">Bought at ${ett(o.kost[g])}, now ${ett(naa(K,g))} ${pst(naa(K,g),o.kost[g])}</span>`:'')).join('')||tomSide('layers','No shares right now','','')),
      `${hdr(`You and ${o.n}`,'')}${cnTegn([['You','var(--ink)'],[o.n,o.f]])}${cnLinjer([['You','var(--ink)',du.V],[o.n,o.f,o.V]],0,true)}<div class="ldrn2">${hdr('Latest trades','')}${N.slice(0,ldrSinAlle?40:6).map(([t,g,a,p])=>`<div class="hl">${cnIko(g)}<div><b class="el">${a>0?'Bought':'Sold'} ${inTall(Math.abs(a)).replace(/\.0+$/,'')} ${esc(cnNavn(g))}</b><span class="m">${ldrKl(t)}</span></div><span>at ${ett(p)}</span></div>`).join('')||empty('No trades yet.')}${N.length>6?`<button class="lnk cnal" data-do="ldrsin">${ldrSinAlle?'Show fewer':'Show more'}</button>`:''}</div>`);
}
const LDRENDO={ldrvelg:k=>{ldrSinAlle=false;if(k==='du'){ldrApen='';mvis='c';cnDel='s'}else{ldrApen=k;mvis='l'}draw();$('main').scrollTo(0,0)},ldrut:()=>{ldrApen='';draw();$('main').scrollTo(0,0)},ldrsin:()=>{ldrSinAlle=!ldrSinAlle;draw()}};
